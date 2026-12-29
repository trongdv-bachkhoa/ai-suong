// Chọn hệ cho từng người ở trại, hoặc trước khi bước qua Cổng Thời Đại. Mỗi hệ do một môn phái dạy, đổi bao nhiêu lần cũng được.
import { panel, glyph, INK, GOLD, CREAM, YELLOW, DIM } from '../core/UI.js';
import { titleOf } from '../core/Unit.js';
import { ELEMENTS, ELEMENT_IDS, COMBO } from '../data/elements.js';
import { CLASSES } from '../data/classes.js';
import { SKILLS } from '../data/skills.js';

const SLOT = 33, LIST_Y = 74, ROW = 21, COL = 118;

export class ElementState {
  /** onChange: gọi sau mỗi lần đổi. go: có thì hiện nút vào trận, gọi khi bấm. */
  constructor(world, { onChange, go } = {}) {
    Object.assign(this, { world, onChange, go, age: 0, flash: 0 });
    this.party = world.team('player').filter(u => !u.guest);
    this.pick(this.party[0]);
  }
  async enter() {
    if (this.world.chapter.era) await this.engine.assets.loadEra(this.world.chapter.era);
    this.ready = true;
  }
  pick(u) { this.unit = u; this.index = Math.max(0, ELEMENT_IDS.indexOf(u.element)); }
  get id() { return ELEMENT_IDS[this.index]; }
  key(action) {
    const { audio } = this.engine, step = { left: -1, right: 1, up: -2, down: 2 }[action];
    if (step) { this.index = (this.index + step + 6) % 6; audio.play('move'); }
    if (action === 'next') { this.pick(this.party[(this.party.indexOf(this.unit) + 1) % this.party.length]); audio.play('move'); }
    if (action === 'ok') this.learn();
    if (action === 'cancel') this.leave();
  }
  learn() {
    const { audio } = this.engine;
    if (this.unit.element === this.id) { if (this.go) return this.leave(true); return audio.play('cancel'); }
    this.unit.element = this.id;
    this.flash = 1;
    audio.play('charge');
    this.onChange?.();
  }
  leave(march = false) {
    this.engine.audio.play(march ? 'ok' : 'cancel');
    if (march) return this.go();
    this.engine.close(this);
  }
  at(x, y) {
    const i = Math.floor((x - 3) / COL) + Math.floor((y - LIST_Y) / ROW) * 2;
    return x > 2 && x < 238 && y >= LIST_Y && y < LIST_Y + ROW * 3 ? i : -1;
  }
  click(x, y) {
    if (y < 24) return;
    if (y < 60) { const u = this.party[Math.floor((x - 5) / SLOT)]; if (u) { this.pick(u); this.engine.audio.play('move'); } return; }
    const i = this.at(x, y);
    if (i >= 0) { this.index = i; return this.learn(); }
    if (y > 296) { if (x < 120) this.go ? this.leave(true) : this.learn(); else this.leave(); }
  }
  move() {}
  update() { this.age++; this.flash *= 0.93; }
  draw(ctx) {
    const { assets, tick } = this.engine, u = this.unit, el = ELEMENTS[this.id], own = u.element === this.id;
    const put = (t, x, y, opt) => assets.text(ctx, t, x, y, { bold: true, shadow: INK, ...opt });
    ctx.fillStyle = '#0a1a48'; ctx.fillRect(0, 0, 240, 320);
    if (!this.ready) return;
    panel(ctx, 2, 2, 236, 22, 'dark');
    put('HỆ & MÔN PHÁI', 10, 7);
    put(this.go ? this.world.chapter.name : 'ĐỔI TỰ DO', 230, 7, { align: 'right', color: GOLD, bold: false });
    panel(ctx, 2, 24, 236, 48);
    this.party.forEach((o, i) => {
      const x = 5 + i * SLOT, on = o === u;
      if (on) { ctx.fillStyle = YELLOW; ctx.fillRect(x, 27, 31, 42); ctx.fillStyle = '#2f6fd0'; ctx.fillRect(x + 1, 28, 29, 40); }
      assets.stand(ctx, `${assets.unitSet(o, 'map')}_idle_${on ? Math.floor(tick / 7) % 4 : 0}`, x + 15, 54, {});
      glyph(ctx, o.element, x + 11, 57);
    });
    ELEMENT_IDS.forEach((id, i) => {
      const x = 3 + i % 2 * COL, y = LIST_Y + Math.floor(i / 2) * ROW, on = i === this.index;
      panel(ctx, x, y, COL - 2, ROW - 1, u.element === id ? 'blue' : 'dark');
      if (on) { ctx.fillStyle = YELLOW; for (const r of [[x, y, COL - 2, 1], [x, y + ROW - 2, COL - 2, 1], [x, y, 1, ROW - 1], [x + COL - 3, y, 1, ROW - 1]]) ctx.fillRect(...r); }
      glyph(ctx, id, x + 7, y + 6);
      put(ELEMENTS[id].name, x + 21, y + 4, { color: u.element === id ? YELLOW : CREAM });
    });

    // Người đang chọn đứng giữa vầng sáng của hệ
    panel(ctx, 2, 138, 236, 158, 'dark');
    ctx.save(); ctx.beginPath(); ctx.rect(5, 141, 96, 152); ctx.clip();
    const cx = 53, cy = 232;
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * 6.283 + tick / 140;
      ctx.globalAlpha = 0.16 + this.flash * 0.5; ctx.fillStyle = el.col[0];
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a - 0.12) * 120, cy + Math.sin(a - 0.12) * 120); ctx.lineTo(cx + Math.cos(a + 0.12) * 120, cy + Math.sin(a + 0.12) * 120); ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 16; i++) { const k = (tick / 70 + i * 0.37) % 1; ctx.fillStyle = el.col[i % 2]; ctx.fillRect(Math.round(cx - 40 + (i * 53) % 80), Math.round(284 - k * 120), 1 + i % 2, 1 + i % 2); }
    assets.stand(ctx, `${assets.unitSet(u, 'battle')}_idle_${Math.floor(tick / 20) % 2}`, cx, 284, {});
    if (this.flash > 0.05) assets.stand(ctx, `${assets.unitSet(u, 'battle')}_idle_1`, cx, 284, { mode: el.col[1], alpha: Math.min(1, this.flash) });
    ctx.restore();
    glyph(ctx, this.id, 106, 146, 2);
    put(el.name, 130, 144, { color: el.col[1] });
    put(el.sect, 130, 157, { bold: false, color: GOLD });
    const lines = this.wrapped(el);
    lines.forEach((t, i) => put(t, 104, 174 + i * 13, { bold: false, color: CREAM }));
    if (CLASSES[u.classId].stances && !u.era) {
      const y = 178 + lines.length * 13;
      put('TUYỆT CHIÊU GHÉP', 104, y, { color: GOLD });
      ['SWORD', 'AXE', 'LANCE'].forEach((s, i) => {
        assets.draw(ctx, { SWORD: 'icon_sword_iron_0', AXE: 'icon_axe_iron_0', LANCE: 'icon_lance_iron_0' }[s], 103, y + 12 + i * 13, {});
        put(s === 'SWORD' && this.id === 'frost' ? SKILLS[u.classId].name : COMBO[s][this.id], 121, y + 14 + i * 13, { bold: false, color: '#ffb04a' });
      });
    }
    put(u.name, 10, 144, { color: YELLOW });
    put(titleOf(u), 10, 157, { bold: false });

    panel(ctx, 2, 298, 236, 20, 'dark');
    put(this.go ? '[VÀO TRẬN]' : own ? 'ĐANG THEO' : '[NHẬP MÔN]', 10, 302, { color: this.go ? YELLOW : own ? DIM : CREAM });
    put('Q: ĐỔI NGƯỜI', 120, 302, { align: 'center', bold: false, color: GOLD });
    put('[QUAY LẠI]', 230, 302, { align: 'right' });
  }
  /** Mô tả gọn cho cột hẹp (21 chữ). */
  wrapped(el) {
    const out = [''];
    for (const w of el.lines.join(' ').split(' ')) { const l = out[out.length - 1]; if (l && l.length + 1 + w.length > 22) out.push(w); else out[out.length - 1] = l ? `${l} ${w}` : w; }
    return out;
  }
}
