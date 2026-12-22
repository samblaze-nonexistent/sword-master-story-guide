// One-off script: extracts the data that was hard-coded in the legacy
// front-end JS files (kept in server/seed/legacy/) and writes it to
// server/seed/initial-data.json.
// Usage: npm run extract
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const JS_DIR = path.join(__dirname, "..", "seed", "legacy");
const OUT = path.join(__dirname, "..", "seed", "initial-data.json");

function evalScript(file, expression, cutBefore) {
    let src = fs.readFileSync(path.join(JS_DIR, file), "utf8");
    // Some files mix data and DOM code: keep only the data part.
    if (cutBefore) src = src.slice(0, src.indexOf(cutBefore));
    return vm.runInNewContext(`${src}\n;(${expression})`, {});
}

function slugify(text) {
    return String(text)
        .toLowerCase()
        .normalize("NFD").replace(/[̀-ͯ]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
}

const { heroes, couponCodes } = evalScript("data.js", "{ heroes, couponCodes }");
const { weapons } = evalScript("weapons.js", "{ weapons }", "const weaponList");
const { PACK_GUIDE_DATA, PACK_CATEGORY_LABELS, PACK_GUIDE_WEIGHTS } = evalScript(
    "packGuideData.js",
    "{ PACK_GUIDE_DATA, PACK_CATEGORY_LABELS, PACK_GUIDE_WEIGHTS }"
);

// Sanity checks: ids must be unique, the front-end relies on them.
function assertUnique(list, label) {
    const seen = new Set();
    for (const item of list) {
        if (item.id === undefined) throw new Error(`${label}: missing id on ${item.name}`);
        if (seen.has(String(item.id))) throw new Error(`${label}: duplicate id ${item.id}`);
        seen.add(String(item.id));
    }
}

// The legacy pack list contains the same pack twice (once with short notes,
// once with detailed ones). Keep a single entry at its first position, with
// the content of the last occurrence.
function dedupeById(list, label) {
    const byId = new Map();
    for (const item of list) {
        if (byId.has(item.id)) console.warn(`! ${label}: duplicate id "${item.id}" merged (last one kept)`);
        byId.set(item.id, item);
    }
    return [...byId.values()];
}

const data = {
    collections: {
        heroes,
        weapons: weapons.map(w => ({ id: slugify(w.name), ...w })),
        packs: dedupeById(PACK_GUIDE_DATA, "packs"),
        coupons: couponCodes.map(c => ({ id: c.code, ...c }))
    },
    settings: {
        packCategoryLabels: PACK_CATEGORY_LABELS,
        packGuideWeights: PACK_GUIDE_WEIGHTS
    }
};

for (const [name, list] of Object.entries(data.collections)) assertUnique(list, name);

fs.writeFileSync(OUT, JSON.stringify(data, null, 2) + "\n", "utf8");

for (const [name, list] of Object.entries(data.collections)) {
    console.log(`${name.padEnd(8)} ${list.length}`);
}
console.log(`-> ${path.relative(process.cwd(), OUT)}`);
