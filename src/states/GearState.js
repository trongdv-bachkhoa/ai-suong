// Trang bị ở trại: chọn người, chọn ô mũ, giáp, nhẫn rồi mặc. Kèm màn khoe món vừa rơi từ khổng lồ (LootState).
import { slotOf, panel, INK, GOLD, CREAM, YELLOW, DIM } from '../core/UI.js';
import { wrap } from '../core/Assets.js';
import { GEARS, GEAR_SLOTS, SLOT_NAMES, SETS, SHOP_GEAR, PLAIN_PAL, GEAR_TEXT, GEAR_IDS, gearSum, setOf, fullSet } from '../data/gear.js';
import { putOn, buyGear, dressUp, stockOf } from '../core/Gear.js';

// Hình 16x16: 1 viền, 2 thân, 3 sáng, 4 ngọc
const ART = {
  helm: ['................', '......1111......', '....11233211....', '...1233322221...', '..123332222221..', '..123322222221..', '.12333222222221.', '.12332222222221.', '.12444444444421.', '.12211111111221.', '.1221......1221.', '.1221.1441.1221.', '.12221.11.12221.', '..122211112221..', '...1111..1111...', '................'],
  armor: ['................', '..111......111..', '.12331111113321.', '.12332233223321.', '.12222333322221.', '.11222333322211.', '...1222442221...', '...1224444221...', '...1222442221...', '...1322222231...', '...1233333321...', '...1222222221...', '..122322223221..', '..122322223221..', '..111111111111..', '................'],
  ring: ['................', '......1111......', '.....144441.....', '....14433441....', '....14434441....', '.....144441.....', '....11444411....', '...1233113321...', '..1231....1321..', '..122......221..', '..122......221..', '..1221....1221..', '...1222112221...', '....12233221....', '.....111111.....', '................'],
};
const cache = new Map();
/** Biểu tượng của một món, tô theo màu của bộ. */
export function gearIcon(ctx, id, x, y, scale = 1) {
  if (!cache.has(id)) {
    const g = GEARS[id], pal = g.set ? SETS[g.set].pal : PLAIN_PAL[id], cv = document.createElement('canvas'), c = cv.getContext('2d');
    cv.width = cv.height = 16;
    ART[g.slot].forEach((row, j) => [...row].forEach((k, i) => { if (k > '0') { c.fillStyle = pal[k - 1]; c.fillRect(i, j, 1, 1); } }));
    cache.set(id, cv);
  }
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(cache.get(id), Math.round(x), Math.round(y), 16 * scale, 16 * scale);
}
export const gearText = p => Object.entries(p).map(([k, v]) => `${GEAR_TEXT[k]} +${v}`).join(', ');
const LIST = 201, ROW = 18, ROWS = 5;

export class GearState {
  constructor(world, save) { Object.assign(this, { world, save, who: 0, slot: 0, at: 0, scroll: 0, word: '' }); this.party = world.team('player').filter(u => !u.guest); delete world.state.fresh_gear; }
  get unit() { return this.party[this.who]; }
  /** Món trong rương hợp ô đang chọn, hàng của trại, rồi dòng tháo ra. */
  get rows() {
    const slot = GEAR_SLOTS[this.slot], own = GEAR_IDS.filter(id => GEARS[id].slot === slot && stockOf(this.world, id)).reverse();
    return [...(this.unit.gear?.[slot] ? [{ off: true }] : []), ...own.map(id => ({ id, n: stockOf(this.world, id) })), ...SHOP_GEAR.filter(id => GEARS[id].slot === slot).map(id => ({ id, price: GEARS[id].price }))];
  }
  reset() { this.at = this.scroll = 0; this.word = ''; this.engine.audio.play('move'); }
  key(a) {
    const { audio } = this.engine, n = this.rows.length;
    if (a === 'cancel') { audio.play('cancel'); return this.engine.close(this); }
    if (a === 'up' || a === 'down') { this.at = (this.at + (a === 'up' ? -1 : 1) + n) % n; this.scroll = Math.max(Math.min(this.scroll, this.at), this.at - ROWS + 1); this.word = ''; audio.play('move'); }
    if (a === 'next') { this.who = (this.who + 1) % this.party.length; this.reset(); }
    if (a === 'left' || a === 'right') {   // qua hết ba ô thì sang người kế
      this.slot += a === 'left' ? -1 : 1;
      if (this.slot < 0 || this.slot > 2) { this.who = (this.who + (this.slot < 0 ? -1 : 1) + this.party.length) % this.party.length; this.slot = this.slot < 0 ? 2 : 0; }
      this.reset();
    }
    if (a === 'ok') this.press();
  }
  press() {
    const { audio } = this.engine, { world, unit: u } = this, row = this.rows[this.at], slot = GEAR_SLOTS[this.slot], had = !!fullSet(u);
    if (!row) return;
    if (row.price && !buyGear(world, row.id)) { this.word = 'Không đủ vàng.'; return audio.play('cancel'); }
    putOn(world, u, slot, row.off ? null : row.id);
    this.done(row.off ? `${u.name} tháo ${SLOT_NAMES[slot]} ra, cất vào rương.` : `${u.name} ${row.price ? 'mua và ' : ''}mặc ${GEARS[row.id].name}.`, had);
  }
  auto() {
    const had = !!fullSet(this.unit);
    if (!dressUp(this.world, this.unit)) { this.word = `${this.unit.name} đang mặc đồ tốt nhất đội có rồi.`; return this.engine.audio.play('cancel'); }
    this.done(`${this.unit.name} đã mặc đồ tốt nhất trong rương.`, had);
  }
  done(word, had) {
    const set = fullSet(this.unit);
    this.word = set && !had ? `ĐỦ ${set.name}! ${set.note}` : word;
    this.engine.audio.play(set && !had ? 'level' : 'ok');
    if (set && !had) { this.born = this.engine.tick; this.engine.punch(0, 20, 4); }
    this.at = Math.min(this.at, this.rows.length - 1); this.scroll = Math.max(0, Math.min(this.scroll, this.rows.length - ROWS));
    this.save();
  }
  click(x, y) {
    if (y >= 296) return x < 80 ? this.auto() : this.key(x < 160 ? 'ok' : 'cancel');
    if (y > 23 && y < 57) { const i = Math.floor((x - 8) / slotOf(this.party.length)); if (this.party[i] && i !== this.who) { this.who = i; this.reset(); } return; }
    if (y >= 58 && y < 152 && x >= 100) { const i = Math.min(2, Math.floor((y - 58) / 31)); if (i !== this.slot) { this.slot = i; this.reset(); } return; }
    const i = Math.floor((y - LIST) / ROW) + this.scroll;
    if (y >= LIST && i < this.rows.length) { if (i === this.at) this.press(); else { this.at = i; this.word = ''; this.engine.audio.play('move'); } }
  }
  update() {}
  draw(ctx) {
    const { assets, tick } = this.engine, { world, unit: u } = this, put = (t, x, y, o) => assets.text(ctx, t, x, y, { shadow: INK, ...o }), full = fullSet(u), set = setOf(u), rows = this.rows;
    ctx.fillStyle = '#0a1a48'; ctx.fillRect(0, 0, 240, 320);
    panel(ctx, 2, 2, 236, 20, 'dark'); put('TRANG BỊ', 10, 6, { bold: true }); put(`${world.state.gold} G`, 230, 6, { align: 'right', bold: true, color: GOLD });
    panel(ctx, 2, 24, 236, 33);
    this.party.forEach((o, i) => { const x = 8 + i * slotOf(this.party.length), w = slotOf(this.party.length) - 2, on = i === this.who, s = fullSet(o); if (on) { ctx.fillStyle = YELLOW; ctx.fillRect(x, 27, w, 27); ctx.fillStyle = '#2f6fd0'; ctx.fillRect(x + 1, 28, w - 2, 25); } assets.stand(ctx, `${assets.unitSet(o, 'map')}_idle_${on ? Math.floor(tick / 7) % 4 : 0}`, x + w / 2, 53, {}); if (s) { ctx.fillStyle = INK; ctx.fillRect(x + w - 8, 28, 7, 7); ctx.fillStyle = s.col; ctx.fillRect(x + w - 7, 29, 5, 5); } });
    panel(ctx, 2, 58, 97, 93, 'dark');
    ctx.save(); ctx.beginPath(); ctx.rect(4, 60, 93, 89); ctx.clip();
    if (full) for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + tick / 90; ctx.globalAlpha = 0.16; ctx.fillStyle = full.col; ctx.beginPath(); ctx.moveTo(50, 104); ctx.lineTo(50 + Math.cos(a - 0.1) * 90, 104 + Math.sin(a - 0.1) * 90); ctx.lineTo(50 + Math.cos(a + 0.1) * 90, 104 + Math.sin(a + 0.1) * 90); ctx.fill(); }
    ctx.globalAlpha = 1; ctx.fillStyle = '#22305c'; ctx.fillRect(4, 138, 93, 12);
    const name = `${assets.unitSet(u, 'battle')}_idle_${Math.floor(tick / 18) % 2}`, shine = this.born && tick - this.born < 50 ? 1 - (tick - this.born) / 50 : 0;
    const f = assets.manifest.sprites[name], z = 0.72, px = 50 - (f.fw || f.w) * z / 2, py = 146 - (f.fh || f.h) * z;
    assets.draw(ctx, name, px, py, { scale: z }); if (shine) assets.draw(ctx, name, px, py, { scale: z, mode: 'white', alpha: shine });
    if (full) for (let i = 0; i < 16; i++) { const k = (tick / 60 + i * 0.37) % 1; ctx.globalAlpha = 1 - k; ctx.fillStyle = i % 3 ? full.col : '#ffffff'; ctx.fillRect(10 + (i * 53) % 80, Math.round(146 - k * 74), 2, 2); }
    ctx.restore(); ctx.globalAlpha = 1;
    GEAR_SLOTS.forEach((slot, i) => {
      const y = 58 + i * 31, on = i === this.slot, id = u.gear?.[slot], g = GEARS[id];
      panel(ctx, 101, y, 137, 31, on ? 'blue' : 'dark');
      if (on) { ctx.fillStyle = tick % 30 < 18 ? YELLOW : GOLD; ctx.fillRect(103, y + 2, 2, 27); }
      ctx.fillStyle = 'rgba(0,0,20,.45)'; ctx.fillRect(108, y + 5, 21, 21);
      if (g) gearIcon(ctx, id, 110, y + 7);
      put(g ? g.name : SLOT_NAMES[slot], 134, y + 4, { bold: true, color: g ? g.set ? SETS[g.set].col : CREAM : DIM });
      put(g ? gearText(g.p).split(', ')[0] : 'chưa có gì', 134, y + 16, { color: g ? '#a8f07a' : DIM });
    });
    panel(ctx, 2, 152, 236, 46);
    if (this.word) wrap(this.word, 37).slice(0, 3).forEach((l, i, all) => put(l, 9, (all.length > 2 ? 155 : 161) + i * 13, { color: YELLOW }));
    else {
      const sum = gearText(gearSum(u)), s = set && SETS[set.id], row = rows[this.at], g = row?.id && GEARS[row.id], t = g?.set ? SETS[g.set] : s;
      if (t) { const n = t === s ? set.n : 0; put(`${t.name} ${n}/3`, 9, 156, { bold: true, color: t.col }); put(`2 món: ${gearText(t.two).toLowerCase()}`, 130, 156, { color: n >= 2 ? '#a8f07a' : DIM }); wrap(t.note, 37).slice(0, 2).forEach((l, i) => put(l, 9, 169 + i * 13, { color: n >= 3 ? '#a8f07a' : CREAM })); }
      else wrap(sum ? `Đang cộng: ${sum.toLowerCase()}.` : 'Đồ thường mua ở đây. Đồ hiếm rơi từ khổng lồ, gom ba món cùng bộ thì mở sức riêng.', 37).slice(0, 3).forEach((l, i) => put(l, 9, 156 + i * 13, { color: CREAM }));
    }
    panel(ctx, 2, 198, 236, 97, 'dark');
    rows.slice(this.scroll, this.scroll + ROWS).forEach((r, k) => {
      const i = k + this.scroll, y = LIST + k * ROW, on = i === this.at, g = GEARS[r.id];
      if (on) { ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(5, y, 230, ROW); }
      if (r.off) return put('THÁO RA', 32, y + 3, { bold: true, color: on ? YELLOW : CREAM });
      gearIcon(ctx, r.id, 11, y + 1);
      put(g.name, 32, y + 3, { bold: on, color: g.set ? SETS[g.set].col : CREAM });
      put(r.price ? `${r.price} G` : `×${r.n}`, 230, y + 3, { align: 'right', bold: true, color: r.price ? world.state.gold >= r.price ? GOLD : '#ff9a8a' : YELLOW });
      put(gearText(g.p).split(', ')[0], 118, y + 3, { color: '#a8f07a' });
    });
    if (rows.length > ROWS) { const h = 90 * ROWS / rows.length; ctx.fillStyle = '#5a6890'; ctx.fillRect(234, LIST + (90 - h) * this.scroll / (rows.length - ROWS), 2, h); }
    const row = rows[this.at];
    [['TỰ MẶC', '#a8f07a'], [row?.off ? 'THÁO' : row?.price ? 'MUA' : 'MẶC', YELLOW], ['QUAY LẠI', CREAM]].forEach(([t, color], i) => { panel(ctx, 2 + i * 79, 296, 78, 22, i === 1 ? 'blue' : 'dark'); put(t, 41 + i * 79, 301, { align: 'center', bold: true, color }); });
  }
}

/** Khoe món vừa rơi ra: tia sáng, hình lớn, tên bộ. Bấm để đóng. */
export class LootState {
  constructor(id, have = 1) { Object.assign(this, { id, have, age: 0 }); }
  enter() { this.engine.audio.play('win'); this.engine.punch(0, 16, 3); }
  update() { this.age++; }
  key(a) { if (this.age > 25 && (a === 'ok' || a === 'cancel')) { this.engine.audio.play('ok'); this.engine.close(this); } }
  click() { this.key('ok'); }
  draw(ctx) {
    const { assets, tick } = this.engine, g = GEARS[this.id], s = SETS[g.set], put = (t, x, y, o) => assets.text(ctx, t, x, y, { align: 'center', shadow: INK, ...o }), k = Math.min(1, this.age / 22), z = 6 * (1 - (1 - k) ** 3) * (k < 1 ? 1.15 : 1);
    ctx.fillStyle = '#060818'; ctx.fillRect(0, 0, 240, 320);
    ctx.fillStyle = s.col;
    for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283 + tick / 120; ctx.globalAlpha = 0.14 * k; ctx.beginPath(); ctx.moveTo(120, 122); ctx.lineTo(120 + Math.cos(a - 0.09) * 260, 122 + Math.sin(a - 0.09) * 260); ctx.lineTo(120 + Math.cos(a + 0.09) * 260, 122 + Math.sin(a + 0.09) * 260); ctx.fill(); }
    ctx.globalAlpha = 1;
    put('ĐỒ HIẾM!', 120, 22, { scale: 2, bold: true, color: tick % 20 < 10 ? YELLOW : '#ffffff', shadow: 'outline' });
    gearIcon(ctx, this.id, 120 - 8 * z, 122 - 8 * z + Math.round(Math.sin(tick / 16) * 3), z);
    for (let i = 0; i < 26; i++) { const q = (tick / 70 + i * 0.31) % 1; ctx.globalAlpha = 1 - q; ctx.fillStyle = i % 3 ? s.col : '#ffffff'; ctx.fillRect(Math.round(60 + (i * 47) % 120), Math.round(180 - q * 110), 2, 2); }
    ctx.globalAlpha = 1;
    if (k < 1) return;
    panel(ctx, 14, 196, 212, 92, 'dark');
    put(g.name, 120, 202, { bold: true, scale: 1, color: s.col }); put(gearText(g.p), 120, 217, { color: '#a8f07a' });
    put(`${s.name}: đã có ${this.have}/3 món`, 120, 233, { bold: true, color: GOLD });
    wrap(s.note, 33).slice(0, 2).forEach((l, i) => put(l, 120, 249 + i * 13, { color: CREAM }));
    if (tick % 40 < 28) put('BẤM ĐỂ TIẾP', 120, 298, { bold: true, color: DIM });
  }
}
