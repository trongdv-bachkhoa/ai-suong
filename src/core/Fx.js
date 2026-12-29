// Hiệu ứng giao tranh vẽ bằng công thức, đúng cỡ điểm ảnh của màn 240x320 nên không bị vỡ hạt.
// Mỗi hiệu ứng là một hàm (x, y, k) -> độ sáng; độ sáng được quy về bảng màu ít màu có rải hạt.
// Các khung được dựng một lần rồi giữ lại, lúc chơi chỉ còn việc dán hình.

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
const { PI, abs, atan2, cos, exp, floor, hypot, max, min, sin, sqrt } = Math;
const TAU = PI * 2;

const clamp = v => max(0, min(1, v));
const hash = (x, y = 0) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - floor(s); };
const mix = (a, b, t) => a + (b - a) * t;
function noise(x, y) {
  const i = floor(x), j = floor(y), u = x - i, v = y - j, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v);
  return mix(mix(hash(i, j), hash(i + 1, j), s), mix(hash(i, j + 1), hash(i + 1, j + 1), s), t);
}
const turbulence = (x, y) => noise(x, y) * 0.6 + noise(x * 2.1 + 7, y * 2.1) * 0.3 + noise(x * 4.3, y * 4.3 + 3) * 0.1;
const easeOut = k => 1 - (1 - k) ** 3;
/** Khoảng cách góc ngắn nhất, trong [-PI, PI]. */
const turn = a => a - TAU * Math.round(a / TAU);

// Bảng màu từ tối tới sáng. Màu đầu để trong suốt một phần cho mép hiệu ứng mềm hơn.
export const PALETTES = {
  steel: ['rgba(40,90,220,.45)', '#3f86f0', '#8fd0ff', '#dff4ff', '#ffffff'],
  blood: ['rgba(150,10,30,.45)', '#d8303a', '#ff8a5a', '#ffe0b8', '#ffffff'],
  gold: ['rgba(200,90,10,.5)', '#f08a1a', '#ffcf3a', '#fff3a8', '#ffffff'],
  fire: ['rgba(70,16,16,.55)', '#a81e10', '#ee4e18', '#ff9c26', '#ffe35e', '#fffbe0'],
  thunder: ['rgba(40,60,210,.45)', '#4a8cff', '#8fdcff', '#fff6a0', '#ffffff'],
  dark: ['rgba(20,4,44,.75)', '#3c1080', '#7a2ad8', '#c070ff', '#f6dcff'],
  holy: ['rgba(230,170,50,.35)', '#f2bd45', '#ffe58a', '#fff8d4', '#ffffff'],
  ice: ['rgba(30,90,170,.5)', '#3a8ad8', '#7ecbf4', '#c8f0ff', '#ffffff'],
  wind: ['rgba(20,120,90,.35)', '#3cae84', '#8fe6b0', '#dcffe0', '#ffffff'],
  heal: ['rgba(30,150,90,.4)', '#38c878', '#8cf08a', '#dcffc0', '#ffffff'],
  dust: ['rgba(70,52,34,.5)', '#7a6448', '#a98e66', '#d6c29a', '#f3e8cc'],
};

/** Vệt chém hình lưỡi liềm chạy từ góc a0 tới a1. */
function crescent(x, y, k, a0, a1, radius, thick) {
  const u = (atan2(y, x) - a0) / (a1 - a0), head = easeOut(min(1, k * 2.2)), tail = clamp((k - 0.28) / 0.72) ** 1.4;
  if (u > head || u < tail || head <= tail) return 0;
  const v = (u - tail) / (head - tail), w = thick * sin(PI * v ** 1.5) * (1 - k * 0.55) + 0.6;
  const d = (radius - hypot(x, y)) / w;
  return d < 0 || d > 1 ? 0 : (1 - d * 0.85) * (0.45 + 0.65 * v) * (1.15 - k * 0.5);
}
/** Nét thẳng thuôn hai đầu, đi qua gốc theo góc a. */
function cut(x, y, k, a, length, thick) {
  if (k <= 0 || k >= 1) return 0;
  const u = x * cos(a) + y * sin(a), v = -x * sin(a) + y * cos(a), head = -length + 2 * length * easeOut(min(1, k * 2.4));
  if (u > head) return 0;
  const w = thick * (1 - (u / length) ** 2) * (1 - k ** 2);
  return w <= 0.3 || abs(v) > w ? 0 : 1.15 - abs(v) / w * 0.8;
}
function fireball(x, y, k, radius) {
  const r = radius * (0.35 + 0.65 * easeOut(k)), yy = y + k * 14 + max(0, -y) * -0.25;
  const n = turbulence(x * 0.075 + 11, y * 0.075 + k * 4.5);
  return (1 - hypot(x, yy) / r) * 1.5 + (n - 0.5) * 1.5 + 0.28 - k * k * 1.7;
}
function ring(x, y, radius, thick) { return 1 - abs(hypot(x, y) - radius) / thick; }

// w, h: cỡ khung; ax, ay: gốc toạ độ trong khung; n: số khung; step: số nhịp mỗi khung
const DEFS = {
  slash: { w: 112, h: 112, ax: 50, ay: 56, n: 9, step: 2, fn: (x, y, k) => crescent(x * 0.98 + y * 0.18, y * 0.92, k, -2.2, 1.75, 50, 19) },
  upslash: { w: 112, h: 112, ax: 50, ay: 56, n: 9, step: 2, fn: (x, y, k) => crescent(x * 0.98 + y * 0.12, -y * 1.05, k, -1.9, 1.95, 48, 16) },
  cleave: { w: 120, h: 152, ax: 40, ay: 76, n: 10, step: 2, fn: (x, y, k) => crescent(x, y * 0.82, k, -2.7, 1.25, 60, 27) },
  cross: { w: 190, h: 130, ax: 95, ay: 65, n: 12, step: 2, fn: (x, y, k) => max(cut(x, y, k * 1.25, 0.52, 100, 6), cut(x, y, (k - 0.16) * 1.25, -0.52, 100, 6)) },
  thrust: {
    w: 150, h: 60, ax: 92, ay: 30, n: 9, step: 2,
    fn: (x, y, k) => {
      const head = -90 + 142 * easeOut(min(1, k * 2.4)), tail = -90 + 142 * clamp((k - 0.25) / 0.75);
      let v = 0;
      if (x < head && x > tail) { const u = (x - tail) / (head - tail), w = 6.5 * u ** 0.8 * min(1, (1 - u) * 5) * (1 - k * 0.6) + 0.4; v = 1.2 - abs(y) / w; }
      for (let i = 0; i < 3; i++) {   // các vòng khí bị mũi thương xuyên qua
        const kk = clamp((k - i * 0.09) * 1.5), r = 7 + kk * (20 - i * 3);
        if (kk > 0 && kk < 1) v = max(v, (1 - abs(hypot((x + 26 - i * 22) * 3, y) - r) / 2.6) * (1 - kk) * 1.1);
      }
      return v;
    },
  },
  claw: {
    w: 96, h: 96, ax: 48, ay: 48, n: 10, step: 2,
    fn: (x, y, k) => { let v = 0; for (let i = -1; i <= 1; i++) v = max(v, cut(x + i * 17 + (y * y) * 0.006 - 6, y - i * 5, clamp((k - (i + 1) * 0.07) * 1.15), 1.95, 42 - abs(i) * 7, 5.2)); return v; },
  },
  star: { w: 96, h: 96, ax: 48, ay: 48, n: 7, step: 2, fn: (x, y, k) => { const s = 1 - k ** 1.5; return 1.25 - sqrt(abs(x) * abs(y)) / (4.2 * s + 0.2) - hypot(x, y) / (46 * s + 1); } },
  burst: { w: 112, h: 112, ax: 56, ay: 60, n: 14, step: 3, fn: (x, y, k) => fireball(x, y, k, 46) },
  blast: { w: 160, h: 150, ax: 80, ay: 84, n: 16, step: 3, fn: (x, y, k) => fireball(x, y, k, 66) },
  ground: {   // lửa còn cháy dưới chân
    w: 96, h: 44, ax: 48, ay: 40, n: 16, step: 3,
    fn: (x, y, k) => { const n = turbulence(x * 0.13, y * 0.09 + k * 9), h = 34 * (1 - (x / 46) ** 2) * sin(PI * min(1, k * 1.15 + 0.12)); return h <= 1.5 || y > -((x / 17) ** 2) + (n - 0.5) * 4 ? 0 : (1 + y / h) * 0.9 + (n - 0.5) * 1.3; },
  },
  comet: {
    w: 84, h: 44, ax: 60, ay: 22, n: 8, step: 2, loop: true,
    fn: (x, y, k) => {
      const back = max(0, -x), n = turbulence(x * 0.12 + k * 8, y * 0.16 + 5), w = 14 - back * 0.17;
      return w <= 0 ? 0 : 1.5 - hypot(max(0, x) * 1.05, y) / w * 1.15 - back / 62 + (n - 0.5) * (0.5 + back / 30);
    },
  },
  orb: {
    w: 72, h: 52, ax: 42, ay: 26, n: 8, step: 2, loop: true,
    fn: (x, y, k) => {
      const r = hypot(x, y), core = r < 9 ? 0.16 : 0, a = atan2(y, x) + r * 0.16 + k * TAU / 3;
      const rim = 1.25 - abs(r - 11) / 3.4, arm = (0.5 + 0.5 * cos(a * 3)) * (1.15 - abs(r - 15) / 8) * 0.8;
      const tail = x < 0 ? 0.75 - abs(y) / (13 + x * 0.24) + x / 60 + (noise(x * 0.2 + k * 8, y * 0.3) - 0.5) * 0.7 : 0;
      return max(core, rim, arm, tail);
    },
  },
  vortex: {   // hút vào rồi nổ tung
    w: 128, h: 112, ax: 64, ay: 56, n: 16, step: 3,
    fn: (x, y, k) => {
      const r = hypot(x, y * 1.12), pull = k < 0.42;
      const R = pull ? 52 * (1 - k / 0.42) + 9 : 9 + 48 * easeOut((k - 0.42) / 0.58), fade = pull ? 1 : 1 - ((k - 0.42) / 0.58) ** 1.5;
      if (r > R + 4) return 0;
      const arm = 0.5 + 0.5 * cos(3 * (atan2(y, x) + r * 0.075 - k * 9));
      const core = pull && r < 12 * k / 0.42 ? 0.16 : 0, rim = (1 - abs(r - R) / 5) * 1.1;
      return max(core, (arm * 1.1 - 0.25 + (noise(x * 0.12, y * 0.12 + k * 5) - 0.5) * 0.6) * fade * min(1, r / 10), rim * fade);
    },
  },
  spikes: {   // gai bóng tối đâm lên từ mặt đất
    w: 108, h: 92, ax: 54, ay: 88, n: 14, step: 3,
    fn: (x, y, k) => {
      let v = 0;
      for (let i = -3; i <= 3; i++) {
        const kk = clamp(k * 1.35 - abs(i) * 0.05), up = kk < 0.3 ? easeOut(kk / 0.3) : 1 - clamp((kk - 0.62) / 0.38) ** 2;
        const height = (80 - abs(i) * 15 + hash(i, 4) * 12) * up, w = 7 - abs(i) * 0.7, u = (x - i * 13 - y * -i * 0.05) / (w * (1 + y / max(1, height)) + 0.01);
        if (-y < height && y <= 0 && abs(u) < 1) v = max(v, 0.28 + (u < 0 ? 0.55 : 0.12) + (abs(u) > 0.72 ? 0.35 : 0));
      }
      return v;
    },
  },
  zap: {   // tia điện toé quanh thân
    w: 112, h: 104, ax: 56, ay: 52, n: 10, step: 3,
    fn: (x, y, k, i) => {
      const r = hypot(x, y), a = atan2(y, x), R = 24 + 26 * easeOut(k);
      let v = (1 - r / (17 * (1 - k) + 1)) * 1.6;
      for (let j = 0; j < 7; j++) {
        const s = floor(r / 7), t = r / 7 - s, bend = q => (hash(q + j * 13, i) - 0.5) * 15;
        const off = turn(a - j / 7 * TAU - i * 0.5) * r - mix(bend(s), bend(s + 1), t) * min(1, r / 12);
        if (r < R * (0.6 + hash(j, i) * 0.4) && abs(off) < 40) v = max(v, 1.2 - abs(off) / 1.9 - k * 0.45);
      }
      return v;
    },
  },
  shafts: {   // các cột sáng rọi xuống lần lượt
    w: 112, h: 190, ax: 56, ay: 186, n: 16, step: 3,
    fn: (x, y, k) => {
      let v = 0;
      for (let i = 0; i < 5; i++) {
        const cx = [0, -30, 28, -15, 15][i], kk = clamp((k - i * 0.075) * 1.55), w = (i ? 6 : 13) * sin(PI * min(1, kk * 1.02)), d = abs(x - cx - (y + 90) * 0.05);
        const drop = -186 + 190 * min(1, kk * 5);
        if (kk > 0 && w > 0.5 && y < drop && d < w) v = max(v, (1.1 - d / w * 0.85) * (0.75 + 0.35 * noise(x * 0.4, y * 0.05 + k * 9)));
      }
      return v;
    },
  },
  rays: {   // chùm sáng toả tròn
    w: 140, h: 140, ax: 70, ay: 70, n: 13, step: 3,
    fn: (x, y, k) => {
      const r = hypot(x, y), a = atan2(y, x), s = sin(PI * min(1, k * 0.95 + 0.1));
      const ray = abs(cos(a * 4 + k * 1.2)) ** 14 * (1.1 - r / (66 * s + 1)), axis = 1.2 - sqrt(abs(x) * abs(y)) / (5 * s + 0.1) - r / (66 * s + 1);
      return max(ray * s, axis);
    },
  },
  circle: {   // vòng phép xoay trên mặt đất
    w: 108, h: 34, ax: 54, ay: 17, n: 24, step: 3, loop: true,
    fn: (x, y, k) => {
      const yy = y * 3.3, r = hypot(x, yy), a = atan2(yy, x) + k * TAU / 6, thin = 1.3 + abs(yy) / (r + 1) * 1.7;
      let v = max(ring(x, yy, 50, thin) * 1.2, ring(x, yy, 38, thin) * 0.95, ring(x, yy, 15, thin) * 0.8);
      if (r > 38 && r < 50) v = max(v, cos(a * 18) > 0.45 && abs(r - 44) < 3.4 ? 0.7 : 0);
      if (r < 38) for (let i = 0; i < 6; i++) { const p = a - i * TAU / 6, d = abs(r * cos(p) - 19); if (abs(r * sin(p)) < 33) v = max(v, 0.85 - d / (thin * 1.1) * 0.6); }
      return v;
    },
  },
  quake: {   // mặt đất nứt toác
    w: 132, h: 34, ax: 66, ay: 15, n: 12, step: 3,
    fn: (x, y, k) => {
      const yy = y * 3.2, r = hypot(x, yy), a = atan2(yy, x);
      let v = ring(x, yy, 8 + 56 * easeOut(k), 5) * (1 - k) * 1.2;
      for (let j = 0; j < 8; j++) {
        const s = floor(r / 9), off = turn(a - j / 8 * TAU - 0.3 - (hash(j, s) - 0.5) * 0.5) * r;
        if (r < 58 * min(1, k * 5) * (0.55 + hash(j) * 0.45) && abs(off) < 4.5 * (1 - r / 64)) v = max(v, k < 0.45 ? 1.05 - k : 0.12 * (k < 0.9));
      }
      return v;
    },
  },
  halo: {   // vòng sáng dâng dọc thân, nửa sau và nửa trước vẽ ở hai lớp
    w: 88, h: 124, ax: 44, ay: 112, n: 18, step: 3,
    fn: (x, y, k, i, half) => {
      let v = 0;
      for (let j = 0; j < 3; j++) {
        const kk = clamp(k * 1.5 - j * 0.22); if (kk <= 0 || kk >= 1) continue;
        const dy = y + kk * 92, R = 40 - kk * 12;
        if ((dy >= 0) === (half === 1)) v = max(v, (1.25 - abs(hypot(x, dy * 3.6) - R) / 4.4) * min(1, (1 - kk) * 3));
      }
      return v;
    },
  },
  breath: {   // luồng lửa phun
    w: 146, h: 84, ax: 6, ay: 42, n: 16, step: 3,
    fn: (x, y, k) => {
      const head = 136 * easeOut(min(1, k * 2.6)), tail = 136 * clamp((k - 0.6) / 0.4) ** 1.5;
      if (x < tail - 14 || x > head) return 0;
      const w = 4 + max(0, x) * 0.24, n = turbulence(x * 0.07 - k * 16, y * 0.11 + 3);
      return 1.3 - abs(y) / w * 1.05 + (n - 0.5) * 1.5 - x / 260 - clamp((tail - x + 10) / 24) - clamp((x - head + 16) / 16) * 1.2;
    },
  },
  guard: { w: 72, h: 96, ax: 24, ay: 48, n: 9, step: 2, fn: (x, y, k) => { const r = hypot(x + 20, y * 0.72), v = 1 - abs(r - 32) / (3.4 * (1 - k) + 0.6); return x < -6 ? 0 : max(v, r < 32 && (x + y) % 8 === 0 ? 0.35 : 0) * (1.2 - k); } },
};
DEFS.halo2 = { ...DEFS.halo, half: 1 };

const cache = new Map();
/** Dựng (một lần) dải khung của hiệu ứng theo bảng màu. */
function sheet(name, palette) {
  const key = `${name}|${palette}`;
  if (cache.has(key)) return cache.get(key);
  const d = DEFS[name], colors = PALETTES[palette].map(rgba), canvas = document.createElement('canvas');
  canvas.width = d.w * d.n; canvas.height = d.h;
  const ctx = canvas.getContext('2d'), image = ctx.createImageData(canvas.width, d.h), n = colors.length;
  for (let i = 0; i < d.n; i++) {
    const k = d.loop ? i / d.n : (i + 0.5) / d.n;
    for (let y = 0; y < d.h; y++) for (let x = 0; x < d.w; x++) {
      const v = d.fn(x - d.ax, y - d.ay, k, i, d.half);
      if (!(v > 0.02)) continue;
      const level = min(n - 1, floor(v * n + BAYER[(y & 3) * 4 + (x & 3)] * 0.8));
      if (level < 0) continue;
      image.data.set(colors[level], (y * canvas.width + i * d.w + x) * 4);
    }
  }
  ctx.putImageData(image, 0, 0);
  cache.set(key, canvas);
  return canvas;
}
function rgba(color) {
  if (color[0] === '#') return [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16)).concat(255);
  const [r, g, b, a] = color.match(/[\d.]+/g).map(Number);
  return [r, g, b, a * 255];
}

export class Fx {
  constructor() { this.list = []; }
  /** Dựng trước các hiệu ứng sắp dùng để lúc ra đòn không bị khựng. */
  static warm(pairs) { for (const [name, palette] of pairs) sheet(name, palette); }

  /** opt: dir (1 nhìn phải, -1 nhìn trái), back (vẽ sau nhân vật), delay (nhịp chờ), at (khung bắt đầu), scale, life (cho hiệu ứng lặp). */
  play(name, palette, x, y, opt = {}) {
    const d = DEFS[name], e = { name, palette, x, y, dir: 1, back: false, scale: 1, ...opt };
    e.age = (opt.at || 0) * d.step - (opt.delay || 0);
    e.end = opt.life || (d.loop ? Infinity : d.n * d.step);
    this.list.push(e);
    return e;
  }
  /** Cho hiệu ứng lặp tắt dần. */
  stop(e, ticks = 8) { if (e) e.end = min(e.end, e.age + ticks); }
  update(dt) {
    for (const e of this.list) e.age += dt;
    this.list = this.list.filter(e => e.age < e.end);
  }
  draw(ctx, back) {
    for (const e of this.list) {
      if (e.back !== back || e.age < 0) continue;
      const d = DEFS[e.name], i = floor(e.age / d.step), frame = d.loop ? i % d.n : min(d.n - 1, i);
      ctx.save();
      if (d.loop) ctx.globalAlpha = clamp(min(e.age / 10 + 0.3, (e.end - e.age) / 8));
      ctx.translate(Math.round(e.x), Math.round(e.y));
      ctx.scale(e.dir * e.scale, e.scale);
      ctx.drawImage(sheet(e.name, e.palette), frame * d.w, 0, d.w, d.h, -d.ax, -d.ay, d.w, d.h);
      ctx.restore();
    }
  }
}
export const FX_NAMES = Object.keys(DEFS);
