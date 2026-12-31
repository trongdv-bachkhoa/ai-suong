// Tạo và thay đổi nhân vật. Không đụng tới màn hình nên chạy được trong Node.
import { PETS, stageOf } from '../data/pets.js';
import { DIVINE, beastOf } from '../data/divine.js';
import { relicVal } from '../data/relics.js';
import { fuseOf, fuseVal } from '../data/fusions.js';
import { CLASSES, MAX_LEVEL, PROMOTE_LEVEL, BAG_SIZE } from '../data/classes.js';
import { UNITS } from '../data/units.js';
import { STAT } from '../data/text.js';
import { ITEMS, ANYWHERE } from '../data/weapons.js';
import { forged } from '../data/forge.js';
import { ERA_TITLES, ERA_ARMS, RISE_LEVEL, RISE_POWER, RISE_TITLES, RISE_GAIN } from '../data/eras.js';
import { SKILLS, ERA_SKILLS, LATE_SKILLS, RAGE_MAX } from '../data/skills.js';
import { gearVal } from '../data/gear.js';
import { ELEMENTS, HOME_ELEMENT, EL, COMBO } from '../data/elements.js';
import { STYLES } from '../data/styles.js';
import { SECTS, HOME_SECT, DUOS, TASK_STEPS } from '../data/sects.js';
import { ARTS, UNLOCK, TWIN_ARTS, artOf } from '../data/arts.js';
import { ALLY_POWER, ALLY_GROW } from '../data/allies.js';
import { BOSSES, FURY_AT, FURY_HEAL } from '../data/bosses.js';

export const STAT_KEYS = ['hp', 'atk', 'skl', 'spd', 'lck', 'def', 'res'];
const forms = new Map();
/** Thế đánh: loại vũ khí đầu tiên trong túi, chỉ với lớp có nhiều thế (Accor). null nếu không có. */
export function stanceOf(u) {
  const c = CLASSES[u.classId];
  if (!c.stances || u.team !== 'player') return null;
  const s = u.bag.find(s => c.weapons.includes(ITEMS[s.id].type));
  return s ? ITEMS[s.id].type : null;
}
/** Luật của thế đang cầm (data/styles.js), chỉ phe ta. Không có thì là đối tượng rỗng. */
const PLAIN = {};
/** Mã thế đang cầm ('SWORD', 'FIRE'...), dùng cho luật và cho hình dạng; null nếu không có. */
export function styleKey(u) {
  const own = u.team === 'player' && !u.guest && STYLES[u.defId], s = own && u.bag.find(s => canWield(u, ITEMS[s.id]));
  return s ? own.key(ITEMS[s.id]) : null;
}
export function styleOf(u) {
  const key = styleKey(u);
  return (key && STYLES[u.defId].set[key]) || PLAIN;
}
/** Bậc trong phái `id`: 0 là không theo. Phái phụ luôn ở bậc 1. */
export function rankIn(u, id) {
  if (u.sect === id) return 1 + TASK_STEPS.filter(n => (u.lore?.[id] || 0) >= n).length;
  return u.sect2 === id ? 1 : 0;
}
/** Số liệu của phái theo bậc; 0 nếu không theo phái đó. */
export const sectVal = (u, id, key) => { const r = rankIn(u, id); return r ? SECTS[id].v[key][r - 1] : 0; };
export const duoOf = u => DUOS.find(d => d.pair.includes(u.sect) && d.pair.includes(u.sect2) && u.sect !== u.sect2) || null;
/** Làm nhiệm vụ của phái; đủ số lần thì lên bậc và ghi vào u.news để màn hình báo. */
export function train(u, id, n = 1) {
  if (u.guest || u.sect !== id) return;
  const before = artCount(u, id);
  (u.lore = u.lore || {})[id] = (u.lore[id] || 0) + n;
  for (let i = before; i < artCount(u, id); i++) (u.news = u.news || []).push(`${id}:${i}`);
}
/** Số chiêu đã học trong phái `id`. Phái phụ chỉ dùng được hai chiêu đầu. */
export const artCount = (u, id) => (u.sect === id ? UNLOCK.filter(n => (u.lore?.[id] || 0) >= n).length : u.sect2 === id ? TWIN_ARTS : 0);
/** Mã của mọi chiêu đang dùng được, trừ luật gốc của phái. */
export const artsOf = u => (u.team !== 'player' || u.guest ? [] : [u.sect, u.sect2].filter(Boolean).flatMap(id => ARTS[id].slice(1, artCount(u, id)).map((_, i) => `${id}:${i + 1}`)));
/** Lúc nào nội công có tác dụng: (mình, đối thủ, có phải đang ra đòn trước). */
const CASES = {
  full: u => u.hp >= u.stats.hp, low: u => u.hp * 2 < u.stats.hp, ran: (u, f, first) => first && (u.dash || 0) >= 3, first: (u, f, first) => first,
  prey: (u, f) => !!f && f.hp * 2 < f.stats.hp, venom: (u, f) => !!f?.venom, cold: (u, f) => !!(f?.chill || f?.frozen), machine: (u, f) => !!f && classOf(f).kind === 'machine',
};
/** Pet của u đang cộng bao nhiêu cho `key`. */
export const petVal = (u, key) => (u.pet && u.team === 'player' && !u.guest ? PETS[u.pet.id].p[key]?.[stageOf(u.pet) - 1] || 0 : 0);
const divineVal = (u, key) => { const b = beastOf(u); return b?.p[key]?.[b.form] || 0; };
/** Tổng số cộng thêm từ nội công của phái, thần thú, thần khí, hợp thể, pet, đồ mặc và trợ lực tạm thời (u.boon). */
export function perk(u, key, foe = null, first = false) {
  let n = (u.boon?.[key] || 0) + (u.edge?.[key] || 0) + petVal(u, key) + divineVal(u, key) + fuseVal(fuseOf(u), key) + gearVal(u, key) + relicVal(u, key) + (u.ride && DIVINE[u.defId].ride.p?.[key] || 0);
  if (u.team !== 'player' || u.guest || !(u.sect || u.sect2)) return n;
  for (const id of artsOf(u)) { const a = artOf(id); if (a.kind === 'pass' && a.p[key] && (!a.when || CASES[a.when](u, foe, first))) n += a.p[key]; }
  return n;
}
/** Lớp của nhân vật, đã tính thế đánh và phép bay của Long Kỵ. */
export function classOf(u) {
  const c = shapeOf(u);
  if (c.move === 'fly' || u.ride || !rankIn(u, 'longky')) return c;
  const key = `fly:${c.sprite}:${u.classId}`;
  if (!forms.has(key)) forms.set(key, { ...c, move: 'fly' });
  return forms.get(key);
}
function shapeOf(u) {
  const base = CLASSES[u.classId], stance = stanceOf(u), over = stance && base.stances[stance];
  if (u.ride) {   // cưỡi thần thú: đi theo kiểu của thú, cầm vũ khí nào cũng được
    const id = `ride:${u.defId}:${u.classId}:${stance}`, { move, mov, through } = DIVINE[u.defId].ride;
    if (!forms.has(id)) forms.set(id, { ...base, ...(stance === 'AXE' ? over : {}), move, mov, through });
    return forms.get(id);
  }
  if (!over) return base;
  const key = `${u.classId}:${stance}`;
  if (!forms.has(key)) forms.set(key, { ...base, ...over });
  return forms.get(key);
}
/** Số bước đi được lúc này: cưỡi ngựa thì thêm, bị sương làm chậm thì bớt. */
export const movOf = u => (classOf(u).fixed ? 0 : Math.max(1, u.stats.mov + (classOf(u).mov || 0) + (u.leap || 0) + sectVal(u, 'longky', 'mov') + perk(u, 'mov') - (u.chill ? EL.chill.mov : 0)));
/** Tên lớp hiện trên màn hình: theo thời đại, theo thế ngựa. */
export const titleOf = u => fuseOf(u)?.forms[fuseOf(u).form] || (u.ride && DIVINE[u.defId].ride.title) || (u.team === 'player' && (isRisen(u) ? RISE_TITLES : ERA_TITLES)[stanceOf(u) === 'LANCE' && u.defId === 'accor' ? 'mounted' : u.defId]?.[u.era - 2]) || classOf(u).name;
/** Đã thăng bậc trong thời đại đang sống chưa. */
export const isRisen = u => u.team === 'player' && u.era > 1 && u.rise === u.era;
/** Chân dung: quân ta đổi theo thời đại và theo lần thăng cấp. */
export function faceOf(u) {
  if (u.team !== 'player' || !RISE_GAIN[u.defId] || (LATE_SKILLS[u.defId] && !isRisen(u))) return u.face || UNITS[u.defId].face;
  return u.era > 1 ? `face_era${u.era}_${u.defId}${isRisen(u) ? '_up' : ''}_0` : isPromoted(u) ? `face_era1_${u.defId}_0` : UNITS[u.defId].face;
}
export const elementOf = u => ELEMENTS[u.element] || null;
/** Món đồ thật của một ô trong túi, đã tính bậc rèn và linh. */
export const itemOf = forged;
export const newItem = id => ({ id, uses: ITEMS[id].maxUses });

/** minLevel: nâng cấp khởi điểm khi nhân vật vào truyện muộn. */
export function createUnit(defId, team, x, y, minLevel = 1) {
  const d = UNITS[defId], base = CLASSES[d.class].base, level = Math.max(d.level, minLevel);
  const stats = { mov: base.mov + (d.bonus?.mov || 0) };
  for (const k of STAT_KEYS) stats[k] = base[k] + (d.bonus?.[k] || 0) + Math.floor(d.growth[k] * (level - 1) / 100);
  return {
    uid: defId, defId, name: d.name, classId: d.class, team, level, exp: 0,
    stats, hp: stats.hp, face: d.face, boss: !!d.boss, ai: d.ai || 'guard',
    bag: d.bag.slice(0, BAG_SIZE).map(newItem), x, y, acted: false, rage: 0,
    ...(d.look ? { look: d.look, era: d.era } : {}), ...(d.tone ? { tone: d.tone } : {}),
    ...(d.size ? { size: d.size } : {}), ...(d.titan ? { titan: d.titan } : {}), ...(team === 'player' && HOME_SECT[defId] ? { sect: HOME_SECT[defId] } : {}),
    ...(d.element || (team === 'player' && HOME_ELEMENT[defId]) ? { element: d.element || HOME_ELEMENT[defId] } : {}),
  };
}

export const canWield = (u, item) => item.type !== 'ITEM' && classOf(u).weapons.includes(item.type);
/** Món đang trang bị: vũ khí đầu tiên trong túi mà lớp nhân vật dùng được. */
export const equipped = u => u.bag.find(s => canWield(u, itemOf(s))) || null;
export const equippedItem = u => { const s = equipped(u); return s ? itemOf(s) : null; };
/** Vũ khí dùng để đánh (trượng không tính). */
export function attackWeapon(u) {
  const w = equippedItem(u);
  return w && w.type !== 'STAFF' ? w : null;
}
/** Mọi vũ khí đánh được trong túi (không tính trượng). Đã phi ngựa đi xa thì lượt đó chỉ còn dùng thương. */
export const weaponsOf = u => u.bag.filter(s => canWield(u, itemOf(s)) && itemOf(s).type !== 'STAFF' && !(u.mounted && itemOf(s).type !== 'LANCE'));
/** Trùm chỉ có tuyệt chiêu khi đã cuồng nộ; lính địch thì không. */
export function skillOf(u) {
  if (u.team !== 'player') return u.fury ? BOSSES[u.defId].skill : null;
  if (u.guest) return u.ally ? { ...BOSSES[u.defId].skill, power: ALLY_POWER + ALLY_GROW * (u.bond || 0) } : null;
  const s = SKILLS[u.classId];
  if (!s) return null;
  if (u.era) return { ...s, name: ERA_SKILLS[u.defId]?.[u.era - 2] || (isRisen(u) && LATE_SKILLS[u.defId]) || s.name, power: s.power + (isRisen(u) ? RISE_POWER : 0) };
  const stance = stanceOf(u), name = COMBO[stance]?.[u.element];   // Accor: vũ khí ghép với hệ
  if (!name) return s;
  const own = stance === 'SWORD' && u.element === 'frost';   // kiếm + Sương là chiêu gốc: Sương Trảm, thăng cấp thành Vạn Sương Trảm
  return { ...s, name: own ? s.name : name, combo: { stance, element: u.element, own } };
}
export const skillReady = u => !!skillOf(u) && (u.rage || 0) >= RAGE_MAX;
export function addRage(u, n) { if (skillOf(u)) u.rage = Math.min(RAGE_MAX, (u.rage || 0) + n); }
export const isPromoted = u => !!classOf(u).gain;
/** Lần thăng kế tiếp của quân ta: { kind: 'class' | 'rise', level }; null nếu trong thời này không còn lần nào. */
export function nextRise(u) {
  if (classOf(u).promotesTo) return { kind: 'class', level: PROMOTE_LEVEL };
  return u.team === 'player' && !u.guest && RISE_GAIN[u.defId] && u.era > 1 && !isRisen(u) ? { kind: 'rise', level: RISE_LEVEL[u.era - 2] } : null;
}
export const canRise = u => u.level >= (nextRise(u)?.level ?? Infinity);
export const sealOf = u => (canRise(u) ? u.bag.find(s => itemOf(s).use?.promote) : null) || null;
export const stavesOf = u => u.bag.filter(s => itemOf(s).type === 'STAFF' && canWield(u, itemOf(s)));
export const staffOf = u => stavesOf(u)[0] || null;

export function equip(u, index) {
  const s = u.bag[index];
  if (!s || !canWield(u, itemOf(s))) return false;
  u.bag.splice(index, 1);
  u.bag.unshift(s);
  return true;
}
export function addItem(u, id) {
  if (u.bag.length >= BAG_SIZE) return false;
  u.bag.push(newItem(id));
  return true;
}
/** Trừ độ bền; trả về true nếu món đồ vừa hết và bị bỏ khỏi túi. */
export function wear(u, slot) {
  if (slot.lv || --slot.uses > 0) return false;   // đồ đã rèn thì không hao mòn
  u.bag.splice(u.bag.indexOf(slot), 1);
  return true;
}

export function whyNotUse(u, slot) {
  const use = itemOf(slot).use;
  if (!use) return 'Không dùng trực tiếp được.';
  if (use.heal && u.hp >= u.stats.hp) return 'Máu đang đầy.';
  if (use.promote) {
    const next = nextRise(u);
    if (!next) return isRisen(u) ? 'Đã thăng bậc ở thời đại này.' : 'Đợi sang thời đại sau.';
    if (u.level < next.level) return `Cần đạt Lv${next.level} trở lên.`;
  }
  return null;
}
export function useItem(u, index) {
  const slot = u.bag[index], reason = whyNotUse(u, slot);
  if (reason) return { ok: false, text: reason };
  const { use } = itemOf(slot);
  let text = '';
  if (use.heal) {
    const n = Math.min(use.heal, u.stats.hp - u.hp);
    u.hp += n;
    text = `${u.name} hồi ${n} máu.`;
  }
  for (const k in use.stat || {}) {
    u.stats[k] += use.stat[k];
    if (k === 'hp') u.hp += use.stat[k];
    text = `${u.name}: ${STAT[k]} +${use.stat[k]}!`;
  }
  if (use.promote) {
    ascend(u);
    text = `${u.name} trở thành ${titleOf(u)}!`;
  }
  wear(u, slot);
  return { ok: true, text, promoted: !!use.promote };
}

/** Những năm giữa hai thời đại: người tụt lại luyện tập đến cấp `level`, chỉ số tăng đúng theo mức trưởng thành. */
export function catchUp(u, level) {
  if (u.level >= level) return;
  const { growth } = UNITS[u.defId];
  for (const k of STAT_KEYS) u.stats[k] += Math.floor(growth[k] * (level - 1) / 100) - Math.floor(growth[k] * (u.level - 1) / 100);
  u.level = level; u.exp = 0;
}
/** Dùng Thuyết Ấn: thời đầu là đổi lớp, các thời sau là thăng bậc. */
export function ascend(u) {
  if (nextRise(u).kind === 'class') return promote(u);
  const gain = RISE_GAIN[u.defId];
  for (const k in gain) u.stats[k] += gain[k];
  u.hp += gain.hp;
  u.rage = RAGE_MAX;
  u.rise = u.era;
}
/** Chỉ số được cộng ở lần thăng vừa rồi. */
export const gainOf = u => (isRisen(u) ? RISE_GAIN[u.defId] : classOf(u).gain);

export function promote(u) {
  u.classId = classOf(u).promotesTo;
  const { gain } = classOf(u);
  for (const k in gain) u.stats[k] += gain[k];
  u.hp += gain.hp;
  u.rage = RAGE_MAX;   // thăng cấp xong tung được tuyệt chiêu ngay
}

/** Trùm chưa cuồng nộ thì chưa thể bị hạ: còn nửa máu là biến hình. */
export const canFury = u => u.boss && u.team === 'enemy' && !u.fury && !!BOSSES[u.defId];
export const furyDue = u => canFury(u) && u.hp > 0 && u.hp <= u.stats.hp * FURY_AT;
export function enrage(u) {
  const { gain } = BOSSES[u.defId], heal = FURY_HEAL[u.hard ? 'hard' : 'normal'];
  u.fury = true;
  if (u.era) u.tone = BOSSES[u.defId].tone || 'light#ff8a8a';
  if (BOSSES[u.defId].look) u.look = BOSSES[u.defId].look;   // mặt nạ rơi xuống
  for (const k in gain) u.stats[k] += gain[k];
  u.hp = Math.max(u.hp, Math.ceil(u.stats.hp * heal / 100));
  u.rage = RAGE_MAX;
}

/** Cộng EXP. Trả về danh sách lần lên cấp: [{ level, gains: { atk: 1, ... } }]. */
export function gainExp(u, amount, rng) {
  if (u.level >= MAX_LEVEL) { u.exp = 0; return []; }
  const ups = [];
  u.exp += amount;
  while (u.exp >= 100 && u.level < MAX_LEVEL) {
    u.exp -= 100;
    u.level++;
    const gains = {};
    for (const k of STAT_KEYS) if (rng() * 100 < UNITS[u.defId].growth[k]) gains[k] = 1;
    if (!Object.keys(gains).length) gains.hp = 1;   // không để một lần lên cấp trắng tay
    for (const k in gains) u.stats[k] += gains[k];
    u.hp += gains.hp || 0;
    ups.push({ level: u.level, gains });
  }
  if (u.level >= MAX_LEVEL) u.exp = 0;
  return ups;
}

/** Xóa mọi trạng thái chỉ có trong một trận. */
export function settle(u) { for (const k of ['chill', 'frozen', 'iced', 'fought', 'mounted', 'dash', 'demon', 'fused', 'summoned', 'used', 'venom', 'watch', 'leap', 'ghost', 'boon', 'edge', 'reborn', 'ride', 'breath', 'cool']) delete u[k]; return u; }
/** Món đồ của thời đại `era` cho từng tướng; đồ cũ cùng loại được đem ra lò rèn đổi lấy. */
export function reforge(u, era) {
  const kit = (ERA_ARMS[u.defId] || [])[era - 2] || [], old = new Set((ERA_ARMS[u.defId] || []).flat()), out = [], swaps = [];
  const bag = u.bag.filter(s => !kit.includes(s.id));
  for (const id of kit) {
    const own = u.bag.find(s => s.id === id && s.lv);
    if (own) { out.push(own); continue; }
    const same = bag.filter(s => ITEMS[s.id].type === ITEMS[id].type && ITEMS[s.id].maxRange < ANYWHERE), i = bag.indexOf(same.find(s => old.has(s.id)) || same.sort((a, b) => ITEMS[a.id].might - ITEMS[b.id].might)[0]);
    const [from] = i >= 0 ? bag.splice(i, 1) : [];
    if (from) swaps.push([from.id, id]);
    out.push({ ...newItem(id), ...(from?.lv ? { lv: from.lv, ...(from.rune ? { rune: from.rune } : {}) } : {}) });   // bậc rèn và linh truyền sang vũ khí mới
  }
  u.bag = [...out, ...bag];
  return { swaps, over: u.bag.splice(BAG_SIZE) };
}
/** Tàng hình: hệ Bóng Tối, lượt này chưa giao tranh. */
export const isHidden = u => u.team === 'player' && (u.element === 'shadow' || !!u.ghost) && !u.fought;
