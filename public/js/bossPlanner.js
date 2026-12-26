/* =========================================
   BOSS PLANNER PAGE
   Pick a boss (raid week, Wanted, event or custom passives) and a fight
   length; ranks Cain + 4 heroes by the estimate of js/bossEngine.js.
========================================= */

(() => {

    const E = BOSS_ENGINE;
    const PASSIVES = Object.fromEntries(GLOSSARY_DATA.bossPassives.map(p => [p.key, p]));
    const ELEMENT_LABEL = { fire: "Fire", water: "Water", leaf: "Leaf", light: "Light", dark: "Dark" };
    const ROSTER_KEY = "lunaarchive-planner-roster";
    const TEAM_COUNT = 10;

    function esc(text) {
        return String(text).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    }

    function bigNumber(n) {
        if (n >= 1e12) return (n / 1e12).toFixed(2) + "T";
        if (n >= 1e9) return (n / 1e9).toFixed(2) + "B";
        if (n >= 1e6) return (n / 1e6).toFixed(2) + "M";
        if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
        return Math.round(n).toString();
    }

    function storage(fn, fallback) {
        try { return fn(); } catch (e) { return fallback; }
    }

    /* ================= HEROES ================= */

    const site = typeof heroes !== "undefined" ? heroes : [];
    const allHeroes = Object.entries(HERO_SCALING.heroes).map(([id, data]) => {
        const h = site.find(x => String(x.id) === id) || {};
        return { ...data, id, name: h.name || data.code, image: h.image || "", faction: h.faction || data.faction || "" };
    });
    const cainBase = allHeroes.find(h => h.code === "Cain");
    const others = allHeroes.filter(h => h !== cainBase).sort((a, b) => a.name.localeCompare(b.name));
    const byCode = Object.fromEntries(allHeroes.map(h => [h.code, h]));

    let roster = new Set(storage(() => JSON.parse(localStorage.getItem(ROSTER_KEY)), null) || others.map(h => h.id));

    const $ = id => document.getElementById(id);

    /* ================= ACCOUNT STATS ================= */

    // Empty = the hero's base stats from the game data (no equipment,
    // no Growth). Type values from the game's stat screen to use your own.
    const STAT_FIELDS = [
        ["Cain", [
            ["cainAtk", "ATK"],
            ["cainCri", "Crit Rate (%)"],
            ["cainCrd", "Crit DMG (%)"],
            ["cainFinal", "Final damage increase (%)"],
            ["cainBoss", "Additional DMG to Bosses (%)"],
            ["cainSkill", "Additional Offensive Skill DMG (%)"],
            ["cainAmp", "DMG Amplification (%)"],
            ["cainPen", "Penetration (%)"]
        ]],
        ["Heroes", [
            ["heroAtk", "ATK (heroes without their own value)"],
            ["heroCri", "Crit Rate (%)"],
            ["heroCrd", "Crit DMG (%)"],
            ["heroFinal", "Final damage increase (%)"],
            ["heroBoss", "Additional DMG to Bosses (%)"],
            ["heroSkill", "Additional Offensive Skill DMG (%)"],
            ["teamAmp", "DMG Amplification (%)"],
            ["heroPen", "Penetration (%)"]
        ]],
        ["Boss", [
            ["reduction", "Damage reduction cancelled by amplification (%)", 62, "Measured 62% on the Training Area bosses. Amplification above 100% does nothing."]
        ]]
    ];
    const STATS_KEY = "lunaarchive-planner-stats";
    const ATK_KEY = "lunaarchive-planner-atk";
    const heroAtks = storage(() => JSON.parse(localStorage.getItem(ATK_KEY)), null) || {};
    const savedStats = storage(() => JSON.parse(localStorage.getItem(STATS_KEY)), null) || {};

    $("planner-stats").innerHTML = STAT_FIELDS.map(([group, fields]) => `
        <fieldset>
            <legend>${group}</legend>
            ${fields.map(([key, label, def, title]) => `
                <label class="planner-field"${title ? ` title="${esc(title)}"` : ""}>
                    <span>${esc(label)}</span>
                    <input type="number" data-key="${key}" min="0" step="any" placeholder="${def != null ? "" : "base"}" value="${esc(savedStats[key] != null ? savedStats[key] : def != null ? def : "")}">
                </label>`).join("")}
        </fieldset>`).join("");

    // Logged-in player: profile from the server (My Account page).
    const account = { name: null, growth: null, profile: null };

    function saveAccount() {
        if (!account.name) return;
        account.profile.roster = [...roster];
        account.profile.heroAtk = Object.fromEntries(Object.entries(heroAtks).filter(([, v]) => Number(v) > 0).map(([k, v]) => [k, Number(v)]));
        LunaAccount.saveLater(account.profile);
    }

    function statOptions() {
        const out = {};
        $("planner-stats").querySelectorAll("input").forEach(i => {
            if (i.value === "") return; // base stats
            const v = Math.max(0, Number(i.value) || 0);
            out[i.dataset.key] = /Atk$/.test(i.dataset.key) ? v : v / 100;
        });
        if (account.profile) {
            // Growth + Destiny totals (every ally); ATK goes through the account model.
            const sum = {};
            [account.profile.growth || {}, account.profile.destiny || {}].forEach(o =>
                Object.entries(o).forEach(([k, v]) => { sum[k] = (sum[k] || 0) + Number(v) / 100; }));
            out.growth = sum;
            out.account = LunaAccount.model(account.profile);
        }
        out.atk = Object.fromEntries(Object.entries(heroAtks).filter(([, v]) => Number(v) > 0).map(([k, v]) => [k, Number(v)]));
        return out;
    }

    /* ================= CAIN'S WEAPON ================= */

    const WEAPON_KEY = "lunaarchive-planner-weapon";
    const weaponList = (typeof weapons !== "undefined" ? weapons : [])
        .filter(w => (w.slot || "weapon") === "weapon" && w.passive && (w.passive.effects || []).length)
        .sort((a, b) => a.name.localeCompare(b.name));
    $("planner-cain-weapon").innerHTML = `<option value="">None / no unique option</option>` +
        weaponList.map(w => `<option value="${esc(w.id)}">${esc(w.name)}</option>`).join("");
    $("planner-cain-weapon").value = storage(() => localStorage.getItem(WEAPON_KEY), "") || "";

    // Heroes' weapons from the account (My Account page).
    function accountWeapons() {
        const all = typeof weapons !== "undefined" ? weapons : [];
        return Object.fromEntries(Object.entries((account.profile && account.profile.heroes) || {})
            .filter(([, v]) => v.weapon && v.weapon.id)
            .map(([code, v]) => [code, all.find(w => w.id === v.weapon.id)]).filter(([, w]) => w));
    }

    function cainWeapon() {
        return weaponList.find(w => w.id === $("planner-cain-weapon").value) || null;
    }

    $("planner-cain-weapon").addEventListener("change", () => {
        storage(() => localStorage.setItem(WEAPON_KEY, $("planner-cain-weapon").value));
        if (account.name) { account.profile.cainWeapon = $("planner-cain-weapon").value; LunaAccount.saveLater(account.profile); }
        update();
    });

    /* ================= STATE ================= */

    const state = {
        mode: "raid",
        raidBoss: 0,
        raidWeek: 0,
        wanted: 0,
        event: 0,
        custom: { element: "dark", passives: [] }
    };


    function currentBoss() {
        if (state.mode === "raid") {
            const b = BOSS_DATA.raid.bosses[state.raidBoss];
            const w = b.weeks[state.raidWeek] || b.weeks[0];
            return { name: b.name, element: b.element, passives: w.passives, bans: w.bans, week: w.week, time: BOSS_DATA.raid.timeLimit, reduce: BOSS_DATA.raid.damageReduce || 0, levels: BOSS_DATA.raid.levels };
        }
        if (state.mode === "wanted") {
            const b = BOSS_DATA.wanted.bosses[state.wanted];
            return { name: b.name, element: b.element, passives: b.passives, bans: [], time: BOSS_DATA.wanted.timeLimit, reduce: BOSS_DATA.wanted.damageReduce || 0, levels: BOSS_DATA.wanted.levels };
        }
        if (state.mode === "events") {
            const b = BOSS_DATA.events[state.event];
            return { name: b.name, element: b.element, passives: b.passives, bans: [], time: 120 };
        }
        return { name: "Custom boss", element: state.custom.element, passives: state.custom.passives, bans: [], time: null };
    }

    /* ================= SETUP ================= */

    function select(id, options, value) {
        return `<select id="${id}">${options.map(([v, label]) =>
            `<option value="${esc(v)}"${String(v) === String(value) ? " selected" : ""}>${esc(label)}</option>`).join("")}</select>`;
    }

    function renderBossFields() {
        const box = $("planner-boss-fields");
        $("planner-custom").hidden = state.mode !== "custom";
        if (state.mode === "raid") {
            const b = BOSS_DATA.raid.bosses[state.raidBoss];
            box.innerHTML = `
                <label class="planner-field"><span>Raid boss</span>
                    ${select("planner-raid-boss", BOSS_DATA.raid.bosses.map((x, i) => [i, x.name]), state.raidBoss)}</label>
                <label class="planner-field"><span>Week</span>
                    ${select("planner-raid-week", b.weeks.map((w, i) => [i, `Week ${w.week}`]), state.raidWeek)}</label>`;
        } else if (state.mode === "wanted") {
            box.innerHTML = `<label class="planner-field"><span>Wanted boss</span>
                ${select("planner-wanted", BOSS_DATA.wanted.bosses.map((x, i) => [i, `${x.name} (${ELEMENT_LABEL[x.element]})`]), state.wanted)}</label>`;
        } else if (state.mode === "events") {
            box.innerHTML = `<label class="planner-field"><span>Event boss</span>
                ${select("planner-event", BOSS_DATA.events.map((x, i) => [i, `${x.name} (${ELEMENT_LABEL[x.element]})`]), state.event)}</label>`;
        } else {
            box.innerHTML = `<label class="planner-field"><span>Boss element</span>
                ${select("planner-custom-element", Object.entries(ELEMENT_LABEL), state.custom.element)}</label>`;
            renderCustom();
        }
    }

    function renderCustom() {
        const groups = { element: "Elements", class: "Classes", type: "Damage type", status: "Status effects", stats: "Stats & special", immunity: "Only hurt by..." };
        const list = GLOSSARY_DATA.bossPassives.filter(p => !p.raid);
        $("planner-custom").innerHTML = `
            <p class="planner-hint">Tick the boss passives (${state.custom.passives.length} selected).</p>
            ${Object.entries(groups).map(([g, label]) => `
                <details class="planner-custom-group"${state.custom.passives.some(k => PASSIVES[k] && PASSIVES[k].group === g) ? " open" : ""}>
                    <summary>${label}</summary>
                    <div class="planner-checks">
                        ${list.filter(p => p.group === g).map(p => `
                            <label class="planner-check" title="${esc(p.desc)}">
                                <input type="checkbox" value="${p.key}"${state.custom.passives.includes(p.key) ? " checked" : ""}>
                                ${esc(p.name)}
                            </label>`).join("")}
                    </div>
                </details>`).join("")}
        `;
    }

    function renderRoster() {
        $("planner-roster").innerHTML = `
            <div class="planner-roster-actions">
                <span>Untick the heroes you don't have, and type their ATK from the game for exact values (saved in this browser).</span>
                <button type="button" class="filter-btn" data-roster="all">All</button>
                <button type="button" class="filter-btn" data-roster="none">None</button>
            </div>
            <div class="planner-checks">
                ${others.map(h => `
                    <div class="planner-check">
                        <label><input type="checkbox" value="${h.id}"${roster.has(h.id) ? " checked" : ""}>
                        ${esc(h.name)} <small>${h.rank}★</small></label>
                        <input type="number" class="planner-atk" data-code="${h.code}" min="0" step="any" placeholder="ATK"
                            title="${esc(h.name)}'s ATK on the stat screen (empty: the default hero ATK)" value="${esc(heroAtks[h.code] || "")}">
                    </div>`).join("")}
            </div>
        `;
        $("planner-roster-btn").textContent = `My heroes (${roster.size}/${others.length})`;
    }

    $("planner-cain").innerHTML = Object.entries(ELEMENT_LABEL).map(([k, v]) =>
        `<option value="${k}"${cainBase && cainBase.element === k ? " selected" : ""}>${v}</option>`).join("");

    /* ================= BOSS PANEL ================= */

    function renderBoss(boss) {
        const banned = boss.bans.map(code => byCode[code]).filter(Boolean);
        $("planner-boss").innerHTML = `
            <div class="planner-boss-head">
                <h2>${esc(boss.name)}</h2>
                <span class="glossary-tag el-${boss.element}">${ELEMENT_LABEL[boss.element] || boss.element}</span>
                ${boss.week ? `<span class="glossary-tag">Week ${boss.week}</span>` : ""}
            </div>
            ${banned.length ? `<p class="planner-bans"><b>Banned:</b> ${banned.map(h => esc(h.name)).join(", ")}</p>` : ""}
            <div class="glossary-grid">
                ${boss.passives.length ? boss.passives.map(k => {
                    const p = PASSIVES[k];
                    if (!p) return "";
                    const effect = p.effect || "rule";
                    return `
                        <article class="glossary-card boss-card is-${effect}">
                            <h3>${p.color ? `<i class="boss-dot" style="background:${p.color}"></i>` : ""}${esc(p.name)}</h3>
                            <p>${esc(p.desc).replace(/\n/g, "<br>")}</p>
                            ${p.penNeeded ? `<p class="glossary-max"><b>MAX</b>${p.penNeeded}% penetration to stay capped</p>` : ""}
                        </article>`;
                }).join("") : `<p class="planner-hint">No passives selected.</p>`}
            </div>
        `;
    }

    /* ================= TEAMS ================= */

    function combinations(list, k, start = 0, picked = [], out = []) {
        if (picked.length === k) { out.push(picked.slice()); return out; }
        for (let i = start; i <= list.length - (k - picked.length); i++) {
            picked.push(list[i]);
            combinations(list, k, i + 1, picked, out);
            picked.pop();
        }
        return out;
    }

    function compute() {

        const boss = currentBoss();
        const passiveNames = boss.passives.map(k => PASSIVES[k] ? PASSIVES[k].name : k);
        const engineBoss = { element: boss.element, passives: boss.passives, passiveNames };
        const options = {
            seconds: Math.max(5, Math.min(900, Number($("planner-seconds").value) || 120)),
            cdr: Math.max(0, Math.min(60, Number($("planner-cdr").value) || 0)) / 100,
            cainElement: $("planner-cain").value,
            weapons: { ...accountWeapons(), Cain: cainWeapon() },
            modeMult: 1 - (boss.reduce || 0) / 100,
            ...statOptions(),
        };

        renderBoss(boss);

        const cain = { ...cainBase, element: $("planner-cain").value };
        const cainProfile = E.heroProfile(cain, HERO_SCALING.formulas, engineBoss, options);

        const pool = others.filter(h => roster.has(h.id) && !boss.bans.includes(h.code));
        const profiles = pool.map(h => E.heroProfile(h, HERO_SCALING.formulas, engineBoss, options));

        // Alone (with Cain): ranks heroes; keeps the best + every team buffer.
        const solo = profiles.map(p => ({ p, damage: E.teamDamage([cainProfile, p]).perHero[1].damage }))
            .sort((a, b) => b.damage - a.damage);
        const keep = new Set(solo.slice(0, 24).map(x => x.p));
        solo.forEach(x => { if (x.p.buffs.some(b => b.scope === "team")) keep.add(x.p); });
        const candidates = [...keep].slice(0, 44);

        // 1) Upper bound of every team (all position effects count), 2) exact
        // best formation for the most promising ones, until no remaining
        // team can beat the 10th best.
        const bounds = [];
        for (const four of combinations(candidates, Math.min(4, candidates.length))) {
            // Two versions of the same character can't be in one party.
            const names = new Set(four.map(p => p.hero.name));
            if (names.size < four.length) continue;
            bounds.push({ four, bound: E.teamDamage([cainProfile, ...four], true).total });
        }
        bounds.sort((a, b) => b.bound - a.bound);
        const teams = [];
        for (const { four, bound } of bounds) {
            if (teams.length >= TEAM_COUNT && bound <= teams[teams.length - 1].total) break;
            const result = E.bestFormation(cainProfile, four);
            if (teams.length < TEAM_COUNT || result.total > teams[teams.length - 1].total) {
                teams.push(result);
                teams.sort((a, b) => b.total - a.total);
                if (teams.length > TEAM_COUNT) teams.pop();
            }
        }

        // 3) Heroes who only shine next to teammates rank low alone: try the
        // teams of each class and element, then swap every hero of the whole
        // roster into the best teams.
        const ranked = solo.map(x => x.p);
        const key = four => four.map(p => p.hero.id).sort().join();
        const tried = new Set(teams.map(t => key(t.perHero.slice(1).map(x => x.profile))));
        const consider = four => {
            if (new Set(four.map(p => p.hero.name)).size < four.length || tried.has(key(four))) return false;
            tried.add(key(four));
            const last = teams.length >= TEAM_COUNT ? teams[teams.length - 1].total : -1;
            if (E.teamDamage([cainProfile, ...four], true).total <= last) return false;
            const result = E.bestFormation(cainProfile, four);
            if (result.total <= last) return false;
            teams.push(result);
            teams.sort((a, b) => b.total - a.total);
            if (teams.length > TEAM_COUNT) teams.pop();
            return true;
        };
        ["job", "element"].forEach(field => {
            new Set(ranked.map(p => p.hero[field])).forEach(value => {
                const group = ranked.filter(p => p.hero[field] === value).slice(0, 14);
                if (group.length >= 4) combinations(group, 4).forEach(consider);
            });
        });
        for (let pass = 0, improved = true; improved && pass < 3; pass++) {
            improved = false;
            teams.slice().forEach(team => {
                const four = team.perHero.slice(1).map(x => x.profile);
                four.forEach((_, i) => ranked.forEach(p => {
                    if (!four.includes(p) && consider(four.map((q, j) => j === i ? p : q))) improved = true;
                }));
            });
        }

        renderTeams(teams, options);
        renderHeroes(solo, options);
        renderWeapons(teams[0], engineBoss, options);
    }

    /* ================= BEST WEAPON PER HERO ================= */

    // For each member of the best team, every weapon is tried in turn (the
    // others keep theirs): unique option (per-hit damage, x4 on its signature
    // hero, party effects) and, with an account, its ATK at +130 / transc. 10.
    function renderWeapons(team, engineBoss, options) {
        const box = $("planner-weapons");
        if (!team || typeof weapons === "undefined") { box.innerHTML = ""; return; }
        const list = weapons.filter(w => (w.slot || "weapon") === "weapon");
        const members = team.perHero.map(x => x.profile.hero);
        const profileWith = (hero, weapon) => {
            const o = { ...options, weapons: { ...options.weapons, [hero.code]: weapon } };
            if (options.account && weapon) {
                const heroes = { ...options.account.heroes };
                heroes[hero.code] = { ...(heroes[hero.code] || {}), weapon: { id: weapon.id, enh: 130, cho: 10 } };
                o.account = { ...options.account, heroes };
            }
            return E.heroProfile(hero, HERO_SCALING.formulas, engineBoss, o);
        };
        const base = members.map(h => E.heroProfile(h, HERO_SCALING.formulas, engineBoss, options));
        const none = members.map((h, i) => E.teamDamage(base.map((p, j) => j === i ? profileWith(h, null) : p)).total);
        box.innerHTML = members.map((hero, i) => {
            // A weapon held by another member is not free (one copy each).
            const taken = new Set(members.filter((m, j) => j !== i)
                .map(m => options.weapons && options.weapons[m.code] && options.weapons[m.code].id).filter(Boolean));
            const ranked = list.filter(w => !taken.has(w.id)).map(w => {
                const total = E.teamDamage(base.map((p, j) => j === i ? profileWith(hero, w) : p)).total;
                return { w, gain: none[i] ? total / none[i] : 1 };
            }).sort((a, b) => b.gain - a.gain).slice(0, 5);
            return `
                <article class="planner-weapon-card">
                    <h3>${i + 1}. ${esc(hero.name || hero.code)}</h3>
                    <ol>${ranked.map(r => `
                        <li><span>${esc(r.w.name)}</span><b>${r.gain > 1.0005 ? "×" + r.gain.toFixed(2) : "—"}</b></li>`).join("")}
                    </ol>
                </article>`;
        }).join("");
    }

    // Raid / Wanted: the boss levels up at each defeat (HP x rate per level),
    // so the score is the HP removed: damage -> boss level reached.
    function levelText(total) {
        const boss = currentBoss();
        const hp = boss.levels && boss.levels.hp;
        if (!hp) return "";
        const [base, rate] = hp;
        let level = 1, left = total;
        while (level < 999 && left >= base * Math.pow(rate, level - 1)) { left -= base * Math.pow(rate, level - 1); level++; }
        return ` · boss level ${level}`;
    }

    function heroChip(entry, best, position) {
        const p = entry.profile;
        const h = p.hero;
        const share = best ? entry.damage / best : 0;
        return `
            <div class="planner-member">
                <span class="planner-pos" title="Formation position (Cain is 1)">${position}</span>
                ${h.image ? `<img src="${esc(h.image)}" alt="" loading="lazy">` : `<span class="planner-noimg"></span>`}
                <div>
                    <b>${esc(h.name)}</b>
                    <small>${ELEMENT_LABEL[h.element] || ""} ${h.job}</small>
                    <span class="planner-bar"><i style="width:${Math.round(share * 100)}%"></i></span>
                    <small>${bigNumber(entry.damage)}</small>
                </div>
            </div>
        `;
    }

    function detailRow(entry, position) {
        const p = entry.profile;
        const parts = [
            `${Math.round(p.hits)} normal hits`,
            p.activeRatio ? `${entry.casts} casts × ${Math.round(p.activeRatio * 100).toLocaleString("en-US")}%` : "no active damage read",
            `crit ${Math.round(entry.cri * 100)}% × ${Math.round(entry.crd * 100)}% crit DMG${p.guaranteedCrit ? " (active always crits)" : ""}`,
            p.multiplier !== 1 ? `boss passives ×${+p.multiplier.toFixed(2)}` : ""
        ].filter(Boolean);
        const bonuses = Object.entries(entry.bonus).filter(([, v]) => v > 0.005)
            .map(([k, v]) => `${E.BUFF_STATS[k]} +${Math.round(v * 100)}%`);
        return `
            <li>
                <b>${position}. ${esc(p.hero.name)}</b>: ${parts.join(" · ")}
                ${bonuses.length ? `<br><small class="txt-good">▲ ${bonuses.map(esc).join(" · ")}${entry.from.length ? ` (from ${entry.from.map(esc).join(", ")})` : ""}</small>` : ""}
                ${p.notes.length ? `<br><small>${p.notes.map(esc).join(" · ")}</small>` : ""}
                ${p.risks.length ? `<br><small class="txt-bad">▼ ${p.risks.map(esc).join(" · ")}</small>` : ""}
            </li>
        `;
    }

    function renderTeams(teams, options) {
        const box = $("planner-teams");
        if (!teams.length) {
            box.innerHTML = `<p class="glossary-empty">No team: not enough heroes (check "My heroes" and the bans).</p>`;
            return;
        }
        const best = teams[0].total;
        box.innerHTML = teams.map((t, i) => {
            const top = Math.max(...t.perHero.map(x => x.damage));
            return `
                <article class="planner-team${i === 0 ? " is-best" : ""}">
                    <div class="planner-team-head">
                        <span class="planner-rank">#${i + 1}</span>
                        <b>${bigNumber(t.total)}</b>
                        <small>estimated damage in ${options.seconds} s${levelText(t.total)} · ${Math.round(t.total / best * 100)}% of the best team</small>
                        ${t.survival < 1 ? `<small class="txt-bad">▼ ${t.tools ? "little" : "no"} healing / damage reduction: may be KO'd early (×${t.survival})</small>` : ""}
                    </div>
                    <div class="planner-members">${t.perHero.map((x, n) => ({ x, pos: n + 1 })).reverse()
                        .map(({ x, pos }) => heroChip(x, top, pos)).join("")}</div>
                    <details>
                        <summary>Details</summary>
                        <ul class="planner-details">${t.perHero.map((x, n) => detailRow(x, n + 1)).join("")}</ul>
                    </details>
                </article>
            `;
        }).join("");
    }

    function renderHeroes(solo, options) {
        const best = solo.length ? solo[0].damage : 0;
        $("planner-heroes").innerHTML = solo.slice(0, 20).map((x, i) => {
            const h = x.p.hero;
            return `
                <div class="planner-hero">
                    <span class="planner-rank">${i + 1}</span>
                    ${h.image ? `<img src="${esc(h.image)}" alt="" loading="lazy">` : `<span class="planner-noimg"></span>`}
                    <div>
                        <b>${esc(h.name)}</b>
                        <small>${ELEMENT_LABEL[h.element] || ""} ${h.job} · ${x.p.notes.length ? x.p.notes.map(esc).join(" · ") : "no boss modifier"}</small>
                        <span class="planner-bar"><i style="width:${best ? Math.round(x.damage / best * 100) : 0}%"></i></span>
                    </div>
                    <span class="planner-num">${bigNumber(x.damage)}</span>
                </div>
            `;
        }).join("") || `<p class="glossary-empty">No hero.</p>`;
    }

    /* ================= EVENTS ================= */

    let timer;
    function update() {
        clearTimeout(timer);
        timer = setTimeout(compute, 60);
    }

    function setMode(mode) {
        state.mode = mode;
        document.querySelectorAll(".planner-modes button").forEach(b => b.classList.toggle("active", b.dataset.mode === mode));
        renderBossFields();
        const time = currentBoss().time;
        if (time) $("planner-seconds").value = time;
        update();
    }

    document.querySelector(".planner-modes").addEventListener("click", e => {
        const b = e.target.closest("button");
        if (b) setMode(b.dataset.mode);
    });

    $("planner-boss-fields").addEventListener("change", e => {
        const v = Number(e.target.value);
        if (e.target.id === "planner-raid-boss") { state.raidBoss = v; state.raidWeek = 0; renderBossFields(); }
        if (e.target.id === "planner-raid-week") state.raidWeek = v;
        if (e.target.id === "planner-wanted") state.wanted = v;
        if (e.target.id === "planner-event") state.event = v;
        if (e.target.id === "planner-custom-element") state.custom.element = e.target.value;
        update();
    });

    $("planner-custom").addEventListener("change", e => {
        if (e.target.type !== "checkbox") return;
        const set = new Set(state.custom.passives);
        e.target.checked ? set.add(e.target.value) : set.delete(e.target.value);
        state.custom.passives = [...set];
        $("planner-custom").querySelector(".planner-hint").textContent = `Tick the boss passives (${set.size} selected).`;
        update();
    });

    ["planner-seconds", "planner-cdr", "planner-cain"].forEach(id => $(id).addEventListener("input", update));
    $("planner-stats").addEventListener("input", e => {
        const values = Object.fromEntries([...$("planner-stats").querySelectorAll("input")].map(i => [i.dataset.key, i.value]));
        storage(() => localStorage.setItem(STATS_KEY, JSON.stringify(values)));
        update();
    });

    $("planner-roster-btn").addEventListener("click", () => {
        const box = $("planner-roster");
        box.hidden = !box.hidden;
    });

    $("planner-roster").addEventListener("input", e => {
        if (!e.target.classList.contains("planner-atk")) return;
        heroAtks[e.target.dataset.code] = e.target.value;
        storage(() => localStorage.setItem(ATK_KEY, JSON.stringify(heroAtks)));
        saveAccount();
        update();
    });

    $("planner-roster").addEventListener("change", e => {
        if (e.target.type !== "checkbox") return;
        e.target.checked ? roster.add(e.target.value) : roster.delete(e.target.value);
        storage(() => localStorage.setItem(ROSTER_KEY, JSON.stringify([...roster])));
        saveAccount();
        $("planner-roster-btn").textContent = `My heroes (${roster.size}/${others.length})`;
        update();
    });

    $("planner-roster").addEventListener("click", e => {
        const b = e.target.closest("[data-roster]");
        if (!b) return;
        roster = new Set(b.dataset.roster === "all" ? others.map(h => h.id) : []);
        storage(() => localStorage.setItem(ROSTER_KEY, JSON.stringify([...roster])));
        saveAccount();
        renderRoster();
        update();
    });

    renderRoster();
    setMode("raid");

    LunaAccount.me().then(async name => {
        const box = $("planner-account");
        if (!name) {
            box.innerHTML = `<a href="account.html">Log in or create an account</a> to use your Growth bonuses and heroes.`;
            return;
        }
        account.name = name;
        account.profile = await LunaAccount.loadProfile().catch(() => ({}));
        account.growth = account.profile.growth || {};
        if (account.profile.roster) roster = new Set(account.profile.roster);
        if (account.profile.cainWeapon != null) $("planner-cain-weapon").value = account.profile.cainWeapon;
        Object.assign(heroAtks, account.profile.heroAtk || {});
        Object.entries(account.profile.cain || {}).forEach(([key, value]) => {
            const input = $("planner-stats").querySelector(`[data-key="${key}"]`);
            if (input && input.value === "") input.value = value;
        });
        const growth = Object.entries(account.growth).filter(([, v]) => Number(v) > 0).length;
        box.innerHTML = `Using the profile of <b>${esc(name)}</b> (${growth} Growth bonuses, ${roster.size} heroes). <a href="account.html">Edit</a>`;
        renderRoster();
        update();
    });

})();
