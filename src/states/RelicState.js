// Thần khí ở trại: xem món của từng tướng qua năm dáng, đi làm nhiệm vụ riêng để nhận. Đóng lại bằng mã tướng được chọn đi, hoặc không gì cả.
import { panel, INK, GOLD, CREAM, YELLOW, DIM } from '../core/UI.js';
import { wrap } from '../core/Assets.js';
import { RELICS, RELIC_IDS, RELIC_REST, relicOf, gainText } from '../data/relics.js';
import { DIVINE } from '../data/divine.js';
import { UNITS } from '../data/units.js';
import { ERAS } from '../data/eras.js';
import { questsOf, matesOf } from '../core/Trial.js';

export class RelicState {
  constructor(world, at = null) {
    this.world = world; this.list = questsOf(world);
    const open = this.list.findIndex(q => q.open);
    this.at = at ? RELIC_IDS.indexOf(at) : open >= 0 ? open : Math.max(0, this.list.findIndex(q => q.done));
    this.pick(0);
  }
  pick(d) { this.at = (this.at + d + this.list.length) % this.list.length; const q = this.row = this.list[this.at]; this.now = q.done ? relicOf(q.unit).form : -1; this.form = Math.max(0, this.now); }
  key(a) {
    const { audio } = this.engine;
    if (a === 'cancel' || (a === 'ok' && !this.row.open)) { audio.play('cancel'); return this.engine.close(this); }
    if (a === 'ok') { audio.play('charge'); return this.engine.close(this, this.row.id); }
    if (a === 'left' || a === 'right') { this.pick(a === 'left' ? -1 : 1); audio.play('move'); }
    if ((a === 'up' || a === 'down') && this.row.done) { this.form = (this.form + (a === 'up' ? 4 : 1)) % 5; audio.play('move'); }
  }
  click(x, y) {
    if (y >= 296) return this.key(x < 62 ? 'left' : x >= 178 ? 'right' : this.row.open && x < 120 ? 'ok' : 'cancel');
    if (y >= 162 && y < 208 && this.row.done) { this.form = Math.min(4, Math.floor(x / 48)); return this.engine.audio.play('move'); }
    if (y > 24 && y < 162) { this.pick(x < 120 ? -1 : 1); this.engine.audio.play('move'); }
  }
  update() {}
  draw(ctx) {
    const { assets, tick } = this.engine, { row, form, now } = this, info = RELICS[row.id], { done, open, unit } = row;
    const put = (t, x, y, o) => assets.text(ctx, t, x, y, { shadow: INK, ...o });
    ctx.fillStyle = '#080c20'; ctx.fillRect(0, 0, 240, 320);
    const g = ctx.createRadialGradient(146, 92, 6, 146, 92, 104);
    g.addColorStop(0, info.col); g.addColorStop(1, 'rgba(8,12,32,0)'); ctx.globalAlpha = done && form <= now ? 0.34 : 0.12; ctx.fillStyle = g; ctx.fillRect(0, 0, 240, 162); ctx.globalAlpha = 1;
    if (done) for (let i = 0; i < 16; i++) { const k = ((i * 37 % 100) / 100 + tick / (150 + i * 5)) % 1; ctx.globalAlpha = (1 - k) * 0.7; ctx.fillStyle = i % 3 ? info.col : '#fff'; ctx.fillRect(Math.round(96 + (i * 53) % 100), Math.round(154 - k * 120), 2, 2); }
    ctx.globalAlpha = 1;
    assets.draw(ctx, `relic_${row.id}_${form}`, 88, 20 + Math.round(Math.sin(tick / 24) * 3), { mode: done && form <= now ? null : '#03050c' });
    if (unit) assets.stand(ctx, `${assets.unitSet(unit, 'battle')}_idle_${Math.floor(tick / 24) % 2}`, 44, 158); else put('?', 44, 100, { align: 'center', bold: true, scale: 3, color: DIM });
    panel(ctx, 2, 2, 236, 20, 'dark');
    put(done ? info.forms[form <= now ? form : now] : info.name, 10, 6, { bold: true, color: done ? YELLOW : CREAM }); put(UNITS[row.id].name, 230, 6, { align: 'right', bold: true, color: info.col });
    put(`${this.list.filter(q => q.done).length}/${this.list.length}`, 230, 26, { align: 'right', color: GOLD, shadow: 'outline' });
    for (let i = 0; i < 5; i++) {
      panel(ctx, 1 + i * 48, 162, 46, 46, done && i === form ? 'blue' : 'dark');
      assets.draw(ctx, `relicmap_${row.id}_${i}`, 7 + i * 48, 164, { mode: i <= now ? null : '#03050c' });
      if (i === now) { ctx.fillStyle = GOLD; ctx.fillRect(20 + i * 48, 164, 8, 2); }
    }
    panel(ctx, 2, 210, 236, 84, 'dark');
    const lines = (t, y, n, color = CREAM) => wrap(t, 37).slice(0, n).forEach((l, i) => put(l, 9, y + i * 13, { color }));
    if (done) {
      put(form > now ? 'DÁNG SAU' : form === now ? 'ĐANG CẦM' : 'DÁNG CŨ', 9, 215, { bold: true, color: GOLD });
      put(DIVINE[row.id].grow ? `DÁNG ${form + 1}/5` : ERAS[form + 1] || 'BUỔI ĐẦU', 231, 215, { align: 'right', color: DIM });
      put(gainText(info, form), 9, 229, { color: info.col });
      put(info.art.name, 9, 243, { bold: true, color: '#ffb04a' }); put(`NGHỈ ${RELIC_REST} LƯỢT`, 231, 243, { align: 'right', color: DIM });
      lines(form > now ? (DIVINE[row.id].grow ? 'Đổi sang dáng này cùng lúc với thần thú.' : `Tự đổi sang dáng này khi vào thời ${ERAS[form + 1]}.`) : info.art.note, 257, 2);
    } else if (open) {
      put(row.stage, 9, 215, { bold: true, color: YELLOW });
      put(row.goal, 9, 229, { bold: true, color: GOLD });
      lines(`${info.lore[0].split('. ')[0].replace(/\.$/, '')}.`, 243, 2);
      put(`Đi cùng: ${matesOf(this.world, row.id).map(u => u.name).join(', ') || 'không ai'}`, 9, 271, { color: '#a8f07a' });
    } else {
      put('CHƯA TÌM THẤY', 9, 215, { bold: true, color: DIM });
      lines({ none: `${UNITS[row.id].name} chưa ở trong đội.`, away: `${UNITS[row.id].name} đang vắng ở màn này. Đợi người ấy về rồi hãy đi.`, beast: `Đợi thần thú của ${UNITS[row.id].name} quy phục, nó sẽ dẫn đường tới món này.` }[row.why], 231, 3);
    }
    const cell = (t, x, w, on) => { panel(ctx, x, 296, w, 22, on ? 'blue' : 'dark'); put(t, x + w / 2, 301, { align: 'center', bold: true, color: on ? (tick % 40 < 26 ? YELLOW : '#fff') : CREAM }); };
    cell('◄', 2, 58); cell('►', 180, 58);
    if (open) { cell('ĐI TÌM', 62, 57, true); cell('VỀ', 121, 57); } else cell('QUAY LẠI', 62, 116);
  }
}

/** Nhận thần khí: kể chuyện, món đồ rơi xuống từ ánh sáng, tướng nói lời của mình rồi cầm lấy. */
export class RelicGainState {
  constructor(unit) { const relic = relicOf(unit); Object.assign(this, { unit, relic, page: 0, age: 0, seen: 0, down: 0, lines: [...relic.lore, `"${relic.oath}"`] }); }
  enter() { this.engine.rush = 1; this.engine.audio.music('moon'); this.engine.audio.play('rise'); }
  update() { this.age++; this.seen++; this.down += ((this.page >= 1 ? this.page >= 3 ? 1 : 0.55 : 0) - this.down) * 0.05; }
  next() {
    if (this.age < 24) return;
    const { engine, relic } = this;
    if (this.page > 2) return engine.close(this);
    this.age = 0; this.page++;
    if (this.page === 1) { engine.audio.play(relic.sfx); engine.punch(0, 16, 3); } else if (this.page === 3) { engine.audio.play('win'); engine.punch(0, 22, 4); } else engine.audio.play('ok');
  }
  key(a) { if (a === 'ok') this.next(); if (a === 'cancel') this.engine.close(this); }
  click(x, y) { if (y > 300 && x > 160) this.engine.close(this); else this.next(); }
  draw(ctx) {
    const { assets, tick } = this.engine, { unit, relic, page, age, seen, down } = this, lit = page >= 1, got = page >= 3;
    const put = (t, x, y, o) => assets.text(ctx, t, x, y, { shadow: INK, ...o }), cx = got ? 120 : 146, cy = 24 + down * 82;
    ctx.fillStyle = '#04060e'; ctx.fillRect(0, 0, 240, 320);
    const g = ctx.createRadialGradient(cx, cy, 6, cx, cy, 150);
    g.addColorStop(0, relic.col); g.addColorStop(1, 'rgba(4,6,14,0)'); ctx.globalAlpha = lit ? 0.42 : 0.16; ctx.fillStyle = g; ctx.fillRect(0, 0, 240, 226);
    ctx.fillStyle = relic.col; ctx.globalAlpha = lit ? 0.13 : 0.06;   // cột sáng từ trên trời
    for (const w of [34, 20, 9]) { ctx.beginPath(); ctx.moveTo(cx - w * 0.5, 0); ctx.lineTo(cx + w * 0.5, 0); ctx.lineTo(cx + w * 1.5, 220); ctx.lineTo(cx - w * 1.5, 220); ctx.fill(); }
    if (got) for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + tick / 130; ctx.globalAlpha = 0.13; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a - 0.07) * 210, cy + Math.sin(a - 0.07) * 210); ctx.lineTo(cx + Math.cos(a + 0.07) * 210, cy + Math.sin(a + 0.07) * 210); ctx.fill(); }
    for (let i = 0; i < 40; i++) { const k = ((i * 53 % 100) / 100 + seen / (150 + i * 3)) % 1; ctx.globalAlpha = (1 - k) * 0.8; ctx.fillStyle = i % 3 ? relic.col : '#fff'; ctx.fillRect(Math.round((i * 71) % 240 + Math.sin(seen / 40 + i) * 6), Math.round(222 - k * 200), i % 4 ? 2 : 3, 2); }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#04060e'; ctx.fillRect(0, 222, 240, 98);
    ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(0, 220, 240, 2);
    assets.stand(ctx, `${assets.unitSet(unit, 'battle')}_${got ? 'raise_0' : 'idle_1'}`, got ? 120 : 40, 222, { alpha: Math.min(1, seen / 40) });
    const name = `relic_${relic.id}_${relic.form}`, x = Math.round(cx - 58), y = Math.round(cy - 73 + Math.sin(tick / 22) * 3) - (got ? 8 : 0);
    assets.draw(ctx, name, x, y, { mode: lit ? null : '#0c1430' });
    if (lit && age < 16 && page !== 2) assets.draw(ctx, name, x, y, { mode: 'white', alpha: 1 - age / 16 });
    if (got && age < 14) { ctx.fillStyle = `rgba(255,255,255,${0.9 - age / 16})`; ctx.fillRect(0, 0, 240, 222); }
    if (got) {
      put(relic.forms[relic.form], 120, 6, { align: 'center', bold: true, color: YELLOW, shadow: 'outline' });
      panel(ctx, 6, 222, 228, 76, 'dark');
      put(gainText(relic, relic.form), 14, 227, { color: relic.col });
      put(relic.art.name, 14, 241, { bold: true, color: '#ffb04a' }); put(`NGHỈ ${RELIC_REST} LƯỢT`, 226, 241, { align: 'right', color: GOLD });
      wrap(relic.art.note, 35).forEach((l, i) => put(l, 14, 255 + i * 13, { color: CREAM }));
    } else {
      panel(ctx, 6, 232, 228, 66, 'dark');
      const said = page === 2;
      if (said) put(unit.name, 14, 237, { bold: true, color: YELLOW });
      wrap(this.lines[page], 35).forEach((l, i) => put(l.slice(0, Math.max(0, age * 2 - i * 35)), 14, (said ? 251 : 238) + i * 13, { color: CREAM }));
    }
    if (tick % 60 < 42) put('Z / BẤM: TIẾP', 8, 304, { bold: true, color: YELLOW }); put('[BỎ QUA]', 234, 304, { align: 'right' });
  }
}
