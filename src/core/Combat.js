// Công thức giao tranh. Hàm thuần: nhận số liệu, trả kết quả, không vẽ gì.
import { fullSet } from '../data/gear.js';
import { TRIANGLE, TRIANGLE_BONUS, SLAY_BONUS } from '../data/weapons.js';
import { RAGE } from '../data/skills.js';
import { EL } from '../data/elements.js';
import { PETS, stageOf } from '../data/pets.js';
import { perk, stavesOf, styleOf, sectVal, rankIn, train, isHidden, classOf, attackWeapon, equipped, itemOf, wear, gainExp, weaponsOf, skillOf, addRage, canFury, furyDue, enrage } from './Unit.js';
import { distance as gap } from './Grid.js';

export const DOUBLE_SPEED = 4;    // SPD hơn từ mức này thì đánh đúp
export const CRIT_MULTIPLIER = 3;
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

export const triangle = (a, d) => !a || !d ? 0 : TRIANGLE[a.type] === d.type ? 1 : TRIANGLE[d.type] === a.type ? -1 : 0;
export const inRange = (w, distance) => !!w && distance >= w.minRange && distance <= w.maxRange;

/** Vũ khí w có khắc chế nhân vật u không. */
export const slays = (w, u) => !!w.slay && [classOf(u).move, classOf(u).kind].includes(w.slay);

/** Máu thấp nhất một đòn có thể đưa xuống: trùm chưa cuồng nộ giữ 1 máu, lõi khổng lồ chưa sang pha hai giữ nửa máu. */
export const leastOf = u => (canFury(u) ? 1 : Math.min(u.hp, u.floor || 0));

const DARK = ['undead', 'dark'];
/** Sát lực cộng thêm nhờ hệ và thế đánh. */
function edge(a, d, w, opening) {
  const style = styleOf(a);
  let n = Math.min((style.dash || 0) + sectVal(a, 'longthuong', 'dash'), a.dash || 0) + (style.dmg || 0);
  n += Math.floor(sectVal(a, 'cuongphu', 'rage') * (1 - a.hp / a.stats.hp));
  const { kind, move } = classOf(d);   // vòng khắc chế từ thời Hiện Đại
  if (w.tech === 'bullet' && kind !== 'machine' && move !== 'armor') n += 2;
  if (w.tech === 'energy' && kind === 'machine') n += 3;
  if (w.tech === 'pulse' && move === 'armor') n += 3;
  if (a.element === 'demon') n += EL.demon.dmg;
  if (a.demon) n += EL.demon.formDmg;
  if (a.element === 'holy' && (DARK.includes(classOf(d).kind) || ['shadow', 'demon'].includes(d.element))) n += EL.holy.slay;
  if (d.element === 'holy') n -= EL.holy.guard;
  return n + perk(a, 'dmg', d, opening) - perk(d, 'wall', a);
}
/** Số liệu một chiều: a đánh d, d đứng trên địa hình `ground`. opening: a là bên ra đòn trước. */
export function strikeStats(a, d, ground, opening = false) {
  const w = attackWeapon(a);
  if (!w) return null;
  const tri = triangle(w, attackWeapon(d));
  const guard = w.type === 'MAGIC' || w.magic ? d.stats.res : d.stats.def;
  const slay = slays(w, d), each = w.brave ? 2 : 1;
  const style = styleOf(a), cover = styleOf(d), luck = Math.floor(a.stats.lck / 2), wall = guard + ground.def + (cover.wall || 0);
  const armor = Math.floor(wall * (1 - Math.min(0.7, (style.pierce || 0) + (w.pierce || 0))));
  const dodge = (d.element === 'shadow' ? EL.shadow.avo : 0) + (cover.dodge || 0) + sectVal(d, 'thienkiem', 'dodge') + perk(d, 'dodge', a);
  const sneak = opening ? (a.element === 'shadow' ? EL.shadow.crit : 0) + (style.crit || 0) + (isHidden(a) ? sectVal(a, 'anhmon', 'crit') : 0) : 0;
  return {
    weapon: w,
    tri,
    slay,
    each,   // số nhát mỗi lần ra đòn
    dmg: Math.floor(Math.max(0, a.stats.atk + w.might * (slay ? 1 + SLAY_BONUS : 1) + tri * TRIANGLE_BONUS.dmg + edge(a, d, w, opening) - armor) * (d.shield || 1)),   // shield: tay khổng lồ che lõi
    hit: clamp(a.stats.skl * 2 + luck + w.hit + (style.hit || 0) + perk(a, 'hit', d, opening) + tri * TRIANGLE_BONUS.hit - (d.stats.spd * 2 + d.stats.lck + ground.avo + dodge), 0, 100),
    crit: clamp(w.crit + Math.floor(a.stats.skl / 2) - d.stats.lck + sneak + perk(a, 'crit', d, opening), 0, 100),
    times: !a.chill && a.stats.spd - d.stats.spd >= (style.quick || DOUBLE_SPEED) ? each * 2 : each,
  };
}

/** skill: true là tuyệt chiêu, hoặc một chiêu `hit` của môn phái (data/arts.js). */
const moveOf = (a, skill) => (skill === true ? skillOf(a) : skill || null);
/** Có bạn thân đứng cạnh: đánh đau và trúng hơn. */
const beside = (s, bond) => (s && bond ? { ...s, dmg: s.dmg + (s.dmg ? bond.dmg : 0), hit: Math.min(100, s.hit + bond.hit) } : s);
/** Dự đoán cả hai chiều; d là null nếu bên thủ không phản công được. */
export function forecast(a, d, groundA, groundD, distance, skill = false) {
  const own = inRange(attackWeapon(a), distance) ? beside(strikeStats(a, d, groundD, true), groundA.bond) : null;
  return {
    a: own && skill ? empower(own, moveOf(a, skill)) : own,
    d: !d.frozen && inRange(attackWeapon(d), distance) ? beside(strikeStats(d, a, groundA), groundD.bond) : null,
  };
}

/** Đòn mở màn bằng tuyệt chiêu: luôn trúng (trừ chiêu của lính), không chí mạng. base là đòn thường, dùng cho nhát đánh đúp phía sau. */
function empower(stats, skill) {
  return { ...stats, dmg: Math.max(5, Math.round(stats.dmg * skill.power)), hit: skill.foe ? Math.min(100, stats.hit + 10) : 100, crit: 0, base: stats };
}

/** Điểm lợi hại khi dùng món `slot` đánh foe từ khoảng cách này; -Infinity nếu không với tới. */
export function rateWeapon(u, slot, foe, groundU, groundF, distance, dash = u.dash) {
  if (!inRange(itemOf(slot), distance)) return -Infinity;
  const f = forecast({ ...u, bag: [slot], dash }, foe, groundU, groundF, distance), total = f.a.dmg * f.a.times;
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
  const log = { forecast: f, strikes: [], broken: [], exp: [], start: { a: a.hp, d: d.hp }, guard: groundD.guard || null };
  const landed = new Set(), cold = { a: a.chill, d: d.chill };
  let riposte = false;
  a.fought = d.fought = true;
  if (skill === true) a.rage = 0;
  if (skill && skill !== true) log.art = skill;
  if (a.hp * 2 < a.stats.hp) train(a, 'cuongphu');
  const strike = (by, to, stats, side, move = null, sure = false) => {
    if (!stats || by.hp <= 0 || to.hp <= 0 || by.frozen) return;   // vừa đóng băng giữa trận thì thôi đánh
    const slot = equipped(by);
    if (!slot || itemOf(slot) !== stats.weapon) return;   // vũ khí đã gãy giữa trận
    const hit = (!!move && !move.foe) || sure || rng() * 100 < stats.hit;
    const crit = hit && !move && (sure === 'crit' || rng() * 100 < stats.crit);
    let dmg = hit ? stats.dmg * (crit ? CRIT_MULTIPLIER : 1) : 0;
    if (move && (by.boss || move.foe) && to.hp === to.stats.hp) dmg = Math.min(dmg, to.hp - 1);   // tuyệt chiêu của trùm và chiêu của lính không hạ gục người đang đầy máu
    const guard = petOf(to), warded = dmg > 1 && guard?.ward && !log.ward && rng() * 100 < guard.ward.odds[guard.stage - 1];
    if (warded) { dmg = Math.ceil(dmg / 2); log.ward = true; }
    const phoenix = guard?.rebirth && guard.stage === 3, reborn = dmg >= to.hp && !to.reborn && !!(phoenix || fullSet(to)?.rebirth);
    if (reborn) to.reborn = true;
    to.hp = Math.max(reborn ? 1 : leastOf(to), to.hp - dmg);
    const entry = { side, hit, crit, dmg, hp: to.hp, broke: null, ...(warded ? { ward: true } : {}), ...(reborn ? { reborn: phoenix ? true : 'gear' } : {}) };
    if (move && hit) entry.skill = move;
    if (sure) entry.riposte = true;
    const drain = (move?.drain || move?.eff?.drain || stats.weapon.drain || 0) + (by.element === 'shadow' ? EL.shadow.drain : 0) + (styleOf(by).drain || 0);
    if (drain && dmg) { by.hp = Math.min(by.stats.hp, by.hp + Math.round(dmg * drain / 100)); entry.drain = by.hp; }
    if (hit) {
      landed.add(by);
      if (!move) addRage(by, RAGE.hit + (to.hp <= 0 ? RAGE.kill : 0));
      addRage(to, RAGE.hurt);
      if (wear(by, slot)) entry.broke = stats.weapon.name;
      if (rankIn(by, 'doccoc') && dmg && to.hp > 0) { to.venom = Math.min(sectVal(by, 'doccoc', 'stack'), (to.venom || 0) + 1); train(by, 'doccoc'); }
      if (by.element === 'demon' && dmg && by.hp > 1) { by.hp = Math.max(1, by.hp - EL.demon.cost); entry.cost = by.hp; }
      if ((by.element === 'frost' || stats.weapon.chill) && dmg && to.hp > 0) entry.frost = freeze(to, to === a, cold[side === 'a' ? 'd' : 'a']);
    }
    log.strikes.push(entry);
    // Thế kiếm: né được thì phản ngay một nhát chắc chắn trúng, mỗi trận một lần
    const master = rankIn(to, 'thienkiem');
    if (!hit && !riposte && (master || styleOf(to).riposte)) {
      const s = side === 'a' ? f.d : f.a;
      if (s) { riposte = true; strike(to, by, s.base || s, side === 'a' ? 'd' : 'a', null, master ? 'crit' : true); if (master) train(to, 'thienkiem'); }
    }
  };
  // Mỗi lần ra đòn gồm `each` nhát; tuyệt chiêu chỉ thay nhát đầu tiên
  const round = (by, to, stats, side, move = null) => {
    if (move) strike(by, to, stats, side, move);
    for (let i = move ? 1 : 0; i < (stats?.each || 0); i++) strike(by, to, stats.base || stats, side);
  };
  const twice = s => !!s && s.times > s.each;
  round(a, d, f.a, 'a', moveOf(a, skill));
  round(d, a, f.d, 'd');
  if (twice(f.a)) round(a, d, f.a.base || f.a, 'a');
  else if (twice(f.d)) round(d, a, f.d, 'd');
  duoStrike(a, d, groundA.bond, groundD, log, rng);
  for (const [u, foe, side] of [[a, d, 'a'], [d, a, 'd']]) petFight(u, foe, side, log, rng);
  for (const [u, foe, side] of [[a, d, 'a'], [d, a, 'd']]) {
    if (u.team !== 'player' || u.guest || u.hp <= 0 || !log.strikes.some(s => s.side === side)) continue;
    const fromExp = u.exp, fromLevel = u.level, amount = expFor(u, foe, landed.has(u), foe.hp <= 0);
    log.exp.push({ side, amount, fromExp, fromLevel, ups: gainExp(u, amount, rng) });
  }
  for (const [u, side] of [[a, 'a'], [d, 'd']]) if (furyDue(u)) { log.fury = side; enrage(u); }
  if (skill === true && a.element === 'demon' && a.hp > 0) { a.demon = EL.demon.form; a.karma = (a.karma || 0) + 1; log.demon = true; }
  a.acted = true;
  return log;
}
/** Sát lực của người bạn xông ra đánh cùng; đánh được dù vũ khí đang cầm với tới hay không. */
export const duoPower = (bond, foe, ground) => Math.max(5 + (bond.mate.level >> 1), Math.round((strikeStats(bond.mate, foe, ground)?.dmg || 0) * bond.power));
/** Đòn đánh đôi: bên ra đòn có bạn thân đứng cạnh, địch còn sống thì người bạn có thể xông ra. */
function duoStrike(a, d, bond, ground, log, rng) {
  if (!bond?.odds || a.hp <= 0 || d.hp <= 0 || a.team === d.team || bond.mate.frozen || rng() * 100 >= bond.odds) return;
  const dmg = duoPower(bond, d, ground);
  d.hp = Math.max(leastOf(d), d.hp - dmg);
  log.duo = { id: bond.id, mate: bond.mate, dmg, hp: d.hp };
}
/** Pet đang theo u, kèm bậc; null nếu không có. */
export const petOf = u => (u.pet && u.team === 'player' && !u.guest ? { ...PETS[u.pet.id], id: u.pet.id, stage: stageOf(u.pet) } : null);
/** Pet xông ra sau khi hai bên đã đánh xong, rồi lớn thêm một chút. */
function petFight(u, foe, side, log, rng) {
  const pet = petOf(u);
  if (!pet || u.hp <= 0 || (u.team === foe.team)) return;
  const { aid } = pet, i = pet.stage - 1;
  if (aid && foe.hp > 0 && rng() * 100 < aid.odds[i]) {
    const dmg = Math.max(1, aid.power[i] + Math.floor(u.level / 3) - Math.floor(foe.stats.def / 5));
    foe.hp = Math.max(leastOf(foe), foe.hp - dmg);
    log.pet = { side, id: pet.id, stage: pet.stage, dmg, hp: foe.hp };
    if (aid.chill && foe.hp > 0 && !foe.chill) foe.chill = 1;
    if (aid.drain) { u.hp = Math.min(u.stats.hp, u.hp + Math.ceil(dmg / 2)); log.pet.drain = u.hp; }
  }
  u.pet.exp += foe.hp <= 0 ? 2 : 1;
  if (stageOf(u.pet) > pet.stage) log.grown = side;
}
/** Hệ Sương: làm chậm, trúng khi đã chậm từ trước thì đóng băng (mỗi người một lần, trừ trùm). own: đang là lượt của u. */
function freeze(u, own, cold) {
  const turns = own ? 2 : 1;   // trừ đi 1 ở cuối lượt của u
  u.chill = turns;
  if (!cold || u.boss || u.iced) return 'chill';
  u.frozen = turns; u.iced = true;
  return 'ice';
}

export const mendOf = (u, staff) => staff.might + u.stats.atk + (styleOf(u).mend || 0) + sectVal(u, 'thanhy', 'mend') + perk(u, 'mend');
/** Cây trượng với tới người đó (tự chữa cho mình thì cây nào cũng được): cây rẻ nhất mà vẫn hồi đầy, không có thì cây mạnh nhất. */
export function staffFor(u, target) {
  const reach = stavesOf(u).filter(s => u === target || inRange(itemOf(s), gap(u, target))), power = s => mendOf(u, itemOf(s));
  return reach.filter(s => target.hp + power(s) >= target.stats.hp).sort((a, b) => itemOf(a).price - itemOf(b).price)[0] || reach.sort((a, b) => power(b) - power(a))[0] || null;
}
/** allies: đồng đội được hồi cùng khi tung tuyệt chiêu của người cầm trượng. */
export function resolveHeal(healer, target, slot, rng, allies = null) {
  const staff = itemOf(slot), before = target.hp, power = mendOf(healer, staff);
  target.hp = Math.min(target.stats.hp, target.hp + power);
  train(healer, 'thanhy');
  const extra = [];
  for (const u of allies || []) {
    const n = Math.min(u.stats.hp - u.hp, power);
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
