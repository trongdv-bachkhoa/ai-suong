"""Rồng thần của Accor: thân dài có khối tròn và vảy, dải lụa bay, năm dáng cùng tông với năm dáng hợp thể.

    python3 tools/dragon.py             ra assets/dragon.png: 10 ô 180x146 (năm thời x hai nhịp) rồi 10 ô 40x40 cho bản đồ
    python3 tools/dragon.py mau.png    chỉ xem thử cả năm dáng
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

W, H, SS = 180, 146, 4
INK = (18, 14, 30)


def C(*names):
    return np.array([[int(n[i:i + 2], 16) for i in (0, 2, 4)] for n in names], float)


# body, belly, fin: bậc màu tối -> sáng. trim: sừng, vuốt. silk: hai mặt lụa. eye, glow
GOLDEN = C('b8480c', 'f08424', 'ffc23c', 'fff2a0')
LOOK = [
    dict(body=C('0c3a34', '14584c', '218268', '3cae86', '8ee6b8'), belly=C('14181e', '262c34', '3e4650', '6a7680'), fin=C('0e463c', '1c7a60', '3cb48a', '9cf0c4'), edge=C('8a5a1c', 'd8a040', 'ffe08a'),
         trim=C('7a4a14', 'c4861e', 'f8c840', 'fff0a0'), silk=GOLDEN, eye=(255, 214, 70), glow=(255, 196, 70)),
    dict(body=C('06302c', '0c4c42', '16705c', '2c9c78', '7cdcac'), belly=C('10141a', '20262e', '363e48', '5e6a74'), fin=C('0a3e36', '167058', '30aa80', '8cecbc'), edge=C('a86c14', 'f4bc3c', 'fff0a0'),
         trim=C('8a5410', 'd89a20', 'ffd44a', 'fff6b8'), silk=GOLDEN, eye=(255, 190, 50), glow=(255, 210, 80)),
    dict(body=C('101a1c', '1e2e30', '32484a', '54706e', '9cbcb4'), belly=C('6a1a08', 'c03c0c', 'ff7a1a', 'ffd060'), fin=C('46525c', '78868e', 'b0bcc2', 'f0f6f6'), edge=C('8a2c0c', 'f0641c', 'ffb04a'),
         trim=C('5c6470', '8e98a4', 'c4ccd2', 'f6faff'), silk=C('8c1a0c', 'e8481c', 'ff8a2c', 'ffd878'), eye=(255, 150, 40), glow=(255, 140, 40)),
    dict(body=C('04161e', '082a34', '0e4450', '186a70', '3cc0b0'), belly=C('08404c', '0e8c98', '30e8d8', 'd0fff4'), fin=C('064a44', '0ca088', '34f0b8', 'd0ffe8'), edge=C('b41c88', 'ff4ab4', 'ffb8e8'),
         trim=C('8a1468', 'd82c9c', 'ff62c4', 'ffd0f0'), silk=C('b41c88', 'ff4ab4', 'ff9ad8', 'ffe4f6'), eye=(255, 90, 190), glow=(90, 255, 214)),
    dict(body=C('08203c', '0c3a54', '146070', '2c9a8c', '92f0c8'), belly=C('9a7434', 'dcb050', 'ffe48c', 'fffbe0'), fin=C('3c7a8c', '7cc4bc', 'c4f4dc', 'ffffff'), edge=C('c88a20', 'ffd650', 'fff6c0'),
         trim=C('8a5a18', 'd69a28', 'ffd650', 'fff8c0'), silk=C('d89020', 'ffcc48', 'fff0a0', 'ffffff'), eye=(255, 240, 150), glow=(255, 224, 110)),
]


def spline(pts, n):
    P, out = np.array(pts, float), []
    for i in range(n):
        t = i / (n - 1) * (len(P) - 1)
        j = min(int(t), len(P) - 2)
        a, b, c, d, f = P[max(0, j - 1)], P[j], P[j + 1], P[min(len(P) - 1, j + 2)], t - j
        out.append(.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3))
    return np.array(out)


def normals(P):
    g = np.gradient(P, axis=0)
    g /= np.maximum(.01, np.hypot(*g.T))[:, None]
    return np.stack([-g[:, 1], g[:, 0]], 1)


class Art:
    """Gốc tọa độ giữa đáy khung, y hướng lên, như divine.Pen."""

    def __init__(self, k, lift=0):
        self.a, self.k = np.zeros((H * SS, W * SS, 4), np.uint8), k
        self.base = H - 4 - lift
        yy, xx = np.mgrid[0:H * SS, 0:W * SS]
        self.x, self.y = (xx / SS - W / 2) / k, (self.base - yy / SS) / k   # mọi nét vẽ theo tọa độ đã chia tỉ lệ k

    def ink(self, m, w=1.0):
        im = Image.fromarray((m * 255).astype(np.uint8))
        for _ in range(max(1, round(w * SS / 4))):
            im = im.filter(ImageFilter.MaxFilter(9))
        self.a[(np.asarray(im) > 127) & ~m] = (*INK, 255)

    def tone(self, m, v, ramp):
        """v 0..1: chọn bậc màu."""
        i = np.clip((v[m] * len(ramp)).astype(int), 0, len(ramp) - 1)
        self.a[m] = np.concatenate([ramp[i], np.full((len(i), 1), 255.)], 1).astype(np.uint8)

    def mask(self, pts, smooth=0):
        if smooth:
            pts = spline(list(pts) + [pts[0]], smooth)
        im = Image.new('L', (W * SS, H * SS))
        ImageDraw.Draw(im).polygon([((x * self.k + W / 2) * SS, (self.base - y * self.k) * SS) for x, y in pts], fill=255)
        return np.asarray(im) > 127

    def light(self, m, turn=0):
        """Sáng ở trên trái, tối dần xuống dưới phải, có viền sáng: lấy từ khoảng cách tới mép."""
        ys, xs = np.nonzero(m)
        v = np.zeros(m.shape)
        if len(ys):
            b = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(3 * SS)), float) / 255
            gy, gx = np.gradient(b)
            v = .5 + (gy * 1.0 + gx * .55) * 5.2 * SS / 1.4 + turn
        return np.clip(v, .02, .98)

    def poly(self, pts, ramp, smooth=0, line=1, turn=0):
        m = self.mask(pts, smooth)
        if line:
            self.ink(m, line)
        self.tone(m, self.light(m, turn), ramp)
        return m

    def flat(self, pts, col, smooth=0):
        self.a[self.mask(pts, smooth)] = (*[int(c) for c in col], 255)

    def disc(self, x, y, r, col):
        self.a[(self.x - x) ** 2 + (self.y - y) ** 2 < r * r] = (*[int(c) for c in col], 255)

    def horn(self, pts, w, ramp, n=26):
        """Sừng, vuốt, râu: ống thon nhọn."""
        P = spline(pts, n)
        N, r = normals(P), np.linspace(w / 2, .25, n)[:, None]
        self.poly([*(P + N * r), *(P - N * r)[::-1]], ramp, line=.8)

    def stream(self, pts, w, ramp, tip=9, tongues=()):
        """Dải sáng mảnh bay theo gió: cam ở gốc sang vàng, đầu là ngọn lửa ba lưỡi. tongues: chỗ mọc thêm lưỡi lửa nhỏ."""
        P = spline(pts, 120)
        N, t = normals(P), np.linspace(0, 1, 120)
        r = w / 2 * (.72 + .28 * np.sin(t * 9 + 1)) * np.minimum(1, t * 10 + .4)
        self.ink(self.mask([*(P + N * r[:, None]), *(P - N * r[:, None])[::-1]]), .8)
        for i in range(119):
            c = ramp[1 if t[i] < .22 else 2 if t[i] < .8 else 1]
            self.flat([P[i] + N[i] * r[i], P[i + 1] + N[i + 1] * r[i + 1], P[i + 1] - N[i + 1] * r[i + 1], P[i] - N[i] * r[i]], c)
        m = [*(P + N * r[:, None] * .1), *(P - N * r[:, None] * .75)[::-1]]
        self.flat(m[8:-8], ramp[3] if w > 3.4 else ramp[2])
        for q in tongues:
            i = int(q * 119)
            T = np.array([N[i, 1], -N[i, 0]])
            self.poly([P[i] - T * 3, P[i] + N[i] * 6 + T * 5, P[i] + T * 3, P[i] - N[i] * 4 + T * 6], ramp, line=.7)
        a = np.arctan2(*(P[-1] - P[-6])[::-1])
        at = lambda d, L: P[-1] + np.array([np.cos(a + d), np.sin(a + d)]) * L
        if tip:
            self.poly([at(2.4, tip * .35), at(1.25, tip * .7), at(.95, tip * 1.25), at(.45, tip * .85), at(.12, tip * 1.9), at(-.42, tip * .9), at(-1.2, tip * .5), at(-2.4, tip * .35)], ramp, line=.8)
            self.poly([at(1.6, tip * .15), at(.4, tip * .55), at(.12, tip * 1.2), at(-.5, tip * .5), at(-1.6, tip * .15)], ramp[2:], line=0)
        return P

    def blade(self, x, y, ang, L, w, k, bend=.16):
        """Lưỡi vây dài vuốt nhọn, viền sáng ở mép trước."""
        c, s = np.cos(np.radians(ang)), np.sin(np.radians(ang))
        at = lambda u, v: (x + c * u * L - s * v, y + s * u * L + c * v)
        lead = [at(-.06, w * .5), at(.3, w * .62 + L * bend * .5), at(.7, w * .3 + L * bend * .6), at(1, 0)]
        self.poly([*lead, at(.55, -w * .4), at(.25, -w * .62), at(-.06, -w * .5)], k['fin'], line=.9)
        E = spline(lead, 20)
        N = normals(E)
        self.poly([*(E + N * .8), *(E - N * np.linspace(1.5, .3, 20)[:, None])[::-1]], k['edge'], line=0)

    def body(self, P, R, look, e, gap=None):
        """Thân ống dọc theo P, bán kính R, đuôi trước đầu sau; khúc sau đè khúc trước."""
        n, shape = len(P), self.x.shape
        N = normals(P)
        ins, near = np.full(shape, -1), np.full(shape, -1)
        for i in range(n):
            (cx, cy), q = P[i] * self.k, (R[i] + 2) * self.k
            x0, x1 = int((cx - q + W / 2) * SS), int((cx + q + W / 2) * SS) + 1
            y0, y1 = int((self.base - cy - q) * SS), int((self.base - cy + q) * SS) + 1
            s = np.s_[max(0, y0):max(0, y1), max(0, x0):max(0, x1)]
            d = np.hypot(self.x[s] - P[i, 0], self.y[s] - P[i, 1])
            near[s][d < R[i] + 1] = i
            ins[s][d < R[i]] = i
        best, bi = np.full(shape, 9.), np.zeros(shape, int)
        on = ins >= 0
        for i in range(n):   # điểm trục gần nhất, chỉ xét quanh khúc đang nằm trên
            ok = on & (np.abs(ins - i) < 26)
            d = np.hypot(self.x[ok] - P[i, 0], self.y[ok] - P[i, 1]) / R[i]
            b = best[ok]
            w = d < b
            b[w] = d[w]
            best[ok] = b
            q = bi[ok]
            q[w] = i
            bi[ok] = q
        s = ((self.x - P[bi, 0]) * N[bi, 0] + (self.y - P[bi, 1]) * N[bi, 1]) / R[bi]
        s = np.clip(s, -1, 1)
        arc = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(P, axis=0).T))])
        along = arc[bi] + ((self.x - P[bi, 0]) * N[bi, 1] - (self.y - P[bi, 1]) * N[bi, 0])
        h = np.sqrt(np.clip(1 - s * s, 0, 1))
        nx, ny = N[bi, 0] * s, N[bi, 1] * s
        v = np.clip(.2 + .5 * (ny * .85 - nx * .5) + .42 * h, 0, .99)
        line = (near > ins + 26) | ((ins < 0) & (near >= 0))
        # vảy: lưới so le, mỗi vảy một cung sẫm
        row = np.floor(s * 3.2)
        u = (along / 5.2 + row * .5) % 1
        c = s * 3.2 - row
        rim = np.abs(np.hypot((u - .1) * 1.05, (c - .5) * 1.2) - .62) < .1
        back = on & (s > -.3)
        self.tone(back, np.clip(v - rim * .17 + (~rim & (u < .5)) * .03, 0, .99), look['body'])
        under = on & (s <= -.3)
        cut = (along / 4.6) % 1 < .2
        self.tone(under, np.clip(v + .18 - cut * .3, 0, .99), look['belly'])
        seam = on & (np.abs(s + .3) < .06)
        self.a[seam] = (*look['body'][0].astype(int), 255)
        self.a[line] = (*INK, 255)
        if e == 4:
            cell = (np.floor(self.x * 1).astype(int) * 73 + np.floor(self.y).astype(int) * 151 + (np.floor(self.x) * np.floor(self.y)).astype(int)) % 47
            self.a[back & (cell == 0) & ~line] = (255, 255, 255, 255)
            self.a[back & (cell == 9) & ~line] = (255, 214, 120, 255)
        return N

    def fin(self, x, y, ang, L, ramp, bone, ribs=3, spread=62, notch=.78):
        """Vây xòe: gân nhọn, màng khoét giữa các gân."""
        at = lambda a, r: (x + np.cos(np.radians(a)) * r, y + np.sin(np.radians(a)) * r)
        A = [ang + spread * (i / (ribs - 1) - .5) for i in range(ribs)]
        Ls = [L * (1 - .32 * i / max(1, ribs - 1)) for i in range(ribs)]
        q = [(x, y)]
        for i in range(ribs):
            q.append(at(A[i], Ls[i]))
            if i < ribs - 1:
                q.append(at((A[i] + A[i + 1]) / 2, min(Ls[i], Ls[i + 1]) * notch))
        self.poly(q, ramp)
        for a, l in zip(A, Ls):
            self.horn([(x, y), at(a, l * .55), at(a, l * 1.06)], 1.3, bone[1:], 8)

    def done(self):
        im = Image.fromarray(self.a)
        n = np.asarray(im.resize((W, H), Image.BOX)).copy()
        solid = n[..., 3] > 118
        rgb = np.asarray(im.convert('RGBa').resize((W, H), Image.BOX).convert('RGBA'))[..., :3]
        q = np.asarray(Image.fromarray(rgb).quantize(56, method=Image.MEDIANCUT, dither=0).convert('RGB'))
        out = np.zeros_like(n)
        out[solid] = np.concatenate([q[solid], np.full((solid.sum(), 1), 255)], 1)
        return Image.fromarray(out)


def halo(p, x, y, r, e, k):
    d = np.hypot(p.x - x, p.y - y)
    if e == 3:
        a = np.degrees(np.arctan2(p.y - y, p.x - x)) % 60
        p.a[(np.abs(d - r) < .9) & (a > 9)] = (*k['silk'][1].astype(int), 255)
        p.a[(np.abs(d - r + 5) < .6) & ((a + 25) % 60 > 22)] = (*k['fin'][2].astype(int), 255)
    if e == 4:
        for i in range(16):
            a, L = np.radians(i * 22.5), 10 if i % 4 == 0 else 6 if i % 2 == 0 else 3.5
            c, s = np.cos(a), np.sin(a)
            p.poly([(x + c * r - s * 2, y + s * r + c * 2), (x + c * (r + L), y + s * (r + L)), (x + c * r + s * 2, y + s * r - c * 2)], k['trim'], line=.6)
        m = np.abs(d - r) < 1.7
        p.ink(m, .6)
        p.tone(m, np.clip(.5 + (p.y - y) / r * .4, 0, .99), k['trim'])
        p.a[np.abs(d - r + 5) < .6] = (200, 168, 255, 255)


def claw(p, x, y, s, k, L=11):
    """Chân ngắn, bắp to, bốn vuốt."""
    p.poly([(x - 5, y + 5), (x + 4, y + 6), (x + 10 * s, y - 1), (x + 13 * s, y - 7), (x + 7 * s, y - 9), (x + 2 * s, y - 4), (x - 5, y - 3)], k['body'], 40)
    fx, fy = x + 10.5 * s, y - 8
    for a in (-150, -112, -76, -30):
        a = np.radians(a if s > 0 else 180 - a)
        c, t = np.cos(a), np.sin(a)
        p.horn([(fx, fy), (fx + c * L * .6 - t * 1.2, fy + t * L * .6 + c * 1.2), (fx + c * L, fy + t * L - 1)], 3.6, k['trim'], 10)


def head(p, k, e, x, y, b, g, z=1.2, turn=-24):
    """Đầu chúi xuống bên phải: mõm dài nhọn, hàm há rộng, hai sừng lưỡi kiếm vuốt ngược."""
    ct, st = np.cos(np.radians(turn)) * z, np.sin(np.radians(turn)) * z
    J = lambda pts: [(x + u * ct - v * st, y + u * st + v * ct) for u, v in pts]
    G = k['silk']
    far = {**k, 'fin': k['body'], 'edge': k['trim']}
    # sừng xa, rồi bờm lửa
    def horn(d, kk):
        h = -d * .5
        p.poly(J([(-11 - d, 5), (-2 - d, 9), (-7 - d, 17 + h), (-24 - d, 23 + h), (-46 - d, 23 + h * 1.4), (-68 - d * .3, 14 + h * 2), (-46 - d, 13 + h), (-26 - d, 11)]), kk['fin'], line=1)
        p.poly(J([(-2 - d, 9), (-7 - d, 17 + h), (-24 - d, 23 + h), (-46 - d, 23 + h * 1.4), (-68 - d * .3, 14 + h * 2), (-46 - d, 20 + h * 1.4), (-25 - d, 20 + h), (-10 - d, 14 + h)]), kk['edge'], line=0)
    horn(-11, far)
    for q in ([(-10, -4), (-22, -2), (-38, 5 + b)], [(-9, -8), (-22, -11), (-37, -7 - b)], [(-7, -11), (-17, -18), (-30, -20 + b)]):
        p.horn(J(q), 8.5, G)
    # hàm dưới
    p.poly(J([(-8, -8), (2, -11 - g * .3), (12, -13 - g * .7), (23, -14 - g), (31, -10 - g), (27, -18 - g), (15, -21 - g * .8), (3, -19 - g * .4), (-10, -14)]), k['body'], turn=-.1)
    p.flat(J([(-1, -5), (30, -4), (24, -13 - g), (12, -13 - g * .7), (0, -11)]), (66, 8, 30))
    p.poly(J([(4, -10 - g * .4), (13, -9 - g * .5), (23, -10 - g * .8), (19, -13 - g * .8), (8, -13.6 - g * .5)]), C('9a2444', 'd8485c', 'ff8a88'), 30, line=0)
    if e > 1:
        for r, c in ((4, k['glow']), (2, (255, 255, 255))):
            p.disc(*J([(4, -8.4)])[0], r, c)
    for u, L in ((15, 5.4), (24, 8)):
        p.poly(J([(u - 2, -13.4 - g * u / 24), (u + .8, -13.4 - g * u / 24 + L), (u + 2.2, -13.2 - g * u / 24)]), C('c8c0b8', 'ffffff'), line=.5)
    # sọ và mõm: nhọn dài
    p.poly(J([(-15, -5), (-16, 5), (-8, 11), (2, 11.4), (11, 8), (22, 5.4), (32, 3), (41, -2.4), (36, -5.4), (25, -4.6), (14, -5.6), (6, -7), (-1, -10), (-9, -11)]), k['body'], turn=.05)
    for u, L in ((10, 5), (20, 5.4), (33, 11)):
        p.poly(J([(u - 2.2, -4.6), (u + 1, -4.8 - L), (u + 2.2, -4.4)]), C('c8c0b8', 'ffffff'), line=.5)
    p.poly(J([(-10, -9), (-1, -9), (6, -5.8), (15, -4), (26, -3.2), (40, -3.2), (36, -5.4), (25, -4.8), (14, -6), (6, -7.4), (-1, -11)]), k['edge'], line=0)
    p.poly(J([(8, 9), (20, 8), (30, 6.4), (37, 1.4), (28, 2.6), (18, 4.6)]), k['belly'] if e < 2 else k['trim'], line=.7)   # sống mũi sẫm
    p.poly(J([(-13, 2), (-3, -1), (-5, -8), (-13, -13), (-26, -18), (-18, -5)]), k['fin'], line=.9)   # lưỡi má
    p.poly(J([(-5, -8), (-13, -13), (-26, -18), (-14, -10)]), k['edge'], line=0)
    p.flat(J([(-2.4, 5), (4, 4), (15.4, .8), (12, -3), (3, -2.8), (-1, 0)]), INK)
    p.flat(J([(0, 3.6), (13.4, .2), (10, -2), (3.4, -1.6)]), k['eye'])
    p.poly(J([(-8, 8), (3, 6), (15, 2), (21, 4.8), (10, 10), (-4, 12)]), k['body'], line=.8, turn=.12)
    horn(0, k)
    # mào chữ vương giữa trán: ngọc trong ngọn lửa vàng
    p.poly(J([(-3, 10), (0, 15), (-3, 23 + e), (5, 17), (9, 21), (9, 13), (14, 9), (6, 7)]), k['trim'], line=.8)
    p.poly(J([(5, 14), (8.4, 10.6), (5, 7), (1.8, 10.6)]), C(*['%02x%02x%02x' % tuple(int(c * f) for c in k['glow']) for f in (.6, .85, 1)], 'ffffff'), line=.7)
    if e in (1, 4):   # nhánh sừng vàng
        for q in ([(-14, 20), (-18, 28), (-28, 32)], [(-32, 22), (-38, 29), (-50, 31)]):
            p.horn(J(q), 4, k['trim'], 10)
    return J


def draw(e, b):
    k, p = LOOK[e], Art([.82, .87, .88, .88, .88][e], [3, 1, 2, 1, 1][e])
    up, wv, G = b * 2, b * 3, LOOK[e]['silk']
    # trục thân: chóp đuôi cuộn -> gáy; đầu lao xuống bên phải
    path = [(-52, 84), (-62, 92), (-76, 86), (-78, 68), (-62, 54), (-42, 50), (-34, 36), (-26, 20), (-4, 9), (22, 11), (38, 28), (32, 50), (12, 64), (-6, 78), (-8, 98), (8, 113), (30, 106)]
    if e == 0:
        path = path[1:]
    n = len(path)
    P = spline([(x, y + up * np.sin(i * .9)) for i, (x, y) in enumerate(path)], 260)
    d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(P, axis=0).T))])   # chia đều theo độ dài
    P = np.stack([np.interp(np.linspace(0, d[-1], 260), d, P[:, i]) for i in (0, 1)], 1)
    t = np.linspace(0, 1, 260)
    fat = [10, 11.4, 11.8, 11, 11.8][e]
    R = np.interp(t, [0, .08, .3, .55, .8, 1], [.8, .22 * fat, .5 * fat, .86 * fat, fat, .8 * fat])
    N = normals(P)
    hx, hy = 36, 100 + b
    if e > 2:
        halo(p, hx - 14, hy + 2, 34 if e == 3 else 31, e, k)
    # hai dải sáng dài từ sừng vắt ngang trời
    if e:
        p.stream([(hx - 26, hy + 20), (hx - 48, hy + 32 - wv), (-28, 120 + wv), (-44, 134 - wv), (-62, 122 + wv), (-74, 134), (-86, 128 + wv)], 3.4, G, 6 + e * .4, (.42, .74))
    p.stream([(24, 40), (48, 50 + wv), (56, 34 - wv), (70, 24 + wv), (80, 38 - wv), (90, 30)], 3.4, G, 6.5, (.5,))
    if e == 4:   # cánh ánh sao
        for i, a in enumerate((176, 160, 144, 128)):
            p.blade(-4, 84 + i * 4, a, 66 - i * 6, 9, k)
    if e == 2:   # ống xả
        for x, y, a in ((-10, 92, 158), (-10, 78, 178)):
            c, s = np.cos(np.radians(a)), np.sin(np.radians(a))
            for w, L, r in ((10, 44 + b * 7, G), (5, 30 + b * 5, G[1:])):
                p.horn([(x + c * 8, y + s * 8), (x + c * L * .6, y + s * L * .6 + 2), (x + c * L, y + s * L + 5)], w, r)
            p.poly([(x - s * 5, y + c * 5), (x + c * 16 - s * 7, y + s * 16 + c * 7), (x + c * 16 + s * 7, y + s * 16 - c * 7), (x + s * 5, y - c * 5)], k['trim'])
    # đôi vây dài sau gáy, vươn ngang ra sau
    q = [.8, 1, .92, 1, 1.05][e]
    p.blade(-2, 106, 163, 58 * q, 13, {**k, 'fin': k['body']}, .2)
    p.blade(-6, 94, 176, 56 * q, 14, k, .2)
    # vây lưỡi kiếm mọc từng cặp ở các khớp thân
    def pair(i, L, front):
        a = np.degrees(np.arctan2(*(P[i - 4] - P[i + 4])[::-1]))   # hướng về đuôi
        q = [1, 1.12, 1.05, 1.1, 1.16][e]
        for d in ((1,) if front else (-1,)):
            o = P[i] + N[i] * R[i] * .75 * d
            p.blade(*o, a - 30 * d, L * q, 11, k, .16 * -d if d < 0 else -.16)
    def spine(a, z, step):
        for i in range(a, z, step):
            o, T = P[i] + N[i] * R[i] * .74, np.array([N[i, 1], -N[i, 0]])
            L = R[i] * 1.05
            p.poly([o + T * 3.4, o + N[i] * L * .7 - T * 1, o + N[i] * L * 1.15 - T * 6, o - T * 3.6], k['fin'], line=.8)
    tail = np.degrees(np.arctan2(*(P[0] - P[8])[::-1]))
    for d in (-46, 46, 0):
        p.blade(*P[0], tail + d, 17 if d else 23, 8, k, .1)
    cut = 168
    for i, L in ((66, 28),):
        pair(i, L, False)
    spine(16, 60, 9)
    if e == 3:
        core = p.mask([*(P + N * R[:, None] * .42), *(P - N * R[:, None] * .42)[::-1]])
        p.a[core] = (*[int(c) for c in k['glow']], 255)
        for i in range(12, 256, 18):
            q = np.s_[max(0, i - 7):i + 5]
            p.body(P[q], R[q] * np.linspace(.8, 1.12, len(P[q])), k, e)
    else:
        p.body(P[:cut + 10], R[:cut + 10], k, e)
        p.body(P[cut - 4:], R[cut - 4:], k, e)
    # ấn sáng hình thoi trên bụng sẫm
    for i in range(96, 254, 16):
        c, T = P[i] - N[i] * R[i] * .62, np.array([N[i, 1], -N[i, 0]])
        q = R[i] * .3
        p.poly([c + T * q * 1.5, c + N[i] * q, c - T * q * 1.5, c - N[i] * q], C('d8601c', 'ffb03c', 'fff0a0') if e != 3 else k['silk'], line=.5)
    for i, L in ((66, 24), (118, 34), (186, 38)):
        pair(i, L, True)
    if e == 2:
        for i in (84, 104, 134, 158, 200, 226):
            T, r = np.array([N[i, 1], -N[i, 0]]), R[i]
            p.poly([P[i] + N[i] * r * 1.16 + T * 5, P[i] + N[i] * r * 1.16 - T * 4, P[i] - T * 2.4, P[i] - N[i] * r * .2 + T, P[i] + T * 4], k['trim'], line=.9)
            p.disc(*(P[i] + N[i] * r * .56), 1.3, k['glow'])
    if e in (1, 4):
        for i in (92, 134, 208, 238):
            T, r = np.array([N[i, 1], -N[i, 0]]), R[i] * 1.1
            p.poly([P[i] + N[i] * r + T * 2.4, P[i] + T * 3.6, P[i] - N[i] * r + T * 2.4, P[i] - N[i] * r - T * 2.4, P[i] - T * 1.2, P[i] + N[i] * r - T * 2.4], k['trim'], line=.9)
    # tay trước co lại, vuốt xòe
    claw(p, 12, 76 + b, 1, k, 13)
    claw(p, -30, 26, -1, k, 11)
    # dải trước vắt qua thân xuống dưới
    p.stream([(6, 92), (-16, 78 + wv), (-10, 58), (-26, 42 - wv), (-20, 24 + wv), (-40, 8), (-60, 18 + wv), (-78, 8), (-90, 16 + wv)], 3.6, G, 7 + e * .4, (.34, .68) if e else (.5,))
    J = head(p, k, e, hx, hy, b, 3 + b * 1.6)
    # râu sáng ở mép
    a, c = J([(37, 1)])[0], J([(33, -3)])[0]
    p.stream([a, (a[0] + 7, a[1] + 14), (a[0] + 2, a[1] + 28 + wv), (a[0] + 10, a[1] + 38)], 2.6, G, 5)
    return p.done()


if __name__ == '__main__':
    from multiprocessing import Pool
    J = [(e, b) for e in range(5) for b in (0, 1)]
    with Pool(4) as q:
        ims = q.starmap(draw, J)
    if len(sys.argv) > 1:
        o = Image.new('RGBA', (W * 5, H * 2), (24, 28, 54, 255))
        for (e, b), im in zip(J, ims):
            o.alpha_composite(im, (e * W, b * H))
        o.resize((W * 10, H * 4), 0).convert('RGB').save(sys.argv[1])
    else:
        M, o = 40, Image.new('RGBA', (W * 10 + 400, H))
        for i, im in enumerate(ims):
            o.paste(im, (i * W, 0))
            box = im.crop((0, 0, W, H)).convert('RGBa').resize((M - 1, round(H * (M - 1) / W)), Image.LANCZOS).convert('RGBA')
            q = np.asarray(box).copy()
            q[..., 3] = np.where(q[..., 3] > 105, 255, 0)
            o.paste(Image.fromarray(q), (W * 10 + i * M, M - q.shape[0]))
        o.save(Path(__file__).resolve().parent.parent / 'assets/dragon.png', optimize=True)
