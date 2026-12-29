// Hộp lựa chọn trong truyện: một câu dẫn và vài nút. Không bỏ qua được, vì chọn gì thì truyện nhớ nấy.
import { panel, Menu, INK, GOLD, CREAM } from '../core/UI.js';
import { wrap } from '../core/Assets.js';

export class Choice {
  overlay = true;
  /** options: [{ value, label }]; speaker: người có chân dung hiện cạnh câu dẫn. */
  constructor(text, options, speaker) { Object.assign(this, { text, options, speaker, age: 0 }); }
  enter() { this.menu = new Menu(this.engine.assets, this.options, 40, 250, { width: 160, tone: 'dark' }); this.menu.index = 0; }
  update() { this.age++; }
  key(action) {
    if (!this.menu || this.age < 25) return;
    const r = this.menu.key(action);
    if (r === 'move') this.engine.audio.play('move');
    if (r === 'ok') { this.engine.audio.play('charge'); this.engine.close(this, this.menu.value); }
  }
  move(x, y) { const i = this.menu?.hit(x, y) ?? -1; if (i >= 0) this.menu.index = i; }
  click(x, y) { const i = this.menu?.hit(x, y) ?? -1; if (i >= 0) { this.menu.index = i; this.key('ok'); } }
  draw(ctx) {
    const { assets } = this.engine, { speaker } = this, x = speaker?.face ? 66 : 14;
    ctx.fillStyle = `rgba(6,8,20,${Math.min(0.6, this.age / 40)})`; ctx.fillRect(0, 0, 240, 320);
    panel(ctx, 2, 160, 236, 82, 'dark');
    if (speaker?.face) { ctx.fillStyle = GOLD; ctx.fillRect(9, 176, 50, 50); assets.draw(ctx, speaker.face, 10, 177); }
    wrap(this.text, Math.floor((232 - x) / 6)).forEach((line, i) => assets.text(ctx, line, x, 168 + i * 14, { color: CREAM, shadow: INK }));
    if (this.menu) this.menu.draw(ctx);
  }
}
