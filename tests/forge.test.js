// Lò rèn: giá, chỉ số, linh, truyền qua thời đại, màn sau và lần lưu.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { RUNES, RUNE_IDS, forged, nextForge, canForge } from '../src/data/forge.js';
import { ITEMS } from '../src/data/weapons.js';
import { World } from '../src/core/World.js';
import { strikeStats, resolveBattle } from '../src/core/Combat.js';
import { createUnit, itemOf, newItem, reforge, wear, weaponsOf } from '../src/core/Unit.js';
import { TERRAIN } from '../src/data/terrain.js';
import { wrap } from '../src/core/Assets.js';

const { chars } = JSON.parse(fs.readFileSync(new URL('../assets/font/pixelviet.json', import.meta.url)));
const G = TERRAIN['.'], arm = (id, lv, rune) => ({ ...newItem(id), lv, rune }), hold = (id, lv, rune) => { const u = createUnit('accor', 'player', 0, 0, 10); u.element = null; u.sect = null; u.bag = [arm(id, lv, rune)]; return u; };
test('lò rèn: chữ có trong bộ chữ và vừa khung', () => {
  for (const r of Object.values(RUNES)) { for (const c of r.name + r.note) assert.ok(chars.includes(c), c); assert.ok(wrap(r.note, 37).length <= 2, r.note); }
});
test('lò rèn: lên bậc rồi mới gọi linh, trừ đúng thép và vàng', () => {
  const w = World.create('chapter4', 1), s = w.find('accor').bag.find(canForge), base = ITEMS[s.id]; w.state.gold = 99999; w.state.ore = 10; s.uses = 3;
  assert.equal(w.forge({ id: 'vulnerary', uses: 1 }), 'max');
  for (let i = 1; i <= 3; i++) { assert.equal(w.forge(s), 'ok'); assert.equal(s.lv, i); assert.equal(s.uses, base.maxUses); assert.ok(itemOf(s).might > base.might && itemOf(s).hit === base.hit + i * 5); }
  assert.equal(w.state.ore, 4); assert.equal(w.forge(s), 'max'); assert.equal(w.forge(s, 'storm'), 'ok'); assert.equal(w.state.ore, 0); assert.equal(itemOf(s).crit, base.crit + 20);
  assert.equal(w.forge(s, 'blaze'), 'poor'); assert.equal(nextForge(s).kind, 'swap'); assert.equal(itemOf(s), itemOf({ ...s }));
  assert.ok(!wear(w.find('accor'), s)); assert.equal(s.uses, base.maxUses); assert.equal(ITEMS[s.id], base);
  const back = new World(JSON.parse(JSON.stringify(w.snapshot()))); assert.equal(itemOf(back.find('accor').bag.find(b => b.lv)), itemOf(s));
  assert.ok(!canForge({ id: 'long_bolt' }));
});
test('lò rèn: sáu linh đều có tác dụng', () => {
  const foe = () => { const d = createUnit('garm', 'enemy', 1, 0, 14); d.boss = false; d.stats.hp = d.hp = 200; d.element = null; return d; }, plain = strikeStats(hold('iron_sword', 3), foe(), G), st = r => strikeStats(hold('iron_sword', 3, r), foe(), G);
  assert.equal(st('blaze').dmg, plain.dmg + 4); assert.ok(st('storm').crit > plain.crit); assert.ok(st('stone').dmg > plain.dmg); assert.equal(forged(arm('iron_sword', 3, 'gale')).maxRange, 2);
  let d = foe(); resolveBattle(hold('iron_sword', 3, 'frost'), d, G, G, 1, () => 0); assert.ok(d.chill || d.frozen);
  const a = hold('iron_sword', 3, 'blood'); a.hp = 5; d = foe(); d.bag = []; const log = resolveBattle(a, d, G, G, 1, () => 0.5); assert.ok(log.strikes.some(s => s.drain) && a.hp > 5);
});
test('lò rèn: sang thời đại mới vũ khí vẫn giữ bậc và linh, thắng màn có thép sao', () => {
  const w = World.create('chapter5', 2); w.state.ore = 1;
  for (const u of w.team('player')) for (const s of weaponsOf(u)) { s.lv = 3; s.rune = RUNE_IDS[u.level % 6]; }
  const n = w.next(); assert.equal(n.state.ore, 4); assert.equal(n.chapter.era, 2);
  for (const u of n.team('player')) assert.ok(weaponsOf(u).slice(0, 1).every(s => s.lv === 3 && s.rune), u.defId);
  assert.equal(n.restart().state.ore, 4); assert.equal(World.create('chapter8', 1).state.ore, 21); assert.equal(World.create('gate2', 1).state.ore, 0);
  const u = createUnit('accor', 'player', 0, 0, 14); u.bag = [arm('pike', 2)]; reforge(u, 2); assert.ok(u.bag.some(s => s.id === 'pike' && s.lv === 2));
});
