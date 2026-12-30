"""Năm trùm khổng lồ của năm thời đại và Kẻ Dệt Giờ (6), vẽ bằng mã, cùng bút với tools/divine.py. Ra assets/era/titan1.png tới titan6.png.

    python3 tools/titans.py [số thời đại]

Mỗi tấm hai hàng. Hàng bản đồ, 8 ô 240x160: thân hai nhịp, thân lộ lõi hai nhịp, tay trái, tay phải, tay trái giơ, tay phải giơ.
Hàng giao tranh, 6 ô 240x196: đủ tay hai nhịp rồi vung tay, gãy hết tay hai nhịp rồi trúng đòn.
"""
import sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np
from PIL import Image

import divine
import pets
from divine import GOLD, INK, NEON, STEEL, WHITE, mix

OUT = Path(__file__).resolve().parent.parent / "assets/era"
W, HM, HB = 240, 160, 196
SS = divine.SS
PINK, CYAN, EMBER = (255, 90, 190), (120, 230, 255), (255, 150, 50)


class Pen(divine.Pen):
    """side = -1 thì vẽ soi gương: tay phải dùng chung nét với tay trái."""

    def __init__(self, k, h, star=False):
        divine.W, divine.H = W, h
        super().__init__(k, star)
        self.h, self.side = h, 1

    def pt(self, x, y):
        return ((W / 2 + x * self.side * self.k) * SS, (self.h - 6 - y * self.k) * SS)

    def rock(self, x, y, rx, ry, col, seed=0, n=9, **o):
        """Khối đá nhiều cạnh."""
        r = np.random.RandomState(seed)
        a = np.linspace(0, 2 * np.pi, n, endpoint=False) + r.uniform(-.16, .16, n)
        q = r.uniform(.88, 1.1, n)
        self.poly([(x + np.cos(t) * rx * s, y + np.sin(t) * ry * s) for t, s in zip(a, q)], col, **o)

    def glow(self, x, y, r, col):
        self.oval(x, y, r * 1.35, r * 1.35, mix(col, INK, .55), line=False, flat=True)
        self.oval(x, y, r, r, col, line=False, flat=True)
        self.oval(x - r * .15, y + r * .15, r * .55, r * .55, mix(col, WHITE, .75), line=False, flat=True)

    def line(self, pts, w, col):
        for a, b in zip(pts, pts[1:]):
            d = np.hypot(b[0] - a[0], b[1] - a[1]) or 1
            nx, ny = -(b[1] - a[1]) / d * w / 2, (b[0] - a[0]) / d * w / 2
            self.poly([(a[0] + nx, a[1] + ny), (b[0] + nx, b[1] + ny), (b[0] - nx, b[1] - ny), (a[0] - nx, a[1] - ny)], col, line=False, flat=True)

    def box(self, x0, y0, x1, y1, col, cut=0, **o):
        c = cut
        self.poly([(x0 + c, y0), (x1 - c, y0), (x1, y0 + c), (x1, y1 - c), (x1 - c, y1), (x0 + c, y1), (x0, y1 - c), (x0, y0 + c)], col, **o)


def teeth(p, x0, x1, y, n, L, r, col=WHITE, up=False):
    for i in range(n):
        x = x0 + (x1 - x0) * (i + .5) / n
        p.spike(x, y, x, y + (L if up else -L), r, col, line=False, flat=True)


def both(p, f):
    for s in (1, -1):
        p.side = s
        f(s)
    p.side = 1


# ------------------------------------------------------------ 1. Thạch Nhân giữ núi
ROCK, MOSS, RUNE = (142, 134, 130), (104, 142, 70), (255, 196, 70)


def golem(p, b, opened):
    lift = b * 2
    both(p, lambda s: (p.rock(-26, 14, 20, 17, mix(ROCK, INK, .2), 3), p.rock(-30, 6, 23, 9, mix(ROCK, INK, .08), 4)))
    p.rock(0, 38 + lift, 42, 22, mix(ROCK, INK, .16), 5, 10)
    both(p, lambda s: (p.rock(-47, 100 + lift, 27, 24, ROCK, 6), p.rock(-52, 116 + lift, 20, 9, MOSS, 7), p.spike(-40, 116 + lift, -48, 141 + lift, 8, mix(ROCK, INK, .1)), p.spike(-58, 112 + lift, -74, 132 + lift, 7, mix(ROCK, INK, .2))))
    p.poly([(-52, 108 + lift), (52, 108 + lift), (40, 40 + lift), (18, 30 + lift), (-18, 30 + lift), (-40, 40 + lift)], ROCK)
    both(p, lambda s: (p.poly([(-46, 104 + lift), (-8, 102 + lift), (-14, 82 + lift), (-42, 78 + lift)], mix(ROCK, WHITE, .16)), p.poly([(-38, 60 + lift), (-20, 58 + lift), (-18, 42 + lift), (-32, 44 + lift)], mix(ROCK, WHITE, .06))))
    for x, y in ((-34, 108), (20, 108), (38, 106)):
        p.rock(x, y + lift, 13, 5, MOSS, x + 60, 8)
        for j in range(3):
            p.curve([(x - 6 + j * 5, y + lift), (x - 7 + j * 5, y - 9 - j * 3 + lift)], 2.4, 1, mix(MOSS, INK, .15), line=False)
    if opened:
        p.poly([(-24, 88 + lift), (4, 94 + lift), (26, 84 + lift), (23, 54 + lift), (2, 46 + lift), (-22, 56 + lift)], (52, 34, 40))
        p.glow(0, 70 + lift, 15 + b * 1.5, EMBER)
        for a in range(0, 360, 45):
            t = np.radians(a)
            p.line([(np.cos(t) * 19, 70 + lift + np.sin(t) * 16), (np.cos(t) * 34, 70 + lift + np.sin(t) * 26)], 2.6, RUNE)
    else:
        p.poly([(-20, 86 + lift), (20, 86 + lift), (24, 66 + lift), (0, 46 + lift), (-24, 66 + lift)], mix(ROCK, (90, 80, 120), .45))
        p.line([(-10, 78 + lift), (0, 58 + lift), (10, 78 + lift), (-10, 78 + lift)], 3, RUNE)
        p.line([(0, 82 + lift), (0, 54 + lift)], 2.4, RUNE)
    # đầu
    y = 122 + lift
    p.rock(0, y, 27, 22, mix(ROCK, WHITE, .08), 11, 10)
    both(p, lambda s: p.spike(-18, y + 13, -34, y + 34, 7, mix(ROCK, INK, .12)))
    p.poly([(-24, y + 11), (0, y + 5), (24, y + 11), (22, y + 21), (-22, y + 21)], mix(ROCK, INK, .16))
    p.rock(0, y + 21, 17, 5, MOSS, 12, 9)
    both(p, lambda s: (p.poly([(-20, y + 8), (-5, y + 2), (-7, y - 5), (-18, y - 1)], INK, line=False, flat=True), p.poly([(-18, y + 5), (-7, y + 1), (-8, y - 3), (-16, y)], RUNE if not opened else (255, 90, 50), line=False, flat=True)))
    p.poly([(-16, y - 9), (16, y - 9), (12, y - 20), (-12, y - 20)], (48, 40, 46))
    for i in range(4):
        p.poly([(-13 + i * 7, y - 9), (-8 + i * 7, y - 9), (-9 + i * 7, y - 14), (-12 + i * 7, y - 14)], mix(ROCK, WHITE, .4), line=False, flat=True)


def golem_arm(p, b, up):
    y = 42 if up else 0
    p.rock(-66, 88 + y * .35, 17, 16, mix(ROCK, INK, .14), 21)
    p.rock(-80, 62 + y * .8, 18, 20, ROCK, 22)
    p.rock(-86, 44 + y, 15, 13, mix(ROCK, INK, .12), 23)
    p.rock(-90, 24 + y * 1.6, 27, 23, mix(ROCK, WHITE, .08), 24, 10)
    for i in range(4):
        p.rock(-108 + i * 12.5, 10 + y * 1.6 + abs(i - 1.5) * 1.5, 8, 9, mix(ROCK, INK, .06), 30 + i, 8)
    p.line([(-104, 32 + y * 1.6), (-90, 40 + y * 1.6), (-76, 32 + y * 1.6)], 3, RUNE)
    p.rock(-82, 78 + y * .8, 14, 5, MOSS, 27, 8)


# ------------------------------------------------------------ 2. Hải Quái Vương
SEA, SUCK, FOAM = (46, 116, 134), (246, 190, 160), (214, 246, 250)


def kraken(p, b, opened):
    lift = b * 2
    for i, (x, h) in enumerate(((-40, 26), (-24, 18), (24, 18), (40, 26))):
        s = 1 if x > 0 else -1
        p.curve([(x * .6, 34), (x, 16), (x + s * 16, 6), (x + s * 28, h * .5 + lift)], 17, 5, mix(SEA, INK, .22))
    p.oval(0, 84 + lift, 58, 60, SEA)
    p.poly([(-52, 104 + lift), (-34, 142 + lift), (0, 156 + lift), (34, 142 + lift), (52, 104 + lift)], SEA)
    p.oval(0, 108 + lift, 47, 44, mix(SEA, WHITE, .07), line=False)
    for i, (x, y, r) in enumerate(((-30, 122, 6), (-20, 136, 4), (28, 128, 7), (16, 140, 4), (38, 108, 4), (-41, 104, 4), (2, 146, 3))):
        p.oval(x, y + lift, r, r, mix(SEA, (240, 170, 90), .55), line=False)
    # vương miện là xác thuyền
    wood = (142, 94, 58)
    p.poly([(-38, 138 + lift), (38, 138 + lift), (30, 152 + lift), (-32, 152 + lift)], wood)
    p.line([(-34, 145 + lift), (33, 145 + lift)], 1.6, mix(wood, INK, .4))
    for x, h in ((-22, 172), (0, 184), (22, 170)):
        p.poly([(x - 1.8, 150 + lift), (x + 1.8, 150 + lift), (x + 1.4, h + lift), (x - 1.4, h + lift)], mix(wood, INK, .2))
        p.poly([(x + 2, h - 3 + lift), (x + 17, h - 9 + lift + b * 2), (x + 11, h - 14 + lift), (x + 16, h - 19 + lift - b), (x + 2, h - 18 + lift)], (196, 54, 58))
    for x in (-30, -11, 11, 30):
        p.spike(x, 151 + lift, x, 161 + lift, 3.4, GOLD)
    # mặt
    y = 98 + lift
    both(p, lambda s: (p.poly([(-46, y + 21), (-9, y + 7), (-12, y - 7), (-36, y - 5)], INK), p.poly([(-42, y + 16), (-12, y + 5), (-14, y - 4), (-34, y - 2)], (255, 220, 90) if not opened else (255, 100, 70), line=False, flat=True), p.oval(-24, y + 4, 2.4, 6.4, INK, line=False, flat=True), p.poly([(-50, y + 27), (-6, y + 11), (-8, y + 4), (-48, y + 18)], mix(SEA, INK, .35))))
    if opened:
        p.oval(0, 52 + lift, 33, 28, (92, 22, 48))
        p.glow(0, 52 + lift, 13 + b * 1.5, (255, 90, 110))
        for i in range(12):
            a = np.radians(i * 30 + 15)
            p.spike(np.cos(a) * 33, 52 + lift + np.sin(a) * 28, np.cos(a) * 20, 52 + lift + np.sin(a) * 16, 5, (255, 246, 220))
    else:
        p.oval(0, 56 + lift, 22, 14, mix(SEA, INK, .45))
        p.poly([(-13, 66 + lift), (13, 66 + lift), (0, 42 + lift)], (232, 176, 84))
        p.poly([(-9, 48 + lift), (9, 48 + lift), (0, 58 + lift)], (190, 128, 60))
    for x in (-34, -17, 0, 17, 34):   # tua trước
        p.curve([(x, 40), (x * 1.1, 24), (x * 1.25 + 4, 6 + lift * (x % 2 + .5))], 13, 6, mix(SEA, INK, .1))
        for j in range(3):
            p.oval(x * (1.05 + j * .07) + j, 30 - j * 9, 2.4 - j * .4, 2 - j * .3, SUCK, line=False, flat=True)


def kraken_arm(p, b, up):
    pts = [(-40, 50), (-66, 34), (-98, 40), (-106, 74), (-84, 92), (-70, 76)] if not up else [(-40, 50), (-70, 56), (-92, 88), (-88, 124), (-104, 146), (-114, 128)]
    p.curve(pts, 34, 9, SEA)
    for i, (x, y, nx, ny) in enumerate(p.along(pts, 14)[1:-1]):
        r = 5.4 * (1 - i / 17)
        w = 13 * (1 - i / 15)
        p.oval(x - nx * w * .55, y - ny * w * .55, r, r, SUCK)
        p.oval(x - nx * w * .55, y - ny * w * .55, r * .45, r * .45, mix(SUCK, INK, .5), line=False, flat=True)
    x, y = pts[-1]
    p.spike(x, y, x + (12 if not up else -8), y - 14, 5, GOLD)
    q = p.along(pts, 9)[2]
    p.poly([(q[0] - 9, q[1] + 17), (q[0] + 7, q[1] + 19), (q[0] + 8, q[1] - 17), (q[0] - 8, q[1] - 18)], GOLD)


# ------------------------------------------------------------ 3. Pháo Đài Đi Bộ
IRON, RUST, BRASS = (108, 118, 100), (158, 82, 52), (226, 172, 76)


def fort(p, b, opened):
    lift = b * 1.6
    def leg(s):
        p.box(-52, 26 + lift, -26, 52 + lift, mix(IRON, INK, .3), 5)
        p.poly([(-50, 34), (-30, 34), (-22, 10), (-58, 10)], mix(IRON, INK, .14))
        p.box(-64, 0, -16, 13, mix(IRON, INK, .24), 4)
        for i in range(4):
            p.oval(-57 + i * 11.5, 6, 3.6, 3.6, BRASS, line=False)
    both(p, leg)
    for x, h, r in ((-36, 176, 8), (-19, 164, 6), (20, 168, 7), (37, 180, 8)):   # ống khói
        p.box(x - r, 120 + lift, x + r, h + lift, mix(IRON, INK, .25), 1)
        p.box(x - r - 2.5, h - 5 + lift, x + r + 2.5, h + 2 + lift, BRASS, 1)
        for j in range(2):
            p.oval(x + 5 + j * 7 + b * 3, h + 9 + j * 8 + lift, 7 - j * 2, 6 - j * 2, (112, 106, 112), line=False)
    p.poly([(-62, 122 + lift), (-46, 136 + lift), (46, 136 + lift), (62, 122 + lift), (56, 44 + lift), (34, 32 + lift), (-34, 32 + lift), (-56, 44 + lift)], IRON)
    both(p, lambda s: (p.poly([(-58, 120 + lift), (-34, 128 + lift), (-31, 100 + lift), (-55, 94 + lift)], mix(IRON, WHITE, .14)), p.poly([(-53, 84 + lift), (-34, 88 + lift), (-32, 52 + lift), (-48, 56 + lift)], mix(IRON, RUST, .55)), [p.oval(-54 + i * 7, 116 + lift + i * 2.3, 1.7, 1.7, BRASS, line=False, flat=True) for i in range(4)]))
    # mắt: kính ngắm
    p.box(-30, 104 + lift, 30, 124 + lift, mix(IRON, INK, .4), 5)
    both(p, lambda s: (p.poly([(-27, 120 + lift), (-5, 114 + lift), (-7, 107 + lift), (-24, 109 + lift)], (255, 70, 50), flat=True), p.poly([(-24, 117 + lift), (-10, 113 + lift), (-12, 110 + lift), (-22, 111 + lift)], (255, 214, 140), line=False, flat=True)))
    p.poly([(-9, 140 + lift), (9, 140 + lift), (0, 158 + lift)], (196, 50, 46))   # sao đỏ trên trán
    p.oval(0, 145 + lift, 4, 4, GOLD, line=False, flat=True)
    if opened:   # nắp lò bung ra
        p.box(-30, 42 + lift, 30, 98 + lift, (44, 30, 32), 8)
        p.glow(0, 70 + lift, 19 + b * 2, (255, 120, 40))
        for x in (-22, -11, 11, 22):
            p.flame(x, 46 + lift, x * 1.1, 66 + lift + abs(x) * .5 + b * 4, 8, (255, 90, 30), (255, 220, 110))
        both(p, lambda s: p.poly([(-30, 94 + lift), (-46, 104 + lift), (-49, 46 + lift), (-30, 44 + lift)], RUST))
    else:   # hàm lưới sắt
        p.box(-30, 42 + lift, 30, 98 + lift, RUST, 8)
        p.box(-24, 48 + lift, 24, 92 + lift, (58, 34, 34), 5)
        for i in range(6):
            x = -20 + i * 8
            p.poly([(x - 2, 92 + lift), (x + 2, 92 + lift), (x + 2, 48 + lift), (x - 2, 48 + lift)], mix(IRON, WHITE, .1), line=False)
            if i < 5:
                p.box(x + 2.6, 52 + lift, x + 5.4, 72 + lift + (i + b) % 2 * 7, EMBER, 0, line=False, flat=True)
        both(p, lambda s: (p.oval(-27, 95 + lift, 2.4, 2.4, BRASS, line=False), p.oval(-27, 45 + lift, 2.4, 2.4, BRASS, line=False)))


def fort_arm(p, b, up):
    t = 38 if up else 0
    p.oval(-66, 100, 19, 19, mix(IRON, INK, .16))
    p.oval(-66, 100, 9, 9, BRASS)
    p.poly([(-78, 104), (-56, 90), (-72, 50 + t), (-104, 58 + t)], IRON)
    p.box(-110, 32 + t, -66, 66 + t, mix(IRON, WHITE, .08), 7)
    p.box(-105, 40 + t, -71, 47 + t, (196, 50, 46), 1)
    if up:
        for x in (-99, -77):
            p.box(x - 8, 62 + t, x + 8, 98 + t, mix(IRON, INK, .2), 2)
            p.box(x - 10.5, 94 + t, x + 10.5, 105 + t, BRASS, 2)
            p.oval(x, 103 + t, 6.5, 3.4, (255, 190, 80), flat=True)
    else:
        for x in (-99, -77):
            p.box(x - 8, 6, x + 8, 36, mix(IRON, INK, .2), 2)
            p.box(x - 10.5, 2, x + 10.5, 13, BRASS, 2)
            p.oval(x, 6, 6, 3, INK, line=False, flat=True)
    for i in range(3):
        p.oval(-101 + i * 13, 60 + t, 1.8, 1.8, BRASS, line=False, flat=True)


# ------------------------------------------------------------ 4. Titan Lưới
NAVY = (44, 50, 104)


def grid(p, b, opened):
    lift = b * 2
    p.ring(0, 104 + lift, 62, 2, NEON)
    p.ring(0, 104 + lift, 54, 1.2, PINK)
    for i in range(8):
        a = np.radians(i * 45 + b * 10)
        p.box(np.cos(a) * 62 - 4, 104 + lift + np.sin(a) * 62 - 4, np.cos(a) * 62 + 4, 104 + lift + np.sin(a) * 62 + 4, PINK, 1)
    both(p, lambda s: (p.poly([(-20, 40), (-44, 30), (-52, 2), (-26, 2)], mix(NAVY, INK, .2)), p.line([(-36, 30), (-42, 6)], 2.4, NEON), p.poly([(-56, 7), (-22, 7), (-18, 0), (-62, 0)], mix(NAVY, WHITE, .1))))
    p.poly([(-22, 48 + lift), (22, 48 + lift), (30, 32), (-30, 32)], mix(NAVY, INK, .3))
    p.poly([(-64, 122 + lift), (64, 122 + lift), (44, 74 + lift), (24, 44 + lift), (-24, 44 + lift), (-44, 74 + lift)], NAVY)
    both(p, lambda s: (p.poly([(-72, 128 + lift), (-34, 130 + lift), (-40, 104 + lift), (-68, 100 + lift)], mix(NAVY, WHITE, .14)), p.line([(-66, 122 + lift), (-42, 123 + lift), (-45, 109 + lift)], 2.2, NEON), p.spike(-58, 128 + lift, -76, 156 + lift, 7, mix(NAVY, WHITE, .06)), p.line([(-61, 134 + lift), (-73, 152 + lift)], 1.8, PINK), p.line([(-34, 100 + lift), (-24, 78 + lift), (-16, 52 + lift)], 2, NEON)))
    if opened:
        p.poly([(-24, 104 + lift), (24, 104 + lift), (30, 82 + lift), (0, 52 + lift), (-30, 82 + lift)], (20, 14, 40))
        p.glow(0, 82 + lift, 16 + b * 1.5, PINK)
        for q in ((-20, 98, -34, 114), (20, 96, 36, 106), (-12, 62, -26, 50), (14, 62, 25, 46)):
            p.line([(q[0], q[1] + lift), ((q[0] + q[2]) / 2 + 4, (q[1] + q[3]) / 2 + lift), (q[2], q[3] + lift)], 2, WHITE)
    else:
        p.poly([(-24, 104 + lift), (24, 104 + lift), (30, 82 + lift), (0, 56 + lift), (-30, 82 + lift)], mix(NAVY, WHITE, .2))
        p.poly([(-14, 98 + lift), (14, 98 + lift), (18, 84 + lift), (0, 68 + lift), (-18, 84 + lift)], NEON, flat=True)
        p.poly([(-7, 94 + lift), (7, 94 + lift), (9, 86 + lift), (0, 77 + lift), (-9, 86 + lift)], WHITE, line=False, flat=True)
    y = 142 + lift
    p.poly([(-20, y + 14), (20, y + 14), (25, y - 2), (13, y - 19), (-13, y - 19), (-25, y - 2)], mix(NAVY, WHITE, .1))
    both(p, lambda s: (p.spike(-18, y + 10, -32, y + 36, 6, NAVY), p.line([(-20, y + 14), (-30, y + 32)], 1.8, NEON)))
    p.poly([(-9, y + 13), (9, y + 13), (0, y + 32)], PINK)
    p.poly([(-23, y + 5), (0, y), (23, y + 5), (19, y - 6), (0, y - 9), (-19, y - 6)], INK, line=False, flat=True)
    p.poly([(-20, y + 2.6), (0, y - 1.6), (20, y + 2.6), (17, y - 3.6), (0, y - 6), (-17, y - 3.6)], PINK if opened else NEON, line=False, flat=True)
    for i in range(3):
        p.line([(-7 + i * 7, y - 11), (-6 + i * 6, y - 17)], 1.8, NEON)


def grid_arm(p, b, up):
    t = 1 if up else 0
    p.oval(-72, 110, 14, 14, mix(NAVY, WHITE, .16))
    p.oval(-72, 110, 5.5, 5.5, NEON, line=False, flat=True)
    ex, ey = (-98, 120) if up else (-92, 72)
    p.poly([(-80, 116), (-64, 104), (ex + 8, ey - 6), (ex - 8, ey + 6)], NAVY)
    p.oval(ex, ey, 10, 10, mix(NAVY, WHITE, .1))
    dy = 58 if up else -60
    p.poly([(ex - 13, ey + dy * .1), (ex + 13, ey + dy * .1), (ex + 10, ey + dy * .62), (ex - 10, ey + dy * .62)], mix(NAVY, WHITE, .14))
    p.line([(ex, ey + dy * .16), (ex, ey + dy * .56)], 3, NEON)
    if up:
        for x, h in ((-12, 100), (0, 112), (12, 100)):
            p.spike(ex + x * .7, ey + 32, ex + x * 1.6, min(188, ey + h * .62), 6.4, NEON)
            p.spike(ex + x * .7, ey + 34, ex + x * 1.5, min(182, ey + h * .5), 2.6, WHITE, line=False, flat=True)
    else:
        for x in (-12, 0, 12):
            p.spike(ex + x * .7, 38, ex + x * 1.9, 0, 6.4, NEON)
            p.spike(ex + x * .7, 36, ex + x * 1.8, 7, 2.6, WHITE, line=False, flat=True)


# ------------------------------------------------------------ 5. Kẻ Nuốt Sao
VOID, LILAC = (84, 58, 158), (212, 176, 255)


def star(p, b, opened):
    lift = b * 2.4
    p.ring(0, 122 + lift, 60, 3, GOLD)
    p.ring(0, 122 + lift, 52, 1.4, LILAC)
    for i in range(16):
        a = np.radians(i * 22.5 + b * 6)
        L = 72 if i % 2 else 84
        if np.sin(a) > -.5:
            p.spike(np.cos(a) * 60, 122 + lift + np.sin(a) * 60, np.cos(a) * L, min(188, 122 + lift + np.sin(a) * L), 3, GOLD)
    for i, x in enumerate((-46, -30, -14, 2, 18, 34, 48)):   # tà áo khói
        p.curve([(x * .8, 60), (x * 1.05, 26 + lift), (x * 1.3 + (6 if (i + b) % 2 else -6), 2)], 24, 5, mix(VOID, INK, .2 + .1 * (i % 2)))
    p.poly([(-66, 124 + lift), (66, 124 + lift), (46, 70 + lift), (40, 30 + lift), (-40, 30 + lift), (-46, 70 + lift)], VOID)
    both(p, lambda s: (p.poly([(-78, 128 + lift), (-30, 138 + lift), (-34, 112 + lift), (-70, 104 + lift)], GOLD), p.poly([(-68, 125 + lift), (-38, 131 + lift), (-40, 116 + lift), (-64, 110 + lift)], mix(VOID, LILAC, .3), line=False), p.spike(-66, 126 + lift, -92, 152 + lift, 8, GOLD), p.line([(-38, 108 + lift), (-26, 40 + lift)], 3, GOLD)))
    if opened:
        p.oval(0, 78 + lift, 32, 32, GOLD)
        p.oval(0, 78 + lift, 27, 27, (14, 8, 30), line=False, flat=True)
        for i in range(3):
            pts = [(np.cos(np.radians(a + i * 120 + b * 24)) * (25 - a * .085), 78 + lift + np.sin(np.radians(a + i * 120 + b * 24)) * (25 - a * .085)) for a in range(0, 240, 20)]
            p.line(pts, 3.2, [LILAC, (255, 150, 200), CYAN][i])
        p.glow(0, 78 + lift, 6.5, WHITE)
    else:
        p.oval(0, 78 + lift, 25, 28, GOLD)
        p.oval(0, 78 + lift, 20, 23, mix(VOID, INK, .4), line=False)
        p.poly([(-17, 78 + lift), (0, 91 + lift), (17, 78 + lift), (0, 65 + lift)], WHITE, line=False, flat=True)
        p.oval(0, 78 + lift, 7, 11, (255, 90, 120), line=False, flat=True)
        p.oval(0, 78 + lift, 2.4, 8, INK, line=False, flat=True)
    y = 146 + lift
    p.poly([(-25, y - 16), (25, y - 16), (31, y + 4), (17, y + 23), (-17, y + 23), (-31, y + 4)], mix(VOID, INK, .3))
    p.poly([(-18, y - 20), (18, y - 20), (20, y + 6), (0, y + 15), (-20, y + 6)], (28, 18, 52))
    both(p, lambda s: (p.poly([(-16, y + 5), (-4, y - 2), (-6, y - 7), (-14, y - 3)], (255, 240, 160) if not opened else (255, 100, 130), line=False, flat=True), p.spike(-20, y + 16, -36, min(188, y + 38), 7, GOLD)))
    p.poly([(-7, y + 17), (7, y + 17), (0, y + 40)], GOLD)
    p.oval(0, y + 18, 4, 4, CYAN, line=False, flat=True)
    teeth(p, -11, 11, y - 10, 5, 7, 1.8, LILAC)


def star_arm(p, b, up):
    y = 64 if up else 0
    p.ring(-92, 58 + y, 20, 2.6, GOLD)
    for i in range(3):
        p.oval(-70 - i * 5, 98 + y * .4 - i * 10, 7 - i, 7 - i, mix(VOID, LILAC, .25 * i))
    p.poly([(-107, 66 + y), (-78, 66 + y), (-72, 38 + y), (-84, 26 + y), (-102, 26 + y), (-112, 40 + y)], mix(VOID, LILAC, .12))
    p.poly([(-106, 74 + y), (-78, 74 + y), (-76, 62 + y), (-108, 62 + y)], GOLD)
    p.glow(-92, 47 + y, 6.5, (255, 90, 120))
    f = 1 if not up else -1
    for i in range(4):   # ngón vuốt
        x = -108 + i * 11
        if up:
            p.curve([(x, 62 + y), (x - 4 + i * 2, 80 + y), (x - 9 + i * 5, 96 + y)], 9, 5, VOID)
            p.spike(x - 9 + i * 5, 93 + y, x - 12 + i * 7, min(188, 116 + y), 4, GOLD)
        else:
            p.curve([(x, 32), (x - 4 + i * 2, 22), (x - 5 + i * 3.4, 14)], 9, 6, VOID)
            p.spike(x - 5 + i * 3.4, 15, x - 3 + i * 3, 0, 4, GOLD)
    p.curve([(-74, 50 + y), (-62, 44 + y + 6 * f), (-60, 30 + y + 24 * (f < 0))], 9, 5, VOID)



IVORY, THREAD = (246, 232, 204), [(232, 176, 72), (86, 150, 210), (150, 160, 130), (70, 226, 220), (196, 120, 246)]
ROBE = (92, 34, 72)


def weaver(p, b, opened):
    lift = b * 2
    # tà áo chắp từ năm thời đại, mép là chỉ rối
    for i, x in enumerate((-60, -44, -28, -12, 4, 20, 36, 52, 64)):
        p.curve([(x * .7, 40), (x * .95, 20), (x * 1.15 + (4 if i % 2 else -4), 3 + b * (i % 2) * 2)], 5, 2, THREAD[i % 5])
    p.poly([(-40, 118 + lift), (40, 118 + lift), (56, 70 + lift), (68, 14), (44, 20), (24, 10), (0, 18), (-24, 10), (-44, 20), (-68, 14), (-56, 70 + lift)], ROBE)
    for i, (x0, x1) in enumerate(((-58, -37), (-35, -13), (-11, 11), (13, 35), (37, 58))):
        c = mix(THREAD[i], ROBE, .3)
        p.poly([(x0 * .72, 74 + lift), (x1 * .72, 74 + lift), (x1 * .98, 30), ((x0 + x1) / 2, 23), (x0 * .98, 30)], c)
        for j in range(3):   # đường khâu
            y = 64 - j * 13
            p.line([(x0 * (.76 + j * .06) + 3, y + lift * .5), (x1 * (.76 + j * .06) - 3, y + lift * .5)], 1.8, mix(c, WHITE, .55 if j % 2 else .25))
    # suốt chỉ trên vai
    def spool(s):
        p.box(-72, 96 + lift, -38, 128 + lift, THREAD[1 if s > 0 else 4], 3)
        for j in range(4):
            p.line([(-71, 102 + j * 7 + lift), (-39, 104 + j * 7 + lift)], 1.6, mix(THREAD[1 if s > 0 else 4], INK, .35))
        p.box(-78, 126 + lift, -34, 134 + lift, GOLD, 2)
        p.box(-76, 91 + lift, -36, 98 + lift, GOLD, 2)
        p.spike(-56, 134 + lift, -62, 158 + lift, 4, STEEL)
    both(p, spool)
    if opened:   # ngực mở: Ngày Mai bị giấu bên trong
        p.poly([(-30, 112 + lift), (30, 112 + lift), (36, 72 + lift), (0, 44 + lift), (-36, 72 + lift)], (40, 12, 40))
        p.glow(0, 80 + lift, 15 + b * 1.5, (255, 200, 90))
        for a in range(0, 360, 30):
            t = np.radians(a)
            p.line([(np.cos(t) * 20, 80 + lift + np.sin(t) * 18), (np.cos(t) * 32, 80 + lift + np.sin(t) * 27)], 1.6, THREAD[a // 30 % 5])
    else:
        p.poly([(-30, 114 + lift), (30, 114 + lift), (22, 76 + lift), (0, 62 + lift), (-22, 76 + lift)], mix(ROBE, INK, .35))
        for j in range(5):   # chỉ khâu kín ngực
            y = 108 - j * 9 + lift
            p.line([(-15 + j * 1.6, y), (15 - j * 1.6, y - 7)], 2.6, IVORY)
            p.line([(15 - j * 1.6, y), (-15 + j * 1.6, y - 7)], 2.6, (232, 150, 190))
    # tóc chỉ
    for i, x in enumerate((-50, -40, -30, 30, 40, 50)):
        s = 1 if x > 0 else -1
        p.curve([(x * .5, 158 + lift), (x, 150 + lift), (x * 1.12 + s * 4, 124 + lift), (x + s * (8 + b * 2), 104 + lift)], 8, 3, THREAD[i % 5])
    # mũ trùm và mặt đồng hồ
    y = 138 + lift
    p.poly([(-38, y - 24), (-42, y + 8), (-24, y + 34), (0, y + 46), (24, y + 34), (42, y + 8), (38, y - 24), (0, y - 34)], mix(ROBE, INK, .25))
    p.oval(0, y, 32, 31, GOLD)
    p.oval(0, y, 27, 26, IVORY)
    for i in range(12):
        t = np.radians(i * 30)
        r0 = 19 if i % 3 == 0 else 22
        p.line([(np.sin(t) * r0, y + np.cos(t) * r0), (np.sin(t) * 25, y + np.cos(t) * 25)], 3 if i % 3 == 0 else 1.8, INK)
    both(p, lambda s: (p.oval(-11, y + 4, 5.4, 6.6 if not opened else 7.6, INK, line=False, flat=True), p.oval(-11, y + 5, 2.4, 3, (255, 70, 110) if not opened else (255, 200, 90), line=False, flat=True), p.line([(-11, y - 4), (-13, y - 16)], 2.2, (110, 170, 230))))
    a = np.radians(-14 if not b else -8)   # hai kim kẹt ở phút cuối
    p.line([(0, y), (np.sin(a) * 21, y + np.cos(a) * 21)], 3.2, (170, 30, 60))
    p.line([(0, y), (np.sin(a * 3) * 14, y + np.cos(a * 3) * 14)], 4.2, INK)
    p.oval(0, y, 3.6, 3.6, GOLD)
    p.curve([(-9, y - 15), (0, y - 11), (9, y - 15)], 2.6, 2.6, INK, line=False)
    for i, x in enumerate((-22, -11, 0, 11, 22)):   # vương miện kim khâu
        p.spike(x, y + 32 - abs(x) * .3, x * 1.25, y + 54 - abs(x) * .5, 3, STEEL)


def weaver_arm(p, b, up):
    t = 40 if up else 0
    p.poly([(-48, 118), (-66, 116), (-106, 70 + t), (-96, 44 + t), (-70, 54 + t), (-44, 90)], ROBE)
    p.poly([(-106, 72 + t), (-96, 43 + t), (-88, 46 + t), (-98, 76 + t)], GOLD)
    p.line([(-62, 104), (-88, 64 + t)], 2.4, THREAD[3])
    p.line([(-54, 98), (-80, 58 + t)], 2.4, THREAD[0])
    p.oval(-101, 50 + t, 11, 10, IVORY)
    for i in range(4):
        p.curve([(-108 + i * 5, 48 + t), (-112 + i * 7, 36 + t), (-106 + i * 5, 27 + t)], 5, 2.4, mix(IVORY, INK, .06 * i))
    y0, y1 = (6, 100) if not up else (60, 152)   # cây kim khổng lồ
    p.poly([(-105, y1 - 4), (-98, y1 - 4), (-97, y0 + 22), (-101.5, y0), (-106, y0 + 22)], STEEL)
    p.oval(-101.5, y1 - 2, 6.5, 9, STEEL)
    p.oval(-101.5, y1 - 2, 2.6, 5, INK, line=False, flat=True)
    p.curve([(-101, y1), (-84, y1 - 8), (-90, y1 - 34), (-72, y1 - 44)], 3, 2, (255, 120, 180))


# ------------------------------------------------------------ 7. Hỗn Độn, con thú đầu tiên, không ai chọn
HIDE, FANG, SOUL, DUSK7 = (44, 38, 66), (236, 226, 204), (90, 240, 220), (116, 66, 150)


def chaos(p, b, opened):
    lift = b * 2
    eye = (255, 70, 60) if not opened else (255, 220, 120)
    # bờm là đủ thứ của muôn loài: lông vũ, ngạnh, vảy, sừng, dựng tua tủa quanh thân
    for r, n, L, w, col in ((62, 19, 34, 11, mix(HIDE, INK, .35)), (54, 15, 28, 10, mix(DUSK7, INK, .3)), (46, 13, 22, 9, HIDE)):
        for i in range(n):
            a = np.radians(-22 + i * 224 / (n - 1) + (b * 2 if i % 2 else -b * 2))
            q = L * (1.15 if i % 2 else .85)
            x, y = np.cos(a) * r * 1.12, 104 + lift + np.sin(a) * r * .92
            p.spike(x, y, x + np.cos(a + .16) * q, min(188, y + np.sin(a + .16) * q), w, col)
    both(p, lambda s: (p.curve([(36, 146 + lift), (66, 164 + lift), (74, 184 + lift)], 17, 4, FANG),   # sừng lớn
                       p.curve([(46, 128 + lift), (82, 134 + lift), (98, 156 + lift)], 14, 3, mix(FANG, HIDE, .25)),
                       p.curve([(30, 40), (58, 34 + lift), (70, 12)], 30, 22, mix(HIDE, INK, .25)),       # chân sau
                       [p.spike(58 + i * 9, 12, 60 + i * 11, 0, 4, FANG) for i in range(3)]))
    p.poly([(-58, 118 + lift), (-66, 84 + lift), (-46, 34), (-24, 14), (24, 14), (46, 34), (66, 84 + lift), (58, 118 + lift)], HIDE)
    for i in range(4):   # sườn vảy
        both(p, lambda s: p.poly([(58 - i * 5, 92 - i * 16 + lift), (34 - i * 3, 82 - i * 15 + lift), (36 - i * 3, 74 - i * 15 + lift), (60 - i * 6, 82 - i * 16 + lift)], mix(DUSK7, HIDE, .3 + i * .1)))
    if opened:   # ngực mở: chỗ dành cho một cái tên, để trống từ đầu
        p.poly([(-30, 74 + lift), (0, 88 + lift), (30, 74 + lift), (26, 40 + lift), (0, 22 + lift), (-26, 40 + lift)], (12, 8, 24))
        for i in range(8):
            a = np.radians(i * 45 + b * 12)
            p.spike(np.cos(a) * 12, 56 + lift + np.sin(a) * 12, np.cos(a) * 27, 56 + lift + np.sin(a) * 25, 3, SOUL, line=False, flat=True)
        p.glow(0, 56 + lift, 14, SOUL)
    else:        # chiếc yên không ai ngồi, buộc bằng xích
        for x in (-20, 0, 20):
            p.line([(x, 84 + lift), (x * .8, 26 + lift)], 3, STEEL)
        p.poly([(-34, 72 + lift), (-20, 62 + lift), (20, 62 + lift), (34, 72 + lift), (28, 44 + lift), (0, 32 + lift), (-28, 44 + lift)], (110, 60, 44))
        p.poly([(-34, 74 + lift), (-20, 65 + lift), (20, 65 + lift), (34, 74 + lift), (32, 66 + lift), (18, 57 + lift), (-18, 57 + lift), (-32, 66 + lift)], GOLD)
        p.poly([(-7, 50 + lift), (0, 57 + lift), (7, 50 + lift), (0, 42 + lift)], SOUL, line=False, flat=True)
    # đầu: nửa hổ nửa rồng
    y = 120 + lift
    p.poly([(-20, y - 26), (20, y - 26), (27, y - 12), (22, y - 2), (-22, y - 2), (-27, y - 12)], mix(HIDE, INK, .3))   # hàm dưới
    p.poly([(-23, y - 18), (23, y - 18), (25, y + 2), (-25, y + 2)], (70, 12, 26), line=False, flat=True)
    teeth(p, -21, 21, y - 18, 6, 8, 2.6, FANG, up=True)
    p.poly([(-44, y + 16), (-32, y + 34), (0, y + 41), (32, y + 34), (44, y + 16), (32, y + 1), (14, y - 6), (0, y - 3), (-14, y - 6), (-32, y + 1)], HIDE)
    p.poly([(-13, y + 38), (0, y + 43), (13, y + 38), (8, y + 12), (0, y - 4), (-8, y + 12)], mix(DUSK7, HIDE, .35))
    both(p, lambda s: (p.spike(21, y, 22, y - 27, 7, FANG), p.spike(10, y - 4, 10, y - 17, 5, FANG),
                       p.poly([(12, y + 13), (35, y + 26), (32, y + 14), (20, y + 8)], INK, line=False, flat=True),
                       p.poly([(14, y + 13), (33, y + 24), (30, y + 15), (20, y + 10)], eye, line=False, flat=True),
                       p.poly([(23, y + 12), (25, y + 19), (27, y + 14)], INK, line=False, flat=True),
                       p.poly([(17, y + 27), (27, y + 32), (25, y + 27)], eye, line=False, flat=True),
                       p.poly([(10, y + 21), (38, y + 33), (40, y + 28), (14, y + 16)], mix(DUSK7, HIDE, .2)),
                       p.poly([(3, y + 1), (9, y + 4), (7, y - 2)], INK, line=False, flat=True)))
    p.poly([(-5, y + 28), (0, y + 35), (5, y + 28), (0, y + 21)], SOUL, line=False, flat=True)


def chaos_arm(p, b, up):
    t = 58 if up else 0
    p.curve([(-50, 104), (-86, 92 + t * .5), (-96, 56 + t)], 32, 24, HIDE)
    for i in range(4):
        p.spike(-62 - i * 11, 104 - i * 9 + t * i * .2, -76 - i * 13, 122 - i * 7 + t * i * .24, 6, mix(DUSK7, INK, .2))
    p.poly([(-114, 62 + t), (-78, 64 + t), (-76, 48 + t), (-114, 46 + t)], GOLD)
    p.glow(-96, 55 + t, 4.6, SOUL)
    if up:
        p.poly([(-116, 62 + t), (-78, 62 + t), (-72, 80 + t), (-96, 92 + t), (-118, 80 + t)], mix(HIDE, DUSK7, .3))
        for i in range(4):
            p.curve([(-114 + i * 12, 78 + t), (-117 + i * 13, 94 + t)], 11, 8, HIDE)
            p.spike(-117 + i * 13, 91 + t, -112 + i * 11, 112 + t if i % 3 else 107 + t, 6, FANG)
    else:
        p.poly([(-117, 46), (-76, 48), (-70, 26), (-92, 15), (-118, 24)], mix(HIDE, DUSK7, .3))
        for i in range(4):
            p.curve([(-112 + i * 13, 28), (-114 + i * 14, 14)], 12, 9, HIDE)
            p.spike(-114 + i * 14, 16, -112 + i * 14, 0, 6, FANG)


TITANS = [(golem, golem_arm, 1), (kraken, kraken_arm, 1), (fort, fort_arm, 1), (grid, grid_arm, 1), (star, star_arm, 1), (weaver, weaver_arm, 1), (chaos, chaos_arm, 1)]
MAP_K, BIG_K = .82, .95


def cell(job):
    """kind: thân, lộ lõi, tay. Trả về ô hình."""
    e, row, i = job
    body, arm, k = TITANS[e]
    h = HM if row == 0 else HB
    p = Pen(k * (MAP_K if row == 0 else BIG_K), h, e >= 4)
    if row == 0:
        if i < 4:
            body(p, i % 2, i > 1)
        else:
            p.side = 1 if i % 2 == 0 else -1
            arm(p, 0, i > 5)
    else:
        b = [0, 1, 1, 0, 1, 1][i]
        behind = e in (1, 4)
        def arms():
            both(p, lambda s: arm(p, b, i == 2))
        if i < 3 and behind:
            arms()
        body(p, b, i > 2)
        if i < 3 and not behind:
            arms()
    im = p.done((W, h), 56)
    if row == 1 and i == 5:
        a = np.asarray(im).copy()
        a[..., :3] = (a[..., :3] * .5 + np.array([255, 200, 180]) * .5).astype(np.uint8)
        im = Image.fromarray(a)
    return e, row, i, im


if __name__ == "__main__":
    only = [int(a) - 1 for a in sys.argv[1:]] or range(7)
    sheets = {e: Image.new("RGBA", (W * 8, HM + HB)) for e in only}
    with Pool(4) as pool:
        for e, row, i, im in pool.imap(cell, [(e, row, i) for e in only for row, n in ((0, 8), (1, 6)) for i in range(n)]):
            sheets[e].paste(im, (i * W, row * HM))
    for e, s in sheets.items():
        s.quantize(200, method=Image.FASTOCTREE, dither=0).save(OUT / f"titan{e + 1}.png", optimize=True)
