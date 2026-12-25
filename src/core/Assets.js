// Nạp manifest + atlas, vẽ sprite theo tên. Tên giống hệt tên file trong assets/sliced/.
import { classOf } from './Unit.js';

const loadImage = src => new Promise((ok, fail) => {
  const img = new Image();
  img.onload = () => ok(img);
  img.onerror = () => fail(new Error(`Không nạp được ${src}`));
  img.src = src;
});
const loadJson = async src => {
  const r = await fetch(src);
  if (!r.ok) throw new Error(`Không nạp được ${src} (${r.status})`);
  return r.json();
};

export class Assets {
  static async load(root = '') {
    const a = new Assets();
    [a.manifest, a.fontInfo, a.fontImage] = await Promise.all([
      loadJson(root + 'assets/manifest.json'), loadJson(root + 'assets/font/pixelviet.json'), loadImage(root + 'assets/font/pixelviet.png'),
    ]);
    a.atlas = await loadImage(root + a.manifest.atlas);
    a.tinted = new Map();
    return a;
  }
  has(name) { return name in this.manifest.sprites; }
  count(group) { return this.manifest.groups[group]?.length || 0; }

  /** Vẽ sprite, góc trên trái tại (x, y). mode: 'gray' | 'white' | 'red' | 'blue' | 'gold' cho bản đổi màu. */
  draw(ctx, name, x, y, { flip = false, alpha = 1, mode = null, scale = 1 } = {}) {
    const s = this.manifest.sprites[name];
    if (!s) throw new Error(`Thiếu sprite ${name}`);
    const src = mode ? this.recolored(name, s, mode) : this.atlas;
    const sx = mode ? 0 : s.x, sy = mode ? 0 : s.y;
    x = Math.round(x); y = Math.round(y);
    const old = ctx.globalAlpha;
    ctx.globalAlpha = old * alpha;
    if (flip) {
      ctx.save();
      ctx.translate(x + s.w * scale, y);
      ctx.scale(-1, 1);
      ctx.drawImage(src, sx, sy, s.w, s.h, 0, 0, s.w * scale, s.h * scale);
      ctx.restore();
    } else ctx.drawImage(src, sx, sy, s.w, s.h, x, y, s.w * scale, s.h * scale);
    ctx.globalAlpha = old;
  }
  /** Vẽ theo điểm neo giữa cạnh dưới (bàn chân) tại (x, y). */
  stand(ctx, name, x, y, opt) {
    const s = this.manifest.sprites[name];
    if (!s) throw new Error(`Thiếu sprite ${name}`);
    this.draw(ctx, name, x - s.w / 2, y - s.h, opt);
  }
  /** Tan biến theo từng dòng điểm ảnh, k chạy 0 -> 1. drift là hướng gió. */
  dissolve(ctx, name, x, y, k, { flip = false, drift = 1 } = {}) {
    const s = this.manifest.sprites[name], src = k < 0.35 ? this.recolored(name, s, 'white') : this.atlas;
    const [ox, oy] = k < 0.35 ? [0, 0] : [s.x, s.y];
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y) - s.h);
    if (flip) ctx.scale(-1, 1);
    for (let j = 0; j < s.h; j++) {
      const r = Math.abs(Math.sin(j * 91.7) * 437.5) % 1, t = Math.max(0, (k * 1.5 - (j / s.h) * 0.5) / (0.35 + r * 0.65));
      if (t >= 1) continue;
      ctx.globalAlpha = 1 - t;
      ctx.drawImage(src, ox, oy + j, s.w, 1, Math.round(-s.w / 2 + (flip ? -drift : drift) * t * t * 40 * (r + 0.3)), Math.round(j - t * t * 22 * r), s.w, 1);
    }
    ctx.restore();
  }
  recolored(name, s, mode) {
    const key = `${mode}:${name}`;
    let c = this.tinted.get(key);
    if (c) return c;
    c = document.createElement('canvas');
    c.width = s.w; c.height = s.h;
    const g = c.getContext('2d');
    g.drawImage(this.atlas, s.x, s.y, s.w, s.h, 0, 0, s.w, s.h);
    if (mode === 'gray') {
      g.globalCompositeOperation = 'saturation'; g.fillStyle = '#888'; g.fillRect(0, 0, s.w, s.h);
      g.globalCompositeOperation = 'destination-in';
      g.drawImage(this.atlas, s.x, s.y, s.w, s.h, 0, 0, s.w, s.h);
    } else {
      g.globalCompositeOperation = 'source-in';
      g.fillStyle = { white: '#fff', red: '#ff4a3a', blue: '#6ab4ff', gold: '#ffd84a' }[mode];
      g.fillRect(0, 0, s.w, s.h);
    }
    this.tinted.set(key, c);
    return c;
  }

  /** Tên bộ hình của một nhân vật: quân địch dùng bản đỏ nếu có. kind: 'map' | 'battle'. */
  unitSet(u, kind) {
    const base = `${kind}_${classOf(u).sprite}`;
    return u.team === 'enemy' && this.has(`${base}_red_idle_0`) ? `${base}_red` : base;
  }

  text(ctx, str, x, y, { color = '#fff', bold = false, align = 'left', shadow = null, scale = 1 } = {}) {
    const f = this.fontInfo, chars = [...String(str)];
    const adv = f.w * scale, width = chars.length * adv;
    x = Math.round(align === 'center' ? x - width / 2 : align === 'right' ? x - width : x);
    y = Math.round(y) - f.head * scale;   // y là đỉnh dòng 12px, phần dấu nhô lên trên
    const paint = (sheet, ox, oy) => chars.forEach((c, i) => {
      if (c === ' ') return;
      const k = Math.max(0, f.chars.indexOf(c) < 0 ? f.chars.indexOf('?') : f.chars.indexOf(c));
      ctx.drawImage(sheet, k % f.cols * f.w, (Math.floor(k / f.cols) + (bold ? f.rows : 0)) * f.h, f.w, f.h, x + i * adv + ox, y + oy, adv, f.h * scale);
    });
    if (shadow === 'outline') {
      const dark = this.font('#1a1010');
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) paint(dark, ox * scale, oy * scale);
    } else if (shadow) paint(this.font(shadow), scale, scale);
    paint(this.font(color), 0, 0);
    return width;
  }
  font(color) {
    const key = `font:${color}`;
    let c = this.tinted.get(key);
    if (c) return c;
    c = document.createElement('canvas');
    c.width = this.fontImage.width; c.height = this.fontImage.height;
    const g = c.getContext('2d');
    g.drawImage(this.fontImage, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = color;
    g.fillRect(0, 0, c.width, c.height);
    this.tinted.set(key, c);
    return c;
  }
}

/** Ngắt dòng theo số ký tự (phông đơn cách, 6px mỗi chữ). */
export function wrap(str, cols) {
  const lines = [''];
  for (const word of str.split(' ')) {
    const line = lines[lines.length - 1];
    if (!line) lines[lines.length - 1] = word;
    else if (line.length + 1 + word.length <= cols) lines[lines.length - 1] = `${line} ${word}`;
    else lines.push(word);
  }
  return lines;
}
