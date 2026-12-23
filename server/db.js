// Postgres access layer (Supabase).
//
// Game data changes every month, so each entity is stored as a JSON
// document: new fields can be added from the admin panel without any
// database migration.
const { AsyncLocalStorage } = require("node:async_hooks");
const { Pool } = require("pg");

const { DATABASE_URL, DATABASE_CA } = process.env;
if (!DATABASE_URL) {
    throw new Error("DATABASE_URL is missing (Supabase: Connect > Session pooler).");
}

const local = /@(localhost|127\.0\.0\.1)[:/]/.test(DATABASE_URL);
const pool = new Pool({
    connectionString: DATABASE_URL,
    max: 5,
    ssl: local ? false : DATABASE_CA ? { ca: DATABASE_CA } : { rejectUnauthorized: false }
});
pool.on("error", err => console.error("Database connection lost:", err.message));

// Collections exposed by the API. Anything else is rejected.
const COLLECTIONS = ["heroes", "weapons", "packs", "coupons"];

// Queries made inside transaction() use that transaction's connection.
const current = new AsyncLocalStorage();
const query = (sql, params) => (current.getStore() || pool).query(sql, params);
const one = async (sql, params) => (await query(sql, params)).rows[0] || null;

// Same "YYYY-MM-DD HH:MM:SS" (UTC) text format everywhere.
const NOW = "to_char(now() AT TIME ZONE 'utc', 'YYYY-MM-DD HH24:MI:SS')";

// Row level security is enabled with no policy: Supabase's public Data API
// cannot read these tables. The server connects as their owner.
const TABLES = {
    items: `collection TEXT NOT NULL, id TEXT NOT NULL, position INTEGER NOT NULL DEFAULT 0,
            data TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT ${NOW}, PRIMARY KEY (collection, id)`,
    settings: `key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT ${NOW}`,
    seed_synced: `collection TEXT NOT NULL, id TEXT NOT NULL, PRIMARY KEY (collection, id)`,
    users: `id SERIAL PRIMARY KEY, username TEXT NOT NULL, password_hash TEXT NOT NULL,
            created_at TEXT NOT NULL DEFAULT ${NOW}`,
    sessions: `token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            expires_at BIGINT NOT NULL, created_at TEXT NOT NULL DEFAULT ${NOW}`,
    players: `id SERIAL PRIMARY KEY, username TEXT NOT NULL, password_hash TEXT NOT NULL,
            created_at TEXT NOT NULL DEFAULT ${NOW}`,
    player_sessions: `token_hash TEXT PRIMARY KEY, player_id INTEGER NOT NULL REFERENCES players(id) ON DELETE CASCADE,
            expires_at BIGINT NOT NULL`,
    player_profiles: `player_id INTEGER PRIMARY KEY REFERENCES players(id) ON DELETE CASCADE,
            data TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT ${NOW}`
};

async function init() {
    for (const [name, columns] of Object.entries(TABLES)) {
        await query(`CREATE TABLE IF NOT EXISTS ${name} (${columns})`);
        await query(`ALTER TABLE ${name} ENABLE ROW LEVEL SECURITY`);
    }
    // Usernames are unique whatever their letter case.
    for (const name of ["users", "players"]) {
        await query(`CREATE UNIQUE INDEX IF NOT EXISTS ${name}_username ON ${name} (lower(username))`);
    }
}

async function listItems(collection) {
    const { rows } = await query("SELECT data FROM items WHERE collection = $1 ORDER BY position, id", [collection]);
    return rows.map(row => JSON.parse(row.data));
}

async function getItem(collection, id) {
    const row = await one("SELECT data FROM items WHERE collection = $1 AND id = $2", [collection, String(id)]);
    return row ? JSON.parse(row.data) : null;
}

async function upsertItem(collection, item, position = 0) {
    await query(`
        INSERT INTO items (collection, id, position, data) VALUES ($1, $2, $3, $4)
        ON CONFLICT (collection, id) DO UPDATE SET
            position = excluded.position, data = excluded.data, updated_at = ${NOW}
    `, [collection, String(item.id), position, JSON.stringify(item)]);
}

// Position of an existing item, or null if it does not exist.
async function getItemPosition(collection, id) {
    const row = await one("SELECT position FROM items WHERE collection = $1 AND id = $2", [collection, String(id)]);
    return row ? row.position : null;
}

async function nextPosition(collection) {
    return (await one("SELECT COALESCE(MAX(position), -1) + 1 AS p FROM items WHERE collection = $1", [collection])).p;
}

// Returns true if an item was deleted.
async function deleteItem(collection, id) {
    const result = await query("DELETE FROM items WHERE collection = $1 AND id = $2", [collection, String(id)]);
    return result.rowCount > 0;
}

async function getSetting(key) {
    const row = await one("SELECT value FROM settings WHERE key = $1", [key]);
    return row ? JSON.parse(row.value) : null;
}

async function listSettings() {
    const { rows } = await query("SELECT key, value FROM settings ORDER BY key");
    return Object.fromEntries(rows.map(row => [row.key, JSON.parse(row.value)]));
}

async function setSetting(key, value) {
    await query(`
        INSERT INTO settings (key, value) VALUES ($1, $2)
        ON CONFLICT (key) DO UPDATE SET value = excluded.value, updated_at = ${NOW}
    `, [key, JSON.stringify(value)]);
}

async function isEmpty() {
    return !(await one("SELECT 1 FROM items LIMIT 1"));
}

async function transaction(fn) {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const result = await current.run(client, fn);
        await client.query("COMMIT");
        return result;
    } catch (err) {
        await client.query("ROLLBACK");
        throw err;
    } finally {
        client.release();
    }
}

module.exports = {
    query, one, init, NOW, close: () => pool.end(),
    COLLECTIONS, listItems, getItem, upsertItem, getItemPosition, nextPosition, deleteItem,
    getSetting, listSettings, setSetting, isEmpty, transaction
};
