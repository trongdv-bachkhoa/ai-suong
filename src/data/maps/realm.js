// Trận đánh của chế độ Chinh Phạt: mượn sân của truyện, đổi quân theo nước, sức theo vùng đất. Mọi thứ nằm trong realm.fight nên nạp lại vẫn ra đúng trận đó.
import { SITES, dice, shuffle } from './tower.js';
import { CHAPTERS } from './index.js';
import { force } from './kit.js';
import { UNITS } from '../units.js';
import { NATIONS, BANDITS, FREE, DAWNS, MINE } from '../realm.js';
import { RISE_LEVEL } from '../eras.js';
import { Grid } from '../../core/Grid.js';
import { createUnit } from '../../core/Unit.js';

const TEAM = ['accor', 'lucas', 'rina', 'boren', 'dean', 'silke', 'sisa'];
/** Sức nền của địch theo thời đại của ta, chỉnh bằng máy tự chơi. */
export const EDGE = { 1: 7, 2: 12.3, 3: 14.5, 4: 17, 5: 16 };
export const pressureOf = f => EDGE[f.era] + (f.troops - 3) * 0.45 + (f.cap ? 1 : 0) + f.heat;
const cache = new Map();

/** f: { kind: 'camp' | 'attack' | 'defend', era, land, name, nation, troops, wall, cap, heat, level, seed }. */
export function realmStage(realm) {
  const f = realm.fight || { kind: 'camp', era: realm.era, seed: realm.seed, troops: 1, level: 8, heat: 0, nation: FREE, name: 'TRẠI' };
  const own = (realm.lands || []).filter(l => l.owner === MINE).length, key = `${JSON.stringify(f)}${own}`;
  if (cache.has(key)) return cache.get(key);
  const { era } = f, rng = dice(f.seed), site = shuffle(SITES[era - 1], rng)[0], rows = site.grid.map(r => r.map(c => (c === 'D' ? 'n' : c))), grid = new Grid(rows);
  const spots = site.players.map(p => [p.x, p.y]), ground = grid.reach(createUnit('sisa', 'player', ...spots[0]), [], 999);
  const taken = new Set([...spots, ...site.enemies.map(p => [p.x, p.y])].map(p => p.join())), room = [...ground.values()].sort((a, b) => a.cost - b.cost);
  for (const n of room) { if (spots.length >= TEAM.length) break; if (!taken.has(`${n.x},${n.y}`)) { spots.push([n.x, n.y]); taken.add(`${n.x},${n.y}`); } }
  const posts = shuffle(site.enemies.filter(p => ground.has(grid.key(p.x, p.y))), rng).map(p => [p.x, p.y]);
  const far = n => Math.min(...spots.map(([x, y]) => Math.abs(x - n.x) + Math.abs(y - n.y)));
  for (const n of shuffle(room, rng)) { if (posts.length >= 14) break; if (!taken.has(`${n.x},${n.y}`) && far(n) > 7) { posts.push([n.x, n.y]); taken.add(`${n.x},${n.y}`); } }
  const men = f.nation === FREE ? BANDITS : NATIONS[f.nation].men, count = f.kind === 'camp' ? 0 : Math.max(4, Math.min(posts.length - 1, 6 + Math.ceil(f.troops * 0.6) + (f.cap ? 1 : 0) - (f.kind === 'defend' ? f.wall : 0)));
  let lord = null;
  if (f.cap) {   // vua đứng ở chỗ trùm của sân, sân không có trùm thì ở chỗ xa nhất
    const seat = site.enemies.find(p => UNITS[p.unit].boss && ground.has(grid.key(p.x, p.y))), at = seat ? [seat.x, seat.y] : [...posts].sort((a, b) => far({ x: b[0], y: b[1] }) - far({ x: a[0], y: a[1] }))[0];
    lord = { unit: NATIONS[f.nation].ruler, x: at[0], y: at[1] };
  }
  const free = posts.filter(([x, y]) => !(lord && lord.x === x && lord.y === y)), enemies = free.slice(0, count).map(([x, y], i) => ({ unit: men[i < men.length ? i : Math.floor(rng() * men.length)], x, y, ai: f.kind === 'defend' || i % 2 ? 'advance' : 'guard' }));
  if (lord) enemies.unshift(lord);
  const who = f.nation === FREE ? 'quân cướp' : `quân ${NATIONS[f.nation].name}`, { base, scenes, theme, rules, shop } = site;
  const stage = {
    id: 'realm', gate: true, title: { camp: 'TRẠI QUÂN', attack: f.cap ? 'CÔNG THỦ PHỦ' : 'TIẾN CÔNG', defend: 'GIỮ THÀNH' }[f.kind], name: f.name, gold: 1500, music: f.cap ? 'gate' : 'map', ...(era > 1 ? { era, years: `VƯƠNG QUỐC CÓ ${own} VÙNG`, dawn: DAWNS[era].join(' ') } : {}), rage: 30,
    partyLevel: era > 1 ? RISE_LEVEL[era - 2] + 2 : 10, foeLevel: f.level, boost: force(pressureOf(f)), grid: rows, market: CHAPTERS[`chapter${[3, 6, 10, 13, 17][era - 1]}`].market, shop,
    events: Object.fromEntries(Object.entries(site.events).filter(([, e]) => e.type === 'chest')), ...(base ? { base } : {}), ...(scenes ? { scenes } : {}), ...(theme ? { theme } : {}), ...(rules ? { rules } : {}),
    players: TEAM.map((unit, i) => ({ unit, x: spots[i][0], y: spots[i][1], optional: true })), enemies,
    win: lord ? { type: 'defeat', unit: lord.unit, text: `Hạ ${UNITS[lord.unit].name}` } : { type: 'rout', text: `Đánh tan ${who}` }, lose: { type: 'death', unit: 'accor' },
    talk: lord ? { intro: [[lord.unit, NATIONS[f.nation].boast], ['accor', 'Đánh xong trận này là hết một nước thù.']] } : {},
  };
  if (cache.size > 20) cache.clear();
  cache.set(key, stage);
  return stage;
}
