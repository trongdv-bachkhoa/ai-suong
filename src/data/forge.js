// Lò rèn: vũ khí lên ba bậc, rồi thức tỉnh một linh. Ô đồ trong túi nhớ { lv, rune }; món thật lấy bằng forged().
import { ITEMS } from './weapons.js';

export const FORGE_MAX = 3;
export const FORGE_COST = [{ ore: 1, gold: 400 }, { ore: 2, gold: 900 }, { ore: 3, gold: 1800 }];
export const WAKE_COST = { ore: 4, gold: 2500 };
export const ORE_PER_WIN = 3;   // cộng thêm một viên cho mỗi tầng LÒ RÈN ở kinh thành
const MIGHT = [0, 1, 3, 5], HIT = 5, MEND = 2;
export const LEVEL_COL = [null, '#cfe4ff', '#8fc8ff', '#ffd84a'];
// add: cộng thẳng vào món. chill, pierce: xem core/Combat.js. fx: hiệu ứng nổ thêm khi trúng (tên và bảng màu trong core/Fx.js).
const rune = (name, col, note, fx, sfx, add) => ({ name, col, note, fx, sfx, add });
export const RUNES = {
  blaze: rune('HỎA LINH', '#ff8a3a', 'Mạnh thêm 4.', ['burst', 'fire'], 'boom', { might: 4 }),
  storm: rune('LÔI LINH', '#ffe95a', 'Bạo kích thêm 20.', ['zap', 'thunder'], 'zap', { crit: 20 }),
  frost: rune('BĂNG LINH', '#8fe4ff', 'Đánh trúng làm địch chậm, có thể đóng băng.', ['spikes', 'ice'], 'crackle', { chill: true }),
  blood: rune('HUYẾT LINH', '#ff5a7a', 'Hút thêm 25% sát lực thành máu.', ['vortex', 'blood'], 'claw', { drain: 25 }),
  gale: rune('PHONG LINH', '#8ff0b0', 'Tầm đánh xa thêm 1 ô.', ['cross', 'wind'], 'slice', { maxRange: 1 }),
  stone: rune('KIM LINH', '#e8c8ff', 'Xuyên qua 35% giáp và kháng của địch.', ['star', 'gold'], 'clang', { pierce: 0.35 }),
};
export const RUNE_IDS = Object.keys(RUNES);
const made = new Map();
/** Món đồ đã tính bậc rèn và linh. Cùng bậc cùng linh thì luôn trả về cùng một đối tượng. */
export function forged(slot) {
  const base = ITEMS[slot.id];
  if (!slot.lv) return base;
  const key = `${slot.id}:${slot.lv}:${slot.rune || ''}`;
  if (made.has(key)) return made.get(key);
  const r = RUNES[slot.rune], staff = base.type === 'STAFF', item = { ...base, lv: slot.lv, rune: slot.rune || null, col: r?.col || LEVEL_COL[slot.lv] };
  if (staff) item.might += MEND * slot.lv; else { item.might += MIGHT[slot.lv]; item.hit += HIT * slot.lv; }
  for (const [k, v] of Object.entries(r?.add || {})) item[k] = typeof v === 'number' ? (item[k] || 0) + v : v;
  if (r) item.note = `${r.name}: ${r.note}`;
  made.set(key, item);
  return item;
}
/** Vũ khí ít lần dùng (THIÊN LÔI) quá mạnh nếu không hao mòn nên không rèn được. */
export const canForge = slot => { const i = ITEMS[slot.id]; return i.type !== 'ITEM' && i.maxUses > 10 && i.maxUses < 900; };
/** Bước kế của món này: { kind: 'level' | 'wake' | 'swap', ore, gold }, null nếu không rèn được nữa. */
export function nextForge(slot) {
  if (!canForge(slot)) return null;
  const lv = slot.lv || 0;
  if (lv < FORGE_MAX) return { kind: 'level', ...FORGE_COST[lv] };
  return ITEMS[slot.id].type === 'STAFF' ? null : { kind: slot.rune ? 'swap' : 'wake', ...WAKE_COST };
}
