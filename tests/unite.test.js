// Tổng lực: góp thanh, đòn chung của từng thời đại, chữ và hình.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { UNIONS, FORCE_MAX, BOSS_CAP } from '../src/data/unions.js';
import { World } from '../src/core/World.js';
import { charge, uniteHurt } from '../src/core/Unite.js';
import { wrap } from '../src/core/Assets.js';

const { chars } = JSON.parse(fs.readFileSync(new URL('../assets/font/pixelviet.json', import.meta.url)));
const full = id => { const w = World.create(id, 4); charge(w, 999); return w; };
const AT = { 1: 'chapter2', 2: 'chapter6', 3: 'chapter10', 4: 'chapter14', 5: 'chapter18' };
test('tổng lực: chữ vừa khung và có trong phông', () => {
  for (const u of Object.values(UNIONS)) {
    assert.ok(u.name.length <= 18, u.name); assert.ok(u.note.length <= 38, u.note); assert.ok(wrap(`"${u.cry}"`, 36).length <= 3);
    for (const c of u.name + u.cry + u.note) assert.ok(chars.includes(c), c);
  }
});
test('tổng lực: đầy thanh mới tung được, một lần mỗi trận, chỉ ở lượt ta', () => {
  const w = World.create('chapter2', 4);
  assert.ok(!w.canUnite()); charge(w, FORCE_MAX - 1); assert.ok(!w.canUnite()); charge(w, 5); assert.equal(w.state.force, FORCE_MAX); assert.ok(w.canUnite());
  w.state.phase = 'enemy'; assert.ok(!w.canUnite()); w.state.phase = 'player';
  const again = new World(JSON.parse(JSON.stringify(w.snapshot()))); assert.ok(again.canUnite());
  w.unite(); assert.ok(!w.canUnite()); charge(w, 500); assert.equal(w.state.force, 0); assert.ok(!w.canUnite());
  assert.ok(!World.create('chapter3', 4).state.united);
});
test('tổng lực: mỗi thời đại một tác dụng, trúng mọi địch, trùm không gục', () => {
  for (const [era, id] of Object.entries(AT)) {
    const w = full(id), art = UNIONS[era], foes = w.team('enemy'), us = w.team('player');
    foes.forEach(o => { if (o.boss) o.hp = 1; });
    us.forEach(u => { u.hp = 5; u.acted = true; });
    const weak = foes.find(o => !o.boss), gold = w.state.gold; weak.hp = 1;
    const others = foes.filter(o => o !== weak && !o.boss), want = others.map(o => Math.max(0, o.hp - uniteHurt(w, o))), r = w.unite();
    assert.equal(r.art, art); assert.deepEqual(others.map(o => o.hp).map(n => Math.max(0, n)), want, id);
    assert.ok(!w.units.includes(weak) && r.fell >= 1 && w.state.gold > gold, id);
    for (const b of foes.filter(o => o.boss)) assert.equal(b.hp, 1);
    const left = w.team('enemy').filter(o => !o.boss && r.hits.some(h => h.unit === o));
    if (art.heal) assert.ok(us.every(u => u.hp > 5)); else assert.ok(us.every(u => u.hp === 5));
    if (art.chill) assert.ok(left.every(o => o.chill)); if (art.freeze) assert.ok(left.every(o => o.frozen));
    assert.equal(us.filter(u => !u.guest).every(u => !u.acted), !!art.again, id);
  }
});
test('tổng lực: khổng lồ mất có chừng, không vượt qua vạch pha hai', () => {
  const w = full('titan2'), core = w.find('titan2'); core.hp = core.floor + 2; w.unite();
  assert.equal(core.hp, core.floor);
  const v = full('titan2'); assert.ok(v.team('enemy').filter(o => o.titan).every(o => uniteHurt(v, o) <= Math.round(o.stats.hp * BOSS_CAP)));
});
