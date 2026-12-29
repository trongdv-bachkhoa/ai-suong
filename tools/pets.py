"""Bảy con pet, ba bậc tiến hóa, vẽ hoàn toàn bằng mã. Ra assets/pets.png (Assets.js tự cắt).

    python3 tools/pets.py

Mỗi hàng một con: 9 ô 104x76 (ba bậc x đứng, nhún, đánh), rồi 6 ô 30x30 cho bản đồ (ba bậc x hai nhịp).
"""
from multiprocessing import Pool
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(__file__).resolve().parent.parent / "assets/pets.png"
SS, W, H, M = 6, 104, 76, 30
INK = (26, 20, 36)


def mix(a, b, k):
    return tuple(int(x + (y - x) * k) for x, y in zip(a, b))


class Pen:
    """Gốc toạ độ: giữa hai bàn chân, y hướng lên. Khối nào cũng có viền sậm và ba nấc sáng tối."""

    def __init__(self, k=1.0, dx=0.0, dy=0.0):
        self.im = Image.new("RGBA", (W * SS, H * SS))
        self.k, self.dx, self.dy = k, dx, dy

    def pt(self, x, y):
        return ((W / 2 + self.dx + x * self.k) * SS, (H - 5 - self.dy - y * self.k) * SS)

    def put(self, mask, col, line=True, flat=False):
        box = mask.getbbox()
        if not box:
            return
        m = np.asarray(mask) > 127
        if line:
            fat = np.asarray(mask.filter(ImageFilter.MaxFilter(9))) > 127
            self.fill(fat, mix(col, INK, 0.72))
        yy, xx = np.mgrid[0:H * SS, 0:W * SS]
        u, v = (xx - box[0]) / max(1, box[2] - box[0]), (yy - box[1]) / max(1, box[3] - box[1])
        t = 0.35 * u + 0.75 * v
        self.fill(m, col)
        if flat:
            return
        self.fill(m & (t < 0.34), mix(col, (255, 255, 240), 0.38))
        self.fill(m & (t > 0.74), mix(col, (40, 20, 70), 0.36))

    def fill(self, m, col):
        a = np.asarray(self.im).copy()
        a[m] = (*col, 255)
        self.im = Image.fromarray(a)

    def mask(self):
        im = Image.new("L", self.im.size)
        return im, ImageDraw.Draw(im)

    def oval(self, x, y, rx, ry, col, **o):
        im, d = self.mask()
        (cx, cy), r = self.pt(x, y), self.k * SS
        d.ellipse((cx - rx * r, cy - ry * r, cx + rx * r, cy + ry * r), fill=255)
        self.put(im, col, **o)

    def poly(self, pts, col, **o):
        im, d = self.mask()
        d.polygon([self.pt(*p) for p in pts], fill=255)
        self.put(im, col, **o)

    def curve(self, pts, w0, w1, col, **o):
        """Dải cong thon dần qua các điểm (đuôi, cổ, râu)."""
        im, d = self.mask()
        P, n = np.array([self.pt(*p) for p in pts], float), 40
        for i in range(n + 1):
            t = i / n * (len(P) - 1)
            j = min(int(t), len(P) - 2)
            p0, p1, p2, p3 = P[max(0, j - 1)], P[j], P[j + 1], P[min(len(P) - 1, j + 2)]
            f = t - j
            q = 0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f ** 3)
            r = (w0 + (w1 - w0) * i / n) * self.k * SS / 2
            d.ellipse((q[0] - r, q[1] - r, q[0] + r, q[1] + r), fill=255)
        self.put(im, col, **o)

    def eye(self, x, y, r=2.4, iris=(40, 30, 60), shut=False):
        if shut:
            self.poly([(x - r, y - .6), (x + r, y - .6), (x + r, y + .8), (x - r, y + .8)], INK, line=False, flat=True)
            return
        self.oval(x, y, r, r * 1.35, INK, line=False, flat=True)
        self.oval(x + .3, y - r * .45, r * .6, r * .6, iris, line=False, flat=True)
        self.oval(x - r * .3, y + r * .6, r * .45, r * .45, (255, 255, 255), line=False, flat=True)

    def done(self, size, colors=26):
        im = self.im.resize(size, Image.LANCZOS)
        a = np.asarray(im).copy()
        solid = a[..., 3] > 120
        rgb = np.asarray(Image.fromarray(a[..., :3]).quantize(colors, method=Image.MEDIANCUT, dither=0).convert("RGB"))
        out = np.zeros_like(a)
        out[..., :3], out[..., 3] = rgb, np.where(solid, 255, 0)
        edge = np.zeros_like(solid)
        edge[1:] |= solid[:-1]; edge[:-1] |= solid[1:]; edge[:, 1:] |= solid[:, :-1]; edge[:, :-1] |= solid[:, 1:]
        out[edge & ~solid] = (*INK, 255)
        return Image.fromarray(out)


def spikes(p, base, col, w=3):
    for x, y, tx, ty in base:
        nx, ny = -(ty - y), tx - x
        n = (nx * nx + ny * ny) ** .5
        p.poly([(x + nx / n * w, y + ny / n * w), (tx, ty), (x - nx / n * w, y - ny / n * w)], col)


def wolf(p, s, b, hit):
    fur = [(126, 142, 176), (104, 128, 178), (196, 220, 246)][s]
    pale, ice = (238, 242, 250), (120, 214, 255)
    wag = b * 2
    p.curve([(-11, 12), (-20, 17 + wag), (-23, 27 + wag)], 7, 10 if s else 8, fur)
    p.oval(-23, 29 + wag, 4, 4, pale, line=False)
    for x in (-8, 6):
        p.oval(x, 4, 3.6, 5, mix(fur, INK, .3))
    p.oval(-2, 13 - b, 13, 9.5, fur)
    if s == 2:
        spikes(p, [(-10, 19, -15, 31), (-4, 21, -6, 35)], ice)
    for x in (-10, 9):
        p.oval(x, 4, 3.8, 5.2, fur)
        p.oval(x + 1, 1.8, 3.6, 2.2, pale, line=False)
    if s:
        for q in [(2, 24, -7, 21), (3, 18, -4, 11), (9, 14, 6, 5), (14, 14, 16, 5)]:
            spikes(p, [(q[0], q[1] - b, q[2], q[3] - b)], pale, 4)
    hx, hy = 9 + hit * 3, 25 - b * 1.4
    p.poly([(hx - 10, hy + 5), (hx - 9, hy + 19), (hx - 1, hy + 9)], fur)
    p.poly([(hx + 1, hy + 9), (hx + 7, hy + 19), (hx + 10, hy + 6)], fur)
    p.poly([(hx - 8, hy + 8), (hx - 7.5, hy + 15), (hx - 3, hy + 9)], (232, 150, 170), line=False, flat=True)
    p.oval(hx, hy, 12.5, 11, fur)
    p.oval(hx + 6, hy - 5, 8, 5.4, pale, line=False)
    if hit:
        p.poly([(hx + 3, hy - 5), (hx + 14, hy - 5), (hx + 9, hy - 12)], (170, 40, 60))
        p.poly([(hx + 10, hy - 5), (hx + 13, hy - 5), (hx + 11.6, hy - 8.4)], (255, 255, 255), line=False, flat=True)
    p.oval(hx + 12, hy - 1.6, 2.1, 1.7, INK, line=False, flat=True)
    for ex in (-1.5, 6.6):
        p.eye(hx + ex, hy + 1.4, 2.3, ice if s else (120, 180, 240))
    if s == 2:
        p.poly([(hx + .5, hy + 6), (hx + 2.6, hy + 13), (hx + 4.7, hy + 6)], ice)


def mist(p, s, b, hit):
    col = [(176, 190, 226), (156, 160, 224), (124, 112, 206)][s]
    w, h = 14 + b, 12 - b
    if s == 2:
        for sx in (-1, 1):
            p.curve([(sx * 10, 14), (sx * 22, 18 + b * 2), (sx * 25, 29 + b * 2)], 8, 2, mix(col, (255, 255, 255), .25))
    p.curve([(0, 18), (3, 30 - b), (-4 - b, 37 - b)], 12, 2, col)
    p.oval(0, h, w, h, col)
    if s:
        for x in (-15, 15):
            p.oval(x + hit * 5, 11 + b * 2 + hit * 4, 4, 3.6, mix(col, (255, 255, 255), .3))
    for x in (-10, -3, 5, 11):
        p.oval(x, 2.4, 4.2, 2.6, mix(col, (255, 255, 255), .5), line=False)
    p.oval(-5, h + 6, 3, 1.8, (250, 252, 255), line=False, flat=True)
    for x in (-3, 6):
        p.eye(x, h + .5, 2.5, (150, 90, 230))
    for x in (-7.5, 10.5):
        p.oval(x, h - 3.6, 2, 1.2, (240, 160, 200), line=False, flat=True)
    p.oval(1.6, h - 4.4, 3 if hit else 1.4, 3 if hit else 1, (96, 40, 90), line=False, flat=True)
    if s == 2:
        g = (250, 206, 84)
        y = 24 - b
        p.poly([(-8, y), (-10, y + 11), (-4.5, y + 6), (0, y + 13), (4.5, y + 6), (10, y + 11), (8, y)], g)
        p.oval(0, y + 3, 1.8, 1.8, (230, 70, 120), line=False, flat=True)


def dragon(p, s, b, hit):
    col = [(240, 128, 70), (226, 84, 56), (196, 44, 52)][s]
    cream, gold = (255, 226, 160), (255, 200, 80)
    flap = b * (4 if s else 2)
    size = [10, 19, 27][s]
    for sx, dim in ((-1, .25), (1, 0)):
        x0 = -6 + (4 if sx > 0 else 0)
        x1 = x0 - size * (1.0 if sx < 0 else .55)
        top = 22 + size * .72 - flap
        c = mix(mix(col, (110, 30, 90), .4), INK, dim)
        p.poly([(x0, 17), (x0 - 2, top - 3), (x1 - 1, top), (x1 + size * .12, top - size * .5), (x1 + size * .38, top - size * .42), (x1 + size * .5, top - size * .78), (x0 - 1, 13)], c)
        p.curve([(x0, 17), (x0 - 2, top - 3), (x1 - 1, top)], 2.6, 1.6, col)
    p.curve([(-8, 8), (-19, 5), (-25, 13 + b * 2)], 8, 3, col)
    spikes(p, [(-25, 14 + b * 2, -30, 21 + b * 2)], gold, 3)
    for x in (-6, 7):
        p.oval(x, 4, 4.4, 5, col)
    p.oval(0, 13 - b * .6, 11, 11, col)
    p.oval(3, 11.4 - b * .6, 7, 8.2, cream, line=False)
    p.oval(9, 15, 2.8, 2.2, col)
    hx, hy = 5 + hit * 4, 30 - b * 1.2
    for a, c in ((-7, 0), (1, 0)):
        L = [6, 9, 14][s]
        p.curve([(hx + a, hy + 7), (hx + a - 3, hy + 9 + L * .55), (hx + a - 6 + (s == 2) * 2, hy + 8 + L)], 4.2, 1.2, cream if s < 2 else gold)
    if s:
        spikes(p, [(-6, 24, -12, 29), (-8, 17, -14, 20)], gold, 2.6)
    p.oval(hx, hy, 11.5, 10, col)
    p.oval(hx + 8, hy - 3.6, 6.6, 5, mix(col, cream, .35))
    if hit:
        p.poly([(hx + 5, hy - 5), (hx + 15, hy - 4), (hx + 10, hy - 11)], (120, 20, 40))
        p.poly([(hx + 12, hy - 8), (hx + 20 + s * 2, hy - 1), (hx + 24 + s * 3, hy - 8), (hx + 19 + s * 2, hy - 14)], (255, 150, 40))
        p.oval(hx + 18 + s, hy - 8, 3.4, 3, (255, 240, 170), line=False, flat=True)
    p.oval(hx + 12, hy - 1.4, .9, .9, INK, line=False, flat=True)
    for ex in (-2, 5.6):
        p.eye(hx + ex, hy + 1.8, 2.5, (255, 200, 60))


def fox(p, s, b, hit):
    col = [(242, 150, 66), (240, 122, 60), (250, 240, 236)][s]
    tip, dark = [(255, 246, 232), (255, 246, 232), (255, 120, 96)][s], (96, 50, 54)
    n = [1, 3, 9][s]
    for i in range(n):
        a = np.radians(156 if n == 1 else 172 - i * (74 if n == 3 else 112) / (n - 1))
        L = [20, 25, 31][s] + (i % 2) * 2
        ex, ey = -8 + np.cos(a) * L, 11 + np.sin(a) * L + b * (1.6 if i % 2 else -1.2)
        mx, my = -8 + np.cos(a + .5) * L * .55, 11 + np.sin(a + .5) * L * .5
        w = [11, 9.5, 7.4][s]
        p.curve([(-8, 10), (mx, my), (ex, ey)], 4, w, col)
        p.oval(ex, ey, w * .52, w * .52, tip, line=False)
    for x in (-7, 6):
        p.oval(x, 4, 2.8, 5, mix(dark, col, .3))
    p.oval(-1, 12 - b * .7, 10.5, 8, col)
    for x in (-8, 8):
        p.oval(x, 3.8, 2.9, 5, dark if s < 2 else tip)
    p.oval(6, 13 - b, 5, 6, (255, 246, 232), line=False)
    hx, hy = 8 + hit * 4, 24 - b * 1.3
    for a, t in ((-9, -10), (2, 7)):
        p.poly([(hx + a, hy + 4), (hx + t, hy + 21), (hx + a + 8, hy + 8)], col)
        p.poly([(hx + a + 1.6, hy + 8), (hx + t + .4, hy + 17), (hx + a + 5.4, hy + 8.6)], dark if s < 2 else tip, line=False, flat=True)
    p.oval(hx, hy, 12, 9.6, col)
    p.poly([(hx - 1, hy - 1), (hx + 16, hy - 4), (hx + 3, hy - 9.4), (hx - 6, hy - 8)], (255, 246, 232), line=False)
    p.oval(hx + 14.4, hy - 3.4, 1.7, 1.4, INK, line=False, flat=True)
    if hit:
        p.poly([(hx + 4, hy - 6), (hx + 12, hy - 5), (hx + 8, hy - 10)], (170, 40, 60), line=False, flat=True)
    for ex in (-2, 6.4):
        p.eye(hx + ex, hy + .8, 2.2, (240, 90, 60) if s == 2 else (150, 220, 90))
    if s:
        p.poly([(hx + 1, hy + 5), (hx + 2.4, hy + 9.4), (hx + 3.8, hy + 5)], (255, 80, 80), line=False, flat=True)


def turtle(p, s, b, hit):
    skin = [(150, 206, 120), (112, 190, 150), (110, 176, 196)][s]
    shell = [(134, 104, 72), (70, 118, 136), (66, 84, 128)][s]
    ice, gold = (150, 226, 255), (250, 206, 96)
    k = 1 + s * .13
    p.curve([(-15 * k, 6), (-23 * k, 5 + b)], 6, 2, skin)
    for x in (-10, 8):
        p.oval(x * k, 4, 4.6, 5, mix(skin, INK, .25))
    hx, hy = 18 * k + hit * 5, 16 - b + s * 1.5
    p.curve([(9 * k, 9), (hx - 3, hy - 3)], 10, 9, skin)
    p.oval(-3, 13 * k - b * .5, 17 * k, 13 * k, shell)
    p.oval(-3, 6.4, 18 * k, 4.2, mix(shell, (255, 240, 200), .55))
    top = mix(shell, (255, 255, 230), .28)
    for x, y, r in ((-3, 18, 5.6), (-13, 14, 4), (7, 14, 4)):
        q = [(x * k + np.cos(np.radians(a)) * r * k, y * k - b * .5 + np.sin(np.radians(a)) * r * .8 * k) for a in range(0, 360, 60)]
        p.poly(q, gold if s == 2 else top)
    if s:
        spikes(p, [(-12 * k, 22 * k, -19 * k, 32 * k + s * 3), (4 * k, 23 * k, 9 * k, 33 * k + s * 3)], ice, 3.6)
        spikes(p, [(-4 * k, 24 * k, -5 * k, 38 * k + s * 4)], ice, 4.6)
    for x in (-13, 9):
        p.oval(x * k, 3.6, 5, 4.6, skin)
    p.oval(hx, hy, 9.6, 8.8, skin)
    if s == 2:
        p.poly([(hx - 7, hy + 5), (hx - 8, hy + 13), (hx - 2, hy + 8), (hx + 1, hy + 14), (hx + 4, hy + 7)], gold)
    for ex in (0, 6):
        p.eye(hx + ex, hy + 1, 2.2, (80, 150, 220))
    p.oval(hx - 3.6, hy - 2.6, 1.8, 1.1, (244, 150, 150), line=False, flat=True)
    p.poly([(hx + 2, hy - 3.4), (hx + 8, hy - 3), (hx + 5, hy - (7 if hit else 4.8))], (120, 50, 60), line=False, flat=True)


def phoenix(p, s, b, hit):
    col = [(255, 208, 84), (248, 132, 62), (232, 62, 66)][s]
    gold, hot = (255, 222, 110), (255, 160, 60)
    up = s * 4
    if s:
        for i in range(1 + s * 2):
            y = 8 + i * 3
            L = 18 + s * 8 - i * 2
            p.curve([(-6, 12 + up), (-14 - L * .4, y + 3), (-9 - L, y - 5 + i * 4 + b * (2 if i % 2 else -1))], 6, 2.4, [hot, col, gold][i % 3])
            if s == 2:
                p.oval(-9 - L, y - 5 + i * 4 + b * (2 if i % 2 else -1), 3, 3, gold)
    for x in (-3, 5):
        p.curve([(x, 9 + up * .4), (x + 1, 2)], 2.6, 2.2, (214, 130, 50))
        p.oval(x + 2, 1.8, 3.4, 1.6, (232, 150, 60))
    lift = b * (6 if s else 3) + hit * 3
    span = [9, 20, 28][s]
    if s:
        p.poly([(2, 19 + up), (-4, 24 + up + span * .7 - lift), (-10, 22 + up + span * .5 - lift), (-9, 16 + up)], mix(col, INK, .3))
    p.oval(0, 14 + up, 11.5 - s, 11, col)
    p.oval(4, 12 + up, 6.6, 7.6, gold if s else (255, 240, 190), line=False)
    if s:
        y = 18 + up
        p.poly([(3, y), (-2, y + span * .82 - lift), (-9, y + span * .9 - lift), (-10, y + span * .62 - lift), (-17, y + span * .6 - lift), (-15, y + span * .34 - lift * .6), (-20, y + span * .2 - lift * .3), (-10, y - 5), (0, y - 7)], col)
        p.poly([(1, y - 1), (-4, y + span * .5 - lift * .8), (-11, y + span * .3 - lift * .5), (-8, y - 4)], hot, line=False)
    else:
        p.oval(-7, 14 + b * 2, 5, 6, hot)
    hx, hy = 7 + hit * 4, 29 + up - b
    L = [6, 11, 17][s]
    for i, a in enumerate((118, 98, 140)):
        a = np.radians(a)
        p.curve([(hx - 1, hy + 6), (hx - 1 + np.cos(a) * L * .7, hy + 7 + np.sin(a) * L * .8), (hx - 3 + np.cos(a) * L * 1.2, hy + 6 + np.sin(a) * L)], 3.4, 1.6, [gold, hot, col][i])
    p.oval(hx, hy, 9.6, 9, col)
    p.poly([(hx + 7, hy + 2), (hx + 16, hy - 1.6), (hx + 7, hy - 4)], (255, 176, 60))
    if hit:
        p.poly([(hx + 7, hy - 3), (hx + 14, hy - 6), (hx + 6, hy - 7)], (220, 120, 40))
    p.oval(hx + .5, hy - 3, 1.9, 1.2, (255, 130, 120), line=False, flat=True)
    p.eye(hx + 3.4, hy + 1.8, 2.5, (200, 60, 40))


def bot(p, s, b, hit):
    shell = [(222, 230, 242), (196, 214, 240), (70, 84, 130)][s]
    neon, trim = (90, 240, 230), [(120, 150, 190), (90, 130, 200), (250, 196, 84)][s]
    fy = 8 + b * 2
    if s == 2:
        for sx in (-1, 1):
            for i in range(3):
                p.poly([(sx * 10, 22 + fy), (sx * (30 - i * 3), 36 + fy - i * 9 - b * 2), (sx * (25 - i * 3), 27 + fy - i * 9 - b * 2)], neon if i % 2 else (180, 255, 250))
    p.poly([(-5, fy + 1), (5, fy + 1), (2, fy - 7 - b), (-2, fy - 7 - b)], neon)
    p.oval(0, 6 + fy, 9, 7, trim)
    if s:
        for sx in (-1, 1):
            p.oval(sx * 14 + hit * 4, 8 + fy + (hit * 6 if sx > 0 else 0), 4, 5, shell)
    y = 22 + fy
    p.curve([(0, y + 11), (0, y + 18)], 2, 2, trim)
    p.oval(0, y + 20, 2.8, 2.8, (255, 90, 120) if s < 2 else neon)
    for x in (-15, 15):
        p.oval(x, y, 3.4, 6 + s, trim)
    p.oval(0, y, 15, 12.5, shell)
    p.oval(2, y - 1, 11.4, 8.4, (24, 30, 58), flat=True)
    if hit:
        for x in (-3, 7):
            p.poly([(x - 3, y + 2.4), (x + 3, y), (x - 3, y - 2.4)], neon, line=False, flat=True)
    else:
        for x in (-3, 7):
            p.oval(x, y, 2, 3.2 if not b else 2.4, neon, line=False, flat=True)
        p.poly([(0, y - 4), (4, y - 4), (2, y - 6)], neon, line=False, flat=True)
    if s == 2:
        p.poly([(-9, y + 9), (-12, y + 19), (-5, y + 13), (0, y + 17), (5, y + 13), (12, y + 19), (9, y + 9)], trim)


PETS = [("wolf", wolf), ("mist", mist), ("dragon", dragon), ("fox", fox), ("turtle", turtle), ("phoenix", phoenix), ("bot", bot)]
SIZE = [0.86, 1.0, 1.12]

def frame(job):
    r, s, (f, b, hit, dx, dy) = job
    p = Pen(SIZE[s], dx, dy)
    PETS[r][1](p, s, b, hit)
    k = [0.34, 0.37, 0.40][s] / SIZE[s]   # bản đồ: con nhỏ
    return r, s, f, p.done((W, H)), p.done((round(W * k), round(H * k)), 14) if f < 2 else None


if __name__ == "__main__":
    sheet = Image.new("RGBA", (W * 9 + M * 6, H * len(PETS)))
    poses = [(0, 0, 0, 0, 0), (1, 1, 0, 0, 0), (2, 0, 1, 5, 2)]
    with Pool(4) as pool:
        for r, s, f, big, small in pool.imap(frame, [(r, s, q) for r in range(len(PETS)) for s in range(3) for q in poses]):
            sheet.paste(big, ((s * 3 + f) * W, r * H))
            if small:
                x = W * 9 + (s * 2 + f) * M
                cut = small.crop(((small.width - M) // 2, 0, (small.width - M) // 2 + M, small.height))
                sheet.paste(cut, (x, r * H + M - small.height), cut)
    sheet.quantize(255, method=Image.FASTOCTREE, dither=0).save(OUT, optimize=True)
