// Vẽ nền bản đồ thế giới bằng nhiễu: biển, bờ cát, đồng cỏ phía nam, đầm lầy phía đông, đất chết phía bắc.
import { NODES, DECOR, PAGES } from '../data/worldmap.js';

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(n => (n + 0.5) / 16);
const RAMPS = {
  sea: ['#123a7a', '#1a4f9a', '#2466b4', '#3a86cc', '#7cc4e8'],
  sand: ['#b89a5a', '#d2b672', '#e6d08e'],
  grass: ['#2f6e2e', '#3f8a38', '#55a244', '#74b852'],
  swamp: ['#24483e', '#2f5a48', '#3f6e50', '#567f56'],
  waste: ['#3a3444', '#4c4454', '#625866', '#7a6e78'],
};
const rgb = Object.fromEntries(Object.entries(RAMPS).map(([k, v]) => [k, v.map(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)))]));
const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const smooth = t => t * t * (3 - 2 * t);
function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j), mix = (a, b, k) => a + (b - a) * k;
  return mix(mix(hash(i, j), hash(i + 1, j), u), mix(hash(i, j + 1), hash(i + 1, j + 1), u), v);
}
const fbm = (x, y) => noise(x, y) * 0.55 + noise(x * 2.1 + 9, y * 2.1) * 0.3 + noise(x * 4.3, y * 4.3 + 5) * 0.15;

/** Độ cao: < 0 là biển. Bờ tây và đông nam lõm vào, sông Lam cắt ngang qua thành. */
function height(x, y) {
  const wob = (fbm(x / 34, y / 34) - 0.5) * 46;
  return Math.min(x - 4 + wob * 0.5, 232 - x + wob * 0.6, 262 - y - Math.max(0, x - 150) * 0.75 + wob, y - 12 + wob * 0.4) / 14;
}
const river = (x, y) => Math.abs(y - (158 + Math.sin(x / 17) * 6 + Math.sin(x / 7) * 1.5)) < 2.6 && x < 122;
const pond = (x, y) => Math.hypot((x - 184) / 30, (y - 112) / 20) + (fbm(x / 9, y / 9) - 0.5) * 1.5 < 0.62;

// Công trình các thời đại sau, vẽ bằng mã: [màu, x, y, rộng, cao]
const lit = (x, y, w, h, col, off, n) => Array.from({ length: Math.floor(w / 4) * Math.floor(h / 5) }, (_, i) => [hash(i + n, x * 7 + y) > 0.4 ? col : off, x + 2 + i % Math.floor(w / 4) * 4, y + 3 + Math.floor(i / Math.floor(w / 4)) * 5, 2, 2]);
const tower = (x, y, w, h, body, edge, col, off, n) => [['#0a0c18', x - 1, y - 1, w + 2, h + 2], [body, x, y, w, h], [edge, x, y, 1, h], [edge, x, y, w, 1], ...lit(x, y, w, h, col, off, n)];
const disc = (cx, cy, rx, ry, col) => Array.from({ length: ry * 2 + 1 }, (_, i) => { const w = Math.round(rx * Math.sqrt(1 - ((i - ry) / (ry + 0.5)) ** 2)); return [col, cx - w, cy + i - ry, w * 2, 1]; });
const BUILD = {
  castle: [['#2a2030', 0, 8, 28, 20], ['#c8a878', 1, 12, 26, 15], ['#a88458', 1, 22, 26, 5], ['#e8d0a0', 2, 4, 6, 22], ['#e8d0a0', 20, 4, 6, 22], ['#b03a30', 1, 0, 8, 5], ['#b03a30', 19, 0, 8, 5], ['#e8604a', 3, 0, 3, 2], ['#e8604a', 21, 0, 3, 2], ['#3a2418', 11, 18, 6, 9], ['#ffd860', 13, 8, 2, 3]],
  ship: [['#3a2010', 2, 20, 30, 5], ['#7a4a24', 4, 18, 26, 5], ['#a8703a', 4, 18, 26, 1], ['#54331a', 11, 2, 1, 17], ['#54331a', 22, 5, 1, 14], ['#c83a30', 6, 3, 11, 9], ['#e8604a', 6, 3, 11, 2], ['#c83a30', 18, 6, 9, 8], ['#dff2ff', 1, 25, 32, 1]],
  city: [...tower(2, 12, 11, 22, '#4a5068', '#6a7290', '#ffd070', '#2a2e40', 1), ...tower(14, 2, 11, 32, '#565c78', '#7a84a4', '#ffd070', '#2e3246', 5), ...tower(27, 16, 12, 18, '#484c62', '#68708c', '#ffd070', '#282c3c', 9)],
  bunker: [['#14161f', 0, 10, 38, 17], ['#5a604a', 1, 12, 36, 14], ['#7a8264', 1, 12, 36, 2], ['#14161f', 14, 17, 9, 9], ['#e8c040', 14, 17, 9, 1], ['#3e4434', 5, 4, 9, 8], ['#8a946e', 5, 4, 9, 1], ['#c8d0e0', 30, 0, 1, 12], ['#ff4a4a', 30, 0, 2, 2]],
  neon: [...tower(1, 16, 11, 24, '#1c1a3a', '#5a4ab0', '#3ae8ff', '#2a2658', 2), ...tower(14, 0, 12, 40, '#221c48', '#ff3aa8', '#ff8ad0', '#2e2660', 7), ...tower(28, 10, 11, 30, '#1c1a3a', '#3ae8ff', '#5affa0', '#2a2658', 4)],
  factory: [['#14101a', 0, 14, 42, 21], ['#5a4038', 1, 16, 40, 18], ['#8a6048', 1, 16, 40, 2], ['#3a2a2a', 5, 0, 6, 16], ['#3a2a2a', 16, 4, 6, 12], ['#ff8a3a', 5, 0, 6, 2], ['#ff8a3a', 16, 4, 6, 2], ...lit(4, 20, 34, 12, '#ffb04a', '#2a1a1a', 3)],
  core: [['#0c0a1e', 6, 2, 30, 44], ...disc(21, 20, 16, 16, '#2a1a60'), ...disc(21, 20, 11, 11, '#7a3ae0'), ...disc(21, 20, 6, 6, '#ff8ae0'), ...disc(21, 20, 2, 2, '#ffffff'), ['#5a4ab0', 6, 38, 30, 2], ['#3ae8ff', 9, 42, 24, 1]],
  ruin: [['#0e0c14', 0, 14, 40, 17], ['#4a4650', 2, 8, 10, 22], ['#4a4650', 16, 16, 8, 14], ['#3e3a46', 27, 2, 9, 28], ['#6a6672', 2, 8, 3, 2], ['#6a6672', 27, 2, 4, 2], ['#ff7a2a', 13, 25, 3, 5], ['#ffd860', 14, 27, 1, 3], ['#ff7a2a', 24, 23, 3, 7], ['#5a5664', 11, 27, 18, 3]],
  moon: [...disc(22, 20, 21, 20, '#8d88a0'), ...disc(24, 18, 17, 16, '#b8b2cc'), ...disc(16, 13, 4, 3, '#756f8a'), ...disc(29, 24, 5, 4, '#756f8a'), ...disc(20, 29, 3, 2, '#756f8a'), ['#241a3c', 31, 4, 2, 14], ['#241a3c', 29, 14, 2, 10]],
  saucer: [...disc(30, 22, 30, 7, '#1c1430'), ...disc(30, 20, 28, 6, '#5a4290'), ...disc(30, 18, 24, 4, '#7a5cc0'), ...disc(30, 11, 12, 9, '#3a2a5e'), ...disc(30, 9, 8, 6, '#7affd0'), ...[6, 16, 28, 40, 50].map(x => ['#e08aff', x, 21, 3, 2])],
};
const place = (assets, g, name, x, y) => { if (BUILD[name]) for (const [c, a, b, w, h] of BUILD[name]) { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); } else assets.draw(g, name, x, y); };
export const isBuilt = name => name in BUILD;

export function paintWorld(assets, page = 0) {
  const { start, tone, extra = [], night } = PAGES[page], nodes = Object.values(NODES).filter(n => (n.page || 0) === page);
  const c = document.createElement('canvas');
  c.width = 240; c.height = 240;
  const g = c.getContext('2d'), img = g.createImageData(240, 240);
  for (let y = 0; y < 240; y++) for (let x = 0; x < 240; x++) {
    const h = height(x, y), n = fbm(x / 13, y / 13), d = BAYER[(y & 3) * 4 + (x & 3)] - 0.5;
    let ramp, v;
    if (h < 0) { ramp = 'sea'; v = 1 + Math.max(-1, h * 0.35) + n * 0.8 + (h > -0.16 ? 9 : h > -0.6 ? 1.4 : 0); }
    else if (h < 0.28) { ramp = 'sand'; v = 0.6 + n * 1.6; }
    else {
      const north = (104 - y) / 26 + (n - 0.5) * 1.6 + (x - 120) * -0.004, bog = 1.25 - Math.hypot((x - 184) / 46, (y - 118) / 34) + (n - 0.5) * 0.8;
      ramp = north + d * 0.7 > 0.5 ? 'waste' : bog + d * 0.5 > 0.35 ? 'swamp' : 'grass';
      v = n * 4.2 - 0.6;
      if (river(x, y) || (ramp === 'swamp' && pond(x, y))) { v = ramp === 'swamp' ? 1.2 + n : 3 + (n - 0.5); ramp = 'sea'; }
    }
    const list = rgb[ramp], k = Math.max(0, Math.min(list.length - 1, Math.floor(v + d + 0.5)));
    img.data.set([...list[k], 255], (y * 240 + x) * 4);
  }
  g.putImageData(img, 0, 0);
  const clear = page ? DECOR.filter(([n, x, y]) => !(page > 1 && /house|pine/.test(n)) && !nodes.some(p => Math.abs(p.x - x - 8) < 26 && Math.abs(p.y - y - 20) < 22)) : DECOR;
  for (const [name, x, y] of [...clear].sort((a, b) => a[2] - b[2])) assets.draw(g, name, x, y);
  if (tone) { g.fillStyle = tone; g.fillRect(0, 0, 240, 240); }
  for (const [name, x, y] of extra) { g.globalAlpha = 0.8; place(assets, g, name, x, y); g.globalAlpha = 1; }
  if (night) for (let i = 0; i < 46; i++) { g.fillStyle = i % 4 ? 'rgba(200,220,255,.5)' : '#ffffff'; g.fillRect(Math.floor(hash(i, 3) * 240), 24 + Math.floor(hash(i, 8) * 208), 1, 1); }
  for (const p of [start, ...nodes]) {
    g.fillStyle = 'rgba(10,14,30,.28)'; g.fillRect(p.x - 26, p.y - 2, 52, 4);
    for (const [name, dx, dy] of p.art) place(assets, g, name, p.x + dx, p.y + dy);
  }
  return c;
}

/** Cụm sương: elip mềm, chấm lưới cho ra chất pixel. */
export function paintPuff(w = 88, h = 52) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d'), img = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const r = Math.hypot((x - w / 2) / (w / 2), (y - h / 2) / (h / 2)), v = (1 - r) * 1.7 + (fbm(x / 11, y / 9) - 0.5) * 0.9;
    const level = Math.floor(v * 3 + BAYER[(y & 3) * 4 + (x & 3)]);
    if (level > 0) img.data.set([...[[150, 164, 190], [184, 196, 216], [214, 222, 236]][Math.min(2, level - 1)], [120, 170, 205][Math.min(2, level - 1)]], (y * w + x) * 4);
  }
  g.putImageData(img, 0, 0);
  return c;
}

/** Mọi điểm trên đường từ chỗ trước tới màn `id`, cách nhau 1 điểm ảnh. */
export function route(id) {
  const ids = Object.keys(NODES), i = ids.indexOf(id), to = NODES[id], prev = NODES[ids[i - 1]], from = prev && (prev.page || 0) === (to.page || 0) ? prev : PAGES[to.page || 0].start;
  const stops = [[from.x, from.y], ...to.path, [to.x, to.y]], out = [];
  for (let s = 1; s < stops.length; s++) {
    const [ax, ay] = stops[s - 1], [bx, by] = stops[s], n = Math.ceil(Math.hypot(bx - ax, by - ay));
    for (let k = 0; k < n; k++) out.push({ x: ax + (bx - ax) * k / n, y: ay + (by - ay) * k / n });
  }
  out.push({ x: to.x, y: to.y });
  return out;
}
