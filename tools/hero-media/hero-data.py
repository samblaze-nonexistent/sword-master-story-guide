"""
Add the game's characters that the Heroes page does not have yet, and give
every hero a rarity.

What the game files give (game-extract/tables/SSPayload_English.txt and
images/Texture/UI/Portrait): the name (CHARACTER.NAME_<id>), a short
description (CHARACTER.DESC_<id>) and the 128 px portrait
(ui_skill_ch_<code>.png). Rarity, element, class, faction and skills come
from the game server and are not in the files: they are left empty, to be
filled in the admin. The tier is left empty too, so new heroes stay off the
Tier List until they are ranked.

Rarity: 5 for the heroes already on the site; 4 for the base versions of
the characters that also exist as a 5-star class version (Alice /
Warrior Alice...); empty for the others.

The base versions share their name with a hero of the site: they get
`key` = "<name>-4", which the hero page uses instead of the name to look up
sprites, skins and backgrounds (so they do not show the 5-star ones).

Usage: python -P tools/hero-media/hero-data.py [extract path] [--dry-run]
"""

import importlib.util
import json
import os
import sqlite3

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("weapon_data", os.path.join(HERE, "weapon-data.py"))
wd = importlib.util.module_from_spec(spec)
spec.loader.exec_module(wd)

ROOT, DB, SEED, EXTRACT, DRY = wd.ROOT, wd.DB, wd.SEED, wd.EXTRACT, wd.DRY
PORTRAITS = os.path.join(EXTRACT, "images", "Texture", "UI", "Portrait")
DST = os.path.join(ROOT, "public", "images", "heroes")

# Game character id -> (portrait code, rarity or None). Characters already on
# the site are not listed (the 5-star class versions of Alice, Hera... are
# the site's Alice, Hera...).
MISSING = {
    "0001": ("sylvia", None),
    "0002": ("iris", None),
    "0003": ("adolph", None),
    "0004": ("lena", None),
    "0005": ("robin", None),
    "0006": ("sophia", None),
    "0007": ("bella", None),
    "0008": ("alice", 4),
    "0009": ("chloe", None),
    "0010": ("hera", 4),
    "0011": ("merlin", None),
    "0012": ("ceres", 4),
    "0013": ("eve", 4),
    "0014": ("medea", None),
    "0015": ("medusa", None),
    "0016": ("nike", 4),
    "0018": ("rina", 4),
    "0019": ("hestia", 4),
    "0020": ("chaos", 4),
    "0021": ("ananke", 4),
    "0022": ("lyn", None),
    "0023": ("rachael", None),
    "0037": ("hippolyta", None),
    "0038": ("johan", None),
    "0040": ("cayron", None),
    "0061": ("tethys", None),
    "0098": ("winter", None),
}


def main():
    loc = wd.load_locale()
    con = sqlite3.connect(DB)
    rows = [(r[0], r[1], json.loads(r[2])) for r in
            con.execute("select id, position, data from items where collection='heroes'")]
    names = {h["name"].lower() for _, _, h in rows}
    next_id = max(int(h["id"]) for _, _, h in rows) + 1
    pos = max(p for _, p, _ in rows) + 1

    new = []
    for cid, (code, rarity) in MISSING.items():
        name = loc[f"CHARACTER.NAME_{cid}"].strip()
        dup = name.lower() in names
        key = f"{name.lower()}-{rarity}" if dup else None
        file = wd.slug(name) + (f"-{rarity}" if dup else "") + ".png"
        if any(h.get("image", "").endswith("/" + file) for _, _, h in rows):
            continue                                # added by an earlier run
        hero = {
            "id": next_id + len(new),
            "name": name,
            "rarity": rarity,
            "faction": "",
            "element": "",
            "class": "",
            "role": "",
            "tier": "",
            "rating": "",
            "best": "",
            "tip": "",
            "description": loc.get(f"CHARACTER.DESC_{cid}", "").replace("\\n", " ").strip(),
            "skills": [],
            "image": f"images/heroes/{file}",
        }
        if rarity is None:
            del hero["rarity"]
        if key:
            hero["key"] = key
        new.append(hero)
        if not DRY:
            os.makedirs(DST, exist_ok=True)
            with open(os.path.join(PORTRAITS, f"ui_skill_ch_{code}.png"), "rb") as src, \
                    open(os.path.join(DST, file), "wb") as out:
                out.write(src.read())

    if DRY:
        print(json.dumps(new, ensure_ascii=False, indent=1))
        return

    with con:
        for hid, _, hero in rows:                    # existing heroes are 5 stars
            if "rarity" not in hero:
                hero["rarity"] = 5
                con.execute("update items set data=? where collection='heroes' and id=?",
                            (json.dumps(hero, ensure_ascii=False), hid))
        for i, hero in enumerate(new):
            con.execute("insert into items (collection, id, position, data) values ('heroes', ?, ?, ?)",
                        (str(hero["id"]), pos + i, json.dumps(hero, ensure_ascii=False)))

    seed = json.load(open(SEED, encoding="utf8"))
    heroes = seed["collections"]["heroes"]
    for hero in heroes:
        hero.setdefault("rarity", 5)
    have = {str(h["id"]) for h in heroes}
    heroes += [h for h in new if str(h["id"]) not in have]
    with open(SEED, "w", encoding="utf8", newline="\n") as fh:
        json.dump(seed, fh, ensure_ascii=False, indent=2)
        fh.write("\n")
    print(len(new), "heroes added, rarity set on", len(rows), "existing heroes")


if __name__ == "__main__":
    main()
