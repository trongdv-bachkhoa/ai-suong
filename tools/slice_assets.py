#!/usr/bin/env python3
"""Cắt sprite sheet thô thành từng ảnh, đóng gói atlas và sinh manifest cho game.

    pip install pillow numpy scipy
    python3 tools/slice_assets.py               # xóa nền, cắt, đóng gói
    python3 tools/slice_assets.py --pack-only   # chỉ đóng gói lại sau khi sửa tay ảnh trong assets/sliced/

Đầu vào : assets/raw/*.png (xem SHEETS bên dưới)
Đầu ra  : assets/sliced/*.png, assets/atlas.png, assets/manifest.json
"""
import argparse
import json

import shutil
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as nd

import ascend

ROOT = Path(__file__).resolve().parent.parent
RAW, OUT = ROOT / "assets/raw", ROOT / "assets/sliced"
WHITE = 240          # R, G, B đều lớn hơn mức này được coi là nền
TILE = ICON = 16
MAP_BOX = (24, 24)   # khung sprite trên bản đồ
BATTLE_BOX = (176, 120)  # khung chung của sprite giao tranh; lúc đóng gói phần trống được cắt bỏ
EIGHT = np.ones((3, 3), bool)

# ---------------------------------------------------------------- tên từng ô
# "tên*3" nghĩa là ba ô liên tiếp cùng tên; "-" là bỏ qua ô.
TILES = [
    "grass*4 grass_tuft grass*2 flower*2 dirt*2 stones*2 grass_pebble grass_tuft*2",
    "grass*4 grass_tuft grass_dark*2 flower*2 dirt*2 stones*2 bush_grass*3",
    "grass road_v grass road_h*2 road_ur road_ul road_ur road_x*3 road_h road_end_l road_patch grass_pebble road_diag",
    "road_h road_v road_h*3 road_dr road_dl road_dr road_x*3 road_end_d*2 road_patch gravel*2",
    "forest*2 tree_top canopy*5 pine*2 bush log stump*2 thicket*2",
    "forest*2 tree_low canopy*5 pine*2 bush log thicket*4",
    "mountain*3 cliff*5 rock*2 cave rubble*2 slope*3",
    "mountain*3 cliff*5 rock*2 cave rubble*2 slope*3",
    "water*3 shore*5 shallow*2 water pier bridge_v*2 bridge_stone*2",
    "water*3 shore*5 shallow*2 pier*2 bridge_v*2 bridge_stone*2",
    "wall*5 wall_low gate_closed wall_low gate_iron tower_top pillar*2 floor*3 flag",
    "wall wall_door wall*3 wall_low gate_closed gate_bars gate_iron tower_base pillar*2 floor*3 flag",
    "house*5 door*2 shop sign*2 fence*2 post cart crop*2",
    "house*5 door shop*2 board well fence*2 post cart crop*2",
    "dungeon*5 dungeon_door dungeon_wall*4 dungeon_door*3 coffer*3",
    "dungeon*5 dungeon_door*3 torch stairs*3 dungeon_gate chest_closed chest_open coffer",
]
ICONS = [
    "sword_wood sword_iron sword_steel sword_silver sword_gold sword_jade rapier*2 sword*12",
    "saber*4 sword sword_fire sword_ice sword_light sword_wind sword sword_dark sword*9",
    "sword*3 sword_gold sword sword_fire*2 sword_ice sword*5 sword_twin*3 rapier sword*3",
    "lance_iron lance_steel lance_silver lance*4 lance_heavy*2 halberd*2 trident lance trident lance_gold axe_gold axe_great*4",
    "axe_iron axe_steel axe axe_great axe_red lance*3 halberd axe_great halberd axe_great axe*4 axe_red*4",
    "lance axe_great*2 axe pick*2 hammer axe_great*3 pick axe axe_great hammer axe*2 javelin*4",
    "bow_steel bow_silver bow bow_iron bow*6 crossbow*2 quiver arrow*2 dagger*5",
    "dagger*5 sword_twin*2 shuriken*3 dart*2 chain*2 whip*3 axe_hand crossbow*2",
    "tome_fire*3 tome_thunder*3 tome_wind*2 tome_ice*2 tome_light*3 tome_light tome_ice tome_dark*2 tome*3",
    "tome_dark*3 tome*4 staff staff_heal*2 staff*10",
    "staff key_gold staff*4 staff staff*6 scroll*5 tome_seal scroll",
    "shield*6 helm*3 armor*3 glove boots*2 ring*4 brooch",
    "shield ring dagger ring*3 charm feather charm*2 cloak*3 belt charm ring*2 charm*3",
    "potion_amber potion_purple potion_jar potion_green potion_blue torch key*3 lockpick gold_coin gold_bag chest*2 seal*3 arrow_light ring whip",
    "whip medal master_seal letter gem*11 gear",
]
UNITS = "lord dragon mage archer cavalier general cleric assassin berserker demon".split()
# 13 ô mỗi hàng: 4 nhìn trước, 2 bước chéo, 4 nhìn sau, 3 nhìn ngang
MAP_FRAMES = [("idle", 4), ("walk", 2), ("back", 4), ("side", 3)]

# Khung hình giao tranh: tên hoạt cảnh của 8 ô trong mỗi hàng.
STD = "idle atk atk atk atk atk recover idle".split()
HERO = "idle atk atk atk atk atk hurt idle".split()

EFFECTS = "slash fire thunder ice wind heal dark holy".split()
PORTRAITS = ("prince princess veteran redhead mage sage assassin ranger dragoness elf cleric barbarian "
             "maid viking wolf archer knight rogue blackknight lich duke cultist demonlord vampire").split()
SCENES = "field forest castle throne dungeon lava snow desert ship night swamp chapel".split()

# Quân địch dùng chung dáng với quân ta nên có thêm bản đổi màu đỏ.
ENEMY_RECOLOR = ["archer", "general", "mage"]


# ---------------------------------------------------------------- xóa nền
def load(name):
    return np.asarray(Image.open(RAW / name).convert("RGB")).astype(np.int16)


def wipe_frame(a):
    """Ảnh chụp màn hình có viền tối bao quanh: tô trắng phần viền dính mép ảnh."""
    a = a.copy()
    dark = (np.abs(a - np.array([34, 36, 42])).max(2) < 14)
    lab, n = nd.label(dark)
    edge = np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])
    mask = np.isin(lab, [e for e in edge if e and (lab == e).sum() > 60])
    if mask.any():
        a[nd.binary_dilation(mask, EIGHT, iterations=2)] = 255
    return a


def chroma_key(a, hole=5, core_min=246):
    """Nền trắng -> trong suốt, rồi gỡ viền trắng lem quanh nét đen. Trả về RGBA float 0..1.

    Trắng nối với bên ngoài luôn bị xóa. Trắng nằm kín bên trong chỉ bị xóa khi gần như trắng tuyệt đối
    và rộng từ `hole` điểm ảnh (khe giữa dây cung, giữa hai chân), nhờ vậy áo trắng và ngựa trắng không bị thủng.
    """
    white = a.min(2) > WHITE
    lab, n = nd.label(white)
    bg = np.zeros(white.shape, bool)
    if n:
        idx = np.arange(1, n + 1)
        area = nd.sum(white, lab, idx)
        core = nd.median(a.min(2), lab, idx)
        edge = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
        kill = [i for i in idx if i in edge or area[i - 1] > 400 or (area[i - 1] >= hole and core[i - 1] >= core_min)]
        bg = np.isin(lab, kill)
    rgb, alive = a.astype(float), ~bg
    low = a.min(2)
    # Vòng ngoài cùng gần trắng là phần bị khử răng cưa với nền: bỏ hẳn.
    for limit in (205, 222):
        rim = alive & nd.binary_dilation(~alive, EIGHT)
        alive &= ~(rim & (low > limit))
    # Phần rìa còn lại là hỗn hợp trắng + nét viền: tách phần trắng ra để trả lại màu viền.
    rim = alive & nd.binary_dilation(~alive)
    k = np.clip((255 - low) / 190.0, 0.3, 1)[..., None]
    fixed = np.clip((rgb - (1 - k) * 255) / k, 0, 255)
    rgb[rim] = fixed[rim]
    return np.dstack([rgb / 255, alive.astype(float)])


def unblend_white(a):
    """Cho hiệu ứng phát sáng: suy ngược alpha từ nền trắng để quầng sáng mờ dần tự nhiên."""
    c = a.astype(float) / 255
    alpha = np.clip((1 - c.min(2)) * 1.25, 0, 1)
    safe = np.maximum(alpha, 1e-3)[..., None]
    rgb = np.clip((c - (1 - safe)) / safe, 0, 1)
    alpha[alpha < 0.06] = 0
    return np.dstack([rgb, alpha])


# ---------------------------------------------------------------- thu phóng, căn chân
def resize(rgba, size, hard=True):
    """Thu phóng với alpha nhân trước để màu nền không lem vào rìa; hard = alpha 1 bit."""
    w, h = max(1, round(size[0])), max(1, round(size[1]))
    pre = rgba.copy()
    pre[..., :3] *= pre[..., 3:]
    if (h, w) != rgba.shape[:2]:
        smaller = w < rgba.shape[1]
        flt = Image.Resampling.BOX if smaller else Image.Resampling.BICUBIC
        pre = np.dstack([np.asarray(Image.fromarray(pre[..., i].astype(np.float32)).resize((w, h), flt)) for i in range(4)])
    alpha = np.clip(pre[..., 3], 0, 1)
    rgb = np.clip(pre[..., :3] / np.maximum(alpha, 1e-3)[..., None], 0, 1)
    if hard:
        alpha = (alpha >= 0.5).astype(float)
    return np.dstack([rgb, alpha])


def to_image(rgba):
    out = np.round(np.clip(rgba, 0, 1) * 255).astype(np.uint8)
    out[out[..., 3] == 0] = 0
    return Image.fromarray(out)


def anchor_feet(rgba, box, scale):
    """Đặt sprite vào khung `box`, điểm neo ở chính giữa cạnh dưới (bottom-center).

    Tâm ngang tính từ phần chân (28% dưới cùng) chứ không từ cả khung bao, nên vung kiếm dài
    hay xòe cánh không làm nhân vật giật sang bên.
    """
    ys, xs = np.where(rgba[..., 3] > 0)
    rgba = rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    img = resize(rgba, (rgba.shape[1] * scale, rgba.shape[0] * scale))
    h, w = img.shape[:2]
    solid = img[..., 3] > 0
    foot = np.where(solid[int(h * 0.72):])[1]
    cx = int(round((np.percentile(foot, 8) + np.percentile(foot, 92)) / 2)) if len(foot) else w // 2
    bw, bh = box
    out = np.zeros((bh, bw, 4))
    x0, y0 = bw // 2 - cx, bh - h
    # Lệch quá khung thì trượt vào cho đủ, chấp nhận lệch neo tối đa vài điểm ảnh.
    slack = 4 if bw == MAP_BOX[0] else 0
    if x0 < 0:
        x0 = min(0, x0 + slack)
    if x0 + w > bw:
        x0 = max(bw - w, x0 - slack) if w <= bw else x0
    sx0, sy0 = max(0, -x0), max(0, -y0)
    dx0, dy0 = max(0, x0), max(0, y0)
    cw, ch = min(w - sx0, bw - dx0), min(h - sy0, bh - dy0)
    out[dy0:dy0 + ch, dx0:dx0 + cw] = img[sy0:sy0 + ch, sx0:sx0 + cw]
    return out


# ---------------------------------------------------------------- dò lưới và thành phần liên thông
def components(mask):
    lab, n = nd.label(mask, EIGHT)
    boxes = nd.find_objects(lab)
    area = nd.sum(mask, lab, np.arange(1, n + 1)) if n else []
    return lab, [(b[1].start, b[0].start, b[1].stop, b[0].stop, int(area[i]), i + 1) for i, b in enumerate(boxes)]


def fit_axis(centers, n):
    """Khớp n ô cách đều vào các tâm đo được: tâm = gốc + bước * chỉ số."""
    centers = np.asarray(centers, float)
    start, step = centers.min(), (centers.max() - centers.min()) / max(1, n - 1)
    for _ in range(8):
        i = np.clip(np.round((centers - start) / step), 0, n - 1)
        step, start = np.polyfit(i, centers, 1)
    return start + step * np.arange(n), step


def names_of(row):
    for item in row.split():
        name, _, times = item.partition("*")
        yield from [name] * int(times or 1)


class Writer:
    def __init__(self):
        self.count = {}

    def save(self, name, rgba, index=None):
        i = self.count.get(name, 0) if index is None else index
        self.count[name] = i + 1
        to_image(rgba).save(OUT / f"{name}_{i}.png")


def slice_grid(w, sheet, rows, prefix, size):
    """Cắt theo lưới. Ảnh lưới 16px khít thì cắt thẳng; ảnh có khe trắng thì tự dò bước lưới."""
    raw = load(sheet)
    names = [list(names_of(r)) for r in rows]
    ncol, nrow = max(map(len, names)), len(names)
    keyed = None
    if raw.shape[1] % (ncol * size) == 0 and raw.shape[0] % size == 0 and raw.shape[1] // ncol == size:
        xs, ys, cell = np.arange(ncol) * size + size / 2, np.arange(nrow) * size + size / 2, size
        keyed = chroma_key(raw)
    else:
        raw = wipe_frame(raw)
        keyed = chroma_key(raw)
        _, comp = components(raw.min(2) <= 232)
        big = np.median([c[2] - c[0] for c in comp if c[4] > 60])
        solid = [c for c in comp if abs(c[2] - c[0] - big) <= 2.5 and abs(c[3] - c[1] - big) <= 2.5]
        xs, _ = fit_axis([(c[0] + c[2]) / 2 for c in solid], ncol)
        ys, _ = fit_axis([(c[1] + c[3]) / 2 for c in solid], nrow)
        cell = float(big)
    for r, row in enumerate(names):
        for c, name in enumerate(row):
            half = cell / 2
            x0, y0 = round(xs[c] - half), round(ys[r] - half)
            x1, y1 = round(xs[c] + half), round(ys[r] + half)
            if name == "-":
                continue
            part = keyed[max(0, y0):y1, max(0, x0):x1]
            if part[..., 3].sum() < 6:   # ô trống
                continue
            if prefix == "tile":
                if part[..., 3].mean() > 0.9:  # ô nền đặc: cắt bỏ 1px rìa rồi lấp kín
                    part = np.dstack([raw[y0 + 1:y1 - 1, x0 + 1:x1 - 1] / 255.0, np.ones((y1 - y0 - 2, x1 - x0 - 2))])
                w.save(f"tile_{name}", resize(part, (size, size)))
            else:
                yy, xx = np.where(part[..., 3] > 0)
                part = part[yy.min():yy.max() + 1, xx.min():xx.max() + 1]
                k = min(1, size / max(part.shape[:2]))
                img = resize(part, (part.shape[1] * k, part.shape[0] * k))
                out = np.zeros((size, size, 4))
                oy, ox = (size - img.shape[0]) // 2, (size - img.shape[1]) // 2
                out[oy:oy + img.shape[0], ox:ox + img.shape[1]] = img
                w.save(f"icon_{name}", out)


def split_row(keyed, n, centers=None):
    """Tách một hàng thành n nhân vật bằng thành phần liên thông.

    n mảng lớn nhất là thân; mảnh rời (mũi tên, tia lửa, đầu giáo) gộp vào thân gần nhất.
    Khi hai nhân vật dính nhau, cắt tại cột thưa điểm ảnh nhất giữa hai tâm.
    """
    lab, comp = components(keyed[..., 3] > 0)
    if centers is not None:
        for c in comp:
            inside = [x for x in centers if c[0] + 3 < x < c[2] - 3]
            for a, b in zip(inside, inside[1:]):
                density = (lab[:, int(a):int(b)] == c[5]).sum(0) + np.abs(np.arange(int(a), int(b)) - (a + b) / 2) * 0.3
                cut = int(a) + int(np.argmin(density))
                col = lab[:, cut]
                col[col == c[5]] = 0
        lab, comp = components(lab > 0)
    body = sorted(sorted(comp, key=lambda c: -c[4])[:n])
    owner = np.zeros(lab.max() + 1, int)
    for c in comp:
        gap = [max(b[0] - c[2], c[0] - b[2], 0) + abs((b[0] + b[2]) / 2 - (c[0] + c[2]) / 2) * 0.05 for b in body]
        owner[c[5]] = int(np.argmin(gap)) + 1
    tiny = np.zeros(lab.max() + 1, bool)
    tiny[[c[5] for c in comp if c[4] <= 2]] = True   # bụi nén ảnh
    frames = []
    for i in range(len(body)):
        cut = keyed.copy()
        cut[(owner[lab] != i + 1) | tiny[lab]] = 0
        frames.append(cut)
    return frames


def row_bands(mask, n):
    """Chia ảnh thành n hàng theo khoảng trắng ngang."""
    ys = np.where(mask.sum(1) > 2)[0]
    runs = [(int(r[0]), int(r[-1]) + 1) for r in np.split(ys, np.where(np.diff(ys) > 1)[0] + 1)]
    runs = sorted(sorted(runs, key=lambda r: r[0] - r[1])[:n])
    if len(runs) != n:
        raise SystemExit(f"Dò được {len(runs)} hàng, cần {n}")
    return runs


# ---------------------------------------------------------------- đổi màu quân địch
def recolor_red(rgba):
    """Chuyển vải xanh/lục/tím và giáp xám sang tông đỏ, giữ nguyên da, gỗ và tóc nâu."""
    out = rgba.copy()
    rgb = out[..., :3]
    hi, lo = rgb.max(2), rgb.min(2)
    sat = np.where(hi > 0, (hi - lo) / np.maximum(hi, 1e-3), 0)
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    cool = ((b >= r) | (g > r)) & (sat > 0.16)
    grey = (sat <= 0.16) & (hi > 0.2) & (hi < 0.86)
    for mask, s in ((cool, 0.78), (grey, 0.55)):
        v = np.clip(hi * 1.08, 0, 1)
        red = np.dstack([v, v * (1 - s), v * (1 - s * 0.92)])
        rgb[mask] = red[mask]
    return out


# ---------------------------------------------------------------- từng bảng
def do_map_sprites(w):
    raw = wipe_frame(load("map_sprites.png"))
    keyed = chroma_key(raw)
    centers = [14, 45, 75, 105, 132, 160, 189, 219, 249, 279, 332, 363, 394]
    for (y0, y1), unit in zip(row_bands(keyed[..., 3] > 0, len(UNITS)), UNITS):
        frames = split_row(keyed[y0:y1], 13, centers)
        i = 0
        for anim, n in MAP_FRAMES:
            for k in range(n):
                img = anchor_feet(frames[i], MAP_BOX, 0.86)
                w.save(f"map_{unit}_{anim}", img, k)
                if unit in ENEMY_RECOLOR:
                    w.save(f"map_{unit}_red_{anim}", recolor_red(img), k)
                i += 1
    # Quái vật lấy từ bảng monsters_dungeon
    raw = wipe_frame(load("monsters_dungeon.png"))[:466]
    raw[:, :4] = raw[:4] = 255   # mép ảnh chụp
    keyed = chroma_key(raw, 3, 236)
    bands = row_bands(keyed[..., 3] > 0, 12)
    for unit, row in (("lich", 0), ("skeleton", 8), ("watcher", 10), ("wyrm", 11)):
        y0, y1 = bands[row]
        frames = split_row(keyed[y0:y1], 16 if row in (0, 8) else 15)
        for k in range(4):
            img = anchor_feet(frames[k], MAP_BOX, 0.7 if row != 10 else 0.64)
            for anim in ("idle", "side"):
                w.save(f"map_{unit}_{anim}", img, k)


# Bảng monsters_dungeon: 16 cột cách đều. Mỗi quân: hàng, rồi số cột của idle, 5 khung atk, recover, idle.
MONSTERS = {
    "cultist": (1, [0, 2, 4, 5, 7, 8, 11, 1]),
    "samurai": (2, [0, 4, 5, 6, 9, 8, 10, 1]),
    "halberd": (3, [0, 1, 5, 7, 8, 9, 10, 2]),
    "skeleton": (8, [0, 11, 12, 13, 9, 8, 10, 1]),
    "zombie": (9, [0, 3, 5, 6, 7, 8, 4, 1]),
    "wyrm": (11, [0, 4, 5, 6, 7, 7, 10, 1]),
}
MONSTER_COL = 39.72


def monster_cell(keyed, col):
    """Lấy các mảng có tâm nằm trong một cột của bảng quái vật."""
    lab, comp = components(keyed[..., 3] > 0)
    mid = 23 + MONSTER_COL * col
    keep = [c[5] for c in comp if c[4] > 2 and abs((c[0] + c[2]) / 2 - mid) < MONSTER_COL / 2]
    cut = keyed.copy()
    cut[~np.isin(lab, keep)] = 0
    return cut


def do_monsters(w):
    raw = wipe_frame(load("monsters_dungeon.png"))[:466]
    raw[:, :4] = raw[:4] = 255
    keyed = chroma_key(raw, 3, 236)   # quái vật không có áo trắng nên khoét mạnh tay hơn
    bands = row_bands(keyed[..., 3] > 0, 12)
    clean = chroma_key(bleach_shadow(raw, bands), 3, 236)
    for unit, (row, cols) in MONSTERS.items():
        y0, y1 = bands[row]
        if unit not in ("wyrm", "skeleton"):
            small = [monster_cell(keyed[y0:y1], c) for c in range(4)]   # bản trên bản đồ giữ bóng cũ
        cells = [monster_cell(clean[y0:y1], c) for c in range(16)]
        battle_set(w, unit, [cells[c] for c in cols], STD, 2.4 if unit == "wyrm" else 2.15, False)
        if unit in ("wyrm", "skeleton"):   # do_map_sprites đã cắt bản trên bản đồ
            continue
        for k in range(4):
            for anim in ("idle", "side"):
                w.save(f"map_{unit}_{anim}", anchor_feet(small[k], MAP_BOX, 0.7), k)
    # Người bán hàng rong đứng trong hầm ngục
    y0, y1 = bands[7]
    w.save("tile_merchant", anchor_feet(monster_cell(keyed[y0:y1], 0), (TILE, TILE), 0.45))


# Ô hầm ngục trong monsters_dungeon: tên -> (tung độ tâm hàng, danh sách cột)
DUNGEON = {
    "crypt_floor": (562, [5, 6, 9, 10, 11, 4]),
    "crypt_moss": (562, [7, 8]),
    "lava": (601, [3, 4]),
    "basalt": (601, [0]),
    "basalt_crack": (601, [14, 15]),
    "spire": (640, [0, 1, 11]),
    "column": (678, [1, 2]),
    "brazier": (719, [14, 15]),
    "altar": (757, [0]),
    "rune": (757, [8, 9, 10]),
    "crystal": (757, [11, 12]),
    "coffin": (796, [12, 15]),
    "crypt_chest": (828, [0, 1]),
}


def do_dungeon(w):
    raw = load("monsters_dungeon.png")
    keyed = chroma_key(raw)
    for name, (cy, cols) in DUNGEON.items():
        for col in cols:
            cx = 22 + MONSTER_COL * col
            box = np.s_[cy - 18:min(raw.shape[0], cy + 18), max(0, round(cx - 18)):round(cx + 18)]
            part = keyed[box]
            if part[..., 3].mean() > 0.85:
                solid = raw[box][2:-2, 2:-2] / 255.0
                w.save(f"tile_{name}", resize(np.dstack([solid, np.ones(solid.shape[:2])]), (TILE, TILE)))
                continue
            ys, xs = np.where(part[..., 3] > 0)
            part = part[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
            k = TILE / max(part.shape[:2])
            img = resize(part, (part.shape[1] * k, part.shape[0] * k))
            out = np.zeros((TILE, TILE, 4))
            x0 = (TILE - img.shape[1]) // 2
            out[TILE - img.shape[0]:, x0:x0 + img.shape[1]] = img
            w.save(f"tile_{name}", out)


def bleach_shadow(raw, bands):
    """Bóng xám nhạt tan vào nền: loang từ nền trắng vào vài hàng cuối của mỗi dải rồi tô trắng, trước khi xóa nền."""
    out = raw.copy()
    for y0, y1 in bands:
        part = out[y0:y1]
        lo, spread = part.min(2), part.max(2) - part.min(2)
        soft = (lo >= 142) & (spread < 26)
        soft[:-6] = False
        hit = nd.binary_propagation(soft & (nd.binary_dilation(lo > 236) | (lo > 222)), mask=soft)
        part[hit] = 255
    return out


def drop_shadow(f, dark):
    """Bỏ bóng đổ vẽ sẵn dưới chân (game tự vẽ bóng) và khoảng trắng bị bóng khép kín giữa hai chân."""
    alive = f[..., 3] > 0
    bottom = np.where(alive)[0].max() + 1
    hi, lo = f[..., :3].max(2), f[..., :3].min(2)
    kill = np.zeros(alive.shape, bool)
    if dark:     # bóng xám tím đậm của battle_animations
        flat = alive & (hi - lo < 0.13) & (hi > 0.2) & (hi < 0.5)
        flat[:bottom - 7] = False
        lab, n = nd.label(flat)
        for i in range(1, n + 1):
            part = lab == i
            xs = np.where(part)[1]
            if part.sum() >= 10 and np.ptp(xs) >= 6:
                kill |= part
    out = f.copy()
    pale = alive & (lo > 0.93)
    pale[:bottom - 18] = False
    kill |= nd.binary_propagation(pale & nd.binary_dilation(kill, EIGHT), mask=pale)
    out[kill] = 0
    lab, n = nd.label(out[..., 3] > 0, EIGHT)   # vụn còn sót sát đất
    for i, box in enumerate(nd.find_objects(lab), 1):
        thin = box[0].stop - box[0].start <= 2
        if box[0].start >= bottom - 7 and (thin or (lab == i).sum() < 14):
            out[lab == i] = 0
    return out


def enlarge(f, scale):
    """Phóng nhân vật rồi làm nét: Lanczos, tăng nét hai tầng, đẩy tương phản và độ bão hòa."""
    pre = np.pad(f, ((2, 2), (2, 2), (0, 0)))
    pre[..., :3] *= pre[..., 3:]
    h, w = pre.shape[:2]
    size = (round(w * scale), round(h * scale))
    big = np.dstack([np.asarray(Image.fromarray(pre[..., i].astype(np.float32)).resize(size, Image.Resampling.LANCZOS)) for i in range(4)])
    alpha = np.clip(big[..., 3], 0, 1)
    solid = alpha >= 0.5
    rgb = np.clip(big[..., :3] / np.maximum(alpha, 0.05)[..., None], 0, 1)
    near = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    rgb = rgb[near[0], near[1]]                 # lấp màu ra ngoài mép để tăng nét không kéo nền vào
    for sigma, amount in ((0.68 * scale, 0.85 if scale < 1.6 else 0.6), (2.6 * scale, 0.22)):
        blur = np.dstack([nd.gaussian_filter(rgb[..., i], sigma) for i in range(3)])
        rgb = np.clip(rgb + (rgb - blur) * amount, 0, 1)
    grey = rgb.mean(2, keepdims=True)
    rgb = np.clip((grey + (rgb - grey) * 1.18 - 0.5) * 1.1 + 0.5, 0, 1)
    return np.dstack([rgb, solid.astype(float)])


def ink(images, colors=40):
    """Đưa mọi khung của một nhân vật về chung một bảng màu và viền nét tối 1px quanh thân."""
    pixels = np.concatenate([im[im[..., 3] > 0][:, :3] for im in images])
    pal = Image.fromarray((pixels * 255).astype(np.uint8)[None]).quantize(colors, method=Image.Quantize.MEDIANCUT, kmeans=3)
    out = []
    for im in images:
        flat = Image.fromarray((im[..., :3] * 255).astype(np.uint8)).quantize(palette=pal, dither=Image.Dither.NONE).convert("RGB")
        done = np.dstack([np.asarray(flat) / 255.0, im[..., 3]])
        solid = im[..., 3] > 0
        lab, n = nd.label(solid, EIGHT)
        area = nd.sum(solid, lab, np.arange(1, n + 1))
        for i in np.where(area < 4)[0]:
            done[lab == i + 1] = 0
        body = lab == int(np.argmax(area)) + 1   # chỉ viền thân; tia lửa và mũi tên rời giữ nguyên màu
        rim = body & ~nd.binary_erosion(body)
        done[rim, :3] = np.minimum(done[rim, :3] * 0.42, (0.27, 0.24, 0.32))
        out.append(done)
    return out


def battle_set(w, unit, frames, labels, scale, dark_shadow, box=BATTLE_BOX, change=None):
    """Các khung của một nhân vật -> battle_<unit>_<nhãn>. Điểm neo tính khi còn bóng để cú nhảy giữ độ cao."""
    big, spots = [], []
    for f in frames:
        ys, xs = np.where(f[..., 3] > 0)
        f = f[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        foot = np.where(f[int(len(f) * 0.72):, :, 3] > 0)[1]
        spots.append((np.percentile(foot, 8) + np.percentile(foot, 92)) / 2)
        big.append(enlarge(drop_shadow(f, dark_shadow), scale))
    for i, (img, cx, label) in enumerate(zip(ink(big), spots, labels)):
        out = np.zeros((box[1], box[0], 4))
        x0, y0 = box[0] // 2 - round((cx + 2) * scale), box[1] - img.shape[0] + round(2 * scale)
        ys, xs = np.where(img[..., 3] > 0)
        X, Y = xs + x0, ys + y0
        ok = (X >= 0) & (X < box[0]) & (Y >= 0) & (Y < box[1])
        if (~ok).sum() > 4:
            print(f"  {unit}_{label}: {(~ok).sum()} điểm ảnh nằm ngoài khung")
        out[Y[ok], X[ok]] = img[ys[ok], xs[ok]]
        if change:
            out = change(out, i)
        w.save(f"battle_{unit}_{label}", out)
        if unit in ENEMY_RECOLOR:
            w.save(f"battle_{unit}_red_{label}", recolor_red(out))
    for name, form in ascend.FORMS.items():   # hình dạng sau thăng cấp, cắt lại từ ảnh gốc ở cỡ lớn hơn
        if form["base"] == unit:
            battle_set(w, name, frames, labels, scale * form["grow"], dark_shadow, ascend.BOX,
                       lambda img, i, name=name: ascend.ascend(name, img, ascend.LABELS[i], i))


def do_battle(w):
    for sheet, dark, rows in (
        ("battle_animations.png", True, [("lord", HERO, 1.35), ("dragon", STD, 1.3), ("mage", STD, 1.35), ("archer", STD, 1.35), ("assassin", STD, 1.35), ("cleric", STD, 1.35)]),
        ("battle_animations_2.png", False, [("cavalier", STD, 1.9), ("general", STD, 2.0), ("berserker", STD, 2.0), ("lich", STD, 1.9), ("watcher", STD, 1.8), None]),
    ):
        raw = wipe_frame(load(sheet))
        keyed = chroma_key(raw)
        bands = row_bands(keyed[..., 3] > 0, len(rows))
        if not dark:
            keyed = chroma_key(bleach_shadow(raw, bands), 4, 240)
        for (y0, y1), row in zip(bands, rows):
            if not row:
                continue
            unit, labels, scale = row
            if unit == "cleric":   # tóc và áo trắng: chỉ khoét khe thật rộng
                keyed[y0:y1] = chroma_key(raw[y0:y1], hole=45)
            battle_set(w, unit, split_row(keyed[y0:y1], 8), labels, scale, dark)


def do_promoted_maps(w):
    for name, form in ascend.FORMS.items():
        for f in sorted(OUT.glob(f"map_{form['base']}_*.png"), key=natural):
            _, _, anim, i = f.stem.split("_") if f.stem.count("_") == 3 else (None,) * 4   # bỏ qua bản đỏ của địch
            if anim:
                w.save(f"map_{name}_{anim}", ascend.ascend_map(name, np.asarray(Image.open(f)) / 255.0), int(i))


def do_effects(w):
    raw = load("effects_ui.png")
    soft = unblend_white(raw)
    xs = [41, 75, 110, 143.5, 178, 212, 246, 280.5, 314.5]
    ys = [12, 47, 81, 115, 149, 182.5, 215.5, 249.5]
    for r, name in enumerate(EFFECTS):
        for x in xs:
            x0, y0 = round(x - 16), max(0, round(ys[r] - 16))
            w.save(f"fx_{name}", resize(soft[y0:y0 + 32, x0:x0 + 32], (32, 32), hard=False))


def do_portraits(w):
    raw = wipe_frame(load("portraits_backgrounds.png"))
    _, comp = components(raw.min(2) < 225)
    cards = sorted((c for c in comp if c[4] > 1500), key=lambda c: (round(c[1] / 20), c[0]))
    faces = [c for c in cards if c[2] - c[0] < 75]
    views = [c for c in cards if c[2] - c[0] >= 75]
    if len(faces) != len(PORTRAITS) or len(views) != len(SCENES):
        raise SystemExit(f"Bảng chân dung: {len(faces)} mặt, {len(views)} cảnh")
    solid = np.dstack([raw / 255.0, np.ones(raw.shape[:2])])
    for name, c in zip(PORTRAITS, faces):   # bỏ khung vàng của ảnh gốc, game tự vẽ khung
        x0, y0 = c[0] + 5, c[1] + 5
        w.save(f"face_{name}", resize(solid[y0:y0 + 49, x0:x0 + 49], (48, 48)))
    for name, c in zip(SCENES, views):
        part = solid[c[1] + 2:c[3] - 2, c[0] + 2:c[2] - 2]
        w.save(f"scene_{name}", resize(part, (240, 184)))
    ui = load("inventory_ui.png")           # chân dung Accor nằm trong ảnh mẫu giao diện
    solid = np.dstack([ui / 255.0, np.ones(ui.shape[:2])])
    w.save("face_accor", resize(solid[66:181, 50:165], (48, 48)))


# ---------------------------------------------------------------- đóng gói atlas + manifest
def natural(path):
    stem, _, i = path.stem.rpartition("_")
    return stem, int(i)


def pack(width=1024):
    files = sorted(OUT.glob("*.png"), key=natural)
    images, trims = {}, {}
    for f in files:
        im = Image.open(f).convert("RGBA")
        if f.stem.startswith("battle_"):   # bỏ phần trống quanh nhân vật, ghi lại chỗ đặt trong khung gốc
            x0, y0, x1, y1 = im.getbbox()
            trims[f] = {"ox": x0, "oy": y0, "fw": im.width, "fh": im.height}
            im = im.crop((x0, y0, x1, y1))
        images[f] = im
    # Xếp kệ: ảnh cao trước, trái sang phải
    x = y = shelf = 0
    spots = {}
    for f in sorted(files, key=lambda f: (-images[f].height, natural(f))):
        im = images[f]
        if x + im.width > width:
            x, y, shelf = 0, y + shelf + 1, 0
        spots[f] = (x, y)
        x, shelf = x + im.width + 1, max(shelf, im.height)
    atlas = Image.new("RGBA", (width, y + shelf))
    sprites, groups = {}, {}
    for f in files:
        im, (px, py) = images[f], spots[f]
        atlas.paste(im, (px, py))
        sprites[f.stem] = {"path": f"assets/sliced/{f.name}", "x": px, "y": py, "w": im.width, "h": im.height, **trims.get(f, {})}
        groups.setdefault(natural(f)[0], []).append(f.stem)
    atlas.save(ROOT / "assets/atlas.png")
    head = {"atlas": "assets/atlas.png", "pivot": "bottom-center", "groups": groups}
    text = json.dumps(head, ensure_ascii=False, indent=1)[:-2] + ',\n "sprites": {\n'
    text += ",\n".join(f"  {json.dumps(k)}: {json.dumps(v)}" for k, v in sprites.items()) + "\n }\n}\n"
    (ROOT / "assets/manifest.json").write_text(text, encoding="utf-8")
    print(f"{len(files)} ảnh, {len(groups)} nhóm, atlas {atlas.size[0]}x{atlas.size[1]}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--pack-only", action="store_true", help="không cắt lại, chỉ đóng gói assets/sliced/")
    if not ap.parse_args().pack_only:
        shutil.rmtree(OUT, ignore_errors=True)
        OUT.mkdir(parents=True)
        w = Writer()
        slice_grid(w, "map_tileset.png", TILES, "tile", TILE)
        slice_grid(w, "item_icons.png", ICONS, "icon", ICON)
        do_map_sprites(w)
        do_battle(w)
        do_monsters(w)
        do_promoted_maps(w)
        do_dungeon(w)
        do_effects(w)
        do_portraits(w)
    pack()


if __name__ == "__main__":
    main()
