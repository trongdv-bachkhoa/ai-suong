// Trạng thái một màn chơi (JSON thuần, lưu được) cùng các quy tắc theo lượt.
import { REGROW, SOFT } from '../data/titans.js';
import { guard, breakArms, regrow, threaten, strike, inQuake } from './Titan.js';
import { STAGES, nextChapter } from '../data/maps/index.js';
import { floorStage } from '../data/maps/tower.js';
import { realmStage } from '../data/maps/realm.js';
import { trialStage } from '../data/maps/trials.js';
import { RELIC_REST, relicOf } from '../data/relics.js';
import { HARD } from '../data/bosses.js';
import { UNITS } from '../data/units.js';
import { ITEMS } from '../data/weapons.js';
import { HOME_ELEMENT, EL } from '../data/elements.js';
import { SECTS, HOME_SECT, SECRET_AT, ACTS } from '../data/sects.js';
import { drillOf, DRILL_TURN } from '../data/drills.js';
import { artOf } from '../data/arts.js';
import { react, spread, season, tumble, stock } from './Nature.js';
import { ALLIES, ALLY_IDS, BOND_MAX, allyEdge } from '../data/allies.js';
import { BONDS, BOND_IDS, BOND_AT, BOND_CAP, BOND_EDGE, bondOf, bondLevel } from '../data/bonds.js';
import { ORE_PER_WIN, nextForge, FORGE_MAX } from '../data/forge.js';
import { TOWN_FROM, TOWN_COST, TOWN_CAP, townVal } from '../data/town.js';
import { DIVINE, DIVINE_IDS, LATE_IDS, GROW_HURT, beastOf } from '../data/divine.js';
import { FUSE_TURNS, FUSE_HEAL, fuseOf } from '../data/fusions.js';
import { PETS, PET_IDS, GROW_PER_CHAPTER, FEED, stageOf } from '../data/pets.js';
import { perk, artsOf, createUnit, addItem, newItem, settle, promote, weaponsOf, reforge, styleOf, rankIn, sectVal, duoOf, train, faceOf, ascend, canRise, catchUp, classOf, itemOf, isPromoted, skillReady } from './Unit.js';
import { strikeStats, inRange } from './Combat.js';
import { RAGE_MAX } from '../data/skills.js';
import { fullSet } from '../data/gear.js';
import { chargeFight, canUnite, unite } from './Unite.js';
import { BAG_SIZE, CLASSES } from '../data/classes.js';
import { Grid, distance, covers } from './Grid.js';

/** Quân địch của một màn; mức Khó thì cao cấp và khỏe hơn. mold: mang cấp và chỉ số của một tướng ta (Lucas ở màn 9). */
function recruitFoe(p, hard, c, extra = 0, mold = null) {
  const { boost = null, foeLevel = 1 } = c, base = createUnit(p.unit, 'enemy', p.x, p.y, foeLevel);
  if (!hard && !boost && !extra && !mold) return base;
  const u = createUnit(p.unit, 'enemy', p.x, p.y, Math.max(1, base.level + (hard ? HARD.levels : 0) + (boost?.levels || 0) + extra));
  if (mold) { u.level = mold.level; for (const k in u.stats) u.stats[k] = mold.stats[k]; }
  for (const add of [hard && HARD.bonus, boost?.bonus, u.boss && boost?.boss]) for (const k in add || {}) u.stats[k] += add[k];
  if (UNITS[p.unit].bulk) u.stats.hp = Math.round(u.stats.hp * UNITS[p.unit].bulk);   // khổng lồ
  u.hp = u.stats.hp;
  if (hard) u.hard = true;
  return u;
}
const DUEL_WOUND = 0.2;   // phần máu tối đa bên thua mất, không ai ngã vì nó
const WALKABLE = { W: 'i', '~': 'i', L: 'i' };   // ô Ngũ Hành đóng băng được
const ORDER = Object.keys(STAGES);
/** Bí truyền coi như đã học khi vào thẳng màn `id`. */
const learnedBy = id => Object.keys(SECRET_AT).filter(s => ORDER.indexOf(SECRET_AT[s]) < ORDER.indexOf(id) || STAGES[id].gate);

/** Số lần nhiệm vụ môn phái được cộng cho mỗi người sau một màn thắng. */
const FIELD_LORE = 1;

export class World {
  constructor(state) {
    this.state = state;
    this.chapter = state.trial ? trialStage(state.trial) : state.realm ? realmStage(state.realm) : state.tower ? floorStage(state.tower.floor, state.tower.seed) : STAGES[state.chapter];
    this.mapGrid();
    state.story = state.story || {};
    state.ore = state.ore ?? (this.chapter.gate ? 0 : ORE_PER_WIN * ORDER.indexOf(state.chapter));   // vào giữa truyện hoặc ván lưu cũ: coi như đã nhặt đủ
    const met = id => (state.loop && BONDS[id].since ? 0 : 2 * Math.max(0, ORDER.indexOf(state.chapter) - ORDER.indexOf(BONDS[id].since || ORDER[0])));
    state.bonds = { ...Object.fromEntries(BOND_IDS.map(id => [id, this.chapter.gate ? BOND_AT[state.tower || state.realm ? 0 : 1] : met(id)])), ...state.bonds };   // cặp mới thêm vào ván lưu cũ: tính theo số màn đã đi cùng
    if (!state.elements) this.adopt();
    if (!state.sects) this.enlist();
    if (!state.tome) this.giveTome();
    if (!state.sky) this.giveStaff();
    if (this.chapter.hunt) guard(this);
    if (!state.kennel) this.hatch();
    this.bind();
    this.muster();
    this.rng = () => {   // mulberry32, hạt giống nằm trong state nên nạp lại vẫn ra cùng kết quả
      state.seed = (state.seed + 0x6d2b79f5) >>> 0;
      let t = state.seed;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /** Lưới của màn, tính cả ô đất đã đổi (cửa mở, sông đóng băng). */
  mapGrid() {
    const land = this.state.land || {};
    this.grid = new Grid(this.chapter.grid.map((row, y) => row.map((c, x) => land[`${x},${y}`] || c)));
  }
  setLand(x, y, code) { (this.state.land = this.state.land || {})[`${x},${y}`] = code; this.mapGrid(); }
  /** Ván lưu từ bản trước khi có 18 môn phái. */
  enlist() {
    const { state } = this;
    state.sects = learnedBy(state.chapter);
    for (const u of [...state.units, ...(state.fallen || [])]) if (u.team === 'player' && !u.guest) u.sect = u.sect || HOME_SECT[u.defId];
  }
  /** Ván lưu từ bản trước khi có hệ: trao hệ cho từng người, rìu và thương cho Accor. */
  adopt() {
    const { state } = this;
    state.elements = true;
    for (const u of [...state.units, ...(state.fallen || [])]) if (u.team === 'player') u.element = u.element || HOME_ELEMENT[u.defId];
    for (const id of ['iron_axe', 'iron_lance']) if (!state.units.some(u => u.defId === 'accor' && u.bag.some(s => s.id === id))) (state.stash = state.stash || []).push(newItem(id));
  }
  /** Vào thẳng giữa truyện, hoặc ván lưu từ trước khi có pet: những con của các màn đã qua, lớn sẵn theo số màn. */
  hatch() {
    const { state } = this, at = ORDER.indexOf(state.chapter);
    state.kennel = PET_IDS.filter(id => ORDER.indexOf(PETS[id].from) < at).map(id => ({ id, exp: GROW_PER_CHAPTER * (at - ORDER.indexOf(PETS[id].from) - 1) }));
    this.homePets();
  }
  /** Thần thú theo tướng nào là do truyện đã qua màn nào. Ván lưu từ trước khi có thần thú thì được xem bù các cảnh quy phục. */
  bind() {
    const { state } = this, at = ORDER.indexOf(state.chapter), had = id => !!state.loop || ORDER.indexOf(DIVINE[id].from) < at;
    for (const u of [...state.units, ...(state.fallen || []), ...(state.away || [])]) if (DIVINE[u.defId] && u.team !== 'enemy' && had(u.defId)) u.divine = DIVINE[u.defId].grow ? this.grownTo(u.defId) : true;
    if (state.beasts) return;
    state.beasts = true;
    state.vows = DIVINE_IDS.filter(id => !this.chapter.gate && had(id) && this.find(id)?.divine);
  }
  /** Thần thú của ba tướng Phần 2 đang ở hình thứ mấy (1 tới 5): lớn theo màn đã qua. */
  grownTo(id) { const at = ORDER.indexOf(this.state.chapter); return this.state.loop ? 5 : 1 + DIVINE[id].grow.filter(c => ORDER.indexOf(c) < at).length; }
  /** Cặp này đã có đủ người trong đội chưa (kể cả người đang vắng); ba tướng Phần 2 thì phải gặp rồi. */
  knows(id) { const { units, fallen = [], away = [] } = this.state; return !BONDS[id].since || BONDS[id].pair.every(k => [...units, ...fallen, ...away].some(u => u.defId === k && u.team === 'player' && !u.guest)); }
  /** Trợ tướng đã thu nhận: state.allies { mã: { bond, rest } }. Vào thẳng giữa truyện thì có sẵn những người của các màn trước. */
  muster() {
    const { state } = this, at = ORDER.indexOf(state.chapter);
    if (state.allies || this.chapter.gate) return;
    state.allies = Object.fromEntries(ALLY_IDS.filter(id => ORDER.indexOf(ALLIES[id].from) < at && (id !== 'chancellor' || state.story.chancellor !== 'kill')).map(id => [id, { bond: 0 }]));
  }
  /** Bậc thân của một cặp, 0 tới 3. */
  bondLv(id) { return bondLevel(this.state.bonds[id]); }
  /** Bạn thân đang đứng sát u: người thân nhất, kèm sức có thêm. null nếu không có ai. */
  mateOf(u) {
    if (u.team !== 'player' || u.guest) return null;
    let best = null;
    for (const mate of this.team('player')) {
      const id = !mate.guest && mate.uid !== u.uid && distance(mate, u) === 1 ? bondOf(u.defId, mate.defId) : null, lv = id ? this.bondLv(id) : 0;
      if (lv && (!best || lv > best.lv)) best = { id, lv, mate, ...BOND_EDGE[lv] };
    }
    return best;
  }
  /** Thêm điểm thân cho một cặp, có trần mỗi màn. Lên bậc thì ghi vào state.close để báo. */
  warm(id, n = 1) {
    const { state } = this, got = (state.warmed = state.warmed || {})[id] || 0, add = Math.min(n, BOND_CAP - got, BOND_AT[2] - state.bonds[id]);
    if (add <= 0) return;
    const was = this.bondLv(id);
    state.warmed[id] = got + add; state.bonds[id] += add;
    if (this.bondLv(id) > was) { (state.close = state.close || []).push(id); state.grown = id; }
  }
  /** Mọi cặp đang đứng sát nhau: [[a, b, mã]]. */
  pairs() {
    const us = this.team('player').filter(u => !u.guest);
    return us.flatMap((a, i) => us.slice(i + 1).map(b => [a, b, distance(a, b) === 1 ? bondOf(a.defId, b.defId) : null]).filter(p => p[2]));
  }
  /** Chuyện riêng đã mở mà chưa nghe: [mã, bậc]. Chỉ kể khi cả hai đang ở trại. */
  untold() {
    const here = id => BONDS[id].pair.every(k => this.find(k));
    return BOND_IDS.filter(here).flatMap(id => [0, 1, 2].filter(i => i < this.bondLv(id) && i >= (this.state.told?.[id] || 0)).map(i => [id, i]));
  }
  allyReady(id) { const a = this.state.allies?.[id]; return !!a && !a.rest; }
  /** Trợ tướng được gọi đứng cạnh Accor khi vào trận. */
  callAlly() {
    const { state } = this, id = state.call, lead = this.find('accor');
    if (!id || !this.allyReady(id) || this.find(id)) return null;
    const party = this.team('player').filter(u => !u.guest), level = Math.round(party.reduce((n, u) => n + u.level, 0) / party.length), { bond } = state.allies[id];
    const base = createUnit(id, 'player', lead.x, lead.y, level), spot = this.freeSpot(base, lead.x, lead.y);
    if (!spot) return null;
    const late = 2 * Math.max(0, (this.chapter.era || 1) - (STAGES[ALLIES[id].from].era || 1));   // đồ của thời cũ: được rèn lại cho kịp thời
    base.stats.atk += late; base.stats.def += late; base.stats.res += late;
    Object.assign(base, { x: spot.x, y: spot.y, uid: `ally:${id}`, guest: true, ally: true, boss: false, sect: null, bond, edge: allyEdge(id, bond), rage: 0 });
    this.units.push(base);
    return base;
  }
  /** Pet đang rảnh tìm chủ: người hợp nhất trước, không thì ai chưa có pet. */
  homePets() {
    const { state } = this, free = () => [...state.units, ...(state.fallen || [])].filter(u => u.team === 'player' && !u.guest && !u.pet && UNITS[u.defId] && HOME_SECT[u.defId]);
    for (const pass of [0, 1]) for (const pet of [...state.kennel]) {
      const u = free().find(o => pass || o.defId === PETS[pet.id].home);
      if (u) { u.pet = pet; state.kennel.splice(state.kennel.indexOf(pet), 1); }
    }
  }
  /** Mọi con pet đang có: [{ pet, owner }], owner null là đang ở chuồng. */
  pets() {
    const { state } = this, own = [...state.units, ...(state.fallen || [])].filter(u => u.pet && u.team === 'player').map(u => ({ pet: u.pet, owner: u }));
    return [...own, ...(state.kennel || []).map(pet => ({ pet, owner: null }))].sort((a, b) => PET_IDS.indexOf(a.pet.id) - PET_IDS.indexOf(b.pet.id));
  }
  /** Giao pet cho u; u đang có con khác thì hai bên đổi cho nhau. u null: cho về chuồng. */
  leash(id, u) {
    const row = this.pets().find(r => r.pet.id === id);
    if (!row || row.owner === u) return;
    const { kennel } = this.state, old = u?.pet;
    if (row.owner) delete row.owner.pet; else kennel.splice(kennel.indexOf(row.pet), 1);
    if (u) u.pet = row.pet; else kennel.push(row.pet);
    if (old) { if (row.owner) row.owner.pet = old; else kennel.push(old); }
  }
  /** Cho ăn. 'ok' | 'poor' | 'full' (đủ bữa màn này) | 'max'. */
  feed(id) {
    const { state } = this, { pet } = this.pets().find(r => r.pet.id === id), price = FEED.price[stageOf(pet) - 1], ate = state.fed?.[id] || 0;
    if (stageOf(pet) === 3) return 'max';
    if (ate >= FEED.times) return 'full';
    if (state.gold < price) return 'poor';
    state.gold -= price;
    (state.fed = state.fed || {})[id] = ate + 1;
    pet.exp += FEED.gain;
    return 'ok';
  }
  /** Ván lưu từ bản Sisa chưa biết đánh: trao Quang Thuật, túi đầy thì để vào kho. */
  giveTome() {
    const { state } = this, u = [...state.units, ...(state.fallen || [])].find(o => o.defId === 'sisa' && o.team === 'player');
    state.tome = true;
    if (!u || weaponsOf(u).length) return;
    if (u.bag.length < BAG_SIZE) u.bag.push(newItem('light')); else (state.stash = state.stash || []).push(newItem('light'));
  }
  /** Thiên Trượng chữa được khắp bản đồ: Sisa có sẵn, ván lưu cũ được trao đúng một lần, túi đầy thì để vào kho. */
  giveStaff() {
    const { state } = this, all = [...state.units, ...(state.fallen || []), ...(state.away || [])], u = all.find(o => o.defId === 'sisa' && o.team === 'player');
    state.sky = true;
    if (!u || [...all.flatMap(o => o.bag || []), ...(state.stash || [])].some(s => s.id === 'sky_staff')) return;
    if (u.bag.length < BAG_SIZE && !(state.away || []).includes(u)) u.bag.push(newItem('sky_staff')); else (state.stash = state.stash || []).push(newItem('sky_staff'));
  }
  /** Dựng một màn. party: quân ta mang từ màn trước; bỏ trống thì tạo đội hình đủ cấp cho màn đó. */
  static create(id = 'chapter1', seed = Date.now() >>> 0, { party = null, gold, hard = false, stash = [], story = {}, sects = null, loop = 0, kennel = null, allies = null, town = null, tower = null, ore = null, bonds = null, told = null, realm = null, trial = null } = {}) {
    const free = !!(tower || realm), c = trial ? trialStage(trial) : realm ? realmStage(realm) : tower ? floorStage(tower.floor, tower.seed) : STAGES[id], tale = !c.gate || free, units = [], used = new Set(), box = [...stash], forged = [];
    let missing = 0;
    c.players.forEach((p, i) => {
      if (p.when && !p.when(story)) { missing++; return; }
      let u = party?.find(o => o.defId === p.unit);
      if (party && !u && p.optional) { missing++; return; }
      if (u) Object.assign(settle(u), { x: p.x, y: p.y, hp: u.stats.hp, acted: false });
      else {
        u = createUnit(p.unit, 'player', p.x, p.y, c.partyLevel);
        if (c.era && tale) promote(u);
        if (!tale) { promote(u); u.era = c.era; u.rage = c.rage || 0; }
        if (p.bag) u.bag = p.bag.map(newItem);
      }
      if (c.era && tale && (u.era || 1) < c.era) {   // sang thời đại mới: đổi hình dạng, lò rèn đổi vũ khí
        catchUp(u, c.partyLevel - 2);
        if (!isPromoted(u)) promote(u);
        const { swaps, over } = reforge(u, c.era);
        if (c.dawn) forged.push({ id: u.defId, from: u.era || 0, swaps });
        box.push(...over);
        u.era = c.era;
        if ((!party || free) && canRise(u)) ascend(u);   // vào thẳng giữa truyện thì coi như đã thăng bậc
        u.hp = u.stats.hp;
      }
      if (!party && u.sect) u.lore = { [u.sect]: 2 * (c.gate ? 6 : +id.slice(7) - 1) };
      if (c.rules?.gravity) u.leap = 1;
      u.uid = `player:${p.unit}:${i}`;
      used.add(p.unit);
      units.push(u);
    });
    // Người vắng mặt ở màn này: đồ đạc trả về kho, cấp và chỉ số giữ lại
    const spare = [...(kennel || [])];
    const away = (party || []).filter(u => !used.has(u.defId)).map(u => { box.push(...u.bag); if (u.pet) spare.push(u.pet); const { pet, ...rest } = settle(u); void pet; return { ...rest, bag: [] }; });
    const mean = units.reduce((n, u) => n + u.level, 0) / units.length, extra = (c.hunt ? Math.max(-9, Math.min(12, Math.round((mean - c.partyLevel) * 0.9))) : c.foeLevel && party && !free ? Math.max(-3, Math.min(8, Math.round((mean - c.partyLevel) * (c.era ? 1.2 : 0.6)))) : 0) + loop * 2;
    const lone = c.foeLevel && !free ? c.enemies.filter(p => !p.key).slice(0, missing).length : 0;   // thiếu người thì địch cũng bớt
    let cut = lone;
    [...c.enemies].reverse().filter(p => !(cut > 0 && !p.key && cut--)).reverse().forEach((p, i) => {
      const u = { ...recruitFoe(p, hard, c, extra, p.mold && away.find(o => o.defId === p.mold)), uid: `enemy:${p.unit}:${i}` };
      if (c.rules?.gravity) u.leap = 1;
      units.push(u);
    });
    if (c.hunt && party) {   // đội chưa thăng cấp nhiều thì khổng lồ nhẹ tay hơn
      const soft = units.filter(u => u.team === 'player' && !isPromoted(u)).length / (c.players.length - missing);
      for (const u of units) if (u.team === 'enemy') { const k = u.stats; k.atk = Math.round(k.atk - SOFT.atk * soft); k.def = Math.round(k.def - SOFT.def * soft); k.res = Math.round(k.res - SOFT.res * soft); k.skl = Math.round(k.skl - SOFT.skl * soft); u.hp = k.hp = Math.round(k.hp * (1 - SOFT.hp * soft)); }
    }
    (c.guests || []).forEach(p => {
      const g = { ...createUnit(p.unit, 'player', p.x, p.y, trial ? c.partyLevel : 1), uid: `guest:${p.unit}`, guest: true, still: true, acted: true, sect: null, element: null };
      for (const k in c.shelter || {}) g.stats[k] += c.shelter[k];
      g.hp = g.stats.hp;
      units.push(g);
    });
    const state = { version: 2, chapter: id, seed, turn: 1, phase: 'player', gold: gold ?? c.gold, hard, done: {}, flags: {}, fallen: [], stash: box, elements: true, tome: true, ...(party ? { sky: true } : {}), beasts: true, camp: c.gate ? null : 'new', fresh: true, units,   // camp: đang ở bản đồ thế giới ('new' là chưa hành quân tới)
      story, sects: sects || learnedBy(id), away, extra, ...(kennel ? { kennel: spare } : {}), ...(allies ? { allies } : {}), ...(town ? { town } : {}), ...(tower ? { tower } : {}), ...(realm ? { realm } : {}), ...(trial ? { trial } : {}), ...(ore === null ? {} : { ore }), ...(bonds ? { bonds, told: told || {} } : {}), ...(loop ? { loop } : {}), ...(forged.length ? { forged } : {}) };
    state.land = stock(c, units);
    if (c.hunt) {
      state.armory = JSON.stringify(units.filter(u => ['left', 'right'].includes(u.titan)));
      state.guards = JSON.stringify(units.filter(u => u.team === 'enemy' && !u.titan));
      for (const u of units) if (u.titan === 'core') u.floor = Math.ceil(u.stats.hp * REGROW.at);
    }
    state.start = JSON.stringify(state);   // để chơi lại từ đầu màn khi thua
    return new World(state);
  }
  /** Màn kế tiếp với cấp, túi đồ và vàng hiện có. Người ngã xuống được cứu về. null nếu đã hết truyện. */
  next() {
    const id = !this.chapter.gate && nextChapter(this.state.chapter);
    if (!id) return null;
    const { town } = this.state;
    this.state.gold += townVal(town, 'market');
    for (const { pet } of this.pets()) pet.exp += town?.stable || 0;
    for (const u of [...this.team('player'), ...(this.state.fallen || [])]) if (!u.guest && u.sect) train(u, u.sect, FIELD_LORE + townVal(town, 'school'));   // thắng một màn cũng là học
    const party = JSON.parse(JSON.stringify([...this.team('player'), ...(this.state.fallen || []), ...(this.state.away || [])].filter(u => !u.guest)));
    const born = PET_IDS.find(k => PETS[k].from === this.state.chapter && !this.pets().some(r => r.pet.id === k));
    const kennel = [...this.state.kennel, ...(born ? [{ id: born, exp: 0 }] : [])].map(p => ({ ...p }));
    const w = World.create(id, this.state.seed, { kennel, party, gold: this.state.gold, hard: !!this.state.hard, stash: this.state.stash, story: { ...this.state.story }, sects: [...new Set([...this.state.sects, ...(this.chapter.teach ? [this.chapter.teach] : [])])], loop: this.state.loop, allies: this.restAllies(), town: this.state.town, ore: this.state.ore + this.oreGain(), bonds: { ...this.state.bonds }, told: { ...this.state.told } });
    w.homePets();
    if (this.chat) w.state.chat = this.chat;
    if (this.state.grown) w.state.closer = this.state.grown;   // cặp vừa lên bậc ở màn này: tối ở trại có chuyện để kể
    if (born) w.state.egg = born;
    const vows = [...(this.state.vows || []), ...(this.state.loop ? [] : DIVINE_IDS.filter(k => DIVINE[k].from === this.state.chapter))].filter(k => w.find(k));
    if (vows.length) w.state.vows = vows;
    const grew = LATE_IDS.filter(k => !vows.includes(k) && beastOf(this.find(k) || {}) && w.find(k)?.divine > this.find(k).divine).map(k => [k, this.find(k).divine]);
    if (grew.length) w.state.grew = grew;
    for (const k of ['slain', 'hunted', 'vault']) if (this.state[k]) w.state[k] = this.state[k];
    delete w.state.start;
    w.state.start = JSON.stringify(w.state);
    return w;
  }
  /** Sau trận: người vừa đánh thân thêm một bậc rồi nghỉ một màn, người khác hồi sức. */
  restAllies() {
    const out = {}, { allies = {}, call } = this.state, fought = this.units.concat(this.state.fallen || []).some(u => u.ally) || this.state.called;
    this.chat = null;
    for (const [id, a] of Object.entries(allies)) {
      if (id !== call || !fought) { out[id] = { bond: a.bond }; continue; }
      const alive = !!this.find(id), bond = Math.min(BOND_MAX, a.bond + (alive ? 1 : 0));
      if (bond > a.bond) this.chat = [id, bond - 1];
      out[id] = { bond, rest: true };
    }
    return out;
  }
  recruit(id) { (this.state.allies = this.state.allies || {})[id] = { bond: 0 }; }
  /** Người dẫn chuyện và chân dung của họ lúc này: tướng ta mang mặt đúng thời đại, kể cả khi đang vắng. */
  cast() {
    const { state, chapter } = this, all = [...state.units, ...(state.fallen || []), ...(state.away || [])], out = { ...UNITS };
    for (const id in HOME_SECT) {
      const u = all.find(o => o.defId === id && o.team === 'player' && !o.guest);
      out[id] = { ...UNITS[id], face: faceOf(u ? { ...u, era: Math.max(u.era || 0, chapter.era || 0) } : { defId: id, team: 'player', classId: UNITS[id].class, bag: [], era: chapter.era }) };
    }
    return out;
  }
  /** Ấn dành cho u: trong túi mình, trong kho, rồi túi người khác; không có thì price là giá mua. */
  sealFor(u) {
    const { state } = this, boxes = [u.bag, state.stash || [], ...this.team('player').map(o => o.bag)], box = boxes.find(b => b.some(s => itemOf(s).use?.promote));
    return box ? { box, i: box.findIndex(s => itemOf(s).use?.promote) } : { price: ITEMS.promo_seal.price };
  }
  risers() { return this.team('player').filter(u => !u.guest && canRise(u)); }
  /** Thăng cấp ngay ở trại. Trả về false nếu thiếu tiền. */
  rise(u) {
    const s = this.sealFor(u);
    if (s.box) s.box.splice(s.i, 1); else if (this.state.gold < s.price) return false; else this.state.gold -= s.price;
    ascend(u);
    return true;
  }
  /** Rời trại, vào trận. Thua thì quay về đúng trại này với đồ đã sắm. */
  march() {
    const { state } = this;
    delete state.start;
    state.camp = 'set';
    state.start = JSON.stringify(state);
    state.camp = null;
    if (this.callAlly()) state.called = true;
    this.outfit();
  }
  /** Kinh thành tiễn quân: sát lực, giáp và nộ có sẵn lúc vào trận. */
  outfit() {
    const { town } = this.state, gift = { dmg: townVal(town, 'forge'), wall: townVal(town, 'wall') }, rage = townVal(town, 'arena');
    for (const u of this.team('player')) if (!u.still) {
      for (const k in gift) if (gift[k]) (u.edge = u.edge || {})[k] = (u.edge[k] || 0) + gift[k];
      const ready = Math.max(rage, fullSet(u)?.rage || 0);
      if (ready) u.rage = Math.max(u.rage || 0, ready);
    }
  }
  /** Thép sao nhận được khi thắng màn này. */
  oreGain() { return ORE_PER_WIN + (this.state.town?.forge || 0); }
  /** Rèn một ô đồ: lên bậc, hoặc gọi linh `rune` khi đã đủ ba bậc. 'ok' | 'poor' | 'max'. */
  forge(slot, rune = null) {
    const { state } = this, next = nextForge(slot);
    if (!next || (next.kind !== 'level' && (!rune || rune === slot.rune))) return 'max';
    if (state.ore < next.ore || state.gold < next.gold) return 'poor';
    state.ore -= next.ore; state.gold -= next.gold;
    if (next.kind === 'level') { slot.lv = Math.min(FORGE_MAX, (slot.lv || 0) + 1); slot.uses = ITEMS[slot.id].maxUses; } else slot.rune = rune;
    return 'ok';
  }
  /** Kinh thành mở từ màn TOWN_FROM. */
  hasTown() { return !this.chapter.gate && ORDER.indexOf(this.state.chapter) + 1 >= TOWN_FROM; }
  /** Xây hoặc nâng tầng. 'ok' | 'poor' | 'max' | 'era'. */
  build(id) {
    const { state } = this, n = state.town?.[id] || 0, price = TOWN_COST[n];
    if (n >= 3) return 'max';
    if (n >= TOWN_CAP[(this.chapter.era || 1) - 1]) return 'era';
    if (state.gold < price) return 'poor';
    state.gold -= price;
    (state.town = state.town || {})[id] = n + 1;
    return 'ok';
  }
  /** Trạng thái đầu màn, để thử lại. */
  restart() { return this.state.start ? new World({ ...JSON.parse(this.state.start), start: this.state.start }) : null; }
  /** Bản để lưu: người đã hết HP được chuyển sang danh sách ngã xuống. */
  snapshot() {
    const down = this.units.filter(u => u.hp <= 0 && u.team === 'player' && !u.guest);
    return { ...this.state, fallen: [...(this.state.fallen || []), ...down], units: this.units.filter(u => u.hp > 0) };
  }
  get units() { return this.state.units; }
  team(t) { return this.units.filter(u => u.team === t && u.hp > 0); }
  unitAt(x, y) { return this.units.find(u => u.hp > 0 && covers(u, x, y)) || null; }
  find(defId) { return this.units.find(u => u.defId === defId && u.hp > 0) || null; }
  ground(u) {
    const t = this.grid.at(u.x, u.y), scene = this.chapter.scenes?.[t.scene];
    const g = scene ? { ...t, scene } : t;
    if (u.team !== 'player') return g;
    const near = this.team('player').filter(o => o !== u && o.uid !== u.uid), wall = near.filter(o => rankIn(o, 'thietve') && distance(o, u) === 1).sort((a, b) => rankIn(b, 'thietve') - rankIn(a, 'thietve'))[0];
    const mist = Math.max(0, ...this.team('player').filter(o => rankIn(o, 'suongmon') && distance(o, u) <= 2).map(o => sectVal(o, 'suongmon', 'avo')));
    const song = Math.max(0, ...near.filter(o => distance(o, u) <= 2).map(o => perk(o, 'aura')));
    const bond = this.mateOf(u);
    if (!wall && !mist && !song && !bond) return g;
    return { ...g, ...(bond ? { bond } : {}), def: g.def + (wall ? sectVal(wall, 'thietve', 'guard') : 0) + (bond?.def || 0), avo: g.avo + mist + song + (bond?.avo || 0), ...(wall ? { guard: wall.uid } : {}) };
  }
  canUnite() { return canUnite(this); }
  unite() { return unite(this); }
  sweep() {
    for (const u of this.units) if (u.hp <= 0 && u.team === 'enemy' && !u.boss) (this.state.graves = this.state.graves || []).push({ defId: u.defId, level: u.level, x: u.x, y: u.y });
    const { units, fallen } = this.snapshot();
    Object.assign(this.state, { units, fallen });
    if (this.chapter.hunt) breakArms(this);
  }
  /** Ô trống gần (x, y) nhất mà quân đó đứng được. */
  freeSpot(u, x, y) {
    const near = [...this.grid.reach({ ...u, x, y }, [], 12).values()].sort((a, b) => a.cost - b.cost);
    return near.find(n => !this.unitAt(n.x, n.y)) || null;
  }

  /** 'win' | 'lose' | null */
  outcome() {
    const { win, lose } = this.chapter;
    if (lose.type === 'death' && !this.find(lose.unit)) return 'lose';
    if (lose.guest && !this.find(lose.guest)) return 'lose';
    if (!this.team('player').length) return 'lose';
    if (win.type === 'defeat' && !this.find(win.unit)) return 'win';
    if (win.type === 'rout' && !this.team('enemy').length) return 'win';
    if (win.type === 'gather' && Object.keys(this.chapter.events).every(k => this.state.done[k])) return 'win';
    if (win.type === 'hold' && this.state.turn > win.turns) return 'win';
    if (win.type === 'seize') {
      const lord = this.find(lose.unit);
      if (lord?.acted && this.canSeize(lord)) return 'win';
    }
    return null;
  }

  canSeize(u) {
    const { win, lose } = this.chapter;
    return win.type === 'seize' && u.defId === lose.unit && u.x === win.x && u.y === win.y;
  }

  /** Đổi phe; trả về danh sách quân được hồi máu nhờ địa hình. */
  nextPhase() {
    const s = this.state;
    for (const u of this.team(s.phase)) for (const k of ['chill', 'frozen', 'demon', 'fused', 'breath', 'cool']) if (u[k] && --u[k] <= 0) delete u[k];
    this.shots = [];   // trụ, độc, lửa, pháo kích: MapState diễn lại
    if (s.phase === 'player') this.endOfTurn(); else season(this);
    s.phase = s.phase === 'player' ? 'enemy' : 'player';
    if (s.phase === 'player') s.turn++;
    for (const u of this.units) { u.acted = !!u.still; delete u.mounted; delete u.dash; }
    if (s.phase === 'player') for (const u of this.units) delete u.fought;
    if (s.phase === 'player') for (const u of this.team('player')) if (u.frozen) u.acted = true;   // đóng băng: mất lượt
    if (s.phase === 'player') for (const u of this.units) if (u.boon && --u.boon.t <= 0) delete u.boon;
    if (this.chapter.hunt) regrow(this);
    if (s.phase === 'player') { this.reinforce(); if (this.chapter.hunt) threaten(this); else this.takeAim(); }
    for (const u of this.team(s.phase)) if (u.venom) this.wound(u, u.venom * 2, 'venom');
    const healed = [];
    for (const u of this.team(s.phase)) {
      const pct = this.ground(u).heal;
      if (!pct || u.venom || u.hp >= u.stats.hp) continue;
      const n = Math.min(Math.ceil(u.stats.hp * pct / 100), u.stats.hp - u.hp);
      u.hp += n;
      healed.push({ unit: u, amount: n });
    }
    for (const u of this.team(s.phase)) {   // nội công hồi máu
      const n = Math.min(perk(u, 'regen'), u.stats.hp - u.hp), row = healed.find(h => h.unit === u);
      if (n <= 0) continue;
      u.hp += n;
      if (row) row.amount += n; else healed.push({ unit: u, amount: n });
    }
    for (const p of this.team(s.phase)) if (p.element === 'holy') for (const u of this.team(s.phase)) {   // Thánh Quang
      const n = distance(p, u) <= EL.holy.range ? Math.min(EL.holy.heal, u.stats.hp - u.hp) : 0;
      if (n <= 0) continue;
      const row = healed.find(h => h.unit === u);
      u.hp += n;
      if (row) row.amount += n; else healed.push({ unit: u, amount: n });
    }
    if (s.phase === 'player') {
      for (const k of this.towns()) if (s.done[k]) s.gold += this.chapter.towns.tax;
      delete s.past;
      if (this.team('player').some(u => this.left(u, 'rewind') > 0)) { const { start, ...now } = this.snapshot(); s.past = JSON.stringify(now); void start; }
    }
    return healed;
  }
  /** Mất máu nhưng không ngã; ghi vào shots. */
  wound(u, n, kind, from = null) {
    n = Math.min(u.hp - 1, Math.max(1, Math.floor(n)));
    if (n <= 0) return 0;
    u.hp -= n;
    (this.shots = this.shots || []).push({ unit: u, amount: n, kind, from });
    return n;
  }
  /** Hết lượt ta: người Thần Tiễn canh sẵn, trụ bắn, thành trì đổi chủ, pháo địch rơi, lửa cháy, hồn hết hạn. */
  endOfTurn() {
    const s = this.state, foes = this.team('enemy');
    for (const [, , id] of this.pairs()) this.warm(id);   // đứng cạnh nhau lúc hết lượt
    for (const u of this.team('player')) {
      u.watch = !!rankIn(u, 'thantien') && !u.fought && u.hp > 0;
      if (this.towns().includes(`${u.x},${u.y}`)) s.done[`${u.x},${u.y}`] = true;
      if (u.classId === 'turret') {
        const w = weaponsOf(u).map(itemOf)[0], t = foes.filter(o => w && o.hp > 1 && inRange(w, distance(u, o))).sort((a, b) => a.hp - b.hp)[0];
        if (t && this.wound(t, strikeStats(u, t, this.ground(t)).dmg, 'shot', u)) train(this.units.find(o => o.uid === u.owner) || {}, 'coquan');
      }
      if (u.life && --u.life <= 0) u.hp = 0;
    }
    for (const p of s.aim || []) for (const u of this.units) if (u.hp > 0 && Math.abs(u.x - p.x) + Math.abs(u.y - p.y) <= 1) this.wound(u, this.chapter.barrage.dmg, 'shell');
    delete s.aim;
    if (this.chapter.hunt) strike(this);
    for (const u of foes) if (s.fires?.[`${u.x},${u.y}`]) this.burn(u);
    spread(this);
    this.sweep();
  }
  burn(u) {
    const lord = this.team('player').find(o => rankIn(o, 'nguhanh'));
    if (this.wound(u, lord ? sectVal(lord, 'nguhanh', 'fire') : 5, 'fire') && lord) train(lord, 'nguhanh');
  }
  /** Pháo địch ngắm trước một lượt: ô ngắm hiện đỏ, hết lượt ta thì nổ. */
  takeAim() {
    const { barrage: b } = this.chapter, s = this.state;
    if (!b || s.turn < b.from || (s.turn - b.from) % b.every || (b.unit && !this.find(b.unit))) return;
    const pool = this.team('player').filter(u => !u.still);
    s.aim = [];
    for (let i = 0; i < b.n && pool.length; i++) { const [u] = pool.splice(Math.floor(this.rng() * pool.length), 1); s.aim.push({ x: u.x, y: u.y }); }
  }
  aimedAt(x, y) { return inQuake(this, x, y) || (this.state.aim || []).some(p => Math.abs(p.x - x) + Math.abs(p.y - y) <= 1); }
  towns() { return this.chapter.towns?.at || []; }
  /**
   * Địch đi theo đường `path`: dính bẫy thì dừng, bước vào tầm người canh thì ăn một phát, qua lửa thì cháy.
   * Trả về { stop, target }: ô dừng thật sự và mục tiêu còn đánh được không.
   */
  approach(u, plan) {
    const path = Grid.path(plan.node), s = this.state;
    this.shots = [];
    let end = path[path.length - 1];
    if (u.team === 'enemy') for (let i = 1; i < path.length; i++) {
      const p = path[i], k = `${p.x},${p.y}`, was = { x: u.x, y: u.y };
      Object.assign(u, p);
      if (s.fires?.[k]) this.burn(u);
      const eye = this.team('player').find(o => o.watch && weaponsOf(o).some(w => inRange(itemOf(w), distance(o, u))));
      if (eye) this.snipe(eye, u);
      const trap = s.traps?.[k], free = !this.units.some(o => o !== u && o.hp > 0 && covers(o, p.x, p.y));
      Object.assign(u, was);
      if (trap && free) { u.x = p.x; u.y = p.y; this.spring(u, k); Object.assign(u, was); end = p; break; }
    }
    const { target } = plan, w = target && itemOf(u.bag[plan.slot]);
    return { path: path.slice(0, path.findIndex(p => p.x === end.x && p.y === end.y) + 1), target: target && target.hp > 0 && inRange(w, distance({ ...end, size: u.size }, target)) ? target : null };
  }
  spring(u, k) {
    const { dmg, owner } = this.state.traps[k];
    delete this.state.traps[k];
    if (this.wound(u, dmg, 'trap')) train(this.units.find(o => o.uid === owner) || {}, 'coquan');
  }
  snipe(eye, u) {
    const arm = eye.bag.find(b => weaponsOf(eye).includes(b) && inRange(itemOf(b), distance(eye, u))), st = strikeStats({ ...eye, bag: [arm] }, u, this.ground(u));
    eye.watch = false;
    if (!this.wound(u, st.dmg * sectVal(eye, 'thantien', 'shot'), 'shot', eye)) return;
    train(eye, 'thantien');
    if (duoOf(eye)?.id === 'firerain') this.ignite(u.x, u.y, 1);
  }
  /** Lửa cháy trên các ô đi được cách (x, y) không quá r ô, trong 2 lượt. */
  ignite(x, y, r, hole = false) {
    const { grid } = this;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const X = x + dx, Y = y + dy, d = Math.abs(dx) + Math.abs(dy);
      if (d > r || (hole && !d) || !grid.inside(X, Y) || !Number.isFinite(grid.at(X, Y).cost.foot)) continue;
      (this.state.fires = this.state.fires || {})[`${X},${Y}`] = 2;
    }
  }

  /** Dư chấn sau trận của bên ra đòn: rìu lan, sét nhảy, luật môn phái, bắn yểm trợ. Không hạ gục ai. */
  aftermath(a, d, log) {
    chargeFight(this, a, d);
    this.shots = [];   // thùng nổ, điện truyền, rơi xuống nước: đất tự ghi vào đây
    const out = this.echo(a, d, log);
    react(this, a, d, log.strikes.reduce((n, s) => n + (s.side === 'a' ? s.dmg : 0), 0), log.art);
    return [...out, ...this.shots];
  }
  echo(a, d, log) {
    const near = a.team === 'player' && this.mateOf(a);
    if (near) this.warm(near.id, log.duo ? 2 : 1);
    else if (a.team === 'player') for (const [x, y, id] of this.pairs()) if (x === a || y === a) this.warm(id);
    const total = log.strikes.reduce((n, s) => n + (s.side === 'a' ? s.dmg : 0), 0), out = [];
    if (d.decoy) train(this.units.find(o => o.uid === d.owner) || {}, 'anhmon');
    if (a.classId === 'beast') train(this.units.find(o => o.uid === a.owner) || {}, 'nguthu');
    const { art } = log, eff = art?.eff || {};
    if (art?.foe) a.drilled = true; else if (art) this.spend(a, art.id);
    if (eff.boon) this.bless(a, eff.boon);
    if (log.pet) {   // lửa của rồng, điện của Bi
      const { aid } = PETS[log.pet.id], prey = log.pet.side === 'a' ? d : a;
      if (aid.burn) this.ignite(prey.x, prey.y, 0);
      if (aid.chain) for (const u of this.team(prey.team)) if (u !== prey && u.hp > 1 && distance(u, prey) === 1) { const n = Math.min(u.hp - 1, Math.max(1, Math.floor(log.pet.dmg * aid.chain))); u.hp -= n; out.push({ unit: u, amount: n, kind: 'bolt', from: prey }); }
    }
    if (d.hp <= 0 && a.hp > 0 && a.hp < a.stats.hp && perk(a, 'feast')) { const hp = a.hp; a.hp = Math.min(a.stats.hp, hp + perk(a, 'feast')); log.feast = a.hp - hp; }
    if (!total) return out;
    const hurt = (u, amount, kind, from) => {
      const n = Math.min(u.hp - 1, Math.max(1, Math.floor(amount)));
      if (n <= 0) return false;
      u.hp -= n;
      out.push({ unit: u, amount: n, kind, from });
      return true;
    };
    const foes = this.team(d.team).filter(u => u !== d), next = foes.filter(u => distance(u, d) === 1), { cleave } = styleOf(a);
    if (cleave) for (const u of next) hurt(u, total * cleave, 'cleave');
    if (a.element === 'thunder') {
      const near = foes.filter(u => distance(u, d) <= EL.bolt.range && u.hp > 1).sort((x, y) => distance(x, d) - distance(y, d) || y.hp - x.hp)[0];
      if (near) hurt(near, total * EL.bolt.rate, 'bolt', d);
    }
    const guard = this.units.find(u => u.uid === log.guard);
    if (guard?.hp > 0) { hurt(guard, 2 * log.strikes.filter(s => s.side === 'a' && s.hit).length, 'guard'); train(guard, 'thietve'); }
    // Đường thẳng phía sau mục tiêu
    const line = Math.abs(d.x - a.x) >= Math.abs(d.y - a.y) ? [Math.sign(d.x - a.x), 0] : [0, Math.sign(d.y - a.y)];
    const behind = n => foes.find(u => u.hp > 0 && covers(u, d.x + line[0] * n, d.y + line[1] * n));
    if (rankIn(a, 'longthuong')) { const u = behind(1); if (u && hurt(u, total * sectVal(a, 'longthuong', 'rate'), 'pierce', d)) train(a, 'longthuong'); }
    if (rankIn(a, 'longky')) for (const n of [1, 2]) { const u = behind(n); if (u && hurt(u, total * sectVal(a, 'longky', 'rate'), 'breath', d)) train(a, 'longky'); }
    if (eff.venom && d.hp > 0) d.venom = Math.min(6, (d.venom || 0) + eff.venom);
    if (eff.chill && d.hp > 0) d.chill = 1;
    if (eff.splash) for (const u of next) hurt(u, total * eff.splash, 'art', d);
    if (eff.line) for (let n = 1; n <= eff.line[0]; n++) { const u = behind(n); if (u) hurt(u, total * eff.line[1], 'art', d); }
    if (eff.burn) this.ignite(d.x, d.y, eff.burn);
    if (eff.mend) log.mended = this.near(a, 'player', 3).map(u => { const amount = Math.min(eff.mend, u.stats.hp - u.hp); u.hp += amount; return { unit: u, amount }; }).filter(h => h.amount > 0);
    if (d.venom && d.hp <= 0) for (const u of next) u.venom = Math.max(u.venom || 0, d.venom);
    if (this.chapter.rules?.support && a.team === 'player' && d.hp > 1) {   // từ thời Hiện Đại: đồng đội cầm súng bắn yểm trợ
      const pal = this.team('player').find(u => u !== a && !u.guest && weaponsOf(u).some(w => itemOf(w).type === 'BOW' && inRange(itemOf(w), distance(u, d))));
      if (pal) hurt(d, Math.max(1, strikeStats({ ...pal, bag: weaponsOf(pal).filter(w => itemOf(w).type === 'BOW').slice(0, 1) }, d, this.ground(d)).dmg * 0.35), 'support', pal);
    }
    const duo = duoOf(a)?.id, shove = (u, [dx, dy], power) => this.shove(u, dx, dy, power, hurt, duo === 'trapfist' && a);
    if (rankIn(a, 'quyenmon') && distance(a, d) <= 2 && d.hp > 0) { shove(d, line, sectVal(a, 'quyenmon', 'wall')); train(a, 'quyenmon'); }
    if (eff.shove && d.hp > 0 && distance(a, d) <= 2) shove(d, line, eff.shove);
    if (duo === 'skyfall') for (const u of next) if (u.hp > 0) shove(u, [Math.sign(u.x - d.x), Math.sign(u.y - d.y)], 4);
    return out;
  }
  /** Đẩy lùi một ô; vướng thì đau thêm. Trùm đứng vững nhưng vẫn chịu đau. */
  shove(u, dx, dy, power, hurt, trapper) {
    const x = u.x + dx, y = u.y + dy, k = `${x},${y}`, { grid } = this;
    const open = !u.boss && !u.size && grid.inside(x, y) && Number.isFinite(grid.at(x, y).cost[classOf(u).move]) && !this.unitAt(x, y);
    if (!open) { if (!tumble(this, u, x, y, power)) hurt(u, power, 'wall'); return; }
    u.x = x; u.y = y;
    if (trapper) hurt(u, sectVal(trapper, 'coquan', 'trap') || 7, 'trap');
    else if (this.state.traps?.[k] && u.team === 'enemy') { hurt(u, this.state.traps[k].dmg, 'trap'); delete this.state.traps[k]; }
  }

  // ------------------------------------------------------------ nút riêng của môn phái
  /** Số lần còn dùng được trong trận này. */
  left(u, id) {
    const art = artOf(id);
    if (art?.divine) return +(beastOf(u)?.id === art.divine && !u.fused) - (u.used?.[id] || 0);   // đang hợp thể thì thần thú ở trong người
    if (art?.ride) return +(!!u.ride && !u.breath);
    if (art?.relic) return +(relicOf(u)?.id === art.relic && !u.cool);   // thần khí: nghỉ vài lượt rồi dùng lại
    if (art?.fuse) return +(fuseOf(u)?.id === art.fuse) - (u.used?.[id] || 0);
    if (art) return artsOf(u).includes(id) ? art.uses - (u.used?.[id] || 0) : 0;
    const max = { turret: ['coquan', 'turret'], trap: ['coquan', 'traps'], decoy: ['anhmon', 'decoy'], freeze: ['nguhanh', 'land'], blaze: ['nguhanh', 'land'], song: ['nhacphuong', 'song'], raise: ['vonghon', 'raise'], rewind: ['thienco', 'back'], hack: ['madao', 'hack'], swap: ['suongmon', 'swap'] }[id];
    const n = max ? sectVal(u, ...max) : id === 'revive' ? +!!rankIn(u, 'thanhy') : id === 'beast' ? +!!rankIn(u, 'nguthu') : 0;
    return n - (u.used?.[id === 'blaze' ? 'freeze' : id] || 0);
  }
  /** Chiêu đánh của phái còn dùng được: bật khi ngắm mục tiêu. */
  strikes(u) { return [`relic:${u.defId}`, `fuse:${u.defId}`, ...artsOf(u)].map(artOf).filter(a => a?.kind === 'hit' && this.left(u, a.id) > 0); }
  spend(u, id) { if (artOf(id).relic) { u.cool = RELIC_REST; return; } (u.used = u.used || {})[id] = (u.used[id] || 0) + 1; train(u, artOf(id).sect); }
  bless(u, boon, t = 1) { u.boon = { ...u.boon, ...boon, t: Math.max(t, u.boon?.t || 0) }; }
  /** Chiêu của lính địch còn dùng được: đòn đánh khi có mục tiêu, thế thủ khi quân ta lại gần mà chưa với tới. */
  drill(u, kind = 'hit') {
    const d = drillOf(u);
    return d?.kind === kind && !u.drilled && this.state.turn >= DRILL_TURN ? d : null;
  }
  /** Lính vào thế thủ. Trả về những người được che, null nếu không tung. */
  brace(u) {
    const d = this.drill(u, 'guard');
    if (!d || u.frozen || !this.near(u, 'player', 4).length) return null;
    u.drilled = true;
    const covered = this.near(u, 'enemy', d.r);
    for (const o of covered) this.bless(o, d.boon, 2);
    return { drill: d, covered };
  }
  /** Các nút môn phái bấm được khi đứng tại chỗ này. */
  actsOf(u) { return [`divine:${u.defId}`, `ride:${u.defId}`, ...Object.keys(ACTS), ...artsOf(u).filter(id => artOf(id).kind === 'field')].filter(id => (artOf(id) || ACTS[id]) && this.left(u, id) > 0 && this.canAct(u, id)); }
  canAct(u, id) {
    const s = this.state, art = artOf(id);
    if (art) {
      if (art.aim) return this.actTargets(u, id).length > 0;
      if (art.spawn) return !!this.besideSpot(u);
      if (art.foe) return this.near(u, 'enemy', art.r).length > 0;
      const mates = this.near(u, 'player', art.r), { ally } = art;
      return ally.boon ? true : mates.some(o => (ally.heal && o.hp < o.stats.hp) || (ally.ready && this.tired(o, u)) || (ally.clean && (o.venom || o.chill)));
    }
    if (ACTS[id].aim) return this.actTargets(u, id).length > 0;
    if (id === 'freeze') return this.icy(u).length > 0;
    if (id === 'trap') return this.around(u, 1).length > 0;
    if (id === 'revive') return !!s.fallen?.length && !!this.freeSpot(s.fallen[0], u.x, u.y);
    if (id === 'raise') return !!this.graveNear(u);
    if (id === 'rewind') return !!s.past;
    return id === 'blaze' || !!this.freeSpot({ ...u, classId: 'spirit', sect: null, sect2: null }, u.x, u.y);
  }
  near(at, team, r) { return this.team(team).filter(o => distance(at, o) <= r); }
  tired(o, u) { return o !== u && o.acted && !o.still && !o.frozen; }
  actTargets(u, id) {
    const art = artOf(id);
    if (art?.line) return this.team('enemy').filter(o => this.flameOn(u, o).length);
    if (art) return this.near(u, art.aim === 'foe' ? 'enemy' : 'player', art.range).filter(o => art.aim === 'foe' || (art.ally.ready ? this.tired(o, u) : o !== u));
    if (id === 'song') return this.team('player').filter(o => o !== u && o.acted && !o.still && !o.frozen && distance(o, u) === 1);
    if (id === 'hack') return this.team('enemy').filter(o => !o.boss && classOf(o).kind === 'machine' && distance(o, u) <= 3);
    if (id === 'swap') return this.team('player').filter(o => o !== u && !o.still && distance(o, u) <= 8 && [[o, u], [u, o]].every(([a, b]) => Number.isFinite(this.grid.at(b.x, b.y).cost[classOf(a).move])));
    return [];
  }
  /** Hàng ô mà lửa rồng, sét kỳ lân chạy tới khi nhắm `foe`: thẳng một hướng, gặp tường thì dừng. Rỗng nếu không cùng hàng. */
  flameOn(u, foe) {
    const { line } = artOf(`ride:${u.defId}`), { grid } = this;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const cells = [];
      for (let n = 1; n <= line; n++) { const x = u.x + dx * n, y = u.y + dy * n; if (!grid.inside(x, y) || !Number.isFinite(grid.at(x, y).cost.fly)) break; cells.push({ x, y }); }
      if (cells.some(c => covers(foe, c.x, c.y))) return cells;
    }
    return [];
  }
  /** Những địch dính chiêu `art` khi nhắm (hoặc đứng tại) `at`. */
  struckBy(u, art, at) {
    if (!art.line) return this.near(at, 'enemy', art.r);
    const cells = this.flameOn(u, at);
    return this.team('enemy').filter(o => cells.some(c => covers(o, c.x, c.y)));
  }
  graveNear(u) { return [...(this.state.graves || [])].reverse().find(g => distance(g, u) <= 4 && this.freeSpot({ ...createUnit(g.defId, 'enemy', g.x, g.y) }, g.x, g.y)); }
  /** Ô đi bộ được, đang trống, cách u đúng r ô. */
  around(u, r) {
    const out = [];
    for (let y = u.y - r; y <= u.y + r; y++) for (let x = u.x - r; x <= u.x + r; x++) if (distance(u, { x, y }) === r && this.grid.inside(x, y) && Number.isFinite(this.grid.at(x, y).cost.foot) && !this.unitAt(x, y) && !this.state.traps?.[`${x},${y}`]) out.push({ x, y });
    return out;
  }
  icy(u) {
    const out = [];
    for (let y = u.y - 2; y <= u.y + 2; y++) for (let x = u.x - 2; x <= u.x + 2; x++) if (distance(u, { x, y }) <= 2 && WALKABLE[this.grid.code(x, y)]) out.push({ x, y });
    return out;
  }
  guest(u, defId, x, y, level, extra) {
    const spot = this.freeSpot({ ...createUnit(defId, 'enemy', x, y) }, x, y), g = createUnit(defId, 'player', spot.x, spot.y, level + perk(u, 'pet'));
    Object.assign(g, { uid: `player:${defId}:${u.defId}:${this.state.turn}:${this.units.length}`, guest: true, owner: u.uid, sect: null, ...extra });
    this.units.push(g);
    return g;
  }
  /** Chiêu trên bản đồ. Kết quả từng người nằm trong shots (mất máu) và healed (hồi máu). */
  castArt(u, art, target) {
    const at = target || u, { foe, ally, self, spawn } = art, healed = [];
    let last = at, n = 0;
    this.shots = [];
    const heal = (o, amount) => { const k = Math.min(amount, o.stats.hp - o.hp); if (k > 0) { o.hp += k; healed.push({ unit: o, amount: k }); } };
    const flame = art.line ? this.flameOn(u, target) : null;
    if (foe) for (const o of this.struckBy(u, art, at)) {
      const arm = weaponsOf(u).map(itemOf)[0];
      n++;
      if (foe.hurt) this.wound(o, (u.stats.atk + (arm?.might || 4)) * (foe.hurt + (art.divine || art.ride ? GROW_HURT * (beastOf(u)?.form || 0) : 0)), 'art', u);
      if (foe.chill || (foe.ice && o.boss)) o.chill = 1;
      if (foe.ice && !o.boss) o.frozen = 1;
      if (foe.venom) o.venom = Math.min(6, (o.venom || 0) + foe.venom);
      if (foe.boon) this.bless(o, foe.boon);
      if (foe.shove) { const dx = o.x - u.x, dy = o.y - u.y, flat = Math.abs(dx) >= Math.abs(dy); this.shove(o, flat ? Math.sign(dx) : 0, flat ? 0 : Math.sign(dy), foe.shove, (v, k) => this.wound(v, k, 'art')); }
    }
    if (ally) for (const o of this.near(at, 'player', art.r)) {
      if (ally.ready && !this.tired(o, u)) continue;
      n++;
      if (ally.heal) heal(o, ally.heal);
      if (ally.clean) for (const k of ['venom', 'chill', 'frozen']) delete o[k];
      if (ally.boon) this.bless(o, ally.boon, ally.turns);
      if (ally.ready) o.acted = false;
    }
    if (self?.heal) heal(u, self.heal);
    if (art.ghost) { u.ghost = 1; delete u.fought; }
    if (art.burn) this.ignite(u.x, u.y, art.burn, true);
    for (let i = 0; i < (spawn?.n || 0) && this.besideSpot(u); i++) last = this.guest(u, spawn.unit, u.x, u.y, u.level + spawn.level, { ...(spawn.still ? { still: true, acted: true } : {}), ...(spawn.life ? { life: spawn.life } : {}) });
    if (art.ride) u.breath = art.rest;
    if (flame && art.fx[0] === 'fire') for (const c of flame) this.ignite(c.x, c.y, 0);
    if (art.sect) train(u, art.sect);
    return { text: art.name, unit: last, art, healed, n, flame };
  }
  /** Làm phép của môn phái. Trả về { text, unit } để hiện trên bản đồ; world là ván mới nếu vừa quay ngược. */
  act(u, id, target = null) {
    const s = this.state, key = id === 'blaze' ? 'freeze' : id;
    (u.used = u.used || {})[key] = (u.used[key] || 0) + 1;
    u.acted = true;
    if (artOf(id)) return this.castArt(u, artOf(id), target);
    if (id === 'turret') return { text: 'TRỤ BẮN', unit: this.guest(u, 'gunpost', u.x, u.y, u.level, { still: true, acted: true }) };
    if (id === 'trap') { for (const p of this.around(u, 1)) (s.traps = s.traps || {})[`${p.x},${p.y}`] = { dmg: sectVal(u, 'coquan', 'trap'), owner: u.uid }; return { text: 'ĐÃ GÀI BẪY', unit: u }; }
    if (id === 'decoy') {
      u.ghost = 1; delete u.fought;
      return { text: 'HÌNH NỘM', unit: this.guest(u, 'decoy', u.x, u.y, u.level, { still: true, acted: true, decoy: true, classId: u.classId, hp: 1, bag: [], element: null, look: u.look || u.defId, era: u.era }) };
    }
    if (id === 'freeze') { for (const p of this.icy(u)) this.setLand(p.x, p.y, 'i'); train(u, 'nguhanh'); return { text: 'ĐÓNG BĂNG', unit: u, land: true }; }
    if (id === 'blaze') { this.ignite(u.x, u.y, 2, true); return { text: 'PHÓNG HỎA', unit: u }; }
    if (id === 'revive') {
      const pal = s.fallen.sort((a, b) => b.level - a.level).shift(), spot = this.freeSpot(pal, u.x, u.y);
      Object.assign(pal, { x: spot.x, y: spot.y, acted: true, hp: Math.max(1, Math.ceil(pal.stats.hp * sectVal(u, 'thanhy', 'life'))) });
      for (const k of ['chill', 'frozen', 'venom', 'demon', 'fused', 'ride']) delete pal[k];
      this.units.push(pal);
      return { text: 'TỈNH LẠI', unit: pal };
    }
    if (id === 'song') { target.acted = false; train(u, 'nhacphuong'); if (duoOf(u)?.id === 'requiem') for (const g of this.team('player')) if (g.life) g.life += 2; return { text: 'ĐI TIẾP!', unit: target }; }
    if (id === 'beast') return { text: 'SÓI TỚI', unit: this.guest(u, 'wolf', u.x, u.y, u.level + sectVal(u, 'nguthu', 'level')) };
    if (id === 'raise') {
      const g = this.graveNear(u);
      s.graves.splice(s.graves.indexOf(g), 1);
      const unit = this.guest(u, g.defId, g.x, g.y, g.level, { life: 4, tone: 'light#7af0d0' });
      unit.hp = Math.ceil(unit.stats.hp * 0.7);
      train(u, 'vonghon');
      return { text: 'HỒN TRỞ DẬY', unit };
    }
    if (id === 'hack') { Object.assign(target, { team: 'player', guest: true, acted: true, sect: null, tone: 'light#8ae8ff' }); train(u, 'madao', 2); return { text: 'ĐÃ CHIẾM QUYỀN', unit: target }; }
    if (id === 'swap') { const { x, y } = u; Object.assign(u, { x: target.x, y: target.y }); Object.assign(target, { x, y }); train(u, 'suongmon'); return { text: 'ĐỔI CHỖ', unit: target }; }
    if (id === 'rewind') {
      const past = JSON.parse(s.past), world = new World({ ...past, start: s.start }), me = world.units.find(o => o.uid === u.uid);
      me.used = { ...me.used, rewind: u.used.rewind };
      train(me, 'thienco', 3);
      return { text: 'QUAY NGƯỢC', unit: me, world };
    }
    return null;
  }
  /** Hợp thể với thần thú: cần đầy nộ, mỗi màn một lần, không mất lượt đi. */
  canFuse(u) { return !!beastOf(u) && !u.fused && !u.used?.fuse && !u.acted && !u.frozen && skillReady(u) && (!u.ride || this.canLand(u)); }
  /** Cưỡi thần thú của mình, từ lúc nó quy phục; lên xuống tùy ý trước khi đi, không mất lượt. */
  canRide(u) { return !!(u.team === 'player' && !u.guest && artOf(`ride:${u.defId}`) && beastOf(u)) && !u.fused && !u.frozen && !u.acted; }
  /** Dưới chân có đất đứng thì mới xuống được. */
  canLand(u) { return Number.isFinite(this.ground(u).cost[classOf({ ...u, ride: false }).move]); }
  /** Lên hoặc xuống thần thú. false nếu đang ở chỗ không đứng được. */
  ride(u) {
    if (!u.ride) { u.ride = true; return true; }
    if (!this.canLand(u)) return false;
    delete u.ride;
    return true;
  }
  fuse(u) {
    delete u.ride;
    (u.used = u.used || {}).fuse = 1;
    u.fused = FUSE_TURNS; u.rage = 0;
    const hp = u.hp;
    u.hp = Math.min(u.stats.hp, hp + Math.ceil(u.stats.hp * FUSE_HEAL));
    for (const k of ['chill', 'venom']) delete u[k];
    return u.hp - hp;
  }
  /** Kết quả đấu thần thú. Thắng: trùm choáng mất lượt kế, hết nộ, đau thêm; người thắng đầy nộ. Thua: thần thú kiệt sức, chủ bị thương. */
  settleDuel(hero, boss, won) {
    this.state.flags.duel = won ? 'win' : 'lose';
    this.shots = [];
    if (won) { boss.frozen = this.state.phase === 'enemy' ? 2 : 1; boss.rage = 0; hero.rage = RAGE_MAX; this.wound(boss, boss.stats.hp * DUEL_WOUND, 'art'); } else { (hero.used = hero.used || {})[`divine:${hero.defId}`] = 1; this.wound(hero, hero.stats.hp * DUEL_WOUND, 'art'); }
    return this.shots;
  }
  canSummon(u) { return u.element === 'summon' && !u.summoned && !!this.besideSpot(u); }
  besideSpot(u) { const s = this.freeSpot({ ...u, classId: 'spirit', sect: null, sect2: null }, u.x, u.y); return s && distance(s, u) <= 2 ? s : null; }
  /** Hệ Triệu Hồi: gọi cận vệ hồn đứng cạnh, đánh được ngay. */
  summon(u) {
    const { x, y } = this.besideSpot(u), s = createUnit('spirit', 'player', x, y, u.level);
    Object.assign(s, { uid: `player:spirit:${u.defId}`, guest: true });
    u.summoned = u.acted = true;
    this.units.push(s);
    return s;
  }

  /** Viện binh của lượt này; MapState đọc `arrived` để báo cho người chơi. */
  reinforce() {
    this.arrived = null;
    for (const r of this.chapter.reinforcements || []) {
      if (r.turn !== this.state.turn) continue;
      r.units.forEach((p, i) => {
        const u = recruitFoe(p, this.state.hard, this.chapter, this.state.extra || 0), spot = this.freeSpot(u, p.x, p.y);
        if (spot) this.units.push({ ...u, x: spot.x, y: spot.y, ai: 'advance', uid: `enemy:${p.unit}:t${r.turn}:${i}` });
      });
      this.arrived = r;
    }
  }

  eventAt(x, y) {
    const k = `${x},${y}`, e = this.chapter.events[k];
    return e && !this.state.done[k] ? e : null;
  }
  /** Đưa món đồ cho u; túi đầy thì cất vào kho chung, lấy ra ở trại giữa các màn. */
  give(u, id) {
    if (addItem(u, id)) return 'bag';
    this.state.stash = [...(this.state.stash || []), newItem(id)];
    return 'stash';
  }
  /** Mở rương / thăm làng. */
  claim(u) {
    const e = this.eventAt(u.x, u.y);
    if (!e) return null;
    const { item, gold, recruit, sect, open, zap, turn } = e.reward;
    const kept = item && this.give(u, item);
    if (gold) this.state.gold += gold;
    this.state.done[`${u.x},${u.y}`] = true;
    u.acted = true;
    if (recruit) {
      const ally = createUnit(recruit, 'player', u.x, u.y, this.chapter.partyLevel), spot = this.freeSpot(ally, u.x, u.y);
      this.units.push({ ...ally, x: spot.x, y: spot.y, uid: `player:${recruit}:r` });
      return { ok: true, event: e, text: `${ally.name} gia nhập đội!` };
    }
    if (sect) {
      if (!this.state.sects.includes(sect)) this.state.sects.push(sect);
      return { ok: true, event: e, text: `Học được bí truyền ${SECTS[sect].name}! Đổi phái ở trại quân.` };
    }
    if (e.type === 'console') {   // máy điều khiển: mở cửa, giật điện, đổi phe trụ súng
      this.shots = [];
      for (const [x, y] of open || []) this.setLand(x, y, 'n');
      if (zap) for (const u of this.team('enemy')) if (classOf(u).kind === 'machine') this.wound(u, zap, 'bolt');
      if (turn) for (const u of this.team('enemy')) if (u.classId === 'turret') Object.assign(u, { team: 'player', guest: true, still: true, acted: true, tone: 'light#8ae8ff' });
      return { ok: true, event: e, text: e.done };
    }
    if (e.done) return { ok: true, event: e, text: e.done };
    return { ok: true, event: e, text: item ? `Nhận được ${ITEMS[item].name}!${kept === 'stash' ? ' Túi đầy nên đã cất vào kho.' : ''}` : `Nhận được ${gold} vàng!` };
  }
  bounty(foe) {
    if (this.chapter.hunt && foe.titan) return 0;   // khổng lồ trả thưởng một lần ở cuối trận săn
    const n = 60 + Math.min(12, foe.level) * 20 + (foe.boss ? 2000 : 0);
    this.state.gold += n;
    return n;
  }
}
