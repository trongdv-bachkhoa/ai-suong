// Cầu nối giữa hoạt cảnh tuyệt chiêu (fx.js, skills.js, acts.js, combos.js) và cảnh giao tranh của game.
// Sân khấu gốc rộng 400; game nhìn khoảng x 80..320, nên hero đứng ở 140 (60 trên màn hình) và địch ở 260 (180).
import * as F from './fx.js';
import { ULT, ACTING } from './late.js';
import { ACT, ROYAL } from './acts.js';
import { RELIC } from './relic.js';
import { combo } from './combos.js';

const { S, W, H, GY, FR, clamp, min, max, abs, floor, rnd, pick, PI } = F;
const OX = -80, OY = 2, HX = 140, FX = 260, DT = 1000 / 60;
// Khung động tác (chạy, vung, chém, thu, giơ) của các bộ hình có sẵn; bộ hình mới có đủ tên riêng nên không cần bảng này.
const IDLE = ['idle_0', 'idle_1', 'idle_0', 'idle_1'];
const pose = (...n) => [...IDLE, ...n];
const POSES = {
  lord: pose('atk_1', 'atk_2', 'atk_3', 'atk_4', 'atk_2'), great_lord: pose('atk_1', 'atk_2', 'atk_3', 'atk_4', 'atk_2'),
  mage: pose('idle_1', 'atk_0', 'atk_3', 'atk_4', 'atk_1'), sage: pose('idle_1', 'atk_0', 'atk_3', 'atk_4', 'atk_1'),
  archer: pose('atk_4', 'atk_1', 'atk_3', 'atk_4', 'atk_2'), sniper: pose('atk_4', 'atk_1', 'atk_3', 'atk_4', 'atk_2'),
  cleric: pose('idle_1', 'atk_0', 'atk_3', 'recover_0', 'atk_2'), bishop: pose('idle_1', 'atk_0', 'atk_3', 'recover_0', 'atk_2'),
  cavalier: pose('atk_1', 'atk_0', 'atk_2', 'atk_4', 'recover_0'), paladin: pose('atk_1', 'atk_0', 'atk_2', 'atk_4', 'recover_0'),
  samurai: pose('atk_4', 'atk_1', 'atk_3', 'atk_4', 'atk_0'), swordmaster: pose('atk_4', 'atk_1', 'atk_3', 'atk_4', 'atk_0'),
  halberd: pose('atk_1', 'atk_0', 'atk_4', 'atk_3', 'recover_0'), sentinel: pose('atk_1', 'atk_0', 'atk_4', 'atk_3', 'recover_0'),
};
const FORM = ['idle_0', 'idle_1', 'idle_0', 'idle_1', 'atk_2', 'atk_0', 'atk_3', 'atk_4', 'raise_0'];
const HURT = ['idle_0', 'idle_1', 'idle_0', 'idle_1', 'atk_1', 'atk_0', 'hurt_0', 'recover_0', 'atk_1'];
// Bảng màu theo thời đại
const PAL = [['#8fd0ff', '#fff'], ['#ffd860', '#fff6c8'], ['#ff9a4a', '#ffe0a0'], ['#ff5a3a', '#ffd86a'], ['#3ae8ff', '#ff4ab8'], ['#c88aff', '#8fe0ff']];
// Chữ nói về tác dụng mà game không có thì không hiện
const FALSE_CLAIM = /\d|ĐỘI|GIÁP|CHẬM|HỒI|ĐỘC/;
const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches;
let tmp = null;

export class Stage {
  /** scene(ctx): vẽ nền theo tọa độ màn hình. */
  constructor(engine, scene) {
    Object.assign(this, { engine, scene, on: false, words: [], done: null });
    tmp = tmp || (Object.assign(document.createElement('canvas'), { width: 240, height: 225 }));
  }
  /** Bộ khung cho một bộ hình; mirror: quay mặt sang trái. */
  frames(set, hurt = false) {
    const { assets } = this.engine, name = set.replace(/^battle_/, '').replace(/_red$/, '');
    const list = hurt ? HURT : POSES[name] || FORM;
    return list.map((n, i) => (assets.has(`${set}_${n}`) ? `${set}_${n}` : hurt && i > 5 && assets.has(`${set}_recover_0`) ? `${set}_recover_0` : `${set}_idle_${i % 2}`));
  }
  /**
   * Diễn một hoạt cảnh. show: { kind: 'ult' | 'act' | 'combo', hero, era, stance, element }; 'act' có stance là đòn cưỡi thú hoặc rìu của Accor.
   * total: sát thương thật; onHit(n, big) được gọi mỗi khi máu địch phải giảm n. Trả về Promise xong khi diễn hết.
   */
  play(show, { heroSet, ride = null, foeSet, foeTone = null, total, miss = false, heavy = false, onHit }) {
    const { hero, era } = show, { assets } = this.engine;
    Object.assign(S, { fx: [], jobs: [], shake: 0, flash: 0, dark: 0, darkTo: 0, slow: 1, gray: 0, glitch: 0, split: 0, zoom: 1, zoomTo: 1, dmg: 0, hits: 0, marks: [], stop: 0, impact: 0, lastStop: -999, busy: true, calm, audio: this.engine.audio });
    S.key = hero; S.e = era; S.pal = PAL[era];
    S.hero = { x: HX, y: GY, rot: 0, alpha: 1, flip: false, trail: 0, until: 0, f: 0 };
    const s = assets.manifest.sprites[`${foeSet}_idle_0`];
    S.foe = { x: FX, y: GY, mid: clamp(floor(s.h * .5), 30, 60), rot: 0, scale: 1, vx: 0, vy: 0, white: 0, shake: 0, dis: 0, flip: false, until: 0, f: 0, tint: 0, hold: 0, heavy };
    S.heroImg = { frames: this.frames(heroSet), flip: false, ride };
    const king = hero === 'young' && ['battle_era5_accor_up', 'battle_era5_accor'].find(k => assets.has(`${k}_idle_0`));   // chính mình của mười năm sau
    S.kingImg = king ? { frames: this.frames(king), flip: false } : null;
    S.foeImg = { frames: this.frames(foeSet, true), flip: true, tone: foeTone };
    // vẽ thần khí giữa hoạt cảnh: tâm (x, y), góc quay, phóng; ghost là màu phủ
    S.relic = (x, y, rot = 0, k = 1, a = 1, ghost = null) => { const { ctx } = this.engine; ctx.save(); ctx.globalAlpha *= a; ctx.imageSmoothingEnabled = false; ctx.translate(floor(x), floor(y)); ctx.rotate(rot); ctx.scale(k, k); assets.draw(ctx, `relic_${hero}_${show.relic?.form || 0}`, -58, -73, { mode: ghost }); ctx.restore(); };
    S.relicCol = show.relic?.col;
    this.words = [];
    const plan = show.kind === 'ult' ? ULT[hero][era].dmg : show.kind === 'combo' ? 100 : show.kind === 'relic' ? 60 : show.stance ? 30 : ACT_TOTAL[hero][era], share = show.kind === 'act' ? 1 : .62;
    let seen = 0, dealt = 0;
    S.onHit = (n, big) => {
      if (miss) { S.foe.white = S.foe.shake = 0; if (!seen++) onHit(0, false); return; }
      seen += n;
      const to = big ? total : min(total, floor(total * share * min(1, seen / plan))), d = to - dealt;
      dealt = to;
      if (d > 0 || big) onHit(d, big);
    };
    S.onWord = (t, x, y, color, size, life) => { if (!FALSE_CLAIM.test(t)) this.words.push({ t: t.replace('…', '...'), x: clamp(x + OX, 50, 190), y: max(44, y + OY - 10), color, scale: size > 24 ? 2 : 1, life, age: 0 }); };
    F.use(this.engine.ctx, this.actor.bind(this));
    this.on = true;
    F.at(10, () => {
      const d = show.kind === 'ult' ? ULT[hero][era].run() : show.kind === 'combo' ? combo(show.stance, show.element) : show.kind === 'relic' ? RELIC[hero]() : show.stance ? ROYAL[show.stance]() : ACT[hero][era]();
      if (show.kind === 'ult') for (const [t, n, ms] of ACTING[hero][era]) F.at(t, () => F.pose(n, ms));
      F.at(d + 120, () => { if (dealt < total && !miss) onHit(total - dealt, false); this.on = S.busy = false; this.done(); });
    });
    return new Promise(ok => { this.done = ok; });
  }
  /** Vẽ một nhân vật, có đổi màu, tan rã, lật, xoay và phóng quanh giữa thân. */
  actor(im, x, y, o = {}, tint, ta = .8) {
    const { assets, ctx } = this.engine, foe = im === S.foeImg, name = im.frames[o.f ?? (foe ? F.foeFrame() : F.heroFrame())], s = o.scale ?? 1, flip = im.flip !== !!o.flip;
    ctx.save(); ctx.imageSmoothingEnabled = false; ctx.translate(floor(x), floor(y));
    if (o.rot) { ctx.translate(0, -44); ctx.rotate(o.rot); ctx.translate(0, 44); }
    ctx.scale(s, s);
    const rider = im.ride ?? null;   // cưỡi thần thú: vẽ cả con thú quanh người
    if (rider !== null) assets.mount(ctx, rider.id, rider.form, floor(S.t / 230) % 2, 0, 10 + floor(Math.sin(S.t / 260) * 3) - 3, { flip, mode: tint || null, alpha: tint ? ta : 1 }, (X, Y, g) => assets.stand(g, name, X, Y, { flip, mode: tint || null, alpha: tint ? ta : 1 }));
    else if (o.dis) assets.dissolve(ctx, name, 0, 0, min(1, .35 + o.dis * .65), { flip });
    else {
      if (!tint || ta < 1) assets.stand(ctx, name, 0, 0, { flip, mode: im.tone || null });
      if (tint) assets.stand(ctx, name, 0, 0, { flip, mode: tint, alpha: ta });
    }
    ctx.restore();
  }
  /** Một nhịp 1/60 giây; rush > 1 là tua nhanh. */
  update(rush = 1) { for (let i = 0; i < Math.max(1, Math.round(rush)) && this.on; i++) this.step(DT); }
  step(dt) {
    S.impact = max(0, S.impact - dt / 170);
    for (const w of this.words) w.age += dt;
    this.words = this.words.filter(w => w.age < w.life);
    if (S.stop > 0) { S.stop -= dt; S.shake *= .97; return; }
    const d = dt * S.slow;
    S.t += d;
    const due = S.jobs.filter(j => j.t <= S.t);
    if (due.length) { S.jobs = S.jobs.filter(j => j.t > S.t); due.sort((a, b) => a.t - b.t).forEach(j => j.fn()); }
    for (const f of [...S.fx]) { f.t += d; f.tick?.(d); f.step?.(min(1, f.t / f.life)); }
    const end = S.fx.filter(f => f.t >= f.life);
    S.fx = S.fx.filter(f => f.t < f.life);
    end.forEach(f => f.end?.());
    S.dark += (S.darkTo - S.dark) * min(1, dt / 70); S.zoom += (S.zoomTo - S.zoom) * min(1, dt / 90); S.shake *= .9 ** (dt / 16);
    S.flash = max(0, S.flash - dt / 130); S.glitch = max(0, S.glitch - dt / 260);
    const f = S.foe;
    f.white = max(0, f.white - dt / 90); f.tint = max(0, f.tint - d); f.shake *= .86 ** (dt / 16);
    if (!f.hold && !(f.y < GY && !f.vy && !f.vx) && (f.vx || f.vy || f.x !== FX)) {   // văng ra rồi lùi về chỗ
      f.x += f.vx * d / 16; f.vx *= .9 ** (d / 16); f.y += f.vy * d / 16; f.vy += .3 * d / 16;
      if (f.y >= GY && f.vy > 0) { f.y = GY; f.vy = 0; }
      if (abs(f.vx) < .3) { f.vx = 0; f.x += (FX - f.x) * .05; if (abs(f.x - FX) < .5) f.x = FX; }
    }
    if (S.hero.trail && floor(S.t / 28) !== floor((S.t - d) / 28)) { const h = S.hero, g = { x: h.x, y: h.y, flip: h.flip, rot: h.rot, f: F.heroFrame() }; F.add(200, k => F.alpha((1 - k) * .55, () => F.drawActor(S.heroImg, g.x, g.y, g, S.pal[0])), { z: 1 }); }
  }
  layer(z) { const { ctx } = this.engine; for (const f of S.fx) if (f.z === z && !f.step) { ctx.save(); f.draw(min(1, f.t / f.life)); ctx.restore(); } }
  fill(color) { const { ctx } = this.engine; ctx.fillStyle = color; ctx.fillRect(-40, -20, W + 80, H + 40); }
  draw(ctx) {
    const q = S.hero, foe = S.foe, still = calm ? 0 : S.shake * .7;
    const foeOpt = { flip: foe.flip, rot: foe.rot, scale: foe.scale, dis: foe.dis }, heroOpt = { flip: q.flip, rot: q.rot };
    F.use(ctx);
    ctx.save(); ctx.translate(OX, OY); ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(S.zx + rnd(-still, still) * .5, S.zy + rnd(-still, still) * .5); ctx.scale(S.zoom + still * .005, S.zoom + still * .005); ctx.translate(-S.zx, -S.zy);
    ctx.save(); ctx.translate(-OX, -OY); this.scene(ctx); ctx.restore();
    if (S.dark > .01) F.alpha(S.dark, () => this.fill(S.darkC));
    for (const [x, y, r] of S.marks) F.alpha(.4, () => { F.disc(x, y, r, '#0a0608', r * .2); });
    this.layer(0);
    F.alpha(.35, () => { F.disc(foe.x, GY + 1, 36 * foe.scale, '#000', 5); F.disc(q.x, GY + 1, 30, '#000', 5); });
    this.layer(1);
    if (foe.dis < 1) this.actor(S.foeImg, foe.x + rnd(-foe.shake, foe.shake), foe.y, foeOpt, foe.white > .05 ? 'white' : foe.tint > 0 ? '#3ad880' : null, foe.white > .05 ? foe.white : .4);
    if (q.alpha > 0) F.alpha(q.alpha, () => this.actor(S.heroImg, q.x, q.y, heroOpt));
    if (S.dark > .7) F.alpha((S.dark - .7) * 3.3, () => this.fill(S.darkC));
    this.layer(2); this.layer(3); this.layer(4);
    ctx.restore();
    this.layer(5);
    if (S.gray) { ctx.globalCompositeOperation = 'saturation'; this.fill('#808080'); ctx.globalCompositeOperation = 'source-over'; this.layer(4); }
    if (S.split > .5) {   // cắt đôi khung hình
      const g = this.copy(ctx); this.fill('#fff4e0');
      for (const s of [-1, 1]) { ctx.save(); ctx.beginPath(); ctx.moveTo(-60, 200 + s); ctx.lineTo(460, 12 + s); ctx.lineTo(460, s < 0 ? -200 : 500); ctx.lineTo(-60, s < 0 ? -200 : 500); ctx.clip(); ctx.drawImage(g, 80 + s * S.split * .8, s * S.split * .3); ctx.restore(); }
    }
    if (S.glitch > .05 && !calm) {
      const g = this.copy(ctx);
      for (let i = 0; i < 9; i++) { const y = floor(rnd(24, H - 20)), k = floor(rnd(3, 14)); ctx.drawImage(g, 0, y, 240, k, 80 + rnd(-22, 22) * S.glitch, y, 240, k); F.alpha(.35 * S.glitch, () => { ctx.fillStyle = pick(['#38e8ff', '#ff3aa8']); ctx.fillRect(0, y, W, 2); }); }
    }
    if (S.impact > 0 && !calm) {   // khung âm bản lúc chốt đòn
      const inv = S.impact > .55, back = inv ? '#08040c' : S.impactC, front = inv ? '#ffffff' : '#08040c', x = foe.x, y = foe.y - foe.mid;
      this.fill(back);
      for (let i = 0; i < 34; i++) { const a = i * 2 * PI / 34 + (i * 11 % 7) * .03, r = 58 + (i * 17 % 9) * 11; F.spike(x, y, a + PI, -330, -r, 9, front); }
      this.actor(S.foeImg, foe.x + rnd(-3, 3), foe.y, foeOpt, front, 1);
      if (q.alpha > .5 && q.y > 0) this.actor(S.heroImg, q.x, q.y, heroOpt, front, 1);
      for (let i = 0; i < 4; i++) F.spike(x, y, i * PI / 2 + .5, 0, 80, 5, back);
    }
    if (S.flash > .01) F.alpha(S.flash * (calm ? .2 : .8), () => this.fill(S.flashC));
    ctx.restore();
  }
  /** Chữ nằm trên cùng, tọa độ màn hình. */
  drawWords(ctx) {
    for (const w of this.words) if (w.life - w.age > 120 || w.age % 60 < 30) this.engine.assets.text(ctx, w.t, clamp(w.x, w.t.length * 3 * w.scale + 2, 238 - w.t.length * 3 * w.scale), w.y, { align: 'center', bold: true, scale: w.scale, color: w.color, shadow: 'outline' });
  }
  copy(ctx) { const g = tmp.getContext('2d'); g.globalCompositeOperation = 'copy'; g.drawImage(ctx.canvas, 0, OY, 240, H, 0, 0, 240, H); return tmp; }
}
// Tổng điểm mỗi chiêu thường trong acts.js, để chia sát thương thật theo từng nhát
const ACT_TOTAL = {
  accor: [9, 20, 30, 59, 62, 124], silke: [12, 22, 44, 60, 90, 132], dean: [11, 24, 38, 74, 96, 132], sisa: [1, 1, 1, 18, 1, 1],
  lucas: [13, 26, 45, 68, 96, 132], rina: [14, 26, 44, 68, 88, 144], boren: [15, 30, 60, 72, 104, 140],
};
