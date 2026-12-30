"""Rồng của Accor lúc chở vua ra trận: thân duỗi ngang, có yên. Nét và màu lấy từ tools/dragon.py.

    python3 tools/ride.py           ra assets/ride.png: 10 ô 180x146 (năm thời x hai nhịp), hàng dưới là phần che trước vua (yên, chân, đầu rồng); bên phải là bản nhỏ 48x40 cho bản đồ
    python3 tools/ride.py mau.png   chỉ xem thử
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

from dragon import H, INK, LOOK, SS, W, C, claw, halo, head, normals, spline
from wild import GOLD, STEEL, Pen, limb, ray

SEAT = (6, 50)   # chỗ vua ngồi, theo tọa độ vẽ (chưa nhân tỉ lệ)
LEG = [C('10183a', '1e2f6e', '3450a4', '7c9be0'), C('3a2408', '8a5a14', 'd8a030', 'fff0a8'), C('101116', '2c2f38', '5a606e', 'c0c8d8'), C('10283c', '2c6a8c', '8ad8f0', 'ffffff'), C('2a2060', '5a48b8', 'b0a0ff', 'ffffff')]


BOOT = C('2a1408', '5a3014', '8a5428', 'c89058')


def trims(k, e):
    return [C('5a3010', '9a6024', 'd8a040', 'fff0b0'), GOLD, STEEL, k['trim'], GOLD][e]


def saddle(p, x, y, cloth, trim, leg, boot):
    """Yên, tấm phủ và chân người cưỡi; (x, y) là chỗ ngồi."""
    q = lambda *v: [(x - 6 + a, y - 50 + c) for a, c in v]
    p.poly(q((-20, 54), (-12, 50), (24, 50), (32, 55), (30, 36), (22, 24), (6, 19), (-10, 24), (-19, 36)), cloth, line=1)
    p.poly(q((-19, 36), (-10, 24), (6, 19), (22, 24), (30, 36), (29, 31), (22, 19), (6, 14), (-11, 19), (-20, 31)), trim, line=.8)
    p.poly(q((-22, 58), (-14, 53), (26, 53), (34, 59), (32, 50), (24, 46), (-12, 46), (-20, 50)), trim, line=.9)
    limb(p, q((4, 52), (17, 46), (18, 34)), [13, 12, 8], leg)
    limb(p, q((18, 36), (15, 26), (14, 20)), [9, 8, 7], boot)
    p.poly(q((9, 21), (18, 22), (26, 17), (25, 13), (9, 14)), boot, line=.9)
    ray(p, *q((9, 18))[0], 190, 7, 3, trim)


def draw(job):
    e, b = job
    k, K = LOOK[e], .86
    p = Pen(K, 0, 0)
    p.base -= 6
    p.y = p.y - 6 / K
    wv, G = b * 3, k['silk']
    path = [(-98, 62), (-92, 80 + wv), (-76, 82 + wv), (-66, 62), (-52, 42), (-26, 36 - wv * .4), (4, 38), (28, 38), (44, 46), (52, 62 + b), (62, 74 + b)]
    P = spline(path, 260)
    d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(P, axis=0).T))])
    P = np.stack([np.interp(np.linspace(0, d[-1], 260), d, P[:, i]) for i in (0, 1)], 1)
    fat = [11.4, 12.4, 12.8, 12, 12.8][e]
    R = np.interp(np.linspace(0, 1, 260), [0, .1, .35, .6, .85, 1], [.8, .24 * fat, .7 * fat, fat, .95 * fat, .8 * fat])
    N = normals(P)
    if e > 2:
        halo(p, 46, 84 + b, 32, e, k)
    # dải sáng bay ngược gió
    p.stream([(44, 96), (16, 116 + wv), (-14, 104 - wv), (-44, 116 + wv), (-84, 104 - wv)], 4, G, 7, G)
    p.stream([(30, 30), (4, 10 - wv), (-28, 18 + wv), (-60, 6 - wv), (-92, 20 + wv)], 4, G, 7, G)
    # cánh lưỡi kiếm sau lưng vua
    far = {**k, 'fin': k['body'][:4]}
    q = [.82, .94, .94, 1, 1.06][e]
    for i in range(5):
        p.blade(4, 48, 100 + i * 14 - b * 7, (84 - i * 5) * q, 14, far, .1)
    for i in range(6):
        p.blade(-10, 46, 112 + i * 12 - b * 9, (92 - i * 7) * q, 15, k, .12)
    if e == 2:   # ống xả phụt lửa
        for y in (52, 40):
            for w, L, r in ((11, 46 + b * 8, G), (6, 32 + b * 6, G[1:])):
                p.horn([(-34, y), (-34 - L * .6, y + 2), (-34 - L, y + 7)], w, r)
            p.poly([(-24, y + 6), (-38, y + 8), (-38, y - 6), (-24, y - 5)], k['trim'])
    for a in (-46, 46, 0):   # đuôi
        p.blade(*P[0], 250 + a, 18 if a else 26, 9, k, .1)
    claw(p, 30, 34, 1, {**k, 'body': k['fin'][:4]}, 11)
    p.body(P, R, k, e)
    for i in range(36, 250, 13):   # gai lưng, chừa chỗ yên
        if 142 < i < 200:
            continue
        o, T = P[i] + N[i] * R[i] * .74 * np.sign(N[i, 1] + .01), np.array([N[i, 1], -N[i, 0]]) * np.sign(N[i, 1] + .01)
        n, L = N[i] * np.sign(N[i, 1] + .01), R[i] * 1.1
        p.poly([o + T * 3.4, o + n * L * .7 - T, o + n * L * 1.2 - T * 6, o - T * 3.6], k['fin'], line=.8)
    for i in range(60, 250, 17):
        n = N[i] * np.sign(N[i, 1] + .01)
        c, T, r = P[i] - n * R[i] * .1, np.array([n[1], -n[0]]), R[i] * .32
        p.poly([c + T * r * 1.6, c + n * r, c - T * r * 1.6, c - n * r], G[1:], line=.5)
    p.blade(-40, 36, 196 - b * 4, 40, 12, k, -.12)
    claw(p, -40, 32, -1, k, 12)
    claw(p, 38, 34, 1, k, 14)
    back = p.a.copy()
    # yên và chân vua: phần che phía trước
    trim = trims(k, e)
    cloth = [C('0e1838', '1c2f6c', '3450a4', '6c8cd8'), C('4a0a16', '8c1626', 'c8303a', 'f07060'), C('0c0d10', '1c1e24', '383c46', '7a8292'), C('081420', '0e2c44', '1c5a7c', '58c8e0'), C('1a1248', '34248c', '5c48c8', 'a898ff')][e]
    saddle(p, *SEAT, cloth, trim, LEG[e], trim if e else BOOT)
    front = p.a.copy()
    front[(p.y > 60) | (p.x < -26) | (p.x > 38)] = 0
    under = (p.y > 14) & (p.x > -26) & (p.x < 38)
    front[~under] = 0
    diff = (front != back).any(-1)
    front[~diff] = 0
    neck = p.a.copy()
    head(p, k, e, 60, 77 + b, b, 3 + b * 1.6, .94, -4)
    a = (60 + 33, 81 + b)
    p.stream([a, (a[0] + 6, a[1] + 8), (a[0] + 2, a[1] + 20 + wv), (a[0] + 9, a[1] + 30)], 2.6, G, 4, G)
    face = (p.a != neck).any(-1) & (p.x > 36)   # đầu rồng cũng nằm trước vũ khí của vua
    front[face] = p.a[face]
    ims = [p.done()]
    p.a = front
    ims.append(p.done())
    return ims


if __name__ == '__main__':
    from multiprocessing import Pool
    J = [(e, b) for e in range(5) for b in (0, 1)]
    with Pool(4) as q:
        ims = q.map(draw, J)
    if len(sys.argv) > 1:
        o = Image.new('RGBA', (W * 5, H * 2), (60, 66, 96, 255))
        for (e, b), (a, f) in zip(J, ims):
            o.alpha_composite(a if not b else f, (e * W, b * H))
        o.resize((W * 10, H * 4), 0).convert('RGB').save(sys.argv[1])
    else:
        o = Image.new('RGBA', (W * 10 + 480, H * 2))
        for i, pair in enumerate(ims):
            for r, im in enumerate(pair):
                o.paste(im, (i * W, r * H))
                q = np.asarray(im.convert('RGBa').resize((48, 39), Image.LANCZOS).convert('RGBA')).copy()
                q[..., 3] = np.where(q[..., 3] > 105, 255, 0)
                o.paste(Image.fromarray(q), (W * 10 + i * 48, r * H + 1))
        o.save(Path(__file__).resolve().parent.parent / 'assets/ride.png', optimize=True)
