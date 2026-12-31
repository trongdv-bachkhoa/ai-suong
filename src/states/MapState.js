// Màn hình bản đồ chiến thuật: con trỏ, di chuyển, menu hành động, lượt địch.
import { WIDTH, HEIGHT } from '../core/Engine.js';
import { panel, glyph, heart, Menu, Dialog, Notice, banner, INK, YELLOW, CREAM, GOLD } from '../core/UI.js';
import { wrap } from '../core/Assets.js';
import { Grid, distance, covers } from '../core/Grid.js';
import { equipped, equippedItem, stavesOf, itemOf, weaponsOf, equip, sealOf, useItem, skillOf, skillReady, stanceOf, styleOf, titleOf, isHidden, rankIn } from '../core/Unit.js';
import { ACTS, SECTS, RANKS, TASK_STEPS } from '../data/sects.js';
import { artOf, ART_FX, UNLOCK } from '../data/arts.js';
import { drillOf } from '../data/drills.js';
import { Fx } from '../core/Fx.js';
import { Choice } from './Choice.js';
import { EraState } from './EraState.js';
import { ENDINGS, endingsOf, endings2, endings3 } from '../data/endings.js';
import { paintEra, moodEra } from '../core/EraTiles.js';
import { damageText, forecast, inRange, bestWeapon, rateWeapon, resolveBattle, resolveHeal, mendOf, staffFor } from '../core/Combat.js';
import { planTurn, applyWeapon, tempting } from '../core/AI.js';
import { TIP_COLS } from '../data/tips.js';
import { Tips } from '../core/Tips.js';
import { STAT } from '../data/text.js';
import { Save } from '../core/Save.js';
import { BattleState } from './BattleState.js';
import { InventoryState } from './InventoryState.js';
import { HelpState } from './HelpState.js';
import { FuryState } from './FuryState.js';
import { DuelState } from './DuelState.js';
import { championOf } from '../core/Duel.js';
import { townVal } from '../data/town.js';
import { BONDS, BOND_NAMES, bondOf } from '../data/bonds.js';
import { ALLIES, ALLY_IDS } from '../data/allies.js';
import { FOE_BEASTS } from '../data/duels.js';
import { DescendState } from './DescendState.js';
import { beastOf } from '../data/divine.js';
import { fuseOf } from '../data/fusions.js';
import { BARREL, BARREL_NAMES, blastOf, blasts, blast, foretell } from '../core/Nature.js';
import { FuseState } from './FuseState.js';
import { PromoteState } from './PromoteState.js';
import { resume } from './WorldState.js';
import { reachText, drawArm } from './ItemCard.js';
import { ANYWHERE } from '../data/weapons.js';
import { TitleState } from './TitleState.js';
import { EndState } from './EndState.js';
import { RealmState } from './RealmState.js';
import { settleFight } from '../core/Realm.js';
import { TowerState } from './TowerState.js';
import { World } from '../core/World.js';
import { FilmState } from './FilmState.js';
import { FILM_AFTER } from '../data/films.js';
import { UniteState } from './UniteState.js';
import { unionOf, charge as addForce } from '../core/Unite.js';
import { FORCE, FORCE_MAX } from '../data/unions.js';
import { LootState } from './GearState.js';
import { GEAR_SLOTS } from '../data/gear.js';
import { TITANS } from '../data/titans.js';
import { comeHome } from '../core/Titan.js';
import { comeBack } from '../core/Trial.js';
import { RELICS } from '../data/relics.js';
import { RelicGainState } from './RelicState.js';
import { EvolveState } from './EvolveState.js';
import { stageOf } from '../data/pets.js';

const TILE = 16;
const MARGIN = 4;                     // số hàng ô vẽ thêm ngoài mép trên và dưới
const TIP_Y = 268;                    // dải lời nhắc cho người mới, che HUD dưới
const CRYPT = 'wdpobcALlrhm';        // ô thuộc bộ hầm ngục
const PAD_TOP = 36, PAD_BOTTOM = 52;  // khoảng cuộn thêm để ô ở mép không bị HUD che

/** Nút của môn phái: nút gốc (ACTS) hoặc chiêu `field` trong data/arts.js. */
const actInfo = id => { const a = artOf(id); return a ? { label: a.name, aim: a.aim, note: a.note, col: a.col || SECTS[a.sect].col } : ACTS[id]; };
const sectOfAct = id => artOf(id)?.sect || Object.keys(SECTS).find(s => SECTS[s].acts.includes(id));

export class MapState {
  constructor(world) {
    this.world = world;
    this.mode = 'busy';
    this.selected = this.zone = this.hits = this.origin = this.menu = this.inspect = this.danger = null;
    this.targets = [];
    this.targetIndex = 0;
    this.banner = null;
    this.walkers = new Map();    // uid -> { x, y, dir } khi đang đi
    this.pops = [];
    this.tips = new Tips();
    this.fx = new Fx();
    const lead = world.team('player')[0];
    this.cursor = { x: lead.x, y: lead.y };
    this.cam = { x: 0, y: this.camTarget().y };
  }
  get units() { return this.world.units; }

  async enter() {
    const { world } = this;
    await this.engine.assets.loadEra(world.chapter.era);
    await this.engine.assets.loadLate(world.units);
    for (const u of world.units) if (u.era && !u.titan && u.era !== world.chapter.era) await this.engine.assets.loadEra(u.era);   // trợ tướng giữ dáng thời của mình
    if (world.units.some(beastOf)) await this.engine.assets.loadFusions(world.chapter.era);
    if (world.state.tower || world.state.realm) await this.engine.assets.loadFusions(Math.max(...world.team('player').map(u => u.era || 1)));
    if (world.state.forged) { await this.engine.open(new EraState(world)); delete world.state.forged; }
    if (world.chapter.hunt) await this.engine.assets.loadTitan(world.chapter.hunt);
    this.paintGround();
    this.song = this.units.some(u => u.fury) ? 'fury' : world.chapter.music || 'map';
    this.engine.audio.music(this.song);
    if (world.state.fresh) {
      await this.showBanner(world.chapter.title, 'blue');
      if (world.state.loop && world.chapter.talk.loop) await this.talk('loop');
      await this.talk('intro');
      world.state.fresh = false;
      await this.notice(`${world.chapter.name}. Mục tiêu: ${world.chapter.win.text}.`, { life: 200 });
      await this.showBanner('LƯỢT CỦA BẠN', 'blue');
    }
    if (world.state.phase === 'enemy') return this.enemyPhase();
    this.afterAction();
  }
  talk(id) { return this.world.chapter.talk[id] && this.engine.open(new Dialog(this.world.chapter.talk[id], this.world.cast())); }
  notice(text, opt) { return this.engine.open(new Notice(text, opt)); }
  async showBanner(text, tone) {
    this.banner = { text, tone, k: 0 };
    await this.engine.tween(850, k => { this.banner.k = k; });
    this.banner = null;
  }

  // ------------------------------------------------------------ nhập liệu
  key(action) {
    const { audio } = this.engine;
    if (this.mode === 'busy') return;
    if (this.mode === 'menu') {
      const r = this.menu.key(action);
      if (r === 'move') audio.play('move');
      if (r === 'ok') { audio.play('ok'); this.menu.run(this.menu.value); }
      if (r === 'cancel') { audio.play('cancel'); this.menu.back(); }
      return;
    }
    if (this.mode === 'target') {
      const step = { left: -1, up: -1, right: 1, down: 1 }[action];
      if (step && (action === 'left' || action === 'right') && this.weapons.length > 1) this.cycleWeapon(step);
      else if (step && this.targets.length > 1) this.aim(this.targetIndex + step);
      if (action === 'next') this.toggleSkill();
      if (action === 'ok') this.confirmTarget();
      if (action === 'cancel') { audio.play('cancel'); this.selected.bag = this.bagBefore; this.openActions(); }
      return;
    }
    const dir = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[action];
    if (dir) {
      const { grid } = this.world;
      this.cursor.x = Math.max(0, Math.min(grid.w - 1, this.cursor.x + dir[0]));
      this.cursor.y = Math.max(0, Math.min(grid.h - 1, this.cursor.y + dir[1]));
      audio.play('move');
    }
    if (action === 'ok') this.press();
    if (action === 'cancel') this.release();
    if (action === 'next' && this.mode === 'move' && this.arms.length) this.focusArm(this.arms[this.arms.indexOf(this.lens) + 1] || null);
    if (action === 'next' && this.mode === 'idle') {
      const free = this.world.team('player').filter(u => !u.acted);
      const i = free.findIndex(u => u.x === this.cursor.x && u.y === this.cursor.y), u = free[(i + 1) % free.length];
      if (u) { this.cursor = { x: u.x, y: u.y }; audio.play('move'); }
    }
  }
  tileAt(x, y) {
    const tx = Math.floor((x + this.cam.x) / TILE), ty = Math.floor((y + this.cam.y) / TILE);
    return this.world.grid.inside(tx, ty) ? { x: tx, y: ty } : null;
  }
  move(x, y) {
    if (this.mode === 'menu') { const i = this.menu.hit(x, y); if (i >= 0) this.menu.index = i; return; }
    const t = this.tileAt(x, y);
    if (!t) return;
    if (this.mode === 'idle' || this.mode === 'move') this.cursor = t;
    if (this.mode === 'target') {
      const i = this.targets.findIndex(u => covers(u, t.x, t.y));
      if (i >= 0 && i !== this.targetIndex) this.aim(i);
    }
  }
  click(x, y) {
    if (this.mode === 'busy') return;
    if (this.tips.now && !(this.mode === 'menu' && this.menu.hit(x, y) >= 0)) {   // dải lời nhắc và nút TẮT
      if (y >= TIP_Y - 15 && y < TIP_Y && x < 46) { this.engine.audio.play('cancel'); return this.tips.toggle(); }
      if (y >= TIP_Y) return;
    }
    if (this.mode === 'menu') {
      const i = this.menu.hit(x, y);
      if (i < 0) return this.key('cancel');
      this.menu.index = i;
      return this.key('ok');
    }
    if (this.mode === 'move' && x < 80 && y >= 68 && y < 92 && this.world.canRide(this.selected)) return this.toggleRide();   // nút CƯỠI thần thú
    if (this.mode === 'move' && y < 36 && x >= 80) {   // hàng vũ khí: xem tầm từng món, với Accor là đổi thế
      const slot = this.arms[Math.floor((x - 85) / 24)];
      return slot && this.focusArm(slot === this.lens ? null : slot);
    }
    if (this.mode === 'target') {   // bấm vào bảng dự đoán: đổi vũ khí, bật tuyệt chiêu
      const p = this.forecastBox();
      if (x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h) {
        if (p.arts && y >= p.y + p.arts) return this.toggleSkill(this.moves().filter(m => m !== true)[Math.floor((x - p.x - 5) / 19)]);
        if (p.skill && y >= p.y + p.skill) return this.toggleSkill(true);
        const i = Math.floor((x - p.x - 6) / 24);
        if (p.icons && y >= p.y + p.icons && this.weapons[i]) return this.useWeapon(this.weapons[i]);
        return this.confirmTarget();
      }
    }
    if (this.mode === 'idle' && this.world.canUnite() && x < 80 && y >= 36 && y < 56) return this.unite();   // nút TỔNG LỰC
    const t = this.tileAt(x, y);
    if (!t) return;
    if (this.mode === 'target') {
      const i = this.targets.findIndex(u => covers(u, t.x, t.y));
      if (i < 0) return this.key('cancel');
      if (i !== this.targetIndex) return this.aim(i);
      return this.confirmTarget();
    }
    this.cursor = t;
    this.press();
  }

  /** OK trên bản đồ. */
  press() {
    const { world, cursor } = this, { audio } = this.engine;
    const u = world.unitAt(cursor.x, cursor.y);
    if (this.mode === 'move') {
      const node = this.zone.get(world.grid.key(cursor.x, cursor.y));
      if (node?.stop) { audio.play('ok'); return this.walkSelected(node); }
      if (u?.team === 'enemy') return this.charge(u);
      return this.release();
    }
    if (!u) { this.inspect = null; audio.play('ok'); return this.openSystem(); }
    if (u.team === 'player' && !u.acted) return this.select(u);
    if (u.team === 'enemy' && this.inspect?.unit !== u) {
      audio.play('ok');
      const zone = world.grid.reach(u, this.units), spots = u.ai === 'hold' ? [u] : [...zone.values()].filter(n => n.stop);
      this.inspect = { unit: u, zone: u.ai === 'hold' ? new Map() : zone, hits: this.weaponRange(u, spots) };
      return;
    }
    this.inspect = null;
    this.viewUnit(u);
  }
  release() {
    if (this.mode === 'move') {
      this.engine.audio.play('cancel');
      this.cursor = { ...this.origin };
      this.deselect();
    } else if (this.inspect) { this.inspect = null; this.engine.audio.play('cancel'); }
  }
  deselect() { this.selected = this.zone = this.hits = this.origin = null; this.mode = 'idle'; }

  select(u) {
    const { grid } = this.world;
    this.engine.audio.play('ok');
    this.inspect = null;
    this.selected = u;
    this.origin = { x: u.x, y: u.y };
    delete u.mounted; delete u.dash;
    this.lens = null;
    this.arms = this.armsOf(u);
    this.measure();
    this.mode = 'move';
  }
  /** Tính lại chỗ đi được theo thế đang cầm. walk: đi bộ tới được; ngoài vùng đó chỉ ngựa mới tới. */
  measure(arms) {
    const u = this.selected, { grid } = this.world;
    this.zone = grid.reach(u, this.units);
    this.onFoot = stanceOf(u) === 'LANCE' && !u.ride ? grid.reach({ ...u, bag: [] }, this.units) : this.zone;
    this.hits = this.weaponRange(u, [...this.zone.values()].filter(n => n.stop), arms);
  }
  rode(n) { return !this.onFoot.get(this.world.grid.key(n.x, n.y))?.stop; }
  /** Lên, xuống thần thú ngay tại chỗ, chưa mất lượt: vùng đi được tính lại liền. */
  async toggleRide() {
    const u = this.selected, { world, engine } = this;
    if (!world.ride(u)) { engine.audio.play('cancel'); return this.pop(u, 'CHƯA CÓ CHỖ ĐÁP', '#ffb04a'); }
    this.cursor = { x: u.x, y: u.y };
    const b = beastOf(u);
    engine.audio.play(u.ride ? b.sfx : 'move');
    if (u.ride) { engine.punch(0, 12, 2); this.born = { unit: u, tick: engine.tick }; this.fx.play('circle', b.ride.fx[0], u.x * TILE + 8, u.y * TILE + 14, { back: true, life: 40, scale: 0.5 }); this.pop(u, `CƯỠI ${b.ride.mount}!`, YELLOW); }
    this.persist();
    this.select(u);
  }
  armsOf(u) { return [...weaponsOf(u), ...stavesOf(u)]; }
  /** Xem riêng tầm của một vũ khí khi đang chọn chỗ đi; null là xem chung mọi món. Món được xem cũng là món cầm trên tay. */
  focusArm(slot) {
    const u = this.selected;
    this.lens = slot;
    if (slot) equip(u, u.bag.indexOf(slot));
    this.measure(slot ? [slot] : undefined);
    this.engine.audio.play(slot ? 'ok' : 'move');
  }
  weaponRange(u, spots, arms = this.armsOf(u).filter(s => itemOf(s).maxRange < ANYWHERE)) {   // trượng khắp bản đồ mà tô chung thì xanh kín màn
    const out = new Set();
    for (const slot of arms) {
      const w = itemOf(slot);
      for (const k of this.world.grid.range(spots, w)) out.add(k);
    }
    return out;
  }
  /** Ô đứng tốt nhất để đánh foe bằng một trong các vũ khí `slots`, hoặc null. */
  bestSpot(foe, slots) {
    const u = this.selected, { world } = this, { grid } = world, groundF = world.ground(foe);
    let best = null, top = -Infinity;
    for (const n of this.zone.values()) {
      if (!n.stop) continue;
      const g = grid.at(n.x, n.y), place = g.def * 0.5 + g.avo / 25 - n.cost * 0.05;
      const dash = Grid.path(n).length - 1, rode = this.rode(n);
      for (const slot of slots) {
        if (rode && itemOf(slot).type !== 'LANCE') continue;   // phi ngựa tới thì chỉ dùng được thương
        const score = rateWeapon(u, slot, foe, g, groundF, distance(n, foe), dash) + place;
        if (score > top) { top = score; best = n; }
      }
    }
    return best;
  }
  /** Bấm thẳng vào địch: tự chọn ô đứng và vũ khí tốt nhất rồi mở bảng dự đoán. */
  async charge(foe) {
    const u = this.selected, own = weaponsOf(u), only = own.includes(this.lens) ? [this.lens] : own;
    let spot = this.bestSpot(foe, only) || this.bestSpot(foe, own);
    const lance = !spot && stanceOf(u) && own.find(s => itemOf(s).type === 'LANCE');
    if (lance) {   // đi bộ không tới thì thử lên ngựa
      const before = [...u.bag];
      equip(u, u.bag.indexOf(lance));
      this.measure();
      spot = this.bestSpot(foe, [lance]);
      if (!spot) { u.bag = before; this.measure(); }
    }
    if (!spot) return this.engine.audio.play('cancel');
    this.engine.audio.play('ok');
    await this.walk(u, spot);
    this.openActions();
    this.startTarget('attack', foe, true);
  }
  async walkSelected(node) {
    await this.walk(this.selected, node);
    this.openActions();
  }
  /** node: ô đích trong vùng đi được, hoặc sẵn một đường đi. */
  async walk(u, node) {
    this.mode = 'busy';
    const path = Array.isArray(node) ? node : Grid.path(node);
    for (let i = 1; i < path.length; i++) {
      const [a, b] = [path[i - 1], path[i]];
      if (Math.abs(a.x - b.x) + Math.abs(a.y - b.y) > 1) { this.engine.audio.play('charge'); this.pop(b, 'DỊCH CHUYỂN', '#d0a0ff'); this.cursor = { ...b }; await this.engine.wait(260); continue; }
      const dir = b.x > a.x ? 'right' : b.x < a.x ? 'left' : b.y < a.y ? 'up' : 'down';
      if (i % 2) this.engine.audio.play('step');
      await this.engine.tween(95, k => this.walkers.set(u.uid, { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, dir }));
      this.cursor = { x: b.x, y: b.y };
    }
    this.walkers.delete(u.uid);
    this.place(u, Array.isArray(node) ? node[node.length - 1] : node);
    this.cursor = { x: u.x, y: u.y };
  }
  /** Đặt quân vào ô vừa tới; Accor nhớ đã đi bao xa và có cưỡi ngựa không. */
  place(u, node) {
    u.x = node.x; u.y = node.y;
    if (this.selected !== u) return;
    u.dash = Grid.path(node).length - 1;   // chạy đà cho Long Thương và các thế lao
    if (stanceOf(u)) u.mounted = this.rode(node);
  }

  // ------------------------------------------------------------ menu
  foesInRange(u) {
    const arms = weaponsOf(u).map(itemOf);
    return this.world.team('enemy').filter(o => arms.some(w => inRange(w, distance(u, o))));
  }
  /** Người chữa được, kể cả chính mình; ai yếu nhất thì được ngắm trước. */
  healTargets(u) {
    return this.world.team('player').filter(o => o.hp < o.stats.hp && staffFor(u, o)).sort((a, b) => a.hp / a.stats.hp - b.hp / b.stats.hp);
  }
  popup(items, run, back, at = this.cursor) {
    const sx = at.x * TILE - this.cam.x, sy = at.y * TILE - this.camTarget(at).y;
    this.menu = new Menu(this.engine.assets, items, 0, sy - 10);
    this.menu.x = sx + 24 + this.menu.w > WIDTH - 2 ? Math.max(2, sx - this.menu.w - 8) : sx + 24;
    this.menu.y = Math.max(36, Math.min(HEIGHT - 52 - this.menu.h, this.menu.y));
    this.menu.run = run;
    this.menu.back = back;
    this.mode = 'menu';
  }
  openActions() {
    const u = this.selected, { world } = this, event = world.eventAt(u.x, u.y), items = [];
    if (this.foesInRange(u).length) items.push({ label: 'TẤN CÔNG', value: 'attack' });
    const sick = this.healTargets(u);
    if (sick.length) items.push({ label: sick.length === 1 && sick[0] === u ? 'TỰ CHỮA' : 'CHỮA TRỊ', value: 'heal' });
    if (event) items.push({ label: { chest: 'MỞ RƯƠNG', console: 'CHIẾM QUYỀN MÁY' }[event.type] || 'GHÉ THĂM', value: 'event' });
    if (world.canSeize(u)) items.unshift({ label: 'CHIẾM', value: 'wait' });
    if (world.canFuse(u)) items.push({ label: 'HỢP THỂ', note: `Nhập với ${beastOf(u).forms[beastOf(u).form]} ba lượt: mạnh hẳn lên, có chiêu riêng. Không mất lượt.`, value: 'fuse' });
    if (world.canRide(u) && u.x === this.origin.x && u.y === this.origin.y) items.push({ label: u.ride ? 'XUỐNG ĐẤT' : `CƯỠI ${beastOf(u).ride.mount}`, note: u.ride ? 'Đứng lại xuống đất, đi và đánh như thường. Không mất lượt.' : `${beastOf(u).ride.how} Không mất lượt.`, value: 'ride' });
    const [bomb] = blasts(world, u);
    if (bomb) items.push({ label: 'BẮN NỔ THÙNG', note: `${blastOf(world.chapter.era)} sát lực cho mọi người sát thùng. Trúng ${bomb.foes.length} địch${bomb.mates.length ? `, ${bomb.mates.length} người ta` : ''}.`, value: 'blast' });
    const arts = world.actsOf(u).map(id => ({ label: id === 'revive' ? `HỒI SINH ${world.state.fallen[0].name}` : actInfo(id).label, note: actInfo(id).note, value: `do:${id}` }));
    if (arts[0]?.value.startsWith('do:divine')) items.push({ ...arts.shift(), label: 'THẦN THÚ' });
    if (arts[0]?.value.startsWith('do:ride')) items.splice(1, 0, arts.shift());
    if (arts.length > 2) items.push({ label: 'MÔN PHÁI', value: 'arts' }); else items.push(...arts);
    if (world.canSummon(u)) items.push({ label: 'TRIỆU HỒI', value: 'summon' });
    if (sealOf(u)) items.push({ label: 'THĂNG CẤP', value: 'promote' });
    if (world.ground(u).id === 'shop') items.push({ label: 'MUA BÁN', value: 'shop' });
    items.push({ label: 'TÚI ĐỒ', value: 'item' }, { label: 'ĐỢI', value: 'wait' });
    this.popup(items, v => this.act(v), () => {
      const { x, y } = this.origin;
      u.x = x; u.y = y;
      this.cursor = { x, y };
      this.select(u);
    });
  }
  async act(v) {
    const u = this.selected;
    if (v === 'attack' || v === 'heal') return this.startTarget(v);
    if (v === 'arts') return this.popup(this.world.actsOf(u).filter(id => !artOf(id)?.divine && !artOf(id)?.ride).map(id => ({ label: `${actInfo(id).label} ×${this.world.left(u, id)}`, note: actInfo(id).note, value: `do:${id}` })), w => this.act(w), () => this.openActions());
    if (v.startsWith('do:') && actInfo(v.slice(3)).aim) return this.startTarget(v.slice(3));
    if (v === 'ride') return this.toggleRide();
    if (v === 'wait') { u.acted = true; return this.afterAction(); }
    this.mode = 'busy';
    if (v === 'blast') {
      blast(this.world, u, blasts(this.world, u)[0]);
      this.persist();
      this.engine.audio.play(weaponsOf(u).some(s => itemOf(s).type === 'BOW') ? 'bow' : 'swing');
      await this.engine.wait(220);
      await this.showLand();
      await this.showShots(this.world.shots);
      return this.afterAction();
    }
    if (v === 'fuse') {
      const n = this.world.fuse(u);
      this.persist();
      await this.engine.open(new FuseState(u));
      if (n) await this.showHeals([{ unit: u, amount: n }]);
      return this.openActions();
    }
    if (v.startsWith('do:')) return this.perform(v.slice(3));
    if (v === 'summon') {
      const s = this.world.summon(u);
      this.engine.audio.play('charge');
      this.cursor = { x: s.x, y: s.y };
      this.pop(s, 'XUẤT HIỆN', '#8af0e0');
      this.born = { unit: s, tick: this.engine.tick };
      await this.engine.wait(800);
      return this.afterAction();
    }
    if (v === 'promote') {
      const before = JSON.parse(JSON.stringify(u));
      useItem(u, u.bag.indexOf(sealOf(u)));
      u.acted = true;
      this.persist();
      await this.engine.open(new PromoteState({ ...before, fused: 0 }, { ...u, fused: 0 }));
      return this.afterAction();
    }
    if (v === 'event') {
      const r = this.world.claim(u);
      if (r.ok) {
        this.engine.audio.play('coin');
        this.paintGround();
        if (r.event.text) await this.engine.open(new Dialog([[r.event.who || '', r.event.text]], this.world.cast()));
      }
      await this.notice(r.text);
      return r.ok ? this.afterAction() : this.openActions();
    }
    const r = await this.engine.open(new InventoryState(this.world, u, v === 'shop' ? 'shop' : 'bag'));
    if (r.committed) this.origin = { x: u.x, y: u.y };   // đã mua bán hay bỏ đồ thì không lùi bước được nữa
    if (r.used) { u.acted = true; return this.afterAction(); }
    this.openActions();
  }
  /** Bấm nút của môn phái. */
  async perform(id, target = null) {
    const { world, engine } = this, u = this.selected, r = world.act(u, id, target);
    this.mode = 'busy';
    engine.audio.play(['song', 'revive', 'freeze'].includes(id) ? 'heal' : 'charge');
    if (r.world) { this.persist(r.world); this.banner = null; await this.showBanner('QUAY NGƯỢC', 'blue'); return engine.reset(new MapState(r.world)); }
    if (r.art) return this.showArt(u, r);
    if (r.land) this.paintGround();
    this.cursor = { x: r.unit.x, y: r.unit.y };
    if (['turret', 'decoy', 'beast', 'raise', 'revive'].includes(id)) this.born = { unit: r.unit, tick: engine.tick };
    this.pop(r.unit, r.text, SECTS[sectOfAct(id)].col);
    await engine.wait(650);
    this.afterAction();
  }
  /** Diễn chiêu trên bản đồ: người ra chiêu gọi tên, hiệu ứng của phái nổ lên từng người trúng. */
  async showArt(u, { art, unit, healed, flame }) {
    if (art.divine) await this.engine.open(new DescendState(u));
    const { world, engine } = this, [pal, [one, two]] = art.fx || ART_FX[art.sect], { col } = art.sect ? SECTS[art.sect] : art, at = o => [o.x * TILE + 8, o.y * TILE + 8];
    const shots = world.shots, big = art.uses === 1;
    this.cursor = { x: u.x, y: u.y };
    this.wave = { at: at(this.selected === u && art.aim ? this.targets[this.targetIndex] : u), r: Math.min(art.r || 1, 7), col, tick: engine.tick };
    this.fx.play('circle', pal, at(u)[0], at(u)[1] + 6, { back: true, life: 50, scale: 0.5 });
    this.pop(u, art.name, col);
    if (big) { engine.punch(6, 16, 3); this.dim = engine.tick; }
    if (flame) {   // lửa quét dần ra xa
      engine.audio.play('roar');
      flame.forEach((c, i) => { for (const [d, n] of [[0, art.fx[1][0]], [9, art.fx[1][1]]]) this.fx.play(n, art.fx[0], c.x * TILE + 8, c.y * TILE + 6, { scale: 0.5 + i * 0.06, delay: 10 + i * 6 + d }); });
      this.wave = null;
    }
    await engine.wait(big ? 520 : 320);
    const struck = [...new Set([...shots.map(s => s.unit), ...(art.foe && !flame ? this.near(art, u) : [])])];
    if (struck.length) {
      engine.audio.play({ fire: 'boom', thunder: 'crackle', dark: 'void', ice: 'crackle', wind: 'slice', holy: 'chime' }[pal] || 'heavy');
      struck.forEach((o, i) => { const [x, y] = at(o); this.fx.play(one, pal, x, y, { scale: 0.5, delay: i * 3 }); this.fx.play(two, pal, x, y + 4, { scale: 0.5, delay: i * 3 + 7 }); });
      if (!shots.length) await engine.wait(420);
    }
    const kind = shots[0]?.kind;
    if (kind) await this.showShots(shots);
    if (art.ally) for (const o of world.near(u, 'player', art.r)) this.fx.play('halo', pal, ...at(o), { scale: 0.5 });
    if (art.spawn) { this.born = { unit, tick: engine.tick }; this.fx.play('halo', pal, ...at(unit), { scale: 0.5 }); engine.audio.play('charge'); }
    await this.showHeals(healed);
    await engine.wait(260);
    this.afterAction();
  }
  /** Lính dựng khiên che nhau. */
  async showBrace(u, r) {
    if (!r) return;
    this.cursor = { x: u.x, y: u.y };
    this.wave = { at: [u.x * TILE + 8, u.y * TILE + 8], r: 1, col: r.drill.col, tick: this.engine.tick };
    this.engine.audio.play('charge');
    this.pop(u, r.drill.name, r.drill.col);
    for (const o of r.covered) this.fx.play('guard', 'steel', o.x * TILE + 8, o.y * TILE + 8, { scale: 0.5, delay: 6 });
    await this.engine.wait(520);
  }
  near(art, u) { return this.world.near(art.aim ? this.targets[this.targetIndex] : u, 'enemy', art.r); }
  async viewUnit(u) {
    this.engine.audio.play('ok');
    this.mode = 'busy';
    await this.engine.open(new InventoryState(this.world, u, 'view'));
    this.mode = 'idle';
  }
  openSystem() {
    const { engine } = this, on = v => (v ? 'BẬT' : 'TẮT');
    this.popup([
      ...(this.world.canUnite() ? [{ label: 'TỔNG LỰC!', note: `${unionOf(this.world).name}: đánh mọi quân địch. ${unionOf(this.world).note}`, value: 'unite' }] : []),
      { label: 'HẾT LƯỢT', value: 'end' },
      { label: `VÙNG NGUY HIỂM: ${on(this.danger)}`, value: 'danger' },
      { label: `TUA NHANH: ${on(engine.speed > 1)}`, value: 'fast' },
      { label: `ÂM THANH: ${on(engine.audio.on)}`, value: 'sound' },
      { label: `NHẠC: ${on(engine.audio.musicOn)}`, value: 'music' },
      { label: `HƯỚNG DẪN: ${on(this.tips.on)}`, value: 'tips' },
      { label: 'CÁCH CHƠI', value: 'help' },
      ...(this.world.state.realm ? [{ label: 'BỎ TRẬN NÀY', value: 'yield' }] : []),
      ...(this.world.home ? [{ label: 'RÚT VỀ TRẠI', value: 'flee' }] : []),
      { label: 'MÀN HÌNH ĐẦU', value: 'title' },
    ], v => {
      this.mode = 'idle';
      if (v === 'end') return this.endTurn();
      if (v === 'unite') return this.unite();
      if (v === 'danger') { this.danger = this.danger ? null : this.dangerZone(); return; }
      if (v === 'fast') engine.speed = engine.speed > 1 ? 1 : 2.5;
      if (v === 'sound') engine.audio.on = !engine.audio.on;
      if (v === 'music') { engine.audio.musicOn = !engine.audio.musicOn; engine.audio.schedule(); }
      if (v === 'tips') this.tips.toggle();
      if (v === 'yield') return this.finishRealm(false);
      if (v === 'help') engine.open(new HelpState());
      if (v === 'flee') { const world = this.world.state.trial ? comeBack(this.world, false, World) : comeHome(this.world, false, World).world; Save.write(world.state); return engine.reset(resume(world)); }
      if (v === 'title') engine.reset(new TitleState());
    }, () => { this.mode = 'idle'; });
  }
  dangerZone() {
    const out = new Set();
    for (const e of this.world.team('enemy')) {
      const spots = e.ai === 'hold' ? [e] : [...this.world.grid.reach(e, this.units).values()].filter(n => n.stop);
      for (const k of this.weaponRange(e, spots)) out.add(k);
    }
    return out;
  }

  // ------------------------------------------------------------ chọn mục tiêu
  /** free: vào từ cú bấm thẳng vào địch, nên đổi vũ khí được phép đổi luôn ô đứng cho vừa tầm. */
  startTarget(kind, foe, free = false) {
    this.free = free;
    this.targetKind = kind;
    this.bagBefore = [...this.selected.bag];   // hủy thì trả vũ khí về thứ tự cũ
    this.useSkill = false;
    this.targets = actInfo(kind) ? this.world.actTargets(this.selected, kind) : kind === 'heal' ? this.healTargets(this.selected) : this.foesInRange(this.selected);
    this.mode = 'target';
    this.aim(Math.max(0, this.targets.indexOf(foe)));
  }
  aim(i) {
    this.targetIndex = (i + this.targets.length) % this.targets.length;
    const t = this.targets[this.targetIndex];
    this.cursor = { x: t.x, y: t.y };
    this.engine.audio.play('move');
    if (this.targetKind !== 'attack') { this.weapons = []; return; }
    const u = this.selected, d = distance(u, t);
    const own = weaponsOf(this.free ? { ...u, mounted: false } : u);
    this.weapons = this.bagBefore.filter(s => own.includes(s) && (this.free ? this.bestSpot(t, [s]) : inRange(itemOf(s), d)));   // giữ thứ tự để biểu tượng không nhảy chỗ
    this.best = bestWeapon(u, t, this.world.ground(u), this.world.ground(t), d);
    const use = this.weapons.includes(this.lens) && inRange(itemOf(this.lens), d) ? this.lens : this.best;   // đã chọn món nào thì giữ món đó
    if (use) equip(u, u.bag.indexOf(use));
  }
  useWeapon(slot) {
    const u = this.selected, t = this.targets[this.targetIndex];
    if (this.free) {   // bước sang ô hợp với tầm của vũ khí mới
      const n = this.bestSpot(t, [slot]);
      this.place(u, n);
      this.targets = this.foesInRange(u);
      this.targetIndex = this.targets.indexOf(t);
    }
    equip(u, u.bag.indexOf(slot));
    this.engine.audio.play('ok');
  }
  cycleWeapon(step) {
    const n = this.weapons.length;
    this.useWeapon(this.weapons[(this.weapons.indexOf(equipped(this.selected)) + step + n) % n]);
  }
  /** Tuyệt chiêu của người cầm trượng chỉ có tác dụng với đồng đội đứng gần. */
  canSkill() { return !actInfo(this.targetKind) && skillReady(this.selected) && (this.targetKind === 'attack' || !!skillOf(this.selected).party); }
  /** Mọi đòn đặc biệt bật được lúc này: true là tuyệt chiêu, còn lại là chiêu đánh của phái. */
  moves() { return [...(this.canSkill() ? [true] : []), ...(this.targetKind === 'attack' ? this.world.strikes(this.selected) : [])]; }
  /** move: bật hoặc tắt đúng đòn đó; bỏ trống thì chuyển sang đòn kế tiếp, hết vòng là đánh thường. */
  toggleSkill(move) {
    const list = this.moves(), same = m => m === this.useSkill || (m?.id && m.id === this.useSkill?.id), i = list.findIndex(same);
    if (move === undefined ? !list.length : !list.some(m => m === move || (m.id && m.id === move.id))) return this.engine.audio.play('cancel');
    this.useSkill = move === undefined ? list[i + 1] || false : same(move) ? false : move;
    this.engine.audio.play(this.useSkill ? 'charge' : 'cancel');
  }
  async confirmTarget() {
    const u = this.selected, t = this.targets[this.targetIndex];
    this.engine.audio.play('ok');
    this.mode = 'busy';
    if (actInfo(this.targetKind)) return this.perform(this.targetKind, t);
    if (this.targetKind === 'heal') {
      const slot = staffFor(u, t), near = this.useSkill ? this.partyNear(u) : null, result = resolveHeal(u, t, slot, this.world.rng, near);
      addForce(this.world, FORCE.heal);
      { const id = bondOf(u.defId, t.defId); if (id) this.world.warm(id); }
      this.persist();
      await this.engine.open(new BattleState({ kind: 'heal', a: u, d: t, result, groundA: this.world.ground(u), groundD: this.world.ground(t) }));
      await this.showHeals(result.extra);
    } else await this.fight(u, t, this.useSkill);
    this.afterAction();
  }
  partyNear(u) { return this.world.team('player').filter(o => distance(u, o) <= skillOf(u).party); }
  async fight(a, d, skill = false) {
    const { world } = this;
    if ((a.boss || d.boss) && !world.state.flags.boss) { world.state.flags.boss = true; await this.talk('boss'); }
    const groundA = world.ground(a), groundD = world.ground(d);
    const log = resolveBattle(a, d, groundA, groundD, distance(a, d), world.rng, skill);
    const dead = [a, d].find(u => u.hp <= 0);
    const gold = dead?.team === 'enemy' ? world.bounty(dead) : 0, side = world.aftermath(a, d, log);
    this.persist();
    await this.engine.open(new BattleState({ kind: 'attack', a, d, log, groundA, groundD, distance: distance(a, d), gold }));
    if (log.fury) {
      await this.engine.open(new FuryState(log.fury === 'a' ? a : d));
      this.song = 'fury';
      await this.beastDuel(log.fury === 'a' ? a : d, log.fury === 'a' ? d : a);
    }
    if (log.grown) await this.engine.open(new EvolveState((log.grown === 'a' ? a : d).pet, { owner: log.grown === 'a' ? a : d }));
    if (log.mended?.length) await this.showHeals(log.mended);
    if (log.feast) await this.showHeals([{ unit: a, amount: log.feast }]);
    await this.showLand();
    if (side.length) {   // rìu lan, sét nhảy
      await this.showShots(side);
    }
    world.sweep();
    await this.showTitan();
  }

  /** Trùm thả thú khổng lồ ra thách đấu. Bỏ qua thì không ai được mất gì. */
  async beastDuel(boss, near) {
    const { world, engine } = this, hero = championOf(world, boss, near), foe = FOE_BEASTS[boss.defId];
    if (!hero) return;
    const beast = beastOf(hero), pick = await engine.open(new Choice(`${boss.name} thả ${foe.name} ra thách đấu. ${beast.forms[beast.form]} của ${hero.name} gầm lên đáp lại.`, [{ value: 'go', label: 'NGHÊNH CHIẾN' }, { value: 'no', label: 'KHÔNG ĐẤU' }], world.cast()[hero.defId]));
    if (pick !== 'go') { world.state.flags.duel = 'skip'; return; }
    const won = await engine.open(new DuelState(hero, boss, { era: world.chapter.era || 1, rng: world.rng, hard: !!world.state.hard, bonus: townVal(world.state.town, 'stable') }));
    const shots = world.settleDuel(hero, boss, won);
    this.persist();
    this.pop(won ? boss : hero, won ? 'CHOÁNG!' : 'BỊ THƯƠNG', won ? '#ffe14a' : '#ff9a8a');
    await this.showShots(shots);
  }
  /** Diễn những gì vừa xảy ra với mặt đất: cháy, đóng băng, sập cầu, nổ thùng. */
  async showLand() {
    const list = (this.world.reacts || []).splice(0), { engine } = this;
    if (!list.length) return;
    const FX = { fire: ['burst', 'fire', 'breath'], ice: ['spikes', 'ice', 'crackle'], thunder: ['zap', 'thunder', 'crackle'], boom: ['blast', 'fire', 'boom'], splash: ['burst', 'ice', 'heavy'], fall: ['quake', 'dust', 'heavy'], mend: ['halo', 'gold', 'ok'] };
    this.cursor = { x: list[0].x, y: list[0].y };
    for (const kind of new Set(list.map(r => r.kind))) engine.audio.play(FX[kind][2]);
    if (list.some(r => r.kind === 'boom')) engine.punch(8, 24, 4);
    for (const [i, r] of list.entries()) {
      const [name, pal] = FX[r.kind];
      this.fx.play(name, pal, r.x * TILE + 8, r.y * TILE + 8, { scale: r.kind === 'boom' ? 0.8 : 0.5, delay: i * 4 });
      this.pop(r, r.text, r.col);
    }
    await engine.wait(520);
  }
  /** Diễn mọi thứ gây sát thương ngoài trận tay đôi: sét nhảy, trụ bắn, bẫy, lửa, độc, pháo rơi. */
  async showShots(list) {
    if (!list?.length) return;
    const COL = { bolt: '#8fe0ff', shot: '#ffe08a', support: '#ffe08a', trap: '#ffb04a', fire: '#ff8a3a', venom: '#b0ef5a', shell: '#ff6a4a', guard: '#c8d0e0', splash: '#8fd8ff', breath: '#8ad8ff', art: '#ffd84a' }, first = list[0].kind;
    this.engine.audio.play({ bolt: 'crackle', shot: 'thrust', support: 'thrust', shell: 'boom', fire: 'boom', venom: 'claw' }[first] || 'cleave');
    this.arcs = list.map(s => ({ kind: s.kind, col: COL[s.kind] || '#ffb04a', from: s.from ? { x: s.from.x, y: s.from.y } : null, to: { x: s.unit.x, y: s.unit.y }, life: 26 }));
    for (const s of list) this.pop(s.unit, `-${s.amount}`, COL[s.kind] || '#ffb04a');
    if (['shell', 'fire', 'shot'].includes(first)) this.cursor = { x: list[0].unit.x, y: list[0].unit.y };
    await this.engine.wait(600);
  }

  // ------------------------------------------------------------ lượt chơi
  /** Lưu sau mỗi hành động đã chốt; nạp lại sẽ tiếp tục đúng chỗ này. */
  persist(w = this.world) {
    if (w.state.tower) return Save.writeTower({ run: w.snapshot() });
    if (w.state.realm) return Save.writeRealm({ run: w.snapshot() });
    if (w.home) return Save.write({ ...w.home, hunting: w.snapshot() });   // trận săn: ván truyện đứng chờ ở trại
    if (w.chapter.gate) return;   // Cổng Thời Đại không đụng tới ván chính
    Save.write(w.snapshot());
  }
  async afterAction() {
    this.tips.learn();
    this.selected = this.zone = this.hits = this.origin = this.menu = null;
    this.targets = [];
    this.mode = 'busy';
    await this.showNews();
    if (this.world.outcome()) return this.finish();
    if (this.danger) this.danger = this.dangerZone();
    this.persist();
    if (this.world.team('player').every(u => u.acted)) return this.endTurn();
    this.mode = 'idle';
  }
  /** Lên bậc môn phái: chưởng môn khen một câu. */
  async showNews() {
    await this.showBonds();
    for (const u of this.world.team('player')) for (const news of (u.news || []).splice(0)) {
      const [id, i] = news.split(':'), s = SECTS[id], r = rankIn(u, id), art = artOf(news), rose = TASK_STEPS.includes(UNLOCK[i]);
      if (!art) continue;
      this.engine.audio.play('win');
      await this.notice(`${u.name} học được ${art.name}! ${art.note}`, { life: 260 });
      if (rose) await this.notice(`${u.name} lên bậc ${RANKS[r - 1]} phái ${s.name}. ${r === 3 ? `"${s.master}"` : 'Phép của phái mạnh thêm.'}`, { life: 220 });
    }
  }
  /** Có cặp vừa lên bậc thân thiết: báo một câu. */
  async showBonds() {
    const { world, engine } = this;
    for (const id of (world.state.close || []).splice(0)) {
      const [a, b] = BONDS[id].pair.map(k => world.find(k)), lv = world.bondLv(id);
      engine.audio.play('win');
      for (const u of [a, b]) if (u) { this.fx.play('halo', 'holy', u.x * TILE + 8, u.y * TILE + 14, { scale: 0.4 }); this.heartUp(u); }
      await this.notice(`${world.cast()[BONDS[id].pair[0]].name} và ${world.cast()[BONDS[id].pair[1]].name} đã thành ${BOND_NAMES[lv]}! ${lv === 1 ? 'Đứng cạnh nhau dễ trúng, dễ né hơn.' : lv === 2 ? `Mở đòn đánh đôi ${BONDS[id].name}.` : 'Đánh đôi thường hơn và đau hơn.'}`, { life: 220 });
    }
    delete world.state.close;
  }
  heartUp(u) { this.pops.push({ x: u.x * TILE + 8, y: u.y * TILE - 6, heart: true, life: 60 }); }
  async endTurn() {
    this.tips.learn();
    this.mode = 'busy';
    this.inspect = null;
    this.danger = null;
    const pals = new Set(this.world.pairs().flatMap(([a, b]) => [a, b]));
    for (const u of pals) this.heartUp(u);
    const aimed = this.world.state.aim, healed = this.world.nextPhase();
    await this.titanStrike();
    if (aimed) this.boom = { at: aimed, tick: this.engine.tick };
    this.persist();
    if (aimed) { this.engine.audio.play('boom'); await this.engine.wait(420); this.boom = null; }
    await this.showLand();
    await this.showShots(this.world.shots);
    await this.showTitan();
    await this.showNews();
    await this.showHeals(healed);
    if (this.world.outcome()) return this.finish();
    await this.enemyPhase();
  }
  async enemyPhase() {
    const { world, engine } = this;
    this.mode = 'busy';
    engine.audio.music('enemy');
    await this.showBanner('LƯỢT ĐỊCH', 'red');
    const near = u => Math.min(...world.team('player').map(p => distance(u, p)));
    const order = world.team('enemy').filter(u => !u.acted).sort((a, b) => near(a) - near(b)).map(u => u.uid);
    for (const uid of order) {
      const u = this.units.find(o => o.uid === uid && o.hp > 0);
      if (!u) continue;
      if (u.frozen) {
        this.cursor = { x: u.x, y: u.y };
        this.pop(u, u.boss && !u.iced ? 'CHOÁNG' : 'ĐÓNG BĂNG', '#a8e4ff');
        engine.audio.play('crackle');
        await engine.wait(520);
        u.acted = true;
        continue;
      }
      const plan = planTurn(world, u), bomb = tempting(world, u, plan);
      if (bomb) {
        this.cursor = { x: bomb.x, y: bomb.y };
        await engine.wait(320);
        blast(world, u, bomb);
        await this.showLand();
        await this.showShots(world.shots);
        this.persist();
        continue;
      }
      if (plan.target || plan.node.prev) {
        this.cursor = { x: u.x, y: u.y };
        await engine.wait(180);
        const go = world.approach(u, plan);
        plan.target = go.target;
        if (go.path.length > 1) await this.walk(u, go.path);
        await this.showShots(world.shots);
        if (plan.target) {
          applyWeapon(u, plan);
          this.cursor = { x: plan.target.x, y: plan.target.y };
          await engine.wait(200);
          await this.fight(u, plan.target, skillReady(u) || world.drill(u) || false);
        }
      }
      if (!plan.target && u.hp > 0) await this.showBrace(u, world.brace(u));
      u.acted = true;
      if (world.outcome()) return this.finish();
      this.persist();
    }
    const healed = world.nextPhase();
    this.persist();
    engine.audio.music(this.song);
    await this.showBanner('LƯỢT CỦA BẠN', 'blue');
    await this.showLand();
    await this.showShots(world.shots);
    await this.showHeals(healed);
    if (world.arrived) {
      for (const p of world.arrived.units) { this.cursor = { x: p.x, y: p.y }; engine.audio.play('step'); await engine.wait(450); }
      await this.notice(world.arrived.text, { life: 160 });
    }
    if (world.state.quake?.length) await this.warnTitan();
    const lead = world.find(world.chapter.lose.unit);
    this.cursor = { x: lead.x, y: lead.y };
    this.mode = 'idle';
  }
  async showHeals(list) {
    if (!list.length) return;
    this.engine.audio.play('heal');
    for (const { unit, amount } of list) this.pop(unit, `+${amount}`);
    await this.engine.wait(700);
  }
  pop(u, text, color = '#a8f07a') { this.pops.push({ x: u.x * TILE + 8, y: u.y * TILE - 6, text, color, life: 60 }); }
  /** Xong một tầng tháp: thắng thì chọn phúc lành, thua thì hết lượt leo. */
  async finishFloor(win) {
    const { engine, world } = this, { floor } = world.state.tower, { best, runs } = Save.readTower(), done = win ? floor : floor - 1;
    world.state.tower.cleared = win;
    Save.writeTower({ best: Math.max(best, done), ...(win ? { run: world.snapshot() } : { run: null, runs: runs + 1 }) });
    engine.audio.music(null);
    engine.audio.play(win ? 'win' : 'lose');
    await this.showBanner(win ? `XONG TẦNG ${floor}!` : 'GỤC NGÃ', win ? 'blue' : 'red');
    engine.reset(new TowerState(win ? 'bless' : 'over', new World(world.snapshot()), done > best));
  }
  /** Xong trận trong Chinh Phạt: về lại bàn cờ thiên hạ. */
  async finishRealm(win) {
    const { engine, world } = this, done = settleFight(world, win);
    Save.writeRealm({ run: done.world.snapshot() });
    engine.audio.music(null);
    engine.audio.play(win ? 'win' : 'lose');
    await this.showBanner(win ? 'CHIẾN THẮNG!' : 'THẤT BẠI', win ? 'blue' : 'red');
    engine.reset(new RealmState(done.world, done));
  }
  /** Cả đội cùng ra đòn: phim, rồi sát lực hiện trên bản đồ. */
  async unite() {
    const { world, engine } = this;
    this.mode = 'busy';
    this.danger = this.inspect = null;
    const lead = world.team('player')[0], scene = world.ground(lead).scene, r = world.unite();
    this.persist();
    await engine.open(new UniteState(r, { era: world.chapter.era || 1, scene }));
    engine.punch(8, 24, 6);
    await this.showShots(r.hits);
    if (r.healed.length) await this.showHeals(r.healed);
    await this.showTitan();
    this.afterAction();
  }
  /** Xong trận săn khổng lồ: thắng thì lĩnh thưởng, thua thì về trại y như lúc đi. */
  async finishHunt(win) {
    const { engine, world } = this, { name } = TITANS[world.chapter.hunt], core = world.units.find(u => u.titan === 'core') || this.core;
    engine.audio.music(null);
    delete world.state.quake;
    if (win && core) await this.collapse(core);
    engine.audio.play(win ? 'win' : 'lose');
    await this.showBanner(win ? 'HẠ KHỔNG LỒ!' : 'RÚT LUI', win ? 'blue' : 'red');
    await this.talk(win ? 'win' : 'lose');
    const { world: home, prize } = comeHome(world, win, World);
    Save.write(home.state);
    await this.notice(win ? `Hạ ${name}! Nhận ${prize.gold} vàng và ${prize.ore} thép sao. ${prize.first ? 'Lần đầu hạ nó nên thưởng lớn.' : 'Qua màn sau lại săn được tiếp.'}` : `${name} vẫn đứng đó. Đội về trại, không mất gì. Nhớ chặt tay trước, tránh ô đỏ rồi hãy đánh lõi.`, { life: 420 });
    if (prize) await engine.open(new LootState(prize.gear, GEAR_SLOTS.filter(k => [...home.units, ...(home.state.away || [])].some(u => u.gear?.[k] === `${world.chapter.hunt}_${k}`) || home.state.vault?.[`${world.chapter.hunt}_${k}`]).length));
    engine.reset(resume(home));
  }
  /** Xong nhiệm vụ thần khí: thắng thì tướng cầm món của mình về, thua thì về trại y như lúc đi. */
  async finishTrial(win) {
    const { engine, world } = this, { id } = world.state.trial;
    engine.audio.music(null);
    engine.audio.play(win ? 'win' : 'lose');
    await this.showBanner(win ? 'TÌM THẤY RỒI!' : 'RÚT LUI', win ? 'blue' : 'red');
    await this.talk(win ? 'win' : 'lose');
    const home = comeBack(world, win, World), hero = home.find(id);
    Save.write(home.state);
    if (win) { await engine.assets.loadEra(hero.era || 1); await engine.open(new RelicGainState(hero)); } else await this.notice(`${hero.name} chưa lấy được ${RELICS[id].name}. Đội về trại, không mất gì, lúc nào cũng đi lại được.`, { life: 320 });
    engine.reset(resume(home));
  }
  /** Khổng lồ sụp xuống từng mảng. */
  async collapse(u) {
    const { engine } = this, x = (u.x + 1.5) * TILE, y = u.y * TILE;
    this.cursor = { x: u.x + 1, y: u.y + 1 };
    this.fall = engine.tick;
    for (let i = 0; i < 9; i++) {
      this.fx.play(i % 3 ? 'burst' : 'blast', i % 2 ? 'fire' : TITANS[this.world.chapter.hunt].pal, x + ((i * 47) % 130) - 65, y - 30 + ((i * 31) % 90), { scale: 0.7 + (i % 3) * 0.3 });
      engine.audio.play(i % 2 ? 'boom' : 'heavy');
      engine.punch(4, 14, 5);
      await engine.wait(230);
    }
    await engine.wait(300);
  }
  /** Ô đỏ đầu lượt: nói tên chiêu sắp giáng xuống. */
  async warnTitan() {
    const { quake } = this.world.state;
    this.engine.audio.play('charge');
    await this.notice(`${TITANS[this.world.chapter.hunt].name} chuẩn bị ${quake.map(q => q.name).join(', ')}! Rời khỏi ô đỏ trước khi hết lượt.`, { life: 130 });
  }
  /** Hết lượt ta: chiêu khổng lồ giáng xuống các ô đỏ. */
  async titanStrike() {
    const list = (this.world.struck || []).splice(0), { engine } = this;
    if (!list.length) return;
    const { pal } = TITANS[this.world.chapter.hunt];
    for (const q of list) {
      if (!q.cells.length) continue;
      const mid = q.cells[Math.floor(q.cells.length / 2)];
      this.cursor = { x: mid[0], y: mid[1] };
      this.swing = { by: q.by, tick: engine.tick };
      await engine.wait(260);
      engine.punch(10, 30, 7);
      engine.audio.play('boom');
      q.cells.forEach(([x, y], i) => { if (q.cells.length < 12 || i % 3 === 0) this.fx.play(i % 2 ? 'burst' : 'quake', pal, x * TILE + 8, y * TILE + 10, { scale: 0.42, delay: (i % 7) * 3 }); });
      await engine.wait(560);
    }
    this.swing = null;
  }
  /** Tay gãy, lõi lộ, tay mọc lại. */
  async showTitan() {
    const list = (this.world.news || []).splice(0), { engine, world } = this;
    if (!list.length) return;
    const { name, pal } = TITANS[world.chapter.hunt], core = world.find(world.chapter.hunt);
    for (const n of list) {
      if (n.kind === 'break') {
        const x = n.side === 'left' ? 2 : 11;
        this.cursor = { x, y: 6 };
        for (const [i, dx] of [0, 16, 28].entries()) this.fx.play('blast', i % 2 ? pal : 'fire', x * TILE + dx, 70 + i * 14, { scale: 0.8, delay: i * 5 });
        engine.audio.play('boom'); engine.punch(12, 26, 7);
        await this.showBanner(n.side === 'left' ? 'GÃY TAY TRÁI!' : 'GÃY TAY PHẢI!', 'blue');
      }
      if (n.kind === 'open' && core) {
        this.cursor = { x: core.x + 1, y: core.y };
        this.fx.play('halo', 'gold', (core.x + 1.5) * TILE, core.y * TILE + 20, { scale: 1 });
        engine.audio.play('crackle');
        await this.notice(`${name} choáng váng, LÕI LỘ RA! Dồn hết sức đánh lõi đi.`, { life: 170 });
      }
      if (n.kind === 'regrow' && core) {
        this.cursor = { x: core.x + 1, y: core.y };
        engine.audio.play('roar'); engine.punch(8, 34, 6);
        for (const x of [40, 192]) this.fx.play('halo', pal, x, 88, { scale: 0.9 });
        await this.showBanner('PHA HAI!', 'red');
        await this.notice(`${name} gầm lên, tay mọc lại và gọi thêm quân. Chặt tay lần nữa, lõi sẽ gục được!`, { life: 200 });
      }
    }
  }
  async finish() {
    const { engine, world } = this, win = world.outcome() === 'win', { gate, choice } = world.chapter, last = win && !!world.chapter.ending;
    this.mode = 'busy';
    if (world.state.tower) return this.finishFloor(win);
    if (world.state.realm) return this.finishRealm(win);
    if (world.home) return world.state.trial ? this.finishTrial(win) : this.finishHunt(win);
    if (gate) { if (win) Save.passGate(world.chapter.id); } else if (!win) Save.write(world.restart().state);
    engine.audio.music(null);
    if (win && world.chapter.hunt && this.core) await this.collapse(this.core);
    engine.audio.play(win ? 'win' : 'lose');
    await this.showBanner(win ? 'CHIẾN THẮNG!' : 'THẤT BẠI', win ? 'blue' : 'red');
    await this.talk(win ? 'win' : 'lose');
    if (win && choice) {   // tha hay giết: nhớ cả đời, quyết định cái kết
      const pick = await engine.open(new Choice(choice.text, choice.options.map(([value, label]) => ({ value, label })), this.world.cast()[choice.who]));
      world.state.story[choice.key] = pick;
      await engine.open(new Dialog(choice.options.find(([v]) => v === pick)[2], this.world.cast()));
    }
    const joiner = win && !gate && ALLY_IDS.find(id => ALLIES[id].from === world.chapter.id && !world.state.allies?.[id]);
    if (joiner === 'chancellor') { if (world.state.story.chancellor === 'spare') { world.recruit(joiner); await this.notice('MẠC SẦU theo làm TRỢ TƯỚNG. Vào trại chọn ĐỒNG HÀNH để mang theo.', { life: 260 }); } } else if (joiner) {
      const a = ALLIES[joiner], cast = world.cast(), pick = await engine.open(new Choice(a.ask, [{ value: 'yes', label: 'THU NHẬN' }, { value: 'no', label: `ĐỂ ĐI (+${a.gold} G)` }], cast[joiner]));
      if (pick === 'yes') world.recruit(joiner); else world.state.gold += a.gold;
      await engine.open(new Dialog(a[pick], cast));
      if (pick === 'yes') { engine.audio.play('level'); await this.notice(`${cast[joiner].name} theo làm TRỢ TƯỚNG! Vào trại chọn ĐỒNG HÀNH để mang theo.`, { life: 260 }); }
    }
    let ending = null;
    if (last) ending = await engine.open(new Choice(world.chapter.ending.text, ({ part2: endings2, part3: endings3 }[world.chapter.ending.from] || endingsOf)(world.state.story).map(id => ({ value: id, label: ENDINGS[id].pick })), world.cast().accor));
    if (last) { Save.passEnding(ending); world.state.story.ending = ending; }
    const next = win && !gate ? world.next() : null;   // TIẾP TỤC sẽ về trại trước màn kế, hoặc trước màn vừa thua
    if (next) Save.write(next.state);
    if (last && !next) Save.clear();
    if (gate) {
      await this.notice(win ? `Đã vượt ${world.chapter.name} sau ${world.state.turn} lượt!` : 'Cổng khép lại. Hãy thử lại với hệ khác.', { life: 400 });
      return engine.reset(new TitleState());
    }
    if (!win) {
      await this.notice(`Thua ở lượt ${world.state.turn}. Giữ Accor ở hàng sau khi máu thấp, sắm thêm đồ ở trại rồi chọn TIẾP TỤC để thử lại.`, { life: 400 });
      return engine.reset(new TitleState());
    }
    const hurt = (world.state.fallen || []).map(u => u.name);
    await this.notice(`Thắng sau ${world.state.turn} lượt. ${hurt.length ? `${hurt.join(', ')} bị thương, sẽ trở lại ở màn sau.` : 'Không ai ngã xuống!'}${next ? ` Nhặt được ${world.oreGain()} thép sao để rèn vũ khí.` : ''}`, { life: 400 });
    const film = FILM_AFTER[world.chapter.id];
    const show = film && (() => engine.open(new FilmState(film, { story: world.state.story, loop: world.state.loop })));
    if (last) return engine.reset(new EndState(world, ending, next && (async () => { await show(); engine.reset(resume(next)); })));   // hết một phần lớn thì sang luôn phần sau
    if (film) await show();
    engine.reset(resume(next));
  }

  // ------------------------------------------------------------ vẽ
  /** Ngón tay kéo bản đồ (dx, dy điểm ảnh); trả về false nếu lúc này không kéo được. Con trỏ hoặc chế độ đổi thì khung hình lại theo con trỏ. */
  pan(dx, dy) {
    if (!['idle', 'move', 'target'].includes(this.mode)) return false;
    const { grid } = this.world, w = grid.w * TILE, h = grid.h * TILE, hold = (n, lo, hi) => Math.max(lo, Math.min(Math.max(lo, hi), n));
    this.cam = { x: w <= WIDTH ? this.cam.x : hold(this.cam.x + dx, 0, w - WIDTH), y: hold(this.cam.y + dy, -PAD_TOP, h - HEIGHT + PAD_BOTTOM) };
    this.free = { cam: { ...this.cam }, at: `${this.mode},${this.cursor.x},${this.cursor.y}` };
    return true;
  }
  camTarget(at = this.cursor) {
    const { grid } = this.world, w = grid.w * TILE, h = grid.h * TILE;
    const pick = (c, view, size, lo, hi) => Math.max(lo, Math.min(Math.max(lo, size - view + hi), c - view / 2));
    return { x: w <= WIDTH ? (w - WIDTH) / 2 : pick(at.x * TILE + 8, WIDTH, w, 0, 0), y: pick(at.y * TILE + 8, HEIGHT, h, -PAD_TOP, PAD_BOTTOM) };
  }
  update() {
    this.tips.look(this);
    if (this.free && this.free.at !== `${this.mode},${this.cursor.x},${this.cursor.y}`) this.free = null;
    const t = this.free?.cam || this.camTarget();
    for (const k of ['x', 'y']) {
      this.cam[k] += (t[k] - this.cam[k]) * 0.1;
      if (Math.abs(t[k] - this.cam[k]) < 0.5) this.cam[k] = t[k];
    }
    this.fx.update(1);
    for (const p of this.pops) p.life--;
    this.pops = this.pops.filter(p => p.life > 0);
  }

  /** Vẽ phần địa hình tĩnh một lần ra canvas phụ; gọi lại khi rương mở. */
  paintGround() {
    const { grid, chapter, state } = this.world, { assets } = this.engine;
    this.painted = grid;
    const cv = document.createElement('canvas');
    cv.width = grid.w * TILE; cv.height = (grid.h + MARGIN * 2) * TILE;
    const g = cv.getContext('2d'), code = this.codeAt = (x, y) => { const Y = Math.max(0, Math.min(grid.h - 1, y)), c = grid.code(x, Y); return c === BARREL ? chapter.grid[Y][x] : c === '@' ? chapter.under : c; };   // ngoài mép thì lặp lại hàng cuối
    g.translate(0, MARGIN * TILE);
    const put = (n, x, y, opt) => assets.draw(g, n, x * TILE, y * TILE, opt);
    const slice = (name, x, y, sx, sy, w, h) => {
      const s = assets.manifest.sprites[name];
      g.drawImage(assets.atlas, s.x + sx, s.y + sy, w, h, x * TILE + sx, y * TILE + sy, w, h);
    };
    for (let y = -MARGIN; y < grid.h + MARGIN; y++) for (let x = 0; x < grid.w; x++) {
      const edge = code(x, y), c = edge === 'E' && y < 0 ? 'O' : edge, noise = Math.abs(x * 7 + y * 13 + x * y) % 10;
      if (chapter.base && 'VSFEHKGB'.includes(c)) paintEra(g, chapter.base, x, y, noise, code);
      else if ('.,MVSFTRPOE'.includes(c)) put(noise === 3 ? 'tile_grass_3' : noise === 6 ? 'tile_grass_2' : 'tile_grass_0', x, y);
      if ('CKH'.includes(c) && !(chapter.base && c !== 'C')) put(`tile_floor_${1 + Math.abs(x + y) % 2}`, x, y);
      if (c === ',') put(`tile_flower_${Math.abs(x + y) % 4}`, x, y);
      if (c === 'T') put(`tile_forest_${(x + y) % 2 ? 1 : 0}`, x, y);
      if (c === 'M') put(`tile_mountain_${noise % 3}`, x, y);
      if (c === 'R') this.paintRoad(put, slice, x, y);
      if (c === '#') {
        put(`tile_wall_${noise % 3 === 0 ? 3 : 4}`, x, y);
        const corner = code(x, y + 1) !== '#' && (code(x - 1, y) !== '#' || code(x + 1, y) !== '#') && code(x, y - 1) === '#';
        if (corner) put('tile_tower_base_0', x, y);
      }
      if (c === 'G') put('tile_wall_door_0', x, y);
      if (c === 'F') put('tile_tower_top_0', x, y);
      if (c === 'V') put(state.done[`${x},${y}`] ? 'tile_house_8' : 'tile_house_6', x, y);
      if (c === 'S') put('tile_shop_0', x, y);
      if (c === 'H') put(state.done[`${x},${y}`] || !chapter.events[`${x},${y}`] ? 'tile_chest_open_0' : 'tile_chest_closed_0', x, y);
      if (c === 'K') {
        const X = x * TILE, Y = y * TILE;
        for (const [col, a, b, w, h] of [['#5f1418', 0, 0, 16, 16], ['#8f2024', 2, 0, 12, 16], ['#3a2410', 3, 1, 10, 13], [GOLD, 4, 0, 8, 12], ['#c2453a', 5, 2, 6, 7], ['#a07a2a', 3, 9, 10, 4]]) { g.fillStyle = col; g.fillRect(X + a, Y + b, w, h); }
      }
      if (c === 'B') put('tile_bridge_v_0', x, y);
      if (c === 'P') put(`tile_pine_${noise % 2 ? 0 : 2}`, x, y);
      if (c === 'O') put(`tile_rock_${noise % 2 ? 1 : 3}`, x, y);
      if (c === 'E') put('tile_cave_1', x, y);
      if (c === '~') this.paintMarsh(g, put, x, y);
      if (c && CRYPT.includes(c)) this.paintCrypt(g, put, x, y, c, noise);
      if (c) paintEra(g, c, x, y, noise, code);
      if (chapter.towns?.at.includes(`${x},${y}`)) put(state.done[`${x},${y}`] ? 'tile_flag_1' : 'tile_flag_0', x, y - 0.5);
    }
    if (chapter.theme?.tint) { g.fillStyle = chapter.theme.tint; g.fillRect(0, -MARGIN * TILE, cv.width, cv.height); }
    g.fillStyle = 'rgba(8,12,24,.45)';
    g.fillRect(0, -MARGIN * TILE, cv.width, MARGIN * TILE);
    g.fillRect(0, grid.h * TILE, cv.width, MARGIN * TILE);
    this.ground = cv;
  }
  paintMarsh(g, put, x, y) {
    put(`tile_shallow_${Math.abs(x + y) % 2}`, x, y);
    const X = x * TILE, Y = y * TILE, land = (dx, dy) => { const c = this.codeAt(x + dx, y + dy); return c && c !== '~' && c !== 'B'; };
    g.fillStyle = 'rgba(52,72,34,.62)'; g.fillRect(X, Y, 16, 16);
    g.fillStyle = '#7f9a4a';   // cỏ lác
    if ((x * 5 + y * 3) % 4 === 0) for (const [a, h] of [[4, 5], [6, 7], [8, 4]]) g.fillRect(X + a, Y + 12 - h, 1, h);
    g.fillStyle = '#3c4a22';
    if (land(0, -1)) g.fillRect(X, Y, 16, 2);
    if (land(0, 1)) g.fillRect(X, Y + 14, 16, 2);
    if (land(-1, 0)) g.fillRect(X, Y, 2, 16);
    if (land(1, 0)) g.fillRect(X + 14, Y, 2, 16);
  }
  /** Lăng mộ: nền đá, tường, dung nham và đồ vật đặt trên nền. */
  paintCrypt(g, put, x, y, c, noise) {
    const X = x * TILE, Y = y * TILE, { state, chapter } = this.world, below = this.codeAt(x, y + 1);
    if (c === 'w') {
      if (below && below !== 'w') return put(`tile_dungeon_wall_${noise % 4}`, x, y);
      g.fillStyle = '#17161f'; g.fillRect(X, Y, 16, 16);
      g.fillStyle = '#34323f';   // viền nóc tường
      if (this.codeAt(x, y - 1) && this.codeAt(x, y - 1) !== 'w') g.fillRect(X, Y, 16, 2);
      for (const [d, a] of [[-1, 0], [1, 14]]) { const n = this.codeAt(x + d, y); if (n && n !== 'w') g.fillRect(X + a, Y, 2, 16); }
      return;
    }
    if ('Lrl'.includes(c)) {
      put(c === 'L' ? `tile_lava_${Math.abs(x + y) % 2}` : noise === 4 ? 'tile_basalt_crack_1' : 'tile_basalt_0', x, y);
      if (c === 'r') put('tile_spire_0', x, y);
      if (c === 'l') {   // mép nóng sát dung nham
        g.fillStyle = '#e8641a';
        if (this.codeAt(x, y - 1) === 'L') g.fillRect(X, Y, 16, 1);
        if (this.codeAt(x, y + 1) === 'L') g.fillRect(X, Y + 15, 16, 1);
        if (this.codeAt(x - 1, y) === 'L') g.fillRect(X, Y, 1, 16);
        if (this.codeAt(x + 1, y) === 'L') g.fillRect(X + 15, Y, 1, 16);
      }
      return;
    }
    put(noise === 7 ? 'tile_crypt_moss_0' : `tile_crypt_floor_${[0, 2, 3, 4, 2][Math.abs(x * 3 + y * 5) % 5]}`, x, y);
    if (this.codeAt(x, y - 1) === 'w') { g.fillStyle = 'rgba(8,8,18,.4)'; g.fillRect(X, Y, 16, 4); }   // bóng chân tường
    const thing = { o: 'tile_column_0', b: 'tile_brazier_0', c: 'tile_coffin_0', A: 'tile_altar_0', p: 'tile_rune_0', m: 'tile_merchant_0' }[c];
    if (thing) put(thing, x, y);
    if (c === 'h') put(state.done[`${x},${y}`] || !chapter.events[`${x},${y}`] ? 'tile_crypt_chest_1' : 'tile_crypt_chest_0', x, y);
  }
  /** Ánh sáng và sương: chạy mỗi khung hình, vẽ trên quân. */
  drawMood(ctx) {
    const { grid, chapter } = this.world, { tick } = this.engine, w = grid.w * TILE, h = grid.h * TILE;
    moodEra(ctx, grid, tick);
    this.drawMarks(ctx);
    if (chapter.theme?.mist) for (let i = 0; i < 9; i++) {
      const r = 34 + (i * 17) % 26, span = w + r * 4, x = (i * 97 + tick * (0.12 + (i % 3) * 0.05)) % span - r * 2, y = (i * 61) % h;
      ctx.fillStyle = 'rgba(214,230,232,.055)';
      for (let k = 0; k < 3; k++) for (let j = -4; j <= 4; j++) { const half = Math.round((r - k * 9) * Math.sqrt(1 - (j / 5) ** 2) * 1.5); ctx.fillRect(Math.round(x - half), Math.round(y + j * (6 - k)), half * 2, 6 - k); }
    }
    if (chapter.theme?.dark) {
      const pulse = 0.5 + 0.5 * Math.sin(tick / 22);
      for (let y = 0; y < grid.h; y++) for (let x = 0; x < grid.w; x++) {
        const c = grid.code(x, y), X = x * TILE + 8, Y = y * TILE + 8;
        if (c === 'L' && (x * 7 + y * 11 + Math.floor(tick / 30)) % 9 === 0) { ctx.fillStyle = '#ffe27a'; ctx.fillRect(X - 3, Y - 2 - Math.floor(tick % 30 / 10), 3, 2); }
        if (c === 'b') for (const [r, a] of [[26, 0.05], [17, 0.07], [9, 0.1]]) { ctx.fillStyle = `rgba(255,170,60,${a * (0.8 + pulse * 0.4)})`; ctx.beginPath(); ctx.arc(X, Y - 2, r, 0, 7); ctx.fill(); }
        if (c === 'p' || c === 'A') { ctx.fillStyle = `rgba(170,80,255,${0.08 + pulse * 0.1})`; ctx.fillRect(x * TILE, y * TILE, 16, 16); }
      }
    }
  }
  /** Lửa, bẫy của ta và ô pháo địch đang ngắm. */
  drawMarks(ctx) {
    const { state } = this.world, { tick } = this.engine, spot = k => k.split(',').map(n => n * TILE);
    for (const k in state.scorch || {}) {   // vết cháy
      const [X, Y] = spot(k);
      ctx.fillStyle = 'rgba(20,14,12,.42)'; for (const [a, b, w, h] of [[4, 5, 8, 7], [2, 7, 12, 4], [6, 3, 4, 10]]) ctx.fillRect(X + a, Y + b, w, h);
      ctx.fillStyle = '#3a3230'; for (const [a, b] of [[5, 6], [9, 9], [7, 11]]) ctx.fillRect(X + a, Y + b, 2, 1);
    }
    for (const [k, f] of Object.entries(state.fade || {})) if (f.n === 1 && tick % 40 < 20) { const [X, Y] = spot(k); ctx.fillStyle = 'rgba(255,255,255,.5)'; for (const [a, b, w, h] of [[3, 4, 5, 1], [7, 5, 1, 4], [8, 9, 5, 1], [5, 9, 1, 4]]) ctx.fillRect(X + a, Y + b, w, h); }   // băng sắp vỡ
    const bomb = this.mode === 'menu' && this.menu.value === 'blast' && blasts(this.world, this.selected)[0];
    if (bomb) for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) this.tint(ctx, this.world.grid.key(bomb.x + x, bomb.y + y), `rgba(255,90,20,${0.3 + 0.14 * Math.sin(tick / 6)})`, '#ffd84a');
    for (const k in state.land || {}) if (state.land[k] === BARREL) this.drawBarrel(ctx, ...spot(k));
    for (const k in state.fires || {}) {
      const [X, Y] = spot(k);
      for (let i = 0; i < 4; i++) { const h = 4 + Math.round(Math.abs(Math.sin(tick / 7 + i * 1.9 + X)) * 7), x = X + 1 + i * 4; for (const [c, w, q] of [['#c8281a', 4, h], ['#ff8a2a', 3, h * 0.7], ['#ffe07a', 1, h * 0.4]]) { ctx.fillStyle = c; ctx.fillRect(x, Y + 15 - Math.round(q), w, Math.round(q)); } }
    }
    for (const k in state.traps || {}) { const [X, Y] = spot(k); for (const [c, a, b, w, h] of [[INK, 2, 9, 12, 5], ['#8a94a8', 3, 10, 10, 1], ['#c8d0e0', 3, 7, 1, 3], ['#c8d0e0', 6, 7, 1, 3], ['#c8d0e0', 9, 7, 1, 3], ['#c8d0e0', 12, 7, 1, 3]]) { ctx.fillStyle = c; ctx.fillRect(X + a, Y + b, w, h); } }
    if (!this.world.outcome()) for (const q of state.quake || []) for (const [x, y] of q.cells) this.tint(ctx, this.world.grid.key(x, y), `rgba(255,30,20,${0.24 + 0.16 * Math.sin(tick / 6)})`, '#ffd0a0');   // khổng lồ sắp giáng xuống
    for (const p of state.aim || []) {
      for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (this.world.grid.inside(p.x + dx, p.y + dy)) this.tint(ctx, this.world.grid.key(p.x + dx, p.y + dy), `rgba(255,30,20,${0.22 + 0.16 * Math.sin(tick / 6)})`, '#ffd0a0');
      const X = p.x * TILE + 8, Y = p.y * TILE + 8, r = 9 + Math.round(Math.sin(tick / 8) * 2);
      ctx.fillStyle = '#ffef9a'; for (const [x, y, w, h] of [[-r, 0, 5, 1], [r - 4, 0, 5, 1], [0, -r, 1, 5], [0, r - 4, 1, 5]]) ctx.fillRect(X + x, Y + y, w, h);
    }
    if (this.boom) for (const p of this.boom.at) {
      const k = (tick - this.boom.tick) / 24, X = p.x * TILE + 8, Y = p.y * TILE + 8;
      for (const [c, r] of [['rgba(255,90,20,.7)', 30], ['rgba(255,200,80,.8)', 20], ['rgba(255,255,255,.9)', 11]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(X, Y, Math.max(0, r * Math.sin(Math.min(1, k) * 3.1)), 0, 7); ctx.fill(); }
    }
  }
  /** Thùng nổ, mỗi thời đại một kiểu. */
  drawBarrel(ctx, X, Y) {
    const e = this.world.chapter.era || 1, { tick } = this.engine, box = (c, a, b, w, h) => { ctx.fillStyle = c; ctx.fillRect(X + a, Y + b, w, h); };
    box('rgba(6,8,20,.4)', 2, 13, 12, 3);
    if (e < 4) {
      const [dark, mid, lit, hoop] = [['#4a2814', '#8a5428', '#c88a4a', '#5a6070'], ['#3a2a20', '#6a4a30', '#a87a4a', '#d99a26'], ['#5a0c10', '#b8242a', '#f06a4a', '#e8e0d0']][e - 1];
      box(INK, 3, 0, 10, 15); box(INK, 2, 2, 12, 11); box(mid, 3, 2, 10, 11); box(mid, 4, 1, 8, 13); box(lit, 4, 2, 3, 11); box(dark, 11, 2, 2, 11); box(hoop, 3, 4, 10, 1); box(hoop, 3, 10, 10, 1);
      box('#ffd84a', 7, 6, 2, 3); box('#ff7a1a', 6, 7, 4, 2);
    } else {
      const glow = 0.5 + 0.5 * Math.sin(tick / 12), c = e === 4 ? ['#0c4a56', '#3ae8ff', '#e0ffff'] : ['#46248a', '#c88aff', '#ffe8ff'];
      ctx.globalAlpha = 0.18 + 0.16 * glow; box(c[1], -2, -2, 20, 18); ctx.globalAlpha = 1;
      if (e === 4) { box(INK, 3, 1, 10, 14); box('#5c6886', 4, 2, 8, 2); box('#5c6886', 4, 12, 8, 2); box(c[0], 5, 4, 6, 8); box(c[1], 6, 5, 4, 6); box(c[2], 7, 6, 1, 4); }
      else { box(INK, 6, -1, 4, 16); box(INK, 4, 2, 8, 12); box(INK, 3, 5, 10, 7); box(c[0], 4, 6, 8, 5); box(c[0], 5, 3, 6, 10); box(c[1], 6, 1, 3, 12); box(c[2], 7, 3, 1, 6); }
    }
    if (tick % 90 < 6) box('#ffffff', 5, 3, 1, 2);
  }
  paintRoad(put, slice, x, y) {
    const { grid } = this.world, link = (dx, dy) => 'RBGE'.includes(this.codeAt(x + dx, y + dy) || '-');
    const n = link(0, -1), e = link(1, 0), s = link(0, 1), w = link(-1, 0), count = n + e + s + w;
    if (count >= 3) {
      put('tile_road_x_0', x, y);   // ngã ba: che nhánh không dùng bằng mép cỏ của đường thẳng
      if (!n) slice('tile_road_h_0', x, y, 0, 0, 16, 5);
      if (!s) slice('tile_road_h_0', x, y, 0, 12, 16, 4);
      if (!w) slice('tile_road_v_0', x, y, 0, 0, 4, 16);
      if (!e) slice('tile_road_v_0', x, y, 12, 0, 4, 16);
      return;
    }
    if (n && e) return put('tile_road_ur_0', x, y);
    if (n && w) return put('tile_road_ul_0', x, y);
    if (s && e) return put('tile_road_dr_0', x, y);
    if (s && w) return put('tile_road_dl_0', x, y);
    if (n || s) return put(s && !n && y > 0 ? 'tile_road_end_d_0' : 'tile_road_v_0', x, y);
    if (w && !e && x < grid.w - 1) return put('tile_road_end_l_0', x, y);
    if (e && !w && x > 0) return put('tile_road_end_l_0', x, y, { flip: true });
    put('tile_road_h_0', x, y);
  }
  drawWater(ctx) {
    const { grid } = this.world, { assets, tick } = this.engine, step = Math.floor(tick / 28);
    for (let y = 0; y < grid.h; y++) for (let x = 0; x < grid.w; x++) {
      if (grid.code(x, y) !== 'W') continue;
      const X = x * TILE, Y = y * TILE;
      assets.draw(ctx, `tile_water_${(x + y + step) % 3}`, X, Y);
      const bank = (dx, dy) => { const c = grid.code(x + dx, y + dy); return c && c !== 'W' && c !== 'B'; };
      if (bank(0, -1)) { ctx.fillStyle = '#4b5b2b'; ctx.fillRect(X, Y, 16, 2); ctx.fillStyle = '#1d3f66'; ctx.fillRect(X, Y + 2, 16, 1); }
      if (bank(0, 1)) { ctx.fillStyle = '#8fd0e6'; ctx.fillRect(X, Y + 13, 16, 1); ctx.fillStyle = '#4b5b2b'; ctx.fillRect(X, Y + 14, 16, 2); }
    }
  }

  spriteFor(u) {
    const { assets, tick } = this.engine, set = assets.unitSet(u, 'map'), w = this.walkers.get(u.uid);
    if (!w) return { name: `${set}_idle_${[0, 1, 2, 1][Math.floor(tick / 18 + u.x) % 4]}` };
    const f = Math.floor(tick / 7);
    if (w.dir === 'up' && assets.has(`${set}_back_0`)) return { name: `${set}_back_${f % 4}` };
    if (w.dir === 'left' || w.dir === 'right') {
      const flip = w.dir === 'left';
      return assets.has(`${set}_walk_0`) ? { name: `${set}_walk_${f % 2}`, flip } : { name: `${set}_side_${f % 4}`, flip };
    }
    return { name: `${set}_idle_${f % 4}` };
  }
  /** Thân khổng lồ rồi tới hai tay; tay đang có chiêu thì giơ lên, tay gãy thì không vẽ. */
  drawTitan(ctx) {
    const { assets, tick } = this.engine, { world } = this, id = world.chapter.hunt, core = world.units.find(u => u.titan === 'core'), won = this.fall !== undefined;
    if (core) this.core = core;
    if (!core && !this.core) return;
    const arms = world.units.filter(u => u.titan && u !== core && u.hp > 0), open = !core || !arms.length, k = Math.floor(tick / 30) % 2;
    const sink = won ? Math.min(90, (tick - this.fall) * 0.55) : 0, jit = won ? (tick % 4 < 2 ? 2 : -2) : core?.frozen && tick % 6 < 2 ? 1 : 0, y = 118 - 160;
    if (won && sink > 88) return;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, -80, 240, 200); ctx.clip();
    const arm = side => {
      const a = arms.find(u => u.titan === side);
      if (!a) return;
      const up = world.state.quake?.some(q => q.by === side) && !(this.swing?.by === side && tick - this.swing.tick > 14);
      assets.draw(ctx, `${id}_${side}_${up ? 1 : 0}`, 0, y + (up ? Math.round(Math.sin(tick / 7) * 2) : k));
    };
    const behind = '25'.includes(id[5]);
    ctx.fillStyle = 'rgba(6,8,20,.42)'; for (const [a, b, w] of [[52, 108, 136], [40, 111, 160], [58, 115, 124]]) ctx.fillRect(a, b, w, 4);
    if (behind) { arm('left'); arm('right'); }
    assets.draw(ctx, `${id}_${open ? 'open' : 'body'}_${k}`, jit, y + sink);
    if (!behind) { arm('left'); arm('right'); }
    if (core?.frozen) for (let i = 0; i < 4; i++) { const a = tick / 14 + i * 1.57; assets.text(ctx, '*', 120 + Math.cos(a) * 30, -14 + Math.sin(a) * 8, { color: YELLOW, bold: true, shadow: 'outline' }); }
    ctx.restore();
  }
  /** Khung ngắm và thanh máu của từng phần. */
  drawPart(ctx, u) {
    const x = u.x * TILE, w = u.size * TILE, y = u.y * TILE, r = u.hp / u.stats.hp, Y = y + w - 5;
    ctx.fillStyle = INK; ctx.fillRect(x + 3, Y, w - 6, 5);
    ctx.fillStyle = u.shield ? '#8a94b4' : r > 0.5 ? '#8be04a' : r > 0.25 ? '#ffd23a' : '#ff5a3a'; ctx.fillRect(x + 4, Y + 1, Math.max(1, Math.round((w - 8) * r)), 3);
    if (u.floor) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 4 + Math.round((w - 8) * u.floor / u.stats.hp), Y, 1, 5); }   // vạch pha hai
    if (u.shield) { ctx.fillStyle = INK; ctx.fillRect(x + w / 2 - 5, Y - 11, 11, 10); ctx.fillStyle = '#c8d4f4'; ctx.fillRect(x + w / 2 - 4, Y - 10, 9, 5); ctx.fillRect(x + w / 2 - 3, Y - 5, 7, 2); ctx.fillRect(x + w / 2 - 1, Y - 3, 3, 1); }   // còn tay che
  }
  drawUnits(ctx) {
    const { assets, tick } = this.engine;
    this.pal = this.selected ? this.world.mateOf(this.selected)?.mate : null;
    const list = this.units.filter(u => u.hp > 0).map(u => ({ u, p: this.walkers.get(u.uid) || u })).sort((a, b) => a.p.y - b.p.y);
    if (this.world.chapter.hunt) this.drawTitan(ctx);
    for (const { u, p } of list) {
      if (u.titan) { this.drawPart(ctx, u); continue; }
      const big = u.size || 1, x = Math.round(p.x * TILE + 8 * big), y = Math.round((p.y + big - 1) * TILE + 15);
      ctx.fillStyle = u.team === 'player' ? 'rgba(20,60,190,.55)' : 'rgba(180,20,20,.55)';
      ctx.fillRect(x - 6, y - 3, 12, 4); ctx.fillRect(x - 7, y - 2, 14, 2);
      const { name, flip } = this.spriteFor(u);
      const bob = this.selected === u && this.mode === 'move' ? Math.abs(Math.round(Math.sin(tick / 6) * 2)) : 0;
      const done = u.acted && u.team === this.world.state.phase, rise = this.born?.unit === u ? Math.min(1, (tick - this.born.tick) / 40) : 1;
      if (u.demon) { ctx.fillStyle = `rgba(255,30,40,${0.3 + 0.12 * Math.sin(tick / 6)})`; ctx.fillRect(x - 9, y - 1, 18, 3); ctx.fillRect(x - 7, y + 2, 14, 1); }
      // Thần thú: hiện khi chủ đang được trỏ tới, đang đi, hoặc đứng riêng; đội đứng sát nhau thì ẩn bớt cho dễ nhìn
      const near = this.selected === u || this.walkers.has(u.uid) || (this.cursor.x === u.x && this.cursor.y === u.y);
      const beast = !u.decoy && !u.fused && !u.ride && (near || !list.some(o => o.u !== u && o.u.team === 'player' && Math.abs(o.p.x - p.x) + Math.abs(o.p.y - p.y) < 2)) && beastOf(u);
      if (beast) assets.stand(ctx, `divinemap_${beast.id}_${beast.form}_${Math.floor((tick + x * 3) / 26) % 2}`, x + (flip ? 5 : -5), y - 7 + Math.round(Math.sin(tick / 24 + x) * 1.5), { flip, alpha: done ? 0.5 : 0.92, mode: done ? 'gray' : null });
      if (u.pet && u.team === 'player' && !u.guest && !u.decoy) assets.stand(ctx, `petmap_${u.pet.id}_${stageOf(u.pet)}_${Math.floor((tick + x) / 20) % 2}`, x + (flip ? 9 : -9), y - 2 + (this.walkers.has(u.uid) ? -Math.abs(Math.round(Math.sin(tick / 4) * 2)) : 0), { flip, mode: done ? 'gray' : null });
      if (big > 1) {   // trùm chiếm nhiều ô
        const s = assets.manifest.sprites[name], k = s.w >= 40 ? 1 : 2, w = (s.fw || s.w) * k, h = (s.fh || s.h) * k;   // thần thú nguyên thủy đã vẽ to sẵn
        ctx.fillStyle = 'rgba(180,20,20,.45)'; ctx.fillRect(x - 15, y - 5, 30, 6);
        assets.draw(ctx, name, x - w / 2, y - h + Math.round(Math.sin(tick / 20) * 2), { flip, scale: k, mode: done ? 'gray' : u.tone || null });
      } else if (u.ride) {
        const flap = Math.floor(tick / 14) % 2, mode = done ? 'gray' : null, up = Math.round(Math.sin(tick / 18) * 1.5);
        assets.mount(ctx, u.defId, beastOf(u).form, flap, x, y + 2 - bob - up, { map: true, flip, mode, alpha: rise }, (X, Y) => assets.stand(ctx, name, X, Y, { flip, mode, alpha: isHidden(u) ? 0.62 : 1 }));
      } else assets.stand(ctx, name, x, y - bob + Math.round((1 - rise) * 10), { flip, mode: done ? 'gray' : u.tone || null, alpha: (isHidden(u) ? 0.62 : 1) * rise });
      if (u.demon && !done) assets.stand(ctx, name, x, y - bob, { flip, mode: '#ff1a2a', alpha: 0.28 });
      if (u.frozen || u.chill) {
        assets.stand(ctx, name, x, y - bob, { flip, mode: '#8fd8ff', alpha: u.frozen ? 0.6 : 0.3 });
        ctx.fillStyle = '#e8faff';
        for (const [i, h] of u.frozen ? [[-7, 7], [-4, 4], [5, 8], [2, 4]] : [[-7, 3], [6, 3]]) { ctx.fillRect(x + i, y - h, 2, h); }
      }
      if (u.venom) { ctx.fillStyle = tick % 40 < 20 ? '#b0ef5a' : '#6aa820'; for (let i = 0; i < u.venom; i++) ctx.fillRect(x - 8 + i * 3, y - 22 - (i + (tick >> 4)) % 2, 2, 2); }
      if (u.watch && this.world.state.phase === 'enemy') { ctx.fillStyle = '#a8f07a'; ctx.fillRect(x + 4, y - 24, 5, 1); ctx.fillRect(x + 6, y - 26, 1, 5); }
      if (fuseOf(u)) assets.text(ctx, String(u.fused), x + 9, y - 30, { color: tick % 30 < 15 ? '#ffffff' : fuseOf(u).col, bold: true, shadow: 'outline' });
      if (u.life) assets.text(ctx, String(u.life), x + 6, y - 26, { color: '#7af0d0', shadow: 'outline' });
      if (u.hp < u.stats.hp && !u.decoy) {
        ctx.fillStyle = INK; ctx.fillRect(x - 7, y, 14, 3);
        ctx.fillStyle = u.hp / u.stats.hp > 0.5 ? '#8be04a' : u.hp / u.stats.hp > 0.25 ? '#ffd23a' : '#ff5a3a';
        ctx.fillRect(x - 6, y + 1, Math.max(1, Math.round(12 * u.hp / u.stats.hp)), 1);
      }
      if ((u.fury || !u.acted) && skillReady(u) && tick % 24 < 16) {   // sẵn sàng tung tuyệt chiêu
        ctx.fillStyle = INK; ctx.fillRect(x - 9, y - 24, 5, 7);
        ctx.fillStyle = '#ff7a1a'; ctx.fillRect(x - 8, y - 21, 3, 3); ctx.fillStyle = YELLOW; ctx.fillRect(x - 7, y - 23, 1, 4);
      }
      if (u.team === 'enemy' && u.boon?.wall > 0) { ctx.fillStyle = INK; ctx.fillRect(x - 10, y - 12, 7, 8); ctx.fillStyle = '#dfe6f4'; ctx.fillRect(x - 9, y - 11, 5, 4); ctx.fillRect(x - 8, y - 7, 3, 2); }
      if (this.pal?.uid === u.uid && u !== this.selected) heart(ctx, x - 4, y - 32 + (tick % 40 < 20 ? 0 : 1), '#ff6a9a');
      if (u.boss) { ctx.fillStyle = INK; ctx.fillRect(x + 3, y - 25, 7, 6); ctx.fillStyle = YELLOW; ctx.fillRect(x + 4, y - 22, 5, 2); for (const i of [0, 2, 4]) ctx.fillRect(x + 4 + i, y - 24, 1, 2); }
    }
  }
  /** Chiêu bản đồ đang trỏ tới trong menu, hoặc đang ngắm. */
  get artShown() { return this.mode === 'menu' ? artOf(String(this.menu.value).slice(3)) : this.mode === 'target' ? artOf(this.targetKind) : null; }
  get note() { return this.mode === 'menu' ? this.menu.items[this.menu.index].note : this.mode === 'target' ? artOf(this.targetKind)?.note || this.useSkill?.note || (this.targetKind === 'attack' ? foretell(this.world, this.selected, this.targets[this.targetIndex]) || this.duoNote() : null) : null; }
  /** Lúc ngắm: có bạn thân đứng cạnh thì cho biết khả năng đánh đôi. */
  duoNote() {
    const m = this.world.mateOf(this.selected);
    return m ? m.odds ? `${m.mate.name} đứng cạnh: ${m.odds}% ra đòn ${BONDS[m.id].name}.` : `${m.mate.name} đứng cạnh: dễ trúng, dễ né hơn.` : null;
  }
  drawNote(ctx) {
    const foe = this.mode === 'idle' && this.inspect?.unit, drill = foe && drillOf(foe);
    if (drill) {   // đang xem một tên địch: chiêu của nó
      const { assets } = this.engine, rows = wrap(drill.note, 36), h = 20 + rows.length * 12;
      panel(ctx, 2, TIP_Y - h - 18, 236, h, 'red');
      assets.text(ctx, `CHIÊU: ${drill.name}`, 10, TIP_Y - h - 14, { bold: true, shadow: INK, color: foe.drilled ? '#c8a0a8' : YELLOW });
      assets.text(ctx, foe.drilled ? 'ĐÃ DÙNG' : 'MỘT LẦN', 230, TIP_Y - h - 14, { align: 'right', shadow: INK, color: CREAM });
      rows.forEach((row, i) => assets.text(ctx, row, 10, TIP_Y - h - 1 + i * 12, { shadow: INK, color: CREAM }));
      return;
    }
    if (!this.note) return;
    panel(ctx, 2, TIP_Y, 236, 50, 'dark');
    wrap(this.note, TIP_COLS).forEach((row, i) => this.engine.assets.text(ctx, row, 12, TIP_Y + 5 + i * 14, { shadow: INK, color: CREAM }));
  }
  /** Vòng sóng lan ra từ người vừa tung chiêu. */
  drawWave(ctx) {
    if (!this.wave) return;
    const { at: [x, y], r, col, tick } = this.wave, k = (this.engine.tick - tick) / 36;
    if (k >= 1) { this.wave = null; return; }
    const R = (r + 0.6) * TILE * (1 - (1 - k) ** 2);
    for (const [d, c, s] of [[0, '#ffffff', 2], [-3, col, 3], [-8, col, 2]]) { ctx.fillStyle = c; ctx.globalAlpha = 1 - k; for (let i = 0, n = Math.max(24, R * 2); i < n; i++) { const a = i / n * Math.PI * 2; if (R + d > 0) ctx.fillRect(Math.round(x + Math.cos(a) * (R + d)), Math.round(y + Math.sin(a) * (R + d)), s, s); } }
    ctx.globalAlpha = 1;
  }
  tint(ctx, k, fill, edge) {
    const { grid } = this.world, x = k % grid.w * TILE, y = Math.floor(k / grid.w) * TILE;
    ctx.fillStyle = fill; ctx.fillRect(x, y, 16, 16);
    ctx.fillStyle = edge;
    for (let i = 1; i < 15; i += 3) { ctx.fillRect(x + i, y + 1, 2, 1); ctx.fillRect(x + i, y + 14, 2, 1); ctx.fillRect(x + 1, y + i, 1, 2); ctx.fillRect(x + 14, y + i, 1, 2); }
  }
  drawZones(ctx) {
    const BLUE = ['rgba(40,96,255,.42)', 'rgba(190,220,255,.85)'], RED = ['rgba(230,30,30,.40)', 'rgba(255,200,180,.8)'];
    if (this.danger) for (const k of this.danger) this.tint(ctx, k, 'rgba(200,20,60,.24)', 'rgba(255,120,120,.3)');
    const z = this.mode === 'move' ? this : this.inspect;
    if (z) {
      const { grid } = this.world, blue = new Set([...z.zone.values()].filter(n => n.stop).map(n => grid.key(n.x, n.y)));
      for (const k of z.hits) if (!blue.has(k)) this.tint(ctx, k, ...RED);
      for (const k of blue) this.tint(ctx, k, ...BLUE);
      const node = this.mode === 'move' && this.zone.get(grid.key(this.cursor.x, this.cursor.y));
      if (node?.stop && this.arms.length) {   // đứng ở ô đang trỏ thì đánh tới đâu
        const arm = this.lens || equipped(this.selected);
        if (arm) for (const k of grid.range([node], itemOf(arm))) this.tint(ctx, k, 'rgba(255,214,60,.34)', 'rgba(255,240,170,.9)');
      }
      if (node?.stop) { ctx.fillStyle = CREAM; for (const p of Grid.path(node)) ctx.fillRect(p.x * TILE + 7, p.y * TILE + 7, 3, 3); }
    }
    const plan = this.artShown;
    if (plan?.line) {
      const u = this.selected, aimed = this.mode === 'target' && this.targets[this.targetIndex];
      for (const o of aimed ? [aimed] : this.world.actTargets(u, plan.id)) for (const c of this.world.flameOn(u, o)) this.tint(ctx, this.world.grid.key(c.x, c.y), plan.fx[0] === 'fire' ? 'rgba(255,110,30,.5)' : 'rgba(110,170,255,.5)', 'rgba(255,240,170,.9)');
    } else if (plan && !(plan.r > 9)) {   // vùng của chiêu đang xem
      const { grid } = this.world, c = plan.aim && this.mode === 'target' ? this.targets[this.targetIndex] : this.selected, r = plan.aim && this.mode !== 'target' ? plan.range : plan.r;
      for (let y = 0; y < grid.h; y++) for (let x = 0; x < grid.w; x++) if (distance({ x, y }, c) <= r) this.tint(ctx, grid.key(x, y), plan.foe ? 'rgba(255,120,40,.4)' : 'rgba(80,220,120,.34)', 'rgba(255,240,170,.8)');
    }
    if (this.mode === 'target') {   // tầm của món đang cầm, đổi món là đổi theo
      const arm = actInfo(this.targetKind) ? null : this.targetKind === 'heal' ? staffFor(this.selected, this.targets[this.targetIndex]) : equipped(this.selected);
      if (arm) for (const k of itemOf(arm).maxRange < ANYWHERE ? this.world.grid.range([this.selected], itemOf(arm)) : this.targets.map(o => this.world.grid.key(o.x, o.y))) this.tint(ctx, k, this.targetKind === 'heal' ? 'rgba(80,220,120,.3)' : 'rgba(255,170,40,.42)', 'rgba(255,240,170,.9)');
    }
    if (this.mode === 'target') for (const t of this.targets) for (let i = 0; i < (t.size || 1) ** 2; i++) this.tint(ctx, this.world.grid.key(t.x + i % (t.size || 1), t.y + Math.floor(i / (t.size || 1))), t.team === 'player' ? 'rgba(50,200,90,.45)' : RED[0], CREAM);
  }
  /** Mũi tên chỉ ô phải chiếm. */
  drawGoal(ctx) {
    const { win } = this.world.chapter;
    if (win.type === 'gather') for (const k of Object.keys(this.world.chapter.events)) if (!this.world.state.done[k]) { const [x, y] = k.split(','); this.engine.assets.text(ctx, '▼', x * TILE + 8, y * TILE - 9 + Math.round(Math.sin(this.engine.tick / 12) * 2), { align: 'center', color: YELLOW, shadow: 'outline' }); }
    if (win.type !== 'seize') return;
    const y = win.y * TILE - 9 + Math.round(Math.sin(this.engine.tick / 12) * 2);
    this.engine.assets.text(ctx, '▼', win.x * TILE + 8, y, { align: 'center', color: YELLOW, shadow: 'outline' });
  }
  drawCursor(ctx) {
    if (this.walkers.size) return;
    const o = this.engine.tick % 40 < 20 ? 0 : 1, x = this.cursor.x * TILE - 1 - o, y = this.cursor.y * TILE - 1 - o, s = 18 + o * 2;
    for (const [col, g] of [[INK, 1], [YELLOW, 0]]) {
      ctx.fillStyle = col;
      for (const [cx, cy, dx, dy] of [[x, y, 1, 1], [x + s, y, -1, 1], [x, y + s, 1, -1], [x + s, y + s, -1, -1]]) {
        ctx.fillRect(dx > 0 ? cx - g : cx - 6 - g, dy > 0 ? cy - g : cy - 2 - g, 6 + g * 2, 2 + g * 2);
        ctx.fillRect(dx > 0 ? cx - g : cx - 2 - g, dy > 0 ? cy - g : cy - 6 - g, 2 + g * 2, 6 + g * 2);
      }
    }
  }
  /** Tia sét nhảy và vệt rìu lan giữa các ô. */
  drawArcs(ctx) {
    this.arcs = (this.arcs || []).filter(a => a.life-- > 0);
    for (const { from, to, life, kind, col } of this.arcs) {
      const x = to.x * TILE + 8, y = to.y * TILE + 6;
      if (kind === 'shot' || kind === 'support') { const x0 = from.x * TILE + 8, y0 = from.y * TILE + 6, k = Math.min(1, (26 - life) / 12); for (let i = 0; i < 5; i++) { const q = Math.max(0, k - i * 0.05); ctx.fillStyle = i ? col : '#fff'; ctx.fillRect(Math.round(x0 + (x - x0) * q) - 1, Math.round(y0 + (y - y0) * q) - 1, 3, 2); } continue; }
      if (kind !== 'bolt') { ctx.fillStyle = life % 4 < 2 ? '#ffffff' : col; for (let i = -6; i <= 6; i++) ctx.fillRect(x + i, y + Math.round(i * i / 9) - 4, 2, 2); continue; }
      const x0 = from.x * TILE + 8, y0 = from.y * TILE + 6, n = 14;
      for (let i = 0; i <= n; i++) {
        const k = i / n, j = i % n ? (Math.random() - 0.5) * 7 : 0;
        ctx.fillStyle = i % 3 ? '#8fe0ff' : '#ffffff';
        ctx.fillRect(Math.round(x0 + (x - x0) * k + j), Math.round(y0 + (y - y0) * k + j), 2, 3);
      }
    }
  }
  /** Mũi tên nhảy trên ô mà lời nhắc đang nói tới. */
  drawPointer(ctx) {
    const p = this.tips.now?.at?.(this);
    if (p) this.engine.assets.text(ctx, '▼', p.x * TILE + 8, p.y * TILE - 26 + Math.round(Math.abs(Math.sin(this.engine.tick / 10)) * 5), { align: 'center', bold: true, color: YELLOW, shadow: 'outline' });
  }
  /** Hàng vũ khí trên cùng khi chọn chỗ đi: bấm (hoặc Q) để xem tầm từng món. */
  drawArms(ctx) {
    if (this.world.canRide(this.selected)) {   // nút lên, xuống thần thú
      const { ride } = this.selected, hot = !ride && this.engine.tick % 60 < 30;
      const label = ride ? 'XUỐNG ĐẤT' : `CƯỠI ${beastOf(this.selected).ride.mount}`;
      panel(ctx, 2, 70, 76, 20, ride ? 'blue' : 'red');
      this.engine.assets.text(ctx, label, 40, 74, { align: 'center', bold: true, shadow: INK, color: hot ? YELLOW : CREAM });
    }
    if (!this.arms.length) return;
    const { assets } = this.engine, put = (t, y, opt) => assets.text(ctx, t, 221, y, { align: 'center', bold: true, shadow: INK, ...opt });
    panel(ctx, 80, 2, 158, 34);
    this.arms.forEach((s, i) => {
      const x = 85 + i * 24, on = s === this.lens;
      ctx.fillStyle = on ? YELLOW : INK; ctx.fillRect(x, 8, 22, 22);
      ctx.fillStyle = on ? '#3a7ae8' : '#16306e'; ctx.fillRect(x + 1, 9, 20, 20);
      drawArm(ctx, assets, itemOf(s), x + 3, 11);
    });
    const stance = this.selected.ride ? { name: beastOf(this.selected).ride.style, note: beastOf(this.selected).ride.look } : styleOf(this.selected);
    if (stance.name) {   // đổi vũ khí là đổi thế
      panel(ctx, 80, 36, 158, 32, 'dark');
      assets.text(ctx, stance.name, 88, 39, { bold: true, color: YELLOW, shadow: INK });
      assets.text(ctx, stance.note.length > 24 ? wrap(stance.note, 24)[0] : stance.note, 88, 52, { shadow: INK });
    }
    put(this.lens ? 'TẦM' : 'XEM', 7, { color: GOLD });
    put(this.lens ? reachText(itemOf(this.lens)) : 'TẦM', 20, { color: this.lens ? YELLOW : GOLD });
  }
  drawTip(ctx) {
    const { now } = this.tips, { assets } = this.engine;
    if (!now) return;
    panel(ctx, 2, TIP_Y - 15, 44, 17, 'red');
    assets.text(ctx, 'TẮT ×', 24, TIP_Y - 12, { align: 'center', bold: true, shadow: INK });
    panel(ctx, 2, TIP_Y, 236, 50, 'dark');
    wrap(now.text(this), TIP_COLS).forEach((row, i) => assets.text(ctx, row, 12, TIP_Y + 5 + i * 14, { shadow: INK, color: CREAM }));
  }
  drawHud(ctx) {
    const { assets } = this.engine, { world, cursor } = this, two = n => String(n).padStart(2, '0');
    const put = (t, x, y, opt) => assets.text(ctx, t, x, y, { bold: true, shadow: INK, ...opt });
    panel(ctx, 2, 2, 76, 34);
    const { win, events } = world.chapter, all = Object.keys(events);
    put(`LƯỢT ${two(world.state.turn)}${win.type === 'hold' ? `/${two(win.turns)}` : ''}`, 9, 6);
    if (world.state.hard) put('KHÓ', 72, 6, { align: 'right', color: '#ff8a7a' });
    put(win.type === 'gather' ? `XONG: ${all.filter(k => world.state.done[k]).length}/${all.length}` : `ĐỊCH: ${two(world.team('enemy').length)}`, 9, 19);
    if (!world.state.united) {   // thanh TỔNG LỰC
      const full = world.canUnite(), k = Math.min(1, (world.state.force || 0) / FORCE_MAX), { tick } = this.engine;
      if (full) { panel(ctx, 2, 37, 76, 18, 'red'); put('TỔNG LỰC!', 40, 40, { align: 'center', color: tick % 24 < 12 ? '#ffe14a' : '#ffffff' }); }
      else { ctx.fillStyle = INK; ctx.fillRect(3, 37, 74, 5); ctx.fillStyle = '#5a4a1a'; ctx.fillRect(4, 38, 72, 3); ctx.fillStyle = '#ffc83a'; ctx.fillRect(4, 38, Math.round(72 * k), 3); }
    }
    const u = world.unitAt(cursor.x, cursor.y) || this.selected;
    if (u) {
      panel(ctx, 2, 270, 104, 48, u.team === 'enemy' ? 'red' : 'blue');
      glyph(ctx, u.element, 9, 275);
      put(u.name, u.element ? 22 : 9, 274);
      if (u.name.length < 12) put(`Lv${u.level}`, 99, 274, { align: 'right', color: GOLD });
      put(titleOf(u), 9, 287, { bold: false });
      put(`${STAT.hp}:${two(u.hp)}/${two(u.stats.hp)}`, 9, 300);
      const w = equippedItem(u);
      if (w) drawArm(ctx, assets, w, 84, 299);
      if (skillOf(u)) {
        const k = Math.min(1, (u.rage || 0) / 100);
        ctx.fillStyle = INK; ctx.fillRect(8, 312, 72, 3);
        ctx.fillStyle = k < 1 ? '#e0602a' : this.engine.tick % 20 < 10 ? '#ffe14a' : '#ff9a2a'; ctx.fillRect(9, 313, Math.round(70 * k), 1);
      }
    }
    const t = world.grid.at(cursor.x, cursor.y);
    panel(ctx, 172, 270, 66, 48);
    const burning = world.state.fires?.[`${cursor.x},${cursor.y}`], fading = world.state.fade?.[`${cursor.x},${cursor.y}`];
    put(burning ? 'ĐANG CHÁY' : fading ? `${t.name.split(' ').pop()} ${fading.n}L` : t.id === 'barrel' ? BARREL_NAMES[(world.chapter.era || 1) - 1] : t.name, 179, 274, burning ? { color: '#ff9a3a' } : {});
    const blocked = !Number.isFinite(t.cost.foot);
    put(blocked ? (Number.isFinite(t.cost.fly) ? 'CHỈ BAY' : 'CHẶN') : `${STAT.def} +${t.def}`, 179, 287, { color: t.def ? '#a8f07a' : CREAM, bold: !blocked });
    if (!blocked) put(`${STAT.avo} ${t.avo < 0 ? '' : '+'}${t.avo}`, 179, 300, { color: t.avo ? '#a8f07a' : CREAM });
  }
  /** Chỗ đặt bảng dự đoán; icons, skill là độ cao của hàng vũ khí và hàng tuyệt chiêu trong bảng. */
  forecastBox() {
    const t = this.targets[this.targetIndex];
    if (actInfo(this.targetKind)) return { x: 82, y: t.y * TILE - this.cam.y > 134 ? 2 : 228, w: 156, h: 38, icons: 0, skill: 0 };
    const heal = this.targetKind === 'heal', icons = heal ? 0 : 82;
    const skill = skillOf(this.selected) && (!heal || skillOf(this.selected).party) ? (heal ? 40 : 122) : 0, own = heal ? 0 : this.world.strikes(this.selected).length, bar = (skill || icons + 40) + (skill ? 22 : 0), arts = own ? bar : 0, h = bar + (own ? 21 : 0);
    return { x: 82, y: t.y * TILE - this.cam.y > 134 ? 2 : 266 - h, w: 156, h, icons, skill, arts };
  }
  drawForecast(ctx) {
    const { assets, tick } = this.engine, u = this.selected, t = this.targets[this.targetIndex], { x, y, w, h, icons, skill, arts } = this.forecastBox();
    const put = (s, px, dy, opt) => assets.text(ctx, s, x + px, y + dy, { shadow: INK, ...opt });
    panel(ctx, x, y, w, h);
    if (arts) {   // chiêu của phái: mỗi ô một chiêu, số là lượt còn lại
      const pick = this.useSkill?.id;
      this.world.strikes(u).forEach((a, i) => {
        const X = x + 5 + i * 19, Y = y + arts, on = a.id === pick;
        ctx.fillStyle = on ? YELLOW : INK; ctx.fillRect(X, Y, 17, 16);
        ctx.fillStyle = on && tick % 16 < 8 ? '#ffffff' : a.col || SECTS[a.sect].col; ctx.fillRect(X + 1, Y + 1, 15, 14);
        ctx.fillStyle = 'rgba(10,20,60,.55)'; ctx.fillRect(X + 2, Y + 2, 13, 12);
        assets.text(ctx, String(this.world.left(u, a.id)), X + 9, Y + 2, { align: 'center', bold: true, color: on ? YELLOW : CREAM, shadow: 'outline' });
      });
      const n = this.world.strikes(u).length, room = Math.floor((w - 14 - n * 19) / 6), name = this.useSkill?.name || 'CHIÊU PHÁI';
      put(name.length > room ? `${name.slice(0, room - 1)}.` : name, 9 + n * 19, arts + 2, { bold: true, color: pick ? '#ffffff' : GOLD });
    }
    if (actInfo(this.targetKind)) { put(actInfo(this.targetKind).label, w / 2, 5, { align: 'center', bold: true, color: YELLOW }); put(artOf(this.targetKind)?.ride ? `Trúng ${this.world.struckBy(u, artOf(this.targetKind), t).length} địch, nghỉ 3 lượt` : `${t.name}   còn ${this.world.left(u, this.targetKind)} lần`, w / 2, 20, { align: 'center' }); return; }
    if (skill) {   // thanh nộ, đầy thì bấm TAB / Q để bật tuyệt chiêu
      const ready = this.canSkill(), on = this.useSkill === true, k = Math.min(1, (u.rage || 0) / 100), Y = y + skill;
      ctx.fillStyle = INK; ctx.fillRect(x + 5, Y, w - 10, 17);
      ctx.fillStyle = on ? (tick % 10 < 5 ? '#ff7a1a' : '#e8381a') : ready ? '#a8341a' : '#5a2a3a';
      ctx.fillRect(x + 6, Y + 1, Math.round((w - 12) * k), 15);
      if (ready && !on) { ctx.fillStyle = 'rgba(255,230,120,.35)'; ctx.fillRect(x + 6 + tick * 2 % (w - 30), Y + 1, 14, 15); }
      put(skillOf(u).name, 10, skill + 2, { bold: true, color: on ? '#ffffff' : ready ? YELLOW : '#c8a0a8' });
      put(on ? 'BẬT' : ready ? 'Q/TAB' : `${Math.floor(k * 100)}%`, w - 9, skill + 2, { align: 'right', color: ready ? '#ffffff' : '#c8a0a8' });
    }
    if (this.targetKind === 'heal') {
      const staff = itemOf(staffFor(u, t)), power = mendOf(u, staff);
      put(this.useSkill ? `HỒI ${this.partyNear(u).filter(o => o.hp < o.stats.hp).length} NGƯỜI` : staff.name, w / 2, 5, { align: 'center', bold: true, color: YELLOW });
      put(`${t === u ? 'TỰ CHỮA' : t.name}: ${t.hp} → ${Math.min(t.stats.hp, t.hp + power)}`, w / 2, 22, { align: 'center' });
      return;
    }
    const f = forecast(u, t, this.world.ground(u), this.world.ground(t), distance(u, t), this.useSkill);
    put(u.name, 40, 5, { align: 'center', bold: true, color: '#a9ccff' });
    put(t.name, w - 40, 5, { align: 'center', bold: true, color: '#ffb2a4' });
    const rows = [[STAT.hp, () => u.hp, () => t.hp], [STAT.dmg, damageText, null], [STAT.hit, s => `${s.hit}%`, null], [STAT.crit, s => `${s.crit}%`, null]];
    rows.forEach(([label, fa, fd], i) => {
      const dy = 21 + i * 15, show = (s, fn) => (label === STAT.hp ? fn() : s ? fn(s) : '--');
      put(label, w / 2, dy, { align: 'center', color: GOLD, bold: true });
      put(show(f.a, fa), 40, dy, { align: 'center', color: label === STAT.dmg && f.a && f.a.dmg * (f.a.base ? 1 : f.a.times) >= t.hp ? YELLOW : CREAM });
      put(show(f.d, fd || fa), w - 40, dy, { align: 'center' });
    });
    const arrow = s => (s.tri > 0 ? ['▲', '#a8f07a'] : ['▼', '#ff8a7a']);
    if (f.a?.tri) put(arrow(f.a)[0], 8, 21, { color: arrow(f.a)[1] });
    if (f.d?.tri) put(arrow(f.d)[0], w - 14, 21, { color: arrow(f.d)[1] });
    // Hàng vũ khí: món đang cầm viền vàng, món nên dùng có mũi tên xanh
    const now = equipped(u), Y = y + icons;
    this.weapons.forEach((s, i) => {
      const X = x + 6 + i * 24, on = s === now;
      ctx.fillStyle = on ? YELLOW : INK; ctx.fillRect(X, Y, 22, 22);
      ctx.fillStyle = on ? '#3a7ae8' : '#16306e'; ctx.fillRect(X + 1, Y + 1, 20, 20);
      drawArm(ctx, assets, itemOf(s), X + 3, Y + 3);
      if (s === this.best && this.weapons.length > 1) assets.text(ctx, '▲', X + 15, Y + 11, { color: '#a8f07a', shadow: 'outline' });
    });
    if (this.weapons.length > 1 && this.weapons.length < 5) put('◄ ►', w - 9, icons + 5, { align: 'right', color: tick % 40 < 26 ? YELLOW : GOLD });
    put(itemOf(now).name, 8, icons + 24, { color: CREAM });
    put(`TẦM ${reachText(itemOf(now))}`, 126, icons + 24, { align: 'right', color: YELLOW });
    put(`×${now.uses}`, w - 7, icons + 24, { align: 'right', color: now.uses < 6 ? '#ff8a7a' : GOLD });
  }
  draw(ctx) {
    if (!this.ground) return;   // đang nạp hình của thời đại
    if (this.painted !== this.world.grid) this.paintGround();   // đất vừa đổi
    const cx = Math.round(this.cam.x), cy = Math.round(this.cam.y);
    ctx.save();
    ctx.translate(-cx, -cy);
    ctx.drawImage(this.ground, 0, -MARGIN * TILE);
    this.drawWater(ctx);
    ctx.fillStyle = 'rgba(20,40,10,.16)';
    const { grid } = this.world;
    for (let x = 1; x < grid.w; x++) ctx.fillRect(x * TILE, 0, 1, grid.h * TILE);
    for (let y = 1; y < grid.h; y++) ctx.fillRect(0, y * TILE, grid.w * TILE, 1);
    this.drawZones(ctx);
    this.drawGoal(ctx);
    const dim = this.dim ? 1 - (this.engine.tick - this.dim) / 90 : 0;
    if (dim > 0) { ctx.fillStyle = `rgba(0,0,20,${0.5 * Math.min(1, dim * 2)})`; ctx.fillRect(0, -MARGIN * TILE, grid.w * TILE, (grid.h + MARGIN * 2) * TILE); }
    this.fx.draw(ctx, true);
    this.drawUnits(ctx);
    this.drawMood(ctx);
    this.drawWave(ctx);
    this.fx.draw(ctx, false);
    if (this.mode !== 'busy' || this.world.state.phase === 'enemy') this.drawCursor(ctx);
    this.drawArcs(ctx);
    for (const p of this.pops) if (p.heart) heart(ctx, p.x - 4, p.y - (60 - p.life) / 5); else this.engine.assets.text(ctx, p.text, p.x, p.y - (60 - p.life) / 5, { align: 'center', color: p.color, shadow: 'outline', bold: true });
    this.drawPointer(ctx);
    ctx.restore();
    this.drawHud(ctx);
    if (this.mode === 'move') this.drawArms(ctx);
    this.drawTip(ctx);
    this.drawNote(ctx);
    if (this.mode === 'target') this.drawForecast(ctx);
    if (this.mode === 'menu') this.menu.draw(ctx);
    if (this.banner) banner(ctx, this.engine.assets, this.banner.text, this.banner.tone, this.banner.k);
  }
}
