"""Hình dạng sau thăng cấp: lấy bộ khung gốc, nhuộm lại bảng màu rồi vẽ thêm áo choàng, cánh, vương miện...

Mỗi lớp trong FORMS gồm: bộ hình gốc, độ phóng thêm, quy tắc nhuộm và danh sách phụ kiện.
Phụ kiện bám theo POINTS: đỉnh đầu và vai sau của từng khung (đo trên khung 176x120 của bộ gốc).
"""
import math

import numpy as np
from PIL import Image, ImageDraw

SS = 4                 # vẽ to gấp 4 rồi thu nhỏ cho mép gọn
PIVOT = (88, 120)      # chân nhân vật trong khung gốc
BOX = (208, 144)       # khung rộng hơn để chứa cánh và áo choàng
LABELS = ["idle_0", "atk_0", "atk_1", "atk_2", "atk_3", "atk_4", "last", "idle_1"]   # đúng thứ tự trong bảng gốc
WIND = dict(idle_0=0.0, idle_1=0.12, atk_0=0.3, atk_1=0.8, atk_2=0.55, atk_3=1.0, atk_4=0.75, last=0.35)

# khung: (đầu x, đầu y, vai x, vai y[, góc nghiêng đầu]); riêng cavalier có thêm trán ngựa ở HORSE
POINTS = {
    "lord": dict(idle_0=(93, 38, 82, 65), idle_1=(92, 38, 82, 65), atk_0=(99, 44, 84, 72), atk_1=(116, 50, 100, 67),
                 atk_2=(102, 38, 88, 62), atk_3=(85, 50, 72, 72), atk_4=(80, 46, 69, 70), last=(69, 50, 80, 68, -40)),
    "mage": dict(idle_0=(88, 40, 80, 70), idle_1=(88, 40, 80, 70), atk_0=(94, 40, 85, 68), atk_1=(92, 40, 83, 68),
                 atk_2=(94, 40, 85, 68), atk_3=(94, 40, 85, 68), atk_4=(92, 40, 84, 68), last=(97, 41, 88, 70)),
    "archer": dict(idle_0=(89, 37, 82, 62), idle_1=(89, 37, 82, 62), atk_0=(92, 38, 84, 62), atk_1=(85, 38, 79, 62),
                   atk_2=(85, 38, 79, 62), atk_3=(85, 40, 79, 64), atk_4=(90, 40, 82, 65), last=(90, 37, 83, 62)),
    "cleric": dict(idle_0=(85, 38, 78, 66), idle_1=(84, 38, 77, 66), atk_0=(88, 39, 81, 66), atk_1=(90, 38, 83, 66),
                   atk_2=(89, 38, 82, 66), atk_3=(90, 40, 82, 66), atk_4=(89, 41, 81, 68), last=(90, 40, 83, 66)),
    "cavalier": dict(idle_0=(89, 48, 82, 64), idle_1=(89, 48, 82, 64), atk_0=(86, 50, 79, 65), atk_1=(89, 49, 82, 65),
                     atk_2=(94, 53, 86, 67), atk_3=(90, 52, 82, 66), atk_4=(79, 47, 73, 63), last=(86, 50, 79, 64)),
    "samurai": dict(idle_0=(87, 54, 82, 70), idle_1=(88, 54, 83, 70), atk_0=(89, 54, 84, 70), atk_1=(84, 54, 80, 70),
                    atk_2=(98, 56, 90, 72), atk_3=(103, 60, 94, 74), atk_4=(103, 58, 94, 74), last=(85, 54, 80, 70)),
    "halberd": dict(idle_0=(94, 57, 86, 72), idle_1=(94, 58, 86, 72), atk_0=(94, 58, 86, 73), atk_1=(94, 57, 86, 72),
                    atk_2=(95, 57, 87, 72), atk_3=(93, 57, 85, 72), atk_4=(94, 58, 86, 72), last=(94, 57, 86, 72)),
    # Ba trùm khi cuồng nộ
    "general": dict(idle_0=(85, 47, 77, 66), idle_1=(85, 47, 77, 66), atk_0=(90, 53, 82, 72), atk_1=(86, 51, 78, 70),
                    atk_2=(88, 50, 80, 68), atk_3=(80, 55, 72, 74), atk_4=(86, 57, 77, 76), last=(87, 54, 79, 73)),
    "cultist": dict(idle_0=(89, 54, 86, 74), idle_1=(88, 54, 85, 74), atk_0=(89, 54, 86, 74), atk_1=(92, 56, 88, 75),
                    atk_2=(89, 56, 88, 75), atk_3=(93, 56, 88, 75), atk_4=(94, 56, 89, 75), last=(83, 56, 82, 75)),
    "lich": dict(idle_0=(87, 49, 83, 68), idle_1=(87, 49, 83, 68), atk_0=(93, 51, 87, 70), atk_1=(92, 50, 87, 69),
                 atk_2=(90, 49, 85, 68), atk_3=(90, 51, 84, 70), atk_4=(80, 49, 78, 68), last=(95, 55, 88, 72)),
}
HORSE = dict(idle_0=(117, 65), idle_1=(119, 65), atk_0=(114, 67), atk_1=(117, 69), atk_2=(123, 73), atk_3=(120, 71), atk_4=(110, 60), last=(114, 69))

GOLD = ["#5a3208", "#a8681a", "#e8b43a", "#fff0a0"]
IVORY = ["#2c3658", "#7484ac", "#c9d3e6", "#ffffff"]


# ---------------------------------------------------------------- nhuộm màu
def rgb(c):
    return np.array([int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)])


def hsv(img):
    c = img[..., :3]
    hi, lo = c.max(2), c.min(2)
    d = np.maximum(hi - lo, 1e-6)
    r, g, b = c[..., 0], c[..., 1], c[..., 2]
    h = np.where(hi == r, (g - b) / d % 6, np.where(hi == g, (b - r) / d + 2, (r - g) / d + 4)) * 60
    return h, np.where(hi > 0, (hi - lo) / np.maximum(hi, 1e-6), 0), hi


def dye(img, rules, keep=None):
    """rules: [(sắc độ từ, tới, bão hòa tối thiểu, tối đa, dải màu tối -> sáng)]. keep: vùng giữ nguyên (tóc, mặt)."""
    out = img.copy()
    h, s, v = hsv(img)
    alive = img[..., 3] > 0
    done = np.zeros(alive.shape, bool) if keep is None else keep.copy()
    for h0, h1, s0, s1, ramp in rules:
        mask = alive & ~done & (s >= s0) & (s <= s1) & ((h >= h0) & (h <= h1) if h0 <= h1 else (h >= h0) | (h <= h1))
        if mask.sum() < 4:
            continue
        lum = img[..., :3] @ [0.35, 0.45, 0.2]
        lo, hi = np.percentile(lum[mask], [4, 97])
        t = np.clip((lum[mask] - lo) / max(hi - lo, 0.05), 0, 1) * (len(ramp) - 1)
        colors = np.array([rgb(c) for c in ramp])
        i = np.minimum(t.astype(int), len(ramp) - 2)
        k = (t - i)[:, None]
        out[mask, :3] = colors[i] * (1 - k) + colors[i + 1] * k
        done |= mask
    return out


# ---------------------------------------------------------------- bút vẽ phụ kiện
class Layer:
    def __init__(self, box):
        self.im = Image.new("RGBA", (box[0] * SS, box[1] * SS))
        self.d = ImageDraw.Draw(self.im)

    def poly(self, pts, color):
        self.d.polygon([(x * SS, y * SS) for x, y in pts], fill=color)

    def line(self, pts, color, width):
        self.d.line([(x * SS, y * SS) for x, y in pts], fill=color, width=round(width * SS), joint="curve")

    def dot(self, x, y, r, color):
        self.d.ellipse([(x - r) * SS, (y - r) * SS, (x + r) * SS, (y + r) * SS], fill=color)

    def ring(self, x, y, rx, ry, color, width):
        self.d.ellipse([(x - rx) * SS, (y - ry) * SS, (x + rx) * SS, (y + ry) * SS], outline=color, width=round(width * SS))

    def pixels(self, rim=(0.13, 0.1, 0.2)):
        """Thu về cỡ thật, alpha 1 bit, viền tối 1px."""
        a = np.asarray(self.im).astype(float) / 255
        h, w = a.shape[0] // SS, a.shape[1] // SS
        a[..., :3] *= a[..., 3:]
        a = a.reshape(h, SS, w, SS, 4).mean((1, 3))
        solid = a[..., 3] >= 0.42
        out = np.zeros((h, w, 4))
        out[..., :3] = np.round(a[..., :3] / np.maximum(a[..., 3:], 1e-3) * 24) / 24   # ít bậc màu cho ra chất pixel
        out[..., 3] = solid
        if rim is not None:
            near = np.zeros_like(solid)
            near[1:] |= solid[:-1]; near[:-1] |= solid[1:]; near[:, 1:] |= solid[:, :-1]; near[:, :-1] |= solid[:, 1:]
            edge = near & ~solid
            out[edge] = (*rim, 1)
        out[out[..., 3] == 0] = 0
        return out


def polar(x, y, deg, r):
    return x + math.cos(math.radians(deg)) * r, y + math.sin(math.radians(deg)) * r


def cloth(L, x, y, wind, length, w0, w1, ramp, hem=None, wave=3.0, phase=0.0):
    """Dải vải từ vai: gió 0 thì rủ xuống, gió 1 thì bay ngang ra sau (bên trái)."""
    n, mid, ang = 14, [], 100 + wind * 62
    px, py = x, y
    for i in range(n + 1):
        t = i / n
        a = ang + math.sin(t * 5 + phase) * 13 * (0.35 + wind) - wind * 26 * t
        mid.append((px, py, a, t))
        px, py = polar(px, py, a, length / n)
    side = lambda u: [polar(px, py + math.sin(t * 6 + phase + u) * wave * t * 0.4, a - 90, (w0 + (w1 - w0) * t) * u) for px, py, a, t in mid]
    L.poly(side(0.5) + side(-0.5)[::-1], ramp[1])
    L.poly(side(0.5) + side(0.2)[::-1], ramp[2])
    L.poly(side(-0.12) + side(-0.3)[::-1], ramp[0])
    L.poly(side(0.42) + side(0.33)[::-1], ramp[3])
    if hem:
        a, b = side(0.5)[-2:], side(-0.5)[-2:]
        L.poly([a[0], a[1], b[1], b[0]], hem)


def wing(L, x, y, lift, size, ramp, far=False):
    """Cánh lông vũ xòe ra sau. lift 0..1: khép tới dang rộng."""
    base = 200 + lift * 38 + (14 if far else 0)
    for row, (count, long, tone) in enumerate([(7, 1.0, 1), (6, 0.68, 2), (5, 0.42, 3)]):
        for i in range(count):
            t = i / (count - 1)
            a, r = base - t * (62 + lift * 34), size * long * (1 - 0.5 * t ** 1.4)
            bx, by = polar(x, y, base + 6, size * 0.2 * (1 - t))
            tip, w = polar(bx, by, a, r), size * 0.085
            m1, m2 = polar(bx, by, a - 9, r * 0.62), polar(bx, by, a + 9, r * 0.62)
            L.poly([polar(bx, by, a - 90, w * 0.5), m1, polar(*tip, a - 160, w), tip, polar(*tip, a + 160, w), m2, polar(bx, by, a + 90, w * 0.5)], ramp[max(0, tone - (1 if far else 0))])
            L.line([(bx, by), polar(bx, by, a, r * 0.86)], ramp[max(0, tone - 1 - (1 if far else 0))], 0.5)
    L.line([(x, y), polar(x, y, base + 6, size * 0.34), polar(x, y, base - 4, size * 0.62)], ramp[3 if not far else 2], size * 0.07)


def turned(x, y, deg):
    c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg))
    return lambda dx, dy: (x + dx * c - dy * s, y + dx * s + dy * c)


# ---------------------------------------------------------------- phụ kiện: hàm (sau, trước, khung)
def king(B, F, p):
    cloth(B, p.bx + 1, p.by - 4, p.wind, 62, 15, 38, ["#3c0614", "#8e1226", "#cc2a36", "#f0604e"], GOLD[2], phase=p.i)
    at = turned(p.hx, p.hy, p.tilt)
    F.poly([at(-9, 5), at(-10, -4), at(-5.5, 0), at(-3.5, -7), at(0, -1.5), at(3.5, -7), at(5.5, 0), at(10, -4), at(9, 5)], GOLD[2])
    F.poly([at(-9, 5), at(-9.3, 1.5), at(9.3, 1.5), at(9, 5)], GOLD[1])
    F.poly([at(-9, 2.8), at(-9.3, 1), at(9.3, 1), at(9, 2.8)], GOLD[3])
    F.dot(*at(0, 2.6), 1.7, "#e02a3a")
    for dx in (-10, -3.5, 3.5, 10):
        F.dot(*at(dx, -7 if abs(dx) < 5 else -4.5), 1.2, GOLD[3])


def sage(B, F, p):
    cx, cy = p.hx - 2, p.hy + 16
    B.ring(cx, cy, 34, 34, "#1c6fb8", 1.6)
    B.ring(cx, cy, 31, 31, "#7fe6ff", 1.4)
    B.ring(cx, cy, 24, 24, "#2f9ad8", 1.1)
    for i in range(12):
        a = i * 30 + p.i * 11
        B.line([polar(cx, cy, a, 25), polar(cx, cy, a + (9 if i % 2 else -9), 30.5)], "#c8f8ff" if i % 3 else GOLD[2], 1.3)
    for i in range(4):   # bốn tinh thể quanh vòng phép
        x, y = polar(cx, cy, i * 90 + 45 + p.i * 11, 37)
        B.poly([(x, y - 5.5), (x + 3.4, y), (x, y + 5.5), (x - 3.4, y)], "#58d8ff")
        B.poly([(x, y - 5.5), (x + 1, y), (x, y + 5.5), (x - 3.4, y)], "#e4fdff")
    at = turned(p.hx, p.hy, p.tilt)   # mũ chóp nhọn
    F.poly([at(-15, 9), at(-8, 1), at(-5, -9), at(-9, -21), at(1, -13), at(8, 0), at(15, 7), at(6, 5), at(-6, 5.5)], "#23408e")
    F.poly([at(-8, 1), at(-5, -9), at(-9, -21), at(-4, -13), at(-1, 0)], "#3c6ad0")
    F.poly([at(-9.5, 3), at(-7.5, -1), at(7.5, -1), at(9, 3)], GOLD[2])
    F.dot(*at(0, 1), 2, "#8ff0ff")


def falcon(B, F, p):
    cloth(B, p.bx, p.by - 3, min(1, p.wind + 0.12), 50, 13, 30, ["#0e1220", "#232c48", "#3c4c78", "#6a82b8"], GOLD[2], phase=p.i)
    cloth(B, p.bx - 1, p.by - 6, min(1, p.wind + 0.45), 40, 4, 6, ["#6a0c18", "#b01c2a", "#e04a40", "#ff9a78"], None, phase=p.i * 1.7)
    at = turned(p.hx, p.hy, p.tilt)
    for k, (tip, c) in enumerate([((-25, -13), GOLD[1]), ((-22, -19), GOLD[2]), ((-15, -22), "#ffffff")]):   # lông chim cài mũ
        root = at(-3 + k, 5)
        mid = at(tip[0] * 0.55 - 2 + k, tip[1] * 0.55 - 3)
        end = at(*tip)
        F.poly([root, (mid[0] - 2, mid[1] - 2), end, (mid[0] + 2.4, mid[1] + 2.4)], c)
    F.poly([at(-6, 6), at(8, 7), at(9, 4), at(-5, 2.5)], GOLD[2])
    F.dot(*at(4, 5), 1.7, "#48e0b0")


def seraph(B, F, p):
    lift = 0.25 + p.wind * 0.75
    ramp = ["#8a94c0", "#c6cfec", "#eef2ff", "#ffffff"]
    wing(B, p.bx + 12, p.by - 4, lift, 46, ramp, far=True)
    wing(B, p.bx + 1, p.by - 1, lift, 54, ramp)
    B.ring(p.hx - 1, p.hy - 7, 13, 4.2, GOLD[2], 2.2)
    F.poly([(p.hx + 1, p.hy - 1), (p.hx + 4, p.hy + 4), (p.hx + 1, p.hy + 9), (p.hx - 2, p.hy + 4)], GOLD[2])
    F.dot(p.hx + 1, p.hy + 4, 1.5, "#7fe0ff")


def paladin(B, F, p):
    cloth(B, p.bx, p.by - 4, min(1, p.wind + 0.3), 52, 12, 32, ["#0c1850", "#1c3aa0", "#3468e0", "#86b4ff"], GOLD[2], phase=p.i)
    x, y = p.hx, p.hy
    for i, c in enumerate(["#1c3aa0", "#3468e0", "#86b4ff"]):   # chùm lông mũ
        cloth(F, x - 1, y + 3 - i * 1.6, min(1, p.wind * 0.5 + 0.75), 25 - i * 4, 5, 3, [c] * 4, None, phase=p.i + i * 0.5)
    hx, hy = p.horse
    F.poly([(hx - 2, hy + 2), (hx + 11, hy - 14), (hx + 3, hy + 4)], GOLD[3])
    F.poly([(hx + 0.5, hy + 3), (hx + 11, hy - 14), (hx + 3, hy + 4)], GOLD[1])
    F.poly([(hx - 5, hy + 3), (hx + 1, hy - 1), (hx + 6, hy + 5), (hx + 3, hy + 9)], GOLD[2])


def blades(B, F, p):
    cx, cy = p.bx + 4, p.by + 2
    for i in range(5):   # kiếm khí xòe sau lưng
        a = 180 + i * 34 + (p.wind - 0.3) * 14 - 2
        s, t, n = polar(cx, cy, a, 22), polar(cx, cy, a, 52), 2.6
        B.poly([polar(*s, a - 90, n), polar(*polar(cx, cy, a, 46), a - 90, n), t, polar(*polar(cx, cy, a, 46), a + 90, n), polar(*s, a + 90, n)], "#7fd8ff")
        B.line([s, t], "#f2fdff", 1.6)
        B.line([polar(*s, a - 90, 5), polar(*s, a + 90, 5)], GOLD[2], 2.2)
        B.line([s, polar(cx, cy, a, 16)], "#4a2a3a", 2.2)
    cloth(B, p.bx, p.by - 7, min(1, p.wind + 0.35), 46, 5, 9, ["#6a0c18", "#b01c2a", "#e8463c", "#ff9a78"], None, phase=p.i * 1.3)
    at = turned(p.hx, p.hy, p.tilt)
    F.poly([at(-8, 7), at(9, 7), at(9, 4), at(-8, 4)], "#e8463c")
    F.poly([at(2, 5), at(8, -6), at(5, 5)], GOLD[2])
    F.poly([at(2, 5), at(-4, -6), at(-1, 5)], GOLD[2])


def titan(B, F, p):
    cloth(B, p.bx + 1, p.by - 4, p.wind * 0.6 + 0.1, 52, 16, 36, ["#33060c", "#7c1018", "#b8242a", "#e8604a"], GOLD[2], phase=p.i)
    at = turned(p.hx, p.hy, p.tilt)
    for s in (-1, 1):   # sừng
        F.poly([at(5 * s, 6), at(12 * s, 3), at(15 * s, -5), at(12 * s, -14), at(10.5 * s, -5), at(5 * s, 1)], "#e8dcc0")
        F.poly([at(5 * s, 6), at(12 * s, 3), at(15 * s, -5), at(13 * s, -8), at(11 * s, 1), at(5 * s, 4)], "#a08a68")
    F.poly([at(-6, 6), at(0, -5), at(6, 6), at(0, 3)], GOLD[2])
    for dx, r in ((-10, 6), (11, 5)):   # giáp vai có gai
        x, y = p.hx + dx, p.hy + 19
        F.dot(x, y, r, GOLD[1])
        F.dot(x - 0.6, y - 0.8, r - 1.6, GOLD[2])
        F.poly([(x - 3, y - 3), (x + (-5 if dx < 0 else 5), y - 12), (x + 3, y - 3)], "#e8dcc0")


def flame(L, x, y, h, w, sway, colors):
    """Lưỡi lửa nhọn, từ ngoài vào trong là các màu trong colors."""
    for k, c in enumerate(colors):
        f = 1 - k * 0.27
        a, b = h * f, w * f
        L.poly([(x - b, y), (x - b * 0.9 + sway * 0.2, y - a * 0.4), (x - b * 0.15 + sway * 0.6, y - a * 0.62), (x + sway, y - a),
                (x + b * 0.55 + sway * 0.5, y - a * 0.55), (x + b, y - a * 0.25), (x + b * 0.8, y)], c)


def inferno(B, F, p):
    fire = ["#a81e10", "#ff7a1a", "#ffe35e"]
    cloth(B, p.bx, p.by - 4, p.wind * 0.6 + 0.12, 56, 18, 42, ["#2a0406", "#7a120c", "#d8401a", "#ffb040"], "#ffe35e", wave=6, phase=p.i)
    for i, (dx, h) in enumerate([(-22, 30), (-13, 42), (-3, 50), (8, 42), (17, 30)]):
        flame(B, p.hx + dx, p.hy + 24, h + (p.i * 7 + i * 5) % 9, 7, -5 - p.wind * 12 + (i * 3 + p.i) % 5, fire)
    at = turned(p.hx, p.hy, p.tilt)
    for s in (-1, 1):
        F.poly([at(5 * s, 7), at(14 * s, 5), at(20 * s, -5), at(16 * s, -19), at(14 * s, -7), at(8 * s, 0), at(4 * s, 1)], "#2a1a1a")
        F.poly([at(15.5 * s, -1), at(20 * s, -5), at(16 * s, -19), at(16 * s, -8)], "#ff7a1a")
    for dx, k in ((-15, -1), (13, 1)):
        x, y = p.hx + dx, p.hy + 20
        F.poly([(x - 6, y + 4), (x + 9 * k, y - 14), (x + 6, y + 4)], "#2a1a1a")
        F.poly([(x + 5 * k, y - 6), (x + 9 * k, y - 14), (x + 6 * k, y - 2)], "#ff9c26")
    F.poly([at(0, 9), at(8, 8), at(8, 10.5), at(0, 11.5)], "#ffe35e")


def batwing(L, x, y, side, lift, size, ramp):
    wrist = polar(x, y, 270 + side * (52 - lift * 18), size * 0.62)
    tips = [polar(*wrist, 270 + side * a, size * r) for a, r in ((22 - lift * 10, 0.66), (66, 0.86), (104, 0.84), (140, 0.62))]
    edge = [wrist]
    for i, t in enumerate(tips):
        edge.append(t)
        n = tips[i + 1] if i + 1 < len(tips) else (x, y + size * 0.22)
        mid = ((t[0] + n[0]) / 2, (t[1] + n[1]) / 2)
        edge.append((mid[0] + (wrist[0] - mid[0]) * 0.3, mid[1] + (wrist[1] - mid[1]) * 0.3))
    L.poly(edge + [(x, y + size * 0.22), (x, y)], ramp[1])
    for a, b in zip(tips, tips[1:]):
        L.poly([wrist, a, ((a[0] + b[0]) / 2 * 0.7 + wrist[0] * 0.3, (a[1] + b[1]) / 2 * 0.7 + wrist[1] * 0.3)], ramp[2])
    for t in tips:
        L.line([wrist, t], ramp[0], 1.6)
    L.line([(x, y), wrist], ramp[3], 3)
    L.poly([(wrist[0] - 2, wrist[1]), (wrist[0] + side * 2, wrist[1] - 8), (wrist[0] + 2, wrist[1])], "#f0dcc0")


def vampire(B, F, p):
    B.dot(p.hx - 2, p.hy + 10, 33, "#5a0814")      # trăng máu
    B.dot(p.hx - 2, p.hy + 10, 30, "#b0182a")
    B.dot(p.hx - 8, p.hy + 4, 20, "#d8343c")
    ramp = ["#22040c", "#5a0a1c", "#96142c", "#3a0612"]
    for side in (1, -1):
        batwing(B, p.bx + side * 5, p.by - 2, side, p.wind, 50, ramp)
    at = turned(p.hx, p.hy, p.tilt)
    for s in (-1, 1):
        F.poly([at(4 * s, 5), at(11 * s, 1), at(12 * s, -12), at(7.5 * s, -3), at(3 * s, 1)], "#1c0610")
    F.poly([at(-7, 5), at(0, -3), at(7, 5), at(0, 3)], GOLD[2])
    F.dot(*at(0, 2.5), 1.7, "#ff2a4a")
    for dx in (-2.6, 2.6):
        F.dot(*at(dx, 13), 1.3, "#ff2a3a")


def doom(B, F, p):
    glow = ["#0c4a3c", "#16a078", "#8affc0"]
    cx, cy = p.hx - 3, p.hy + 4
    for i in range(9):     # lửa hồn quanh đầu lâu khổng lồ
        a = 180 + i * 22.5
        x, y = polar(cx, cy + 2, a, 29)
        flame(B, x, y + 8, 24 + (i * 5 + p.i * 7) % 10, 6, (i - 4) * 1.6 - p.wind * 8, glow)
    B.dot(cx, cy - 1, 30, "#0e3a34")
    B.dot(cx, cy - 1, 27.5, "#1f6e5c")
    for s in (-1, 1):
        B.dot(cx + s * 14, cy - 6, 7.5, "#04120f")
        B.dot(cx + s * 14, cy - 6, 3, "#c8ffe4")
    cloth(B, p.bx, p.by - 3, p.wind * 0.8 + 0.15, 54, 14, 40, ["#04120f", "#0c342c", "#1c6a56", "#4ac8a0"], "#8affc0", wave=6, phase=p.i)
    at = turned(p.hx, p.hy, p.tilt)
    F.poly([at(-10, 5), at(-13, -9), at(-7, -2), at(-5, -16), at(-1.5, -3), at(0, -21), at(1.5, -3), at(5, -16), at(7, -2), at(13, -9), at(10, 5)], "#e8dcc0")
    F.poly([at(-10, 5), at(-10.6, 1.5), at(10.6, 1.5), at(10, 5)], "#a08a68")
    F.dot(*at(0, 2.6), 2, "#4affb0")
    for i in range(3):
        x, y = polar(cx + 3, cy + 22, i * 120 + p.i * 23, 42)
        F.dot(x, y, 4.2, "#16a078")
        F.dot(x, y, 2.4, "#d8ffec")


# sắc độ: xanh dương 190-250, tím 250-320, lục 80-170, vàng nâu 15-60, đỏ 340-15
FORMS = {
    "great_lord": dict(base="lord", grow=1.1, make=king, hair=True, rules=[(190, 255, 0.25, 1, IVORY)]),
    "sage": dict(base="mage", grow=1.1, make=sage, rules=[(255, 330, 0.18, 1, ["#0a1440", "#1c3a90", "#3a74dc", "#a8dcff"]), (18, 60, 0.35, 1, GOLD)]),
    "sniper": dict(base="archer", grow=1.1, make=falcon, rules=[(75, 175, 0.2, 1, ["#0c1224", "#1e2c50", "#3c5a94", "#8ab0e0"]), (12, 34, 0.45, 1, ["#3a1a0a", "#7c4a18", "#d09a34", "#ffe890"])]),
    "bishop": dict(base="cleric", grow=1.1, make=seraph, rules=[(185, 235, 0.3, 1, ["#6a0c2c", "#a81c44", "#e0486a", "#ffb0b8"])]),
    "paladin": dict(base="cavalier", grow=1.12, make=paladin, rules=[(20, 60, 0.32, 1, ["#0c1850", "#1c3aa0", "#3468e0", "#9cc4ff"]), (0, 360, 0, 0.16, ["#4a2c10", "#a8762c", "#f0d070", "#fffbe8"])], split="cavalier"),
    "swordmaster": dict(base="samurai", grow=1.16, make=blades, rules=[(335, 32, 0.2, 1, ["#101c40", "#24468c", "#4682d8", "#9cd4ff"])], face=(4, 15, 6, 6)),
    "sentinel": dict(base="halberd", grow=1.16, make=titan, rules=[(0, 360, 0, 0.3, ["#0c0c18", "#26283e", "#5a5e80", "#d8d4e8"])]),
    "garm_fury": dict(base="general", grow=1.2, make=inferno, rules=[(0, 360, 0, 0.3, ["#120608", "#3c1014", "#a83416", "#ffb84a"])]),
    "morva_fury": dict(base="cultist", grow=1.22, make=vampire, rules=[(230, 330, 0.12, 1, ["#1c040c", "#6a0c22", "#c82440", "#ff9aa0"])]),
    "varkas_fury": dict(base="lich", grow=1.22, make=doom, rules=[(230, 330, 0.08, 1, ["#04100e", "#0c3c34", "#1f8a70", "#a8ffd8"])]),
}


class Pose:
    pass


def pose_of(unit, label, i, grow):
    p, spot = Pose(), POINTS[unit][label]
    move = lambda x, y: (BOX[0] / 2 + (x - PIVOT[0]) * grow, BOX[1] - (PIVOT[1] - y) * grow)
    p.hx, p.hy = move(*spot[:2])
    p.bx, p.by = move(*spot[2:4])
    p.tilt = spot[4] if len(spot) > 4 else {"atk_1": 8, "atk_3": 6, "atk_4": 4}.get(label, 0)
    p.wind, p.i = WIND[label], i
    if unit == "cavalier":
        p.horse = move(*HORSE[label])
    return p


def stack(*layers):
    out = np.zeros_like(layers[0])
    for l in layers:
        on = l[..., 3] > 0
        out[on] = l[on]
    return out


def ascend(name, img, label, i):
    """img: khung đã phóng, nằm trong BOX, chân ở giữa cạnh dưới."""
    form = FORMS[name]
    p = pose_of(form["base"], label, i, form["grow"])
    yy, xx = np.mgrid[0:BOX[1], 0:BOX[0]]
    keep = None
    if form.get("hair"):     # tóc cùng màu với giáp: giữ nguyên vùng quanh đầu
        c = turned(p.hx, p.hy, p.tilt)(0, 11)
        keep = (xx - c[0]) ** 2 / 15.5 ** 2 + (yy - c[1]) ** 2 / 12.5 ** 2 < 1
    if form.get("split"):    # ngựa giữ màu trắng, chỉ giáp người cưỡi thành vàng
        keep = ((yy > p.by + 17) | (xx > p.hx + 13)) & (hsv(img)[1] <= 0.3)
    if form.get("face"):     # da mặt cùng sắc độ với áo
        dx, dy, rx, ry = form["face"]
        keep = (xx - p.hx - dx) ** 2 / rx ** 2 + (yy - p.hy - dy) ** 2 / ry ** 2 < 1
    body = dye(img, form["rules"], keep)
    back, front = Layer(BOX), Layer(BOX)
    form["make"](back, front, p)
    return stack(back.pixels(), body, front.pixels())


# ---------------------------------------------------------------- sprite nhỏ trên bản đồ
TINY = {   # điểm ảnh vẽ thêm quanh đỉnh đầu: (dx, dy, màu); sau = vẽ dưới thân
    "great_lord": ([(-3, 0), (-3, -1), (-1, 0), (0, 0), (0, -1), (0, -2), (1, 0), (3, 0), (3, -1), (-2, 0), (2, 0)], "#ffd84a", "#c82a36"),
    "sage": ([(-3, 1), (-2, 1), (-1, 1), (0, 1), (1, 1), (2, 1), (3, 1), (-1, 0), (0, 0), (1, 0), (0, -1), (-1, -1), (-1, -2)], "#5aa0ff", "#7fe6ff"),
    "sniper": ([(-3, 1), (-4, 0), (-4, -1), (-5, -2), (-2, 1)], "#ffd84a", "#c82a36"),
    "bishop": ([(-3, -1), (-2, -2), (-1, -2), (0, -2), (1, -2), (2, -2), (3, -1), (-2, 0), (2, 0)], "#ffd84a", "#eef2ff"),
    "paladin": ([(-1, -1), (-2, -1), (-3, 0), (0, 0), (-4, 1), (-1, 0), (-2, 0)], "#4a86ff", "#3468e0"),
    "swordmaster": ([(-2, -1), (2, -1), (-1, 0), (1, 0), (0, 0)], "#ffd84a", "#7fd8ff"),
    "sentinel": ([(-4, 1), (-4, 0), (-3, 1), (4, 1), (4, 0), (3, 1), (-4, -1), (4, -1)], "#fff0c8", "#b8242a"),
    "garm_fury": ([(-4, 1), (-5, 0), (-5, -1), (4, 1), (5, 0), (5, -1), (-2, -1), (0, -2), (2, -1), (0, -1)], "#ffb040", "#d8401a"),
    "morva_fury": ([(-3, 0), (-3, -1), (3, 0), (3, -1), (0, 0)], "#ff4a5a", "#96142c"),
    "varkas_fury": ([(-3, 0), (-3, -1), (0, 0), (0, -1), (0, -2), (3, 0), (3, -1), (-1, 0), (1, 0), (-2, 0), (2, 0)], "#f0e8c8", "#1f8a70"),
}


def ascend_map(name, img):
    form = FORMS[name]
    alive = img[..., 3] > 0
    mid = alive[:, 8:16]
    top = int(np.where(mid.sum(1) >= 3)[0].min())
    cx = int(round(np.where(alive[top + 1:top + 5, 6:18])[1].mean())) + 6
    keep = np.zeros(alive.shape, bool)
    if form.get("hair"):
        keep[:top + 8] = True
    if form.get("split"):
        keep[top + 12:] = True
    rules = form["rules"]
    if name == "paladin":    # ngựa nâu trên bản đồ thành ngựa trắng, giáp thành vàng
        rules = [(10, 45, 0.3, 1, ["#6a6a80", "#b0b4c8", "#f0f2fa", "#ffffff"]), (190, 250, 0.08, 1, ["#4a2c10", "#a8762c", "#f0d070", "#fffbe8"])]
        keep[:] = False
    out = dye(img, rules, keep)
    dots, color, aura = TINY[name]
    back = np.zeros_like(out)
    if name == "bishop":
        for s in (-1, 1):
            for j in range(6):
                for k in range(3 + (5 - j) // 2):
                    x, y = cx + s * (5 + k), top + 7 + j - k
                    if 0 <= x < 24 and 0 <= y < 24:
                        back[y, x] = (*rgb(aura if (j + k) % 3 else "#aab4dc"), 1)
    elif name == "morva_fury":   # cánh dơi
        for s in (-1, 1):
            for j, n in enumerate([3, 6, 7, 7, 5, 6, 3]):
                for k in range(n):
                    x, y = cx + s * (4 + k), top + 5 + j - (k // 3)
                    if 0 <= x < 24 and 0 <= y < 24:
                        back[y, x] = (*rgb(aura if k % 3 else "#5a0a1c"), 1)
    elif name in ("great_lord", "sniper", "paladin", "sentinel", "garm_fury", "varkas_fury"):
        for y in range(top + 9, min(23, top + 19)):
            half = 5 + (y - top - 9) // 3
            for x in range(cx - half, cx + half + 1):
                if 0 <= x < 24:
                    back[y, x] = (*(rgb(aura) * (0.6 if abs(x - cx) >= half else 1)), 1)
    elif name == "swordmaster":
        for s, dx in ((-1, 6), (1, 6), (-1, 9), (1, 9)):
            for j in range(8):
                x, y = cx + s * (dx - j // 3), top + 8 - j + (dx - 6)
                if 0 <= x < 24 and 0 <= y < 24:
                    back[y, x] = (*rgb(aura if j < 6 else "#ffffff"), 1)
    elif name == "sage":
        for a in range(0, 360, 12):
            x, y = polar(cx, top + 7, a, 9.5)
            if 0 <= round(x) < 24 and 0 <= round(y) < 24:
                back[round(y), round(x)] = (*rgb(aura if a % 36 else "#ffffff"), 1)
    out = stack(back, out)
    for dx, dy in dots:
        x, y = cx + dx, max(0, top + dy)
        if 0 <= x < 24:
            out[y, x] = (*(rgb(color) * (0.82 if dy >= 1 else 1)), 1)
    return out
