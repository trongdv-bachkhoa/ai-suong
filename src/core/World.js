// Trạng thái một màn chơi (JSON thuần, lưu được) cùng các quy tắc theo lượt.
import { CHAPTERS, nextChapter } from '../data/maps/index.js';
import { HARD } from '../data/bosses.js';
import { ITEMS } from '../data/weapons.js';
import { createUnit, addItem, newItem } from './Unit.js';
import { Grid } from './Grid.js';

/** Quân địch của một màn; mức Khó thì cao cấp và khỏe hơn. */
function recruitFoe(p, hard) {
  const u = createUnit(p.unit, 'enemy', p.x, p.y);
  if (!hard) return u;
  const strong = createUnit(p.unit, 'enemy', p.x, p.y, u.level + HARD.levels);
  for (const k in HARD.bonus) strong.stats[k] += HARD.bonus[k];
  strong.hp = strong.stats.hp;
  strong.hard = true;
  return strong;
}

export class World {
  constructor(state) {
    this.state = state;
    this.chapter = CHAPTERS[state.chapter];
    this.grid = new Grid(this.chapter.grid);
    this.rng = () => {   // mulberry32, hạt giống nằm trong state nên nạp lại vẫn ra cùng kết quả
      state.seed = (state.seed + 0x6d2b79f5) >>> 0;
      let t = state.seed;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /** Dựng một màn. party: quân ta mang từ màn trước; bỏ trống thì tạo đội hình đủ cấp cho màn đó. */
  static create(id = 'chapter1', seed = Date.now() >>> 0, { party = null, gold, hard = false, stash = [] } = {}) {
    const c = CHAPTERS[id], units = [];
    c.players.forEach((p, i) => {
      let u = party?.find(o => o.defId === p.unit);
      if (party && !u && p.optional) return;
      if (u) Object.assign(u, { x: p.x, y: p.y, hp: u.stats.hp, acted: false });
      else {
        u = createUnit(p.unit, 'player', p.x, p.y, c.partyLevel);
        if (p.bag) u.bag = p.bag.map(newItem);
      }
      u.uid = `player:${p.unit}:${i}`;
      units.push(u);
    });
    c.enemies.forEach((p, i) => units.push({ ...recruitFoe(p, hard), uid: `enemy:${p.unit}:${i}` }));
    const state = { version: 2, chapter: id, seed, turn: 1, phase: 'player', gold: gold ?? c.gold, hard, done: {}, flags: {}, fallen: [], stash, camp: 'new', fresh: true, units };   // camp: đang ở bản đồ thế giới ('new' là chưa hành quân tới)
    state.start = JSON.stringify(state);   // để chơi lại từ đầu màn khi thua
    return new World(state);
  }
  /** Màn kế tiếp với cấp, túi đồ và vàng hiện có. Người ngã xuống được cứu về. null nếu đã hết truyện. */
  next() {
    const id = nextChapter(this.state.chapter);
    if (!id) return null;
    const party = JSON.parse(JSON.stringify([...this.team('player'), ...(this.state.fallen || [])]));
    return World.create(id, this.state.seed, { party, gold: this.state.gold, hard: !!this.state.hard, stash: this.state.stash });
  }
  /** Rời trại, vào trận. Thua thì quay về đúng trại này với đồ đã sắm. */
  march() {
    const { state } = this;
    delete state.start;
    state.camp = 'set';
    state.start = JSON.stringify(state);
    state.camp = null;
  }
  /** Trạng thái đầu màn, để thử lại. */
  restart() { return this.state.start ? new World({ ...JSON.parse(this.state.start), start: this.state.start }) : null; }
  /** Bản để lưu: người đã hết HP được chuyển sang danh sách ngã xuống. */
  snapshot() {
    const down = this.units.filter(u => u.hp <= 0 && u.team === 'player');
    return { ...this.state, fallen: [...(this.state.fallen || []), ...down], units: this.units.filter(u => u.hp > 0) };
  }
  get units() { return this.state.units; }
  team(t) { return this.units.filter(u => u.team === t && u.hp > 0); }
  unitAt(x, y) { return this.units.find(u => u.x === x && u.y === y && u.hp > 0) || null; }
  find(defId) { return this.units.find(u => u.defId === defId && u.hp > 0) || null; }
  ground(u) {
    const t = this.grid.at(u.x, u.y), scene = this.chapter.scenes?.[t.scene];
    return scene ? { ...t, scene } : t;
  }
  sweep() { const { units, fallen } = this.snapshot(); Object.assign(this.state, { units, fallen }); }
  /** Ô trống gần (x, y) nhất mà quân đó đứng được. */
  freeSpot(u, x, y) {
    const near = [...this.grid.reach({ ...u, x, y }, [], 12).values()].sort((a, b) => a.cost - b.cost);
    return near.find(n => !this.unitAt(n.x, n.y)) || null;
  }

  /** 'win' | 'lose' | null */
  outcome() {
    const { win, lose } = this.chapter;
    if (lose.type === 'death' && !this.find(lose.unit)) return 'lose';
    if (!this.team('player').length) return 'lose';
    if (win.type === 'defeat' && !this.find(win.unit)) return 'win';
    if (win.type === 'rout' && !this.team('enemy').length) return 'win';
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
    s.phase = s.phase === 'player' ? 'enemy' : 'player';
    if (s.phase === 'player') s.turn++;
    for (const u of this.units) u.acted = false;
    if (s.phase === 'player') this.reinforce();
    const healed = [];
    for (const u of this.team(s.phase)) {
      const pct = this.ground(u).heal;
      if (!pct || u.hp >= u.stats.hp) continue;
      const n = Math.min(Math.ceil(u.stats.hp * pct / 100), u.stats.hp - u.hp);
      u.hp += n;
      healed.push({ unit: u, amount: n });
    }
    return healed;
  }

  /** Viện binh của lượt này; MapState đọc `arrived` để báo cho người chơi. */
  reinforce() {
    this.arrived = null;
    for (const r of this.chapter.reinforcements || []) {
      if (r.turn !== this.state.turn) continue;
      r.units.forEach((p, i) => {
        const u = recruitFoe(p, this.state.hard), spot = this.freeSpot(u, p.x, p.y);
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
    const { item, gold, recruit } = e.reward;
    const kept = item && this.give(u, item);
    if (gold) this.state.gold += gold;
    this.state.done[`${u.x},${u.y}`] = true;
    u.acted = true;
    if (recruit) {
      const ally = createUnit(recruit, 'player', u.x, u.y, this.chapter.partyLevel), spot = this.freeSpot(ally, u.x, u.y);
      this.units.push({ ...ally, x: spot.x, y: spot.y, uid: `player:${recruit}:r` });
      return { ok: true, event: e, text: `${ally.name} gia nhập đội!` };
    }
    return { ok: true, event: e, text: item ? `Nhận được ${ITEMS[item].name}!${kept === 'stash' ? ' Túi đầy nên đã cất vào kho.' : ''}` : `Nhận được ${gold} vàng!` };
  }
  bounty(foe) {
    const n = 60 + foe.level * 20 + (foe.boss ? 2000 : 0);
    this.state.gold += n;
    return n;
  }
}
