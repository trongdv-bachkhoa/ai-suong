"""Nhuộm lại một ảnh theo dải sắc độ: dye(ảnh RGBA 0..1, [(sắc_từ, sắc_đến, bão_hòa_từ, bão_hòa_đến, dải_màu)], keep)."""
import numpy as np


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
