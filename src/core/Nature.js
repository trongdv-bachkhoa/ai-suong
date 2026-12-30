// Bản đồ biết phản ứng: lửa lan qua cây và cầu, nước đóng băng rồi tan, điện truyền theo nước, thùng nổ, xô kẻ địch xuống sông.
// Mọi hàm nhận World; đổi thay được ghi vào w.reacts để MapState diễn lại, máu mất ghi vào w.shots (không ai gục vì những thứ này).
import { TERRAIN } from '../data/terrain.js';
import { distance, covers } from './Grid.js';
import { attackWeapon, classOf, weaponsOf, itemOf } from './Unit.js';

export const BARREL = '0', BARREL_NAMES = ['THÙNG DẦU', 'THÙNG THUỐC', 'THÙNG XĂNG', 'LÕI NĂNG', 'TINH THỂ'];
export const ICE_TURNS = 3, BRIDGE_TURNS = 4, FALL = 10, WILDFIRE = 5, blastOf = era => 8 + 2 * (era || 1);
/** Ô cháy được và thứ còn lại sau khi cháy hết. */
const ASH = { T: '.', P: '.', J: 'x', Y: '*', B: 'W' };
const WATER = { W: 1, '~': 1 }, WET = { W: 1, '~': 1, n: 1 }, PLAIN = '.,RCdxayns*=Ql';
const NEAR = [[0, -1], [1, 0], [0, 1], [-1, 0]], ROUND = [...NEAR, [1, 1], [-1, 1], [1, -1], [-1, -1]];
const at = k => k.split(',').map(Number), code = (w, x, y) => w.grid.code(x, y);
const say = (w, x, y, text, col, kind) => (w.reacts = w.reacts || []).push({ x, y, text, col, kind });
export const burnable = (w, x, y) => !!ASH[code(w, x, y)];

/** Tính chất của đòn: 'fire' | 'ice' | 'thunder' | null. */
export function natureOf(u, w = attackWeapon(u)) {
  if (!w) return null;
  if (w.fx === 'fire' || w.type === 'BREATH') return 'fire';
  if (w.fx === 'ice' || u.element === 'frost') return 'ice';
  return w.fx === 'thunder' || u.element === 'thunder' ? 'thunder' : null;
}
const around = (d, list = NEAR) => {   // các ô của d và ô kề
  const out = new Map(), n = d.size || 1;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) for (const [dx, dy] of [[0, 0], ...list]) out.set(`${d.x + i + dx},${d.y + j + dy}`, [d.x + i + dx, d.y + j + dy]);
  return [...out.values()];
};
const cells = (w, d, test, list) => around(d, list).filter(([x, y]) => w.grid.inside(x, y) && test(code(w, x, y), `${x},${y}`));
const flammable = (w, d) => { const own = cells(w, d, c => ASH[c], []), all = own.length ? own : cells(w, d, c => ASH[c]); return all.filter(([x, y]) => !w.state.fires?.[`${x},${y}`]); };
const soaked = (w, u) => cells(w, u, (c, k) => WET[c] && (c !== 'n' || k === `${u.x},${u.y}`)).length > 0;

/** Phản ứng của đất sau khi a đánh trúng d. total: tổng sát lực vừa gây. */
export function react(w, a, d, total, move = null) {
  const kind = move?.eff?.burn ? 'fire' : natureOf(a);
  if (!kind || !total) return;
  if (kind !== 'ice') for (const [x, y] of cells(w, d, c => c === BARREL, ROUND)) explode(w, x, y);
  if (kind === 'fire') {
    const list = flammable(w, d);
    for (const [x, y] of list) kindle(w, x, y, a.team === 'enemy' ? 3 : 2);
    if (list.length) say(w, ...list[0], 'BỐC CHÁY!', '#ff9a3a', 'fire');
  } else if (kind === 'ice') {
    for (const [x, y] of around(d)) if (w.state.fires?.[`${x},${y}`]) { delete w.state.fires[`${x},${y}`]; say(w, x, y, 'TẮT LỬA', '#a8e4ff', 'ice'); }
    const list = cells(w, d, c => WATER[c]);
    for (const [x, y] of list) swap(w, x, y, 'i', ICE_TURNS);
    if (list.length) say(w, ...list[0], 'ĐÓNG BĂNG!', '#a8e4ff', 'ice');
  } else if (soaked(w, d)) {
    const hit = w.team(d.team).filter(u => u !== d && distance(u, d) <= 3 && soaked(w, u) && w.wound(u, Math.min(12, total * 0.35), 'bolt', d));
    if (hit.length) say(w, d.x, d.y, 'DẪN ĐIỆN!', '#8fe0ff', 'thunder');
  }
}
/** Câu báo trước khi ngắm: đòn này sẽ làm gì với mặt đất. */
export function foretell(w, u, t, move = null) {
  const kind = move?.eff?.burn ? 'fire' : natureOf(u);
  if (kind && kind !== 'ice' && cells(w, t, c => c === BARREL, ROUND).length) return 'Trúng là thùng bên cạnh nổ, ai đứng sát thùng đều dính.';
  if (kind === 'fire' && flammable(w, t).length) return `Đòn lửa: ${cells(w, t, c => c === 'B').length ? 'cầu' : 'cây'} ở đây sẽ bốc cháy.`;
  if (kind === 'ice' && cells(w, t, c => WATER[c]).length) return `Đòn băng: nước quanh đây đóng băng ${ICE_TURNS} lượt, đi qua được.`;
  if (kind === 'thunder' && soaked(w, t) && w.team(t.team).some(o => o !== t && distance(o, t) <= 3 && soaked(w, o))) return 'Đòn sét: điện truyền sang địch cùng đứng chỗ dẫn điện.';
  return null;
}
export function kindle(w, x, y, n = 2) { const k = `${x},${y}`, f = (w.state.fires = w.state.fires || {}); f[k] = Math.max(n, f[k] || 0); }
/** Đổi ô trong n lượt rồi trả lại như cũ. */
function swap(w, x, y, to, n) {
  const k = `${x},${y}`, fade = (w.state.fade = w.state.fade || {});
  fade[k] = { n, to: fade[k]?.to || code(w, x, y) };
  w.setLand(x, y, to);
}

/** Hết lượt ta: lửa trên cây và cầu lan sang ô cháy được ở cạnh. */
export function spread(w) {
  const { fires } = w.state;
  for (const k of Object.keys(fires || {})) {
    const [x, y] = at(k);
    if (burnable(w, x, y)) for (const [dx, dy] of NEAR) if (burnable(w, x + dx, y + dy) && !fires[`${x + dx},${y + dy}`]) kindle(w, x + dx, y + dy);
    for (const [dx, dy] of NEAR) if (code(w, x + dx, y + dy) === BARREL) explode(w, x + dx, y + dy);
  }
}
/** Hết lượt địch: ai đứng trong lửa rừng thì bỏng, lửa tàn để lại tro, cầu cháy thì sập, băng tan. */
export function season(w) {
  const s = w.state;
  for (const u of w.team('player')) if (s.fires?.[`${u.x},${u.y}`] && burnable(w, u.x, u.y)) w.wound(u, WILDFIRE, 'fire');
  for (const [k, f] of Object.entries(s.fade || {})) {
    const [x, y] = at(k);
    if (--f.n > 0) continue;
    if (code(w, x, y) === 'i' && w.units.some(u => u.hp > 0 && covers(u, x, y))) { f.n = 1; continue; }   // có người đứng trên băng thì chờ họ đi
    delete s.fade[k]; w.setLand(x, y, f.to);
    if (f.to === 'B') say(w, x, y, 'CẦU DỰNG LẠI', '#ffe08a', 'mend');
  }
  for (const k of Object.keys(s.fires || {})) {
    if (--s.fires[k] > 0) continue;
    delete s.fires[k];
    const [x, y] = at(k), c = code(w, x, y);
    if (c === 'B') collapse(w, x, y);
    else if (ASH[c]) { w.setLand(x, y, ASH[c]); (s.scorch = s.scorch || {})[k] = 1; }
  }
}
function collapse(w, x, y) {
  const u = w.units.find(o => o.hp > 0 && covers(o, x, y)), wet = cells(w, { x, y }, c => WATER[c])[0], back = u && !Number.isFinite(TERRAIN.W.cost[classOf(u).move]);
  if (u?.size) return;
  const old = w.state.land?.[`${x},${y}`];
  swap(w, x, y, wet ? code(w, ...wet) : 'W', BRIDGE_TURNS);
  if (back) {
    const spot = w.freeSpot(u, x, y);
    if (!spot) { delete w.state.fade[`${x},${y}`]; w.setLand(x, y, old || 'B'); return; }
    w.wound(u, FALL, 'splash'); Object.assign(u, { x: spot.x, y: spot.y });
  }
  say(w, x, y, 'CẦU SẬP!', '#ffb04a', 'fall');
}
/** Bị xô vào ô (x, y) không đi được. Trả về true nếu đất đã lo phần đau. */
export function tumble(w, u, x, y, power) {
  const c = w.grid.inside(x, y) ? code(w, x, y) : null;
  if (u.boss || u.size || classOf(u).move === 'fly') return false;
  if (c === BARREL) { explode(w, x, y); return true; }
  if (c !== 'W' && c !== 'L') return false;
  w.wound(u, power + (c === 'W' ? 6 : 10), c === 'W' ? 'splash' : 'fire');
  if (c === 'W') u.chill = Math.max(1, u.chill || 0);
  say(w, x, y, c === 'W' ? 'RƠI XUỐNG NƯỚC!' : 'RƠI VÀO DUNG NHAM!', c === 'W' ? '#8fd8ff' : '#ff8a3a', c === 'W' ? 'splash' : 'fire');
  return true;
}

// ------------------------------------------------------------ thùng nổ
export const barrels = w => Object.keys(w.state.land || {}).filter(k => w.state.land[k] === BARREL).map(k => { const [x, y] = at(k); return { x, y }; });
const caught = (w, b) => w.units.filter(u => u.hp > 0 && !u.still && around(u, []).some(([x, y]) => Math.max(Math.abs(x - b.x), Math.abs(y - b.y)) <= 1));
export function explode(w, x, y) {
  if (code(w, x, y) !== BARREL) return;
  w.setLand(x, y, w.chapter.grid[y][x]);
  (w.state.scorch = w.state.scorch || {})[`${x},${y}`] = 1;
  say(w, x, y, 'BÙM!', '#ffd84a', 'boom');
  for (const u of caught(w, { x, y })) w.wound(u, blastOf(w.chapter.era), 'shell');
  for (const [dx, dy] of ROUND) if (burnable(w, x + dx, y + dy)) kindle(w, x + dx, y + dy);
  for (const b of barrels(w)) if (distance(b, { x, y }) <= 2) explode(w, b.x, b.y);
}
/** Thùng u bắn nổ được từ chỗ đang đứng, lợi nhất đứng đầu: [{ x, y, foes, mates, gain }]. */
export function blasts(w, u) {
  const arms = weaponsOf(u).map(itemOf);
  return barrels(w).filter(b => arms.some(a => distance(u, b) >= a.minRange && distance(u, b) <= a.maxRange)).map(b => {
    const hit = caught(w, b), foes = hit.filter(o => o.team !== u.team), mates = hit.filter(o => o.team === u.team);
    return { ...b, foes, mates, gain: foes.length - mates.length * 1.5 };
  }).sort((p, q) => q.gain - p.gain);
}
export function blast(w, u, b) { w.shots = []; explode(w, b.x, b.y); u.acted = true; }

/** Đặt thùng nổ gần chỗ quân địch, ở nơi trống trải để không chặn đường ai. Cùng một màn thì luôn cùng chỗ. */
export function stock(chapter, units) {
  const { grid, events, win } = chapter, land = {}, spots = [], foes = units.filter(u => u.team === 'enemy'), ours = units.filter(u => u.team === 'player');
  const later = (chapter.reinforcements || []).flatMap(r => r.units), open = (x, y) => TERRAIN[grid[y]?.[x]]?.cost.foot < 3;
  for (let y = 1; y < grid.length - 1; y++) for (let x = 1; x < grid[0].length - 1; x++) {
    const p = { x, y };
    if (!PLAIN.includes(grid[y][x]) || events[`${x},${y}`] || chapter.towns?.at.includes(`${x},${y}`) || (win.type === 'seize' && distance(p, win) < 2)) continue;
    if (!ROUND.every(([dx, dy]) => open(x + dx, y + dy)) || [...foes, ...later].some(u => covers(u, x, y)) || ours.some(u => distance(u, p) < 4)) continue;
    const n = foes.filter(u => distance(u, p) <= 2 && !u.boss).length;
    if (n) spots.push({ x, y, n: n + ((x * 7 + y * 13) % 10) / 20 });
  }
  spots.sort((a, b) => b.n - a.n);
  const kept = [];
  for (const p of spots) if (kept.length < 4 && kept.every(q => distance(p, q) > 3)) { kept.push(p); land[`${p.x},${p.y}`] = BARREL; }
  return land;
}
