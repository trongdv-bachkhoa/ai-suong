// Nhiệm vụ thần khí: ai đi được, dựng trận từ trại, và đường về. Thua hay bỏ về thì ván ở trại y như lúc đi.
import { RELICS, RELIC_IDS } from '../data/relics.js';
import { TRIALS } from '../data/maps/trials.js';
import { beastOf } from '../data/divine.js';
import { BOND_IDS, BONDS } from '../data/bonds.js';
import { bringBack } from './Titan.js';

const copy = o => JSON.parse(JSON.stringify(o ?? null));
const MATES = 2;
/** Hai người đi cùng: thân nhất trước, còn thiếu thì người mạnh nhất. */
export function matesOf(w, id) {
  const bond = u => Math.max(-1, ...BOND_IDS.filter(k => BONDS[k].pair.includes(id) && BONDS[k].pair.includes(u.defId)).map(k => w.state.bonds[k]));
  return w.team('player').filter(u => !u.guest && u.defId !== id && RELICS[u.defId]).sort((a, b) => bond(b) - bond(a) || b.level - a.level).slice(0, MATES);
}
/** Từng tướng: đã có thần khí chưa, đi tìm được chưa. why: 'none' chưa vào đội, 'away' đang vắng, 'beast' thần thú chưa quy phục. */
export const questsOf = w => RELIC_IDS.map(id => {
  const u = w.find(id), out = u || (w.state.away || []).find(o => o.defId === id), why = !out ? 'none' : out.relic ? null : !u ? 'away' : !beastOf(u) ? 'beast' : null;
  return { id, unit: out || null, done: !!out?.relic, why, open: !!u && !u.relic && !why, stage: TRIALS[id].name, goal: TRIALS[id].win.text };
});
export const questReady = w => questsOf(w).some(q => q.open);
/** Dựng trận nhiệm vụ với tướng và hai người bạn. World truyền vào để khỏi nhập vòng. */
export function setOut(w, id, World) {
  const { state } = w, team = [w.find(id), ...matesOf(w, id)], level = Math.round(team.reduce((n, u) => n + u.level, 0) / team.length);
  const trial = { id, team: team.map(u => u.defId), level, n: +state.chapter.slice(7), era: w.chapter.era || 1 };
  const h = World.create(state.chapter, (state.seed ^ (id.charCodeAt(0) * 7919 + state.turn)) >>> 0, { party: copy(team), gold: state.gold, hard: !!state.hard, stash: copy(state.stash || []), story: copy(state.story) || {}, sects: [...state.sects], loop: state.loop || 0, kennel: copy(state.kennel) || [], town: copy(state.town), ore: state.ore, bonds: copy(state.bonds), told: copy(state.told), trial });
  h.state.allies = {};
  h.outfit();
  h.home = state;
  return h;
}
/** Về trại. Thắng: tướng cầm thần khí, cả ba giữ kinh nghiệm. Trả về World ở trại. */
export function comeBack(h, won, World) {
  const { home } = h, { trial } = h.state;
  delete home.hunting;
  if (!won) return new World(home);
  bringBack(h, home);
  home.gold = h.state.gold;
  home.units.find(u => u.defId === trial.id && u.team === 'player').relic = true;
  return new World(home);
}
