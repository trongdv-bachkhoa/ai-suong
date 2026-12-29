"""Biểu tượng vũ khí 16x16 của các thời đại sau. Chạy: python3 tools/era/icons.py rồi python3 tools/slice_assets.py --pack-only"""
from pathlib import Path
from PIL import Image, ImageDraw
OUT = Path(__file__).resolve().parents[2] / 'assets/sliced'
S, D, B, W, G = '#b8c4d8', '#5a6478', '#7a4a24', '#ffffff', '#f0c040'

def gun(body, trim, glow=None, scope=False, long=True):
    a = [('l', (3, 12, 13 if long else 11, 3), body, 2), ('l', (4, 13, 6, 10), trim, 3), ('l', (7, 10, 9, 12), trim, 1)]
    if scope: a.append(('l', (6, 6, 9, 3), D, 2))
    if glow: a += [('p', (13, 2), glow), ('p', (14, 2), glow), ('p', (13, 3), W), ('l', (7, 8, 11, 4), glow, 1)]
    return a
def blade(edge, core, hilt, w=2): return [('l', (5, 10, 13, 2), edge, w + 1), ('l', (6, 9, 13, 2), core, 1), ('l', (3, 8, 7, 12), hilt, 1), ('l', (2, 13, 4, 11), hilt, 2)]
def pole(edge, core, shaft): return [('l', (2, 13, 10, 5), shaft, 1), ('g', [(9, 3), (14, 1), (12, 6), (9, 7)], edge), ('l', (10, 5, 13, 2), core, 1)]
def orb(a, b, c): return [('e', (3, 3, 12, 12), a), ('e', (5, 5, 10, 10), b), ('e', (6, 5, 8, 7), c)]

ICONS = {
    'saber': blade(S, W, G), 'tacblade': blade(D, S, '#a02020'), 'beam': blade('#30c8f0', W, D), 'star': blade('#ffd860', W, '#8a5af0', 3),
    'katana': blade(S, W, '#c02030', 1), 'mono': blade(D, '#ff5a5a', '#202028', 1), 'neon': blade('#ff3aa8', W, '#202038', 1), 'oni': blade('#ff3030', '#ffd0a0', G, 2),
    'musket': gun(S, B), 'sniper': gun('#3c4a34', '#5a6a48', scope=True), 'rail': gun('#c8d8e8', D, '#5affc8', scope=True), 'starbow': [('a', (2, 1, 14, 14), 290, 70, G, 2), ('l', (8, 1, 8, 14), W, 1), ('l', (3, 8, 12, 8), '#5affc8', 1), ('p', (13, 8), W)],
    'flask': [('g', [(6, 2), (9, 2), (9, 6), (12, 12), (3, 12), (6, 6)], '#c8e0f0'), ('g', [(5, 9), (10, 9), (12, 12), (3, 12)], '#ff7a2a'), ('p', (7, 10), '#ffe08a')],
    'flame': [('g', [(8, 1), (12, 7), (11, 13), (4, 13), (3, 8), (6, 6)], '#ff5a1a'), ('g', [(8, 6), (10, 10), (9, 13), (6, 13), (5, 10)], '#ffd84a')],
    'chip': [('r', (4, 4, 11, 11), '#1a5a6a'), ('r', (6, 6, 9, 9), '#3ae8ff')] + [('p', q, G) for i in (5, 8, 10) for q in ((i, 2), (i, 13), (2, i), (13, i))],
    'hole': [('e', (1, 5, 14, 10), '#ff9a3a'), ('e', (4, 3, 11, 12), '#c88aff'), ('e', (5, 4, 10, 11), '#08040c')],
    'lamp': [('r', (5, 5, 10, 12), G), ('r', (6, 6, 9, 11), '#fff6c8'), ('a', (5, 1, 10, 7), 180, 360, D, 1)], 'syringe': [('l', (3, 12, 6, 9), S, 1), ('l', (6, 9, 11, 4), '#e8f4ff', 4), ('l', (7, 8, 9, 6), '#ff4a5a', 2), ('l', (11, 4, 13, 2), D, 1)],
    'nano': orb('#1a8a6a', '#5affc8', W), 'sun': orb('#ff9a3a', '#ffe08a', W),
    'pike': pole(S, W, B), 'bikelance': pole('#e04a3a', '#ffb08a', D), 'beamlance': pole('#4aa8ff', W, S), 'dragonlance': pole('#ff6ad8', W, G),
    'handcannon': [('l', (3, 11, 12, 5), D, 5), ('e', (10, 2, 14, 7), '#20242e'), ('l', (3, 13, 5, 11), B, 3)], 'minigun': [('l', (4, 9, 13, 4), S, 1), ('l', (4, 11, 13, 6), D, 1), ('l', (5, 12, 14, 7), S, 1), ('r', (2, 9, 6, 13), '#4a5a34')],
    'fist': [('r', (5, 4, 12, 10), '#e8a020'), ('r', (6, 5, 8, 9), '#ffd84a'), ('r', (2, 6, 4, 9), D), ('p', (1, 7), '#ff6a2a'), ('p', (0, 8), '#ffd84a')], 'moon': [('l', (3, 13, 9, 7), B, 2), ('e', (6, 1, 14, 9), '#d8d0c0'), ('p', (9, 3), '#a09888'), ('p', (11, 6), '#a09888')],
    'cannon': [('l', (3, 12, 12, 4), '#5a6a3c', 5), ('e', (10, 1, 14, 6), '#20242e'), ('e', (2, 9, 6, 14), D)], 'rifle': gun('#4a5058', '#30343c', long=False), 'eye': orb('#5a0a14', '#ff2a4a', W), 'void': blade('#ff2a4a', '#ffd0d8', '#202028', 2), 'drone': [('r', (5, 6, 10, 10), S), ('p', (7, 8), '#ff2a4a'), ('p', (8, 8), '#ff2a4a'), ('l', (1, 4, 5, 4), D, 1), ('l', (10, 4, 14, 4), D, 1), ('l', (4, 5, 5, 6), D, 1), ('l', (11, 5, 10, 6), D, 1)],
}
for name, ops in ICONS.items():
    im = Image.new('RGBA', (16, 16)); d = ImageDraw.Draw(im); d.fontmode = '1'
    for op in ops:
        k, q = op[0], op[1]
        if k == 'l': d.line(q, op[2], op[3])
        elif k == 'p': d.point(q, op[2])
        elif k == 'g': d.polygon(q, op[2])
        elif k == 'e': d.ellipse(q, op[2])
        elif k == 'r': d.rectangle(q, op[2])
        elif k == 'a': d.arc(q, op[2], op[3], op[4], op[5])
    o = Image.new('RGBA', (16, 16)); px, qx = im.load(), o.load()
    for y in range(16):
        for x in range(16):
            if px[x, y][3]: qx[x, y] = px[x, y]
            elif any(0 <= x + a < 16 and 0 <= y + b < 16 and px[x + a, y + b][3] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))): qx[x, y] = (16, 14, 26, 255)
    o.save(OUT / f'icon_era_{name}_0.png')
print(len(ICONS), 'biểu tượng')
