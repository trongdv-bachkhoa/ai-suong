// Luật leo Tháp vô tận: dựng tầng đầu, chọn phúc lành, lên tầng. Không đụng tới ván truyện.
import { World } from './World.js';
import { floorStage, isBossFloor, eraOf } from '../data/maps/tower.js';
import { BLESSINGS, BLESS_IDS } from '../data/blessings.js';
import { SECRET_AT } from '../data/sects.js';
import { PETS, PET_IDS } from '../data/pets.js';
import { DIVINE } from '../data/divine.js';
import { ITEMS } from '../data/weapons.js';
import { BAG_SIZE, MAX_LEVEL } from '../data/classes.js';
import { catchUp, newItem, promote, isPromoted, settle } from './Unit.js';

/** Phúc lành đang có, quân tiên phong của tháp: gắn lại đầu mỗi tầng. */
function outfit(w) {
  const { bless } = w.state.tower;
  for (const u of w.team('player')) for (const [id, n] of Object.entries(bless)) {
    const b = BLESSINGS[id];
    for (const k in b.p || {}) (u.edge = u.edge || {})[k] = (u.edge[k] || 0) + b.p[k] * n;
    if (b.rage) u.rage = Math.min(100, Math.max(u.rage || 0, 0) + b.rage * n);
  }
  w.team('enemy').forEach((u, i) => { if (!u.boss && i % 2) u.ai = 'advance'; });   // một nửa xông tới, một nửa giữ chỗ
  return w;
}
function open(tower, party, gold, bonds = null) {
  const w = World.create(`tower${tower.floor}`, (tower.seed + tower.floor * 131) >>> 0, { party, gold, sects: Object.keys(SECRET_AT), kennel: [], tower, bonds });
  delete w.state.start;
  return w;
}
export function newClimb(seed = Date.now() >>> 0) {
  const w = open({ floor: 1, seed, bless: {} }, null);
  for (const u of w.team('player')) {
    if (!isPromoted(u)) promote(u);
    Object.assign(u, { hp: u.stats.hp, rage: 30, divine: !!DIVINE[u.defId] });
    const pet = PET_IDS.find(id => PETS[id].home === u.defId);
    if (pet) u.pet = { id: pet, exp: 0 };
  }
  return outfit(w);
}
/** Ba phúc lành để chọn; cùng tầng thì luôn ra cùng ba cái, thoát ra vào lại không đổi được. */
export function offers(w) {
  const { floor, seed, bless } = w.state.tower, pool = BLESS_IDS.filter(id => (bless[id] || 0) < BLESSINGS[id].max && (!BLESSINGS[id].need || BLESSINGS[id].need(w)));
  const roll = id => { let h = (seed ^ (floor * 2654435761)) >>> 0; for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; };
  const list = pool.sort((a, b) => roll(a) - roll(b)).slice(0, 3);
  if (pool.includes('recall') && !list.includes('recall')) list[2] = 'recall';   // có người ngã thì luôn có đường gọi về
  return list;
}
/** Nhận phúc lành rồi lên tầng kế. Trả về World mới. */
export function climb(w, id) {
  const { state } = w, { tower } = state, b = BLESSINGS[id], grow = JSON.parse(JSON.stringify([...w.team('player'), ...((b.now === 'recall' || isBossFloor(tower.floor)) && state.fallen || [])].filter(u => !u.guest && !u.summoned)));
  let { gold } = state;
  for (const u of grow) {
    settle(u);
    if (b.now === 'hp') u.stats.hp += 6;
    if (b.now === 'level') catchUp(u, Math.min(MAX_LEVEL, u.level + 1));
    if (b.now === 'loot' && u.bag.length < BAG_SIZE) u.bag.push(newItem('elixir'));
    for (const s of u.bag) if (ITEMS[s.id].type !== 'ITEM') s.uses = ITEMS[s.id].maxUses;   // thợ của tháp mài lại đồ
  }
  if (b.now === 'loot') gold += 2000;
  const bless = b.now ? tower.bless : { ...tower.bless, [id]: (tower.bless[id] || 0) + 1 };
  return outfit(open({ floor: tower.floor + 1, seed: tower.seed, bless }, grow, gold + 400, { ...state.bonds }));
}
export { eraOf, isBossFloor, floorStage };
