// Trang bị: cộng đúng, bộ đủ món mở sức riêng, rương không mất đồ, rơi đồ, tự mặc, giữ qua màn.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GEARS, GEAR_IDS, GEAR_SLOTS, SETS, SHOP_GEAR, PLAIN_PAL, GEAR_TEXT, GEAR_WORTH, fullSet } from '../src/data/gear.js';
import { putOn, buyGear, dressUp, dropOf, gain, stockOf } from '../src/core/Gear.js';
import { World } from '../src/core/World.js';
import { perk, movOf } from '../src/core/Unit.js';
import { resolveBattle } from '../src/core/Combat.js';
import { depart, comeHome } from '../src/core/Titan.js';
import { TITAN_IDS } from '../src/data/titans.js';
import { wrap } from '../src/core/Assets.js';

const { chars } = JSON.parse(fs.readFileSync(new URL('../assets/font/pixelviet.json', import.meta.url)));
const camp = id => { const w = World.create(id, 5); w.state.camp = 'set'; return w; };
const dress = (w, u, set) => GEAR_SLOTS.forEach(s => { gain(w, `${set}_${s}`); assert.ok(putOn(w, u, s, `${set}_${s}`)); });
const count = w => { const n = { ...(w.state.vault || {}) }; for (const u of w.units) for (const id of Object.values(u.gear || {})) n[id] = (n[id] || 0) + 1; return n; };

test('trang bị: dữ liệu, chữ, đủ ba món mỗi bộ', () => {
  for (const [id, g] of Object.entries(GEARS)) {
    assert.ok(GEAR_SLOTS.includes(g.slot) && g.name.length <= 14, id); assert.ok(g.set ? SETS[g.set] : PLAIN_PAL[id] && g.price, id);
    for (const k in g.p) assert.ok(GEAR_TEXT[k] && GEAR_WORTH[k], k);
    for (const c of g.name) assert.ok(chars.includes(c), c);
  }
  assert.deepEqual(Object.keys(SETS), TITAN_IDS);
  for (const [id, s] of Object.entries(SETS)) { for (const slot of GEAR_SLOTS) assert.equal(GEARS[`${id}_${slot}`].set, id); assert.ok(wrap(s.note, 37).length <= 2 && s.name.length <= 15, s.note); for (const c of s.name + s.note) assert.ok(chars.includes(c), c); }
  assert.equal(SHOP_GEAR.length, 6);
});
test('trang bị: mặc thì cộng, tháo thì hết, đồ không mất cũng không nhân đôi', () => {
  const w = camp('chapter4'), u = w.find('accor'), v = w.find('dean'), base = perk(u, 'wall');
  assert.ok(!putOn(w, u, 'armor', 'titan1_armor')); gain(w, 'titan1_armor'); assert.ok(!putOn(w, u, 'ring', 'titan1_armor'));
  assert.ok(putOn(w, u, 'armor', 'titan1_armor')); assert.equal(perk(u, 'wall'), base + 2); assert.equal(stockOf(w, 'titan1_armor'), 0); assert.ok(!putOn(w, v, 'armor', 'titan1_armor'));
  w.state.gold = 1500; assert.ok(buyGear(w, 'chain_armor')); assert.ok(!buyGear(w, 'chain_armor')); assert.equal(w.state.gold, 0);
  putOn(w, u, 'armor', 'chain_armor'); assert.equal(perk(u, 'wall'), base + 1); assert.deepEqual(count(w), { titan1_armor: 1, chain_armor: 1 });
  putOn(w, u, 'armor', null); assert.equal(perk(u, 'wall'), base); assert.deepEqual(count(w), { titan1_armor: 1, chain_armor: 1 });
});
test('bộ đồ: hai món, ba món, và sức riêng từng bộ', () => {
  const w = camp('chapter18'), u = w.find('dean'), b = k => perk(u, k), crit = b('crit'), dmg = b('dmg'), mov = movOf(u);
  dress(w, u, 'titan3'); assert.equal(b('dmg'), dmg + 5); assert.equal(b('crit'), crit + 11); assert.equal(fullSet(u), SETS.titan3);
  u.rage = 0; w.outfit(); assert.ok(u.rage >= 50);
  dress(w, u, 'titan4'); assert.equal(movOf(u), mov + 1); assert.equal(stockOf(w, 'titan3_ring'), 1);
  dress(w, u, 'titan1');
  const foe = w.team('enemy').find(o => o.bag.length); Object.assign(foe, { stats: { ...foe.stats, atk: 200, skl: 200, spd: 0 } });
  const g = w.ground(u); u.hp = 3; u.pet = undefined;
  const log = resolveBattle(foe, u, g, g, 1, () => 0), blows = log.strikes.filter(s => s.side === 'a');
  assert.equal(blows[0].reborn, 'gear'); assert.equal(blows[0].hp, 1, 'giáp đá đỡ một lần');
  assert.ok(blows.slice(1).every(s => !s.reborn)); u.hp = 3; assert.ok(!resolveBattle(foe, u, g, g, 1, () => 0).strikes.some(s => s.reborn)); assert.equal(u.hp, 0);
});
test('khổng lồ rơi đồ: ba lần đủ bộ, qua màn vẫn còn, tự mặc biết ghép bộ', () => {
  let w = camp('chapter4'); const got = [];
  for (let i = 0; i < 3; i++) { const r = comeHome(depart(w, 'titan1', World), true, World); w = r.world; got.push(r.prize.gear); }
  assert.deepEqual([...got].sort(), GEAR_SLOTS.map(s => `titan1_${s}`).sort()); assert.ok(w.state.fresh_gear.length === 3);
  const u = w.find('boren') || w.find('accor'); assert.ok(dressUp(w, u)); assert.equal(fullSet(u), SETS.titan1); assert.ok(!dressUp(w, u));
  assert.equal(dropOf(w, 'titan1'), 'titan1_helm');
  const next = w.next(), again = new World(JSON.parse(JSON.stringify(next.snapshot())));
  assert.equal(fullSet(again.find(u.defId)), SETS.titan1); assert.equal(stockOf(again, 'titan1_helm'), 1);
  assert.equal(fullSet(depart(again, 'titan1', World).find(u.defId)), SETS.titan1);
});
