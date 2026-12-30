// Lò rèn ở trại: chọn người, chọn vũ khí, nện ba bậc rồi gọi linh.
import { slotOf, panel, Menu, INK, GOLD, CREAM, YELLOW, DIM } from '../core/UI.js';
import { wrap } from '../core/Assets.js';
import { itemOf } from '../core/Unit.js';
import { RUNES, RUNE_IDS, canForge, nextForge, forged, LEVEL_COL } from '../data/forge.js';
import { STAT } from '../data/text.js';
import { drawArm, reachText } from './ItemCard.js';
import { Fx } from '../core/Fx.js';

const LIST = 154, ROW = 18, AX = 120, AY = 126;
const rnd = i => { const v = Math.sin(i * 77.7) * 43758.5; return v - Math.floor(v); };
export class ForgeState {
  constructor(world, save) { Object.assign(this, { world, save, who: 0, at: 0, menu: null, word: '', hot: null, fx: new Fx() }); this.party = world.team('player').filter(u => !u.guest); this.aim(); }
  get unit() { return this.party[this.who]; }
  get slot() { return this.unit.bag[this.at]; }
  aim() { this.at = Math.max(0, this.unit.bag.findIndex(canForge)); }
  key(a) {
    const { audio } = this.engine;
    if (this.hot) return;
    if (this.menu) {
      const r = this.menu.key(a);
      if (r === 'move') audio.play('move');
      if (r === 'cancel') { this.menu = null; audio.play('cancel'); }
      if (r === 'ok') { const id = this.menu.value; this.menu = null; this.strike(id); }
      return;
    }
    if (a === 'cancel') { audio.play('cancel'); return this.engine.close(this); }
    if (a === 'left' || a === 'right' || a === 'next') { this.who = (this.who + (a === 'left' ? -1 : 1) + this.party.length) % this.party.length; this.aim(); this.word = ''; audio.play('move'); }
    if ((a === 'up' || a === 'down') && this.unit.bag.length) { const n = this.unit.bag.length; this.at = (this.at + (a === 'up' ? -1 : 1) + n) % n; this.word = ''; audio.play('move'); }
    if (a === 'ok') this.press();
  }
  press() {
    const { audio, assets } = this.engine, s = this.slot, next = s && nextForge(s), { state } = this.world;
    if (!next) { this.word = s && canForge(s) ? 'Món này đã rèn tới tột đỉnh.' : 'Món này không rèn được.'; return audio.play('cancel'); }
    if (state.ore < next.ore || state.gold < next.gold) { this.word = state.ore < next.ore ? 'Thiếu thép sao. Thắng thêm màn nữa nhé.' : 'Không đủ vàng.'; return audio.play('cancel'); }
    audio.play('ok');
    if (next.kind === 'level') return this.strike();
    this.menu = new Menu(assets, RUNE_IDS.filter(id => id !== s.rune).map(id => ({ label: RUNES[id].name, value: id })), 72, 58, { width: 96 });
  }
  /** Ba nhát búa rồi mới đổi món đồ. */
  async strike(rune = null) {
    const { engine } = this, s = this.slot, r = RUNES[rune];
    if (this.world.forge(s, rune) !== 'ok') return;
    this.save();
    this.word = '';
    this.hot = { from: engine.tick, slot: { ...s, ...(rune ? { rune: null } : { lv: s.lv - 1 }) }, hits: 0, col: r?.col || LEVEL_COL[s.lv] };
    for (let i = 0; i < 3; i++) {
      await engine.wait(i ? 300 : 260);
      this.hot.hits++; this.hot.at = engine.tick;
      engine.audio.play('clang'); engine.punch(0, 6 + i * 4, 2 + i);
      this.fx.play('star', 'gold', AX, AY - 24, { scale: 0.7 });
    }
    await engine.wait(160);
    engine.audio.play(r ? r.sfx : 'level');
    if (r) { this.fx.play(r.fx[0], r.fx[1], AX, AY - 22, {}); engine.punch(0, 20, 4); } else this.fx.play('burst', 'gold', AX, AY - 24, { scale: 0.8 });
    this.hot = null; this.born = engine.tick;
    this.word = r ? `${itemOf(s).name} đã thức tỉnh ${r.name}! ${r.note}` : `${itemOf(s).name} lên bậc ${s.lv}! ${s.lv === 3 && itemOf(s).type !== 'STAFF' ? 'Giờ gọi linh được rồi.' : 'Lưỡi sáng như mới.'}`;
  }
  move(x, y) { if (this.menu) { const i = this.menu.hit(x, y); if (i >= 0) this.menu.index = i; } }
  click(x, y) {
    if (this.hot) return;
    if (this.menu) { const i = this.menu.hit(x, y); if (i >= 0) { this.menu.index = i; this.key('ok'); } else this.key('cancel'); return; }
    if (y >= 296) return this.key(x < 150 ? 'ok' : 'cancel');
    if (y > 23 && y < 57) { const i = Math.floor((x - 8) / slotOf(this.party.length)); if (this.party[i] && i !== this.who) { this.who = i; this.aim(); this.word = ''; this.engine.audio.play('move'); } return; }
    const i = Math.floor((y - LIST) / ROW);
    if (i >= 0 && i < this.unit.bag.length) { this.at = i; this.word = ''; this.engine.audio.play('move'); }
  }
  update(dt = 1) { this.fx.update(dt); }
  scene(ctx, assets, tick) {
    const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }, glow = 0.6 + 0.25 * Math.sin(tick / 9) + 0.12 * Math.sin(tick / 3.7);
    R(2, 58, 236, 94, '#1a1216');
    for (let j = 0; j < 8; j++) for (let i = -1; i < 10; i++) R(3 + i * 26 + (j % 2) * 13, 59 + j * 10, 25, 9, (i * 7 + j * 3) % 5 ? '#2a1d22' : '#33242a');
    for (let i = 5; i > 0; i--) R(34 - i * 9, 108 - i * 9, i * 18, i * 14, `rgba(255,120,40,${0.05 * glow})`);
    R(12, 82, 46, 56, '#120c10'); R(14, 84, 42, 52, '#4a3a3c'); R(20, 96, 30, 34, '#160a08');   // lò
    for (let i = 0; i < 15; i++) { const h = 6 + 16 * Math.abs(Math.sin(tick / 6 + i * 1.7)) * (1 - Math.abs(i - 7) / 9); R(20 + i * 2, 130 - h, 2, h, '#ff7a2a'); R(20 + i * 2, 130 - h * 0.55, 2, h * 0.55, '#ffd84a'); }
    R(2, 138, 236, 14, '#3a2a24'); R(2, 138, 236, 1, '#5a4236');
    R(AX - 13, AY + 8, 26, 14, '#14161e'); R(AX - 11, AY + 8, 22, 14, '#4a5064'); R(AX - 30, AY - 2, 60, 11, '#14161e'); R(AX - 28, AY, 56, 8, '#6a728c'); R(AX - 28, AY, 56, 2, '#aab4cc'); R(AX - 38, AY + 1, 10, 4, '#5a6278');   // đe
    for (let i = 0; i < 4; i++) { R(192 + i * 11, 74, 2, 6, '#5a6278'); assets.draw(ctx, ['icon_sword_steel_0', 'icon_axe_steel_0', 'icon_lance_steel_0', 'icon_hammer_1'][i], 185 + i * 11, 80 + (i % 2) * 10); }
  }
  draw(ctx) {
    const { assets, tick } = this.engine, { world, unit: u, hot } = this, { state } = world, s = hot?.slot || this.slot, next = s && nextForge(s), put = (t, x, y, o) => assets.text(ctx, t, x, y, { shadow: INK, ...o });
    ctx.fillStyle = '#0a1a48'; ctx.fillRect(0, 0, 240, 320);
    panel(ctx, 2, 2, 236, 20, 'dark'); put('LÒ RÈN', 10, 6, { bold: true }); put(`THÉP SAO ${state.ore}`, 150, 6, { align: 'right', bold: true, color: '#8fe4ff' }); put(`${state.gold} G`, 230, 6, { align: 'right', bold: true, color: GOLD });
    panel(ctx, 2, 24, 236, 33);
    this.party.forEach((o, i) => { const x = 8 + i * slotOf(this.party.length), w = slotOf(this.party.length) - 2, on = i === this.who; if (on) { ctx.fillStyle = YELLOW; ctx.fillRect(x, 27, w, 27); ctx.fillStyle = '#2f6fd0'; ctx.fillRect(x + 1, 28, w - 2, 25); } assets.stand(ctx, `${assets.unitSet(o, 'map')}_idle_${on ? Math.floor(tick / 7) % 4 : 0}`, x + w / 2, 53, {}); });
    this.scene(ctx, assets, tick);
    if (s && canForge(s)) {
      const it = forged(s), shine = this.born && tick - this.born < 50 ? 1 - (tick - this.born) / 50 : 0, lift = hot ? 0 : Math.round(Math.sin(tick / 18) * 2) - 10, x = AX - 24, y = AY - 46 + lift + (hot ? 4 : 0);
      if (it.col && !hot) for (let i = 0; i < 3 + it.lv * 4 + (it.rune ? 8 : 0); i++) { const k = (tick / 70 + rnd(i)) % 1; ctx.fillStyle = it.col; ctx.globalAlpha = 1 - k; ctx.fillRect(Math.round(AX - 30 + rnd(i + 9) * 60), Math.round(AY - k * 62), i % 3 ? 1 : 2, 2); ctx.globalAlpha = 1; }
      drawArm(ctx, assets, it, x, y, { scale: 3, badge: false });
      if (hot) { const k = Math.min(1, (tick - hot.from) / 40); assets.draw(ctx, it.icon, x, y, { scale: 3, mode: '#ff9a3a', alpha: 0.3 + 0.4 * k }); const t = hot.at ? Math.min(1, (tick - hot.at) / 14) : 1, up = Math.sin(t * Math.PI); assets.draw(ctx, 'icon_hammer_1', AX + 4 + up * 8, AY - 58 - up * 26, { scale: 2, flip: true }); }
      if (shine) assets.draw(ctx, it.icon, x, y, { scale: 3, mode: 'white', alpha: shine });
      put(it.name, AX, 62, { align: 'center', bold: true, color: it.col || CREAM, shadow: 'outline' });
      if (it.rune) put(RUNES[it.rune].name, 232, 138, { align: 'right', bold: true, color: it.col, shadow: 'outline' });
    }
    this.fx.draw(ctx, false);
    panel(ctx, 2, 152, 236, 94);
    u.bag.forEach((b, i) => {
      const it = itemOf(b), y = LIST + 1 + i * ROW, ok = canForge(b);
      if (i === this.at) { ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(5, y - 1, 230, ROW); }
      drawArm(ctx, assets, it, 10, y, { badge: false }); put(it.name, 32, y + 3, { bold: i === this.at, color: ok ? it.col || CREAM : DIM });
      if (it.rune) { ctx.fillStyle = INK; ctx.fillRect(170, y + 4, 9, 9); ctx.fillStyle = it.col; ctx.fillRect(171, y + 5, 7, 7); }
      if (ok) for (let k = 0; k < 3; k++) { ctx.fillStyle = INK; ctx.fillRect(184 + k * 16, y + 4, 14, 8); ctx.fillStyle = k < (b.lv || 0) ? '#ffd060' : '#33405e'; ctx.fillRect(185 + k * 16, y + 5, 12, 6); }
    });
    panel(ctx, 2, 247, 236, 47, 'dark');
    const peek = this.menu && RUNES[this.menu.value];
    if (hot) put('KENG! KENG! KENG!', 120, 263, { align: 'center', bold: true, color: YELLOW });
    else if (this.word && !peek) wrap(this.word, 37).slice(0, 2).forEach((l, i) => put(l, 10, 254 + i * 16, { color: YELLOW }));
    else if (peek) { put(peek.name, 10, 252, { bold: true, color: peek.col }); wrap(peek.note, 37).forEach((l, i) => put(l, 10, 266 + i * 13, { color: CREAM })); }
    else if (next?.kind === 'level') {
      const a = forged(s), b = forged({ ...s, lv: (s.lv || 0) + 1 }), staff = a.type === 'STAFF';
      put(staff ? `HỒI ${a.might} → ${b.might}` : `MẠNH ${a.might} → ${b.might}`, 10, 254, { bold: true, color: '#a8f07a' }); if (!staff) put(`${STAT.hit} ${a.hit} → ${b.hit}`, 120, 254, { bold: true, color: '#a8f07a' });
      put(b.lv === 3 && !staff ? 'Đủ ba bậc thì gọi linh được.' : 'Rèn xong bền như mới, hết hao mòn.', 10, 272, { color: '#c8d4f4' });
    } else if (next) { put(s.rune ? 'Có thể đổi sang linh khác.' : 'Vũ khí đang rung lên, chờ gọi linh.', 10, 254, { color: YELLOW }); put(`MẠNH ${forged(s).might}  ${STAT.hit} ${forged(s).hit}  TẦM ${reachText(forged(s))}`, 10, 272, { color: CREAM }); }
    else put(s && canForge(s) ? 'Trượng này đã rèn hết bậc.' : 'Món này không rèn được.', 10, 254, { color: DIM });
    const rich = next && state.ore >= next.ore && state.gold >= next.gold;
    panel(ctx, 2, 296, 148, 22, 'blue'); put(next ? `${{ level: 'RÈN', wake: 'GỌI LINH', swap: 'ĐỔI LINH' }[next.kind]} ${next.ore} THÉP ${next.gold}G` : 'KHÔNG RÈN ĐƯỢC', 76, 301, { align: 'center', bold: true, color: rich ? YELLOW : DIM });
    panel(ctx, 151, 296, 87, 22, 'dark'); put('QUAY LẠI', 194, 301, { align: 'center', bold: true, color: CREAM });
    this.menu?.draw(ctx);
  }
}
