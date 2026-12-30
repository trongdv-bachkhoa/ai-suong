// Sổ thần thú ở trại: xem con đang theo từng tướng và năm hình dạng qua năm thời đại.
import { panel, INK, GOLD, CREAM, YELLOW, DIM } from '../core/UI.js';
import { wrap } from '../core/Assets.js';
import { DIVINE, DIVINE_IDS, GROW_HURT, beastOf } from '../data/divine.js';
import { ERAS } from '../data/eras.js';
import { STAGES } from '../data/maps/index.js';
import { UNITS } from '../data/units.js';

export class DivineState {
  constructor(world) { Object.assign(this, { world, at: 0, form: 0 }); this.pick(0); }
  /** Người trong đội, hoặc đang vắng mặt ở màn này. */
  unitOf(id) { return this.world.find(id) || this.world.state.away?.find(u => u.defId === id); }
  pick(d) { this.at = (this.at + d + DIVINE_IDS.length) % DIVINE_IDS.length; const u = this.unitOf(DIVINE_IDS[this.at]); this.beast = u && beastOf(u); this.form = this.beast?.form || 0; }
  key(a) {
    const { audio } = this.engine;
    if (a === 'cancel' || a === 'ok') { audio.play('cancel'); return this.engine.close(this); }
    if (a === 'left' || a === 'right') { this.pick(a === 'left' ? -1 : 1); audio.play('move'); }
    if (a === 'up' || a === 'down') { this.form = (this.form + (a === 'up' ? 4 : 1)) % 5; audio.play('move'); }
  }
  click(x, y) {
    if (y >= 296) return this.key(x < 80 ? 'left' : x < 160 ? 'cancel' : 'right');
    if (y >= 172 && y < 216) { this.form = Math.min(4, Math.floor(x / 48)); this.engine.audio.play('move'); }
  }
  update() {}
  draw(ctx) {
    const { assets, tick } = this.engine, id = DIVINE_IDS[this.at], info = DIVINE[id], { beast, form } = this, open = !!beast && form <= beast.form;
    const put = (t, x, y, opt) => assets.text(ctx, t, x, y, { shadow: INK, ...opt });
    ctx.fillStyle = '#0a1230'; ctx.fillRect(0, 0, 240, 320);
    const g = ctx.createRadialGradient(120, 104, 8, 120, 104, 120);
    g.addColorStop(0, info.col); g.addColorStop(1, 'rgba(10,18,48,0)'); ctx.globalAlpha = open ? 0.32 : 0.1; ctx.fillStyle = g; ctx.fillRect(0, 0, 240, 172); ctx.globalAlpha = 1;
    assets.stand(ctx, `divine_${id}_${form}_${Math.floor(tick / 22) % 2}`, 120, 168, { mode: open ? null : '#04060e' });
    panel(ctx, 2, 2, 236, 20, 'dark');
    put(beast ? info.name : '? ? ?', 10, 6, { bold: true, color: beast ? YELLOW : DIM }); put(`Theo ${UNITS[id].name}`, 230, 6, { align: 'right', color: info.col });
    for (let i = 0; i < 5; i++) {
      const on = i === form, has = beast && i <= beast.form;
      panel(ctx, 1 + i * 48, 172, 46, 44, on ? 'blue' : 'dark');
      assets.stand(ctx, `divinemap_${id}_${i}_0`, 24 + i * 48, 213, { mode: has ? null : '#04060e' });
      if (beast?.form === i) { ctx.fillStyle = GOLD; ctx.fillRect(20 + i * 48, 174, 8, 2); }
    }
    panel(ctx, 2, 218, 236, 76, 'dark');
    if (!beast) {
      put('CHƯA QUY PHỤC', 10, 224, { bold: true, color: GOLD });
      wrap(this.unitOf(id) ? `Thắng màn ${info.from.slice(7)} "${STAGES[info.from].name}" thì gặp.` : `${UNITS[id].name} chưa ở trong đội.`, 36).forEach((l, i) => put(l, 10, 240 + i * 13, { color: CREAM }));
    } else {
      put(open ? info.forms[form] : '? ? ?', 10, 223, { bold: true, color: open ? YELLOW : DIM });
      put(info.grow ? `HÌNH ${form + 1}/5` : ERAS[form + 1] || 'BUỔI ĐẦU', 230, 223, { align: 'right', color: beast.form === form ? GOLD : DIM });
      if (open) {
        put(`${info.gain} +${Object.values(info.p)[0][form]}${info.art.foe ? `   Uy lực ×${(info.art.foe.hurt + GROW_HURT * form).toFixed(2).replace('.', ',')}` : ''}`, 10, 237, { color: info.col });
        put(info.art.name, 10, 251, { bold: true, color: '#ffb04a' });
        wrap(info.art.note, 37).slice(0, 2).forEach((l, i) => put(l, 10, 264 + i * 13, { color: CREAM }));
      } else wrap(info.grow ? `Thắng xong màn ${info.grow[form - 1].slice(7)}, thần thú tự lớn thành hình này.` : `Khi ${UNITS[id].name} bước sang ${ERAS[form + 1]}, thần thú tự tiến hóa thành hình này.`, 36).forEach((l, i) => put(l, 10, 240 + i * 13, { color: CREAM }));
    }
    ['◄ TRƯỚC', 'QUAY LẠI', 'SAU ►'].forEach((t, i) => { panel(ctx, 2 + i * 79, 296, 78, 22, 'dark'); put(t, 41 + i * 79, 301, { align: 'center', bold: true, color: CREAM }); });
  }
}
