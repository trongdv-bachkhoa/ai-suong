// Hành trang, cửa hàng và trại quân.
// mode: 'bag' (dùng trong lượt), 'view' (chỉ xem), 'shop' (cửa hàng trong trận), 'camp' (giữa các màn: cả đội, có kho).
// Đóng lại trả về { used, committed }.
import { slotOf, panel, hpBar, Menu, Notice, INK, GOLD, CREAM, DIM, YELLOW } from '../core/UI.js';
import { faceOf, titleOf, itemOf, canWield, equipped, equip, useItem, whyNotUse } from '../core/Unit.js';
import { sheet } from '../core/Combat.js';
import { ITEMS } from '../data/weapons.js';
import { STAT } from '../data/text.js';
import { BAG_SIZE } from '../data/classes.js';
import { PromoteState } from './PromoteState.js';
import { ItemCard, drawCard, drawArm, reachText } from './ItemCard.js';

const LIST_Y = 178, ROW = 22, ROWS = 5;
const TABS = { shop: ['BUY', 'SELL'], camp: ['BUY', 'SELL', 'BAG', 'STASH'] };
const TAB_NAMES = { BUY: 'MUA', SELL: 'BÁN', BAG: 'TÚI', STASH: 'KHO' };
const KINDS = ['SWORD', 'LANCE', 'AXE', 'BOW', 'MAGIC', 'STAFF', 'ITEM'];

export class InventoryState {
  /** onChange: gọi sau mỗi lần mua bán, cất lấy (để lưu). */
  constructor(world, unit, mode, { tab, onChange } = {}) {
    Object.assign(this, { world, unit, mode, onChange, index: 0, scroll: 0, tabs: TABS[mode] || null, menu: null, busy: false });
    this.tab = tab || (this.tabs ? 'BUY' : 'BAG');
    this.party = mode === 'camp' ? world.team('player') : [unit];
    this.result = { used: false, committed: false };
  }
  /** Bùa tăng chỉ số mỗi màn chỉ bán một lá mỗi loại. */
  get goods() { return (this.mode === 'camp' ? this.world.chapter.market : this.world.chapter.shop).filter(id => !(this.world.state.bought || []).includes(id)); }
  get stash() { return this.world.state.stash = this.world.state.stash || []; }
  /** Danh sách đang hiện. Hàng bán xếp món người này dùng được lên trước. */
  get rows() {
    if (this.tab === 'BUY') {
      const rank = id => (ITEMS[id].type === 'ITEM' ? 1 : canWield(this.unit, ITEMS[id]) ? 0 : 2);
      return [...this.goods].sort((a, b) => rank(a) - rank(b) || KINDS.indexOf(ITEMS[a].type) - KINDS.indexOf(ITEMS[b].type)).map(id => ({ id, uses: ITEMS[id].maxUses, price: ITEMS[id].price }));
    }
    return (this.tab === 'STASH' ? this.stash : this.unit.bag).map(s => ({ ...s, slot: s, price: this.sellPrice(s) }));
  }
  /** Bán lại nửa giá, giảm theo độ bền còn lại. */
  sellPrice(s) { return Math.max(1, Math.floor(itemOf(s).price / 2 * s.uses / itemOf(s).maxUses)); }
  say(text, icon) { return this.engine.open(new Notice(text, { icon })); }
  show(tab) { if (this.tab !== tab) { this.tab = tab; this.index = this.scroll = 0; this.engine.audio.play('move'); } }
  pick(u) { if (this.unit !== u) { this.unit = u; this.index = this.scroll = 0; this.engine.audio.play('move'); } }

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
    const step = { left: -1, right: 1 }[action] || (action === 'next' && this.mode === 'shop' ? 1 : 0);
    if (step && this.tabs) this.show(this.tabs[(this.tabs.indexOf(this.tab) + step + this.tabs.length) % this.tabs.length]);
    else if (action === 'next' && this.party.length > 1) this.pick(this.party[(this.party.indexOf(this.unit) + 1) % this.party.length]);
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
    if (this.tabs && y > 152 && y < LIST_Y - 4) return this.show(this.tabs[Math.min(this.tabs.length - 1, Math.floor(x / (240 / this.tabs.length)))]);
    if (this.mode === 'camp' && y > 24 && y < 57) { const u = this.party[Math.floor((x - 8) / slotOf(this.party.length))]; if (u) this.pick(u); return; }
    if (x > 212 && y > 174 && y < 298) {   // mép phải: cuộn từng trang
      const max = Math.max(0, this.rows.length - ROWS), to = y < 190 ? this.scroll - ROWS : y > 282 ? this.scroll + ROWS : null;
      if (to !== null && (y < 190 ? this.scroll > 0 : this.scroll < max)) { this.scroll = Math.max(0, Math.min(max, to)); this.index = this.scroll; return this.engine.audio.play('move'); }
    }
    const i = this.rowAt(x, y);
    if (i >= 0) { this.index = i; this.key('ok'); }
  }
  openMenu() {
    const row = this.rows[this.index], item = itemOf(row), u = this.unit, full = u.bag.length >= BAG_SIZE;
    const wear = [{ label: 'TRANG BỊ', value: 'equip', off: !canWield(u, item) || equipped(u) === row.slot }, { label: 'DÙNG', value: 'use', off: !!whyNotUse(u, row.slot || { id: row.id }) }];
    let items;
    if (this.tab === 'BUY') items = [{ label: full ? 'MUA, CẤT KHO' : 'MUA', value: 'buy', off: this.world.state.gold < row.price }];
    else if (this.tab === 'SELL') items = [{ label: 'BÁN', value: 'sell' }];
    else if (this.tab === 'STASH') items = [{ label: 'LẤY RA', value: 'take', off: full }, { label: 'BÁN', value: 'sell' }];
    else if (this.mode === 'view') return this.describe(row);
    else if (this.mode === 'camp') items = [...wear, { label: 'CẤT KHO', value: 'store' }];
    else items = [...wear, { label: 'VỨT BỎ', value: 'drop' }];
    if (!this.tabs) items.push({ label: 'CHI TIẾT', value: 'info' });
    items.push({ label: 'ĐÓNG', value: 'cancel' });
    this.menu = new Menu(this.engine.assets, items, 160, LIST_Y + (this.index - this.scroll) * ROW + 6, { width: full && this.tab === 'BUY' ? 96 : 74 });
    this.menu.index = Math.max(0, items.findIndex(i => !i.off));
  }
  async describe(row) {
    this.busy = true;
    await this.engine.open(new ItemCard(this.unit, row));
    this.busy = false;
  }
  async run(v) {
    const { audio } = this.engine, u = this.unit, row = this.rows[this.index], item = itemOf(row), { state } = this.world;
    const from = this.tab === 'STASH' ? this.stash : u.bag;
    this.menu = null;
    this.busy = true;
    if (v === 'info') await this.describe(row);
    if (v === 'equip') { equip(u, this.index); this.index = 0; }
    if (v === 'drop') { u.bag.splice(this.index, 1); this.result.committed = true; }
    if (v === 'use') {
      const before = JSON.parse(JSON.stringify(u)), r = useItem(u, this.index);
      if (r.ok) {
        this.onChange?.();
        if (r.promoted) await this.engine.open(new PromoteState(before, u));
        else { audio.play('heal'); await this.say(r.text, item.icon); }
        if (this.mode !== 'camp') {
          this.result.used = true;
          return this.engine.close(this, this.result);
        }
      }
    }
    if (v === 'buy') {
      state.gold -= row.price;
      this.result.committed = true;
      audio.play('coin');
      if (item.use?.stat) { (state.bought = state.bought || []).push(row.id); this.index = Math.min(this.index, Math.max(0, this.rows.length - 1)); }
      if (this.world.give(u, row.id) === 'stash') await this.say(`Túi ${u.name} đã đầy, ${item.name} được cất vào kho.`, item.icon);
    }
    if (v === 'sell') { from.splice(this.index, 1); state.gold += row.price; this.result.committed = true; audio.play('coin'); }
    if (v === 'store') { this.stash.push(...u.bag.splice(this.index, 1)); audio.play('step'); }
    if (v === 'take') { u.bag.push(...this.stash.splice(this.index, 1)); audio.play('step'); }
    if (v !== 'cancel' && v !== 'info') this.onChange?.();
    this.index = Math.max(0, Math.min(this.index, this.rows.length - 1));
    this.follow();
    this.busy = false;
  }

  draw(ctx) {
    const { assets, tick } = this.engine, u = this.unit, two = n => String(n).padStart(2, '0');
    const put = (t, x, y, opt) => assets.text(ctx, t, x, y, { bold: true, shadow: INK, ...opt });
    const rows = this.rows, eq = equipped(u), chosen = rows[this.index], trade = this.tab === 'BUY' || this.tab === 'SELL' || this.tab === 'STASH';
    ctx.fillStyle = '#0a1a48';
    ctx.fillRect(0, 0, 240, 320);

    panel(ctx, 2, 2, 236, 22, 'dark');
    put({ bag: 'TÚI ĐỒ', shop: 'CỬA HÀNG', view: 'THÔNG TIN', camp: 'TRẠI QUÂN' }[this.mode], 10, 7);
    put(`${this.world.state.gold} G`, 230, 7, { align: 'right', color: GOLD });

    if (this.tabs) this.drawTrade(ctx, put, chosen);
    else this.drawSheet(ctx, put, two);

    // Hàng giữa: thẻ chọn, hoặc tóm tắt món đang trỏ
    panel(ctx, 2, 152, 236, 22, 'dark');
    if (this.tabs) {
      const w = 240 / this.tabs.length;
      this.tabs.forEach((t, i) => {
        const on = this.tab === t;
        if (on) { ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(Math.round(i * w) + 5, 155, w - 10, 16); }
        put(TAB_NAMES[t], (i + 0.5) * w, 157, { align: 'center', color: on ? YELLOW : DIM });
      });
    } else if (chosen) {
      const i = itemOf(chosen);
      put(i.type === 'ITEM' ? 'BẤM CHI TIẾT ĐỂ XEM CÔNG DỤNG' : i.type === 'STAFF' ? `HỒI ${i.might}+${STAT.atk}  TẦM ${reachText(i)}` : `MẠNH ${i.might}  ${STAT.hit} ${i.hit}  ${STAT.crit} ${i.crit}  TẦM ${reachText(i)}`, 120, 157, { align: 'center', color: GOLD });
    }

    panel(ctx, 2, 174, 236, 122);
    rows.slice(this.scroll, this.scroll + ROWS).forEach((r, i) => {
      const item = itemOf(r), y = LIST_Y + i * ROW, on = i + this.scroll === this.index;
      const usable = item.type === 'ITEM' || canWield(u, item);
      if (on) { ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fillRect(5, y, 230, ROW - 1); }
      drawArm(ctx, assets, item, 24, y + 2);
      put(item.name, 46, y + 4, { bold: on, color: usable ? item.col || CREAM : DIM });
      put(item.lv ? 'BỀN' : `${two(r.uses)}/${two(item.maxUses)}`, 162, y + 4, { align: 'right', bold: false });
      if (trade) put(`${r.price}G`, 224, y + 4, { align: 'right', color: this.tab === 'BUY' && this.world.state.gold < r.price ? '#ff8a7a' : GOLD });
      else if (item.type !== 'ITEM') put(`TẦM ${reachText(item)}`, 232, y + 4, { align: 'right', bold: false, color: GOLD });
      if (this.tab !== 'BUY' && r.slot === eq) put(trade ? 'Đ' : 'CẦM', 168, y + 4, { color: '#a8f07a' });
      if (on) this.drawHand(ctx, 7 + (tick % 40 < 20 ? 0 : 1), y + 5);
    });
    if (!rows.length) put(this.tab === 'STASH' ? 'Kho đang trống' : '(trống)', 120, 220, { align: 'center', color: DIM });
    if (this.scroll > 0) put('▲', 226, 177, { color: YELLOW });
    if (this.scroll + ROWS < rows.length) put('▼', 226, 284, { color: YELLOW });

    panel(ctx, 2, 298, 236, 20, 'dark');
    put('[CHỌN]', 10, 302);
    if (this.party.length > 1) put('Q: ĐỔI NGƯỜI', 114, 302, { align: 'center', bold: false, color: GOLD });
    put('[QUAY LẠI]', 230, 302, { align: 'right' });
    this.menu?.draw(ctx);
  }
  /** Nửa trên khi mua bán: hàng đội quân và thẻ món đồ. */
  drawTrade(ctx, put, chosen) {
    const { assets, tick } = this.engine, u = this.unit, item = chosen && itemOf(chosen);
    panel(ctx, 2, 24, 236, 33);
    this.party.forEach((o, i) => {
      const w = slotOf(this.party.length) - 2, x = 8 + i * (w + 2), on = o === u, set = assets.unitSet(o, 'map'), can = !item || item.type === 'ITEM' || canWield(o, item);
      if (on) { ctx.fillStyle = YELLOW; ctx.fillRect(x, 27, w, 27); ctx.fillStyle = '#2f6fd0'; ctx.fillRect(x + 1, 28, w - 2, 25); }
      assets.stand(ctx, `${set}_idle_${on ? Math.floor(tick / 7) % 4 : 0}`, x + w / 2, 53, { mode: can ? null : 'gray' });
    });
    if (this.party.length === 1) { put(u.name, 46, 28, { color: YELLOW }); put(`${titleOf(u)}  Lv${u.level}`, 46, 41, { bold: false }); }
    if (item) drawCard(ctx, assets, u, chosen, 2, 58);
    else { panel(ctx, 2, 58, 236, 94); put(u.name, 12, 66, { color: YELLOW }); put(`${titleOf(u)}  Lv${u.level}`, 12, 82, { bold: false }); }
    if (item && this.party.length > 1 && !(item.rune && item.note.length > 22)) put(`${u.name} Lv${u.level}`, 226, 133, { align: 'right', bold: false, color: '#a9ccff' });
  }
  /** Nửa trên khi xem một người: chân dung và chỉ số. */
  drawSheet(ctx, put, two) {
    const { assets } = this.engine, u = this.unit, s = sheet(u);
    panel(ctx, 2, 26, 236, 124, u.team === 'enemy' ? 'red' : 'blue');
    ctx.fillStyle = INK; ctx.fillRect(12, 36, 54, 54);
    ctx.fillStyle = GOLD; ctx.fillRect(13, 37, 52, 52);
    ctx.fillStyle = '#4f86b8'; ctx.fillRect(15, 39, 48, 48);
    if (u.face) assets.draw(ctx, faceOf(u), 15, 39);
    else assets.draw(ctx, `${assets.unitSet(u, 'map')}_idle_0`, 15, 39, { scale: 2 });
    put(u.name, 12, 96);
    put(`Lv${u.level}`, 12, 110, { color: GOLD });
    put(titleOf(u), 12, 124, { bold: false });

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
