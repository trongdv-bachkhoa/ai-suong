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
};
export const paintEra = (g, c, x, y, noise, at) => PAINT[c]?.(g, x * T, y * T, x, y, at);

/** Đèn nhấp nháy, vẽ mỗi khung hình trên quân. */
export function moodEra(ctx, grid, tick) {
  for (let y = 0; y < grid.h; y++) for (let x = 0; x < grid.w; x++) {
    const c = grid.code(x, y), X = x * T, Y = y * T, k = 0.5 + 0.5 * Math.sin(tick / 20 + x + y);
    if (c === 'j') { ctx.fillStyle = `rgba(90,255,200,${0.1 + k * 0.16})`; ctx.fillRect(X, Y, T, T); }
    if (c === 'z') { ctx.fillStyle = `rgba(255,224,138,${0.08 + k * 0.16})`; ctx.fillRect(X - 2, Y - 2, 20, 20); }
    if (c === 'v' && (x * 7 + y * 3 + (tick >> 4)) % 11 === 0) { ctx.fillStyle = '#ffffff'; ctx.fillRect(X + 4 + x % 7, Y + 6, 2, 1); }
    if (c === 'n' && (x * 5 + y * 9 - (tick >> 3)) % 37 === 0) { ctx.fillStyle = 'rgba(58,232,255,.5)'; ctx.fillRect(X, Y, T, 1); }
  }
}
