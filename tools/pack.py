#!/usr/bin/env python3
"""Đóng gói assets/sliced/*.png thành assets/atlas.png và assets/manifest.json.

    pip install pillow
    python3 tools/pack.py
"""
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets/sliced"


def natural(path):
    stem, _, i = path.stem.rpartition("_")
    return stem, int(i)


def pack(width=2048):
    files = sorted(OUT.glob("*.png"), key=natural)
    images, trims = {}, {}
    for f in files:
        im = Image.open(f).convert("RGBA")
        if f.stem.startswith("battle_"):   # bỏ phần trống quanh nhân vật, ghi lại chỗ đặt trong khung gốc
            x0, y0, x1, y1 = im.getbbox()
            trims[f] = {"ox": x0, "oy": y0, "fw": im.width, "fh": im.height}
            im = im.crop((x0, y0, x1, y1))
        images[f] = im
    # Xếp kệ: ảnh cao trước, trái sang phải
    x = y = shelf = 0
    spots = {}
    for f in sorted(files, key=lambda f: (-images[f].height, natural(f))):
        im = images[f]
        if x + im.width > width:
            x, y, shelf = 0, y + shelf + 1, 0
        spots[f] = (x, y)
        x, shelf = x + im.width + 1, max(shelf, im.height)
    atlas = Image.new("RGBA", (width, y + shelf))
    sprites, groups = {}, {}
    for f in files:
        im, (px, py) = images[f], spots[f]
        atlas.paste(im, (px, py))
        sprites[f.stem] = {"path": f"assets/sliced/{f.name}", "x": px, "y": py, "w": im.width, "h": im.height, **trims.get(f, {})}
        groups.setdefault(natural(f)[0], []).append(f.stem)
    atlas.save(ROOT / "assets/atlas.png")
    head = {"atlas": "assets/atlas.png", "pivot": "bottom-center", "groups": groups}
    text = json.dumps(head, ensure_ascii=False, indent=1)[:-2] + ',\n "sprites": {\n'
    text += ",\n".join(f"  {json.dumps(k)}: {json.dumps(v)}" for k, v in sprites.items()) + "\n }\n}\n"
    (ROOT / "assets/manifest.json").write_text(text, encoding="utf-8")
    print(f"{len(files)} ảnh, {len(groups)} nhóm, atlas {atlas.size[0]}x{atlas.size[1]}")


if __name__ == "__main__":
    pack()
