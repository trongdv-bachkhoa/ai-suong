// Vẽ thiên hạ 240x209: đất theo loại, màu cờ phủ theo chủ, biên giới, thành trì theo thời đại.
import { rgb, BAYER } from './WorldMap.js';
import { fbm, hash } from './Noise.js';
import { landAt, MAP_W, MAP_H } from './Realm.js';
import { COLORS, NATIONS, MINE, FREE } from '../data/realm.js';
import { STYLE, pen } from './TownArt.js';

const STONE = { ...STYLE[2], a: '#c8c0ac', b: '#8a8272', r: '#4a76c0', s: '#2e4c86', line: '#241c20', lamp: '#ffd878' };
const styleOf = age => (age === 1 ? STONE : STYLE[age]);
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));

/** Phần không đổi suốt ván: mỗi điểm thuộc vùng nào và màu đất gốc. */
export function survey(realm) {
  const at = new Int8Array(MAP_W * MAP_H), base = new Uint8ClampedArray(MAP_W * MAP_H * 3), o = realm.seed % 997;
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) at[y * MAP_W + x] = landAt(realm, x, y);
  const sea = (x, y) => x < 0 || y < 0 || x >= MAP_W || y >= MAP_H || at[y * MAP_W + x] < 0;
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
    const i = y * MAP_W + x, n = fbm(x / 12 + o, y / 12), d = BAYER[(y & 3) * 4 + (x & 3)] - 0.5;
    let ramp, v;
    if (at[i] < 0) {
      const near = [1, 3, 6].findIndex(r => !sea(x + r, y) || !sea(x - r, y) || !sea(x, y + r) || !sea(x, y - r));
      ramp = 'sea'; v = near === 0 ? 4 : near === 1 ? 2.6 + n * 0.6 : near === 2 ? 1.6 + n * 0.8 : 0.2 + n * 1.6;
    } else if (sea(x + 2, y) || sea(x - 2, y) || sea(x, y + 2) || sea(x, y - 2)) { ramp = 'sand'; v = n * 2.4; } else { ramp = realm.lands[at[i]].kind; v = n * 4.6 - 0.8; }
    const list = rgb[ramp], k = Math.max(0, Math.min(list.length - 1, Math.floor(v + d + 0.5)));
    base.set(list[k], i * 3);
  }
  const props = [];   // cây, núi rải trong đất
  for (let k = 0; k < 170; k++) {
    const x = Math.floor(hash(k, o) * MAP_W), y = Math.floor(hash(k, o + 5) * MAP_H), l = at[y * MAP_W + x];
    if (l < 0 || sea(x - 6, y) || sea(x + 6, y) || realm.lands.some(p => Math.abs(p.x - x) < 21 && y > p.y - 25 && y < p.y + 16) || props.some(p => Math.abs(p[0] - x) < 9 && Math.abs(p[1] - y) < 7)) continue;
    props.push([x, y, realm.lands[l].kind, hash(k, 3)]);
  }
  return { at, base, props: props.sort((a, b) => a[1] - b[1]) };
}
function prop(g, x, y, kind, r) {
  const box = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); };
  g.fillStyle = 'rgba(10,14,24,.25)'; g.fillRect(x - 4, y, 9, 2);
  if (kind === 'waste' || (kind === 'snow' && r < 0.4) || (kind === 'sand' && r < 0.4)) {
    const [a, b, c] = kind === 'snow' ? ['#ffffff', '#a8b8d8', '#5a6a90'] : kind === 'sand' ? ['#ffe8b0', '#d8b070', '#8a6638'] : ['#9a90a4', '#6a6076', '#2e2838'];
    for (let j = 0; j < 8; j++) { box(c, -j, j - 8, j * 2 + 1, 1); box(a, -j + 1, j - 8, Math.max(0, j - 1), 1); box(b, 0, j - 8, Math.max(0, j), 1); }
    return;
  }
  if (kind === 'sand') { box('#2e5a34', 0, -8, 3, 8); box('#5a9a50', 0, -8, 1, 8); box('#2e5a34', -3, -6, 3, 2); box('#2e5a34', 3, -5, 3, 2); box('#2e5a34', 5, -8, 2, 4); return; }
  if (kind === 'swamp') { box('#1a3a30', -4, -7, 9, 5); box('#4a8a5e', -3, -8, 6, 3); box('#3a2a20', 0, -3, 2, 3); return; }
  const [d, m, l] = kind === 'snow' ? ['#3a5a70', '#6a90a8', '#ffffff'] : ['#1c4a22', '#38803a', '#7ac060'];
  for (let j = 0; j < 9; j++) { const w = Math.floor(j / 3) + (j % 3) + 1; box(d, -w, j - 10, w * 2 + 1, 1); if (w > 1) box(j % 3 ? m : l, -w + 1, j - 10, w, 1); }
  box('#4a2c1a', 0, -1, 1, 2);
}
/** Vẽ lại đất khi một vùng đổi chủ. flash: { land, k } làm vùng đó sáng lên. */
export function paintRealm(cv, realm, { at, base, props }) {
  const g = cv.getContext('2d'), img = g.createImageData(MAP_W, MAP_H), px = img.data, tint = realm.lands.map(l => hex(COLORS[l.owner]));
  const own = i => (at[i] < 0 ? null : realm.lands[at[i]].owner);
  for (let y = 0; y < MAP_H; y++) for (let x = 0; x < MAP_W; x++) {
    const i = y * MAP_W + x, l = at[i];
    let c = [base[i * 3], base[i * 3 + 1], base[i * 3 + 2]];
    if (l >= 0) {
      const o = own(i), t = tint[l], around = r => [x + r < MAP_W ? i + r : i, x >= r ? i - r : i, y + r < MAP_H ? i + r * MAP_W : i, y >= r ? i - r * MAP_W : i];
      const other = around(1).some(j => at[j] >= 0 && own(j) !== o), rim = around(3).some(j => own(j) !== o), seam = around(1).some(j => at[j] >= 0 && at[j] !== l);
      const k = other ? 0 : rim ? 0.72 : o === FREE ? 0.12 : (x + y) % 6 === 0 ? 0.48 : 0.3;
      c = c.map((v, q) => v * (1 - k) + t[q] * k);
      if (other) c = [16, 16, 32]; else if (seam && (x + y) % 3) c = c.map(v => v * 0.55);
    }
    px[i * 4] = c[0]; px[i * 4 + 1] = c[1]; px[i * 4 + 2] = c[2]; px[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  for (const [a, b] of realm.ferry) { const p = realm.lands[a], q = realm.lands[b], n = Math.hypot(p.x - q.x, p.y - q.y) / 6; g.fillStyle = '#e8f4ff'; for (let i = 1; i < n; i++) g.fillRect(Math.round(p.x + (q.x - p.x) * i / n), Math.round(p.y + (q.y - p.y) * i / n), 3, 1); }
  for (const p of props) prop(g, ...p);
  for (const l of [...realm.lands].sort((a, b) => a.y - b.y)) city(g, l, realm.era);
}
/** Thành của một vùng, gốc (l.x, l.y) là giữa chân thành. */
function city(g, l, era) {
  const age = l.owner === MINE ? era : l.owner === FREE ? 1 : NATIONS[l.owner].age, st = styleOf(age), p = pen(g, l.x, l.y, l.owner === FREE ? { ...st, r: '#a07a4a', s: '#6a4c2c' } : age === 1 ? { ...st, r: COLORS[l.owner], s: '#3a2230' } : st, age === 1 ? 2 : age);
  p.rect(-17, -2, 34, 3, 'rgba(10,12,24,.35)');
  if (l.cap) {
    p.block(-15, 0, 9, 13); p.roof(-15, 13, 9, 7); p.block(6, 0, 9, 13); p.roof(6, 13, 9, 7);
    p.block(-7, 0, 14, 17); p.roof(-7, 17, 14, 10); p.door(0, 5, 7);
  } else if (l.owner === FREE) { p.block(-12, 0, 9, 6, false); p.roof(-12, 6, 9, 6); p.block(2, 1, 9, 6, false); p.roof(2, 7, 9, 6); p.door(-7, 3, 4); } else { p.block(-4, 0, 11, 11); p.roof(-4, 11, 11, 8); p.block(-13, 0, 9, 7, false); p.roof(-13, 7, 9, 6); p.door(2, 4, 5); }
  if (l.market) for (let i = 0; i < l.market; i++) { const x = 9 + (l.cap ? 7 : 0) + i * 5; p.rect(x, 0, 4, 3, '#7a4a28'); p.rect(x - 1, 3, 6, 2, ['#ff6a5a', '#ffd860', '#6ad0ff'][i]); }
  if (l.wall) { p.rect(-17, -3, 34, l.wall + 3, st.line); p.rect(-16, -2, 32, l.wall + 1, '#b0a890'); for (let i = 0; i < 8; i++) p.rect(-16 + i * 4 + 1, l.wall - 1, 2, 2, '#e0d8c0'); p.rect(-2, -2, 4, l.wall + 1, '#4a3020'); }
}
/** Cờ bay trên thành, vẽ mỗi khung hình. */
export function banner(ctx, x, y, col, tick, tall = 12) {
  ctx.fillStyle = '#1a1420'; ctx.fillRect(x, y - tall, 1, tall);
  for (let i = 0; i < 9; i++) { const dy = Math.round(Math.sin(tick / 7 + i * 0.7) * 1.1); ctx.fillStyle = '#1a1420'; ctx.fillRect(x + 1 + i, y - tall + dy - 1, 1, 8); ctx.fillStyle = col; ctx.fillRect(x + 1 + i, y - tall + dy, 1, 6); if (!i || i === 4) { ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x + 1 + i, y - tall + dy, 1, 6); } }
}
