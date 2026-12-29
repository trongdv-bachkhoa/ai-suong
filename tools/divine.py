"""Bảy thần thú của bảy tướng, mỗi con năm hình dạng theo năm thời đại, vẽ hoàn toàn bằng mã. Ra assets/divine.png.

    python3 tools/divine.py [tên con]

Mỗi hàng một con: 10 ô 180x146 (năm thời x hai nhịp), rồi 10 ô 40x40 cho bản đồ.
"""
import sys
from multiprocessing import Pool
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

import pets
from pets import INK, mix

OUT = Path(__file__).resolve().parent.parent / "assets/divine.png"
SS, W, H, M = 4, 180, 146, 40
pets.SS = SS   # oval và curve mượn của pet dùng chung độ mịn này
WHITE, GOLD, STEEL = (255, 255, 255), (250, 204, 84), (150, 164, 186)
NEON = (80, 246, 232)


class Pen(pets.Pen):
    """Như Pen của pet nhưng khung lớn, chỉ tính trong vùng có nét vẽ. star: rắc sao lên thân."""

    def __init__(self, k=1.0, star=False):
        self.a = np.zeros((H * SS, W * SS, 4), np.uint8)
        self.k, self.star = k, star

    def pt(self, x, y):
        return ((W / 2 + x * self.k) * SS, (H - 5 - y * self.k) * SS)

    def mask(self):
        im = Image.new("L", (W * SS, H * SS))
        return im, ImageDraw.Draw(im)

    def put(self, mask, col, line=True, flat=False):
        box = mask.getbbox()
        if not box:
            return
        x0, y0, x1, y1 = max(0, box[0] - 6), max(0, box[1] - 6), min(W * SS, box[2] + 6), min(H * SS, box[3] + 6)
        cut, a = mask.crop((x0, y0, x1, y1)), self.a[y0:y1, x0:x1]
        m = np.asarray(cut) > 127
        if line:
            a[np.asarray(cut.filter(ImageFilter.MaxFilter(7))) > 127] = (*mix(col, INK, 0.74), 255)
        a[m] = (*col, 255)
        if flat:
            return
        yy, xx = np.mgrid[y0:y1, x0:x1]
        t = 0.35 * (xx - box[0]) / max(1, box[2] - box[0]) + 0.75 * (yy - box[1]) / max(1, box[3] - box[1])
        a[m & (t < 0.34)] = (*mix(col, (255, 255, 240), 0.34), 255)
        a[m & (t > 0.72)] = (*mix(col, (40, 20, 80), 0.38), 255)
        if self.star:
            cell = ((xx // SS) * 73 + (yy // SS) * 151 + (xx // SS) * (yy // SS)) % 61
            a[m & (cell == 0)] = (*WHITE, 255)
            a[m & (cell == 7)] = (200, 160, 255, 255)

    def done(self, size, colors=40):
        self.im = Image.fromarray(self.a)
        return super().done(size, colors)

    def along(self, pts, n):
        """n điểm trên đường cong: (x, y, pháp tuyến x, y)."""
        P, out = np.array(pts, float), []
        for i in range(n):
            t = i / (n - 1) * (len(P) - 1)
            j = min(int(t), len(P) - 2)
            p0, p1, p2, p3, f = P[max(0, j - 1)], P[j], P[j + 1], P[min(len(P) - 1, j + 2)], t - j
            q = 0.5 * (2 * p1 + (p2 - p0) * f + (2 * p0 - 5 * p1 + 4 * p2 - p3) * f * f + (3 * p1 - p0 - 3 * p2 + p3) * f ** 3)
            g = 0.5 * ((p2 - p0) + 2 * (2 * p0 - 5 * p1 + 4 * p2 - p3) * f + 3 * (3 * p1 - p0 - 3 * p2 + p3) * f * f)
            L = max(.01, np.hypot(*g))
            out.append((q[0], q[1], -g[1] / L, g[0] / L))
        return out

    def ring(self, x, y, r, w, col):
        im, d = self.mask()
        (cx, cy), k = self.pt(x, y), self.k * SS
        d.ellipse((cx - r * k, cy - r * k, cx + r * k, cy + r * k), outline=255, width=max(2, int(w * k)))
        self.put(im, col, line=False, flat=True)

    def spike(self, x, y, tx, ty, w, col, **o):
        n = max(.01, np.hypot(tx - x, ty - y))
        nx, ny = -(ty - y) / n * w, (tx - x) / n * w
        self.poly([(x + nx, y + ny), (tx, ty), (x - nx, y - ny)], col, **o)

    def flame(self, x, y, tx, ty, w, col, tip):
        """Lọn lửa cong: thân màu col, lõi màu tip."""
        mx, my = (x + tx) / 2 - (ty - y) * .18, (y + ty) / 2 + (tx - x) * .18
        self.curve([(x, y), (mx, my), (tx, ty)], w, .8, col)
        self.curve([(x, y), ((x + mx) / 2, (y + my) / 2), (mx, my)], w * .45, .5, tip, line=False, flat=True)


class Kit:
    """Bảng màu và trang sức của một thời đại. base: màu gốc, hot: màu lông, bờm."""

    def __init__(self, e, base, hot, pale):
        self.e = e
        self.body = [base, mix(base, hot, .22), mix(base, STEEL, .5), mix(base, (22, 26, 64), .66), (74, 52, 140)][e]
        self.hot = [hot, mix(hot, GOLD, .35), mix(hot, (210, 70, 60), .35), NEON, (246, 214, 255)][e]
        self.pale = [pale, mix(pale, GOLD, .2), (206, 214, 228), mix(NEON, WHITE, .4), (190, 170, 250)][e]
        self.trim = [mix(hot, WHITE, .3), GOLD, (232, 176, 72), (255, 90, 190), GOLD][e]
        self.eye = [(255, 210, 70), (255, 120, 50), (255, 80, 60), NEON, (255, 240, 160)][e]
        self.star = e == 4

    def gem(self, p, x, y, r=3):
        p.poly([(x, y + r * 1.3), (x + r, y), (x, y - r * 1.3), (x - r, y)], [(120, 230, 255), (255, 80, 90), (120, 230, 255), (255, 90, 190), (255, 240, 160)][self.e])

    def plate(self, p, pts):
        if self.e == 2:
            p.poly(pts, STEEL)
            x, y = np.mean(pts, 0)
            p.oval(x, y, 1.3, 1.3, GOLD, line=False, flat=True)
        elif self.e == 3:
            p.poly(pts, (34, 40, 84))
            q = np.array(pts)
            p.poly([tuple(v) for v in (q - q.mean(0)) * .45 + q.mean(0)], NEON, line=False, flat=True)
        elif self.e in (1, 4):
            p.poly(pts, GOLD)

    def halo(self, p, x, y, r):
        if self.e == 4:
            p.ring(x, y, r, 2.4, GOLD)
            p.ring(x, y, r - 5, 1.2, (200, 160, 255))
            for i in range(12):
                a = np.radians(i * 30)
                p.spike(x + np.cos(a) * r, y + np.sin(a) * r, x + np.cos(a) * (r + (9 if i % 3 == 0 else 5)), y + np.sin(a) * (r + (9 if i % 3 == 0 else 5)), 1.8, GOLD)
        elif self.e == 3:
            p.ring(x, y, r, 1.6, NEON)
            p.ring(x, y, r - 6, 1, (255, 90, 190))

    def look(self, p, x, y, r=3):
        """Mắt dữ: hình thoi xếch, đồng tử dọc."""
        p.poly([(x - r * 1.5, y + r * .9), (x + r * 1.4, y - r * .1), (x + r * .3, y - r * .9), (x - r * 1.1, y - r * .4)], self.eye, flat=True)
        p.oval(x + .2, y - .1, r * .28, r * .7, INK, line=False, flat=True)


def dragon(p, k, b):
    e = k.e
    k.halo(p, 18, 84, 36)
    path = [(-66, 34 + b * 2), (-50, 14), (-22, 8), (8, 16), (16, 38), (-4, 54), (-26, 66 + b), (-20, 88 + b), (6, 92 + b), (24, 84 + b)]
    w = 17 + e * 1.1
    # đuôi lửa
    for a, c in ((150, k.hot), (110, k.trim), (190, k.hot)):
        a = np.radians(a)
        p.flame(-65, 34 + b * 2, -65 + np.cos(a) * 17, 36 + b * 2 + np.sin(a) * 17, 7, c, k.pale)
    pts = p.along(path, 40)
    for part in (pts[:23], pts[19:]):   # khúc sau vẽ đè lên khúc trước
        for i, (x, y, nx, ny) in enumerate(part):
            if i % 2 == 0:
                L = 6 + e * 1.1 + w * .5
                p.spike(x + nx * w * .25, y + ny * w * .25, x + nx * L - ny * 4, y + ny * L + nx * -4, 3.2, k.hot)
        p.curve([(x, y) for x, y, *_ in part], w if part is not pts[:23] else 7, w, k.body) if part[0] != pts[0] else p.curve([(x, y) for x, y, *_ in part], 6, w, k.body)
        p.curve([(x - nx * w * .24, y - ny * w * .24) for x, y, nx, ny in part], 3 if part[0] == pts[0] else w * .4, w * .42, k.pale, line=False)
        for x, y, nx, ny in part[1::2]:   # vảy bụng
            p.curve([(x - nx * w * .02, y - ny * w * .02), (x - nx * w * .44, y - ny * w * .44)], .9, .9, mix(k.pale, INK, .4), line=False, flat=True)
    for (x, y), s in (((-26, 8), -1), ((14, 26), 1)):   # hai chân
        p.curve([(x, y + 4), (x + 9 * s, y - 2), (x + 13 * s + 2, y - 7 + 1)], 8, 6, k.body)
        for j in (-4, 0, 4):
            p.spike(x + 13 * s + 2 + j, y - 6, x + 13 * s + 5 + j * 1.6, y - 13, 1.9, k.trim)
    if e:
        for i in (8, 13, 25, 30):
            x, y, nx, ny = pts[i]
            tx, ty = ny, -nx
            q = [(x + nx * w * .5 + tx * 4.5, y + ny * w * .5 + ty * 4.5), (x + nx * w * .5 - tx * 4.5, y + ny * w * .5 - ty * 4.5), (x - tx * 3, y - ty * 3), (x + tx * 3, y + ty * 3)]
            k.plate(p, q)
    hx, hy = 33, 82 + b
    for a, L in ((205, 25), (180, 28), (158, 27), (136, 23)):   # bờm
        a = np.radians(a)
        p.flame(hx - 7, hy + 2, hx - 7 + np.cos(a) * L, hy + 2 + np.sin(a) * L + b, 9, k.hot, k.trim)
    for s, c in ((-7, .25), (1, 0)):   # sừng nai
        g = mix(k.trim, INK, c)
        L = 1 + e * .13
        p.curve([(hx + s, hy + 9), (hx + s - 6, hy + 9 + 13 * L), (hx + s - 4, hy + 9 + 24 * L)], 4.6, 1.6, g)
        p.curve([(hx + s - 5, hy + 9 + 11 * L), (hx + s - 13, hy + 9 + 17 * L)], 3, 1.2, g)
        if e > 1:
            p.curve([(hx + s - 6, hy + 9 + 16 * L), (hx + s + 4, hy + 9 + 23 * L)], 2.8, 1, g)
    p.poly([(hx + 2, hy - 6), (hx + 25, hy - 9), (hx + 22, hy - 14), (hx + 4, hy - 13)], mix(k.body, INK, .15))   # hàm dưới
    p.poly([(hx + 4, hy - 3), (hx + 25, hy - 5), (hx + 23, hy - 9.4), (hx + 5, hy - 8)], (150, 36, 60), line=False, flat=True)
    p.oval(hx, hy, 13, 11.4, k.body)
    p.poly([(hx + 1, hy + 6), (hx + 16, hy + 4), (hx + 28, hy + 2.6), (hx + 30, hy - 3), (hx + 25, hy - 5.4), (hx + 4, hy - 5)], k.body)
    p.oval(hx + 26, hy + 2.4, 4, 3.4, k.body)
    p.oval(hx + 27.4, hy + 2, 1, .9, INK, line=False, flat=True)
    for x in (9, 15, 22):
        p.spike(hx + x, hy - 4.4, hx + x + .8, hy - 9, 1.5, WHITE, line=False, flat=True)
    p.oval(hx - 6, hy - 6, 5, 4, k.pale, line=False)
    p.spike(hx - 4, hy + 6, hx + 14, hy + 8, 2.2, k.trim)
    k.look(p, hx + 8, hy + 2.6, 3.1)
    if e:
        k.gem(p, hx + 1, hy + 8, 3)
    p.curve([(hx + 25, hy - 1), (hx + 36, hy - 8), (hx + 34, hy - 22 + b * 3), (hx + 41, hy - 32 + b * 4)], 2.2, .9, k.trim)   # râu dài
    p.curve([(hx + 6, hy - 12), (hx + 4, hy - 22), (hx - 2, hy - 28 + b * 2)], 4, 1, k.hot)
    # ngọc rồng
    ox, oy = 58, 38 + b * 4
    p.oval(ox, oy, 7.6, 7.6, [(150, 240, 255), (255, 226, 120), (255, 120, 80), NEON, (255, 246, 190)][e])
    p.oval(ox - 2.4, oy + 2.6, 2.2, 2, WHITE, line=False, flat=True)
    for a in (60, 95, 130):
        a = np.radians(a)
        p.flame(ox + np.cos(a) * 6, oy + np.sin(a) * 6, ox + np.cos(a) * 16, oy + np.sin(a) * (16 + b * 2), 3.6, k.hot, WHITE)


def eagle(p, k, b):
    e = k.e
    k.halo(p, 4, 66, 40)
    span, lift = 1 + e * .045, b * 6
    brown = mix(k.body, INK, .18)

    def wing(x, y, s, col, n):
        tips = [(x + s * a * span, y + h * span - lift * (.4 + abs(a) / 90)) for a, h in ((20, 60), (36, 58), (49, 51), (59, 41), (65, 29), (66, 16))]
        for i, (tx, ty) in enumerate(tips[:n]):
            p.curve([(x + s * 8, y + 4), ((x + tx) / 2 + s * 4, (y + ty) / 2 + 9), (tx, ty)], 13, 6, col if i % 2 else mix(col, k.hot, .25))
            p.curve([((x + tx) / 2 + s * 10, (y + ty) / 2 + 6), (tx, ty)], 3, 3, k.pale if e < 3 else k.hot, line=False, flat=e > 2)
        p.curve([(x, y), (x + s * 14 * span, y + 32 * span - lift * .6), (x + s * 34 * span, y + 44 * span - lift)], 14, 8, k.body)
        k.plate(p, [(x + s * 3, y + 8), (x + s * 13, y + 28 - lift * .5), (x + s * 22, y + 30 - lift * .6), (x + s * 13, y + 6)])
    wing(-4, 48, -1, brown, 6)
    for i in range(5):   # đuôi
        p.curve([(-10, 36), (-30, 26 - i * 3), (-46 + i * 7, 20 - i * 4 + b)], 7, 7, [brown, k.pale][i % 2])
    wing(8, 48, 1, k.body, 6)
    p.oval(0, 44, 15, 20, k.body)
    p.oval(5, 40, 9.6, 15, k.pale)
    for x in (-5, 8):
        p.oval(x, 25, 6.4, 8, brown)
        p.curve([(x + 1, 20), (x + 3, 11 + b)], 4, 4, GOLD)
        for j in (-5, 0, 6):
            p.spike(x + 3, 11 + b, x + 3 + j, 2 + b, 2, k.trim)
    hx, hy = 14, 70 + b
    for a in (120, 150, 178):
        a = np.radians(a)
        p.flame(hx - 5, hy + 3, hx - 5 + np.cos(a) * (14 + e * 2), hy + 3 + np.sin(a) * (14 + e * 2), 6, k.hot, k.trim)
    p.oval(hx, hy, 12, 11, k.pale if e < 3 else k.body)
    p.poly([(hx + 7, hy + 5), (hx + 18, hy + 3), (hx + 23, hy - 3), (hx + 21, hy - 11), (hx + 16, hy - 5), (hx + 7, hy - 5)], GOLD if e < 3 else k.trim)
    p.curve([(hx + 8, hy - 1.4), (hx + 16, hy - 2)], 1.2, 1, INK, line=False, flat=True)
    k.look(p, hx + 5, hy + 2, 2.8)
    p.spike(hx - 3, hy + 6, hx + 11, hy + 6.4, 1.9, brown)
    if e:
        k.gem(p, 5, 50, 4)


def legs(p, k, xs, top, hoof, wide, col=None):
    """Bốn chân: hai chân xa sậm hơn vẽ trước."""
    for i, (x, bend) in enumerate(xs):
        c = mix(col or k.body, INK, .3 if i < 2 else 0)
        p.curve([(x, top), (x + bend, top * .5), (x, 5)], wide * 1.35, wide * .72, c)
        p.oval(x + 1.6, 3.6, wide * .62, 3.8, hoof)


def qilin(p, k, b):
    e = k.e
    k.halo(p, 24, 78, 34)
    for a, L in ((160, 34), (140, 36), (120, 30), (182, 28)):
        a = np.radians(a)
        p.flame(-31, 45, -31 + np.cos(a) * L, 45 + np.sin(a) * L + b * 3, 10, k.hot, k.trim)
    legs(p, k, [(-19, -5), (17, 5), (-27, -6), (25, 6)], 34, k.trim, 9)
    for x in (-27, -19, 17, 25):
        p.flame(x - 1, 8, x - 9, 17 + b * 2, 5, k.hot, WHITE)
    p.curve([(-28, 41), (-4, 38 - b), (22, 45)], 25, 27, k.body)
    p.curve([(-20, 32), (0, 29 - b), (20, 34)], 8, 9, k.pale, line=False)
    for i in range(6):   # vảy
        for j in range(2):
            p.oval(-24 + i * 7.4 + j * 3, 47 - j * 7 - b * .5, 3.2, 2.7, mix(k.body, k.trim, .4), line=False)
    if e:
        k.plate(p, [(-12, 55), (8, 55), (13, 40), (-15, 40)])
        k.plate(p, [(15, 53), (30, 55), (32, 38), (20, 34)])
    p.curve([(24, 46), (32, 62), (31, 76 + b)], 21, 15, k.body)
    for i, a in enumerate((165, 150, 172, 142)):
        a = np.radians(a)
        y = 82 - i * 9
        p.flame(27 - i * .8, y + b, 27 + np.cos(a) * 23, y + b + np.sin(a) * 18, 9, k.hot, k.trim)
    hx, hy = 38, 82 + b
    g = k.trim
    for s in ((-6, 0) if e else (-2,)):
        p.curve([(hx + s, hy + 7), (hx + s - 3, hy + 20 + e), (hx + s + 6, hy + 31 + e * 2)], 5.2, 1.4, mix(g, INK, .22 if s < -2 else 0))
    p.poly([(hx - 9, hy + 6), (hx - 17, hy + 13), (hx - 5, hy + 10)], k.body)
    p.oval(hx, hy, 11.4, 10, k.body)
    p.poly([(hx + 1, hy + 6), (hx + 19, hy - 3), (hx + 21, hy - 9), (hx + 14, hy - 11), (hx, hy - 7)], k.body)
    p.oval(hx + 17, hy - 7, 4.4, 3.6, k.pale, line=False)
    p.oval(hx + 18.6, hy - 5.4, 1, .9, INK, line=False, flat=True)
    k.look(p, hx + 5, hy + 1.4, 2.7)
    p.curve([(hx + 13, hy - 10), (hx + 12, hy - 18), (hx + 7, hy - 23 + b * 2)], 4, 1, k.hot)
    if e:
        k.gem(p, hx + 2, hy + 8, 2.8)


def tiger(p, k, b):
    e = k.e
    dark = [(50, 50, 76), (60, 40, 50), (40, 44, 60), k.hot, k.hot][e]
    k.halo(p, 24, 62, 36)
    p.curve([(-32, 40), (-50, 42), (-60, 58 + b * 2), (-52, 72 + b * 3)], 9, 7, k.body)
    for x, y in ((-48, 43), (-57, 53 + b), (-57, 65 + b * 2)):
        p.oval(x, y, 3.4, 2.6, dark, line=False, flat=True)
    p.oval(-52, 73 + b * 3, 5, 5, dark)
    legs(p, k, [(-19, -4), (18, 2), (-28, -7), (27, 3)], 30, k.pale, 14)
    for x in (-28, 27):
        for j in (-3, 1, 5):
            p.spike(x + j + 1, 3, x + j + 4, -1.5, 1.3, WHITE)
    p.curve([(-28, 38), (-4, 35 - b), (22, 42)], 31, 33, k.body)
    p.curve([(-22, 25), (0, 23 - b), (20, 27)], 8, 9, k.pale, line=False)
    for i, x in enumerate((-31, -21, -10, 1, 12)):
        p.spike(x, 55 - b, x - 3 + i % 2 * 6, 34 - b, 2.7, dark, line=False, flat=True)
    if e:
        k.plate(p, [(-16, 53), (6, 53), (10, 38), (-19, 38)])
        k.plate(p, [(10, 57), (24, 59), (25, 40), (13, 37)])
    hx, hy = 34, 58 + b
    for a in (200, 225, 160, 135):
        a = np.radians(a)
        p.spike(hx + np.cos(a) * 11, hy + np.sin(a) * 11, hx + np.cos(a) * (25 + e), hy + np.sin(a) * (24 + e), 6, k.pale if e < 3 else k.hot)
    for x in (-10, 9):
        p.oval(hx + x, hy + 15, 5.6, 5.8, k.body)
        p.oval(hx + x, hy + 14.6, 2.8, 3, (236, 150, 160), line=False, flat=True)
    p.oval(hx, hy, 18, 16, k.body)
    p.oval(hx + 7, hy - 7, 11, 7.6, WHITE if e < 3 else k.pale, line=False)
    p.poly([(hx + 1, hy - 9), (hx + 15, hy - 9), (hx + 12, hy - 16), (hx + 4, hy - 16)], (150, 32, 52))
    for x in (3.4, 12.6):
        p.spike(hx + x, hy - 8.4, hx + x, hy - 15, 1.7, WHITE)
    p.poly([(hx + 5, hy - 2.4), (hx + 12, hy - 2.4), (hx + 8.5, hy - 6)], (220, 100, 120))
    k.look(p, hx - 2, hy + 3, 3.1)
    k.look(p, hx + 13, hy + 2.6, 2.5)
    for x in (-3, 5, 13):   # chữ VƯƠNG trên trán
        p.spike(hx + x - 2, hy + 14.4 - abs(x - 5) * .25, hx + 4 + (x - 5) * .4, hy + 7.4, 1.4, dark, line=False, flat=True)
    for y in (0, -5):
        p.spike(hx - 17, hy + y, hx - 7, hy + y - .6, 1.7, dark, line=False, flat=True)
    if e:
        k.gem(p, hx + 5, hy + 17, 3.4)
    if e > 2:
        for x, y in ((-20, 58), (-4, 57)):
            p.flame(x, y - b, x - 9, y + 15 + b, 7, k.hot, WHITE)


def lac(p, k, b):
    e = k.e
    # mặt trống đồng sau lưng
    if e:
        c = mix((190, 130, 60), k.trim, .4) if e < 3 else k.hot
        for r, w in ((44, 2.2), (35, 1.4), (17, 1.4)):
            p.ring(-2, 66, r, w, c)
        for i in range(14 if e > 1 else 8):
            a = np.radians(i * 360 / (14 if e > 1 else 8))
            p.spike(-2 + np.cos(a) * 18, 66 + np.sin(a) * 18, -2 + np.cos(a) * 32, 66 + np.sin(a) * 32, 2.6, c, flat=True)
    lift = b * 6
    for i in range(3 + e):   # đuôi dài
        L = 50 + i * 3
        y = 36 - i * 5
        p.curve([(-12, 44), (-32, y + 9), (-22 - L * .8, y - 2 + b * (3 if i % 2 else -2))], 7, 4.2, [k.hot, k.body, k.trim][i % 3])
        p.oval(-22 - L * .8, y - 2 + b * (3 if i % 2 else -2), 4, 4, k.trim)
        p.oval(-22 - L * .8, y - 2 + b * (3 if i % 2 else -2), 1.6, 1.6, mix(k.hot, INK, .4), line=False, flat=True)
    for s, c in ((-1, mix(k.body, INK, .25)), (1, k.body)):
        x0 = -4 if s < 0 else 2
        for i, (dx, h) in enumerate(((-34, 58), (-22, 64), (-9, 66), (4, 62), (15, 54))):
            tx, ty = x0 + dx * (.8 if s > 0 else 1) - (9 if s < 0 else 0), 46 + h * (1 if s > 0 else .84) - lift * (1.2 if i < 3 else .9)
            p.curve([(x0, 48), ((x0 + tx) / 2 - 5, 48 + (ty - 48) * .55), (tx, ty)], 10, 5.6, c if i % 2 else mix(c, k.hot, .35))
            p.oval(tx, ty, 2.6, 2.6, k.trim, line=False)
    for x in (-3, 6):
        p.curve([(x, 30), (x + 3, 17), (x + 1, 3)], 3.6, 2.6, k.trim)
        for j in (-5, 1, 7):
            p.curve([(x + 1, 4), (x + 2 + j, 1.4)], 2.2, 1.4, k.trim)
    p.curve([(-13, 41), (2, 42), (13, 50)], 19, 17, k.body)
    p.curve([(-6, 35), (8, 40)], 8, 10, k.pale, line=False)
    p.curve([(12, 50), (24, 58), (17, 72 + b), (26, 82 + b)], 14, 9, k.body)
    if e:
        k.plate(p, [(8, 58), (21, 57), (19, 45), (8, 45)])
    hx, hy = 28, 84 + b
    for a, L in ((165, 30), (148, 33), (130, 30)):   # mào
        a = np.radians(a)
        L += e * 1.5
        p.curve([(hx - 3, hy + 3), (hx - 3 + np.cos(a) * L * .6, hy + 6 + np.sin(a) * L * .7), (hx - 3 + np.cos(a) * L, hy + 3 + np.sin(a) * L * .8 + b * 2)], 5, 2.4, k.hot)
        p.oval(hx - 3 + np.cos(a) * L, hy + 3 + np.sin(a) * L * .8 + b * 2, 3, 3, k.trim)
    p.oval(hx, hy, 9.6, 8.4, k.body)
    p.poly([(hx + 6, hy + 4), (hx + 38, hy - 3.6), (hx + 6, hy - 4)], k.trim if e < 3 else k.pale)
    p.curve([(hx + 8, hy - .4), (hx + 33, hy - 3)], 1, .8, INK, line=False, flat=True)
    k.look(p, hx + 2.4, hy + 1.4, 2.5)
    if e:
        k.gem(p, hx - 1, hy + 9, 2.6)


def snake(p, k, b):
    e = k.e
    k.halo(p, 6, 84, 34)
    w = 17
    def coil(pts, w0, w1):
        p.curve(pts, w0, w1, k.body)
        q = p.along(pts, 26)
        p.curve([(x, y - w1 * .28) for x, y, *_ in q], w0 * .3, w1 * .34, k.pale, line=False)
        for x, y, nx, ny in q[2:-1:3]:
            p.poly([(x - 3.4, y + 3), (x, y + 6.6), (x + 3.4, y + 3), (x, y - .4)], mix(k.body, k.hot, .55), line=False)
    p.curve([(30, 14), (48, 12), (60, 22 + b), (66, 36 + b * 3)], 9, 2, k.body)
    coil([(-6, 48), (-36, 42), (-38, 30), (0, 27), (34, 34), (24, 46)], w, w)
    coil([(30, 34), (46, 22), (30, 11), (-10, 9), (-46, 13), (-48, 27), (-28, 34)], w, w + 1)
    neck = [(-22, 36), (4, 42), (16, 56), (4, 72 + b), (10, 88 + b)]
    p.curve(neck, 18, 14, k.body)
    q = p.along(neck, 16)
    p.curve([(x - nx * 4, y - ny * 4) for x, y, nx, ny in q], 7, 7, k.pale, line=False)
    for x, y, nx, ny in q[1::2]:
        p.curve([(x - nx * 1, y - ny), (x - nx * 7, y - ny * 7)], 1, 1, mix(k.pale, INK, .4), line=False, flat=True)
    hx, hy = 14, 92 + b
    hood = 17 + e * 2   # mang bành
    for s in (-1, 1):
        p.poly([(hx - 5, hy + 5), (hx - 5 + s * hood - (0 if s > 0 else 2), hy - 5), (hx - 6 + s * hood * .8, hy - 23), (hx - 7, hy - 32)], mix(k.body, k.hot, .3 if s < 0 else .15))
        p.oval(hx - 6 + s * hood * .55, hy - 13, 3.4, 4.8, k.trim)
        p.oval(hx - 6 + s * hood * .55, hy - 13, 1.4, 2.4, INK, line=False, flat=True)
    p.curve([(hx - 6, hy - 30), (hx - 3, hy - 6)], 9, 11, k.pale)
    p.poly([(hx + 2, hy - 5), (hx + 21, hy - 8), (hx + 17, hy - 13), (hx + 2, hy - 10)], mix(k.body, INK, .2))
    p.oval(hx, hy, 12, 9.6, k.body)
    p.poly([(hx, hy + 8), (hx + 17, hy + 4), (hx + 24, hy - 2), (hx + 20, hy - 6), (hx + 2, hy - 6)], k.body)
    p.oval(hx + 20.6, hy, .9, .9, INK, line=False, flat=True)
    p.spike(hx + 16, hy - 5, hx + 16.6, hy - 11, 1.4, WHITE)
    p.curve([(hx + 20, hy - 8), (hx + 29, hy - 9 - b * 2), (hx + 34, hy - 6 - b * 2)], 1.8, 1, (240, 70, 110), flat=True)
    p.curve([(hx + 29, hy - 9 - b * 2), (hx + 34, hy - 13 - b * 2)], 1.4, 1, (240, 70, 110), flat=True)
    k.look(p, hx + 8, hy + 2, 2.9)
    n = 1 + e   # mào pha lê
    for i in range(n):
        a = np.radians(108 + i * 15 - (n - 1) * 3)
        p.spike(hx - 4, hy + 6, hx - 4 + np.cos(a) * (19 + e * 2), hy + 6 + np.sin(a) * (19 + e * 2), 3.2, k.hot)
    if e:
        k.gem(p, hx + 1, hy + 8, 3)
        k.plate(p, [(-46, 24), (-34, 27), (-34, 14), (-46, 12)])
        k.plate(p, [(6, 17), (20, 18), (20, 4), (6, 3)])


def elephant(p, k, b):
    e = k.e
    k.halo(p, 30, 72, 36)
    ivory = (255, 244, 214) if e != 3 else mix(NEON, WHITE, .5)
    p.curve([(-44, 58), (-54, 46), (-56, 30 + b * 2)], 4, 2.4, k.body)
    p.oval(-56, 28 + b * 2, 3.4, 4.4, k.hot)
    for i, x in enumerate((-22, 14, -34, 26)):
        c = mix(k.body, INK, .28 if i < 2 else 0)
        p.curve([(x, 36), (x, 7)], 20, 17, c)
        for j in (-5, 0, 5):
            p.oval(x + j, 3, 2.7, 2.6, ivory if e < 3 else k.hot, line=False)
        if e and i > 1:
            k.plate(p, [(x - 9, 17), (x + 9, 17), (x + 9, 10), (x - 9, 10)])
    p.oval(-10, 51 - b, 41, 31, k.body)
    p.oval(-10, 31, 30, 9, mix(k.body, INK, .16), line=False)
    if e:   # bành thêu
        cloth = [0, (200, 54, 60), (96, 112, 140), (36, 34, 92), (120, 70, 200)][e]
        p.poly([(-32, 80 - b), (8, 81 - b), (13, 42), (-37, 42)], cloth)
        for x in range(-35, 13, 8):
            p.spike(x + 3, 43, x + 3, 34, 3.4, k.trim)
        p.poly([(-29, 74 - b), (5, 75 - b), (8, 69 - b), (-31, 69 - b)], k.trim, line=False)
        k.gem(p, -12, 57, 5)
    hx, hy = 32, 66 + b
    p.oval(hx, hy, 19, 19, k.body)
    p.curve([(hx + 13, hy - 5), (hx + 25, hy - 18), (hx + 25, hy - 38), (hx + 34, hy - 46 + b * 3), (hx + 41, hy - 38 + b * 4)], 15, 7, k.body)
    for i, (x, y, nx, ny) in enumerate(p.along([(hx + 16, hy - 8), (hx + 25, hy - 18), (hx + 25, hy - 38), (hx + 33, hy - 45 + b * 3)], 7)):
        p.curve([(x - nx * 4, y - ny * 4), (x + nx * 4, y + ny * 4)], 1, 1, mix(k.body, INK, .4), line=False, flat=True)
    n = [3, 5, 7, 9, 9][e]   # voi chín ngà: thời nào mọc thêm ngà thời ấy
    for i in range(n):
        s = i / max(1, n - 1)
        x, y = hx + 5 + s * 9, hy - 16 + s * 9
        p.curve([(x, y), (x + 13 + s * 5, y - 11 + s * 5), (x + 23 + s * 8, y - 3 + s * 13)], 4.6, 1.2, ivory)
    p.poly([(hx - 4, hy + 13), (hx - 23, hy + 21 + b * 2), (hx - 35, hy + 7 + b * 2), (hx - 29, hy - 15 + b), (hx - 13, hy - 20), (hx - 3, hy - 6)], mix(k.body, WHITE, .1))
    p.poly([(hx - 8, hy + 8), (hx - 21, hy + 14 + b * 2), (hx - 29, hy + 5 + b * 2), (hx - 24, hy - 10 + b), (hx - 13, hy - 13)], mix(k.pale, (240, 150, 150), .4), line=False)
    k.look(p, hx + 9, hy + 4, 3)
    if e:
        k.plate(p, [(hx - 2, hy + 19), (hx + 13, hy + 16), (hx + 13, hy + 9), (hx + 1, hy + 11)])
        k.gem(p, hx + 7, hy + 15, 3)
    for a in ((70, 95, 120) if not e else (55, 78, 100, 122)):
        a = np.radians(a)
        p.flame(hx + 1, hy + 17, hx + 1 + np.cos(a) * (13 + e * 2), hy + 17 + np.sin(a) * (13 + e * 2), 5, k.hot, k.trim)


#        vẽ, thân, lông, bụng
BEASTS = [
    ("accor", dragon, (52, 150, 160), (250, 170, 60), (244, 232, 180)),
    ("dean", eagle, (134, 88, 52), (236, 168, 70), (250, 240, 216)),
    ("lucas", qilin, (92, 128, 214), (255, 232, 170), (236, 240, 255)),
    ("rina", tiger, (238, 238, 246), (230, 70, 70), (255, 255, 255)),
    ("sisa", lac, (214, 142, 64), (250, 96, 70), (255, 232, 176)),
    ("silke", snake, (226, 222, 242), (170, 96, 226), (255, 250, 236)),
    ("boren", elephant, (146, 144, 158), (240, 120, 60), (226, 214, 214)),
]


def frame(job):
    r, e, b = job
    _, draw, *cols = BEASTS[r]
    k = Kit(e, *cols)
    if draw is tiger and e == 3:
        k.body = (52, 50, 96)
    p = Pen([.86, .92, .96, .98, 1][e], k.star)
    draw(p, k, b)
    return r, e, b, p.done((W, H)), p.done((round(W * .205), round(H * .205)), 20)


if __name__ == "__main__":
    only = [i for i, q in enumerate(BEASTS) if len(sys.argv) < 2 or q[0] in sys.argv[1:]]
    sheet = Image.new("RGBA", (W * 10 + M * 10, H * len(BEASTS)))
    if len(only) < len(BEASTS) and OUT.exists():
        sheet = Image.open(OUT).convert("RGBA")
    with Pool(4) as pool:
        for r, e, b, big, small in pool.imap(frame, [(r, e, b) for r in only for e in range(5) for b in (0, 1)]):
            sheet.paste(big, ((e * 2 + b) * W, r * H))
            cut = Image.new("RGBA", (M, M))
            cut.paste(small, ((M - small.width) // 2, M - small.height))
            sheet.paste(cut, (W * 10 + (e * 2 + b) * M, r * H))
    sheet.quantize(255, method=Image.FASTOCTREE, dither=0).save(OUT, optimize=True)
