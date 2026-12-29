// Tạo và thay đổi nhân vật. Không đụng tới màn hình nên chạy được trong Node.
import { CLASSES, MAX_LEVEL, PROMOTE_LEVEL, BAG_SIZE } from '../data/classes.js';
import { UNITS } from '../data/units.js';
import { STAT } from '../data/text.js';
import { ITEMS } from '../data/weapons.js';
import { SKILLS, RAGE_MAX } from '../data/skills.js';
import { BOSSES, FURY_AT, FURY_HEAL } from '../data/bosses.js';

export const STAT_KEYS = ['hp', 'atk', 'skl', 'spd', 'lck', 'def', 'res'];
export const classOf = u => CLASSES[u.classId];
export const itemOf = slot => ITEMS[slot.id];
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
/** Mọi vũ khí đánh được trong túi (không tính trượng). */
export const weaponsOf = u => u.bag.filter(s => canWield(u, itemOf(s)) && itemOf(s).type !== 'STAFF');
/** Trùm chỉ có tuyệt chiêu khi đã cuồng nộ; lính địch thì không. */
export const skillOf = u => (u.team === 'player' ? SKILLS[u.classId] : u.fury ? BOSSES[u.defId].skill : null) || null;
export const skillReady = u => !!skillOf(u) && (u.rage || 0) >= RAGE_MAX;
export function addRage(u, n) { if (skillOf(u)) u.rage = Math.min(RAGE_MAX, (u.rage || 0) + n); }
export const isPromoted = u => !!classOf(u).gain;
export const sealOf = u => (classOf(u).promotesTo && u.level >= PROMOTE_LEVEL ? u.bag.find(s => itemOf(s).use?.promote) : null) || null;
export const staffOf = u => u.bag.find(s => itemOf(s).type === 'STAFF' && canWield(u, itemOf(s))) || null;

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
  if (--slot.uses > 0) return false;
  u.bag.splice(u.bag.indexOf(slot), 1);
  return true;
}

export function whyNotUse(u, slot) {
  const use = itemOf(slot).use;
  if (!use) return 'Không dùng trực tiếp được.';
  if (use.heal && u.hp >= u.stats.hp) return 'Máu đang đầy.';
  if (use.promote) {
    if (!classOf(u).promotesTo) return 'Lớp này không thăng cấp nữa.';
    if (u.level < PROMOTE_LEVEL) return `Cần đạt Lv${PROMOTE_LEVEL} trở lên.`;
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
    promote(u);
    text = `${u.name} trở thành ${classOf(u).name}!`;
  }
  wear(u, slot);
  return { ok: true, text, promoted: !!use.promote };
}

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
