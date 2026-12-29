// Sân khấu 400x225 cho tuyệt chiêu: vật thể hiệu ứng, hạt, rung, chớp, âm thanh. Màn hình game nhìn vào khoảng x 80..320 ở giữa.
// Mọi thứ chạy theo thời gian mô phỏng S.t; Stage.js đẩy thời gian và vẽ. add() thêm hiệu ứng, at() hẹn giờ, tw() chuyển động.
const W = 400, H = 225, GY = 190, FX_ = 260, TAU = Math.PI * 2;
const { sin, cos, abs, min, max, random, hypot, atan2, PI, floor } = Math;
const rnd = (a, b) => a + random() * (b - a), pick = a => a[floor(random() * a.length)];
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, k) => a + (b - a) * k;
const ease = { in: k => k * k * k, out: k => 1 - (1 - k) ** 3, io: k => k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2, back: k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2, line: k => k };
const S = { t: 0, fx: [], jobs: [], shake: 0, flash: 0, flashC: '#fff', dark: 0, darkTo: 0, darkC: '#04040c', slow: 1, hero: null, foe: null, dmg: 0, hits: 0, marks: [], stop: 0, impact: 0, impactC: '#fff', busy: false, zoom: 1, zx: 200, zy: 112, zoomTo: 1, sky: null };
// Động tác: khung hình trong bảng tướng. pose() giữ một khung trong ms, hết hạn thì về thế thở.
const FR = { idle: 0, run: 4, wind: 5, hit: 6, follow: 7, raise: 8 };
const pose = (n, ms = 200) => { const h = S.hero; if (!h) return; h.f = FR[n]; h.until = S.t + ms; };
const heroFrame = () => S.t < (S.hero.until ?? 0) ? S.hero.f : [0, 1, 2, 3][floor(S.t / 210) % 4];
const foeFrame = () => S.t < (S.foe.until ?? 0) ? S.foe.f : [0, 1, 2, 3][floor(S.t / 260) % 4];
const MELEE = ['accor', 'rina', 'boren', 'lucas'];
let c, drawActor;
const use = (ctx, actor) => { c = ctx; if (actor) drawActor = actor; };   // Stage đặt context và hàm vẽ nhân vật trước mỗi khung
//                                       // context đang vẽ
const at = (ms, fn) => S.jobs.push({ t: S.t + ms, fn });
const add = (life, draw, o = {}) => { const e = { t: 0, life, draw, z: 2, ...o }; S.fx.push(e); return e; };
const tw = (obj, to, ms, e = 'out', done) => { const from = {}; for (const k in to) from[k] = obj[k]; add(ms, k => { }, { step: k => { for (const p in to) obj[p] = mix(from[p], to[p], ease[e](k)); }, end: done }); };
const shake = n => { S.shake = max(S.shake, n); };
const flash = (n = 1, col = '#ffffff') => { S.flash = n; S.flashC = col; };
const dark = (k, col = '#04040c') => { S.darkTo = k; S.darkC = col; };
const zoom = (k, x = 200, y = 112) => { S.zoomTo = k; S.zx = x; S.zy = y; };

// ---------------------------------------------------------------- nét vẽ
const poly = (p, col) => { c.fillStyle = col; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill(); };
const disc = (x, y, r, col, ry = r) => { if (r <= 0) return; c.fillStyle = col; c.beginPath(); c.ellipse(x, y, r, max(.1, ry), 0, 0, TAU); c.fill(); };
const line = (p, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); };
const alpha = (a, fn) => { const o = c.globalAlpha; c.globalAlpha = o * clamp(a); fn(); c.globalAlpha = o; };
const lit = fn => { const o = c.globalCompositeOperation; c.globalCompositeOperation = 'lighter'; fn(); c.globalCompositeOperation = o; };
const glowLine = (p, col, w, a = 1) => lit(() => { alpha(a * .22, () => line(p, col, w * 4.5)); alpha(a * .4, () => line(p, col, w * 2.4)); alpha(a, () => { line(p, col, w * 1.35); line(p, '#ffffff', w * .6); }); });
const halo = (x, y, r, col, a = 1) => { if (r <= .5) return; lit(() => alpha(a * .85, () => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(.35, col + '88'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); })); };
const spike = (x, y, a, r0, r1, w, col) => poly([[x + cos(a) * r0 + cos(a + PI / 2) * w, y + sin(a) * r0 + sin(a + PI / 2) * w], [x + cos(a) * r1, y + sin(a) * r1], [x + cos(a) * r0 - cos(a + PI / 2) * w, y + sin(a) * r0 - sin(a + PI / 2) * w]], col);

// ---------------------------------------------------------------- hiệu ứng dùng chung
function spark(n, x, y, col, o = {}) {
  const { v = 2.4, g = .06, life = 600, size = 1.6, a0 = 0, a1 = TAU, z = 3, drag = .97, w = 0, h = 0, lit: l = true } = o;
  for (let i = 0; i < n; i++) {
    const a = rnd(a0, a1), s = v * rnd(.25, 1), p = { x: x + rnd(-w, w), y: y + rnd(-h, h), vx: cos(a) * s, vy: sin(a) * s }, C = Array.isArray(col) ? pick(col) : col, q = size * rnd(.6, 1.3);
    add(life * rnd(.5, 1), k => { const d = () => { c.fillStyle = C; const r = max(1, q * (1 - k * .8)); alpha(1 - k * k, () => c.fillRect(floor(p.x - r / 2), floor(p.y - r / 2), Math.ceil(r), Math.ceil(r))); }; l ? lit(d) : d(); },
      { z, tick: dt => { const f = dt / 16; p.x += p.vx * f; p.y += p.vy * f; p.vy += g * f; p.vx *= drag ** f; p.vy *= drag ** f; } });
  }
}
function slash(x, y, ang, len, col, o = {}) {
  const { w = 7, life = 260, bend = .35, z = 3 } = o;
  add(life, k => {
    const a = ease.out(min(1, k * 2.6)), b = ease.in(k), pts = [], back = []; const N = 16;
    for (let i = 0; i <= N; i++) { const u = mix(b, a, i / N), s = (u - .5) * len, q = sin(u * PI) * len * bend, th = sin(i / N * PI) * w * (1 - k * .5); const px = x + cos(ang) * s - sin(ang) * -q, py = y + sin(ang) * s + cos(ang) * -q; pts.push([px - sin(ang) * th * .2, py + cos(ang) * th * .2]); back.unshift([px + sin(ang) * th * .8, py - cos(ang) * th * .8]); }
    lit(() => { alpha(.35, () => line(pts, col, w)); poly(pts.concat(back), col); }); alpha(1 - k, () => line(pts, '#fff', 1.6));
  }, { z });
}
const cut = (x0, y0, x1, y1, col, w = 3, life = 420) => add(life, k => { const a = ease.out(min(1, k * 5)); glowLine([[x0, y0], [mix(x0, x1, a), mix(y0, y1, a)]], col, w * (1 - ease.in(k))); }, { z: 4 });
function ring(x, y, r, col, o = {}) { const { life = 500, w = 4, flat = 1, z = 3, from = 0 } = o; add(life, k => lit(() => alpha(1 - k, () => { const q = mix(from, r, ease.out(k)); c.strokeStyle = col; c.lineWidth = w * (1 - k) + .8; c.beginPath(); c.ellipse(x, y, max(.1, q), max(.1, q * flat), 0, 0, TAU); c.stroke(); })), { z }); }
function boom(x, y, r = 30, pal = ['#ff5a1a', '#ffb02a', '#fff0a0'], o = {}) {
  const puffs = [...Array(12)].map((_, i) => ({ a: rnd(0, TAU), d: rnd(.1, .75), s: rnd(.3, .62), t: rnd(0, .25) })); sfx('boom', r / 40);
  add(o.life || 620, k => {
    for (const p of puffs) { const q = clamp((k - p.t) / (1 - p.t)), px = x + cos(p.a) * p.d * r * ease.out(q), py = y + sin(p.a) * p.d * r * ease.out(q) - q * r * .35; if (q > .45) alpha((1 - q) * 1.1, () => disc(px, py, r * p.s * (.7 + q * .6), o.smoke || '#2a2430')); }
    for (const p of puffs) { const q = clamp((k - p.t) / (.62 - p.t)); if (q >= 1) continue; const px = x + cos(p.a) * p.d * r * ease.out(q), py = y + sin(p.a) * p.d * r * ease.out(q); pal.forEach((C, i) => disc(px, py, r * p.s * (1 - i * .3) * (1 - ease.in(q)) * (.5 + ease.out(min(1, q * 4)) * .7), C)); }
    if (k < .16) halo(x, y, r * 2.4, pal[1], 1 - k * 6);
  }, { z: 3 });
  if (y > GY - 70 && r > 24) mark(x, r * .8); add(260, k => lit(() => alpha((1 - k) * .5, () => disc(x, GY + 3, r * 2.6, pal[1], r * .5))), { z: 0 });
  ring(x, y, r * 1.9, pal[1], { life: 420, w: 5 }); spark(14 + r / 2, x, y, pal, { v: r / 9, life: 800, g: .1 }); shake(r / 5);
}
const mark = (x, r) => { S.marks.push([x + rnd(-4, 4), GY + rnd(2, 8), r]); if (S.marks.length > 14) S.marks.shift(); };
const smoke = (x, y, n = 10, col = ['#5a5464', '#3c3846', '#7a7486']) => { for (let i = 0; i < n; i++) { const p = { x: x + rnd(-34, 34), y: y + rnd(-14, 14), v: rnd(.2, .6), r: rnd(5, 13) }, C = pick(col); add(rnd(900, 1700), k => alpha((1 - k) * .42, () => disc(p.x, p.y, p.r * (.5 + k), C)), { z: 3, tick: dt => { p.y -= p.v * dt / 16; p.x += .12 * dt / 16; } }); } };
function beam(x0, y0, x1, y1, w, col, life = 600, o = {}) {
  sfx('beam'); add(life, k => { const a = k < .12 ? k / .12 : k > .75 ? (1 - k) / .25 : 1, j = 1 + sin(S.t * .09) * .12, g = o.grow ? ease.out(min(1, k * 6)) : 1, X = mix(x0, x1, g), Y = mix(y0, y1, g); lit(() => { alpha(.18, () => line([[x0, y0], [X, Y]], col, w * 2.6 * a * j)); alpha(.45, () => line([[x0, y0], [X, Y]], col, w * 1.6 * a * j)); }); line([[x0, y0], [X, Y]], col, w * a * j); line([[x0, y0], [X, Y]], '#fff', w * .55 * a); halo(X, Y, w * 2.4 * a, col); }, { z: 3 });
}
function bolt(x0, y0, x1, y1, col, w = 2, life = 260) {
  let pts = []; const mk = () => { pts = [[x0, y0]]; const n = 9; for (let i = 1; i < n; i++) pts.push([mix(x0, x1, i / n) + rnd(-9, 9), mix(y0, y1, i / n) + rnd(-7, 7)]); pts.push([x1, y1]); }; mk(); let n = 0; sfx('zap');
  add(life, k => { if (++n % 3 == 0) mk(); glowLine(pts, col, w * (1 - k * .6), 1 - k * .5); }, { z: 4 });
}
function proj(x0, y0, x1, y1, ms, draw, hit, o = {}) { const { arc = 0, e = 'line', trail, z = 3 } = o; let px = x0, py = y0; add(ms, k => { const q = ease[e](k), x = mix(x0, x1, q), y = mix(y0, y1, q) - sin(q * PI) * arc; draw(x, y, atan2(y - py, x - px || .01), k); if (trail) spark(1, x, y, trail, { v: .5, life: 340, g: 0 }); px = x; py = y; }, { z, end: hit }); }
function pillar(x, w, col, life = 700) { sfx('holy'); add(life, k => { const a = k < .15 ? k / .15 : 1 - (k - .15) / .85, q = w * (.4 + .6 * a); lit(() => { alpha(.25 * a, () => { c.fillStyle = col; c.fillRect(x - q, -10, q * 2, GY + 10); }); alpha(.5 * a, () => c.fillRect(x - q * .62, -10, q * 1.24, GY + 10)); alpha(.9 * a, () => { c.fillStyle = '#fff'; c.fillRect(x - q * .26, -10, q * .52, GY + 10); }); alpha(.6 * a, () => disc(x, GY, q * 1.7, col, q * .4)); }); }, { z: 3 }); spark(16, x, GY - 20, [col, '#fff'], { v: 2.6, g: -.05, w: w * .8, h: 20, life: 900 }); }
function circle(x, y, r, col, life = 1200, o = {}) {   // vòng phép xoay
  const f = o.flat ?? 1, sp = o.spin || .0016; add(life, k => { const a = min(1, k * 6, (1 - k) * 5), R = r * ease.out(min(1, k * 5)), t = S.t * sp; lit(() => alpha(a, () => { c.save(); c.translate(x, y); c.scale(1, f); c.strokeStyle = col; for (const [q, w] of [[1, 2], [.88, 1], [.55, 1]]) { c.lineWidth = w; c.beginPath(); c.arc(0, 0, R * q, 0, TAU); c.stroke(); } for (const s of [0, PI]) { c.beginPath(); for (let i = 0; i < 4; i++) c.lineTo(cos(t + s / 3 + i * TAU / 3) * R * .88, sin(t + s / 3 + i * TAU / 3) * R * .88); c.stroke(); } for (let i = 0; i < 12; i++) { const b = -t * 1.5 + i * TAU / 12; c.fillStyle = i % 3 ? col : '#fff'; c.fillRect(cos(b) * R * .94 - 1.5, sin(b) * R * .94 - 1.5, 3, 3); } c.restore(); })); }, { z: o.z ?? 1 });
}
const rays = (x, y, col, life = 900, n = 14, r = 520) => add(life, k => lit(() => alpha(sin(k * PI) * .5, () => { for (let i = 0; i < n; i++) spike(x, y, i * TAU / n + S.t * .0005, 0, r, 0, col), poly([[x, y], [x + cos(i * TAU / n + S.t * .0006) * r, y + sin(i * TAU / n + S.t * .0006) * r], [x + cos((i + .42) * TAU / n + S.t * .0006) * r, y + sin((i + .42) * TAU / n + S.t * .0006) * r]], col); })), { z: 0 });
function crack(x, r, col = '#1a1018', life = 1400) { const L = [...Array(9)].map((_, i) => { let a = PI * (i / 8) * 2, p = [[x, GY + 4]]; for (let j = 1; j < 5; j++) { p.push([x + cos(a) * r * j / 4 + rnd(-4, 4), GY + 4 + sin(a) * r * .22 * j / 4 + rnd(-1, 1)]); } return p; }); add(life, k => alpha(min(1, (1 - k) * 3), () => L.forEach(p => { const n = max(2, Math.ceil(p.length * min(1, k * 9))); line(p.slice(0, n), col, 2.4); })), { z: 0 }); }
function rocks(n, x, col = ['#6a6070', '#4a4250', '#8a8090'], v = 4) { for (let i = 0; i < n; i++) { const p = { x: x + rnd(-30, 30), y: GY, vx: rnd(-1.6, 1.6), vy: -rnd(.4, 1) * v, a: rnd(0, 6), s: rnd(2, 7) }, C = pick(col); add(1100, k => { c.save(); c.translate(p.x, p.y); c.rotate(p.a); poly([[-p.s, -p.s * .5], [0, -p.s], [p.s, -p.s * .2], [p.s * .6, p.s * .8], [-p.s * .7, p.s * .7]], C); poly([[-p.s, -p.s * .5], [0, -p.s], [p.s * .3, -p.s * .2], [-p.s * .4, 0]], '#c0b8c8'); c.restore(); }, { tick: dt => { const f = dt / 16; p.x += p.vx * f; p.y += p.vy * f; p.vy += .14 * f; p.a += .12 * f; if (p.y > GY + 8) p.y = GY + 8, p.vy *= -.3; } }); } }
const tint = (col, a, life, z = 1) => add(life, k => alpha(a * min(1, k * 8, (1 - k) * 5), () => { c.fillStyle = col; c.fillRect(-20, -20, W + 40, H + 40); }), { z });
const word = (s, x, y, col, size = 20, life = 900) => S.onWord?.(s, x, y, col, size, life);
function petals(n, cols, life = 2200, o = {}) { for (let i = 0; i < n; i++) { const p = { x: rnd(-20, W), y: rnd(-90, H * .6), s: rnd(1.4, 3), a: rnd(0, 6), v: rnd(.4, 1.1) }, C = pick(cols); add(life * rnd(.7, 1), k => alpha(min(1, k * 6, (1 - k) * 4), () => { c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.scale(1, .4 + .6 * abs(sin(p.a * 1.7))); disc(0, 0, p.s, C, p.s * (o.long || .6)); c.restore(); }), { z: 4, tick: dt => { const f = dt / 16; p.x += (o.wind ?? .7) * p.v * f; p.y += p.v * (o.fall ?? 1) * f; p.a += .05 * f; } }); } }

// ---------------------------------------------------------------- trúng đòn
function hit(dmg, o = {}) {
  S.foe.f = FR[S.hits % 2 ? 'hit' : 'follow']; S.foe.until = S.t + (o.big ? 900 : 230); if (!o.big && S.t - (S.lastStop ?? -999) > 110) { S.stop = 34; S.lastStop = S.t; } if (!o.big && !S.foe.hold) S.foe.x = min(FX_ + 14, S.foe.x + 2.4);
  const F = S.foe, x = F.x + rnd(-14, 14), y = F.y - F.mid + rnd(-16, 16); F.white = o.big ? 1 : .55; F.shake = o.big ? 9 : 4; S.dmg += dmg; S.hits++;
  if (!o.big) sfx('hit'); spark(o.big ? 30 : 7, x, y, ['#fff', '#ffe08a', o.col || '#ff8a4a'], { v: o.big ? 6 : 3.4, life: 460 });
  add(130, k => { const r = (o.big ? 34 : 15) * (1 - k * .4); lit(() => { for (let i = 0; i < 4; i++) spike(x, y, i * PI / 2 + .3, 0, r, 0, '#fff'), poly([[x + cos(i * PI / 2 + .3) * r, y + sin(i * PI / 2 + .3) * r], [x + cos(i * PI / 2 + 1.08) * r * .22, y + sin(i * PI / 2 + 1.08) * r * .22], [x, y], [x + cos(i * PI / 2 - .48) * r * .22, y + sin(i * PI / 2 - .48) * r * .22]], '#fff'); }); }, { z: 4 });
  S.onHit?.(dmg, !!o.big);
}
function finish(dmg, o = {}) {   // cú chốt: khung âm bản, đứng hình, kéo máy vào, địch văng và lộn vòng
  hit(dmg, { big: true, col: o.col }); const F = S.foe, col = o.col || '#fff', fx = F.x, fy = F.y - F.mid; if (MELEE.includes(S.key)) pose('follow', 620); else if (S.hero.until < S.t) pose('raise', 420);
  S.impact = 1; S.impactC = col; S.stop = 110; shake(o.shake ?? 14); sfx('final'); S.slow = .2; at(75, () => S.slow = 1); if (!S.calm) { S.zoom = 1.24; S.zx = clamp(fx, 120, 280); S.zy = clamp(fy, 70, 150); }
  if (!o.stay) { F.vx = F.heavy ? 3 : 6.4; F.vy = F.heavy ? -1.4 : -4.6; if (!F.heavy) { F.rot = 0; tw(F, { rot: .5 }, 260, 'out', () => tw(F, { rot: 0 }, 260, 'in')); } }
  ring(fx, fy, 160, col, { life: 700, w: 8 }); ring(fx, GY, 190, '#fff', { flat: .2, life: 620, w: 5 }); smoke(fx, GY - 24, 12); mark(fx, 34); add(520, k => lit(() => alpha((1 - k) * .55, () => disc(fx, GY + 3, 150, col, 24))), { z: 0 });
  add(300, k => alpha(1 - k, () => { for (let i = 0; i < 26; i++) { const a = i * TAU / 26 + (i * 7 % 5) * .04, r0 = 92 + (i * 13 % 7) * 13 + k * 60; poly([[fx + cos(a) * r0, fy + sin(a) * r0], [fx + cos(a - .022) * 480, fy + sin(a - .022) * 480], [fx + cos(a + .022) * 480, fy + sin(a + .022) * 480]], '#fff'); } }), { z: 4 });
}

// ---------------------------------------------------------------- âm thanh
let AC, noise, OUT, BUS;
/** Dùng chung AudioContext với nhạc của game. */
function sound() { AC = S.audio.ctx; const b = AC.createBuffer(1, AC.sampleRate, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1; noise = b; OUT = AC.createDynamicsCompressor(); OUT.threshold.value = -16; OUT.ratio.value = 5; OUT.connect(S.audio.master); const ir = AC.createBuffer(2, AC.sampleRate * 1.5, AC.sampleRate); for (let ch = 0; ch < 2; ch++) { const q = ir.getChannelData(ch); for (let i = 0; i < q.length; i++) q[i] = (random() * 2 - 1) * (1 - i / q.length) ** 3.2; } const cv = AC.createConvolver(), wet = AC.createGain(); cv.buffer = ir; wet.gain.value = .3; BUS = AC.createGain(); BUS.connect(OUT); BUS.connect(cv).connect(wet).connect(OUT); }
const last = {};
function sfx(n, k = 1) {
  if (!S.audio?.ctx || !S.audio.on) return; if (AC !== S.audio.ctx) sound(); if (S.t - (last[n] ?? -999) < 45) return; last[n] = S.t; const t = AC.currentTime;
  const tone = (type, f0, f1, d, v, w = 0) => { const t = AC.currentTime + w, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(max(20, f1), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(BUS); o.start(t); o.stop(t + d); };
  const hiss = (f0, f1, d, v, q = 1, type = 'bandpass', w = 0) => { const t = AC.currentTime + w, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noise; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(max(30, f1), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(f).connect(g).connect(BUS); s.start(t, random() * .4); s.stop(t + d); };
  ({ boom: () => { hiss(1400, 50, .7 * clamp(k, .6, 1.8), .42, .6, 'lowpass'); hiss(4200, 700, .09, .3); tone('sine', 130, 26, .55, .45); tone('triangle', 70, 30, .3, .2, .03); hiss(700, 200, .9, .07, 1, 'bandpass', .14); },
    beam: () => { tone('sawtooth', 1100, 160, .6, .06); tone('sawtooth', 1108, 163, .6, .05); tone('sine', 90, 60, .7, .22); hiss(4200, 500, .6, .1, 2); },
    zap: () => { tone('square', 1700, 90, .14, .06); tone('sawtooth', 2600, 300, .09, .05, .03); hiss(6500, 2200, .16, .2); tone('sine', 120, 50, .2, .18); },
    hit: () => { hiss(3200, 240, .11, .3, .8); tone('square', 260, 60, .09, .08); tone('sine', 150, 48, .12, .28); },
    slash: () => { hiss(1800, 7600, .09, .13, 2.2); hiss(7000, 1200, .2, .16, 1.6, 'bandpass', .05); tone('triangle', 2900, 2300, .16, .03, .05); },
    clang: () => { [1870, 2610, 3480, 4120].forEach((f, i) => tone('triangle', f, f * .985, .5 - i * .08, .045)); hiss(5200, 1600, .08, .25); tone('sine', 170, 60, .1, .25); },
    shot: () => { hiss(5200, 180, .15, .42, .5, 'lowpass'); tone('sine', 210, 46, .11, .3); hiss(1500, 500, .3, .05, 1, 'bandpass', .07); },
    holy: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone('sine', f, f * 1.004, .95, .045, i * .05)),
    charge: () => { tone('sawtooth', 90, 760, .5, .05); tone('sine', 180, 1520, .5, .07); hiss(300, 6000, .5, .08, 3); },
    final: () => { hiss(6000, 1200, .07, .5); hiss(2400, 34, 1.5, .6, .4, 'lowpass', .015); tone('sine', 190, 22, 1.2, .62); tone('sawtooth', 95, 28, .5, .12); [660, 990].forEach(f => tone('triangle', f, f * .5, .7, .04, .05)); },
    cast: () => { tone('sawtooth', 110, 880, .42, .05); tone('sine', 220, 1760, .42, .07); hiss(300, 5000, .42, .1, 2.4); [784, 1175].forEach((f, i) => tone('triangle', f, f, .3, .05, .36 + i * .05)); },
    whoosh: () => hiss(420, 3600, .26, .2, 1.3), beep: () => tone('square', 1240, 1240, .06, .035),
    morph: () => { [392, 523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f * 1.5, .5, .06, i * .06)); hiss(400, 6000, .6, .12); } })[n]?.();
}

export { FR, FX_, GY, H, MELEE, PI, S, TAU, W, abs, add, alpha, at, atan2, beam, bolt, boom, circle, clamp, cos, crack, cut, dark, disc, ease, finish, flash, floor, foeFrame, glowLine, halo, heroFrame, hit, hypot, line, lit, mark, max, min, mix, petals, pick, pillar, poly, pose, proj, random, rays, ring, rnd, rocks, sfx, shake, sin, slash, smoke, sound, spark, spike, tint, tw, use, word, zoom, c, drawActor };
