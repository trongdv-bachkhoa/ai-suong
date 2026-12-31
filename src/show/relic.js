// Mười chiêu thần khí: chính món đồ (assets/relics.png, đúng dáng đang mang) lớn lên giữa sân rồi giáng xuống. Viết cùng cách với skills.js.
// RELIC[tướng]() trả về độ dài (ms). Món được vẽ bằng S.relic(x, y, góc, phóng, mờ, màu phủ), do Stage.js đặt cho đúng tướng và dáng.
import { GY, PI, S, TAU, add, alpha, at, beam, boom, circle, clamp, cos, crack, cut, dark, disc, ease, finish, flash, halo, hit, lit, min, mix, petals, pillar, poly, pose, proj, rays, ring, rnd, rocks, sfx, shake, sin, slash, smoke, spark, spike, tint, tw, c } from './fx.js';
import { HX, FX, fc, dash, home, many, wingsFx } from './skills.js';

/** Món đồ trên sân: đổi x, y, r (góc), k (phóng), a (mờ) bằng tw(); luôn có quầng sáng màu của nó phía sau. */
function item(life, o = {}) {
  const R = { x: HX - 34, y: GY - 96, r: 0, k: 0.55, a: 1, g: 1, white: 0, tail: 0, ...o }, col = S.relicCol, old = [];
  add(life, k => {
    const a = R.a * min(1, (1 - k) * 8);
    if (a <= 0) return;
    halo(R.x, R.y, 74 * R.k + 12 * sin(S.t / 90), col, 0.55 * a * R.g);
    if (R.tail) { old.push([R.x, R.y, R.r, R.k]); if (old.length > 7) old.shift(); old.forEach((p, i) => S.relic(...p, a * 0.09 * (i + 1), col)); }
    S.relic(R.x, R.y + (R.tail ? 0 : sin(S.t / 160) * 2), R.r, R.k, a);
    if (R.white > 0) S.relic(R.x, R.y, R.r, R.k, a * R.white, 'white');
  }, { z: R.z || 3 });
  return R;
}
/** Mở màn chung: món đồ bay lên khỏi vai, sáng lòa rồi lớn dần. */
function call(life, to, o = {}, ms = 460) {
  const R = item(life, { ...o, white: 0.9 }), col = S.relicCol;
  dark(0.6); pose('raise', ms + 260); sfx('charge'); ring(HX, GY, 64, col, { flat: 0.24 }); spark(18, R.x, R.y, [col, '#fff'], { v: 3, g: -0.02, life: 700 });
  tw(R, { white: 0 }, 420); tw(R, to, ms, 'back');
  return R;
}
const last = (o = {}) => finish(24, { col: S.relicCol, shake: 20, ...o });
const leaf = (x, y, a, n, col) => poly([[x, y], [x + cos(a) * n * 0.5 - sin(a) * n * 0.14, y + sin(a) * n * 0.5 + cos(a) * n * 0.14], [x + cos(a) * n, y + sin(a) * n], [x + cos(a) * n * 0.5 + sin(a) * n * 0.1, y + sin(a) * n * 0.5 - cos(a) * n * 0.1]], col);

export const RELIC = {
  // Gươm lớn chọc trời, chín bóng gươm xòe thành quạt rồi cùng bổ xuống
  accor: () => {
    const col = S.relicCol, R = call(2100, { x: HX + 26, y: GY - 104, k: 1.25 }), F = { a: 0, o: 0 };
    add(1500, k => { for (let i = -4; i <= 4; i++) if (i) S.relic(R.x + sin(i * F.o) * 62, R.y + 40 - cos(i * F.o) * 62, i * F.o, 0.62, F.a * (1 - Math.abs(i) * 0.12) * min(1, (1 - k) * 9), i % 2 ? col : null); }, { z: 2 });
    at(420, () => { tw(F, { a: 0.7, o: 0.34 }, 460, 'back'); rays(R.x, R.y, col, 900); sfx('holy'); });
    many(4, 110, i => { const n = (i - 1.5) * 26; proj(R.x + n, R.y - 40, FX + n * 0.5, GY - 40, 170, (x, y, a) => S.relic(x, y, a + PI / 2, 0.5, 0.9), () => { hit(8); spark(8, FX + n * 0.5, GY - 40, [col, '#fff'], { v: 3 }); }); sfx('whoosh'); }, 900);
    at(1420, () => { pose('wind', 160); tw(F, { a: 0 }, 120); tw(R, { r: -0.7, k: 1.7, y: GY - 118 }, 180, 'out'); });
    at(1620, () => { R.tail = 1; pose('hit', 500); tw(R, { x: FX - 34, y: GY - 58, r: 2 }, 130, 'in'); sfx('slash'); });
    at(1740, () => { slash(FX - 10, GY - 52, 1.1, 190, col, { w: 18, life: 420 }); cut(FX - 60, GY - 140, FX + 40, GY + 6, '#fff', 6, 500); flash(0.7, '#e0f6ff'); last(); dark(0); crack(FX, 110, col); for (let i = 0; i < 6; i++) at(i * 45, () => { add(420, k => spike(FX + i * 20, GY, -PI / 2, 0, 70 * (1 - k * k), 9 * (1 - k), i % 2 ? '#fff' : col), { z: 3 }); }); tw(R, { a: 0 }, 260); });
    return 2350;
  },
  // Nỏ thần kéo căng, một loạt tên bay lên trời rồi đổ xuống như mưa, cuối cùng là mũi tên lớn
  dean: () => {
    const col = S.relicCol, R = call(2200, { x: HX + 34, y: GY - 74, k: 1.05, r: PI / 2 - 0.9 }), shaft = (x, y, a, n, C = col) => { lit(() => { poly([[x - cos(a) * n - sin(a) * 2, y - sin(a) * n + cos(a) * 2], [x, y], [x - cos(a) * n + sin(a) * 2, y - sin(a) * n - cos(a) * 2]], C); }); poly([[x + cos(a) * 5, y + sin(a) * 5], [x - sin(a) * 3, y + cos(a) * 3], [x + sin(a) * 3, y - cos(a) * 3]], '#fff'); };
    circle(HX + 34, GY - 74, 46, col, 1300);
    many(8, 60, i => { proj(R.x + 20, R.y - 30, R.x + 70 + i * 9, -30, 200, (x, y, a) => shaft(x, y, a, 26), null); sfx('shot'); tw(R, { x: HX + 29 }, 25, 'out', () => tw(R, { x: HX + 34 }, 25)); }, 440);
    many(26, 30, i => { const x = FX + rnd(-54, 54); proj(x - 46, -20, x, GY - rnd(0, 8), 190, (X, Y, a) => shaft(X, Y, a, 30, i % 3 ? col : '#fff0b0'), () => { spark(4, x, GY, [col, '#fff'], { v: 2, life: 300 }); add(500, k => alpha(1 - k, () => shaft(x, GY + 2, 1.35, 22)), { z: 2 }); if (i % 5 === 0) { hit(7); shake(4); } }); if (i % 3 === 0) sfx('whoosh'); }, 960);
    at(1500, () => { tw(R, { r: PI / 2, k: 1.5, y: GY - 56, x: HX + 40 }, 260, 'back'); sfx('charge'); pose('wind', 330); });
    at(1870, () => { pose('hit', 500); flash(0.4, '#fff2c0'); proj(R.x + 30, GY - 52, FX, GY - 48, 90, (x, y, a) => { halo(x, y, 40, col); shaft(x + 12, y, a, 90); }, () => { last(); dark(0); beam(HX + 60, GY - 50, 420, GY - 50, 9, col, 420); boom(FX, GY - 48, 34); tw(R, { a: 0 }, 300); }); });
    return 2450;
  },
  // Sách mở, trang giấy cuốn địch vào giữa rồi gập lại
  silke: () => {
    const col = S.relicCol, R = call(2250, { x: FX, y: GY - 126, k: 1.15 }, {}, 620), P = { r: 96, a: 0 };
    circle(FX, GY, 70, col, 1900, { flat: 0.24 }); tint('#2a0a4a', 0.35, 1900, 0);
    tw(P, { a: 1 }, 400); at(700, () => tw(P, { r: 34 }, 1000, 'in'));
    add(1800, k => { for (let i = 0; i < 22; i++) { const t = S.t / 260 + i * 0.62, q = P.r * (0.6 + (i % 5) * 0.12), x = FX + cos(t) * q, y = GY - 20 - (i * 31 % 100) - sin(t) * 9, w = 7 * cos(t * 1.7), front = sin(t) > 0; alpha(P.a * min(1, (1 - k) * 8) * (front ? 1 : 0.5), () => { poly([[x - w, y - 9], [x + w, y - 7], [x + w, y + 8], [x - w, y + 6]], i % 4 ? '#f4eaff' : col); c.fillStyle = '#6a4a9a'; for (const j of [-4, 0, 4]) c.fillRect(x - Math.abs(w) * 0.6, y + j - 1, Math.abs(w) * 1.2, 1); }); } }, { z: 3 });
    many(6, 170, () => { hit(6); S.foe.tint = 120; const [x, y] = fc(); spark(10, x, y, [col, '#fff', '#5a2a9a'], { v: 2.4 }); sfx('slash'); }, 640);
    at(1720, () => { tw(R, { y: GY - 60, k: 1.7 }, 180, 'in'); sfx('whoosh'); });
    at(1900, () => { S.gray = 1; sfx('beep'); R.a = 0; }); at(2010, () => { S.gray = 0; flash(0.6, '#f0dcff'); last({ stay: true }); dark(0); pillar(FX, 34, col, 800); for (let i = 0; i < 16; i++) { const a = i * TAU / 16; proj(FX, GY - 50, FX + cos(a) * 170, GY - 50 + sin(a) * 120, 560, (x, y, q, k) => { const w = 7 * cos(k * 16); poly([[x - w, y - 8], [x + w, y - 8], [x + w, y + 8], [x - w, y + 8]], '#f4eaff'); }, null, { e: 'out' }); } });
    return 2650;
  },
  // Tre mọc thành hàng tới chân địch, giáo tre cháy lửa xuyên qua
  lucas: () => {
    const col = S.relicCol, R = call(2100, { x: HX + 4, y: GY - 112, k: 1.2 });
    sfx('heavy');
    many(9, 80, i => { const x = HX + 34 + i * 13 + rnd(-3, 3), h = 60 + i * 9 + rnd(0, 16), side = i % 2 ? 1 : -1; shake(3); rocks(3, x, undefined, 3); sfx('hit');
      add(1500 - i * 70, k => { const g = ease.out(min(1, k * 6)), H = h * g, a = min(1, (1 - k) * 5); alpha(a, () => { for (let y = 0; y < H; y += 11) { const b = min(10, H - y), lean = y * 0.05 * side; c.fillStyle = '#2a2408'; c.fillRect(x - 4 + lean, GY - y - b, 8, b); c.fillStyle = y / h > 0.5 ? '#ffe27a' : '#d8b440'; c.fillRect(x - 3 + lean, GY - y - b + 1, 5, b - 1); c.fillStyle = '#fff6c0'; c.fillRect(x - 2 + lean, GY - y - b + 2, 1, b - 3); } if (g > 0.8) for (const s of [-1, 1]) leaf(x + h * 0.05 * side, GY - H + 8, -PI / 2 + s * 1.1 + sin(S.t / 150) * 0.1, 18, '#a8c84a'); }); }, { z: x > FX - 20 ? 3 : 2 }); if (i > 5) hit(9); }, 480);
    at(1300, () => { tw(R, { r: PI / 2, x: HX - 6, y: GY - 48, k: 1.35 }, 240, 'back'); pose('wind', 340); sfx('charge'); });
    at(1640, () => { pose('hit', 420); R.tail = 1; dash(FX - 40, 130); tw(R, { x: FX + 20 }, 130, 'in'); for (let i = 0; i < 12; i++) at(i * 10, () => spark(4, R.x - 40, GY - 48 + rnd(-10, 10), ['#ff7a2a', '#ffd060', '#fff'], { v: 2.6, life: 520, g: -0.03 })); });
    at(1770, () => { last(); dark(0); flash(0.5, '#ffe0a0'); boom(FX + 10, GY - 44, 42); cut(HX, GY - 48, 420, GY - 48, col, 8, 480); tw(R, { x: 400, a: 0 }, 260, 'out'); petals(26, ['#a8c84a', '#ffe27a'], 1000, { long: 1.6, wind: 2 }); });
    at(2100, () => home()); return 2450;
  },
  // Hai chị em bóng đỏ lướt chéo, song gươm quay như bánh xe, một dấu thập khổng lồ
  rina: () => {
    const col = S.relicCol, R = call(1900, { x: HX + 30, y: GY - 84, k: 0.95 });
    at(470, () => { R.tail = 1; tw(R, { x: FX, y: GY - 52, r: TAU * 2 }, 330, 'in'); sfx('whoosh'); });
    many(6, 85, i => { hit(5); tw(R, { r: R.r + 2.4 }, 80, 'line'); slash(...fc(), i * 1.1, 96, i % 2 ? col : '#ffd0a0', { w: 8 }); sfx('slash'); }, 800);
    at(1290, () => { tw(R, { x: FX, y: GY - 150, k: 0.7, r: R.r + 5 }, 240, 'out'); });
    many(4, 95, i => { dash(FX + (i % 2 ? -62 : 62), 60); S.hero.flip = !(i % 2); hit(7); const [x, y] = fc(), s = i % 2 ? 1 : -1; cut(x - 80 * s, y - 20 + i * 12, x + 80 * s, y - 30 + i * 14, i % 2 ? col : '#fff', 4, 260); sfx('slash'); }, 1300);
    at(1700, () => { S.hero.flip = false; tw(R, { y: GY - 56, k: 1.6 }, 110, 'in'); });
    at(1810, () => { const [x, y] = [FX, GY - 50]; cut(x - 130, y - 90, x + 130, y + 90, col, 9, 760); cut(x + 130, y - 90, x - 130, y + 90, '#ffd0a0', 9, 760); flash(0.6, '#ffe0e0'); last(); dark(0); petals(34, ['#ff6a6a', '#c01830', '#ffd0a0'], 1200, { long: 1.6, wind: 1 }); tw(R, { a: 0, k: 2 }, 260); });
    at(2160, () => { S.hero.flip = false; home(); }); return 2450;
  },
  // Búa lớn bằng cả ngôi nhà rơi từ trên trời
  boren: () => {
    const col = S.relicCol, R = call(2100, { x: HX + 10, y: GY - 120, k: 1.1 });
    at(520, () => { tw(R, { y: -130 }, 260, 'in'); sfx('whoosh'); });
    add(1200, k => { const q = min(1, k * 1.6); alpha(0.5 * q, () => disc(FX, GY + 2, 20 + 66 * q, '#000', 6 + 12 * q)); }, { z: 0 });
    many(7, 110, i => { shake(3 + i); spark(5, FX + rnd(-60, 60), GY, ['#ffb060', '#8a7060'], { v: 2, g: -0.05 }); if (i > 2) rocks(2, FX + rnd(-50, 50), undefined, 2); }, 700);
    at(1440, () => { R.x = FX - 6; R.y = -170; R.k = 2.3; R.r = PI; tw(R, { y: GY - 76 }, 170, 'in'); });
    at(1610, () => { hit(34); flash(0.8, '#fff0c8'); shake(18); crack(FX, 150, col); rocks(26, FX, undefined, 8); boom(FX, GY - 10, 54, ['#8a5a2a', '#ffb060', '#fff0c0']); ring(FX, GY, 190, col, { flat: 0.2, w: 9, life: 700 }); smoke(FX, GY - 10, 20); });
    at(1800, () => { last(); dark(0); tw(R, { a: 0 }, 420); for (let i = 0; i < 9; i++) { const a = -PI + i * PI / 8; add(760, k => spike(FX, GY, a, 6, 110 * ease.out(min(1, k * 5)) * (1 - k * 0.3), 10 * (1 - k), i % 2 ? '#6a4a30' : col), { z: 3 }); } });
    return 2450;
  },
  // Gậy hai đầu: đầu sinh rắc nắng cho mình, đầu tử trỏ một cái
  sisa: () => {
    const col = S.relicCol, R = call(2150, { x: HX + 20, y: GY - 104, k: 1.2 });
    at(440, () => { pillar(HX, 34, '#a8ffb0', 900); circle(HX, GY, 56, '#a8ffb0', 1000, { flat: 0.24 }); sfx('holy'); petals(20, ['#d0ffc0', '#ffe9a0'], 1300, { wind: 0.4 }); for (let i = 0; i < 14; i++) at(i * 45, () => spark(2, HX + rnd(-24, 24), GY - rnd(0, 20), ['#a8ffb0', '#fff'], { v: 1.2, g: -0.08, life: 900 })); });
    at(1060, () => { sfx('whoosh'); tw(R, { x: FX, y: GY - 142, r: PI, k: 1.35 }, 420, 'back'); tint('#1a0a2a', 0.4, 1000, 0); });
    at(1500, () => { S.slow = 0.5; circle(FX, GY - 142, 40, '#ff8a6a', 700); });
    many(5, 60, () => { hit(7); }, 1600);
    at(1600, () => { beam(FX, GY - 120, FX, GY + 4, 22, col, 520); });
    at(1900, () => { S.slow = 1; last({ stay: true }); dark(0); flash(0.7, '#fff6d0'); pillar(FX, 60, '#ffe08a', 800); rays(FX, GY - 60, col, 800); ring(FX, GY, 160, col, { flat: 0.22, w: 6 }); tw(R, { y: GY - 190, a: 0 }, 500); });
    return 2550;
  },
  // Cắm cờ xuống, lau trắng mọc khắp sân, bóng lũ trẻ cưỡi trâu ùa qua
  young: () => {
    const col = S.relicCol, R = call(2200, { x: HX - 18, y: GY - 76, k: 1.3, r: 0.06 }), N = { g: 0 };
    at(460, () => { shake(8); crack(HX - 18, 40, col); sfx('heavy'); ring(HX - 18, GY, 200, '#fff', { flat: 0.2, life: 800 }); tw(N, { g: 1 }, 620, 'back'); });
    add(1950, k => { const a = min(1, (1 - k) * 6); alpha(a, () => { for (let i = 0; i < 46; i++) { const x = 76 + i * 5.6, h = (34 + (i * 37 % 26)) * N.g, w = sin(S.t / 170 + i * 0.5) * 6 + 7 * N.g, y = GY + 4 + (i % 3) * 3; c.strokeStyle = '#7a8a4a'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x, y - h * 0.6, x + w, y - h); c.stroke(); leaf(x + w * 0.7, y - h * 0.8, -1.1 + w * 0.03, 17 * N.g, i % 3 ? '#f4f6ff' : '#c8dcf8'); } }); }, { z: 3 });
    many(6, 130, i => { const y = GY - (i % 2) * 7, big = 0.8 + (i % 3) * 0.16; proj(HX - 110, y, 440, y, 620, (x, Y, a, k) => { const b = Math.abs(sin(k * 22 + i)) * 5, d = (X, YY, r, ry) => disc(x + X * big, Y - b - YY * big, r * big, '#bfe0ff', ry * big); alpha(0.72, () => { d(0, 16, 20, 9); d(20, 21, 8, 6); d(-2, 34, 6, 9); d(-1, 47, 5, 5); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 22 * big, Y - b - 26 * big); c.quadraticCurveTo(x + 32 * big, Y - b - 40 * big, x + 20 * big, Y - b - 42 * big); c.stroke(); for (const q of [-12, -4, 8, 14]) c.fillStyle = '#bfe0ff', c.fillRect(x + (q + sin(k * 30 + q) * 4) * big, Y - b - 9 * big, 4, 9 * big + b); }); }); at(360, () => { hit(6); shake(5); S.foe.tint = 0; }); sfx('hit'); }, 760);
    at(1640, () => { tw(R, { r: -0.5, k: 1.5, y: GY - 90 }, 180); pose('wind', 200); });
    at(1850, () => { pose('hit', 500); tw(R, { r: 1.2, x: HX + 30 }, 120, 'in'); wingsFx(FX, GY - 46, '#dff0ff', 700, 80); });
    at(1930, () => { last(); dark(0); flash(0.6, '#eaf6ff'); petals(60, ['#ffffff', '#d0e4ff'], 1500, { long: 2, wind: 3 }); cut(HX, GY - 20, 420, GY - 80, col, 9, 500); tw(R, { a: 0 }, 400); });
    return 2550;
  },
  // Thương cháy đỏ dựng lên như mặt trời, trăm con chim lửa lao theo
  mai: () => {
    const col = S.relicCol, R = call(2150, { x: 200, y: GY - 130, k: 1.25 }, {}, 560), Q = { r: 0 };
    add(1750, k => alpha(min(1, (1 - k) * 7), () => { halo(200, GY - 130, Q.r * 2.2, '#ff8a3a', 0.8); lit(() => { for (let i = 0; i < 18; i++) alpha(0.4, () => spike(200, GY - 130, i * TAU / 18 + S.t * 0.0009, Q.r * 0.7, Q.r * (i % 2 ? 1.4 : 1.9), Q.r * 0.12, i % 2 ? '#ffb040' : '#ff6a4a')); }); disc(200, GY - 130, Q.r, '#ff9a3a'); disc(200, GY - 130, Q.r * 0.8, '#ffdc7a'); }), { z: 2 });
    at(320, () => { tw(Q, { r: 44 }, 620, 'back'); sfx('holy'); });
    many(10, 85, i => { const a = -0.3 - i * 0.29, x0 = 200 + cos(a) * 60, y0 = GY - 130 + sin(a) * 50; proj(x0, y0, FX + rnd(-18, 18), GY - 44 + rnd(-18, 18), 330, (x, y, q, k) => { const f = sin(k * 26) * 9; c.save(); c.translate(x, y); c.rotate(q); poly([[9, 0], [-7, -3], [-12, 0], [-7, 3]], '#fff0b0'); poly([[2, 0], [-9, -8 - f], [-4, 0]], '#ffb040'); poly([[2, 0], [-9, 8 + f], [-4, 0]], '#ff7a3a'); c.restore(); }, () => { hit(4); spark(7, FX, GY - 44, ['#ffb040', '#ff6a4a', '#fff'], { v: 3, g: -0.03 }); }, { e: 'in', arc: 20, trail: ['#ff7a2a', '#ffd060'] }); }, 640);
    at(1480, () => { tw(R, { x: HX + 40, y: GY - 150, r: 2.3, k: 1.35 }, 220, 'back'); sfx('charge'); tw(Q, { r: 60 }, 240); });
    at(1780, () => { R.tail = 1; tw(R, { x: FX - 8, y: GY - 48 }, 110, 'in'); });
    at(1880, () => { last(); dark(0); flash(0.8, '#ffe8b0'); boom(FX, GY - 40, 56); pillar(FX, 46, '#ffa04a', 900); rays(FX, GY - 46, '#ffd86a', 1000); petals(34, ['#ffb040', '#ff7a5a', '#fff0b0'], 1300, { long: 1.8, wind: 1 }); tw(R, { a: 0 }, 420); });
    return 2550;
  },
  // Ấn lớn đóng xuống ba lần, lần cuối để lại dấu son
  mistking: () => {
    const col = S.relicCol, R = call(2250, { x: FX, y: GY - 150, k: 1.15 }, {}, 520), M = { a: 0, r: 60 };
    circle(FX, GY, 78, col, 1900, { flat: 0.24 }); tint('#140a34', 0.45, 1900, 0);
    many(16, 90, i => { const x = FX + rnd(-90, 90); add(700, k => alpha(sin(k * PI) * 0.4, () => disc(x + (i % 2 ? 22 : -22) * k, GY - 4 - k * 18, 24 + 12 * k, i % 3 ? '#8a7ab8' : '#c8bce8', 8 + 4 * k)), { z: 3 }); }, 200);
    [[640, 0.95, 9], [1020, 1.2, 12]].forEach(([t, k, d]) => { at(t - 130, () => { R.k = k; tw(R, { y: GY - 56 }, 130, 'in'); }); at(t, () => { hit(d); shake(10); flash(0.25, '#d8c8ff'); ring(FX, GY, 120, col, { flat: 0.22 }); rocks(8, FX, undefined, 4); sfx('heavy'); tw(R, { y: GY - 150 }, 190, 'out'); }); });
    at(1330, () => { tw(R, { k: 2.1, y: GY - 190 }, 300, 'back'); sfx('charge'); });
    at(1700, () => { tw(R, { y: GY - 74 }, 130, 'in'); });
    at(1830, () => { hit(18); flash(0.8, '#ffe0e8'); shake(20); crack(FX, 130, '#ff5a6a'); rocks(20, FX, undefined, 7); S.gray = 1; }); at(1960, () => { S.gray = 0; R.a = 0; last({ stay: true }); dark(0); M.a = 1; M.r = 46; tw(M, { r: 34 }, 200, 'back');
      add(620, k => alpha(M.a * min(1, (1 - k) * 3), () => { const x = FX, y = GY - 52, q = M.r; c.save(); c.translate(x, y); c.rotate(-0.12); c.strokeStyle = '#ff3a4a'; c.lineWidth = 5; c.strokeRect(-q, -q, q * 2, q * 2); c.lineWidth = 2; c.strokeRect(-q + 6, -q + 6, q * 2 - 12, q * 2 - 12); c.lineWidth = 4; c.beginPath(); for (const [a, b, d, e] of [[-0.5, -0.5, 0.5, -0.5], [0, -0.5, 0, 0.55], [-0.5, 0, 0.5, 0], [-0.55, 0.55, 0.55, 0.55], [-0.5, -0.5, -0.5, 0], [0.5, -0.5, 0.5, 0]]) { c.moveTo(a * q, b * q); c.lineTo(d * q, e * q); } c.stroke(); c.restore(); }), { z: 4 }); });
    return 2600;
  },
};
