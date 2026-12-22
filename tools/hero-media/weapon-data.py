"""
Add the game's weapons that the site does not have yet, with their passive
and image, from the extracted game tables:

  game-extract/tables/equipment_original.txt   weapon list (id, code, rank)
  game-extract/tables/SSPayload_English.txt    EQUIPMENT.NAME_<id>,
                                               EQUIPMENT.UNIQUE_OPTION_<id>
(both are TextAssets of apk/.../datapack.unity3d)

A weapon counts as present when its game code is in GAME_NAMES of
weapon-icons.py (the 56 weapons first on the site). New weapons get the
site's format: {id, name, slot, rarity, image, passive: {signature,
effects, status}, users}. They are added to the database (data/lunaarchive.db)
and to server/seed/initial-data.json, after the existing weapons, 5 stars
first.

Usage: python -P tools/hero-media/weapon-data.py [extract path] [--dry-run]
"""

import importlib.util
import json
import os
import re
import sqlite3
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
HERE = os.path.dirname(os.path.abspath(__file__))
args = [a for a in sys.argv[1:] if not a.startswith("--")]
DRY = "--dry-run" in sys.argv
EXTRACT = args[0] if args else os.path.join(os.path.dirname(os.path.dirname(ROOT)), "game-extract")
TABLES = os.path.join(EXTRACT, "tables")
DB = os.path.join(ROOT, "data", "lunaarchive.db")
SEED = os.path.join(ROOT, "server", "seed", "initial-data.json")

spec = importlib.util.spec_from_file_location("weapon_icons", os.path.join(HERE, "weapon-icons.py"))
icons = importlib.util.module_from_spec(spec)
spec.loader.exec_module(icons)


def load_locale():
    loc = {}
    for line in open(os.path.join(TABLES, "SSPayload_English.txt"), encoding="utf8"):
        if "||" in line:
            k, v = line.rstrip("\r\n").split("||", 1)
            loc[k] = v
    return loc


def slug(name):
    s = name.lower().replace("&", " and ").replace("'", "")
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def clean(text):
    """Remove the game's colour tags: [FBB137]...[-]."""
    return re.sub(r"\[(?:[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8}|-)\]", "", text)


def tidy(line):
    """'+100% additional damage to boss monsters' -> 'Additional damage to
    boss monsters +100%' (the site's wording puts the value last)."""
    line = line.strip()
    m = re.match(r"^([+-]\d+(?:\.\d+)?%?)\s+(.+)$", line)
    if m:
        line = f"{m.group(2)} {m.group(1)}"
    return line[:1].upper() + line[1:]


STATUS = re.compile(r"^\[?([^\[\]()]+?)\]?\s*\((\d+% chance[^)]*)\)$")
# "[Freeze] - Target's evasion is changed to 0% for 10 s (5% chance ...)"
INLINE_STATUS = re.compile(r"^\[([^\[\]]+)\]\s*-\s*(.+?)\s*\((\d+% chance[^)]*)\)$")
SIGNATURE = re.compile(r"^(?:When equipped by an?|The effect is activated when equipped by an?) (.+?)$")


def passive(text):
    text = clean(text).replace(r"\n", "\n")
    signature, effects, status = "", [], None
    for block in re.split(r"\n\s*\n", text):
        lines = [l.strip() for l in block.split("\n") if l.strip()]
        if not lines:
            continue
        m = STATUS.match(lines[0])
        if m and status is None and len(lines) > 1:
            name = m.group(1).strip()
            effects.append(f"{name} ({m.group(2)})")
            status = {"name": name, "effect": ". ".join(tidy(l).rstrip(".") for l in lines[1:])}
            continue
        for line in lines:
            inline = INLINE_STATUS.match(line)
            if inline and status is None:
                effects.append(f"{inline.group(1)} ({inline.group(3)})")
                status = {"name": inline.group(1), "effect": tidy(inline.group(2))}
                continue
            sig = SIGNATURE.match(line)
            if sig and not signature and "," not in line:
                signature = sig.group(1)
            else:
                effects.append(tidy(line))
    out = {"signature": signature, "effects": effects}
    if status:
        out["status"] = status
    return out


def main():
    loc = load_locale()
    model = json.load(open(os.path.join(TABLES, "equipment_original.txt"), encoding="utf8"))["equipment"]["equipment_model"]
    present = set(icons.GAME_NAMES.values())
    con = sqlite3.connect(DB)
    rows = con.execute("select id, position from items where collection='weapons'").fetchall()
    ids = {r[0] for r in rows}
    pos = max((r[1] for r in rows), default=-1) + 1

    new = []
    weapons = [x for x in model if x["type"] == "weapon" and f"EQUIPMENT.UNIQUE_OPTION_{x['id']}" in loc]
    for x in sorted(weapons, key=lambda x: (-x["rank"], x["id"])):
        if x["code"] in present:
            continue
        name = loc[f"EQUIPMENT.NAME_{x['id']}"].strip()
        wid = slug(name)
        if wid in ids:
            wid = f"{wid}-{x['rank']}"
        ids.add(wid)
        src = os.path.join(icons.SRC, x["icon"] + ".png")
        item = {
            "id": wid,
            "name": name,
            "slot": "weapon",
            "rarity": x["rank"],
            "image": f"images/weapons/{wid}.png",
            "passive": passive(loc[f"EQUIPMENT.UNIQUE_OPTION_{x['id']}"]),
            "users": [],
        }
        new.append(item)
        if not DRY:
            icons.icon(src).save(os.path.join(icons.DST, wid + ".png"), optimize=True)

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
    print(len(new), "weapons added")


if __name__ == "__main__":
    main()
