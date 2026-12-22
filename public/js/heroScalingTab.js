/* =========================================
   HERO PAGE - SCALING TAB
   Skill values for any skill level / transcendence / hero level, and the
   hero's attributes, from the game's tables (js/heroScaling.js).
   Skill value = base + per skill level x SL + per transcendence x T
                 + per hero level x level x SL
========================================= */

const STAT_LABELS = {
    str: "STR", dex: "DEX", wis: "WIS", con: "CON", will: "WILL", luck: "LUCK",
    atk: "ATK", def: "DEF", hp: "HP"
};

const SKILL_TYPES = { active: "Active", passive: "Passive", subskill: "Sub skill" };

function escapeHtml(text) {
    return String(text).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

// Game number formats: "{0:0.#}" (1 decimal), "{0:0.##}", "{0:#,0}"...
function formatNumber(value, fmt) {
    const spec = (fmt && fmt.match(/\{0:([^}]*)\}/) || [])[1] || "0.##";
    const decimals = (spec.split(".")[1] || "").length;
    return value.toLocaleString("en-US", {
        maximumFractionDigits: decimals,
        useGrouping: spec.includes(",") || Math.abs(value) >= 10000
    });
}

function skillValue(v, state) {
    const { sl, cho, lv, rank } = state;
    if (v.kind === "power") return v.base + v.sl * sl + v.cho * cho + v.lv * lv * sl;
    if (v.kind === "value") return v.value;
    if (v.kind === "formula") return Function("sl", "cho", "lv", "rank", `return ${v.expr};`)(sl, cho, lv, rank);
    return null;
}

// "{0}" of the description -> the value, formatted like in game.
function renderValue(v, state) {
    if (v.kind === "text") return `<b class="scaling-val is-text">${escapeHtml(v.text)}</b>`;
    const value = skillValue(v, state);
    if (value == null || !isFinite(value)) return "?";
    const number = formatNumber(value, v.fmt);
    const unit = v.fmt && /%/.test(v.fmt.replace(/\{[^}]*\}/, "")) ? "%" : "";
    return `<b class="scaling-val">${number}${unit}</b>`;
}

function renderDescription(skill, state) {
    const byPos = Object.fromEntries(skill.values.map(v => [v.pos, v]));
    let text = escapeHtml(skill.desc || "No description in the game files.");
    text = text.replace(/\{(\d+)\}/g, (m, n) => byPos[n] ? renderValue(byPos[n], state) : m);
    return text.replace(/\n/g, "<br>");
}

// How each value grows, e.g. "170 + 1 / skill lv + 21 / transcendence".
function renderGrowth(skill) {
    const parts = skill.values.filter(v => v.kind === "power" && (v.sl || v.cho || v.lv || v.cd)).map(v => {
        const bits = [formatNumber(v.base)];
        if (v.sl) bits.push(`${formatNumber(v.sl, "{0:0.####}")} / skill lv`);
        if (v.cho) bits.push(`${formatNumber(v.cho, "{0:0.####}")} / transcendence`);
        if (v.lv) bits.push(`${formatNumber(v.lv, "{0:0.####}")} × hero lv × skill lv`);
        if (v.cd) bits.push(`${formatNumber(v.cd, "{0:0.####}")} / % cooldown reduction`);
        return `<li><span class="scaling-pos">{${v.pos}}</span> ${bits.join(" + ")}</li>`;
    });
    return parts.length ? `<ul class="scaling-growth">${parts.join("")}</ul>` : "";
}

function renderScaling(hero, content) {

    const data = typeof HERO_SCALING !== "undefined" && HERO_SCALING.heroes[hero.id];

    if (!data) {
        content.innerHTML = `<h2>Scaling</h2><p class="skills-intro">No game data for this hero yet.</p>`;
        return;
    }

    const state = { sl: data.maxSkill - 1, cho: data.maxTranscend, lv: data.maxLevel, rank: data.rank };
    const sliders = [
        { key: "sl", label: "Skill level", min: 1, max: data.maxSkill },
        { key: "cho", label: "Transcendence", min: 0, max: data.maxTranscend },
        { key: "lv", label: "Hero level", min: 1, max: data.maxLevel }
    ];

    // Attributes and the part of ATK / DEF / HP they give.
    const formulas = HERO_SCALING.formulas.stats.filter(f =>
        f.formula_type === "level_mul" && f.job === data.job);
    const maxConstant = HERO_SCALING.formulas.maxConstant[data.rank];

    content.innerHTML = `

        <h2>Scaling</h2>

        ${levelSliders(sliders, state)}

        <div class="scaling-skills"></div>

        <h3 class="scaling-title">Attributes</h3>

        <div class="scaling-attributes">
            ${Object.entries(data.attributes).map(([k, v]) => `
                <div class="scaling-attr"><span>${STAT_LABELS[k]}</span><b>${v}</b></div>
            `).join("")}
        </div>

        <div class="scaling-stats"></div>

        <p class="scaling-note">
            ATK / DEF / HP from attributes = attribute × class coefficient × hero level.
            ${maxConstant ? `At max level, max rebirth (${data.maxRebirth}) and transcendence 10, the hero also gets
            ATK +${maxConstant.atk.toLocaleString("en-US")}, DEF +${maxConstant.def.toLocaleString("en-US")}
            and HP +${maxConstant.hp.toLocaleString("en-US")} (same for every ${data.rank}★ hero).` : ""}
            Account bonuses (equipment, Growth, affection...) are not included.
        </p>

    `;

    const skillsBox = content.querySelector(".scaling-skills");
    const statsBox = content.querySelector(".scaling-stats");

    function update() {

        skillsBox.innerHTML = data.skills.map(skill => {
            const locked = state.lv < skill.unlock;
            return `
                <div class="skill-card scaling-skill${locked ? " is-locked" : ""}">
                    <div class="skill-info">
                        <h3 class="skill-name">${escapeHtml(skill.name)}</h3>
                        <span class="skill-type">${SKILL_TYPES[skill.type] || skill.type}</span>
                        ${skill.unlock ? `<span class="skill-type scaling-unlock">Unlocks at Lv. ${skill.unlock}</span>` : ""}
                        <p class="scaling-desc">${renderDescription(skill, state)}</p>
                        ${renderGrowth(skill)}
                    </div>
                </div>
            `;
        }).join("");

        statsBox.innerHTML = ["atk", "def", "hp"].map(stat => {
            const f = formulas.find(x => x.combat_stat === stat);
            if (!f) return "";
            const value = data.attributes[f.base_stat] * f.coefficient * state.lv;
            // Healers get more ATK in game than this (not worked out yet).
            const known = maxConstant && state.lv === data.maxLevel && !(stat === "atk" && data.job === "healer");
            const total = known ? value + maxConstant[stat] : null;
            return `
                <div class="scaling-stat">
                    <span>${STAT_LABELS[stat]}</span>
                    <b>${Math.round(value).toLocaleString("en-US")}</b>
                    <small>${STAT_LABELS[f.base_stat]} ${data.attributes[f.base_stat]} × ${f.coefficient} × Lv. ${state.lv}</small>
                    ${total ? `<small class="scaling-max">Base at max: ${Math.round(total).toLocaleString("en-US")}</small>` : ""}
                </div>
            `;
        }).join("");

    }

    bindLevelSliders(content, state, update);

    update();

}
