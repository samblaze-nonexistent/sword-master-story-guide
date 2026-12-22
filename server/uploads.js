// Image uploads (admin only) and image library listing.
//
// Uploaded files are stored in data/uploads/<folder>/ (next to the
// database, so they persist across code deployments) and served at
// /uploads/<folder>/<file>. Item data stores the relative path
// "uploads/<folder>/<file>", which works like the existing "images/…" paths.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const express = require("express");

const UPLOADS_DIR = process.env.UPLOADS_DIR || path.join(__dirname, "..", "data", "uploads");
const PUBLIC_IMAGES_DIR = path.join(__dirname, "..", "public", "images");
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

const FOLDERS = ["heroes", "weapons", "armors", "packs", "misc"];

// Detects the real image type from the first bytes (magic numbers),
// whatever the file name or declared Content-Type says.
// SVG is intentionally not supported (it can contain scripts).
function detectImageType(buffer) {
    const starts = (bytes, offset = 0) => bytes.every((b, i) => buffer[offset + i] === b);
    if (starts([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "png";
    if (starts([0xff, 0xd8, 0xff])) return "jpg";
    if (starts([0x47, 0x49, 0x46, 0x38])) return "gif";
    if (starts([0x52, 0x49, 0x46, 0x46]) && starts([0x57, 0x45, 0x42, 0x50], 8)) return "webp";
    return null;
}

function slugify(text) {
    return String(text)
        .toLowerCase()
        .normalize("NFD").replace(/[̀-ͯ]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 60);
}

const IMAGE_EXTENSIONS = /\.(png|jpe?g|gif|webp)$/i;

// Recursively lists image files under `dir`, as paths relative to `base`.
function listImages(dir, base) {
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) return listImages(full, base);
        if (!IMAGE_EXTENSIONS.test(entry.name)) return [];
        return [path.relative(base, full).split(path.sep).join("/")];
    });
}

// ---------- Admin routes (mounted under /api/admin, after requireAdmin) ----------

const router = express.Router();

router.post(
    "/uploads",
    express.raw({ type: () => true, limit: MAX_SIZE }),
    (req, res) => {
        const folder = String(req.query.folder || "misc");
        if (!FOLDERS.includes(folder)) {
            return res.status(400).json({ error: `Folder must be one of: ${FOLDERS.join(", ")}` });
        }
        if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
            return res.status(400).json({ error: "Empty file" });
        }

        const type = detectImageType(req.body);
        if (!type) {
            return res.status(415).json({ error: "Only PNG, JPEG, WebP and GIF images are allowed" });
        }

        // Name: readable part from the original name + random suffix, so
        // files are never overwritten and can be cached forever.
        const original = path.parse(String(req.query.name || "image")).name;
        const fileName = `${slugify(original) || "image"}-${crypto.randomBytes(4).toString("hex")}.${type}`;

        const targetDir = path.join(UPLOADS_DIR, folder);
        fs.mkdirSync(targetDir, { recursive: true });
        fs.writeFileSync(path.join(targetDir, fileName), req.body, { flag: "wx" });

        const relativePath = `uploads/${folder}/${fileName}`;
        res.status(201).json({ path: relativePath, size: req.body.length, type });
    }
);

// Every image available: the site's original images and the uploads.
router.get("/images", (req, res) => {
    const siteImages = listImages(PUBLIC_IMAGES_DIR, PUBLIC_IMAGES_DIR).map(p => `images/${p}`);
    const uploaded = listImages(UPLOADS_DIR, UPLOADS_DIR).map(p => `uploads/${p}`);
    res.json({ uploads: uploaded.sort(), images: siteImages.sort() });
});

// Errors from express.raw (file too large).
router.use("/uploads", (err, req, res, next) => {
    if (err.type === "entity.too.large") {
        return res.status(413).json({ error: `Image too large (max ${MAX_SIZE / 1024 / 1024} MB)` });
    }
    next(err);
});

// ---------- Public static serving of uploaded files ----------

const serveUploads = express.static(UPLOADS_DIR, {
    immutable: true,
    maxAge: "365d", // file names are unique, they never change
    index: false
});

module.exports = { router, serveUploads, UPLOADS_DIR, MAX_SIZE, FOLDERS };
