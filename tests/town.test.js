// Kinh thành: giá, tầng theo thời đại, tác dụng khi vào trận và sau khi thắng.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { TOWN, TOWN_IDS, TOWN_COST, TOWN_NAMES, townVal } from '../src/data/town.js';
import { World } from '../src/core/World.js';
import { perk } from '../src/core/Unit.js';
import { wrap } from '../src/core/Assets.js';

const { chars } = JSON.parse(fs.readFileSync(new URL('../assets/font/pixelviet.json', import.meta.url))), { sprites } = JSON.parse(fs.readFileSync(new URL('../assets/manifest.json', import.meta.url)));
test('kinh thành: chữ vừa khung, hình có thật', () => {
  for (const [id, t] of Object.entries(TOWN)) {
    assert.ok(sprites[t.icon], t.icon); assert.equal(t.v.length, 3); assert.equal(t.say.length, 3);
    for (const v of t.v) assert.ok(wrap(t.note.replaceAll('%n', v), 37).length <= 2, id); for (const s of t.say) assert.ok(wrap(`"${s}"`, 37).length <= 3, s);
    for (const c of t.name + t.note + t.say.join('') + TOWN_NAMES.join('')) assert.ok(chars.includes(c), `thiếu "${c}"`);
  }
});
test('kinh thành: xây tốn vàng, tầng 3 đợi thời sau, giữ qua các màn', () => {
  assert.ok(!World.create('chapter5', 1).hasTown() && !World.create('gate2', 1).hasTown());
  let w = World.create('chapter6', 1); assert.ok(w.hasTown());
  w.state.gold = TOWN_COST[0] + TOWN_COST[1] - 1; assert.equal(w.build('forge'), 'ok'); assert.equal(w.build('forge'), 'poor'); w.state.gold = 99999;
  for (const id of TOWN_IDS) while (w.build(id) === 'ok'); assert.equal(w.build('wall'), 'era'); assert.ok(TOWN_IDS.every(id => w.state.town[id] === 2));
  const u = w.find('dean'), dmg = perk(u, 'dmg'), gold = w.state.gold, pet = w.pets()[0].pet.exp, lore = u.lore[u.sect];
  w.march(); assert.equal(perk(u, 'dmg'), dmg + 2); assert.ok(u.rage >= 40); assert.equal(townVal(w.state.town, 'stable'), 30);
  assert.ok(!w.restart().find('dean').edge);
  const n = w.next(); assert.equal(n.state.gold, gold + 1200); assert.deepEqual(n.state.town, w.state.town); assert.ok(!n.find('dean').edge); assert.ok(n.find('dean').lore[u.sect] >= lore + 3); assert.ok(n.pets()[0].pet.exp >= pet + 2);
  w = World.create('chapter10', 1); w.state.gold = 99999; while (w.build('wall') === 'ok'); assert.equal(w.state.town.wall, 3); assert.equal(w.build('wall'), 'max');
});
