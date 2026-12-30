// Cảnh hợp thể: thần thú lượn quanh chủ, hai bóng nhập làm một, nổ sáng rồi hiện ra dáng mới. Bấm để tua.
import { panel, INK, YELLOW, CREAM } from '../core/UI.js';
import { wrap } from '../core/Assets.js';
import { Fx } from '../core/Fx.js';
import { beastOf } from '../data/divine.js';
import { fuseOf } from '../data/fusions.js';

const X = 120, FLOOR = 212, CHEST = FLOOR - 46, MEET = 96, BORN = 132, SHOW = 156, END = 290;
const LIGHTS = { accor: 'thunder', dean: 'wind', silke: 'dark', lucas: 'holy', rina: 'blood', boren: 'fire', sisa: 'gold', young: 'ice', mai: 'fire', mistking: 'dark' };
export class FuseState {
  constructor(unit) { Object.assign(this, { unit, beast: beastOf(unit), form: fuseOf(unit), age: 0, fx: new Fx(), motes: [] }); }
  enter() {
    const { assets, audio } = this.engine;
    this.old = assets.unitSet({ ...this.unit, fused: 0 }, 'battle');
    this.set = assets.unitSet(this.unit, 'battle');
    this.pal = LIGHTS[this.beast.id];
    Fx.warm([['circle', this.pal]]);
    this.fx.play('circle', this.pal, X, FLOOR, { back: true, life: BORN });
    audio.play('rise');
  }
  update() {
    const age = ++this.age, { audio } = this.engine;
    if (age === 4) Fx.warm([['shafts', this.pal]]);
    if (age === 8) Fx.warm([['rays', this.pal]]);
    if (age === 30) audio.play(this.beast.sfx);
    if (age === MEET) audio.play('charge');
    if (age === BORN) {
      audio.play('boom'); this.engine.punch(8, 30, 5);
      this.fx.play('shafts', this.pal, X, FLOOR, { back: true }); this.fx.play('rays', this.pal, X, CHEST, { back: true });
      for (let i = 0; i < 80; i++) this.mote(X, CHEST, Math.random() * 6.28, 1 + Math.random() * 4);
    }
    if (age === SHOW) audio.play(this.beast.sfx);
    if (age === SHOW + 34) audio.play('swing');
    if (age > 40 && age < BORN) { const a = Math.random() * 6.28, r = 60 + Math.random() * 60; this.motes.push({ x: X + Math.cos(a) * r, y: CHEST + Math.sin(a) * r, vx: -Math.cos(a) * r / 24, vy: -Math.sin(a) * r / 24, life: 24 }); }
    this.fx.update(1);
    for (const m of this.motes) { m.x += m.vx; m.y += m.vy; if (age > BORN) { m.vx *= 0.96; m.vy *= 0.96; } m.life--; }
    this.motes = this.motes.filter(m => m.life > 0);
    if (age >= END) this.engine.close(this);
  }
  mote(x, y, a, v) { this.motes.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 26 + Math.random() * 40 }); }
  key(a) { if (a === 'ok' || a === 'cancel') this.age = this.age < BORN - 1 ? BORN - 1 : this.age > SHOW + 20 ? END - 1 : this.age; }
  click() { this.key('ok'); }
  draw(ctx) {
    if (!this.set) return;
    const { assets, tick } = this.engine, { age, beast, form } = this, col = beast.col, born = age >= BORN;
    const put = (t, x, y, opt) => assets.text(ctx, t, x, y, { align: 'center', bold: true, shadow: INK, ...opt });
    ctx.fillStyle = '#060818'; ctx.fillRect(0, 0, 240, 320);
    ctx.fillStyle = col;
    for (let i = 0; i < 20; i++) {   // tia xoay sau lưng, rực lên khi nhập
      const a = i / 20 * 6.283 + tick / (born ? 90 : 220), w = born ? 0.09 : 0.05;
      ctx.globalAlpha = born ? 0.16 : 0.05 + 0.1 * Math.min(1, age / BORN);
      ctx.beginPath(); ctx.moveTo(X, CHEST); ctx.lineTo(X + Math.cos(a - w) * 260, CHEST + Math.sin(a - w) * 260); ctx.lineTo(X + Math.cos(a + w) * 260, CHEST + Math.sin(a + w) * 260); ctx.fill();
    }
    ctx.globalAlpha = 1;
    this.fx.draw(ctx, true);
    ctx.fillStyle = 'rgba(0,0,10,.5)'; ctx.fillRect(X - 34, FLOOR - 2, 68, 5);
    if (!born) {
      const k = Math.min(1, age / 26), near = Math.max(0, (age - MEET) / (BORN - MEET)), a = age / 17, r = 74 * (1 - near * near), front = Math.cos(a) > 0;
      const bx = X + Math.sin(a) * r, by = CHEST + 62 + Math.cos(a) * 14 * (1 - near) - 40 * (1 - k), name = `divine_${beast.id}_${beast.form}_${Math.floor(tick / 9) % 2}`;
      const pet = () => { assets.stand(ctx, name, bx, by, { flip: Math.cos(a) < 0, alpha: k * (1 - near * 0.5) }); if (near) assets.stand(ctx, name, bx, by, { flip: Math.cos(a) < 0, mode: col, alpha: near }); };
      const hero = `${this.old}_idle_1`;
      if (!front) pet();
      assets.actor(ctx, hero, X, FLOOR - Math.round(near * 14), {});
      if (near) assets.actor(ctx, hero, X, FLOOR - Math.round(near * 14), { mode: 'white', alpha: near });
      if (front) pet();
      if (near > 0.5) assets.actor(ctx, `${this.set}_idle_0`, X, FLOOR, { mode: Math.floor(age / 3) % 2 ? 'white' : col, alpha: (near - 0.5) * 1.6 });
    } else {
      const t = age - SHOW, pose = t > 24 && t < 32 ? 'atk_0' : t >= 32 && t < 50 ? 'atk_3' : t >= 50 && t < 62 ? 'atk_4' : `idle_${Math.floor(tick / 18) % 2}`, name = `${this.set}_${pose}`, y = FLOOR - Math.round(Math.max(0, 1 - (age - BORN) / 20) * 14);
      const glow = Math.max(0, 1 - (age - BORN) / 26);
      assets.actor(ctx, name, X, y, {});
      if (glow) assets.actor(ctx, name, X, y, { mode: 'white', alpha: glow });
    }
    this.fx.draw(ctx, false);
    this.motes.forEach((m, i) => { ctx.globalAlpha = Math.min(1, m.life / 12); ctx.fillStyle = i % 3 ? col : '#ffffff'; ctx.fillRect(Math.round(m.x), Math.round(m.y), 2, 2); });
    ctx.globalAlpha = 1;
    if (born && age < BORN + 60) {   // vòng sóng nổ ra
      const r = (age - BORN) * 5; ctx.globalAlpha = Math.max(0, 1 - (age - BORN) / 50); ctx.fillStyle = col;
      for (let i = 0; i < 90; i++) { const a = i / 90 * 6.283; ctx.fillRect(Math.round(X + Math.cos(a) * r), Math.round(CHEST + Math.sin(a) * r * 0.6), 3, 3); }
      ctx.globalAlpha = 1;
    }
    if (age < BORN) { put(this.unit.name, 120, 246, { color: CREAM }); put(beast.forms[beast.form], 120, 262, { bold: false, color: col }); }
    if (born) {
      const w = Math.min(116, (age - BORN) * 9);
      panel(ctx, 120 - w, 226, w * 2, 30, 'dark');
      if (w >= 116) {
        put('HỢP THỂ!', 120, 12, { scale: 2, color: tick % 12 < 6 ? YELLOW : '#ffffff', shadow: 'outline' });
        const name = form.forms[form.form];
        put(name, 120, 229, { scale: name.length > 18 ? 1 : 2, color: tick % 30 < 15 ? YELLOW : '#ffffff' });
        wrap(`"${form.cry}"`, 36).forEach((l, i) => put(l, 120, 260 + i * 13, { bold: false, color: CREAM }));
        put(`Chiêu: ${form.art.name}`, 120, 288, { color: '#ffb04a' });
        put(`${this.unit.fused} LƯỢT`, 120, 303, { color: col });
      }
    }
    const flash = born ? Math.max(0, 1 - (age - BORN) / 16) : Math.max(0, (age - BORN + 8) / 8);
    if (flash) { ctx.fillStyle = `rgba(255,255,255,${flash.toFixed(2)})`; ctx.fillRect(0, 0, 240, 320); }
  }
}
