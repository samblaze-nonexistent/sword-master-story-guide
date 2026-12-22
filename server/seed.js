// Loads server/seed/initial-data.json into the database.
// Runs automatically on first start (empty database), or manually with
// `npm run seed -- --force` to overwrite existing items with the seed data.
const path = require("node:path");
const fs = require("node:fs");
const store = require("./db");

const SEED_FILE = path.join(__dirname, "seed", "initial-data.json");

function seed() {
    const { collections, settings } = JSON.parse(fs.readFileSync(SEED_FILE, "utf8"));

    store.transaction(() => {
        for (const [collection, items] of Object.entries(collections)) {
            items.forEach((item, index) => store.upsertItem(collection, item, index));
        }
        for (const [key, value] of Object.entries(settings)) {
            store.setSetting(key, value);
        }
    });

    return Object.fromEntries(
        Object.entries(collections).map(([name, items]) => [name, items.length])
    );
}

// Brings an existing database up to date with the seed file, without
// touching what was edited in the admin: items that are in the seed but not
// in the database are added, and existing items only get the fields they do
// not have yet (e.g. `rarity`). Each seed item is handled once (kept in the
// seed_synced table), so an item deleted in the admin does not come back on
// the next start.
function syncSeed() {
    const { collections } = JSON.parse(fs.readFileSync(SEED_FILE, "utf8"));
    store.db.exec(`
        CREATE TABLE IF NOT EXISTS seed_synced (
            collection  TEXT NOT NULL,
            id          TEXT NOT NULL,
            PRIMARY KEY (collection, id)
        );
    `);
    const isSynced = store.db.prepare("SELECT 1 FROM seed_synced WHERE collection = ? AND id = ?");
    const markSynced = store.db.prepare("INSERT OR IGNORE INTO seed_synced (collection, id) VALUES (?, ?)");
    const counts = { added: 0, updated: 0 };

    store.transaction(() => {
        for (const [collection, items] of Object.entries(collections)) {
            items.forEach((item, index) => {
                const id = String(item.id);
                if (isSynced.get(collection, id)) return;
                markSynced.run(collection, id);
                const current = store.getItem(collection, id);
                if (!current) {
                    store.upsertItem(collection, item, index);
                    counts.added++;
                    return;
                }
                const missing = Object.keys(item).filter(key => !(key in current));
                if (missing.length === 0) return;
                missing.forEach(key => { current[key] = item[key]; });
                store.upsertItem(collection, current, store.getItemPosition(collection, id));
                counts.updated++;
            });
        }
    });

    return counts;
}

module.exports = { seed, syncSeed };

if (require.main === module) {
    if (!store.isEmpty() && !process.argv.includes("--force")) {
        console.log("Database already contains data. Use `npm run seed -- --force` to overwrite.");
        process.exit(0);
    }
    console.log("Seeded:", seed());
}
