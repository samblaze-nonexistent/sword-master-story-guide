/* =========================================
   PLAYER ACCOUNT (shared)
   Talks to /api/players: register, log in, log out and the saved game
   profile (Growth bonuses, Cain's stats, heroes). Used by account.html
   and the Boss Planner.
========================================= */

const LunaAccount = (() => {

    async function call(method, url, body) {
        const res = await fetch(url, {
            method,
            credentials: "same-origin",
            headers: body ? { "Content-Type": "application/json" } : {},
            body: body ? JSON.stringify(body) : undefined
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
        return data;
    }

    let saveTimer = null;

    // Own skins' ATK: the ticked skins from the costume table (older profiles
    // saved a typed %).
    function skinAtk(code, v) {
        if (!v.skins) return (Number(v.skin) || 0) / 100;
        const hero = typeof HERO_SCALING !== "undefined"
            && Object.values(HERO_SCALING.heroes).find(h => h.code === code);
        return (hero ? hero.skins : []).filter(s => v.skins.includes(s.code)).reduce((t, s) => t + s.atk, 0) / 100;
    }

    // Profile -> account model for the damage engine (js/bossEngine.js).
    function model(profile) {
        const g = profile.growth || {}, d = profile.destiny || {};
        const acc = {
            growthAtk: (Number(g.atk) || 0) / 100,
            destinyAtk: (Number(d.atk) || 0) / 100,
            weapons: profile.weapons || {},
            heroes: Object.fromEntries(Object.entries(profile.heroes || {}).map(([code, v]) => [code, {
                ...v, skin: skinAtk(code, v)
            }])),
            factor: 1,
            factorSource: null
        };
        if (typeof BOSS_ENGINE !== "undefined" && typeof HERO_SCALING !== "undefined") {
            const byCode = Object.fromEntries(Object.values(HERO_SCALING.heroes).map(h => [h.code, h]));
            const real = Object.fromEntries(Object.entries(profile.heroAtk || {}).filter(([code]) => code !== "Cain"));
            const f = BOSS_ENGINE.accountFactor(byCode, HERO_SCALING.formulas, acc, real);
            if (f) { acc.factor = f; acc.factorSource = `from ${Object.keys(real).length} real ATK`; }
        }
        return acc;
    }

    return {
        model,
        me: () => call("GET", "/api/players/me").then(d => d.username).catch(() => null),
        register: (username, password) => call("POST", "/api/players/register", { username, password }),
        login: (username, password) => call("POST", "/api/players/login", { username, password }),
        logout: () => call("POST", "/api/players/logout"),
        loadProfile: () => call("GET", "/api/players/profile").then(d => d.profile || {}),
        saveProfile: profile => call("PUT", "/api/players/profile", { profile }),
        // Saves a few seconds after the last change.
        saveLater(profile, done) {
            clearTimeout(saveTimer);
            saveTimer = setTimeout(() => {
                this.saveProfile(profile).then(() => done && done(null), err => done && done(err));
            }, 1200);
        }
    };

})();

/* Growth bonuses shown in the game's Growth screen: they apply to every
   ally (Cain and heroes). Keys match the Boss Planner options. */
const GROWTH_FIELDS = [
    ["atk", "ATK (%)"],
    ["cri", "Crit Rate (%)"],
    ["crd", "Crit DMG (%)"],
    ["final", "Final damage increase (%)"],
    ["boss", "Additional DMG to Bosses (%)"],
    ["skill", "Additional Offensive Skill DMG (%)"],
    ["amp", "DMG Amplification (%)"],
    ["pen", "Penetration (%)"]
];
