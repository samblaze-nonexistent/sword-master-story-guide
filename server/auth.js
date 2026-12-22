// Admin authentication: password hashing, sessions, login rate limiting.
const crypto = require("node:crypto");
const { promisify } = require("node:util");
const express = require("express");
const { db } = require("./db");

const scrypt = promisify(crypto.scrypt);

const COOKIE_NAME = "luna_session";
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const IS_PRODUCTION = process.env.NODE_ENV === "production";

// ---------- Password hashing (scrypt) ----------
// Stored format: scrypt$N$r$p$saltBase64$hashBase64

const SCRYPT_PARAMS = { N: 16384, r: 8, p: 1 };
const KEY_LENGTH = 64;

async function hashPassword(password) {
    const salt = crypto.randomBytes(16);
    const { N, r, p } = SCRYPT_PARAMS;
    const hash = await scrypt(password, salt, KEY_LENGTH, { N, r, p });
    return ["scrypt", N, r, p, salt.toString("base64"), hash.toString("base64")].join("$");
}

async function verifyPassword(password, stored) {
    const [algo, N, r, p, saltB64, hashB64] = String(stored).split("$");
    if (algo !== "scrypt") return false;
    const expected = Buffer.from(hashB64, "base64");
    const actual = await scrypt(password, Buffer.from(saltB64, "base64"), expected.length, {
        N: Number(N), r: Number(r), p: Number(p)
    });
    return crypto.timingSafeEqual(actual, expected);
}

// Used when the username does not exist, so that the response time does
// not reveal which usernames are valid.
const DUMMY_HASH_PROMISE = hashPassword(crypto.randomBytes(16).toString("hex"));

// ---------- Users ----------

const userStatements = {
    byName: db.prepare("SELECT id, username, password_hash FROM users WHERE username = ?"),
    insert: db.prepare("INSERT INTO users (username, password_hash) VALUES (?, ?)"),
    updatePassword: db.prepare("UPDATE users SET password_hash = ? WHERE username = ?")
};

async function createOrUpdateUser(username, password) {
    const hash = await hashPassword(password);
    if (userStatements.byName.get(username)) {
        userStatements.updatePassword.run(hash, username);
        // Changing a password logs out every open session of that user.
        db.prepare("DELETE FROM sessions WHERE user_id = (SELECT id FROM users WHERE username = ?)").run(username);
        return "updated";
    }
    userStatements.insert.run(username, hash);
    return "created";
}

// ---------- Sessions ----------

const sessionStatements = {
    insert: db.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)"),
    find: db.prepare(`
        SELECT users.id, users.username FROM sessions
        JOIN users ON users.id = sessions.user_id
        WHERE sessions.token_hash = ? AND sessions.expires_at > ?
    `),
    delete: db.prepare("DELETE FROM sessions WHERE token_hash = ?"),
    purgeExpired: db.prepare("DELETE FROM sessions WHERE expires_at <= ?")
};

const sha256 = value => crypto.createHash("sha256").update(value).digest("hex");

function createSession(userId) {
    sessionStatements.purgeExpired.run(Date.now());
    const token = crypto.randomBytes(32).toString("base64url");
    sessionStatements.insert.run(sha256(token), userId, Date.now() + SESSION_DURATION_MS);
    return token;
}

function readSessionToken(req) {
    const header = req.headers.cookie || "";
    for (const part of header.split(";")) {
        const [name, ...rest] = part.trim().split("=");
        if (name === COOKIE_NAME) return decodeURIComponent(rest.join("="));
    }
    return null;
}

function cookieOptions() {
    return {
        httpOnly: true,          // not readable from JavaScript (XSS)
        sameSite: "strict",      // not sent by other sites (CSRF)
        secure: IS_PRODUCTION,   // HTTPS only once deployed
        path: "/"
    };
}

// Attaches req.user when a valid session cookie is present.
function loadUser(req, res, next) {
    const token = readSessionToken(req);
    req.user = token ? sessionStatements.find.get(sha256(token), Date.now()) || null : null;
    next();
}

function requireAdmin(req, res, next) {
    if (!req.user) return res.status(401).json({ error: "Authentication required" });
    next();
}

// Extra CSRF protection for state-changing requests: a browser always
// sends Origin on cross-site POST/PUT/DELETE, so reject foreign origins.
function checkOrigin(req, res, next) {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
    const origin = req.headers.origin;
    if (!origin) return next();
    let host = null;
    try { host = new URL(origin).host; } catch { /* "null" or malformed origin */ }
    if (host !== req.headers.host) return res.status(403).json({ error: "Forbidden origin" });
    next();
}

// ---------- Login rate limiting (in memory) ----------

// 5 failures per IP, and a higher limit per username (so a single
// attacker cannot lock the real admin out too easily), over 15 minutes.
const LIMITS = { ip: 5, user: 20 };
const LOCK_WINDOW_MS = 15 * 60 * 1000;
const failures = new Map(); // key -> { count, first }

function failureKeys(req, username) {
    return [`ip:${req.ip}`, `user:${String(username).toLowerCase()}`];
}

const limitFor = key => LIMITS[key.slice(0, key.indexOf(":"))];

function retryAfterSeconds(keys) {
    const now = Date.now();
    let wait = 0;
    for (const key of keys) {
        const entry = failures.get(key);
        if (!entry) continue;
        if (now - entry.first > LOCK_WINDOW_MS) failures.delete(key);
        else if (entry.count >= limitFor(key)) {
            wait = Math.max(wait, Math.ceil((entry.first + LOCK_WINDOW_MS - now) / 1000));
        }
    }
    return wait;
}

function recordFailure(keys) {
    const now = Date.now();
    for (const key of keys) {
        const entry = failures.get(key);
        if (!entry || now - entry.first > LOCK_WINDOW_MS) failures.set(key, { count: 1, first: now });
        else entry.count++;
    }
}

// ---------- Routes: /api/auth ----------

const router = express.Router();

router.post("/login", async (req, res, next) => {
    try {
        const { username, password } = req.body || {};
        if (typeof username !== "string" || typeof password !== "string" || !username || !password) {
            return res.status(400).json({ error: "Username and password are required" });
        }

        const keys = failureKeys(req, username);
        const wait = retryAfterSeconds(keys);
        if (wait > 0) {
            res.set("Retry-After", String(wait));
            return res.status(429).json({ error: "Too many attempts, try again later", retryAfter: wait });
        }

        const user = userStatements.byName.get(username);
        const ok = await verifyPassword(password, user ? user.password_hash : await DUMMY_HASH_PROMISE);

        if (!user || !ok) {
            recordFailure(keys);
            return res.status(401).json({ error: "Invalid username or password" });
        }

        keys.forEach(key => failures.delete(key));
        const token = createSession(user.id);
        res.cookie(COOKIE_NAME, token, { ...cookieOptions(), maxAge: SESSION_DURATION_MS });
        res.json({ username: user.username });
    } catch (err) {
        next(err);
    }
});

router.post("/logout", (req, res) => {
    const token = readSessionToken(req);
    if (token) sessionStatements.delete.run(sha256(token));
    res.clearCookie(COOKIE_NAME, cookieOptions());
    res.json({ ok: true });
});

router.get("/me", (req, res) => {
    if (!req.user) return res.status(401).json({ error: "Not logged in" });
    res.json({ username: req.user.username });
});

module.exports = {
    hashPassword,
    verifyPassword,
    sha256,
    readCookie: (req, name) => {
        for (const part of (req.headers.cookie || "").split(";")) {
            const [key, ...rest] = part.trim().split("=");
            if (key === name) return decodeURIComponent(rest.join("="));
        }
        return null;
    },
    cookieOptions,
    router,
    loadUser,
    requireAdmin,
    checkOrigin,
    createOrUpdateUser,
    userExists: username => Boolean(userStatements.byName.get(username))
};
