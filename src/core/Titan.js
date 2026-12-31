// Luật trùm khổng lồ: tay che lõi, chiêu báo trước bằng ô đỏ, gãy tay thì choáng, nửa máu thì mọc lại tay. Và đường vào, ra trận săn từ trại.
import { TITANS, TITAN_IDS, SHIELD, HURT, REGROW, PRIZE } from '../data/titans.js';
import { distance } from './Grid.js';
import { dropOf } from './Gear.js';
import { settle } from './Unit.js';

export const partsOf = w => ({ core: w.units.find(u => u.titan === 'core' && u.hp > 0), arms: w.units.filter(u => ['left', 'right'].includes(u.titan) && u.hp > 0) });
const TOP = 5;   // từ hàng này trở xuống mới có người đứng

/** Ô trúng của từng kiểu chiêu; t là người bị ngắm. */
export const PATTERNS = {
  slam: (w, t) => (x, y) => Math.abs(x - t.x) <= 1 && Math.abs(y - t.y) <= 1,
  cross: (w, t) => (x, y) => Math.abs(x - t.x) + Math.abs(y - t.y) <= 1 || (x === t.x && Math.abs(y - t.y) <= 3) || (y === t.y && Math.abs(x - t.x) <= 3),
  sweep: (w, t) => (x, y) => y === t.y,
  column: (w, t) => x => Math.abs(x - t.x) <= 1,
  shells: (w, t, u) => {
    const at = w.team('player').filter(o => !o.still && o !== t).sort((a, b) => distance(a, u) - distance(b, u)).slice(0, 1).concat(t);
    return (x, y) => at.some(p => Math.abs(x - p.x) + Math.abs(y - p.y) <= 1);
  },
  grid: (w, t) => (x, y) => (x + y) % 2 === (t.x + t.y) % 2 && Math.abs(x - t.x) <= 4 && Math.abs(y - t.y) <= 3,
  ring: (w, t, u) => (x, y) => { const d = distance({ x, y }, u); return d >= 3 && d <= 8; },
};

/** Gắn lại lá chắn và hình của lõi theo số tay còn sống. */
export function guard(w) {
  const { core, arms } = partsOf(w);
  if (!core) return;
  const s = SHIELD[Math.min(2, arms.length)];
  if (s < 1) core.shield = s; else delete core.shield;
  core.look = `${w.chapter.hunt}${arms.length ? '' : 'x'}`;
  for (const a of arms) a.look = w.chapter.hunt;
}
/** Sau mỗi đòn: tay vừa gãy thì báo; gãy hết thì khổng lồ choáng một lượt. */
export function breakArms(w) {
  const s = w.state, { core, arms } = partsOf(w), names = arms.map(a => a.titan), lost = (s.arms || ['left', 'right']).filter(k => !names.includes(k));
  if (!core) return;
  s.arms = names;
  if (!lost.length) return;
  guard(w);
  s.quake = (s.quake || []).filter(q => !lost.includes(q.by));
  (w.news = w.news || []).push({ kind: 'break', side: lost[0] });
  if (!arms.length) { core.frozen = 1; s.quake = []; w.news.push({ kind: 'open' }); }
}
/** Lõi còn nửa máu: sang pha hai. Tay mọc lại, quân tới tiếp, từ đây lõi mới gục được. */
export function regrow(w) {
  const s = w.state, { core, arms } = partsOf(w), born = s.armory;
  if (!core || !core.floor || !born || core.hp > core.floor) return;
  s.regrown = true;
  delete core.floor;
  for (const a of JSON.parse(born)) {
    const old = arms.find(o => o.titan === a.titan), hp = Math.ceil(a.stats.hp * REGROW.hp);
    if (old) old.hp = Math.max(old.hp, hp); else w.units.push({ ...a, uid: `${a.uid}:2`, hp });
  }
  for (const [unit, x, y] of w.chapter.guards) {   // gọi thêm quân
    const u = JSON.parse(s.guards).find(o => o.defId === unit), at = u && w.freeSpot(u, x, y);
    if (at) w.units.push({ ...u, uid: `enemy:${unit}:g${x}`, x: at.x, y: at.y, ai: 'advance' });
  }
  s.arms = ['left', 'right'];
  guard(w);
  (w.news = w.news || []).push({ kind: 'regrow' });
}
/** Đầu lượt ta: khổng lồ chọn chiêu và tô đỏ chỗ sắp giáng xuống. Lõi ra chiêu mỗi ba lượt, hoặc mọi lượt khi đã cụt tay. */
export function threaten(w) {
  const s = w.state, { core, arms } = partsOf(w), { moves } = TITANS[w.chapter.hunt], { grid } = w;
  s.quake = [];
  if (!core || core.frozen) return;
  const us = w.team('player').filter(u => !u.still), big = !arms.length || s.turn % 3 === 0;
  if (!us.length) return;
  const by = big ? [core] : [arms[s.turn % arms.length]];
  for (const u of by) {
    const near = us.filter(p => (u.titan === 'left' ? p.x <= 7 : u.titan === 'right' ? p.x >= 7 : true)), pool = near.length ? near : us;
    const t = pool[Math.floor(w.rng() * pool.length)], [kind, name] = moves[u.titan === 'core' ? 'core' : 'arm'], hit = PATTERNS[kind](w, t, u), cells = [];
    for (let y = TOP; y < grid.h; y++) for (let x = 0; x < grid.w; x++) if (Number.isFinite(grid.at(x, y).cost.fly) && hit(x, y)) cells.push([x, y]);
    s.quake.push({ by: u.titan, name, cells });
  }
}
export const inQuake = (w, x, y) => (w.state.quake || []).some(q => q.cells.some(([a, b]) => a === x && b === y));
/** Hết lượt ta: chiêu giáng xuống. Không ai ngã vì nó, chỉ còn 1 máu là cùng. */
export function strike(w) {
  const list = w.state.quake || [];
  for (const q of list) for (const u of w.team('player')) if (q.cells.some(([x, y]) => x === u.x && y === u.y)) w.wound(u, u.stats.hp * (HURT[q.by] || HURT.arm) * (w.state.hard ? 1.2 : 1), 'shell');
  w.struck = list;
  delete w.state.quake;
}

// ------------------------------------------------------------ vào và ra trận săn
/** Con nào săn được lúc này: mở theo thời đại của màn sắp tới; mỗi con mỗi màn một lần. */
export function preyOf(w) {
  const { state, chapter } = w, now = chapter.era || 1;
  return TITAN_IDS.map(id => ({ id, ...TITANS[id], open: TITANS[id].era <= now && state.chapter !== 'chapter1', done: state.hunted?.[id] === state.chapter, kills: state.slain?.[id] || 0 }));
}
/** Dựng trận săn với đúng đội đang ở trại. World.create được truyền vào để khỏi nhập vòng. */
export function depart(w, id, World) {
  const { state } = w, copy = o => JSON.parse(JSON.stringify(o ?? null));
  const h = World.create(id, (state.seed ^ (id.charCodeAt(5) * 7919)) >>> 0, { party: copy(w.team('player').filter(u => !u.guest)), gold: state.gold, hard: !!state.hard, stash: copy(state.stash || []), story: copy(state.story) || {}, sects: [...state.sects], loop: state.loop || 0, kennel: copy(state.kennel) || [], town: copy(state.town), ore: state.ore, bonds: copy(state.bonds), told: copy(state.told) });
  h.state.allies = {};
  h.outfit();
  h.home = state;
  return h;
}
/** Kết thúc: thắng thì mang về kinh nghiệm, đồ đạc và phần thưởng; thua thì về trại y như lúc đi. Trả về World ở trại và phần thưởng. */
export function comeHome(h, won, World) {
  const home = h.home, id = h.chapter.hunt;
  delete home.hunting;
  if (!won) return { world: new World(home), prize: null };
  bringBack(h, home);
  const kills = home.slain?.[id] || 0, prize = PRIZE[Math.min(1, kills)];
  Object.assign(home, { gold: h.state.gold + prize.gold, ore: h.state.ore + prize.ore });
  (home.hunted = home.hunted || {})[id] = home.chapter;
  (home.slain = home.slain || {})[id] = kills + 1;
  const world = new World(home), gear = dropOf(world, id);
  return { world, prize: { ...prize, first: !kills, gear } };
}
/** Đi đánh riêng về: kinh nghiệm, đồ đạc và tình đồng đội của những người đã đi. */
export function bringBack(h, home) {
  const us = [...h.state.units, ...(h.state.fallen || [])].filter(u => u.team === 'player' && !u.guest && !u.summoned);
  for (const u of us) {
    const old = home.units.find(o => o.defId === u.defId && o.team === 'player');
    if (!old) continue;
    settle(u);
    for (const k of ['level', 'exp', 'stats', 'lore', 'bag', 'pet', 'news']) if (u[k] !== undefined) old[k] = u[k];
    old.hp = old.stats.hp;
  }
  Object.assign(home, { stash: h.state.stash, bonds: h.state.bonds, told: h.state.told });
  delete home.warmed;
}
