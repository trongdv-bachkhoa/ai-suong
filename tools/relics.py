"""Mười thần khí, mỗi món năm dáng theo thời đại: gươm, nỏ, sách, giáo tre, song gươm, búa, gậy, cờ lau, thương, ấn.

    python3 tools/relics.py                 ra assets/relics.png: mỗi hàng một món, 5 ô 116x146 rồi 5 ô 34x42 cho bản đồ và danh sách
    python3 tools/relics.py mau.png [món]   chỉ xem thử
Vẽ dựng đứng, mũi lên trên, tâm ở giữa ô.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

from dragon import C, INK, SS, spline, normals
from wild import GOLD, H, STEEL, W, Pen, glowing, mix, pack, ramp

CW, BRONZE, BAMBOO = 116, C('2c1c10', '5e4020', '9c7438', 'e0bc74'), C('16280c', '3c5c1c', '7c9c38', 'd0dc84')
JADE = C('0c2018', '1c4c38', '3c8864', 'a8e4c0')
IVORY = C('6a5a48', 'b8a68a', 'f0e6d0', 'ffffff')


def look(e, fire, neon):
    """m: kim loại lưỡi. t: viền, chuôi. g: phần rực sáng. d: mảng tối."""
    f = glowing(fire)
    m = [C('26282c', '5a5c5c', '96988c', 'e0dcc4'), C('343a50', '7480a0', 'b8c8e0', 'ffffff'), C('0c0d10', '24262d', '4c525e', 'b4bece'), C('04060e', '0a1424', '143048', '58c8dc'), C('0a0826', '1c1c58', '4a58b8', 'dceaff')][e]
    t = [BRONZE, GOLD, STEEL, np.array([mix(neon, (8, 4, 24), q) for q in (.8, .55, .1)] + [mix(neon, (255, 255, 255), .7)]), GOLD][e]
    g = [f, f, f, glowing(neon), glowing(mix(fire, (255, 220, 130), .35))][e]
    return dict(m=m, t=t, g=g, f=f, d=[C('1a1410', '34281c', '54422c'), C('1c1230', '3a2458', '6a4690'), C('0a0a0c', '1a1b20', '34373f'), C('03060e', '081424', '10283c'), C('06041a', '14104a', '2c2c88')][e], e=e, col=tuple(fire))


def sym(p, pts, col, **o):
    for s in (-1, 1):
        p.poly([(x * s, y) for x, y in pts], col, turn=.08 * -s, **o)


def gem(p, x, y, r, g, n=1.35):
    p.poly([(x, y + r * n), (x + r, y), (x, y - r * n), (x - r, y)], g[:3], line=.9)
    p.poly([(x - r * .1, y + r * n * .7), (x + r * .35, y + r * .1), (x - r * .25, y), (x - r * .5, y + r * .2)], g[2:], line=0)


def edge(p, x, y0, y1, w, k, core=1, ang=0, tip=16, waist=.0):
    """Lưỡi kiếm: hai mặt sáng tối, rãnh rực ở giữa. ang: độ nghiêng quanh (x, y0)."""
    c, s = np.cos(np.radians(ang)), np.sin(np.radians(ang))
    R = lambda pts: [(x + u * c - v * s, y0 + u * s + v * c) for u, v in pts]
    L = y1 - y0
    half = [(0, 0), (w, 0), (w * (1 - waist), L * .4), (w * 1.08, L - tip - 8), (w * .72, L - tip * .6), (0, L)]
    p.poly(R([*half, *[(-u, v) for u, v in half[::-1]]]), k['m'], line=1.1)
    p.poly(R(half), k['m'][1:], line=0, turn=.12)
    p.poly(R([(-w, 2), (-w * (1 - waist), L * .4), (-w * 1.08, L - tip - 8), (-w * .72, L - tip * .6), (0, L), (-w * .56, L - tip), (-w * .72, L * .4), (-w * .66, 2)]), k['m'][2:], line=0, turn=.2)
    if core:
        q = w * .2 * core
        p.poly(R([(-q, 3), (q, 3), (q * 1.1, L * .7), (0, L - tip * 1.1), (-q * 1.1, L * .7)]), k['g'], line=.6)


def grip(p, x, y0, y1, w, k, ang=0):
    c, s = np.cos(np.radians(ang)), np.sin(np.radians(ang))
    R = lambda pts: [(x + u * c - v * s, y1 + u * s + v * c) for u, v in pts]
    L = y0 - y1
    p.poly(R([(-w, 0), (w, 0), (w * .85, L), (-w * .85, L)]), k['d'], line=1)
    for i in range(int(-L / 5)):
        p.poly(R([(-w, -i * 5 - 1), (w, -i * 5 - 3), (w, -i * 5 - 5), (-w, -i * 5 - 3)]), k['t'][1:], line=0)
    gem(p, *R([(0, L - 3)])[0], w * 1.25, k['g'] if k['e'] else k['t'])


def horns(p, k, y, list_, col=None):
    """Cặp sừng cong hai bên: (x0, dy0, x1, dy1, x2, dy2, bề rộng)."""
    for x0, a, x1, b, x2, c, w in list_:
        for s in (-1, 1):
            p.horn([(x0 * s, y + a), (x1 * s, y + b), (x2 * s, y + c)], w, k['t'] if col is None else col)


def ring(p, x, y, r, w, col, n=60, gap=0., line=.8):
    a = np.linspace(gap, 2 * np.pi - gap, n) + np.pi / 2
    P = np.stack([np.cos(a), np.sin(a)], 1)
    q = [*(P * (r + w / 2) + (x, y)), *(P * (r - w / 2) + (x, y))[::-1]]
    p.poly([tuple(v) for v in q], col, line=line)


def halo(p, k, y, r):
    """Vầng sau lưng: từ thời máy móc thì là vòng số, thời sao là mặt trời gai."""
    e = k['e']
    if e < 3:
        return
    if e == 3:
        for i in range(4):
            a = np.linspace(i * np.pi / 2 + .2, i * np.pi / 2 + 1.25, 16)
            P = np.stack([np.cos(a), np.sin(a)], 1)
            p.poly([*(P * (r + 1.6) + (0, y)), *(P * (r - 1.6) + (0, y))[::-1]], k['t'][1:], line=.6)
    else:
        for i in range(16):
            a = i * np.pi / 8 + .2
            p.horn([(np.cos(a) * r, y + np.sin(a) * r), (np.cos(a) * (r + (15 if i % 2 else 8)), y + np.sin(a) * (r + (15 if i % 2 else 8)))], 4.4, k['g'])
        ring(p, 0, y, r, 3.4, GOLD, line=.8)


def shards(p, k, pts):
    if k['e'] >= 3:
        for x, y, r in pts:
            for s in (-1, 1):
                gem(p, x * s, y, r, k['g'], 1.9)


def accor(p, k):
    e = k['e']
    halo(p, k, 88, 34)
    grip(p, 0, 9, 30, 3.6, k)
    edge(p, 0, 34, [122, 128, 131, 136, 140][e], [9, 10, 12, 12, 12][e], k, 1.1, waist=.12 if e else 0)
    if e >= 1:   # gai lưng rồng dọc hai sống
        for i in range([0, 2, 3, 3, 4][e]):
            for s in (-1, 1):
                p.horn([(s * 9, 50 + i * 15), (s * 15, 55 + i * 15), (s * 18, 65 + i * 15)], 6, k['t'])
    horns(p, k, 34, [(4, 0, 18, -4, 26, [6, 10, 12, 14, 18][e], 9), *([(6, -2, 20, -12, 32, -6, 6)] if e else []), *([(8, 4, 24, 8, 34, 24, 5)] if e > 2 else [])])
    sym(p, [(0, 25), (9, 28), (13, 35), (7, 43), (0, 46)], k['t'], line=1)   # đầu rồng ngậm lưỡi
    sym(p, [(3, 36), (9, 39), (8, 35)], k['g'][1:], line=.6)
    gem(p, 0, 31, 4.2, k['g'])
    shards(p, k, [(27, 74, 3.4), (22, 104, 2.6)])


def dean(p, k):
    e, n = k['e'], [3, 3, 5, 5, 7][k['e']]
    halo(p, k, 84, 36)
    for i in range(n):   # chùm tên xòe
        a = np.radians((i - (n - 1) / 2) * [9, 10, 10, 11, 10][e])
        c, s = np.sin(a), np.cos(a)
        at = lambda u, v: (c * u + s * v, 62 + s * u - c * v)
        L = [66, 68, 68, 70, 74][e] - abs(i - (n - 1) / 2) * 5
        p.poly([at(0, -1.1), at(L - 8, -1.1), at(L - 8, 1.1), at(0, 1.1)], k['t'], line=.7)
        p.poly([at(L - 12, -4), at(L, 0), at(L - 12, 4), at(L - 9, 0)], k['g'] if i % 2 == 0 or e > 2 else k['m'], line=.8)
    p.poly([(-5, 8), (5, 8), (6.5, 40), (5, 84), (-5, 84), (-6.5, 40)], k['d'], line=1.1)   # thân nỏ
    p.poly([(-2, 12), (2, 12), (2, 82), (-2, 82)], k['g'] if e > 1 else k['t'], line=.6)
    p.poly([(-7, 5), (7, 5), (9, 14), (0, 19), (-9, 14)], k['t'], line=1)
    f = [3, 4, 5, 5, 6][e]
    for s in (-1, 1):   # cánh nỏ là lông đại bàng
        for i in range(f):
            y = 74 - i * 4.6
            p.horn([(s * 5, y), (s * (24 + i * 1.5), y + 12 - i * 5), (s * ([44, 47, 50, 50, 53][e] - i * 5), y - 4 - i * 7)], 8.6 - i * .5, k['m'] if i % 2 == 0 else k['t'])
        p.horn([(s * 4, 78), (s * 26, 92), (s * [44, 48, 50, 52, 54][e], 72)], 7, k['t'])
    for s in (-1, 1):
        a, b = np.array([s * 43., 72.]), np.array([0, 48.])
        d = (b - a) / np.hypot(*(b - a))
        q = np.array([-d[1], d[0]]) * .7
        p.poly([a + q, b + q, b - q, a - q], k['g'][2:], line=.5)
    gem(p, 0, 80, 6, k['g'])
    gem(p, 0, 48, 3.6, k['g'])


def silke(p, k):
    e = k['e']
    halo(p, k, 66, 42)
    for s in (-1, 1):   # rắn quấn sau gáy sách
        P = [(s * 2, 26), (s * 22, 18), (s * 40, 34), (s * 46, 62), (s * 34, 86), (s * 38, 104), (s * 28, [108, 112, 116, 120, 124][e])]
        Q = spline(P, 60)
        N, r = normals(Q), np.interp(np.linspace(0, 1, 60), [0, .5, .9, 1], [2, 5.4, 4, 5])[:, None]
        p.poly([*(Q + N * r), *(Q - N * r)[::-1]], IVORY if e < 2 else k['m'], line=1)
        for i in range(4, 54, 5):
            gem(p, *Q[i], 1.7, k['g'], 1)
        x, y = Q[-1]
        p.poly([(x + s * 4, y - 6), (x + s * 5, y + 4), (x - s * 3, y + 8), (x - s * 15, y + 3), (x - s * 6, y + .5), (x - s * 13, y - 5), (x - s * 3, y - 6)], IVORY if e < 2 else k['m'], line=1)
        p.poly([(x - s * 1, y + 4.4), (x - s * 6, y + 3.4), (x - s * 2, y + 1.6)], k['g'][1:], line=.5)
    sym(p, [(0, 32), (38, 40), (39, 90), (0, 82)], k['d'], line=1.2)   # bìa
    for i in range(3):
        sym(p, [(0, 36 + i * 2), (35 - i, 43 + i * 2), (35 - i, 90 + i * 1.5), (18, 92 + i), (0, 84 + i)], IVORY[1:] if e < 3 else k['m'][:3], line=.7)
    for s in (-1, 1):
        for i in range(6):   # hàng chữ cổ cháy sáng
            y = 80 - i * 6.4
            for j in range(4):
                if (i * 3 + j * 5 + (s > 0)) % 4:
                    x = 5 + j * 7
                    dy = x * .18
                    p.poly([(s * x, y + dy), (s * (x + 4.6), y + dy + .8), (s * (x + 4.6), y + dy - 1.6), (s * x, y + dy - 2.4)], (k['g'] if e else BRONZE)[:3], line=0)
        p.poly([(s * 33, 38), (s * 40, 39), (s * 41, 50)], k['t'], line=.9)
        p.poly([(s * 32, 91), (s * 41, 92), (s * 41, 80)], k['t'], line=.9)
    p.poly([(-3, 30), (3, 30), (2.4, 86), (-2.4, 86)], k['t'], line=1)
    gem(p, 0, 62, [6, 7, 8, 9, 10][e], k['g'])
    for i in range([0, 2, 3, 4, 6][e]):   # trang bay ra
        a = np.radians(90 + (i - ([0, 2, 3, 4, 6][e] - 1) / 2) * 24)
        x, y = np.cos(a) * 24, 90 + np.sin(a) * 30
        p.poly([(x - 5, y - 6), (x + 3, y - 7), (x + 6, y + 5), (x - 2, y + 7)], IVORY[1:] if e < 3 else k['g'], line=.7)


def lucas(p, k):
    e = k['e']
    sh = [BAMBOO, BAMBOO, k['m'], k['m'], JADE][e]
    halo(p, k, 96, 26)
    for i in range(6):   # đốt tre
        y = 4 + i * 14.5
        p.poly([(-3.4, y), (3.4, y), (3, y + 7), (3.6, y + 14), (-3.6, y + 14), (-3, y + 7)], sh, line=1)
        p.poly([(-4.6, y + 12.4), (4.6, y + 12.4), (4.6, y + 15.4), (-4.6, y + 15.4)], k['t'], line=.7)
        if e > 1:
            p.poly([(-.9, y + 2), (.9, y + 2), (.9, y + 11), (-.9, y + 11)], k['g'], line=0)
    for s, y, a, L in [(-1, 40, 24, 24), (1, 54, 30, 25), (-1, 70, 34, 24), (1, 26, 14, 20)][:[3, 4, 4, 4, 4][e]]:   # lá tre sắc như dao
        c, d = np.cos(np.radians(a)), np.sin(np.radians(a))
        at = lambda u, v: (s * (4 + c * u - d * v), y + d * u + c * v)
        for m, z in ((0, 1.), (9, .72)):
            p.poly([at(0, 0 - m), at(L * z * .4, 3.6 - m), at(L * z, 1 - m), at(L * z * .4, -3 - m)], sh if e < 2 else k['m'], line=.8)
    for s in (-1, 1):   # tua lửa dưới cổ giáo
        for i, (x, y) in enumerate([(12, 74), (18, 82), (21, 92)]):
            p.horn([(s * 3, 90), (s * x, 88 - i * 2), (s * (x + 3), y - 6)], 6, k['f'] if e != 3 else k['g'])
    top = [130, 134, 137, 139, 142][e]
    if e >= 1:
        horns(p, k, 94, [(4, 0, 14, 6, 16, 22 + e * 2, 7)] + ([(5, -2, 24, 0, 27, 20, 6)] if e > 2 else []), k['m'])
    edge(p, 0, 92, top, [7, 8, 9, 9, 10][e], k, 1.2, tip=20, waist=-.25)
    sym(p, [(0, 86), (7, 89), (9, 95), (0, 99)], k['t'], line=1)
    gem(p, 0, 92, 3.8, k['g'])
    shards(p, k, [(24, 112, 3), (30, 66, 2.4)])


def rina(p, k):
    e = k['e']
    halo(p, k, 74, 38)
    for i, s in enumerate((1, -1)):
        a = s * 25
        x, y = s * 20, 36
        edge(p, x, y, y + [92, 96, 100, 102, 106][e], [6, 6.5, 7.5, 7.5, 8][e], k, 1.1, a, tip=20, waist=.15)
        c, d = np.cos(np.radians(a)), np.sin(np.radians(a))
        R = lambda u, v: (x + u * c - v * d, y + u * d + v * c)
        if e >= 2:   # răng cưa vuốt hổ dọc sống ngoài
            for j in range(4):
                p.horn([R(s * 6, 22 + j * 14), R(s * 12, 25 + j * 14), R(s * 13, 34 + j * 14)], 5, k['g'] if e > 2 else k['t'])
        p.horn([R(-2, 0), R(-10, -1), R(-15, 7)], 6, k['t'])
        p.horn([R(2, 0), R(10, -1), R(15, 7)], 6, k['t'])
        p.poly([R(-2.8, 0), R(2.8, 0), R(2.6, -20), R(-2.6, -20)], k['d'], line=1)
        for j in range(3):
            p.poly([R(-2.8, -3 - j * 6), R(2.8, -5 - j * 6), R(2.8, -7 - j * 6), R(-2.8, -5 - j * 6)], k['t'][1:], line=0)
        gem(p, *R(0, -22), 3.6, k['g'])
        gem(p, *R(0, 1), 4, k['g'])
        for j in range(2 + (e > 0)):   # dải lụa đỏ
            q = R(0, -22)
            p.horn([q, (q[0] + s * (6 + j * 2), q[1] - 4 + j * 5), (q[0] + s * (11 + j * 2), q[1] + 3 + j * 9), (q[0] + s * (20 - j), q[1] + 1 + j * 13)], 4.6, k['f'] if e != 3 else k['g'])
    gem(p, 0, 78, [0, 5, 6, 7, 8][e] or 4, k['g'])


def boren(p, k):
    e = k['e']
    halo(p, k, 98, 38)
    p.poly([(-4, 4), (4, 4), (3.4, 118), (-3.4, 118)], k['d'], line=1.1)
    for y in range(10, 74, 9):
        p.poly([(-4.2, y), (4.2, y + 2.4), (4.2, y + 5), (-4.2, y + 2.6)], k['t'], line=.5)
    gem(p, 0, 6, 5.5, k['g'] if e else k['t'])
    z = [.9, 1, 1.06, 1.08, 1.14][e]
    for s in (-1, 1):
        B = [(2, 86), (12, 88), (26, 74), (40, 70), (45, 96), (39, 124), (25, 120), (12, 108), (2, 110)]
        Q = [(s * x * z, 98 + (y - 98) * z) for x, y in B]
        p.poly(Q, k['m'], line=1.2, turn=-.05 * s)
        E = [(26, 74), (40, 70), (45, 96), (39, 124), (25, 120), (34, 112), (38, 97), (34, 82)]
        p.poly([(s * x * z, 98 + (y - 98) * z) for x, y in E], k['m'][2:], line=.6, turn=.12)
        p.poly([(s * x * z, 98 + (y - 98) * z) for x, y in [(12, 96), (30, 86), (33, 98), (30, 110)]], k['g'] if e else k['t'], line=.8)
        if e >= 1:   # ngà voi
            for i in range([0, 1, 2, 2, 3][e]):
                p.horn([(s * 8, 84 - i * 8), (s * (20 + i * 2), 74 - i * 10), (s * (30 + i * 2), 84 - i * 14)], 6.4, IVORY)
    p.poly([(-9, 84), (9, 84), (11, 98), (9, 112), (-9, 112), (-11, 98)], k['t'], line=1.1)
    gem(p, 0, 98, 6.4, k['g'])
    p.horn([(0, 110), (0, 122), (0, [130, 134, 138, 140, 143][e])], 9, k['m'] if e < 3 else k['g'])
    shards(p, k, [(50, 126, 3), (24, 52, 2.6)])


def sisa(p, k):
    e = k['e']
    p.poly([(-2.9, 3), (2.9, 3), (2.6, 84), (-2.6, 84)], k['d'] if e else BRONZE, line=1.1)
    for y in (14, 34, 54, 72):
        p.poly([(-4.4, y), (4.4, y), (4.4, y + 4), (-4.4, y + 4)], k['t'], line=.7)
    p.horn([(0, 12), (0, 6), (0, 0)], 7, k['t'])
    Y, r = 104, [20, 22, 24, 25, 25][e]
    n = [8, 10, 12, 14, 14][e]
    for i in range(n):   # tia nắng mặt trống
        a = np.pi / 2 + i * 2 * np.pi / n
        q = r + [6, 8, 9, 10, 11][e] * (1 if i % 2 == 0 else .6)
        if Y + np.sin(a) * q > 74:
            p.horn([(np.cos(a) * (r - 1), Y + np.sin(a) * (r - 1)), (np.cos(a) * q, Y + np.sin(a) * q)], 6, k['g'] if e > 1 or i % 2 else k['t'])
    ring(p, 0, Y, r - 1, 6, k['t'], line=1.1)
    ring(p, 0, Y, r - 8, 2.4, k['g'], line=.7)
    for i in range(8):   # ngôi sao giữa mặt trống
        a = i * np.pi / 4 + np.pi / 2
        p.poly([(np.cos(a) * (r - 11), Y + np.sin(a) * (r - 11)), (np.cos(a + .39) * 4, Y + np.sin(a + .39) * 4), (0, Y), (np.cos(a - .39) * 4, Y + np.sin(a - .39) * 4)], k['g'], line=.6)
    gem(p, 0, Y, 4.6, k['f'], 1)
    for s in (-1, 1):   # đôi cánh chim lạc đỡ mặt trống, vòng treo
        for i in range([2, 3, 4, 4, 5][e]):
            p.horn([(s * 3, 82 - i * 2), (s * (20 + i), 78 - i * 6), (s * (38 - i * 3), 92 - i * 9)], 6.4, k['m'] if i % 2 else k['t'])
        ring(p, s * 15, 66 if e < 2 else 58, 5, 2, k['t'], 30)
    shards(p, k, [(40, 118, 3), (34, 50, 2.4)])


def young(p, k):
    e = k['e']
    pole = BAMBOO if e == 0 else k['m']
    p.poly([(-24, 2), (-18.6, 2), (-18.6, 122), (-23.4, 122)], pole, line=1)
    for y in (20, 50, 80):
        p.poly([(-25, y), (-17.6, y), (-17.6, y + 4), (-25, y + 4)], k['t'], line=.7)
    cloth = [C('5c1c14', '9c3422', 'cc5c34', 'f0a060'), C('1c2c6c', '2c4cb0', '4c80e0', 'b0d8ff'), C('101420', '1c2c4c', '34588c', 'a0ccff'), k['m'], C('140c48', '2c2490', '5058d8', 'c8d8ff')][e]
    L = [44, 52, 58, 60, 64][e]   # lá cờ phần phật, đuôi xẻ
    f = lambda x, y: (-19 + x, y + np.sin(x / 9.) * (1 + x / 14) - x * .06)
    up = [f(x, 114) for x in np.linspace(0, L, 16)]
    lo = [f(x, 66 + (3 if e else 6)) for x in np.linspace(0, L, 16)]
    p.poly([*up, f(L - 14, 98), f(L + 3, 92), f(L - 14, 84), *lo[::-1]], cloth, line=1.2)
    for i in range(3):
        a, b = [f(x, 108 - i * 14) for x in np.linspace(4, L - 14, 12)], [f(x, 105 - i * 14) for x in np.linspace(4, L - 14, 12)]
        p.poly([*a, *b[::-1]], cloth[2:] if i != 1 else cloth[:2], line=0)
    c = f(L * .42, 92)
    n = 8 if e else 5
    for i in range(n):   # mặt trời trên cờ
        a = i * 2 * np.pi / n + .3
        p.horn([(c[0] + np.cos(a) * 8, c[1] + np.sin(a) * 8), (c[0] + np.cos(a) * 15, c[1] + np.sin(a) * 15)], 5, k['g'] if e else BRONZE[1:])
    ring(p, *c, 7.4, 3, k['t'], 30)
    gem(p, *c, 5, k['g'], 1.1)
    for i in range([7, 7, 9, 9, 11][e]):   # bông lau, về sau là lông lửa băng
        a = np.radians(90 + (i - ([7, 7, 9, 9, 11][e] - 1) / 2) * 13)
        R = 20 if i % 2 else 26
        p.horn([(-21, 116), (-21 + np.cos(a) * R * .6, 116 + np.sin(a) * R * .6), (-21 + np.cos(a) * R * 1.15, 114 + np.sin(a) * R)], 5, IVORY if e < 2 else k['g'] if i % 2 else k['m'])
    if e >= 1:
        for i in range([0, 2, 2, 3, 3][e]):
            q = [f(x, 68 - i * 5) for x in (2, 14, 26, 40 + i * 5)]
            p.horn([q[0], (q[1][0], q[1][1] - 5), (q[2][0], q[2][1] + 3), (q[3][0], q[3][1] - 9)], 4, k['g'])
    gem(p, -21, 118, 4.6, k['g'])
    if e >= 3:
        for x, y in ((40, 124), (30, 40), (-40, 92), (-38, 40)):
            gem(p, x, y, 3, k['g'], 1.9)


def mai(p, k):
    e = k['e']
    halo(p, k, 82, 32)
    p.poly([(-3, 4), (3, 4), (2.8, 80), (-2.8, 80)], k['d'], line=1.1)
    for i in range(5):
        p.poly([(-3.6, 10 + i * 12), (3.6, 13 + i * 12), (3.6, 16 + i * 12), (-3.6, 13 + i * 12)], k['t'], line=.5)
    p.horn([(0, 14), (0, 7), (0, -1)], 8, k['g'])
    f = [3, 4, 5, 6, 7][e]
    for s in (-1, 1):   # cánh phụng bung hai bên cổ thương
        for i in range(f):
            a = np.radians(62 - i * [24, 22, 21, 20, 19][e])
            R = [36, 40, 42, 44, 46][e] - i * 2.4
            p.horn([(s * 4, 78), (s * (4 + np.cos(a) * R * .55 + 4), 76 + np.sin(a) * R * .55), (s * (4 + np.cos(a - .14) * R), 78 + np.sin(a + .1) * R)], 9 - i * .4, (k['f'] if i % 2 == 0 else k['t']) if e != 3 else (k['g'] if i % 2 == 0 else k['m']))
    edge(p, 0, 80, [128, 132, 136, 139, 142][e], [8, 9, 10, 10, 11][e], k, 1.3, tip=26, waist=-.3)
    sym(p, [(0, 70), (8, 74), (12, 84), (5, 92), (0, 94)], k['t'], line=1)
    p.poly([(0, 90), (4.6, 85), (5, 79), (0, 74), (-5, 79), (-4.6, 85)], k['g'], 20, line=.9)   # quả trứng
    p.poly([(-1, 88), (-3, 84), (-2.4, 81), (-.6, 84)], k['g'][3:], line=0)
    shards(p, k, [(30, 120, 3), (24, 44, 2.6)])


def mistking(p, k):
    e = k['e']
    halo(p, k, 70, 46)
    J = [JADE, JADE, k['m'], k['m'], C('1a0c40', '3c2480', '7a5ce0', 'e4d4ff')][e]
    if e >= 1:   # xích treo
        for s in (-1, 1):
            for i in range([0, 3, 4, 4, 5][e]):
                ring(p, s * (36 + i * 3.4), 66 + i * 11, 4.6, 2, k['t'], 24, line=.7)
    sym(p, [(0, 14), (36, 20), (38, 34), (0, 30)], k['t'], line=1.2)   # mặt ấn
    sym(p, [(0, 30), (38, 34), (34, 62), (0, 60)], J, line=1.2)
    sym(p, [(0, 60), (34, 62), (27, 72), (0, 72)], k['t'], line=1)
    for s in (-1, 1):   # chữ triện cháy sáng trên hai mặt
        for a, b, c, d in ((6, 53, 28, 3), (6, 45, 14, 3), (24, 48, 3.4, 13), (6, 37, 3.4, 11), (13, 39, 12, 3)):
            p.poly([(s * a, b + a * .06), (s * (a + c), b + (a + c) * .06), (s * (a + c), b - d + (a + c) * .06), (s * a, b - d + a * .06)], k['g'], line=.5)
    # rùa đội mai trên đỉnh ấn
    p.poly([(-26, 72), (-24, 84), (-12, [98, 100, 102, 104, 106][e]), (0, [102, 105, 108, 110, 112][e]), (12, [98, 100, 102, 104, 106][e]), (24, 84), (26, 72)], J, 60, line=1.2)
    for x, y in ((-13, 82), (0, 90), (13, 82)):
        p.poly([(x - 6, y), (x - 3, y + 6), (x + 3, y + 6), (x + 6, y), (x + 3, y - 6), (x - 3, y - 6)], k['t'], line=.8)
        gem(p, x, y, 2.8, k['g'], 1)
    for i in range([3, 5, 5, 7, 7][e]):   # gai mai
        a = np.radians(90 + (i - ([3, 5, 5, 7, 7][e] - 1) / 2) * 21)
        p.horn([(np.cos(a) * 18, 80 + np.sin(a) * 20), (np.cos(a) * 27, 80 + np.sin(a) * [32, 34, 36, 38, 42][e])], 7, k['t'] if i % 2 else k['m'])
    for s in (-1, 1):   # đầu rồng hai bên
        p.poly([(s * 22, 70), (s * 30, 82), (s * 42, 86), (s * 52, 78), (s * 42, 77), (s * 50, 71), (s * 38, 68)], J, line=1)
        p.poly([(s * 36, 82), (s * 42, 82), (s * 38, 79)], k['g'][1:], line=.5)
        p.horn([(s * 32, 82), (s * 36, 92), (s * 46, 98)], 5, k['t'])
    if e >= 3:
        for x, y in ((40, 118), (-40, 118), (0, 134)):
            gem(p, x, y, 3.4, k['g'], 1.9)


#         món         lửa của từng tướng      neon thời máy móc
RELICS = [(accor, (70, 200, 255), (60, 240, 255)), (dean, (255, 176, 60), (90, 255, 150)), (silke, (190, 90, 255), (255, 60, 200)), (lucas, (255, 120, 50), (90, 160, 255)), (rina, (255, 56, 70), (255, 50, 140)),
          (boren, (255, 140, 40), (255, 190, 40)), (sisa, (255, 206, 80), (255, 240, 130)), (young, (90, 190, 255), (70, 220, 255)), (mai, (255, 110, 40), (255, 90, 190)), (mistking, (160, 110, 255), (110, 255, 220))]


def frame(job):
    r, e = job
    draw, fire, neon = RELICS[r]
    p = Pen(.97, -2, 0)
    k = look(e, fire, neon)
    draw(p, k)
    if e == 4:
        dark = np.zeros(p.x.shape, bool)
        for c in [*k['m'][:3], *k['d']]:
            dark |= (p.a[..., :3] == c.astype(np.uint8)).all(-1) & (p.a[..., 3] > 0)
        cell = (np.floor(p.x).astype(int) * 73 + np.floor(p.y).astype(int) * 151) % 37
        p.a[dark & (cell == 0)] = (255, 255, 255, 255)
    return p.done().crop(((W - CW) // 2, 0, (W + CW) // 2, H))


if __name__ == '__main__':
    from multiprocessing import Pool
    only = [i for i, q in enumerate(RELICS) if len(sys.argv) < 3 or q[0].__name__ in sys.argv[2:]]
    J = [(r, e) for r in only for e in range(5)]
    with Pool(4) as q:
        ims = dict(zip(J, q.imap(frame, J)))
    if len(sys.argv) > 1:
        half = (len(only) + 1) // 2 if len(only) > 3 else len(only)
        o = Image.new('RGBA', (CW * 5 * (2 if half < len(only) else 1), H * half), (38, 42, 66, 255))
        for (r, e), im in ims.items():
            i = only.index(r)
            o.alpha_composite(im, (e * CW + (i // half) * CW * 5, i % half * H))
        o.resize((round(o.width * 1.7), round(o.height * 1.7)), 0).convert('RGB').save(sys.argv[1])
    else:
        o = Image.new('RGBA', (CW * 5 + 300 + 170, H * len(RELICS)))
        for (r, e), im in ims.items():
            o.paste(im, (e * CW, r * H))
            for x, mw, mh in ((CW * 5, 60, 76), (CW * 5 + 300, 34, 42)):   # cỡ bay sau lưng, cỡ biểu tượng
                q = np.asarray(im.convert('RGBa').resize((mw - 1, mh), Image.LANCZOS).convert('RGBA')).copy()
                q[..., 3] = np.where(q[..., 3] > 100, 255, 0)
                o.paste(Image.fromarray(q), (x + e * mw, r * H))
        pack(o, Path(__file__).resolve().parent.parent / 'assets/relics.png')
