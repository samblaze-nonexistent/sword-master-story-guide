"""
Battle animations for the "Skins" tab of the hero page: every animation
(idle, run, attacks, skills, hit, death...) of every skin, made from the
game's own files. The page shows them side by side, one row per skin.

Needs a game extraction (see game-extract/ next to the project):
  animations/tk2d/Heroes/<library>/<clip>.webp   battle animations (extract_tk2d.py)
  animations/tk2d/_index.csv                     their origin points

Writes:
  public/images/skins/<hero>/<skin>/<clip>.webp   transparent, scaled to SCALE
  public/js/heroSkins.js                          HERO_SKINS: hero -> skins -> clips
                                                  (+ size and feet position of each clip)

The basic attacks (attack, attack2, attack3, attack4) and the skills
(skill, skill1_cast, skill1_go, skill2, skill3...) chain into each other
in the game, so each chain is joined into one looping animation ("Attack",
"Skill"). "Hit" clips that are a still image, and the clips in SKIP
(skill_stun), are left out.

Each skin also gets its illustration (art.webp, from the game's
CharacterLD images), shown on the right of its row.

Separate effects the game plays for a hero (ultimates such as Luna's,
projectiles: see EFFECTS) are added as a last "Effects" row, scaled to fit
EFFECT_MAX px.

Every animation is cropped to everything it ever draws (character and
effects, over all frames), so nothing is cut. Each clip records "feet":
the distance from its bottom edge to the character's feet, so the page can
line up the feet of a whole row.

Usage (from the project root):
  python tools/hero-media/skin-animations.py [path/to/game-extract] [hero ...]
"""

import csv
import json
import os
import re
import sys

import numpy as np
from PIL import Image, ImageSequence

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "public", "images", "skins")
JS = os.path.join(ROOT, "public", "js", "heroSkins.js")
SEED = os.path.join(ROOT, "server", "seed", "initial-data.json")

SCALE = 0.6                  # size on the page, relative to the game sprites

# Site hero name -> game library base names (Sa_<base>[_<Skin>]) when they differ.
# Several game heroes share a name: the site's hero is the "class" version
# (checked against the in-game skin cards); the plain one is another,
# lower-star character and is left out.
ALIASES = {
    "bell & hestia": ["BellHestia"],
    "dark lord": ["Mawang"],
    "hanbyeol": ["Hanbyul"],
    "joan of arc": ["Jandark"],
    "ryu": ["RyuLion"],
    "seah": ["Sea"],
    "alice": ["WarriorAlice"],
    "ananke": ["WizardAnanke"],
    "ceres": ["WarriorCeres"],
    "chaos": ["WizardChaos"],
    "eve": ["ArcherEve"],
    "hera": ["WizardHera"],
    "hestia": ["BunnyHestia"],
    "nike": ["ArcherNike"],
    "rina": ["ArcherRina"],
}
# Libraries that are another skin of a hero: library -> (hero, skin name).
EXTRA = {}
SKIN_NAMES = {
    "Newyear": "New Year", "Eastempire": "Eastern Empire", "Wiz": "Wizard",
    "Ts": "TS", "Welf": "Welf", "Yunyun": "Yunyun",
}
# Display order and labels of the clips.
CLIPS = [
    ("stand", "Idle"), ("run", "Run"), ("attack", "Attack"), ("skill", "Skill"),
    ("active", "Active"), ("hit", "Hit"), ("die", "Death"),
]


SKILL_STEPS = {"": 0, "cast": 1, "go": 2, "go2": 3, "attack": 4}
# Chains played back to back as one animation: (name, clip pattern, order).
COMBOS = [
    ("attack", r"attack\d?", lambda c: int(c[6:] or 1)),
    ("skill", r"skill\d?(?:_(?:cast|go2?|attack))?",
     lambda c: (int(re.match(r"skill(\d?)", c).group(1) or 1), SKILL_STEPS[c.partition("_")[2]])),
]
COMBO_LABELS = [("attack", "Attack"), ("skill", "Skill")]
# Clips left out of the page.
SKIP = {"skill_stun"}


# Separate effects the game plays for a hero (ultimates, projectiles...),
# from the "Effects" animations: hero -> [(library, clip, label)]. Effects
# shared by several heroes or not tied to a hero of the site are left out.
EFFECTS = {
    "alice": [("Sa_Effect_alice2", "eff_alice2", "Ultimate")],
    "ananke": [("Sa_Effect_wizardananke", "eff_wizardananke", "Ultimate")],
    "athena": [("Sa_Effect_atena", "eff_atena", "Effect")],
    "cain": [("Sa_Effect_kain", "eff_kain", "Effect"),
             ("Sa_Effect_Cain", "eff_sword1", "Sword 1"), ("Sa_Effect_Cain", "eff_sword2", "Sword 2"),
             ("Sa_Effect_Cain", "eff_sword3", "Sword 3"), ("Sa_Effect_Cain", "eff_sword_dark1", "Dark sword 1"),
             ("Sa_Effect_Cain", "eff_sword_dark2", "Dark sword 2"),
             ("Sa_Effect_Cain", "eff_sword_dark3", "Dark sword 3")],
    "ceres": [("Sa_Effect_warriorceres", "eff_warriorceres", "Ultimate")],
    "chaos": [("Sa_Effect_wizardchaos", "eff_wizardchaos", "Ultimate")],
    "danah": [("Sa_Effect_Danah", "eff_Danah", "Ultimate")],
    "eos": [("Sa_Effect_eos", "eff_eos", "Ultimate")],
    "eve": [("Sa_Effect_archerEve", "eff_archerEve", "Ultimate")],
    "gaia": [("Sa_Effect_gaia", "eff_gaia", "Projectile")],
    "haru": [("Sa_Effect_Haru", "eff_haru", "Ultimate"), ("Sa_Effect_Haru", "eff_elf", "Projectile"),
             ("Sa_Effect_HaruAnniversary", "skill", "Anniversary ultimate")],
    "helios": [("Sa_Effect_helios", "eff_helios", "Ultimate")],
    "hera": [("Sa_Effect_hera", "eff_hera", "Ultimate")],
    "homura": [("Sa_Effect_Homura", "eff_Homura", "Ultimate")],
    "kasumi": [("Sa_Effect_Kasumi", "eff_Kasumi", "Ultimate")],
    "lilia": [("Sa_Effect_lilia", "eff_lilia", "Ultimate")],
    "luna": [("Sa_Effect_LunaActive", "eff_luna", "Ultimate"),
             ("Sa_Effect_LunaActive", "eff_santaluna", "Santa ultimate")],
    "metis": [("Sa_Effect_Metis", "eff_Metis", "Ultimate")],
    "nera": [("Sa_Effect_Nera", "eff_Nera", "Ultimate"),
             ("Sa_Effect_NeraAnniversary", "skill", "Anniversary ultimate")],
    "nike": [("Sa_Effect_nike2", "eff_nike2", "Ultimate")],
    "nyx": [("Sa_Effect_Nyx", "eff_Nyx", "Ultimate")],
    "poseidon": [("Sa_Effect_poseidon", "eff_poseidon", "Ultimate")],
    "rhea": [("Sa_Effect_rhea", "eff_rhea", "Ultimate")],
    "rina": [("Sa_Effect_rina2", "eff_rina2", "Ultimate")],
    "rosie": [("Sa_Effect_rosi", "eff_rosi", "Effect")],
    "seah": [("Sa_Effect_sea", "eff_sea", "Ultimate")],
    "selene": [("Sa_Effect_selene", "eff_selene", "Ultimate")],
    "theia": [("Sa_Effect_theia", "eff_theia", "Ultimate")],
    "yura": [("Sa_Effect_yura", "eff_yura", "Ultimate")],
}
EFFECT_MAX = 260             # effects are scaled to fit in this many px (width and height)


def build_effect(src, dst):
    """Crop an effect to all it draws and scale it to fit EFFECT_MAX."""
    frames, durations = [], []
    for frame in ImageSequence.Iterator(Image.open(src)):
        frames.append(frame.convert("RGBA"))
        durations.append(frame.info.get("duration", 100))
    alpha = np.zeros(frames[0].size[::-1], bool)
    for f in frames:
        alpha |= np.asarray(f)[..., 3] > 8
    ys, xs = np.nonzero(alpha)
    if len(xs) == 0:
        return None
    box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    bw, bh = box[2] - box[0], box[3] - box[1]
    k = min(SCALE, EFFECT_MAX / bw, EFFECT_MAX / bh)
    w, h = max(1, round(bw * k)), max(1, round(bh * k))
    out = [f.crop(box).resize((w, h), Image.LANCZOS) for f in frames]
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    out[0].save(dst, "WEBP", save_all=True, append_images=out[1:], duration=durations,
                loop=0, lossless=True, method=6)
    return w, h


ART_H = 400                  # height of the skin illustrations on the page (x2 for sharp screens)


def build_art(lib, dst):
    """Copy the skin's illustration (images/Texture/UI/CharacterLD/ld_<skin>.png,
    named like the battle library: Sa_Aina_Office -> ld_aina_office),
    trimmed to what it draws and scaled to ART_H px high."""
    src = os.path.join(EXTRACT, "images", "Texture", "UI", "CharacterLD", "ld_" + lib[3:].lower() + ".png")
    if not os.path.exists(src):
        return False
    im = Image.open(src).convert("RGBA")
    box = im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
    if box:
        im = im.crop(box)
    im = im.resize((max(1, round(im.width * ART_H / im.height)), ART_H), Image.LANCZOS)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    im.save(dst, "WEBP", quality=88, method=6)
    return True


def is_static(path):
    """True when every frame of the animation is the same image."""
    frames = [np.asarray(f.convert("RGBA")) for f in ImageSequence.Iterator(Image.open(path))]
    return all(np.array_equal(frames[0], f) for f in frames[1:])


def clip_label(clip):
    """"attack4" -> "Attack 4", "skill1_cast" -> "Skill 1 Cast"."""
    return re.sub(r"(?<=[A-Za-z])(?=\d)", " ", clip.replace("_", " ")).title()


def slug(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def hero_names():
    data = json.load(open(SEED, encoding="utf8"))
    return [h["name"] for h in data["collections"]["heroes"]]


def libraries_by_hero(libs, heroes):
    """hero (lowercase) -> [(skin name, library)], default skin first."""
    out = {}
    for name in heroes:
        key = name.lower()
        bases = ALIASES.get(key, [re.sub(r"[^A-Za-z]", "", name)])
        found = []
        for lib in libs:
            for base in bases:
                m = re.fullmatch(rf"Sa_{re.escape(base)}(?:_(\w+))?", lib, re.I)
                if m:
                    suffix = m.group(1)
                    skin = SKIN_NAMES.get(suffix, suffix.replace("_", " ")) if suffix else "Default"
                    found.append((skin, lib))
        for lib, (hero, skin) in EXTRA.items():
            if hero == key and lib in libs:
                found.append((skin, lib))
        if found:
            found.sort(key=lambda s: (s[0] != "Default", s[0]))
            out[key] = found
    return out


def feet_offset(lib_dir, origin):
    """Feet position relative to the sprite origin, measured on the idle
    animation: centre of the lowest opaque rows (the shadow)."""
    path = os.path.join(lib_dir, "stand.webp")
    if not os.path.exists(path) or "stand.webp" not in origin:
        return 0, 0
    frame = np.asarray(Image.open(path).convert("RGBA"))[..., 3]
    rows = np.nonzero(frame.max(axis=1) > 0)[0]
    bottom = rows[-1]
    band = frame[max(0, bottom - 6):bottom + 1].max(axis=0).nonzero()[0]
    fx, fy = (band[0] + band[-1]) / 2, bottom - 3
    ox, oy = origin["stand.webp"]
    return fx - ox, fy - oy


def build_clip(parts, dst, feet):
    """Play one or more clips back to back (parts = [(webp path, origin)]),
    all lined up on the feet, cropped to everything they draw, scaled and
    saved as one looping animation. Returns (width, height, feet distance
    from the bottom) in output pixels."""
    seq = []                      # (frame, duration, x offset, y offset of the feet)
    for src, origin in parts:
        anchor = (origin[0] + feet[0], origin[1] + feet[1])
        for frame in ImageSequence.Iterator(Image.open(src)):
            seq.append((frame.convert("RGBA"), frame.info.get("duration", 100), anchor))

    # Union of everything drawn, in coordinates relative to the feet.
    left = top = float("inf")
    right = bottom = float("-inf")
    for f, _, (ax, ay) in seq:
        ys, xs = np.nonzero(np.asarray(f)[..., 3] > 8)
        if len(xs):
            left, right = min(left, xs.min() - ax), max(right, xs.max() + 1 - ax)
            top, bottom = min(top, ys.min() - ay), max(bottom, ys.max() + 1 - ay)
    if left == float("inf"):
        return None
    bottom = max(bottom, 1)                              # keep the feet inside
    left, top, right, bottom = (int(np.floor(left)), int(np.floor(top)),
                                int(np.ceil(right)), int(np.ceil(bottom)))

    w = max(1, round((right - left) * SCALE))
    h = max(1, round((bottom - top) * SCALE))
    out = []
    for f, _, (ax, ay) in seq:
        x0, y0 = round(ax + left), round(ay + top)
        out.append(f.crop((x0, y0, x0 + right - left, y0 + bottom - top)).resize((w, h), Image.LANCZOS))
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    out[0].save(dst, "WEBP", save_all=True, append_images=out[1:], duration=[d for _, d, _ in seq],
                loop=0, lossless=True, method=6)
    return w, h, round(bottom * SCALE)


def main():
    global EXTRACT
    args = sys.argv[1:]
    EXTRACT = os.path.abspath(args.pop(0)) if args and os.path.isdir(args[0]) else \
        os.path.join(os.path.expanduser("~"), "Documents", "game-extract")
    only = {a.lower() for a in args}

    tk2d = os.path.join(EXTRACT, "animations", "tk2d")
    origins = {}
    for row in csv.DictReader(open(os.path.join(tk2d, "_index.csv"), encoding="utf8")):
        if row["group"] == "Heroes" and row.get("origin_x"):
            origins.setdefault(row["library"], {})[row["clip"]] = (int(row["origin_x"]), int(row["origin_y"]))

    libs = sorted(origins)
    mapping = libraries_by_hero(libs, hero_names())

    os.makedirs(OUT, exist_ok=True)
    data = {}
    if os.path.exists(JS) and only:
        m = re.search(r"const HERO_SKINS = (\{.*\});", open(JS, encoding="utf8").read(), re.S)
        if m:
            data = json.loads(m.group(1))

    for hero, skins in sorted(mapping.items()):
        if only and hero not in only:
            continue
        entry = []
        for skin, lib in skins:
            lib_dir = os.path.join(tk2d, "Heroes", lib)
            feet = feet_offset(lib_dir, origins[lib])
            clips = []
            order = {c: i for i, (c, _) in enumerate(CLIPS)}
            names = sorted((c[:-5] for c in origins[lib]), key=lambda c: (order.get(c, 99), c))
            # Attacks and skills chain into each other (attack, attack2, ...;
            # skill, skill1_cast, skill1_go, skill2, ...): one looping
            # animation per chain, in place of its first clip.
            groups, used = [], set()
            for c in names:
                if c in used:
                    continue
                for combo, pattern, key in COMBOS:
                    members = sorted((m for m in names if re.fullmatch(pattern, m)), key=key)
                    if c in members:
                        groups.append((combo, members))
                        used.update(members)
                        break
                else:
                    groups.append((c, [c]))
            groups.sort(key=lambda g: order.get(g[0], 99))          # stable: keeps the rest in name order
            for clip, members in groups:
                if members == ["hit"] and is_static(os.path.join(lib_dir, "hit.webp")):
                    continue                    # a still image, not an animation
                if clip in SKIP:
                    continue
                rel = f"images/skins/{slug(hero)}/{slug(skin)}/{clip}.webp"
                size = build_clip([(os.path.join(lib_dir, m + ".webp"), origins[lib][m + ".webp"])
                                   for m in members], os.path.join(ROOT, "public", rel), feet)
                if not size:
                    continue
                label = dict(COMBO_LABELS).get(clip) or dict(CLIPS).get(clip) or clip_label(clip)
                clips.append({"name": label, "src": rel, "w": size[0], "h": size[1], "feet": size[2]})
            skin_entry = {"name": skin, "clips": clips}
            art = build_art(lib, os.path.join(ROOT, "public", "images", "skins", slug(hero), slug(skin), "art.webp"))
            if art:
                skin_entry["art"] = f"images/skins/{slug(hero)}/{slug(skin)}/art.webp"
            entry.append(skin_entry)
            print(f"{hero}: {skin} ({lib}), {len(clips)} animations", flush=True)
        effects = []
        for lib, clip, label in EFFECTS.get(hero, []):
            src = os.path.join(tk2d, "Effects", lib, clip + ".webp")
            if not os.path.exists(src):
                print("  missing effect", lib, clip)
                continue
            rel = f"images/skins/{slug(hero)}/effects/{slug(clip)}.webp"
            size = build_effect(src, os.path.join(ROOT, "public", rel))
            if size:
                effects.append({"name": label, "src": rel, "w": size[0], "h": size[1], "feet": 0})
        if effects:
            entry.append({"name": "Effects", "effects": True, "clips": effects})
            print(f"{hero}: {len(effects)} effects", flush=True)
        data[hero] = entry

    with open(JS, "w", encoding="utf8") as fh:
        fh.write("// Generated by tools/hero-media/skin-animations.py - do not edit by hand.\n")
        fh.write("// Battle animations per hero and skin, shown in the Skins tab.\n")
        fh.write("const HERO_SKINS = " + json.dumps(data, indent=1, ensure_ascii=False) + ";\n")
    unmatched = sorted(set(libs) - {lib for s in mapping.values() for _, lib in s})
    print("not linked to a hero:", ", ".join(unmatched))


if __name__ == "__main__":
    main()
