// SQLite access layer (uses the SQLite module built into Node >= 22.13).
//
// Game data changes every month, so each entity is stored as a JSON
// document: new fields can be added from the admin panel without any
// database migration.
const path = require("node:path");
const fs = require("node:fs");
const { DatabaseSync } = require("node:sqlite");

const DB_PATH = process.env.DB_PATH || path.join(__dirname, "..", "data", "lunaarchive.db");

// Collections exposed by the API. Anything else is rejected.
const COLLECTIONS = ["heroes", "weapons", "packs", "coupons"];

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
const db = new DatabaseSync(DB_PATH);

db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS items (
        collection  TEXT    NOT NULL,
        id          TEXT    NOT NULL,
        position    INTEGER NOT NULL DEFAULT 0,
        data        TEXT    NOT NULL,
        updated_at  TEXT    NOT NULL DEFAULT (datetime('now')),
        PRIMARY KEY (collection, id)
    );

    CREATE TABLE IF NOT EXISTS settings (
        key         TEXT PRIMARY KEY,
        value       TEXT NOT NULL,
        updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS users (
        id             INTEGER PRIMARY KEY AUTOINCREMENT,
        username       TEXT NOT NULL UNIQUE COLLATE NOCASE,
        password_hash  TEXT NOT NULL,
        created_at     TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Only a SHA-256 hash of the session token is stored: a leaked
    -- database does not allow hijacking open sessions.
    CREATE TABLE IF NOT EXISTS sessions (
        token_hash  TEXT PRIMARY KEY,
        user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        expires_at  INTEGER NOT NULL,
        created_at  TEXT NOT NULL DEFAULT (datetime('now'))
    );
`);

const statements = {
    list: db.prepare("SELECT data FROM items WHERE collection = ? ORDER BY position, id"),
    get: db.prepare("SELECT data FROM items WHERE collection = ? AND id = ?"),
    upsert: db.prepare(`
        INSERT INTO items (collection, id, position, data) VALUES (?, ?, ?, ?)
        ON CONFLICT (collection, id) DO UPDATE SET
            position = excluded.position,
            data = excluded.data,
            updated_at = datetime('now')
    `),
    getPosition: db.prepare("SELECT position FROM items WHERE collection = ? AND id = ?"),
    nextPosition: db.prepare("SELECT COALESCE(MAX(position), -1) + 1 AS p FROM items WHERE collection = ?"),
    delete: db.prepare("DELETE FROM items WHERE collection = ? AND id = ?"),
    count: db.prepare("SELECT COUNT(*) AS n FROM items"),
    getSetting: db.prepare("SELECT value FROM settings WHERE key = ?"),
    listSettings: db.prepare("SELECT key, value FROM settings ORDER BY key"),
    upsertSetting: db.prepare(`
        INSERT INTO settings (key, value) VALUES (?, ?)
        ON CONFLICT (key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
    `)
};

function listItems(collection) {
    return statements.list.all(collection).map(row => JSON.parse(row.data));
}

function getItem(collection, id) {
    const row = statements.get.get(collection, String(id));
    return row ? JSON.parse(row.data) : null;
}

function upsertItem(collection, item, position = 0) {
    statements.upsert.run(collection, String(item.id), position, JSON.stringify(item));
}

// Position of an existing item, or null if it does not exist.
function getItemPosition(collection, id) {
    const row = statements.getPosition.get(collection, String(id));
    return row ? row.position : null;
}

function nextPosition(collection) {
    return statements.nextPosition.get(collection).p;
}

// Returns true if an item was deleted.
function deleteItem(collection, id) {
    return statements.delete.run(collection, String(id)).changes > 0;
}

function getSetting(key) {
    const row = statements.getSetting.get(key);
    return row ? JSON.parse(row.value) : null;
}

function listSettings() {
    return Object.fromEntries(
        statements.listSettings.all().map(row => [row.key, JSON.parse(row.value)])
    );
}

function setSetting(key, value) {
    statements.upsertSetting.run(key, JSON.stringify(value));
}

function isEmpty() {
    return statements.count.get().n === 0;
}

function transaction(fn) {
    db.exec("BEGIN");
    try {
        const result = fn();
        db.exec("COMMIT");
        return result;
    } catch (err) {
        db.exec("ROLLBACK");
        throw err;
    }
}

module.exports = {
    db,
    COLLECTIONS,
    listItems,
    getItem,
    upsertItem,
    getItemPosition,
    nextPosition,
    deleteItem,
    getSetting,
    listSettings,
    setSetting,
    isEmpty,
    transaction
};
