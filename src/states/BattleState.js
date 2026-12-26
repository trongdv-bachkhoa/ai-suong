// Giao tranh 1v1. Kết quả đã được Combat.js tính xong; state này chỉ diễn lại theo nhật ký.
import { panel, hpBar, INK, GOLD, CREAM, YELLOW } from '../core/UI.js';
import { classOf, equippedItem, attackWeapon, STAT_KEYS } from '../core/Unit.js';

const FLOOR = 192;                 // chân nhân vật
const HOME = { left: 60, right: 180 };
const FX = {
  slash: { hit: [6, 7, 8, 5], glow: '#fff' },
  fire: { fly: [0, 1], hit: [2, 3, 4, 5, 6, 7] },
  thunder: { hit: [1, 2, 3, 4, 5, 8] },
  dark: { fly: [0, 1], hit: [2, 3, 4, 5, 6, 8] },
  holy: { hit: [0, 1, 2, 6, 7, 8] },
  heal: { hit: [0, 1, 2, 3, 4, 5, 6, 7] },
};
// Màu hạt theo hiệu ứng vũ khí
const COLORS = {
  slash: ['#ffffff', '#ffe89a', '#ffb84a'],
  fire: ['#ffe14a', '#ff9a2a', '#ff4a1a'],
  thunder: ['#ffffff', '#9ae0ff', '#ffe86a'],
  dark: ['#d08aff', '#7a2ad0', '#2a0a4a'],
  holy: ['#ffffff', '#fff3b0', '#ffd84a'],
  heal: ['#ffffff', '#a8f07a', '#4ad08a'],
};
const READY = 'idle_1';            // thế thủ, vũ khí đã cầm trên tay
// Ánh sáng của cảnh phủ lên nhân vật để không bị rời khỏi nền
const LIGHT = { forest: '#eff7e8', swamp: '#dce9e2', dungeon: '#f6e8d2', lava: '#ffe2cc', throne: '#f9ede2' };
const DEFAULT_ANIM = { seq: [0, 1, 2, 3, 4], impact: 3 };

export class BattleState {
  constructor(data) {
    Object.assign(this, data);
    this.k = 0;            // độ mở màn
    this.effects = [];
    this.particles = [];
    this.rings = [];
    this.bolts = [];
    this.streaks = [];
    this.ghosts = [];
    this.white = 0;        // chớp trắng (số nhịp)
    this.dark = 0;         // độ tối nền mong muốn
    this.dim = 0;          // độ tối nền hiện tại
    this.zoom = this.beam = this.cut = this.shot = null;
    this.pops = [];
    this.message = null;
    this.expPanel = null;
    this.levelPanel = null;
    // Quân ta luôn đứng bên trái.
    const aLeft = this.a.team === 'player' || this.d.team !== 'player';
    const f = (u, side, left, hp) => ({
      u, side, left, dir: left ? 1 : -1, home: left ? HOME.left : HOME.right, x: left ? HOME.left : HOME.right,
      hp, trailHp: hp, frame: 'idle_0', flash: 0, dy: 0, lean: 0, leanTo: 0, squash: 1, old: null, glow: null, fly: classOf(u).move === 'fly', fade: 0, gone: false, trail: false, ghost: null, weapon: this.weaponOf(u, side), set: null,
    });
    const start = this.kind === 'heal' ? { a: this.a.hp, d: this.result.before } : this.log.start;
    this.fighters = { a: f(this.a, 'a', aLeft, start.a), d: f(this.d, 'd', !aLeft, start.d) };
  }
  /** Vũ khí lúc bắt đầu trận (có thể đã gãy khi diễn lại). */
  weaponOf(u, side) {
    if (this.kind === 'heal') return side === 'a' ? this.result.staff : equippedItem(u);
    return this.log.forecast[side]?.weapon || attackWeapon(u);
  }
  key(action) { if (action === 'ok' || action === 'cancel') this.engine.rush = 4; }
  click() { this.engine.rush = 4; }
  move() {}

  async enter() {
    const { engine } = this, both = Object.values(this.fighters);
    const { playing, want } = engine.audio, before = playing || want;
    if (this.kind !== 'heal') engine.audio.music(this.a.boss || this.d.boss ? 'boss' : 'battle');
    for (const f of both) f.set = engine.assets.unitSet(f.u, 'battle');
    await engine.tween(280, k => {   // hai bên trượt vào sân
      this.k = Math.min(1, k * 1.6);
      for (const f of both) f.x = f.home - f.dir * 110 * (1 - k) ** 2;
    });
    for (const f of both) { this.pose(f, READY); f.squash = 0.93; }
    await engine.wait(170);
    if (this.kind === 'heal') await this.playHeal();
    else for (const s of this.log.strikes) await this.playStrike(s);
    if (this.gold && both.some(f => f.hp <= 0)) { engine.audio.play('coin'); await this.say(`Nhận ${this.gold} G`, 650); }
    for (const e of (this.log || this.result).exp) await this.playExp(e);
    await engine.wait(120);
    await engine.tween(160, k => { this.k = 1 - k; });
    engine.rush = engine.slow = 1;
    engine.audio.music(before);
    engine.close(this);
  }
  async say(text, ms = 900) {
    this.message = text;
    await this.engine.wait(ms);
    this.message = null;
  }
  pose(f, name) {
    const next = this.engine.assets.has(`${f.set}_${name}`) ? name : 'idle_0';
    if (next === f.frame) return;
    f.old = { frame: f.frame, life: 6 };   // khung cũ mờ dần để hai tư thế nối vào nhau
    f.frame = next;
  }

  // ------------------------------------------------------------ một đòn đánh
  async playStrike(s) {
    const { engine } = this, me = this.fighters[s.side], foe = this.fighters[s.side === 'a' ? 'd' : 'a'];
    const { seq, impact } = classOf(me.u).battle || DEFAULT_ANIM, w = me.weapon;
    const ranged = this.distance > 1 || w.type === 'BOW' || w.fx !== 'slash', from = me.home;
    const near = foe.home - me.dir * 64;
    this.pose(me, `atk_${seq[0]}`);
    if (s.crit) await this.cutIn(me);
    me.ghost = s.crit ? 'gold' : me.left ? 'blue' : 'red';

    if (ranged) {
      engine.audio.play(w.fx !== 'slash' ? 'cast' : 'swing');
      for (let i = 0; i < impact; i++) {
        this.pose(me, `atk_${seq[i]}`);
        if (w.fx !== 'slash') { this.gather(me, w.fx); me.glow = COLORS[w.fx][1]; }
        me.leanTo = -2 - i;
        await engine.wait(95);
      }
      // Khung tung chiêu của pháp sư có sẵn ngọn lửa trong hình nên chỉ dùng cho phép lửa
      if (classOf(me.u).sprite !== 'mage' || w.fx === 'fire') this.pose(me, `atk_${seq[impact]}`);
      me.leanTo = w.type === 'BOW' ? -5 : 5;   // cung giật lùi, phép thì đẩy tới
      me.glow = null;
      if (w.type === 'BOW') engine.audio.play('bow');
      await this.projectile(me, foe, w, s.crit);
    } else {
      // Lấy đà lùi một nhịp rồi lao vút tới, để lại bóng mờ
      me.leanTo = -7;
      me.squash = 0.94;
      await engine.tween(110, k => { me.x = from - me.dir * 7 * k; });
      me.leanTo = 10;
      this.dust(me, 6);
      engine.audio.play('swing');
      me.trail = true;
      await engine.tween(150, k => {
        me.x = from - me.dir * 7 + (near - from + me.dir * 7) * k * k;
        this.pose(me, `atk_${seq[Math.min(impact - 1, Math.floor(k * impact))]}`);
      });
      me.trail = false;
      me.leanTo = 4;
      me.squash = 0.92;
      this.pose(me, `atk_${seq[impact]}`);
      if (w.type === 'LANCE') this.streaks.push({ x: near + me.dir * 4, y: FLOOR - 38, dir: me.dir, life: 10 });
      await engine.wait(30);
    }

    if (s.hit) await this.impact(me, foe, s, w);
    else {
      engine.audio.play('miss');
      this.pop(foe, 'MISS', CREAM, 1);
      foe.ghost = 'white';
      foe.trail = true;
      await engine.tween(300, k => { foe.x = foe.home - foe.dir * 26 * Math.sin(k * Math.PI); if (k > 0.5) foe.trail = false; });
      foe.x = foe.home;
    }
    if (s.broke) { engine.audio.play('break'); await this.say(`${s.broke} đã gãy!`, 900); }

    this.pose(me, seq[impact + 1] !== undefined ? `atk_${seq[impact + 1]}` : READY);
    me.leanTo = me.x !== from ? -5 : 0;
    const x0 = me.x;
    if (x0 !== from) await engine.tween(150, k => { me.x = x0 + (from - x0) * (1 - (1 - k) ** 2); });
    else await engine.wait(60);
    me.leanTo = 0;
    this.pose(me, READY);
    await engine.wait(80);
  }

  /** Chí mạng: nền tối lại, chân dung lướt ngang màn hình. */
  async cutIn(me) {
    const { engine } = this;
    engine.audio.play('cutin');
    this.cut = { f: me, k: 0 };
    await engine.tween(720, k => { this.cut.k = k; });
    this.cut = null;
    this.white = 4;
  }

  async projectile(me, foe, w, crit) {
    const { engine } = this, x0 = me.x + me.dir * 46, x1 = foe.x - me.dir * 8;
    if (w.fx !== 'slash' && !FX[w.fx].fly) {   // giáng từ trên xuống
      this.dark = w.fx === 'thunder' ? 0.55 : 0.25;
      await engine.wait(120);
      if (w.fx === 'thunder') {
        for (let i = 0; i < 2; i++) { this.bolt(foe.x + (i ? 16 : -18)); this.white = 2; await engine.wait(70); }
        this.bolt(foe.x);
      } else this.beam = { x: foe.x, life: 26 };
      return;
    }
    const fly = w.fx !== 'slash' ? FX[w.fx].fly : null;
    const p = { x: x0, y: FLOOR - 40, dir: me.dir, fx: fly ? w.fx : 'arrow', frames: fly, frame: 0, k: 0, crit };
    if (!fly && w.type !== 'BOW') p.icon = w.icon;                   // lao, rìu ném
    if (fly) this.dark = 0.3;
    this.shot = p;
    await engine.tween(p.fx === 'arrow' ? 150 : 210, k => { p.x = x0 + (x1 - x0) * k; p.k = k; p.frame = k < 0.3 ? 0 : 1; });
    this.shot = null;
  }

  async impact(me, foe, s, w) {
    const { engine } = this, fx = FX[w.fx] || FX.slash, dead = s.hp <= 0, magic = w.fx !== 'slash';
    const heavy = s.crit || dead || w.type === 'AXE';
    engine.audio.play(s.crit ? 'crit' : magic ? { fire: 'boom', thunder: 'zap', dark: 'void', holy: 'crit' }[w.fx] : heavy ? 'heavy' : 'hit');
    foe.flash = 1;
    foe.lean = foe.leanTo = heavy ? -15 : -9;
    foe.squash = heavy ? 0.88 : 0.94;
    this.white = s.crit ? 5 : dead ? 3 : 0;
    engine.punch(s.crit ? 13 : heavy ? 8 : 5, s.crit ? 30 : heavy ? 18 : 10, s.crit ? 6 : heavy ? 4 : 2);
    this.effect(w.fx, fx.hit, foe.x, FLOOR - 40, (magic ? 2 : 1.5) + (s.crit ? 1 : 0));
    this.rings.push({ x: foe.x, y: FLOOR - 40, r: 6, life: 14, color: s.crit ? '#ffe14a' : COLORS[w.fx][0], big: heavy });
    this.sparks(foe.x, FLOOR - 40, s.dmg ? (s.crit ? 46 : heavy ? 28 : 16) : 5, COLORS[w.fx], me.dir, s.crit ? 1.6 : 1);
    if (w.type === 'AXE') this.debris(foe.x - me.dir * 10);
    this.pop(foe, `-${s.dmg}`, s.crit ? '#ff9a3a' : YELLOW, s.crit ? 3 : 2);
    if (s.crit) { this.pop(foe, 'CRITICAL!', '#ffe14a', 1, -32); this.zoom = { x: foe.x, k: 1 }; }
    if (engine.assets.has(`${foe.set}_hurt_0`)) this.pose(foe, 'hurt_0');
    foe.hp = s.hp;
    if (dead) engine.slow = 0.45;
    const push = dead ? 26 : s.crit ? 18 : heavy ? 13 : 8;
    await engine.tween(dead ? 260 : 250, k => {
      foe.flash = k < 0.2 ? 1 : k < 0.6 && Math.floor(k * 20) % 2 ? 1 : 0;
      foe.x = foe.home + me.dir * push * (dead ? Math.sqrt(k) : Math.sin(Math.min(1, k * 1.15) * Math.PI));
      foe.dy = dead ? -10 * Math.sin(k * Math.PI) : 0;
    });
    foe.flash = 0; foe.dy = 0; foe.leanTo = 0;
    this.dark = 0;
    if (dead) {
      engine.slow = 1;
      engine.audio.play('fall');
      await engine.tween(620, k => {
        foe.fade = k;
        if (engine.tick % 3 === 0) this.sparks(foe.x, FLOOR - 26, 2, ['#ffffff', '#cfd8f0'], me.dir, 0.5);
      });
      foe.gone = true;
    } else {
      foe.x = foe.home;
      this.pose(foe, READY);
      await engine.wait(90);
    }
  }

  // ------------------------------------------------------------ hạt và ánh sáng
  sparks(x, y, n, colors, dir, power) {
    for (let i = 0; i < n; i++) {
      const a = (Math.random() - 0.5) * 2.6, v = (1 + Math.random() * 3.2) * power;
      this.particles.push({ x, y: y + (Math.random() - 0.5) * 16, vx: Math.cos(a) * v * dir, vy: Math.sin(a) * v - 0.8, g: 0.11, life: 16 + Math.random() * 20, size: Math.random() < 0.35 ? 3 : 2, color: colors[i % colors.length] });
    }
  }
  dust(f, n) {
    for (let i = 0; i < n; i++) this.particles.push({ x: f.x - f.dir * 6, y: FLOOR - 2, vx: -f.dir * (0.5 + Math.random() * 1.6), vy: -Math.random() * 0.9, g: 0.02, life: 14 + Math.random() * 10, size: 3, color: i % 2 ? '#d9c9a4' : '#b8a47c' });
  }
  debris(x) {
    for (let i = 0; i < 12; i++) this.particles.push({ x: x + (Math.random() - 0.5) * 24, y: FLOOR - 2, vx: (Math.random() - 0.5) * 3, vy: -1.5 - Math.random() * 3, g: 0.2, life: 26, size: 2 + i % 3, color: ['#7a6448', '#a48c66', '#4d3d2c'][i % 3] });
  }
  /** Hạt năng lượng hút về tay người niệm chú. */
  gather(me, fx) {
    for (let i = 0; i < 7; i++) {
      const a = Math.random() * 6.28, r = 26 + Math.random() * 14, x = me.x + me.dir * 32, y = FLOOR - 50;
      this.particles.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, vx: -Math.cos(a) * r / 14, vy: -Math.sin(a) * r / 14, g: 0, life: 14, size: 2, color: COLORS[fx][i % COLORS[fx].length] });
    }
  }
  bolt(x) {
    const points = [];
    for (let y = 20; y < FLOOR; y += 11) points.push([x + (Math.random() - 0.5) * 20 * (1 - y / FLOOR * 0.6), y]);
    points.push([x, FLOOR]);
    this.bolts.push({ points, life: 13 });
  }
  /** Lúc khựng hình chỉ có chớp trắng tắt dần, để thấy rõ khoảnh khắc trúng đòn. */
  still() { if (this.white > 0) this.white--; }
  /** Chạy mỗi nhịp, tự dừng khi hình đang khựng. */
  update() {
    const { tick, slow: dt } = this.engine;
    for (const p of this.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.life -= dt; if (p.g && p.y > FLOOR + 6) { p.y = FLOOR + 6; p.vy *= -0.4; p.vx *= 0.6; } }
    for (const list of ['rings', 'bolts', 'streaks', 'ghosts']) { for (const o of this[list]) o.life -= dt; this[list] = this[list].filter(o => o.life > 0); }
    this.particles = this.particles.filter(p => p.life > 0);
    if (this.beam && --this.beam.life <= 0) this.beam = null;
    if (this.white > 0) this.white--;
    if (this.zoom && (this.zoom.k -= 0.035) <= 0) this.zoom = null;
    this.dim += (this.dark - this.dim) * 0.25;
    for (const f of Object.values(this.fighters)) {
      f.lean += (f.leanTo - f.lean) * 0.3 * dt;
      f.squash += (1 - f.squash) * 0.16 * dt;
      if (f.old && (f.old.life -= dt) <= 0) f.old = null;
      if (f.trailHp > f.hp) f.trailHp = Math.max(f.hp, f.trailHp - Math.max(0.25, (f.trailHp - f.hp) * 0.06)); else f.trailHp = f.hp;
      if (f.trail && tick % 2 === 0) this.ghosts.push({ name: `${f.set}_${f.frame}`, x: f.x, flip: !f.left, mode: f.ghost || 'white', life: 12 });
    }
    const s = this.shot;
    if (s) {
      const colors = s.frames ? COLORS[s.fx] : ['#ffffff', '#cfe0ff'];
      for (let i = 0; i < (s.frames ? 3 : 1); i++) this.particles.push({ x: s.x - s.dir * 6, y: s.y + (Math.random() - 0.5) * (s.frames ? 12 : 1), vx: -s.dir * Math.random(), vy: (Math.random() - 0.5) * 0.6, g: 0, life: 12, size: s.frames ? 3 : 1, color: colors[i % colors.length] });
    }
  }

  async playHeal() {
    const { engine, result: r } = this, me = this.fighters.a, t = this.fighters.d;
    engine.audio.play('cast');
    for (let i = 0; i < 4; i++) { this.pose(me, `atk_${i}`); this.gather(me, 'heal'); me.glow = COLORS.heal[1]; await engine.wait(100); }
    me.glow = null;
    engine.audio.play('heal');
    this.beam = { x: t.x, life: 40, color: '168,240,122' };
    this.effect('heal', FX.heal.hit, t.x, FLOOR - 40, 2);
    this.pop(t, `+${r.amount}`, '#a8f07a', 2);
    await engine.tween(450, k => {
      t.hp = Math.round(r.before + r.amount * k);
      if (engine.tick % 2 === 0) this.particles.push({ x: t.x + (Math.random() - 0.5) * 40, y: FLOOR - Math.random() * 10, vx: 0, vy: -1 - Math.random(), g: 0, life: 28, size: 2, color: COLORS.heal[engine.tick % 3] });
    });
    this.pose(me, READY);
    if (r.broke) { engine.audio.play('break'); await this.say(`${r.broke} đã gãy!`, 1200); }
    await engine.wait(250);
  }
  effect(fx, frames, x, y, scale) { this.effects.push({ fx, frames, x, y, scale, born: this.engine.tick }); }
  pop(f, text, color, scale, dy = 0) { this.pops.push({ f, text, color, scale, dy, born: this.engine.tick }); }

  async playExp({ side, amount, fromExp, fromLevel, ups }) {
    const { engine } = this, u = this.fighters[side].u;
    if (!amount || (fromLevel === u.level && fromExp === u.exp)) return;
    const p = this.expPanel = { name: u.name, exp: fromExp, amount };
    await engine.wait(80);
    await engine.tween(120 + amount * 5, k => { p.exp = (fromExp + amount * k) % 100; if (engine.tick % 4 === 0) engine.audio.play('move'); });
    p.exp = u.exp;
    await engine.wait(220);
    this.expPanel = null;
    for (const up of ups) {
      engine.audio.play('level');
      // Bảng hiện chỉ số trước khi tăng rồi cộng dần từng dòng.
      const gains = STAT_KEYS.filter(k => up.gains[k]);
      const l = this.levelPanel = { u, level: up.level, gains: up.gains, shown: new Set(), old: Object.fromEntries(STAT_KEYS.map(k => [k, u.stats[k] - this.later(ups, up, k)])) };
      this.effect('holy', FX.holy.hit, this.fighters[side].x, FLOOR - 40, 2);
      await engine.wait(350);
      for (const k of gains) { l.shown.add(k); engine.audio.play('ok'); await engine.wait(150); }
      await engine.wait(800);
      this.levelPanel = null;
    }
  }
  /** Tổng mức tăng từ lần lên cấp này trở đi, để suy ngược chỉ số cũ. */
  later(ups, from, key) { return ups.slice(ups.indexOf(from)).reduce((n, x) => n + (x.gains[key] || 0), 0); }

  // ------------------------------------------------------------ vẽ
  draw(ctx) {
    const { assets, tick } = this.engine;
    if (this.k < 1) {   // mở màn từ giữa ra
      ctx.fillStyle = '#05070d';
      ctx.fillRect(0, 0, 240, 320);
      const h = Math.round(160 * this.k);
      ctx.save();
      ctx.beginPath(); ctx.rect(-4, 160 - h, 248, h * 2); ctx.clip();
      this.scene(ctx, assets, tick);
      ctx.restore();
    } else this.scene(ctx, assets, tick);
  }
  scene(ctx, assets, tick) {
    ctx.save();
    ctx.beginPath(); ctx.rect(-8, 26, 256, 188); ctx.clip();
    if (this.zoom) {   // ống kính dí sát khi chí mạng
      const z = 1 + 0.3 * Math.min(1, this.zoom.k * 1.6);
      ctx.translate(this.zoom.x, FLOOR - 40); ctx.scale(z, z); ctx.translate(-this.zoom.x, -(FLOOR - 40));
    }
    assets.draw(ctx, `scene_${this.groundD.scene}_0`, 0, 28);
    if ([this.groundA.id, this.groundD.id].includes('bridge')) this.drawDeck(ctx);
    if (this.dim > 0.02) { ctx.fillStyle = `rgba(6,8,30,${this.dim.toFixed(2)})`; ctx.fillRect(-60, 0, 360, 240); }
    for (const g of this.ghosts) assets.stand(ctx, g.name, g.x, FLOOR, { flip: g.flip, mode: g.mode, alpha: g.life / 12 * 0.45 });
    if (this.beam) this.drawBeam(ctx);
    for (const f of [this.fighters.d, this.fighters.a]) {
      if (f.gone) continue;
      const name = `${f.set}_${f.frame}`;
      if (f.fade) assets.dissolve(ctx, name, f.x, FLOOR, f.fade, { flip: !f.left, drift: -f.dir });
      else this.drawFighter(ctx, assets, f, name, tick);
    }
    for (const b of this.bolts) this.drawBolt(ctx, b);
    for (const l of this.streaks) {   // vệt đâm của thương
      const n = l.life / 10;
      ctx.fillStyle = `rgba(255,255,255,${n})`; ctx.fillRect(l.dir > 0 ? l.x : l.x - 66, l.y, 66, Math.ceil(3 * n));
      ctx.fillStyle = `rgba(160,210,255,${n * 0.7})`; ctx.fillRect(l.dir > 0 ? l.x - 12 : l.x - 54, l.y - 3, 54, 1); ctx.fillRect(l.dir > 0 ? l.x - 12 : l.x - 54, l.y + 5, 54, 1);
    }
    if (this.shot) this.drawShot(ctx, assets);
    this.effects = this.effects.filter(e => tick - e.born < e.frames.length * 4);
    for (const e of this.effects) {
      const i = e.frames[Math.max(0, Math.floor((tick - e.born) / 4))], size = 32 * e.scale;
      assets.draw(ctx, `fx_${e.fx}_${i}`, e.x - size / 2, e.y - size / 2, { scale: e.scale });
    }
    for (const r of this.rings) this.drawRing(ctx, r);
    for (const p of this.particles) {
      ctx.globalAlpha = Math.min(1, p.life / 8);
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    ctx.globalAlpha = 1;
    if (this.cut) this.drawCutIn(ctx, assets);
    if (this.white) { ctx.fillStyle = `rgba(255,255,255,${this.white * 0.13})`; ctx.fillRect(-60, 0, 360, 240); }
    ctx.restore();
    this.pops = this.pops.filter(p => tick - p.born < 52);
    for (const p of this.pops) {
      const t = tick - p.born, jump = t < 12 ? Math.sin(t / 12 * Math.PI) * 18 : t < 20 ? Math.sin((t - 12) / 8 * Math.PI) * 6 : 0;
      const scale = p.scale > 1 && t < 4 ? p.scale + 1 : p.scale;   // số nảy to lúc vừa hiện
      const half = p.text.length * 3 * scale;
      assets.text(ctx, p.text, Math.max(half + 2, Math.min(238 - half, p.f.home)), 92 + p.dy - jump - (scale - p.scale) * 6, { align: 'center', color: t < 3 ? '#ffffff' : p.color, bold: true, scale, shadow: 'outline' });
    }
    this.drawTop(ctx, assets);
    this.drawBottom(ctx, assets);
    if (this.message) { panel(ctx, 30, 56, 180, 26); assets.text(ctx, this.message, 120, 63, { align: 'center', shadow: INK }); }
    if (this.expPanel) this.drawExp(ctx, assets);
    if (this.levelPanel) this.drawLevel(ctx, assets);
  }
  drawFighter(ctx, assets, f, name, tick) {
    const calm = f.frame.startsWith('idle') && !f.flash, beat = tick / 11 + (f.left ? 0 : 2.4);
    const hover = f.fly ? Math.round(Math.sin(tick / 16 + (f.left ? 0 : 2)) * 3) - 5 : 0, y = FLOOR + Math.round(f.dy) + hover;
    // Bóng dưới chân, nhỏ và nhạt dần khi rời mặt đất
    const lift = Math.min(1, -(f.dy + hover) / 26), half = (f.fly ? 34 : 24) * (1 - lift * 0.35);
    ctx.fillStyle = `rgba(6,8,20,${(0.42 - lift * 0.16).toFixed(2)})`;
    for (const [dy, k] of [[-3, 0.6], [-2, 0.85], [-1, 1], [0, 1], [1, 0.85], [2, 0.6]]) ctx.fillRect(Math.round(f.x - half * k), FLOOR + dy, Math.round(half * 2 * k), 1);
    const light = LIGHT[this.groundD.scene], opt = { flip: !f.left, lean: f.lean, squash: f.squash, mode: light ? `light${light}` : null };
    if (calm) { opt.breath = Math.sin(beat) > 0.1 ? 1 : 0; opt.head = Math.sin(beat - 0.7) > 0.1 ? 1 : 0; }   // đầu nhịp chậm hơn ngực
    if (f.old) assets.actor(ctx, `${f.set}_${f.old.frame}`, f.x - f.dir * 2, y, { ...opt, alpha: f.old.life / 6 * 0.5 });
    assets.actor(ctx, name, f.x, y, { ...opt, mode: f.flash ? 'white' : opt.mode });
    if (f.glow) assets.actor(ctx, name, f.x, y, { ...opt, mode: f.glow, alpha: 0.13 + 0.09 * Math.sin(tick / 3) });
  }
  drawCutIn(ctx, assets) {
    const { f, k } = this.cut, { tick } = this.engine;
    const open = Math.min(1, k * 7, (1 - k) * 7), h = Math.round(35 * open), mid = 112;
    ctx.fillStyle = `rgba(0,0,10,${0.7 * open})`; ctx.fillRect(-60, 0, 360, 240);
    if (h < 2) return;
    ctx.save();
    // Dải nghiêng
    ctx.beginPath(); ctx.moveTo(-8, mid - h + 8); ctx.lineTo(248, mid - h - 8); ctx.lineTo(248, mid + h - 8); ctx.lineTo(-8, mid + h + 8); ctx.closePath(); ctx.clip();
    ctx.fillStyle = f.u.team === 'enemy' ? '#8c1420' : '#1a4ad0'; ctx.fillRect(-8, 60, 256, 110);
    for (let i = 0; i < 26; i++) {   // vệt tốc độ
      const y = 66 + (i * 37) % 96, len = 30 + (i * 53) % 70, x = ((i * 71 + tick * (9 + i % 5)) % 360) - 90;
      ctx.fillStyle = i % 3 ? 'rgba(255,255,255,.28)' : 'rgba(255,225,74,.6)';
      ctx.fillRect(f.left ? x : 240 - x - len, y, len, i % 4 ? 1 : 2);
    }
    const slide = (1 - Math.min(1, k * 5)) ** 2 * 120 - k * 14, x = f.left ? 8 - slide : 136 + slide;
    if (f.u.face) assets.draw(ctx, f.u.face, x, 62, { scale: 2, flip: !f.left });
    else {   // quái vật không có chân dung: con to vẽ cỡ thường, con nhỏ phóng đôi
      const name = `${f.set}_${READY}`, scale = assets.manifest.sprites[name].w > 72 ? 1 : 2;
      assets.draw(ctx, name, x + 48 - 88 * scale, scale === 2 ? -14 : 36, { scale, flip: !f.left });
    }
    ctx.restore();
    ctx.fillStyle = YELLOW;
    for (let i = -8; i < 248; i += 2) { const y = 8 - (i + 8) / 16; ctx.fillRect(i, Math.round(mid - h + y), 2, 2); ctx.fillRect(i, Math.round(mid + h + y), 2, 2); }
    if (k > 0.16 && k < 0.92) assets.text(ctx, 'CRITICAL', f.left ? 172 : 68, 100, { align: 'center', bold: true, scale: 2, color: tick % 6 < 3 ? '#ffffff' : YELLOW, shadow: 'outline' });
  }
  drawBeam(ctx) {
    const { x, life, color = '255,240,170' } = this.beam, w = Math.min(1, life / 10);
    for (const [r, a] of [[24, 0.25], [15, 0.4], [6, 0.8]]) { ctx.fillStyle = `rgba(${color},${a * w})`; ctx.fillRect(Math.round(x - r * w), 0, Math.round(r * 2 * w), FLOOR); }
  }
  drawBolt(ctx, { points, life }) {
    if (life % 4 < 1) return;
    for (const [w, c] of [[5, 'rgba(110,190,255,.7)'], [2, '#ffffff']]) {
      ctx.fillStyle = c;
      for (let i = 1; i < points.length; i++) {
        const [x0, y0] = points[i - 1], [x1, y1] = points[i], n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), y1 - y0)));
        for (let j = 0; j <= n; j++) ctx.fillRect(Math.round(x0 + (x1 - x0) * j / n - w / 2), Math.round(y0 + (y1 - y0) * j / n), w, 2);
      }
    }
  }
  drawRing(ctx, { x, y, life, color, big }) {
    const r = (14 - life) * (big ? 4.2 : 2.8) + 6, n = Math.ceil(r * 1.6);
    ctx.globalAlpha = life / 14;
    ctx.fillStyle = color;
    for (let i = 0; i < n; i++) { const a = i / n * 6.283; ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), 2, 2); }
    ctx.globalAlpha = 1;
  }
  drawDeck(ctx) {
    ctx.fillStyle = '#2f6f9f'; ctx.fillRect(-8, 178, 256, 36);
    ctx.fillStyle = '#5aa6c8'; for (let x = this.engine.tick / 4 % 24 - 24; x < 240; x += 24) ctx.fillRect(Math.round(x), 206, 12, 1);
    ctx.fillStyle = '#5a3a1e'; ctx.fillRect(0, 180, 240, 22);
    for (let x = 0; x < 240; x += 12) { ctx.fillStyle = x % 24 ? '#a9713a' : '#b8804a'; ctx.fillRect(x, 181, 11, 18); ctx.fillStyle = '#cf9a60'; ctx.fillRect(x, 181, 11, 1); }
    ctx.fillStyle = '#3a2412'; ctx.fillRect(0, 199, 240, 3);
  }
  drawShot(ctx, assets) {
    const p = this.shot, left = p.dir < 0;
    if (p.frames) return assets.draw(ctx, `fx_${p.fx}_${p.frames[p.frame]}`, p.x - (p.crit ? 24 : 16), p.y - (p.crit ? 24 : 16), { flip: left, scale: p.crit ? 1.5 : 1 });
    if (p.icon) {
      ctx.save();
      ctx.translate(Math.round(p.x), Math.round(p.y));
      ctx.rotate(p.k * 9 * p.dir);
      assets.draw(ctx, p.icon, -8, -8, {});
      ctx.restore();
      return;
    }
    const x = Math.round(p.x), y = Math.round(p.y), box = (dx, dy, w, h) => ctx.fillRect(left ? x - dx - w : x + dx, y + dy, w, h);
    ctx.fillStyle = INK; box(-11, -1, 22, 3);
    ctx.fillStyle = '#c98f50'; box(-10, 0, 16, 1);
    ctx.fillStyle = '#e8eef8'; box(6, -1, 3, 3); box(9, 0, 2, 1); box(-11, -2, 3, 1); box(-11, 2, 3, 1);
  }
  drawTop(ctx, assets) {
    for (const f of Object.values(this.fighters)) {
      const x = f.left ? 2 : 121;
      panel(ctx, x, 2, 117, 24, f.u.team === 'enemy' ? 'red' : 'blue');
      assets.text(ctx, f.u.name, x + 8, 8, { bold: true, shadow: INK });
      const level = this.levelPanel?.u === f.u ? this.levelPanel.level : f.u.level;
      assets.text(ctx, `Lv${level}`, x + 109, 8, { bold: true, shadow: INK, color: GOLD, align: 'right' });
    }
  }
  drawBottom(ctx, assets) {
    const two = n => String(n).padStart(2, '0');
    ctx.fillStyle = '#0a1a48'; ctx.fillRect(0, 212, 240, 108);
    for (const f of Object.values(this.fighters)) {
      const x = f.left ? 2 : 128, s = this.log?.forecast[f.side], max = Math.max(f.u.stats.hp, f.hp);
      panel(ctx, x, 214, 110, 104, f.u.team === 'enemy' ? 'red' : 'blue');
      const put = (t, px, y, opt) => assets.text(ctx, t, x + px, y, { bold: true, shadow: INK, ...opt });
      put('HP', 8, 219, { color: GOLD });
      put(`${two(f.hp)}/${two(max)}`, 102, 219, { align: 'right' });
      hpBar(ctx, x + 8, 233, 94, 8, f.hp, max, f.trailHp);
      const rows = this.kind === 'heal' ? [['', ''], ['', ''], ['', '']] : [['HIT', s ? `${s.hit}%` : '--'], ['DMG', s ? `${s.dmg}${s.times > 1 ? '×2' : ''}` : '--'], ['CRT', s ? `${s.crit}%` : '--']];
      rows.forEach(([k, v], i) => { put(k, 8, 246 + i * 14, { color: GOLD }); put(v, 102, 246 + i * 14, { align: 'right' }); });
      if (s?.tri) put(s.tri > 0 ? '▲' : '▼', 36, 260, { color: s.tri > 0 ? '#a8f07a' : '#ffb0a0' });
      if (f.weapon) { assets.draw(ctx, f.weapon.icon, x + 6, 296); put(f.weapon.name, 26, 298, { bold: false }); }
      else put('--', 8, 298);
    }
    panel(ctx, 108, 250, 24, 22, 'dark');
    assets.text(ctx, this.kind === 'heal' ? '+' : 'VS', 120, 255, { align: 'center', bold: true, color: YELLOW, shadow: INK });
  }
  drawExp(ctx, assets) {
    const p = this.expPanel;
    panel(ctx, 40, 76, 160, 40);
    assets.text(ctx, `${p.name}  EXP +${p.amount}`, 120, 81, { align: 'center', bold: true, shadow: INK });
    ctx.fillStyle = INK; ctx.fillRect(52, 99, 136, 9);
    ctx.fillStyle = '#e8b83a'; ctx.fillRect(53, 100, Math.round(134 * p.exp / 100), 7);
    ctx.fillStyle = '#ffe89a'; ctx.fillRect(53, 100, Math.round(134 * p.exp / 100), 2);
  }
  drawLevel(ctx, assets) {
    const l = this.levelPanel, names = { hp: 'HP', atk: 'ATK', skl: 'SKL', spd: 'SPD', lck: 'LCK', def: 'DEF', res: 'RES' };
    panel(ctx, 22, 34, 196, 116);
    assets.text(ctx, 'LEVEL UP!', 120, 38, { align: 'center', bold: true, scale: 2, color: this.engine.tick % 16 < 8 ? YELLOW : CREAM, shadow: INK });
    if (l.u.face) { ctx.fillStyle = GOLD; ctx.fillRect(31, 71, 50, 50); assets.draw(ctx, l.u.face, 32, 72); }
    assets.text(ctx, `Lv ${l.level}`, 56, 126, { align: 'center', bold: true, color: GOLD, shadow: INK });
    STAT_KEYS.forEach((k, i) => {
      const x = i % 2 ? 156 : 92, y = 70 + Math.floor(i / 2) * 17, up = l.shown.has(k);
      assets.text(ctx, names[k], x, y, { color: GOLD, bold: true, shadow: INK });
      assets.text(ctx, l.old[k] + (up ? l.gains[k] : 0), x + 34, y, { align: 'right', bold: true, color: up ? '#a8f07a' : CREAM, shadow: INK });
      if (up) assets.text(ctx, '+1', x + 38, y, { bold: true, color: '#a8f07a', shadow: INK });
    });
  }
}
