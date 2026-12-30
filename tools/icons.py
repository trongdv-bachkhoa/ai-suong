"""Vẽ biểu tượng ứng dụng từ chân dung Accor trong atlas: python3 tools/icons.py"""
import json, os
from PIL import Image, ImageDraw
ROOT = os.path.join(os.path.dirname(__file__), '..')
s = json.load(open(f'{ROOT}/assets/manifest.json'))['sprites']['face_era1_accor_0']
face = Image.open(f'{ROOT}/assets/atlas.png').convert('RGBA').crop((s['x'], s['y'], s['x'] + s['w'], s['y'] + s['h']))
os.makedirs(f'{ROOT}/assets/icon', exist_ok=True)

def icon(size, pad):
    """pad: lề quanh chân dung trên lưới 64 ô; bản maskable cần lề rộng vì máy cắt tròn các góc."""
    g = Image.new('RGBA', (64, 64))
    d = ImageDraw.Draw(g)
    for y in range(64):
        k = y / 63
        d.line([(0, y), (63, y)], fill=(int(26 + 40 * k), int(40 + 60 * k), int(110 + 90 * k), 255))
    for x, y in [(6, 5), (57, 9), (11, 52), (52, 57), (31, 3), (3, 30), (60, 34)]: d.point((x, y), fill=(255, 240, 180, 255))
    w = 64 - 2 * pad
    d.rectangle([pad - 2, pad - 2, 65 - pad, 65 - pad], fill=(20, 14, 30, 255))
    d.rectangle([pad - 1, pad - 1, 64 - pad, 64 - pad], fill=(240, 200, 90, 255))
    g = g.resize((size, size), Image.NEAREST)
    a, b = round(pad * size / 64), round((64 - pad) * size / 64)
    g.alpha_composite(face.resize((b - a, b - a), Image.NEAREST), (a, a))
    return g.convert('RGB')
for name, size, pad in [('icon-192', 192, 4), ('icon-512', 512, 4), ('maskable-512', 512, 12), ('apple-180', 180, 4)]:
    icon(size, pad).save(f'{ROOT}/assets/icon/{name}.png', optimize=True)
# App Android: hình vuông cho máy cũ, và nền đầy đủ để máy mới tự cắt tròn (chỉ hai phần ba ở giữa được thấy)
icon(192, 4).save(f'{ROOT}/android/res/mipmap-nodpi/ic_launcher.png', optimize=True)
icon(432, 17).save(f'{ROOT}/android/res/drawable-nodpi/icon_full.png', optimize=True)
