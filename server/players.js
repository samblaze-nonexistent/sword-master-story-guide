// Player accounts (/api/players): anyone can create one to save their game
// profile (Growth bonuses, hero stats). Completely separate from the admin
// accounts (users / sessions tables): a player account has no admin access.
const crypto = require("node:crypto");
const express = require("express");
const store = require("./db");
const { hashPassword, verifyPassword, sha256, readCookie, cookieOptions } = require("./auth");

const COOKIE_NAME = "luna_player";
const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const MAX_PROFILE_BYTES = 200 * 1024;
const USERNAME = /^[A-Za-z0-9_-]{3,24}$/;
const MIN_PASSWORD = 8;
const MAX_PASSWORD = 200;

const findPlayer = username => store.one(
    "SELECT id, username, password_hash FROM players WHERE lower(username) = lower($1)", [username]);

const DUMMY_HASH = hashPassword(crypto.randomBytes(16).toString("hex"));

async function startSession(res, playerId) {
    await store.query("DELETE FROM player_sessions WHERE expires_at <= $1", [Date.now()]);
    const token = crypto.randomBytes(32).toString("base64url");
    await store.query("INSERT INTO player_sessions (token_hash, player_id, expires_at) VALUES ($1, $2, $3)",
        [sha256(token), playerId, Date.now() + SESSION_DURATION_MS]);
    res.cookie(COOKIE_NAME, token, { ...cookieOptions(), maxAge: SESSION_DURATION_MS });
}

async function currentPlayer(req) {
    const token = readCookie(req, COOKIE_NAME);
    if (!token) return null;
    return store.one(`
        SELECT players.id, players.username FROM player_sessions
        JOIN players ON players.id = player_sessions.player_id
        WHERE player_sessions.token_hash = $1 AND player_sessions.expires_at > $2
    `, [sha256(token), Date.now()]);
}

// ---------- Rate limiting (in memory) ----------

const WINDOW_MS = 15 * 60 * 1000;
const hits = new Map(); // key -> { count, first }

function limited(key, max) {
    const now = Date.now();
    const entry = hits.get(key);
    if (!entry || now - entry.first > WINDOW_MS) {
        hits.set(key, { count: 1, first: now });
        return false;
    }
    entry.count++;
    return entry.count > max;
}

function credentials(req) {
    const { username, password } = req.body || {};
    if (typeof username !== "string" || typeof password !== "string") return null;
    return { username: username.trim(), password };
}

// ---------- Routes ----------

const router = express.Router();

router.post("/register", async (req, res, next) => {
    try {
        if (limited(`register:${req.ip}`, 5)) {
            return res.status(429).json({ error: "Too many accounts created, try again later" });
        }
        const c = credentials(req);
        if (!c || !USERNAME.test(c.username)) {
            return res.status(400).json({ error: "Username: 3 to 24 letters, digits, _ or -" });
        }
        if (c.password.length < MIN_PASSWORD || c.password.length > MAX_PASSWORD) {
            return res.status(400).json({ error: `Password: at least ${MIN_PASSWORD} characters` });
        }
        const created = await store.one(
            "INSERT INTO players (username, password_hash) VALUES ($1, $2) ON CONFLICT DO NOTHING RETURNING id",
            [c.username, await hashPassword(c.password)]);
        if (!created) return res.status(409).json({ error: "This username is taken" });
        await startSession(res, created.id);
        res.status(201).json({ username: c.username });
    } catch (err) {
        next(err);
    }
});

router.post("/login", async (req, res, next) => {
    try {
        const c = credentials(req);
        if (!c || !c.username || !c.password) return res.status(400).json({ error: "Username and password are required" });
        if (limited(`login:${req.ip}`, 10) || limited(`login-user:${c.username.toLowerCase()}`, 30)) {
            return res.status(429).json({ error: "Too many attempts, try again later" });
        }
        const player = await findPlayer(c.username);
        const ok = await verifyPassword(c.password, player ? player.password_hash : await DUMMY_HASH);
        if (!player || !ok) return res.status(401).json({ error: "Invalid username or password" });
        await startSession(res, player.id);
        res.json({ username: player.username });
    } catch (err) {
        next(err);
    }
});

router.post("/logout", async (req, res) => {
    const token = readCookie(req, COOKIE_NAME);
    if (token) await store.query("DELETE FROM player_sessions WHERE token_hash = $1", [sha256(token)]);
    res.clearCookie(COOKIE_NAME, cookieOptions());
    res.json({ ok: true });
});

router.get("/me", async (req, res) => {
    const player = await currentPlayer(req);
    if (!player) return res.status(401).json({ error: "Not logged in" });
    res.json({ username: player.username });
});

router.get("/profile", async (req, res) => {
    const player = await currentPlayer(req);
    if (!player) return res.status(401).json({ error: "Not logged in" });
    const row = await store.one("SELECT data, updated_at FROM player_profiles WHERE player_id = $1", [player.id]);
    res.json({ profile: row ? JSON.parse(row.data) : {}, updatedAt: row ? row.updated_at : null });
});

router.put("/profile", async (req, res) => {
    const player = await currentPlayer(req);
    if (!player) return res.status(401).json({ error: "Not logged in" });
    const profile = req.body && req.body.profile;
    if (!profile || typeof profile !== "object" || Array.isArray(profile)) {
        return res.status(400).json({ error: "Invalid profile" });
    }
    const data = JSON.stringify(profile);
    if (Buffer.byteLength(data) > MAX_PROFILE_BYTES) return res.status(413).json({ error: "Profile too large" });
    await store.query(`
        INSERT INTO player_profiles (player_id, data) VALUES ($1, $2)
        ON CONFLICT (player_id) DO UPDATE SET data = excluded.data, updated_at = ${store.NOW}
    `, [player.id, data]);
    res.json({ ok: true });
});

module.exports = { router };
