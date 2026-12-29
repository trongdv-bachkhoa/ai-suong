// Thẻ món đồ: chỉ số so với món đang cầm, tầm đánh vẽ thành ô. Dùng ở cửa hàng, trại quân và nút CHI TIẾT.
import { panel, INK, GOLD, CREAM, YELLOW } from '../core/UI.js';
import { canWield, newItem } from '../core/Unit.js';
import { sheet } from '../core/Combat.js';
import { ITEMS } from '../data/weapons.js';
import { STAT, ARMS } from '../data/text.js';

export const CARD_H = 94;
export const reachText = i => (i.type === 'ITEM' ? '' : i.minRange === i.maxRange ? `${i.minRange}` : `${i.minRange}-${i.maxRange}`);

/** Lưới 9x9: ô vàng là người cầm, ô đỏ là chỗ đánh tới (xanh lá nếu là trượng). */
export function drawReach(ctx, item, x, y, cell = 5) {
  ctx.fillStyle = INK; ctx.fillRect(x - 1, y - 1, cell * 9 + 1, cell * 9 + 1);
  for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) {
    const d = Math.abs(i) + Math.abs(j), on = d >= item.minRange && d <= item.maxRange;
    ctx.fillStyle = !d ? YELLOW : on ? (item.type === 'STAFF' ? '#4ad07a' : '#f0503a') : '#1d3a78';
    ctx.fillRect(x + (i + 4) * cell, y + (j + 4) * cell, cell - 1, cell - 1);
  }
}

export function drawCard(ctx, assets, u, id, x, y) {
  const i = ITEMS[id], put = (t, px, dy, opt) => assets.text(ctx, t, x + px, y + dy, { shadow: INK, bold: true, ...opt });
  panel(ctx, x, y, 236, CARD_H);
  assets.draw(ctx, i.icon, x + 8, y + 5);
  put(i.name, 28, 6, { color: YELLOW });
  if (i.type === 'ITEM') { put(i.note, 10, 32, { bold: false }); return; }
  put(ARMS[i.type], 228, 6, { align: 'right', color: GOLD });
  const can = canWield(u, i), staff = i.type === 'STAFF';
  if (staff) put(`Hồi ${i.might + (can ? u.stats.atk : 0)} máu`, 10, 26);
  else {
    const now = sheet(u), then = can ? sheet({ ...u, bag: [newItem(id)] }) : { atk: i.might, hit: i.hit, crit: i.crit };
    [['atk', 'atk'], ['hit', 'hit'], ['crit', 'crit']].forEach(([k, s], r) => {
      const dy = 24 + r * 14, diff = then[s] - now[s];
      put(STAT[k], 10, dy, { color: GOLD });
      if (!can) return put(then[s], 66, dy, { align: 'right' });
      put(now[s], 66, dy, { align: 'right', bold: false });
      put('→', 70, dy, { bold: false, color: GOLD });
      put(then[s], 98, dy, { align: 'right', color: diff > 0 ? '#a8f07a' : diff < 0 ? '#ff9a8a' : CREAM });
    });
  }
  put('TẦM', 128, 27, { color: GOLD });
  put(reachText(i), 128, 41, { color: CREAM });
  drawReach(ctx, i, x + 180, y + 23);
  if (!can) put(`${u.name} không dùng được loại này`, 10, 75, { color: '#ff9a8a', bold: false });
  else if (i.note) put(i.note, 10, 75, { bold: false });
}

export class ItemCard {
  overlay = true;
  constructor(unit, id) { this.unit = unit; this.id = id; }
  key(a) { if (a === 'ok' || a === 'cancel') this.engine.close(this); }
  click() { this.engine.close(this); }
  draw(ctx) { drawCard(ctx, this.engine.assets, this.unit, this.id, 2, 112); }
}
