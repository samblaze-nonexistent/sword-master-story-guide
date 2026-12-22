// Player accounts (/api/players): anyone can create one to save their game
// profile (Growth bonuses, hero stats). Completely separate from the admin
// accounts (users / sessions tables): a player account has no admin access.
const crypto = require("node:crypto");
const express = require("express");
const { db } = require("./db");
const { hashPassword, verifyPassword, sha256, readCookie, cookieOptions } = require("./auth");

const COOKIE_NAME = "luna_player";
const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const MAX_PROFILE_BYTES = 200 * 1024;
const USERNAME = /^[A-Za-z0-9_-]{3,24}$/;
const MIN_PASSWORD = 8;
const MAX_PASSWORD = 200;

db.exec(`
    CREATE TABLE IF NOT EXISTS players (
        id             INTEGER PRIMARY KEY AUTOINCREMENT,
        username       TEXT NOT NULL UNIQUE COLLATE NOCASE,
        password_hash  TEXT NOT NULL,
        created_at     TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Only a SHA-256 hash of the session token is stored.
    CREATE TABLE IF NOT EXISTS player_sessions (
        token_hash  TEXT PRIMARY KEY,
        player_id   INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
        expires_at  INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS player_profiles (
        player_id   INTEGER PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
        data        TEXT NOT NULL,
        updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );
`);

const q = {
    byName: db.prepare("SELECT id, username, password_hash FROM players WHERE username = ?"),
    insert: db.prepare("INSERT INTO players (username, password_hash) VALUES (?, ?)"),
    sessionInsert: db.prepare("INSERT INTO player_sessions (token_hash, player_id, expires_at) VALUES (?, ?, ?)"),
    sessionFind: db.prepare(`
        SELECT players.id, players.username FROM player_sessions
        JOIN players ON players.id = player_sessions.player_id
        WHERE player_sessions.token_hash = ? AND player_sessions.expires_at > ?
    `),
    sessionDelete: db.prepare("DELETE FROM player_sessions WHERE token_hash = ?"),
    sessionPurge: db.prepare("DELETE FROM player_sessions WHERE expires_at <= ?"),
    profileGet: db.prepare("SELECT data, updated_at FROM player_profiles WHERE player_id = ?"),
    profileSet: db.prepare(`
        INSERT INTO player_profiles (player_id, data, updated_at) VALUES (?, ?, datetime('now'))
        ON CONFLICT(player_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at
    `)
};

const DUMMY_HASH = hashPassword(crypto.randomBytes(16).toString("hex"));

function startSession(res, playerId) {
    q.sessionPurge.run(Date.now());
    const token = crypto.randomBytes(32).toString("base64url");
    q.sessionInsert.run(sha256(token), playerId, Date.now() + SESSION_DURATION_MS);
    res.cookie(COOKIE_NAME, token, { ...cookieOptions(), maxAge: SESSION_DURATION_MS });
}

function currentPlayer(req) {
    const token = readCookie(req, COOKIE_NAME);
    return token ? q.sessionFind.get(sha256(token), Date.now()) || null : null;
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
        if (q.byName.get(c.username)) return res.status(409).json({ error: "This username is taken" });
        const { lastInsertRowid } = q.insert.run(c.username, await hashPassword(c.password));
        startSession(res, Number(lastInsertRowid));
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
        const player = q.byName.get(c.username);
        const ok = await verifyPassword(c.password, player ? player.password_hash : await DUMMY_HASH);
        if (!player || !ok) return res.status(401).json({ error: "Invalid username or password" });
        startSession(res, player.id);
        res.json({ username: player.username });
    } catch (err) {
        next(err);
    }
});

router.post("/logout", (req, res) => {
    const token = readCookie(req, COOKIE_NAME);
    if (token) q.sessionDelete.run(sha256(token));
    res.clearCookie(COOKIE_NAME, cookieOptions());
    res.json({ ok: true });
});

router.get("/me", (req, res) => {
    const player = currentPlayer(req);
    if (!player) return res.status(401).json({ error: "Not logged in" });
    res.json({ username: player.username });
});

router.get("/profile", (req, res) => {
    const player = currentPlayer(req);
    if (!player) return res.status(401).json({ error: "Not logged in" });
    const row = q.profileGet.get(player.id);
    res.json({ profile: row ? JSON.parse(row.data) : {}, updatedAt: row ? row.updated_at : null });
});

router.put("/profile", (req, res) => {
    const player = currentPlayer(req);
    if (!player) return res.status(401).json({ error: "Not logged in" });
    const profile = req.body && req.body.profile;
    if (!profile || typeof profile !== "object" || Array.isArray(profile)) {
        return res.status(400).json({ error: "Invalid profile" });
    }
    const data = JSON.stringify(profile);
    if (Buffer.byteLength(data) > MAX_PROFILE_BYTES) return res.status(413).json({ error: "Profile too large" });
    q.profileSet.run(player.id, data);
    res.json({ ok: true });
});

module.exports = { router };
