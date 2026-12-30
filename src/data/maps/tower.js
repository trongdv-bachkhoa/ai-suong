// Tháp vô tận: mỗi tầng mượn sân của một màn trong truyện hay một Cổng, đổi quân, đổi sức. Cùng hạt giống thì ra cùng một tòa tháp.
import { CHAPTERS } from './index.js';
import { GATES } from './gates.js';
import { force } from './kit.js';
import { UNITS } from '../units.js';
import { RISE_LEVEL } from '../eras.js';
import { Grid } from '../../core/Grid.js';
import { createUnit } from '../../core/Unit.js';

export const SPAN = 3;   // cứ ba tầng một trùm, hạ xong thì sang thời đại mới
const TEAM = ['accor', 'lucas', 'rina', 'boren', 'dean', 'silke', 'sisa'];
export const SITES = [[1, 2, 3, 4, 5], [6, 7, 8, 9], [10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]].map((ids, i) => [...ids.map(n => CHAPTERS[`chapter${n}`]), ...(i ? [GATES[`gate${i + 1}`]] : [])]);
const NAMES = ['Tầng Đá Rêu', 'Tầng Gió Mặn', 'Tầng Còi Đêm', 'Tầng Dây Điện', 'Tầng Không Trọng Lượng'];
const HEROES = new Set(TEAM);
export const isBossFloor = n => n % SPAN === 0;
/** Thời đại của tầng: 1..5 rồi quay vòng, mỗi vòng sau địch mạnh hơn hẳn. */
export const eraOf = n => 1 + Math.floor((n - 1) / SPAN) % 5;
/** Sức cộng thêm cho địch, chỉnh bằng máy tự chơi. */
export const pressure = n => (n <= SPAN ? 1 + n : 9 + (n - SPAN - 1) * 1.4);

export function dice(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const shuffle = (list, rng) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const bossOf = c => c.enemies.find(p => UNITS[p.unit].boss && !p.mold && !UNITS[p.unit].size);
const cache = new Map();
/** Màn đánh của một tầng, cùng dạng với các màn trong data/maps. */
export function floorStage(floor, seed) {
  const id = `tower${floor}`, key = `${id}:${seed}`;
  if (cache.has(key)) return cache.get(key);
  const era = eraOf(floor), boss = isBossFloor(floor), block = Math.floor((floor - 1) / SPAN), rng = dice(seed + floor * 7919);
  // trong một thời đại không gặp lại sân cũ: tầng trùm chọn sân có trùm trước, hai tầng kia lấy phần còn lại
  const deck = shuffle(SITES[era - 1], dice(seed + block * 104729)), den = deck.find(bossOf), site = boss ? den : deck.filter(c => c !== den)[(floor - 1) % SPAN];
  const rows = site.grid.map(r => r.map(c => (c === 'D' ? 'n' : c))), grid = new Grid(rows);
  const spots = site.players.map(p => [p.x, p.y]), first = createUnit('sisa', 'player', ...spots[0]), ground = grid.reach(first, [], 999);
  const foes = site.enemies.filter(p => !p.mold && !UNITS[p.unit].boss && ground.has(grid.key(p.x, p.y)));
  const taken = new Set([...spots, ...site.enemies.map(p => [p.x, p.y])].map(p => p.join()));
  for (const n of [...ground.values()].sort((a, b) => a.cost - b.cost)) { if (spots.length >= TEAM.length) break; if (!taken.has(`${n.x},${n.y}`)) spots.push([n.x, n.y]); }
  const kinds = [...new Set(foes.map(p => p.unit))].filter(u => !HEROES.has(u)), count = Math.min(foes.length, 6 + Math.floor(floor / 3) + (boss ? 1 : 0));
  const enemies = shuffle(foes, rng).slice(0, count).map(({ x, y }) => ({ unit: kinds[Math.floor(rng() * kinds.length)], x, y }));
  const lord = boss && bossOf(site);
  if (lord) enemies.unshift({ unit: lord.unit, x: lord.x, y: lord.y });
  const { base, scenes, theme, rules, shop } = site, power = force(pressure(floor));
  const stage = {
    id, gate: true, tower: floor, title: `TẦNG ${floor}`, name: NAMES[era - 1], gold: 1500, music: boss ? 'gate' : 'map', ...(era > 1 ? { era } : {}), rage: 30,
    partyLevel: era > 1 ? RISE_LEVEL[era - 2] + 2 : 10, foeLevel: 8 + floor, boost: power, grid: rows, market: [], shop,
    events: Object.fromEntries(Object.entries(site.events).filter(([, e]) => e.type === 'chest')), ...(base ? { base } : {}), ...(scenes ? { scenes } : {}), ...(theme ? { theme } : {}), ...(rules ? { rules } : {}),
    players: TEAM.map((unit, i) => ({ unit, x: spots[i][0], y: spots[i][1], optional: true })), enemies,
    win: lord ? { type: 'defeat', unit: lord.unit, text: `Hạ ${UNITS[lord.unit].name} giữ cầu thang` } : { type: 'rout', text: 'Quét sạch cả tầng' }, lose: { type: 'death', unit: 'accor' },
    talk: { ...(floor === 1 ? { intro: [['', 'Một tòa tháp không có trong bản đồ nào. Cửa mở sẵn, đèn thắp sẵn, và cầu thang thì không thấy đỉnh.'], ['boren', 'Leo cái này xong là ta xin nghỉ phép một tháng.'], ['accor', 'Lên được tầng nào hay tầng ấy. Đi thôi.']] } : {}), ...(lord && site.talk?.boss ? { boss: site.talk.boss } : {}) },
  };
  if (cache.size > 40) cache.clear();
  cache.set(key, stage);
  return stage;
}
