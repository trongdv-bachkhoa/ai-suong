// Accor cưỡi rồng thần: lên xuống, bay, phun lửa một hàng ô.
import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../src/core/World.js';
import { classOf, movOf, weaponsOf, titleOf, settle, equip, itemOf } from '../src/core/Unit.js';
import { artOf } from '../src/data/arts.js';
import { DIVINE, beastOf } from '../src/data/divine.js';
import { TERRAIN } from '../src/data/terrain.js';
import { distance } from '../src/core/Grid.js';

const start = (n = 'chapter7') => { const w = World.create(n, 3), u = w.find('accor'); return { w, u }; };
const line = (w, u, n) => {   // dọn sân: Accor và n địch đứng thẳng hàng trên đất trống
  const { grid } = w, foes = w.team('enemy').filter(o => !o.boss && !o.size), clear = (x, y) => Number.isFinite(grid.at(x, y)?.cost.foot);
  w.units.filter(o => o !== u && !foes.slice(0, n).includes(o)).forEach(o => { if (o.team === 'enemy' && !o.boss) o.hp = 0; });
  for (let y = 0; y < grid.h; y++) for (let x = 0; x + 5 < grid.w; x++) if ([0, 1, 2, 3, 4, 5].every(i => clear(x + i, y) && (!w.unitAt(x + i, y) || foes.includes(w.unitAt(x + i, y)) || w.unitAt(x + i, y) === u))) {
    u.x = x; u.y = y;
    foes.slice(0, n).forEach((o, i) => { o.x = x + 1 + i; o.y = y; });
    return foes.slice(0, n);
  }
  throw new Error('không có hàng trống');
};

test('ai có thần thú thì cưỡi được, từ lúc nó quy phục, lên xuống không mất lượt', () => {
  const first = World.create('chapter1', 3); assert.ok(!first.canRide(first.find('accor')));
  const { w, u } = start(); assert.ok(w.canRide(u));
  for (const o of w.team('player')) if (o !== u) assert.equal(w.canRide(o), !!beastOf(o), o.defId);
  const mov = movOf({ ...u, bag: [] });
  assert.ok(w.ride(u) && u.ride && !u.acted); assert.equal(classOf(u).move, 'fly'); assert.equal(movOf(u), mov + 2); assert.equal(titleOf(u), 'LONG KỴ VƯƠNG');
  assert.ok(w.ride(u) && !u.ride); assert.equal(movOf({ ...u, bag: [] }), mov);
  u.fused = 2; assert.ok(!w.canRide(u));
});
test('bay qua chỗ người đi bộ không qua được, và phải có đất mới xuống', () => {
  let seen = 0;
  for (const n of ['chapter2', 'chapter7', 'chapter8', 'chapter9', 'chapter14']) {
    const { w, u } = start(n), { grid } = w; w.ride(u);
    const wet = [...grid.reach(u, w.units, 40).values()].find(p => p.stop && !Number.isFinite(grid.at(p.x, p.y).cost.foot) && !Number.isFinite(grid.at(p.x, p.y).cost.horse));
    if (!wet) continue;
    seen++; const from = { x: u.x, y: u.y };
    Object.assign(u, { x: wet.x, y: wet.y }); assert.ok(!w.canLand(u) && !w.ride(u) && u.ride); u.rage = 100; assert.ok(!w.canFuse(u));
    Object.assign(u, from); assert.ok(w.canFuse(u)); w.fuse(u); assert.ok(!u.ride && u.fused);
  }
  assert.ok(seen > 1);
});
test('cưỡi rồng cầm được mọi vũ khí, trong khi ngựa chỉ cho thương', () => {
  const { w, u } = start(); w.ride(u);
  for (const s of [...weaponsOf(u)]) { equip(u, u.bag.indexOf(s)); assert.equal(classOf(u).move, 'fly', itemOf(s).name); assert.equal(classOf(u).mov, 2); }
  assert.ok(weaponsOf(u).length > 1);
});
test('phun lửa: trúng mọi địch trên hàng, để lại lửa, nghỉ đủ lượt mới phun lại', () => {
  const { w, u } = start(), foes = line(w, u, 3), id = 'ride:accor';
  assert.equal(w.left(u, id), 0); w.ride(u); assert.equal(w.left(u, id), 1); assert.ok(w.actsOf(u).includes(id));
  const hp = foes.map(o => o.hp), r = w.act(u, id, foes[2]);
  assert.equal(r.flame.length, artOf(id).line); foes.forEach((o, i) => assert.ok(o.hp < hp[i] && o.hp > 0)); assert.ok(u.acted);
  assert.ok(Object.keys(w.state.fires).length >= 3);
  assert.equal(w.left(u, id), 0);
  let turns = 0; while (!w.left(u, id)) { w.nextPhase(); w.nextPhase(); turns++; assert.ok(turns < 9); }
  assert.equal(turns, artOf(id).rest);
});
test('địch lệch hàng hoặc ngoài bốn ô thì không nhắm được', () => {
  const { w, u } = start(), [a] = line(w, u, 1); w.ride(u);
  a.x = u.x + 5; assert.ok(!w.actTargets(u, 'ride:accor').includes(a));
  a.x = u.x + 1; a.y = u.y + (u.y ? -1 : 1); assert.equal(distance(a, u), 2); assert.ok(!w.actTargets(u, 'ride:accor').includes(a));
});
test('hết màn thì xuống rồng, sức phun hồi lại', () => { const { w, u } = start(); w.ride(u); u.breath = 2; settle(u); assert.ok(!u.ride && !u.breath); });

const rider = (id, n = 'chapter30') => { const w = World.create(n, 3), u = w.units.find(o => o.defId === id) || Object.assign(w.team('player')[1], { defId: id }); u.divine = u.divine || true; if (!u.ride) w.ride(u); return { w, u }; };
test('mỗi thần thú một kiểu cưỡi và một chiêu, chữ vừa khung', () => {
  const names = new Set();
  for (const [id, d] of Object.entries(DIVINE)) {
    const r = d.ride; assert.ok(r, id); names.add(r.name);
    assert.ok(`CƯỠI ${r.mount}`.length <= 12 && r.style.length <= 24 && r.look.length <= 24 && r.title.length <= 15 && r.name.length <= 14, id);
    assert.ok([r.how + ' Không mất lượt.', r.note].every(t => t.length <= 130), id);
    for (const t of Object.values(TERRAIN)) assert.ok(r.move in t.cost, r.move);
    const { u } = rider(id); assert.equal(classOf(u).move, r.move); assert.equal(titleOf(u), r.title);
    assert.ok(r.move === 'fly' || r.p.dodge < 0, `${id}: thú chạy đất phải trả giá bằng né`);
  }
  assert.equal(names.size, Object.keys(DIVINE).length);
});
test('kiểu đi: hổ nhảy núi, kỳ lân và rùa qua sông, voi trèo đá, không ai xuyên tường', () => {
  const ok = (m, id) => Number.isFinite(Object.values(TERRAIN).find(t => t.id === id).cost[m]);
  assert.ok(ok('leap', 'mountain') && !ok('leap', 'river') && ok('cloud', 'river') && !ok('cloud', 'mountain') && ok('swim', 'lava') && ok('tread', 'rock') && !ok('tread', 'mountain'));
  for (const m of ['cloud', 'leap', 'swim', 'tread']) for (const id of ['wall', 'building', 'cryptwall', 'lock', 'bulkhead', 'barrel', 'mast']) assert.ok(!ok(m, id), `${m} ${id}`);
});
test('bạch xà luồn qua địch nhưng không dừng chung ô', () => {
  const { w, u } = start('chapter7'), s = w.find('silke'), foes = line(w, s, 1); w.ride(s);
  const g = w.grid, walk = () => g.reach(s, w.units).get(g.key(foes[0].x, foes[0].y));
  assert.equal(walk()?.stop, false); w.ride(s); assert.equal(walk(), undefined); assert.ok(u);
});
test('chiêu khi cưỡi của cả chín con: có tác dụng, nghỉ đủ ba lượt', () => {
  for (const id of Object.keys(DIVINE)) {
    const { w, u } = rider(id), art = artOf(`ride:${id}`), [foe] = line(w, u, 1), mate = w.team('player').find(o => o !== u);
    if (mate) { mate.hp = 5; mate.x = u.x; mate.y = u.y + 1 < w.grid.h ? u.y + 1 : u.y - 1; }
    const before = JSON.stringify([foe, mate]);
    assert.ok(w.actsOf(u).includes(art.id), id);
    const r = w.act(u, art.id, art.aim ? foe : null);
    assert.ok(r.n > 0 && JSON.stringify([foe, mate]) !== before, id); assert.equal(w.left(u, art.id), 0); assert.equal(u.breath, 3);
    assert.equal(!!Object.keys(w.state.fires || {}).length, id === 'accor' && !!r.flame, id);
  }
});
