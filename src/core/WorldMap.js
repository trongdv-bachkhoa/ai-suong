// Vẽ nền bản đồ thế giới bằng nhiễu: biển, bờ cát, đồng cỏ phía nam, đầm lầy phía đông, đất chết phía bắc.
import { START, NODES, DECOR } from '../data/worldmap.js';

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

export function paintWorld(assets) {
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
  for (const [name, x, y] of [...DECOR].sort((a, b) => a[2] - b[2])) assets.draw(g, name, x, y);
  for (const p of [START, ...Object.values(NODES)]) {
    g.fillStyle = 'rgba(10,14,30,.28)'; g.fillRect(p.x - 26, p.y - 2, 52, 4);
    for (const [name, dx, dy] of p.art) assets.draw(g, name, p.x + dx, p.y + dy);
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
  const ids = Object.keys(NODES), i = ids.indexOf(id), from = i > 0 ? NODES[ids[i - 1]] : START, to = NODES[id];
  const stops = [[from.x, from.y], ...to.path, [to.x, to.y]], out = [];
  for (let s = 1; s < stops.length; s++) {
    const [ax, ay] = stops[s - 1], [bx, by] = stops[s], n = Math.ceil(Math.hypot(bx - ax, by - ay));
    for (let k = 0; k < n; k++) out.push({ x: ax + (bx - ax) * k / n, y: ay + (by - ay) * k / n });
  }
  out.push({ x: to.x, y: to.y });
  return out;
}
