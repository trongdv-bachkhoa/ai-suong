// Màn CÁCH CHƠI: vài trang chữ, lật bằng ◄ ► hoặc OK.
import { panel, INK, GOLD, CREAM, YELLOW } from '../core/UI.js';
import { wrap } from '../core/Assets.js';
import { PAGES } from '../data/tips.js';

export class HelpState {
  constructor() { this.page = 0; }
  flip(step) {
    const n = this.page + step;
    if (n >= PAGES.length) return this.key('cancel');
    if (n >= 0) { this.page = n; this.engine.audio.play('ok'); }
  }
  key(action) {
    if (action === 'cancel') { this.engine.audio.play('cancel'); this.engine.close(this); }
    if (action === 'left') this.flip(-1);
    if (action === 'ok' || action === 'right' || action === 'next') this.flip(1);
  }
  click(x, y) {
    if (y > 294 && x > 160) return this.key('cancel');
    this.flip(y > 294 && x < 80 ? -1 : 1);
  }
  draw(ctx) {
    const { assets } = this.engine, last = this.page === PAGES.length - 1;
    const put = (t, x, y, opt) => assets.text(ctx, t, x, y, { shadow: INK, ...opt });
    ctx.fillStyle = '#0a1a48'; ctx.fillRect(0, 0, 240, 320);
    panel(ctx, 2, 2, 236, 22, 'dark');
    put('CÁCH CHƠI', 10, 7, { bold: true });
    put(`${this.page + 1}/${PAGES.length}`, 230, 7, { align: 'right', bold: true, color: GOLD });
    panel(ctx, 2, 26, 236, 266);
    let y = 34;
    for (const line of PAGES[this.page]) {
      if (line[0] === '#') { if (y > 34) y += 6; put(line.slice(2), 12, y, { bold: true, color: YELLOW }); y += 17; continue; }
      wrap(line, 35).forEach((row, i) => { if (!i) { ctx.fillStyle = GOLD; ctx.fillRect(12, y + 5, 3, 3); } put(row, 20, y, { color: CREAM }); y += 14; });
      y += 3;
    }
    panel(ctx, 2, 294, 236, 24, 'dark');
    if (this.page) put('◄ TRƯỚC', 10, 300, { bold: true });
    put(last ? '' : 'TIẾP ►', 120, 300, { align: 'center', bold: true, color: YELLOW });
    put('[ĐÓNG]', 230, 300, { align: 'right', bold: true });
  }
}
