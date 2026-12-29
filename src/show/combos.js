// Tuyệt chiêu ghép của Accor: vũ khí mở màn (kiếm, rìu, kỵ binh), hệ dứt điểm. Tổng 100 điểm, Stage quy ra sát thương thật.
import { S, GY, PI, TAU, abs, add, alpha, at, atan2, beam, bolt, boom, circle, clamp, cos, crack, cut, dark, disc, ease, finish, flash, floor, glowLine, halo, hit, line, lit, min, mix, petals, pick, pillar, poly, pose, proj, rays, ring, rnd, rocks, sfx, shake, sin, slash, smoke, spark, spike, tint, tw, c, drawActor } from './fx.js';
import { HX, FX, fc, dash, home, blink, ghost, many, sword, wingsFx } from './skills.js';
import { ELEMENTS } from '../data/elements.js';

const crystal = (x, y, h, w, a, col = '#8fd8ff') => { c.save(); c.translate(x, y); c.rotate(a); poly([[-w, 0], [-w * .7, -h * .7], [0, -h], [w * .7, -h * .7], [w, 0]], col); poly([[-w * .5, 0], [-w * .35, -h * .66], [0, -h], [0, 0]], '#e8faff'); poly([[w * .3, 0], [w * .4, -h * .6], [w * .7, -h * .7], [w, 0]], '#3a86d0'); c.restore(); };
const horn = (x, y, s, col) => { for (const d of [-1, 1]) poly([[x + d * 7 * s, y], [x + d * 17 * s, y - 6 * s], [x + d * 19 * s, y - 24 * s], [x + d * 12 * s, y - 11 * s], [x + d * 3 * s, y - 5 * s]], col); };
/** Bàn tay quỷ trồi lên từ đất, năm ngón khép lại. */
const claw = (x, k, s, flip) => { const up = ease.out(min(1, k * 4)), grip = ease.io(clamp((k - .3) * 4)), sink = ease.in(clamp((k - .75) * 4)); c.save(); c.translate(x, GY + 10 + (1 - up) * 110 * s + sink * 60); c.scale(flip ? -s : s, s); poly([[-15, 40], [-19, -34], [-24, -52], [22, -54], [17, -30], [15, 40]], '#5a0a14'); poly([[-15, 40], [-19, -34], [-24, -52], [-10, -50], [-7, 40]], '#a01828'); const seg = (p, col) => { poly(p, col); line([...p, p[0]], '#3a0610', 1.6); };
  for (let i = 0; i < 4; i++) { const a = (i - 1.5) * .2 * (1 - grip) + grip * .5; c.save(); c.translate(-20 + i * 13, -50); c.rotate(a); seg([[-5, 2], [-4, -30], [4, -30], [5, 2]], i % 2 ? '#8a1422' : '#a01828'); c.translate(0, -29); c.rotate(grip * .7); seg([[-4, 2], [-3, -18], [0, -26], [3, -18], [4, 2]], '#c02434'); poly([[-3, -16], [0, -38], [3, -16]], '#ffd0a0'); c.restore(); }
  c.save(); c.translate(18, -24); c.rotate(.9 - grip * 1.3); seg([[-5, 4], [-4, -20], [4, -20], [5, 4]], '#a01828'); poly([[-3, -20], [0, -38], [3, -20]], '#ffd0a0'); c.restore(); c.restore(); };

const OPEN = {
  SWORD(col) { many(4, 135, i => { dash(FX + (i % 2 ? 50 : -50), 78, GY - (i % 3) * 14); at(46, () => { S.hero.flip = i % 2 == 1; slash(...fc(), i % 2 ? .7 : -.6, 104, col[i % 2], { w: 9 }); sfx('slash'); pose(i % 2 ? 'follow' : 'hit', 100); hit(8, { col: col[0] }); }); }); at(600, () => { blink(HX); pose('raise', 420); }); return 700; },
  AXE(col) { const drop = (t, h, x) => { at(t, () => { const q = S.hero, x0 = q.x; pose('raise', 260); add(260, k => { q.x = mix(x0, x, k); q.y = GY - sin(k * PI) * h; }, { end: () => { q.y = GY; pose('follow', 240); sfx('boom', 1.2); slash(FX - 14, GY - 46, 1.2, 120, col[0], { w: 14 }); crack(FX, 84, '#1a1018'); rocks(9, FX, undefined, 5); ring(FX, GY, 90, col[1], { flat: .22 }); shake(11); hit(16, { col: col[0] }); } }); }); }; drop(0, 74, FX - 60); drop(420, 96, FX - 56); at(850, () => { home(170); }); at(1030, () => pose('raise', 420)); return 1080; },
  LANCE(col) { const run = (t, y) => at(t, () => { const q = S.hero; q.x = 20; q.y = GY; q.flip = false; q.alpha = 1; q.trail = 1; sfx('whoosh'); pose('hit', 330); tw(q, { x: 400 }, 300, 'line', () => { q.trail = 0; q.alpha = 0; }); at(170, () => { cut(90, GY - y, 330, GY - y - 6, col[0], 6, 360); sfx('clang'); hit(11, { col: col[0] }); shake(8); }); many(6, 40, () => spark(4, q.x - 20, GY, ['#c8c0b8', '#8a8478'], { v: 2, lit: false, size: 4 })); }); at(0, () => { pose('wind', 160); tw(S.hero, { x: 40 }, 150, 'in'); }); run(170, 36); run(540, 56); run(910, 44); at(1260, () => { S.hero.x = 40; S.hero.alpha = 1; home(180); pose('raise', 460); }); return 1340; },
};
const CLOSE = {
  frost(stance) {
    dark(.5, '#04102a'); petals(40, ['#ffffff', '#c8ecff'], 1700, { long: 1, wind: 2.6, fall: .5 }); sfx('holy');
    const L = [...Array(9)].map((_, i) => ({ x: HX + 34 + i * 13, h: 20 + i * 7 + rnd(-4, 6), w: 6 + i * .6, a: rnd(-.2, .2), t: i * 42 }));
    add(1050, k => L.forEach(q => { const u = clamp((k * 1050 - q.t) / 110); if (u > 0) crystal(q.x, GY + 5, q.h * ease.back(u), q.w, q.a); }), { z: 2 });
    many(3, 120, () => { hit(8, { col: '#8fd8ff' }); sfx('clang'); }, 330);
    at(420, () => { S.foe.hold = 1; add(640, k => { const u = ease.back(min(1, k * 5)); alpha(.62, () => { for (const [d, h, w, a] of [[-24, 74, 15, -.22], [22, 80, 16, .2], [0, 104, 22, 0]]) crystal(FX + d, GY + 6, h * u, w, a); }); }, { z: 3 }); });
    at(1060, () => { S.foe.hold = 0; dark(0); finish(40, { col: '#8fe0ff' }); for (let i = 0; i < 26; i++) { const p = { x: FX + rnd(-24, 24), y: GY - rnd(6, 90), vx: rnd(-5, 5), vy: rnd(-6, 0), a: rnd(0, 6) }, s = rnd(6, 16); add(900, k => alpha(1 - k * k, () => crystal(p.x, p.y, s, s * .3, p.a)), { z: 3, tick: dt => { const f = dt / 16; p.x += p.vx * f; p.y += p.vy * f; p.vy += .24 * f; p.a += .14 * f; } }); } ring(FX, GY - 40, 130, '#d8f6ff', { w: 9 }); });
    return 1800;
  },
  thunder(stance) {
    dark(.62, '#080a24'); circle(FX, 34, 64, '#ffe86a', 1100, { flat: .3 }); circle(FX, GY, 60, '#7ad8ff', 1100, { flat: .24 });
    many(5, 125, i => { bolt(FX + rnd(-46, 46), 26, FX + rnd(-16, 16), GY - 8, i % 2 ? '#ffe86a' : '#7ad8ff', 2.8); flash(.22, '#c8ecff'); shake(5); if (i < 4) hit(6, { col: '#ffe86a' }); }, 240);
    at(930, () => { const P = { y: -90 }; add(420, k => { const x = FX, y = P.y; lit(() => halo(x, y, 60, '#ffe86a')); poly([[x + 12, y - 70], [x - 16, y + 4], [x - 2, y + 4], [x - 14, y + 66], [x + 18, y - 14], [x + 4, y - 14]], '#ffe86a'); poly([[x + 8, y - 58], [x - 9, y - 1], [x + 1, y - 1], [x - 8, y + 44], [x + 10, y - 9], [x - 1, y - 9]], '#fff'); }, { z: 3 }); tw(P, { y: GY - 60 }, 150, 'in'); });
    at(1090, () => { dark(0); for (const d of [-60, -30, 0, 30, 60]) bolt(FX + d, 20, FX + d * .4, GY, '#a8e8ff', 4, 420); finish(40, { col: '#ffe86a' }); crack(FX, 100, '#ffe86a'); });
    return 1800;
  },
  shadow(stance) {   // cái bóng tách ra chém lần nữa
    dark(.8, '#0a0218'); sfx('charge'); const D = { x: HX, a: 0 }; tw(D, { a: 1 }, 260);
    add(1150, k => { const q = k * 1150; alpha(D.a, () => { drawActor(S.heroImg, D.x, GY, { flip: D.x > FX, f: q < 420 ? 5 : q % 200 < 100 ? 6 : 7 }, '#5a1ab8', .82); halo(D.x + (D.x > FX ? -4 : 4), GY - 66, 12, '#d060ff'); }); }, { z: 3 });
    at(420, () => tw(D, { x: FX - 52 }, 110, 'out')); many(4, 125, i => { const [x, y] = fc(), a = [-.6, .7, .1, -1.2][i]; D.x = FX + (i % 2 ? 54 : -52); slash(x, y, a, 130, '#9a5af0', { w: 13 }); cut(x - cos(a) * 80, y - sin(a) * 80, x + cos(a) * 80, y + sin(a) * 80, '#d0a8ff', 2.4); sfx('slash'); if (i < 3) hit(8, { col: '#b070ff' }); shake(5); }, 540);
    add(1100, k => { for (let i = 0; i < 7; i++) { const a = i * TAU / 7 + S.t * .002, r = 60 * (1 - k) + 16; disc(FX + cos(a) * r, GY + 4 + sin(a) * r * .2, 12, '#1a0634', 4); } }, { z: 1 });
    at(1120, () => { dark(0); finish(40, { col: '#b070ff' }); smoke(FX, GY - 40, 16, ['#2a0a50', '#4a1a8a', '#14042a']); ring(FX, GY - 40, 120, '#9a5af0', { w: 10 }); });
    return 1850;
  },
  demon(stance) {   // tay quỷ kéo địch xuống lòng đất
    dark(.75, '#1a0206'); tint('#a01020', .22, 1300, 0); crack(FX, 110, '#ff4a1a', 1500); shake(8); sfx('boom', 1.5);
    add(1300, k => { const a = min(1, k * 5, (1 - k) * 5); alpha(a * .75, () => { c.save(); c.translate(HX - 14, GY + 24); c.scale(1.9, 1.9); drawActor(S.heroImg, 0, 0, { f: k > .75 ? 6 : 8 }, '#6a0814', .86); c.restore(); }); alpha(a, () => { horn(HX - 14, GY - 104, 1.9, '#2a0408'); halo(HX - 24, GY - 90, 13, '#ff4a1a'); halo(HX - 4, GY - 90, 13, '#ff4a1a'); }); }, { z: 1 });
    at(200, () => { add(980, k => claw(FX - 30, k, .95, false), { z: 3 }); add(980, k => claw(FX + 32, k, .95, true), { z: 1 }); S.foe.hold = 1; spark(24, FX, GY, ['#ff4a1a', '#ff9a2a'], { v: 5, a0: -2.4, a1: -.7 }); });
    many(3, 170, () => { hit(8, { col: '#ff4a2a' }); shake(7); tw(S.foe, { y: S.foe.y + 6 }, 110); }, 520); many(20, 50, () => spark(2, FX + rnd(-60, 60), GY, ['#ff4a1a', '#ff9a2a', '#ffe08a'], { v: 2, g: -.05, a0: -2, a1: -1, life: 900 }), 200);
    at(1160, () => { S.foe.hold = 0; S.foe.y = GY; dark(0); boom(FX, GY - 24, 56, ['#c01020', '#ff5a1a', '#ffd08a']); finish(40, { col: '#ff4a2a' }); rocks(14, FX, ['#3a1418', '#5a2020', '#7a2a24'], 7); });
    return 1900;
  },
  holy(stance) {
    dark(.5, '#1a1230'); wingsFx(HX, GY - 48, '#ffe8a0', 1300, 74); rays(FX, 24, '#ffd860', 1300); circle(FX, 26, 56, '#ffd860', 1200, { flat: .3 }); circle(FX, GY, 58, '#fff0b0', 1200, { flat: .24 }); petals(26, ['#fff', '#ffe8b0'], 1600, { long: 2.4, wind: .2 });
    many(3, 170, i => { pillar(FX + [-34, 34, 0][i], 12, '#ffe07a', 460); hit(8, { col: '#ffd860' }); }, 280);
    at(820, () => { const P = { y: -110 }; add(700, k => alpha(min(1, (1 - k) * 4), () => { sword(FX, P.y, PI / 2, '#ffd860', 150, 12); halo(FX, P.y + 30, 50, '#ffd860', .6); }), { z: 3 }); tw(P, { y: 80 }, 260, 'in'); });
    at(1090, () => { dark(0); finish(40, { col: '#ffe07a' }); pillar(FX, 46, '#ffe89a', 800); crack(FX, 90, '#ffd860'); });
    return 1850;
  },
  summon(stance) {   // hồn binh xông lên cùng vua
    const horse = stance === 'LANCE'; dark(.66, '#02141c'); circle(HX - 20, GY, 74, '#4ae0c8', 1500, { flat: .26 }); sfx('charge');
    const N = horse ? 11 : 8, Q = [...Array(N)].map((_, i) => ({ x: (horse ? -10 : 78) - (i % 4) * 26 - rnd(0, 16), y: GY - 16 + (i % 4) * 8, t: i * (horse ? 52 : 44), f: i % 2 ? 6 : 4 })).sort((a, b) => a.y - b.y);
    add(1300, k => Q.forEach((q, i) => { const m = k * 1300 - q.t; if (m < 0) return; const rise = min(1, m / 220), go = clamp((m - 300) / 480), x = q.x + go * go * (horse ? 480 : 260), a = rise * (x > FX - 20 && !horse ? clamp(1 - (x - FX + 20) / 50) : 1); if (a > 0) alpha(a * .82, () => { if (go <= 0) disc(q.x, q.y + 2, 24 * rise, '#4ae0c8', 5); drawActor(S.heroImg, x, q.y + (1 - rise) * 30, { f: go > 0 ? q.f : 8 }, i % 3 ? '#2ab8a8' : '#8af0e0', .74); }); }), { z: 3 });
    many(horse ? 5 : 4, 105, i => { const [x, y] = fc(); cut(x - 70, y + rnd(-24, 24), x + 60, y + rnd(-24, 24), '#8af0e0', 3, 260); sfx(i % 2 ? 'clang' : 'slash'); if (i < 3) hit(8, { col: '#4ae0c8' }); shake(6); }, 640);
    at(1130, () => { dash(FX - 46, 110); }); at(1240, () => { dark(0); cut(FX - 120, GY - 20, FX + 110, GY - 76, '#c8fff4', 7); finish(40, { col: '#4ae0c8' }); spark(40, ...fc(), ['#4ae0c8', '#d0fff4'], { v: 6, g: -.03 }); }); at(1650, () => home());
    return 2050;
  },
};
/** Trả về độ dài (ms). */
export function combo(stance, element) {
  const col = ELEMENTS[element].col, t = OPEN[stance](col);
  let d = t + 1900;
  at(t, () => { CLOSE[element](stance); });
  return d + (element === 'summon' ? 220 : 0);
}
