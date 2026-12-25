// AI phe địch: chọn (ô đứng, mục tiêu, vũ khí) gây nhiều sát thương nhất; không đánh được ai thì tiến về Accor.
import { itemOf, canWield, equip } from './Unit.js';
import { forecast } from './Combat.js';
import { distance } from './Grid.js';

const attackSlots = u => u.bag.map((s, i) => [itemOf(s), i]).filter(([w]) => canWield(u, w) && w.type !== 'STAFF');

/** Trả về { node, target, slot }. target null nghĩa là chỉ di chuyển. */
export function planTurn(world, u, leadId = world.chapter.lose.unit) {
  const { grid, units } = world;
  const all = grid.reach(u, units);
  const here = all.get(grid.key(u.x, u.y));
  const spots = u.ai === 'hold' ? [here] : [...all.values()].filter(n => n.stop);
  const foes = units.filter(o => o.team !== u.team && o.hp > 0);
  let best = null;
  const bag = [...u.bag];
  for (const [weapon, slot] of attackSlots({ ...u, bag })) {
    const trial = { ...u, bag: [bag[slot], ...bag.filter((_, i) => i !== slot)] };
    for (const node of spots) for (const foe of foes) {
      const d = distance(node, foe);
      if (d < weapon.minRange || d > weapon.maxRange) continue;
      const f = forecast(trial, foe, grid.at(node.x, node.y), world.ground(foe), d);
      if (!f.a || !f.a.dmg) continue;
      const total = f.a.dmg * f.a.times;
      let score = Math.min(total, foe.hp) * f.a.hit / 100 * 10;
      if (total >= foe.hp) score += 60 * f.a.hit / 100;           // kết liễu được
      if (foe.defId === leadId) score += 8;
      if (f.d) score -= f.d.dmg * f.d.times * f.d.hit / 100 * 3;  // tránh ăn phản đòn
      score += grid.at(node.x, node.y).def * 2 + grid.at(node.x, node.y).avo * 0.1 - node.cost * 0.05;
      if (!best || score > best.score) best = { score, node, target: foe, slot };
    }
  }
  if (best) return best;
  if (u.ai !== 'advance' || !foes.length) return { node: here, target: null, slot: -1 };
  // Tính đường ngược từ Accor (hoặc kẻ gần nhất) để biết ô nào trong tầm đi là gần đích nhất.
  const lead = foes.find(o => o.defId === leadId) || foes[0];
  const flood = grid.reach({ ...u, x: lead.x, y: lead.y }, [], 200);
  let step = here, cost = flood.get(grid.key(u.x, u.y))?.cost ?? Infinity;
  for (const n of spots) {
    const c = flood.get(grid.key(n.x, n.y))?.cost ?? Infinity;
    if (c < cost) { cost = c; step = n; }
  }
  return { node: step, target: null, slot: -1 };
}

export function applyWeapon(u, plan) {
  if (plan.slot > 0) equip(u, plan.slot);
}
