"""
Rewrite HERO_SPRITES, HERO_BACKGROUNDS and HERO_BG_ELEMENTS in
public/js/heroIcons.js from the files in public/images/sprites and
public/images/backgrounds.

HERO_BG_ELEMENTS: which of the 5 in-game element backgrounds each artwork
uses (read from the artwork's edges), so the hero page header can be
filled with exactly that color.

File "joan-of-arc.webp" -> key "joan of arc" (hero name in lowercase,
dashes become spaces).

Usage (from the project root):
  python tools/hero-media/update-index.py
"""

import os
import re

import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
JS = os.path.join(ROOT, "public", "js", "heroIcons.js")


def entries(folder):
    path = os.path.join(ROOT, "public", "images", folder)
    files = sorted(f for f in os.listdir(path) if f.endswith(".webp"))
    lines = []
    for f in files:
        key = f[:-5].replace("-", " ")
        lines.append(f'    "{key}": "images/{folder}/{f}"')
    return ",\n".join(lines), len(files)


# In-game background color of each element (sampled on the artworks).
PALETTE = {
    "fire": (61, 23, 23),
    "water": (28, 46, 66),
    "light": (54, 37, 21),
    "dark": (33, 30, 56),
    "leaf": (23, 55, 21),
}


def bg_element(path):
    """Element whose background color covers most of the artwork's top and
    side edges (the character never fills those everywhere)."""
    a = np.array(Image.open(path).convert("RGB")).astype(float)
    edge = np.concatenate([a[:6].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
    names = list(PALETTE)
    colors = np.array([PALETTE[n] for n in names], float)
    dist = np.linalg.norm(edge[:, None] - colors[None], axis=2)
    near = dist.min(1) < 18                       # pixel is plain background
    votes = np.bincount(dist.argmin(1)[near], minlength=len(names))
    return names[int(votes.argmax())]


def bg_elements():
    folder = os.path.join(ROOT, "public", "images", "backgrounds")
    # The site's backgrounds may have a transparent backdrop
    # (flatten-backgrounds.py), so read the untouched copies when they exist.
    originals = os.path.join(ROOT, "tools", "hero-media", "originals", "backgrounds")
    lines = []
    for f in sorted(f for f in os.listdir(folder) if f.endswith(".webp")):
        src = os.path.join(originals, f)
        if not os.path.isfile(src):
            src = os.path.join(folder, f)
        lines.append(f'    "{f[:-5].replace("-", " ")}": "{bg_element(src)}"')
    return ",\n".join(lines)


js = open(JS, encoding="utf-8").read()
if "HERO_BG_ELEMENTS" not in js:
    js += """
// In-game element background behind each artwork (see update-index.py).
const HERO_BG_ELEMENTS = {};
"""
js = re.sub(r"HERO_BG_ELEMENTS = \{[^}]*\};",
            lambda m: "HERO_BG_ELEMENTS = {\n" + bg_elements() + "\n};", js)
for const, folder in (("HERO_SPRITES", "sprites"), ("HERO_BACKGROUNDS", "backgrounds")):
    body, n = entries(folder)
    js, count = re.subn(const + r" = \{[^}]*\};", f"{const} = {{\n{body}\n}};", js)
    if count != 1:
        raise SystemExit(f"{const} not found in {JS}")
    print(f"{const}: {n} heroes")
open(JS, "w", encoding="utf-8", newline="\n").write(js)
