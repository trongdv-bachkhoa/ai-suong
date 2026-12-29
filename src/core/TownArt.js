// Vẽ kinh thành 240x196 bằng mã. Mỗi công trình có dáng riêng, lớn theo tầng, đổi kiểu theo thời đại 2..5.
import { TOWN_IDS } from '../data/town.js';

export const PLOTS = { wall: [34, 122], arena: [206, 122], forge: [34, 184], stable: [92, 188], school: [150, 188], market: [207, 184] };
const PALACE = [120, 126];
// thân sáng, thân tối, mái sáng, mái tối, viền, đèn
export const STYLE = {
  2: { a: '#ecd6a8', b: '#b8925c', r: '#d85a44', s: '#8e2f2c', line: '#4a2c20', lamp: '#ffdf80', sky: ['#5aa8e0', '#c8ecf8', '#ffe8c0'], land: ['#7ab85a', '#5a9a48', '#4a8440'], road: '#d8c090' },
  3: { a: '#aab4cc', b: '#6a7490', r: '#5c84a8', s: '#34506e', line: '#20242e', lamp: '#ffd070', sky: ['#38406a', '#a06a78', '#f0a870'], land: ['#5a6470', '#4a525e', '#3e4550'], road: '#8a90a0' },
  4: { a: '#4a3e86', b: '#2a2454', r: '#ff4ab4', s: '#8a2470', line: '#0c0a1c', lamp: '#50f6e8', sky: ['#0a0820', '#2a1650', '#6a2a80'], land: ['#1e1a3c', '#18142f', '#120f26'], road: '#3a3470' },
  5: { a: '#f0eaff', b: '#a89ad8', r: '#ffd070', s: '#c08a3c', line: '#2a1c50', lamp: '#8affe0', sky: ['#05030f', '#1c0f3c', '#3c2468'], land: ['#6a5aa0', '#544884', '#42386c'], road: '#c8bcf0' },
};
const rnd = i => { const v = Math.sin(i * 127.1 + 31.7) * 43758.5; return v - Math.floor(v); };

/** Bút vẽ quanh gốc (x, y) là giữa cạnh dưới của công trình; y hướng lên. */
export function pen(g, X, Y, st, e) {
  const p = {
    e, st,
    rect(x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(X + x), Math.round(Y - y - h), Math.round(w), Math.round(h)); },
    /** Khối nhà: viền, mặt sáng, cạnh tối, cửa sổ sáng đèn. */
    block(x, y, w, h, win = true, a = st.a, b = st.b) {
      p.rect(x - 1, y, w + 2, h + 1, st.line); p.rect(x, y, w, h, a); p.rect(x + w * 0.68, y, w - w * 0.68, h, b); p.rect(x, y + h - 1, w, 1, '#ffffff');
      if (e === 5) p.rect(x, y + h * 0.5, w, 1, st.r);
      if (win) for (let j = 4; j < h - 3; j += 6) for (let i = 2; i < w - 2; i += 5) p.rect(x + i, y + j, 2, 3, rnd(i * 7 + j * 3 + x) > 0.25 ? st.lamp : st.line);
    },
    /** Mái theo thời: ngói nhọn, mái phẳng có ăng ten, mái neon, vòm vàng. */
    roof(x, y, w, h, c = st.r, d = st.s) {
      if (e === 3) { p.rect(x - 2, y, w + 4, 3, st.line); p.rect(x - 1, y + 1, w + 2, 2, c); p.rect(x + w * 0.7, y + 3, 1, h, st.line); p.rect(x + w * 0.7 - 1, y + h + 2, 3, 2, '#ff5a4a'); return; }
      if (e === 4) { p.rect(x - 2, y, w + 4, 3, st.line); p.rect(x - 1, y + 1, w + 2, 1, c); for (let i = 0; i < 3; i++) p.rect(x + w / 2 - w * 0.3 + i * 2, y + 3 + i * h / 3, w * 0.6 - i * 4, h / 3 - 1, i % 2 ? st.lamp : d); return; }
      for (let j = 0; j < h; j++) { const k = e === 5 ? Math.sqrt(1 - (j / h) ** 2) : 1 - j / h, r = (w / 2 + 3) * k; p.rect(x + w / 2 - r - 1, y + j, r * 2 + 2, 1, st.line); p.rect(x + w / 2 - r, y + j, r * 2, 1, c); p.rect(x + w / 2 + r * 0.3, y + j, r * 0.7, 1, d); }
      p.rect(x + w / 2, y + h, 1, 4, st.line);
    },
    door(x, w = 6, h = 8) { p.rect(x - w / 2 - 1, 0, w + 2, h + 1, st.line); p.rect(x - w / 2, 0, w, h, e === 2 ? '#6a3a20' : e === 4 ? st.lamp : st.b); },
    flag(x, y, h, c) { p.rect(x, y, 1, h, st.line); p.rect(x + 1, y + h - 5, 7, 5, c); p.rect(x + 1, y + h - 5, 7, 1, st.line); },
  };
  return p;
}
const DRAW = {
  forge(p, n) {
    p.block(-20, 0, 26 + n * 2, 12 + n * 4); p.roof(-20, 12 + n * 4, 26 + n * 2, 9); p.door(-9);
    for (let i = 0; i < n; i++) { p.block(10 + i * 8 - n * 2, 0, 6, 22 + n * 5 - i * 5, false, p.st.b, p.st.line); p.rect(10 + i * 8 - n * 2, 21 + n * 5 - i * 5, 6, 2, '#ff8a3a'); }
    p.rect(-17, 2, 5, 6, '#ff7a2a'); p.rect(-16, 2, 3, 4, '#ffe070');
  },
  wall(p, n) {
    const h = 10 + n * 4;
    p.block(-27, 0, 54, h, false); for (let i = 0; i < 9; i++) p.rect(-27 + i * 6, h, 3, 3, p.st.a);
    for (const x of [-30, 22]) { p.block(x, 0, 9, h + 6 + n * 3); p.roof(x, h + 6 + n * 3, 9, 6 + n); }
    p.door(0, 10, h - 3); if (n > 1) p.flag(-1, h, 14, p.st.r); if (n > 2) { p.block(-6, h, 12, 12); p.roof(-6, h + 12, 12, 8); }
  },
  arena(p, n) {
    const w = 38 + n * 4, h = 9 + n * 4;
    for (let k = 0; k < n; k++) { const s = w - k * 6; p.block(-s / 2, k * 8, s, h - 4, false); for (let i = 3; i < s - 4; i += 7) { p.rect(-s / 2 + i, k * 8 + 1, 4, h - 9 + 2, p.st.line); p.rect(-s / 2 + i + 1, k * 8 + 1, 2, h - 9, p.st.lamp); } }
    const top = (n - 1) * 8 + h - 4; for (const x of [-w / 2 + n * 3, 0, w / 2 - n * 3 - 6]) p.flag(x, top, 11, x ? p.st.r : p.st.lamp);
  },
  stable(p, n) {
    p.block(-22, 0, 18 + n * 2, 11 + n * 3, false); p.roof(-22, 11 + n * 3, 18 + n * 2, 10); p.door(-13 + n, 9, 9);
    for (let i = 0; i < 5; i++) { p.rect(2 + i * 6, 0, 2, 8, p.st.line); } p.rect(2, 5, 25, 2, p.st.r);
    const trees = [[10, 13], [22, 10], [16, 19]]; for (let i = 0; i < n; i++) { const [x, y] = trees[i]; p.rect(x, 0, 2, y, p.st.line); p.rect(x - 5, y - 2, 12, 7, p.e === 4 ? '#1a8a8a' : p.e === 5 ? '#9a6ae0' : '#3a7a3a'); p.rect(x - 3, y + 3, 8, 5, p.e === 4 ? '#50f6e8' : p.e === 5 ? '#d0a0ff' : '#5aa848'); }
  },
  school(p, n) {
    const h = 13 + n * 4;
    p.block(-24, 0, 48, h); p.block(-8, 0, 16, h + 5 + n * 5); p.roof(-8, h + 5 + n * 5, 16, 9 + n); p.door(0, 6, 9);
    for (let i = 0; i < 4; i++) p.rect(-22 + i * 5 + (i > 1 ? 24 : 0), 0, 2, h, '#ffffff'); if (n > 1) for (const x of [-24, 15]) p.roof(x, h, 9, 7); if (n > 2) p.flag(-1, h + 29 + n, 10, p.st.lamp);
  },
  market(p, n) {
    for (let i = 0; i < n + 1; i++) {
      const x = -25 + i * 13, c = ['#e85a5a', '#5aa8e8', '#ffc850', '#7ad07a'][i];
      p.rect(x, 0, 1, 12, p.st.line); p.rect(x + 10, 0, 1, 12, p.st.line); p.rect(x + 1, 0, 9, 5, '#8a5a30'); for (let k = 0; k < 3; k++) p.rect(x + 1 + k * 3, 5, 3, 2, ['#ff8a4a', '#ffe070', '#a8e060'][(k + i) % 3]);
      for (let k = 0; k < 6; k++) p.rect(x - 1 + k * 2, 11, 2, 5, k % 2 ? '#ffffff' : c);
    }
    if (n > 1) { p.block(-14, 17, 26, n * 6); p.roof(-14, 17 + n * 6, 26, 8); }
  },
};
function palace(p, grown) {
  const e = p.e, t = Math.min(3, Math.floor(grown / 5)), h = 28 + t * 6;
  p.block(-32, 0, 64, 18); for (const x of [-34, 24]) { p.block(x, 0, 10, 26 + t * 4); p.roof(x, 26 + t * 4, 10, 10); }
  p.block(-13, 0, 26, h); p.roof(-13, h, 26, 13 + t * 2); p.door(0, 9, 12);
  p.flag(-1, h + 13 + t * 2, 12, p.st.r); void e;
}
/** Tranh kinh thành; town: { mã: tầng }. */
export function paintTown(era, town, picked = null) {
  const e = Math.max(2, era), st = STYLE[e], cv = document.createElement('canvas'), g = cv.getContext('2d');
  cv.width = 240; cv.height = 200;
  const put = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const sky = g.createLinearGradient(0, 0, 0, 110); st.sky.forEach((c, i) => sky.addColorStop(i / 2, c)); g.fillStyle = sky; g.fillRect(0, 0, 240, 200);
  if (e > 3) for (let i = 0; i < 60; i++) put(rnd(i) * 240, rnd(i + 80) * 90, 1, 1, i % 3 ? 'rgba(255,255,255,.5)' : '#fff'); else for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) put(rnd(i) * 220 + k * 7 - 6, 18 + rnd(i + 9) * 44 - (k % 2) * 3, 16, 5, 'rgba(255,255,255,.4)');
  if (e === 5) { g.fillStyle = '#3a78c8'; g.beginPath(); g.arc(196, 36, 20, 0, 7); g.fill(); for (let i = 0; i < 6; i++) put(182 + rnd(i) * 20, 24 + i * 4, 9, 3, '#6ab070'); }
  for (let i = 0; i < 16; i++) {   // dãy nhà phía xa
    const w = 12 + rnd(i) * 10, h = (e === 2 ? 8 : 18) + rnd(i + 5) * (e === 2 ? 9 : 34), x = i * 16 - 6;
    put(x, 96 - h, w, h + 8, e === 2 ? '#7a94a8' : st.s); if (e > 2) for (let k = 0; k < 5; k++) put(x + 2 + rnd(i * 9 + k) * (w - 4), 98 - h + rnd(i + k * 7) * (h - 6), 1, 2, st.lamp);
  }
  st.land.forEach((c, i) => put(0, 98 + i * 34, 240, 70, c));
  for (let i = 0; i < 150; i++) put(rnd(i + 300) * 240, 100 + rnd(i + 500) * 98, 2, 1, i % 2 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.14)');
  // đường lát: trục chính và hai ngang
  for (let y = 124; y < 200; y++) { const w = 7 + (y - 124) * 0.1; put(120 - w, y, w * 2, 1, st.road); }
  put(0, 134, 240, 8, st.road); put(0, 192, 240, 8, st.road);
  for (let x = 2; x < 240; x += 9) { put(x, 137, 4, 1, 'rgba(0,0,0,.18)'); put(x, 195, 4, 1, 'rgba(0,0,0,.18)'); }
  const grown = TOWN_IDS.reduce((n, id) => n + (town?.[id] || 0), 0);
  g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(PALACE[0] - 40, PALACE[1] - 2, 80, 5);
  palace(pen(g, ...PALACE, st, e), grown);
  for (const id of ['wall', 'arena', 'forge', 'stable', 'school', 'market']) {
    const [x, y] = PLOTS[id], n = town?.[id] || 0;
    put(x - 30, y - 2, 60, 5, id === picked ? 'rgba(255,225,74,.55)' : 'rgba(0,0,0,.2)');
    if (n) DRAW[id](pen(g, x, y, st, e), n);
    else { for (const dx of [-24, 22]) { put(x + dx, y - 9, 2, 9, st.line); put(x + dx, y - 9, 2, 3, st.r); } for (let k = -22; k < 22; k += 6) put(x + k, y - 6, 4, 1, 'rgba(255,255,255,.6)'); put(x - 8, y - 5, 16, 5, '#8a6a48'); put(x - 5, y - 8, 9, 3, '#a8845c'); }
  }
  return cv;
}
