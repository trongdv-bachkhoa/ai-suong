// Trùm biến hình khi còn nửa máu. Dùng lại sân khấu của PromoteState với màu và chữ khác.
import { panel, INK, CREAM, YELLOW } from '../core/UI.js';
import { classOf } from '../core/Unit.js';
import { BOSSES } from '../data/bosses.js';
import { PromoteState } from './PromoteState.js';

export class FuryState extends PromoteState {
  constructor(boss) {
    super({ ...boss, fury: false }, boss);
    this.info = BOSSES[boss.defId];
    const [light, mote] = { fire: ['255,120,40', '#ff9c26'], blood: ['255,50,70', '#ff5a6a'], heal: ['80,255,180', '#8affc0'] }[this.info.glow];
    Object.assign(this, { palette: this.info.glow, light, colors: ['#ffffff', mote, mote], backdrop: 'scene_dungeon_0', flip: true, music: 'fury', roar: 'roar' });
    this.warm = [['circle', this.palette], ['shafts', this.palette], ['rays', this.palette], ['star', 'gold']];
  }
  caption(ctx, put, tick) {
    put(this.after.name, 120, 192, { align: 'center', color: CREAM });
    if (!this.name) return put(classOf(this.after).name, 120, 210, { align: 'center', color: '#c89aa0', bold: false });
    const w = Math.round(224 * this.name);
    panel(ctx, 120 - w / 2, 208, w, 26, 'red');
    if (this.name < 1) return;
    put(this.info.title, 120, 215, { align: 'center', color: tick % 30 < 15 ? YELLOW : '#ffffff' });
    if (this.rows > 0) put(`“${this.info.line}”`.replace(/[“”]/g, '"'), 120, 242, { align: 'center', bold: false, color: '#ffd0c0' });
    if (this.rows > 1) put(`Hồi máu: ${this.after.hp}/${this.after.stats.hp} HP`, 120, 258, { align: 'center' });
    if (this.rows > 2) put(`Tuyệt chiêu: ${this.info.skill.name}`, 120, 273, { align: 'center', color: '#ffb04a' });
    if (this.rows > 3) put('Sẽ tung ngay ở đòn tấn công kế tiếp!', 120, 288, { align: 'center', bold: false, color: '#ff8a7a' });
  }
}
