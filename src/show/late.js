// Tuyệt chiêu riêng của ba tướng Phần 2 sau khi thăng bậc, viết cùng cách với skills.js, rồi gộp chung thành một bảng.
import { GY, PI, S, TAU, add, alpha, at, boom, circle, cos, crack, cut, dark, disc, ease, finish, flash, glowLine, halo, hit, lit, line, min, mix, petals, pillar, poly, proj, rays, ring, rnd, rocks, sfx, shake, sin, slash, spark, spike, tint, tw, drawActor, heroFrame, pose, c } from './fx.js';
import { ULT as FIRST, ACTING as FIRST_ACTING, HX, FX, fc, dash, home, wingsFx, many } from './skills.js';

const only = (name, desc, dmg, run) => [null, null, null, null, null, { name, desc, dmg, run }];   // chỉ có ở thời Tinh Tú
const act = list => [null, null, null, null, null, list];

const LATE = {
  young: only('Kiếm Của Ngày Đầu', 'Chính mình của mười năm sau bước ra, hai người cùng chém một đường.', 420, () => {
    dark(.66, '#041030'); petals(40, ['#ffffff', '#c8ecff'], 2600, { long: 1.2, wind: 1.6, fall: .3 });
    const O = { x: HX - 60, a: 0, y: GY - 8, flip: false };   // bóng vàng của vị vua đã trưởng thành
    add(2300, k => { if (O.a > 0) alpha(O.a * min(1, (1 - k) * 6), () => { halo(O.x, O.y - 46, 60, '#ffd24a', .6); drawActor(S.kingImg || S.heroImg, O.x, O.y, { flip: O.flip, f: heroFrame() }, '#ffd86a', S.kingImg ? .3 : .85); }); }, { z: 3 });
    at(200, () => { tw(O, { x: HX - 26, a: 1 }, 480, 'out'); tw(S.hero, { x: HX + 14 }, 400, 'out'); sfx('charge'); ring(HX - 26, GY, 70, '#ffd24a', { flat: .24 }); pillar(HX - 26, 26, '#ffd24a', 600); });
    many(4, 190, i => { const s = i % 2 ? 1 : -1; if (i % 2) { O.flip = i > 2; tw(O, { x: i > 2 ? HX + 40 : FX + 34 }, 110, 'out'); } else dash(FX - 50, 100); at(60, () => { slash(...fc(), s * .6, 112, i % 2 ? '#ffd860' : '#8fe4ff', { w: 8 }); sfx('slash'); hit(24); if (!(i % 2)) home(80); }); }, 900);
    at(1660, () => { O.flip = false; tw(O, { x: HX - 14 }, 120, 'out'); S.hero.x = HX + 40; });
    at(1800, () => { const [x, y] = fc(); cut(x - 130, y - 84, x + 130, y + 84, '#8fe4ff', 8, 700); cut(x + 130, y - 84, x - 130, y + 84, '#ffd860', 8, 700); sfx('slash'); flash(.5, '#dff4ff'); });
    at(2020, () => { finish(300, { col: '#a0e4ff', shake: 22 }); dark(0); crack(FX, 90, '#8fe4ff'); for (let i = 0; i < 9; i++) { const a = -PI + i * PI / 8; add(900, k => spike(FX, GY, a, 4, 96 * ease.out(min(1, k * 4)) * (1 - k * .3), 6 * (1 - k), i % 2 ? '#c8f0ff' : '#7ac8ff'), { z: 3 }); } });
    at(2500, () => home()); return 2900;
  }),
  mai: only('Kéo Mặt Trời Lên', 'Bay xuống dưới đường chân trời, buộc dây vào mặt trời rồi kéo nó lên ngay dưới chân địch.', 420, () => {
    dark(.62, '#0a0418'); const h = S.hero, Q = { y: GY + 110, r: 30 };
    h.trail = 1; sfx('whoosh'); tw(h, { y: -110 }, 420, 'in'); at(430, () => { h.trail = 0; h.x = FX - 120; });
    add(2500, k => { const a = min(1, (1 - k) * 6); alpha(a, () => { halo(FX, Q.y, Q.r * 2.6, '#ff8a3a', .9); for (let i = 0; i < 18; i++) lit(() => alpha(.5, () => spike(FX, Q.y, i * TAU / 18 + S.t * .0007, Q.r * .8, Q.r * (i % 2 ? 1.5 : 1.9), Q.r * .12, i % 2 ? '#ffb040' : '#ff6a4a'))); disc(FX, Q.y, Q.r, '#ff9a2a'); disc(FX, Q.y, Q.r * .82, '#ffd45a'); disc(FX, Q.y, Q.r * .58, '#fff6c8'); }); }, { z: 3 });
    at(560, () => { h.y = 130; h.x = FX - 112; add(1050, k => lit(() => line([[h.x, h.y - 40], [mix(h.x, FX, .5), mix(h.y - 40, Q.y, .5) + 14 * (1 - k)], [FX, Q.y - Q.r * .7]], '#ffe07a', 2)), { z: 3 }); tw(h, { y: 112 }, 1000, 'io'); tw(Q, { y: GY - 30, r: 44 }, 1050, 'io'); sfx('beam'); tint('#ff7a3a', .22, 1500, 0); many(7, 140, i => { hit(16); shake(3 + i); spark(10, FX + rnd(-30, 30), GY - 20, ['#ffb040', '#ff6a4a', '#fff'], { v: 3, g: -.06 }); }); });
    at(1700, () => { h.trail = 1; pose('hit', 500); tw(h, { x: FX + 60, y: GY - 30 }, 130, 'in', () => h.trail = 0); wingsFx(FX, GY - 50, '#ffb040', 900, 110); });
    at(1840, () => { flash(1, '#fff0c0'); dark(0); tw(Q, { r: 330 }, 420, 'out'); finish(300, { col: '#ffc04a', shake: 24 }); rays(FX, GY - 46, '#ffd86a', 1200); boom(FX, GY - 40, 60); petals(40, ['#ffb040', '#ff7a5a', '#fff0b0'], 1300, { long: 2, wind: .8 }); });
    at(2300, () => { h.x = HX; h.y = -60; tw(h, { y: GY }, 380, 'out'); }); return 2900;
  }),
  mistking: only('Nghìn Thu Trong Chớp', 'Mặt đồng hồ mở trên trời. Kim quay một nghìn năm trong hai giây, địch gánh hết chừng ấy năm.', 420, () => {
    dark(.66, '#0a0620'); const K = { a: 0, r: 4 }; tw(K, { r: 70 }, 500, 'back'); tw(K, { a: TAU * 14 }, 1750, 'in'); circle(FX, GY, 74, '#b8a0ff', 2300, { flat: .24 }); sfx('beam');
    add(2050, k => { const a = min(1, (1 - k) * 8), x = FX, y = 70; alpha(a, () => { halo(x, y, K.r * 1.5, '#8a6ae0', .6); disc(x, y, K.r, '#e8c060'); disc(x, y, K.r * .9, '#1c1240'); for (let i = 0; i < 12; i++) disc(x + cos(i * TAU / 12) * K.r * .76, y + sin(i * TAU / 12) * K.r * .76, i % 3 ? 1.6 : 3, i % 3 ? '#b8a0ff' : '#ffe08a');
      for (const [m, L, w] of [[1, .66, 3], [1 / 12, .44, 4]]) { const q = K.a * m - PI / 2; glowLine([[x, y], [x + cos(q) * K.r * L, y + sin(q) * K.r * L]], '#ffe08a', w); } disc(x, y, 3.4, '#fff'); }); }, { z: 2 });
    many(26, 62, i => { const x = FX + rnd(-70, 70); add(620, k => alpha(sin(k * PI) * .5, () => disc(x + (i % 2 ? 26 : -26) * k, GY - 6 - k * 26, 22 + 14 * k, i % 3 ? '#8a7ab8' : '#c8bce8', 8 + 5 * k)), { z: 3 }); });
    many(9, 170, i => { hit(12); S.foe.tint = 120; spark(8, ...fc(), ['#b8a0ff', '#e8dcff', '#8a8494'], { v: 2, g: .1, w: 18, h: 34 }); if (i % 3 === 0) shake(5); }, 420);
    at(2050, () => { S.gray = 1; sfx('beep'); }); at(2280, () => { S.gray = 0; finish(300, { col: '#c8a8ff', shake: 22 }); dark(0); pillar(FX, 44, '#b8a0ff', 900); rocks(20, FX, undefined, 6); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; proj(FX + cos(a) * 60, 70 + sin(a) * 60, FX + cos(a) * 190, 70 + sin(a) * 150, 620, (X, Y, q) => poly([[X - 6, Y - 3], [X + 6, Y - 1], [X + 2, Y + 5]], i % 2 ? '#ffe08a' : '#6a4ac0'), null, { e: 'out' }); } });
    return 3000;
  }),
};
export const ULT = { ...FIRST, ...LATE };
export const ACTING = {
  ...FIRST_ACTING,
  young: act([[0, 'raise', 850], [1700, 'wind', 300], [2020, 'follow', 700]]),
  mai: act([[0, 'raise', 420], [560, 'raise', 1100]]),
  mistking: act([[0, 'raise', 2250], [2280, 'hit', 500]]),
};
