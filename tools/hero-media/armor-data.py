"""
Add the game's armor pieces (helmet, armor, ring, boots, gloves) to the
Weapons page, with their set bonuses and image, from the extracted game
tables (see weapon-data.py):

  equipment_original.txt   pieces (id, type, rank, icon), sets, set bonuses
  SSPayload_English.txt    EQUIPMENT.NAME_<id>, EQUIPMENT.SET_NAME_<set>,
                           COMMON.STAT_*, EQUIPMENT.OPT_*

Images: game-extract/images/UI/Dynamic/Equipment/<Type>/<icon>.png, trimmed
and centred in SIZE x SIZE, saved to public/images/armors/<id>.png.

Item format: the weapons' one, with slot = the piece type and the set
in passive.set: {id, name, slot, rarity, image, passive: {set, effects},
users}. Pieces already in the database (same id) are left alone.

Note: equipment_original.txt holds the values from before the game's 2.0
equipment rework; set bonuses may have changed since.

Usage: python -P tools/hero-media/armor-data.py [extract path] [--dry-run]
"""

import importlib.util
import json
import os
import sqlite3
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))


def load(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


wd = load("weapon_data", "weapon-data.py")
ROOT, DB, SEED, TABLES, EXTRACT = wd.ROOT, wd.DB, wd.SEED, wd.TABLES, wd.EXTRACT
DRY = wd.DRY
ICONS = os.path.join(EXTRACT, "images", "UI", "Dynamic", "Equipment")
DST = os.path.join(ROOT, "public", "images", "armors")
SIZE = 256
MARGIN = 0.04

SLOTS = ["helmet", "armor", "ring", "boots", "gloves"]    # site order

# Set bonus stat -> label (COMMON.STAT_* key, or text) and whether the value
# is a percentage when the table does not say so.
STATS = {
    "atk": ("COMMON.STAT_Atk", False),
    "def": ("COMMON.STAT_Def", False),
    "hp": ("COMMON.STAT_Hp", False),
    "cri": ("COMMON.STAT_Cri", True),
    "crd": ("COMMON.STAT_Crd", True),
    "crr": ("COMMON.STAT_Crr", True),
    "hit": ("COMMON.STAT_Hit", True),
    "avo": ("COMMON.STAT_Avo", True),
    "pierce": ("COMMON.STAT_Pierce", True),
    "fight_devil": ("COMMON.STAT_FightDevil", True),
    "reduction": ("Damage reduction", True),
    "reduction_ignore": ("Ignore damage reduction", True),
    "boss_dmg": ("Additional damage to boss monsters", True),
    "normal_dmg": ("Additional damage to normal monsters", True),
    "active_dmg": ("Attack-type active skill damage", True),
    "pierce_num": ("Monster penetration", False),
    "cooltime": ("Skill cooldown", True),
}
ELEMENTS = {"elem_dark": "EQUIPMENT.OPT_ELEM_DARK", "elem_fire": "EQUIPMENT.OPT_ELEM_FIRE",
            "elem_leaf": "EQUIPMENT.OPT_ELEM_LEAF", "elem_light": "EQUIPMENT.OPT_ELEM_LIGHT",
            "elem_water": "EQUIPMENT.OPT_ELEM_WATER"}


def num(v):
    return f"{v:g}"


def bonus_text(b, loc):
    kind, stat, v = b["effect_kind"], b["bonus_type"], b["bonus_value"]
    if kind == "self_final_dmg":
        text = f"Final damage +{num(v)}%"
    elif kind == "party_final_dmg":
        text = f"All allies' final damage +{num(v)}%"
    elif kind == "enemy_debuff":
        label = loc.get(STATS.get(stat, (stat,))[0], stat)
        text = f"Enemy {label.lower()} -{num(v)}%"
    elif stat == "cooltime_init":
        text = loc.get("EQUIPMENT.SET_FX_COOLTIME_INIT", "Remove active skill initial cooldown")
    elif stat in ELEMENTS:
        text = f"{loc[ELEMENTS[stat]]} +{num(v)}%"
    else:
        key, pct = STATS.get(stat, (stat, False))
        label = loc.get(key, key)
        sign = "-" if stat == "cooltime" else "+"
        text = f"{label} {sign}{num(v)}{'%' if pct or b['is_percent'] else ''}"
    if b["scope"] == "party" and kind == "stat":
        text += " (all allies)"
    if b["stage_gate"] == "abyss":
        text += " (Abyss only)"
    return text


def icon(path):
    im = Image.open(path).convert("RGBA")
    box = im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
    if box:
        im = im.crop(box)
    inner = round(SIZE * (1 - 2 * MARGIN))
    im.thumbnail((inner, inner), Image.LANCZOS)
    out = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    out.paste(im, ((SIZE - im.width) // 2, (SIZE - im.height) // 2))
    return out


def main():
    loc = wd.load_locale()
    eq = json.load(open(os.path.join(TABLES, "equipment_original.txt"), encoding="utf8"))["equipment"]
    pieces = {x["id"]: x for x in eq["equipment_model"] if x["type"] in SLOTS}
    bonuses = {}
    for b in eq["equipment_set_bonus"]:
        bonuses.setdefault(b["set_id"], []).append(b)

    con = sqlite3.connect(DB)
    rows = con.execute("select id, position from items where collection='weapons'").fetchall()
    ids = {r[0] for r in rows}
    pos = max((r[1] for r in rows), default=-1) + 1

    sets = sorted(eq["equipment_set_model"], key=lambda s: (-pieces[s["armor_id"]]["rank"], s["id"]))
    new = []
    for s in sets:
        set_name = loc.get(f"EQUIPMENT.SET_NAME_{s['id']}", s["code"]).strip()
        effects = []
        by_count = {}
        for b in bonuses.get(s["id"], []):
            by_count.setdefault(b["piece_count"], []).append(bonus_text(b, loc))
        for count in sorted(by_count):
            effects.append(f"{count} pieces: " + ", ".join(by_count[count]))
        for slot in SLOTS:
            p = pieces[s[slot + "_id"]]
            name = loc.get(f"EQUIPMENT.NAME_{p['id']}", p["code"]).strip()
            pid = wd.slug(name)
            if pid in ids and not any(x["id"] == pid for x in new):
                if con.execute("select 1 from items where collection='weapons' and id=? and data like ?",
                               (pid, f'%"slot": "{slot}"%')).fetchone():
                    continue                       # already added by an earlier run
                pid = f"{pid}-{slot}"
            if pid in ids:
                continue
            ids.add(pid)
            new.append({
                "id": pid,
                "name": name,
                "slot": slot,
                "rarity": p["rank"],
                "image": f"images/armors/{pid}.png",
                "passive": {"set": set_name, "effects": effects},
                "users": [],
            })
            if not DRY:
                os.makedirs(DST, exist_ok=True)
                src = os.path.join(ICONS, slot.capitalize(), p["icon"] + ".png")
                icon(src).save(os.path.join(DST, pid + ".png"), optimize=True)

    if DRY:
        print(json.dumps(new, ensure_ascii=False, indent=1))
        return

    with con:
        for i, item in enumerate(new):
            con.execute("insert into items (collection, id, position, data) values ('weapons', ?, ?, ?)",
                        (item["id"], pos + i, json.dumps(item, ensure_ascii=False)))
    seed = json.load(open(SEED, encoding="utf8"))
    have = {w["id"] for w in seed["collections"]["weapons"]}
    seed["collections"]["weapons"] += [w for w in new if w["id"] not in have]
    with open(SEED, "w", encoding="utf8", newline="\n") as fh:
        json.dump(seed, fh, ensure_ascii=False, indent=2)
        fh.write("\n")
    print(len(new), "armor pieces added")


if __name__ == "__main__":
    main()
