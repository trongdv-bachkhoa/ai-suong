// Bản đồ thế giới giữa các màn: đội quân hành quân tới màn kế, sắm đồ ở trại rồi mới vào trận.
import { panel, Menu, Dialog, INK, GOLD, CREAM, YELLOW } from '../core/UI.js';
import { wrap } from '../core/Assets.js';
import { paintWorld, paintPuff, route } from '../core/WorldMap.js';
import { NODES, LABELS } from '../data/worldmap.js';
import { CHAPTERS, PARTS } from '../data/maps/index.js';
import { Save } from '../core/Save.js';
import { InventoryState } from './InventoryState.js';
import { ElementState } from './ElementState.js';
import { HelpState } from './HelpState.js';
import { MapState } from './MapState.js';
import { EraState } from './EraState.js';
import { PromoteState } from './PromoteState.js';
import { PetState } from './PetState.js';
import { EvolveState, BeastGrowState } from './EvolveState.js';
import { VowState } from './VowState.js';
import { ForgeState } from './ForgeState.js';
import { TownState } from './TownState.js';
import { BondState } from './BondState.js';
import { AllyState } from './AllyState.js';
import { ALLIES, ALLY_IDS } from '../data/allies.js';
import { DivineState } from './DivineState.js';
import { beastOf } from '../data/divine.js';
import { Choice } from './Choice.js';
import { ascend, faceOf, titleOf, nextRise } from '../core/Unit.js';
import { GearState } from './GearState.js';
import { HuntState } from './HuntState.js';
import { RelicState } from './RelicState.js';
import { questsOf, questReady, setOut } from '../core/Trial.js';
import { World } from '../core/World.js';
import { depart, preyOf } from '../core/Titan.js';
import { TitleState } from './TitleState.js';

const PANEL_Y = 233;

/** Màn hình đúng với chỗ ván chơi đang dừng: ở trại hay trong trận. */
export function resume(world) {
  const { hunting } = world.state;
  if (hunting) {   // đang đánh dở trận săn khổng lồ hoặc nhiệm vụ thần khí
    delete world.state.hunting;
    const h = new World(hunting);
    h.home = world.state;
    return new MapState(h);
  }
  return (world.state.camp && NODES[world.state.chapter] ? new WorldState(world) : new MapState(world));
}

export class WorldState {
  constructor(world) {
    this.world = world;
    this.page = NODES[world.state.chapter].page || 0;
    this.ids = Object.keys(NODES).filter(id => (NODES[id].page || 0) === this.page);
    this.at = this.ids.indexOf(world.state.chapter);
    this.road = route(world.state.chapter);
    this.k = world.state.camp === 'new' ? 0 : 1;     // đã đi được bao nhiêu phần đường
    this.menu = null;
  }
  save() { Save.write(this.world.snapshot()); }
  async enter() {
    await this.engine.assets.loadEra(this.world.chapter.era);
    await this.engine.assets.loadLate(this.world.units);
    const { engine, world } = this;
    engine.audio.music('title');
    this.land = paintWorld(engine.assets, this.page);
    if (world.state.forged) { await engine.open(new EraState(world)); delete world.state.forged; this.save(); }
    this.puff = paintPuff();
    this.save();
    if (this.k < 1) {
      await engine.wait(450);
      await engine.tween(this.road.length * 17, k => { if (Math.floor(k * 12) !== Math.floor(this.k * 12)) engine.audio.play('step'); this.k = k; });
      this.k = 1;
      world.state.camp = 'set';
      this.save();
      engine.audio.play('ok');
    }
    for (const id of world.state.vows || []) {   // thần thú quy phục
      const u = world.find(id);
      if (u && beastOf(u)) await engine.open(new VowState(u));
    }
    if (world.state.vows) { delete world.state.vows; engine.audio.music('title'); this.save(); }
    for (const [id, was] of world.state.grew || []) { const u = world.find(id); if (u && beastOf(u)) await engine.open(new BeastGrowState(u, was)); }
    if (world.state.grew) { delete world.state.grew; this.save(); }
    const { egg } = world.state, row = egg && world.pets().find(r => r.pet.id === egg);
    if (row) { await engine.open(new EvolveState(row.pet, { owner: row.owner, egg: true })); delete world.state.egg; this.save(); }
    const { chat } = world.state;
    if (chat) { delete world.state.chat; this.save(); await engine.open(new Dialog(ALLIES[chat[0]].talks[chat[1]], world.cast())); }
    const { closer } = world.state, tale = closer && world.untold().filter(([id]) => id === closer).pop();
    if (closer) { delete world.state.closer; this.save(); }
    if (tale) { await engine.open(new BondState(world, () => this.save(), tale)); }
    this.openMenu();
  }
  openMenu() {
    const { engine, world } = this, ready = world.risers().length;
    this.menu = new Menu(engine.assets, [
      ...(ready ? [{ label: `THĂNG BẬC (${ready})`, value: 'rise' }] : []),
      { label: 'TIẾN QUÂN', value: 'march' }, { label: 'CỬA HÀNG', value: 'shop' }, { label: 'TÚI & KHO', value: 'bag' }, { label: `TRANG BỊ${world.state.fresh_gear ? ' (!)' : ''}`, value: 'gear' }, { label: 'LÒ RÈN', value: 'forge' }, ...(world.state.chapter !== 'chapter1' ? [{ label: `KHỔNG LỒ${preyOf(world).some(p => p.open && !p.kills) ? ' (!)' : ''}`, value: 'hunt' }] : []),
      ...(questsOf(world).some(q => q.open || q.done) ? [{ label: `THẦN KHÍ${questReady(world) ? ' (!)' : ''}`, value: 'relic' }] : []),
      ...(this.friends().length ? [{ label: `ĐỒNG HÀNH${world.untold().length ? ` (${world.untold().length})` : ''}`, value: 'friends' }] : []),
      { label: 'HỆ & PHÁI', value: 'element' }, ...(world.hasTown() ? [{ label: 'KINH THÀNH', value: 'town' }] : []),
      { label: 'CÁCH CHƠI', value: 'help' }, { label: 'MÀN HÌNH ĐẦU', value: 'title' },
    ], 136, ready ? 203 : 219, { width: 102 });
  }
  /** Thần thú, pet, trợ tướng: gom chung một mục cho bảng lệnh gọn. */
  friends() {
    const { world } = this;
    return [{ label: `ĐỒNG ĐỘI${world.untold().length ? ` (${world.untold().length})` : ''}`, value: 'bond' }, ...(ALLY_IDS.some(id => world.state.allies?.[id]) ? [{ label: 'TRỢ TƯỚNG', value: 'ally' }] : []), ...(world.units.some(beastOf) ? [{ label: 'THẦN THÚ', value: 'divine' }] : []), ...(world.pets().length ? [{ label: 'PET', value: 'pet' }] : [])];
  }
  key(action) {
    const { engine } = this;
    if (!this.menu) { if (action === 'ok' || action === 'cancel') engine.rush = 5; return; }
    const r = this.menu.key(action);
    if (r === 'move') engine.audio.play('move');
    if (r === 'ok') this.choose(this.menu.value);
    if (r === 'cancel' && this.menu.sub) { engine.audio.play('cancel'); this.openMenu(); }
  }
  update() { if (this.menu) this.engine.rush = 1; }
  move(x, y) { const i = this.menu?.hit(x, y) ?? -1; if (i >= 0) this.menu.index = i; }
  click(x, y) {
    if (!this.menu) return this.key('ok');
    const i = this.menu.hit(x, y), n = NODES[this.world.state.chapter];
    if (i >= 0) { this.menu.index = i; return this.key('ok'); }
    if (Math.abs(x - n.x) < 28 && Math.abs(y - n.y + 10) < 22) this.choose('march');
  }
  /** Lần lượt hỏi từng người đủ cấp; chưa có ấn thì mua luôn, hết tiền thì dừng ở người đó. */
  async rise() {
    const { engine, world } = this;
    this.menu = null;
    for (const u of world.risers()) {
      const { price } = world.sealFor(u), before = JSON.parse(JSON.stringify(u)), after = JSON.parse(JSON.stringify(u)), poor = price > world.state.gold;
      ascend(after);
      const text = `${u.name} đủ cấp thăng ${nextRise(u).kind === 'rise' ? 'bậc' : 'cấp'}: ${titleOf(after)}. ${!price ? 'Có sẵn Thuyết Ấn.' : poor ? `Cần ${price} G mua Thuyết Ấn.` : `Mua Thuyết Ấn ${price} G.`}`;
      const pick = await engine.open(new Choice(text, [...(poor ? [] : [{ value: 'go', label: 'THĂNG NGAY' }, { value: 'skip', label: 'ĐỂ SAU' }]), { value: 'stop', label: 'VỀ TRẠI' }], { face: faceOf(after) }));
      if (pick === 'stop') break;
      if (pick !== 'go') continue;
      world.rise(u);
      this.save();
      await engine.open(new PromoteState(before, u));
    }
    this.openMenu();
  }
  choose(v) {
    const { engine, world } = this;
    engine.audio.play('ok');
    if (v === 'march') {
      world.march();
      this.save();
      return engine.reset(new MapState(world));
    }
    if (v === 'rise') return this.rise();
    if (v === 'element') return engine.open(new ElementState(world, { onChange: () => this.save() }));
    if (v === 'friends') { this.menu = new Menu(engine.assets, [...this.friends(), { label: 'QUAY LẠI', value: 'back' }], 136, 233, { width: 102 }); this.menu.sub = true; return; }
    if (v === 'back') return this.openMenu();
    if (v === 'hunt') return engine.open(new HuntState(world)).then(id => { if (id) { world.state.camp = 'set'; engine.reset(new MapState(depart(world, id, World))); } else this.openMenu(); });
    if (v === 'relic') return engine.open(new RelicState(world)).then(id => { if (id) { world.state.camp = 'set'; engine.reset(new MapState(setOut(world, id, World))); } else this.openMenu(); });
    if (v === 'gear') return engine.open(new GearState(world, () => this.save())).then(() => { this.save(); this.openMenu(); });
    if (v === 'forge') return engine.open(new ForgeState(world, () => this.save()));
    if (v === 'town') return engine.open(new TownState(world, () => this.save()));
    if (v === 'bond') return engine.open(new BondState(world, () => this.save())).then(() => this.openMenu());
    if (v === 'ally') return engine.open(new AllyState(world, () => this.save()));
    if (v === 'divine') return engine.open(new DivineState(world));
    if (v === 'pet') return engine.open(new PetState(world, () => this.save()));
    if (v === 'help') return engine.open(new HelpState());
    if (v === 'title') return engine.reset(new TitleState());
    engine.open(new InventoryState(world, world.team('player')[0], 'camp', { tab: v === 'bag' ? 'BAG' : 'BUY', onChange: () => this.save() })).then(() => this.openMenu());
  }

  draw(ctx) {
    const { assets, tick } = this.engine, { chapter, state } = this.world;
    if (!this.land) return;
    const put = (t, x, y, opt) => assets.text(ctx, t, x, y, { bold: true, shadow: INK, ...opt });
    ctx.fillStyle = '#0a1a48'; ctx.fillRect(0, 0, 240, 320);
    ctx.drawImage(this.land, 0, 0);
    for (const [t, x, y, color] of this.page ? [] : LABELS) assets.text(ctx, t, x, y, { align: 'center', color, shadow: INK });
    this.ids.slice(0, this.at + 1).forEach((id, i) => this.drawRoad(ctx, i === this.at ? this.road : route(id), i === this.at ? this.k : 1, i < this.at));
    this.ids.forEach((id, i) => {
      const n = NODES[id];
      if (i < this.at) assets.draw(ctx, 'tile_flag_1', n.x + 16, n.y - 30);
      if (i > this.at) return;
      const name = i === this.at ? `${id.slice(7)}. ${CHAPTERS[id].name}` : id.slice(7), half = name.length * 3;
      if (i < this.at || this.k === 1) assets.text(ctx, name, Math.max(half + 4, Math.min(236 - half, n.x)), n.y + 6, { align: 'center', color: i === this.at ? YELLOW : CREAM, shadow: 'outline' });
    });
    if (this.k === 1) { const n = NODES[state.chapter]; assets.text(ctx, '▼', n.x, n.y - 46 + Math.round(Math.abs(Math.sin(tick / 12)) * 5), { align: 'center', bold: true, color: YELLOW, shadow: 'outline' }); }
    this.drawParty(ctx);
    this.drawFog(ctx);

    panel(ctx, 2, 2, 236, 22, 'dark');
    put(`PHẦN ${this.page + 1}: ${PARTS[this.page][0]}`, 10, 7);
    if (state.hard) put('KHÓ', 164, 7, { align: 'right', color: '#ff8a7a' });
    put(`${state.gold} G`, 230, 7, { align: 'right', color: GOLD });
    panel(ctx, 2, PANEL_Y, 132, 85);
    put(chapter.title, 10, PANEL_Y + 6, { color: YELLOW });
    [...wrap(chapter.name, 19).map(t => [t, CREAM]), ...wrap(`Mục tiêu: ${chapter.win.text}`, 19).map(t => [t, '#c8d4f4'])].slice(0, 4)
      .forEach(([t, color], i) => put(t, 10, PANEL_Y + 22 + i * 14, { bold: false, color }));
    if (this.menu) this.menu.draw(ctx);
    else { panel(ctx, 136, PANEL_Y, 102, 85); put('Đang hành quân', 187, PANEL_Y + 36, { align: 'center', bold: false, color: tick % 40 < 26 ? CREAM : GOLD }); }
  }
  drawRoad(ctx, road, k, old) {
    const n = Math.floor((road.length - 1) * k);
    for (let i = 4; i < road.length - 3; i += 6) {
      const p = road[i], x = Math.round(p.x), y = Math.round(p.y), done = i <= n;
      if (!done && !old && this.engine.tick % 40 > 26) continue;
      ctx.fillStyle = INK; ctx.fillRect(x - 2, y - 1, 5, 4);
      ctx.fillStyle = done ? '#ffe9a8' : '#c8d4f4'; ctx.fillRect(x - 1, y, 3, 2);
    }
  }
  drawParty(ctx) {
    const { assets, tick } = this.engine, lead = this.world.team('player')[0], set = assets.unitSet(lead, 'map');
    const i = Math.floor((this.road.length - 1) * this.k), p = this.road[i], q = this.road[Math.min(this.road.length - 1, i + 4)], walking = this.k < 1;
    const back = walking && q.y < p.y - 2.6 && assets.has(`${set}_back_0`), side = walking && !back;
    const f = Math.floor(tick / 6), name = back ? `${set}_back_${f % 4}` : side && assets.has(`${set}_walk_0`) ? `${set}_walk_${f % 2}` : side && assets.has(`${set}_side_0`) ? `${set}_side_${f % 4}` : `${set}_idle_${f % 4}`;
    ctx.fillStyle = 'rgba(20,60,190,.6)'; ctx.fillRect(Math.round(p.x) - 7, Math.round(p.y) - 1, 14, 3);
    assets.stand(ctx, name, p.x, p.y + 1, { flip: side && q.x < p.x });
  }
  /** Sương phủ những nơi chưa tới; tan dần khi đội quân tới gần. */
  drawFog(ctx) {
    const { tick } = this.engine;
    this.ids.forEach((id, i) => {
      if (i < this.at || (i === this.at && this.k === 1)) return;
      const n = NODES[id], fade = i === this.at ? Math.max(0, 1 - this.k * 1.25) : 1;
      if (!fade) return;
      ctx.globalAlpha = fade;
      for (let j = 0; j < 9; j++) {
        const a = j * 2.4, r = 8 + j * 5, x = n.x + Math.cos(a) * r * 1.25 + Math.sin(tick / 90 + j * 1.7) * 7, y = n.y - 10 + Math.sin(a) * r * 0.6 + Math.cos(tick / 120 + j) * 2;
        ctx.drawImage(this.puff, Math.round(x - 44), Math.round(y - 26));
      }
      ctx.globalAlpha = 1;
      if (i > this.at) this.engine.assets.text(ctx, '?', n.x, n.y - 24, { align: 'center', bold: true, scale: 2, color: CREAM, shadow: 'outline' });
    });
  }
}
