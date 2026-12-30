// Màn kết: kể cái kết đã chọn, rồi điểm danh đội hình sau trận cuối.
import { panel, glyph, INK, YELLOW, GOLD, CREAM } from '../core/UI.js';
import { wrap } from '../core/Assets.js';
import { titleOf } from '../core/Unit.js';
import { ENDINGS } from '../data/endings.js';
import { TitleState } from './TitleState.js';

export class EndState {
  constructor(world, id = 'break', go = null) {
    this.go = go;   // còn phần sau thì đi tiếp, không về màn hình đầu
    this.end = ENDINGS[id] || ENDINGS.break;
    this.part = ['cut', 'weave'].includes(id) ? 2 : 1;
    this.hard = world.state.hard; this.era = world.chapter.era;
    this.party = [...world.team('player'), ...(world.state.fallen || [])].filter(u => !u.guest);
    this.karma = this.party.reduce((n, u) => n + (u.karma || 0), 0);
    this.age = 0; this.page = 0;
  }
  async enter() { this.engine.audio.music('title'); await this.engine.assets.loadEra(this.era); await this.engine.assets.loadLate(this.party); const e = +(/era(\d)/.exec(this.end.scene) || [])[1]; if (e) await this.engine.assets.loadEra(e); this.ready = true; }
  update() { this.age++; }
  get last() { return this.page > this.end.lines.length; }
  key(action) { if (action === 'ok' && this.age > 40) this.turn(); }
  click() { if (this.age > 40) this.turn(); }
  turn() {
    this.engine.audio.play('ok');
    if (this.last) { if (this.left) return; this.left = true; if (this.go) this.go(); else this.engine.reset(new TitleState()); return; }
    this.page++; this.age = 0;
  }
  draw(ctx) {
    const { assets, tick } = this.engine, { end } = this;
    if (!this.ready) return;
    assets.draw(ctx, end.scene, 0, 0);
    ctx.fillStyle = '#0e1626';
    ctx.fillRect(0, 184, 240, 136);
    assets.text(ctx, end.title, 120, 20, { align: 'center', bold: true, scale: end.title.length > 18 ? 1 : 2, color: '#ffe9a8', shadow: 'outline' });
    if (this.last) this.roll(ctx); else this.tell(ctx);
    if (this.age > 40 && tick % 60 < 42) assets.text(ctx, 'Z / BẤM', 236, this.last && this.party.length > 7 ? 172 : 306, { align: 'right', color: YELLOW, shadow: INK });
  }
  /** Từng trang lời kết; hình đổi theo cái kết. */
  tell(ctx) {
    const { assets, tick } = this.engine, { end, page, party } = this, lead = party.find(u => u.defId === 'accor'), n = party.length;
    const step = Math.min(28, 214 / n), gone = end.young && page > 0 ? Math.min(1, page - 1 + this.age / 120) : 0;
    if (end.mask) {
      assets.stand(ctx, `battle_era5_${page > 1 ? 'foe' : 'accor'}_idle_1`, 120, 180, page > 0 ? { mode: null } : {});
      if (page > 0) for (let i = 0; i < 20; i++) { ctx.fillStyle = i % 2 ? '#8a5ae0' : '#c0a0ff'; ctx.fillRect(Math.round(120 + Math.sin(i * 2.4 + tick / 40) * (20 + i * 2)), Math.round(176 - ((i * 29 + tick) % 120)), 2, 2); }
    } else {
      party.forEach((u, i) => { if (gone < 1) assets.stand(ctx, `${assets.unitSet(u, 'map')}_idle_${Math.floor(tick / 14) % 4}`, 120 + (i - (n - 1) / 2) * step, 172 - gone * 18, { alpha: 1 - gone }); });
      if (end.young && page > 0) assets.stand(ctx, 'battle_lord_idle_0', 120, 182, { alpha: gone });
    }
    void lead;
    wrap(end.lines[Math.min(page, end.lines.length - 1)], 36).forEach((l, i) => { if (page < end.lines.length) assets.text(ctx, l, 12, 200 + i * 16, { color: CREAM, shadow: INK }); });
    if (page === end.lines.length) {
      assets.text(ctx, 'HẾT', 120, 216, { align: 'center', bold: true, scale: 3, color: GOLD, shadow: '#5a2412' });
      if (end.note) assets.text(ctx, end.note, 120, 268, { align: 'center', color: YELLOW, shadow: INK });
    }
  }
  roll(ctx) {
    const { assets } = this.engine;
    if (this.karma >= 3) {   // dùng sức mạnh ác ma quá nhiều
      ctx.fillStyle = 'rgba(60,0,10,.45)'; ctx.fillRect(0, 0, 240, 184);
      assets.text(ctx, 'Nhưng trong mắt ngài, lửa đỏ chưa tắt...', 120, 60, { align: 'center', color: '#ff8a7a', shadow: 'outline' });
    }
    assets.text(ctx, this.go ? `Hết Phần ${this.part}. Nhưng khoan đã...` : this.hard ? 'Bạn đã phá đảo mức KHÓ!' : 'Cảm ơn bạn đã chơi! Thử mức KHÓ nhé.', 120, 44, { align: 'center', shadow: 'outline' });
    const n = this.party.length, gap = Math.min(48, 220 / n);
    for (const row of [1, 0]) this.party.forEach((u, i) => {   // hàng sau vẽ trước
      if (i % 2 === row && this.age > i * 10) assets.stand(ctx, `${assets.unitSet(u, 'map')}_idle_0`, 120 + (i - (n - 1) / 2) * gap, 176 - row * 26);
    });
    const row = n > 7 ? 11 : 14, top = n > 7 ? 192 : 195;
    panel(ctx, 14, 188, 212, 14 + n * row);
    this.party.forEach((u, i) => {
      assets.text(ctx, u.name, 24, top + i * row, { bold: true, color: YELLOW, shadow: INK });
      glyph(ctx, u.element, n > 7 ? 86 : 60, top + 1 + i * row);
      assets.text(ctx, titleOf(u), n > 7 ? 102 : 78, top + i * row, { shadow: INK });
      assets.text(ctx, `Lv${u.level}`, 216, top + i * row, { align: 'right', bold: true, color: GOLD, shadow: INK });
    });
  }
}
