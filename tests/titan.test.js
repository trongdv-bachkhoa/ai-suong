// Trùm khổng lồ: tay che lõi, gãy tay, mọc lại, ô đỏ, độ khó, đường đi về trại.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { HUNTS } from '../src/data/maps/hunts.js';
import { TITANS, TITAN_IDS, TITAN_UNITS, TITAN_ITEMS, SHIELD } from '../src/data/titans.js';
import { World } from '../src/core/World.js';
import { Grid } from '../src/core/Grid.js';
import { createUnit } from '../src/core/Unit.js';
import { partsOf, inQuake, preyOf, depart, comeHome, breakArms, PATTERNS } from '../src/core/Titan.js';
import { wrap } from '../src/core/Assets.js';
import { forecast } from '../src/core/Combat.js';
import { autoplay } from './bot.js';

const { chars } = JSON.parse(fs.readFileSync(new URL('../assets/font/pixelviet.json', import.meta.url)));
const camp = id => { const w = World.create(id, 5); w.state.camp = 'set'; return w; };

test('khổng lồ: chữ, hình, sân', () => {
  assert.deepEqual(TITAN_IDS.map(id => TITANS[id].era), [1, 2, 3, 4, 5]);
  for (const id of TITAN_IDS) {
    const t = TITANS[id], c = HUNTS[id];
    assert.ok(fs.existsSync(new URL(`../assets/era/${id}.png`, import.meta.url)));
    assert.ok(t.name.length <= 15); assert.ok(t.title.length <= 20);
    for (const [, line] of [...t.intro, ...t.win]) { assert.ok(line.length <= 200); assert.ok(wrap(line, 37).length <= 6); }
    for (const s of [t.name, t.title, ...Object.values(t.moves).map(m => m[1]), ...[...t.intro, ...t.win].map(l => l[1])]) for (const ch of s) assert.ok(chars.includes(ch), ch);
    for (const [kind] of Object.values(t.moves)) assert.ok(PATTERNS[kind], kind);
    assert.ok(c.grid.length === 18 && c.grid.every(r => r.length === 15), id);
    const g = new Grid(c.grid), way = g.reach(createUnit('accor', 'player', 7, 15), [], 999);
    for (const p of [...c.players, ...c.enemies.filter(e => !TITAN_UNITS[e.unit])]) assert.ok(way.has(g.key(p.x, p.y)), `${id}: ${p.unit} kẹt`);
    for (const x of [2, 6, 11]) assert.ok(way.has(g.key(x, 7)), `${id}: không tới được chân nó`);
  }
  for (const i of Object.values(TITAN_ITEMS)) assert.ok(i.name.length <= 13);
});
test('khổng lồ: còn tay thì lõi được che, gãy hết thì choáng và lộ lõi, nửa máu thì tay mọc lại', () => {
  const w = World.create('titan1', 3), { core, arms } = partsOf(w), accor = w.find('accor');
  assert.equal(arms.length, 2); assert.equal(core.shield, SHIELD[2]);
  Object.assign(accor, { x: 7, y: 7 });
  const dmg = () => forecast(accor, core, w.ground(accor), w.ground(core), 1).a.dmg, shut = dmg();
  arms[0].hp = 0; w.sweep(); breakArms(w);
  assert.equal(core.shield, SHIELD[1]); assert.equal(core.look, 'titan1');
  arms[1].hp = 0; w.sweep(); breakArms(w);
  assert.equal(core.shield, undefined); assert.ok(core.frozen); assert.equal(core.look, 'titan1x');
  assert.ok(dmg() > shut * 1.8, `${shut} > ${dmg()}`);
  assert.deepEqual(w.news.map(n => n.kind), ['break', 'break', 'open']);
  core.hp = core.floor;
  for (let i = 0; i < 2 && !w.state.regrown; i++) w.nextPhase();
  assert.ok(w.state.regrown); assert.equal(core.floor, undefined); assert.equal(partsOf(w).arms.length, 2); assert.equal(core.shield, SHIELD[2]);
  assert.equal(w.outcome(), null);
  core.hp = 0; w.sweep(); assert.equal(w.outcome(), 'win');
});
test('khổng lồ: ô đỏ báo trước, đứng trong thì đau mà không ngã, bước ra thì thoát', () => {
  for (const id of TITAN_IDS) {
    const w = World.create(id, 9);
    w.nextPhase(); w.nextPhase();
    assert.ok(w.state.quake.length, id);
    const cells = w.state.quake[0].cells; assert.ok(cells.length >= 4, id);
    const [a, b] = w.team('player'), free = cells.find(([x, y]) => !w.unitAt(x, y) || w.unitAt(x, y) === a);
    [a.x, a.y] = free; a.hp = 2;
    for (let y = 17; y > 6; y--) for (let x = 0; x < 15; x++) if (!inQuake(w, x, y) && !w.unitAt(x, y)) { b.x = x; b.y = y; }
    b.hp = b.stats.hp;
    w.nextPhase();
    assert.equal(a.hp, 1, id); assert.equal(b.hp, b.stats.hp, id); assert.ok(w.struck.length); assert.ok(!w.state.quake);
  }
});
test('săn từ trại: mở theo thời đại, mỗi màn một lần, thua không mất gì, thắng thì mang thưởng về', () => {
  assert.ok(preyOf(camp('chapter1')).every(p => !p.open));
  assert.deepEqual(preyOf(camp('chapter10')).map(p => p.open), [true, true, true, false, false]);
  const w = camp('chapter4'), before = JSON.stringify(w.state), lost = depart(w, 'titan1', World);
  lost.find('accor').hp = 1; lost.state.gold = 0;
  const back = comeHome(lost, false, World);
  assert.equal(back.prize, null); assert.equal(JSON.stringify(back.world.state), before);
  const h = depart(back.world, 'titan1', World), again = new World(JSON.parse(JSON.stringify(h.snapshot())));
  assert.equal(again.find('titan1').floor, h.find('titan1').floor); assert.equal(partsOf(again).arms.length, 2);
  h.find('accor').exp = 77; const gold = h.state.gold, ore = h.state.ore;
  const { world: home, prize } = comeHome(h, true, World);
  assert.ok(prize.first); assert.equal(home.state.chapter, 'chapter4'); assert.equal(home.state.gold, gold + prize.gold); assert.equal(home.state.ore, ore + prize.ore);
  assert.equal(home.find('accor').exp, 77); assert.equal(home.units.filter(u => u.titan).length, 0);
  assert.deepEqual(home.units.map(u => [u.uid, u.x, u.y]), JSON.parse(before).units.map(u => [u.uid, u.x, u.y]));
  assert.ok(preyOf(home)[0].done); assert.equal(preyOf(home)[0].kills, 1);
  assert.equal(preyOf(home.next())[0].done, false); assert.equal(preyOf(home.next())[0].kills, 1);
});
for (const id of TITAN_IDS) test(`${id}: máy tự đánh, độ khó vừa phải`, t => {
  let win = 0, stuck = 0, turns = 0; const n = 60;
  for (let i = 0; i < n; i++) { const w = autoplay(World.create(id, i * 7919)), r = w.outcome(); if (!r) stuck++; if (r === 'win') { win++; turns += w.state.turn; } }
  t.diagnostic(`thắng ${win}/${n}, ${(turns / win).toFixed(1)} lượt, giằng co ${stuck}`);
  assert.ok(stuck <= 3); assert.ok(win >= n * 0.4 && win <= n * 0.97, `thắng ${win}/${n}`);
});
test('săn với đội đang chơi truyện: không quá dễ, không quá khó', () => {
  for (const [c, id] of [['chapter2', 'titan1'], ['chapter5', 'titan1'], ['chapter7', 'titan2'], ['chapter11', 'titan3'], ['chapter15', 'titan4'], ['chapter19', 'titan5']]) {
    let win = 0;
    for (let i = 0; i < 12; i++) { const w = World.create(c, i * 31 + 7); w.state.camp = 'set'; if (autoplay(depart(w, id, World)).outcome() === 'win') win++; }
    assert.ok(win >= 4, `${c} săn ${id}: thắng ${win}/12`);
  }
});
