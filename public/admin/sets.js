// Equipment sets (ids in order: helmet, armor, ring, boots, gloves).
// Used by the "Auto-fill set" option of the hero editor. Sets whose pieces
// are named "<Set> Helmet", "<Set> Armor", etc. are detected automatically,
// so only sets with different piece names need a new line here.
const EQUIPMENT_SETS = [
    ["ares-helmet", "ares-armor", "ares-ring", "ares-boots", "ares-gloves"],
    ["odins-helmet", "odins-armor", "odins-ring", "odins-boots", "odins-gloves"],
    ["ainan-royal-helmet", "ainan-royal-armor", "ainan-royal-ring", "ainan-royal-boots", "ainan-royal-gloves"],
    ["helmet-of-light", "armor-of-light", "ring-of-light", "boots-of-light", "gloves-of-light"],
    ["dragon-helmet", "dragon-armor", "dragon-ring", "dragon-boots", "dragon-gloves"],
    ["ancient-helmet", "ancient-armor", "ancient-ring", "ancient-boots", "ancient-gloves"],
    ["temple-knight-helmet", "temple-knight-armor", "temple-knight-ring", "temple-knight-boots", "temple-knight-gloves"],
    ["white-dragon-helmet", "white-dragon-armor", "white-dragon-ring", "white-dragon-boots", "white-dragon-gloves"],
    ["demon-helmet", "demon-armor", "demon-ring", "demon-boots", "demon-gloves"],
    ["slasher-helmet", "slasher-armor", "slasher-ring", "slasher-boots", "slasher-gloves"],
    ["witchs-helmet", "witchs-armor", "witchs-ring", "witchs-boots", "witchs-gloves"],
    ["guardian-helmet", "guardian-armor", "guardian-ring", "guardian-boots", "guardian-gloves"],
    ["abyss-helmet", "abyss-armor", "abyss-ring", "abyss-boots", "abyss-gloves"],
    ["achilles-helmet", "achilles-armor", "achilles-ring", "achilles-boots", "achilles-gloves"],
    ["abyss-of-despair-helmet", "abyss-of-despair-armor", "abyss-of-despair-ring", "abyss-of-despair-boots", "abyss-of-despair-gloves"],
    ["executioners-helmet", "executioners-armor", "executioners-ring", "executioners-boots", "executioners-gloves"],
    ["chaos-of-the-beginning-helmet", "chaos-of-the-beginning-armor", "chaos-of-the-beginning-ring", "chaos-of-the-beginning-boots", "chaos-of-the-beginning-gloves"],
    ["sin-of-sloth-helmet", "sin-of-wrath-armor", "sin-of-greed-ring", "sin-of-arrogance-boots", "sin-of-lust-gloves"],
    ["fanatics-faith-mask", "fanatics-faith-attire", "fanatics-faith-belt", "fanatics-faith-boots", "fanatics-faith-gloves"],
    ["vengeful-spirits-scream-hood", "clothes-imbued-with-the-vengeful-spirits-soul", "vengeful-spirits-severed-left-arm", "boots-filled-with-the-vengeful-spirits-calling", "gloves-honoring-the-vengeful-spirits-soul"],
    ["soul-cherry-blossom-mask", "pure-cherry-blossom-attire", "lucky-cherry-blossom-ring", "sophisticated-cherry-blossom-shoes", "lovely-cherry-blossom-gloves"],
    ["abyssal-eclipse-crown", "night-sky-moonlight-robe", "eternal-moonlight-oath", "night-sky-moonlight-shadows", "eternal-moonlight-ring"],
    ["laurel-wreath-of-false-abundance", "armor-of-sadness-and-grief", "eyes-of-the-great-earth-mother", "steps-of-hell", "grip-of-despair"],
    ["tainted-moonlight-ornament", "lost-purity-garment", "unique-beauty-ring", "radiant-single-blossom-shoes", "radiant-cherry-blossom-gloves"],
    ["hood-of-promised-victory", "armor-of-radiant-glory", "emblem-of-sacred-victory", "wings-that-pierce-the-heavens", "hand-that-grasps-destiny"],
    ["crown-of-the-sun", "robe-of-dawn", "earrings-of-the-sunset", "steps-of-sunlight", "radiant-touch"],
    ["horns-of-lust", "swimsuit-of-obedience", "bell-of-desire", "tights-of-bondage", "touch-of-temptation"],
    ["veil-of-constitution", "robe-of-justice", "ring-of-purity", "path-of-fairness", "gloves-of-balance"],
    ["water-dragon-helmet", "water-dragon-armor", "water-dragon-ring", "water-dragon-boots", "water-dragon-gloves"],
    ["death-knight-helmet", "death-knight-armor", "death-knight-ring", "death-knight-boots", "death-knight-gloves"],
    ["orichalcum-helmet", "orichalcum-armor", "orichalcum-ring", "orichalcum-boots", "orichalcum-gloves"],
    ["elgrad-knights-helmet", "elgrad-knights-armor", "elgrad-knights-ring", "elgrad-knights-boots", "elgrad-knights-gloves"],
    ["plate-helmet", "plate-armor", "plate-ring", "plate-boots", "plate-gloves"],
    ["mithril-helmet", "mithril-armor", "mithril-ring", "mithril-boots", "mithril-gloves"],
    ["red-knights-helmet", "red-knights-armor", "red-knights-ring", "red-knights-boots", "red-knights-gloves"],
    ["heros-helmet", "heros-armor", "heros-ring", "heros-boots", "heros-gloves"],
    ["ainan-aristocrats-helmet", "ainan-aristocrats-armor", "ainan-aristocrats-ring", "ainan-aristocrats-boots", "ainan-aristocrats-gloves"],
    ["mercenarys-helmet", "mercenarys-armor", "mercenarys-ring", "mercenarys-boots", "mercenarys-gloves"],
    ["knights-helmet", "knights-armor", "knights-ring", "knights-boots", "knights-gloves"],
    ["iron-helmet", "iron-armor", "iron-ring", "iron-boots", "iron-gloves"]
];

// Returns { slot: id } for the other pieces of the set of `id`.
function findSetPieces(id, items) {
    const item = items.find(i => i.id === id);
    if (!item || (item.slot || "weapon") === "weapon") return {};

    const listed = EQUIPMENT_SETS.find(set => set.includes(id));
    const setName = i => {
        const suffix = new RegExp(`\\s+${i.slot}$`, "i");
        return suffix.test(i.name) ? i.name.replace(suffix, "").trim().toLowerCase() : null;
    };
    const name = setName(item);

    const pieces = {};
    for (const other of items) {
        if (other.id === id || other.slot === item.slot || (other.slot || "weapon") === "weapon") continue;
        if (listed ? listed.includes(other.id) : name && setName(other) === name) {
            pieces[other.slot] = other.id;
        }
    }
    return pieces;
}
