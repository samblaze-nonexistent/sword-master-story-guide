/* =========================================
   GLOSSARY PAGE
   Tabs: stats, boss passives, elements & classes, game terms.
   Game texts come from js/glossaryData.js (the game's English texts),
   attribute formulas from js/heroScaling.js (stat_formula table).
========================================= */

const GAME = GLOSSARY_DATA.classInfo;
const STAT_NAME = GLOSSARY_DATA.statNames;

function gEscape(text) {
    return String(text).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

const ELEMENT_NAMES = ["Fire", "Water", "Leaf", "Light", "Dark"];
const ELEMENT_COLORS = { Fire: "#ff5a5a", Water: "#36c3ff", Leaf: "#4ade80", Light: "#facc15", Dark: "#e879f9" };


/* ================= STATS ================= */

const ATTRIBUTES = {
    str: { name: "STR", what: "Strength" },
    dex: { name: "DEX", what: "Dexterity" },
    wis: { name: "WIS", what: "Wisdom" },
    con: { name: "CON", what: "Constitution" },
    will: { name: "WILL", what: "Willpower" },
    luck: { name: "LUCK", what: "Luck" }
};

const COMBAT = {
    atk: "ATK", def: "DEF", hp: "HP", cri: "Crit rate", crr: "Crit resist", crd: "Crit DMG",
    pierce: "Penetration", hit: "Accuracy", avo: "Evasion"
};

// What one point of an attribute gives, from the game's stat_formula table.
function attributeEffects(attr) {
    const rows = HERO_SCALING.formulas.stats.filter(r => r.base_stat === attr);
    const byStat = {};
    rows.forEach(r => (byStat[r.combat_stat] = byStat[r.combat_stat] || []).push(r));
    return Object.entries(byStat).map(([stat, list]) => {
        if (list[0].formula_type === "level_mul") {
            const jobs = list.map(r => `${r.job}s ×${r.coefficient}`).join(", ");
            return `${COMBAT[stat]} = ${ATTRIBUTES[attr].name} × level × class coefficient (${jobs})`;
        }
        const r = list[0];
        if (!r.cap) return `+${r.coefficient}% ${COMBAT[stat]} per point`;
        // Attribute value where the cap is reached.
        const at = Math.ceil((r.cap - r.flat_bonus) / r.coefficient);
        return `+${r.coefficient}% ${COMBAT[stat]} per point, until ${r.cap}% (${ATTRIBUTES[attr].name} ${at})`;
    });
}

const STAT_GROUPS = [
    {
        title: "Attributes",
        intro: "Each hero has six attributes. They don't do anything on their own: the game turns them into combat stats.",
        items: Object.entries(ATTRIBUTES).map(([key, a]) => ({
            name: `${a.name} · ${a.what}`,
            list: attributeEffects(key)
        }))
    },
    {
        title: "Main stats",
        items: [
            { name: STAT_NAME.Atk, game: GAME.DESC_STAT_ATK },
            { name: STAT_NAME.Def, max: "90% damage reduction", game: GAME.DESC_STAT_DEF, text: "Since 2.0, the damage reduction from DEF keeps growing with DEF but never goes over 90%. Damage over time (burn, bleed) ignores DEF, except weapon Venom." },
            { name: STAT_NAME.Hp, game: GAME.DESC_STAT_HP }
        ]
    },
    {
        title: "Critical hits",
        items: [
            { name: STAT_NAME.Cri, game: GAME.DESC_STAT_CRI, text: "Every hero starts at 10%, plus 0.05% per WILL and 0.1% per LUCK." },
            { name: STAT_NAME.Crr, text: "Protects against critical hits: it lowers the chance that enemies land a critical hit on you. 0.05% per WILL." },
            { name: STAT_NAME.Crd, game: GAME.DESC_STAT_CRD, text: "0.5% per STR, until 50% from STR. Rings and buffs add more on top." }
        ]
    },
    {
        title: "Hitting and dodging",
        items: [
            { name: STAT_NAME.Hit, game: GAME.DESC_STAT_HIT, text: "80% base, plus 0.5% per DEX, until 130%. Gloves and buffs add more on top." },
                        { name: STAT_NAME.Avo, game: GAME.DESC_STAT_AVO, text: "0.4% per DEX, until 24% from DEX. Boots and buffs add more on top. Diminishing returns (official FAQ): above 100% only half of the extra counts, above 200% only a quarter." },
        ]
    },
    {
        title: "Breaking defenses",
        items: [
            { name: STAT_NAME.Pierce, max: "100% (ignores 80% of DEF)", game: GAME.DESC_STAT_PIERCE, text: "0.4% per WIS, until 20% from WIS. Equipment and buffs add more. Over 100% it does nothing, unless the boss lowers your penetration: then you need 100% + what the boss removes (Penetration Immunity 200%, Ignore Penetration 300%, Penetration Neutralization 500%)." },
            { name: "Enemy defense reduction", max: "50%", text: "Debuffs that lower the enemy's DEF (Helios' Ultimate Strike effect, Danah...). Over 50% in total they do nothing more." },
                        { name: STAT_NAME.ReductionIgnore, text: "Ignores part of the target's damage reduction (official description), so your hits do more damage." },
            { name: STAT_NAME.MobPierce, text: "How many extra monsters a projectile passes through. It only matters against groups of monsters." }
        ]
    },
    {
        title: "Dealing more damage",
        items: [
            { name: STAT_NAME.FinalDamageIncrease, text: "A multiplier applied on top of every other bonus. The \"+2x final damage\" of weapon passives and boss passives works on this." },
            { name: STAT_NAME.BossDamage, text: "Extra damage against boss monsters only." },
            { name: STAT_NAME.NormalMobDamage, text: "Extra damage against normal monsters only (stages, waves)." },
            { name: STAT_NAME.ActiveDamage, text: "Extra damage for attack-type active skills (not buffs or heals, not normal attacks)." },
            { name: "Element damage bonus", text: `${["Fire", "Water", "Leaf", "Light", "Dark"].map(e => STAT_NAME[`ELEM_${e.toUpperCase()}`]).join(", ")}: more damage for heroes of that element.` },
            { name: "Final damage vs. an element", text: "Final damage against enemies of one element (\"Final damage vs. Dark enemies\"...). Many weapon passives give it." }
        ]
    },
    {
        title: "Taking less damage",
        items: [
            { name: STAT_NAME.DamageReduce, max: "60%", game: GAME.DESC_STAT_REDUCE, text: "Applied separately from DEF." },
            { name: STAT_NAME.FINAL_DAMAGE_REDUCE, max: "95%", text: "Like final damage, but for the damage you take: a last reduction applied after every other one." },
            { name: "Damage reduction vs. an element", max: "61% (raid)", text: "Less damage taken from enemies of one element. There is also a \"final\" version of it." }
        ]
    },
    {
        title: "Other stats",
        items: [
            { name: STAT_NAME.CoolDown, max: "60% (30% for Cain)", text: "Active skills come back faster. Some skill values scale with it." },
            { name: STAT_NAME.HealAmount, text: "Healers heal more. Some bosses lower it (Healing Amount Reduction)." },
            { name: STAT_NAME.FightDevil, text: "Shown in the stat list without a description in the game." },
            { name: STAT_NAME.AncientBlessing, text: "Shown in the stat list without a description in the game." }
        ]
    }
];

function statCard(item) {
    return `
        <article class="glossary-card${item.max ? " has-max" : ""}" data-search="${gEscape([item.name, item.game, item.text, item.max ? "max " + item.max : "", ...(item.list || []).map(l => l.text ? `${l.text} max ${l.max}` : l)].join(" ").toLowerCase())}">
            <h3>${gEscape(item.name)}</h3>
            ${item.max ? `<p class="glossary-max${item.maxNote ? " is-unconfirmed" : ""}"${item.maxNote ? ` title="${gEscape(item.maxNote)}"` : ""}><b>MAX</b>${gEscape(item.max)}${item.maxNote ? `<small>${gEscape(item.maxNote)}</small>` : ""}</p>` : ""}
            ${item.game ? `<p class="glossary-game"><span class="glossary-tag">In game</span>${gEscape(item.game)}</p>` : ""}
            ${item.text ? `<p>${gEscape(item.text)}</p>` : ""}
            ${item.list ? `<ul>${item.list.map(l => l.text
                ? `<li>${gEscape(l.text)} <span class="glossary-max is-inline"><b>MAX</b>${gEscape(l.max)}</span></li>`
                : `<li>${gEscape(l)}</li>`).join("")}</ul>` : ""}
        </article>
    `;
}

function renderStats() {
    return STAT_GROUPS.map(group => `
        <section class="glossary-group">
            <h2>${gEscape(group.title)}</h2>
            ${group.intro ? `<p class="glossary-intro">${gEscape(group.intro)}</p>` : ""}
            <div class="glossary-grid">${group.items.map(statCard).join("")}</div>
        </section>
    `).join("") + `<p class="glossary-note">Formulas from the game's tables. See the <a href="calc.html">Calculator</a> for the charts.</p>`;
}


/* ================= BOSS PASSIVES ================= */

const BOSS_GROUPS = {
    element: "Elements",
    class: "Classes",
    type: "Damage type",
    status: "Status effects",
    stats: "Stats & special",
    immunity: "Only hurt by..."
};

const BOSS_EFFECTS = {
    bad: { label: "Bad for you", icon: "▼" },
    good: { label: "Good for you", icon: "▲" },
    rule: { label: "Rule", icon: "●" }
};

const bossFilter = { effect: "all", group: "all" };

function bossEffect(p) {
    return p.effect || "rule";
}

function renderBossFilters() {
    const count = key => GLOSSARY_DATA.bossPassives.filter(p => key === "all" || bossEffect(p) === key).length;
    return `
        <div class="glossary-chips">
            ${[["all", "All"], ...Object.entries(BOSS_EFFECTS).map(([k, v]) => [k, v.label])].map(([k, label]) => `
                <button type="button" class="filter-btn${bossFilter.effect === k ? " active" : ""}" data-effect="${k}">
                    ${label} <small>${count(k)}</small>
                </button>`).join("")}
        </div>
        <div class="glossary-chips">
            ${[["all", "All groups"], ...Object.entries(BOSS_GROUPS)].map(([k, label]) => `
                <button type="button" class="filter-btn${bossFilter.group === k ? " active" : ""}" data-group="${k}">${label}</button>`).join("")}
        </div>
    `;
}

function bossCard(p) {
    const effect = BOSS_EFFECTS[bossEffect(p)];
    return `
        <article class="glossary-card boss-card is-${bossEffect(p)}"
            data-search="${gEscape(`${p.name} ${p.desc}`.toLowerCase())}"
            data-effect="${bossEffect(p)}" data-group="${p.group}">
            <h3>${p.color ? `<i class="boss-dot" style="background:${p.color}"></i>` : ""}${gEscape(p.name)}</h3>
            <p>${gEscape(p.desc).replace(/\n/g, "<br>")}</p>
            <div class="boss-tags">
                <span class="glossary-tag tag-${bossEffect(p)}">${effect.icon} ${effect.label}</span>
                ${p.raid ? `<span class="glossary-tag">Raid · from a score of 2 trillion</span>` : ""}
            </div>
            ${p.penNeeded ? `<p class="glossary-max"><b>MAX</b>${p.penNeeded}% penetration to stay capped</p>` : ""}
        </article>
    `;
}

function renderBoss() {
    const order = Object.keys(BOSS_GROUPS);
    return `
        <p class="glossary-intro">
            Passives that bosses can have. <b class="txt-bad">Bad for you</b> makes the fight harder,
            <b class="txt-good">Good for you</b> is a weakness to exploit (bring the right element or class),
            <b class="txt-rule">Rule</b> means only some heroes can hurt the boss.
        </p>
        ${order.map(g => {
            const list = GLOSSARY_DATA.bossPassives.filter(p => p.group === g);
            return `
                <section class="glossary-group" data-boss-group="${g}">
                    <h2>${BOSS_GROUPS[g]}</h2>
                    <div class="glossary-grid">${list.map(bossCard).join("")}</div>
                </section>
            `;
        }).join("")}
    `;
}


/* ================= ELEMENTS & CLASSES ================= */

const CLASSES = [
    { key: "warrior", name: "Warrior" },
    { key: "archer", name: "Archer" },
    { key: "mage", name: "Mage" },
    { key: "healer", name: "Healer" }
];

function classStats(job) {
    const rows = HERO_SCALING.formulas.stats.filter(r => r.job === job);
    return rows.map(r => `${COMBAT[r.combat_stat]} from ${ATTRIBUTES[r.base_stat].name} (×${r.coefficient} per level)`);
}

function renderElements() {
    return `
        <section class="glossary-group">
            <h2>Elements</h2>
            <p class="glossary-intro">Fire → Leaf → Water → Light → Dark → Fire. Each element deals 25% extra damage to the one it is strong against.</p>
            <div class="glossary-grid">
                ${ELEMENT_NAMES.map(e => `
                    <article class="glossary-card" data-search="${gEscape(`${e} ${GAME["DESC_ELEM_" + e.toUpperCase()]}`.toLowerCase())}">
                        <h3><i class="boss-dot" style="background:${ELEMENT_COLORS[e]}"></i>${e}</h3>
                        <p class="glossary-game"><span class="glossary-tag">In game</span>${gEscape(GAME["DESC_ELEM_" + e.toUpperCase()])}</p>
                    </article>
                `).join("")}
            </div>
        </section>
        <section class="glossary-group">
            <h2>Classes</h2>
            <div class="glossary-grid">
                ${CLASSES.map(c => statCard({
                    name: c.name,
                    game: GAME["DESC_JOB_" + c.key.toUpperCase()],
                    list: classStats(c.key)
                })).join("")}
            </div>
        </section>
    `;
}


/* ================= GAME TERMS ================= */

const TERMS = [
    { name: "Hero level", max: "120 / 100 / 80 (5★ / 4★ / 3★)", text: "Raises ATK, DEF and HP. The max level is the base max + 30 extra levels. Some skills only unlock at a given level." },
    { name: "Skill level", max: "21 (20 for one hero)", text: "Raises the values of the hero's skills (damage %, buffs...)." },
    { name: "Transcendence", max: "10", text: "Each level multiplies ATK, DEF and HP by 1.3 (about ×3.71 at 5 and ×13.79 at 10), separately from every other bonus, and raises the values of the skills." },
    { name: "Rebirth", max: "300 / 150 / 100 (5★ / 4★ / 3★)", text: "Each rebirth raises the hero's base ATK, DEF and HP. " },
    { name: "Affection", max: "3,000", text: "Friendship with a hero. It gives account bonuses as it goes up." },
    { name: "Enhancement", max: "+150", text: "Raises the main stat of a weapon or armor piece. The gain per level depends on the item's rarity." },
    { name: "CP", game: "Team CP is the sum of the CP of the characters in the party you are viewing. Raising a character's level, rebirth, transcendence, or gear also raises their CP." },
    { name: "Growth", text: "Account-wide bonuses (Potential, Birthstones, Cube...). They add % to every hero and are not part of a hero's own stats." },
    { name: "Active skill", text: "The skill a hero casts when its cooldown is ready. \"Attack-type\" active skills deal damage; others buff or heal." },
    { name: "Passive / Sub skill", text: "Always-on effects of a hero, some unlocked at higher levels." },
    { name: "Normal attack", text: "The hero's basic attack between skills. Some bosses take more damage from it (Normal Attack Vulnerability)." },
    { name: "Final damage", text: "A multiplier applied after every other damage bonus. \"+2x final damage\" doubles the result." },
    { name: "Guaranteed crit / hit", text: "Some skills always crit or never miss. Bosses with Vital Guard can only be critted by guaranteed crits; Ghost bosses only by guaranteed hits." },
    { name: "Damage Defense", text: "Blocks hits completely while it has charges (\"Damage Defense x3\" blocks the next 3 hits)." },
    { name: "Shield", text: "Absorbs damage until it breaks." },
    { name: "Stun", text: "The target can't act for a few seconds. Some bosses shorten it or are immune." },
    { name: "Damage over time", text: "Burn, Poison, Electric Shock, Rain and Falling Flower (cherry blossom) deal damage over time from hero skills. Some bosses resist them." },
    { name: "Raid score", text: "In raids, some boss passives only turn on once the raid score reaches 2 trillion." }
];

function renderTerms() {
    return `<section class="glossary-group"><div class="glossary-grid">${TERMS.map(statCard).join("")}</div></section>`;
}


/* ================= PAGE ================= */

const TABS = { stats: renderStats, boss: renderBoss, elements: renderElements, terms: renderTerms };

const content = document.getElementById("glossary-content");
const filters = document.getElementById("glossary-filters");
const search = document.getElementById("glossary-search");
let tab = TABS[location.hash.slice(1)] ? location.hash.slice(1) : "stats";

function applyFilters() {
    const q = search.value.trim().toLowerCase();
    content.querySelectorAll(".glossary-card").forEach(card => {
        const ok = (!q || card.dataset.search.includes(q)) &&
            (tab !== "boss" || ((bossFilter.effect === "all" || card.dataset.effect === bossFilter.effect) &&
                (bossFilter.group === "all" || card.dataset.group === bossFilter.group)));
        card.hidden = !ok;
    });
    content.querySelectorAll(".glossary-group").forEach(g => {
        g.hidden = !g.querySelector(".glossary-card:not([hidden])");
    });
    let empty = content.querySelector(".glossary-empty");
    if (!content.querySelector(".glossary-card:not([hidden])")) {
        if (!empty) content.insertAdjacentHTML("beforeend", `<p class="glossary-empty">Nothing found.</p>`);
    } else if (empty) {
        empty.remove();
    }
}

function show(name) {
    tab = name;
    document.querySelectorAll(".glossary-tabs button").forEach(b => {
        b.classList.toggle("active", b.dataset.tab === name);
        b.setAttribute("aria-selected", b.dataset.tab === name);
    });
    filters.innerHTML = name === "boss" ? renderBossFilters() : "";
    content.innerHTML = TABS[name]();
    applyFilters();
}

document.querySelector(".glossary-tabs").addEventListener("click", e => {
    const button = e.target.closest("button");
    if (!button) return;
    history.replaceState(null, "", "#" + button.dataset.tab);
    show(button.dataset.tab);
});

filters.addEventListener("click", e => {
    const button = e.target.closest("button");
    if (!button) return;
    if (button.dataset.effect) bossFilter.effect = button.dataset.effect;
    if (button.dataset.group) bossFilter.group = button.dataset.group;
    filters.innerHTML = renderBossFilters();
    applyFilters();
});

search.addEventListener("input", applyFilters);

show(tab);
