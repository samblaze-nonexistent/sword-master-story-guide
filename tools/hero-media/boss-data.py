"""
Build public/js/bossData.js for the Boss Planner page: the game's bosses
with their passives (raids by week with their bans, Wanted bosses, event
dungeons).

Sources (game-extract/tables):
- model/model_bosses.json: the game's `model/detail` response for
  key=raid,wanted,seasonal,enemy (boss lists, passives as numbers, bans);
- model/model_detail.json: characters (raid bosses and bans are
  character ids);
- LocaleOldKo.txt: the old Korean texts number the boss passives
  ("보스패시브<n>설명"); the same text in SSPayload_Korean.txt gives the
  passive's key (BOSS_PASSIVE.DESC_<KEY>), so passive n -> KEY;
- SSPayload_English.txt: names.

Usage: python -P tools/hero-media/boss-data.py [extract path]
"""

import importlib.util
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("weapon_data", os.path.join(HERE, "weapon-data.py"))
wd = importlib.util.module_from_spec(spec)
spec.loader.exec_module(wd)

TABLES = os.path.join(wd.EXTRACT, "tables")
OUT = os.path.join(wd.ROOT, "public", "js", "bossData.js")

COLOR = re.compile(r"\[[0-9A-Fa-f]{6,8}\]|\[-\]")

# Text color of a raid boss name -> its element (the game colors names).
NAME_COLORS = {"FF0000": "fire", "00C3FF": "water", "00FF00": "leaf", "006400": "leaf",
               "FFFF00": "light", "FF00FF": "dark"}


def name_element(text):
    m = re.match(r"\[([0-9A-Fa-f]{6})", text or "")
    return NAME_COLORS.get(m.group(1).upper()) if m else None


def clean(text):
    return COLOR.sub("", text or "").strip()


def norm(text):
    return re.sub(r"\s+", "", COLOR.sub("", text.replace("\\n", "")))


def passive_ids():
    """Boss passive number -> key (DESC_<KEY>)."""
    numbered = {}
    for line in open(os.path.join(TABLES, "LocaleOldKo.txt"), encoding="utf8", errors="ignore"):
        m = re.match(r"보스패시브(\d+)설명\t(.*)", line.rstrip("\n"))
        if m:
            numbered[int(m.group(1))] = m.group(2)
    by_text = {}
    for line in open(os.path.join(TABLES, "SSPayload_Korean.txt"), encoding="utf8", errors="ignore"):
        m = re.match(r"BOSS_PASSIVE\.DESC_([A-Z_0-9]+)\|\|(.*)", line.rstrip("\n"))
        if m:
            by_text.setdefault(norm(m.group(2)), []).append(m.group(1))
    ids, missing = {}, []
    for n, text in numbered.items():
        keys = by_text.get(norm(text), [])
        keys = [k for k in keys if not k.startswith("RAID_")] or keys
        if keys:
            ids[n] = keys[0]
        else:
            missing.append(n)
    if missing:
        print("boss passives without a key:", missing)
    return ids


def main():
    loc = wd.load_locale()
    bosses = json.load(open(os.path.join(TABLES, "model", "model_bosses.json"), encoding="utf8"))["response"]
    model = json.load(open(os.path.join(TABLES, "model", "model_detail.json"), encoding="utf8"))["response"]
    chars = {c["id"]: c for c in model["character"]["character_model"]}
    ids = passive_ids()

    def passives(row):
        keys = [ids.get(row.get(f"boss_passive{i}")) for i in (1, 2, 3)]
        unknown = [row.get(f"boss_passive{i}") for i in (1, 2, 3) if row.get(f"boss_passive{i}") and not ids.get(row.get(f"boss_passive{i}"))]
        if unknown:
            print("unknown boss passive numbers:", unknown)
        return [k for k in keys if k]

    # Raids: 9 bosses, a rotation of weeks (3 passives + 4 banned heroes).
    raid = bosses["raid"]
    raid_const = raid["raid_const"][0]
    raid_bosses = []
    for b in sorted(raid["raid_enemy"], key=lambda b: b["boss_index"]):
        char = chars.get(b["character_id"], {})
        weeks = [{
            "week": w["week"],
            "passives": passives(w),
            "bans": [chars[c]["code"] for c in (w["ban1"], w["ban2"], w["ban3"], w["ban4"]) if c in chars],
        } for w in sorted(raid["raid_week"], key=lambda w: w["week"]) if w["boss_index"] == b["boss_index"]]
        raw_name = loc.get(f"RAID.BOSS_{b['boss_index']}_NAME", char.get("code", ""))
        raid_bosses.append({
            "id": f"raid-{b['boss_index']}",
            "name": clean(raw_name),
            "element": name_element(raw_name) or (char.get("element") or "").lower(),
            "weeks": weeks,
        })

    # Wanted bosses.
    wanted, names = [], {}
    for i, w in enumerate(bosses["wanted"]["wanted_enemy"]):
        name = clean(loc.get(f"ENEMY.NAME_{w['boss_face']:04d}") or loc.get(f"WANTED.BOSS_NAME_{i:02d}") or w["boss_name"])
        names[name] = names.get(name, 0) + 1
        wanted.append({
            "id": f"wanted-{i}",
            "name": name if names[name] == 1 else f"{name} ({names[name]})",
            "element": w["element"].lower(),
            "passives": passives(w),
        })

    # Event dungeons (same boss listed several times: keep one).
    events, seen = [], set()
    for e in bosses["seasonal"]["event_seasonal_enemy"]:
        key = (e["locale_key"], e["boss_passive1"], e["boss_passive2"], e["boss_passive3"])
        if key in seen:
            continue
        seen.add(key)
        events.append({
            "id": f"event-{e['id']}",
            "name": clean(loc.get(f"ENEMY.NAME_{e['boss_index']:04d}") or loc.get(e["locale_key"])
                          or loc.get("AREA.NAME_" + e["locale_key"].split("DUNGEON_", 1)[-1])
                          or f"Event boss {len(events) + 1}"),
            "element": e["element"].lower(),
            "passives": passives(e),
        })

    data = {
        # Boss damage reduction of the mode (raid_const / wanted_const): every
        # hit on the boss is multiplied by (1 - reduce / 100).
        # Boss stats grow with each defeat: stat(level) = base x rate^(level - 1)
        # (checked in game: Yura's HP 10.6B at level 1, 408B at 21, 847B at 25).
        "raid": {"timeLimit": raid_const["time_limit"], "damageReduce": raid_const["boss_damage_reduce_percent"],
                 "levels": {x["stat_key"]: [x["base"], x["level_rate"]] for x in raid["raid_boss_stat"] if x["stat_key"] in ("hp", "def")},
                 "bosses": raid_bosses},
        "wanted": {"timeLimit": bosses["wanted"]["wanted_const"][0]["time_limit_default"],
                   "damageReduce": bosses["wanted"]["wanted_const"][0]["boss_damage_reduce_percent"],
                   "levels": {x["stat_key"]: [x["base"], x["level_rate"]] for x in bosses["wanted"]["wanted_boss_stat"] if x["stat_key"] in ("hp", "def")},
                   "bosses": wanted},
        "events": events,
    }
    with open(OUT, "w", encoding="utf8", newline="\n") as fh:
        fh.write("/* Generated by tools/hero-media/boss-data.py from the game's server tables. */\n")
        fh.write("const BOSS_DATA = ")
        json.dump(data, fh, ensure_ascii=False, separators=(",", ":"))
        fh.write(";\n")
    print(len(raid_bosses), "raid bosses,", len(wanted), "wanted,", len(events), "events ->", OUT)


if __name__ == "__main__":
    main()
