"""
Build public/js/heroScaling.js from the game's server tables, and fill the
rarity / element / class of the heroes from the same data.

Source: game-extract/tables/model/model_detail.json, the game's
`model/detail` response (character, character_battle, skill, skill_power,
skill_constant, skill_text, stat_formula). The `*_layered_model` tables are
the live values (the plain ones are the pre-2.0 values); checked in game:

    skill value = base + sl_coef * skill level + cho_coef * transcendence
                  + clevel_sl_coef * character level * skill level

Skill texts are SKILL.DESC_<skill id> of the English locale; `skill_text`
says what goes in each {n}: a power (formula above), a constant, a fixed
number, a formula ("20+sl+cho", "power:1156\\1"...) or the cooldown.

Heroes are matched on the English name (CHARACTER.NAME_<id>). When two game
characters share a name (Alice / Warrior Alice), the 5-star one is the site
hero without `key`, the other one the hero with `key` "<name>-<n>".

Usage: python -P tools/hero-media/hero-scaling.py [extract path] [--dry-run]
"""

import importlib.util
import json
import os
import re
import sqlite3

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("weapon_data", os.path.join(HERE, "weapon-data.py"))
wd = importlib.util.module_from_spec(spec)
spec.loader.exec_module(wd)

ROOT, DB, SEED, EXTRACT, DRY = wd.ROOT, wd.DB, wd.SEED, wd.EXTRACT, wd.DRY
MODEL = os.path.join(EXTRACT, "tables", "model", "model_detail.json")
OUT = os.path.join(ROOT, "public", "js", "heroScaling.js")

# Account stats that some formulas use: shown as text, not computed.
ACCOUNT_STATS = {
    "add_damage_active": "Offensive Active Skill DMG",
    "cdr": "Cooldown Reduction",
}

# Game name -> site name, when they differ.
NAME_ALIASES = {
    "Ryu Lion": "Ryu",
    "Lillia": "Lilia",
}

# The 30 extra levels unlocked after the base max level (90 -> 120...).
EXTRA_LEVELS = 30

# Base ATK / DEF / HP that does not depend on the hero's attributes, read in
# game on max heroes (max level, max rebirth, transcendence 10, without the
# account % bonuses). 4 stars: not measured yet.
MAX_CONSTANT = {
    5: {"atk": 27260, "def": 5991, "hp": 175900},
    3: {"atk": 23734, "def": 2905, "hp": 94080},
}

COLOR = re.compile(r"\[[0-9A-Fa-f]{6,8}\]|\[-\]")


def tidy_desc(text):
    return COLOR.sub("", text).replace(r"\n", "\n").strip()


def js_formula(expr, powers, consts, skill_id):
    """Formula of skill_text -> JS expression of sl, cho, lv, rank (or None
    if it uses an account stat, then it is shown as text)."""
    unknown = [k for k in ACCOUNT_STATS if k in expr]
    if unknown:
        return None
    def power(m):
        p = powers[int(m.group(1))]
        return f"({p['base_value']}+{p['sl_coef']}*sl+{p['cho_coef']}*cho+{p['clevel_sl_coef']}*lv*sl)"
    def const(m):
        return str(consts.get((skill_id, m.group(1)), 0))
    expr = re.sub(r"const:(\w+)", const, expr)
    # "a\b": integer division.
    expr = re.sub(r"([\w:.]+|\([^()]*\))\\([\d.]+)", r"Math.floor(\1/\2)", expr)
    expr = re.sub(r"power:(\d+)", power, expr)
    left = re.sub(r"Math\.floor|sl|cho|lv|rank|[\d.+\-*/() ]", "", expr)
    if left:
        raise ValueError(f"unexpected formula {expr!r}")
    return expr


# Passive ATK % on the hero's own card (measured on 39 heroes, 2026-11-24):
# the 2.0 split rows ("[분리 · 원래 N] … 공격력 %") when power N has one,
# else the old power when it is a plain ATK % for this hero or the party.
# Each term: base + sl x skill level + cho x transcendence + lv x level x skill level.
ATK_SKIP = re.compile(r"flat|절대값|배수|spd|kill|처치|적 |적\)|enemy|감소|Cain|카인|중첩|per st|cap|PvP|레이드|Raid|탑|심연|tower|abyss"
                      # conditions the card doesn't show (party counts, active casts...)
                      r"|[0-9]명|명당|시전|3,4성|구간|조건부|회복|HOT|대체|하드|∧|마검소환", re.I)
ATK_WORD = re.compile(r"\batk\b|공격력", re.I)
# Split rows that don't reach the card: abyss only, Cain + another hero, battle buffs.
SELF_CAIN = re.compile(r"Self\+Cain atk")
SPLIT_SKIP = re.compile(r"심연|카인|전투 버프")


def atk_layer(c, char_skills, texts, powers, split):
    ids, slot = [], {}
    for n, s in enumerate(char_skills.get(c["id"], [])):
        if s["skill_type"] == "active":
            continue
        for t in texts.get(s["skill_id"], []):
            refs = [t["source_value"]] if t["source_kind"] == "power" else \
                re.findall(r"power:(\d+)", t["source_value"]) if t["source_kind"] == "formula" else []
            for r in refs:
                if int(r) not in ids:
                    ids.append(int(r))
                    slot[int(r)] = n
    out, seen = [], set()
    for i in ids:
        p = powers.get(i)
        if not p:
            continue
        rows = [q for q in split.get(i, []) if "공격력" in q["description"] and not SPLIT_SKIP.search(q["description"])] if i in split else [p]
        for q in rows:
            d = q["description"]
            if q["power_id"] in seen:
                continue
            seen.add(q["power_id"])
            # "Self+Cain atk +%" (Nyx): her own ATK too.
            # Cain's own "Self atk" rows (Swordmaster) also name him.
            self_cain = bool(SELF_CAIN.search(d)) or (c["code"] == "Cain" and "Self atk" in d)
            if q is p and (not ATK_WORD.search(d) or (ATK_SKIP.search(d) and not self_cain)):
                continue
            # skill: index in the hero's skills, for its "If the target is ..., the
            # effect increases by {n}x" sentence (Nike x10 on Archers / Olympus).
            out.append({"base": q["base_value"], "sl": q["sl_coef"], "cho": q["cho_coef"], "lv": q["clevel_sl_coef"],
                        "party": "파티" in d or "PartyAll" in d or "아군" in d, "skill": slot[i]})
    return out


# The costume table only has Korean names.
SKIN_WORDS = [("바니걸", "Bunny"), ("웨딩", "Wedding"), ("메이드", "Maid"), ("수영복", "Swimsuit"),
              ("비키니", "Bikini"), ("고양이", "Cat"), ("설날", "Lunar New Year"), ("동제국", "Eastern Empire"),
              ("인간화", "Human"), ("산타걸", "Santa"), ("크리스마스", "Christmas"), ("아이돌", "Idol"),
              ("새학기", "New Semester"), ("백야의 암살자", "White Night Assassin"),
              ("애니버서리", "Anniversary"), ("어벤저", "Avenger"), ("초대 소드마스터", "First Sword Master"),
              ("이프리트의 가호", "Efreet's Blessing"), ("TS", "TS")]


def skin_name(korean):
    for ko, en in SKIN_WORDS:
        if ko in korean:
            return en
    return korean


def main():
    model = json.load(open(MODEL, encoding="utf8"))["response"]
    loc = wd.load_locale()

    chars = model["character"]["character_model"]
    battle = {b["character_id"]: b for b in model["character_battle"]["character_battle_model"]}
    powers = {p["power_id"]: p for p in model["skill_power"]["skill_power_layered_model"]}
    consts = {(c["skill_id"], c["const_key"]): c["const_value"]
              for c in model["skill_constant"]["skill_constant_layered_model"]}
    texts = {}
    for t in model["skill_text"]["skill_text_model"]:
        texts.setdefault(t["skill_id"], []).append(t)
    char_skills = {}
    for s in sorted(model["character"]["character_skill_model"], key=lambda s: s["slot"]):
        char_skills.setdefault(s["character_id"], []).append(s)
    # 2.0 rows "[분리 · 원래 N]" replace power N for the card's ATK / DEF / HP %.
    # Also "레이어 공식 전용 (레거시는 N 고정값)": a 2.0 ATK % row that replaces
    # the flat value N (Efreet, Zeus, Bunny Hestia; checked in game on Efreet).
    split = {}
    for p in powers.values():
        m = re.search(r"분리 · 원래 (\d+)|레거시는 (\d+)", p["description"])
        if m and m.group(2):
            split.setdefault(int(m.group(2)), []).append(p)
            continue
        if m:
            split.setdefault(int(m.group(1)), []).append(p)

    # Skins that give their hero ATK while owned ("보유 시"), by character id.
    skins = {}
    for k in model["costume"]["costume"]:
        if k["atk"] > 0:
            skins.setdefault(k["character_id"], []).append(
                {"code": k["code"], "name": skin_name(k["name"]), "atk": k["atk"]})

    # Site heroes (database order).
    con = sqlite3.connect(DB)
    rows = [(r[0], json.loads(r[1])) for r in
            con.execute("select id, data from items where collection='heroes' order by position")]
    site = {}
    for hid, h in rows:
        site[(h.get("key") or h["name"]).lower()] = (hid, h)

    names = {}
    for c in chars:
        name = loc[f"CHARACTER.NAME_{c['id']:04d}"].strip()
        names.setdefault(NAME_ALIASES.get(name, name), []).append(c)

    heroes, matched, updates = {}, set(), []
    for name, group in names.items():
        for c in group:
            key = name.lower()
            if len(group) > 1 and c["rank"] != 5:
                key = next((k for k in site if k.startswith(name.lower() + "-")), None)
            if key not in site:
                print("not on the site:", name, c["code"])
                continue
            hid, h = site[key]
            matched.add(hid)

            skills = []
            for s in char_skills.get(c["id"], []):
                sid = s["skill_id"]
                values = []
                for t in sorted(texts.get(sid, []), key=lambda t: t["text_position"]):
                    v = {"pos": t["text_position"], "fmt": t.get("value_format")}
                    kind, src = t["source_kind"], t["source_value"]
                    if kind == "power":
                        p = powers[int(src)]
                        v.update(kind="power", base=p["base_value"], sl=p["sl_coef"], cho=p["cho_coef"],
                                 lv=p["clevel_sl_coef"], cd=p["cooltime_coef"])
                    elif kind == "const":
                        v.update(kind="value", value=consts.get((sid, src)))
                    elif kind == "hardcoded":
                        v.update(kind="value", value=float(src))
                    elif kind == "cooldown":
                        v.update(kind="value", value=battle[c["id"]]["cooldown"])
                    elif kind == "formula":
                        expr = js_formula(src, powers, consts, sid)
                        if expr is None:
                            text = re.sub(r"const:(\w+)", lambda m: f"{consts.get((sid, m.group(1)), 0):g}", src)
                            text = text.replace("\\", " ÷ ")
                            for k, label in ACCOUNT_STATS.items():
                                text = text.replace(k, label)
                            v.update(kind="text", text=text.replace("*", " × ").replace("+", " + "))
                        else:
                            v.update(kind="formula", expr=expr)
                    values.append({k: x for k, x in v.items() if x is not None})
                desc = loc.get(f"SKILL.DESC_{sid}")
                skills.append({
                    "name": tidy_desc(loc.get(f"SKILL.NAME_{sid}", s["code"])),
                    "type": s["skill_type"],
                    "unlock": s["unlock_level"],
                    "desc": tidy_desc(desc) if desc else "",
                    "values": values,
                })

            heroes[str(hid)] = {
                "code": c["code"],
                "rank": c["rank"],
                "job": c["job"],
                "element": c["element"],
                "faction": c["faction"],
                "maxLevel": c["max_level"] + EXTRA_LEVELS,
                "maxSkill": c["max_skill_level"],
                "maxTranscend": c["max_transcend"],
                "maxRebirth": c["max_rebirth"],
                "cooldown": battle[c["id"]]["cooldown"],
                "attackCooldown": battle[c["id"]]["attack_cooldown"],
                "attributes": {k: c["base_" + k] for k in ("str", "dex", "wis", "con", "will", "luck")},
                "skills": skills,
                "atkLayer": atk_layer(c, char_skills, texts, powers, split),
                "skins": skins.get(c["id"], []),
            }

            # Rarity, element and class from the game.
            change = {"rarity": c["rank"]}
            if not h.get("element"):
                change["element"] = c["element"].capitalize()
            if not h.get("class"):
                change["class"] = c["job"].capitalize()
            diff = {k: v for k, v in change.items() if h.get(k) != v}
            if diff:
                updates.append((hid, h, diff))

    for hid, h in rows:
        if hid not in matched:
            print("no game data for site hero:", h["name"])
    for hid, h, diff in updates:
        print("update", h["name"], h.get("key", ""), {k: (h.get(k), v) for k, v in diff.items()})

    formulas = {
        "stats": [{k: f[k] for k in ("job", "base_stat", "combat_stat", "coefficient", "flat_bonus", "cap", "formula_type")}
                  for f in model["stat_formula"]["stat_formula_model"]],
        "maxConstant": MAX_CONSTANT,
        # Stat gained per level by rarity (level bands) and the flat bonus.
        "rankBonus": [{k: r[k] for k in ("rank", "combat_stat", "level_min", "level_max", "multiplier", "overflow_per_level")}
                      for r in sorted(model["stat_formula"]["rank_bonus_model"],
                                      key=lambda r: (r["rank"], r["combat_stat"], r["level_min"]))],
        "rankFlat": [{k: r[k] for k in ("rank", "combat_stat", "bonus", "cain_bonus")}
                     for r in model["stat_formula"]["rank_flat_bonus_model"]],
    }
    if DRY:
        print(len(heroes), "heroes with scaling data")
        return

    with open(OUT, "w", encoding="utf8", newline="\n") as fh:
        fh.write("/* Generated by tools/hero-media/hero-scaling.py from the game's server tables. */\n")
        fh.write("const HERO_SCALING = ")
        json.dump({"formulas": formulas, "heroes": heroes}, fh, ensure_ascii=False, separators=(",", ":"))
        fh.write(";\n")

    with con:
        for hid, h, diff in updates:
            h.update(diff)
            con.execute("update items set data=? where collection='heroes' and id=?",
                        (json.dumps(h, ensure_ascii=False), hid))
    seed = json.load(open(SEED, encoding="utf8"))
    by_id = {str(h["id"]): h for h in seed["collections"]["heroes"]}
    for hid, h, diff in updates:
        if str(hid) in by_id:
            by_id[str(hid)].update(diff)
    with open(SEED, "w", encoding="utf8", newline="\n") as fh:
        json.dump(seed, fh, ensure_ascii=False, indent=2)
        fh.write("\n")
    print(len(heroes), "heroes written to", OUT, "-", len(updates), "heroes updated")


if __name__ == "__main__":
    main()
