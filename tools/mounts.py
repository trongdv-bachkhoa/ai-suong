"""Chín thần thú còn lại lúc chở chủ ra trận, cùng cách xếp với tools/ride.py: hàng chẵn là cả con, hàng lẻ là phần che trước người.

    python3 tools/mounts.py               ra assets/mounts.png (hàng theo RIDES, 10 ô 180x146 rồi 10 ô 48x40 cho bản đồ)
    python3 tools/mounts.py mau.png [con] chỉ xem thử
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

from dragon import H, W
from ride import BOOT, saddle, trims
from wild import BEASTS, LATE, Pen, look, ramp, stars

# tướng: (tỉ lệ, dời ngang, chỗ ngồi x, y, từ x nào trở đi thì thú nằm trước người, màu áo)
RIDES = {
    'dean': (.98, -4, 0, 60, 26, (44, 120, 60)), 'lucas': (.86, -2, -10, 62, 30, (44, 84, 190)), 'rina': (.95, -6, -4, 58, 32, (190, 34, 48)),
    'sisa': (.92, -4, 0, 56, 24, (110, 200, 200)), 'silke': (.95, -2, -32, 52, 4, (120, 60, 190)), 'boren': (.74, -6, -22, 88, 22, (170, 96, 40)),
    'young': (.95, -6, -4, 58, 32, (60, 140, 220)), 'mai': (.98, -4, 0, 60, 26, (210, 150, 40)), 'mistking': (.82, -6, -8, 86, 36, (110, 80, 190)),
}


def frame(job):
    who, e, b = job
    _, fn, base, fire, neon, pale = next(q for q in BEASTS + LATE if q[0] == who)
    z, dx, sx, sy, cut, col = RIDES[who]
    k, p = look(e, base, fire, neon, pale), Pen(z, 1, dx)
    fn(p, k, e, b)
    if e == 4:
        stars(p, k)
    back = p.a.copy()
    trim, cloth = trims(k, e), ramp(col if e < 4 else tuple(int(c * .6 + v * .4) for c, v in zip(col, (90, 60, 220))))[:4]
    saddle(p, sx, sy - b, cloth, trim, cloth, trim if e else BOOT)
    front = p.a.copy()
    front[~((front != back).any(-1) | ((p.x > cut) & (p.a[..., 3] > 0)))] = 0
    out = [p.done()]
    p.a = front
    return [*out, p.done()]


if __name__ == '__main__':
    from multiprocessing import Pool
    only = [q for q in RIDES if len(sys.argv) < 3 or q in sys.argv[2:]]
    J = [(w, e, b) for w in only for e in range(5) for b in ((0, 1) if len(sys.argv) < 2 else (0,))]
    with Pool(4) as q:
        ims = dict(zip(J, q.imap(frame, J)))
    for w in only:
        z, dx, sx, sy, *_ = RIDES[w]
        print(f"{w}: [{round(sx * z + dx)}, {round(sy * z + 5)}],", end=' ')   # chỗ ngồi theo điểm ảnh, chép vào SEATS trong src/core/Assets.js
    print()
    if len(sys.argv) > 1:
        o = Image.new('RGBA', (W * 5, H * len(only)), (60, 66, 96, 255))
        for (w, e, _), (a, _) in ims.items():
            o.alpha_composite(a, (e * W, only.index(w) * H))
        o.resize((o.width * 2, o.height * 2), 0).convert('RGB').save(sys.argv[1])
    else:
        from wild import pack
        o = Image.new('RGBA', (W * 10 + 480, H * 2 * len(only)))
        for (w, e, b), pair in ims.items():
            for r, im in enumerate(pair):
                i, y = e * 2 + b, (only.index(w) * 2 + r) * H
                o.paste(im, (i * W, y))
                q = np.asarray(im.convert('RGBa').resize((48, 39), Image.LANCZOS).convert('RGBA')).copy()
                q[..., 3] = np.where(q[..., 3] > 105, 255, 0)
                o.paste(Image.fromarray(q), (W * 10 + i * 48, y + 1))
        pack(o, Path(__file__).resolve().parent.parent / 'assets/mounts.png')
