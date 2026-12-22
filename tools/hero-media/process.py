"""
Hero media from a BlueStacks recording of the in-game "Skin" screen.

For each video it makes:
  public/images/sprites/<slug>.webp      looping animated skin card
                                         (pixel sprite + card background,
                                         plain rectangle: the rounded
                                         corners and the gold rim are drawn
                                         by CSS so they stay smooth)
  public/images/backgrounds/<slug>.webp  head + upper body of the big
                                         artwork, for the hero page header
  tools/hero-media/review/<slug>.png     contact sheet to check the result

Usage (from the project root):
  python tools/hero-media/process.py <video.mp4> <slug> [--range A,B] [--frame N] [--bg-box x0,y0,x1,y1] [--sprite-only]

  slug      hero name in lowercase, as used in public/js/heroIcons.js
  --range   only use frames A to B (inclusive), when the video also shows
            other screens than the Skin tab
  --frame   force the frame used for the background (index in the whole
            video; default: the most
            "typical" frame, which avoids blinks)
  --bg-box  background crop in 1280x720 coordinates
            (default 380,115,900,495, tuned on Nike)
  --sprite-only  only rebuild the animation, keep the background as is

tools/hero-media/videos.txt lists the options used for every hero.

Recordings must show the Skin tab with the default skin selected, like
the Nike one. Coordinates are measured on a 1280x720 recording and scaled
for other 16:9 sizes.

Needs: opencv-python, numpy, pillow.
"""

import argparse
import os
import sys

import cv2
import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))

# Skin card on the right of the screen (1280x720 reference).
CARD = (1020, 242, 1140, 502)
# Cut this many pixels off every edge: the game's own (pixelated) curves
# and gold rim end up outside the image, under the smooth CSS rim.
CARD_INSET = 3

BG_BOX = (380, 115, 900, 495)



def read_frames(path):
    video = cv2.VideoCapture(path)
    frames = []
    while True:
        ok, frame = video.read()
        if not ok:
            break
        frames.append(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
    fps = video.get(cv2.CAP_PROP_FPS) or 30
    if not frames:
        sys.exit(f"No frames read from {path}")
    return np.array(frames), fps


def scale_box(box, width):
    k = width / 1280
    return tuple(int(round(v * k)) for v in box)


def find_loop(frames, fps):
    """Shortest period (in frames) where the animation repeats, and the
    start frame whose loop closes best."""
    n = len(frames)
    best = None
    for lag in range(int(fps * 0.4), min(n - 1, int(fps * 3)) + 1):
        diffs = [np.abs(frames[i] - frames[i + lag]).mean() for i in range(0, n - lag, 3)]
        score = float(np.mean(diffs))
        if best is None or score < best[1] - 0.5:
            best = (lag, score)
    lag = best[0]
    start = min(range(n - lag), key=lambda s: np.abs(frames[s] - frames[s + lag]).mean())
    return lag, start


def make_sprite(frames, fps, out_path):
    card = (CARD[0] + CARD_INSET, CARD[1] + CARD_INSET, CARD[2] - CARD_INSET, CARD[3] - CARD_INSET)
    x0, y0, x1, y1 = scale_box(card, frames.shape[2])
    crops = frames[:, y0:y1, x0:x1].astype(float)
    lag, start = find_loop(crops, fps)
    out = [Image.fromarray(f.astype(np.uint8)) for f in crops[start:start + lag]]
    if frames.shape[2] != 1280:
        size = (card[2] - card[0], card[3] - card[1])
        out = [im.resize(size, Image.LANCZOS) for im in out]
    out[0].save(out_path, save_all=True, append_images=out[1:],
                duration=int(round(1000 / fps)), loop=0, lossless=True)
    return out, lag, start


def make_background(frames, bg_box, frame_index, out_path):
    x0, y0, x1, y1 = scale_box(bg_box, frames.shape[2])
    region = frames[:, y0:y1, x0:x1].astype(np.float32)
    if frame_index is None:
        # Most typical frame: closest to the per-pixel median. Blinks are
        # short, so they are far from the median and never picked.
        median = np.median(region, axis=0)
        frame_index = int(np.argmin([np.abs(r - median).mean() for r in region]))
    im = Image.fromarray(frames[frame_index, y0:y1, x0:x1])
    if frames.shape[2] != 1280:
        im = im.resize((bg_box[2] - bg_box[0], bg_box[3] - bg_box[1]), Image.LANCZOS)
    im.save(out_path, quality=88)
    return im, frame_index


def review_sheet(sprite_frames, background, out_path):
    s = sprite_frames[0]
    sw, sh = s.width * 2, s.height * 2
    bw = int(background.width * sh / background.height)
    sheet = Image.new("RGB", (sw * 2 + bw + 30, sh), (17, 17, 30))
    for i, f in enumerate((sprite_frames[0], sprite_frames[len(sprite_frames) // 2])):
        sheet.paste(f.resize((sw, sh), Image.NEAREST), (i * (sw + 10), 0))
    sheet.paste(background.resize((bw, sh)), (sw * 2 + 30, 0))
    sheet.save(out_path)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("video")
    p.add_argument("slug")
    p.add_argument("--range", type=lambda s: tuple(int(v) for v in s.split(",")))
    p.add_argument("--frame", type=int)
    p.add_argument("--bg-box", type=lambda s: tuple(int(v) for v in s.split(",")), default=BG_BOX)
    p.add_argument("--sprite-only", action="store_true")
    a = p.parse_args()

    frames, fps = read_frames(a.video)
    first = 0
    if a.range:
        first = a.range[0]
        frames = frames[a.range[0]:a.range[1] + 1]
    k = frames.shape[2] / 1280
    frame = a.frame - first if a.frame is not None else None

    paths = {
        "sprite": os.path.join(ROOT, "public", "images", "sprites", a.slug + ".webp"),
        "background": os.path.join(ROOT, "public", "images", "backgrounds", a.slug + ".webp"),
        "review": os.path.join(ROOT, "tools", "hero-media", "review", a.slug + ".png"),
    }
    for path in paths.values():
        os.makedirs(os.path.dirname(path), exist_ok=True)

    sprite, lag, start = make_sprite(frames, fps, paths["sprite"])
    if a.sprite_only:
        print(f"{a.slug}: loop {lag} frames from {start + first} (sprite only)")
        return
    background, frame_index = make_background(frames, a.bg_box, frame, paths["background"])
    review_sheet(sprite, background, paths["review"])

    print(f"{a.slug}: {frames.shape[2]}x{frames.shape[1]}, {len(frames)} frames, "
          f"loop {lag} frames from {start + first}, background frame {frame_index + first}")


if __name__ == "__main__":
    main()
