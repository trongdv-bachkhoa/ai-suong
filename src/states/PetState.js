// Chuồng pet ở trại: xem từng con, giao cho tướng, cho ăn để mau lớn.
import { panel, Menu, INK, GOLD, CREAM, YELLOW, DIM } from '../core/UI.js';
import { wrap } from '../core/Assets.js';
import { PETS, PET_IDS, GROW, FEED, stageOf } from '../data/pets.js';
import { STAGES } from '../data/maps/index.js';
import { EvolveState } from './EvolveState.js';

const LIST = 172, ROW = 17;
export class PetState {
  constructor(world, save) { Object.assign(this, { world, save, at: 0, btn: 0, menu: null, word: '' }); }
  enter() { const own = this.world.pets(); this.at = Math.max(0, PET_IDS.findIndex(id => own.some(r => r.pet.id === id))); }
  get row() { return this.world.pets().find(r => r.pet.id === PET_IDS[this.at]); }
  get buttons() { return this.row ? ['GIAO CHO', stageOf(this.row.pet) === 3 ? 'ĐÃ LỚN' : `CHO ĂN ${FEED.price[stageOf(this.row.pet) - 1]}G`, 'QUAY LẠI'] : ['', '', 'QUAY LẠI']; }
  key(action) {
    const { audio } = this.engine;
    if (this.menu) {
      const r = this.menu.key(action);
      if (r === 'move') audio.play('move');
      if (r === 'cancel') { this.menu = null; audio.play('cancel'); }
      if (r === 'ok') { this.world.leash(this.row.pet.id, this.world.team('player').find(u => u.uid === this.menu.value) || null); this.menu = null; this.word = ''; audio.play('chime'); this.save(); }
      return;
    }
    if (action === 'cancel') return this.close();
    if (action === 'up' || action === 'down') { this.at = (this.at + (action === 'up' ? -1 : 1) + PET_IDS.length) % PET_IDS.length; this.word = ''; this.joy = 0; audio.play('move'); }
    if (action === 'left' || action === 'right') { this.btn = (this.btn + (action === 'left' ? 2 : 1)) % 3; audio.play('move'); }
    if (action === 'ok') this.press();
  }
  close() { this.engine.audio.play('cancel'); this.engine.close(this); }
  press() {
    const { audio, assets } = this.engine, { world, row } = this;
    if (this.btn === 2) return this.close();
    if (!row) return audio.play('miss');
    if (this.btn === 0) {
      audio.play('ok');
      const heroes = world.team('player').filter(u => !u.guest);
      this.menu = new Menu(assets, [...heroes.map(u => ({ label: `${u.name}${u.pet ? ` (${PETS[u.pet.id].name})` : ''}`, value: u.uid })), { label: 'CHO VỀ CHUỒNG', value: null }], 30, 90, { width: 180 });
      return;
    }
    const before = stageOf(row.pet), r = world.feed(row.pet.id);
    this.word = { ok: 'Măm măm! Thân thiết hơn rồi.', poor: 'Không đủ vàng.', full: 'No rồi, qua màn sau ăn tiếp.', max: 'Đã đạt bậc cao nhất.' }[r];
    audio.play(r === 'ok' ? 'heal' : 'cancel');
    if (r !== 'ok') return;
    this.joy = this.engine.tick;
    this.save();
    if (stageOf(row.pet) > before) this.engine.open(new EvolveState(row.pet, { owner: row.owner }));
  }
  move(x, y) { if (this.menu) { const i = this.menu.hit(x, y); if (i >= 0) this.menu.index = i; } }
  click(x, y) {
    if (this.menu) { const i = this.menu.hit(x, y); if (i >= 0) { this.menu.index = i; this.key('ok'); } else this.key('cancel'); return; }
    if (y >= 296) { this.btn = Math.min(2, Math.floor(x / 80)); return this.press(); }
    const i = Math.floor((y - LIST - 2) / ROW);
    if (i >= 0 && i < PET_IDS.length) { this.at = i; this.word = ''; this.joy = 0; this.engine.audio.play('move'); }
  }
  draw(ctx) {
    const { assets, tick } = this.engine, { row, world } = this, id = PET_IDS[this.at], info = PETS[id], all = world.pets();
    const put = (t, x, y, opt) => assets.text(ctx, t, x, y, { shadow: INK, ...opt });
    ctx.fillStyle = '#0a1a48'; ctx.fillRect(0, 0, 240, 320);
    panel(ctx, 2, 2, 236, 20, 'dark');
    put('PET', 10, 6, { bold: true }); put(`${world.state.gold} G`, 230, 6, { align: 'right', bold: true, color: GOLD });
    panel(ctx, 2, 24, 108, 100, 'dark');
    ctx.fillStyle = '#22305c'; ctx.fillRect(8, 104, 96, 14); ctx.fillStyle = '#2c3e74'; ctx.fillRect(14, 101, 84, 12);
    const glad = this.joy && tick - this.joy < 60, hop = glad ? Math.abs(Math.sin((tick - this.joy) / 8)) * 10 : 0;
    assets.stand(ctx, `pet_${id}_${row ? stageOf(row.pet) : 1}_${glad ? 'atk_0' : `idle_${Math.floor(tick / 18) % 2}`}`, 56, 110 - hop, { mode: row ? null : '#05070f' });
    if (glad) for (let i = 0; i < 4; i++) put('+', 26 + i * 18, 70 - (tick - this.joy) / 3 + i % 2 * 8, { bold: true, color: '#ff8ab0' });
    panel(ctx, 112, 24, 126, 100);
    if (row) {
      const s = stageOf(row.pet), k = s - 1, { aid, ward } = info, num = v => v?.[k];
      put(info.forms[k], 119, 30, { bold: true, color: YELLOW });
      put(`BẬC ${s}/3`, 119, 45, { color: GOLD, bold: true });
      put(row.owner ? `Theo ${row.owner.name}` : 'Đang ở chuồng', 119, 60, { color: row.owner ? CREAM : DIM });
      const from = GROW[k], to = GROW[s] || from, part = s === 3 ? 1 : (row.pet.exp - from) / (to - from);
      ctx.fillStyle = INK; ctx.fillRect(119, 77, 112, 7); ctx.fillStyle = info.col; ctx.fillRect(120, 78, Math.round(110 * part), 5);
      put(s === 3 ? 'Lớn hết cỡ' : `Thân thiết ${row.pet.exp}/${to}`, 119, 88, { color: CREAM });
      put(aid ? `Ra đòn ${num(aid.odds)}%` : ward ? `Đỡ đòn ${num(ward.odds)}%` : `Hồi ${num(info.p.regen)} máu/lượt`, 119, 104, { bold: true, color: info.col });
    } else {
      put('? ? ?', 119, 30, { bold: true, color: DIM });
      wrap(`Thắng màn ${info.from.slice(7)} để gặp.`, 18).forEach((l, i) => put(l, 119, 50 + i * 14, { color: CREAM }));
      put(STAGES[info.from].name.slice(0, 18), 119, 92, { color: GOLD });
    }
    panel(ctx, 2, 126, 236, 42, 'dark');
    wrap(this.word || (row ? info.note : 'Chưa biết đây là con gì. Nhìn cái bóng thử đoán xem.'), 37).forEach((l, i) => put(l, 9, 133 + i * 15, { color: this.word ? YELLOW : CREAM }));
    panel(ctx, 2, LIST - 2, 236, ROW * 7 + 5);
    PET_IDS.forEach((k, i) => {
      const y = LIST + 2 + i * ROW, r = all.find(o => o.pet.id === k), on = i === this.at;
      if (on) { ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(5, y - 1, 230, ROW - 1); }
      if (r) assets.stand(ctx, `petmap_${k}_${stageOf(r.pet)}_0`, 20, y + 14);
      put(r ? PETS[k].name : '? ? ?', 38, y + 2, { bold: true, color: r ? on ? YELLOW : CREAM : DIM });
      put(r ? r.owner?.name || 'CHUỒNG' : `MÀN ${PETS[k].from.slice(7)}`, 230, y + 2, { align: 'right', color: r?.owner ? PETS[k].col : DIM });
    });
    this.buttons.forEach((label, i) => {
      const on = i === this.btn;
      panel(ctx, 2 + i * 79, 296, 78, 22, on ? 'blue' : 'dark');
      put(label, 41 + i * 79, 301, { align: 'center', bold: label.length < 13, color: on ? YELLOW : CREAM });
    });
    if (this.menu) { ctx.fillStyle = 'rgba(6,8,20,.6)'; ctx.fillRect(0, 0, 240, 320); this.menu.draw(ctx); }
  }
}
