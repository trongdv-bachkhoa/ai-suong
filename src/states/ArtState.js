// Sáu chiêu của một môn phái: xem chiêu nào đã học, chiêu nào còn khóa, và nhập môn ngay tại đây.
import { panel, INK, GOLD, CREAM, YELLOW, DIM } from '../core/UI.js';
import { artCount, rankIn } from '../core/Unit.js';
import { wrap } from '../core/Assets.js';
import { ARTS, UNLOCK, TWIN_ARTS } from '../data/arts.js';
import { SECTS, RANKS } from '../data/sects.js';

const TOP = 40, ROW = 42;
export const NOTE_COLS = 36;
/** Nhãn loại chiêu: chữ, màu. */
export const KINDS = { base: ['GỐC', '#ffcf3a'], pass: ['NỘI CÔNG', '#8fd8ff'], hit: ['ĐÒN ĐÁNH', '#ff9a6a'], field: ['PHÉP', '#a8f07a'] };

export class ArtState {
  overlay = false;
  /** host: màn Môn Phái, biết người đang chọn và cách nhập môn. */
  constructor(host, id) { Object.assign(this, { host, id, at: 0 }); }
  get buttons() {
    const { host, id } = this, u = host.unit, out = [];
    if (u.sect !== id) out.push(['sect', host.twin ? 'PHÁI CHÍNH' : 'NHẬP MÔN']);
    if (host.twin && u.sect !== id && u.sect2 !== id) out.push(['sect2', 'PHÁI PHỤ']);
    return [...out, ['back', 'QUAY LẠI']];
  }
  key(action) {
    const { audio } = this.engine, list = this.buttons;
    if (action === 'cancel') return this.close();
    if (action === 'left' || action === 'right') { this.at = (this.at + (action === 'left' ? -1 : 1) + list.length) % list.length; audio.play('move'); }
    if (action === 'ok') this.press(list[Math.min(this.at, list.length - 1)][0]);
  }
  press(v) { if (v === 'back') return this.close(); this.at = 0; this.host.join(v, this.id); }
  close() { this.engine.audio.play('cancel'); this.engine.close(this); }
  slots() { const list = this.buttons, w = 236 / list.length; return list.map(([v, label], i) => ({ v, label, x: 2 + i * w, w })); }
  click(x, y) { if (y < 296) return; const s = this.slots().find(s => x >= s.x && x < s.x + s.w); if (s) this.press(s.v); }
  move(x, y) { if (y >= 296) { const i = this.slots().findIndex(s => x >= s.x && x < s.x + s.w); if (i >= 0) this.at = i; } }
  update() {}
  draw(ctx) {
    const { assets } = this.engine, { id } = this, u = this.host.unit, s = SECTS[id], done = u.lore?.[id] || 0;
    const put = (t, x, y, opt) => assets.text(ctx, t, x, y, { shadow: INK, ...opt });
    const count = artCount(u, id), next = u.sect === id ? UNLOCK[count] : null;
    ctx.fillStyle = '#0a1a48'; ctx.fillRect(0, 0, 240, 320);
    panel(ctx, 2, 2, 236, 36);
    put(s.name, 10, 6, { bold: true, color: s.col });
    put(u.name, 230, 6, { bold: true, align: 'right', color: YELLOW });
    put(u.sect === id ? `${RANKS[rankIn(u, id) - 1]}, nhiệm vụ ${done}${next ? `/${next}` : ''}` : u.sect2 === id ? 'Phái phụ: dùng hai chiêu đầu' : 'Chưa theo phái này', 10, 21, { color: CREAM });
    ARTS[id].forEach((a, i) => {
      const y = TOP + i * ROW, open = i < count, [kind, col] = KINDS[a.kind];
      panel(ctx, 2, y, 236, ROW - 1, open ? 'blue' : 'dark');
      ctx.fillStyle = open ? s.col : '#4a4460'; ctx.fillRect(8, y + 7, 5, 7);
      put(a.name, 18, y + 4, { bold: true, color: open ? YELLOW : DIM });
      put(open ? `${kind}${a.uses ? ` ×${a.uses}` : ''}` : u.sect2 === id && i >= TWIN_ARTS ? 'CHỈ PHÁI CHÍNH' : `NHIỆM VỤ ${UNLOCK[i]}`, 230, y + 4, { align: 'right', bold: true, color: open ? col : GOLD });
      wrap(a.note, NOTE_COLS).forEach((l, j) => put(l, 10, y + 17 + j * 11, { color: open ? CREAM : '#a8b0c8' }));
    });
    this.slots().forEach((b, i) => {
      const on = i === Math.min(this.at, this.buttons.length - 1);
      panel(ctx, Math.round(b.x), 296, Math.round(b.w) - 1, 22, on ? 'blue' : 'dark');
      put(b.label, Math.round(b.x + b.w / 2), 301, { align: 'center', bold: true, color: on ? YELLOW : CREAM });
    });
  }
}
