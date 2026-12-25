// Trạng thái một màn chơi (JSON thuần, lưu được) cùng các quy tắc theo lượt.
import { CHAPTERS } from '../data/maps/index.js';
import { ITEMS } from '../data/weapons.js';
import { createUnit, addItem } from './Unit.js';
import { Grid } from './Grid.js';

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
  static create(id = 'chapter1', seed = Date.now() >>> 0) {
    const c = CHAPTERS[id];
    const spawn = (list, team) => list.map((p, i) => {
      const u = createUnit(p.unit, team, p.x, p.y);
      u.uid = `${team}:${p.unit}:${i}`;
      return u;
    });
    return new World({
      version: 2, chapter: id, seed, turn: 1, phase: 'player', gold: c.gold, done: {}, flags: {},
      units: [...spawn(c.players, 'player'), ...spawn(c.enemies, 'enemy')],
    });
  }
  get units() { return this.state.units; }
  team(t) { return this.units.filter(u => u.team === t && u.hp > 0); }
  unitAt(x, y) { return this.units.find(u => u.x === x && u.y === y && u.hp > 0) || null; }
  find(defId) { return this.units.find(u => u.defId === defId && u.hp > 0) || null; }
  ground(u) { return this.grid.at(u.x, u.y); }
  sweep() { this.state.units = this.units.filter(u => u.hp > 0); }

  /** 'win' | 'lose' | null */
  outcome() {
    const { win, lose } = this.chapter;
    if (lose.type === 'death' && !this.find(lose.unit)) return 'lose';
    if (!this.team('player').length) return 'lose';
    if (win.type === 'defeat' && !this.find(win.unit)) return 'win';
    if (win.type === 'rout' && !this.team('enemy').length) return 'win';
    if (win.type === 'seize') {
      const lord = this.find(lose.unit);
      if (lord && lord.acted && lord.x === win.x && lord.y === win.y) return 'win';
    }
    return null;
  }

  /** Đổi phe; trả về danh sách quân được hồi máu nhờ địa hình. */
  nextPhase() {
    const s = this.state;
    s.phase = s.phase === 'player' ? 'enemy' : 'player';
    if (s.phase === 'player') s.turn++;
    for (const u of this.units) u.acted = false;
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

  eventAt(x, y) {
    const k = `${x},${y}`, e = this.chapter.events[k];
    return e && !this.state.done[k] ? e : null;
  }
  /** Mở rương / thăm làng. Túi đầy thì không nhận và giữ nguyên sự kiện. */
  claim(u) {
    const e = this.eventAt(u.x, u.y);
    if (!e) return null;
    const { item, gold } = e.reward;
    if (item && !addItem(u, item)) return { ok: false, text: 'Túi đồ đã đầy, hãy bỏ bớt một món.' };
    if (gold) this.state.gold += gold;
    this.state.done[`${u.x},${u.y}`] = true;
    u.acted = true;
    return { ok: true, event: e, text: item ? `Nhận được ${ITEMS[item].name}!` : `Nhận được ${gold} G!` };
  }
  bounty(foe) {
    const n = 60 + foe.level * 20 + (foe.boss ? 1000 : 0);
    this.state.gold += n;
    return n;
  }
}
