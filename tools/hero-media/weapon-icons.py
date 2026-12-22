"""
Replace the weapon images of the site (public/images/weapons/<id>.png) by the
game's weapon artworks (Texture/UI/Weapon_B in the extract, see
game-extract/extract_images.py).

The game's internal names differ from the English ones (Khryselakatos is
"Crisell", Phoenix's Staff is "YuiSword"...): GAME_NAMES maps the site's
weapon id to the game file. The pairs were found by comparing the images.

Each image is trimmed, centred and saved as a SIZE x SIZE PNG, with the same
file name, so the weapon data does not change.

Usage: python -P tools/hero-media/weapon-icons.py [extract path]
"""

import os
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
EXTRACT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.dirname(ROOT)), "game-extract")
SRC = os.path.join(EXTRACT, "images", "Texture", "UI", "Weapon_B")
DST = os.path.join(ROOT, "public", "images", "weapons")
SIZE = 320
MARGIN = 0.04

GAME_NAMES = {
    "abyssus": "Abyssus",
    "achilles-shield": "WarriorShield",
    "aegis": "Aegis",
    "ancient-guardian": "Ancient",
    "ancient-katana": "AncientKatana",
    "arbitrage": "Arbitrage",
    "ardvar": "Ardvar",
    "black-wave": "BlackWave",
    "blizzard-bow": "BlizzardBow",
    "blood-lust": "BloodLust",
    "caladbolg": "Caladbolg",
    "carnwennan": "Carnwennan",
    "chaos-blade": "ChaosBlade",
    "cherry-blossom-oath": "SeaSword",
    "corrupted-fangs": "DecayTooth",
    "crimson-oath": "RedBow",
    "daitoren-shotoren-kenmyoren": "HaruSword",
    "dark-photon-cannon": "DarkPhotonCannon",
    "dark-sphere": "DarkSphere",
    "deadly-and-buster": "DedleyBuster",
    "demon-sword": "EvilSword",
    "demons-book": "DemonBook",
    "dragon-blade": "DragonBlade",
    "dragon-breath": "DragonBreath",
    "dual-blades": "DualBlade",
    "durendal": "Durendal",
    "efreets-sword": "EfreetSword",
    "elaims-sword": "Elam",
    "endymions-eternal-sleep": "Endymion",
    "false-omphalos-stone": "RheaSword",
    "flame-no-7": "FlameNoSeven",
    "galatine": "Galatine",
    "ganjiang-and-moye": "GanjangMakya",
    "golden-chains-of-dawn": "EosSword",
    "gungnir": "OdinGungnir",
    "heavenly-moonlight-sphere": "TheiaSword",
    "holy-sword-estia": "HolySword",
    "iokheira": "Eokeira",
    "keraunos-and-astrape": "Keraunos",
    "kestos-himas": "Kestos",
    "khryselakatos": "Crisell",
    "kibisis": "Kibisis",
    "lanterns-of-the-underworld-tartarus": "HadesLamp",
    "manuscript-of-abundance": "AbundanceBook",
    "muramasa": "Muramasa",
    "necronomicon": "Necronomicon",
    "nereids-trident": "NereidThree",
    "phoenixs-staff": "YuiSword",
    "poison-blade": "PoisonBlade",
    "pure-white-parasol": "PureWhiteParasol",
    "rhinotoros": "Renotoros",
    "stormbringer": "Stormbringer",
    "thousand-year-foxfire": "FoxFire",
    "totsuka-sword": "TotsukaSword",
    "triaina": "Triaina",
    "verdant-jade": "VerdantJade",
}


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
    for site, game in GAME_NAMES.items():
        icon(os.path.join(SRC, game + ".png")).save(os.path.join(DST, site + ".png"), optimize=True)
    print(len(GAME_NAMES), "weapon images written to", DST)


if __name__ == "__main__":
    main()
