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
LOOK = [
    dict(body=C('0e1a4c', '1a2f7e', '2a4cb4', '4a78de', '8ab4ff'), belly=C('8a5a2a', 'c08a3e', 'eec468', 'ffe9a8'), fin=C('5a0c22', '96162e', 'd0303c', 'ff6a56'),
         trim=C('7a4a14', 'c4861e', 'f8c840', 'fff0a0'), silk=(C('9a1a30', 'e03a44', 'ff8a70'), C('b87818', 'f6c440', 'fff2b0')), eye=(255, 226, 90), glow=(120, 210, 255)),
    dict(body=C('063844', '0c5e6c', '149092', '3cc4b8', 'a0f4dc'), belly=C('5a7a6a', '9cc0a0', 'd8ecc4', 'fffce0'), fin=C('0c4a6a', '1478a0', '2cb0cc', '8cecf0'),
         trim=C('7a4a14', 'c4861e', 'f8c840', 'fff0a0'), silk=(C('b87818', 'f6c440', 'fff2b0'), C('d8e8e0', 'f4fcf4', 'ffffff')), eye=(255, 170, 50), glow=(130, 255, 236)),
    dict(body=C('15141c', '272630', '3e3e4c', '62647a', 'a2a8c0'), belly=C('6a1a08', 'c03c0c', 'ff7a1a', 'ffd060'), fin=C('4a0c10', '8c1a1c', 'cc3428', 'ff7a4a'),
         trim=C('5c6478', '8e98ae', 'c4ccdc', 'f6faff'), silk=(C('c03c0c', 'ff7a1a', 'ffd060'), C('8c1a1c', 'e04428', 'ff9a5a')), eye=(255, 150, 40), glow=(255, 130, 30)),
    dict(body=C('0a0e26', '141a3e', '222c5e', '36488a', '6a88d0'), belly=C('0a5a6a', '14a0ae', '40ecec', 'd0ffff'), fin=C('6a0c54', 'b41c88', 'ff4ab4', 'ffa8e0'),
         trim=C('8a1468', 'd82c9c', 'ff62c4', 'ffd0f0'), silk=(C('0c9cb0', '40f0ec', 'd8ffff'), C('b41c88', 'ff4ab4', 'ffb8e8')), eye=(90, 255, 246), glow=(80, 246, 232)),
    dict(body=C('22104e', '3c1e84', '5e34be', '8a5cec', 'c8a8ff'), belly=C('9a7434', 'dcb050', 'ffe48c', 'fffbe0'), fin=C('8a7cc0', 'beb2e8', 'e8e0ff', 'ffffff'),
         trim=C('8a5a18', 'd69a28', 'ffd650', 'fff8c0'), silk=(C('c88a20', 'ffd650', 'fff6c0'), C('a088e0', 'd8c8ff', 'ffffff')), eye=(255, 240, 150), glow=(255, 224, 110)),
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

    def silk(self, pts, w, faces, phase, turns, tail=None):
        """Dải lụa xoắn: hai mặt hai màu, chỗ xoắn thì hẹp lại."""
        P = spline(pts, 90)
        N, t = normals(P), np.linspace(0, 1, 90)
        q = np.cos(phase + t * turns * np.pi)
        r = (np.abs(q) * .82 + .24) * w / 2 * np.minimum(1, (1 - t) * 6 + .3) * np.minimum(1, t * 9 + .35)
        m = self.mask([*(P + N * r[:, None]), *(P - N * r[:, None])[::-1]])
        self.ink(m, .8)
        for i in range(89):
            f = faces[0] if q[i] > 0 else faces[1]
            s = [P[i] + N[i] * r[i], P[i + 1] + N[i + 1] * r[i + 1], P[i + 1] - N[i + 1] * r[i + 1], P[i] - N[i] * r[i]]
            self.flat(s, f[2 if abs(q[i]) > .82 else 1 if abs(q[i]) > .35 else 0])
        return P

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
        back = on & (s > -.36)
        self.tone(back, np.clip(v - rim * .17 + (~rim & (u < .5)) * .03, 0, .99), look['body'])
        under = on & (s <= -.36)
        cut = (along / 4.6) % 1 < .2
        self.tone(under, np.clip(v + .18 - cut * .3, 0, .99), look['belly'])
        seam = on & (np.abs(s + .36) < .07)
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
        p.a[(np.abs(d - r) < .9) & (a > 9)] = (*k['silk'][0][1].astype(int), 255)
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


def head(p, k, e, x, y, b, gape, z=1.12):
    """Đầu nghiêng sang phải. Mào lửa vuốt ngược, hàm há, nanh dài."""
    J = lambda pts: [(x + u * z, y + v * z) for u, v in pts]
    # bờm vuốt ngược sau gáy
    for a, L, w, r in ((196, 33, 9, 'fin'), (214, 25, 8, 'fin'), (178, 38, 10, 'fin'), (160, 34, 9, 'silk'), (232, 18, 7, 'fin')):
        c, s = np.cos(np.radians(a)), np.sin(np.radians(a))
        ramp = k['silk'][0] if r == 'silk' else k['fin']
        p.horn([(x - 8, y), (x - 8 + c * L * .5 + s * 3, y + s * L * .5 - c * 3 + b), (x - 8 + c * L, y + s * L + 5 + b * 2)], w, ramp)
    # hàm dưới
    g = gape
    p.poly(J([(-6, -7), (3, -10 - g * .3), (13, -11 - g * .7), (24, -11 - g), (29, -8 - g), (25, -14.5 - g), (14, -17 - g * .8), (2, -16 - g * .4), (-8, -13)]), k['body'], 60, turn=-.12)
    p.flat(J([(0, -5), (30, -4), (26, -10 - g), (12, -12 - g * .7), (0, -11)]), (58, 6, 30))
    p.poly(J([(5, -9 - g * .4), (14, -8 - g * .5), (24, -8.5 - g * .8), (20, -11 - g * .8), (8, -12 - g * .5)]), C('9a2444', 'd8485c', 'ff8a88'), 30, line=0)
    if e in (2, 3, 4):   # họng rực sáng
        p.disc(x + 5, y - 8 - g * .3, 3.8, k['glow'])
        p.disc(x + 5, y - 8 - g * .3, 1.8, (255, 255, 255))
    for u, L in ((14, 5), (23, 7)):
        p.poly(J([(u - 2, -11.4 - g * u / 24), (u + .6, -11.4 - g * u / 24 + L), (u + 2, -11.4 - g * u / 24)]), C('c8c0b8', 'ffffff'), line=.5)
    # sọ và mõm trên
    p.poly(J([(-13, -4), (-14, 5), (-7, 11), (2, 11), (8, 7.4), (16, 5.6), (24, 6), (31, 3.4), (35, -.6), (33, -5), (24, -4), (14, -5.4), (6, -6.4), (0, -9), (-8, -10)]), k['body'], 90, turn=.05)
    for u, L in ((9, 4.6), (18, 5), (30, 11)):
        p.poly(J([(u - 2.1, -4.4), (u + 1.2, -4.6 - L), (u + 2.1, -4.2)]), C('c8c0b8', 'ffffff'), line=.5)
    # mép sáng, má, gò mũi
    p.poly(J([(-9, -8), (-2, -8), (5, -5.4), (14, -3.6), (24, -2.4), (32, -3.4), (24, -4.4), (14, -5.8), (6, -6.8), (0, -9.6)]), k['belly'], line=0)
    p.poly(J([(24, 5), (29, 8.6), (34, 4), (33, .6), (28, 1.6)]), k['trim'] if e != 3 else k['body'], 30, line=.7)
    p.flat(J([(30.4, 2.6), (33, 2.4), (32.6, .8), (31, 1)]), INK)
    p.poly(J([(-12, 1), (-3, -1), (-5, -7), (-12, -10), (-20, -13), (-16, -5)]), k['fin'], line=.8)   # mang nhọn ở má
    # mắt: khe sáng dưới gờ mày
    p.flat(J([(-2.4, 5), (4, 4), (14.4, .6), (11, -3), (3, -2.6), (-1, 0)]), INK)
    p.flat(J([(0, 3.4), (12.4, .2), (9.4, -1.9), (3.4, -1.4)]), k['eye'])
    p.poly(J([(-7, 8), (3, 5.8), (14, 1.8), (20, 4.8), (10, 9.6), (-3, 11)]), k['trim'], line=.8)
    # sừng chính
    q = [1, 1.12, 1.05, 1.1, 1.25][e]
    if e == 2:   # sừng thép gấp khúc
        for d in (5, 0):
            p.poly(J([(-6 - d, 9), (-1 - d, 11), (-12 - d, 22), (-30 - d, 28 + d), (-17 - d, 18)]), k['trim'], line=.9, turn=-.1 if d else .05)
    elif e == 3:
        for d in (6, 0):
            p.poly(J([(-5 - d, 9), (0 - d, 11), (-9 - d, 34 - d), (-13 - d, 20)]), k['fin'] if d else k['trim'], line=.9)
            p.flat(J([(-5 - d, 12), (-3 - d, 13), (-9 - d, 28 - d), (-10 - d, 20)]), k['glow'])
    else:
        for d, r in ((7, -.1), (0, 0)):
            p.horn(J([(-3 - d, 9), (-9 - d, 17 * q), (-20 - d, 24 * q), (-26 - d, 35 * q)]), 6.4, k['trim'])
            p.horn(J([(-10 - d, 18 * q), (-9 - d, 25 * q), (-14 - d, 32 * q)]), 4, k['trim'])
            if e:
                p.horn(J([(-19 - d, 24 * q), (-28 - d, 25 * q), (-35 - d, 23 * q)]), 3.4, k['trim'])
    # mào giữa trán và ngọc
    p.poly(J([(0, 10), (9, 8), (14, 14), (13, 22 + e), (7, 16), (2, 17)]), k['fin'], line=.8)
    p.poly(J([(5, 11.6), (8.4, 8), (5.4, 4.6), (2, 8)]), C(*['%02x%02x%02x' % tuple(int(c * f) for c in k['glow']) for f in (.6, .85, 1)], 'ffffff'), line=.8)
    # râu cằm
    for u, L in ((12, 8), (6, 11), (18, 6)):
        p.horn(J([(u, -15 - g * .8), (u - 3, -19 - g - L * .4), (u - 7, -17 - g - L + b)]), 3.6, k['fin'])


def draw(e, b):
    k, p = LOOK[e], Art([.9, .97, .97, 1, .95][e], [5, 0, 5, 0, 0][e])
    up = b * 2
    # trục thân: chóp đuôi -> gáy
    path = [[(-72, 62), (-80, 44), (-62, 27), (-34, 25), (-6, 17), (22, 16), (38, 30), (24, 47), (-6, 53), (-30, 66), (-34, 90), (-14, 105), (8, 100)],
            [(-60, 92), (-80, 74), (-76, 48), (-48, 34), (-18, 38), (12, 26), (38, 26), (44, 44), (20, 56), (-12, 58), (-34, 74), (-32, 98), (-10, 108), (10, 101)],
            [(-84, 34), (-66, 18), (-38, 20), (-12, 30), (16, 18), (42, 22), (44, 44), (16, 54), (-16, 56), (-38, 74), (-34, 98), (-12, 107), (10, 101)],
            [(-70, 100), (-84, 78), (-70, 56), (-42, 58), (-30, 40), (-4, 24), (30, 22), (46, 40), (26, 56), (-8, 56), (-32, 72), (-34, 96), (-12, 107), (10, 101)],
            [(-56, 18), (-80, 28), (-82, 54), (-54, 60), (-28, 44), (-4, 24), (30, 18), (50, 36), (30, 56), (-6, 58), (-32, 74), (-34, 98), (-12, 108), (10, 101)]][e]
    n = len(path)
    P = spline([(x, y + up * np.sin(i * 1.1)) for i, (x, y) in enumerate(path)], 210)
    t = np.linspace(0, 1, 210)
    fat = [8.2, 9, 10, 9, 10][e]
    R = np.interp(t, [0, .1, .35, .62, .85, 1], [1.2, .34 * fat, .72 * fat, fat, .92 * fat, .74 * fat])
    N = normals(P)
    hx, hy = 22 + [0, 2, 0, 2, 2][e], 97 + b
    if e > 2:
        halo(p, hx - 6, hy + 1, 35 if e == 3 else 31, e, k)
    # lụa phía sau
    wv = b * 3
    silk = k['silk']
    if e != 2:
        p.silk([(hx - 12, hy + 8), (hx - 38, hy + 30 - wv), (-44, 108 + wv), (-66, 122 - wv), (-86, 110 + wv)], 7 + e * .4, silk, .4 + b * .5, 3)
    if e in (1, 3, 4):
        p.silk([(26, 50), (56, 66 + wv), (70, 46 - wv), (84, 60 + wv), (87, 78)], 6.4, silk[::-1], 1 + b * .5, 2.6)
    if e == 4:   # đôi cánh lông trắng sau vai
        for i, a in enumerate((178, 164, 150, 136, 122)):
            c, s, L = np.cos(np.radians(a)), np.sin(np.radians(a)), 60 - i * 5
            x, y = -28 + i * 2, 74 + i * 3
            m = (x + c * L * .55 - s * 4, y + s * L * .55 + c * 4 + b)
            p.poly([(x - s * 3, y + c * 3), (m[0] - s * 4, m[1] + c * 4), (x + c * L, y + s * L + b * 2), (m[0] + s * 4, m[1] - c * 4), (x + s * 3, y - c * 3)], k['fin'], 40)
    if e == 2:   # ống xả sau lưng, lửa phụt
        for x, y, a in ((-40, 84, 150), (-37, 70, 172)):
            c, s = np.cos(np.radians(a)), np.sin(np.radians(a))
            for w, L, r in ((9, 40 + b * 7, silk[1]), (5, 28 + b * 5, silk[0])):
                p.horn([(x + c * 8, y + s * 8), (x + c * L * .6, y + s * L * .6 + 2), (x + c * L, y + s * L + 5)], w, r)
            p.poly([(x - s * 5, y + c * 5), (x + c * 15 - s * 7, y + s * 15 + c * 7), (x + c * 15 + s * 7, y + s * 15 - c * 7), (x + s * 5, y - c * 5)], k['trim'])
    # chóp đuôi
    tx, ty = P[0]
    d = np.degrees(np.arctan2(*(P[0] - P[8])[::-1]))
    if e in (0, 1, 4):
        p.fin(tx, ty, d + 14, [22, 30, 0, 0, 30][e], k['fin'], k['trim'], [3, 5, 0, 0, 5][e], [84, 124, 0, 0, 130][e])
    elif e == 2:
        q = np.radians(d)
        for o in (-38, 38, 0):
            a = q + np.radians(o)
            p.poly([(tx - np.sin(a) * 4, ty + np.cos(a) * 4), (tx + np.cos(a) * (21 if not o else 15), ty + np.sin(a) * (21 if not o else 15)), (tx + np.sin(a) * 4, ty - np.cos(a) * 4)], k['trim'])
    else:
        for o in (-50, 0, 50):
            a = np.radians(d + o)
            c, s = np.cos(a), np.sin(a)
            p.poly([(tx + c * 5, ty + s * 5), (tx + c * 12 - s * 3.6, ty + s * 12 + c * 3.6), (tx + c * 23, ty + s * 23), (tx + c * 12 + s * 3.6, ty + s * 12 - c * 3.6)], k['fin'] if o else k['belly'])
    # chân sau phía khuất
    # vây lưng
    def spine(a, z, step):
        for i in range(a, z, step):
            x, y = P[i] + N[i] * R[i] * .72
            ang = np.degrees(np.arctan2(N[i, 1], N[i, 0])) + 38   # ngả về đuôi
            L = R[i] * [1.2, 1.75, 1.2, 1.35, 1.45][e]
            c, s = np.cos(np.radians(ang)), np.sin(np.radians(ang))
            T = np.array([N[i, 1], -N[i, 0]])
            q = [(x + T[0] * 4, y + T[1] * 4), (x + c * L * .7 + T[0] * 2, y + s * L * .7 + T[1] * 2), (x + c * L * 1.5, y + s * L * 1.5), (x + c * L * .5 - T[0] * 4, y + s * L * .5 - T[1] * 4), (x - T[0] * 4, y - T[1] * 4)]
            p.poly(q, k['fin'] if e != 2 else k['trim'], line=.8)
    cut = 112
    spine(16, cut + 6, 10)
    if e == 3:   # thân rời từng đốt, trong lõi có dòng sáng
        glow = p.mask([*(P + N * R[:, None] * .42), *(P - N * R[:, None] * .42)[::-1]])
        p.a[glow] = (*[int(c) for c in k['glow']], 255)
        for i in range(12, 206, 17):
            s = np.s_[max(0, i - 6):i + 4]
            r = R[s] * np.linspace(.78, 1.12, len(P[s]))
            if i >= cut and (i - cut) < 17:
                spine(cut + 2, 200, 9)
            p.body(P[s], r, k, e)
    else:
        p.body(P[:cut + 10], R[:cut + 10], k, e)
        spine(cut + 2, 200, 9)
        part = P[cut - 4:], R[cut - 4:]
        p.body(*part, k, e)
    if e == 2:
        for i in (30, 48, 66, 84, 140, 156, 172, 188):   # giáp thép
            T, r = np.array([N[i, 1], -N[i, 0]]), R[i]
            p.poly([P[i] + N[i] * r * 1.16 + T * 5, P[i] + N[i] * r * 1.16 - T * 4, P[i] - N[i] * r * .1 - T * 2.4, P[i] - N[i] * r * .3 + T * 1, P[i] - N[i] * r * .1 + T * 4], k['trim'], line=.9)
            p.disc(*(P[i] + N[i] * r * .52), 1.3, k['glow'])
    if e in (1, 4):   # vòng giáp vàng
        for i in (56, 100, 150, 186):
            T, r = np.array([N[i, 1], -N[i, 0]]), R[i] * 1.12
            p.poly([P[i] + N[i] * r + T * 2.6, P[i] + T * 4, P[i] - N[i] * r + T * 2.6, P[i] - N[i] * r - T * 2.6, P[i] - T * 1.2, P[i] + N[i] * r - T * 2.6], k['trim'], line=.9)
            p.disc(*(P[i] + T * 1.4), 1.8, k['glow'])
    claw(p, *P[72 if e != 2 else 78] + (0, -4), 1, k)
    claw(p, *P[146] + (6, -3), 1, k, 12)
    # lụa phía trước vắt qua thân
    if e != 2:
        p.silk([(-6, 60), (-28, 46 - wv), (-50, 62 + wv), (-68, 46 - wv), (-89, 56 + wv)] if e != 4 else [(10, 58), (-16, 42 - wv), (-46, 74 + wv), (-66, 82 - wv), (-89, 92 + wv)], 6.6 + e * .4, silk[::-1], .2 + b * .5, 3.2)
    head(p, k, e, hx, hy, b, 2 + b * 1.4)
    # râu mép dài như lụa
    L = 1 + e * .04
    p.silk([(hx + 29, hy + 3), (hx + 42, hy + 14 + wv), (hx + 40, hy + 30), (hx + 52 * L, hy + 36 - wv)], 4, silk, .3, 1.6)
    p.silk([(hx + 27, hy - 2), (hx + 44, hy - 8), (hx + 42, hy - 26 + wv), (hx + 58, hy - 36), (hx + 60, hy - 52 + wv)], 4.4, silk, .8, 2.2)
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
