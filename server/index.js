const path = require("node:path");
const express = require("express");
const store = require("./db");
const { seed, syncSeed } = require("./seed");
const auth = require("./auth");
const uploads = require("./uploads");

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, "..", "public");

// Tables, seed data, image bucket and first admin, before serving requests.
async function prepare() {
    await store.init();
    if (await store.isEmpty()) {
        console.log("Empty database, importing seed data:", await seed());
    }
    console.log("Seed sync:", await syncSeed());
    await uploads.ensureBucket();

    // On a host without a terminal, the first admin can be created from the
    // ADMIN_USERNAME / ADMIN_PASSWORD environment variables. An existing
    // account is never modified (use `npm run create-admin` for that).
    const { ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;
    if (ADMIN_USERNAME && ADMIN_PASSWORD) {
        if (ADMIN_PASSWORD.length < 10) {
            console.error("ADMIN_PASSWORD must be at least 10 characters: admin not created.");
        } else if (!(await auth.userExists(ADMIN_USERNAME))) {
            await auth.createOrUpdateUser(ADMIN_USERNAME, ADMIN_PASSWORD);
            console.log(`Admin "${ADMIN_USERNAME}" created from environment variables.`);
        }
    }
}

const app = express();
app.disable("x-powered-by");
// Behind a reverse proxy (hosting), set TRUST_PROXY=1 so req.ip is the
// real client IP (used by the login rate limiter).
if (process.env.TRUST_PROXY) app.set("trust proxy", Number(process.env.TRUST_PROXY) || process.env.TRUST_PROXY);

app.use((req, res, next) => {
    res.set("X-Content-Type-Options", "nosniff");
    res.set("X-Frame-Options", "DENY");
    res.set("Referrer-Policy", "same-origin");
    next();
});

app.use(express.json({ limit: "1mb" }));
app.use("/api", auth.loadUser);

// ---------- Auth & admin API ----------

app.use("/api", auth.checkOrigin);
app.use("/api/auth", auth.router);
app.use("/api/admin", require("./admin"));
app.use("/api/players", require("./players").router);

// ---------- Public API (read-only) ----------

const api = express.Router();

api.get("/health", (req, res) => {
    res.json({ ok: true });
});

api.get("/settings", async (req, res) => {
    res.json(await store.listSettings());
});

api.get("/settings/:key", async (req, res) => {
    const value = await store.getSetting(req.params.key);
    if (value === null) return res.status(404).json({ error: "Setting not found" });
    res.json(value);
});

api.param("collection", (req, res, next, collection) => {
    if (!store.COLLECTIONS.includes(collection)) {
        return res.status(404).json({ error: "Unknown collection" });
    }
    next();
});

api.get("/:collection", async (req, res) => {
    res.json(await store.listItems(req.params.collection));
});

api.get("/:collection/:id", async (req, res) => {
    const item = await store.getItem(req.params.collection, req.params.id);
    if (!item) return res.status(404).json({ error: "Not found" });
    res.json(item);
});

api.use((req, res) => res.status(404).json({ error: "Not found" }));

app.use("/api", api);

// ---------- Front-end ----------

// Data scripts (js/data.js, js/weaponsData.js, js/packGuideData.js),
// generated from the database.
app.use(require("./dataScripts"));

// Images uploaded from the admin panel.
app.use("/uploads", uploads.serveUploads);

app.use(express.static(PUBLIC_DIR, { extensions: ["html"] }));

app.use((req, res) => {
    res.status(404).send("Page not found");
});

// ---------- Error handler ----------

app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
});

prepare()
    .then(() => app.listen(PORT, () => {
        console.log(`LunaArchive running on http://localhost:${PORT}`);
    }))
    .catch(err => {
        console.error("Startup failed:", err);
        process.exit(1);
    });
