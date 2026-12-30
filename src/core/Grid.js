// Lưới ô: khoảng cách, chi phí đi, Dijkstra.
import { TERRAIN } from '../data/terrain.js';
import { classOf, movOf } from './Unit.js';

const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const gap = (p, m = 1, q, n = 1) => Math.max(0, q - (p + m - 1), p - (q + n - 1));
/** Khoảng cách theo ô; quân có `size` chiếm size x size ô, (x, y) là góc trên trái. */
export const distance = (a, b) => gap(a.x, a.size, b.x, b.size) + gap(a.y, a.size, b.y, b.size);
export const covers = (u, x, y) => x >= u.x && y >= u.y && x < u.x + (u.size || 1) && y < u.y + (u.size || 1);
const cellsOf = u => (u.size ? Array.from({ length: u.size ** 2 }, (_, i) => [u.x + i % u.size, u.y + Math.floor(i / u.size)]) : [[u.x, u.y]]);

export class Grid {
  constructor(rows) {
    this.rows = rows;
    this.h = rows.length;
    this.w = rows[0].length;
  }
  inside(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  key(x, y) { return y * this.w + x; }
  code(x, y) { return this.inside(x, y) ? this.rows[y][x] : null; }
  at(x, y) { return TERRAIN[this.rows[y][x]]; }

  /**
   * Dijkstra: mọi ô đi tới được với `budget` điểm bước.
   * Đi xuyên quân cùng phe được nhưng không dừng chung ô (node.stop = false).
   * Trả về Map key -> { x, y, cost, prev, stop }.
   */
  reach(unit, units, budget = movOf(unit)) {
    const { move, through } = classOf(unit);
    const taken = new Map(units.filter(u => u !== unit && u.hp > 0).flatMap(u => cellsOf(u).map(([x, y]) => [this.key(x, y), u])));
    const gates = this.portals();
    const start = { x: unit.x, y: unit.y, cost: 0, prev: null, stop: true };
    const seen = new Map([[this.key(unit.x, unit.y), start]]);
    const open = [start];
    while (open.length) {
      let best = 0;
      for (let i = 1; i < open.length; i++) if (open[i].cost < open[best].cost) best = i;
      const node = open.splice(best, 1)[0];
      if (seen.get(this.key(node.x, node.y)) !== node) continue;   // đã có đường rẻ hơn
      const near = DIRS.map(([dx, dy]) => [node.x + dx, node.y + dy]);
      if (gates.length && this.code(node.x, node.y) === 'e') near.push(...gates.filter(([x, y]) => x !== node.x || y !== node.y));   // ô dịch chuyển nối với nhau
      for (const [x, y] of near) {
        if (!this.inside(x, y)) continue;
        const cost = node.cost + this.at(x, y).cost[move], k = this.key(x, y);
        if (cost > budget || !Number.isFinite(cost)) continue;
        const other = taken.get(k);
        if (other && other.team !== unit.team && !through) continue;
        const old = seen.get(k);
        if (old && old.cost <= cost) continue;
        const next = { x, y, cost, prev: node, stop: !other };
        seen.set(k, next);
        open.push(next);
      }
    }
    return seen;
  }

  portals() {
    if (!this.gates) { this.gates = []; this.rows.forEach((r, y) => r.forEach((c, x) => { if (c === 'e') this.gates.push([x, y]); })); }
    return this.gates;
  }

  static path(node) {
    const out = [];
    for (let n = node; n; n = n.prev) out.unshift({ x: n.x, y: n.y });
    return out;
  }

  /** Các ô nằm trong tầm vũ khí khi đứng tại một trong các `spots`. */
  range(spots, weapon) {
    const out = new Set();
    if (!weapon) return out;
    for (const s of spots)
      for (let dy = -weapon.maxRange; dy <= weapon.maxRange; dy++)
        for (let dx = -weapon.maxRange; dx <= weapon.maxRange; dx++) {
          const d = Math.abs(dx) + Math.abs(dy);
          if (d < weapon.minRange || d > weapon.maxRange || !this.inside(s.x + dx, s.y + dy)) continue;
          if (this.at(s.x + dx, s.y + dy).id !== 'wall') out.add(this.key(s.x + dx, s.y + dy));
        }
    return out;
  }
}
