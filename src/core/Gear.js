// Luật mặc đồ: rương chung của đội (state.vault: mã món -> số lượng), mặc, tháo, mua, rơi từ khổng lồ.
import { GEARS, GEAR_SLOTS, GEAR_WORTH, SETS, sumOf } from '../data/gear.js';

const vault = w => (w.state.vault = w.state.vault || {});
export const stockOf = (w, id) => w.state.vault?.[id] || 0;
export function gain(w, id, n = 1) { const v = vault(w); v[id] = (v[id] || 0) + n; if (v[id] <= 0) delete v[id]; }
/** Mặc món `id` trong rương (null là tháo ra); món cũ về rương. */
export function putOn(w, u, slot, id) {
  if (id && (!GEARS[id] || GEARS[id].slot !== slot || !stockOf(w, id))) return false;
  const old = u.gear?.[slot];
  if (id) gain(w, id, -1);
  if (old) gain(w, old);
  u.gear = { ...u.gear, [slot]: id || undefined };
  if (!id) delete u.gear[slot];
  return true;
}
export function buyGear(w, id) {
  const { price } = GEARS[id];
  if (!price || w.state.gold < price) return false;
  w.state.gold -= price; gain(w, id);
  return true;
}
const worth = ids => Object.entries(sumOf(ids)).reduce((n, [k, v]) => n + v * GEAR_WORTH[k], 0) + (Object.keys(SETS).some(s => ids.length === 3 && ids.every(id => GEARS[id].set === s)) ? 6 : 0);
/** Tự mặc: thử mọi cách ghép từ rương và đồ đang mặc, lấy cách đáng giá nhất. Trả về true nếu có thay đổi. */
export function dressUp(w, u) {
  const pick = GEAR_SLOTS.map(slot => [null, ...new Set([u.gear?.[slot], ...Object.keys(w.state.vault || {}).filter(id => GEARS[id].slot === slot)].filter(Boolean))]);
  const now = GEAR_SLOTS.map(s => u.gear?.[s] || null);
  let best = now, top = worth(now.filter(Boolean));
  for (const a of pick[0]) for (const b of pick[1]) for (const c of pick[2]) { const n = worth([a, b, c].filter(Boolean)); if (n > top + 1e-9) { top = n; best = [a, b, c]; } }
  GEAR_SLOTS.forEach((slot, i) => { if (best[i] !== now[i]) putOn(w, u, slot, best[i]); });
  return best !== now;
}
/** Khổng lồ `titan` rơi một món trong bộ của nó: món đội đang có ít nhất. */
export function dropOf(w, titan) {
  const all = [...w.units, ...(w.state.fallen || []), ...(w.state.away || [])], own = id => stockOf(w, id) + all.filter(u => u.gear?.[GEARS[id].slot] === id).length;
  const id = GEAR_SLOTS.map(s => `${titan}_${s}`).sort((a, b) => own(a) - own(b))[0];
  gain(w, id);
  (w.state.fresh_gear = w.state.fresh_gear || []).push(id);
  return id;
}
