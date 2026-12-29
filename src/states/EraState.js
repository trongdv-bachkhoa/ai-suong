// Cảnh chuyển thời đại: lời dẫn, cả đội đổi hình dạng, lò rèn đổi vũ khí cũ lấy đồ mới.
import { panel, INK, GOLD, CREAM, YELLOW } from '../core/UI.js';
import { wrap } from '../core/Assets.js';
import { ERAS } from '../data/eras.js';
import { ITEMS } from '../data/weapons.js';
import { titleOf } from '../core/Unit.js';
import { beastOf } from '../data/divine.js';

const HOLD = 95;   // số nhịp dành cho mỗi người
export class EraState {
  constructor(world) {
    this.chapter = world.chapter;
    this.rows = world.state.forged.map(f => ({ ...f, unit: world.find(f.id) })).filter(f => f.unit);
    this.age = 0; this.page = -1;
  }
  enter() { this.engine.audio.music('title'); this.engine.audio.play('charge'); }
  update() {
    this.age++;
    if (this.page >= 0 && this.age === 34) this.engine.audio.play('win');
    if (this.page >= 0 && this.age > HOLD * 2.4) this.next();
  }
  next() {
    if (this.page < 0 && this.age < 30) return;
    if (this.page >= 0 && this.age < 36) { this.age = 36; return; }
    this.age = 0;
    if (++this.page >= this.rows.length) { this.page--; this.engine.close(this); } else this.engine.audio.play('charge');
  }
  key(a) { if (a === 'ok') this.next(); if (a === 'cancel') this.engine.close(this); }
  click(x, y) { if (y > 300 && x > 160) this.engine.close(this); else this.next(); }
  draw(ctx) {
    const { assets, tick } = this.engine, { chapter: c, age } = this, put = (t, x, y, opt) => assets.text(ctx, t, x, y, { bold: true, shadow: INK, ...opt });
    ctx.fillStyle = '#070a18'; ctx.fillRect(0, 0, 240, 320);
    for (let i = 0; i < 40; i++) { ctx.fillStyle = i % 5 ? '#4a5a8a' : '#dfe8ff'; ctx.fillRect((i * 67 + (tick >> 3) * (1 + i % 3)) % 240, (i * 41) % 320, 1, 1 + i % 2); }
    if (this.page < 0) {
      ctx.globalAlpha = Math.min(1, age / 40);
      put(c.years, 120, 74, { align: 'center', color: '#8fa4d8' });
      put(ERAS[c.era], 120, 96, { align: 'center', scale: ERAS[c.era].length > 13 ? 2 : 2, color: '#ffe9a8', shadow: '#5a2412' });
      wrap(c.dawn, 34).forEach((l, i) => put(l, 120, 140 + i * 16, { align: 'center', bold: false, color: CREAM }));
      ctx.globalAlpha = 1;
    } else {
      const f = this.rows[this.page], u = f.unit, k = Math.min(1, age / 34), set = `${assets.unitSet(u, 'battle')}_idle_1`;
      ctx.drawImage(assets.source(assets.manifest.sprites[`scene_era${c.era}_0`]), ...['x', 'y', 'w', 'h'].map(q => assets.manifest.sprites[`scene_era${c.era}_0`][q]), 0, 26, 240, 184);
      ctx.fillStyle = `rgba(7,10,24,${0.75 - k * 0.45})`; ctx.fillRect(0, 26, 240, 184);
      const b = beastOf(u), old = Math.max(0, (f.from || 1) - 1), grown = b && age > 62;
      if (b) {   // thần thú tiến hóa theo chủ
        const flick = age > 34 && Math.floor(age / 4) % 2, form = grown || flick ? b.form : old, name = `divine_${b.id}_${form}_${Math.floor(tick / 22) % 2}`;
        assets.stand(ctx, name, 96, 196, { alpha: grown ? 1 : 0.75, mode: !grown && age > 34 ? 'white' : null });
        if (grown && age < 78) assets.stand(ctx, name, 96, 196, { mode: 'white', alpha: (78 - age) / 16 });
      }
      const X = b ? 158 : 120;
      assets.stand(ctx, set, X, 200, k < 1 ? { mode: '#ffe9a8', alpha: 0.3 + k * 0.7 } : {});
      if (k >= 1 && age < 52) assets.stand(ctx, set, X, 200, { mode: 'white', alpha: (52 - age) / 18 });
      put(ERAS[c.era], 120, 8, { align: 'center', color: GOLD });
      panel(ctx, 14, 214, 212, 84, 'dark');
      put(u.name, 24, 220, { color: YELLOW }); put(titleOf(u), 216, 220, { align: 'right', bold: false });
      if (grown) put(b.forms[b.form], 120, 30, { align: 'center', color: tick % 16 < 8 ? '#ffffff' : b.col, shadow: 'outline' });
      put('LÒ RÈN', 24, 236, { color: GOLD, bold: false });
      f.swaps.slice(0, 3).forEach(([a, b], i) => { if (age > 40 + i * 10) put(`${ITEMS[a].name} → ${ITEMS[b].name}`, 120, 250 + i * 14, { align: 'center', bold: false, color: CREAM }); });
      if (!f.swaps.length) put('Nhận vũ khí thời mới', 120, 254, { align: 'center', bold: false, color: CREAM });
    }
    if (tick % 60 < 42) put('Z / BẤM: TIẾP', 8, 304, { color: YELLOW }); put('[BỎ QUA]', 234, 304, { align: 'right', bold: false });
  }
}
