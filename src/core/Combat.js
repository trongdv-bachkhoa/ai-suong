// Công thức giao tranh. Hàm thuần: nhận số liệu, trả kết quả, không vẽ gì.
import { TRIANGLE, TRIANGLE_BONUS } from '../data/weapons.js';
import { attackWeapon, equipped, itemOf, wear, gainExp } from './Unit.js';

export const DOUBLE_SPEED = 4;    // SPD hơn từ mức này thì đánh đúp
export const CRIT_MULTIPLIER = 3;
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

export const triangle = (a, d) => !a || !d ? 0 : TRIANGLE[a.type] === d.type ? 1 : TRIANGLE[d.type] === a.type ? -1 : 0;
export const inRange = (w, distance) => !!w && distance >= w.minRange && distance <= w.maxRange;

/** Số liệu một chiều: a đánh d, d đứng trên địa hình `ground`. */
export function strikeStats(a, d, ground) {
  const w = attackWeapon(a);
  if (!w) return null;
  const tri = triangle(w, attackWeapon(d));
  const guard = w.type === 'MAGIC' ? d.stats.res : d.stats.def;
  const luck = Math.floor(a.stats.lck / 2);
  return {
    weapon: w,
    tri,
    dmg: Math.max(0, a.stats.atk + w.might + tri * TRIANGLE_BONUS.dmg - (guard + ground.def)),
    hit: clamp(a.stats.skl * 2 + luck + w.hit + tri * TRIANGLE_BONUS.hit - (d.stats.spd * 2 + d.stats.lck + ground.avo), 0, 100),
    crit: clamp(w.crit + Math.floor(a.stats.skl / 2) - d.stats.lck, 0, 100),
    times: a.stats.spd - d.stats.spd >= DOUBLE_SPEED ? 2 : 1,
  };
}

/** Dự đoán cả hai chiều; d là null nếu bên thủ không phản công được. */
export function forecast(a, d, groundA, groundD, distance) {
  return {
    a: inRange(attackWeapon(a), distance) ? strikeStats(a, d, groundD) : null,
    d: inRange(attackWeapon(d), distance) ? strikeStats(d, a, groundA) : null,
  };
}

/** Chỉ số tổng hợp để hiện ở bảng nhân vật. */
export function sheet(u) {
  const w = attackWeapon(u), s = u.stats;
  return {
    atk: s.atk + (w ? w.might : 0),
    hit: w ? s.skl * 2 + Math.floor(s.lck / 2) + w.hit : 0,
    crit: w ? w.crit + Math.floor(s.skl / 2) : 0,
    avo: s.spd * 2 + s.lck,
  };
}

function expFor(u, foe, landed, killed) {
  const gap = foe.level - u.level;
  if (killed) return clamp(35 + gap * 4 + (foe.boss ? 45 : 0), 5, 100);
  return landed ? clamp(11 + gap, 2, 30) : 1;
}

/**
 * Đánh thật: thay đổi HP, độ bền, EXP và trả về nhật ký cho BattleState diễn lại.
 * Thứ tự: a đánh, d phản công, rồi bên nào nhanh hơn từ 4 SPD đánh thêm một đòn.
 */
export function resolveBattle(a, d, groundA, groundD, distance, rng) {
  const f = forecast(a, d, groundA, groundD, distance);
  const log = { forecast: f, strikes: [], broken: [], exp: [], start: { a: a.hp, d: d.hp } };
  const landed = new Set();
  const strike = (by, to, stats, side) => {
    if (!stats || by.hp <= 0 || to.hp <= 0) return;
    const slot = equipped(by);
    if (!slot || itemOf(slot) !== stats.weapon) return;   // vũ khí đã gãy giữa trận
    const hit = rng() * 100 < stats.hit;
    const crit = hit && rng() * 100 < stats.crit;
    const dmg = hit ? stats.dmg * (crit ? CRIT_MULTIPLIER : 1) : 0;
    to.hp = Math.max(0, to.hp - dmg);
    const entry = { side, hit, crit, dmg, hp: to.hp, broke: null };
    if (hit) {
      landed.add(by);
      if (wear(by, slot)) entry.broke = stats.weapon.name;
    }
    log.strikes.push(entry);
  };
  strike(a, d, f.a, 'a');
  strike(d, a, f.d, 'd');
  if (f.a?.times === 2) strike(a, d, f.a, 'a');
  else if (f.d?.times === 2) strike(d, a, f.d, 'd');
  for (const [u, foe, side] of [[a, d, 'a'], [d, a, 'd']]) {
    if (u.team !== 'player' || u.hp <= 0 || !log.strikes.some(s => s.side === side)) continue;
    const fromExp = u.exp, fromLevel = u.level, amount = expFor(u, foe, landed.has(u), foe.hp <= 0);
    log.exp.push({ side, amount, fromExp, fromLevel, ups: gainExp(u, amount, rng) });
  }
  a.acted = true;
  return log;
}

export function resolveHeal(healer, target, slot, rng) {
  const staff = itemOf(slot), before = target.hp;
  target.hp = Math.min(target.stats.hp, target.hp + staff.might + healer.stats.atk);
  const broke = wear(healer, slot) ? staff.name : null;
  const fromExp = healer.exp, fromLevel = healer.level, amount = 17;
  const ups = gainExp(healer, amount, rng);
  healer.acted = true;
  return { amount: target.hp - before, before, staff, broke, exp: [{ side: 'a', amount, fromExp, fromLevel, ups }] };
}
