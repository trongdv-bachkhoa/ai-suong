"""Thú khổng lồ của trùm, vẽ bằng mã, cùng bút với tools/divine.py. Ra assets/era/foebeasts.png.

    python3 tools/foebeasts.py [mã con]

Mỗi hàng một con, đúng thứ tự ROWS trong src/data/duels.js: hai nhịp 180x146, nhìn sang phải.
"""
import sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np
from PIL import Image

import divine
from divine import GOLD, INK, W, H, Kit, Pen, WHITE, legs, mix

OUT = Path(__file__).resolve().parent.parent / "assets/era/foebeasts.png"
BONE = (232, 224, 204)


def teeth(p, x0, x1, y, n, up=False, r=1.7, L=5):
    for i in range(n):
        x = x0 + (x1 - x0) * i / max(1, n - 1)
        p.spike(x, y, x + .6, y + (L if up else -L), r, WHITE, line=False, flat=True)


def hound(p, k, b):
    """Chó ba đầu."""
    e = k.e
    dark = mix(k.body, INK, .28)
    for i, (dx, dy) in enumerate(((-20, 18), (-27, 8), (-14, 26))):   # đuôi lửa
        p.flame(-36, 46, -36 + dx, 48 + dy + b * 3, 9, k.hot, k.trim)
    legs(p, k, [(-20, -7), (16, 4), (-32, -9), (26, 5)], 36, dark, 13)
    for x in (-32, 26):
        for j in (-4, 1, 6):
            p.spike(x + j, 4, x + j + 5, -1.5, 1.6, k.pale)
    p.curve([(-32, 42), (-8, 42 - b), (20, 50)], 29, 38, k.body)
    p.curve([(-24, 30), (0, 30 - b), (20, 34)], 7, 10, k.pale, line=False)
    for i in range(7):   # bờm gai dọc lưng
        x = -36 + i * 8
        p.spike(x, 56 + i * 1.3 - b, x - 7, 71 + i * 1.6 + (i % 2) * 5, 4.4, k.hot)
    if e:
        k.plate(p, [(-22, 58), (2, 60), (6, 42), (-24, 42)])
        k.plate(p, [(8, 62), (22, 64), (24, 42), (11, 40)])

    def head(x, y, s, c, gape):
        P = lambda dx, dy: (x + dx * s, y + dy * s)
        for a in (200, 175, 150, 125):
            a = np.radians(a)
            p.flame(*P(-6, 0), x - 6 * s + np.cos(a) * 21 * s, y + np.sin(a) * 21 * s, 8 * s, k.hot, k.trim)
        p.poly([P(-8, 6), P(-15, 24), P(-1, 11)], mix(c, INK, .2))
        p.poly([P(-1, 8), P(-2, 25), P(8, 9)], c)
        p.poly([P(0, -4), P(24, -9 - gape), P(21, -14 - gape), P(1, -13)], mix(c, INK, .2))
        p.poly([P(4, -2), P(24, -3), P(23, -9 - gape), P(6, -9)], (170, 34, 44), line=False, flat=True)
        p.oval(x, y, 13 * s, 12 * s, c)
        p.poly([P(0, 9), P(15, 6), P(28, 2), P(29, -3), P(5, -6)], c)
        p.oval(*P(27, 1), 3 * s, 2.6 * s, INK, line=False, flat=True)
        teeth(p, x + 11 * s, x + 26 * s, y - 3 * s, 4, L=5.4 * s)
        teeth(p, x + 10 * s, x + 21 * s, y - (10 + gape) * s, 3, up=True, L=4 * s)
        k.look(p, x + 8 * s, y + 2.6 * s, 3 * s)
    p.curve([(14, 54), (12, 74), (14, 88)], 20, 14, dark)
    head(16, 95 + b, .82, dark, 1)
    p.curve([(24, 44), (44, 42), (52, 36)], 20, 14, mix(k.body, INK, .14))
    head(51, 34 - b, .84, mix(k.body, INK, .14), 3)
    p.curve([(18, 50), (32, 62), (38, 68)], 26, 18, k.body)
    head(40, 69 + b, 1.08, k.body, 2 + b * 2)
    for i in range(3):   # xích đứt
        p.oval(20 + i * 5, 40 - i * 3, 3.4, 2.4, GOLD if e != 3 else k.hot)


def bat(p, k, b):
    """Dơi khổng lồ dang cánh."""
    e, lift = k.e, b * 9
    k.halo(p, 4, 70, 36)
    for s in (-1, 1):
        c = mix(k.body, INK, .22 if s < 0 else .08)
        elbow, tip = (s * 38, 98 - lift), (s * 82, 78 - lift * 1.5)
        rim = [(s * 74, 48 - lift), (s * 60, 56 - lift * .7), (s * 52, 30 - lift * .4), (s * 38, 44), (s * 27, 22), (s * 14, 38)]
        p.poly([(s * 8, 68), elbow, tip, *rim], mix(c, k.hot, .35))
        for q in (rim[0], rim[2], rim[4]):   # xương cánh
            p.curve([elbow, ((elbow[0] + q[0]) / 2 + s * 4, (elbow[1] + q[1]) / 2 + 3), q], 3.6, 1.4, c)
        p.curve([(s * 6, 66), (s * 20, 88 - lift * .5), elbow, tip], 9, 3, c)
        p.spike(*elbow, elbow[0] + s * 3, elbow[1] + 15, 3.4, k.pale)
        if e:
            k.plate(p, [(s * 16, 90 - lift * .5), (s * 32, 101 - lift), (s * 34, 92 - lift), (s * 18, 80 - lift * .5)])
    for x in (-9, 9):
        p.curve([(x, 34), (x + 2, 18), (x + 6, 12 + b)], 8, 5, mix(k.body, INK, .2))
        for j in (-5, 0, 5):
            p.spike(x + 6, 13 + b, x + 7 + j * 1.4, 2 + b, 2, k.pale)
    p.oval(0, 50, 20, 25, k.body)
    p.oval(3, 46, 12, 18, mix(k.pale, k.body, .35))
    for i in range(4):
        p.curve([(-6, 56 - i * 7), (4, 53 - i * 7), (13, 56 - i * 7)], 1.2, 1.2, mix(k.body, INK, .4), line=False, flat=True)
    hx, hy = 5, 85 + b
    for a in (205, 180, 0, -25):
        a = np.radians(a)
        p.flame(hx, hy - 9, hx + np.cos(a) * 26, hy - 11 + np.sin(a) * 18, 9, k.hot, k.trim)
    for s in (-1, 1):   # tai to
        p.poly([(hx + s * 4, hy + 9), (hx + s * 20, hy + 36 + b * 2), (hx + s * 17, hy + 3)], k.body)
        p.poly([(hx + s * 8, hy + 10), (hx + s * 17.6, hy + 28 + b * 2), (hx + s * 14, hy + 5)], k.hot, line=False)
    p.oval(hx, hy, 18, 15.6, k.body)
    p.poly([(hx - 7, hy - 5), (hx + 15, hy - 5), (hx + 11, hy - 15 - b * 2), (hx - 3, hy - 15 - b * 2)], (120, 16, 36))
    for x, L in ((-5, 9), (0, 4), (5, 4), (12, 9)):
        p.spike(hx + x, hy - 5, hx + x + .4, hy - 5 - L, 2, WHITE, line=False, flat=True)
    p.poly([(hx + 1, hy - 1), (hx + 8, hy - 1), (hx + 4.5, hy + 4)], mix(k.hot, INK, .3))
    k.look(p, hx - 6, hy + 4, 3.6)
    k.look(p, hx + 12, hy + 4, 3.4)
    if e:
        k.gem(p, hx + 4, hy + 13, 3.4)


def wyvern(p, k, b, bone=False):
    """Rồng cánh phương tây; bone: rồng xương."""
    e, lift = k.e, b * 8
    k.halo(p, 26, 88, 32)
    c, dark = k.body, mix(k.body, INK, .26)

    def wing(x, y, s, col):
        P = lambda dx, dy: (x + dx * s, y + dy * s)
        el, tips = P(-20, 47 - lift), [P(-72, 46 - lift * 1.5), P(-62, 20 - lift), P(-42, 6 - lift * .4), P(-16, -4)]
        web = [el, tips[0], P(-60, 34 - lift), tips[1], P(-46, 18 - lift * .6), tips[2], P(-26, 8), tips[3], (x, y)]
        if bone:
            for i, t in enumerate(tips[:3]):   # màng rách
                q = tips[i + 1]
                p.poly([el, t, ((t[0] * 2 + q[0]) / 3, (t[1] * 2 + q[1]) / 3 + 8), ((el[0] + q[0]) / 2, (el[1] + q[1]) / 2)], mix(k.hot, INK, .45))
        else:
            p.poly(web, mix(col, k.hot, .4))
        for t in tips:
            p.curve([el, ((el[0] + t[0]) / 2, (el[1] + t[1]) / 2 + 4), t], 4.4, 1.4, col)
        p.curve([(x, y), P(-4, 26 - lift * .5), el], 10, 5.4, col)
        p.spike(*el, el[0] + 5, el[1] + 13, 3, k.trim)
    wing(20, 54, .92, dark)
    p.curve([(-22, 40), (-48, 26), (-66, 32 + b * 2), (-80, 50 + b * 4)], 17, 4, c)   # đuôi
    p.poly([(-78, 47 + b * 4), (-88, 54 + b * 4), (-85, 66 + b * 4), (-74, 56 + b * 4)], k.hot)
    for i, x in enumerate((-10, -20)):
        g = dark if not i else c
        p.curve([(x, 40), (x - 9, 25), (x + 1, 14), (x - 1, 6)], 17, 8, g)
        for j in (-3, 3, 9):
            p.spike(x + j - 2, 6, x + j + 5, -1.5, 2.2, k.trim)
    if bone:
        p.curve([(-24, 48), (0, 52 - b), (22, 60)], 8, 9, c)
        for i in range(7):   # xương sườn
            x = -21 + i * 6.4
            p.curve([(x, 50 + i * 1.4 - b), (x + 7, 38 - b), (x + 1, 28 + abs(i - 3) * 2)], 3.6, 1.8, c)
        p.oval(3, 40, 8, 8, k.hot)   # hồn lửa trong lồng ngực
        p.oval(4, 41, 3.6, 3.6, WHITE, line=False, flat=True)
    else:
        p.curve([(-24, 42), (0, 43 - b), (20, 54)], 29, 27, c)
        q = p.along([(-22, 32), (2, 32 - b), (24, 46)], 9)
        p.curve([(x, y) for x, y, *_ in q], 10, 12, k.pale)
        for x, y, nx, ny in q[1:-1]:
            p.curve([(x - nx * 5, y - ny * 5), (x + nx * 5, y + ny * 5)], 1, 1, mix(k.pale, INK, .4), line=False, flat=True)
        for x in (8, 20):   # tay trước
            p.curve([(x, 40), (x + 9, 30), (x + 15, 33 + b * 2)], 8, 5, dark if x > 10 else c)
            for j in (-3, 1, 5):
                p.spike(x + 15, 33 + b * 2 + j, x + 23, 31 + b * 2 + j * 1.6, 1.6, k.trim)
    neck = p.along([(16, 56), (30, 66), (24, 84 + b), (32, 98 + b)], 12)
    p.curve([(x, y) for x, y, *_ in neck], 10 if bone else 21, 8 if bone else 15, c)
    for i, (x, y, nx, ny) in enumerate(neck[:-1]):
        if bone:
            p.oval(x, y, 6.4, 3.8, c)
        p.spike(x + nx * 5, y + ny * 5, x + nx * 16 - 3, y + ny * 16 + 4, 3.4, k.hot)
    wing(4, 56, 1.06, c)
    if e:
        k.plate(p, [(-8, 62), (12, 68), (16, 50), (-6, 44)])
    hx, hy = 38, 100 + b
    for dy, L in ((8, 25), (3, 19)):   # sừng
        p.curve([(hx - 4, hy + dy), (hx - 15, hy + dy + 8), (hx - 15 - L * .6, hy + dy + 5 + L * .4)], 6.4, 1.2, k.trim)
    gape = 4 + b * 3
    p.poly([(hx + 1, hy - 5), (hx + 27, hy - 9 - gape), (hx + 24, hy - 15 - gape), (hx, hy - 13)], mix(c, INK, .2))
    p.poly([(hx + 4, hy - 3), (hx + 29, hy - 4), (hx + 25, hy - 9 - gape), (hx + 5, hy - 9)], k.hot if bone else (170, 34, 44), line=False, flat=True)
    p.oval(hx, hy, 13, 11, c)
    p.poly([(hx - 2, hy + 9), (hx + 14, hy + 6), (hx + 31, hy + 1), (hx + 33, hy - 4), (hx + 3, hy - 5)], c)
    p.spike(hx + 27, hy + 1, hx + 31, hy + 10, 2.6, k.trim)
    teeth(p, hx + 9, hx + 30, hy - 3.6, 6, L=5)
    teeth(p, hx + 9, hx + 23, hy - 9 - gape, 4, up=True, L=3.6)
    if bone:
        p.oval(hx + 7, hy + 2, 4.6, 4.2, INK, line=False, flat=True)
        p.oval(hx + 8, hy + 2, 2.3, 2.3, k.eye, line=False, flat=True)
    else:
        k.look(p, hx + 8, hy + 3, 3.1)
    if e:
        k.gem(p, hx - 1, hy + 9, 3)


def scorpion(p, k, b):
    """Bọ cạp: đuôi độc vòng qua đầu, hai càng lớn."""
    e = k.e
    c, dark = k.body, mix(k.body, INK, .28)
    k.halo(p, -8, 84, 34)
    for s in (0, 1):   # tám chân
        for i in range(4):
            x = -30 + i * 14 + s * 4
            g = c if s else dark
            p.curve([(x, 30), (x - 9 + i * 5, 41 + s * -4), (x - 17 + i * 9, 14), (x - 19 + i * 10, 2 + (1 - s) * 5)], 6.4, 2.6, g)
    tail = [(-38, 34), (-62, 46), (-68, 74 + b), (-50, 101 + b * 2), (-20, 110 + b * 3), (4, 100 + b * 4)]
    q = p.along(tail, 9)
    for i, (x, y, nx, ny) in enumerate(q):
        r = 11.4 - i * .55
        p.oval(x, y, r, r * .92, c if i % 2 else mix(c, k.hot, .3))
        p.spike(x + nx * r * .7, y + ny * r * .7, x + nx * (r + 9), y + ny * (r + 9), 2.8, k.hot)
        if e and i in (2, 5):
            k.plate(p, [(x - 6, y + 5), (x + 6, y + 5), (x + 5, y - 5), (x - 5, y - 5)])
    x, y = q[-1][:2]
    p.oval(x + 6, y - 3, 11, 10, k.hot)   # nọc
    p.curve([(x + 12, y + 1), (x + 24, y - 4), (x + 25, y - 21)], 8, 1, k.trim)
    p.oval(x + 25, y - 25 - b * 3, 2.4, 3.4, k.eye, flat=True)
    p.curve([(-42, 31), (-14, 33 - b), (20, 34)], 26, 35, c)
    for i in range(6):   # đốt lưng
        x = -38 + i * 9.6
        p.curve([(x, 44 + i * .9 - b), (x + 4, 33), (x, 22)], 2, 2, dark, line=False, flat=True)
        p.spike(x + 4, 45 + i * .7 - b, x, 55 + i * .7 - b, 3.4, k.hot)
    p.curve([(-36, 22), (0, 21), (20, 24)], 6, 8, k.pale, line=False)
    if e:
        k.plate(p, [(-18, 48), (4, 50), (7, 34), (-20, 33)])

    def claw(x, y, s, g):
        a = b * 4
        P = lambda dx, dy: (x + dx * s, y + dy * s)
        p.oval(*P(0, 0), 15 * s, 13 * s, g)
        p.poly([P(-6, 9), P(8, 22 + a), P(32, 17 + a), P(38, 6 + a), P(22, 11), P(10, 3)], g)
        p.poly([P(-4, -9), P(16, -13), P(34, -4), P(36, 2), P(19, -4), P(8, 1)], mix(g, INK, .12))
        for d in (14, 21, 28):
            p.spike(*P(d, 11 + a * .7), *P(d + 1, 5 + a * .7), 1.7 * s, k.pale, line=False, flat=True)
        p.oval(*P(-2, 3), 4 * s, 3.4 * s, k.hot, line=False)
    p.curve([(24, 40), (38, 56), (42, 62)], 11, 9, dark)
    claw(46, 66 + b, .86, dark)
    hx, hy = 27, 37
    p.oval(hx, hy, 17, 14.6, mix(c, k.hot, .14))
    for i in range(3):
        k.look(p, hx + 1 + i * 5.6, hy + 7 - i * 3, 2.5)
    for y in (-6, -11):
        p.curve([(hx + 9, hy + y), (hx + 20, hy + y - 1), (hx + 22, hy + y - 6)], 5, 1.2, k.trim)
    p.curve([(22, 26), (38, 17), (44, 20)], 13, 11, c)
    claw(47, 21 - b, 1.04, c)


def kraken(p, k, b):
    """Bạch tuộc khổng lồ."""
    e = k.e
    c, dark = k.body, mix(k.body, INK, .3)
    k.halo(p, 0, 88, 40)

    def arm(pts, w, g):
        p.curve(pts, w, 3, g)
        for i, (x, y, nx, ny) in enumerate(p.along(pts, 11)[1:-1]):   # giác hút
            r = (w * (1 - i / 10) + 3) * .2
            p.oval(x - nx * r * 1.4, y - ny * r * 1.4, r, r, k.pale, line=False)
    s1, s2 = b * 5, b * -4
    arm([(-20, 44), (-52, 52), (-70, 82 + s1), (-52, 104 + s1), (-44, 90 + s1)], 14, dark)
    arm([(20, 44), (54, 56), (62, 90 + s2), (80, 106 + s2), (84, 90 + s2)], 14, dark)
    arm([(-12, 36), (-44, 30), (-76, 40 + s2), (-84, 58 + s2)], 14, dark)
    arm([(14, 34), (46, 26), (74, 36 + s1), (86, 24 + s1)], 14, dark)
    p.curve([(-6, 98 + b * 2), (0, 74), (0, 44)], 52, 38, c)   # đầu
    p.oval(-7, 97 + b * 2, 31, 27, c)
    for x, y, r in ((-23, 106, 5), (-10, 115, 4), (-28, 91, 3.4), (4, 111, 3)):
        p.oval(x, y + b * 2, r, r * .8, mix(c, k.hot, .55), line=False)
    for i in range(5):   # vương miện gai
        a = np.radians(60 + i * 18)
        p.spike(-7 + np.cos(a) * 27, 97 + np.sin(a) * 24 + b * 2, -7 + np.cos(a) * 41, 97 + np.sin(a) * 38 + b * 2, 4.6, k.hot)
    if e:
        k.plate(p, [(-28, 86), (-10, 88), (-11, 74), (-24, 72)])
    p.poly([(-15, 74), (4, 70), (3, 65), (-17, 67)], dark, line=False)
    p.poly([(28, 74), (9, 70), (9, 65), (27, 67)], dark, line=False)
    k.look(p, -6, 66, 6)
    p.poly([(26, 71), (11, 65), (14, 60.6), (24, 63)], k.eye, flat=True)
    p.oval(18, 65, 1.7, 4, INK, line=False, flat=True)
    p.oval(6, 49, 11, 8.6 + b, (110, 18, 46))   # mỏ
    p.poly([(-2, 53), (6, 60), (14, 53), (6, 43)], k.trim)
    p.curve([(-1, 51), (6, 48), (13, 51)], 1.4, 1.4, INK, line=False, flat=True)
    arm([(-16, 38), (-38, 14), (-58, 8), (-70, 18 + s1), (-60, 25 + s1)], 17, c)
    arm([(-4, 34), (-12, 10), (-30, 3), (-40, 6)], 16, c)
    arm([(10, 34), (18, 11), (38, 3), (54, 8 + s1), (50, 18 + s1)], 17, c)
    arm([(22, 40), (48, 38), (58, 58 + s1), (46, 72 + s1), (38, 64 + s1)], 16, c)
    if e:
        k.gem(p, 6, 84, 5)


def spider(p, k, b):
    """Nhện: tám chân chống cao, nhiều mắt."""
    e = k.e
    c, dark = k.body, mix(k.body, INK, .3)
    k.halo(p, -28, 64, 38)

    def leg(x, y, kx, ky, fx, fy, g):
        p.curve([(x, y), ((x + kx) / 2, (y + ky) / 2 + 5), (kx, ky)], 7, 6, g)
        p.curve([(kx, ky), ((kx + fx) / 2 + (2 if fx > kx else -2), (ky + fy) / 2), (fx, fy)], 6, 1.6, g)
        p.oval(kx, ky, 4.6, 4.6, k.hot)
    s = b * 3
    for q in ((4, 48, -16, 92 + s, -44, 8, 0), (12, 48, 14, 98 - s, 2, 7, 0), (20, 48, 46, 94 + s, 56, 8, 0), (24, 46, 66, 76 - s, 84, 9, 0)):
        leg(*q[:6], dark)
    p.oval(-30, 60 + b, 33, 29, c)   # bụng
    p.oval(-36, 50 + b, 24, 13, mix(c, INK, .18), line=False)
    for dx, dy, r in ((-30, 76, 7), (-30, 62, 5), (-46, 68, 4), (-15, 70, 4)):   # hoa văn đầu lâu
        p.poly([(dx - r, dy + b), (dx, dy + r * 1.2 + b), (dx + r, dy + b), (dx, dy - r * 1.2 + b)], k.hot, line=False)
    for i in range(6):
        a = np.radians(85 + i * 22)
        p.spike(-30 + np.cos(a) * 31, 60 + np.sin(a) * 27 + b, -30 + np.cos(a) * 43, 60 + np.sin(a) * 38 + b, 3.4, k.trim)
    if e:
        k.plate(p, [(-56, 62), (-44, 66), (-42, 50), (-54, 47)])
    p.curve([(-6, 50), (6, 50), (18, 48)], 22, 26, c)
    for q in ((0, 42, -28, 74 - s, -66, 2), (8, 40, -2, 78 + s, -16, 1), (16, 40, 40, 80 - s, 36, 1), (22, 42, 60, 62 + s, 74, 2)):
        leg(*q, c)
    hx, hy = 27, 45 - b
    p.oval(hx, hy, 18, 15.6, mix(c, k.hot, .12))
    for x, y, r in ((3, 5, 4.4), (12, 4, 4), (-3, 10, 2.4), (6, 11.4, 2.6), (14, 10, 2.2), (-5, 2, 2)):
        p.oval(hx + x, hy + y, r, r, k.eye)
        p.oval(hx + x + r * .2, hy + y, r * .4, r * .6, INK, line=False, flat=True)
    for x in (4, 13):   # nanh
        p.curve([(hx + x, hy - 8), (hx + x + 5, hy - 16), (hx + x + 1, hy - 26 + b * 2)], 7, 1.2, k.trim)
    p.oval(hx + 6, hy - 29 + b * 4, 1.8, 2.8, k.eye, flat=True)
    if e:
        k.gem(p, hx + 5, hy + 18, 3.4)


def bonewyrm(p, k, b):
    wyvern(p, k, b, True)


#    mã, vẽ, thời đại (0..4), thân, lông, bụng
ROWS = [
    ("garm", hound, 0, (86, 40, 44), (250, 110, 40), (200, 130, 100)),
    ("morva", bat, 0, (92, 34, 66), (214, 40, 62), (232, 170, 170)),
    ("varkas", bonewyrm, 0, BONE, (90, 226, 150), (190, 255, 210)),
    ("hanphong", hound, 0, (108, 142, 186), (190, 236, 255), (232, 244, 255)),
    ("chancellor", spider, 0, (74, 58, 104), (214, 176, 84), (180, 160, 200)),
    ("sandking", scorpion, 1, (190, 134, 66), (214, 84, 44), (246, 218, 160)),
    ("snowqueen", wyvern, 1, (122, 176, 226), (214, 244, 255), (240, 250, 255)),
    ("admiral", kraken, 1, (168, 48, 64), (250, 150, 70), (255, 214, 190)),
    ("major", hound, 2, (92, 104, 78), (236, 130, 50), (190, 190, 160)),
    ("ironking", scorpion, 2, (150, 60, 50), (250, 160, 50), (210, 200, 190)),
    ("warlord", wyvern, 2, (120, 34, 44), (240, 180, 60), (220, 190, 170)),
    ("overseer", bat, 3, (90, 80, 160), (255, 200, 80), (220, 220, 255)),
    ("foreman", kraken, 3, (150, 80, 50), (255, 120, 60), (240, 200, 170)),
    ("librarian", spider, 3, (90, 50, 130), (200, 90, 220), (220, 200, 255)),
    ("legate", wyvern, 4, (150, 60, 90), (255, 160, 130), (240, 200, 220)),
    ("moonlord", bonewyrm, 4, (150, 150, 210), (150, 220, 255), (220, 240, 255)),
    ("mothership", kraken, 4, (60, 140, 120), (140, 255, 210), (200, 255, 230)),
]


def frame(job):
    r, b = job
    _, draw, e, *cols = ROWS[r]
    k = Kit(e, *cols)
    if draw is bonewyrm:
        k.body, k.eye = mix(cols[0], (120, 100, 220), .35 * (e == 4)), WHITE
    if e == 4:   # thú hạm đội: giữ sắc riêng thay vì cùng một màu tím
        k.body = mix(k.body, cols[0], .5)
        k.hot = cols[1]
    p = Pen([.93, .95, .97, .98, .98][e], k.star)
    draw(p, k, b)
    return r, b, p.done((W, H))


if __name__ == "__main__":
    only = [i for i, q in enumerate(ROWS) if len(sys.argv) < 2 or q[0] in sys.argv[1:]]
    sheet = Image.new("RGBA", (W * 2, H * len(ROWS)))
    if len(only) < len(ROWS) and OUT.exists():
        sheet.paste(Image.open(OUT).convert("RGBA"), (0, 0))
    with Pool(4) as pool:
        for r, b, im in pool.imap(frame, [(r, b) for r in only for b in (0, 1)]):
            sheet.paste(im, (b * W, r * H))
    sheet.quantize(255, method=Image.FASTOCTREE, dither=0).save(OUT, optimize=True)
