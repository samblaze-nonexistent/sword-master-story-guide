// Description of each editable collection: form fields, list columns,
// search. To add a field to a form, add one line in `fields`.
//
// Field types: text, textarea, number, date, select, image, section,
// stringList, objectList (sub-fields), tupleList (fixed columns).
// `key` can be nested: "passive.status.name".
// `suggestions: true` proposes the values already used in the collection.

const HERO_TIERS = ["SS", "S", "A", "B", "C", "D", "F"];
const PACK_TIERS = ["OP", "S", "A", "B", "C", "D", ["", "— (not ranked)"]];
// Same order as the in-game Equipment screen.
const EQUIPMENT_SLOTS = [
    ["weapon", "Weapon"],
    ["helmet", "Helmet"],
    ["armor", "Armor"],
    ["ring", "Ring"],
    ["boots", "Boots"],
    ["gloves", "Gloves"]
];
const ELEMENT_OPTIONS = [
    ["", "— Not set"],
    ["water", "Water"],
    ["fire", "Fire"],
    ["leaf", "Leaf"],
    ["light", "Light"],
    ["dark", "Dark"]
];
// Slot 1 is always Cain: only his element is picked.
// Slots 2-5: ally1 = { hero: id, element: "water" }, etc.
function teamFields(prefix = "") {
    return [
        { key: `${prefix}cain.element`, label: "Slot 1: Cain (fixed) element", type: "select", options: ELEMENT_OPTIONS, wide: true },
        ...[1, 2, 3, 4].flatMap(n => [
            { key: `${prefix}ally${n}.hero`, label: `Slot ${n + 1}: character`, type: "hero" },
            { key: `${prefix}ally${n}.element`, label: `Slot ${n + 1}: element`, type: "select", options: ELEMENT_OPTIONS }
        ])
    ];
}
const PACK_CONTENT_CATEGORIES = [
    ["character", "Character"],
    ["stones", "Stones"],
    ["weaponArmor", "Weapon / Armor"],
    ["potential", "Potential"],
    ["misc", "Misc"],
    ["", "—"]
];

function isCouponExpired(coupon) {
    if (!coupon.expires) return false;
    const expiration = new Date(coupon.expires);
    expiration.setHours(23, 59, 59, 999);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return expiration < today;
}

const thumbnail = path =>
    path ? h("img", { class: "thumb", src: imageUrl(path), alt: "", loading: "lazy" }) : h("span", { class: "thumb" });

const badge = (text, kind = "") => h("span", { class: `badge ${kind}` }, text);

const SCHEMAS = {
    coupons: {
        label: "Gift codes",
        singular: "gift code",
        defaults: {},
        title: item => item.code || "New gift code",
        searchText: item => `${item.code} ${item.rewards}`,
        columns: [
            { label: "Code", render: item => h("code", {}, item.code) },
            { label: "Rewards", render: item => item.rewards },
            { label: "Expires", render: item => item.expires },
            {
                label: "Status",
                render: item => isCouponExpired(item) ? badge("Expired", "muted") : badge("Active", "success")
            }
        ],
        fields: [
            { key: "code", label: "Code", required: true, placeholder: "SUPERSEP26" },
            { key: "rewards", label: "Rewards", required: true, placeholder: "700 Ruby" },
            {
                key: "expires", label: "Expiration date", type: "date", required: true,
                help: "The code disappears from the site after this day."
            }
        ]
    },

    weapons: {
        label: "Equipments",
        singular: "weapon",
        uploadFolder: "weapons",
        defaults: { slot: "weapon", rarity: 5, passive: { effects: [] }, users: [] },
        title: item => item.name || "New weapon",
        searchText: item => `${item.name} ${item.passive?.signature || ""}`,
        columns: [
            { label: "", render: item => thumbnail(item.image) },
            { label: "Name", render: item => item.name },
            { label: "Type", render: item => badge(item.slot || "weapon") },
            { label: "Rarity", render: item => "★".repeat(item.rarity || 0) },
            { label: "Signature", render: item => item.passive?.signature || "" }
        ],
        fields: [
            { key: "name", label: "Name", required: true },
            {
                key: "slot", label: "Type", type: "select", options: EQUIPMENT_SLOTS,
                help: "Equipment type, used by the filters on the Equipments page."
            },
            { key: "rarity", label: "Rarity (stars)", type: "number", min: 1, max: 6, step: 1 },
            { key: "image", label: "Image", type: "image", wide: true },
            { type: "section", label: "Passive" },
            { key: "passive.signature", label: "Signature hero", placeholder: "Leaf-type Cain" },
            { key: "passive.effects", label: "Effects", type: "stringList", addLabel: "Add effect" },
            { key: "passive.status.name", label: "Status effect name", placeholder: "Deadly Poison" },
            { key: "passive.status.effect", label: "Status effect description" },
            { type: "section", label: "Best users" },
            {
                key: "users", label: "Users", type: "objectList", addLabel: "Add user",
                fields: [
                    { key: "name", label: "Hero name", required: true },
                    { key: "image", label: "Image", type: "image", folder: "heroes" }
                ]
            }
        ]
    },

    packs: {
        label: "Packs",
        singular: "pack",
        uploadFolder: "packs",
        defaults: { category: "limited", purchaseLimit: 1, contents: [] },
        title: item => item.name || "New pack",
        searchText: item => `${item.name} ${item.category}`,
        columns: [
            { label: "Name", render: item => item.name },
            { label: "Category", render: item => badge(item.category) },
            { label: "Price", render: item => `${item.priceADC ?? "?"} ADC` },
            { label: "F2P", render: item => item.f2pTier || "—" },
            { label: "P2W", render: item => item.p2wTier || "—" }
        ],
        fields: [
            { key: "name", label: "Name", required: true },
            {
                key: "category", label: "Category", type: "select",
                options: ctx => Object.entries(ctx.settings.packCategoryLabels || {})
            },
            { key: "priceADC", label: "Price (ADC)", type: "number", min: 0, required: true },
            { key: "purchaseLimit", label: "Purchase limit", type: "number", min: 0, step: 1 },
            { key: "f2pTier", label: "F2P tier", type: "select", options: PACK_TIERS },
            { key: "p2wTier", label: "P2W tier", type: "select", options: PACK_TIERS },
            {
                key: "availability", label: "Availability", wide: true,
                placeholder: "Available from October 14, 2026 • Expiration currently unknown"
            },
            {
                key: "contents", label: "Contents", type: "tupleList", addLabel: "Add item",
                columns: [
                    { label: "Icon", small: true },
                    { label: "Item" },
                    { label: "Category", options: PACK_CONTENT_CATEGORIES }
                ]
            },
            { key: "notes", label: "Notes", type: "textarea", rows: 5 },
            {
                key: "chain", label: "Pack chain (optional)", type: "objectList", addLabel: "Add step",
                help: "For packs sold as a sequence of steps.",
                fields: [
                    { key: "name", label: "Step name", required: true },
                    { key: "priceADC", label: "Price (ADC)", type: "number", min: 0 },
                    { key: "contents", label: "Contents", wide: true }
                ]
            }
        ]
    },

    heroes: {
        label: "Heroes",
        singular: "hero",
        uploadFolder: "heroes",
        defaults: { tier: "B", skills: [] },
        title: item => item.name || "New hero",
        searchText: item => `${item.name} ${item.element} ${item.class} ${item.faction} ${item.tier}`,
        viewUrl: item => `/hero.html?id=${encodeURIComponent(item.id)}`,
        columns: [
            { label: "", render: item => thumbnail(item.image) },
            { label: "#", render: item => item.id },
            { label: "Name", render: item => item.name },
            { label: "Tier", render: item => badge(item.tier, `tier-${String(item.tier).toLowerCase()}`) },
            { label: "Rarity", render: item => "★".repeat(item.rarity || 0) },
            { label: "Element", render: item => item.element },
            { label: "Class", render: item => item.class }
        ],
        fields: [
            { key: "name", label: "Name", required: true },
            { key: "tier", label: "Tier", type: "select", options: HERO_TIERS },
            {
                key: "rarity", label: "Rarity (stars)", type: "number", min: 1, max: 5, step: 1,
                help: "Used by the rarity filter of the Heroes page. Leave empty if unknown."
            },
            { key: "image", label: "Image", type: "image", wide: true },
            { key: "faction", label: "Faction", suggestions: true },
            { key: "element", label: "Element", suggestions: true, placeholder: "Water" },
            { key: "class", label: "Class", suggestions: true, placeholder: "Archer" },
            { key: "role", label: "Role", suggestions: true, placeholder: "Burst DPS" },
            { key: "rating", label: "Rating text", placeholder: "SS tier", help: "Shown on the hero card." },
            { key: "best", label: "Best for", placeholder: "Story, Light Bosses" },
            { key: "tip", label: "Tip / guide", type: "textarea", rows: 6 },
            { type: "section", label: "Recommended team" },
            ...teamFields("team."),
            {
                key: "teamAlternatives", label: "Alternative teams", type: "objectList", addLabel: "Add alternative team",
                itemLabel: team => team.name || "Alternative team",
                fields: [
                    { key: "name", label: "Team name (e.g. Boss, PvP, Budget)" },
                    ...teamFields()
                ]
            },
            { type: "section", label: "Recommended equipment" },
            // One picker per slot: recommended.weapon, recommended.helmet, etc.
            ...EQUIPMENT_SLOTS.map(([slot, label]) => ({ key: `recommended.${slot}`, label, type: "equipment", slot })),
            {
                key: "alternatives", label: "Alternative setups", type: "objectList", addLabel: "Add alternative setup",
                itemLabel: setup => setup.name || "Alternative setup",
                fields: [
                    { key: "name", label: "Setup name (e.g. Boss, PvP, Budget)" },
                    ...EQUIPMENT_SLOTS.map(([slot, label]) => ({ key: slot, label, type: "equipment", slot }))
                ]
            },
            {
                key: "skills", label: "Skills", type: "objectList", addLabel: "Add skill",
                itemLabel: skill => `${skill.name || "New skill"}${skill.type ? ` — ${skill.type}` : ""}`,
                fields: [
                    { key: "name", label: "Skill name", required: true },
                    {
                        key: "type", label: "Type",
                        suggestions: ["Active", "Passive", "Attack-type Active"]
                    },
                    { key: "summary", label: "Summary", type: "textarea", rows: 3 },
                    { key: "note", label: "Additional effect", type: "textarea", rows: 2 },
                    { key: "image", label: "Skill icon (optional)", type: "image" }
                ]
            }
        ]
    }
};

// Global settings editable as JSON.
const SETTINGS_META = {
    packCategoryLabels: {
        label: "Pack categories",
        help: "Category id → label shown on the Pack Guide. Adding a category here makes it available in the pack form."
    },
    packGuideWeights: {
        label: "Pack Guide calculator weights",
        help: "Value of each content category for the F2P and P2W budget calculator."
    }
};
