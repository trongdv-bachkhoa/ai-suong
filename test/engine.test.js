import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../js/engine.js';
import { LEVEL, TERRAIN } from '../js/data.js';

test('bản đồ hợp lệ và mọi quân đứng ở ô đi được, không trùng nhau', () => {
  for (const row of LEVEL.map) {
    assert.equal(row.length, E.W);
    for (const c of row) assert.ok(TERRAIN[c], c);
  }
  const used = new Set();
  for (const u of [...LEVEL.units, ...LEVEL.waves.flatMap(w => w.units)]) {
    assert.ok(E.terrain(u.x, u.y)[u.move] < 99, u.id);
    assert.ok(!used.has(E.key(u.x, u.y)), u.id);
    used.add(E.key(u.x, u.y));
  }
});

test('di chuyển: không xuống sông, không vượt tầm, không dừng trên quân khác', () => {
  const s = E.newGame(1);
  for (const u of s.units) for (const n of E.reach(s, u).values()) {
    assert.ok(n.cost <= u.mov);
    assert.notEqual(E.terrain(n.x, n.y).name, 'Sông');
    const o = E.unitAt(s, n.x, n.y);
    if (o && o !== u) assert.equal(n.stop, false);
  }
});

test('khắc hệ: kiếm khắc rìu, giáo khắc kiếm', () => {
  const s = E.newGame(1), van = E.byId(s, 'van');
  assert.equal(E.forecast(van, E.byId(s, 'e1')).a.tri, 1);
  assert.equal(E.forecast(van, E.byId(s, 'e2')).a.tri, -1);
});

test('cung không phản đòn khi bị đánh cận chiến', () => {
  const s = E.newGame(1), van = E.byId(s, 'van'), bow = E.byId(s, 'e4');
  assert.equal(E.forecast(van, bow, { x: bow.x - 1, y: bow.y }).d, null);
});

test('hạ tướng thì thắng, mất Lạc Vân thì thua', () => {
  for (const [die, by, want] of [['boss', 'van', 'win'], ['van', 'boss', 'lose']]) {
    const s = E.newGame(3), d = E.byId(s, die), a = E.byId(s, by);
    a.x = d.x - 1; a.y = d.y;
    d.hp = 1; a.skl = 90; a.str = 90;
    E.fight(s, a, d);
    assert.equal(s.status, want);
  }
});

// Cho máy tự đánh cả hai phe để chắc trận nào cũng kết thúc và độ khó vừa phải.
export function autoplay(seed) {
  const s = E.newGame(seed);
  while (s.status === 'play' && s.turn < 60) {
    for (const id of E.team(s, s.phase).map(u => u.id)) {
      const u = E.byId(s, id);
      if (!u || s.status !== 'play') continue;
      if (u.team === 'player') {
        u.ai = 'charge';
        if (u.potions && u.hp < u.maxhp * 0.4) { E.drink(s, u); continue; }
        if (u.healer) {
          let done = false;
          for (const n of E.reach(s, u).values()) {
            const o = n.stop && E.canHeal(s, u, n).find(o => o.hp < o.maxhp * 0.6);
            if (o) { u.x = n.x; u.y = n.y; E.heal(s, u, o); done = true; break; }
          }
          if (done) continue;
        }
      }
      const p = E.aiPlan(s, u);
      u.x = p.node.x; u.y = p.node.y;
      if (p.target) E.fight(s, u, p.target);
      const spots = s.units.map(o => E.key(o.x, o.y));
      assert.equal(new Set(spots).size, spots.length, 'hai quân chung một ô');
    }
    if (s.status === 'play') E.nextPhase(s);
  }
  return s;
}

test('300 trận tự đánh đều có kết quả, tỉ lệ thắng hợp lý', t => {
  let win = 0, turns = 0, left = 0;
  for (let i = 0; i < 300; i++) {
    const s = autoplay(i * 7919);
    assert.notEqual(s.status, 'play');
    if (s.status === 'win') { win++; turns += s.turn; left += E.team(s, 'player').length; }
  }
  t.diagnostic(`thắng ${win}/300, trung bình ${(turns / win).toFixed(1)} lượt, còn ${(left / win).toFixed(1)} quân`);
  assert.ok(win > 90 && win < 290);
});
