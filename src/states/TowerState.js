// Tháp vô tận ngoài trận: cửa tháp (door), chọn phúc lành sau mỗi tầng (bless), tổng kết khi gục (over).
import { panel, INK, GOLD, CREAM, YELLOW, DIM } from '../core/UI.js';
import { Save } from '../core/Save.js';
import { World } from '../core/World.js';
import { newClimb, offers, climb, eraOf, isBossFloor } from '../core/Tower.js';
import { BLESSINGS } from '../data/blessings.js';
import { STYLE, pen } from '../core/TownArt.js';
import { wrap } from '../core/Assets.js';
import { ElementState } from './ElementState.js';
import { MapState } from './MapState.js';
import { TitleState } from './TitleState.js';

const FH = 30, SKIES = [['#141a34', '#3a4a78'], ['#3a78b8', '#a8d8f0'], ['#38406a', '#c07a70'], ['#0a0820', '#5a2478'], ['#05030f', '#34205c']];
const STONE = { ...STYLE[2], a: '#98a0a8', b: '#646c78', r: '#6a8a5a', s: '#44603c', line: '#1c2028', lamp: '#ffc860' };
const CARD_Y = 178, CARD_H = 38;
const rnd = i => { const v = Math.sin(i * 91.7) * 43758.5; return v - Math.floor(v); };
export class TowerState {
  constructor(mode, world = null, fresh = false) {
    Object.assign(this, { mode, world, fresh, at: 0, age: 0, record: Save.readTower() });
    if (mode === 'door' && this.record.run) this.world = new World(this.record.run);
    this.floor = this.world?.state.tower.floor || 1;
    this.list = mode === 'bless' ? offers(world) : mode === 'over' ? ['again', 'title'] : [...(this.world ? ['go'] : []), 'new', 'title'];
  }
  enter() { this.engine.audio.music(this.mode === 'over' ? 'title' : 'gate'); }
  update() { this.age++; }
  key(a) {
    const { audio } = this.engine;
    if (this.leaving || (this.mode !== 'door' && this.age < 25)) return;
    if (a === 'up' || a === 'down') { this.at = (this.at + (a === 'up' ? -1 : 1) + this.list.length) % this.list.length; audio.play('move'); }
    if (a === 'cancel') { audio.play('cancel'); this.engine.reset(new TitleState()); }
    if (a === 'ok') this.choose(this.list[this.at]);
  }
  hit(x, y) { const [top, h] = this.rows, i = Math.floor((y - top) / h); return x > 6 && x < 234 && i >= 0 && i < this.list.length ? i : -1; }
  get rows() { return this.mode === 'bless' ? [CARD_Y, CARD_H] : [316 - this.list.length * 24, 24]; }
  move(x, y) { const i = this.hit(x, y); if (i >= 0) this.at = i; }
  click(x, y) { const i = this.hit(x, y); if (i >= 0) { this.at = i; this.key('ok'); } }
  async choose(id) {
    const { engine } = this;
    engine.audio.play('ok');
    if (id === 'title') return engine.reset(new TitleState());
    if (id === 'new' || id === 'again') {
      const world = newClimb();
      return engine.open(new ElementState(world, { go: () => { Save.writeTower({ run: world.snapshot() }); engine.reset(new MapState(world)); } }));
    }
    if (id === 'go') return engine.reset(this.world.state.tower.cleared ? new TowerState('bless', this.world) : new MapState(this.world));
    const next = climb(this.world, id);
    this.leaving = this.age;
    Save.writeTower({ run: next.snapshot() });
    engine.audio.play('level');
    await engine.wait(900);
    engine.reset(new MapState(next));
  }
  /** Thân tháp; rise: số tầng (lẻ được) mà máy quay đã lên. */
  tower(ctx, rise) {
    const { best } = this.record, foot = 164 + (rise - 2) * FH, low = Math.max(1, Math.floor(rise) - 4);
    if (foot < 200) { ctx.fillStyle = '#26382c'; ctx.fillRect(0, foot, 240, 200); ctx.fillStyle = '#3c5a40'; ctx.fillRect(0, foot, 240, 3); }
    for (let n = low; n < rise + 8; n++) {
      const y = foot - (n - 1) * FH, e = eraOf(n), st = e === 1 ? STONE : STYLE[e], p = pen(ctx, 120, y, st, e), boss = isBossFloor(n), w = 84 - (n % 3) * 4, past = n <= rise + 0.01;
      if (y < -10 || y > 230) continue;
      p.rect(-w / 2 - 2, 0, w + 4, FH, st.line); p.rect(-w / 2, 0, w, FH - 1, st.a); p.rect(w / 2 - 22, 0, 22, FH - 1, st.b); p.rect(-w / 2, FH - 3, w, 2, past ? st.lamp : st.b);
      for (let i = 0; i < 9; i++) p.rect(-w / 2 + 3 + rnd(n * 13 + i) * (w - 12), 3 + rnd(n * 7 + i) * 18, 6, 1, 'rgba(0,0,0,.2)');
      if (boss) { p.rect(-w / 2 - 7, FH - 7, w + 14, 7, st.line); p.rect(-w / 2 - 6, FH - 6, w + 12, 5, st.r); for (const x of [-w / 2 - 7, w / 2 + 1]) { p.rect(x, FH, 6, 7, st.line); p.rect(x + 1, FH, 4, 6, st.r); } }
      for (let i = -1; i < 2; i++) { const h = boss ? 13 : 10; p.rect(i * 22 - 5, 6, 10, h + 2, st.line); p.rect(i * 22 - 4, 7, 8, h, past ? st.lamp : '#141828'); if (past) p.rect(i * 22, 7, 1, h, st.line); }
      this.engine.assets.text(ctx, String(n), 120 - w / 2 - 10, y - 20, { align: 'right', bold: boss, color: past ? YELLOW : boss ? '#ff9a8a' : '#8a96b8', shadow: 'outline' });
      if (n === best) { p.rect(w / 2 + 8, 6, 1, 22, INK); p.rect(w / 2 + 9, 18, 20 + Math.sin(this.age / 14) * 2, 9, '#ffcf4a'); this.engine.assets.text(ctx, 'KỶ LỤC', 120 + w / 2 + 13, y - 14, { color: GOLD, shadow: 'outline' }); }
    }
  }
  draw(ctx) {
    const { assets } = this.engine, { mode, world, floor, record } = this, state = world?.state, put = (t, x, y, o) => assets.text(ctx, t, x, y, { shadow: INK, ...o });
    const lift = this.leaving ? Math.min(1, (this.age - this.leaving) / 45) : 0, done = mode === 'bless' || (mode === 'door' && state?.tower.cleared) ? floor : floor - 1, rise = done + lift * lift * (3 - 2 * lift), e = eraOf(Math.max(1, Math.round(rise)));
    const [top, low] = SKIES[e - 1], g = ctx.createLinearGradient(0, 0, 0, 200); g.addColorStop(0, top); g.addColorStop(1, low); ctx.fillStyle = g; ctx.fillRect(0, 0, 240, 320);
    for (let i = 0; i < 34; i++) { ctx.fillStyle = `rgba(255,255,255,${e === 2 ? 0.15 : 0.25 + 0.4 * Math.abs(Math.sin(this.age / 40 + i))})`; ctx.fillRect(Math.floor(rnd(i) * 240), Math.floor((rnd(i + 50) * 230 + rise * 6) % 230), 1, 1); }
    const clouds = front => { for (let i = 0; i < 4; i++) { const y = (rnd(i + (front ? 9 : 3)) * 240 + rise * (front ? 60 : 24)) % 240, x = (rnd(i + 20) * 300 + this.age * (front ? 0.24 : 0.1)) % 300 - 50; ctx.fillStyle = `rgba(255,255,255,${front ? 0.13 : 0.08})`; for (let k = 0; k < 4; k++) ctx.fillRect(Math.round(x + k * 9), Math.round(y - (k % 2) * 4), 22, 8); } };
    clouds(false); this.tower(ctx, rise); clouds(true);
    ctx.fillStyle = '#0a1230'; ctx.fillRect(0, 174, 240, 146);
    panel(ctx, 2, 2, 236, 20, 'dark'); put('THÁP VÔ TẬN', 10, 6, { bold: true, color: YELLOW }); put(`KỶ LỤC: ${record.best}`, 230, 6, { align: 'right', color: GOLD });
    if (mode === 'bless') {
      panel(ctx, 50, 152, 140, 20, 'dark');
      put(this.leaving ? `LÊN TẦNG ${floor + 1}` : 'CHỌN MỘT PHÚC LÀNH', 120, 156, { align: 'center', bold: true, color: YELLOW });
      this.list.forEach((id, i) => {
        const b = BLESSINGS[id], y = CARD_Y + i * CARD_H, on = i === this.at, have = state.tower.bless[id] || 0;
        panel(ctx, 6, y, 228, CARD_H - 2, on ? 'blue' : 'dark');
        assets.draw(ctx, b.icon, 13, y + 10); put(b.name, 36, y + 5, { bold: true, color: on ? YELLOW : CREAM });
        if (have) put(`ĐANG CÓ ${have}`, 226, y + 5, { align: 'right', color: GOLD });
        put(b.note, 36, y + 19, { color: '#a8f07a' });
      });
      const down = state.fallen?.length || 0;
      put(down && !isBossFloor(floor) ? `Đã ngã: ${state.fallen.map(u => u.name).join(', ')}` : isBossFloor(floor) ? `Tầng sau: thời đại mới, cả đội đủ mặt` : `Còn ${state.units.filter(u => u.team === 'player').length} người. Tầng trùm: ${Math.ceil((floor + 1) / 3) * 3}`, 120, 299, { align: 'center', color: down ? '#ff9a8a' : '#c8d4f4' });
      return;
    }
    const [y0, h] = this.rows, NAMES = { go: `LEO TIẾP TẦNG ${done + 1}`, new: world ? 'LEO LẠI TỪ ĐẦU' : 'BƯỚC VÀO THÁP', again: 'LEO LẠI', title: 'MÀN HÌNH ĐẦU' };
    if (mode === 'over') {
      const list = Object.entries(state.tower.bless).map(([id, n]) => `${BLESSINGS[id].name}${n > 1 ? ` x${n}` : ''}`).join(', ');
      put(this.fresh ? `KỶ LỤC MỚI: ${done} TẦNG!` : `DỪNG Ở TẦNG ${floor}`, 120, 180, { align: 'center', bold: true, color: this.fresh && this.age % 40 < 28 ? '#ffffff' : YELLOW });
      wrap(list ? `Phúc lành: ${list}.` : 'Chưa kịp nhận phúc lành nào.', 37).slice(0, 5).forEach((l, i) => put(l, 10, 198 + i * 14, { color: '#c8d4f4' }));
    } else {
      wrap(world ? `Đang leo dở, đã xong ${done} tầng.` : 'Càng lên càng khó. Ba tầng một trùm, năm thời đại, không có đỉnh. Qua mỗi tầng nhận một phúc lành.', 37).forEach((l, i) => put(l, 10, 182 + i * 14, { color: '#c8d4f4' }));
      if (record.runs) put(`Đã leo ${record.runs} lần.`, 10, 226, { color: DIM });
    }
    this.list.forEach((id, i) => { panel(ctx, 6, y0 + i * h, 228, h - 2, i === this.at ? 'blue' : 'dark'); put(NAMES[id], 120, y0 + i * h + 5, { align: 'center', bold: true, color: i === this.at ? YELLOW : CREAM }); });
  }
}
