// Màn kết: điểm danh đội hình sau trận cuối.
import { panel, INK, YELLOW, GOLD } from '../core/UI.js';
import { classOf } from '../core/Unit.js';
import { TitleState } from './TitleState.js';

export class EndState {
  constructor(world) { this.hard = world.state.hard; this.party = [...world.team('player'), ...(world.state.fallen || [])]; this.age = 0; }
  enter() { this.engine.audio.music('title'); }
  update() { this.age++; }
  key(action) { if (action === 'ok' && this.age > 60) this.leave(); }
  click() { if (this.age > 60) this.leave(); }
  leave() { this.engine.audio.play('ok'); this.engine.reset(new TitleState()); }
  draw(ctx) {
    const { assets, tick } = this.engine;
    assets.draw(ctx, 'scene_field_0', 0, 0);
    ctx.fillStyle = '#0e1626';
    ctx.fillRect(0, 184, 240, 136);
    assets.text(ctx, 'SƯƠNG ĐÃ TAN', 120, 20, { align: 'center', bold: true, scale: 2, color: '#ffe9a8', shadow: 'outline' });
    assets.text(ctx, this.hard ? 'Bạn đã phá đảo mức KHÓ!' : 'Cảm ơn bạn đã chơi! Thử mức KHÓ nhé.', 120, 50, { align: 'center', shadow: 'outline' });
    const n = this.party.length, gap = Math.min(48, 220 / n);
    for (const row of [1, 0]) this.party.forEach((u, i) => {   // hàng sau vẽ trước
      if (i % 2 === row && this.age > i * 14) assets.stand(ctx, `${assets.unitSet(u, 'battle')}_idle_1`, 120 + (i - (n - 1) / 2) * gap, 180 - row * 20);
    });
    panel(ctx, 14, 192, 212, 16 + n * 14);
    this.party.forEach((u, i) => {
      assets.text(ctx, u.name, 24, 200 + i * 14, { bold: true, color: YELLOW, shadow: INK });
      assets.text(ctx, classOf(u).name, 74, 200 + i * 14, { shadow: INK });
      assets.text(ctx, `Lv${u.level}`, 216, 200 + i * 14, { align: 'right', bold: true, color: GOLD, shadow: INK });
    });
    if (this.age > 60 && tick % 60 < 42) assets.text(ctx, 'Z / CLICK', 236, 306, { align: 'right', color: YELLOW, shadow: INK });
  }
}
