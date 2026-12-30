// Tình đồng đội: chữ, điểm thân, sức khi đứng cạnh nhau, đòn đánh đôi, qua màn và lần lưu.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { BONDS, BOND_IDS, BOND_AT, BOND_CAP, BOND_EDGE, BOND_NAMES, bondOf, bondLevel } from '../src/data/bonds.js';
import { UNITS } from '../src/data/units.js';
import { World } from '../src/core/World.js';
import { forecast, resolveBattle } from '../src/core/Combat.js';
import { createUnit } from '../src/core/Unit.js';
import { newClimb, climb } from '../src/core/Tower.js';
import { PALETTES, FX_NAMES } from '../src/core/Fx.js';
import { wrap } from '../src/core/Assets.js';

const { chars } = JSON.parse(fs.readFileSync(new URL('../assets/font/pixelviet.json', import.meta.url)));
/** Đặt hai người sát nhau và sát một tên địch trâu, kéo mọi người khác ra xa. */
const trio = (a, b, pts, seed = 3) => {
  const w = World.create(['young', 'mai', 'mistking'].some(k => [a, b].includes(k)) ? 'chapter29' : 'chapter6', seed), [p, q] = [w.find(a), w.find(b)], foe = createUnit('garm', 'enemy', 1, 0, 14);
  w.state.units.forEach((u, i) => Object.assign(u, { x: 40 + i * 5, y: 40 }));
  Object.assign(p, { x: 1, y: 1, element: null, sect: null, pet: null }); Object.assign(q, { x: 2, y: 1, element: null, sect: null, pet: null });
  Object.assign(foe, { boss: false, element: null }); foe.stats.hp = foe.hp = 300; w.state.units.push(foe); w.state.bonds[bondOf(a, b)] = pts;
  w.grid.at = () => ({ id: 'plain', def: 0, avo: 0, scene: 'x' });
  return { w, p, q, foe };
};
test('đồng đội: 20 cặp, chữ có trong bộ chữ và vừa khung thoại', () => {
  assert.equal(BOND_IDS.length, 20); assert.equal(new Set(BOND_IDS.map(id => [...BONDS[id].pair].sort().join())).size, 20);
  for (const n of BOND_NAMES) for (const c of n) assert.ok(chars.includes(c), c);
  for (const [id, b] of Object.entries(BONDS)) {
    assert.ok(b.pair.every(k => UNITS[k]) && b.talks.length === 3 && b.name.length <= 20 && wrap(b.note, 37).length <= 2, id);
    assert.ok(PALETTES[b.fx[0]] && b.fx[1].length === 2 && b.fx[1].every(n => FX_NAMES.includes(n)), id);
    for (const c of b.name + b.note) assert.ok(chars.includes(c), c);
    for (const [who, t] of b.talks.flat()) { assert.ok(b.pair.includes(who), id); assert.ok(wrap(t, 27).length <= 4, t); for (const c of t) assert.ok(chars.includes(c), `${c} trong ${t}`); }
  }
});
test('đồng đội: đứng cạnh nhau lúc hết lượt thì thân hơn, có trần mỗi màn, lên bậc thì báo', () => {
  const { w } = trio('accor', 'lucas', 0);
  w.endOfTurn(); assert.equal(w.state.bonds.sword, 1); assert.ok(!w.state.close);
  for (let i = 0; i < 20; i++) w.endOfTurn();
  assert.equal(w.state.bonds.sword, BOND_CAP); assert.equal(w.bondLv('sword'), 1); assert.deepEqual(w.state.close, ['sword']); assert.deepEqual(w.untold(), [['sword', 0], ...w.untold().slice(1)]);
  assert.deepEqual([0, 3, 4, 12, 24].map(bondLevel), [0, 0, 1, 2, 3]);
});
test('đồng đội: đứng cạnh thì trúng, né, công, thủ tăng; tách ra thì hết', () => {
  const { w, p, q, foe } = trio('accor', 'lucas', BOND_AT[2]), near = forecast(p, foe, w.ground(p), w.ground(foe), 1);
  assert.equal(w.mateOf(p).mate, q); const e = BOND_EDGE[3];
  q.x = 9; const far = forecast(p, foe, w.ground(p), w.ground(foe), 1);
  assert.equal(near.a.dmg, far.a.dmg + e.dmg); assert.ok(near.a.hit > far.a.hit || far.a.hit === 100); assert.ok(near.d.dmg < far.d.dmg || !far.d.dmg); assert.ok(!w.mateOf(p));
  q.x = 2; q.hp = 0; assert.ok(!w.mateOf(p));
});
test('đồng đội: đánh đôi trừ máu đúng một lần, chỉ từ BẠN BÈ, chỉ khi ta ra đòn', () => {
  for (const id of BOND_IDS) {
    const [a, b] = BONDS[id].pair, { w, p, q, foe } = trio(a, b, BOND_AT[1]), log = resolveBattle(p, foe, w.ground(p), w.ground(foe), 1, () => 0.2);
    assert.ok(log.duo, id); assert.equal(log.duo.mate, q); assert.equal(foe.hp, log.duo.hp); assert.ok(log.duo.dmg >= 4);
    assert.equal(300 - foe.hp, log.strikes.filter(s => s.side === 'a').reduce((n, s) => n + s.dmg, 0) + log.duo.dmg, id); assert.ok(!q.acted, 'người bạn không mất lượt');
    w.aftermath(p, foe, log); assert.equal(w.state.bonds[id], BOND_AT[1] + 2);
  }
  const low = trio('accor', 'lucas', BOND_AT[0]); assert.ok(!resolveBattle(low.p, low.foe, low.w.ground(low.p), low.w.ground(low.foe), 1, () => 0).duo);
  const def = trio('accor', 'lucas', BOND_AT[2]); assert.ok(!resolveBattle(def.foe, def.p, def.w.ground(def.foe), def.w.ground(def.p), 1, () => 0).duo);
  const kill = trio('accor', 'lucas', BOND_AT[2]); kill.foe.hp = 1; assert.ok(!resolveBattle(kill.p, kill.foe, kill.w.ground(kill.p), kill.w.ground(kill.foe), 1, () => 0.2).duo);
});
test('đồng đội: điểm thân theo sang màn sau, tháp và ván lưu cũ', () => {
  let w = World.create('chapter1', 1); assert.ok(BOND_IDS.every(id => w.state.bonds[id] === 0));
  w.state.bonds.sword = 13; w.state.told = { sword: 1 }; w.state.grown = 'sword'; w.state.warmed = { sword: 8 };
  const n = w.next(); assert.equal(n.state.bonds.sword, 13); assert.equal(n.state.told.sword, 1); assert.equal(n.state.closer, 'sword'); assert.ok(!n.state.warmed);
  assert.equal(n.restart().state.bonds.sword, 13); assert.deepEqual(n.untold()[0], n.find('lucas') ? ['sword', 1] : n.untold()[0]);
  const old = JSON.parse(JSON.stringify(World.create('chapter8', 1).snapshot())); delete old.bonds; w = new World(old); assert.equal(w.state.bonds.star, 14); assert.equal(w.bondLv('star'), 2);
  const t = newClimb(4); assert.equal(t.state.bonds.star, BOND_AT[0]); t.state.bonds.star = 20; assert.equal(climb(t, 'blade').state.bonds.star, 20);
});
test('đồng đội: cặp có người Phần 2 chỉ hiện khi đã gặp, ván lưu cũ được tính đủ màn đã đi cùng', () => {
  const early = World.create('chapter21', 1), late = World.create('chapter25', 1), known = w => BOND_IDS.filter(id => w.knows(id)).length;
  assert.equal(known(early), 12); assert.equal(known(late), 17); assert.equal(known(World.create('chapter30', 1)), 20);
  assert.equal(known(World.create('chapter30', 1, { story: { varkas: 'banish' } })), 17);
  const s = JSON.parse(JSON.stringify(late.snapshot())); for (const id of BOND_IDS) if (BONDS[id].since) delete s.bonds[id];
  s.bonds.sword = 7; const w = new World(s); assert.equal(w.state.bonds.sword, 7); assert.equal(w.state.bonds.mirror, 6); assert.equal(w.state.bonds.sunrise, 4); assert.equal(w.state.bonds.amends, 0);
});
