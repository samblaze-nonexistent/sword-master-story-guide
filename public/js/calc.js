/* =========================================
   CALCULATOR PAGE
   Charts of the game's formulas, from its server tables:
   js/heroScaling.js (stat_formula, rank bonus, heroes' attributes) and
   js/equipmentScaling.js (equipment growth).
========================================= */

const CALC_COLORS = ["#3987e5", "#d95926", "#199e70", "#c98500", "#d55181", "#0ca30c"];

const COMBAT_LABELS = {
    atk: "ATK", def: "DEF", hp: "HP", cri: "Crit rate", crr: "Crit resist", crd: "Crit DMG",
    pierce: "Penetration", hit: "Accuracy", avo: "Evasion"
};

const ATTR_LABELS = { str: "STR", dex: "DEX", wis: "WIS", con: "CON", will: "WILL", luck: "LUCK" };

const ELEMENTS = ["fire", "leaf", "water", "light", "dark"];

function calcEscape(text) {
    return String(text).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

function calcNumber(value, decimals = 2) {
    return value.toLocaleString("en-US", { maximumFractionDigits: decimals });
}

// Nice upper bound for an axis: 1, 2, 2.5 or 5 x 10^n.
function niceMax(value) {
    if (value <= 0) return 1;
    const power = Math.pow(10, Math.floor(Math.log10(value)));
    for (const step of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) {
        if (value <= step * power) return step * power;
    }
    return 10 * power;
}


/* ================= LINE CHART =================
   series: [{ name, values: [y or null for x = xMin..xMax] }]
   options: { xMin, xMax, xLabel, unit, marker: { x, label }, title }
*/

function lineChart(el, series, options) {

    el._chart = [series, options];

    // Drawn at the real width so the text keeps its size on small charts.
    const W = Math.max(280, Math.round(el.clientWidth) || 640), H = W < 500 ? 220 : 260;
    const L = 52, R = 16, T = 14, B = 34;
    const { xMin = 0, xMax, xLabel, unit = "", marker, title } = options;
    const all = series.flatMap(s => s.values.filter(v => v != null));
    const yMax = niceMax(Math.max(...all));
    const x = v => L + (v - xMin) / (xMax - xMin) * (W - L - R);
    const y = v => T + (1 - v / yMax) * (H - T - B);
    const fmt = v => calcNumber(v) + unit;

    const ticks = [0, .25, .5, .75, 1].map(t => t * yMax);
    const xTicks = [];
    const xStep = niceMax((xMax - xMin) / (W < 500 ? 4 : 6));
    for (let v = Math.ceil(xMin / xStep) * xStep; v <= xMax; v += xStep) xTicks.push(v);

    const path = s => {
        let d = "", open = false;
        s.values.forEach((v, i) => {
            if (v == null) { open = false; return; }
            d += `${open ? "L" : "M"}${x(xMin + i).toFixed(1)},${y(v).toFixed(1)}`;
            open = true;
        });
        return d;
    };

    const lastPoint = s => {
        for (let i = s.values.length - 1; i >= 0; i--) {
            if (s.values[i] != null) return [xMin + i, s.values[i]];
        }
        return null;
    };

    // Direct labels at the end of each line (only when there are few lines).
    const labels = series.length <= 4 ? series.map((s, i) => {
        const p = lastPoint(s);
        return p ? { y: y(p[1]), text: s.name, i } : null;
    }).filter(Boolean).sort((a, b) => a.y - b.y) : [];
    for (let i = 1; i < labels.length; i++) {
        if (labels[i].y - labels[i - 1].y < 14) labels[i].y = labels[i - 1].y + 14;
    }

    el.innerHTML = `
        ${title ? `<h3 class="calc-chart-title">${calcEscape(title)}</h3>` : ""}
        ${series.length > 1 ? `<div class="calc-legend">${series.map((s, i) => `
            <span><i style="background:${CALC_COLORS[i]}"></i>${calcEscape(s.name)}</span>`).join("")}
        </div>` : ""}
        <div class="calc-plot">
            <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${calcEscape(title || series.map(s => s.name).join(", "))}">
                ${ticks.map(t => `
                    <line class="calc-grid" x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}"></line>
                    <text class="calc-axis" x="${L - 8}" y="${y(t) + 4}" text-anchor="end">${calcNumber(t, 1)}${unit}</text>
                `).join("")}
                ${xTicks.map(v => `
                    <text class="calc-axis" x="${x(v)}" y="${H - B + 18}" text-anchor="middle">${v}</text>
                `).join("")}
                <text class="calc-axis" x="${W - R}" y="${H - 2}" text-anchor="end">${calcEscape(xLabel)}</text>
                ${marker ? `
                    <line class="calc-marker" x1="${x(marker.x)}" x2="${x(marker.x)}" y1="${T}" y2="${H - B}"></line>
                    <text class="calc-marker-label" x="${x(marker.x) + 6}" y="${T + 10}">${calcEscape(marker.label)}</text>
                ` : ""}
                ${series.map((s, i) => `<path class="calc-line" d="${path(s)}" stroke="${CALC_COLORS[i]}"></path>`).join("")}
                ${labels.map(l => `<text class="calc-direct" x="${W - R - 4}" y="${l.y - 6}" text-anchor="end">${calcEscape(l.text)}</text>`).join("")}
                <g class="calc-hover" style="display:none">
                    <line class="calc-cross" y1="${T}" y2="${H - B}"></line>
                    ${series.map((s, i) => `<circle r="4.5" fill="${CALC_COLORS[i]}" data-i="${i}"></circle>`).join("")}
                </g>
                <rect class="calc-hit" x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}"></rect>
            </svg>
            <div class="calc-tooltip" hidden></div>
        </div>
        <details class="calc-table">
            <summary>Show the values</summary>
            <div class="calc-table-scroll">
                <table>
                    <thead><tr><th>${calcEscape(xLabel)}</th>${series.map(s => `<th>${calcEscape(s.name)}</th>`).join("")}</tr></thead>
                    <tbody>${tableRows(series, xMin, xMax, fmt)}</tbody>
                </table>
            </div>
        </details>
    `;

    const svg = el.querySelector("svg");
    const hover = el.querySelector(".calc-hover");
    const cross = el.querySelector(".calc-cross");
    const tip = el.querySelector(".calc-tooltip");
    const plot = el.querySelector(".calc-plot");

    function show(clientX) {
        const box = svg.getBoundingClientRect();
        const sx = (clientX - box.left) / box.width * W;
        const xv = Math.max(xMin, Math.min(xMax, Math.round(xMin + (sx - L) / (W - L - R) * (xMax - xMin))));
        const i = xv - xMin;
        hover.style.display = "";
        cross.setAttribute("x1", x(xv));
        cross.setAttribute("x2", x(xv));
        hover.querySelectorAll("circle").forEach(c => {
            const v = series[c.dataset.i].values[i];
            c.style.display = v == null ? "none" : "";
            if (v != null) { c.setAttribute("cx", x(xv)); c.setAttribute("cy", y(v)); }
        });
        tip.hidden = false;
        tip.innerHTML = `<b>${calcEscape(xLabel)} ${xv}</b>` + series.map((s, n) => s.values[i] == null ? "" : `
            <div><i style="background:${CALC_COLORS[n]}"></i>${calcEscape(s.name)}<span>${fmt(s.values[i])}</span></div>`).join("");
        const px = x(xv) / W * box.width;
        const left = px + tip.offsetWidth + 16 > box.width ? px - tip.offsetWidth - 12 : px + 12;
        tip.style.left = Math.max(0, left) + "px";
    }

    function hide() {
        hover.style.display = "none";
        tip.hidden = true;
    }

    const hit = el.querySelector(".calc-hit");
    hit.addEventListener("pointermove", e => show(e.clientX));
    hit.addEventListener("pointerdown", e => show(e.clientX));
    hit.addEventListener("pointerleave", hide);
    plot.addEventListener("keydown", e => { if (e.key === "Escape") hide(); });

}

function tableRows(series, xMin, xMax, fmt) {
    const step = Math.max(1, Math.round((xMax - xMin) / 15 / 5) * 5);
    const rows = [];
    for (let v = xMin; v <= xMax; v += step) rows.push(v);
    if (rows[rows.length - 1] !== xMax) rows.push(xMax);
    return rows.map(v => `<tr><td>${v}</td>${series.map(s => {
        const value = s.values[v - xMin];
        return `<td>${value == null ? "–" : fmt(value)}</td>`;
    }).join("")}</tr>`).join("");
}

function range(min, max, f) {
    const values = [];
    for (let v = min; v <= max; v++) values.push(f(v));
    return values;
}


/* ================= FORMULAS ================= */

const STAT_ROWS = HERO_SCALING.formulas.stats;

// One "flat" row of stat_formula: flat bonus + coefficient x attribute, capped.
function flatRow(row, attr) {
    const value = row.flat_bonus + row.coefficient * attr;
    return row.cap > 0 ? Math.min(row.cap, value) : value;
}

function combatStat(stat, attributes) {
    return STAT_ROWS.filter(r => r.formula_type === "flat" && r.combat_stat === stat)
        .reduce((sum, r) => sum + flatRow(r, attributes[r.base_stat]), 0);
}

function levelRow(job, stat) {
    return STAT_ROWS.find(r => r.formula_type === "level_mul" && r.job === job && r.combat_stat === stat);
}


/* ================= PAGE ================= */

const heroOptions = Object.entries(HERO_SCALING.heroes).map(([id, data]) => {
    const site = (typeof heroes !== "undefined" ? heroes : []).find(h => String(h.id) === id);
    const name = site ? site.name : data.code;
    return { id, data, name };
}).sort((a, b) => a.name.localeCompare(b.name) || b.data.rank - a.data.rank);

const nameCount = {};
heroOptions.forEach(h => { nameCount[h.name] = (nameCount[h.name] || 0) + 1; });

const select = document.getElementById("calc-hero");
select.innerHTML = heroOptions.map(h => `
    <option value="${h.id}">${calcEscape(h.name)}${nameCount[h.name] > 1 ? ` (${h.data.rank}★)` : ""}</option>
`).join("");
const cain = heroOptions.find(h => h.data.code === "Cain");
if (cain) select.value = cain.id;

function currentHero() {
    return heroOptions.find(h => h.id === select.value) || heroOptions[0];
}

function renderHero() {

    const hero = currentHero();
    const a = hero.data.attributes;
    const lv = hero.data.maxLevel;

    const cards = [
        ...["cri", "crr", "crd", "hit", "avo", "pierce"].map(stat => ({
            label: COMBAT_LABELS[stat], value: calcNumber(combatStat(stat, a)) + "%"
        })),
        ...["atk", "def", "hp"].map(stat => {
            const row = levelRow(hero.data.job, stat);
            return {
                label: `${COMBAT_LABELS[stat]} at Lv. ${lv}`,
                value: calcNumber(Math.round(a[row.base_stat] * row.coefficient * lv), 0),
                small: "from attributes"
            };
        })
    ];

    document.getElementById("calc-hero-stats").innerHTML = `
        <div class="calc-attrs">
            ${Object.entries(ATTR_LABELS).map(([k, label]) => `<span>${label} <b>${a[k]}</b></span>`).join("")}
        </div>
        ${cards.map(c => `
            <div class="calc-card">
                <span>${c.label}</span>
                <b>${c.value}</b>
                ${c.small ? `<small>${c.small}</small>` : ""}
            </div>
        `).join("")}
    `;

    const row = stat => STAT_ROWS.find(r => r.formula_type === "flat" && r.combat_stat === stat);
    const max = 150;
    const marker = (key) => ({ x: a[key], label: `${hero.name}: ${ATTR_LABELS[key]} ${a[key]}` });

    lineChart(document.getElementById("chart-crit"), [
        { name: "Crit rate from LUCK", values: range(0, max, v => 0.1 * v) },
        { name: "Crit rate / crit resist from WILL", values: range(0, max, v => 0.05 * v) },
        { name: "Crit DMG from STR", values: range(0, max, v => flatRow(row("crd"), v)) }
    ], { xMax: max, xLabel: "Attribute", unit: "%", marker: marker("str") });

    lineChart(document.getElementById("chart-hit"), [
        { name: "Accuracy from DEX", values: range(0, max, v => flatRow(row("hit"), v)) },
        { name: "Evasion from DEX", values: range(0, max, v => flatRow(row("avo"), v)) },
        { name: "Penetration from WIS", values: range(0, max, v => flatRow(row("pierce"), v)) }
    ], { xMax: max, xLabel: "Attribute", unit: "%", marker: marker("dex") });

    document.getElementById("calc-level-formula").innerHTML = ["atk", "def", "hp"].map(stat => {
        const r = levelRow(hero.data.job, stat);
        return `${COMBAT_LABELS[stat]} = ${ATTR_LABELS[r.base_stat]} × <b>${r.coefficient}</b> × level`;
    }).join(" · ") + ` <span class="calc-muted">(${hero.data.job})</span>`;

    ["atk", "def", "hp"].forEach(stat => {
        const r = levelRow(hero.data.job, stat);
        lineChart(document.getElementById(`chart-${stat}`), [
            { name: COMBAT_LABELS[stat], values: range(1, lv, l => Math.round(a[r.base_stat] * r.coefficient * l)) }
        ], { xMin: 1, xMax: lv, xLabel: "Level", title: `${hero.name} · ${COMBAT_LABELS[stat]}` });
    });

}


/* ================= RARITY BONUS ================= */

function toggle(el, options, value, onChange) {
    el.innerHTML = options.map(([key, label]) =>
        `<button type="button" class="filter-btn${key === value ? " active" : ""}" data-key="${key}">${label}</button>`).join("");
    el.onclick = e => {
        const button = e.target.closest("button");
        if (!button) return;
        el.querySelectorAll("button").forEach(b => b.classList.toggle("active", b === button));
        onChange(button.dataset.key);
    };
}

function renderRank(stat) {

    const rows = HERO_SCALING.formulas.rankBonus.filter(r => r.combat_stat === stat);
    const ranks = [3, 4, 5];
    const gain = (rank, level) => {
        const band = rows.find(r => r.rank === rank && level >= r.level_min && level <= r.level_max);
        return band ? band.multiplier : 0;
    };

    lineChart(document.getElementById("chart-rank"), ranks.map(rank => ({
        name: `${rank}★`, values: range(1, 100, l => gain(rank, l))
    })), { xMin: 1, xMax: 100, xLabel: "Level" });

    const flat = HERO_SCALING.formulas.rankFlat.filter(r => r.combat_stat === stat && r.rank >= 3);
    document.getElementById("rank-flat").innerHTML = `${COMBAT_LABELS[stat]} gained at each level, by rarity. Flat bonus: ` +
        flat.map(r => `${r.rank}★ <b>+${calcNumber(r.bonus)}</b>`).join(", ") + ".";

    const over = ranks.map(rank => {
        const r = rows.find(x => x.rank === rank && x.level_max >= 999);
        return r ? `${rank}★ ${r.multiplier} + ${r.overflow_per_level} per extra level` : "";
    }).filter(Boolean);
    document.getElementById("rank-note").textContent = over.length
        ? `Above level 100 (game table): ${over.join(" · ")}.` : "";

}


/* ================= ELEMENTS ================= */

function renderElements() {
    // Each element is strong against the next one in ELEMENTS (Fire → Leaf...).
    const strong = a => ELEMENTS[(ELEMENTS.indexOf(a) + 1) % ELEMENTS.length];
    const name = e => e[0].toUpperCase() + e.slice(1);
    document.getElementById("calc-elements").innerHTML = `
        <table>
            <thead><tr><th>Attacker ↓ · Target →</th>${ELEMENTS.map(e => `<th>${name(e)}</th>`).join("")}</tr></thead>
            <tbody>${ELEMENTS.map(a => `<tr><th>${name(a)}</th>${ELEMENTS.map(t => strong(a) === t
                ? `<td class="is-strong">×1.25</td>` : `<td>×1</td>`).join("")}</tr>`).join("")}</tbody>
        </table>
    `;
}


/* ================= EQUIPMENT ================= */

function renderEquipment(stat) {

    const growth = EQUIPMENT_SCALING.growth[stat];
    const percent = EQUIPMENT_SCALING.percent.includes(stat);
    const max = EQUIPMENT_SCALING.maxEnhance;

    const series = [0, 1, 2, 3, 4, 5].map(rank => {
        let total = 0, ended = false;
        return {
            name: `${rank + 1}★`,
            values: range(0, max, level => {
                if (level === 0) return 0;
                const band = growth.enhance.find(([min, maxLevel]) => level >= min && level <= maxLevel);
                const rate = band ? band[2][rank] : 0;
                if (!rate) ended = true;
                if (ended) return null;
                total += rate;
                return total;
            })
        };
    });

    lineChart(document.getElementById("chart-equip"), series, {
        xMax: max, xLabel: "Enhancement", unit: percent ? "%" : ""
    });

}


/* ================= START ================= */

select.addEventListener("change", renderHero);
renderHero();

toggle(document.getElementById("rank-stat"), [["atk", "ATK"], ["def", "DEF"], ["hp", "HP"]], "atk", renderRank);
renderRank("atk");

renderElements();

const equipStats = Object.keys(EQUIPMENT_SCALING.growth);
const order = ["atk", "hp", "def", "crd", "avo", "hit"].filter(s => equipStats.includes(s));
toggle(document.getElementById("equip-stat"), order.map(s => [s, EQUIPMENT_SCALING.labels[s] || s]), "atk", renderEquipment);
renderEquipment("atk");

// Redraw the charts at their new width.
let resizeTimer, lastWidth = window.innerWidth;
window.addEventListener("resize", () => {
    if (window.innerWidth === lastWidth) return;
    lastWidth = window.innerWidth;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        document.querySelectorAll(".calc-chart").forEach(el => el._chart && lineChart(el, ...el._chart));
    }, 150);
});
