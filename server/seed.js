// Loads server/seed/initial-data.json into the database.
// Runs automatically on first start (empty database), or manually with
// `npm run seed -- --force` to overwrite existing items with the seed data.
const path = require("node:path");
const fs = require("node:fs");
const store = require("./db");

const SEED_FILE = path.join(__dirname, "seed", "initial-data.json");

async function seed() {
    const { collections, settings } = JSON.parse(fs.readFileSync(SEED_FILE, "utf8"));

    await store.transaction(async () => {
        for (const [collection, items] of Object.entries(collections)) {
            for (const [index, item] of items.entries()) await store.upsertItem(collection, item, index);
        }
        for (const [key, value] of Object.entries(settings)) {
            await store.setSetting(key, value);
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
async function syncSeed() {
    const { collections } = JSON.parse(fs.readFileSync(SEED_FILE, "utf8"));
    // Read once: one query per item would slow down every start.
    const { rows } = await store.query("SELECT collection, id FROM seed_synced");
    const synced = new Set(rows.map(row => `${row.collection}/${row.id}`));
    const counts = { added: 0, updated: 0 };

    await store.transaction(async () => {
        for (const [collection, items] of Object.entries(collections)) {
            for (const [index, item] of items.entries()) {
                const id = String(item.id);
                if (synced.has(`${collection}/${id}`)) continue;
                await store.query(
                    "INSERT INTO seed_synced (collection, id) VALUES ($1, $2) ON CONFLICT DO NOTHING", [collection, id]);
                const current = await store.getItem(collection, id);
                if (!current) {
                    await store.upsertItem(collection, item, index);
                    counts.added++;
                    continue;
                }
                const missing = Object.keys(item).filter(key => !(key in current));
                if (missing.length === 0) continue;
                missing.forEach(key => { current[key] = item[key]; });
                await store.upsertItem(collection, current, await store.getItemPosition(collection, id));
                counts.updated++;
            }
        }
    });

    return counts;
}

module.exports = { seed, syncSeed };

if (require.main === module) {
    (async () => {
        await store.init();
        if (!(await store.isEmpty()) && !process.argv.includes("--force")) {
            console.log("Database already contains data. Use `npm run seed -- --force` to overwrite.");
        } else {
            console.log("Seeded:", await seed());
        }
        await store.close();
    })().catch(err => { console.error(err); process.exit(1); });
}
