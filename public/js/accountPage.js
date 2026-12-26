/* =========================================
   MY ACCOUNT PAGE
   Log in / create an account, then edit the saved profile:
   { growth: {atk, cri, ...}, cain: {cainAtk, ...}, heroAtk: {code: atk}, roster: [heroId] }
   Percentages are stored as typed (e.g. 125 for 125%).
========================================= */

(() => {

    const $ = id => document.getElementById(id);
    const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

    const CAIN_FIELDS = [
        ["cainAtk", "ATK"],
        ["cainCri", "Crit Rate (%)"],
        ["cainCrd", "Crit DMG (%)"],
        ["cainFinal", "Final damage increase (%)"],
        ["cainBoss", "Additional DMG to Bosses (%)"],
        ["cainSkill", "Additional Offensive Skill DMG (%)"],
        ["cainAmp", "DMG Amplification (%)"],
        ["cainPen", "Penetration (%)"]
    ];

    const site = typeof heroes !== "undefined" ? heroes : [];
    const allHeroes = Object.entries(HERO_SCALING.heroes)
        .map(([id, data]) => ({ id, code: data.code, rank: data.rank, name: (site.find(h => String(h.id) === id) || {}).name || data.code }))
        .filter(h => h.code !== "Cain")
        .sort((a, b) => a.name.localeCompare(b.name));
    // Cain: first row, always in the team (no "owned" box).
    const cainData = Object.entries(HERO_SCALING.heroes).find(([, d]) => d.code === "Cain");
    const cainRow = cainData ? { id: cainData[0], code: "Cain", rank: cainData[1].rank, name: "Cain", cain: true } : null;

    // Account flat ATK from all weapons: transcendence levels by rarity and total enhancement.
    const WEAPON_FIELDS = [
        ["t5", "5-star: transcendence levels (sum)"],
        ["t4", "4-star: transcendence levels (sum)"],
        ["t3", "3-star: transcendence levels (sum)"],
        ["t2", "2-star: transcendence levels (sum)"],
        ["t1", "1-star: transcendence levels (sum)"],
        ["enh", "Enhancement levels of all weapons (sum)"]
    ];

    let profile = {};
    let mode = "login";

    /* ---------- Auth ---------- */

    function setMode(next) {
        mode = next;
        document.querySelectorAll("[data-auth]").forEach(b => b.classList.toggle("active", b.dataset.auth === mode));
        $("account-form").querySelector(".account-submit").textContent = mode === "login" ? "Log in" : "Create my account";
        $("account-form").password.autocomplete = mode === "login" ? "current-password" : "new-password";
        $("account-error").textContent = "";
    }

    document.querySelector(".account-auth .glossary-tabs").addEventListener("click", e => {
        const b = e.target.closest("[data-auth]");
        if (b) setMode(b.dataset.auth);
    });

    $("account-form").addEventListener("submit", async e => {
        e.preventDefault();
        const f = e.target;
        $("account-error").textContent = "";
        try {
            const action = mode === "login" ? LunaAccount.login : LunaAccount.register;
            const { username } = await action(f.username.value.trim(), f.password.value);
            f.reset();
            showProfile(username);
        } catch (err) {
            $("account-error").textContent = err.message;
        }
    });

    $("account-logout").addEventListener("click", async () => {
        await LunaAccount.logout().catch(() => {});
        $("account-profile").hidden = true;
        $("account-auth").hidden = false;
    });

    /* ---------- Profile ---------- */

    function fields(container, list, values) {
        container.innerHTML = `<fieldset>${list.map(([key, label]) => `
            <label class="planner-field">
                <span>${esc(label)}</span>
                <input type="number" min="0" step="any" data-key="${key}" placeholder="—" value="${esc(values[key] != null ? values[key] : "")}">
            </label>`).join("")}</fieldset>`;
    }

    // Weapons the heroes can hold (for their ATK and unique options).
    const weaponList = (typeof weapons !== "undefined" ? weapons : []).filter(w => (w.slot || "weapon") === "weapon");
    const weaponByName = Object.fromEntries(weaponList.map(w => [w.name.toLowerCase(), w]));
    const weaponById = Object.fromEntries(weaponList.map(w => [w.id, w]));
    const heroByCode = Object.fromEntries(Object.values(HERO_SCALING.heroes).map(h => [h.code, h]));

    const num = (v, d) => v === "" || v == null || isNaN(Number(v)) ? d : Number(v);

    // ATK skins from the game's costume table: tick the ones you own.
    function skinCell(data, v) {
        if (!data.skins.length) return `<small>none with ATK</small>`;
        const owned = new Set(v.skins || []);
        return data.skins.map(s => `<label class="acc-skin"><input type="checkbox" class="acc-skin-box" value="${esc(s.code)}"${owned.has(s.code) ? " checked" : ""}> ${esc(s.name)} <small>+${s.atk}%</small></label>`).join("");
    }

    function renderHeroes() {
        const owned = new Set(profile.roster || allHeroes.map(h => h.id));
        const atk = profile.heroAtk || {};
        const hs = profile.heroes || {};
        const cell = (code, key, value, ph, max) =>
            `<input type="number" class="acc-num" data-code="${code}" data-key="${key}" min="0"${max ? ` max="${max}"` : ""} step="any" placeholder="${ph}" value="${esc(value != null ? value : "")}">`;
        $("account-heroes").innerHTML = `
            <div class="planner-roster-actions">
                <span>${owned.size}/${allHeroes.length} heroes owned. Empty level / transcendence = max.</span>
                <button type="button" class="filter-btn" data-all="1">All</button>
                <button type="button" class="filter-btn" data-all="0">None</button>
                <button type="button" class="filter-btn" data-t10>All T10</button>
            </div>
            <datalist id="acc-weapons">${weaponList.map(w => `<option value="${esc(w.name)}">`).join("")}</datalist>
            <div class="acc-table-wrap"><table class="acc-table">
                <thead><tr><th>Hero</th><th>Lv</th><th>Transc.</th><th>Rebirth</th><th>Enhance</th><th>Affection</th><th>Skins owned</th><th>Weapon</th><th>+Enh</th><th>W. transc.</th><th>Real ATK</th><th>Calculated ATK</th></tr></thead>
                <tbody>${(cainRow ? [cainRow] : []).concat(allHeroes).map(h => {
                    const v = hs[h.code] || {};
                    const w = v.weapon || {};
                    const data = heroByCode[h.code];
                    return `<tr>
                        <td>${h.cain ? `<b>${esc(h.name)}</b>` : `<label><input type="checkbox" value="${h.id}"${owned.has(h.id) ? " checked" : ""}> ${esc(h.name)} <small>${h.rank}★</small></label>`}</td>
                        <td>${cell(h.code, "lv", v.lv, data.maxLevel, data.maxLevel)}</td>
                        <td>${cell(h.code, "cho", v.cho, data.maxTranscend, data.maxTranscend)}</td>
                        <td>${cell(h.code, "reb", v.reb, data.maxRebirth, data.maxRebirth)}</td>
                        <td>${cell(h.code, "enh", v.enh, 200 + (v.reb != null ? v.reb : data.maxRebirth), 200 + data.maxRebirth)}</td>
                        <td>${cell(h.code, "aff", v.aff, 0, 2000)}</td>
                        <td>${skinCell(data, v)}</td>
                        <td><input type="text" class="acc-weapon" data-code="${h.code}" list="acc-weapons" placeholder="none" value="${esc(w.id && weaponById[w.id] ? weaponById[w.id].name : "")}"></td>
                        <td>${cell(h.code, "wenh", w.enh, 0, 150)}</td>
                        <td>${cell(h.code, "wcho", w.cho, 0, 10)}</td>
                        <td><input type="number" class="planner-atk" data-code="${h.code}" min="0" step="any" placeholder="optional" value="${esc(atk[h.code] || "")}"></td>
                        <td class="acc-calc" data-code="${h.code}"></td>
                    </tr>`;
                }).join("")}</tbody>
            </table></div>`;
        updateCalc();
    }

    function updateCalc() {
        const acc = LunaAccount.model(profile);
        $("account-factor").textContent = acc.factorSource
            ? `Account factor x${acc.factor.toFixed(2)} (${acc.factorSource}).`
            : "Account factor x1: type the real ATK of one or two heroes (Real ATK column) to calibrate it.";
        document.querySelectorAll(".acc-calc").forEach(td => {
            const hero = heroByCode[td.dataset.code];
            td.textContent = hero ? Math.round(BOSS_ENGINE.accountAtk(hero, HERO_SCALING.formulas, acc)).toLocaleString("en-US") : "";
        });
    }

    function readForm() {
        const read = id => Object.fromEntries([...$(id).querySelectorAll("input")]
            .filter(i => i.value !== "").map(i => [i.dataset.key, Number(i.value)]));
        profile.growth = read("account-growth");
        profile.destiny = read("account-destiny");
        profile.cain = read("account-cain");
        const w = read("account-weapons");
        profile.weapons = { t: { 5: w.t5 || 0, 4: w.t4 || 0, 3: w.t3 || 0, 2: w.t2 || 0, 1: w.t1 || 0 }, enh: w.enh || 0 };
        profile.roster = [...$("account-heroes").querySelectorAll("input[type=checkbox]:not(.acc-skin-box):checked")].map(i => i.value);
        profile.heroAtk = Object.fromEntries([...$("account-heroes").querySelectorAll(".planner-atk")]
            .filter(i => Number(i.value) > 0).map(i => [i.dataset.code, Number(i.value)]));
        const heroesOut = {};
        $("account-heroes").querySelectorAll("tbody tr").forEach(tr => {
            const code = tr.querySelector(".acc-weapon").dataset.code;
            const get = k => tr.querySelector(`[data-key="${k}"]`).value;
            const v = {};
            ["lv", "cho", "reb", "enh", "aff"].forEach(k => { if (get(k) !== "") v[k] = Number(get(k)); });
            const w = weaponByName[tr.querySelector(".acc-weapon").value.trim().toLowerCase()];
            const skins = [...tr.querySelectorAll(".acc-skin-box:checked")].map(i => i.value);
            if (skins.length) v.skins = skins;
            if (w) v.weapon = { id: w.id, enh: num(get("wenh"), 0), cho: num(get("wcho"), 0) };
            if (Object.keys(v).length) heroesOut[code] = v;
        });
        profile.heroes = heroesOut;
    }

    function save() {
        readForm();
        updateCalc();
        $("account-status").textContent = "Saving…";
        LunaAccount.saveLater(profile, err => {
            $("account-status").textContent = err ? `Not saved: ${err.message}` : "Saved";
        });
    }

    ["account-growth", "account-destiny", "account-weapons", "account-cain", "account-heroes"].forEach(id => $(id).addEventListener("input", save));
    $("account-heroes").addEventListener("change", e => { if (e.target.classList.contains("acc-weapon")) save(); });
    // "All T10": Cain and every hero to max transcendence (hero, not weapon).
    $("account-heroes").addEventListener("click", e => {
        if (!e.target.closest("[data-t10]")) return;
        $("account-heroes").querySelectorAll('[data-key="cho"]').forEach(i => { i.value = i.max; });
        save();
    });
    $("account-heroes").addEventListener("click", e => {
        const b = e.target.closest("[data-all]");
        if (!b) return;
        $("account-heroes").querySelectorAll("input[type=checkbox]:not(.acc-skin-box)").forEach(c => { c.checked = b.dataset.all === "1"; });
        save();
        readForm();
        renderHeroes();
    });

    async function showProfile(username) {
        $("account-auth").hidden = true;
        $("account-profile").hidden = false;
        $("account-name").textContent = username;
        profile = await LunaAccount.loadProfile().catch(() => ({}));
        fields($("account-growth"), GROWTH_FIELDS, profile.growth || {});
        fields($("account-destiny"), GROWTH_FIELDS, profile.destiny || {});
        const pw = profile.weapons || {}, pt = pw.t || {};
        fields($("account-weapons"), WEAPON_FIELDS, { t5: pt[5], t4: pt[4], t3: pt[3], t2: pt[2], t1: pt[1], enh: pw.enh });
        fields($("account-cain"), CAIN_FIELDS, profile.cain || {});
        renderHeroes();
    }

    LunaAccount.me().then(username => {
        if (username) showProfile(username);
        else $("account-auth").hidden = false;
    });

})();
