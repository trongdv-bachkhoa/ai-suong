// Giao tranh 1v1. Kết quả đã được Combat.js tính xong; state này chỉ diễn lại theo nhật ký.
import { panel, hpBar, INK, GOLD, CREAM, YELLOW } from '../core/UI.js';
import { classOf, equippedItem, attackWeapon, STAT_KEYS } from '../core/Unit.js';

const FLOOR = 192;                 // chân nhân vật
const HOME = { left: 62, right: 178 };
const FX = {
  slash: { hit: [6, 7, 8, 5], glow: '#fff' },
  fire: { fly: [0, 1], hit: [2, 3, 4, 5, 6, 7] },
  thunder: { hit: [1, 2, 3, 4, 5, 8] },
  dark: { fly: [0, 1], hit: [2, 3, 4, 5, 6, 8] },
  holy: { hit: [0, 1, 2, 6, 7, 8] },
  heal: { hit: [0, 1, 2, 3, 4, 5, 6, 7] },
};
const DEFAULT_ANIM = { seq: [0, 1, 2, 3, 4], impact: 3 };

export class BattleState {
  constructor(data) {
    Object.assign(this, data);
    this.k = 0;            // độ mở màn
    this.effects = [];
    this.pops = [];
    this.message = null;
    this.expPanel = null;
    this.levelPanel = null;
    // Quân ta luôn đứng bên trái.
    const aLeft = this.a.team === 'player' || this.d.team !== 'player';
    const f = (u, side, left, hp) => ({
      u, side, left, dir: left ? 1 : -1, home: left ? HOME.left : HOME.right, x: left ? HOME.left : HOME.right,
      hp, frame: 'idle_0', flash: 0, alpha: 1, dy: 0, weapon: this.weaponOf(u, side), set: null,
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
    const { engine } = this;
    for (const f of Object.values(this.fighters)) f.set = engine.assets.unitSet(f.u, 'battle');
    await engine.tween(260, k => { this.k = k; });
    await engine.wait(300);
    if (this.kind === 'heal') await this.playHeal();
    else for (const s of this.log.strikes) await this.playStrike(s);
    const dead = Object.values(this.fighters).find(f => f.hp <= 0);
    if (dead) {
      engine.audio.play('fall');
      await engine.tween(600, k => { dead.alpha = Math.floor(k * 12) % 2 ? 0.25 : 1 - k; });
      dead.alpha = 0;
      if (this.gold) { engine.audio.play('coin'); await this.say(`Nhận ${this.gold} G`); }
    }
    for (const e of (this.log || this.result).exp) await this.playExp(e);
    await engine.wait(250);
    await engine.tween(220, k => { this.k = 1 - k; });
    engine.rush = 1;
    engine.close(this);
  }
  async say(text, ms = 900) {
    this.message = text;
    await this.engine.wait(ms);
    this.message = null;
  }
  pose(f, name) { f.frame = this.engine.assets.has(`${f.set}_${name}`) ? name : 'idle_0'; }

  async playStrike(s) {
    const { engine } = this, me = this.fighters[s.side], foe = this.fighters[s.side === 'a' ? 'd' : 'a'];
    const anim = classOf(me.u).battle || DEFAULT_ANIM, { seq, impact } = anim, w = me.weapon;
    const ranged = this.distance > 1 || w.type === 'BOW' || w.type === 'MAGIC';
    const near = foe.home - me.dir * 50, from = me.home;
    // 1. Lao tới (hoặc giương cung, niệm chú tại chỗ)
    if (ranged) engine.audio.play(w.type === 'MAGIC' ? 'cast' : 'swing');
    for (let i = 0; i < impact; i++) {
      this.pose(me, `atk_${seq[i]}`);
      const x0 = me.x, x1 = ranged ? from : from + (near - from) * Math.min(1, (i + 1) / Math.max(1, impact - 1));
      await engine.tween(ranged ? 170 : 130, k => { me.x = x0 + (x1 - x0) * k; });
    }
    // 2. Vung vũ khí
    this.pose(me, `atk_${seq[impact]}`);
    if (!ranged) engine.audio.play('swing');
    if (ranged) await this.projectile(me, foe, w);
    // 3. Trúng hoặc trượt
    if (s.hit) await this.impact(foe, s, w);
    else {
      engine.audio.play('miss');
      this.pop(foe, 'MISS', CREAM, 1);
      await engine.tween(320, k => { foe.x = foe.home + foe.dir * -18 * Math.sin(k * Math.PI); });
      foe.x = foe.home;
    }
    if (s.broke) { engine.audio.play('break'); await this.say(`${s.broke} đã gãy!`, 1200); }
    // 4. Lùi về
    this.pose(me, seq[impact + 1] !== undefined ? `atk_${seq[impact + 1]}` : 'idle_0');
    const x0 = me.x;
    await engine.tween(ranged ? 120 : 240, k => { me.x = x0 + (from - x0) * k; });
    this.pose(me, 'idle_0');
    await engine.wait(180);
  }
  async projectile(me, foe, w) {
    const fly = w.type === 'MAGIC' ? FX[w.fx].fly : null, x0 = me.x + me.dir * 40, x1 = foe.x - me.dir * 8;
    if (w.type === 'MAGIC' && !fly) return this.engine.wait(140);   // sét, ánh sáng giáng thẳng xuống
    const p = { x: x0, y: FLOOR - 32, dir: me.dir, fx: fly ? w.fx : 'arrow', frames: fly, frame: 0 };
    if (!fly && w.type !== 'BOW') p.icon = w.icon;                   // lao, rìu ném
    this.shot = p;
    await this.engine.tween(260, k => { p.x = x0 + (x1 - x0) * k; p.k = k; p.frame = k < 0.4 ? 0 : 1; });
    this.shot = null;
  }
  async impact(foe, s, w) {
    const { engine } = this, from = foe.hp, fx = FX[w.fx] || FX.slash;
    engine.audio.play(s.crit ? 'crit' : 'hit');
    engine.shake = s.crit ? 20 : 10;
    this.effect(w.fx, fx.hit, foe.x, FLOOR - 32, w.type === 'MAGIC' ? 2 : 1.5);
    this.pop(foe, `-${s.dmg}`, s.crit ? '#ff9a3a' : YELLOW, 2);
    if (s.crit) this.pop(foe, 'CRITICAL!', '#ff9a3a', 1, -22);
    if (engine.assets.has(`${foe.set}_hurt_0`)) this.pose(foe, 'hurt_0');
    await engine.tween(420, k => {
      foe.hp = Math.round(from + (s.hp - from) * Math.min(1, k * 1.5));
      foe.flash = k < 0.5 && Math.floor(k * 16) % 2 === 0;
      foe.x = foe.home - foe.dir * 10 * Math.sin(k * Math.PI);
    });
    foe.hp = s.hp; foe.flash = 0; foe.x = foe.home;
    if (s.hp > 0) this.pose(foe, 'idle_0');
    await engine.wait(260);
  }
  async playHeal() {
    const { engine, result: r } = this, me = this.fighters.a, t = this.fighters.d;
    engine.audio.play('cast');
    for (let i = 0; i < 4; i++) { this.pose(me, `atk_${i}`); await engine.wait(170); }
    engine.audio.play('heal');
    this.effect('heal', FX.heal.hit, t.x, FLOOR - 32, 2);
    this.pop(t, `+${r.amount}`, '#a8f07a', 2);
    await engine.tween(600, k => { t.hp = Math.round(r.before + r.amount * k); });
    this.pose(me, 'idle_0');
    if (r.broke) { engine.audio.play('break'); await this.say(`${r.broke} đã gãy!`, 1200); }
    await engine.wait(250);
  }
  effect(fx, frames, x, y, scale) { this.effects.push({ fx, frames, x, y, scale, born: this.engine.tick }); }
  pop(f, text, color, scale, dy = 0) { this.pops.push({ f, text, color, scale, dy, born: this.engine.tick }); }

  async playExp({ side, amount, fromExp, fromLevel, ups }) {
    const { engine } = this, u = this.fighters[side].u;
    if (!amount || (fromLevel === u.level && fromExp === u.exp)) return;
    const p = this.expPanel = { name: u.name, exp: fromExp, amount };
    await engine.wait(200);
    await engine.tween(200 + amount * 8, k => { p.exp = (fromExp + amount * k) % 100; if (engine.tick % 4 === 0) engine.audio.play('move'); });
    p.exp = u.exp;
    await engine.wait(350);
    this.expPanel = null;
    for (const up of ups) {
      engine.audio.play('level');
      // Bảng hiện chỉ số trước khi tăng rồi cộng dần từng dòng.
      const gains = STAT_KEYS.filter(k => up.gains[k]);
      const l = this.levelPanel = { u, level: up.level, gains: up.gains, shown: new Set(), old: Object.fromEntries(STAT_KEYS.map(k => [k, u.stats[k] - this.later(ups, up, k)])) };
      this.effect('holy', FX.holy.hit, this.fighters[side].x, FLOOR - 32, 2);
      await engine.wait(600);
      for (const k of gains) { l.shown.add(k); engine.audio.play('ok'); await engine.wait(220); }
      await engine.wait(1100);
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
    const foe = this.fighters.d, ground = this.groundD;
    assets.draw(ctx, `scene_${ground.scene}_0`, 0, 28);
    if ([this.groundA.id, this.groundD.id].includes('bridge')) this.drawDeck(ctx);
    for (const f of Object.values(this.fighters).sort((a, b) => (a === foe ? -1 : 1))) {
      if (f.alpha <= 0) continue;
      assets.stand(ctx, `${f.set}_${f.frame}`, Math.round(f.x), FLOOR, { flip: !f.left, alpha: f.alpha, mode: f.flash ? 'white' : null });
    }
    if (this.shot) this.drawShot(ctx, assets);
    this.effects = this.effects.filter(e => tick - e.born < e.frames.length * 5);
    for (const e of this.effects) {
      const i = e.frames[Math.max(0, Math.floor((tick - e.born) / 5))], size = 32 * e.scale;
      assets.draw(ctx, `fx_${e.fx}_${i}`, e.x - size / 2, e.y - size / 2, { scale: e.scale });
    }
    this.pops = this.pops.filter(p => tick - p.born < 60);
    for (const p of this.pops) {
      const t = tick - p.born, jump = t < 14 ? Math.sin(t / 14 * Math.PI) * 14 : t < 22 ? Math.sin((t - 14) / 8 * Math.PI) * 5 : 0;
      assets.text(ctx, p.text, p.f.home, 104 + p.dy - jump, { align: 'center', color: p.color, bold: true, scale: p.scale, shadow: 'outline' });
    }
    this.drawTop(ctx, assets);
    this.drawBottom(ctx, assets);
    if (this.message) { panel(ctx, 30, 56, 180, 26); assets.text(ctx, this.message, 120, 63, { align: 'center', shadow: INK }); }
    if (this.expPanel) this.drawExp(ctx, assets);
    if (this.levelPanel) this.drawLevel(ctx, assets);
  }
  drawDeck(ctx) {
    ctx.fillStyle = '#2f6f9f'; ctx.fillRect(0, 178, 240, 36);
    ctx.fillStyle = '#5aa6c8'; for (let x = this.engine.tick / 4 % 24 - 24; x < 240; x += 24) ctx.fillRect(Math.round(x), 206, 12, 1);
    ctx.fillStyle = '#5a3a1e'; ctx.fillRect(0, 180, 240, 22);
    for (let x = 0; x < 240; x += 12) { ctx.fillStyle = x % 24 ? '#a9713a' : '#b8804a'; ctx.fillRect(x, 181, 11, 18); ctx.fillStyle = '#cf9a60'; ctx.fillRect(x, 181, 11, 1); }
    ctx.fillStyle = '#3a2412'; ctx.fillRect(0, 199, 240, 3);
  }
  drawShot(ctx, assets) {
    const p = this.shot, left = p.dir < 0;
    if (p.frames) return assets.draw(ctx, `fx_${p.fx}_${p.frames[p.frame]}`, p.x - 16, p.y - 16, { flip: left });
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
      hpBar(ctx, x + 8, 233, 94, 8, f.hp, max);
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
