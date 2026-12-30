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
GOLDEN = C('b83c10', 'ff6a2c', 'ffb43c', 'fff0a8')   # viền, cam than, vàng, lõi sáng
LOOK = [
    dict(body=C('050e0e', '0a1c1b', '11302b', '1c4c42', '4a9c80'), belly=C('0c0a0e', '1a171d', '2c2830', '4a4650'), fin=C('071a18', '0d2c28', '174a40', '4a9c80'), edge=C('8a3c14', 'd8742c', 'ffc060'),
         trim=C('4a3a30', '86705a', 'c4aa84', 'f4e4c0'), silk=GOLDEN, eye=(255, 96, 40), glow=(255, 130, 40)),
    dict(body=C('040c0e', '07191b', '0d2b2b', '164642', '3e9880'), belly=C('0a080c', '18141a', '2a242c', '46404a'), fin=C('051818', '0a2a28', '12483f', '449c80'), edge=C('946014', 'e8a838', 'ffe48c'),
         trim=C('7a4a10', 'c88a20', 'f8c844', 'fff2b0'), silk=GOLDEN, eye=(255, 70, 40), glow=(255, 150, 40)),
    dict(body=C('060608', '101114', '1c1e24', '30343c', '7a8494'), belly=C('4a0c04', 'a42c08', 'f8641c', 'ffc850'), fin=C('16181c', '2c3038', '4c525e', 'a4aebc'), edge=C('8c1c08', 'f04814', 'ffa040'),
         trim=C('30343c', '5c626e', '98a0ae', 'e8eef6'), silk=C('8c1008', 'f0300c', 'ff8a24', 'ffe690'), eye=(255, 60, 20), glow=(255, 100, 20)),
    dict(body=C('03070e', '061220', '0a2034', '10384e', '2ca4a4'), belly=C('043038', '087078', '1ce0d0', 'd0fff4'), fin=C('04141e', '082c38', '0c5058', '30e8c4'), edge=C('a01070', 'ff2c9c', 'ffa8e0'),
         trim=C('3c0c44', '84188c', 'e03cc4', 'ffc0f4'), silk=C('98107c', 'ff2ca0', 'ff94ec', 'ffeaff'), eye=(255, 50, 150), glow=(60, 255, 214)),
    dict(body=C('05040f', '0c0a22', '14183c', '1e3a5a', '5ac4b4'), belly=C('5a3408', 'b07820', 'f4c04c', 'fff4b8'), fin=C('0c1430', '163454', '2a7080', 'a0f0d8'), edge=C('b06c14', 'ffb834', 'fff0a0'),
         trim=C('7a4a10', 'cc8c20', 'ffcc44', 'fff6c0'), silk=C('c8541c', 'ff8c3c', 'ffd85c', 'ffffff'), eye=(255, 90, 50), glow=(255, 214, 90)),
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

    dx = 0   # dời ngang cả hình, theo điểm ảnh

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

    def stream(self, pts, w, ramp, tip=9, leaf=None):
        """Dải sáng cong dài: màu chuyển êm vàng, cam rồi lại vàng, lõi sáng chạy giữa, cuối dải là chiếc lá lửa."""
        P = spline(pts, 160)
        N, t = normals(P), np.linspace(0, 1, 160)
        r = w / 2 * (.6 + .5 * np.sin(np.pi * np.minimum(1, t * 1.15)) ** .7)
        self.ink(self.mask([*(P + N * r[:, None]), *(P - N * r[:, None])[::-1]]), .7)
        mixed = lambda q: ramp[2] + (ramp[1] - ramp[2]) * (.5 - .5 * np.cos(q * 4 * np.pi))
        for i in range(159):
            self.flat([P[i] + N[i] * r[i], P[i + 1] + N[i + 1] * r[i + 1], P[i + 1] - N[i + 1] * r[i + 1], P[i] - N[i] * r[i]], mixed(t[i]))
        for i in range(12, 150):
            if .5 - .5 * np.cos(t[i] * 4 * np.pi) < .55:
                self.flat([P[i] + N[i] * r[i] * .5, P[i + 1] + N[i + 1] * r[i + 1] * .5, P[i + 1] - N[i + 1] * r[i + 1] * .3, P[i] - N[i] * r[i] * .3], ramp[3])
        a = np.arctan2(*(P[-1] - P[-8])[::-1])
        at = lambda u, v: P[-1] + np.array([np.cos(a) * u - np.sin(a) * v, np.sin(a) * u + np.cos(a) * v]) * tip
        leaf = ramp if leaf is None else leaf
        self.poly([at(-.1, 0), at(.35, .5), at(1, .62), at(2.2, .1), at(1.1, -.18), at(.4, -.3)], leaf, 40, line=.7)
        self.poly([at(.1, -.05), at(.5, -.55), at(1.25, -.85), at(.95, -.3)], ramp[1:], 24, line=.7)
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
            (cx, cy), q = P[i] * self.k + (self.dx, 0), (R[i] + 2) * self.k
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


def head(p, k, e, x, y, b, g, z=1.22, turn=-9):
    """Đầu rồng dữ: mõm vuông, mũi gồ, môi nhăn nhe nanh, hàm dưới bạnh có gai, mắt rực kéo vệt lửa."""
    ct, st = np.cos(np.radians(turn)) * z, np.sin(np.radians(turn)) * z
    J = lambda pts: [(x + u * ct - v * st, y + u * st + v * ct) for u, v in pts]
    co, si = np.cos(np.radians(-15 - g)), np.sin(np.radians(-15 - g))
    D = lambda pts: J([(-6 + (u + 6) * co - (v + 9) * si, -9 + (u + 6) * si + (v + 9) * co) for u, v in pts])   # hàm dưới há quanh khớp
    G, bone = k['silk'], C('b8a890', 'f0e6d0', 'ffffff')
    far = {**k, 'fin': k['body']}

    def horn(d, kk):   # sừng lưỡi kiếm, mép dưới có răng cưa
        h = -d * .5
        p.poly(J([(-11 - d, 6), (0 - d, 11), (-6 - d, 20 + h), (-23 - d, 27 + h), (-43 - d, 29 + h), (-62 - d * .3, 25 + h * 2), (-49 - d, 21 + h), (-46 - d, 16 + h), (-37 - d, 18 + h), (-33 - d, 12 + h), (-25 - d, 14 + h)]), kk['fin'], line=1)
        p.poly(J([(0 - d, 11), (-6 - d, 20 + h), (-23 - d, 27 + h), (-43 - d, 29 + h), (-62 - d * .3, 25 + h * 2), (-43 - d, 26.6 + h), (-23 - d, 24 + h), (-8 - d, 17 + h)]), kk['edge'], line=0)
    horn(-11, far)
    # bờm gai sau hàm: xen kẽ lưỡi ngọc và lưỡi lửa
    for q, r in (([(-10, 0), (-24, 4), (-43, 9 + b)], k['fin']), ([(-10, -4), (-23, -3), (-38, 0 - b)], G), ([(-10, -8), (-25, -10), (-42, -10 + b)], k['fin']), ([(-9, -12), (-20, -17), (-32, -20 - b)], G), ([(-6, -15), (-15, -23), (-25, -29 + b)], k['fin'])):
        p.horn(J(q), 10, r)
    # hàm dưới
    lower = [(-13, -5), (-2, -9), (8, -11), (18, -11.6), (27, -11.4), (31, -9), (34, -12), (31, -18.6), (22, -21), (9, -20.6), (-4, -18), (-14, -14)]
    p.poly(D(lower), k['body'])
    for u, v, L in ((5, -19, 8), (14, -20, 10), (23, -20, 11)):   # gai cằm
        p.poly(D([(u - 3.2, v), (u - 7, v - L), (u + 3, v - .4)]), k['trim'], line=.7)
    p.flat([*J([(-4, -7), (32, -2)]), *D([(29, -10.6), (18, -11.4), (8, -10.6), (-3, -8)])], (34, 3, 12))
    for q, c in ((17, G[0]), (12.5, G[1]), (8.5, G[2])):   # lửa trào từ cuống họng, lưỡi nhọn chĩa ra
        p.flat([*J([(-3, -8), (q * .5, -7), (q, -9.4), (q * .62, -10.6)]), *D([(q * .9, -9.6), (q * .4, -10), (-3, -9)])], c)
    p.poly(D([(8, -10.4), (17, -7), (25, -7.4), (21, -11.4), (10, -12)]), C('6a1428', 'b02c40', 'ec5c5c'), 30, line=0)
    p.poly(D([(-6, -8.4), (8, -10.4), (18, -11), (27, -10.8), (27, -12.6), (18, -12.8), (8, -12.2), (-4, -11)]), k['edge'], line=0)
    for u, L in ((13, 4.6), (19.5, 5.4)):
        p.poly(D([(u - 2, -11.4), (u + .2, -11.4 + L), (u + 2, -11.4)]), bone, line=.5)
    p.poly(D([(24.6, -11.6), (28.6, .5), (30, -10.6)]), bone, line=.7)   # nanh dưới
    # sọ và mõm: mũi gồ, môi lượn
    p.poly(J([(-15, -7), (-18, 5), (-10, 13), (1, 13.6), (8, 9.6), (14, 7), (20, 8.4), (26, 11), (32, 9), (35.6, 3), (34, -2.6), (29, -3), (25, -5.6), (19, -3.4), (13, -6), (6, -5), (-1, -8), (-8, -12)]), k['body'], turn=.04)
    for u, v, L in ((7, -5.4, 4.6), (13, -5.8, 7), (19.5, -3.8, 5)):
        p.poly(J([(u - 2.1, v + .8), (u + .4, v - L), (u + 2.1, v + .8)]), bone, line=.5)
    p.poly(J([(27, -2.6), (29.6, -15), (32.4, -2.4)]), bone, line=.7)        # nanh trên
    p.poly(J([(-9, -10), (-1, -7), (6, -4), (13, -5), (19, -2.4), (25, -4.6), (29, -2), (34, -1.6), (34, -3), (29, -3.4), (25, -6.2), (19, -4), (13, -6.6), (6, -5.6), (-1, -8.8)]), k['edge'], line=0)
    for q in ([(16, 5.6), (20, 2.6), (19, -.6)], [(21, 6.8), (25, 3.4), (24.4, -1)]):   # nếp nhăn gầm gừ
        p.horn(J(q), 1.6, k['body'][:2], 8)
    p.poly(J([(25, 10.6), (29, 15.6), (34, 8.6), (31, 7.4)]), k['trim'], line=.7)   # sừng mũi
    p.flat(J([(29.6, 6.4), (33.4, 5.4), (32.6, 2.8), (30.4, 3.4)]), k['silk'][1])
    p.flat(J([(30.4, 5.6), (33, 5), (32.4, 3.6), (31, 4)]), INK)
    # má: ba lưỡi gai
    p.poly(J([(-9, 3), (-2, -2), (-4, -9), (-10, -15), (-24, -23), (-18, -14), (-31, -13), (-20, -6), (-31, 0), (-17, 2)]), k['fin'], line=.9)
    p.poly(J([(-4, -9), (-10, -15), (-24, -23), (-12, -12)]), k['edge'], line=0)
    # hốc mắt sâu, mắt rực và vệt lửa kéo ra sau
    p.poly(J([(-5, 7), (4, 6), (15, 1.6), (12, -2.6), (3, -3.4), (-4, 0)]), C('000000', '08060a'), line=0)
    p.poly(J([(12.6, .4), (3, 4.4), (-6, 7), (-20, 14 + b), (-7, 4), (3, -1.4), (9, -2)]), np.array([np.array(k['eye']) * .75, k['eye'], k['eye']]), line=0)
    p.flat(J([(11.4, .2), (4, 3), (3.6, 0), (8.6, -1.2)]), (255, 236, 170))
    # gờ mày: hai gai chĩa về trước
    p.poly(J([(-11, 9), (0, 7.4), (15, 2.2), (23, 3), (14, 9.4), (9, 10.4), (10, 16), (3, 12.6), (-6, 15)]), k['body'], line=.8, turn=.1)
    p.poly(J([(0, 7.4), (15, 2.2), (23, 3), (14, 5.6), (2, 9.4)]), k['edge'], line=0)
    horn(0, k)
    for u, v, L in ((-9, 13, 13), (-2, 14, 11), (5, 12, 8)):   # hàng gai đỉnh đầu
        p.poly(J([(u - 3, v - 2), (u - 8, v + L), (u + 3, v - 2)]), k['trim'], line=.7)
    if e in (1, 4):
        for q in ([(-14, 23), (-18, 32), (-29, 38)], [(-30, 27), (-37, 34), (-49, 38)]):
            p.horn(J(q), 4.4, k['trim'], 10)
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
    hx, hy = 35, 101 + b
    if e > 2:
        halo(p, hx - 14, hy + 2, 34 if e == 3 else 31, e, k)
    # hai dải sáng dài từ sừng vắt ngang trời
    lf = k['silk']
    p.stream([(hx - 24, hy + 16), (-8, 131 + wv * .5), (-34, 122 - wv), (-60, 126 + wv), (-84, 146 - wv)], 4, G, 7, lf)
    if e:
        p.stream([(hx - 30, hy + 8), (-20, 116), (-50, 104 + wv), (-74, 112 - wv), (-84, 98 + wv)], 3.4, G, 6, lf)
    p.stream([(24, 40), (46, 54 + wv), (62, 44), (68, 24 - wv), (85, 18 + wv)], 3.8, G, 6.5, lf)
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
        p.poly([c + T * q * 1.5, c + N[i] * q, c - T * q * 1.5, c - N[i] * q], k['silk'][1:], line=.5)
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
    claw(p, 16, 60 + b, 1, k, 13)
    claw(p, -30, 26, -1, k, 11)
    # dải trước vắt qua thân xuống dưới
    p.stream([(8, 94), (-14, 84 + wv), (-20, 60), (-12, 36 - wv), (-30, 12), (-62, 6 + wv), (-83, 22 - wv)], 4.2, G, 7, lf)
    J = head(p, k, e, hx, hy, b, 3 + b * 1.6)
    # râu sáng ở mép
    a, c = J([(34, 2)])[0], J([(33, -3)])[0]
    p.stream([a, (a[0] + 11, a[1] + 8), (a[0] + 9, a[1] + 26 + wv), (a[0] + 17, a[1] + 42)], 3, G, 5, lf)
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
