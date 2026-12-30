// Trứng nở hoặc pet tiến hóa: bóng trắng rung, lóe sáng, hình mới bước ra.
import { panel, INK, GOLD, CREAM, YELLOW } from '../core/UI.js';
import { wrap } from '../core/Assets.js';
import { PETS, stageOf } from '../data/pets.js';
import { beastOf } from '../data/divine.js';
import { FUSIONS } from '../data/fusions.js';

const BURST = 110;
export class EvolveState {
  constructor(pet, { owner, egg = false } = {}) { Object.assign(this, { pet, owner, egg, info: PETS[pet.id], stage: stageOf(pet), age: 0 }); }
  enter() { this.engine.rush = 1; this.engine.audio.play('rise'); }
  update() {
    this.age++;
    if (this.age === BURST) { this.engine.audio.play('win'); this.engine.punch(0, 16, 3); }
  }
  key(action) { if (action !== 'ok' && action !== 'cancel') return; if (this.age < BURST) this.age = BURST - 1; else if (this.age > BURST + 25) this.engine.close(this); }
  click() { this.key('ok'); }
  draw(ctx) {
    const { assets, tick } = this.engine, { age, info, pet, stage, egg } = this, X = 120, Y = 176, done = age >= BURST;
    const put = (t, x, y, opt) => assets.text(ctx, t, x, y, { shadow: INK, ...opt });
    ctx.fillStyle = '#070a18'; ctx.fillRect(0, 0, 240, 320);
    ctx.fillStyle = info.col;
    for (let i = 0; i < 14; i++) {   // tia sáng quay quanh
      const a = i / 14 * 6.283 + tick / 90, r = done ? 190 : 40 + age * 0.7, w = 0.07;
      ctx.globalAlpha = done ? 0.16 : 0.05 + age / BURST * 0.12;
      ctx.beginPath(); ctx.moveTo(X, Y - 36); ctx.lineTo(X + Math.cos(a - w) * r, Y - 36 + Math.sin(a - w) * r); ctx.lineTo(X + Math.cos(a + w) * r, Y - 36 + Math.sin(a + w) * r); ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 26; i++) { const p = ((i * 37 % 100) / 100 + age / 120) % 1; ctx.globalAlpha = 1 - p; ctx.fillStyle = i % 3 ? info.col : '#fff'; ctx.fillRect(Math.round(X + Math.sin(i * 2.4) * (50 + i)), Math.round(Y + 6 - p * 120), 2, 2); }
    ctx.globalAlpha = 1;
    const shake = done ? 0 : Math.round(Math.sin(age * 0.9) * age / 40), name = n => `pet_${pet.id}_${n}_idle_${Math.floor(tick / 18) % 2}`;
    if (!done && egg) this.drawEgg(ctx, X + shake, Y);
    else if (!done) {
      const swap = age > 50 && Math.floor(age / Math.max(3, 14 - age / 10)) % 2;
      this.body(ctx, name(swap ? stage : stage - 1), swap, X + shake, Y, age > 40 ? 'white' : null);
    } else this.body(ctx, name(stage), true, X, Y, null);
    if (done && age < BURST + 18) { ctx.fillStyle = `rgba(255,255,255,${1 - (age - BURST) / 18})`; ctx.fillRect(0, 0, 240, 320); }
    put(egg ? (done ? 'BẠN MỚI!' : 'CÓ GÌ ĐÓ CỰA QUẬY...') : done ? 'TIẾN HÓA!' : `${this.kind} ĐANG BIẾN ĐỔI...`, 120, 14, { align: 'center', bold: true, scale: done ? 2 : 1, color: '#ffe9a8', shadow: '#5a2412' });
    if (done) this.card(ctx, put, tick);
  }
  get kind() { return 'PET'; }
  body(ctx, name, fresh, x, y, mode) { this.engine.assets.draw(ctx, name, x - 104, y - 144, { scale: 2, mode }); }
  card(ctx, put, tick) {
    const { info, stage, egg } = this;
    panel(ctx, 6, 196, 228, 102, 'dark');
    put(info.forms[stage - 1], 14, 202, { bold: true, color: YELLOW });
    put(`BẬC ${stage}/3`, 226, 202, { bold: true, align: 'right', color: GOLD });
    wrap(egg ? info.tale : info.note, 35).forEach((l, i) => put(l, 14, 220 + i * 14, { color: CREAM }));
    if (egg && this.owner) put(`Theo ${this.owner.name}. Đổi chủ ở mục PET.`, 14, 278, { color: info.col });
    if (!egg) put(this.owner ? `${this.owner.name} được cộng thêm sức.` : 'Giao cho ai đó để cùng ra trận nhé.', 14, 278, { color: info.col });
    if (tick % 60 < 42) put('Z / BẤM', 232, 304, { align: 'right', color: YELLOW });
  }
  drawEgg(ctx, x, y) {
    const { info, age } = this;
    for (let j = 0; j < 46; j++) {   // quả trứng xếp bằng từng hàng điểm
      const k = j / 45, w = Math.round(Math.sqrt(Math.max(0, 1 - ((k - 0.58) / (k < 0.58 ? 0.58 : 0.42)) ** 2)) * 17);
      if (!w) continue;
      const Y = y - 46 + j;
      ctx.fillStyle = INK; ctx.fillRect(x - w - 1, Y, w * 2 + 2, 1);
      ctx.fillStyle = '#fff4dc'; ctx.fillRect(x - w, Y, w * 2, 1);
      ctx.fillStyle = '#e2cfae'; ctx.fillRect(x + Math.round(w * 0.45), Y, Math.round(w * 0.55), 1);
      if (Math.sin(j * 0.55) > 0.72) { ctx.fillStyle = info.col; ctx.fillRect(x - w, Y, w * 2, 1); }
    }
    ctx.fillStyle = INK;
    if (age > 40) for (let i = 0; i < Math.min(12, (age - 40) / 5); i++) ctx.fillRect(x - 14 + i * 2, y - 26 + (i % 4 < 2 ? i % 4 * 3 : 6 - i % 4 * 2), 2, 2);   // vết nứt
  }
}
/** Thần thú của ba tướng Phần 2 lớn lên sau một màn: cùng sân khấu, hình khác và lời khác. was: số thứ tự hình cũ. */
export class BeastGrowState extends EvolveState {
  constructor(unit, was) {
    const beast = beastOf(unit);
    super({ id: 'fox', exp: 0 }, { owner: unit });
    Object.assign(this, { info: beast, beast, was: was - 1 });
  }
  get kind() { return 'THẦN THÚ'; }
  body(ctx, _, fresh, x, y, mode) { this.engine.assets.stand(ctx, `divine_${this.beast.id}_${fresh ? this.beast.form : this.was}_${Math.floor(this.engine.tick / 22) % 2}`, x, y + 8, { mode }); }
  card(ctx, put, tick) {
    const { beast, owner } = this;
    panel(ctx, 6, 196, 228, 102, 'dark');
    put(beast.forms[beast.form], 14, 202, { bold: true, color: YELLOW });
    put(`HÌNH ${beast.form + 1}/5`, 226, 202, { bold: true, align: 'right', color: GOLD });
    put(`${beast.gain} +${Object.values(beast.p)[0][beast.form]}`, 14, 218, { bold: true, color: beast.col });
    put(beast.art.name, 14, 234, { bold: true, color: '#ffb04a' }); put('mạnh thêm', 226, 234, { align: 'right', color: CREAM });
    wrap(`Hợp thể với ${owner.name} giờ thành ${FUSIONS[beast.id].forms[beast.form]}.`, 35).forEach((l, i) => put(l, 14, 252 + i * 14, { color: CREAM }));
    if (tick % 60 < 42) put('Z / BẤM', 232, 304, { align: 'right', color: YELLOW });
  }
}
