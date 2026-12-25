#!/usr/bin/env python3
"""Đóng gói phông bitmap Terminus (SIL OFL 1.1) thành ảnh glyph trắng cho Canvas.

Chỉ cần chạy lại khi muốn đổi phông hoặc thêm ký tự:
    python3 tools/build_font.py /duong/dan/ter-u12n_unicode.pcf.gz /duong/dan/ter-u12b_unicode.pcf.gz
Terminus thiếu dấu hỏi và chữ ơ, ư nên mọi chữ có dấu tiếng Việt được ghép từ chữ gốc + dấu vẽ tay.
Ô glyph cao 15px: 3px trên cùng dành cho dấu, phần chữ còn lại đúng 12px như phông gốc.
"""
import json
import sys
import unicodedata
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
VIET = "àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ"
CHARS = "".join(chr(c) for c in range(32, 127)) + VIET + VIET.upper() + "×→←↑↓▲▼►◄…–■·"
CELL_W, FONT_H, HEAD, COLS = 6, 12, 3, 32
CELL_H = FONT_H + HEAD

CIRC, BREVE = ["..#..", ".#.#."], [".#.#.", "..#.."]
TONE = {
    "\u0300": [".#...", "..#.."],           # huyền
    "\u0301": ["...#.", "..#.."],           # sắc
    "\u0309": ["..#..", "...#.", "..#.."],  # hỏi
    "\u0303": [".#..#", "#.##."],           # ngã
}


def stamp(px, rows, x, y):
    for j, row in enumerate(rows):
        for i, c in enumerate(row):
            if c == "#" and 0 <= x + i < CELL_W and 0 <= y + j < CELL_H:
                px[x + i, y + j] = 1


def glyph_for(ch, font):
    parts = unicodedata.normalize("NFD", ch)
    base, marks = parts[0], parts[1:]
    img = Image.new("1", (CELL_W, CELL_H), 0)
    draw = ImageDraw.Draw(img)
    draw.fontmode = "1"
    draw.text((0, HEAD), base, font=font, fill=1)
    if not marks:
        return img
    px = img.load()
    if base == "i" and marks != "\u0323":  # bỏ dấu chấm trước khi đặt dấu thanh
        draw.rectangle((0, 0, CELL_W, HEAD + 3), fill=0)
    left, top, right, bottom = img.getbbox()
    shape = CIRC if "\u0302" in marks else BREVE if "\u0306" in marks else None
    if "\u031b" in marks:
        px[CELL_W - 1, top] = px[CELL_W - 1, top - 1] = 1
        px[CELL_W - 2, top] = 1
    if shape:
        stamp(px, shape, 0, top - 3)
    if "\u0323" in marks:
        px[2, min(CELL_H - 1, bottom + 1)] = 1
    for mark, rows in TONE.items():
        if mark not in marks:
            continue
        if not shape:
            stamp(px, rows, 0, max(0, top - 1 - len(rows)))
        elif top >= 6:
            stamp(px, rows, 1, top - 4 - len(rows) + 1)
        else:  # chữ hoa không đủ chỗ xếp chồng: đặt dấu thanh lệch phải
            stamp(px, rows, 2, 0)
    return img


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    rows = -(-len(CHARS) // COLS)
    out = Image.new("LA", (COLS * CELL_W, rows * CELL_H * 2), (255, 0))
    for block, path in enumerate(sys.argv[1:]):
        font = ImageFont.truetype(path, FONT_H)
        for i, ch in enumerate(CHARS):
            glyph = glyph_for(ch, font)
            if ch != " " and not glyph.getbbox():
                print("Thiếu ký tự:", repr(ch))
            x, y = i % COLS * CELL_W, (i // COLS + block * rows) * CELL_H
            out.paste((255, 255), (x, y), glyph)
    (ROOT / "assets/font").mkdir(parents=True, exist_ok=True)
    out.save(ROOT / "assets/font/pixelviet.png")
    (ROOT / "assets/font/pixelviet.json").write_text(json.dumps(
        {"chars": CHARS, "w": CELL_W, "h": CELL_H, "head": HEAD, "cols": COLS, "rows": rows}, ensure_ascii=False))
    print(f"{len(CHARS)} ký tự x 2 kiểu -> assets/font/pixelviet.png")


if __name__ == "__main__":
    main()
