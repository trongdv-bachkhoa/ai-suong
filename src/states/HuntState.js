// Bảng săn khổng lồ ở trại: xem từng con, con nào mở thì đi đánh. Đóng lại bằng id con được chọn, hoặc không gì cả.
import { panel, INK, GOLD, CREAM, YELLOW, DIM } from '../core/UI.js';
import { wrap } from '../core/Assets.js';
import { TITANS, TITAN_IDS, PRIZE } from '../data/titans.js';
import { ERAS } from '../data/eras.js';
import { preyOf } from '../core/Titan.js';

export class HuntState {
  constructor(world) { this.world = world; this.list = preyOf(world); this.at = Math.max(0, this.list.findIndex(p => p.open && !p.done && !p.kills)); }
  enter() { this.look(); }
  look() { const { id } = this.list[this.at]; this.engine.assets.loadTitan(id).catch(() => {}); }
  go(d) { this.at = (this.at + d + this.list.length) % this.list.length; this.look(); this.engine.audio.play('move'); }
  key(a) {
    if (a === 'cancel') { this.engine.audio.play('cancel'); return this.engine.close(this); }
    if (a === 'left' || a === 'up') this.go(-1);
    if (a === 'right' || a === 'down') this.go(1);
    if (a === 'ok') this.start();
  }
  start() {
    const p = this.list[this.at], { audio } = this.engine;
    if (!p.open || p.done) return audio.play('miss');
    audio.play('charge');
    this.engine.close(this, p.id);
  }
  click(x, y) {
    if (y >= 296) return this.key(x < 120 ? 'ok' : 'cancel');
    if (y >= 262 && y < 294) { const i = Math.min(TITAN_IDS.length - 1, Math.floor(x / 48)); if (i !== this.at) this.go(i - this.at); }
    else if (y > 24 && y < 190) this.go(x < 120 ? -1 : 1);
  }
  update() {}
  draw(ctx) {
    const { assets, tick } = this.engine, p = this.list[this.at], ready = p.open && !p.done, name = `battle_era${p.era}_${p.id}_idle_${Math.floor(tick / 24) % 2}`;
    const put = (t, x, y, o) => assets.text(ctx, t, x, y, { shadow: INK, ...o });
    ctx.fillStyle = '#0a1230'; ctx.fillRect(0, 0, 240, 320);
    panel(ctx, 2, 2, 236, 20, 'dark');
    put('SĂN KHỔNG LỒ', 10, 6, { bold: true }); put(`${this.list.filter(q => q.kills).length}/${this.list.length}`, 230, 6, { align: 'right', bold: true, color: GOLD });
    panel(ctx, 2, 24, 236, 166, 'dark');
    ctx.save(); ctx.beginPath(); ctx.rect(5, 27, 230, 160); ctx.clip();
    const sky = { 1: ['#3a4a7a', '#4a6a3a'], 2: ['#24406a', '#1a5a7a'], 3: ['#5a3a34', '#3a3440'], 4: ['#1c1444', '#2a1c5a'], 5: ['#070414', '#1a0c34'] }[p.era];
    ctx.fillStyle = sky[0]; ctx.fillRect(5, 27, 230, 160); ctx.fillStyle = sky[1]; ctx.fillRect(5, 158, 230, 30);
    if (assets.has(name)) assets.draw(ctx, name, 12, 10, { scale: 0.9, mode: p.open ? null : '#05070f' });
    ctx.restore();
    put(p.open ? p.name : '? ? ?', 10, 30, { bold: true, color: YELLOW, shadow: 'outline' });
    put(p.open ? p.title : ERAS[p.era], 10, 44, { color: GOLD, shadow: 'outline' });
    if (p.kills) put(`Đã hạ ${p.kills}`, 230, 30, { align: 'right', bold: true, color: '#a8f07a', shadow: 'outline' });
    panel(ctx, 2, 192, 236, 68);
    const prize = PRIZE[Math.min(1, p.kills)], note = !p.open ? `Bước vào thời đại ${p.era} (${ERAS[p.era]}) thì nó mới xuất hiện.` : p.done ? 'Đã săn trước màn này rồi. Qua màn sau nó lại thức dậy.' : 'Chặt hai tay thì lõi lộ ra. Ô đỏ là chỗ sắp ăn đòn, tránh trước khi hết lượt. Thua không mất gì.';
    wrap(note, 37).slice(0, 3).forEach((l, i) => put(l, 9, 197 + i * 14, { color: CREAM }));
    if (p.open) put(`Thưởng: ${prize.gold} vàng, ${prize.ore} thép sao`, 9, 241, { bold: true, color: GOLD });
    this.list.forEach((q, i) => {
      const x = 2 + i * 47.4, on = i === this.at;
      panel(ctx, Math.round(x), 262, 46, 31, on ? 'blue' : 'dark');
      put(`ĐỜI ${i + 1}`, Math.round(x) + 23, 266, { align: 'center', bold: true, color: q.open ? on ? YELLOW : CREAM : DIM });
      put(!q.open ? 'khóa' : q.done ? 'đã săn' : q.kills ? 'săn nữa' : 'mới', Math.round(x) + 23, 279, { align: 'center', color: !q.open || q.done ? DIM : q.kills ? '#a8f07a' : tick % 40 < 26 ? '#ffb04a' : GOLD });
    });
    [['ĐI SĂN', ready], ['QUAY LẠI', true]].forEach(([t, ok], i) => { panel(ctx, 2 + i * 119, 296, 117, 22, i ? 'dark' : 'blue'); put(t, 60 + i * 119, 301, { align: 'center', bold: true, color: ok ? i ? CREAM : YELLOW : DIM }); });
  }
}
