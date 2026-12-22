const path = require("node:path");
const express = require("express");
const store = require("./db");
const { seed, syncSeed } = require("./seed");
const auth = require("./auth");

const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, "..", "public");

if (store.isEmpty()) {
    console.log("Empty database, importing seed data:", seed());
}
console.log("Seed sync:", syncSeed());

// On a host without a terminal (Railway…), the first admin can be created
// from the ADMIN_USERNAME / ADMIN_PASSWORD environment variables. An
// existing account is never modified (use `npm run create-admin` for that).
const { ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;
if (ADMIN_USERNAME && ADMIN_PASSWORD) {
    if (ADMIN_PASSWORD.length < 10) {
        console.error("ADMIN_PASSWORD must be at least 10 characters: admin not created.");
    } else if (!auth.userExists(ADMIN_USERNAME)) {
        auth.createOrUpdateUser(ADMIN_USERNAME, ADMIN_PASSWORD)
            .then(() => console.log(`Admin "${ADMIN_USERNAME}" created from environment variables.`))
            .catch(err => console.error("Could not create admin:", err));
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
app.use(auth.loadUser);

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

api.get("/settings", (req, res) => {
    res.json(store.listSettings());
});

api.get("/settings/:key", (req, res) => {
    const value = store.getSetting(req.params.key);
    if (value === null) return res.status(404).json({ error: "Setting not found" });
    res.json(value);
});

api.param("collection", (req, res, next, collection) => {
    if (!store.COLLECTIONS.includes(collection)) {
        return res.status(404).json({ error: "Unknown collection" });
    }
    next();
});

api.get("/:collection", (req, res) => {
    res.json(store.listItems(req.params.collection));
});

api.get("/:collection/:id", (req, res) => {
    const item = store.getItem(req.params.collection, req.params.id);
    if (!item) return res.status(404).json({ error: "Not found" });
    res.json(item);
});

api.use((req, res) => res.status(404).json({ error: "Not found" }));

app.use("/api", api);

// ---------- Front-end ----------

// Data scripts (js/data.js, js/weaponsData.js, js/packGuideData.js),
// generated from the database.
app.use(require("./dataScripts"));

// Images uploaded from the admin panel (data/uploads).
app.use("/uploads", require("./uploads").serveUploads);

app.use(express.static(PUBLIC_DIR, { extensions: ["html"] }));

app.use((req, res) => {
    res.status(404).send("Page not found");
});

// ---------- Error handler ----------

app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
    console.log(`LunaArchive running on http://localhost:${PORT}`);
});
