"""Sói của Ngự Thú và trụ bắn của Cơ Quan Môn, vẽ hoàn toàn bằng mã.

    python3 tools/beasts.py && python3 tools/slice_assets.py --pack-only
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "assets/sliced"
SS, W, H = 6, 176, 120
INK = (24, 20, 34)


def finish(im, size, colors=14):
    """Thu nhỏ, gọn bảng màu, viền đậm một điểm ảnh."""
    im = im.resize(size, Image.LANCZOS)
    a = np.asarray(im).copy()
    solid = a[..., 3] > 120
    rgb = Image.fromarray(a[..., :3]).quantize(colors, method=Image.MEDIANCUT, dither=0).convert("RGB")
    out = np.zeros_like(a)
    out[..., :3] = np.asarray(rgb)
    out[..., 3] = np.where(solid, 255, 0)
    edge = np.zeros_like(solid)
    edge[1:] |= solid[:-1]
    edge[:-1] |= solid[1:]
    edge[:, 1:] |= solid[:, :-1]
    edge[:, :-1] |= solid[:, 1:]
    edge &= ~solid
    out[edge] = (*INK, 255)
    return Image.fromarray(out)


def wolf(pose):
    """pose: dx, dy thân; tilt đầu chúc xuống; jaw há miệng; legs: bốn cặp (gối, chân) lệch ngang; tail độ cong."""
    im = Image.new("RGBA", (W * SS, H * SS))
    d = ImageDraw.Draw(im)
    dx, dy, tilt, jaw, legs, tail = pose
    X, Y = 88 + dx, 120 + dy
    P = lambda pts: [((X + x) * SS, (Y + y) * SS) for x, y in pts]
    poly = lambda pts, c: d.polygon(P(pts), fill=c)
    dark, mid, light, belly = (58, 62, 84), (92, 100, 128), (138, 150, 178), (196, 200, 212)

    def leg(x, y, off, col, back):
        k, f = off
        ky, fy = -14 - dy * 0.4, -dy
        poly([(x - 5, y), (x + 5, y), (x + 3 + k, ky), (x - 3 + k, ky)], col)
        poly([(x - 3 + k, ky - 2), (x + 3 + k, ky - 2), (x + 2 + f, fy - 2), (x - 2 + f, fy - 2)], col)
        poly([(x - 3 + f, fy - 4), (x + 6 + f, fy - 3), (x + 7 + f, fy), (x - 3 + f, fy)], belly if not back else mid)

    leg(-20, -26, legs[0], dark, True)
    leg(15, -26, legs[1], dark, True)
    poly([(-24, -36), (-38, -40 - tail), (-52, -34 - tail * 1.6), (-57, -26 - tail), (-46, -27 - tail), (-34, -26), (-24, -27)], mid)
    poly([(-46, -33 - tail * 1.3), (-57, -26 - tail), (-46, -27 - tail), (-38, -28 - tail * .4)], belly)
    poly([(-28, -34), (-20, -42), (-2, -42), (12, -47), (24, -44), (28, -34), (22, -22), (6, -20), (-10, -24), (-20, -20), (-28, -25)], mid)
    poly([(-24, -39), (-8, -42), (12, -47), (24, -45), (14, -40), (-4, -37), (-20, -36)], light)
    poly([(24, -30), (18, -20), (4, -19), (-10, -23), (8, -25)], belly)
    for x in (-14, -4, 6, 14):   # lông gáy
        poly([(x, -42 - (x > 0) * 3), (x - 5, -47 - (x > 0) * 3), (x + 5, -42 - (x > 0) * 4)], dark)
    leg(-23, -28, legs[2], mid, False)
    leg(19, -27, legs[3], light, False)
    hx, hy = 28, -44 + tilt
    R = lambda pts: [(hx + x, hy + y) for x, y in pts]
    poly([(14, -44), (24, -48), *R([(2, -6), (8, 6)]), (24, -28), (14, -30)], mid)
    poly(R([(-2, -8), (-5, -20), (5, -12)]), dark)
    poly(R([(4, -9), (5, -21), (11, -10)]), light)
    poly(R([(-4, -8), (8, -11), (15, -6), (27, -2), (28, 2), (14, 5), (2, 7), (-5, 2)]), light)
    poly(R([(12, 1), (28, 1), (28, 3), (14, 5)]), belly)
    poly(R([(4, 6), (24, 4 + jaw), (23, 7 + jaw), (6, 10)]), belly)
    if jaw > 1:
        poly(R([(9, 5), (25, 3), (22, 4 + jaw), (10, 7)]), (150, 30, 50))
        for t in (15, 20, 24):
            poly(R([(t, 3), (t + 2, 3), (t + 1, 6)]), (255, 255, 255))
    poly(R([(25, -3), (29, -2), (29, 1), (26, 1)]), (20, 18, 28))
    poly(R([(9, -6), (14, -4), (10, -3)]), (255, 214, 70))
    return finish(im, (W, H))


S = ((0, 0), (0, 0), (0, 0), (0, 0))
WOLF = {
    "idle_0": (0, 0, 0, 0, S, 0), "idle_1": (0, 1, 2, 0, S, 2),
    "atk_0": (-5, 4, 6, 1, ((-3, -4), (3, 5), (-4, -4), (4, 6)), 4),
    "atk_1": (4, -8, 0, 4, ((-6, -14), (8, 16), (-7, -16), (8, 18)), 8),
    "atk_2": (14, -14, -3, 8, ((-8, -18), (10, 20), (-9, -20), (11, 22)), 10),
    "atk_3": (22, -5, 5, 2, ((-6, -12), (6, 8), (-6, -12), (7, 10)), 5),
    "atk_4": (12, 2, 6, 1, ((-2, -3), (3, 5), (-2, -3), (3, 5)), 2),
    "recover_0": (3, 1, 2, 0, S, 1),
}
RUN = [((-4, -9), (5, 10), (-5, -10), (6, 12)), ((2, 3), (-2, -3), (3, 4), (-2, -4)), ((4, 9), (-4, -8), (4, 8), (-5, -9)), ((-2, -3), (2, 3), (-2, -3), (2, 3))]


def turret(kick, bright):
    im = Image.new("RGBA", (W * SS, H * SS))
    d = ImageDraw.Draw(im)
    poly = lambda pts, c: d.polygon([((88 + x) * SS, (120 + y) * SS) for x, y in pts], fill=c)
    for a, b in ((-22, -16), (16, 22), (-4, 4)):
        poly([(-4, -30), (4, -30), (b, 0), (a, 0)], (70, 58, 48))
    poly([(-14, -34), (14, -34), (10, -26), (-10, -26)], (120, 96, 62))
    k = -kick
    poly([(-20 + k, -56), (10 + k, -58), (16 + k, -36), (-16 + k, -34)], (96, 106, 126))
    poly([(-18 + k, -54), (9 + k, -56), (11 + k, -50), (-17 + k, -48)], (170, 180, 200))
    for y in (-53, -45):
        poly([(12 + k, y), (44 + k, y), (44 + k, y + 5), (12 + k, y + 5)], (74, 80, 98))
        poly([(12 + k, y), (44 + k, y), (44 + k, y + 1.5), (12 + k, y + 1.5)], (180, 190, 208))
        poly([(42 + k, y - 1), (47 + k, y - 1), (47 + k, y + 6), (42 + k, y + 6)], (210, 160, 70))
    poly([(-8 + k, -50), (0 + k, -50), (0 + k, -42), (-8 + k, -42)], (255, 90, 60) if bright else (150, 40, 40))
    if kick > 3:
        poly([(47 + k, -56), (66 + k, -46), (47 + k, -36), (54 + k, -46)], (255, 214, 90))
    return finish(im, (W, H))


GUN = {"idle_0": (0, 0), "idle_1": (0, 1), "atk_0": (0, 1), "atk_1": (-2, 1), "atk_2": (6, 1), "atk_3": (4, 1), "atk_4": (2, 0), "recover_0": (0, 0)}


def small(im, scale):
    """Hình bản đồ 24x24 thu từ khung giao tranh, chân chạm đáy."""
    a = np.asarray(im)
    ys, xs = np.nonzero(a[..., 3])
    part = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    part = part.resize((max(1, round(part.width * scale)), max(1, round(part.height * scale))), Image.LANCZOS)
    out = Image.new("RGBA", (24, 24))
    out.paste(finish(part, part.size, 10), ((24 - part.width) // 2, 24 - part.height))
    return out


if __name__ == "__main__":
    for n, p in WOLF.items():
        wolf(p).save(OUT / f"battle_wolf_{n}.png")
    for i in range(4):
        small(wolf((0, i % 2, i, 0, S, i * 2)), 0.26).save(OUT / f"map_wolf_idle_{i}.png")
        small(wolf((0, -(i % 2) * 3, 0, 0, RUN[i], 4)), 0.26).save(OUT / f"map_wolf_side_{i}.png")
        small(turret(0, i % 2), 0.34).save(OUT / f"map_turret_idle_{i}.png")
        small(turret(0, i % 2), 0.34).save(OUT / f"map_turret_side_{i}.png")
    for n, p in GUN.items():
        turret(*p).save(OUT / f"battle_turret_{n}.png")
