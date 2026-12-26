/* =========================================
   BOSS PLANNER - DAMAGE ESTIMATE
   An estimate, not the game's formula (which is not in the game data):

   hero damage in T s = ATK x (1 + ATK buffs)
       x [ normal hits x 100%  +  active casts x active skill %  ]
       x boss passives (immunity, defense, phobia, "only hurt by"...)
       x 1.25 against the element it is strong against

   - ATK: from the hero's attributes at max level + the rarity's base;
   - normal hits = T / attack interval (character_battle.attack_cooldown);
   - active casts = T / cooldown (after cooldown reduction), damage % read
     from the skill text ("deals damage equal to {0}% of attack"), with
     its "If the target is ..." variant when the boss matches;
   - ATK / final damage buffs read from the skill texts ("increases the
     attack of all allies by {n}%"), weighted by their uptime.
   Not counted: crits, defense and penetration, damage over time effects,
   stacks, summons, and all the special rules of each skill.

   Real tests (Practice Battle, Yura raid week 47, Light Cain, 120 s):
   - Gilt, Dark, Lucifer, Vivian: KO'd at 48.7 s, 0.22Q      (estimate  32B)
   - Hanbyeol, Helios, Chaos Lv 96, Theia (ATK -20%): ~3Q    (estimate 516B)
   - Hanbyeol, Themis, Aphrodite (pos 4), Helios: 4.3Q       (estimate 755B)
   Same order as the game, with similar gaps (x13.7 / x1.4 in game,
   x15.9 / x1.46 estimated).

   Account stats formula measured in the Training Area (see boss-planner.html).

   Full raid practice vs Yura, Cain with test gear (Hera weapon, 4 False
   Abundance), all skills, adding heroes one by one (total DMG, time alive):
     Cain 24.1T 31.8 s · +Nera 51.0T 32.4 s · +Themis 99.5T 46.1 s ·
     +Themis+Nera 175.7T 42.8 s · +Helios 609T 120 s · +Aphrodite 956.5T 120 s.
   With the real time alive, the estimate is within -10% / +55% of each step
   (full team: 826T vs 956T). Time alive is the biggest factor and is still
   approximated by SURVIVAL below.

   Pure functions: used by js/bossPlanner.js (and testable in Node).
========================================= */

const BOSS_ENGINE = (() => {

    const ELEMENTS = ["fire", "leaf", "water", "light", "dark"];
    const JOBS = ["warrior", "archer", "mage", "healer"];
    const MAGIC_JOBS = ["mage", "healer"];

    // Element strong against (Fire -> Leaf -> Water -> Light -> Dark -> Fire).
    function strongAgainst(element) {
        const i = ELEMENTS.indexOf(element);
        return i < 0 ? null : ELEMENTS[(i + 1) % ELEMENTS.length];
    }

    function valueAt(v, state) {
        const { sl, cho, lv, rank } = state;
        if (v.kind === "power") return v.base + v.sl * sl + v.cho * cho + v.lv * lv * sl;
        if (v.kind === "value") return v.value;
        if (v.kind === "formula") {
            try {
                return Function("sl", "cho", "lv", "rank", `return ${v.expr};`)(sl, cho, lv, rank);
            } catch (e) {
                return null;
            }
        }
        return null;
    }

    // "✦ Special Effect: If the target is an Olympus hero or an Archer, the
    // effect increases by {2}x" (Nike x10, Hanbyeol x4 on Elgrad / Demonic Realm):
    // { mult, who(hero) } for the whole skill, or null.
    const TARGET_WORDS = {
        olympus: h => /olymp/i.test(h.faction || ""), elgrad: h => /elg/i.test(h.faction || ""),
        "demonic realm": h => /demon/i.test(h.faction || ""), "demon realm": h => /demon/i.test(h.faction || ""),
        titan: h => /titan/i.test(h.faction || ""), "eastern empire": h => /east/i.test(h.faction || ""),
        warrior: h => h.job === "warrior", archer: h => h.job === "archer", mage: h => h.job === "mage", healer: h => h.job === "healer",
        fire: h => h.element === "fire", water: h => h.element === "water", leaf: h => h.element === "leaf",
        light: h => h.element === "light", dark: h => h.element === "dark"
    };
    function targetBoost(skill, state) {
        const m = (skill && skill.desc || "").match(/if the target (?:is an?|belongs to) ([^,.]+?), the effect increases by \{(\d+)\}x/i);
        if (!m) return null;
        const v = skill.values.find(x => x.pos === Number(m[2]));
        const mult = v ? valueAt(v, state) : null;
        const tests = Object.entries(TARGET_WORDS).filter(([w]) => new RegExp(`\\b${w}`, "i").test(m[1])).map(([, t]) => t);
        if (!mult || !tests.length) return null;
        return { mult, who: h => tests.some(t => t(h)) };
    }

    // "{0}" -> number as a ratio (250% -> 2.5).
    function ratio(v, value) {
        if (value == null || !isFinite(value)) return null;
        const percent = v.fmt ? /%/.test(v.fmt.replace(/\{[^}]*\}/, "")) : value >= 20;
        return percent || value >= 20 ? value / 100 : value;
    }

    // The sentence of `text` that contains `index`.
    function sentenceAt(text, index) {
        const start = Math.max(text.lastIndexOf(".", index - 1), text.lastIndexOf("\n", index - 1)) + 1;
        let end = text.slice(index).search(/\.(\s|$)|\n/);
        end = end < 0 ? text.length : index + end;
        return text.slice(start, end);
    }

    // Does an "If the target is a Leaf or Fire-type / has any of the
    // following: ..." sentence match the boss?
    function conditionMet(sentence, boss) {
        const s = sentence.toLowerCase();
        if (!/^\s*(if|when|against)\b/.test(s)) return null;
        if (/has any of the following|has one of/.test(s)) {
            const names = boss.passiveNames.map(n => n.toLowerCase());
            return names.some(n => s.includes(n));
        }
        const types = ELEMENTS.filter(e => new RegExp(`\\b${e}\\b`).test(s));
        if (types.length && /(-type|type)/.test(s)) return types.includes(boss.element);
        return false;
    }

    // Active skill damage (ratio of ATK per cast) against this boss.
    function activeDamage(skill, state, boss) {
        if (!skill) return { ratio: 0, notes: [] };
        const desc = skill.desc || "";
        let base = 0, best = null, finalBonus = 1;
        const notes = [];
        skill.values.forEach(v => {
            const tag = `{${v.pos}}`;
            const index = desc.indexOf(tag);
            if (index < 0) return;
            const after = desc.slice(index + tag.length, index + tag.length + 70);
            const before = desc.slice(Math.max(0, index - 40), index);
            const isDamage = /^\s*%?\s*(?:of\b|\+|\))[^.]{0,50}attack/i.test(after) ||
                (/damage equal to\s*\(?\s*$/i.test(before) && /attack/i.test(after)) ||
                (/(deals|dealing)\s*$/i.test(before) && /^\s*%?\s*damage/i.test(after));
            if (!isDamage) return;
            const value = ratio(v, valueAt(v, state));
            if (value == null) return;
            const sentence = sentenceAt(desc, index);
            const met = conditionMet(sentence, boss);
            if (met === null) {
                base += value;
            } else if (met) {
                best = Math.max(best || 0, value);
                notes.push("boss matches the skill's condition");
                const final = sentence.match(/final damage increases by ([\d,.]+)%/i);
                if (final) finalBonus = 1 + parseFloat(final[1].replace(/,/g, "")) / 100;
            }
        });
        // "deals {1}% damage" variants replace the base damage.
        const total = (best != null && best > base ? best : base) * finalBonus;
        return { ratio: total, notes, guaranteedHit: /guaranteed to hit/i.test(desc) };
    }

    // Stats a support line can raise, read in the words before "by {n}%".
    const BUFF_STATS = {
        atk: "ATK", final: "final damage", amp: "damage amplification", crd: "crit damage",
        cri: "crit rate", active: "active skill damage", boss: "damage to bosses",
        aspd: "attack speed", cdr: "cooldown reduction", taken: "damage taken by the boss", pen: "penetration"
    };

    function statsOf(lead) {
        // "(half of the reduced cooldown)" is a bonus source, not a cooldown buff.
        const t = lead.toLowerCase().replace(/reduced (skill )?cooldown/g, "")
            .replace(/(final )?damage dealt to enemies/g, "final damage");
        // Debuff on the boss: "the final damage taken by the enemy increases by".
        if (!/taken from/.test(t) && /taken by (the |all |an )?(enem|target|boss)|(enem\w*|target|boss)[^,]{0,40}(\b(takes?|receives?)\b|damage taken)/.test(t)) return ["taken"];
        // "grants the Electric Shock effect that increases the final damage taken by {n}%".
        if (/(effect|shock|debuff)[^,]{0,40}damage taken by\s*\(?\s*$/.test(t) && !/all(ies|y)|party|this character/.test(t)) return ["taken"];
        if (/enem|target/.test(t)) return [];
        if (/(damage reduction|damage taken|defense|health|shield|heal)/.test(t) && !/attack|crit|final damage|amplif/.test(t)) return [];
        if (/cooldown/.test(t)) return /reduc|decreas/.test(t) ? ["cdr"] : [];
        if (/reduc|decreas/.test(t)) return [];
        const stats = [];
        let rest = t;
        if (/active (skill )?damage|attack-type active skill\b/.test(rest)) { stats.push("active"); rest = rest.replace(/(additional )?(attack-type )?active (skill )?(damage)?/g, ""); }
        if (/attack speed/.test(rest)) { stats.push("aspd"); rest = rest.replace(/attack speed/g, ""); }
        if (/damage to boss/.test(rest)) stats.push("boss");
        if (/amplif/.test(rest)) stats.push("amp");
        if (/final damage(?! reduction| taken)/.test(rest)) stats.push("final");
        if (/crit(ical)? damage/.test(rest)) stats.push("crd");
        if (/crit(ical)? rate/.test(rest)) stats.push("cri");
        if (/penetration/.test(rest) && !/monster penetration|missile/.test(rest)) stats.push("pen");
        if (/\battack\b/.test(rest)) stats.push("atk");
        return stats;
    }

    // Support / self buffs of a skill:
    // [{ scope: "self"|"team", stat, value, uptime, only, skill }]
    function buffs(hero, skill, state) {
        const desc = skill.desc || "";
        const fullText = hero.skills.map(s => s.desc || "").join("\n");
        const found = [];
        skill.values.forEach(v => {
            const tag = `{${v.pos}}`;
            const index = desc.indexOf(tag);
            if (index < 0) return;
            const sentence = sentenceAt(desc, index);
            const before = desc.slice(Math.max(0, index - 140), index);
            // "... increases the attack of all allies by {n}%": the words just
            // before the value end with "by".
            if (!/\bby\s*\(?\s*$/i.test(before)) return;
            // Only the words since the previous value / clause.
            const lead = before.split(/[;.\n]|\}%?/).pop();
            const stats = statsOf(lead);
            if (!stats.length) return;
            const s = sentence.toLowerCase();
            // Party conditions ("if all allies are Light-type", "if there are 4
            // or more Mages"...): checked for each team. Unknown ones: skipped.
            // Formation position: "✦ 3rd Row Formation Effect" / "[3rd Row]" before
            // the value, in the same paragraph (Cain is position 1).
            const row = rowAt(desc, index);
            const cond = condition(s.replace(/^\s*\[\d(st|nd|rd|th) row\]\s*-?\s*/, ""), fullText);
            if (!cond) return;
            if (row) {
                cond.row = row;
                // "If this character is a Fire-type, the formation effect increases by 2x."
                const twice = desc.slice(index).match(/if this character is an? (fire|water|leaf|light|dark)-type, the formation effect increases by (\d+)x/i);
                if (twice) { cond.rowBoostElement = twice[1].toLowerCase(); cond.rowBoost = Number(twice[2]); }
            }
            // Only in some modes (Tower, Abyss, Hall of the Gods...): skipped.
            if (/\bin (hall of the gods|challenge raid|dark lord's tower|abyss|ghoul's chest|demon tower|raid or world boss)|-star|per \d|each time/.test(s)) return;
            const rest = desc.slice(index, index + 80).toLowerCase().split(/[.\n]/)[0];
            const low = lead.toLowerCase();
            const ALLIES = /(all allies|all party members|all ally|allies'|party members|the party|all characters|assigned to the party|of allies)/;
            // "Reduces all allies' damage taken by 5% and increases the active
            // skill damage by 10%": the whole sentence is about all allies.
            const own = t => t.replace(/(if|when) (this character is )?(assigned to|in) the party,?/g, "");
            const selfOnly = /this character/.test(s) && !ALLIES.test(own(s));
            const team = !selfOnly && (stats.includes("taken") || ALLIES.test(own(low + " " + rest)) ||
                (ALLIES.test(own(s)) && !/this character|\bher\b|\bhis\b|'s (attack|crit|final)/.test(low)));
            let value = ratio({ fmt: "%" }, valueAt(v, state));
            if (!value || value > 10) return; // over +1000%: not a plain buff
            // "permanently increase by 3% ... stacks up to 5 times": full stacks.
            const stack = s.match(/permanently[^]*stacks? up to (\d+)/);
            if (stack) value *= Number(stack[1]);
            else if (/stacks? up to/.test(s)) return;
            // Active skill buff: uptime = duration / cooldown.
            let uptime = 1;
            if (skill.type === "active") {
                const dur = sentence.match(/for\s+(\{(\d+)\}|([\d.]+))\s*s\b/i);
                let seconds = null;
                if (dur && dur[2] != null) {
                    const dv = skill.values.find(x => x.pos === Number(dur[2]));
                    seconds = dv ? valueAt(dv, state) : null;
                } else if (dur) {
                    seconds = parseFloat(dur[3]);
                }
                uptime = /during this battle|permanently/.test(s) ? 1
                    : seconds ? Math.min(1, seconds / Math.max(1, hero.cooldown * (1 - state.cdr))) : 0.5;
            }
            const only = {};
            ELEMENTS.forEach(e => { if (new RegExp(`\\b${e}-type (allies|characters|party|members)`).test(s)) only.element = e; });
            // ", and increases ..." continues the previous clause: same targets.
            const scopeText = /^\s*,?\s*and\b/.test(lead) ? s : low;
            JOBS.forEach(j => { if (new RegExp(`\\b${j}s?\\b`).test(scopeText) && team) only.job = j; });
            const faction = low.match(/(demon(?:ic)? realm|olympus|eastern empire|elgrad|ancient dragon)/);
            // Key word that the site's faction names contain ("Demon Realm", "Elgard"...).
            if (faction) only.faction = { "demon realm": "demon", "demonic realm": "demon", olympus: "olympus",
                "eastern empire": "eastern", elgrad: "elg", "ancient dragon": "dragon" }[faction[1]];
            // "party members in the 4th and 5th rows": only those positions.
            const rows = (low + " " + rest).match(/in the (\d)(?:st|nd|rd|th)(?: and (\d)(?:st|nd|rd|th))? rows?/);
            if (rows) only.rows = [Number(rows[1]), ...(rows[2] ? [Number(rows[2])] : [])];
            // "the attack of Cain and Lilith", "Archers and Cain": Cain gets it too.
            const cain = hero.code !== "Cain" && /\bcain\b/.test(low + " " + rest) && !/kazuma|swimsuit cain/.test(s);
            if (cond.cainSkill) uptime *= 0.5; // effects added to Cain's skills: about half the fight
            // "If the target is an Olympus hero or an Archer, the effect increases by {n}x".
            const boost = targetBoost(skill, state);
            const each = sentenceAt(desc, index).match(/\* number of (warrior|archer|mage|healer)s?/i);
            if (each) {
                const job = each[1].toLowerCase();
                const shared = desc.match(/there are \{(\d+)\} or more[^]*applied to all/i);
                const need = shared && skill.values.find(x => x.pos === Number(shared[1]));
                stats.forEach(stat => {
                    const buff = { stat, value, uptime, skill: skill.name, fromActive: false };
                    found.push({ ...buff, scope: "self", only: {}, cond: { perJob: job } });
                    if (need) found.push({ ...buff, scope: "team", others: true, only: { job }, cond: { job, count: valueAt(need, state), perJob: job } });
                });
                return;
            }
            stats.forEach(stat => found.push({ scope: team ? "team" : "self", cain, stat, value, uptime, only, cond, skill: skill.name, fromActive: skill.type === "active", boost }));
        });
        // "For each ally of the following class ... / Mage: +31% attack-type
        // active skill" and "ability increases according to the party's
        // attribute ... / Light: +3% additional damage to boss monsters".
        const perClass = /for each ally of the following class/i.test(desc);
        const perParty = /according to the party's attribute/i.test(desc);
        if (perClass || perParty) {
            desc.split("\n").forEach(line => {
                const m = line.match(/^\s*(fire|water|leaf|light|dark|warrior|archer|mage|healer)\s*:\s*\+?\{(\d+)\}%?\s*(.+)$/i);
                if (!m) return;
                const v = skill.values.find(x => x.pos === Number(m[2]));
                const value = v ? ratio({ fmt: "%" }, valueAt(v, state)) : null;
                if (!value || value > 10) return;
                const key = m[1].toLowerCase();
                let stats = statsOf(m[3]);
                if (/cain's damage amplification/i.test(m[3])) stats = ["amp"];
                const cond = JOBS.includes(key) ? { perJob: key } : { sameElement: true, element: key };
                const cain = /\bcain\b/i.test(m[3]);
                stats.forEach(stat => found.push({ scope: cain ? "self" : "team", cain, stat, value, uptime: 1, only: {}, cond, skill: skill.name }));
            });
        }
        return found;
    }

    // Row of a formation effect the value at `index` belongs to, or 0.
    function rowAt(desc, index) {
        const head = desc.slice(0, index);
        const marks = [...head.matchAll(/(?:✦\s*(\d)(?:st|nd|rd|th) row formation effect|\[(\d)(?:st|nd|rd|th) row\])/gi)];
        if (!marks.length) return 0;
        const last = marks[marks.length - 1];
        // A blank line or another "✦" section after the mark ends it.
        const after = head.slice(last.index + last[0].length);
        if (/\n\s*\n|✦/.test(after)) return 0;
        return Number(last[1] || last[2]);
    }

    // Condition of a buff sentence: {} (always), a party condition, or null
    // when the planner can't check it.
    function condition(s, fullText) {
        const t = s.trim();
        const cond = {};
        // "[Light] ..." under "Gives special effects based on Cain's attributes".
        const el = t.match(/^\[(fire|water|leaf|light|dark)\]/);
        if (el) return /based on cain's attribute/i.test(fullText) ? { cainElement: el[1] } : null;
        // "[Ultimate Strike] ..." effects added to Cain's skills.
        if (/^\[(summon demon sword|ultimate strike|self heal|lightning|slash)\]/.test(t)) return { cainSkill: true };
        if (/^\[|row\]|row formation/.test(t)) return null;
        if (/(5 allies share the same attribute|all 5 allies have the same attribute|all allies (are|have) the same attribute)/.test(t)) cond.sameElement = true;
        let m = t.match(/if all allies are (fire|water|leaf|light|dark)-type/);
        if (m) { cond.sameElement = true; cond.element = m[1]; }
        m = t.match(/^if [\w' ]+? is (fire|water|leaf|light|dark)-type/);
        if (m && !/^if (the )?(target|enemy|boss)/.test(t)) cond.selfElement = m[1];
        m = t.match(/if there are (\d+) or more (warrior|archer|mage|healer)s?/);
        if (m) { cond.count = Number(m[1]); cond.job = m[2]; }
        m = t.match(/^for (?:every|each) (?:ally )?(warrior|archer|mage|healer)s?\b/);
        if (m) cond.perJob = m[1];
        const known = Object.keys(cond).length > 0;
        if (!known && /^\s*(if|when|for every|for each|every time)\b/.test(t) && !/^if assigned to the party/.test(t)) return null;
        if (/if (the )?(target|enemy|boss)/.test(t) && !known) return null;
        return cond;
    }

    // Is a buff's condition met by this team (profiles with battle elements)?
    // Returns a multiplier: 0 (no), 1 (yes), n (per member).
    function conditionFactor(cond, src, team, optimistic) {
        if (!cond) return 0;
        // Team order = formation: index 0 is Cain (position 1). "optimistic":
        // every position effect counts (an upper bound, to skip teams fast).
        if (cond.row) {
            if (!optimistic && team.indexOf(src) + 1 !== cond.row) return 0;
            if (cond.rowBoost && src.hero.element === cond.rowBoostElement) return cond.rowBoost;
        }
        const elements = team.map(p => p.hero.element);
        if (cond.sameElement && (team.length < 5 || new Set(elements).size !== 1)) return 0;
        if (cond.element && elements[0] !== cond.element) return 0;
        if (cond.selfElement && src.hero.element !== cond.selfElement) return 0;
        if (cond.cainElement) {
            const cain = team.find(p => p.hero.code === "Cain");
            if (!cain || cain.hero.element !== cond.cainElement) return 0;
        }
        if (cond.job && team.filter(p => p.hero.job === cond.job).length < cond.count) return 0;
        if (cond.perJob) return team.filter(p => p.hero.job === cond.perJob).length;
        return 1;
    }

    // Damage multiplier of the boss passives for a hero, and its warnings.
    function passiveMultiplier(hero, boss) {
        const el = hero.element, job = hero.job;
        const magic = MAGIC_JOBS.includes(job);
        let all = 1, normal = 1, active = 1;
        const notes = [], risks = [];
        for (const key of boss.passives) {
            const k = key.replace(/^RAID_/, "");
            const E = (k.match(/^(FIRE|WATER|LEAF|LIGHT|DARK)_/) || [])[1];
            const J = (k.match(/^(WARRIOR|ARCHER|MAGE|HEALER)_/) || [])[1];
            const mine = E ? E.toLowerCase() === el : J ? J.toLowerCase() === job : false;
            if (/_IMMUNITY$/.test(k) && E && mine) { all *= 0.2; notes.push(`${E} immunity ×0.2`); }
            else if (/_DEFENSE$/.test(k) && E && mine) { all *= 0.6; notes.push(`${E} defense ×0.6`); }
            else if (/^(FIRE|WATER|LEAF|LIGHT|DARK)_PHOBIA$/.test(k) && mine) { all *= 1.5; notes.push(`${E} phobia ×1.5`); }
            else if (/_ATTRIBUTE_PANIC_TRIGGER$/.test(k) && mine) { all *= 4; notes.push(`${E} panic trigger ×4`); }
            else if (k === "LIGHT_DARK_PHOBIA" && (el === "light" || el === "dark")) { all *= 1.5; notes.push("Light/Dark phobia ×1.5"); }
            else if (k === "LIGHT_DARK_PANIC_TRIGGER" && (el === "light" || el === "dark")) { all *= 4; notes.push("Light/Dark panic trigger ×4"); }
            else if (/^(WARRIOR|ARCHER|MAGE|HEALER)_PHOBIA$/.test(k) && mine) { all *= 2; notes.push(`${J} phobia ×2`); }
            else if (/^(WARRIOR|ARCHER|MAGE|HEALER)_PANIC_TRIGGER$/.test(k) && mine) { all *= 4; notes.push(`${J} panic trigger ×4`); }
            else if (k === "MAGIC_PHOBIA" && job === "mage") { all *= 2; notes.push("magic phobia ×2"); }
            else if (k === "PHYSICAL_PHOBIA" && !magic) { all *= 2; notes.push("physical phobia ×2"); }
            else if (k === "PHYSICAL_PANIC_TRIGGER" && !magic) { all *= 4; notes.push("physical panic trigger ×4"); }
            else if (k === "PHYSICAL_DEFENSE" && !magic) { all *= 0.6; notes.push("physical defense ×0.6"); }
            else if (k === "PHYSICAL_IMMUNITY" && !magic) { all *= 0.2; notes.push("physical immunity ×0.2"); }
            else if (k === "MAGIC_DEFENSE" && magic) { all *= 0.6; notes.push("magic defense ×0.6"); }
            else if (k === "MAGIC_IMMUNITY" && magic) { all *= 0.2; notes.push("magic immunity ×0.2"); }
            else if (k === "PHYSICAL_MAGIC_DEFENSE") { all *= 0.6; notes.push("physical magic defense ×0.6"); }
            else if (k === "PHYSICAL_MAGIC_IMMUNITY") { all *= 0.2; notes.push("physical magic immunity ×0.2"); }
            else if (k === "ACTIVE_SKILL_RESISTANCE") { active *= 0.7; notes.push("active skill resistance ×0.7"); }
            else if (k === "NORMAL_ATTACK_VULNERABILITY") { normal *= 1.3; notes.push("normal attack vulnerability ×1.3"); }
            else if (k === "GHOST") { normal = 0; notes.push("ghost: only guaranteed hits"); }
            else if (/^WEAKNESS_(?!TO_)/.test(k)) {
                const who = k.slice("WEAKNESS_".length).toLowerCase().split("_");
                if (who.join("_") === "light_dark") continue; // "only deals damage to": not about us
                // Some heroes may hit "Weakness: Cain" bosses (Lilith, Danah, Hera...).
                const hitsCain = hero.code === "Cain" || hero.skills.some(s => /damage to enemies with the weakness: cain|dealt to enemies with the weakness: cain/i.test(s.desc || ""));
                const ok = who.includes(el) || who.includes(job) || (who.includes("cain") && hitsCain);
                if (!ok) { all = 0; notes.push(`only hurt by ${who.join(" / ")}`); }
            }
            // Survival: the boss hits this hero harder (or softer).
            if (mine && /_(KILLER|SLAYER)$/.test(k)) risks.push(`${k.includes("SLAYER") ? "×4" : "×2"} damage taken (${k.replace(/_/g, " ").toLowerCase()})`);
        }
        if (strongAgainst(el) === boss.element) { all *= 1.25; notes.push("element advantage ×1.25"); }
        return { all, normal, active, notes, risks };
    }

    // Base ATK at the chosen hero level (attributes + rarity base at max).
    function heroAtk(hero, formulas, level) {
        const row = formulas.stats.find(r => r.formula_type === "level_mul" && r.job === hero.job && r.combat_stat === "atk");
        const fromAttr = row ? hero.attributes[row.base_stat] * row.coefficient * level : 0;
        const c = formulas.maxConstant;
        const constant = (c[hero.rank] || (c[5] && c[3] ? { atk: (c[5].atk + c[3].atk) / 2 } : { atk: 0 })).atk;
        return fromAttr + constant * (level / hero.maxLevel);
    }

    // ATK from the account (measured on a real account, 2026-11-23):
    // ATK = base x 1.3^transcendence x (1 + Destiny ATK + 0.05% x affection)
    //       x (1 + Growth ATK) x (1 + own skins' ATK) x account factor x own passives.
    // Account factor: the % bonuses not entered yet, the same for every hero.
    //
    // base (the card's ATK / (1 + its %), measured on two accounts to 0.5, 2026-11-25):
    //   (attribute x class coefficient + 1) x level
    //   + rarity bonus (5-star heroes 600, Cain 60: rank_flat_bonus)
    //   + 5 x the level band's multiplier (+10 per level above 100: rank_bonus)
    //   + 10 per rebirth
    //   + the hero's Enhance ATK (+1 per level up to 200, then +2)
    //   + account flat ATK: every weapon transcendence level gives every hero the
    //     weapon's own ATK growth / 8 (5-star +16, 3-star +4, measured) and every
    //     weapon enhancement level +1 (measured +0 -> +112); armor gives none.
    //   + the hero's own equipment ATK.
    // About 5,000 more on a big account comes from a source not found yet.
    function bandAtk(formulas, rank, lv) {
        const row = (formulas.rankBonus || []).find(r => r.rank === rank && r.combat_stat === "atk" && lv >= r.level_min && lv <= r.level_max);
        return row ? 5 * row.multiplier + row.overflow_per_level * (lv - row.level_min + 1) : 0;
    }

    function rarityAtk(formulas, hero) {
        const row = (formulas.rankFlat || []).find(r => r.rank === hero.rank && r.combat_stat === "atk");
        return row ? (hero.code === "Cain" ? row.cain_bonus : row.bonus) : 0;
    }

    function enhanceAtk(level) {
        return level <= 200 ? Math.max(0, level - 1) : 2 * level - 202;
    }

    // w: { t: { 1..5: transcendence levels of all weapons of that rarity }, enh: total enhancement levels }
    function weaponPassiveAtk(w) {
        if (!w) return 0;
        const cho = typeof EQUIPMENT_SCALING !== "undefined" ? EQUIPMENT_SCALING.growth.atk.cho : [12, 24, 32, 64, 128];
        return [1, 2, 3, 4, 5].reduce((sum, r) => sum + (Number((w.t || {})[r]) || 0) * cho[r - 1] / 8, 0) + (Number(w.enh) || 0);
    }
    // Own passive ATK on the hero's card, from the game data (js/heroScaling.js
    // atkLayer: the 2.0 "split" skill rows). Character-layer terms add up, party-
    // layer terms add up, and the two layers multiply (2.0 notes). Checked on an
    // unequipped account (2026-11-24, 39 heroes) and on a skill levelled 0 -> 10
    // (Belphegor: linear, face value). Max skill level = 20.
    const MAX_SKILL = 20;
    // Measured where the game data doesn't explain the card yet (max skill level
    // and transcendence 10; scaled with the data formula at other levels).
    // All 58 measured heroes match the data within 3% (once their skins are
    // counted; checked in game on Efreet and Airi, secondary account), with Nike's
    // "x10 if the target is an Archer" and Nyx's "Self+Cain ATK".
    const PASSIVE_MEASURED = {};

    function dataLayer(hero, sl, cho, lv) {
        let own = 1, party = 1;
        (hero.atkLayer || []).forEach(t => {
            let v = (t.base + t.sl * sl + t.cho * cho + t.lv * lv * sl) / 100;
            // The hero is a target of her own party passive (Nike: Archer, x10).
            const boost = targetBoost(hero.skills[t.skill], { sl, cho, lv, rank: hero.rank });
            if (boost && boost.who(hero)) v *= boost.mult;
            if (t.party) party += v; else own += v;
        });
        return own * party;
    }

    function passiveLayer(hero, cho = hero.maxTranscend, lv = hero.maxLevel, sl = MAX_SKILL) {
        const layer = dataLayer(hero, sl, cho, lv);
        const measured = PASSIVE_MEASURED[hero.code];
        if (!measured) return layer;
        const atMax = dataLayer(hero, MAX_SKILL, hero.maxTranscend, hero.maxLevel);
        return measured * layer / atMax;
    }

    // Main stat of an item: base + per-level growth of each enhancement band
    // + transcendence x growth (same formula as the Equipments page).
    function weaponAtk(w) {
        if (!w || !w.id || typeof EQUIPMENT_SCALING === "undefined") return 0;
        const info = EQUIPMENT_SCALING.items[w.id];
        if (!info || info.stat !== "atk") return 0;
        const growth = EQUIPMENT_SCALING.growth.atk, r = info.rank - 1, enh = w.enh || 0;
        let value = info.base + growth.cho[r] * (w.cho || 0);
        for (const [min, max, rates] of growth.enhance) {
            const levels = Math.min(enh, max) - min + 1;
            if (levels > 0) value += rates[r] * levels;
        }
        return value;
    }

    // acc: { growthAtk, destinyAtk, factor, weapons: {t, enh}, heroes: { code: { lv, cho, reb, enh, aff, skin, weapon: {id, enh, cho} } } }
    function accountAtk(hero, formulas, acc, withFactor = true) {
        const h = (acc.heroes || {})[hero.code] || {};
        const lv = Math.min(hero.maxLevel, h.lv || hero.maxLevel);
        const reb = Math.min(hero.maxRebirth || 0, h.reb != null ? h.reb : hero.maxRebirth || 0);
        const enh = h.enh != null ? h.enh : 200 + reb;
        const row = formulas.stats.find(r => r.formula_type === "level_mul" && r.job === hero.job && r.combat_stat === "atk");
        // Equipment main stats are flat values added to the base (2.0 notes):
        // the weapon's ATK (enhancement + transcendence, js/equipmentScaling.js).
        const base = (row ? (hero.attributes[row.base_stat] * row.coefficient + 1) * lv : 0)
            + rarityAtk(formulas, hero) + bandAtk(formulas, hero.rank, lv) + 10 * reb + enhanceAtk(enh)
            + weaponPassiveAtk(acc.weapons) + weaponAtk(h.weapon);
        const cho = h.cho != null ? h.cho : hero.maxTranscend;
        return base * Math.pow(1.3, cho)
            * (1 + (acc.destinyAtk || 0) + 0.0005 * (h.aff || 0))
            * (1 + (acc.growthAtk || 0))
            * (1 + (h.skin || 0))
            * (withFactor ? acc.factor || 1 : 1)
            * passiveLayer(hero, cho, lv);
    }

    // Account factor from heroes whose real ATK is known (median).
    function accountFactor(heroesByCode, formulas, acc, realAtk) {
        const ratios = Object.entries(realAtk || {}).map(([code, atk]) => {
            const hero = heroesByCode[code];
            return hero && atk > 0 ? atk / accountAtk(hero, formulas, acc, false) : null;
        }).filter(Boolean).sort((a, b) => a - b);
        return ratios.length ? ratios[Math.floor(ratios.length / 2)] : null;
    }

    // Crit rate / crit damage from the attributes (stat_formula "flat" rows), as ratios.
    function attributeStat(hero, formulas, stat) {
        return formulas.stats.filter(r => r.formula_type === "flat" && r.combat_stat === stat).reduce((sum, r) => {
            const v = r.flat_bonus + r.coefficient * hero.attributes[r.base_stat];
            return sum + (r.cap > 0 ? Math.min(r.cap, v) : v);
        }, 0) / 100;
    }

    // Weapon unique options from the site data (weaponsData.js passive):
    // per-hit damage and the status' damage taken, x4 on the signature hero.
    const WEAPON_HIT_SCALE = 1;
    // "Light-type Warrior", "Mage or a Dark-type Healer", "Leaf-type or
    // Water-type Warrior", "Water-type character", "Leaf-type Cain"...
    function holderMatches(hero, signature) {
        if (!signature) return true;
        const parts = signature.toLowerCase().split(/\s+or\s+(?:an?\s+)?/);
        const lastJob = JOBS.find(j => parts[parts.length - 1].includes(j));
        return parts.some(part => {
            const els = part.match(/(fire|water|leaf|light|dark)(?=-type)/g) || [];
            const cain = part.includes("cain");
            // "Leaf-type or Water-type Warrior": a bare element shares the last job.
            const job = JOBS.find(j => part.includes(j)) || (els.length && !cain && !/character/.test(part) ? lastJob : null);
            return (!els.length || els.includes(hero.element)) && (cain ? hero.code === "Cain" : !job || job === hero.job);
        });
    }

    function weaponEffects(hero, weapon) {
        if (!weapon || !weapon.passive) return null;
        const effects = (weapon.passive.effects || []).join("\n");
        const sig = effects.match(/(\d+)x effect when equipped by ([^\n]+)/i);
        let mult = 1;
        if (sig) {
            const who = sig[2].toLowerCase();
            const el = (who.match(/(fire|water|leaf|light|dark)-type/) || [])[1];
            const named = who.replace(/(fire|water|leaf|light|dark)-type/, "").trim();
            if ((!el || el === hero.element) && (named.includes(hero.code.toLowerCase()) || named.includes((hero.name || "").toLowerCase()))) mult = Number(sig[1]);
        }
        const hit = effects.match(/every hit deals damage equal to ([\d.]+)x the attack/i);
        const status = weapon.passive.status && weapon.passive.status.effect || "";
        const taken = status.match(/damage taken by the target \+(\d+)%/i);
        // Party effects of the unique option, for the lines after "When equipped
        // by a <class / element>" when the holder matches (else none).
        const party = { dealt: 0, amp: 0, finalVs: {}, atk: [] };
        // The unique option only works "when equipped by" its holder type
        // (signature: "Light-type Warrior", "Mage or Healer", "Leaf-type Cain"...).
        if (!holderMatches(hero, weapon.passive.signature)) return null;
        let active = true;
        (weapon.passive.effects || []).forEach(line => {
            const l = line.toLowerCase();
            const when = l.match(/^when equipped by (?:an? )?(.+)$/);
            if (when) {
                const who = when[1];
                const el = (who.match(/(fire|water|leaf|light|dark)-type/) || [])[1];
                const jobs = JOBS.filter(j => who.includes(j));
                const named = !el && !jobs.length;
                active = (!el || el === hero.element) && (!jobs.length || jobs.includes(hero.job))
                    && (!named || who.includes(hero.code.toLowerCase()) || who.includes((hero.name || "").toLowerCase()));
                return;
            }
            if (!active) return;
            let m = l.match(/([\d.]+)% amplification of all allies' damage/);
            if (m) party.amp += Number(m[1]) / 100 * mult;
            m = l.match(/all allies' (?:dmg|damage) dealt \+([\d.]+)%/);
            if (m) party.dealt += Number(m[1]) / 100 * mult;
            m = l.match(/all allies' final (?:dmg|damage) dealt to (fire|water|leaf|light|dark)-type enemies \+([\d.]+)%/);
            if (m) party.finalVs[m[1]] = (party.finalVs[m[1]] || 0) + Number(m[2]) / 100 * mult;
            m = l.match(/^attack of (warrior|archer|mage|healer|fire-type|water-type|leaf-type|light-type|dark-type|elgrad|olympus|demon(?:ic)? realm|eastern empire) allies \+([\d.]+)%/);
            if (m) party.atk.push({ who: m[1].replace("-type", ""), value: Number(m[2]) / 100 * mult });
            m = l.match(/^all allies' attack \+([\d.]+)%/);
            if (m) party.atk.push({ who: "all", value: Number(m[1]) / 100 * mult });
        });
        return {
            party,
            perHit: hit ? Number(hit[1]) * mult : 0,
            // Measured (Lumen Elysion, full raid practice): the per-hit damage
            // gets the x4, the status' damage taken does not.
            taken: taken ? Number(taken[1]) / 100 : 0,
            mult
        };
    }

    // Element in battle: some heroes take Cain's element ("changes to the same
    // attribute as Cain", "If Cain is Fire-type, Jouy also becomes Fire-type").
    function battleElement(hero, cainElement) {
        if (!cainElement || hero.code === "Cain") return hero.element;
        const text = hero.skills.map(s => s.desc || "").join("\n").toLowerCase();
        if (/changes to the same attribute as cain/.test(text)) return cainElement;
        if (/opposite of cain's attribute/.test(text)) {
            const opposite = { dark: "light", light: "dark" }[cainElement];
            return opposite || hero.element;
        }
        const when = [...text.matchAll(/if cain is (?:a |an )?(\w+)-type, [^.\n]*?(?:changes to|becomes?) (?:a |an )?(\w+)-type/g)];
        const match = when.find(m => m[1] === cainElement);
        if (match) return match[2];
        if (when.length) {
            const other = text.match(/if cain (?:has|is) any other (?:attribute|type), [^.\n]*?(?:will )?becomes? (?:a |an )?(\w+)-type/);
            if (other && ELEMENTS.includes(other[1])) return other[1];
        }
        return hero.element;
    }

    // Everything about one hero against the boss, before team buffs.
    function heroProfile(hero, formulas, boss, options) {
        // Account bonuses: Growth (every ally) unless a stat-screen value is given.
        const g = options.growth || {};
        const prefix = hero.code === "Cain" ? "cain" : "hero";
        const stat = (name, key) => options[prefix + name] != null ? options[prefix + name] : g[key] || 0;
        const element = battleElement(hero, options.cainElement);
        if (element !== hero.element) hero = { ...hero, element, baseElement: hero.element };
        const state = { sl: Math.min(hero.maxSkill, MAX_SKILL), cho: hero.maxTranscend, lv: hero.maxLevel, rank: hero.rank, cdr: options.cdr };
        const activeSkill = hero.skills.find(s => s.type === "active");
        const act = activeDamage(activeSkill, state, boss);
        const pm = passiveMultiplier(hero, boss);
        if (boss.passives.some(p => /GHOST$/.test(p)) && !act.guaranteedHit) pm.active = 0;
        const desc = activeSkill ? activeSkill.desc || "" : "";
        const allText = hero.skills.map(k => k.desc || "").join("\n");
        const per = allText.match(/for every (warrior|archer|mage|healer) assigned to the party, [^.]*attack increases by (\d+)%/i);
        const by = desc.match(/× number of (warrior|archer|mage|healer)s? or (fire|water|leaf|light|dark)-type/i);
        const at = desc.match(/there are (\d) (warrior|archer|mage|healer)s? in the party, [^.]*guaranteed to deal crit/i);
        const partyScale = {
            atkPer: per && { job: per[1].toLowerCase(), value: Number(per[2]) / 100 },
            activeBy: by && { job: by[1].toLowerCase(), element: by[2].toLowerCase() },
            critAt: at && { job: at[2].toLowerCase(), count: Number(at[1]) }
        };
        // "... + (200 times the crit damage) of attack" (Artemis' Ice Arrow).
        const fromCrd = desc.match(/\(([\d.]+) times the crit damage\)/i);
        return {
            critCast: fromCrd ? Number(fromCrd[1]) * pm.all * pm.active : 0,
            partyScale,
            hero,
            seconds: options.seconds,
            baseCdr: options.cdr,
            noActiveBuffs: !!options.noActiveBuffs,
            // Mode damage reduction of the boss (raid 99%, Wanted 0.01%).
            modeMult: options.modeMult != null ? options.modeMult : 1,
            weapon: weaponEffects(hero, (options.weapons || {})[hero.code]),
            bossElement: boss.element,
            atkFromScreen: !!((options.atk && options.atk[hero.code]) || (hero.code === "Cain" ? options.cainAtk : options.heroAtk)),
            // The card's ATK (and accountAtk, through passiveLayer) already holds the
            // hero's own passive ATK, including party passives that also buff the
            // hero (Gaia: all Archers, Vivian: all members...): not added again.
            atkHasOwnPassives: !!((options.atk && options.atk[hero.code]) || (hero.code === "Cain" ? options.cainAtk : options.heroAtk) || options.account),
            reduction: options.reduction != null ? options.reduction : 0.62,
            // Account stats (stat screen): Cain's from the settings, other heroes'
            // amplification from the team setting.
            base: { final: stat("Final", "final"), boss: stat("Boss", "boss"), skill: stat("Skill", "skill"), amp: hero.code === "Cain" ? stat("Amp", "amp") : (options.teamAmp != null ? options.teamAmp : g.amp || 0) },
            // Real ATK from the game's stat screen when given (account settings).
            atk: (options.atk && options.atk[hero.code]) || (hero.code === "Cain" ? options.cainAtk : options.heroAtk)
                || (options.account ? accountAtk(hero, formulas, options.account) : heroAtk(hero, formulas, hero.maxLevel) * (1 + (g.atk || 0))),
            hits: hero.attackCooldown > 0 ? options.seconds / hero.attackCooldown : 0,
            cooldown: hero.cooldown,
            activeRatio: act.ratio,
            perHit: pm.all * pm.normal,
            perCast: act.ratio * pm.all * pm.active,
            guaranteedCrit: /guaranteed to (hit and )?deal crit|guaranteed crit/i.test(desc),
            // Cain's equipment crit stats come from the page's settings.
            cri: attributeStat(hero, formulas, "cri") + stat("Cri", "cri"),
            crd: attributeStat(hero, formulas, "crd") + stat("Crd", "crd"),
            pen: attributeStat(hero, formulas, "pierce") + stat("Pen", "pen"),
            // Boss passives that remove penetration (Ignore Penetration -200%...).
            penLoss: boss.passives.reduce((sum, k) => sum + (PEN_LOSS[k.replace(/^RAID_/, "")] || 0), 0),
            critResist: boss.passives.some(p => /CRIT_RESIST$/.test(p)) ? 0.5 : 0,
            vitalGuard: boss.passives.some(p => /VITAL_GUARD$/.test(p)),
            survival: survivalTools(hero, boss),
            multiplier: pm.all,
            notes: [...pm.notes, ...act.notes],
            risks: pm.risks,
            buffs: hero.skills.flatMap(s => buffs(hero, s, state))
        };
    }

    const MAX_CDR = 0.6;
    const MAX_CDR_CAIN = 0.3;
    const DEF_CAP = 0.9, PEN_IGNORE = 0.8;
    const PEN_LOSS = { PENETRATION_RESIST: 0.5, IMMUNE_TO_PENETRATION: 1, IGNORE_PENETRATION: 2, PENETRATION_NEUTRALIZATION: 4, PENETRATION_NEGATION: 8 };
    // Damage amplification cancels the target's damage reduction, up to 100%
    // (measured: ~62% reduction on Training Area Wanted bosses).
    const AMP_CAP = 1.0;
    const AMP_FLOOR = 0.02;
    // Team crit DMG / amplification buffs in battle count about 1/10 (measured).
    const BATTLE_SCALE = 0.1;
    // Share of Cain's damage that comes from his skills (Ultimate Strike,
    // Lightning, Slash...): 0.8 fits the tests on Yura (week 47) best.
    const CAIN_ACTIVE_SHARE = 0.8;

    // Survival: heals, shields, blocks and damage reduction of the team.
    // A team with none was KO'd at 48.7 s of 120 s in a test (about 40%).
    const SURVIVAL = [0.4, 0.75, 1];

    function survivalTools(hero, boss) {
        // "for every Water-type character..." lines are left out (small,
        // conditional), and "less damage from Fire-type enemies" only counts
        // against a boss of that element.
        // Archer protection (Nike, Eros): team heals and damage reduction that
        // depend on Archers, confirmed by a real all-Archer team without healer.
        const all = hero.skills.map(k => k.desc || "").join("\n").toLowerCase();
        if (hero.job === "archer" && /restores the health of all allies|reduces the final damage taken by archers|for every [^.]*archer[^.]*, all allies take/.test(all)) return true;
        const text = hero.skills.map(s => s.desc || "").join("\n").toLowerCase()
            .split(/[.\n]/).filter(line => !/for every/.test(line))
            .filter(line => !/-type enem/.test(line) || line.includes(boss.element)).join(".");
        // Shields and blocks alone were not enough in the test (Gilt + Vivian
        // were KO'd): only healers and damage reduction count.
        return hero.job === "healer" ||
            /(allies|party members|all allies) take [^.]{0,30}less (final )?damage|damage reduction of all allies|reduces? the (final )?damage taken by all/.test(text);
    }

    // Damage of a team (profiles), with every buff the members give.
    function teamDamage(profiles, optimistic = false) {
        let total = 0;
        // Debuffs that a member's weapon puts on the boss help the whole team.
        const teamTaken = profiles.reduce((sum, p) => sum + (p.weapon && p.weapon.taken || 0), 0);
        // Party effects of the members' weapons, measured (Helios' Sword of Saint
        // Catherine vs Zeus, raid practice: whole team x1.12): its "5% amplification
        // of all allies' damage" counts fully (party weapon effects are not cut in
        // 2.0); its "final DMG to Light-type +50%" adds nothing visible.
        const weaponParty = profiles.map(p => p.weapon && p.weapon.party).filter(Boolean);
        const bossElement = profiles[0] ? profiles[0].bossElement : null;
        let weaponDealt = 1;
        let weaponAmp = 0;
        weaponParty.forEach(w => { weaponDealt *= 1 + w.dealt; weaponAmp += w.amp; });
        const weaponAtkFor = hero => weaponParty.reduce((sum, w) => sum + w.atk.filter(a =>
            a.who === "all" || a.who === hero.job || a.who === hero.element || (hero.faction || "").toLowerCase().includes(a.who.split(" ")[0])
        ).reduce((x, a) => x + a.value, 0), 0);
        const perHero = profiles.map(p => {
            const B = Object.fromEntries(Object.keys(BUFF_STATS).map(k => [k, 0]));
            const from = [];
            // Party "active skill damage" buffs: one multiplier per source hero.
            const activeBySource = new Map();
            const isCain = p.hero.code === "Cain";
            profiles.forEach(src => src.buffs.forEach(b => {
                if (b.fromActive && src.noActiveBuffs) return;
                const factor = conditionFactor(b.cond || {}, src, profiles, optimistic);
                if (!factor) return;
                // Buffs from active skills are battle buffs: measured at ~1/10 of their
                // text in a full raid fight (Nera +205% ATK: x1.13), as the 2.0 notes say.
                const add = b.value * b.uptime * factor * (b.fromActive ? BATTLE_SCALE : 1)
                    * (b.boost && b.boost.who(p.hero) ? b.boost.mult : 1);
                if (b.stat === "active" && src !== p && (b.cain ? isCain : b.scope === "team")) {
                    activeBySource.set(src, (activeBySource.get(src) || 0) + add);
                    from.push(src.hero.name);
                    return;
                }
                if (b.cain && isCain) {
                    B[b.stat] += add;
                    from.push(src.hero.name);
                    return;
                }
                if (b.scope === "self" && src !== p) return;
                if (b.others && src === p) return;
                if (b.stat === "atk" && src === p && !b.fromActive && p.atkHasOwnPassives) return;
                if (b.only.element && b.only.element !== p.hero.element) return;
                if (b.only.job && b.only.job !== p.hero.job) return;
                if (b.only.faction && !(p.hero.faction || "").toLowerCase().includes(b.only.faction)) return;
                if (!optimistic && b.only.rows && !b.only.rows.includes(profiles.indexOf(p) + 1)) return;
                B[b.stat] += add;
                if (src !== p) from.push(src.hero.name);
            }));
            // Formula measured in game (Training Area, 13 configurations, ±5%):
            // dmg ∝ ATK × (1 + crit DMG + final damage) × (1 + boss DMG + offensive
            // skill DMG) × (min(amplification, 100%) − target's reduction).
            const cdr = Math.min(isCain ? MAX_CDR_CAIN : MAX_CDR, p.baseCdr + B.cdr);
            const casts = Math.floor(p.seconds / Math.max(1, p.cooldown * (1 - cdr)));
            const count = test => profiles.filter(x => test(x.hero)).length;
            const scale = p.partyScale;
            if (scale.atkPer) B.atk += scale.atkPer.value * count(h => h.job === scale.atkPer.job);
            const sureCrit = p.guaranteedCrit || !!(scale.critAt && count(h => h.job === scale.critAt.job) >= scale.critAt.count);
            const activeCount = scale.activeBy ? count(h => h.job === scale.activeBy.job || h.element === scale.activeBy.element) : 1;
            const cri = p.vitalGuard ? 0 : Math.max(0, Math.min(1, p.cri + B.cri - p.critResist));
            const crd = p.crd + B.crd;
            // Account stats add up inside their group; battle buffs from the team
            // apply on top, separately (2.0 notes: buffs are outside the layers).
            // Measured with party members (Training Area): team crit DMG and
            // amplification buffs count ~1/10 of their text (Cayron x1.07,
            // Hanbyeol x1.05); team ATK buffs count fully (Aphrodite x1.145);
            // team active skill damage buffs give a large but diminishing
            // multiplier per hero (Lugrant +9% x1.04, Themis +256% x1.9,
            // Nera +762% x2.3): 1 + 1.41 × (1 − e^(−x / 2.6)).
            const teamCrd = B.crd * BATTLE_SCALE, teamAmp = B.amp * BATTLE_SCALE;
            let partyActive = 1;
            // Two sources stack between their sum and their product (Themis +
            // Nera: x4.75 measured): geometric mean of both.
            let partySum = 1;
            activeBySource.forEach(x => { const f = 1 + 1.41 * (1 - Math.exp(-x / 2.6)); partyActive *= f; partySum += f - 1; });
            partyActive = Math.sqrt(partyActive * partySum);
            const critFactor = (1 + p.base.final + cri * p.crd) * (1 + B.final) * (1 + cri * teamCrd);
            const critActive = sureCrit ? (1 + p.base.final + p.crd) * (1 + B.final) * (1 + teamCrd) : critFactor;
            const addNormal = (1 + p.base.boss) * (1 + B.boss);
            const addActive = (1 + p.base.boss + p.base.skill + B.active) * (1 + B.boss) * partyActive;
            // Defense (community formula + 2.0 caps): raid bosses have huge DEF,
            // so DEF cuts 90% of the damage and penetration (up to 100%) ignores
            // up to 80% of it. Relative to capped penetration (the measurements).
            const pen = Math.max(0, Math.min(1, p.pen + B.pen - p.penLoss));
            const defFactor = (1 - DEF_CAP * (1 - PEN_IGNORE * pen)) / (1 - DEF_CAP * (1 - PEN_IGNORE));
            const amp = defFactor * Math.max(AMP_FLOOR, Math.min(AMP_CAP, p.base.amp + teamAmp + weaponAmp) - p.reduction) / Math.max(AMP_FLOOR, p.base.amp - p.reduction);
            let normal = p.hits * (1 + B.aspd) * p.perHit * critFactor * addNormal;
            let active = casts * (p.perCast + p.critCast * crd) * activeCount * critActive * addActive;
            if (isCain) {
                // Cain's own skills (Ultimate Strike, Lightning, Slash...) are not in
                // the hero tables: part of his damage is counted as skill damage.
                const base = p.hits * p.perHit * critFactor;
                normal = base * (1 - CAIN_ACTIVE_SHARE) * (1 + B.aspd) * addNormal;
                active = base * CAIN_ACTIVE_SHARE * addActive;
            }
            // Weapon unique option "Every hit deals damage equal to Nx the attack"
            // (x4 on its signature hero): extra damage on every normal hit.
            if (p.weapon && p.weapon.perHit) {
                normal += p.hits * (1 + B.aspd) * p.weapon.perHit * WEAPON_HIT_SCALE * critFactor * addNormal;
            }
            // Status of the weapon on the boss ("Damage taken by the target +50%").
            const taken = B.taken + teamTaken;
            // Weapon party ATK% only when the ATK is not already the stat screen value.
            const wAtk = p.atkFromScreen ? 0 : weaponAtkFor(p.hero);
            const damage = p.modeMult * p.atk * (1 + B.atk + wAtk) * (1 + taken) * amp * weaponDealt * (normal + active);
            total += damage;
            return { profile: p, damage, bonus: B, casts, cri, crd, from: [...new Set(from)] };
        });
        const tools = profiles.filter(p => p.survival).length;
        const survival = SURVIVAL[Math.min(tools, SURVIVAL.length - 1)];
        perHero.forEach(x => { x.damage *= survival; });
        return { total: total * survival, perHero, survival, tools };
    }

    // Does the hero's damage or buffs depend on the formation position?
    function usesRows(profile) {
        return profile.buffs.some(b => (b.cond && b.cond.row) || b.only.rows);
    }

    // Best formation for Cain + 4 profiles: tries every order of positions
    // 2-5 when a member has position effects. Returns teamDamage + order.
    function bestFormation(cain, four) {
        if (!four.some(usesRows) ) return teamDamage([cain, ...four]);
        let best = null;
        const permute = (left, picked) => {
            if (!left.length) {
                const r = teamDamage([cain, ...picked]);
                if (!best || r.total > best.total) best = r;
                return;
            }
            left.forEach((p, i) => permute([...left.slice(0, i), ...left.slice(i + 1)], [...picked, p]));
        };
        permute(four, []);
        return best;
    }

    return { strongAgainst, activeDamage, buffs, passiveMultiplier, heroAtk, accountAtk, accountFactor, weaponAtk, weaponPassiveAtk, passiveLayer, holderMatches, heroProfile, teamDamage, bestFormation, ELEMENTS, BUFF_STATS };

})();

if (typeof module !== "undefined") module.exports = BOSS_ENGINE;
