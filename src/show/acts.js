import { GY, PI, S, TAU, add, alpha, at, beam, bolt, boom, circle, cos, crack, cut, disc, glowLine, halo, hit, line, lit, max, min, petals, pillar, poly, pose, proj, random, ring, rnd, rocks, sfx, shake, sin, slash, spark, spike, tw, word, c } from './fx.js';
import { FX, HX, fc, gunY, arrow, blink, bullet, dash, drawFist, glowArrow, gunX, home, many, muzzle, orb, sword } from './skills.js';
// 42 chiêu thường: mỗi tướng mỗi thời một kiểu ra đòn riêng, ngắn khoảng một giây. ACT[tướng][thời]() trả về độ dài (ms).
const wave = (col, y = GY - 44, ms = 300, r = 34, done) => { sfx('slash'); proj(S.hero.x + 34, y, FX, y, ms, (x, yy) => { const o = []; for (let i = 0; i <= 12; i++) { const a = -1.25 + i * 2.5 / 12; o.push([x + cos(a) * r - r * .5, yy + sin(a) * r]); } for (let i = 12; i >= 0; i--) { const a = -1.25 + i * 2.5 / 12; o.push([x + cos(a) * r * .72 - r * .5 - 3, yy + sin(a) * r * .98]); } lit(() => { alpha(.4, () => line(o, col, 7)); poly(o, col); }); alpha(.85, () => line(o.slice(0, 13), '#fff', 1.8)); }, done, { trail: [col, '#fff'] }); };
const strike = (dmg, col, sh = 6) => () => { hit(dmg, { col }); shake(sh); };
const leap = (x, ms, h, land) => { const q = S.hero; pose('wind', ms); tw(q, { x }, ms, 'line'); add(ms, k => { q.y = GY - sin(k * PI) * h; }, { end: () => { q.y = GY; pose('hit', 260); land(); } }); };
const toss = (col, x1, y1, done, liquid) => { pose('hit', 260); sfx('whoosh'); proj(S.hero.x + 30, GY - 60, x1, y1, 400, (x, y, a, k) => { c.save(); c.translate(x, y); c.rotate(k * 13); poly([[-2, -8], [2, -8], [2, -3], [6, 6], [-6, 6], [-2, -3]], '#e8f4ff'); poly([[-3, 0], [3, 0], [5, 5], [-5, 5]], liquid || col); c.restore(); }, done, { arc: 46 }); };
/** Gai nhọn mọc từ (x0, y0) tới (x1, y1) rồi tan. */
const spire = (x0, y0, x1, y1, w, col) => { const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = (y0 - y1) / l * w / 2, ny = (x1 - x0) / l * w / 2; add(360, k => { const g = min(1, k * 5); alpha(min(1, (1 - k) * 3), () => poly([[x0 + nx, y0 + ny], [x0 + (x1 - x0) * g, y0 + (y1 - y0) * g], [x0 - nx, y0 - ny]], col)); }, { z: 4 }); };
const ACT = {
  accor: [
    () => { dash(FX - 56, 150); at(170, () => { slash(...fc(), -.4, 110, '#8fd0ff', { w: 9 }); sfx('slash'); hit(9); }); at(480, () => home()); return 950; },
    () => { dash(FX - 56, 150); [170, 360].forEach((t, i) => at(t, () => { slash(...fc(), i ? .7 : -.7, 116, '#ffd860', { w: 10 }); sfx('slash'); hit(10); })); at(420, () => pillar(FX, 16, '#ffd860', 460)); at(700, () => home()); return 1150; },
    () => { pose('raise', 340); word('BẮN!', HX + 10, 66, '#ffd860', 18, 420); at(300, () => proj(60, 60, FX, GY - 20, 260, (x, y) => { disc(x, y, 5, '#1a1420'); disc(x - 1, y - 1, 2, '#8a8494'); }, () => { boom(FX, GY - 24, 32); hit(14); }, { trail: ['#6a6070', '#ff9a3a'] })); at(620, () => { dash(FX - 60, 120); at(130, () => { cut(HX + 40, GY - 44, FX + 50, GY - 44, '#ff5a4a', 4); hit(16); }); }); at(1000, () => home()); return 1450; },
    () => { dash(FX - 50, 140); [150, 250, 350].forEach((t, i) => at(t, () => { pose(i % 2 ? 'follow' : 'hit', 100); const [x, y] = fc(); cut(x - 40, y - 14 + i * 14, x + 34, y - 18 + i * 14, '#ff4a3a', 3, 220); sfx('slash'); hit(13); })); at(520, () => { blink(HX + 60); pose('hit', 160); muzzle(HX + 96, GY - 40, 10); bullet(HX + 96, GY - 40, FX, GY - 44); at(70, strike(20, '#ff8a3a')); }); at(760, () => home()); return 1250; },
    () => { dash(FX + 64, 130); at(110, () => { const [x, y] = fc(); add(900, k => glowLine([[x - 70, y + 26], [x + 60, y - 30]], '#ff7a1a', 4 * (1 - k * k)), { z: 3 }); spark(26, x, y, ['#ff7a1a', '#ffe0a0'], { v: 4 }); sfx('slash'); hit(30); }); many(4, 130, () => hit(8, { col: '#ff7a1a' }), 330); at(820, () => { S.hero.flip = false; blink(HX); }); return 1300; },
    () => { [0, 230].forEach((t, i) => at(t, () => { pose('wind', 90); at(90, () => { pose(i ? 'follow' : 'hit', 200); wave(i ? '#ffd24a' : '#58c8ff', GY - 46 - i * 6, 260, 40, strike(62, '#8fe0ff', 9)); }); })); return 1150; }],
  silke: [
    () => { pose('raise', 260); at(240, () => { pose('hit', 260); proj(HX + 44, GY - 50, FX, GY - 38, 360, orb('#ff7a2a', 8), () => { boom(FX, GY - 38, 26); hit(12); }, { arc: 20, trail: ['#ff7a2a', '#ffd04a'] }); }); return 1200; },
    () => { pose('raise', 300); at(280, () => { pose('hit', 260); proj(HX + 44, GY - 50, FX, GY - 44, 420, (x, y) => { orb('#7ad8ff', 9)(x, y); if (random() < .5) glowLine([[x, y], [x + rnd(-22, 22), y + rnd(-22, 22)]], '#a8e8ff', 1); }, () => { for (let i = 0; i < 4; i++) bolt(FX, GY - 44, FX + cos(i * 1.6) * 54, GY - 44 + sin(i * 1.6) * 44, '#7ad8ff', 2, 380); hit(22); shake(6); }); }); return 1300; },
    () => { toss('#a8ff4a', FX, GY - 20, () => { boom(FX, GY - 24, 34, ['#5aa82a', '#a8ff4a', '#f4ffd0']); hit(26); add(900, k => alpha(.7 * (1 - k), () => { for (let j = 0; j < 7; j++) disc(FX - 36 + j * 12, GY + 2 - (S.t * .03 + j * 7) % 26, 3 + j % 3, '#a8ff4a'); }), { z: 3 }); many(3, 190, () => hit(6, { col: '#a8ff4a' }), 180); }); return 1500; },
    () => { pose('hit', 700); sfx('beam'); add(620, k => { for (let i = 0; i < 18; i++) { const q = (i / 18 + S.t * .003) % 1, x = HX + 46 + q * 176 * min(1, k * 4), y = GY - 33 + sin(q * 8 + S.t * .02) * 7 * q, r = 4 + q * 17; alpha((1 - q) * .9 * min(1, (1 - k) * 5), () => { disc(x, y, r, '#e8380e'); disc(x, y, r * .62, '#ff9a24'); disc(x, y, r * .3, '#fff0a0'); }); } }, { z: 3 }); many(4, 120, () => hit(15, { col: '#ff8a2a' }), 200); return 1200; },
    () => { pose('raise', 700); many(9, 55, i => { proj(HX + 34, GY - 62 + (i % 3) * 14, FX + rnd(-16, 16), GY - 62 + rnd(-10, 30), 300, (x, y) => { lit(() => alpha(.4, () => { c.fillStyle = i % 2 ? '#38e8ff' : '#ff4ab8'; c.fillRect(x - 6, y - 6, 12, 12); })); c.fillStyle = '#fff'; c.fillRect(x - 3, y - 3, 6, 6); }, () => { hit(10, { col: '#38e8ff' }); S.glitch = max(S.glitch, .35); sfx('beep'); }, { arc: 18 * (i % 3 - 1) }); }); return 1300; },
    () => { pose('raise', 500); const B = { r: 1 }; tw(B, { r: 14 }, 420, 'back'); add(820, k => { const x = FX, y = GY - 48, r = B.r * (k > .8 ? (1 - k) * 5 : 1); halo(x, y, r * 3.4, '#8a3ae8'); lit(() => { c.strokeStyle = '#ffb04a'; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, r * 2.3, r * .6, -.2, 0, TAU); c.stroke(); }); disc(x, y, r, '#000'); }, { z: 4 }); many(6, 90, () => hit(12, { col: '#c86aff' }), 150); at(820, () => { ring(FX, GY - 48, 90, '#c86aff'); spark(30, FX, GY - 48, ['#c86aff', '#ffb04a', '#fff'], { v: 6 }); hit(60, { col: '#c86aff' }); shake(10); }); return 1500; }],
  dean: [
    () => { pose('wind', 260); at(260, () => { pose('hit', 240); sfx('whoosh'); proj(gunX(), gunY(), FX, GY - 42, 170, (x, y) => arrow(x, y, 0), () => { hit(11); spark(8, FX, GY - 42, ['#e8d8b0', '#fff']); }); }); return 1000; },
    () => { pose('wind', 260); at(260, () => { pose('hit', 260); sfx('whoosh'); [-14, 0, 14].forEach((d, i) => proj(gunX(), gunY(), FX, GY - 42 + d, 180 + i * 30, (x, y, a) => glowArrow(x, y, a, '#ffd860', 28, 2.2), strike(8, '#ffd860', 3), { arc: d * .8 })); }); return 1050; },
    () => { pose('hit', 160); at(120, () => { muzzle(gunX(), gunY(), 13); bullet(gunX(), gunY(), FX, GY - 44, '#e8f0ff', 3); spark(16, gunX(), gunY(), ['#d8d0c8', '#a8a0a0'], { v: 1.4, g: -.03, life: 1300, size: 7, lit: false }); at(70, strike(38, '#e8f0ff', 8)); }); return 1000; },
    () => { pose('hit', 420); add(400, k => { const [x, y] = fc(); line([[gunX(), gunY()], [x, y]], '#ff2a2a', .8); }, { z: 3 }); at(400, () => { muzzle(gunX(), gunY(), 16); bullet(gunX(), gunY(), FX, GY - 44, '#ffe08a', 3); at(60, strike(74, '#ff8a3a', 10)); }); return 1150; },
    () => { pose('hit', 520); sfx('charge'); add(380, k => halo(gunX() - 12, gunY(), 8 + 22 * k, '#3cffb0'), { z: 3 }); at(380, () => { const y = gunY(); beam(gunX() - 4, y, FX + 14, y - 8, 5, '#3cffb0', 260, { grow: 1 }); for (let i = 0; i < 4; i++) at(i * 30, () => ring(gunX() + 24 + i * 26, y, 13, '#7affd0', { life: 260, w: 2 })); at(60, strike(96, '#3cffb0', 10)); }); return 1200; },
    () => { pose('wind', 200); at(200, () => { pose('hit', 420); [-90, 20, 110].forEach((d, i) => at(i * 70, () => { sfx('beam'); proj(gunX(), gunY(), FX, GY - 44, 380, (x, y, a) => { halo(x, y, 18, i % 2 ? '#c8ff5a' : '#5affc8'); glowArrow(x, y, a, i % 2 ? '#c8ff5a' : '#5affc8', 30, 3); }, strike(44, '#5affc8', 7), { arc: d, trail: ['#5affc8', '#fff'] }); })); }); return 1300; }],
  sisa: [
    () => { pose('raise', 800); circle(HX, GY, 44, '#ffe89a', 900, { flat: .28 }); pillar(HX, 24, '#ffe89a'); at(180, () => word('+20', HX, GY - 96, '#7aff9a', 20)); return 1150; },
    () => { pose('raise', 900); pillar(HX, 28, '#ffe8b0', 900); petals(22, ['#fff', '#ffe8b0'], 1300, { long: 2.4, wind: .2 }); at(200, () => word('+40, khiên', HX, GY - 98, '#7aff9a', 17)); add(1100, k => lit(() => alpha(min(1, (1 - k) * 3) * .7, () => { c.strokeStyle = '#ffe07a'; c.lineWidth = 2; c.beginPath(); c.ellipse(HX, GY - 42, 40, 54, 0, 0, TAU); c.stroke(); }))); return 1350; },
    () => { toss('#5af0a0', HX - 34, GY - 10, () => { spark(26, HX - 34, GY - 12, ['#5af0a0', '#c8ffe0'], { v: 3 }); word('+60', HX - 34, GY - 70, '#7aff9a', 18); add(1000, k => alpha(1 - k, () => { for (let j = 0; j < 8; j++) disc(HX - 58 + j * 7, GY - (S.t * .04 + j * 11) % 50, 2 + j % 3, '#5af0a0'); }), { z: 3 }); }); return 1450; },
    () => { pose('hit', 420); sfx('whoosh'); proj(HX + 56, GY - 46, FX, GY - 44, 180, (x, y) => { poly([[x - 12, y - 3], [x + 4, y - 3], [x + 4, y + 3], [x - 12, y + 3]], '#5af0a0'); line([[x + 4, y], [x + 14, y]], '#e0e8f0', 1); }, () => { hit(18, { col: '#48e08a' }); word('CHẬM', FX, 66, '#48e08a', 15); S.foe.tint = 900; }); at(420, () => { pose('raise', 500); word('+80, đi thêm 2 ô', HX, GY - 98, '#7aff9a', 15, 900); pillar(HX, 18, '#48e08a'); }); return 1500; },
    () => { pose('raise', 900); add(1100, k => { for (let i = 0; i < 70; i++) { const a = i * 2.4 + S.t * .006, r = 44 * sin(min(1, k * 1.6) * PI * .5) * (1 - max(0, k - .7) * 3), y = GY - (i * 1.4) % 96; if (r < 0) continue; c.fillStyle = i % 4 ? '#5affb0' : '#fff'; c.fillRect(HX + cos(a) * r, y, 2, 2); } }, { z: 3 }); at(500, () => { word('+100', HX, GY - 104, '#7aff9a', 21); sfx('holy'); }); return 1400; },
    () => { pose('raise', 1000); petals(30, ['#ff8ac8', '#ffd0e8', '#ffe07a'], 1400); ring(HX, GY, 150, '#ff9ad0', { flat: .24, life: 900 }); [HX - 46, HX, HX + 46].forEach((x, i) => at(i * 110, () => pillar(x, 13, '#ff9ad0', 800))); at(300, () => word('+140 quanh mình', HX + 14, GY - 110, '#7aff9a', 17, 1000)); return 1600; }],
  lucas: [
    () => { dash(FX - 58, 220); at(210, () => { pose('hit', 200); cut(HX, GY - 48, FX + 60, GY - 48, '#ffe8a0', 5); hit(13); shake(8); }); at(520, () => home(320)); return 1050; },
    () => { pose('wind', 200); at(200, () => { pose('hit', 280); proj(HX + 40, GY - 56, FX, GY - 44, 230, (x, y) => { glowArrow(x, y, 0, '#6aa0ff', 64, 4); spike(x, y, 0, 0, 16, 5, '#fff'); }, () => { hit(26, { col: '#6aa0ff' }); shake(8); pillar(FX, 14, '#6aa0ff', 420); }); }); return 1050; },
    () => { dash(FX - 74, 200); [210, 310, 410].forEach((t, i) => at(t, () => { pose(i % 2 ? 'follow' : 'hit', 100); const y = GY - 62 + i * 14; cut(FX - 60, y, FX + 60, y + 2, '#ff3a3a', 4, 260); sfx('clang'); hit(15); shake(5); })); at(680, () => home(320)); return 1200; },
    () => { [0, 190].forEach((t, i) => at(t, () => { pose('follow', 160); S.hero.x = HX - 5; tw(S.hero, { x: HX }, 160); sfx('boom', .5); proj(HX + 40, GY - 82, FX, GY - 40 - i * 14, 380, (x, y, a) => { c.save(); c.translate(x, y); c.rotate(a); poly([[-10, -3], [5, -3], [11, 0], [5, 3], [-10, 3]], '#d83a30'); poly([[-10, -2], [-22, 0], [-10, 2]], '#ffd04a'); c.restore(); }, () => { boom(FX, GY - 38, 32); hit(34); }, { arc: i ? -16 : 22, e: 'in', trail: ['#b0a8a8', '#ff9a3a'] }); })); return 1300; },
    () => { sfx('beam'); dash(FX + 80, 170); add(260, k => { glowLine([[HX, GY - 44], [S.hero.x, GY - 44]], '#4aa8ff', 6 * (1 - k)); }, { z: 1 }); at(110, strike(48, '#4aa8ff', 9)); at(420, () => { S.hero.flip = true; dash(HX, 190); at(90, strike(48, '#4aa8ff', 9)); }); at(680, () => { S.hero.flip = false; }); return 1150; },
    () => { pose('wind', 220); at(220, () => { pose('hit', 700); sfx('beam'); const o = (x, y, a) => { halo(x, y, 24, '#ff5ad8'); glowArrow(x, y, a, '#ff5ad8', 70, 5); }; proj(HX + 50, GY - 44, 440, GY - 50, 280, o, () => proj(440, GY - 50, HX + 40, GY - 50, 340, o)); at(160, strike(66, '#ff5ad8', 9)); at(420, strike(66, '#ff5ad8', 9)); }); return 1400; }],
  rina: [
    () => { [0, 170].forEach((t, i) => at(t, () => { blink(FX + (i ? 54 : -54), GY, !!i); slash(...fc(), i ? .9 : -.9, 96, '#ffb0a0', { w: 7 }); sfx('slash'); hit(7); })); at(520, () => { S.hero.flip = false; blink(HX); }); return 950; },
    () => { pose('wind', 160); at(160, () => { pose('hit', 160); wave('#7fd8ff', GY - 46, 260, 32, strike(13, '#7fd8ff')); }); at(330, () => { pose('follow', 220); wave('#a8e8ff', GY - 40, 260, 32, strike(13, '#7fd8ff')); }); return 1150; },
    () => { pose('wind', 320); at(320, () => { S.hero.trail = 1; sfx('slash'); tw(S.hero, { x: FX + 70 }, 60, 'line', () => S.hero.trail = 0); pose('follow', 460); add(100, k => glowLine([[HX, GY - 46], [FX + 70, GY - 46]], '#fff', 2), { z: 4 }); }); at(680, () => { const [x, y] = fc(); cut(x - 70, y + 40, x + 70, y - 40, '#ff5a8a', 5); petals(20, ['#ffb0cc', '#ff8ab0'], 900, { wind: 2 }); hit(44, { col: '#ff6a9a' }); shake(9); }); at(1000, () => { S.hero.flip = false; blink(HX); }); return 1400; },
    () => { S.hero.alpha = .3; at(180, () => { blink(FX + 46, GY, true); S.hero.alpha = 1; pose('wind', 120); }); at(300, () => { pose('hit', 260); const [x, y] = fc(); cut(x + 50, y + 4, x - 46, y - 4, '#ff2a3a', 4, 320); spark(26, x, y, ['#ff2a3a', '#ff8a8a'], { v: 5, a0: PI - .6, a1: PI + .6 }); hit(68, { col: '#ff2a3a' }); word('SAU LƯNG!', FX, 62, '#ff6a6a', 16, 700); shake(9); }); at(680, () => { S.hero.flip = false; blink(HX); }); return 1150; },
    () => { [0, 120].forEach((t, i) => at(t, () => { blink(FX + (i ? 62 : -62), GY, !!i); const [x, y] = fc(), s = i ? -1 : 1; pose('hit', 120); cut(x - 70 * s, y - 60, x + 70 * s, y + 60, i ? '#3ae8ff' : '#ff3aa8', 6, 520); sfx('zap'); hit(44, { col: '#ff3aa8' }); S.glitch = .4; })); at(560, () => { S.hero.flip = false; blink(HX); }); return 1050; },
    () => { pose('wind', 200); at(200, () => { pose('hit', 300); [0, 1].forEach(i => { proj(HX + 30, GY - 60 + i * 26, FX, GY - 44, 340, (x, y) => { c.save(); c.translate(x, y); c.rotate(S.t * .05 * (i ? -1 : 1)); sword(0, 0, 0, i ? '#ff3a6a' : '#a85aff', 50, 3.4); c.restore(); }, () => { slash(...fc(), i ? 1 : -1, 130, i ? '#ff3a6a' : '#a85aff', { w: 11 }); hit(72, { col: '#ff3a6a' }); shake(9); sfx('clang'); }, { arc: i ? -46 : 46, trail: [i ? '#ff3a6a' : '#a85aff', '#fff'] }); }); }); return 1250; }],
  boren: [
    () => { leap(FX - 62, 340, 46, () => { crack(FX - 14, 54); rocks(8, FX); ring(FX, GY, 80, '#ffe0a0', { flat: .25 }); sfx('boom'); hit(15); shake(10); }); at(760, () => home(320)); return 1250; },
    () => { pose('wind', 260); at(260, () => { pose('hit', 300); shake(9); sfx('boom'); rocks(6, HX + 50); proj(HX + 50, GY - 10, FX, GY - 34, 330, (x, y, a, k) => { c.save(); c.translate(x, y); c.rotate(k * 9); poly([[-14, -6], [-3, -15], [12, -9], [15, 5], [3, 14], [-13, 9]], '#5a4e5c'); poly([[-14, -6], [-3, -15], [12, -9], [1, -1]], '#a89aa6'); c.restore(); }, () => { rocks(12, FX); hit(30); shake(9); sfx('boom'); }, { arc: 44 }); }); return 1200; },
    () => { dash(FX - 60, 220); many(3, 150, i => { pose(i % 2 ? 'follow' : 'hit', 150); const [x, y] = fc(); slash(x, y, i % 2 ? .3 : -.3, 124, '#ffb45a', { w: 12 }); sfx('clang'); hit(20); shake(9); }, 230); at(820, () => home(320)); return 1300; },
    () => { many(12, 42, i => { const x = HX + 58, y = GY - 23; pose(i % 2 ? 'follow' : 'hit', 60); muzzle(x, y, 11); bullet(x, y, FX, GY - rnd(16, 64)); if (i % 2) hit(12); shake(4); }, 80); return 1150; },
    () => { pose('wind', 180); at(180, () => { pose('hit', 420); sfx('beam'); shake(6); proj(HX + 60, GY - 56, FX - 14, GY - 46, 230, (x, y, a) => drawFist(x, y, a, 1), () => { boom(FX, GY - 44, 30); ring(FX, GY - 44, 80, '#ffd860'); hit(104); shake(12); }, { e: 'in', trail: ['#ff9a3a', '#d0c8c0'] }); }); return 1150; },
    () => { pose('raise', 420); sfx('charge'); add(700, k => { halo(FX, S.foe.y - 40, 50, '#8a5aff', sin(k * PI)); }, { z: 1 }); tw(S.foe, { y: GY - 70 }, 420, 'out'); S.foe.hold = 1; at(520, () => { pose('follow', 420); S.foe.hold = 0; tw(S.foe, { y: GY }, 90, 'in', () => { crack(FX, 84, '#ff8a2a'); rocks(18, FX, undefined, 5); boom(FX, GY - 8, 34, ['#5a2ad8', '#a87aff', '#fff']); hit(140, { col: '#a87aff' }); shake(15); ring(FX, GY, 150, '#ff8a2a', { flat: .24 }); }); }); return 1500; }],
};

// Accor cưỡi thú hoặc cầm rìu, dùng cho mọi thời; màu lấy theo thời đại. Tổng điểm: 30.
const ROYAL = {
  LANCE() {
    const q = S.hero, [a, b] = S.pal;
    pose('raise', 330); sfx('roar'); ring(HX, GY, 70, b, { flat: .24 });
    at(330, () => { q.trail = 1; pose('hit', 300); sfx('whoosh'); tw(q, { x: 420 }, 290, 'line', () => { q.trail = 0; }); many(5, 45, () => spark(5, q.x - 20, GY, ['#c8c0b8', '#8a8478'], { v: 2, lit: false, size: 4 })); });
    at(450, () => { cut(120, GY - 44, 350, GY - 52, a, 7, 380); sfx('clang'); hit(30, { col: a }); shake(10); if (S.e > 1) pillar(FX, 16, b, 420); });
    at(680, () => { q.x = 40; q.trail = 1; pose('run', 260); tw(q, { x: HX }, 260, 'out', () => { q.trail = 0; }); });
    return 1080;
  },
  /** Cưỡi rồng: rồng hụp lui lấy hơi, phun một luồng lửa, rồi lao xuyên qua. */
  RIDE_accor() {
    const q = S.hero, [a, b] = [['#ff8a2a', '#ffe08a'], ['#ff8a2a', '#ffe08a'], ['#ffa02a', '#fff0a0'], ['#ff5a1a', '#ffd070'], ['#ff3aa8', '#ffc0f0'], ['#ffb83a', '#fff6c0']][S.e], mx = () => q.x + 66, my = GY - 56;
    pose('raise', 420); sfx('roar'); tw(q, { x: HX - 26 }, 260, 'out');
    add(330, k => { for (let i = 0; i < 7; i++) { const t = i * 2.4 + k * 5, r = 34 * (1 - k); disc(mx() + cos(t) * r, my + sin(t) * r * .7, 2, i % 2 ? a : b); } disc(mx() - 4, my, 2 + k * 7, b); }, { z: 3 });
    at(330, () => {
      sfx('beam'); pose('hit', 620); shake(6); tw(q, { x: HX - 10 }, 200, 'out');
      add(620, k => { for (let i = 0; i < 26; i++) { const p = (i / 26 + S.t * .0034) % 1, x = mx() + p * (FX + 34 - mx()) * min(1, k * 4), y = my + p * 16 + sin(p * 9 + S.t * .022) * 8 * p, r = 4 + p * 19; alpha((1 - p * .75) * min(1, (1 - k) * 4), () => { disc(x, y, r, a); disc(x, y, r * .55, b); if (p < .5) disc(x, y, r * .25, '#fff'); }); } }, { z: 3 });
      many(3, 170, () => { hit(6, { col: a }); spark(8, FX, GY - 40, [a, b], { v: 4 }); }, 140);
    });
    at(980, () => { q.trail = 1; sfx('whoosh'); pose('follow', 300); tw(q, { x: FX - 46 }, 170, 'line', () => { q.trail = 0; slash(FX - 6, GY - 48, .9, 120, b, { w: 12 }); boom(FX, GY - 30, 38); ring(FX, GY, 90, a, { flat: .24 }); crack(FX, 74, '#1a1018'); sfx('boom'); hit(12, { col: a }); shake(12); if (S.e > 2) pillar(FX, 16, a, 420); }); });
    at(1420, () => home(320));
    return 1800;
  },
  AXE() {
    const [a, b] = S.pal;
    leap(FX - 60, 330, 64, () => { slash(FX - 10, GY - 46, 1.2, 118, a, { w: 13 }); crack(FX, 80, S.e > 3 ? b : '#1a1018'); rocks(8, FX); ring(FX, GY, 90, a, { flat: .24 }); sfx('boom'); hit(30, { col: a }); shake(11); if (S.e > 3) pillar(FX, 18, a, 420); });
    at(760, () => home(300));
    return 1200;
  },
  /** Đại bàng: vút lên cao, trút lông sắc như dao rồi bổ xuống. */
  RIDE_dean() {
    const q = S.hero, [a, b] = ['#ffc060', '#fff0c0'];
    pose('raise', 380); sfx('whoosh'); tw(q, { x: HX + 10, y: GY - 34 }, 340, 'out');
    at(340, () => { pose('hit', 520); many(9, 48, i => { proj(q.x + 30, q.y - 50 + (i % 3) * 12, FX + rnd(-22, 22), GY - rnd(16, 66), 190, (x, y, k) => glowArrow(x, y, k, i % 2 ? a : b, 20, 2.6), () => { spark(4, FX, GY - 40, [a, b], { v: 3 }); if (i % 3 === 2) { hit(5, { col: a }); shake(4); } }); }, 60); });
    at(980, () => { q.trail = 1; pose('follow', 300); sfx('roar'); tw(q, { x: FX - 40, y: GY }, 170, 'line', () => { q.trail = 0; for (const d of [-16, 0, 16]) cut(FX - 44 + d, GY - 84, FX + 30 + d, GY - 10, b, 4, 340); ring(FX, GY, 90, a, { flat: .24 }); sfx('slash'); hit(15, { col: a }); shake(11); }); });
    at(1420, () => home(320));
    return 1800;
  },
  /** Kỳ lân: phi trên mây, sét đánh theo từng bước chân. */
  RIDE_lucas() {
    const q = S.hero, [a, b] = ['#6aa8ff', '#e0f0ff'];
    pose('raise', 340); sfx('chime'); ring(HX, GY, 70, a, { flat: .24 });
    at(320, () => { q.trail = 1; pose('hit', 420); sfx('whoosh'); tw(q, { x: FX - 48, y: GY - 14 }, 380, 'in'); many(4, 85, i => { bolt(HX + 40 + i * 26, 20, HX + 40 + i * 26, GY, a); sfx('zap'); }); });
    many(3, 130, i => { bolt(FX - 18 + i * 18, 0, FX - 18 + i * 18, GY, i % 2 ? b : a, 3); pillar(FX - 18 + i * 18, 9, a, 260); hit(5, { col: a }); shake(6); sfx('zap'); }, 700);
    at(1120, () => { q.trail = 0; pose('follow', 260); cut(FX - 60, GY - 30, FX + 56, GY - 66, b, 7, 380); boom(FX, GY - 44, 30, [a, b, '#fff']); hit(15, { col: a }); shake(11); });
    at(1420, () => home(320));
    return 1800;
  },
  /** Hổ: rình, vồ một phát rồi cào chéo ba đường. */
  RIDE_rina() {
    const [a, b] = ['#ff4a4a', '#ffd0c0'];
    pose('wind', 320); sfx('roar'); tw(S.hero, { x: HX - 16 }, 300, 'out'); ring(HX, GY - 40, 80, a, { life: 420 });
    at(320, () => leap(FX - 46, 260, 34, () => { crack(FX, 60); ring(FX, GY, 80, a, { flat: .24 }); hit(6, { col: a }); shake(8); sfx('boom'); }));
    many(3, 150, i => { pose(i % 2 ? 'follow' : 'hit', 150); const s = i % 2 ? -1 : 1; for (const d of [-14, 0, 14]) cut(FX - 38 * s + d, GY - 88, FX + 34 * s + d, GY - 12, d ? a : b, 4, 340); sfx('slash'); hit(8, { col: a }); shake(8); spark(10, FX, GY - 46, [a, b], { v: 4 }); }, 640);
    at(1200, () => home(300));
    return 1580;
  },
  /** Chim lạc: mặt trống đồng hiện giữa trời, nắng dội thẳng xuống. */
  RIDE_sisa() {
    const [a, b] = ['#ffc45a', '#fff4c8'];
    pose('raise', 900); sfx('rise'); tw(S.hero, { y: GY - 34 }, 420, 'out');
    circle(FX, GY - 96, 34, a, 1300); circle(FX, GY - 96, 20, b, 1300); add(1200, k => halo(FX, GY - 96, 46, a, sin(k * PI) * .9), { z: 1 });
    many(3, 160, i => { sfx('beam'); pillar(FX - 14 + i * 14, 11 + i * 3, i % 2 ? b : a, 420); hit(6, { col: a }); shake(5); }, 460);
    at(1000, () => { pose('hit', 300); pillar(FX, 34, b, 460); boom(FX, GY - 34, 34, [a, b, '#fff']); ring(FX, GY, 100, a, { flat: .24 }); petals(16, [a, b], 700); sfx('boom'); hit(12, { col: a }); shake(11); });
    at(1360, () => tw(S.hero, { y: GY }, 260, 'out'));
    return 1700;
  },
  /** Bạch xà: phun một chùm nọc, trườn tới cắn. */
  RIDE_silke() {
    const [a, b] = ['#b8f040', '#c080ff'], q = S.hero;
    pose('raise', 380); sfx('void'); add(420, k => halo(q.x + 60, GY - 70, 26 * k, a));
    at(360, () => { pose('hit', 480); sfx('breath'); many(12, 36, i => proj(q.x + 92, GY - 74, FX + rnd(-24, 24), GY - rnd(8, 62), 300, (x, y) => { disc(x, y, 4, i % 3 ? a : b); disc(x - 1, y - 1, 1.6, '#fff'); }, () => { spark(3, FX, GY - 34, [a, b], { v: 2.4 }); if (i % 4 === 3) { hit(4, { col: a }); shake(3); } }, { arc: 26 }), 30); add(1000, k => alpha(.6 * (1 - k), () => { for (let j = 0; j < 8; j++) disc(FX - 34 + j * 10, GY - (S.t * .03 + j * 9) % 34, 3 + j % 3, j % 2 ? a : b); }), { z: 3 }); });
    at(1020, () => { q.trail = 1; pose('follow', 280); tw(q, { x: FX - 78 }, 140, 'in', () => { q.trail = 0; for (const s of [-1, 1]) spire(FX - 12, GY - 46 + s * 44, FX + 6, GY - 46 + s * 4, 12, '#f4ffe0'); cut(FX - 40, GY - 84, FX + 20, GY - 44, a, 5, 320); cut(FX - 40, GY - 8, FX + 20, GY - 44, a, 5, 320); sfx('slash'); boom(FX, GY - 44, 26, [b, a, '#fff']); hit(18, { col: b }); shake(11); }); });
    at(1420, () => home(320));
    return 1800;
  },
  /** Voi: chạy húc, rồi dựng hai chân trước dậm nứt đất. */
  RIDE_boren() {
    const q = S.hero, [a, b] = ['#ffa050', '#ffe0b0'];
    pose('raise', 320); sfx('heavy');
    at(300, () => { pose('hit', 420); many(4, 90, i => { sfx('boom', .5); shake(5); rocks(3, q.x + 30); crack(q.x + 20, 30); }); tw(q, { x: FX - 70 }, 380, 'in', () => { cut(FX - 60, GY - 30, FX + 50, GY - 56, b, 8, 340); sfx('clang'); hit(12, { col: a }); shake(10); tw(S.foe, { x: FX + 16 }, 90, 'out'); }); });
    at(860, () => { pose('wind', 260); tw(q, { y: GY - 30 }, 240, 'out'); });
    at(1110, () => tw(q, { y: GY }, 80, 'in', () => { pose('follow', 320); crack(FX, 100, '#1a1018'); rocks(14, FX); ring(FX, GY, 130, b, { flat: .24 }); ring(FX, GY, 80, a, { flat: .24 }); if (S.e > 1) pillar(FX, 20, a, 400); sfx('boom'); hit(18, { col: a }); shake(15); tw(S.foe, { x: FX }, 300, 'out'); }));
    at(1480, () => home(340));
    return 1880;
  },
  /** Nghê: ba tiếng gầm đẩy sóng băng, rồi vồ. */
  RIDE_young() {
    const q = S.hero, [a, b] = ['#7ac8ff', '#e8f8ff'];
    pose('raise', 340); sfx('roar');
    many(3, 170, i => { shake(4); proj(q.x + 70, GY - 60, FX, GY - 44, 250, (x, y) => add(60, k => lit(() => alpha(.8 * (1 - k), () => { c.strokeStyle = i % 2 ? b : a; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, 9, 28, 0, 0, TAU); c.stroke(); })), { z: 3 }), () => { hit(4, { col: a }); shake(5); spark(8, FX, GY - 44, [a, b], { v: 3 }); }); }, 260);
    at(900, () => leap(FX - 54, 240, 32, () => { slash(FX - 4, GY - 46, 1, 118, b, { w: 12 }); crack(FX, 76, a); ring(FX, GY, 100, a, { flat: .24 }); for (let i = 0; i < 5; i++) spire(FX - 32 + i * 16, GY, FX - 40 + i * 20, GY - 26 - (i % 2) * 14, 8, i % 2 ? a : b); sfx('boom'); hit(18, { col: a }); shake(12); }));
    at(1440, () => home(300));
    return 1800;
  },
  /** Phụng: bay vòng lên, hóa thành sao chổi lửa đâm xuống. */
  RIDE_mai() {
    const q = S.hero, [a, b] = ['#ff7a3a', '#ffe08a'];
    pose('raise', 420); sfx('rise'); tw(q, { x: HX + 20, y: GY - 38 }, 400, 'out'); petals(14, [a, b], 1100);
    at(420, () => { pose('hit', 420); q.trail = 1; sfx('beam'); add(240, k => { for (let i = 0; i < 12; i++) disc(q.x + 30 - i * 9, q.y - 34 - i * 8, 13 - i, i % 2 ? a : b); }, { z: 1 }); tw(q, { x: FX - 34, y: GY - 4 }, 220, 'in', () => { q.trail = 0; boom(FX, GY - 34, 46, [a, b, '#fff']); ring(FX, GY, 110, b, { flat: .24 }); pillar(FX, 24, a, 460); sfx('boom'); hit(18, { col: a }); shake(13); }); });
    many(4, 110, i => { const x = FX - 36 + i * 24; pillar(x, 8, i % 2 ? b : a, 320); spark(8, x, GY - 10, [a, b], { v: 3 }); hit(3, { col: a }); shake(3); }, 860);
    at(1360, () => home(360));
    return 1780;
  },
  /** Rùa: dậm một cái, cột sương từ dưới đất mọc tới chân địch. */
  RIDE_mistking() {
    const [a, b] = ['#9a78ff', '#a0ffe0'];
    pose('raise', 460); sfx('void'); circle(HX, GY, 56, a, 900, { flat: .28 });
    at(420, () => { pose('hit', 700); crack(HX, 80, a); shake(8); sfx('heavy'); });
    many(6, 90, i => { const x = HX + 44 + i * (FX - HX - 44) / 5; pillar(x, 11 + i, i % 2 ? b : a, 380); for (const s of [-1, 1]) spire(x + s * 6, GY, x + s * 12, GY - 30 - i * 5, 8, i % 2 ? a : b); rocks(2, x); shake(4); if (i > 3) hit(5, { col: a }); }, 480);
    at(1080, () => { boom(FX, GY - 44, 44, [a, b, '#fff']); ring(FX, GY, 120, a, { flat: .24 }); pillar(FX, 30, a, 460); sfx('boom'); hit(20, { col: a }); shake(13); });
    return 1640;
  },
};
export { ACT, ROYAL };
