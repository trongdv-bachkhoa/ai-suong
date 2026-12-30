// Thành phần giao diện dùng chung: hộp xanh viền vàng 1px kiểu J2ME, menu, thanh máu, hộp thoại.
import { wrap } from './Assets.js';
import { ELEMENTS } from '../data/elements.js';

export const GOLD = '#f0d078', INK = '#081634', CREAM = '#ffffff', DIM = '#7f93c4', YELLOW = '#ffe14a';

export function panel(ctx, x, y, w, h, tone = 'blue') {
  const [a, b] = { blue: ['#2f6fd0', '#0f2f7c'], red: ['#c2453a', '#5f1418'], dark: ['#1c4596', '#0a2260'] }[tone];
  ctx.fillStyle = INK;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = GOLD;
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  // Chuyển sắc theo dải để giữ chất pixel
  const bands = Math.max(3, Math.min(10, Math.floor(h / 8))), ih = h - 4;
  for (let i = 0; i < bands; i++) {
    ctx.fillStyle = mix(a, b, i / (bands - 1));
    const y0 = Math.round(ih * i / bands), y1 = Math.round(ih * (i + 1) / bands);
    ctx.fillRect(x + 2, y + 2 + y0, w - 4, y1 - y0);
  }
  // Góc khuyết
  ctx.fillStyle = INK;
  for (const [cx, cy] of [[x + 1, y + 1], [x + w - 2, y + 1], [x + 1, y + h - 2], [x + w - 2, y + h - 2]]) ctx.fillRect(cx, cy, 1, 1);
  ctx.fillStyle = GOLD;
  for (const [cx, cy] of [[x + 2, y + 2], [x + w - 3, y + 2], [x + 2, y + h - 3], [x + w - 3, y + h - 3]]) ctx.fillRect(cx, cy, 1, 1);
}
const cache = new Map();
export function mix(a, b, k) {
  const key = a + b + k;
  if (!cache.has(key)) {
    const v = [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k));
    cache.set(key, `rgb(${v})`);
  }
  return cache.get(key);
}

/** Thanh máu chia vạch: xanh lá, vàng, đỏ theo lượng còn lại. trail: phần vừa mất, hiện màu trắng rồi rút dần. */
/** Trái tim nhỏ 9×8, vẽ từng hàng. */
export function heart(ctx, x, y, col = '#ff6a9a', rim = INK) {
  const rows = [[1, 3, 5, 3], [0, 9], [0, 9], [0, 9], [1, 7], [2, 5], [3, 3], [4, 1]];
  x = Math.round(x); y = Math.round(y);
  if (rim) { ctx.fillStyle = rim; rows.forEach((r, j) => { for (let i = 0; i < r.length; i += 2) ctx.fillRect(x + r[i] - 1, y + j - 1, r[i + 1] + 2, 3); }); }
  ctx.fillStyle = col; rows.forEach((r, j) => { for (let i = 0; i < r.length; i += 2) ctx.fillRect(x + r[i], y + j, r[i + 1], 1); });
  ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillRect(x + 1, y + 1, 2, 2);
}
export function hpBar(ctx, x, y, w, h, value, max, trail = value) {
  ctx.fillStyle = INK;
  ctx.fillRect(x, y, w, h);
  const k = Math.max(0, value / max), fill = value > 0 ? Math.max(1, Math.round((w - 2) * k)) : 0;
  const [hi, lo] = k > 0.5 ? ['#b6f04a', '#4fae2a'] : k > 0.25 ? ['#ffe14a', '#d08a18'] : ['#ff8a6a', '#c8281e'];
  ctx.fillStyle = '#33405e';
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  if (trail > value) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 1, y + 1, Math.round((w - 2) * Math.min(1, trail / max)), h - 2); }
  ctx.fillStyle = lo;
  ctx.fillRect(x + 1, y + 1, fill, h - 2);
  ctx.fillStyle = hi;
  ctx.fillRect(x + 1, y + 1, fill, Math.ceil((h - 2) / 2));
  ctx.fillStyle = INK;
  for (let i = 4; i < w - 1; i += 4) ctx.fillRect(x + i, y + 1, 1, h - 2);
}

export class Menu {
  /** items: [{ label, value, off }] */
  constructor(assets, items, x, y, { width, tone = 'blue' } = {}) {
    this.assets = assets;
    this.items = items;
    this.w = width || Math.max(...items.map(i => i.label.length)) * 6 + 24;
    this.h = items.length * 15 + 9;
    this.x = Math.max(2, Math.min(238 - this.w, x));
    this.y = Math.max(2, Math.min(318 - this.h, y));
    this.tone = tone;
    this.index = 0;
  }
  key(action) {
    if (action === 'up' || action === 'down') {
      this.index = (this.index + (action === 'up' ? -1 : 1) + this.items.length) % this.items.length;
      return 'move';
    }
    if (action === 'ok') return this.items[this.index].off ? 'off' : 'ok';
    return action === 'cancel' ? 'cancel' : null;
  }
  hit(x, y) {
    if (x < this.x || y < this.y || x >= this.x + this.w || y >= this.y + this.h) return -1;
    return Math.max(0, Math.min(this.items.length - 1, Math.floor((y - this.y - 5) / 15)));
  }
  get value() { return this.items[this.index].value; }
  draw(ctx) {
    panel(ctx, this.x, this.y, this.w, this.h, this.tone);
    this.items.forEach((it, i) => {
      const y = this.y + 6 + i * 15, on = i === this.index;
      if (on) { ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(this.x + 3, y - 1, this.w - 6, 14); }
      if (on) this.assets.text(ctx, '►', this.x + 6, y, { color: YELLOW });
      this.assets.text(ctx, it.label, this.x + 15, y, { color: it.off ? DIM : on ? YELLOW : CREAM, bold: true, shadow: INK });
    });
  }
}

export function banner(ctx, assets, text, tone, k) {
  const h = 40, w = Math.round(240 * Math.min(1, k * 5, (1 - k) * 5));
  if (w < 8) return;
  panel(ctx, 120 - w / 2, 140, w, h, tone);
  if (w > 200) assets.text(ctx, text, 120, 148, { align: 'center', scale: 2, bold: true, shadow: INK });
}

/** Hộp thoại dưới màn hình, chữ chạy từng ký tự. */
export class Dialog {
  overlay = true;
  constructor(lines, speakers) { this.lines = lines; this.speakers = speakers; this.i = 0; this.shown = 0; }
  update() {
    const full = this.lines[this.i][1].length;
    if (this.shown < full) {
      this.shown = Math.min(full, this.shown + 0.7);
      if (this.engine.tick % 5 === 0) this.engine.audio.play('move');
    }
  }
  next() {
    const text = this.lines[this.i][1];
    if (this.shown < text.length) { this.shown = text.length; return; }
    this.shown = 0;
    if (++this.i >= this.lines.length) { this.i--; this.shown = text.length; this.engine.close(this); }
  }
  key(a) { if (a === 'ok') this.next(); if (a === 'cancel') this.engine.close(this); }
  click(x, y) { if (y > 220 && y < 236 && x > 180) this.engine.close(this); else this.next(); }
  draw(ctx) {
    const { assets } = this.engine, [who, text] = this.lines[this.i], sp = this.speakers[who];
    assets.text(ctx, 'X: BỎ QUA', 234, 224, { align: 'right', shadow: 'outline', color: CREAM });
    panel(ctx, 2, 238, 236, 80);
    let x = 12;
    if (sp) {
      if (sp.face) {
        ctx.fillStyle = GOLD; ctx.fillRect(9, 250, 50, 50);
        assets.draw(ctx, sp.face, 10, 251);
        x = 66;
      }
      assets.text(ctx, sp.name, x, 244, { color: YELLOW, bold: true, shadow: INK });
    }
    const cols = Math.floor((232 - x) / 6);
    let left = Math.floor(this.shown);
    wrap(text, cols).forEach((line, i) => {
      if (left > 0) assets.text(ctx, line.slice(0, left), x, (sp ? 259 : 248) + i * 14, { shadow: INK });
      left -= line.length + 1;
    });
    if (this.shown >= text.length && this.engine.tick % 40 < 26) assets.text(ctx, '▼', 228, 303, { color: YELLOW, align: 'center' });
  }
}

/** Thông báo ngắn giữa màn hình, tự tắt hoặc bấm để tắt. */
export class Notice {
  overlay = true;
  constructor(text, { icon = null, life = 100 } = {}) { this.rows = wrap(text, 32); this.icon = icon; this.life = life; }
  update() { this.life -= this.engine.speed; if (this.life <= 0) this.engine.close(this); }
  key(a) { if (a === 'ok' || a === 'cancel') this.life = 0; }
  click() { this.life = 0; }
  draw(ctx) {
    const pad = this.icon ? 22 : 0;
    const w = Math.max(...this.rows.map(r => r.length)) * 6 + 24 + pad, h = Math.max(this.rows.length * 14 + 14, this.icon ? 30 : 0), x = Math.round(120 - w / 2), y = 146;
    panel(ctx, x, y, w, h);
    if (this.icon) this.engine.assets.draw(ctx, this.icon, x + 8, y + h / 2 - 8);
    this.rows.forEach((r, i) => this.engine.assets.text(ctx, r, x + 12 + pad, y + (h - this.rows.length * 14) / 2 + 2 + i * 14, { shadow: INK }));
  }
}

// Huy hiệu hệ, 9x9 điểm ảnh: a là màu chính, b màu sáng
const GLYPHS = {
  frost: ['....b....', '.a..a..a.', '..a.a.a..', '...aba...', 'baabbbaab', '...aba...', '..a.a.a..', '.a..a..a.', '....b....'],
  thunder: ['.....bb..', '....bb...', '...bb....', '..bbbb...', '....bb...', '...bb....', '..bb.....', '.ab......', '.a.......'],
  shadow: ['...aaa...', '.aaa.....', '.aa....b.', 'aaa......', 'aaa......', 'aaa......', '.aa.....a', '.aaaa.aa.', '...aaaa..'],
  demon: ['a.......a', 'aa.....aa', 'aaa...aaa', '.aaaaaaa.', '.ab.a.ba.', '.aaaaaaa.', '..aa.aa..', '..aaaaa..', '...a.a...'],
  holy: ['....b....', '....b....', '..b.b.b..', '...aba...', 'bbbbbbbbb', '...aba...', '....b....', '....b....', '....b....'],
  summon: ['...aaa...', '..aaaaa..', '.aabababa', '.aaaaaaa.', '.aaaaaaa.', '.aaaaaaa.', '.aaaaaaa.', '.a.aa.aa.', '...a...a.'],
};
export function glyph(ctx, id, x, y, scale = 1) {
  if (!GLYPHS[id]) return;
  const [a, b] = ELEMENTS[id].col;
  ctx.fillStyle = INK; ctx.fillRect(x - scale, y - scale, 11 * scale, 11 * scale);
  GLYPHS[id].forEach((row, j) => { for (let i = 0; i < 9; i++) if (row[i] === 'a' || row[i] === 'b') { ctx.fillStyle = row[i] === 'a' ? a : b; ctx.fillRect(x + i * scale, y + j * scale, scale, scale); } });
}
/** Hàng đội quân: bề ngang mỗi người, đội đông quá bảy thì đứng sát lại. */
export const slotOf = (n, wide = 32) => (n > 7 ? Math.floor(226 / n) : wide);
