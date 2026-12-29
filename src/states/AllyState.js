// Trợ tướng ở trại: xem những người đã thu nhận, chọn một người mang theo trận tới.
import { panel, INK, GOLD, CREAM, YELLOW, DIM } from '../core/UI.js';
import { wrap } from '../core/Assets.js';
import { ALLIES, ALLY_IDS, BOND_MAX, ALLY_POWER, ALLY_GROW, allyEdge } from '../data/allies.js';
import { BOSSES } from '../data/bosses.js';
import { UNITS } from '../data/units.js';
import { createUnit } from '../core/Unit.js';

const LIST = 170, KEYS = { dmg: 'Sát lực', wall: 'Bớt đau', hit: 'Trúng', crit: 'Bạo', dodge: 'Né' };
export class AllyState {
  constructor(world, save) { Object.assign(this, { world, save, word: '' }); this.at = Math.max(0, ALLY_IDS.indexOf(world.state.call || ALLY_IDS.find(id => this.row(id)))); }
  async enter() { this.look(); }
  row(id) { return this.world.state.allies?.[id]; }
  /** Nạp dáng thời của người đang xem rồi mới vẽ. */
  async look() {
    const id = ALLY_IDS[this.at], u = Object.assign(createUnit(id, 'player', 0, 0), { guest: true });
    this.unit = null;
    if (u.era) await this.engine.assets.loadEra(u.era);
    if (ALLY_IDS[this.at] === id) this.unit = u;
  }
  go(d) { this.at = (this.at + d + ALLY_IDS.length) % ALLY_IDS.length; this.word = ''; this.look(); this.engine.audio.play('move'); }
  key(a) {
    if (a === 'cancel') { this.engine.audio.play('cancel'); return this.engine.close(this); }
    if (a === 'left' || a === 'right') this.go(a === 'left' ? -1 : 1);
    if (a === 'up' || a === 'down') this.go(a === 'up' ? -3 : 3);
    if (a === 'ok') this.call();
  }
  call() {
    const { state } = this.world, id = ALLY_IDS[this.at], { audio } = this.engine;
    if (!this.row(id)) return audio.play('miss');
    if (!this.world.allyReady(id)) { this.word = 'Đang nghỉ, màn sau nữa mới đi được.'; return audio.play('cancel'); }
    if (state.call === id) delete state.call; else state.call = id;
    this.word = state.call ? `${UNITS[id].name} sẽ đi cùng trận tới.` : 'Trận tới không mang ai theo.';
    audio.play(state.call ? 'charge' : 'cancel');
    this.save();
  }
  click(x, y) {
    if (y >= 296) return this.key(x < 120 ? 'ok' : 'cancel');
    const i = Math.floor((y - LIST) / 41) * 3 + Math.floor(x / 80);
    if (y >= LIST && i < ALLY_IDS.length) { if (i === this.at) this.call(); else this.go(i - this.at); }
  }
  update() {}
  draw(ctx) {
    const { assets, tick } = this.engine, { state } = this.world, id = ALLY_IDS[this.at], info = ALLIES[id], row = this.row(id), { unit } = this, skill = BOSSES[id].skill;
    const put = (t, x, y, opt) => assets.text(ctx, t, x, y, { shadow: INK, ...opt });
    ctx.fillStyle = '#0a1230'; ctx.fillRect(0, 0, 240, 320);
    panel(ctx, 2, 2, 236, 20, 'dark');
    put('TRỢ TƯỚNG', 10, 6, { bold: true }); put(`${ALLY_IDS.filter(k => this.row(k)).length}/${ALLY_IDS.length}`, 230, 6, { align: 'right', bold: true, color: GOLD });
    panel(ctx, 2, 24, 92, 112, 'dark');
    ctx.fillStyle = '#22305c'; ctx.fillRect(8, 116, 80, 14);
    ctx.save(); ctx.beginPath(); ctx.rect(4, 26, 88, 108); ctx.clip();
    if (unit) assets.stand(ctx, `${assets.unitSet(unit, 'battle')}_idle_${Math.floor(tick / 18) % 2}`, 48, 126, { mode: row ? unit.tone || null : '#05070f' });
    ctx.restore();
    panel(ctx, 96, 24, 142, 112);
    if (row) {
      put(UNITS[id].name, 103, 29, { bold: true, color: YELLOW }); put(info.title, 103, 43, { color: GOLD });
      put('Thân thiết', 103, 58, { color: CREAM });
      for (let i = 0; i < BOND_MAX; i++) { ctx.fillStyle = INK; ctx.fillRect(169 + i * 16, 60, 13, 8); ctx.fillStyle = i < row.bond ? '#ff8ab0' : '#33405e'; ctx.fillRect(170 + i * 16, 61, 11, 6); }
      put(skill.name, 103, 73, { bold: true, color: '#ffb04a' }); put(`Tuyệt chiêu ×${(ALLY_POWER + ALLY_GROW * row.bond).toFixed(1).replace('.', ',')}`, 103, 87, { color: CREAM });
      Object.entries(allyEdge(id, row.bond)).forEach(([k, n], i) => put(`${KEYS[k]} +${n}`, 103, 103 + i * 14, { color: '#a8f07a' }));
      if (row.rest) put('NGHỈ', 231, 118, { align: 'right', bold: true, color: '#ff9a8a' });
      else if (state.call === id) put('ĐI CÙNG', 231, 118, { align: 'right', bold: true, color: tick % 40 < 26 ? YELLOW : GOLD });
    } else { put('? ? ?', 103, 29, { bold: true, color: DIM }); wrap(id === 'chancellor' ? 'Tha cho kẻ thua ở màn 5.' : `Thắng màn ${info.from.slice(7)} rồi thu nhận.`, 21).forEach((l, i) => put(l, 103, 50 + i * 14, { color: CREAM })); }
    panel(ctx, 2, 138, 236, 30, 'dark');
    wrap(this.word || (row ? info.note : 'Người thề với Thuyết Ấn sẽ ngủ trong ấn, gọi là tới, dù bao nhiêu năm.'), 37).slice(0, 2).forEach((l, i, all) => put(l, 9, (all.length > 1 ? 141 : 147) + i * 13, { color: this.word ? YELLOW : CREAM }));
    ALLY_IDS.forEach((k, i) => {
      const x = 2 + (i % 3) * 79, y = LIST + Math.floor(i / 3) * 41, own = this.row(k), on = i === this.at;
      panel(ctx, x, y, 78, 40, on ? 'blue' : 'dark');
      put(own ? UNITS[k].name.replace('THIẾU TÁ ', '').replace('QUÂN PHIỆT ', '') : '? ? ?', x + 39, y + 6, { align: 'center', bold: true, color: own ? on ? YELLOW : CREAM : DIM });
      put(own ? own.rest ? 'nghỉ' : state.call === k ? 'ĐI CÙNG' : 'sẵn sàng' : `màn ${ALLIES[k].from.slice(7)}`, x + 39, y + 21, { align: 'center', color: state.call === k ? GOLD : own && !own.rest ? '#a8f07a' : DIM });
    });
    [[state.call === id ? 'Ở LẠI' : 'MANG THEO', row && !row.rest], ['QUAY LẠI', true]].forEach(([t, ok], i) => { panel(ctx, 2 + i * 119, 296, 117, 22, i ? 'dark' : 'blue'); put(t, 60 + i * 119, 301, { align: 'center', bold: true, color: ok ? i ? CREAM : YELLOW : DIM }); });
  }
}
