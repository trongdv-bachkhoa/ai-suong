// Máy tự chơi, dùng chung cho bài kiểm tra và để đo độ khó: node tests/balance.js
import assert from 'node:assert/strict';
import { ITEMS } from '../src/data/weapons.js';
import { CLASSES } from '../src/data/classes.js';
import { distance, covers } from '../src/core/Grid.js';
import { planTurn, applyWeapon, tempting } from '../src/core/AI.js';
import { skillReady, useItem, staffOf, itemOf, addItem, weaponsOf, canWield } from '../src/core/Unit.js';
import { blast } from '../src/core/Nature.js';
import { artOf } from '../src/data/arts.js';
import { resolveBattle, resolveHeal, staffFor } from '../src/core/Combat.js';

const LEADER = { chapter2: 'morva' };
/** Bấm nút của môn phái khi có ích: đủ để thử hết luật, không cố chơi hay. */
function tryAct(w, u) {
  const near = w.team('enemy').filter(o => distance(o, u) <= 5).length;
  for (const id of w.actsOf(u)) {
    if (artOf(id)?.ride || id === 'rewind' || id === 'freeze' || id === 'swap' || (!near && !['revive', 'song'].includes(id) && !artOf(id)?.ally?.heal)) continue;
    const [t] = w.actTargets(u, id).sort((a, b) => b.stats.atk - a.stats.atk);
    w.act(u, id, t);
    return true;
  }
  return false;
}
export function autoplay(w) {
  const { win } = w.chapter, leader = w.chapter.leader || LEADER[w.chapter.id] || win.unit;
  while (!w.outcome() && w.state.turn < 60) {
    if (w.canUnite()) { w.unite(); if (w.outcome()) break; }
    for (const id of w.team(w.state.phase).map(u => u.uid)) {
      const u = w.units.find(o => o.uid === id);
      if (!u || u.hp <= 0 || w.outcome() || u.frozen || u.still) continue;
      if (u.team === 'player') {
        u.ai = 'advance';
        const seal = u.bag.findIndex(s => itemOf(s).use?.promote);
        if (seal >= 0 && useItem(u, seal).ok) continue;
        const pot = u.bag.findIndex(s => itemOf(s).use?.heal);
        if (pot >= 0 && u.hp < u.stats.hp * 0.45) { useItem(u, pot); continue; }
        // Cưỡi thần thú khi tới được chỗ ra chiêu trúng từ hai địch, xong việc thì xuống: máy không biết giữ mình khi bay xa đồng đội
        if (w.canRide(u) && !u.breath) {
          if (!u.ride) w.ride(u);
          const foes = w.team('enemy'), art = artOf(`ride:${u.defId}`);
          let top = null;
          for (const n of w.grid.reach(u, w.units).values()) if (n.stop && w.team('player').some(o => o !== u && distance(o, n) <= 4)) for (const o of !art.foe ? [] : art.aim ? foes : [n]) {
            const me = { ...u, x: n.x, y: n.y };
            if (!art.line && art.aim && distance(me, o) > art.range) continue;
            const hit = w.struckBy(me, art, o).length;
            if (hit > 1 && (!top || hit > top.hit)) top = { n, o, hit };
          }
          if (top) { u.x = top.n.x; u.y = top.n.y; w.act(u, `ride:${u.defId}`, top.o); w.sweep(); continue; }
        }
        if (u.ride) w.ride(u);
        const zone = w.grid.reach(u, w.units);
        const staff = staffOf(u);
        if (staff) {
          const reach = [...zone.values()].filter(n => n.stop);
          const hurt = w.team('player').filter(o => o !== u && o.hp < o.stats.hp * 0.7).sort((a, b) => a.hp - b.hp);
          let done = false;
          for (const o of hurt) { const n = reach.find(n => distance(n, o) === 1); if (n) { u.x = n.x; u.y = n.y; resolveHeal(u, o, staff, w.rng); done = true; break; } }
          const far = !done && hurt.find(o => o.hp < o.stats.hp * 0.5 && staffFor(u, o));
          if (far) { resolveHeal(u, far, staffFor(u, far), w.rng); done = true; }
          if (!done && u.hp < u.stats.hp * 0.5) { resolveHeal(u, u, staffFor(u, u), w.rng); done = true; }   // tự chữa cho mình
          if (done) continue;
          if (!weaponsOf(u).length) {   // chỉ có trượng: theo sau Accor, không chắn cổng
            const lord = w.find(w.chapter.lose.unit), near = n => distance(n, lord) + (w.grid.at(n.x, n.y).id === 'gate' ? 50 : 0);
            const n = reach.sort((a, b) => near(a) - near(b))[0];
            u.x = n.x; u.y = n.y; u.acted = true;
            continue;
          }
        }
        // Cửa còn khóa: người đứng gần nhất đi chiếm bàn phím
        const pads = Object.entries(w.chapter.events).filter(([k, e]) => e.type === 'console' && !w.state.done[k]).map(([k]) => k.split(',').map(Number));
        if (pads.length) {
          const [x, y] = pads[0], mine = w.team('player').filter(o => !o.guest && o.defId !== 'accor').sort((a, b) => distance(a, { x, y }) - distance(b, { x, y }))[0];
          if (mine === u) {
            const flood = w.grid.reach({ ...u, x, y }, [], 200), far = n => flood.get(w.grid.key(n.x, n.y))?.cost ?? Infinity;
            const n = [...zone.values()].filter(n => n.stop).sort((a, b) => far(a) - far(b))[0];
            u.x = n.x; u.y = n.y;
            if (n.x === x && n.y === y) { w.claim(u); continue; }
          }
        }
        // Phải ghé đủ mọi ô: ai gần ô nào nhất thì tới ô đó
        if (win.type === 'gather') {
          const left = Object.keys(w.chapter.events).filter(k => !w.state.done[k]).map(k => k.split(',').map(Number)), mine = left.find(([x, y]) => zone.get(w.grid.key(x, y))?.stop || (u.x === x && u.y === y));
          if (mine) { [u.x, u.y] = mine; w.claim(u); continue; }
          const mates = w.team('player').filter(o => !o.guest), at = left[mates.indexOf(u) % left.length];
          if (at && !w.team('enemy').some(o => distance(o, u) <= 4)) {
            const flood = w.grid.reach({ ...u, x: at[0], y: at[1] }, [], 200), far = n => flood.get(w.grid.key(n.x, n.y))?.cost ?? Infinity;
            const n = [...zone.values()].filter(n => n.stop).sort((a, b) => far(a) - far(b))[0];
            u.x = n.x; u.y = n.y; u.acted = true;
            continue;
          }
        }
        // Trùm đã ngã: Accor đi chiếm ô mục tiêu
        if (win.type === 'seize' && u.defId === w.chapter.lose.unit && !w.find(leader)) {
          const flood = w.grid.reach({ ...u, x: win.x, y: win.y }, [], 200);
          const far = n => flood.get(w.grid.key(n.x, n.y))?.cost ?? Infinity;
          const n = [...zone.values()].filter(n => n.stop).sort((a, b) => far(a) - far(b))[0];
          u.x = n.x; u.y = n.y; u.acted = true;
          continue;
        }
      }
      const p = planTurn(w, u, u.team === 'player' ? leader : w.chapter.lose.unit);
      const bomb = tempting(w, u, p);
      if (bomb) { blast(w, u, bomb); w.sweep(); continue; }
      const go = w.approach(u, p), end = go.path[go.path.length - 1];
      u.x = end.x; u.y = end.y; p.target = go.target;
      if (!p.target && u.team === 'player' && tryAct(w, u)) continue;
      // Đầy nộ mà còn nhiều địch hoặc gặp trùm thì hợp thể, không thì để dành cho tuyệt chiêu
      if (p.target && w.canFuse(u) && (p.target.boss || w.team('enemy').filter(o => distance(o, u) <= 6).length > 1)) w.fuse(u);
      if (p.target) { applyWeapon(u, p); w.aftermath(u, p.target, resolveBattle(u, p.target, w.ground(u), w.ground(p.target), distance(u, p.target), w.rng, skillReady(u) || w.strikes(u).find(a => a.relic) || w.strikes(u).find(a => a.fuse) || w.strikes(u).pop() || w.drill(u) || false)); for (const o of [u, p.target]) if (o.team === 'enemy' && o.hp <= 0) w.bounty(o); }
      else if (u.team === 'enemy') w.brace(u);
      w.sweep();
      const keys = w.units.map(o => w.grid.key(o.x, o.y));
      assert.equal(new Set(keys).size, keys.length);
      w.units.forEach(o => assert.ok(o.hp > 0 && (o.decoy || o.hp <= o.stats.hp) && o.bag.length <= 5, `${o.defId} ${o.hp}`));
    }
    if (!w.outcome()) w.nextPhase();
  }
  return w;
}

/** Mua sắm như một người chơi vừa phải: Thuyết Ấn cho người đủ cấp, thuốc và thay vũ khí sắp hỏng. */
export function shopping(w) {
  const buy = (u, id) => { if (w.state.gold >= ITEMS[id].price && addItem(u, id)) w.state.gold -= ITEMS[id].price; };
  for (const u of w.risers()) w.rise(u);
  for (const u of w.team('player')) {
    u.bag = u.bag.filter(s => s.uses > 3 || itemOf(s).type === 'ITEM');
    if (staffOf(u) === null && u.classId === 'cleric') buy(u, 'heal_staff');
    if (u.level >= 10 && CLASSES[u.classId].promotesTo && !u.bag.some(s => s.id === 'promo_seal')) buy(u, 'promo_seal');
  }
  for (const u of w.team('player')) if (!u.bag.some(s => itemOf(s).use?.heal)) buy(u, 'vulnerary');
  // Còn tiền thì mỗi người nâng một vũ khí, ưu tiên sức mạnh nhân tỉ lệ trúng
  const worth = i => i.might * (i.brave ? 1.7 : 1) * Math.min(100, i.hit + 25) + i.crit * 3;
  for (const u of w.team('player')) {
    const own = Math.max(0, ...weaponsOf(u).map(s => worth(itemOf(s))));
    const best = w.chapter.market.map(id => ({ id, ...ITEMS[id] })).filter(i => canWield(u, i) && i.type !== 'STAFF' && i.uses !== 0 && i.maxUses > 10 && i.price <= Math.min(1500, w.state.gold) && worth(i) > own * 1.15).sort((a, b) => worth(b) - worth(a))[0];
    if (best) buy(u, best.id);
  }
  return w;
}
