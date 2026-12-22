/* =========================================
   HERO PAGE - STATS TAB
   Tables: every skill value for each skill level (at the chosen
   transcendence), and ATK / DEF / HP from attributes for each hero level.
   Uses the helpers of js/heroScalingTab.js and the data of js/heroScaling.js.
========================================= */

// Short label of a {n} value: the words just before it in the skill text
// ("increases the attack of Cain and Lilith by {1}%" -> "Attack (Cain and Lilith)").
function valueLabel(desc, pos) {
    const index = desc.indexOf(`{${pos}}`);
    if (index < 0) return `Value ${pos + 1}`;
    if (/^\s*s\b/.test(desc.slice(index + `{${pos}}`.length))) return "Duration (s)";
    let before = desc.slice(0, index).split(/[.\n]/).pop()
        .replace(/\{\d+\}%?/g, "")
        .replace(/\b(by|of|to|for|equal to|in total)\s*$/i, "")
        .replace(/[+\-:,(]\s*$/, "")
        .trim();
    before = before.replace(/\b(by|of|to|for)\s*$/i, "").trim();
    // Only the last clause ("When assigned to the party, increases ...").
    before = before.split(/,|\band\s+(?:increases|reduces)\b|\bby\b/i).pop().trim();
    // "the defense of all party members" -> "Defense (all party members)".
    const of = before.match(/^(.*?)\s+of\s+((?:\S+\s*){1,4})$/i);
    if (of) {
        const what = of[1].split(/\s+/).filter(w => !/^(the|and|a|an|increases|reduces|recovers|deals)$/i.test(w)).slice(-2).join(" ");
        if (what) return what[0].toUpperCase() + what.slice(1) + ` (${of[2].trim()})`;
    }
    const words = before.split(/\s+/).filter(Boolean).slice(-4);
    while (words.length > 1 && /^(the|and|a|an|increases|reduces)$/i.test(words[0])) words.shift();
    const label = words.join(" ");
    return label ? label[0].toUpperCase() + label.slice(1) : `Value ${pos + 1}`;
}

// A value alone (table cell): add the "%" that the skill text writes
// right after "{n}".
function cellValue(skill, v, state) {
    const html = renderValue(v, state);
    const after = skill.desc.slice(skill.desc.indexOf(`{${v.pos}}`) + `{${v.pos}}`.length);
    return after.startsWith("%") && !html.includes("%</b>") ? html.replace("</b>", "%</b>") : html;
}

function renderStats(hero, content) {

    const data = typeof HERO_SCALING !== "undefined" && HERO_SCALING.heroes[hero.id];

    if (!data) {
        content.innerHTML = `<h2>Stats</h2><p class="skills-intro">No game data for this hero yet.</p>`;
        return;
    }

    const state = { sl: data.maxSkill - 1, cho: data.maxTranscend, lv: data.maxLevel, rank: data.rank };

    const formulas = HERO_SCALING.formulas.stats.filter(f =>
        f.formula_type === "level_mul" && f.job === data.job);

    content.innerHTML = `

        <h2>Stats</h2>

        ${levelSliders([
            { key: "sl", label: "Skill level", min: 1, max: data.maxSkill },
            { key: "cho", label: "Transcendence", min: 0, max: data.maxTranscend },
            { key: "lv", label: "Hero level", min: 1, max: data.maxLevel }
        ], state)}

        <div class="stats-skills"></div>

        <h3 class="scaling-title">Hero stats</h3>

        <div class="scaling-stats stats-hero"></div>

        <p class="scaling-note">
            ${formulas.map(f => `${STAT_LABELS[f.combat_stat]} = ${STAT_LABELS[f.base_stat]} ${data.attributes[f.base_stat]} × ${f.coefficient} × level`).join(" · ")}.
            This is the part of the stats that comes from the hero's attributes; rarity, rebirth,
            transcendence and account bonuses add more on top.
        </p>

    `;

    const skillsBox = content.querySelector(".stats-skills");
    const heroBox = content.querySelector(".stats-hero");

    function chip(skill, v, fixed) {
        return `
            <div class="stats-value${fixed ? " is-fixed" : ""}">
                <span>${escapeHtml(valueLabel(skill.desc, v.pos))}${fixed ? " · fixed" : ""}</span>
                ${v.kind === "text" ? renderValue(v, state) : cellValue(skill, v, state)}
            </div>
        `;
    }

    function update() {

        skillsBox.innerHTML = data.skills.map(skill => {

            const locked = state.lv < skill.unlock;
            const varies = v => v.kind !== "text" &&
                skillValue(v, { ...state, sl: 1 }) !== skillValue(v, { ...state, sl: data.maxSkill });
            const values = [...skill.values.filter(varies), ...skill.values.filter(v => !varies(v))];

            return `
                <div class="skill-card stats-skill${locked ? " is-locked" : ""}">
                    <div class="skill-info">
                        <h3 class="skill-name">${escapeHtml(skill.name)}</h3>
                        <span class="skill-type">${SKILL_TYPES[skill.type] || skill.type}</span>
                        ${skill.unlock ? `<span class="skill-type scaling-unlock">Unlocks at Lv. ${skill.unlock}</span>` : ""}
                        ${values.length
                            ? `<div class="stats-values">${values.map(v => chip(skill, v, !varies(v) && v.kind !== "text")).join("")}</div>`
                            : `<p class="scaling-desc">${renderDescription(skill, state)}</p>`}
                    </div>
                </div>
            `;

        }).join("");

        heroBox.innerHTML = formulas.map(f => `
            <div class="scaling-stat">
                <span>${STAT_LABELS[f.combat_stat]}</span>
                <b>${Math.round(data.attributes[f.base_stat] * f.coefficient * state.lv).toLocaleString("en-US")}</b>
                <small>${STAT_LABELS[f.base_stat]} ${data.attributes[f.base_stat]} × ${f.coefficient} × Lv. ${state.lv}</small>
            </div>
        `).join("");

    }

    bindLevelSliders(content, state, update);
    update();

}
