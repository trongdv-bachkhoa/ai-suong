// Chiêu giáng thế: trời tối sầm, thần thú khổng lồ lướt qua bản đồ, lóe sáng rồi trả lại màn chơi để tính sát thương.
import { INK, YELLOW, CREAM } from '../core/UI.js';
import { beastOf } from '../data/divine.js';

const IN = 26, HOLD = 70, END = 104;
export class DescendState {
  overlay = true;
  constructor(unit) { Object.assign(this, { unit, beast: beastOf(unit), age: 0 }); }
  enter() { this.engine.audio.play('charge'); }
  update() {
    this.age++;
    const { audio } = this.engine;
    if (this.age === IN) { audio.play(this.beast.sfx); this.engine.punch(0, 26, 4); }
    if (this.age === HOLD) audio.play('boom');
    if (this.age >= END) this.engine.close(this);
  }
  key(a) { if ((a === 'ok' || a === 'cancel') && this.age < HOLD) this.age = HOLD - 1; }
  click() { this.key('ok'); }
  draw(ctx) {
    const { assets, tick } = this.engine, { age, beast } = this, k = Math.min(1, age / IN), out = Math.max(0, (age - HOLD) / (END - HOLD));
    const put = (t, x, y, opt) => assets.text(ctx, t, x, y, { align: 'center', bold: true, shadow: INK, ...opt });
    ctx.fillStyle = `rgba(4,6,18,${0.82 * k * (1 - out)})`; ctx.fillRect(0, 0, 240, 320);
    ctx.fillStyle = beast.col;
    for (let i = 0; i < 22; i++) {   // vệt gió lao ngang
      const y = 40 + (i * 61) % 220, x = (i * 97 + age * (9 + i % 5 * 3)) % 340 - 80;
      ctx.globalAlpha = 0.5 * k * (1 - out); ctx.fillRect(Math.round(x), y, 30 + i % 4 * 14, i % 3 ? 1 : 2);
    }
    ctx.globalAlpha = 1;
    const name = `divine_${beast.id}_${beast.form}_${Math.floor(tick / 9) % 2}`;
    const ease = 1 - (1 - k) ** 3, x = -170 + 290 * ease + Math.max(0, age - IN) * 0.35 + out * out * 330, y = 312 - Math.sin(age / 14) * 5 - out * 40;
    for (const [d, a] of [[46, 0.14], [24, 0.26]]) assets.stand(ctx, name, x - 90 - d * (1 - ease + out + 0.25), y - 146, { scale: 2, mode: beast.col, alpha: a });
    assets.stand(ctx, name, x - 90, y - 146, { scale: 2, mode: age < IN ? beast.col : null, alpha: age < IN ? 0.6 : 1 });
    if (age >= IN && age < IN + 9) { ctx.fillStyle = `rgba(255,255,255,${0.85 - (age - IN) / 11})`; ctx.fillRect(0, 0, 240, 320); }
    if (age > IN && !out) {
      const w = Math.min(120, (age - IN) * 14);
      ctx.fillStyle = 'rgba(6,8,20,.85)'; ctx.fillRect(120 - w, 28, w * 2, 40); ctx.fillStyle = beast.col; ctx.fillRect(120 - w, 28, w * 2, 2); ctx.fillRect(120 - w, 66, w * 2, 2);
      if (w >= 120) { put(beast.forms[beast.form], 120, 33, { bold: false, color: CREAM }); put(beast.art.name, 120, 49, { color: tick % 12 < 6 ? YELLOW : '#ffffff' }); }
    }
    if (out > 0.55) { ctx.fillStyle = `rgba(255,255,255,${(out - 0.55) * 1.6 * (1 - out) * 3})`; ctx.fillRect(0, 0, 240, 320); }
  }
}
