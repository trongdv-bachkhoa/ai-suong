// Thần thú quy phục: bóng khổng lồ hiện ra, tướng đối mặt, thần thú cúi đầu rồi theo về.
import { panel, INK, GOLD, CREAM, YELLOW } from '../core/UI.js';
import { wrap } from '../core/Assets.js';
import { DIVINE, beastOf } from '../data/divine.js';

const BOW = 3;   // cảnh thứ mấy thì cúi đầu
export class VowState {
  constructor(unit) {
    const beast = beastOf(unit) || { ...DIVINE[unit.defId], id: unit.defId, form: 0 };
    Object.assign(this, { unit, beast, page: 0, age: 0, seen: 0, bow: 0 });
    this.lines = [...beast.vow, `"${beast.oath}"`, beast.bow];
  }
  async enter() { this.engine.rush = 1; this.engine.audio.music('moon'); this.engine.audio.play('void'); }
  update() {
    this.age++; this.seen++;
    const want = this.page >= BOW ? 1 : 0;
    this.bow += (want - this.bow) * 0.05;
  }
  next() {
    if (this.age < 24) return;
    const { engine, beast } = this;
    if (this.page > BOW) return engine.close(this);
    this.age = 0; this.page++;
    if (this.page === 1) { engine.audio.play(beast.sfx); engine.punch(0, 18, 4); }
    else if (this.page === BOW) { engine.audio.play('win'); engine.punch(0, 22, 3); }
    else engine.audio.play('ok');
  }
  key(a) { if (a === 'ok') this.next(); if (a === 'cancel') this.engine.close(this); }
  click(x, y) { if (y > 300 && x > 160) this.engine.close(this); else this.next(); }
  draw(ctx) {
    const { assets, tick } = this.engine, { unit, beast, page, age, seen, bow } = this, lit = page >= 1;
    const put = (t, x, y, opt) => assets.text(ctx, t, x, y, { shadow: INK, ...opt });
    ctx.fillStyle = '#05070f'; ctx.fillRect(0, 0, 240, 320);
    const g = ctx.createRadialGradient(120, 120, 10, 120, 120, 150);
    g.addColorStop(0, beast.col); g.addColorStop(1, 'rgba(5,7,15,0)');
    ctx.globalAlpha = lit ? 0.34 + bow * 0.2 : 0.14; ctx.fillStyle = g; ctx.fillRect(0, 0, 240, 232);
    if (bow > 0.02) {   // hào quang lúc quy phục
      ctx.fillStyle = beast.col;
      for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + tick / 120; ctx.globalAlpha = bow * 0.16; ctx.beginPath(); ctx.moveTo(120, 120); ctx.lineTo(120 + Math.cos(a - 0.08) * 200, 120 + Math.sin(a - 0.08) * 200); ctx.lineTo(120 + Math.cos(a + 0.08) * 200, 120 + Math.sin(a + 0.08) * 200); ctx.fill(); }
      ctx.fillStyle = '#05070f'; ctx.globalAlpha = 1; ctx.fillRect(0, 230, 240, 90);
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 34; i++) { const k = ((i * 53 % 100) / 100 + seen / (160 + i * 3)) % 1; ctx.globalAlpha = (1 - k) * 0.8; ctx.fillStyle = i % 3 ? beast.col : '#fff'; ctx.fillRect(Math.round((i * 71) % 240 + Math.sin(seen / 40 + i) * 6), Math.round(228 - k * 210), i % 4 ? 1 : 2, 2); }
    ctx.globalAlpha = 1;
    const name = `divine_${beast.id}_${beast.form}_${Math.floor(tick / 22) % 2}`, rise = Math.min(1, seen / 60), y = 214 + (1 - rise) * 30 + bow * 8;
    assets.stand(ctx, name, 156, y, { flip: true, mode: lit ? null : '#101a3a' });   // quay mặt về phía tướng
    if (lit && page === 1 && age < 16) assets.stand(ctx, name, 156, y, { flip: true, mode: 'white', alpha: 1 - age / 16 });
    if (page === BOW && age < 14) { ctx.fillStyle = `rgba(255,255,255,${0.9 - age / 16})`; ctx.fillRect(0, 0, 240, 232); }
    ctx.fillStyle = 'rgba(4,6,14,.6)'; ctx.fillRect(0, 214, 240, 18);
    assets.stand(ctx, `${assets.unitSet(unit, 'battle')}_idle_1`, 36, 224 + Math.round(Math.sin(tick / 20)), { alpha: Math.min(1, seen / 40) });
    if (page > BOW) return this.card(ctx, put, tick);
    put(page < 1 ? '. . .' : beast.name, 120, 10, { align: 'center', bold: true, scale: page < 1 ? 1 : 2, color: '#ffe9a8', shadow: '#5a2412' });
    if (page === BOW) put('QUY PHỤC!', 120, 40, { align: 'center', bold: true, color: beast.col });
    panel(ctx, 6, 234, 228, 62, 'dark');
    const said = page === 2;
    if (said) put(unit.name, 14, 239, { bold: true, color: YELLOW });
    wrap(this.lines[page], 35).forEach((l, i) => { const show = Math.max(0, age * 2 - i * 35); put(l.slice(0, show), 14, (said ? 253 : 240) + i * 13, { color: CREAM }); });
    this.foot(put, tick);
  }
  /** Tấm thẻ cuối: thần thú cho gì và lớn thế nào. */
  card(ctx, put, tick) {
    const { beast } = this;
    put(beast.forms[beast.form], 120, 10, { align: 'center', bold: true, color: YELLOW });
    panel(ctx, 6, 222, 228, 76, 'dark');
    put(`${beast.gain} +${Object.values(beast.p)[0][beast.form]}`, 14, 227, { bold: true, color: beast.col });
    put('THEO SUỐT ĐỜI', 226, 227, { align: 'right', color: GOLD });
    put(beast.art.name, 14, 241, { bold: true, color: '#ffb04a' }); put('×1 MỖI MÀN', 226, 241, { align: 'right', color: CREAM });
    wrap(beast.art.note, 35).forEach((l, i) => put(l, 14, 255 + i * 13, { color: CREAM }));
    this.foot(put, tick);
  }
  foot(put, tick) { if (tick % 60 < 42) put('Z / BẤM: TIẾP', 8, 304, { bold: true, color: YELLOW }); put('[BỎ QUA]', 234, 304, { align: 'right' }); }
}
