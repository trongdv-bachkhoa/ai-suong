// Luật đấu thần thú: hai bên cùng ra miếng, thắng thua như oẳn tù tì nhưng thú địch để lộ điệu bộ. Hàm thuần, không vẽ gì.
import { DUEL_MOVES, FOE_BEASTS, GIFTS, GIFT } from '../data/duels.js';
import { beastOf } from '../data/divine.js';

export const FULL = 100, HONEST = { normal: 0.78, hard: 0.62 }, PERFECT = 1.35, WINCE = 0.7;
const HIT = 25, TIE = { pounce: 12, guard: 0, blast: 15 }, ULT = 42, FOE_ULT = 38, HELD = 10;
const GAIN = { win: 40, tie: 25, lose: 30 };
const KINDS = ['pounce', 'guard', 'blast'];

/** Trùm này có thú và phe ta có thần thú thì trả về người ra đấu, ưu tiên người đang giao tranh. */
export function championOf(w, boss, near = null) {
  if (!FOE_BEASTS[boss.defId] || w.state.flags.duel || boss.hp <= 0) return null;
  const list = w.team('player').filter(beastOf);
  if (near && list.includes(near)) return near;
  return list.sort((a, b) => Math.abs(a.x - boss.x) + Math.abs(a.y - boss.y) - Math.abs(b.x - boss.x) - Math.abs(b.y - boss.y))[0] || null;
}
/** bonus: máu cộng thêm cho thú ta. */
export function newDuel(hero, boss, rng, { hard = false, bonus = 0 } = {}) {
  const d = { me: { hp: FULL + bonus, max: FULL + bonus, charge: 0, gift: GIFTS[hero.defId] }, foe: { hp: FULL + (hard ? 20 : 0), max: FULL + (hard ? 20 : 0), charge: 0, gift: FOE_BEASTS[boss.defId].likes }, round: 0, hard, rng };
  plan(d);
  return d;
}
/** Thú địch nghĩ sẵn miếng kế và để lộ điệu bộ d.tell. */
function plan(d) {
  d.round++;
  const { foe, rng } = d;
  if (foe.charge >= FULL) { d.next = d.tell = 'ult'; return; }
  const r = rng(), rest = KINDS.filter(k => k !== foe.gift);
  d.next = r < 0.44 ? foe.gift : r < 0.72 ? rest[0] : rest[1];
  d.tell = rng() < HONEST[d.hard ? 'hard' : 'normal'] ? d.next : KINDS.filter(k => k !== d.next)[Math.floor(rng() * 2)];
}
/** Ra một miếng. Trả về { mine, foe, who: 'me' | 'foe' | 'tie', dealt, taken }. perfect: bấm đúng nhịp. */
export function clash(d, mine, perfect = false) {
  if (mine === 'ult' && d.me.charge < FULL) mine = 'pounce';
  const foe = d.next, r = { mine, foe, who: 'tie', dealt: 0, taken: 0, perfect };
  const force = (who, k) => HIT * (d[who].gift === k ? GIFT : 1);
  if (mine === 'ult') { r.who = 'me'; r.dealt = ULT; d.me.charge = 0; if (foe === 'ult') { r.taken = HELD; d.foe.charge = 0; } }
  else if (foe === 'ult') { d.foe.charge = 0; r.who = mine === 'guard' ? 'tie' : 'foe'; r.taken = mine === 'guard' ? HELD : FOE_ULT; }
  else if (mine === foe) r.dealt = r.taken = TIE[mine];
  else if (DUEL_MOVES[mine].beats === foe) { r.who = 'me'; r.dealt = force('me', mine); } else { r.who = 'foe'; r.taken = force('foe', foe); }
  if (perfect) { r.dealt *= PERFECT; r.taken *= WINCE; }
  r.dealt = Math.round(r.dealt); r.taken = Math.round(r.taken);
  d.foe.hp = Math.max(0, d.foe.hp - r.dealt); d.me.hp = Math.max(0, d.me.hp - r.taken);
  if (mine !== 'ult') d.me.charge = Math.min(FULL, d.me.charge + GAIN[r.who === 'me' ? 'win' : r.who === 'foe' ? 'lose' : 'tie']);
  if (foe !== 'ult') d.foe.charge = Math.min(FULL, d.foe.charge + GAIN[r.who === 'foe' ? 'win' : r.who === 'me' ? 'lose' : 'tie'] - 5);
  if (d.foe.hp <= 0 || d.me.hp <= 0) d.over = d.foe.hp <= 0 ? 'win' : 'lose'; else plan(d);
  return r;
}
