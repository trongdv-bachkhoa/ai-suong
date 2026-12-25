// Luật chơi thuần túy: không đụng tới màn hình, nên kiểm thử được bằng Node.
// Toàn bộ trận đấu nằm trong một object JSON `s`, lưu và nạp lại được bất cứ lúc nào.
import { TERRAIN, WEAPONS, BEATS, LEVEL } from './data.js';

export const W = LEVEL.map[0].length;
export const H = LEVEL.map.length;
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
export const key = (x, y) => y * W + x;
export const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
export const terrain = (x, y) => TERRAIN[LEVEL.map[y][x]];
export const weapon = u => WEAPONS[u.weapon];
const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;

const spawn = d => ({ ...structuredClone(d), maxhp: d.hp, exp: 0, acted: false });

export function newGame(seed = Date.now() >>> 0) {
  return { v: 1, seed, turn: 1, phase: 'player', status: 'play', flags: {}, units: LEVEL.units.map(spawn) };
}

// Bộ sinh số ngẫu nhiên có hạt giống (mulberry32): cùng trạng thái thì ra cùng kết quả.
export function roll(s) {
  s.seed = (s.seed + 0x6d2b79f5) >>> 0;
  let t = s.seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return (((t ^ (t >>> 14)) >>> 0) / 4294967296) * 100;
}

export const byId = (s, id) => s.units.find(u => u.id === id);
export const unitAt = (s, x, y) => s.units.find(u => u.x === x && u.y === y);
export const team = (s, t) => s.units.filter(u => u.team === t);

// Các ô đi tới được. Đi xuyên quân mình được nhưng không dừng chung ô.
export function reach(s, u, mov = u.mov) {
  const seen = new Map([[key(u.x, u.y), { x: u.x, y: u.y, cost: 0, prev: null }]]);
  const open = [seen.get(key(u.x, u.y))];
  while (open.length) {
    open.sort((a, b) => a.cost - b.cost);
    const c = open.shift();
    for (const [dx, dy] of DIRS) {
      const x = c.x + dx, y = c.y + dy;
      if (!inside(x, y)) continue;
      const cost = c.cost + terrain(x, y)[u.move];
      if (cost > mov) continue;
      const o = unitAt(s, x, y);
      if (o && o.team !== u.team) continue;
      const old = seen.get(key(x, y));
      if (old && old.cost <= cost) continue;
      const n = { x, y, cost, prev: c };
      seen.set(key(x, y), n);
      open.push(n);
    }
  }
  for (const [k, n] of seen) {
    const o = unitAt(s, n.x, n.y);
    n.stop = !o || o === u;
  }
  return seen;
}

export function pathTo(node) {
  const p = [];
  for (let n = node; n; n = n.prev) p.unshift({ x: n.x, y: n.y });
  return p;
}

export function inRange(u, from, to) {
  const w = weapon(u), d = dist(from, to);
  return d >= w.min && d <= w.max;
}

// Mọi ô mà u có thể đánh tới trong lượt này.
export function threat(s, u) {
  const out = new Set();
  const spots = u.ai === 'hold' ? [u] : [...reach(s, u).values()].filter(n => n.stop);
  for (const n of spots)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
      if (inRange(u, n, { x, y })) out.add(key(x, y));
  return out;
}

function side(a, d, dpos) {
  const w = weapon(a), v = weapon(d), t = terrain(dpos.x, dpos.y);
  const tri = BEATS[w.kind] === v.kind ? 1 : BEATS[v.kind] === w.kind ? -1 : 0;
  const armor = w.kind === 'magic' ? d.res : d.def + t.def;
  const clamp = n => Math.max(0, Math.min(100, Math.round(n)));
  return {
    dmg: Math.max(0, a.str + w.mt + tri - armor),
    hit: clamp(w.hit + a.skl * 2 + tri * 15 - d.spd * 2 - t.avo),
    crit: clamp(w.crit + a.skl / 2 - 2),
    times: a.spd - d.spd >= 4 ? 2 : 1,
    tri,
  };
}

// Dự đoán trận đánh khi a đứng ở `pos` đánh d.
export function forecast(a, d, pos = a) {
  return { a: side(a, d, d), d: inRange(d, d, pos) ? side(d, a, pos) : null };
}

function gainExp(s, u, n, ev) {
  if (u.team !== 'player' || u.hp <= 0) return;
  u.exp += n;
  ev.push({ t: 'exp', id: u.id, n });
  if (u.exp < 100) return;
  u.exp -= 100;
  u.lv++;
  const up = {};
  for (const k in u.grow) if (roll(s) < u.grow[k]) up[k] = 1;
  if (!Object.keys(up).length) up.hp = 1;
  for (const k in up) k === 'hp' ? (u.maxhp++, u.hp++) : u[k]++;
  ev.push({ t: 'level', id: u.id, lv: u.lv, up });
}

export function fight(s, a, d) {
  const f = forecast(a, d), ev = [];
  const blow = (x, y, k) => {
    if (x.hp <= 0 || y.hp <= 0) return;
    const hit = roll(s) < k.hit, crit = hit && roll(s) < k.crit;
    const dmg = hit ? k.dmg * (crit ? 2 : 1) : 0;
    y.hp = Math.max(0, y.hp - dmg);
    ev.push({ t: 'blow', by: x.id, to: y.id, hit, crit, dmg, hp: y.hp });
  };
  blow(a, d, f.a);
  if (f.d) blow(d, a, f.d);
  if (f.a.times > 1) blow(a, d, f.a);
  if (f.d && f.d.times > 1) blow(d, a, f.d);
  for (const u of [a, d]) if (u.hp <= 0) ev.push({ t: 'die', id: u.id, unit: { ...u } });
  s.units = s.units.filter(u => u.hp > 0);
  for (const [u, o] of [[a, d], [d, a]]) {
    const landed = ev.some(e => e.t === 'blow' && e.by === u.id && e.dmg > 0);
    gainExp(s, u, o.hp <= 0 ? (o.boss ? 80 : 40) : landed ? 12 : 2, ev);
  }
  a.acted = true;
  settle(s);
  return ev;
}

export const healPower = u => 6 + u.str;
export const canHeal = (s, u, from = u) => u.healer
  ? team(s, u.team).filter(o => o !== u && dist(from, o) === 1 && o.hp < o.maxhp) : [];

export function heal(s, u, o) {
  const n = Math.min(healPower(u), o.maxhp - o.hp), ev = [{ t: 'heal', by: u.id, id: o.id, n }];
  o.hp += n;
  u.acted = true;
  gainExp(s, u, 15, ev);
  return ev;
}

export function drink(s, u) {
  const n = Math.min(10, u.maxhp - u.hp);
  u.hp += n;
  u.potions--;
  u.acted = true;
  return [{ t: 'heal', by: u.id, id: u.id, n }];
}

function settle(s) {
  if (!s.units.some(u => u.lord)) s.status = 'lose';
  else if (!s.units.some(u => u.boss)) s.status = 'win';
}

// Chuyển phe. Trả về các sự kiện đầu lượt (hồi máu ở đồn, viện binh).
export function nextPhase(s) {
  const ev = [];
  s.phase = s.phase === 'player' ? 'enemy' : 'player';
  if (s.phase === 'player') {
    s.turn++;
    for (const w of LEVEL.waves) if (w.turn === s.turn) {
      const came = [];
      for (const d of w.units) {
        const u = spawn(d);
        // Cửa vào bị chiếm thì đẩy sang ô trống gần nhất.
        const free = [];
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
          if (terrain(x, y).foot < 99 && !unitAt(s, x, y)) free.push({ x, y });
        free.sort((p, q) => dist(p, d) - dist(q, d));
        Object.assign(u, free[0]);
        s.units.push(u);
        came.push(u.id);
      }
      ev.push({ t: 'wave', talk: w.talk, ids: came });
    }
  }
  for (const u of s.units) u.acted = false;
  for (const u of team(s, s.phase)) {
    const h = terrain(u.x, u.y).heal;
    if (!h || u.hp >= u.maxhp) continue;
    const n = Math.min(Math.ceil(u.maxhp * h), u.maxhp - u.hp);
    u.hp += n;
    ev.push({ t: 'heal', by: u.id, id: u.id, n });
  }
  return ev;
}

// Máy chọn nước đi: xét mọi (ô đứng, mục tiêu) rồi chấm điểm.
export function aiPlan(s, u) {
  const r = u.ai === 'hold' ? new Map([[key(u.x, u.y), { x: u.x, y: u.y, cost: 0, prev: null, stop: true }]]) : reach(s, u);
  const spots = [...r.values()].filter(n => n.stop);
  const foes = s.units.filter(o => o.team !== u.team);
  let best = null;
  for (const n of spots) for (const o of foes) {
    if (!inRange(u, n, o)) continue;
    const f = forecast(u, o, n);
    const all = f.a.dmg * f.a.times;
    let v = Math.min(o.hp, all) * f.a.hit / 100;
    if (all >= o.hp) v += 12 * f.a.hit / 100;
    if (o.lord || o.boss) v += 2;
    if (f.d) v -= f.d.dmg * f.d.times * f.d.hit / 100 * 0.4;
    v += terrain(n.x, n.y).def * 0.5 - n.cost * 0.01;
    if (f.a.dmg === 0) v -= 20;
    if (!best || v > best.v) best = { v, node: n, target: o };
  }
  if (best && best.v > -10) return best;
  if (u.ai !== 'charge' || !foes.length) return { node: r.get(key(u.x, u.y)), target: null };
  // Không đánh được ai: tiến về phía đối thủ gần nhất theo đường đi thật.
  const ghost = { ...s, units: [] };
  let near = null;
  for (const o of foes) {
    const back = reach(ghost, { ...u, x: o.x, y: o.y }, 90);
    for (const n of spots) {
      const c = back.get(key(n.x, n.y));
      if (c && (!near || c.cost < near.c)) near = { c: c.cost, node: n };
    }
  }
  return { node: near ? near.node : r.get(key(u.x, u.y)), target: null };
}
