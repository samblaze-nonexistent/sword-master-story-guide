"""
Run process.py for every hero listed in videos.txt, then update-index.py.

Usage (from the project root):
  python tools/hero-media/rebuild.py <BlueStacks video folder> [--sprite-only] [slug ...]

  --sprite-only  only rebuild the animations
  slug ...       only these heroes (default: all)
"""

import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))

args = sys.argv[1:]
if not args:
    sys.exit(__doc__)
folder = args.pop(0)
extra = ["--sprite-only"] if "--sprite-only" in args else []
only = {a for a in args if not a.startswith("--")}

for line in open(os.path.join(HERE, "videos.txt"), encoding="utf-8"):
    line = line.strip()
    if not line or line.startswith("#"):
        continue
    name, slug, *opts = line.split()
    if only and slug not in only:
        continue
    video = os.path.join(folder, f"Recording-{name}.mp4")
    subprocess.run([sys.executable, os.path.join(HERE, "process.py"), video, slug, *opts, *extra], check=True)

subprocess.run([sys.executable, os.path.join(HERE, "update-index.py")], check=True)
