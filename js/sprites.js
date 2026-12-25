// Toàn bộ hình trong game được vẽ bằng mã, không dùng ảnh ngoài.
import { LEVEL } from './data.js';

export const T = 24; // cạnh một ô, tính bằng điểm ảnh gốc
export const HEAD = 5; // hình quân cao hơn ô chừng này điểm ảnh

class Px {
  // `o`: số hàng thừa phía trên gốc tọa độ, để mũ và vũ khí không bị cắt.
  constructor(w, h, o = 0) { this.w = w; this.h = h + o; this.o = o; this.d = new Array(w * (h + o)).fill(null); }
  get(x, y) { y += this.o; return x < 0 || y < 0 || x >= this.w || y >= this.h ? null : this.d[y * this.w + x]; }
  set(x, y, c) { y += this.o; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; return this; }
  fill(test, c) {
    for (let y = -this.o; y < this.h - this.o; y++) for (let x = 0; x < this.w; x++) if (test(x + .5, y + .5)) this.set(x, y, c);
    return this;
  }
  rect(x, y, w, h, c) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, c); return this; }
  ell(cx, cy, rx, ry, c) { return this.fill((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, c); }
  poly(p, c) { return this.fill((x, y) => inPoly(p, x, y), c); }
  line(x0, y0, x1, y1, c, t = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) this.rect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), t, t, c);
    return this;
  }
  // Đổi màu a thành b trong vùng test: dùng để đánh bóng.
  shade(test, map) {
    for (let y = -this.o; y < this.h - this.o; y++) for (let x = 0; x < this.w; x++) {
      const m = map[this.get(x, y)];
      if (m && test(x + .5, y + .5)) this.set(x, y, m);
    }
    return this;
  }
  outline(c) {
    const add = [];
    for (let y = -this.o; y < this.h - this.o; y++) for (let x = 0; x < this.w; x++)
      if (!this.get(x, y) && (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1))) add.push([x, y]);
    for (const [x, y] of add) this.set(x, y, c);
    return this;
  }
  canvas(flip = false, gray = false) {
    const c = document.createElement('canvas');
    c.width = this.w; c.height = this.h;
    const g = c.getContext('2d'), im = g.createImageData(this.w, this.h);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const col = this.get(flip ? this.w - 1 - x : x, y - this.o);
      if (!col) continue;
      let [r, gg, b] = rgb(col);
      if (gray) { const v = (r * .3 + gg * .59 + b * .11) * .75 + 30; r = v; gg = v; b = v * 1.05; }
      im.data.set([r, gg, b, 255], (y * this.w + x) * 4);
    }
    g.putImageData(im, 0, 0);
    return c;
  }
}
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
function inPoly(p, x, y) {
  let r = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, b] = p[i], [c, d] = p[j];
    if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) r = !r;
  }
  return r;
}
const rand = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

/* ---------- Quân trên bản đồ ---------- */
const INK = '#1c1420', SKIN = '#f2c49a', SKIN2 = '#d2966c', STEEL = '#dfe6ee', STEEL2 = '#8c9ab0', WOOD = '#8a5a30', WOOD2 = '#5f3a1e';
const BLUE = ['#5b8df0', '#2f5bd0', '#1d3a92'], RED = ['#f0604a', '#c92f2a', '#841a22'];
const LOOK = {
  van: { c: BLUE, hair: '#e9e4f5', hair2: '#a9a2cc', head: 'long', arm: 'sword', cape: '#f4c542' },
  thach: { c: BLUE, hair: '#4a3024', head: 'helm', arm: 'spear', shield: true, wide: true },
  mien: { c: BLUE, hair: '#6b3a22', head: 'non', arm: 'bow' },
  dieu: { c: ['#ffffff', '#cfdcf5', '#7f9ad6'], hair: '#2b2036', head: 'bun', arm: 'staff', robe: true },
  khai: { c: BLUE, hair: '#b5502a', head: 'band', arm: 'axe', horse: ['#a8683c', '#7a4526', '#3a2018'] },
  e_sword: { c: RED, hair: '#2a1a1a', head: 'khan', arm: 'sword' },
  e_spear: { c: RED, hair: '#2a1a1a', head: 'non', arm: 'spear' },
  e_axe: { c: RED, hair: '#2a1a1a', head: 'bald', arm: 'axe', wide: true },
  e_bow: { c: RED, hair: '#2a1a1a', head: 'khan', arm: 'bow' },
  macsa: { c: ['#6a5a72', '#43364e', '#281f33'], hair: '#1a1216', head: 'horn', arm: 'axe', shield: false, wide: true, cape: '#d8322c' },
};

function drawArm(p, kind, x, y, big) {
  if (kind === 'sword') { p.line(x, y, x + 3, y - 7, STEEL, 1).line(x + 1, y, x + 4, y - 7, STEEL2, 1).rect(x - 1, y, 4, 1, '#f4c542').rect(x, y + 1, 1, 2, WOOD); }
  if (kind === 'spear') { p.line(x + 1, y + 8, x + 1, y - 9, WOOD, 1).rect(x, y - 11, 3, 3, STEEL).set(x + 1, y - 12, STEEL).rect(x, y - 8, 3, 1, '#d8322c'); }
  if (kind === 'axe') { p.line(x + 1, y + 5, x + 1, y - 7, WOOD, 1).rect(x + 2, y - 8, 2, 5, STEEL).rect(x + 4, y - 9, 1, 7, STEEL2); if (big) p.rect(x - 2, y - 8, 2, 5, STEEL).rect(x - 3, y - 9, 1, 7, STEEL2); }
  if (kind === 'bow') { p.line(x, y - 6, x + 2, y - 3, WOOD).line(x + 2, y - 3, x + 2, y + 2, WOOD).line(x + 2, y + 2, x, y + 5, WOOD).line(x - 1, y - 5, x - 1, y + 4, '#efe6d0'); }
  if (kind === 'staff') { p.line(x + 1, y + 7, x + 1, y - 6, WOOD).rect(x - 1, y - 11, 5, 5, '#f7d34a').rect(x, y - 10, 3, 3, '#d8322c'); }
}

function soldier(id, f) {
  const L = LOOK[id], p = new Px(T, T, HEAD), [hi, mid, lo] = L.c;
  let ox = 0, oy = f; // nhún theo nhịp thở
  if (L.horse) {
    const [h1, h2, h3] = L.horse;
    p.rect(5, 17, 2, 6, h2).rect(8, 18, 2, 5, h3).rect(14, 18, 2, 5, h3).rect(17, 17, 2, 6, h2);
    p.ell(12, 16 + f, 8, 3.6, h1).rect(4, 17 + f, 15, 2, h2);
    p.poly([[15, 16 + f], [18, 8 + f], [22, 8 + f], [23, 12 + f], [20, 13 + f], [20, 18 + f]], h1).rect(17, 8 + f, 2, 7, h3).set(20, 9 + f, INK).set(18, 7 + f, h1);
    p.line(4, 14 + f, 2, 19 + f, h3, 2);
    p.rect(9, 12 + f, 5, 5, lo);
    ox = -1; oy = f - 5;
  }
  const cx = 11 + ox;
  if (L.cape) p.poly([[cx - 4, 12 + oy], [cx + 4, 12 + oy], [cx + 3, 21 + oy], [cx - 7, 21 + oy]], L.cape);
  if (!L.horse) {
    if (L.robe) p.poly([[cx - 3, 15 + oy], [cx + 4, 15 + oy], [cx + 6, 22], [cx - 5, 22]], mid).rect(cx - 5, 21, 11, 1, lo);
    else p.rect(cx - 3, 18, 3, 4, lo).rect(cx + 1, 18, 3, 4, lo).rect(cx - 4, 21, 4, 2, WOOD2).rect(cx + 1, 21, 4, 2, WOOD2);
  }
  const w = L.wide ? 5 : 4;
  p.rect(cx - w + 1, 12 + oy, w * 2 - 1, 7, mid).rect(cx - w + 1, 12 + oy, 2, 6, hi).rect(cx - w + 1, 17 + oy, w * 2 - 1, 1, lo).set(cx, 17 + oy, '#f4c542');
  if (L.wide) p.rect(cx - w, 12 + oy, 3, 3, hi).rect(cx + w - 2, 12 + oy, 3, 3, mid);
  p.rect(cx - w - 1, 13 + oy, 2, 4, mid).set(cx - w - 1, 17 + oy, SKIN);
  // Đầu
  const hy = 7 + oy;
  if (L.head === 'long') p.poly([[cx - 5, hy - 2], [cx + 3, hy - 2], [cx, hy + 9], [cx - 7, hy + 9]], L.hair2);
  p.ell(cx + .5, hy + .5, 4.6, 4.6, SKIN).shade((x, y) => y > hy + 3.5, { [SKIN]: SKIN2 });
  const hair = (c, h) => p.fill((x, y) => ((x - cx - .5) / 5.3) ** 2 + ((y - hy - .5) / 5.4) ** 2 <= 1 && (y < hy - h || x < cx - 2.6), c);
  if (L.head !== 'bald') hair(L.hair, 1);
  if (L.head === 'long') p.rect(cx - 4, hy - 4, 5, 1, '#ffffff').rect(cx - 5, hy, 2, 6, L.hair).rect(cx - 5, hy - 2, 10, 1, '#2f5bd0');
  if (L.head === 'helm') p.fill((x, y) => ((x - cx - .5) / 5.6) ** 2 + ((y - hy) / 5.6) ** 2 <= 1 && y < hy, STEEL2).rect(cx - 3, hy - 4, 4, 2, STEEL).rect(cx - 5, hy - 1, 11, 1, '#5a6880').rect(cx, hy - 7, 2, 3, BLUE[0]);
  if (L.head === 'non') p.poly([[cx + .5, hy - 7], [cx + 8, hy], [cx - 7, hy]], '#ecd08a').poly([[cx + .5, hy - 7], [cx + 8, hy], [cx + 2, hy]], '#c99e52').rect(cx - 6, hy, 13, 1, id[0] === 'e' ? RED[1] : '#9a7434');
  if (L.head === 'bun') p.ell(cx, hy - 5.5, 2.4, 2.2, L.hair).rect(cx - 3, hy - 5, 7, 1, '#f4c542');
  if (L.head === 'band') p.rect(cx - 5, hy - 2, 11, 1, '#f4c542').line(cx - 5, hy - 2, cx - 8, hy + 1, '#f4c542').rect(cx - 1, hy - 6, 3, 2, L.hair);
  if (L.head === 'khan') p.fill((x, y) => ((x - cx - .5) / 5.6) ** 2 + ((y - hy) / 5.4) ** 2 <= 1 && y < hy - 1, RED[1]).rect(cx - 3, hy - 4, 4, 1, RED[0]).rect(cx - 5, hy - 2, 11, 1, RED[2]);
  if (L.head === 'bald') p.rect(cx - 4, hy - 2, 10, 1, RED[1]).rect(cx - 2, hy + 3, 6, 2, L.hair);
  if (L.head === 'horn') p.fill((x, y) => ((x - cx - .5) / 5.8) ** 2 + ((y - hy) / 5.8) ** 2 <= 1 && y < hy, '#43364e').line(cx - 5, hy - 3, cx - 7, hy - 7, '#efe6d0', 1).line(cx + 6, hy - 3, cx + 8, hy - 7, '#efe6d0', 1).rect(cx - 1, hy - 5, 3, 4, '#d8322c').rect(cx - 1, hy + 3, 5, 2, L.hair);
  p.rect(cx, hy + 1, 1, 2, INK).rect(cx + 3, hy + 1, 1, 2, INK);
  // Tay cầm vũ khí ở phía trước
  const ax = cx + w + 1;
  drawArm(p, L.arm, ax, 15 + oy, id === 'macsa');
  p.rect(cx + w - 1, 13 + oy, 2, 2, mid).rect(ax - 1, 15 + oy, 2, 2, SKIN);
  if (L.shield) p.rect(cx - 8, 12 + oy, 5, 8, STEEL2).rect(cx - 7, 13 + oy, 3, 6, BLUE[1]).rect(cx - 6, 14 + oy, 1, 4, '#f4c542');
  return p.outline(INK);
}

export const UNIT = {};
for (const id in LOOK) {
  const flip = id === 'macsa' || id[0] === 'e';
  UNIT[id] = [0, 1].map(f => soldier(id, f).canvas(flip));
  UNIT[id].gray = soldier(id, 0).canvas(flip, true);
}

/* ---------- Địa hình ---------- */
export const WORLD = { w: LEVEL.map[0].length * T, h: LEVEL.map.length * T };
const at = (x, y) => LEVEL.map[Math.max(0, Math.min(LEVEL.map.length - 1, y))][Math.max(0, Math.min(LEVEL.map[0].length - 1, x))];

export function drawTerrain() {
  const p = new Px(WORLD.w, WORLD.h);
  const G = ['#d9a83f', '#cf9b35', '#e3b650', '#b98429'], R = ['#b8775a', '#a96a50', '#c78a6b'], WA = ['#2f7fa8', '#286f97', '#57a9c9'];
  const wob = (x, y) => Math.sin(x * .31 + y * .17) * 1.6 + Math.sin(y * .43 - x * .11) * 1.4;
  const near = (x, y, set, r) => { // điểm ảnh có nằm trong mảng ô `set` (bờ uốn lượn) hay không
    const tx = Math.floor((x + wob(x, y) * r) / T), ty = Math.floor((y + wob(y + 40, x) * r) / T);
    return set.includes(at(tx, ty));
  };
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    const n = rand(x * 3.1 + y * 517.7);
    let c = n < .1 ? G[2] : n < .24 ? G[1] : n > .975 ? G[3] : G[0];
    if (near(x, y, '=#F', 1.2)) c = n < .12 ? R[2] : n < .3 ? R[1] : R[0];
    else if (near(x, y + 1, '=#F', 1.2)) c = G[3];
    if (near(x, y, '~#', 1)) c = near(x, y - 3, '~#', 1) ? (n < .05 ? WA[2] : (y + Math.floor(wob(x, 0))) % 7 === 0 ? WA[1] : WA[0]) : '#7a4a2a';
    p.set(x, y, c);
  }
  LEVEL.map.forEach((row, ty) => [...row].forEach((c, tx) => {
    const X = tx * T, Y = ty * T, r = i => rand(tx * 13 + ty * 77 + i);
    if (c === '.') for (let i = 0; i < 3; i++) { const x = X + 2 + Math.floor(r(i) * 18), y = Y + 4 + Math.floor(r(i + 9) * 17); p.set(x, y, G[3]).set(x + 1, y - 1, G[3]).set(x + 2, y, G[3]); }
    if (c === ',') for (let i = 0; i < 9; i++) {
      const x = X + 2 + Math.floor(r(i) * 19), y = Y + 2 + Math.floor(r(i + 20) * 18);
      p.rect(x, y + 2, 1, 2, '#5d6b2a').rect(x - 1, y, 3, 1, '#4f7be0').rect(x, y - 1, 1, 3, '#7fa4f5').set(x, y, '#fff2b0');
    }
    if (c === 'T') {
      p.ell(X + 12, Y + 20, 11, 3.5, '#a8782a');
      for (let i = 0; i < 6; i++) {
        const x = X + 2 + i * 4, top = Y + Math.floor(r(i) * 6) - 2, b = Y + 18 + (i % 2) * 3;
        p.rect(x, top + 3, 2, b - top - 3, '#6f8f35').rect(x + 1, top + 3, 1, b - top - 3, '#4b6a26');
        for (let k = top + 7; k < b; k += 5) p.rect(x, k, 2, 1, '#b7c86a');
        p.line(x, top + 4, x - 3, top + 6, '#557a2b').line(x + 1, top + 2, x + 5, top + 5, '#86a840').line(x + 1, top + 5, x + 4, top + 9, '#3f5f24').line(x, top + 3, x - 3, top + 1, '#86a840').line(x, top + 9, x - 3, top + 12, '#557a2b').rect(x, top, 1, 4, '#a6c353');
      }
    }
    if (c === '^') {
      const k = Math.floor(r(1) * 4);
      p.poly([[X - 1, Y + 24], [X + 5, Y + 7], [X + 9 + k, Y - 3], [X + 17, Y + 8], [X + 25, Y + 24]], '#8d6478');
      p.poly([[X + 9 + k, Y - 3], [X + 17, Y + 8], [X + 25, Y + 24], [X + 13, Y + 24], [X + 11, Y + 9]], '#5e3f58');
      p.poly([[X + 9 + k, Y - 3], [X + 6, Y + 5], [X + 9, Y + 4], [X + 11, Y + 7], [X + 14, Y + 4]], '#e6cdd0');
      p.line(X + 5, Y + 11, X + 3, Y + 18, '#a97f8e').line(X + 8, Y + 12, X + 7, Y + 21, '#74506a').line(X + 17, Y + 14, X + 20, Y + 21, '#472d47');
    }
    if (c === '#') {
      const w = 28;
      p.rect(X - 2, Y + 3, w, 18, '#9a6236');
      for (let i = 0; i < w; i += 4) p.rect(X - 2 + i, Y + 3, 1, 18, '#5f3a1e').rect(X - 1 + i, Y + 5, 1, 13, '#bd8450');
      p.rect(X - 2, Y + 2, w, 2, '#c98f58').rect(X - 2, Y + 20, w, 2, '#7a4a28').rect(X - 2, Y + 22, w, 1, '#2a1a20');
      for (const i of [-2, 11, 24]) p.rect(X + i, Y - 1, 2, 5, '#7a4a28').rect(X + i, Y + 17, 2, 6, '#5f3a1e');
    }
    if (c === 'F') {
      const flag = tx > 7 ? RED : BLUE;
      p.rect(X + 2, Y + 11, 20, 12, '#b9a58a').rect(X + 2, Y + 20, 20, 3, '#8a7560').rect(X + 9, Y + 14, 6, 9, '#3a2430');
      for (let i = 0; i < 5; i++) p.rect(X + 2 + i * 4 + (i % 2), Y + 13 + (i % 3) * 3, 3, 1, '#9b876e');
      p.poly([[X - 2, Y + 9], [X + 1, Y + 11], [X + 23, Y + 11], [X + 26, Y + 9], [X + 20, Y + 6], [X + 17, Y + 1], [X + 7, Y + 1], [X + 4, Y + 6]], '#7c2a2a');
      p.rect(X + 7, Y + 1, 10, 1, '#e08a4a').rect(X + 2, Y + 10, 20, 1, '#4a1620').line(X + 9, Y + 3, X + 7, Y + 8, '#a53f35').line(X + 14, Y + 3, X + 16, Y + 8, '#a53f35');
      p.rect(X + 19, Y - 6, 1, 9, WOOD2).rect(X + 20, Y - 6, 6, 4, flag[1]).rect(X + 20, Y - 6, 6, 1, flag[0]);
    }
  }));
  return p.canvas();
}

/* ---------- Chân dung ---------- */
const FACES = {
  van: { bg: '#2c4aa8', hair: '#e9e4f5', hair2: '#aaa2d2', hair3: '#6f679c', eye: '#3f6fe0', cloth: BLUE, style: 'long', trim: '#f4c542' },
  thach: { bg: '#40506e', hair: '#5a3a28', hair2: '#3b241a', hair3: '#26160f', eye: '#6a4426', cloth: [STEEL, STEEL2, '#56637a'], style: 'short', beard: true, wide: true, trim: '#5b8df0' },
  mien: { bg: '#3f7a6a', hair: '#8a4a2a', hair2: '#61301c', hair3: '#3d1c12', eye: '#4c8a3a', cloth: BLUE, style: 'non', trim: '#ecd08a' },
  dieu: { bg: '#6a5a9a', hair: '#3a2c50', hair2: '#251b38', hair3: '#171024', eye: '#8a4ac0', cloth: ['#ffffff', '#dbe4f7', '#9fb2de'], style: 'bun', trim: '#d8322c' },
  khai: { bg: '#a8743a', hair: '#cf6233', hair2: '#963c20', hair3: '#5f2214', eye: '#8a5a1a', cloth: BLUE, style: 'spiky', trim: '#f4c542' },
  macsa: { bg: '#4a1620', hair: '#2a2030', hair2: '#17101c', hair3: '#0c080f', eye: '#e8452c', cloth: ['#6a5a72', '#43364e', '#281f33'], style: 'horn', beard: true, wide: true, scar: true, trim: '#d8322c', pale: true },
};
function face(id) {
  const F = FACES[id], p = new Px(64, 64), s = F.pale ? '#e3bfa4' : '#f8d3ac', s2 = F.pale ? '#b98a76' : '#e0a67c', w = F.wide ? 2 : 0;
  p.rect(0, 0, 64, 64, F.bg);
  const [c1, c2, c3] = F.cloth;
  if (F.style === 'long') p.poly([[13, 22], [51, 22], [56, 64], [8, 64]], F.hair3).poly([[14, 22], [22, 22], [18, 60], [9, 64]], F.hair2);
  else p.ell(32, 25, 17 + w, 17, F.hair3);
  if (F.style === 'bun') p.ell(32, 7, 8, 6, F.hair2).ell(30, 5, 4, 2.4, F.hair).rect(23, 11, 18, 2, '#f4c542').rect(46, 14, 2, 14, '#f4c542').ell(47, 14, 3, 3, F.trim);
  // Vai áo
  p.poly([[4 - w, 64], [9 - w, 54], [25, 47], [39, 47], [55 + w, 54], [60 + w, 64]], c2);
  p.poly([[4 - w, 64], [9 - w, 54], [25, 47], [22, 64]], c1).poly([[48, 51], [55 + w, 54], [60 + w, 64], [46, 64]], c3);
  p.rect(27, 41, 10, 10, s2).poly([[24, 47], [32, 58], [40, 47], [43, 50], [32, 64], [21, 50]], F.trim).poly([[27, 48], [37, 48], [32, 55]], s2);
  if (F.wide) p.ell(9, 57, 9, 7, c2).ell(8, 55, 6, 4, c1).ell(55, 57, 9, 7, c3).ell(54, 55, 6, 4, c2);
  // Mặt
  p.ell(18.5 - w, 32, 2.5, 4, s2).ell(45.5 + w, 32, 2.5, 4, s2);
  p.ell(32, 27, 13 + w, 13, s).poly([[19 - w, 28], [45 + w, 28], [43 + w, 37], [36 + w, 45], [28 - w, 45], [21 - w, 37]], s);
  p.shade((x, y) => x > 41 + w - (y > 36 ? (y - 36) * .7 : 0) || y > 43, { [s]: s2 });
  // Mắt
  for (const x of [23, 35]) {
    p.rect(x, 29, 6, 6, '#ffffff').rect(x + 1, 29, 4, 6, F.eye).rect(x + 2, 30, 2, 3, INK).rect(x + 1, 30, 2, 1, '#ffffff').rect(x + 1, 34, 4, 1, F.eye);
    p.rect(x - 1, 28, 8, 1, INK).rect(x, 35, 6, 1, s2);
    if (F.wide) p.rect(x, 29, 6, 1, INK).rect(x - 1, 34, 8, 2, s);
    const inner = x === 23 ? 1 : -1, by = F.wide ? 26 : 25;
    p.line(x, by - (inner > 0 ? 1 : 0) + (inner < 0 ? 1 : 0), x + 6, by + (inner > 0 ? 1 : -1), F.hair3, F.wide ? 2 : 1);
  }
  p.rect(32, 37, 2, 1, s2).set(33, 36, s2);
  if (F.wide) p.rect(28, 41, 8, 1, '#7a3a30');
  else p.rect(29, 41, 6, 1, '#b04a44').set(28, 40, '#b04a44').rect(21, 37, 3, 1, '#f0a890').rect(39, 37, 3, 1, '#eb9c84');
  if (F.beard) p.poly([[19 - w, 34], [21, 39], [27, 43], [37, 43], [43, 39], [45 + w, 34], [43 + w, 41], [36, 49], [28, 49], [21 - w, 41]], F.hair2).rect(27, 39, 10, 1, F.hair2);
  if (F.scar) p.line(25, 23, 29, 38, '#a0403c');
  // Tóc mái
  const cap = (h, c) => p.fill((x, y) => ((x - 32) / (15 + w)) ** 2 + ((y - 25) / 16) ** 2 <= 1 && y < h, c);
  if (F.style === 'long') {
    cap(20, F.hair);
    p.poly([[17, 17], [30, 14], [24, 28], [21, 24], [19, 38], [14, 46], [15, 26]], F.hair).poly([[29, 14], [47, 17], [49, 30], [50, 46], [45, 36], [43, 23], [38, 28], [36, 20], [32, 25]], F.hair);
    p.poly([[40, 15], [47, 18], [49, 30], [50, 46], [46, 37], [44, 22]], F.hair2).line(22, 13, 34, 11, '#ffffff', 2).line(26, 16, 23, 24, F.hair2).line(33, 16, 33, 22, F.hair2);
    p.poly([[16, 19], [32, 15], [48, 19], [48, 21], [32, 17], [16, 21]], BLUE[1]).ell(32, 16.5, 2.5, 2.5, '#f4c542');
  }
  if (F.style === 'short') { cap(20, F.hair); p.rect(15, 18, 4, 12, F.hair2).rect(46, 18, 4, 12, F.hair3).poly([[18, 18], [46, 18], [42, 23], [36, 20], [30, 24], [24, 20], [20, 24]], F.hair).line(22, 13, 36, 11, '#7d563c', 2); }
  if (F.style === 'spiky') {
    p.poly([[13, 26], [10, 14], [17, 15], [16, 4], [25, 9], [30, 0], [36, 8], [46, 3], [46, 13], [55, 13], [50, 27], [45, 20], [41, 26], [36, 19], [30, 27], [26, 19], [20, 25], [17, 32]], F.hair);
    p.poly([[36, 8], [46, 3], [46, 13], [55, 13], [50, 27], [45, 20], [42, 12]], F.hair2).line(20, 12, 28, 8, '#f08a55', 2).poly([[16, 20], [48, 20], [48, 23], [16, 23]], F.trim).line(30, 20, 30, 22, '#b98a20');
  }
  if (F.style === 'bun') { cap(19, F.hair); p.poly([[17, 17], [47, 17], [47, 34], [44, 22], [32, 18], [20, 22], [17, 34]], F.hair).line(22, 14, 34, 12, '#6a558c', 2).poly([[30, 14], [34, 14], [32, 24]], F.hair2); }
  if (F.style === 'non') {
    p.poly([[17, 18], [47, 18], [49, 44], [45, 40], [44, 25], [36, 27], [31, 22], [25, 28], [20, 24], [19, 40], [15, 44]], F.hair).poly([[44, 18], [47, 18], [49, 44], [45, 40]], F.hair2);
    p.poly([[32, -4], [66, 20], [58, 23], [6, 23], [-2, 20]], '#ecd08a').poly([[32, -4], [66, 20], [58, 23], [38, 23]], '#c99e52').rect(4, 21, 56, 2, '#9a7434');
    for (const k of [8, 13]) p.line(32 - (k + 4) * 1.4, k + 1, 32 + (k + 4) * 1.4, k + 1, '#d8b566');
    p.line(19, 24, 21, 44, '#d8322c').line(45, 24, 43, 44, '#a5231f');
  }
  if (F.style === 'horn') {
    p.poly([[14, 24], [16, 10], [32, 3], [48, 10], [50, 24], [44, 21], [32, 24], [20, 21]], '#5a4a66').poly([[32, 3], [48, 10], [50, 24], [44, 21], [32, 24]], '#3a2d46');
    p.poly([[29, 1], [35, 1], [34, 25], [30, 25]], '#d8322c').poly([[15, 14], [5, 10], [3, 0], [10, 6], [18, 9]], '#efe6d0').poly([[49, 14], [59, 10], [61, 0], [54, 6], [46, 9]], '#c2b49a').rect(13, 22, 5, 14, '#43364e').rect(46, 22, 5, 14, '#281f33');
  }
  return p.canvas();
}
export const FACE = {};
for (const id in FACES) FACE[id] = face(id);

/* ---------- Cảnh mở đầu ---------- */
export const SCENE = { w: 384, h: 216 };
export function drawScene() {
  const p = new Px(SCENE.w, SCENE.h), sky = ['#5a1424', '#7d1d28', '#a52f2a', '#c94c2c', '#e27434', '#f0a04a', '#f6c56c'];
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    const v = Math.min(sky.length - 1.01, y / 150 * (sky.length - 1)), i = Math.floor(v), bayer = [[0, 2], [3, 1]][y & 1][x & 1] / 4 + .12;
    p.set(x, y, sky[v - i > bayer ? i + 1 : i]);
  }
  p.ell(268, 78, 40, 40, '#fbe3a0').ell(268, 78, 36, 36, '#fff3cc');
  const ridge = (base, amp, f, seed, c, c2) => {
    for (let x = 0; x < p.w; x++) {
      const h = Math.floor(base - Math.abs(Math.sin(x * f + seed)) * amp - Math.sin(x * f * 2.7 + seed * 2) * amp * .3 - rand(x + seed) * 1.5);
      p.rect(x, h, 1, p.h - h, c);
      if (Math.cos(x * f + seed) * Math.sin(x * f + seed) < 0) p.rect(x, h, 1, 5 + Math.floor(rand(x * 7 + seed) * 9), c2);
    }
  };
  ridge(134, 44, .017, .6, '#b5563e', '#a1443a');
  ridge(152, 38, .023, 2.2, '#843440', '#722a3a');
  // Cổng ải trên sườn núi
  const wall = '#4c2036', wl = '#66304a', gx = 268;
  p.poly([[150, 178], [180, 150], [356, 150], [384, 172], [384, 216], [150, 216]], '#5c2638');
  p.rect(176, 138, 184, 40, wall).rect(176, 138, 184, 2, wl);
  for (let x = 176; x < 360; x += 8) p.rect(x, 133, 5, 5, wall).rect(x, 133, 5, 1, wl);
  p.rect(gx - 32, 118, 64, 60, wall).rect(gx - 32, 118, 64, 2, wl).ell(gx, 160, 12, 14, '#1f0d1c').rect(gx - 12, 160, 24, 18, '#1f0d1c');
  const roof = (y, w) => p.poly([[gx - w - 8, y - 4], [gx - w, y + 2], [gx + w, y + 2], [gx + w + 8, y - 4], [gx + w - 6, y - 7], [gx + w - 14, y - 14], [gx - w + 14, y - 14], [gx - w + 6, y - 7]], '#2b1226').rect(gx - w + 14, y - 14, w * 2 - 28, 1, '#c94c2c').rect(gx - w, y + 1, w * 2, 1, wl);
  p.rect(gx - 24, 100, 48, 18, wall); for (let i = -20; i < 20; i += 9) p.rect(gx + i, 105, 5, 9, '#f6c56c');
  roof(101, 32); p.rect(gx - 15, 78, 30, 10, wall).rect(gx - 9, 80, 4, 6, '#f6c56c').rect(gx + 5, 80, 4, 6, '#f6c56c'); roof(79, 24);
  p.rect(gx, 44, 1, 22, '#2b1226').poly([[gx + 1, 44], [gx + 22, 47], [gx + 16, 51], [gx + 21, 56], [gx + 1, 55]], BLUE[1]).rect(gx + 1, 44, 10, 1, BLUE[0]);
  ridge(200, 13, .02, 4.4, '#33142a', '#421b33');
  // Tre ở hai rìa
  for (let i = 0; i < 26; i++) {
    const x = i < 13 ? Math.floor(rand(i) * 58) - 6 : 334 + Math.floor(rand(i) * 54), top = 40 + Math.floor(rand(i + 50) * 90), c = i % 3 ? '#1b0b1b' : '#28102a';
    p.rect(x, top, 2, 216 - top, c);
    for (let k = top; k < 170; k += 13) { p.line(x, k, x - 9, k + 6, c).line(x, k + 1, x - 7, k + 9, c).line(x + 1, k + 4, x + 11, k + 9, c).line(x + 1, k + 5, x + 8, k + 13, c); }
  }
  const c = p.canvas(), g = c.getContext('2d');
  ['dieu', 'thach', 'van', 'khai', 'mien'].forEach((id, i) => g.drawImage(UNIT[id][0], 166 + i * 27, 170 + [3, 0, -2, 0, 3][i] - HEAD));
  return c;
}

// Dải sương trôi, dùng cho cả cảnh mở đầu lẫn bản đồ.
export function drawMist(w, h, seed) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  for (let i = 0; i < 16; i++) {
    const x = rand(i + seed) * w, y = h * .15 + rand(i * 3 + seed) * h * .7, r = 40 + rand(i * 5 + seed) * 60;
    for (const ox of [-w, 0, w]) {
      g.save(); g.translate(x + ox, y); g.scale(1, .16);
      const k = g.createRadialGradient(0, 0, 0, 0, 0, r);
      k.addColorStop(0, 'rgba(255,240,225,.5)'); k.addColorStop(1, 'rgba(255,240,225,0)');
      g.fillStyle = k; g.fillRect(-r, -r, r * 2, r * 2); g.restore();
    }
  }
  return c;
}
