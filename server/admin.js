// Admin API (/api/admin): every route here requires a logged-in admin.
const express = require("express");
const store = require("./db");
const { requireAdmin } = require("./auth");

const router = express.Router();
router.use(requireAdmin);

// Image uploads & library (before the /:collection routes).
router.use(require("./uploads").router);

function slugify(text) {
    return String(text)
        .toLowerCase()
        .normalize("NFD").replace(/[̀-ͯ]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}

// Heroes use numeric ids (hero.html?id=…, team builder); other
// collections use readable string ids.
async function generateId(collection, item) {
    if (collection === "heroes") {
        const ids = (await store.listItems("heroes")).map(h => Number(h.id)).filter(Number.isFinite);
        return ids.length ? Math.max(...ids) + 1 : 1;
    }
    if (collection === "coupons" && item.code) return String(item.code);
    return slugify(item.name || "");
}

function isPlainObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}

function requireJson(req, res, next) {
    if (!req.is("application/json")) return res.status(415).json({ error: "Expected application/json" });
    if (!isPlainObject(req.body)) return res.status(400).json({ error: "Body must be a JSON object" });
    next();
}

// ---------- Settings ----------

router.put("/settings/:key", requireJson, async (req, res) => {
    if ((await store.getSetting(req.params.key)) === null) {
        return res.status(404).json({ error: "Unknown setting" });
    }
    await store.setSetting(req.params.key, req.body);
    res.json(req.body);
});

// ---------- Collections ----------

router.param("collection", (req, res, next, collection) => {
    if (!store.COLLECTIONS.includes(collection)) {
        return res.status(404).json({ error: "Unknown collection" });
    }
    next();
});

// Create
router.post("/:collection", requireJson, async (req, res) => {
    const { collection } = req.params;
    const item = { ...req.body };

    if (item.id === undefined || item.id === "") item.id = await generateId(collection, item);
    if (item.id === "") return res.status(400).json({ error: "Cannot generate an id: provide a name" });
    if (collection === "heroes") item.id = Number(item.id);
    if (collection === "heroes" && !Number.isInteger(item.id)) {
        return res.status(400).json({ error: "Hero id must be an integer" });
    }
    if ((await store.getItemPosition(collection, item.id)) !== null) {
        return res.status(409).json({ error: `An item with id "${item.id}" already exists` });
    }

    await store.upsertItem(collection, item, await store.nextPosition(collection));
    res.status(201).json(item);
});

// Replace (keeps the item's position in the list)
router.put("/:collection/:id", requireJson, async (req, res) => {
    const { collection, id } = req.params;
    const position = await store.getItemPosition(collection, id);
    if (position === null) return res.status(404).json({ error: "Not found" });

    const existing = await store.getItem(collection, id);
    // The id is the URL one (keeps its original type, e.g. numeric for heroes).
    const item = { ...req.body, id: existing.id };
    await store.upsertItem(collection, item, position);
    res.json(item);
});

// Delete
router.delete("/:collection/:id", async (req, res) => {
    const { collection, id } = req.params;
    if (!await store.deleteItem(collection, id)) return res.status(404).json({ error: "Not found" });
    res.status(204).end();
});

router.use((req, res) => res.status(404).json({ error: "Not found" }));

module.exports = router;
