"""
Make the backdrop of the hero header artworks transparent.

The artworks are crops of the game screen: behind the character there is
a gradient with darker patches and faint decorations. On the site the
header panel draws one flat color per element instead, so the backdrop is
removed and only the character is kept.

How:
  1. seed: border pixels close to the element's backdrop color;
  2. the backdrop color is estimated locally (blurred average of the
     backdrop found so far), so its gradient and patches are followed;
  3. pixels close to that local color, not on an outline and connected to
     the seed are backdrop; steps 2-3 are repeated a few times.
The character's outlines stop the fill, so parts of the character with a
similar color (dark hair, gloves...) are kept.

Reads   tools/hero-media/originals/backgrounds/<slug>.webp  (untouched copies)
        public/js/heroIcons.js                               (HERO_BACKGROUNDS / HERO_BG_ELEMENTS)
Writes  public/images/backgrounds/<slug>.webp               (RGBA, transparent backdrop)
        tools/hero-media/review/_flat.png                    (contact sheet, magenta = removed)

Usage (from the project root):
  python tools/hero-media/flatten-backgrounds.py [slug ...]

A new artwork: copy the original to tools/hero-media/originals/backgrounds/
first, then run this script with its slug.

Needs: opencv-python, numpy, pillow.
"""

import os
import re
import sys

import cv2
import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SRC = os.path.join(ROOT, "tools", "hero-media", "originals", "backgrounds")
DST = os.path.join(ROOT, "public", "images", "backgrounds")
REVIEW = os.path.join(ROOT, "tools", "hero-media", "review", "_flat.png")
ICONS = os.path.join(ROOT, "public", "js", "heroIcons.js")

# Backdrop color at the top of the artworks, per element (RGB). Keep in
# sync with the .hero-profile.bg-* colors in public/css/style.css.
ELEMENT_COLORS = {
    "fire": (65, 26, 28),
    "water": (31, 49, 71),
    "light": (57, 40, 23),
    "dark": (37, 34, 62),
    "leaf": (24, 58, 27),
}

SEED_TOLERANCE = 20   # Lab distance from the element color for the seed
TOLERANCE = 11        # Lab distance from the local backdrop color
BLUR = 20             # size of the local backdrop estimate, in px
PASSES = 6
MIN_ISLAND = 80       # character bits smaller than this (px) are dropped


def slug_elements():
    """slug (file name) -> element, from heroIcons.js."""
    src = open(ICONS, encoding="utf8").read()
    files = re.findall(r'"([^"]+)":\s*"images/backgrounds/([^"]+)\.webp"', src)
    elements = dict(re.findall(r'"([^"]+)":\s*"(fire|water|light|dark|leaf)"', src))
    return {slug: elements.get(key) for key, slug in files}


def to_lab(rgb):
    return cv2.cvtColor(np.uint8([[rgb[::-1]]]), cv2.COLOR_BGR2LAB).astype(np.float32)[0, 0]


def backdrop_mask(bgr, element):
    lab = cv2.cvtColor(cv2.GaussianBlur(bgr, (3, 3), 0), cv2.COLOR_BGR2LAB).astype(np.float32)
    h, w = lab.shape[:2]

    edges = cv2.Canny(cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY), 40, 100)
    edges = cv2.dilate(edges, np.ones((2, 2), np.uint8))

    border = np.zeros((h, w), bool)
    border[:3] = border[-3:] = True
    border[:, :3] = border[:, -3:] = True
    ref = to_lab(ELEMENT_COLORS[element])
    mask = border & (np.linalg.norm(lab - ref, axis=2) < SEED_TOLERANCE)

    for _ in range(PASSES):
        weight = mask.astype(np.float32)
        num = cv2.GaussianBlur(lab * weight[..., None], (0, 0), BLUR)
        den = cv2.GaussianBlur(weight, (0, 0), BLUR)
        local = num / np.maximum(den, 1e-4)[..., None]

        close = np.linalg.norm(lab - local, axis=2) < TOLERANCE
        cand = (close & (den > 0.02) & (edges == 0)) | (mask & close)

        _, labels = cv2.connectedComponents(cand.astype(np.uint8), connectivity=4)
        seeds = np.unique(labels[mask & cand])
        mask = np.isin(labels, seeds[seeds != 0])

    bg = cv2.morphologyEx(mask.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))

    # Specks of backdrop texture left as "character".
    n, labels, stats, _ = cv2.connectedComponentsWithStats(1 - bg, connectivity=8)
    for i in range(1, n):
        if stats[i, cv2.CC_STAT_AREA] < MIN_ISLAND:
            bg[labels == i] = 1

    return bg


def flatten(slug, element):
    bgr = cv2.imread(os.path.join(SRC, slug + ".webp"))
    bg = backdrop_mask(bgr, element)

    alpha = cv2.GaussianBlur(1 - bg.astype(np.float32), (3, 3), 0)

    rgba = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGBA)
    rgba[..., 3] = (alpha * 255).round().astype(np.uint8)
    out = Image.fromarray(rgba)
    out.save(os.path.join(DST, slug + ".webp"), "WEBP", quality=90, method=4)
    return out


def main():
    elements = slug_elements()
    slugs = sys.argv[1:] or sorted(f[:-5] for f in os.listdir(SRC) if f.endswith(".webp"))

    tiles = []
    for slug in slugs:
        element = elements.get(slug)
        if element not in ELEMENT_COLORS:
            print("skip", slug, "(no element in HERO_BG_ELEMENTS)")
            continue
        img = flatten(slug, element)
        tile = Image.new("RGBA", img.size, (255, 0, 255, 255))
        tile.alpha_composite(img)
        tiles.append(tile.convert("RGB").resize((222, 162)))
        print("ok", slug, flush=True)

    cols = 8
    rows = (len(tiles) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * 222, max(rows, 1) * 162), "black")
    for i, t in enumerate(tiles):
        sheet.paste(t, ((i % cols) * 222, (i // cols) * 162))
    sheet.save(REVIEW)


if __name__ == "__main__":
    main()
