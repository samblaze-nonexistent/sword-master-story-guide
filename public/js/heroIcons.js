// In-game element and class icons, shared by the hero list and hero page.

const ELEMENT_ICONS = {
    water: "images/elements/water.png",
    fire: "images/elements/fire.png",
    dark: "images/elements/dark.png",
    light: "images/elements/light.png",
    leaf: "images/elements/leaf.png"
};

// Cropped from screenshots in images/screen.
const CLASS_ICONS = {
    warrior: "images/classes/warrior.png",
    mage: "images/classes/mage.png",
    archer: "images/classes/archer.png",
    healer: "images/classes/healer.png"
};

// Element names of a hero ("Water - Light" -> ["water", "light"],
// "All" -> every element).
function heroElements(element){

    const names = String(element || "").toLowerCase().split("-").map(e => e.trim());

    if(names.includes("all")) return Object.keys(ELEMENT_ICONS);

    return names.filter(e => ELEMENT_ICONS[e]);

}

// Main class of a hero ("Mage - Healer" -> "mage").
function heroClass(value){
    return String(value || "").split("-")[0].trim().toLowerCase();
}

// Element badge (top-left corner of a hero card): one icon per element.
function elementBadge(element){

    const elements = heroElements(element);

    if(elements.length === 0) return "";

    return `<span class="hero-card-elements" title="${element}">${
        elements.map(e => `<img src="${ELEMENT_ICONS[e]}" alt="">`).join("")
    }</span>`;

}

// Class icon shown next to the element badge.
function classBadge(value){

    const name = heroClass(value);
    const icon = CLASS_ICONS[name];

    if(!icon) return "";

    return `<span class="hero-card-class" title="${name[0].toUpperCase() + name.slice(1)}"><img src="${icon}" alt=""></span>`;

}

// Hero card (portrait, badges, name) linking to the hero page. Used by the
// Heroes page and the Tier List.
function heroCard(hero){
    return `
<a class="hero-card" href="hero.html?id=${hero.id}">
<img src="${hero.image}" alt="${hero.name}" loading="lazy">
<span class="hero-card-badges">
${classBadge(hero.class)}
${elementBadge(hero.element)}
</span>
<span class="hero-card-name">${hero.name}</span>
</a>`;
}

// Animated in-game sprites (looping WebP) shown on the hero page in place
// of the portrait. Key: hero name in lowercase.
const HERO_SPRITES = {
    "aina": "images/sprites/aina.webp",
    "airi": "images/sprites/airi.webp",
    "ais": "images/sprites/ais.webp",
    "alice": "images/sprites/alice.webp",
    "ananke": "images/sprites/ananke.webp",
    "aphrodite": "images/sprites/aphrodite.webp",
    "aqua": "images/sprites/aqua.webp",
    "ares": "images/sprites/ares.webp",
    "ariel": "images/sprites/ariel.webp",
    "artemis": "images/sprites/artemis.webp",
    "athena": "images/sprites/athena.webp",
    "bell hestia": "images/sprites/bell-hestia.webp",
    "belphegor": "images/sprites/belphegor.webp",
    "cain": "images/sprites/cain.webp",
    "ceres": "images/sprites/ceres.webp",
    "chaos": "images/sprites/chaos.webp",
    "danah": "images/sprites/danah.webp",
    "dark": "images/sprites/dark.webp",
    "dark lord": "images/sprites/dark-lord.webp",
    "darkness": "images/sprites/darkness.webp",
    "demeter": "images/sprites/demeter.webp",
    "efreet": "images/sprites/efreet.webp",
    "eos": "images/sprites/eos.webp",
    "eros": "images/sprites/eros.webp",
    "eve": "images/sprites/eve.webp",
    "flora": "images/sprites/flora.webp",
    "gaia": "images/sprites/gaia.webp",
    "gilt": "images/sprites/gilt.webp",
    "hades": "images/sprites/hades.webp",
    "hanbyeol": "images/sprites/hanbyeol.webp",
    "haru": "images/sprites/haru.webp",
    "helios": "images/sprites/helios.webp",
    "hera": "images/sprites/hera.webp",
    "hestia": "images/sprites/hestia.webp",
    "homura": "images/sprites/homura.webp",
    "joan of arc": "images/sprites/joan-of-arc.webp",
    "jouy": "images/sprites/jouy.webp",
    "kalisia": "images/sprites/kalisia.webp",
    "kana": "images/sprites/kana.webp",
    "kasumi": "images/sprites/kasumi.webp",
    "lilia": "images/sprites/lilia.webp",
    "lilith": "images/sprites/lilith.webp",
    "lucifer": "images/sprites/lucifer.webp",
    "lugrant": "images/sprites/lugrant.webp",
    "luna": "images/sprites/luna.webp",
    "mary": "images/sprites/mary.webp",
    "megumin": "images/sprites/megumin.webp",
    "metis": "images/sprites/metis.webp",
    "mia": "images/sprites/mia.webp",
    "miyu": "images/sprites/miyu.webp",
    "nera": "images/sprites/nera.webp",
    "nike": "images/sprites/nike.webp",
    "nyx": "images/sprites/nyx.webp",
    "odin": "images/sprites/odin.webp",
    "persephone": "images/sprites/persephone.webp",
    "poseidon": "images/sprites/poseidon.webp",
    "psyche": "images/sprites/psyche.webp",
    "rhea": "images/sprites/rhea.webp",
    "rina": "images/sprites/rina.webp",
    "rosie": "images/sprites/rosie.webp",
    "ryu": "images/sprites/ryu.webp",
    "seah": "images/sprites/seah.webp",
    "selene": "images/sprites/selene.webp",
    "theia": "images/sprites/theia.webp",
    "themis": "images/sprites/themis.webp",
    "theseus": "images/sprites/theseus.webp",
    "thetis": "images/sprites/thetis.webp",
    "vivian": "images/sprites/vivian.webp",
    "ymir": "images/sprites/ymir.webp",
    "yui": "images/sprites/yui.webp",
    "yura": "images/sprites/yura.webp",
    "yuria": "images/sprites/yuria.webp",
    "zeus": "images/sprites/zeus.webp"
};

// Upper-body artwork shown behind the hero page header.
// Key: hero name in lowercase.
const HERO_BACKGROUNDS = {
    "aina": "images/backgrounds/aina.webp",
    "airi": "images/backgrounds/airi.webp",
    "alice": "images/backgrounds/alice.webp",
    "ananke": "images/backgrounds/ananke.webp",
    "aphrodite": "images/backgrounds/aphrodite.webp",
    "ares": "images/backgrounds/ares.webp",
    "ariel": "images/backgrounds/ariel.webp",
    "artemis": "images/backgrounds/artemis.webp",
    "athena": "images/backgrounds/athena.webp",
    "belphegor": "images/backgrounds/belphegor.webp",
    "cain": "images/backgrounds/cain.webp",
    "ceres": "images/backgrounds/ceres.webp",
    "chaos": "images/backgrounds/chaos.webp",
    "danah": "images/backgrounds/danah.webp",
    "dark lord": "images/backgrounds/dark-lord.webp",
    "dark": "images/backgrounds/dark.webp",
    "demeter": "images/backgrounds/demeter.webp",
    "efreet": "images/backgrounds/efreet.webp",
    "eos": "images/backgrounds/eos.webp",
    "eros": "images/backgrounds/eros.webp",
    "eve": "images/backgrounds/eve.webp",
    "flora": "images/backgrounds/flora.webp",
    "gaia": "images/backgrounds/gaia.webp",
    "gilt": "images/backgrounds/gilt.webp",
    "hades": "images/backgrounds/hades.webp",
    "hanbyeol": "images/backgrounds/hanbyeol.webp",
    "haru": "images/backgrounds/haru.webp",
    "helios": "images/backgrounds/helios.webp",
    "hera": "images/backgrounds/hera.webp",
    "hestia": "images/backgrounds/hestia.webp",
    "homura": "images/backgrounds/homura.webp",
    "joan of arc": "images/backgrounds/joan-of-arc.webp",
    "jouy": "images/backgrounds/jouy.webp",
    "kalisia": "images/backgrounds/kalisia.webp",
    "kana": "images/backgrounds/kana.webp",
    "kasumi": "images/backgrounds/kasumi.webp",
    "lilia": "images/backgrounds/lilia.webp",
    "lilith": "images/backgrounds/lilith.webp",
    "lucifer": "images/backgrounds/lucifer.webp",
    "lugrant": "images/backgrounds/lugrant.webp",
    "luna": "images/backgrounds/luna.webp",
    "mary": "images/backgrounds/mary.webp",
    "metis": "images/backgrounds/metis.webp",
    "mia": "images/backgrounds/mia.webp",
    "miyu": "images/backgrounds/miyu.webp",
    "nera": "images/backgrounds/nera.webp",
    "nike": "images/backgrounds/nike.webp",
    "nyx": "images/backgrounds/nyx.webp",
    "odin": "images/backgrounds/odin.webp",
    "persephone": "images/backgrounds/persephone.webp",
    "poseidon": "images/backgrounds/poseidon.webp",
    "psyche": "images/backgrounds/psyche.webp",
    "rhea": "images/backgrounds/rhea.webp",
    "rina": "images/backgrounds/rina.webp",
    "rosie": "images/backgrounds/rosie.webp",
    "seah": "images/backgrounds/seah.webp",
    "selene": "images/backgrounds/selene.webp",
    "theia": "images/backgrounds/theia.webp",
    "themis": "images/backgrounds/themis.webp",
    "theseus": "images/backgrounds/theseus.webp",
    "thetis": "images/backgrounds/thetis.webp",
    "vivian": "images/backgrounds/vivian.webp",
    "ymir": "images/backgrounds/ymir.webp",
    "yui": "images/backgrounds/yui.webp",
    "yura": "images/backgrounds/yura.webp",
    "yuria": "images/backgrounds/yuria.webp",
    "zeus": "images/backgrounds/zeus.webp"
};

// In-game element background behind each artwork (see update-index.py).
const HERO_BG_ELEMENTS = {
    "aina": "fire",
    "airi": "water",
    "alice": "light",
    "ananke": "water",
    "aphrodite": "light",
    "ares": "light",
    "ariel": "water",
    "artemis": "water",
    "athena": "fire",
    "belphegor": "dark",
    "cain": "light",
    "ceres": "dark",
    "chaos": "light",
    "danah": "fire",
    "dark lord": "dark",
    "dark": "dark",
    "demeter": "leaf",
    "efreet": "fire",
    "eos": "dark",
    "eros": "light",
    "eve": "water",
    "flora": "leaf",
    "gaia": "leaf",
    "gilt": "light",
    "hades": "dark",
    "hanbyeol": "light",
    "haru": "light",
    "helios": "fire",
    "hera": "light",
    "hestia": "fire",
    "homura": "fire",
    "joan of arc": "light",
    "jouy": "dark",
    "kalisia": "fire",
    "kana": "fire",
    "kasumi": "leaf",
    "lilia": "fire",
    "lilith": "dark",
    "lucifer": "dark",
    "lugrant": "leaf",
    "luna": "leaf",
    "mary": "leaf",
    "metis": "water",
    "mia": "leaf",
    "miyu": "fire",
    "nera": "water",
    "nike": "light",
    "nyx": "dark",
    "odin": "light",
    "persephone": "dark",
    "poseidon": "water",
    "psyche": "dark",
    "rhea": "light",
    "rina": "leaf",
    "rosie": "dark",
    "seah": "leaf",
    "selene": "dark",
    "theia": "light",
    "themis": "light",
    "theseus": "dark",
    "thetis": "water",
    "vivian": "water",
    "ymir": "dark",
    "yui": "leaf",
    "yura": "leaf",
    "yuria": "fire",
    "zeus": "light"
};

// Skins and their battle animations: HERO_SKINS in js/heroSkins.js
// (generated by tools/hero-media/skin-animations.py).
