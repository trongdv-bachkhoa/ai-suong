"""Sáu thần thú đời đầu vẽ lại cho dữ, cùng chất với rồng của Accor (tools/dragon.py): đại bàng, kỳ lân, hổ, chim lạc, rắn, voi.

    python3 tools/wild.py                 ra assets/wild.png: mỗi hàng một con, 10 ô 180x146 rồi 10 ô 40x40 cho bản đồ
    python3 tools/wild.py mau.png [con]   chỉ xem thử
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

from dragon import C, INK, SS, Art, halo, normals, spline

W, H = 180, 146
BONE = C('6a5a48', 'b8a68a', 'f0e6d0', 'ffffff')
GOLD = C('7a4a10', 'c88a20', 'f8c844', 'fff2b0')
STEEL = C('30343c', '5c626e', '98a0ae', 'e8eef6')
mix = lambda a, b, t: np.array(a, float) * (1 - t) + np.array(b, float) * t
ramp = lambda c: np.array([mix(c, (6, 4, 16), .82), mix(c, (8, 6, 24), .62), mix(c, (10, 8, 30), .32), np.array(c, float), mix(c, (255, 255, 240), .42)])
glowing = lambda c: np.array([mix(c, (60, 0, 20), .5), np.array(c, float), mix(c, (255, 240, 160), .5), mix(c, (255, 255, 230), .85)])


def look(e, base, fire, neon, pale=None):
    """Màu một con ở một thời. pale: con vốn lông trắng thì đưa sẵn thang màu."""
    body, f = ramp(base) if pale is None else pale, glowing(fire)
    k = dict(body=body, belly=ramp(mix(base, (30, 26, 34), .55)), fin=body[:4], edge=f[:3], trim=BONE, silk=f, eye=tuple(fire), glow=tuple(fire))
    if e == 1:
        k.update(trim=GOLD, edge=GOLD[1:], fin=np.array([mix(c, (20, 10, 40), .2) for c in body[:4]]))
    if e == 2:
        st = C('08080b', '141519', '24262d', '3e434e', '8e98a8') if pale is None else C('14151b', '343842', '646c7c', 'a0aabc', 'eef4fc')
        k.update(body=st, fin=C('16181c', '2c3038', '4c525e', 'a4aebc'), trim=STEEL, belly=C('14151a', '22252c', '383c46', '5a606c'))
    if e == 3:
        n, m = glowing(neon[0]), glowing(neon[1])
        k.update(body=C('03060e', '071222', '0c2036', '123852', '38a0b0'), fin=np.array([mix(neon[0], (2, 6, 16), t) for t in (.93, .82, .62, .1)]), edge=m[1:], trim=np.array([mix(neon[1], (8, 4, 24), t) for t in (.75, .5, .1)] + [n[3]]), silk=m, belly=n, eye=tuple(neon[1]), glow=tuple(neon[0]))
    if e == 4:
        deep = mix(base, (56, 40, 150), .72)
        k.update(body=ramp(deep), fin=np.array([mix(deep, (6, 4, 24), .7), mix(deep, (10, 6, 40), .3), mix(deep, (150, 160, 255), .35), mix(fire, (255, 255, 255), .72)]), edge=GOLD[1:], trim=GOLD, silk=glowing(mix(fire, (255, 200, 90), .4)), belly=GOLD)
    return k


class Pen(Art):
    """Như Art nhưng mỗi mảng chỉ tính trong khung bao của nó, vì mỗi con có vài trăm mảng."""

    def __init__(self, k, lift, dx):
        super().__init__(k, lift)
        self.dx = dx
        self.x = self.x - dx / k

    def mask(self, pts, smooth=0):
        s, m = self.box(pts, smooth, 1)
        full = np.zeros(self.x.shape, bool)
        full[s] = m
        return full

    def box(self, pts, smooth, pad):
        P = np.array(spline(list(pts) + [pts[0]], smooth) if smooth else pts, float)
        P = np.stack([(P[:, 0] * self.k + self.dx + W / 2) * SS, (self.base - P[:, 1] * self.k) * SS], 1)
        lo = np.maximum(0, np.floor(P.min(0)).astype(int) - pad)
        hi = np.maximum(lo + 1, np.minimum((W * SS, H * SS), np.ceil(P.max(0)).astype(int) + pad))
        im = Image.new('L', tuple(int(v) for v in hi - lo))
        ImageDraw.Draw(im).polygon([tuple(q) for q in P - lo], fill=255)
        return np.s_[lo[1]:hi[1], lo[0]:hi[0]], np.asarray(im) > 127

    def poly(self, pts, ramp, smooth=0, line=1, turn=0):
        s, m = self.box(pts, smooth, 40)
        full, self.a = self.a, self.a[s]
        if line:
            self.ink(m, line)
        self.tone(m, self.light(m, turn), ramp)
        self.a = full

    def flat(self, pts, col, smooth=0):
        s, m = self.box(pts, smooth, 1)
        self.a[s][m] = (*[int(c) for c in col], 255)


def limb(p, pts, ws, col, line=1, turn=0, n=40):
    """Khối thon theo đường cong, bề rộng đổi theo ws."""
    P = spline(pts, n)
    N, r = normals(P), np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(ws)), ws)[:, None] / 2
    a, c = P[0] - (P[1] - P[0]) / max(.01, np.hypot(*(P[1] - P[0]))) * r[0], P[-1] + (P[-1] - P[-2]) / max(.01, np.hypot(*(P[-1] - P[-2]))) * r[-1]
    return p.poly([a, *(P + N * r), c, *(P - N * r)[::-1]], col, line=line, turn=turn)


def ray(p, x, y, a, L, w, col, bend=0.):
    """Gai nhọn hơi cong."""
    a = np.radians(a)
    c, s = np.cos(a), np.sin(a)
    p.horn([(x, y), (x + c * L * .5 - s * bend * L, y + s * L * .5 + c * bend * L), (x + c * L, y + s * L)], w, col, 14)


def flames(p, x, y, dirs, k, b=0):
    for i, (a, L, w) in enumerate(dirs):
        ray(p, x, y, a + b * (3 if i % 2 else -3), L, w, k['silk'], .14)


def eye(p, J, k, s=1.):
    """Hốc mắt tối, mắt rực, vệt lửa kéo ra sau."""
    q = lambda *v: J([(a * s, c * s) for a, c in v])
    p.flat(q((-6, 5), (4, 5), (12, 0), (9, -4), (1, -4), (-5, -1)), INK)
    p.poly(q((9.6, -.8), (2, 3), (-6, 5), (-17, 11), (-7, 2), (1, -2.4), (6, -2.8)), k['silk'][:3], line=0)
    p.flat(q((8.4, -.9), (2.4, 1.8), (2.6, -1), (6, -2)), (255, 240, 190))


def turned(x, y, z, deg, hinge=(0, 0), jaw=0.):
    """Hệ tọa độ đầu: J cho sọ, D cho hàm dưới há quanh khớp."""
    ct, st = np.cos(np.radians(deg)) * z, np.sin(np.radians(deg)) * z
    J = lambda pts: [(x + u * ct - v * st, y + u * st + v * ct) for u, v in pts]
    co, si, (hu, hv) = np.cos(np.radians(jaw)), np.sin(np.radians(jaw)), hinge
    D = lambda pts: J([(hu + (u - hu) * co - (v - hv) * si, hv + (u - hu) * si + (v - hv) * co) for u, v in pts])
    return J, D


def fang(p, J, u, v, L, w=2., lean=.6):
    p.poly(J([(u - w, v), (u + lean, v + L), (u + w, v)]), BONE[1:], line=.6)


def throat(p, J, D, k, a, c):
    """Lửa trong họng giữa mép trên a và mép dưới c."""
    p.flat([*J(a), *D(c)], (30, 3, 12))
    x0, y0 = np.mean([J(a[:1])[0], D(c[-1:])[0]], 0)
    for r, col in ((8, k['silk'][0]), (5.6, k['silk'][1]), (3, k['silk'][2])):
        m = p.mask([*J(a), *D(c)]) & ((p.x - x0) ** 2 / 2.4 + (p.y - y0) ** 2 < r * r)
        p.a[m] = (*col.astype(int), 255)


def plate(p, pts, k, e, smooth=0):
    """Giáp theo thời: vàng, thép có đinh rực, tấm neon, vàng sao."""
    if not e:
        return
    c = np.mean(pts, 0)
    p.poly(pts, [None, GOLD, STEEL, k['fin'], GOLD][e], smooth, line=.9)
    q = (np.array(pts) - c) * .52 + c
    if e == 3:
        p.poly([tuple(v) for v in q], k['silk'][1:], smooth, line=.5)
    else:
        p.poly([(c[0], c[1] + 3), (c[0] + 2.6, c[1]), (c[0], c[1] - 3), (c[0] - 2.6, c[1])], k['silk'], line=.6)


def paw(p, x, y, k, L=7, n=4, w=13, col=None):
    limb(p, [(x - w * .3, y + 4), (x + w * .45, y + 3)], [9, 8], k['body'] if col is None else col, turn=.06)
    for i in range(n):
        ray(p, x - w * .1 + i * w * .25, y + 1, -62 + i * 7, L, 3.2, k['trim'], .16)


# ---- đại bàng: bổ nhào, cánh dựng, vuốt chìa về trước
def eagle(p, k, e, b):
    q, fl = [.86, .94, .98, 1, 1][e], b * 5
    halo(p, 2, 70, 40, e, k)
    far = {**k, 'fin': k['body'][:4]}
    def wing(x, y, a0, step, L0, kk, s):
        for i in range(7):
            p.blade(x, y, a0 + i * step - fl * s, (L0 - abs(i - 2) * 5) * q, 14, kk, .1 * s)
        for i in range(5):
            p.blade(x, y, a0 + 8 * s + i * step * 1.1 - fl * s, (L0 * .56 - i * 2) * q, 13, {**kk, 'fin': kk['body'][1:]}, .1 * s)
    wing(12, 66, 58, 9, 78, far, 1)
    for i in range(5):
        p.blade(-14, 46, 196 + i * 11 + b * 2, 50 - i * 3, 11, k if i % 2 else far, .08)
    limb(p, [(-4, 40), (10, 34), (22, 26 + b)], [17, 13, 7], k['body'][:4])
    for a in (-80, -48, -18, 12):
        ray(p, 23, 25 + b, a, 14, 5, k['trim'], .2)
    limb(p, [(-22, 42), (-8, 50), (12, 62), (28, 74 + b)], [16, 34, 34, 22], k['body'])
    for r in range(4):   # lông ngực xếp lớp
        for i in range(4):
            x, y = -6 + r * 7 + i * 3, 40 + r * 8 - i * 1.4 + (3 - i) * 5
            ray(p, x, y, 214 - r * 4, 11, 6, k['fin'] if (r + i) % 2 else k['body'][1:], .1)
    limb(p, [(6, 42), (20, 40), (34, 33 + b)], [21, 15, 8], k['body'])
    for a in (-74, -40, -10, 20):
        ray(p, 35, 32 + b, a, 17, 6, k['trim'], .2)
    plate(p, [(12, 72), (24, 66), (26, 52), (14, 46), (6, 58)], k, e)
    wing(-4, 66, 108, 12, 88, k, -1)
    limb(p, [(6, 62), (-10, 84 - fl * .6), (-26, 98 - fl)], [18, 13, 5], k['body'], turn=.08)
    if e == 2:
        for a in (128, 150, 172):
            c, s = np.cos(np.radians(a)), np.sin(np.radians(a))
            p.disc(-4 + c * 34, 66 + s * 34 - fl * .5, 2, k['glow'])
    J, D = turned(36, 82 + b, 1.12, -14, (2, -5), -24 - b * 5)
    for a, L in ((178, 32), (160, 36), (143, 30), (198, 26)):
        ray(p, *J([(-6, 2)])[0], a - 14, L, 10, k['silk'] if L in (36, 26) else k['fin'], .1)
    p.poly(D([(-2, -5), (8, -7), (16, -8.5), (20, -12), (10, -13), (-3, -11)]), GOLD if e < 2 else k['trim'], line=.9)
    throat(p, J, D, k, [(1, -4), (20, -3)], [(15, -8), (4, -6.6)])
    p.poly(J([(-14, -8), (-14, 4), (-6, 11), (4, 11), (10, 6), (10, -3), (4, -8), (-6, -13)]), k['body'], 50, turn=.05)
    for i in range(4):
        ray(p, *J([(-9 + i * 2.6, -9 - i * .6)])[0], 226 + i * 6, 13, 5, k['body'][1:], .1)
    p.poly(J([(7, 7), (15, 7), (24, 3), (28, -5), (27, -15), (22, -6.5), (14, -4), (6, -5)]), GOLD if e < 2 else k['trim'], line=1)
    p.flat(J([(13, 3.4), (16, 3), (15, 1.4)]), INK)
    eye(p, lambda v: J([(a - 1, c + 1.6) for a, c in v]), k, .86)
    p.poly(J([(-10, 7), (2, 7), (13, 2), (17, 5.4), (6, 11.6), (-6, 14)]), k['fin'], line=.8, turn=.1)


# ---- thân thú bốn chân dùng chung
def haunch(p, k, x, y, pts, ws, foot, col=None, L=7, w=13):
    c = k['body'] if col is None else col
    limb(p, [(x, y), *pts], ws, c)
    paw(p, *foot, k, L, w=w, col=c)


# ---- hổ: rình, vai nhô cao, há miệng gầm
def tiger(p, k, e, b):
    halo(p, 30, 76, 32, e, k)
    dark = k['silk'] if e > 2 else C('08070c', '141218', '24212a')
    dim = np.array([mix(c, (8, 6, 20), .42) for c in k['body']])
    def stripe(pts):
        p.poly(pts, dark, line=0)
    tails = [((-50, 44), (-74, 48), (-80, 72 + b * 3), (-66, 92 + b * 4))] + ([((-50, 46), (-66, 62), (-60, 88 - b * 2), (-78, 106 + b * 3))] if e > 2 else [])
    for T in tails:   # đuôi
        limb(p, [(-34, 42), *T], [13, 11, 9, 8, 5], k['body'])
        P = spline([(-34, 42), *T], 40)
        N = normals(P)
        for i in range(8, 38, 6):
            stripe([P[i] + N[i] * 4.4, P[i + 2] + N[i + 2] * 4.2, P[i + 2] - N[i + 2] * 4.2, P[i] - N[i] * 4.4])
        flames(p, *T[-1], [(60, 20, 8), (95, 24, 9), (130, 18, 8)], k, b)
    haunch(p, k, -24, 36, [(-14, 26), (-22, 14), (-14, 6)], [26, 18, 11, 10], (-14, 3), dim)
    haunch(p, k, 24, 42, [(36, 28), (42, 14 + b), (50, 7 + b)], [24, 17, 12, 10], (50, 4 + b), dim, 8)
    p.poly([(-46, 40), (-40, 56), (-20, 60 - b), (0, 60 - b), (14, 74), (30, 74), (42, 58), (38, 38), (18, 27), (-8, 31), (-30, 27), (-43, 30)], k['body'], 120)
    for x, y, L, s in ((-34, 57, 21, -3), (-22, 60, 24, 1), (-10, 60, 22, -2), (2, 63, 25, 3)):
        stripe([(x - 3.6, y), (x + 3.6, y + .6), (x + 3 + s, y - L * .55), (x + s * 1.6, y - L), (x - 2 + s, y - L * .5)])
    stripe([(-30, 28), (-24, 29), (-22, 40)])
    stripe([(-6, 31), (0, 30), (-2, 42)])
    haunch(p, k, -36, 42, [(-34, 26), (-46, 14), (-38, 6)], [34, 21, 12, 11], (-37, 3), None, 8)
    for t in ((-48, 40, -34, 38), (-46, 32, -32, 31), (-45, 23, -36, 24)):
        stripe([(t[0], t[1] + 2.4), (t[2], t[3]), (t[0], t[1] - 2)])
    haunch(p, k, 20, 52, [(18, 32), (12, 16), (20, 6)], [36, 24, 14, 12], (22, 3), None, 9, 15)
    for t in ((4, 52, 20, 49), (6, 42, 21, 40), (8, 31, 20, 30), (6, 21, 16, 22)):
        stripe([(t[0], t[1] + 2.6), (t[2], t[3]), (t[0], t[1] - 2.2)])
    plate(p, [(-14, 63), (4, 65), (10, 48), (-2, 42), (-16, 48)], k, e)
    plate(p, [(12, 76), (26, 77), (30, 58), (18, 52), (8, 62)], k, e)
    if e:   # gai sống lưng
        for i, x in enumerate((-34, -24, 2, 10)):
            ray(p, x, 58 + i * 3, 120, 15 + i * 2, 7, k['trim'], .1)
    J, D = turned(46, 74 + b, 1.24, -8, (-3, -6), -30 - b * 6)
    for i, (a, L) in enumerate(((100, 22), (124, 28), (146, 32), (168, 34), (190, 34), (212, 30), (234, 25), (254, 20))):   # bờm
        ray(p, *J([(-6, 0)])[0], a, L + e, 13, k['silk'] if i % 3 == 1 and e else k['body'], .12)
    p.poly(D([(-9, -3), (2, -7), (12, -8), (20, -7), (23, -10), (18, -16), (6, -16.4), (-7, -12)]), k['body'], 50)
    throat(p, J, D, k, [(-1, -4), (24, -1)], [(20, -8), (9, -9), (0, -7)])
    p.poly(D([(4, -8), (11, -5), (18, -7), (12, -10)]), C('7a1c34', 'c83c50', 'f47878'), 24, line=0)
    for u, L in ((9, 4), (13, 4)):
        fang(p, D, u, -8.4, L, 1.5)
    fang(p, D, 18.6, -9, 10, 2.2)
    p.poly(J([(-14, -4), (-14, 7), (-7, 14), (4, 14.4), (12, 11), (20, 9), (26, 6), (27, 0), (23, -3), (15, -2.4), (7, -5), (-1, -10), (-9, -11)]), k['body'], 90, turn=.05)
    p.poly(J([(14, 1), (22, 2.4), (27, 1), (25.4, -4), (18, -5), (11, -3.4)]), C('a8a4b0', 'e8e6ee', 'ffffff') if e < 3 else k['fin'][1:], 30, line=.6)
    fang(p, J, 10, -3, -5, 1.5)
    fang(p, J, 20.6, -3, -17, 2.8, -1)   # nanh kiếm
    p.poly(J([(21, 9), (27, 7), (27.6, 3), (23, 4)]), C('3a1018', '7a2434', 'c0485c'), line=.6)
    for u, v in ((16, -.4), (18.4, -1.4)):
        p.disc(*J([(u, v)])[0], .7, INK)
    for d, r in ((7, .8), (0, 1)):   # tai
        p.poly(J([(-10 + d * 1.3, 11), (-12 + d * 1.3, 23 * r), (-3 + d * 1.3, 15)]), k['body'], line=.9)
        p.flat(J([(-9 + d * 1.3, 13), (-10.4 + d * 1.3, 19 * r), (-5.6 + d * 1.3, 15)]), k['silk'][0])
    for a in ([(0, 14), (3, 14.2), (5, 9)], [(6, 13.4), (9, 12.4), (8, 8.6)], [(-13, 4), (-13, 1), (-5, 1.6)], [(-13, -3), (-11, -6), (-3, -3)]):
        stripe(J(a))
    eye(p, lambda v: J([(a + 5, c + 4.4) for a, c in v]), k, .84)


# ---- kỳ lân: chồm lên, đầu rồng, gạc lớn, bờm lửa
def qilin(p, k, e, b):
    halo(p, 14, 92, 34, e, k)
    dim = np.array([mix(c, (6, 6, 20), .42) for c in k['body']])
    flames(p, -40, 48, [(188, 40, 13), (166, 50, 15), (146, 52, 14), (126, 40, 12), (206, 30, 10)], k, b)
    def leg(pts, ws, col, back=False):
        limb(p, pts, ws, col)
        x, y = pts[-1]
        flames(p, x - 1, y + 5, [(150, 19, 8), (178, 21, 8), (122, 14, 7)], k, b)
        p.poly([(x - 5, y + 3), (x + 4, y + 4), (x + 8, y - 5), (x - 5, y - 5)], k['trim'], line=.9)
    leg([(-26, 40), (-14, 28), (-24, 17), (-16, 7)], [24, 15, 9, 8], dim)
    leg([(16, 58), (36, 58 + b), (48, 46 + b), (44, 34 + b)], [22, 13, 9, 8], dim)
    p.poly([(-48, 46), (-42, 60), (-24, 62), (-4, 64 - b), (12, 78), (30, 86), (38, 70), (30, 50), (10, 42), (-10, 38), (-28, 32), (-44, 34)], k['body'], 110)
    q = p.a.copy()
    for r in range(4):   # vảy lưng sáng viền
        for i in range(9):
            x, y = -38 + i * 7 + r * 2.4, 56 - r * 6 + max(0, i - 4) * 3.2
            p.poly([(x - 3, y + 2), (x + 2, y + 2.4), (x + 4, y - 1), (x, y - 3.4), (x - 3.4, y - 1)], k['fin'][1:], line=.5)
    leg([(-34, 46), (-32, 28), (-46, 17), (-38, 7)], [33, 19, 10, 9], k['body'])
    leg([(18, 64), (40, 70 + b), (56, 60 + b), (56, 46 + b)], [28, 16, 10, 9], k['body'])
    plate(p, [(-20, 66), (-2, 67), (6, 52), (-8, 44), (-24, 52)], k, e)
    plate(p, [(12, 82), (26, 84), (30, 66), (20, 58), (8, 68)], k, e)
    limb(p, [(18, 70), (26, 88), (36, 100 + b)], [32, 24, 19], k['body'])
    for i, (a, L) in enumerate(((196, 30), (180, 38), (164, 42), (150, 42), (136, 36))):
        ray(p, 26 + i * 2, 78 + i * 7 + b, a, L, 13, k['silk'] if i % 2 == 0 else k['fin'], .14)
    J, D = turned(46, 102 + b, .92, -20, (-6, -9), -14 - b * 3)
    for d in (9, 0):   # gạc
        c = k['trim'] if not d else np.array([mix(v, (10, 6, 20), .4) for v in k['trim']])
        g = [.8, 1, 1.05, 1.08, 1.18][e]
        p.horn(J([(-4 - d, 9), (-12 - d, 21 * g), (-26 - d, 29 * g), (-34 - d, 44 * g)]), 7, c)
        p.horn(J([(-10 - d, 19 * g), (-5 - d, 29 * g), (-8 - d, 40 * g)]), 5, c)
        p.horn(J([(-22 - d, 28 * g), (-18 - d, 38 * g), (-22 - d, 48 * g)]), 4.4, c)
        if e:
            p.horn(J([(-25 - d, 29 * g), (-38 - d, 31 * g), (-48 - d, 38 * g)]), 4.4, c)
    p.poly(D([(-12, -5), (4, -10), (18, -11), (28, -10), (31, -13), (24, -18), (6, -18), (-12, -13)]), k['body'], 50)
    for u in (4, 13, 21):
        ray(p, *D([(u, -17)])[0], 236, 13, 6, k['silk'], .1)
    throat(p, J, D, k, [(-3, -6), (32, -2)], [(27, -11), (12, -11), (-2, -8)])
    for u in (14, 20):
        fang(p, D, u, -11, 4.6, 1.7)
    fang(p, D, 26, -11, 9, 2.2)
    p.poly(J([(-15, -7), (-17, 5), (-9, 12), (2, 12), (10, 8), (18, 8), (26, 10), (33, 7), (35, 0), (31, -4), (22, -3), (13, -6), (3, -6), (-8, -12)]), k['body'], 90, turn=.05)
    p.poly(J([(-9, -10), (3, -5), (13, -5), (22, -2), (34, -2.6), (31, -4.6), (22, -4), (13, -7), (3, -7)]), k['edge'], line=0)
    for u, L in ((11, 5), (18, 5)):
        fang(p, J, u, -4.6, -L, 1.8)
    fang(p, J, 28, -3, -10, 2.4)
    p.flat(J([(28, 6.4), (32.6, 5), (31, 2.6)]), k['silk'][1])
    p.poly(J([(-9, 2), (-2, -4), (-8, -14), (-24, -20), (-18, -11), (-30, -8), (-18, 0)]), k['fin'], line=.9)
    eye(p, lambda v: J([(a + 5, c + 2.6) for a, c in v]), k, 1.05)
    p.poly(J([(-9, 8), (2, 7), (15, 2.6), (22, 4), (12, 10), (-2, 13)]), k['body'], line=.8, turn=.12)


# ---- chim lạc: cánh tròn như mặt trống đồng, mỏ kiếm, đuôi dải lửa
def lac(p, k, e, b):
    cx, cy = -8, 74
    halo(p, cx, cy, 40, e, k) if e == 3 else None
    for i in range(6):   # cánh xa vươn cao trước ngực
        p.blade(8, 66, 30 + i * 13 - b * 5, 74 - abs(i - 3) * 5, 13, {**k, 'fin': k['body'][:4]}, .1)
    for i in range(6):
        w = b * 4 * (1 if i % 2 else -1)
        p.stream([(-20, 46), (-40, 40 - i * 3), (-60, 40 - i * 7 + w), (-82, 46 - i * 9 - w)], 4.4, k['silk'], 6)
    n, L = 13, [58, 62, 63, 64, 66][e]
    for lay, (sc, kk) in enumerate(((1, k), (.7, {**k, 'fin': k['body'][1:]}))):   # quạt lông tỏa tròn
        for i in range(n):
            a = 36 + i * (170 / (n - 1)) + b * 2.4
            p.blade(cx, cy, a, L * sc * (1.06 if i % 2 else .94), 12, kk, .06)
    for r in (22, 30) if e else (22,):   # vành trống
        d = np.hypot(p.x - cx, p.y - cy)
        ang = np.degrees(np.arctan2(p.y - cy, p.x - cx)) % 360
        m = (np.abs(d - r) < 1.5) & (ang > 30) & (ang < 212)
        p.ink(m, .5)
        p.a[m] = (*k['trim'][2].astype(int), 255)
    for i in range(8):   # mặt trời tám cánh
        ray(p, cx, cy, 45 * i + 20 + b * 4, 17, 8, k['silk'])
    for x, y in ((0, 28), (10, 30)):   # chân
        limb(p, [(x - 4, 44), (x + 6, y), (x + 1 + b, 14), (x + 4, 6)], [9, 5, 4, 4], k['trim'])
        for a in (-60, -20, 8, 210):
            ray(p, x + 4, 7, a, 13, 4, k['trim'], .16)
    limb(p, [(-26, 44), (-10, 46), (8, 56), (18, 70)], [12, 30, 30, 20], k['body'])
    for r in range(3):
        for i in range(3):
            ray(p, -8 + r * 9 + i * 2, 42 + r * 7 + i * 7, 212 - r * 5, 13, 6.4, k['fin'] if (r + i) % 2 else k['body'][1:], .1)
    plate(p, [(6, 68), (18, 66), (20, 54), (8, 48), (0, 58)], k, e)
    limb(p, [(12, 62), (28, 74), (22, 92 + b), (34, 106 + b)], [22, 14, 11, 12], k['body'])
    P = spline([(12, 62), (28, 74), (22, 92 + b), (34, 106 + b)], 30)
    N = normals(P)
    for i in range(6, 28, 4):
        ray(p, *(P[i] + N[i] * 4), np.degrees(np.arctan2(N[i, 1], N[i, 0])) + 30, 13, 6, k['silk'] if i % 8 == 6 else k['fin'], .1)
    J, D = turned(36, 107 + b, 1.12, -12, (4, -3), -10 - b * 4)
    for i, (a, L) in enumerate(((128, 28), (146, 38), (162, 44), (178, 40), (194, 30))):   # mào dài
        ray(p, *J([(-4, 3)])[0], a, L, 8, k['silk'] if i % 2 else k['fin'], .16)
    p.poly(D([(2, -3), (20, -3.4), (50, -2.4), (24, -7), (3, -8)]), k['trim'], line=.9)
    throat(p, J, D, k, [(3, -2), (34, -1)], [(28, -4.2), (5, -4)])
    p.poly(J([(-12, -5), (-11, 5), (-4, 10), (5, 9), (11, 4), (11, -3), (3, -8), (-6, -10)]), k['body'], 50, turn=.05)
    p.poly(J([(7, 6), (18, 5), (36, 1), (56, -6), (34, -3), (18, -2.6), (7, -3)]), k['trim'], line=1)
    for u in (16, 22, 28):
        fang(p, J, u, -2, -3.4, 1.4)
    eye(p, lambda v: J([(a + 1, c + 1.4) for a, c in v]), k, .84)
    p.poly(J([(-8, 6), (3, 6), (12, 2), (15, 5), (5, 10), (-5, 12)]), k['fin'], line=.8, turn=.1)


# ---- rắn: mang bành, nanh dài; từ thời ba mọc thêm đầu
def cobra(p, k, e, x, y, s, deg, jaw, b):
    J, D = turned(x, y, s, deg, (-6, -5), jaw)
    hood = [(-12, 8), (-30, 4), (-40, -16), (-36, -38), (-20, -56), (-6, -60), (6, -50), (12, -30), (8, -10), (4, 2)]
    p.poly(J(hood), k['body'], 90, line=1)
    p.poly(J([(-14, 2), (-27, -4), (-33, -18), (-30, -36), (-18, -50), (-7, -53), (2, -45), (6, -28), (2, -10)]), k['fin'][:3], 80, line=0)
    for v in range(6):   # vảy bụng trước ngực
        w = 11 - abs(v - 2) * 1.2
        p.poly(J([(-13 - w, -8 - v * 8), (-13 + w, -9 - v * 8), (-12 + w * .9, -14.6 - v * 8), (-13 - w * .9, -13.6 - v * 8)]), k['belly'][1:], line=.5)
    for u, v in ((-25, -20), (-1, -21)):   # mắt giả
        p.poly(J([(u, v + 8), (u + 4.4, v), (u, v - 9), (u - 4.4, v)]), k['silk'], line=.8)
        p.flat(J([(u, v + 4), (u + 1.4, v), (u, v - 5), (u - 1.4, v)]), INK)
    for i, (u, v, a) in enumerate(((-30, 3, 150), (-39, -14, 172), (-37, -34, 198), (-24, -53, 222))):   # gai mang
        ray(p, *J([(u + 3, v)])[0], a + deg, 15, 7, k['trim'] if e else k['fin'], .1)
    for i, (a, L) in enumerate(((158, 26), (138, 31), (118, 27), (98, 18))[:2 + min(2, e)]):   # vương miện gai
        ray(p, *J([(-10 + i * 3, 8)])[0], a + deg, L, 8, k['trim'], -.1)
    p.poly(D([(-10, -5), (4, -8), (17, -9), (22, -11), (15, -15), (0, -15), (-11, -11)]), k['body'], 50)
    throat(p, J, D, k, [(-4, -4), (24, -1)], [(18, -9.4), (6, -9), (-3, -7)])
    p.stream(D([(8, -9), (20, -8), (27, -13 - b * 2), (36, -9 + b * 2)]), 2.2, C('b01838', 'ff3a5a', 'ff9aa0', 'ffffff'), 0)
    for d in (3, -3):
        ray(p, *D([(35, -9 + b * 2)])[0], deg + jaw * .6 + d * 8, 9, 2, C('b01838', 'ff3a5a', 'ff9aa0'))
    fang(p, D, 14, -9.4, 6, 1.7)
    p.poly(J([(-15, -6), (-15, 5), (-7, 11), (5, 10.4), (15, 7), (24, 3.4), (26, -1), (22, -4), (12, -4), (2, -6), (-7, -10)]), k['body'], 80, turn=.05)
    p.poly(J([(-7, -9), (2, -5), (12, -3), (25, -2.4), (22, -4.6), (12, -4.8), (2, -7)]), k['edge'], line=0)
    fang(p, J, 17.6, -3.6, -16, 2.2, -1)
    fang(p, J, 11, -4, -10, 1.7, -.6)
    p.flat(J([(20.4, 2.4), (23.4, 1.4), (21.6, .2)]), INK)
    eye(p, lambda v: J([(a + 3, c + 2.6) for a, c in v]), k, .9)
    p.poly(J([(-9, 7), (2, 6.4), (13, 2.4), (18, 4), (8, 9.4), (-4, 11.6)]), k['body'], line=.8, turn=.12)


def snake(p, k, e, b):
    halo(p, 14, 100, 31, e, k)
    path = [(84, 22 + b * 2), (70, 10), (40, 9), (0, 11), (-44, 11), (-66, 22), (-50, 35), (-10, 36), (34, 33), (50, 42), (30, 53), (-8, 54), (-24, 62), (-14, 76)]
    P = spline(path, 260)
    d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(P, axis=0).T))])
    P = np.stack([np.interp(np.linspace(0, d[-1], 260), d, P[:, i]) for i in (0, 1)], 1)
    R = np.interp(np.linspace(0, 1, 260), [0, .1, .3, .7, 1], [1, 5, 10.5, 11.6, 10])
    heads = [(), (), ((-34, 88, .56, 14),), ((-36, 90, .6, 16), (54, 84, .56, -16)), ((-40, 84, .58, 22), (56, 80, .56, -22), (-22, 112, .56, 12))][e]
    for x, y, s, a in heads:   # đầu phụ mọc từ cuộn thân
        limb(p, [(-4, 50), (x * .7, 56), (x - 6 * s, y - 30 * s)], [15, 13, 11], np.array([mix(c, (8, 6, 24), .3) for c in k['body']]))
        cobra(p, {**k, 'body': np.array([mix(c, (10, 8, 30), .28) for c in k['body']])}, e, x, y + b * 2, s, a * .5, -26, 1 - b)
    kk = {**k, 'belly': k['belly'][:4]}
    p.body(P[:120], R[:120], kk, e)
    p.body(P[112:], R[112:], kk, e)
    for i in range(30, 250, 22):   # hoa văn thoi rực trên lưng
        N = normals(P)
        c, T, r = P[i] + N[i] * R[i] * .34 * (1 if N[i, 1] > 0 else -1), np.array([N[i, 1], -N[i, 0]]), R[i] * .36
        p.poly([c + T * r * 1.7, c + N[i] * r, c - T * r * 1.7, c - N[i] * r], k['silk'][:3] if e != 1 else GOLD, line=.6)
    cobra(p, k, e, 22, 106 + b * 2, 1.08, -6, -30 - b * 4, b)


# ---- voi: voi ma mút chiến, ngà mọc thêm theo thời
def elephant(p, k, e, b):
    halo(p, 30, 88, 34, e, k)
    dim = np.array([mix(c, (6, 5, 16), .42) for c in k['body']])
    def leg(x, y, w, col, f=0):
        limb(p, [(x, y), (x + f, y * .5), (x + f * .6, 8)], [w * 1.25, w * .9, w], col)
        for i in range(4):
            p.poly([(x + f * .6 - w * .5 + i * w * .27, 7), (x + f * .6 - w * .24 + i * w * .27, 7), (x + f * .6 - w * .3 + i * w * .27, 0), (x + f * .6 - w * .54 + i * w * .27, 0)], k['trim'], line=.7)
        if e:
            p.poly([(x + f * .7 - w * .56, 22), (x + f * .7 + w * .56, 22), (x + f * .6 + w * .54, 14), (x + f * .6 - w * .54, 14)], k['trim'], line=.9)
    limb(p, [(-56, 62), (-70, 50), (-68, 30 + b * 2)], [7, 5, 3], k['body'])
    flames(p, -68, 30 + b * 2, [(250, 13, 7), (275, 15, 7), (225, 10, 6)], k, b)
    leg(-34, 44, 17, dim, 3)
    leg(24, 44, 18, dim, 6 + b * 3)
    p.poly([(-62, 50), (-58, 74), (-40, 90), (-14, 92), (6, 104 - b), (24, 102), (38, 84), (40, 56), (26, 36), (-6, 32), (-40, 30), (-58, 36)], k['body'], 120)
    for i, x in enumerate(range(-54, 34, 8)):   # lông tua dưới bụng
        ray(p, x, 38 - (i % 3) * 2, 262 + (i % 2) * 10, 17 + (i % 3) * 4, 9, k['body'][:4], .06)
    for i, (x, y) in enumerate(((-52, 80), (-40, 90), (-26, 93), (-12, 94), (0, 102))):   # gai lưng
        ray(p, x, y - 3, 118 - i * 3, 17 + i * 2 + e, 10, k['trim'], .06)
    leg(-46, 48, 20, k['body'])
    leg(12, 48, 21, k['body'], 1)
    for q in ([(-56, 66), (-50, 58), (-53, 50), (-47, 42)], [(-4, 92), (2, 82), (-2, 74), (4, 64), (1, 56)], [(-50, 58), (-44, 55)], [(2, 82), (9, 78)], [(8, 40), (13, 33), (10, 25)], [(-48, 36), (-44, 28), (-47, 22)]):
        for u, v in zip(q, q[1:]):
            p.horn([u, tuple(np.mean((u, v), 0)), (v[0] * 1.02, v[1] - .6)], 3, k['silk'][:3], 6)
    if e:   # áo giáp lưng
        p.poly([(-44, 88), (-12, 91), (-8, 58), (-14, 52), (-20, 58), (-26, 51), (-32, 58), (-38, 52), (-46, 60)], [None, C('4a0c14', '8c1c24', 'c83c34', 'f07858'), STEEL, k['fin'], ramp((92, 60, 190))][e], line=1)
        p.poly([(-45, 66), (-9, 64), (-8, 59), (-46, 61)], k['trim'] if e != 3 else k['silk'], line=.6)
        p.poly([(-27, 84), (-20, 76), (-27, 67), (-34, 76)], k['silk'], line=.8)
    J, D = turned(42, 82 + b, 1.1, -6)
    n = [3, 5, 7, 9, 9][e]
    def tusks(side):
        for i in range(n):
            if i % 2 == side:
                L = 1 - (i // 2) * .13
                y0 = -14 + (i // 2) * 4.4
                c = BONE if e < 3 else k['trim']
                p.horn(J([(10, y0), (24, y0 - 13 * L), (40, y0 - 8 * L), (52 * (.7 + .3 * L), y0 + 14 * L + (i // 2) * 3)]), 8.4 * (.62 + .38 * L), c, 24)
    tusks(1)
    limb(p, J([(14, 2), (26, -12), (24, -32), (34, -48), (47, -44 + b * 4), (46, -33 + b * 4)]), [22, 17, 13, 10, 8, 6], k['body'])
    P = spline(J([(14, 2), (26, -12), (24, -32), (34, -48), (47, -44 + b * 4)]), 30)
    N = normals(P)
    for i in range(5, 28, 3):   # nếp vòi
        w = np.interp(i, [0, 30], [9, 4])
        p.flat([P[i] + N[i] * w, P[i] + N[i] * w * .2 + (P[i + 1] - P[i]) * .5, P[i] - N[i] * w * .5, P[i] + N[i] * w * .2 - (P[i + 1] - P[i]) * .1], k['body'][0])
    p.poly(J([(-18, -8), (-20, 10), (-12, 24), (0, 28), (12, 22), (20, 8), (22, -6), (14, -16), (0, -18), (-12, -17)]), k['body'], 90, turn=.04)
    p.poly(J([(-8, 25), (4, 27), (14, 18), (21, 4), (16, 0), (10, 8), (2, 12), (-6, 14)]), k['trim'] if e else k['body'][1:], line=.9)   # mặt nạ trán
    for u, v, L in ((-6, 25, 15), (2, 27, 19), (10, 22, 14)):
        ray(p, *J([(u, v - 2)])[0], 78 - u * 2, L + e, 8, k['trim'], .06)
    p.poly(J([(5, 21), (9, 16), (5, 9), (1, 16)]), k['silk'], line=.7)
    eye(p, lambda v: J([(a + 9, c + 2.6) for a, c in v]), k, .92)
    p.poly(J([(-8, 12), (-24, 22), (-42, 14), (-46, -6), (-38, -12), (-40, -24), (-28, -24), (-24, -34), (-14, -24), (-7, -10)]), k['fin'], line=1)   # tai rách
    p.poly(J([(-11, 7), (-24, 15), (-36, 9), (-39, -5), (-31, -13), (-30, -20), (-22, -22), (-14, -16), (-10, -6)]), k['body'][:4], line=0)
    for q in ([(-12, 2), (-34, 6)], [(-13, -4), (-33, -8)], [(-14, -10), (-26, -20)]):
        p.horn(J([q[0], tuple(np.mean(q, 0)), q[1]]), 1.8, k['edge'], 8)
    tusks(0)


BEASTS = [
    ('dean', eagle, (104, 66, 40), (255, 148, 40), ((80, 246, 220), (255, 190, 60)), None),
    ('lucas', qilin, (48, 92, 176), (96, 206, 255), ((70, 170, 255), (190, 110, 255)), None),
    ('rina', tiger, (200, 205, 222), (255, 74, 48), ((255, 70, 110), (255, 60, 90)), C('2a2a3e', '5a5c76', '9698b0', 'd6d8e6', 'ffffff')),
    ('sisa', lac, (150, 88, 38), (255, 92, 46), ((255, 200, 70), (255, 90, 160)), None),
    ('silke', snake, (190, 176, 220), (200, 92, 255), ((190, 100, 255), (80, 255, 200)), C('2a2240', '574c7a', '948abc', 'd2cbe8', 'ffffff')),
    ('boren', elephant, (92, 84, 104), (255, 112, 40), ((255, 140, 50), (80, 240, 230)), None),
]



# ---- ba con của Phần 2, đè lên hình cũ trong divine2.png
def lion(p, k, e, b):
    """Nghê: chó đá giữ cổng, bờm xoáy ốc, đuôi lửa, sừng nhỏ mọc dần."""
    halo(p, 30, 76, 32, e, k)
    dim = np.array([mix(c, (8, 6, 20), .42) for c in k['body']])
    flames(p, -40, 46, [(200, 30, 13), (178, 42, 15), (156, 48, 15), (134, 44, 13), (112, 34, 11)], k, b)
    haunch(p, k, -24, 36, [(-14, 26), (-22, 14), (-14, 6)], [26, 18, 12, 11], (-14, 3), dim)
    haunch(p, k, 24, 42, [(36, 30), (44, 22 + b), (52, 16 + b)], [24, 18, 13, 11], (52, 13 + b), dim, 8)
    p.poly([(-46, 40), (-40, 56), (-20, 59 - b), (0, 60 - b), (14, 74), (30, 74), (42, 58), (38, 38), (18, 27), (-8, 31), (-30, 27), (-43, 30)], k['body'], 120)
    for r in range(2):   # xoáy khắc trên mình đá
        for i in range(4):
            x, y = -34 + i * 11 + r * 5, 50 - r * 10
            p.horn([(x - 4, y), (x, y + 4), (x + 4, y), (x + 1, y - 2)], 2.6, k['silk'][:3], 10)
    haunch(p, k, -36, 42, [(-34, 26), (-46, 14), (-38, 6)], [34, 22, 13, 12], (-37, 3), None, 8)
    haunch(p, k, 20, 52, [(18, 32), (12, 16), (20, 6)], [36, 25, 15, 13], (22, 3), None, 9, 15)
    plate(p, [(-14, 63), (4, 65), (10, 48), (-2, 42), (-16, 48)], k, e)
    for i, x in enumerate((-36, -26, -16, -6, 4)):
        ray(p, x, 55 + i * 1.6, 122, 12 + i, 8, k['fin'], .1)
    J, D = turned(46, 74 + b, 1.24, -6, (-3, -6), -28 - b * 6)
    for i in range(9):   # bờm xoáy ốc quanh mặt
        a = np.radians(80 + i * 23)
        x, y = J([(-5 + np.cos(a) * 15, 1 + np.sin(a) * 16)])[0]
        ray(p, x, y, np.degrees(a) + 24, 15 + e, 12, k['silk'] if i % 3 == 1 else k['fin'], .22)
        p.poly([(x - 6, y), (x - 3, y + 6), (x + 4, y + 5), (x + 6, y - 1), (x + 2, y - 6), (x - 4, y - 5)], k['body'], 24, line=.9)
        p.poly([(x - 2.4, y), (x, y + 2.6), (x + 2.4, y), (x, y - 2.6)], k['silk'][:3], line=.5)
    p.poly(D([(-9, -3), (2, -7), (14, -8), (23, -8), (25, -12), (18, -17), (6, -17), (-7, -12)]), k['body'], 50)
    throat(p, J, D, k, [(-1, -4), (24, -1)], [(20, -8), (9, -9), (0, -7)])
    for u, L in ((9, 4), (14, 4)):
        fang(p, D, u, -8.4, L, 1.6)
    fang(p, D, 19.6, -9, 11, 2.4)
    p.poly(J([(-14, -4), (-14, 7), (-7, 14), (4, 14), (12, 9), (20, 10), (27, 11), (31, 6), (29, -1), (24, -3), (15, -2.4), (7, -5), (-1, -10), (-9, -11)]), k['body'], 90, turn=.05)
    p.poly(J([(-9, -9), (0, -8), (8, -3.6), (15, -1), (24, -1.6), (29, 0), (24, -3.4), (15, -3), (7, -6)]), k['edge'], line=0)
    fang(p, J, 11, -3, -6, 1.6)
    fang(p, J, 21.6, -3, -13, 2.6, -1)
    p.poly(J([(21, 10), (27, 12), (32, 8), (30, 4), (23, 5)]), k['trim'], 24, line=.8)
    p.flat(J([(27, 8), (30, 7.4), (28.6, 5.6)]), INK)
    for i in range(min(3, 1 + e // 2)):
        ray(p, *J([(1 - i * 6, 13)])[0], 82 + i * 12, 20 + e * 2 - i * 2, 7, k['trim'], -.14)
    eye(p, lambda v: J([(a + 6, c + 4.4) for a, c in v]), k, .9)
    p.poly(J([(-6, 9), (4, 8), (14, 3), (19, 6), (9, 12), (-3, 14)]), k['fin'], line=.8, turn=.1)


def phoenix(p, k, e, b):
    """Phụng hoàng: thân đại bàng, đuôi dải lửa dài, mào lửa."""
    for i in range(4 + (e > 1)):
        w = b * 5 * (1 if i % 2 else -1)
        p.stream([(-16, 44), (-38, 36 - i * 4), (-58, 32 - i * 5 + w), (-84, 48 - i * 11 - w)], 5, k['silk'], 9)
    eagle(p, k, e, b)
    for i, a in enumerate((112, 130, 150, 168)):
        x, y = 26 - i * 1.6, 92 - i * 3 + b
        p.stream([(x, y), (x + np.cos(np.radians(a)) * 16, y + np.sin(np.radians(a)) * 18), (x + np.cos(np.radians(a + 12)) * 34, y + np.sin(np.radians(a + 12)) * 26)], 3, k['silk'], 5)


def turtle(p, k, e, b):
    """Rùa sương: mai gai như ngọn núi, đầu rồng, đuôi rắn."""
    halo(p, 46, 74, 30, e, k)
    dim = np.array([mix(c, (6, 6, 18), .42) for c in k['body']])
    limb(p, [(-54, 34), (-72, 36), (-80, 54 + b * 2), (-70, 66 + b * 2)], [17, 12, 9, 6], k['body'])
    flames(p, -70, 66 + b * 2, [(60, 14, 7), (95, 18, 8), (130, 14, 7)], k, b)
    for x, y, c in ((-30, 30, dim), (30, 32, dim)):
        haunch(p, k, x, y, [(x + 4, 18), (x + 5, 8)], [28, 21, 18], (x + 5, 4), c, 9, 17)
    limb(p, [(28, 34), (48, 36), (56, 52 + b), (58, 66 + b)], [32, 27, 22, 18], k['body'])
    P = spline([(36, 28), (52, 38), (62, 52 + b)], 14)
    for i in range(1, 13, 2):
        p.flat([P[i] + (-2, 5), P[i] + (5, 2), P[i] + (3, -1), P[i] + (-4, 2)], k['belly'][3])
    dome = [(-68, 28), (-65, 52), (-48, 74), (-20, 86), (10, 83), (32, 68), (44, 44), (44, 28)]
    for i, (x, y, a, L) in enumerate(((-62, 54, 146, 22), (-52, 68, 132, 26), (-36, 78, 116, 28), (22, 74, 62, 22), (36, 60, 44, 18))):
        ray(p, x, y - 4, a, L + e * 1.5, 13, k['trim'] if e else k['fin'], .06)
    p.poly(dome, k['fin'], line=1.1)
    for x, y in ((-50, 42), (-26, 42), (-2, 42), (22, 42), (-38, 58), (-14, 59), (10, 58), (-26, 74), (-2, 74)):
        h = [(x + np.cos(np.radians(60 * i)) * 12.6, y + np.sin(np.radians(60 * i)) * 8.6) for i in range(6)]
        p.poly(h, k['body'], line=.8)
        p.poly([(x - 5, y), (x, y + 3.6), (x + 5, y), (x, y - 3.6)], k['silk'], line=.6)
    p.poly([(-66, 30), (-40, 25), (0, 23), (36, 25), (46, 31), (38, 20), (0, 16), (-42, 18), (-62, 23)], k['trim'], line=1)
    for x in (-46, 14):
        haunch(p, k, x, 24, [(x + 2, 15), (x + 3, 7)], [24, 22, 20], (x + 3, 4), None, 10, 19)
    J, D = turned(62, 74 + b, .92, -14, (-6, -8), -16 - b * 5)
    for i, a in enumerate((200, 178, 156, 134)):
        ray(p, *J([(-10, 0)])[0], a, 26, 10, k['silk'] if i % 2 else k['fin'], .14)
    p.poly(D([(-12, -5), (4, -9), (18, -10), (27, -12), (22, -18), (6, -18), (-12, -13)]), k['body'], 50)
    throat(p, J, D, k, [(-3, -6), (27, -2)], [(23, -11), (12, -11), (-2, -8)])
    fang(p, D, 21, -11, 9, 2.2)
    p.poly(J([(-15, -7), (-17, 5), (-9, 12), (3, 13), (14, 9), (25, 6), (32, -2), (31, -11), (26, -4), (14, -5), (3, -6), (-8, -12)]), k['body'], 90, turn=.05)
    p.poly(J([(-9, -10), (3, -5), (14, -4), (26, -3), (31, -10), (26, -5), (14, -6), (3, -7)]), k['edge'], line=0)
    fang(p, J, 17, -4, -9, 2)
    for d in (8, 0):
        p.horn(J([(-4 - d, 10), (-14 - d, 22), (-30 - d, 28 + e)]), 8, k['trim'])
    p.stream([J([(10, -14)])[0], J([(12, -26)])[0], J([(4, -38 - b * 3)])[0]], 3, k['silk'], 4)
    eye(p, lambda v: J([(a + 5, c + 2.8) for a, c in v]), k, 1.05)
    p.poly(J([(-9, 8), (2, 7), (15, 2.6), (22, 4), (12, 10), (-2, 13)]), k['body'], line=.8, turn=.12)


LATE = [   # xếp sau sáu con kia trong assets/wild.png
    ('young', lion, (92, 124, 170), (110, 210, 255), ((90, 200, 255), (255, 200, 70)), C('1a2438', '33486a', '5a7aa4', '93b4d4', 'd4ecff')),
    ('mai', phoenix, (190, 52, 36), (255, 190, 60), ((255, 90, 60), (255, 210, 80)), None),
    ('mistking', turtle, (70, 82, 88), (176, 120, 255), ((150, 100, 255), (100, 240, 200)), None),
]

def stars(p, k):
    """Sao lấp lánh trên phần thân sẫm."""
    dark = np.zeros(p.x.shape, bool)
    for c in k['body'][1:4]:
        dark |= (p.a[..., :3] == c.astype(np.uint8)).all(-1)
    cell = (np.floor(p.x).astype(int) * 73 + np.floor(p.y).astype(int) * 151 + (np.floor(p.x) * np.floor(p.y)).astype(int)) % 43
    p.a[dark & (cell == 0)] = (255, 255, 255, 255)
    p.a[dark & (cell == 9)] = (255, 214, 120, 255)


def pack(o, to):
    """Gom về 255 màu cho nhẹ; bảng màu chỉ lấy từ điểm có hình."""
    a = np.asarray(o)
    solid = a[..., 3] > 0
    pix = a[solid][:, :3]
    n = int(len(pix) ** .5)
    pal = Image.fromarray(pix[:n * n].reshape(n, n, 3)).quantize(255, method=Image.MEDIANCUT, kmeans=3)
    q = np.asarray(Image.fromarray(a[..., :3]).quantize(palette=pal, dither=0)).copy()
    q[~solid] = 255
    o = Image.fromarray(q, 'P')
    o.putpalette(pal.getpalette()[:765] + [0, 0, 0])
    o.save(to, transparency=255, optimize=True)


BEASTS += LATE
SIZE = [(1.06, -4), (.89, -2), (.95, -2), (.95, 0), (.95, -2), (.93, -9), (.95, -6), (1.0, 2), (.9, -5)]


def frame(job):
    r, e, b = job
    _, draw, base, fire, neon, pale = BEASTS[r]
    z, dx = SIZE[r]
    k, p = look(e, base, fire, neon, pale), Pen([.9, .94, .97, .99, 1][e] * z, -9 if draw in (eagle, phoenix) else 1, dx)
    draw(p, k, e, b)
    if e == 4:
        stars(p, k)
    return p.done()


if __name__ == '__main__':
    from multiprocessing import Pool
    only = [i for i, q in enumerate(BEASTS) if len(sys.argv) < 3 or q[0] in sys.argv[2:]]
    J = [(r, e, b) for r in only for e in range(5) for b in ((0, 1) if len(sys.argv) < 2 else (0,))]
    with Pool(4) as q:
        ims = dict(zip(J, q.imap(frame, J)))
    if len(sys.argv) > 1:
        o = Image.new('RGBA', (W * 5, H * len(only)), (38, 42, 66, 255))
        for (r, e, b), im in ims.items():
            o.alpha_composite(im, (e * W, only.index(r) * H))
        o.resize((o.width * 2, o.height * 2), 0).convert('RGB').save(sys.argv[1])
    else:
        M, o = 40, Image.new('RGBA', (W * 10 + 400, H * len(BEASTS)))
        for (r, e, b), im in ims.items():
            i = e * 2 + b
            o.paste(im, (i * W, r * H))
            q = np.asarray(im.convert('RGBa').resize((M - 1, round(H * (M - 1) / W)), Image.LANCZOS).convert('RGBA')).copy()
            q[..., 3] = np.where(q[..., 3] > 105, 255, 0)
            o.paste(Image.fromarray(q), (W * 10 + i * M, r * H + M - q.shape[0]))
        pack(o, Path(__file__).resolve().parent.parent / 'assets/wild.png')
