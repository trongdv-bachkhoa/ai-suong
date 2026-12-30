// AI phe địch: chọn (ô đứng, mục tiêu, vũ khí) gây nhiều sát thương nhất; không đánh được ai thì tiến về Accor.
import { itemOf, weaponsOf, equip, stanceOf, isHidden, classOf } from './Unit.js';
import { forecast } from './Combat.js';
import { Grid, distance } from './Grid.js';
import { blasts } from './Nature.js';

const attackSlots = u => { const own = weaponsOf(u); return u.bag.map((s, i) => [itemOf(s), i]).filter(([, i]) => own.includes(u.bag[i])); };

/** Trả về { node, target, slot }. target null nghĩa là chỉ di chuyển. */
export function planTurn(world, u, leadId = world.chapter.lose.unit) {
  const { grid, units } = world;
  const all = grid.reach(u, units), run = u.team === 'player';   // chạy đà chỉ có lợi cho phe ta
  const here = all.get(grid.key(u.x, u.y));
  if (u.frozen) return { node: here, target: null, slot: -1 };
  const spots = u.ai === 'hold' ? [here] : [...all.values()].filter(n => n.stop);
  let foes = units.filter(o => o.team !== u.team && o.hp > 0);
  if (foes.some(o => !isHidden(o))) foes = foes.filter(o => !isHidden(o));   // người hệ Bóng Tối đang tàng hình
  let best = null;
  const bag = [...u.bag];
  for (const [weapon, slot] of attackSlots({ ...u, bag })) {
    const trial = { ...u, bag: [bag[slot], ...bag.filter((_, i) => i !== slot)] };
    const steps = stanceOf(u) ? [...grid.reach(trial, units).values()].filter(n => n.stop) : spots;   // đổi thế là đổi cách đi
    for (const node of steps) for (const foe of foes) {
      trial.dash = run ? Grid.path(node).length - 1 : 0;
      const d = distance(u.size ? { ...node, size: u.size } : node, foe);
      if (d < weapon.minRange || d > weapon.maxRange) continue;
      const f = forecast(trial, foe, grid.at(node.x, node.y), world.ground(foe), d);
      if (!f.a || !f.a.dmg) continue;
      const total = f.a.dmg * f.a.times;
      let score = Math.min(total, foe.hp) * f.a.hit / 100 * 10;
      if (total >= foe.hp) score += 60 * f.a.hit / 100;           // kết liễu được
      if (foe.defId === leadId) score += 8;
      if (f.d) score -= f.d.dmg * f.d.times * f.d.hit / 100 * 3;  // tránh ăn phản đòn
      score += grid.at(node.x, node.y).def * 2 + grid.at(node.x, node.y).avo * 0.1 - node.cost * 0.05 - (run && world.aimedAt(node.x, node.y) ? 30 : 0) - (world.state.fires?.[`${node.x},${node.y}`] ? 25 : 0);
      if (!best || score > best.score) best = { score, node, target: foe, slot };
    }
  }
  if (best) return best;
  if (u.ai !== 'advance' || !foes.length || classOf(u).fixed) return { node: here, target: null, slot: -1 };
  // Tính đường ngược từ Accor (hoặc kẻ gần nhất) để biết ô nào trong tầm đi là gần đích nhất.
  const lead = foes.find(o => o.defId === leadId) || foes[0];
  const foot = lead.titan ? { x: lead.x + 1, y: lead.y + lead.size } : lead, flood = grid.reach({ ...u, x: foot.x, y: foot.y }, [], 200);   // khổng lồ: tới sát chân nó
  let step = here, cost = flood.get(grid.key(u.x, u.y))?.cost ?? Infinity;
  for (const n of spots) {
    const c = flood.get(grid.key(n.x, n.y))?.cost ?? Infinity;
    if (c < cost) { cost = c; step = n; }
  }
  return { node: step, target: null, slot: -1 };
}

/** Bắn nổ thùng có lợi hơn đánh tay đôi không: địch cần trúng ít nhất hai người ta, hoặc một người mà không với tới ai. */
export function tempting(world, u, plan) {
  const b = u.frozen ? null : blasts(world, u)[0];
  return b && b.gain >= (plan.target ? 2 : 1) ? b : null;
}
export function applyWeapon(u, plan) {
  if (plan.slot > 0) equip(u, plan.slot);
  if (u.team === 'player') u.dash = Grid.path(plan.node).length - 1;
}
