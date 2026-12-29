// Tháp vô tận: tầng dựng đúng, phúc lành đúng, leo được, không đụng ván truyện.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { floorStage, isBossFloor, eraOf } from '../src/data/maps/tower.js';
import { BLESSINGS } from '../src/data/blessings.js';
import { newClimb, offers, climb } from '../src/core/Tower.js';
import { World } from '../src/core/World.js';
import { Save } from '../src/core/Save.js';
import { Grid } from '../src/core/Grid.js';
import { UNITS } from '../src/data/units.js';
import { perk, createUnit } from '../src/core/Unit.js';
import { wrap } from '../src/core/Assets.js';
import { autoplay } from './bot.js';

const { chars } = JSON.parse(fs.readFileSync(new URL('../assets/font/pixelviet.json', import.meta.url))), { sprites } = JSON.parse(fs.readFileSync(new URL('../assets/manifest.json', import.meta.url)));
test('tháp: tầng nào cũng có đường tới mọi quân địch, trùm cứ ba tầng', () => {
  for (let seed = 1; seed < 9; seed++) for (let n = 1; n <= 36; n++) {
    const c = floorStage(n, seed * 7717), g = new Grid(c.grid), all = [...c.players, ...c.enemies], tag = `tầng ${n} hạt ${seed}`;
    assert.equal(new Set(all.map(p => `${p.x},${p.y}`)).size, all.length, `${tag}: trùng chỗ`);
    const way = g.reach(createUnit('accor', 'player', c.players[0].x, c.players[0].y), [], 999);
    for (const p of all) assert.ok(way.has(g.key(p.x, p.y)), `${tag}: ${p.unit} kẹt`);
    assert.equal(c.players.length, 7); assert.ok(c.enemies.length >= 4 && c.enemies.length <= 13, `${tag}: ${c.enemies.length} địch`);
    assert.equal(c.enemies.filter(p => UNITS[p.unit].boss).length, isBossFloor(n) ? 1 : 0, tag);
    if (n % 3 === 2) assert.notDeepEqual(c.grid, floorStage(n - 1, seed * 7717).grid, `${tag}: lặp sân`);
  }
  assert.deepEqual([1, 3, 4, 13, 15, 16].map(eraOf), [1, 1, 2, 5, 5, 1]);
});
test('tháp: phúc lành, chữ và hình', () => {
  for (const b of Object.values(BLESSINGS)) { assert.ok(sprites[b.icon], b.icon); assert.ok(b.note.length <= 32, b.note); assert.ok(b.name.length <= 17); for (const c of b.name + b.note) assert.ok(chars.includes(c), c); }
  const c = floorStage(1, 1); for (const [, t] of c.talk.intro) { for (const ch of t) assert.ok(chars.includes(ch), ch); assert.ok(wrap(t, 37).length <= 4); }
});
test('tháp: lên tầng giữ cấp, hồi máu, cộng phúc lành; trùm gọi người ngã về', () => {
  let w = newClimb(5); assert.equal(w.team('player').length, 7); assert.ok(w.team('player').every(u => u.divine && u.pet));
  assert.equal(offers(w).length, 3); assert.deepEqual(offers(w), offers(new World(JSON.parse(JSON.stringify(w.snapshot())))));
  const base = perk(w.find('dean'), 'dmg'); w.find('boren').hp = 0; w.sweep(); w.find('dean').hp = 1;
  assert.ok(offers(w).includes('recall'));
  let n = climb(w, 'blade'); assert.equal(n.state.tower.floor, 2); assert.equal(perk(n.find('dean'), 'dmg'), base + 2); assert.ok(!n.find('boren')); assert.equal(n.find('dean').hp, n.find('dean').stats.hp);
  n = climb(n, 'blade'); assert.equal(perk(n.find('dean'), 'dmg'), base + 4);
  assert.ok(climb(w, 'recall').find('boren'));
  n.find('sisa').hp = 0; n.sweep(); n = climb(n, 'heart'); assert.ok(n.find('sisa')); assert.equal(n.chapter.era, 2); assert.ok(n.team('player').every(u => u.era === 2 && u.rise === 2));
});
test('tháp: máy tự chơi leo được vài tầng nhưng không leo mãi, ván truyện còn nguyên', () => {
  const top = []; Save.write(World.create('chapter4', 9).state); const main = JSON.stringify(Save.read());
  for (let i = 0; i < 8; i++) { let w = newClimb(i * 7919 + 3); for (;;) { autoplay(w); if (w.outcome() !== 'win' || w.state.tower.floor > 45) break; Save.writeTower({ run: w.snapshot() }); w = climb(new World(Save.readTower().run), offers(w)[0]); } top.push(w.state.tower.floor); }
  top.sort((a, b) => a - b); assert.ok(top[4] >= 3 && top[7] <= 45, top.join()); assert.equal(JSON.stringify(Save.read()), main);
});
