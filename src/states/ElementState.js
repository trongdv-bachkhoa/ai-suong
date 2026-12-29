// Chọn hệ và môn phái cho từng người ở trại, hoặc trước khi bước qua Cổng Thời Đại. Hai trang, đổi bao nhiêu lần cũng được.
import { panel, glyph, Menu, Notice, INK, GOLD, CREAM, YELLOW, DIM } from '../core/UI.js';
import { titleOf, rankIn, duoOf } from '../core/Unit.js';
import { wrap } from '../core/Assets.js';
import { SECTS, SECT_IDS, SECRET_AT, RANKS, TASK_STEPS } from '../data/sects.js';
import { ELEMENTS, ELEMENT_IDS, COMBO } from '../data/elements.js';
import { CLASSES } from '../data/classes.js';
import { SKILLS } from '../data/skills.js';

const SLOT = 33, LIST_Y = 74, ROW = 21, COL = 118;
const SROW = 14, SCOL = 79;   // lưới 18 phái: 3 cột x 6 hàng

export class ElementState {
  /** onChange: gọi sau mỗi lần đổi. go: có thì hiện nút vào trận, gọi khi bấm. */
  constructor(world, { onChange, go, tab = 'element' } = {}) {
    Object.assign(this, { world, onChange, go, tab, age: 0, flash: 0, menu: null });
    this.party = world.team('player').filter(u => !u.guest);
    this.pick(this.party[0]);
  }
  async enter() {
    if (this.world.chapter.era) await this.engine.assets.loadEra(this.world.chapter.era);
    this.ready = true;
  }
  get ids() { return this.tab === 'sect' ? SECT_IDS : ELEMENT_IDS; }
  get cols() { return this.tab === 'sect' ? 3 : 2; }
  pick(u) { this.unit = u; this.index = Math.max(0, this.ids.indexOf(this.tab === 'sect' ? u.sect : u.element)); }
  show(tab) { if (this.tab === tab) return; this.tab = tab; this.pick(this.unit); this.engine.audio.play('move'); }
  get id() { return this.ids[this.index]; }
  /** Bí truyền phải học được trong truyện rồi mới theo được. */
  open(id) { return !SECRET_AT[id] || this.world.state.sects.includes(id); }
  /** Phái phụ mở từ phần Thống Nhất. */
  get twin() { return (this.world.chapter.era || 1) > 1; }
  key(action) {
    const { audio } = this.engine, n = this.ids.length, step = { left: -1, right: 1, up: -this.cols, down: this.cols }[action];
    if (this.menu) {
      const r = this.menu.key(action);
      if (r === 'move') audio.play('move');
      if (r === 'cancel') { audio.play('cancel'); this.menu = null; }
      if (r === 'ok') { const v = this.menu.value; this.menu = null; this.join(v); }
      return;
    }
    if (step) {   // đi quá mép trên hoặc dưới là lật trang
      const to = this.index + step;
      if (Math.abs(step) > 1 && (to < 0 || to >= n)) return this.show(this.tab === 'sect' ? 'element' : 'sect');
      this.index = (to + n) % n; audio.play('move');
    }
    if (action === 'next') { this.pick(this.party[(this.party.indexOf(this.unit) + 1) % this.party.length]); audio.play('move'); }
    if (action === 'ok') this.learn();
    if (action === 'cancel') this.leave();
  }
  learn() {
    const { audio } = this.engine;
    if (this.tab === 'sect') return this.enroll();
    if (this.unit.element === this.id) { if (this.go) return this.leave(true); return audio.play('cancel'); }
    this.unit.element = this.id;
    this.flash = 1;
    audio.play('charge');
    this.onChange?.();
  }
  enroll() {
    const { id, unit: u } = this, { audio, assets } = this.engine;
    if (!this.open(id) || u.sect === id && !this.twin) return audio.play('cancel');
    if (!this.twin) return this.join('sect');
    audio.play('ok');
    this.menu = new Menu(assets, [{ label: 'PHÁI CHÍNH', value: 'sect', off: u.sect === id }, { label: 'PHÁI PHỤ', value: 'sect2', off: u.sect === id || u.sect2 === id }], 118, 250, { width: 100 });
    this.menu.index = u.sect === id ? 1 : 0;
  }
  async join(slot) {
    const { id, unit: u } = this, first = !u.lore || !(id in u.lore), other = slot === 'sect' ? 'sect2' : 'sect';
    if (u[slot] === id || u.sect === id) return this.engine.audio.play('cancel');
    if (u[other] === id) u[other] = other === 'sect2' ? null : u[other];
    u[slot] = id;
    this.flash = 1;
    this.engine.audio.play('charge');
    if (slot === 'sect' && first) { (u.lore ||= {})[id] = 0; }
    this.onChange?.();
    const duo = duoOf(u);
    if (duo) await this.engine.open(new Notice(`Mở hợp kích ${duo.name}! ${duo.note}.`, { life: 320 }));
    else if (first && slot === 'sect') await this.engine.open(new Notice(`${SECTS[id].name}: "${SECTS[id].greet}"`, { life: 320 }));
  }
  leave(march = false) {
    this.engine.audio.play(march ? 'ok' : 'cancel');
    if (march) return this.go();
    this.engine.close(this);
  }
  at(x, y) {
    if (this.tab === 'sect') { const i = Math.floor((x - 2) / SCOL) + Math.floor((y - LIST_Y) / SROW) * 3; return x > 1 && x < 239 && y >= LIST_Y && y < LIST_Y + SROW * 6 ? i : -1; }
    const i = Math.floor((x - 3) / COL) + Math.floor((y - LIST_Y) / ROW) * 2;
    return x > 2 && x < 238 && y >= LIST_Y && y < LIST_Y + ROW * 3 ? i : -1;
  }
  click(x, y) {
    if (this.menu) { const i = this.menu.hit(x, y); if (i < 0) { this.menu = null; return; } this.menu.index = i; return this.key('ok'); }
    if (y < 24) return this.show(x < 84 ? 'element' : 'sect');
    if (y < 60) { const u = this.party[Math.floor((x - 5) / SLOT)]; if (u) { this.pick(u); this.engine.audio.play('move'); } return; }
    const i = this.at(x, y);
    if (i >= 0) { const again = this.index === i; this.index = i; if (this.tab === 'sect' && !again) return this.engine.audio.play('move'); return this.learn(); }
    if (y > 296) { if (x < 120) this.go ? this.leave(true) : this.learn(); else this.leave(); }
  }
  move() {}
  update() { this.age++; this.flash *= 0.93; }
  draw(ctx) {
    const { assets, tick } = this.engine, u = this.unit, sect = this.tab === 'sect', el = sect ? { name: SECTS[this.id].name, col: [SECTS[this.id].col, '#ffffff'], lines: SECTS[this.id].lines } : ELEMENTS[this.id], own = (sect ? u.sect : u.element) === this.id;
    const put = (t, x, y, opt) => assets.text(ctx, t, x, y, { bold: true, shadow: INK, ...opt });
    ctx.fillStyle = '#0a1a48'; ctx.fillRect(0, 0, 240, 320);
    if (!this.ready) return;
    panel(ctx, 2, 2, 236, 22, 'dark');
    for (const [t, id, x, w] of [['HỆ', 'element', 5, 78], ['MÔN PHÁI', 'sect', 85, 90]]) { if (this.tab === id) { ctx.fillStyle = '#2f6fd0'; ctx.fillRect(x, 5, w, 16); } put(t, x + w / 2, 7, { align: 'center', color: this.tab === id ? YELLOW : DIM }); }
    put(this.go ? 'CỔNG' : 'TỰ DO', 230, 7, { align: 'right', color: GOLD, bold: false });
    panel(ctx, 2, 24, 236, 48);
    this.party.forEach((o, i) => {
      const x = 5 + i * SLOT, on = o === u;
      if (on) { ctx.fillStyle = YELLOW; ctx.fillRect(x, 27, 31, 42); ctx.fillStyle = '#2f6fd0'; ctx.fillRect(x + 1, 28, 29, 40); }
      assets.stand(ctx, `${assets.unitSet(o, 'map')}_idle_${on ? Math.floor(tick / 7) % 4 : 0}`, x + 15, 54, {});
      glyph(ctx, o.element, x + 11, 57);
    });
    if (sect) this.drawSects(ctx, put); else ELEMENT_IDS.forEach((id, i) => {
      const x = 3 + i % 2 * COL, y = LIST_Y + Math.floor(i / 2) * ROW, on = i === this.index;
      panel(ctx, x, y, COL - 2, ROW - 1, u.element === id ? 'blue' : 'dark');
      if (on) { ctx.fillStyle = YELLOW; for (const r of [[x, y, COL - 2, 1], [x, y + ROW - 2, COL - 2, 1], [x, y, 1, ROW - 1], [x + COL - 3, y, 1, ROW - 1]]) ctx.fillRect(...r); }
      glyph(ctx, id, x + 7, y + 6);
      put(ELEMENTS[id].name, x + 21, y + 4, { color: u.element === id ? YELLOW : CREAM });
    });

    // Người đang chọn đứng giữa vầng sáng của hệ
    const top = sect ? 158 : 138;
    panel(ctx, 2, top, 236, 296 - top, 'dark');
    ctx.save(); ctx.beginPath(); ctx.rect(5, top + 3, 96, 290 - top); ctx.clip();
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
    put(u.name, 10, top + 6, { color: YELLOW });
    put(titleOf(u), 10, top + 19, { bold: false });
    if (sect) { this.drawLore(ctx, put); if (this.menu) this.menu.draw(ctx); return; }
    glyph(ctx, this.id, 106, 146, 2);
    put(el.name, 130, 151, { color: el.col[1] });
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
    this.footer(ctx, put, own);
  }
  footer(ctx, put, own) {
    panel(ctx, 2, 298, 236, 20, 'dark');
    put(this.go ? '[VÀO TRẬN]' : own ? 'ĐANG THEO' : this.tab === 'sect' ? '[NHẬP MÔN]' : '[ĐỔI HỆ]', 10, 302, { color: this.go ? YELLOW : own ? DIM : CREAM });
    put('Q: ĐỔI NGƯỜI', 120, 302, { align: 'center', bold: false, color: GOLD });
    put('[QUAY LẠI]', 230, 302, { align: 'right' });
  }
  drawSects(ctx, put) {
    const u = this.unit;
    SECT_IDS.forEach((id, i) => {
      const x = 2 + i % 3 * SCOL, y = LIST_Y + Math.floor(i / 3) * SROW, on = i === this.index, open = this.open(id);
      ctx.fillStyle = on ? YELLOW : INK; ctx.fillRect(x, y, SCOL - 1, SROW - 1);
      ctx.fillStyle = u.sect === id ? '#2f6fd0' : u.sect2 === id ? '#24508c' : SECRET_AT[id] ? '#2a1a40' : '#141c3c'; ctx.fillRect(x + 1, y + 1, SCOL - 3, SROW - 3);
      ctx.fillStyle = open ? SECTS[id].col : '#4a4460'; ctx.fillRect(x + 3, y + 4, 4, 5);
      put(open ? SECTS[id].name : '???', x + 10, y + 1, { bold: u.sect === id, color: u.sect === id ? YELLOW : open ? CREAM : DIM });
    });
  }
  drawLore(ctx, put) {
    const u = this.unit, { id } = this, s = SECTS[id], open = this.open(id), r = rankIn(u, id), done = u.lore?.[id] || 0;
    const era = this.world.chapter.era || 1, soft = { bold: false, color: CREAM };
    this.footer(ctx, put, u.sect === id && !this.twin);
    put(open ? s.name : 'BÍ TRUYỀN', 104, 164, { color: s.col });
    if (!open) { wrap(`Phải học được trong truyện, ở màn ${SECRET_AT[id].slice(7)}.`, 21).forEach((l, i) => put(l, 104, 182 + i * 13, soft)); return; }
    put(u.sect === id ? RANKS[r - 1] : u.sect2 === id ? 'PHÁI PHỤ' : `Khí: ${s.arms[era - 1]}`, 104, 177, { bold: false, color: GOLD });
    const lines = wrap(s.lines.join(' '), 21);
    lines.forEach((l, i) => put(l, 104, 192 + i * 13, soft));
    const y = 198 + lines.length * 13, next = TASK_STEPS.find(n => done < n);
    put('NHIỆM VỤ', 104, y, { color: GOLD });
    wrap(`${s.task}: ${next ? `${done}/${next}` : 'XONG'}`, 21).forEach((l, i) => put(l, 104, y + 13 + i * 13, soft));
  }
  /** Mô tả gọn cho cột hẹp (21 chữ). */
  wrapped(el) {
    const out = [''];
    for (const w of el.lines.join(' ').split(' ')) { const l = out[out.length - 1]; if (l && l.length + 1 + w.length > 22) out.push(w); else out[out.length - 1] = l ? `${l} ${w}` : w; }
    return out;
  }
}
