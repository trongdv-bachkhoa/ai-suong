// Công thức giao tranh. Hàm thuần: nhận số liệu, trả kết quả, không vẽ gì.
import { TRIANGLE, TRIANGLE_BONUS, SLAY_BONUS } from '../data/weapons.js';
import { RAGE } from '../data/skills.js';
import { classOf, attackWeapon, equipped, itemOf, wear, gainExp, weaponsOf, skillOf, addRage, canFury, furyDue, enrage } from './Unit.js';

export const DOUBLE_SPEED = 4;    // SPD hơn từ mức này thì đánh đúp
export const CRIT_MULTIPLIER = 3;
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

export const triangle = (a, d) => !a || !d ? 0 : TRIANGLE[a.type] === d.type ? 1 : TRIANGLE[d.type] === a.type ? -1 : 0;
export const inRange = (w, distance) => !!w && distance >= w.minRange && distance <= w.maxRange;

/** Vũ khí w có khắc chế nhân vật u không. */
export const slays = (w, u) => !!w.slay && [classOf(u).move, classOf(u).kind].includes(w.slay);

/** Số liệu một chiều: a đánh d, d đứng trên địa hình `ground`. */
export function strikeStats(a, d, ground) {
  const w = attackWeapon(a);
  if (!w) return null;
  const tri = triangle(w, attackWeapon(d));
  const guard = w.type === 'MAGIC' || w.magic ? d.stats.res : d.stats.def;
  const slay = slays(w, d), each = w.brave ? 2 : 1;
  const luck = Math.floor(a.stats.lck / 2);
  return {
    weapon: w,
    tri,
    slay,
    each,   // số nhát mỗi lần ra đòn
    dmg: Math.max(0, a.stats.atk + w.might * (slay ? 1 + SLAY_BONUS : 1) + tri * TRIANGLE_BONUS.dmg - (guard + ground.def)),
    hit: clamp(a.stats.skl * 2 + luck + w.hit + tri * TRIANGLE_BONUS.hit - (d.stats.spd * 2 + d.stats.lck + ground.avo), 0, 100),
    crit: clamp(w.crit + Math.floor(a.stats.skl / 2) - d.stats.lck, 0, 100),
    times: a.stats.spd - d.stats.spd >= DOUBLE_SPEED ? each * 2 : each,
  };
}

/** Dự đoán cả hai chiều; d là null nếu bên thủ không phản công được. */
export function forecast(a, d, groundA, groundD, distance, skill = false) {
  const own = inRange(attackWeapon(a), distance) ? strikeStats(a, d, groundD) : null;
  return {
    a: own && skill ? empower(own, skillOf(a)) : own,
    d: inRange(attackWeapon(d), distance) ? strikeStats(d, a, groundA) : null,
  };
}

/** Đòn mở màn bằng tuyệt chiêu: luôn trúng, không chí mạng. base là đòn thường, dùng cho nhát đánh đúp phía sau. */
function empower(stats, skill) {
  return { ...stats, dmg: Math.max(5, Math.round(stats.dmg * skill.power)), hit: 100, crit: 0, base: stats };
}

/** Điểm lợi hại khi dùng món `slot` đánh foe từ khoảng cách này; -Infinity nếu không với tới. */
export function rateWeapon(u, slot, foe, groundU, groundF, distance) {
  if (!inRange(itemOf(slot), distance)) return -Infinity;
  const f = forecast({ ...u, bag: [slot] }, foe, groundU, groundF, distance), total = f.a.dmg * f.a.times;
  let score = Math.min(foe.hp, total) * f.a.hit / 100 * (1 + f.a.crit / 50) + (total >= foe.hp ? 8 * f.a.hit / 100 : 0);
  if (f.d) score -= f.d.dmg * f.d.times * f.d.hit / 100 * 0.4;
  return slot === equipped(u) ? score * 1.1 + 0.5 : score;   // ngang ngửa thì giữ món đang cầm
}
/** Vũ khí nên dùng; null nếu không món nào với tới. */
export function bestWeapon(u, foe, groundU, groundF, distance) {
  let best = null, top = -Infinity;
  for (const slot of weaponsOf(u)) {
    const score = rateWeapon(u, slot, foe, groundU, groundF, distance);
    if (score > top) { top = score; best = slot; }
  }
  return best;
}

/** Chữ hiện ở ô SÁT LỰC: "12", "12×2", hoặc "24+12" khi có tuyệt chiêu. */
export const damageText = s => `${s.dmg}${s.times < 2 ? '' : s.base ? `+${s.base.dmg * (s.times - 1)}` : `×${s.times}`}`;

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
export function resolveBattle(a, d, groundA, groundD, distance, rng, skill = false) {
  const f = forecast(a, d, groundA, groundD, distance, skill);
  const log = { forecast: f, strikes: [], broken: [], exp: [], start: { a: a.hp, d: d.hp } };
  const landed = new Set();
  if (skill) a.rage = 0;
  const strike = (by, to, stats, side, move = null) => {
    if (!stats || by.hp <= 0 || to.hp <= 0) return;
    const slot = equipped(by);
    if (!slot || itemOf(slot) !== stats.weapon) return;   // vũ khí đã gãy giữa trận
    const hit = !!move || rng() * 100 < stats.hit;
    const crit = hit && !move && rng() * 100 < stats.crit;
    let dmg = hit ? stats.dmg * (crit ? CRIT_MULTIPLIER : 1) : 0;
    if (move && by.boss && to.hp === to.stats.hp) dmg = Math.min(dmg, to.hp - 1);   // tuyệt chiêu của trùm không hạ gục người đang đầy máu
    to.hp = Math.max(canFury(to) ? 1 : 0, to.hp - dmg);
    const entry = { side, hit, crit, dmg, hp: to.hp, broke: null };
    if (move) entry.skill = move;
    const drain = move?.drain || stats.weapon.drain || 0;
    if (drain && dmg) { by.hp = Math.min(by.stats.hp, by.hp + Math.round(dmg * drain / 100)); entry.drain = by.hp; }
    if (hit) {
      landed.add(by);
      if (!move) addRage(by, RAGE.hit + (to.hp <= 0 ? RAGE.kill : 0));
      addRage(to, RAGE.hurt);
      if (wear(by, slot)) entry.broke = stats.weapon.name;
    }
    log.strikes.push(entry);
  };
  // Mỗi lần ra đòn gồm `each` nhát; tuyệt chiêu chỉ thay nhát đầu tiên
  const round = (by, to, stats, side, move = null) => {
    if (move) strike(by, to, stats, side, move);
    for (let i = move ? 1 : 0; i < (stats?.each || 0); i++) strike(by, to, stats.base || stats, side);
  };
  const twice = s => !!s && s.times > s.each;
  round(a, d, f.a, 'a', skill ? skillOf(a) : null);
  round(d, a, f.d, 'd');
  if (twice(f.a)) round(a, d, f.a.base || f.a, 'a');
  else if (twice(f.d)) round(d, a, f.d, 'd');
  for (const [u, foe, side] of [[a, d, 'a'], [d, a, 'd']]) {
    if (u.team !== 'player' || u.hp <= 0 || !log.strikes.some(s => s.side === side)) continue;
    const fromExp = u.exp, fromLevel = u.level, amount = expFor(u, foe, landed.has(u), foe.hp <= 0);
    log.exp.push({ side, amount, fromExp, fromLevel, ups: gainExp(u, amount, rng) });
  }
  for (const [u, side] of [[a, 'a'], [d, 'd']]) if (furyDue(u)) { log.fury = side; enrage(u); }
  a.acted = true;
  return log;
}

/** allies: đồng đội được hồi cùng khi tung tuyệt chiêu của người cầm trượng. */
export function resolveHeal(healer, target, slot, rng, allies = null) {
  const staff = itemOf(slot), before = target.hp;
  target.hp = Math.min(target.stats.hp, target.hp + staff.might + healer.stats.atk);
  const extra = [];
  for (const u of allies || []) {
    const n = Math.min(u.stats.hp - u.hp, staff.might + healer.stats.atk);
    if (u === target || n <= 0) continue;
    u.hp += n;
    extra.push({ unit: u, amount: n });
  }
  if (allies) healer.rage = 0; else addRage(healer, RAGE.heal);
  const broke = wear(healer, slot) ? staff.name : null;
  const fromExp = healer.exp, fromLevel = healer.level, amount = 17;
  const ups = gainExp(healer, amount, rng);
  healer.acted = true;
  return { amount: target.hp - before, before, staff, broke, extra, skill: allies ? skillOf(healer) : null, exp: [{ side: 'a', amount, fromExp, fromLevel, ups }] };
}
