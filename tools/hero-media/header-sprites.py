"""
Animated skin card of the hero page header (left of the name), rebuilt
from the game files instead of video recordings: the in-game card
background with the hero's idle animation (default skin) centred on it.

Needs a game extraction (game-extract/, see skin-animations.py):
  animations/tk2d/Heroes/<library>/stand.webp   idle animation
  animations/tk2d/_index.csv                    its origin point
  card/card_background_rect.png                 card background (build_card.py)

Writes:
  public/images/sprites/<hero>.webp   424 x 460, looping (the gold rim and
                                      rounded corners are drawn by CSS)
  public/js/heroIcons.js              HERO_SPRITES rewritten

Same proportions and character size as the former recorded cards: the
sprite is drawn 2x (sharp pixels) on a 424 x 460 card, shown 200 px high.
The card is twice as wide as the in-game one so weapons, capes and wings
fit. Horizontally the character is centred on its feet, shifted only as
much as needed to keep everything it draws inside the card; vertically
everything it draws is centred, with the feet at most 12 px above the
bottom.

Usage (from the project root):
  python tools/hero-media/header-sprites.py [path/to/game-extract] [hero ...]
"""

import importlib.util
import os
import re
import sys

import numpy as np
from PIL import Image, ImageSequence

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("skin_animations", os.path.join(HERE, "skin-animations.py"))
SA = importlib.util.module_from_spec(spec)
spec.loader.exec_module(SA)

ROOT = SA.ROOT
OUT = os.path.join(ROOT, "public", "images", "sprites")
ICONS = os.path.join(ROOT, "public", "js", "heroIcons.js")

W, H = 424, 460
SPRITE_SCALE = 2
FEET_MAX = H - 12            # lowest the feet may go (keeps the shadow inside)
MARGIN = 6                   # px kept free on the left and right edges


def file_name(hero):
    return re.sub(r"[^a-z0-9]+", "-", hero).strip("-")


def build(stand, origin, feet, background, dst):
    frames, durations = [], []
    for frame in ImageSequence.Iterator(Image.open(stand)):
        frames.append(frame.convert("RGBA"))
        durations.append(frame.info.get("duration", 100))

    feet_x, feet_y = origin[0] + feet[0], origin[1] + feet[1]

    # Everything the idle animation draws, over all frames.
    alpha = np.zeros(frames[0].size[::-1], bool)
    for f in frames:
        alpha |= np.asarray(f)[..., 3] > 8
    ys, xs = np.nonzero(alpha)
    left, right, top = xs.min(), xs.max() + 1, ys.min()
    bottom = max(ys.max() + 1, feet_y)

    # Horizontally: centre the character (its feet), then shift just enough
    # to keep a weapon, cape or wing that sticks out to one side inside the
    # card (when everything fits).
    x = W / 2 - feet_x * SPRITE_SCALE
    l, r = x + left * SPRITE_SCALE, x + right * SPRITE_SCALE
    if r - l <= W - 2 * MARGIN:
        x += max(0, MARGIN - l) - max(0, r - (W - MARGIN))
    x = round(x)
    # Vertically: centre it too, but never with the feet below FEET_MAX.
    y = round(H / 2 - (top + bottom) / 2 * SPRITE_SCALE)
    y = min(y, round(FEET_MAX - feet_y * SPRITE_SCALE))

    out = []
    for f in frames:
        big = f.resize((f.width * SPRITE_SCALE, f.height * SPRITE_SCALE), Image.NEAREST)
        layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        layer.paste(big.crop((-x, -y, -x + W, -y + H)), (0, 0))
        card = Image.alpha_composite(background, layer)
        out.append(card.convert("RGB"))
    out[0].save(dst, "WEBP", save_all=True, append_images=out[1:], duration=durations,
                loop=0, lossless=True, method=6)


def rewrite_index(files):
    src = open(ICONS, encoding="utf8").read()
    body = ",\n".join(f'    "{key}": "images/sprites/{f}"' for key, f in sorted(files.items()))
    new, n = re.subn(r"(const HERO_SPRITES = \{\n).*?(\n\};)", lambda m: m.group(1) + body + m.group(2),
                     src, count=1, flags=re.S)
    if n != 1:
        raise SystemExit("HERO_SPRITES not found in heroIcons.js")
    open(ICONS, "w", encoding="utf8").write(new)


def main():
    args = sys.argv[1:]
    extract = os.path.abspath(args.pop(0)) if args and os.path.isdir(args[0]) else \
        os.path.join(os.path.expanduser("~"), "Documents", "game-extract")
    only = {a.lower() for a in args}
    tk2d = os.path.join(extract, "animations", "tk2d")

    import csv
    origins = {}
    for row in csv.DictReader(open(os.path.join(tk2d, "_index.csv"), encoding="utf8")):
        if row["group"] == "Heroes" and row.get("origin_x"):
            origins.setdefault(row["library"], {})[row["clip"]] = (int(row["origin_x"]), int(row["origin_y"]))
    mapping = SA.libraries_by_hero(sorted(origins), SA.hero_names())

    background = Image.open(os.path.join(extract, "card", "card_background_rect.png")).convert("RGBA") \
        .resize((W, H), Image.LANCZOS)

    os.makedirs(OUT, exist_ok=True)
    for hero, skins in sorted(mapping.items()):
        if only and hero not in only:
            continue
        lib = next(lib for skin, lib in skins if skin == "Default") if any(s == "Default" for s, _ in skins) \
            else skins[0][1]
        lib_dir = os.path.join(tk2d, "Heroes", lib)
        if "stand.webp" not in origins[lib]:
            print("no idle animation:", hero, lib)
            continue
        feet = SA.feet_offset(lib_dir, origins[lib])
        build(os.path.join(lib_dir, "stand.webp"), origins[lib]["stand.webp"], feet, background,
              os.path.join(OUT, file_name(hero) + ".webp"))
        print(hero, lib, flush=True)

    # Index every sprite in the folder (heroes from older recordings included).
    files = {f[:-5].replace("-", " "): f for f in os.listdir(OUT) if f.endswith(".webp")}
    rewrite_index(files)
    print(len(files), "sprites indexed")


if __name__ == "__main__":
    main()
