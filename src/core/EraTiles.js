// Ô đất của Cổng Thời Đại, vẽ bằng mã: bãi cát, phố đêm, lõi máy chủ, mặt trăng.
const T = 16;
const box = (g, col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
const rand = (x, y, n) => { const v = Math.sin(x * 127.1 + y * 311.7 + n * 74.7) * 43758.5; return v - Math.floor(v); };
const dots = (g, X, Y, x, y, cols, n) => { for (let i = 0; i < n; i++) box(g, cols[i % cols.length], X + Math.floor(rand(x, y, i) * 15), Y + Math.floor(rand(x, y, i + 9) * 15), 1 + i % 2, 1); };

const PAINT = {
  x(g, X, Y, x, y, at) {
    box(g, (x + y) % 2 ? '#dcc48a' : '#d8be82', X, Y, T, T); dots(g, X, Y, x, y, ['#c4a868', '#f0dca8', '#b89858'], 7);
    for (const [dx, dy, a, b, w, h] of [[0, -1, 0, 0, 16, 3], [0, 1, 0, 13, 16, 3], [-1, 0, 0, 0, 3, 16], [1, 0, 13, 0, 3, 16]]) if (at(x + dx, y + dy) === 'W') { box(g, '#f4ecd0', X + a, Y + b, w, h); box(g, '#a8d8e0', X + (dx > 0 ? 15 : a), Y + (dy > 0 ? 15 : b), dy ? 16 : 1, dy ? 1 : 16); }
  },
  a(g, X, Y, x, y) { box(g, (x + y) % 2 ? '#464a58' : '#434754', X, Y, T, T); dots(g, X, Y, x, y, ['#525868', '#3a3e4a', '#5a6070'], 6); if (rand(x, y, 3) > 0.86) { box(g, '#33363f', X + 3, Y + 8, 7, 1); box(g, '#33363f', X + 9, Y + 9, 4, 1); } },
  y(g, X, Y, x, y, at) {
    PAINT.a(g, X, Y, x, y);
    if (at(x - 1, y) === 'y' || at(x + 1, y) === 'y') { box(g, '#e8c040', X + 2, Y + 7, 12, 2); box(g, '#a88420', X + 2, Y + 9, 12, 1); } else { box(g, '#e8c040', X + 7, Y + 2, 2, 12); }
  },
  q(g, X, Y, x, y, at) {
    const front = at(x, y + 1) !== 'q', tone = ['#3a4058', '#443a50', '#34465a'][Math.floor(x / 3 + 40) % 3];
    box(g, tone, X, Y, T, T);
    if (front) {   // mặt tiền có cửa sổ
      box(g, '#1c2030', X, Y, T, 2);
      for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) box(g, rand(x * 3 + i, y * 3 + j, 1) > 0.45 ? '#ffd070' : '#20283c', X + 2 + i * 5, Y + 4 + j * 4, 3, 2);
      box(g, '#14161f', X, Y + 15, T, 1);
    } else {       // mái nhà
      box(g, 'rgba(255,255,255,.07)', X + 1, Y + 1, 14, 14);
      if (rand(x, y, 5) > 0.55) { box(g, '#20242e', X + 4, Y + 4, 8, 7); box(g, '#8a94a8', X + 5, Y + 5, 6, 4); box(g, '#5a6478', X + 6, Y + 6, 4, 2); }
      if (rand(x, y, 6) > 0.8) { box(g, '#c8d0e0', X + 12, Y + 1, 1, 8); box(g, '#ff4a4a', X + 12, Y, 1, 2); }
    }
    if (at(x - 1, y) !== 'q') box(g, '#565e78', X, Y, 1, T);
    if (at(x + 1, y) !== 'q') box(g, '#181c28', X + 15, Y, 1, T);
    if (at(x, y - 1) !== 'q') box(g, '#6a7490', X, Y, T, 1);
  },
  g(g, X, Y, x, y) { PAINT.a(g, X, Y, x, y); for (const [a, b] of [[0, 9], [5, 9], [10, 9], [2, 5], [8, 5]]) { box(g, '#4a3c22', X + a, Y + b, 6, 5); box(g, '#b89a5c', X + a + 1, Y + b, 4, 4); box(g, '#dcc08a', X + a + 1, Y + b, 4, 1); } },
  n(g, X, Y, x, y, at) {
    box(g, '#16142e', X, Y, T, T); box(g, '#1e1b3e', X + 1, Y + 1, 14, 14);
    box(g, (x + y) % 4 ? '#2e2a5c' : '#5a2a7a', X, Y, T, 1); box(g, (x + y) % 4 ? '#2e2a5c' : '#5a2a7a', X, Y, 1, T);
    if (rand(x, y, 2) > 0.72) { box(g, '#2a8a9a', X + 4, Y + 8, 8, 1); box(g, '#3ae8ff', X + 11, Y + 7, 2, 3); }
    if (at(x, y - 1) === 'v') box(g, 'rgba(0,0,0,.45)', X, Y, T, 4);
  },
  v(g, X, Y, x, y, at) {
    if (at(x, y + 1) === 'v') { box(g, '#0c0b1a', X, Y, T, T); box(g, '#1a1834', X + 2, Y + 2, 12, 12); if (at(x, y - 1) !== 'v') box(g, '#5a4ab0', X, Y, T, 1); return; }
    box(g, '#0a0916', X, Y, T, T); box(g, '#24224a', X + 1, Y + 1, 14, 14); box(g, '#5a4ab0', X, Y, T, 1);
    for (let j = 0; j < 4; j++) { box(g, '#100f24', X + 2, Y + 3 + j * 3, 12, 2); box(g, ['#3ae8ff', '#ff3aa8', '#5affa0'][Math.floor(rand(x, y, j) * 3)], X + 3 + Math.floor(rand(x, y, j + 5) * 8), Y + 3 + j * 3, 2, 1); }
  },
  j(g, X, Y, x, y, at) { PAINT.n(g, X, Y, x, y, at); box(g, '#0e5a5a', X + 2, Y + 2, 12, 12); box(g, '#1aa890', X + 3, Y + 3, 10, 10); box(g, '#0c3a40', X + 4, Y + 4, 8, 8); box(g, '#5affc8', X + 7, Y + 5, 2, 6); box(g, '#5affc8', X + 5, Y + 7, 6, 2); },
  s(g, X, Y, x, y) { box(g, (x + y) % 2 ? '#8d88a0' : '#89849c', X, Y, T, T); dots(g, X, Y, x, y, ['#a49eb8', '#756f8a', '#b8b2cc'], 7); if (rand(x, y, 4) > 0.8) { box(g, '#6a6480', X + 4, Y + 6, 4, 2); box(g, '#b0aac4', X + 4, Y + 8, 4, 1); } },
  u(g, X, Y, x, y) { PAINT.s(g, X, Y, x, y); for (const [col, a, b, w, h] of [['#b8b2cc', 3, 2, 10, 13], ['#b8b2cc', 1, 4, 14, 9], ['#4a4460', 3, 3, 10, 10], ['#4a4460', 2, 5, 12, 6], ['#5e5876', 4, 8, 8, 5]]) box(g, col, X + a, Y + b, w, h); },
  k(g, X, Y, x, y) { PAINT.s(g, X, Y, x, y); for (const [col, a, b, w, h] of [['#241a3c', 2, 13, 13, 2], ['#3a2a5e', 2, 6, 12, 8], ['#5a4290', 4, 2, 6, 11], ['#7a5cc0', 5, 3, 2, 9], ['#4a3478', 10, 7, 4, 6], ['#e08aff', 6, 5, 1, 3], ['#e08aff', 11, 9, 1, 2]]) box(g, col, X + a, Y + b, w, h); },
  z(g, X, Y, x, y) { PAINT.s(g, X, Y, x, y); for (const [col, a, b, w, h] of [['#2a2440', 3, 11, 10, 4], ['#c8d0e8', 4, 10, 8, 3], ['#7a84a8', 7, 3, 2, 8], ['#ffe08a', 6, 1, 4, 3], ['#fff', 7, 1, 2, 2]]) box(g, col, X + a, Y + b, w, h); },
  X(g, X, Y, x, y, at) { PAINT.x(g, X, Y, x, y, at); for (const [col, a, b, w, h] of [['#7a5a30', 1, 13, 14, 2], ['#a8824a', 1, 5, 14, 8], ['#c8a468', 3, 2, 10, 9], ['#e8cc90', 4, 2, 6, 3], ['#8a6a3a', 9, 6, 2, 7], ['#8a6a3a', 4, 9, 4, 1]]) box(g, col, X + a, Y + b, w, h); },
  J(g, X, Y, x, y, at) { PAINT.x(g, X, Y, x, y, at); for (const [col, a, b, w, h] of [['rgba(60,40,10,.35)', 3, 13, 10, 2], ['#7a5028', 7, 6, 2, 8], ['#a87a40', 7, 8, 1, 5], ['#2a6a30', 1, 4, 14, 2], ['#3f8a3a', 2, 2, 5, 2], ['#3f8a3a', 9, 2, 5, 2], ['#2a6a30', 0, 6, 3, 2], ['#2a6a30', 13, 6, 3, 2], ['#6ab84a', 5, 1, 6, 3]]) box(g, col, X + a, Y + b, w, h); },
  '*'(g, X, Y, x, y) { box(g, (x + y) % 2 ? '#e4ecf6' : '#dfe8f4', X, Y, T, T); dots(g, X, Y, x, y, ['#ffffff', '#c4d2e6', '#d0dcee'], 6); if (rand(x, y, 7) > 0.85) box(g, '#b8c8e0', X + 3, Y + 9, 8, 1); },
  Y(g, X, Y, x, y) { PAINT['*'](g, X, Y, x, y); for (const [col, a, b, w, h] of [['#a8b8d0', 3, 14, 10, 1], ['#5a3c24', 7, 12, 2, 3], ['#1f5048', 2, 9, 12, 4], ['#2a6a58', 4, 5, 8, 5], ['#2a6a58', 6, 1, 4, 5], ['#ffffff', 2, 9, 5, 1], ['#ffffff', 5, 5, 4, 1], ['#ffffff', 6, 1, 3, 2], ['#ffffff', 9, 9, 3, 1]]) box(g, col, X + a, Y + b, w, h); },
  '^'(g, X, Y, x, y) {
    PAINT['*'](g, X, Y, x, y); const peak = 1 + Math.floor(rand(x, y, 2) * 4);
    for (let j = peak; j < 16; j++) { const w = Math.min(8, 1 + (j - peak) * 0.62); box(g, j < peak + 5 ? '#ffffff' : '#a8b8d4', X + 8 - Math.round(w), Y + j, Math.round(w), 1); box(g, j < peak + 4 ? '#c8d6ea' : '#6c7c9e', X + 8, Y + j, Math.round(w), 1); }
  },
  i(g, X, Y, x, y, at) {
    box(g, (x + y) % 2 ? '#a4d4ee' : '#9ccde9', X, Y, T, T); box(g, '#d4f0ff', X + 2 + Math.floor(rand(x, y, 1) * 6), Y + 3, 6, 1); box(g, '#d4f0ff', X + 1 + Math.floor(rand(x, y, 2) * 8), Y + 11, 4, 1);
    if (rand(x, y, 3) > 0.7) { box(g, '#6ea8cc', X + 5, Y + 6, 1, 4); box(g, '#6ea8cc', X + 6, Y + 9, 4, 1); }
    for (const [dx, dy, a, b, w, h] of [[0, -1, 0, 0, 16, 1], [0, 1, 0, 15, 16, 1], [-1, 0, 0, 0, 1, 16], [1, 0, 15, 0, 1, 16]]) if (at(x + dx, y + dy) !== 'i') box(g, '#eefaff', X + a, Y + b, w, h);
  },
  '='(g, X, Y, x, y, at) {
    for (let j = 0; j < 4; j++) { box(g, ['#a8743c', '#9c6a34', '#b07c44', '#a06e38'][(j + y) % 4], X, Y + j * 4, T, 4); box(g, '#7a4e24', X, Y + j * 4 + 3, T, 1); }
    box(g, '#7a4e24', X + (x + y) % 3 * 5 + 2, Y, 1, 3); box(g, '#7a4e24', X + (x * 2 + y) % 3 * 5 + 1, Y + 8, 1, 3);
    for (const [dx, dy, a, b, w, h] of [[0, -1, 0, 0, 16, 2], [0, 1, 0, 12, 16, 4], [-1, 0, 0, 0, 2, 16], [1, 0, 14, 0, 2, 16]]) if (at(x + dx, y + dy) === 'W') { box(g, '#54331a', X + a, Y + b, w, h); box(g, '#d8a860', X + a, Y + b, w > 4 ? 16 : 1, h > 4 ? 16 : 1); }
  },
  I(g, X, Y, x, y, at) { PAINT['='](g, X, Y, x, y, at); for (const [col, a, b, w, h] of [['rgba(30,16,4,.4)', 3, 12, 11, 3], ['#54331a', 5, 2, 6, 12], ['#8a5a2c', 6, 2, 3, 12], ['#c89858', 6, 2, 1, 12], ['#e8dcc0', 1, 0, 14, 4], ['#c8b890', 1, 3, 14, 1]]) box(g, col, X + a, Y + b, w, h); },
  _(g, X, Y, x, y) { box(g, '#3a3a42', X, Y, T, T); dots(g, X, Y, x, y, ['#54545e', '#2a2a30', '#62626c'], 9); for (const a of [1, 6, 11]) box(g, '#5c4028', X + a, Y + 1, 3, 14); for (const b of [3, 11]) { box(g, '#c0c8d4', X, Y + b, T, 1); box(g, '#6a7280', X, Y + b + 1, T, 1); } },
  U(g, X, Y, x, y) { PAINT.a(g, X, Y, x, y); for (const [col, a, b, w, h] of [['#23252e', 1, 13, 14, 2], ['#5a5e6c', 1, 8, 6, 6], ['#7a8090', 2, 7, 4, 3], ['#6a6e7c', 7, 5, 6, 9], ['#9298a8', 8, 4, 4, 3], ['#4a4e5a', 11, 9, 4, 5], ['#c87840', 5, 4, 1, 5], ['#c87840', 12, 3, 1, 5]]) box(g, col, X + a, Y + b, w, h); },
  D(g, X, Y, x, y, at) { PAINT.n(g, X, Y, x, y, at); for (const [col, a, b, w, h] of [['#0a0916', 0, 1, 16, 14], ['#8a2a4a', 1, 2, 14, 12], ['#b83a5a', 1, 2, 14, 2], ['#0a0916', 7, 2, 2, 12], ['#ffb0c0', 6, 6, 4, 4], ['#5a1020', 7, 7, 2, 2]]) box(g, col, X + a, Y + b, w, h); },
  t(g, X, Y, x, y, at) { (at(x + 1, y) === 'a' || at(x - 1, y) === 'a' ? PAINT.a : PAINT.n)(g, X, Y, x, y, at); for (const [col, a, b, w, h] of [['#0a0916', 2, 3, 12, 12], ['#3a3e6a', 3, 10, 10, 4], ['#5a60a0', 3, 10, 10, 1], ['#0c4a3a', 3, 4, 10, 6], ['#5affa0', 4, 5, 6, 1], ['#5affa0', 4, 7, 8, 1], ['#ffd860', 5, 12, 2, 1], ['#ff5a6a', 9, 12, 2, 1]]) box(g, col, X + a, Y + b, w, h); },
  Q(g, X, Y, x, y, at) { box(g, (x + y) % 2 ? '#2e2648' : '#2a2342', X, Y, T, T); box(g, '#3e3462', X, Y, T, 1); box(g, '#3e3462', X, Y, 1, T); if (rand(x, y, 3) > 0.7) { box(g, '#5a4a90', X + 4, Y + 4, 8, 8); box(g, '#241c3a', X + 5, Y + 5, 6, 6); } if (rand(x, y, 5) > 0.88) box(g, '#7affd0', X + 7, Y + 7, 2, 2); if (at(x, y - 1) === 'Z') box(g, 'rgba(0,0,0,.45)', X, Y, T, 4); },
  Z(g, X, Y, x, y, at) {
    if (at(x, y + 1) === 'Z') { box(g, '#120c22', X, Y, T, T); box(g, '#1e1634', X + 2, Y + 2, 12, 12); return; }
    box(g, '#120c22', X, Y, T, T); box(g, '#4a3a78', X + 1, Y + 1, 14, 13); box(g, '#6a56a8', X + 1, Y + 1, 14, 2); box(g, '#2a2048', X + 4, Y + 5, 8, 8); box(g, rand(x, y, 1) > 0.5 ? '#7affd0' : '#c07aff', X + 7, Y + 6, 2, 6);
  },
  e(g, X, Y, x, y, at) { ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => at(x + a, y + b) === 'Q') ? PAINT.Q : at(x + 1, y) === 'a' ? PAINT.a : PAINT.s)(g, X, Y, x, y, at); for (const [col, a, b, w, h] of [['#1a0c30', 2, 4, 12, 9], ['#1a0c30', 4, 2, 8, 13], ['#8a4aff', 3, 5, 10, 7], ['#8a4aff', 5, 3, 6, 11], ['#2a0c5a', 5, 6, 6, 5], ['#e0b0ff', 7, 7, 2, 3]]) box(g, col, X + a, Y + b, w, h); },
};
export const paintEra = (g, c, x, y, noise, at) => PAINT[c]?.(g, x * T, y * T, x, y, at);

/** Đèn nhấp nháy, vẽ mỗi khung hình trên quân. */
export function moodEra(ctx, grid, tick) {
  for (let y = 0; y < grid.h; y++) for (let x = 0; x < grid.w; x++) {
    const c = grid.code(x, y), X = x * T, Y = y * T, k = 0.5 + 0.5 * Math.sin(tick / 20 + x + y);
    if (c === 'j') { ctx.fillStyle = `rgba(90,255,200,${0.1 + k * 0.16})`; ctx.fillRect(X, Y, T, T); }
    if (c === 'z') { ctx.fillStyle = `rgba(255,224,138,${0.08 + k * 0.16})`; ctx.fillRect(X - 2, Y - 2, 20, 20); }
    if (c === 'v' && (x * 7 + y * 3 + (tick >> 4)) % 11 === 0) { ctx.fillStyle = '#ffffff'; ctx.fillRect(X + 4 + x % 7, Y + 6, 2, 1); }
    if (c === 'e') { ctx.fillStyle = `rgba(190,120,255,${0.14 + k * 0.24})`; ctx.fillRect(X + 1, Y + 1 - Math.round(k * 3), 14, 14); }
    if (c === 't') { ctx.fillStyle = `rgba(90,255,160,${0.05 + k * 0.2})`; ctx.fillRect(X + 2, Y + 2, 12, 9); }
    if (c === 'n' && (x * 5 + y * 9 - (tick >> 3)) % 37 === 0) { ctx.fillStyle = 'rgba(58,232,255,.5)'; ctx.fillRect(X, Y, T, 1); }
  }
}
