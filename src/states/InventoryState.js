// Hành trang và cửa hàng. mode: 'bag' (dùng trong lượt), 'shop' (mua bán), 'view' (chỉ xem).
// Đóng lại trả về { used, committed }.
import { panel, hpBar, Menu, Notice, INK, GOLD, CREAM, DIM, YELLOW } from '../core/UI.js';
import { classOf, itemOf, canWield, equipped, equip, useItem, addItem, whyNotUse } from '../core/Unit.js';
import { sheet } from '../core/Combat.js';
import { ITEMS } from '../data/weapons.js';
import { STAT, ARMS } from '../data/text.js';
import { BAG_SIZE } from '../data/classes.js';
import { PromoteState } from './PromoteState.js';

const LIST_Y = 178, ROW = 22, ROWS = 5;

export class InventoryState {
  constructor(world, unit, mode) {
    Object.assign(this, { world, unit, mode, index: 0, scroll: 0, tab: mode === 'shop' ? 'BUY' : 'BAG', menu: null, busy: false });
    this.result = { used: false, committed: false };
  }
  get rows() {
    if (this.tab === 'BUY') return this.world.chapter.shop.map(id => ({ id, uses: ITEMS[id].maxUses, price: ITEMS[id].price }));
    return this.unit.bag.map(s => ({ ...s, slot: s, price: this.sellPrice(s) }));
  }
  /** Bán lại nửa giá, giảm theo độ bền còn lại. */
  sellPrice(s) { return Math.max(1, Math.floor(itemOf(s).price / 2 * s.uses / itemOf(s).maxUses)); }
  say(text, icon) { return this.engine.open(new Notice(text, { icon })); }

  key(action) {
    const { audio } = this.engine;
    if (this.busy) return;
    if (this.menu) {
      const r = this.menu.key(action);
      if (r === 'move') audio.play('move');
      if (r === 'cancel') { audio.play('cancel'); this.menu = null; }
      if (r === 'off') audio.play('cancel');
      if (r === 'ok') { audio.play('ok'); this.run(this.menu.value); }
      return;
    }
    const n = this.rows.length;
    if ((action === 'up' || action === 'down') && n) {
      this.index = (this.index + (action === 'up' ? -1 : 1) + n) % n;
      this.follow();
      audio.play('move');
    }
    if ((action === 'left' || action === 'right' || action === 'next') && this.mode === 'shop') {
      this.tab = this.tab === 'BUY' ? 'SELL' : 'BUY';
      this.index = this.scroll = 0;
      audio.play('move');
    }
    if (action === 'ok' && n) {
      audio.play('ok');
      const { slot } = this.rows[this.index];   // bấm vào vũ khí là trang bị luôn; bấm lần nữa mới mở menu
      if (this.mode === 'bag' && slot && canWield(this.unit, itemOf(slot)) && equipped(this.unit) !== slot) return this.run('equip');
      this.openMenu();
    }
    if (action === 'cancel') { audio.play('cancel'); this.engine.close(this, this.result); }
  }
  follow() { this.scroll = Math.max(Math.min(this.scroll, this.index), this.index - ROWS + 1); }
  rowAt(x, y) {
    const i = Math.floor((y - LIST_Y) / ROW);
    return x > 4 && x < 236 && i >= 0 && i < ROWS && i + this.scroll < this.rows.length ? i + this.scroll : -1;
  }
  move(x, y) {
    if (this.busy) return;
    if (this.menu) { const i = this.menu.hit(x, y); if (i >= 0) this.menu.index = i; return; }
    const i = this.rowAt(x, y);
    if (i >= 0) this.index = i;
  }
  click(x, y) {
    if (this.busy) return;
    if (this.menu) {
      const i = this.menu.hit(x, y);
      if (i < 0) return this.key('cancel');
      this.menu.index = i;
      return this.key('ok');
    }
    if (y > 298) return this.key(x > 120 ? 'cancel' : 'ok');
    if (this.mode === 'shop' && y > 152 && y < LIST_Y) return this.key('next');
    const i = this.rowAt(x, y);
    if (i >= 0) { this.index = i; this.key('ok'); }
  }
  openMenu() {
    const row = this.rows[this.index], item = ITEMS[row.id], u = this.unit;
    let items;
    if (this.tab === 'BUY') items = [{ label: 'MUA', value: 'buy', off: this.world.state.gold < row.price }];
    else if (this.tab === 'SELL') items = [{ label: 'BÁN', value: 'sell' }];
    else if (this.mode === 'view') items = [];
    else items = [
      { label: 'TRANG BỊ', value: 'equip', off: !canWield(u, item) || equipped(u) === row.slot },
      { label: 'DÙNG', value: 'use', off: !!whyNotUse(u, row.slot) },
      { label: 'VỨT BỎ', value: 'drop' },
    ];
    if (!items.length) return this.describe(row);
    items.push({ label: 'CHI TIẾT', value: 'info' }, { label: 'ĐÓNG', value: 'cancel' });
    this.menu = new Menu(this.engine.assets, items, 160, LIST_Y + (this.index - this.scroll) * ROW + 6, { width: 74 });
    this.menu.index = Math.max(0, items.findIndex(i => !i.off));
  }
  async describe(row) {
    const i = ITEMS[row.id], range = i.minRange === i.maxRange ? i.minRange : `${i.minRange}-${i.maxRange}`;
    this.busy = true;
    await this.say(i.type === 'ITEM' ? i.note : `${ARMS[i.type]}. Sức mạnh ${i.might}, trúng ${i.hit}, bạo ${i.crit}, nặng ${i.weight}, tầm ${range}.`, i.icon);
    this.busy = false;
  }
  async run(v) {
    const { audio } = this.engine, u = this.unit, row = this.rows[this.index], item = ITEMS[row.id], { state } = this.world;
    this.menu = null;
    this.busy = true;
    if (v === 'info') await this.describe(row);
    if (v === 'equip') { equip(u, this.index); this.index = 0; }
    if (v === 'drop') { u.bag.splice(this.index, 1); this.result.committed = true; }
    if (v === 'use') {
      const before = JSON.parse(JSON.stringify(u)), r = useItem(u, this.index);
      if (r.ok) {
        if (r.promoted) await this.engine.open(new PromoteState(before, u));
        else { audio.play('heal'); await this.say(r.text, item.icon); }
        this.result.used = true;
        return this.engine.close(this, this.result);
      }
    }
    if (v === 'buy') {
      if (addItem(u, row.id)) { state.gold -= row.price; this.result.committed = true; audio.play('coin'); }
      else await this.say(`Túi chỉ chứa được ${BAG_SIZE} món. Hãy bán bớt trước.`);
    }
    if (v === 'sell') { u.bag.splice(this.index, 1); state.gold += row.price; this.result.committed = true; audio.play('coin'); }
    this.index = Math.max(0, Math.min(this.index, this.rows.length - 1));
    this.follow();
    this.busy = false;
  }

  draw(ctx) {
    const { assets, tick } = this.engine, u = this.unit, s = sheet(u), two = n => String(n).padStart(2, '0');
    const put = (t, x, y, opt) => assets.text(ctx, t, x, y, { bold: true, shadow: INK, ...opt });
    ctx.fillStyle = '#0a1a48';
    ctx.fillRect(0, 0, 240, 320);

    panel(ctx, 2, 2, 236, 22, 'dark');
    put({ bag: 'TÚI ĐỒ', shop: 'CỬA HÀNG', view: 'THÔNG TIN' }[this.mode], 10, 7);
    put(`${this.world.state.gold} G`, 230, 7, { align: 'right', color: GOLD });

    // Nửa trên: chân dung và chỉ số
    panel(ctx, 2, 26, 236, 124, u.team === 'enemy' ? 'red' : 'blue');
    ctx.fillStyle = INK; ctx.fillRect(12, 36, 54, 54);
    ctx.fillStyle = GOLD; ctx.fillRect(13, 37, 52, 52);
    ctx.fillStyle = '#4f86b8'; ctx.fillRect(15, 39, 48, 48);
    if (u.face) assets.draw(ctx, u.face, 15, 39);
    else assets.draw(ctx, `${assets.unitSet(u, 'map')}_idle_0`, 15, 39, { scale: 2 });
    put(u.name, 12, 96);
    put(`Lv${u.level}`, 12, 110, { color: GOLD });
    put(classOf(u).name, 12, 124, { bold: false });

    put(`${STAT.hp}:`, 94, 34, { color: GOLD });
    put(`${two(u.hp)}/${two(u.stats.hp)}`, 152, 34, { align: 'right' });
    hpBar(ctx, 156, 36, 74, 9, u.hp, u.stats.hp);
    const cells = [['atk', s.atk], ['hit', s.hit], ['def', u.stats.def], ['crit', s.crit], ['res', u.stats.res], ['avo', s.avo], ['skl', u.stats.skl], ['spd', u.stats.spd], ['mov', u.stats.mov], ['lck', u.stats.lck]];
    cells.forEach(([k, v], i) => {
      const x = i % 2 ? 168 : 94, y = 50 + Math.floor(i / 2) * 14;
      put(`${STAT[k]}:`, x, y, { color: GOLD });
      put(two(v), x + 58, y, { align: 'right' });
    });
    put('EXP:', 94, 122, { color: GOLD });
    put(two(u.exp), 142, 122, { align: 'right' });
    ctx.fillStyle = INK; ctx.fillRect(156, 125, 74, 6);
    ctx.fillStyle = '#e8b83a'; ctx.fillRect(157, 126, Math.round(72 * u.exp / 100), 4);

    // Nửa dưới: danh sách
    panel(ctx, 2, 152, 236, 22, 'dark');
    if (this.mode === 'shop') {
      put('◄', 14, 157, { color: YELLOW }); put('►', 220, 157, { color: YELLOW });
      put('MUA', 82, 157, { align: 'center', color: this.tab === 'BUY' ? YELLOW : DIM });
      put('BÁN', 158, 157, { align: 'center', color: this.tab === 'SELL' ? YELLOW : DIM });
    } else put('VŨ KHÍ VÀ ĐỒ DÙNG', 120, 157, { align: 'center', color: GOLD });
    panel(ctx, 2, 174, 236, 122);
    const rows = this.rows, eq = equipped(u);
    rows.slice(this.scroll, this.scroll + ROWS).forEach((r, i) => {
      const item = ITEMS[r.id], y = LIST_Y + i * ROW, on = i + this.scroll === this.index;
      const usable = item.type === 'ITEM' || canWield(u, item);
      if (on) { ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fillRect(5, y, 230, ROW - 1); }
      assets.draw(ctx, item.icon, 26, y + 2);
      put(item.name, 46, y + 4, { bold: on, color: usable ? CREAM : DIM });
      put(`${two(r.uses)}/${two(item.maxUses)}`, 162, y + 4, { align: 'right', bold: false });
      if (this.mode === 'shop') put(`${r.price}G`, 230, y + 4, { align: 'right', color: this.tab === 'BUY' && this.world.state.gold < r.price ? '#ff8a7a' : GOLD });
      if (this.tab !== 'BUY' && r.slot === eq) put('CẦM', 172, y + 4, { color: '#a8f07a' });
      if (on) this.drawHand(ctx, 7 + (tick % 40 < 20 ? 0 : 1), y + 5);
    });
    if (!rows.length) put('(trống)', 120, 220, { align: 'center', color: DIM });
    if (this.scroll > 0) put('▲', 226, 175, { color: YELLOW });
    if (this.scroll + ROWS < rows.length) put('▼', 226, 284, { color: YELLOW });

    panel(ctx, 2, 298, 236, 20, 'dark');
    put('[CHỌN]', 10, 302);
    put('[QUAY LẠI]', 230, 302, { align: 'right' });
    this.menu?.draw(ctx);
  }
  /** Bàn tay vàng trỏ sang phải. */
  drawHand(ctx, x, y) {
    ['.kkkk.........', 'kyyyykkkkkkk..', 'kyyyyyyyyyyyk.', 'kyoyyyyyyyyyk.', 'kyyyykkkkkkk..', 'kyoyyyyk......', 'kyyyykk.......', 'koyyyk........', '.kkkk.........'].forEach((row, j) => [...row].forEach((c, i) => {
      if (c === '.') return;
      ctx.fillStyle = { k: INK, y: '#ffd640', o: '#d08a18' }[c];
      ctx.fillRect(x + i, y + j, 1, 1);
    }));
  }
}
