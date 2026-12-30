// Tình đồng đội ở trại: xem các cặp (mỗi trang mười hai), nghe chuyện riêng bên bếp lửa.
import { panel, heart, Dialog, INK, GOLD, CREAM, YELLOW, DIM } from '../core/UI.js';
import { wrap } from '../core/Assets.js';
import { BONDS, BOND_IDS, BOND_AT, BOND_NAMES, BOND_EDGE } from '../data/bonds.js';
import { UNITS } from '../data/units.js';

const LIST = 172, ROW = 20, PAGE = 12, PINK = '#ff6a9a';
export class BondState {
  /** tale: [mã, bậc], vào là kể luôn chuyện đó rồi đóng. */
  constructor(world, save, tale = null) {
    Object.assign(this, { world, save, tale, scene: null, born: 0 });
    this.ids = BOND_IDS.filter(id => world.knows(id));   // cặp có người chưa gặp thì chưa hiện
    this.at = Math.max(0, this.ids.indexOf(tale?.[0] || world.untold()[0]?.[0] || this.ids.reduce((a, b) => (world.state.bonds[b] > world.state.bonds[a] ? b : a))));
  }
  async enter() { if (this.tale) { await this.tell(...this.tale); this.engine.close(this); } }
  get id() { return this.ids[this.at]; }
  get page() { return Math.floor(this.at / PAGE); }
  get pages() { return Math.ceil(this.ids.length / PAGE); }
  turn() { this.at = (this.page + 1) % this.pages * PAGE; this.engine.audio.play('move'); }
  here(id) { return BONDS[id].pair.every(k => this.world.find(k)); }
  /** Chuyện sẽ kể khi bấm: chuyện mới trước, hết rồi thì nghe lại lần lượt. */
  nextTale() {
    const lv = this.world.bondLv(this.id), told = Math.min(this.world.state.told?.[this.id] || 0, 3);
    if (!lv || !this.here(this.id)) return null;
    return told < lv ? told : ((this.again?.id === this.id ? this.again.i : -1) + 1) % lv;
  }
  async tell(id, i) {
    const { state } = this.world, { engine } = this;
    this.scene = { id, i, us: BONDS[id].pair.map(k => this.world.find(k)) };
    this.again = { id, i };
    this.born = engine.tick;
    engine.audio.play('heal');
    await engine.open(new Dialog(BONDS[id].talks[i], this.world.cast()));
    (state.told = state.told || {})[id] = Math.max(state.told[id] || 0, i + 1);
    this.scene = null;
    this.save();
  }
  key(a) {
    const { audio } = this.engine;
    if (this.scene) return;
    if (a === 'cancel') { audio.play('cancel'); return this.engine.close(this); }
    const d = { left: -1, right: 1, up: -2, down: 2 }[a], n = this.ids.length;
    if (d) { this.at = (this.at + d + n) % n; audio.play('move'); }
    if (a === 'ok') { const i = this.nextTale(); if (i === null) audio.play('miss'); else { audio.play('ok'); this.tell(this.id, i); } }
  }
  click(x, y) {
    if (y >= 296) { if (this.pages < 2) return this.key(x < 120 ? 'ok' : 'cancel'); return x < 80 ? this.key('ok') : x < 160 ? this.turn() : this.key('cancel'); }
    const i = this.page * PAGE + Math.floor((y - LIST) / ROW) * 2 + (x < 120 ? 0 : 1);
    if (y >= LIST && this.ids[i]) { if (i === this.at) this.key('ok'); else { this.at = i; this.engine.audio.play('move'); } }
  }
  update() {}
  draw(ctx) { if (this.scene) this.drawFire(ctx); else this.drawBook(ctx); }
  /** Bếp lửa đêm, hai người đứng hai bên. */
  drawFire(ctx) {
    const { assets, tick } = this.engine, { id, i, us } = this.scene, G = 196, glow = 0.8 + 0.2 * Math.sin(tick / 7);
    for (let y = 0; y < 320; y += 8) { const k = Math.min(1, y / G); ctx.fillStyle = y < G ? `rgb(${8 + 22 * k | 0},${10 + 18 * k | 0},${34 + 26 * k | 0})` : '#1c1a22'; ctx.fillRect(0, y, 240, 8); }
    for (let k = 0; k < 46; k++) { const r = Math.abs(Math.sin(k * 77.7) * 999), x = (r * 13.7) % 240 | 0, y = (r * 7.1) % 120 | 0; ctx.fillStyle = (tick / 20 + k | 0) % 9 ? '#8fa4dc' : '#ffffff'; ctx.fillRect(x, 26 + y, k % 7 ? 1 : 2, k % 7 ? 1 : 2); }
    ctx.fillStyle = '#0c1020';   // lều trại và rặng cây phía xa
    for (let k = 0; k < 16; k++) { const x = k * 17 - 8, h = 22 + (k * 37) % 22; for (let j = 0; j < h; j += 3) ctx.fillRect(x + 8 - j / 4, G - 26 - h + j, j / 2 + 1, 3); }
    ctx.fillRect(0, G - 28, 240, 30);
    ctx.fillStyle = '#2a2434'; for (let j = 0; j < 40; j += 2) { ctx.fillRect(26 - j * 0.6, G - 48 + j, j * 1.2, 2); ctx.fillRect(212 - j * 0.6, G - 48 + j, j * 1.2, 2); }
    for (const [r, a] of [[104, 0.09], [76, 0.13], [48, 0.2]]) { ctx.fillStyle = `rgba(255,150,60,${a * glow})`; for (let y = -r; y <= r; y += 2) { const w = Math.sqrt(r * r - y * y); if (G - 14 + y * 0.62 < 236) ctx.fillRect(120 - w, G - 14 + y * 0.62, w * 2, 2); } }
    us.forEach((u, k) => {
      if (!u) return;
      const x = k ? 194 : 46, name = `${assets.unitSet({ ...u, fused: 0 }, 'battle')}_idle_${Math.floor(tick / 20 + k) % 2}`;
      ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.fillRect(x - 24, G + 2, 48, 5);
      assets.stand(ctx, name, x, G + 6, { flip: !k });
      assets.stand(ctx, name, x, G + 6, { flip: !k, mode: '#ffb060', alpha: 0.1 * glow });
    });
    ctx.fillStyle = '#5a3a20'; ctx.fillRect(106, G + 4, 28, 4); ctx.fillStyle = '#7a5030'; ctx.fillRect(110, G + 1, 20, 4);
    for (let k = 0; k < 60; k++) {   // lửa và tàn lửa
      const r = Math.abs(Math.sin(k * 51.3) * 77) % 1, t = (tick / (18 + r * 18) + r * 5) % 1, far = k > 48, y = G + 2 - t * (far ? 110 : 46), x = 120 + (r - 0.5) * 32 * (1 - t) + Math.sin(tick / 8 + k) * (far ? 8 : 2), w = far ? 1 : Math.max(1, Math.round(9 * (1 - t)));
      ctx.fillStyle = t < 0.3 ? '#fff3b0' : t < 0.6 ? '#ffb03a' : '#ee5a1e'; ctx.fillRect(Math.round(x - w / 2), Math.round(y), w, w + (far ? 0 : 2));
    }
    const k = Math.min(1, (this.engine.tick - this.born) / 30);
    heart(ctx, 116, 92 - Math.round(k * 10 + Math.sin(tick / 16) * 2), PINK);
    panel(ctx, 2, 2, 236, 20, 'dark');
    assets.text(ctx, `${BONDS[id].pair.map(p => UNITS[p].name).join(' & ')}`, 10, 6, { bold: true, color: YELLOW, shadow: INK });
    assets.text(ctx, BOND_NAMES[i + 1], 230, 6, { align: 'right', bold: true, color: PINK, shadow: INK });
  }
  drawBook(ctx) {
    const { assets, tick } = this.engine, { world, id } = this, b = BONDS[id], lv = world.bondLv(id), pts = world.state.bonds[id], cast = world.cast(), news = world.untold(), ok = this.here(id), tale = this.nextTale();
    const put = (t, x, y, opt) => assets.text(ctx, t, x, y, { shadow: INK, ...opt });
    ctx.fillStyle = '#0a1230'; ctx.fillRect(0, 0, 240, 320);
    panel(ctx, 2, 2, 236, 20, 'dark');
    put('TÌNH ĐỒNG ĐỘI', 10, 6, { bold: true }); put(`${this.ids.filter(k => world.bondLv(k)).length}/${this.ids.length}`, 230, 6, { align: 'right', bold: true, color: GOLD });
    panel(ctx, 2, 24, 236, 146);
    b.pair.forEach((k, i) => {
      const x = i ? 180 : 10;
      ctx.fillStyle = lv ? b.col : GOLD; ctx.fillRect(x - 1, 30, 50, 50);
      if (cast[k].face) assets.draw(ctx, cast[k].face, x, 31, { flip: !!i, mode: world.find(k) ? null : 'gray' });
      put(UNITS[k].name, x + 24, 83, { align: 'center', bold: true, color: world.find(k) ? CREAM : DIM });
    });
    put(BOND_NAMES[lv], 120, 31, { align: 'center', bold: true, color: lv ? YELLOW : DIM });
    for (let i = 0; i < 3; i++) heart(ctx, 98 + i * 18, 48 + (i < lv && (tick / 10 + i | 0) % 6 === 0 ? -1 : 0), i < lv ? PINK : '#33405e');
    const from = lv ? BOND_AT[lv - 1] : 0, to = BOND_AT[lv];
    ctx.fillStyle = INK; ctx.fillRect(74, 62, 92, 7); ctx.fillStyle = PINK; ctx.fillRect(75, 63, Math.round(90 * (to ? (pts - from) / (to - from) : 1)), 5);
    put(to ? `${pts}/${to}` : 'ĐẦY', 120, 71, { align: 'center', color: CREAM });
    wrap(b.note, 37).slice(0, 2).forEach((l, i) => put(l, 9, 98 + i * 13, { color: '#cfe0ff' }));
    const e = BOND_EDGE[Math.max(1, lv)], duo = lv > 1;
    put(b.name, 9, 126, { bold: true, color: duo ? '#ffb0c8' : DIM });
    put(duo ? `ĐÁNH ĐÔI ${e.odds}%` : 'mở ở BẠN BÈ', 231, 126, { align: 'right', color: duo ? YELLOW : DIM });
    put(`${lv ? 'Đứng cạnh nhau' : 'Khi MỚI QUEN'}:`, 9, 140, { color: CREAM });
    put([e.dmg ? `CÔNG +${e.dmg}  THỦ +${e.def}  ` : '', `TRÚNG +${e.hit}  NÉ +${e.avo}`].join(''), 9, 153, { color: lv ? '#a8f07a' : DIM });
    this.ids.slice(this.page * PAGE, (this.page + 1) * PAGE).forEach((k, i) => {
      const x = 2 + (i % 2) * 119, y = LIST + (i >> 1) * ROW, on = k === id, n = world.bondLv(k), live = this.here(k);
      panel(ctx, x, y, 117, ROW - 1, on ? 'blue' : 'dark');
      put(BONDS[k].pair.map(p => p === 'young' ? 'A.TRẺ' : UNITS[p].name).join('-'), x + 6, y + 4, { bold: on, color: !live ? DIM : on ? YELLOW : CREAM });
      if (news.some(([t]) => t === k)) put('MỚI', x + 111, y + 4, { align: 'right', bold: true, color: tick % 40 < 26 ? '#ffb04a' : YELLOW });
      else for (let j = 0; j < n; j++) heart(ctx, x + 102 - j * 10, y + 6, live ? PINK : '#6a4a5e', null);
    });
    const label = !ok ? 'ĐANG VẮNG' : tale === null ? 'CHƯA THÂN' : news.some(([t]) => t === id) ? 'NGHE CHUYỆN' : 'NGHE LẠI';
    const more = this.pages > 1, bar = [[label, tale !== null], ...(more ? [[`TRANG ${this.page + 1}/${this.pages}`, true]] : []), ['QUAY LẠI', true]], w = more ? 79 : 119;
    bar.forEach(([t, live], i) => { panel(ctx, 2 + i * w, 296, w - 2, 22, i ? 'dark' : 'blue'); put(t, w / 2 + i * w, 301, { align: 'center', bold: true, color: live ? i ? CREAM : YELLOW : DIM }); });
  }
}
