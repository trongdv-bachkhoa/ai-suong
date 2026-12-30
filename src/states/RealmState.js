// Bàn cờ thiên hạ: chọn vùng, ra lệnh, hết mùa, xem các nước đi, tiếp giặc. Luật ở core/Realm.js.
import { panel, Menu, Dialog, INK, GOLD, CREAM, YELLOW, DIM } from '../core/UI.js';
import { wrap } from '../core/Assets.js';
import { Save } from '../core/Save.js';
import { World } from '../core/World.js';
import { UNITS } from '../data/units.js';
import { NATIONS, COLORS, MINE, FREE, SEASONS, MAX, TRUCE } from '../data/realm.js';
import { ERAS } from '../data/eras.js';
import * as R from '../core/Realm.js';
import { survey, paintRealm, banner } from '../core/RealmArt.js';
import { Choice } from './Choice.js';
import { EraState } from './EraState.js';
import { ElementState } from './ElementState.js';
import { InventoryState } from './InventoryState.js';
import { ForgeState } from './ForgeState.js';
import { GearState, LootState } from './GearState.js';
import { BondState } from './BondState.js';
import { DivineState } from './DivineState.js';
import { PetState } from './PetState.js';
import { HelpState } from './HelpState.js';
import { TitleState } from './TitleState.js';
import { MapState } from './MapState.js';

const TOP = 24, PANEL_Y = 233, LEFT = 126;
export class RealmState {
  /** done: kết quả trận vừa đánh (settleFight), null khi mở từ màn hình đầu. */
  constructor(world, done = null) {
    Object.assign(this, { world, done, at: 0, menu: null, busy: true, word: '', march: null, pops: [], flash: null });
    this.at = done ? done.at : this.realm.lands.findIndex(l => l.owner === MINE && l.cap);
  }
  get realm() { return this.world.state.realm; }
  get land() { return this.realm.lands[this.at]; }
  save() { Save.writeRealm({ run: this.world.snapshot() }); }
  async enter() {
    const { engine } = this;
    engine.audio.music('gate');
    await engine.assets.loadEra(this.realm.era);
    this.view = survey(this.realm);
    this.canvas = document.createElement('canvas'); this.canvas.width = R.MAP_W; this.canvas.height = R.MAP_H;
    this.repaint(); this.save();
    if (this.done) await this.report();
    else if (this.realm.season === 1 && !this.realm.fights && !this.realm.greeted) { this.realm.greeted = true; this.save(); await this.hello(); }
    await this.flow();
  }
  repaint() { paintRealm(this.canvas, this.realm, this.view); }
  hello() {
    const foes = this.realm.nations.map(n => NATIONS[n.id].name).join(', ');
    return this.engine.open(new Dialog([['', `Thiên hạ chia năm. Quanh vương quốc của Accor là ${foes}.`], ['silke', 'Mỗi mùa ta đánh được một trận. Đánh xong thì lo xây thành, mở chợ, gọi thêm quân.'], ['boren', 'Hạ được vua nước nào thì nước đó về với ta. Đơn giản mà!'], ['accor', 'Cắm cờ lên từng vùng một. Đi thôi.']], this.world.cast()));
  }
  /** Kể kết quả trận vừa rồi. */
  async report() {
    const { engine, done: d } = this, l = this.realm.lands[d.at];
    this.done = null;
    if (d.win) { this.glow(d.at); engine.audio.play('level'); }
    await this.say(d.win ? `${d.kind === 'attack' ? `${l.name} VỀ TAY TA!` : `GIỮ ĐƯỢC ${l.name}!`} +${d.gold} G` : d.kind === 'attack' ? 'RÚT QUÂN. Cả đội bị thương nhưng không ai chết.' : `${l.name} THẤT THỦ!`);
    if (d.fallen) await this.fall(d.fallen, d.gear);
  }
  /** Một nước mất vua. */
  async fall(id, gear) {
    const { engine, world } = this, n = NATIONS[id], rest = R.ofNation(this.realm, id), king = { ...UNITS[n.ruler] };
    if (rest.length) {
      const how = await engine.open(new Choice(`${n.name} mất vua. Còn ${rest.length} vùng đang chờ xem Accor làm gì.`, [{ value: 'annex', label: `THU PHỤC (+${rest.length} VÙNG)` }, { value: 'plunder', label: `LẤY VÀNG (+${1500 + rest.length * 700} G)` }], king));
      R.judge(world, id, how); this.repaint(); this.save();
      engine.audio.play('win');
    }
    await this.say(`${n.name} KHÔNG CÒN NỮA!`);
    if (gear) await engine.open(new LootState(gear));
  }
  /** Lần lượt: thắng thua, giặc tới, thời đại mới, việc trong mùa, rồi mới tới lượt ra lệnh. */
  async flow() {
    const { engine } = this;
    this.busy = true; this.menu = null;
    const orphan = this.realm.nations.find(n => n.dead && R.ofNation(this.realm, n.id).length);   // thoát game đúng lúc đang hỏi
    if (orphan) await this.fall(orphan.id);
    const end = R.verdict(this.realm);
    if (end) return this.finale(end);
    while (this.realm.raids.length) { if (await this.raid() === 'left') return; if (R.verdict(this.realm)) return this.flow(); }
    const next = R.dawn(this.world);
    if (next) {
      this.world = next; this.save();
      await engine.assets.loadEra(this.realm.era);
      await engine.open(new EraState(next)); delete next.state.forged;
      engine.audio.music('gate'); this.repaint(); this.save();
    }
    if (this.realm.event) await this.event();
    this.busy = false;
    this.openMenu();
  }
  async raid() {
    const { engine, realm, world } = this, raid = realm.raids[0], l = realm.lands[raid.to], n = NATIONS[raid.nation];
    if (l.owner !== MINE) { realm.raids.shift(); return 'skip'; }
    this.at = raid.to;
    engine.audio.play('roar'); engine.punch(0, 12, 3);
    await this.walk(raid, 0.72);
    const pay = R.bribeOf(raid), pick = await engine.open(new Choice(`${n.name} kéo ${raid.troops} đạo quân tới ${l.name}! Ta có ${l.troops} đạo quân, tường bậc ${l.wall}.`, [{ value: 'go', label: 'ACCOR RA TRẬN' }, { value: 'hold', label: `ĐỂ QUÂN GIỮ (${Math.round(R.holdOdds(realm, raid) * 100)}%)` }, ...(world.state.gold >= pay ? [{ value: 'pay', label: `NỘP CỐNG ${pay} G` }] : [])], UNITS[n.ruler]));
    this.march = null;
    if (pick === 'go') { await this.leave(R.launch(world, raid.to, raid)); return 'left'; }
    if (pick === 'pay') { R.bribe(world); engine.audio.play('ok'); await this.say('Vàng đi, giặc cũng đi.'); } else {
      const { win } = R.holdRaid(world);
      await this.clash(raid.to, win);
      await this.say(win ? `${l.name} ĐỨNG VỮNG!` : `${l.name} THẤT THỦ!`);
    }
    this.repaint(); this.save();
    return 'done';
  }
  async event() {
    const { engine, world, realm } = this, e = R.eventOf(realm), had = new Set(R.ofNation(realm, MINE)), can = e.opts.map(o => R.canPay(world, o[1]));
    const i = await engine.open(new Choice(R.eventText(realm), e.opts.map(([label], k) => ({ label, value: k })).filter((o, k) => can[k]), world.cast()[e.id === 'plague' ? 'sisa' : e.id === 'festival' || e.id === 'quake' ? 'boren' : 'silke']));
    const gear = R.decide(world, i);
    this.repaint(); this.save();
    const fresh = realm.lands.findIndex(l => l.owner === MINE && !had.has(l));
    if (fresh >= 0) { this.at = fresh; this.glow(fresh); }
    await engine.open(new Dialog([['', e.opts[i][2]]], world.cast()));
    if (gear) await engine.open(new LootState(gear));
  }
  async finale(end) {
    const { engine, world } = this, { wins, best } = Save.readRealm();
    this.busy = true;
    if (end === 'win') {
      const seasons = R.crown(world);
      this.repaint();
      realmGlowAll(this);
      engine.audio.music('title'); engine.audio.play('win');
      Save.writeRealm({ run: null, wins: wins + 1, best: best ? Math.min(best, seasons) : seasons });
      this.crowned = { seasons, record: !best || seasons < best, from: engine.tick };
    } else { Save.writeRealm({ run: null }); engine.audio.music('title'); engine.audio.play('lose'); this.crowned = { lost: true, from: engine.tick }; }
  }
  // ------------------------------------------------------------ diễn cảnh
  glow(land) { this.flash = { land, from: this.engine.tick }; }
  async say(text) { this.word = text; this.wordAt = this.engine.tick; await this.engine.wait(1500); this.word = ''; }
  async walk({ from, to, nation }, stop = 1) {
    const a = this.realm.lands[from], b = this.realm.lands[to], look = UNITS[NATIONS[nation]?.men[0] || 'guardsman'];
    this.march = { a, b, k: 0, col: COLORS[nation], look, stop };
    await this.engine.tween(700, k => { if (this.march) this.march.k = k * stop; });
  }
  async clash(at, win) {
    const l = this.realm.lands[at];
    for (let i = 0; i < 3; i++) { this.engine.audio.play('hit'); this.engine.punch(0, 4, 2); this.pops.push({ x: l.x - 8 + i * 8, y: l.y - 8 - i % 2 * 6, from: this.engine.tick }); await this.engine.wait(170); }
    this.march = null;
    this.engine.audio.play(win ? 'level' : 'lose');
    this.glow(at); this.repaint();
  }
  async leave(world) {
    Save.writeRealm({ run: world.snapshot() });
    this.engine.audio.play('charge');
    this.word = 'XUẤT QUÂN!'; this.wordAt = this.engine.tick;
    await this.engine.wait(600);
    this.engine.reset(new MapState(world));
  }
  // ------------------------------------------------------------ ra lệnh
  openMenu(value) {
    const { realm, land: l, world } = this, items = [], { gold } = world.state, state = R.canAttack(realm, l);
    if (l.owner === MINE) for (const [k, name] of [['troops', 'GỌI QUÂN'], ['wall', 'XÂY TƯỜNG'], ['market', 'MỞ CHỢ']]) { const p = R.priceOf(l, k); items.push({ label: p === null ? `${name}: ĐỦ` : `${name} ${p}`, value: k, off: p === null || gold < p }); }
    if (state === 'ok' || state === 'tired') {
      const s = R.sendOdds(realm, l), off = state === 'tired';
      items.push({ label: off ? 'QUÂN ĐANG NGHỈ' : 'THÂN CHINH', value: 'fight', off });
      if (!off) items.push(l.cap ? { label: 'THỦ PHỦ: ĐÍCH THÂN', value: 'x', off: true } : { label: s ? `SAI QUÂN (${Math.round(s * 100)}%)` : 'THIẾU QUÂN ĐỂ SAI', value: 'send', off: !s });
    }
    const n = R.nationOf(realm, l.owner);
    if (n) items.push(n.truce ? { label: `HÒA ƯỚC: ${n.truce} MÙA`, value: 'x', off: true } : { label: `GIẢNG HÒA ${R.peacePrice(realm, n.id)}`, value: 'peace', off: gold < R.peacePrice(realm, n.id) });
    items.push({ label: `TRẠI QUÂN${world.risers().length || world.state.fresh_gear ? ' (!)' : ''}`, value: 'camp' }, { label: 'HẾT MÙA', value: 'end' });
    this.menu = new Menu(this.engine.assets, items, LEFT, PANEL_Y, { width: 112 });
    const i = items.findIndex(o => o.value === value && !o.off); this.menu.index = i >= 0 ? i : Math.max(0, items.findIndex(o => !o.off));
  }
  openCamp() {
    const { world } = this, tales = world.untold().length;
    this.menu = new Menu(this.engine.assets, [{ label: 'CỬA HÀNG', value: 'shop' }, { label: 'TÚI & KHO', value: 'bag' }, { label: `TRANG BỊ${world.state.fresh_gear ? ' (!)' : ''}`, value: 'gear' }, { label: 'LÒ RÈN', value: 'forge' }, { label: 'HỆ & PHÁI', value: 'element' }, { label: `ĐỒNG ĐỘI${tales ? ` (${tales})` : ''}`, value: 'bond' }, { label: 'THẦN THÚ', value: 'divine' }, { label: 'PET', value: 'pet' }, { label: 'CÁCH CHƠI', value: 'help' }, { label: 'MÀN HÌNH ĐẦU', value: 'title' }, { label: 'QUAY LẠI', value: 'back' }], LEFT, 200, { width: 112 });
    this.menu.sub = true;
  }
  select(i) { if (i < 0 || i === this.at) return; this.at = i; this.engine.audio.play('move'); this.openMenu(); }
  /** Vùng gần nhất về phía trái hoặc phải; hết đường thì vòng lại. */
  step(d) { const row = this.realm.lands.map((l, i) => [l.x + l.y / 1000, i]).sort((a, b) => a[0] - b[0]).map(r => r[1]); this.select(row[(row.indexOf(this.at) + d + row.length) % row.length]); }
  key(a) {
    const { audio } = this.engine;
    if (this.crowned) { if (this.engine.tick - this.crowned.from > 60 && a === 'ok') { audio.play('ok'); this.engine.reset(new TitleState()); } return; }
    if (this.busy || !this.menu) { if (a === 'ok') this.engine.rush = 4; return; }
    if ((a === 'left' || a === 'right') && !this.menu.sub) return this.step(a === 'left' ? -1 : 1);
    if (a === 'next' && !this.menu.sub) return this.step(1);
    const r = this.menu.key(a);
    if (r === 'move') audio.play('move');
    if (r === 'off') audio.play('cancel');
    if (r === 'cancel' && this.menu.sub) { audio.play('cancel'); this.openMenu('camp'); }
    if (r === 'ok') { audio.play('ok'); this.choose(this.menu.value); }
  }
  update() { if (!this.busy) this.engine.rush = 1; }
  move(x, y) { const i = this.menu && !this.busy ? this.menu.hit(x, y) : -1; if (i >= 0) this.menu.index = i; }
  click(x, y) {
    if (this.crowned || this.busy || !this.menu) return this.key('ok');
    const i = this.menu.hit(x, y);
    if (i >= 0) { this.menu.index = i; return this.key('ok'); }
    if (this.menu.sub) return this.key('cancel');
    if (y > TOP && y < PANEL_Y) this.select(this.landUnder(x, y - TOP));
  }
  landUnder(x, y) {
    const near = this.realm.lands.map((l, i) => [Math.hypot(l.x - x, l.y - 8 - y), i]).sort((a, b) => a[0] - b[0])[0];
    return near[0] < 16 ? near[1] : this.view.at[Math.min(R.MAP_H - 1, Math.floor(y)) * R.MAP_W + Math.max(0, Math.min(R.MAP_W - 1, Math.floor(x)))];
  }
  async choose(v) {
    const { engine, world, land } = this, save = () => this.save(), back = () => { this.save(); this.openCamp(); };
    if (v === 'camp') return this.openCamp();
    if (v === 'back') return this.openMenu('camp');
    if (v === 'title') return engine.reset(new TitleState());
    if (v === 'help') return engine.open(new HelpState());
    if (v === 'element') return engine.open(new ElementState(world, { onChange: save }));
    if (v === 'forge') return engine.open(new ForgeState(world, save));
    if (v === 'gear') return engine.open(new GearState(world, save)).then(back);
    if (v === 'bond') return engine.open(new BondState(world, save)).then(back);
    if (v === 'divine') return engine.open(new DivineState(world));
    if (v === 'pet') return engine.open(new PetState(world, save));
    if (v === 'shop' || v === 'bag') return engine.open(new InventoryState(world, world.team('player')[0], 'camp', { tab: v === 'bag' ? 'BAG' : 'BUY', onChange: save })).then(back);
    if (['troops', 'wall', 'market'].includes(v)) {
      if (R.order(world, land, v)) { this.pops.push({ x: land.x, y: land.y - 22, from: engine.tick, text: `+1 ${{ troops: 'QUÂN', wall: 'TƯỜNG', market: 'CHỢ' }[v]}` }); engine.audio.play(v === 'troops' ? 'step' : 'clang'); this.repaint(); this.save(); }
      return this.openMenu(v);
    }
    if (v === 'peace') { if (R.makePeace(world, land.owner)) { this.save(); this.busy = true; this.menu = null; await this.say(`${NATIONS[land.owner].name} NHẬN LỜI: ${TRUCE} MÙA YÊN.`); this.busy = false; } return this.openMenu(); }
    this.busy = true; this.menu = null;
    if (v === 'fight') return this.leave(R.launch(world, this.at));
    if (v === 'send') {
      const from = this.realm.lands.indexOf(R.sourceOf(this.realm, land)), { win } = R.send(world, land);
      this.save();
      await this.walk({ from, to: this.at, nation: MINE }); await this.clash(this.at, win);
      await this.say(win ? `${land.name} VỀ TAY TA!` : 'QUÂN PHẢI RÚT LUI.');
      return this.flow();
    }
    if (v === 'end') return this.endSeason();
  }
  async endSeason() {
    const { engine, world } = this, before = JSON.parse(JSON.stringify(this.realm.lands)), { tax, moves } = R.endSeason(world), after = this.realm.lands;
    this.save();
    engine.audio.play('level');
    for (const l of R.ofNation({ lands: before }, MINE)) this.pops.push({ x: l.x, y: l.y - 22, from: engine.tick, coin: true });
    await this.say(`THUẾ MÙA NÀY: +${tax} G`);
    this.realm.lands = before; this.repaint();   // chiếu lại từng nước đi trên bản đồ cũ
    for (const m of moves) {
      this.at = m.to;
      await this.walk(m);
      const l = before[m.to];
      if (m.win) { l.owner = m.nation; if (m.fell) for (const o of before) if (o.owner === m.fell) o.owner = m.nation; }
      await this.clash(m.to, m.win);
      if (m.win) await this.say(m.fell ? `${NATIONS[m.nation].name} NUỐT TRỌN ${NATIONS[m.fell].name}!` : `${NATIONS[m.nation].name} CHIẾM ${l.name}`);
    }
    this.realm.lands = after; this.repaint(); this.save();
    await this.flow();
  }
  // ------------------------------------------------------------ vẽ
  draw(ctx) {
    const { assets, tick } = this.engine, { realm, world } = this, put = (t, x, y, o) => assets.text(ctx, t, x, y, { shadow: INK, ...o });
    ctx.fillStyle = '#0a1a48'; ctx.fillRect(0, 0, 240, 320);
    if (!this.canvas) return;
    ctx.drawImage(this.canvas, 0, TOP);
    if (this.flash) this.drawGlow(ctx);
    for (let i = 0; i < 12; i++) { const x = (i * 71 + tick / 9) % 260 - 10, y = TOP + (i * 53) % 205; if (this.view.at[Math.floor(y - TOP) * R.MAP_W + Math.max(0, Math.min(239, Math.floor(x)))] < 0) { ctx.fillStyle = 'rgba(220,240,255,.4)'; ctx.fillRect(Math.round(x), y, 4 + i % 3, 1); } }
    realm.lands.forEach((l, i) => {
      const x = l.x, y = l.y + TOP, on = i === this.at;
      if (l.owner !== FREE) banner(ctx, x + (l.cap ? 0 : 1), y - (l.cap ? 26 : 18), COLORS[l.owner], tick + i * 9, l.cap ? 11 : 9);
      ctx.fillStyle = INK; ctx.fillRect(x - 21, y - 9, 11, 11); ctx.fillStyle = COLORS[l.owner]; ctx.fillRect(x - 20, y - 8, 9, 9); put(String(l.troops), x - 15, y - 10, { align: 'center', bold: true });
      if (on || l.cap) { const half = l.name.length * 3 + 2; assets.text(ctx, l.name, Math.max(half, Math.min(240 - half, x)), y + 3, { align: 'center', color: on ? YELLOW : CREAM, shadow: 'outline' }); }
      if (!this.busy && !on && R.canAttack(realm, l) === 'ok' && tick % 50 < 34) assets.text(ctx, '!', x + 17, y - 18, { bold: true, color: '#ffd84a', shadow: 'outline' });
      if (on && !this.crowned) { const d = Math.floor(tick / 14) % 2, a = 22 + d; ctx.fillStyle = YELLOW; for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const cx = x + sx * a, cy = y - 9 + sy * (15 + d); ctx.fillRect(sx > 0 ? cx - 5 : cx, cy, 6, 2); ctx.fillRect(sx > 0 ? cx - 1 : cx, sy > 0 ? cy - 5 : cy, 2, 6); } }
    });
    if (this.march) this.drawMarch(ctx);
    this.pops = this.pops.filter(p => tick - p.from < 44);
    for (const p of this.pops) {
      const t = tick - p.from, y = p.y + TOP - t * 0.45;
      if (p.text) assets.text(ctx, p.text, p.x, y, { align: 'center', bold: true, color: YELLOW, shadow: 'outline' });
      else if (p.coin) assets.draw(ctx, 'icon_gold_coin_0', p.x - 8, y);
      else if (t < 16) { const r = 3 + t * 0.7; ctx.fillStyle = t < 6 ? '#ffffff' : '#ffb03a'; for (let i = 0; i < 8; i++) ctx.fillRect(Math.round(p.x + Math.cos(i * 0.785) * r), Math.round(p.y + TOP + Math.sin(i * 0.785) * r), 3, 3); }
    }
    panel(ctx, 2, 2, 236, 21, 'dark');
    put(`${SEASONS[(realm.season - 1) % 4]}, NĂM ${1 + Math.floor((realm.season - 1) / 4)}`, 10, 6, { bold: true, color: YELLOW });
    put(realm.era > 1 ? ERAS[realm.era] : 'THỜI VƯƠNG TRIỀU', 88, 6, { color: '#c8d4f4' });
    put(`${world.state.gold} G`, 230, 6, { align: 'right', bold: true, color: GOLD });
    if (this.crowned) return this.drawEnd(ctx, put);
    this.drawInfo(ctx, put);
    if (this.menu) this.menu.draw(ctx);
    else { panel(ctx, LEFT, PANEL_Y, 112, 85); put('Xin chờ một chút', LEFT + 56, PANEL_Y + 36, { align: 'center', color: tick % 40 < 26 ? CREAM : GOLD }); }
    if (this.word) { const k = Math.min(1, (tick - this.wordAt) / 8), rows = wrap(this.word, 32), h = 14 + rows.length * 15; panel(ctx, 120 - 112 * k, 112, 224 * k, h, 'dark'); if (k === 1) rows.forEach((t, i) => put(t, 120, 119 + i * 15, { align: 'center', bold: true, color: YELLOW })); }
  }
  drawInfo(ctx, put) {
    const { realm, land: l } = this, n = R.nationOf(realm, l.owner), who = l.owner === MINE ? 'ĐẤT CỦA TA' : l.owner === FREE ? 'ĐẤT VÔ CHỦ' : NATIONS[l.owner].name, y = PANEL_Y;
    panel(ctx, 2, y, 122, 85, 'dark');
    put(l.name, 10, y + 6, { bold: true, color: YELLOW });
    ctx.fillStyle = INK; ctx.fillRect(10, y + 23, 9, 9); ctx.fillStyle = COLORS[l.owner]; ctx.fillRect(11, y + 24, 7, 7);
    put(`${who}${l.cap ? ' (ĐÔ)' : ''}`, 23, y + 21, {});
    put(`Quân ${l.troops}/${MAX.troops}  Tường ${l.wall}`, 10, y + 37, { color: '#c8d4f4' });
    const why = { far: 'Chưa giáp đất ta', truce: 'Đang hòa ước', tired: 'Mùa sau đánh tiếp', ok: 'Đánh được ngay' }[R.canAttack(realm, l)];
    put(l.owner === MINE ? `Thuế mỗi mùa ${R.incomeOf(realm)}` : why, 10, y + 52, { color: l.owner === MINE ? GOLD : why.startsWith('Đánh') ? '#a8f07a' : DIM });
    put(`Ta có ${R.ofNation(realm, MINE).length}/${realm.lands.length} vùng`, 10, y + 67, { color: n?.truce ? CREAM : '#c8d4f4' });
  }
  drawGlow(ctx) {
    const t = this.engine.tick - this.flash.from, { at } = this.view;
    if (t > 60) { this.flash = null; return; }
    ctx.fillStyle = `rgba(255,255,220,${0.55 * Math.abs(Math.cos(t / 9)) * (1 - t / 60)})`;
    for (let y = 0; y < R.MAP_H; y += 2) for (let x = 0; x < R.MAP_W; x++) {
      if (at[y * R.MAP_W + x] !== this.flash.land && !(this.flash.all && at[y * R.MAP_W + x] >= 0)) continue;
      let e = x; while (e < R.MAP_W && (at[y * R.MAP_W + e] === this.flash.land || (this.flash.all && at[y * R.MAP_W + e] >= 0))) e++;
      ctx.fillRect(x, y + TOP, e - x, 2); x = e;
    }
  }
  drawMarch(ctx) {
    const { a, b, k, col } = this.march, { tick } = this.engine;
    for (let i = 0; i < 5; i++) {
      const j = Math.max(0, k - i * 0.05), x = Math.round(a.x + (b.x - a.x) * j) + (i % 2) * 5 - 2, y = Math.round(a.y + (b.y - a.y) * j) + TOP - 6 + Math.round(Math.abs(Math.sin(tick / 4 + i)) * 2);
      ctx.fillStyle = INK; ctx.fillRect(x - 3, y - 7, 8, 11); ctx.fillStyle = col; ctx.fillRect(x - 2, y - 2, 6, 5); ctx.fillStyle = '#ffe0c0'; ctx.fillRect(x - 1, y - 6, 4, 4); ctx.fillStyle = '#c8d0e0'; ctx.fillRect(x + 5, y - 10, 1, 13);
      if (!i) banner(ctx, x - 4, y - 4, col, tick, 13);
    }
  }
  drawEnd(ctx, put) {
    const { seasons, record, lost, from } = this.crowned, { tick } = this.engine, t = tick - from, us = this.world.team('player').filter(u => !u.guest);
    panel(ctx, 2, PANEL_Y - 24, 236, 109, 'dark');
    put(lost ? 'MẤT NƯỚC' : 'THIÊN HẠ THỐNG NHẤT', 120, PANEL_Y - 17, { align: 'center', bold: true, scale: 2, color: tick % 40 < 28 ? YELLOW : '#ffffff' });
    if (lost) { put('Ngọn cờ cuối cùng đã hạ.', 120, PANEL_Y + 22, { align: 'center' }); put('Accor còn sống, và còn nhớ đường về.', 120, PANEL_Y + 38, { align: 'center', color: '#c8d4f4' }); } else {
      us.forEach((u, i) => this.engine.assets.stand(ctx, `${this.engine.assets.unitSet(u, 'map')}_idle_${Math.floor(tick / 8 + i) % 4}`, 24 + i * 32, PANEL_Y + 42, {}));
      put(`Mười bốn vùng, một lá cờ, sau ${seasons} mùa.`, 120, PANEL_Y + 47, { align: 'center' });
      if (record) put('KỶ LỤC MỚI!', 120, PANEL_Y + 61, { align: 'center', bold: true, color: GOLD });
      if (t % 9 === 0) this.pops.push({ x: 20 + (t * 37) % 200, y: 20 + (t * 53) % 150, from: tick });
    }
    if (t > 60 && tick % 50 < 34) put('BẤM ĐỂ VỀ MÀN HÌNH ĐẦU', 120, PANEL_Y + 72, { align: 'center', color: YELLOW });
  }
}
function realmGlowAll(s) { s.flash = { land: 0, all: true, from: s.engine.tick }; }

/** Cửa vào từ màn hình đầu: đi tiếp ván dở hoặc dựng thiên hạ mới. */
export function openRealm(run) {
  if (!run) return new RealmState(R.newRealm());
  const w = new World(run);
  return w.state.realm.fight ? new MapState(w) : new RealmState(w);
}
