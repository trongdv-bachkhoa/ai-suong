import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ITEMS } from '../src/data/weapons.js';
import { CLASSES, MAX_LEVEL } from '../src/data/classes.js';
import { UNITS } from '../src/data/units.js';
import { TERRAIN } from '../src/data/terrain.js';
import { CHAPTERS } from '../src/data/maps/index.js';
import { MUSIC, parseLead, noteHz } from '../src/data/music.js';
import { World } from '../src/core/World.js';
import { Grid, distance } from '../src/core/Grid.js';
import { planTurn, applyWeapon } from '../src/core/AI.js';
import { createUnit, equip, useItem, gainExp, newItem, staffOf, itemOf, addItem } from '../src/core/Unit.js';
import { strikeStats, forecast, resolveBattle, resolveHeal } from '../src/core/Combat.js';

const manifest = JSON.parse(fs.readFileSync(new URL('../assets/manifest.json', import.meta.url)));
const flat = { def: 0, avo: 0 };
const dummy = (weapon, stats = {}, team = 'enemy') => ({
  ...createUnit('accor', team, 0, 0), classId: 'warden', bag: [newItem(weapon)], hp: 30,
  stats: { hp: 30, atk: 10, skl: 5, spd: 5, lck: 4, def: 3, res: 1, mov: 5, ...stats },
});

test('dữ liệu tham chiếu đúng nhau và đúng ảnh trong manifest', () => {
  const has = n => assert.ok(manifest.sprites[n], `thiếu ảnh ${n}`);
  for (const i of Object.values(ITEMS)) has(i.icon);
  for (const c of Object.values(CLASSES)) {
    has(`map_${c.sprite}_idle_0`); has(`battle_${c.sprite}_idle_0`); has(`battle_${c.sprite}_atk_4`);
    if (c.promotesTo) assert.ok(CLASSES[c.promotesTo].gain);
  }
  for (const u of Object.values(UNITS)) {
    assert.ok(CLASSES[u.class]); assert.ok(u.bag.length <= 5);
    u.bag.forEach(i => assert.ok(ITEMS[i], i));
    if (u.face) has(u.face);
  }
  for (const c of Object.values(CHAPTERS)) {
    assert.equal(c.grid.length, 20);
    c.grid.forEach(r => { assert.equal(r.length, 15); r.forEach(t => assert.ok(TERRAIN[t], t)); });
    const g = new Grid(c.grid), used = new Set();
    for (const p of [...c.players, ...c.enemies]) {
      assert.ok(Number.isFinite(g.at(p.x, p.y).cost[CLASSES[UNITS[p.unit].class].move]), p.unit);
      assert.ok(!used.has(g.key(p.x, p.y))); used.add(g.key(p.x, p.y));
    }
    c.shop.forEach(i => assert.ok(ITEMS[i]));
  }
  for (const t of Object.values(TERRAIN)) has(`scene_${t.scene}_0`);
});

test('nhạc: mỗi hợp âm ứng với đúng 8 bước giai điệu', () => {
  for (const [name, m] of Object.entries(MUSIC)) {
    assert.equal(parseLead(m.lead).steps, m.chords.length * 8, name);
    assert.equal(m.drums.length, 8, name);
    m.chords.flat().forEach(noteHz);
  }
});

test('sát thương và trúng đòn theo đúng công thức', () => {
  const a = dummy('iron_sword'), d = dummy('iron_axe');
  const s = strikeStats(a, d, { def: 1, avo: 20 });
  assert.equal(s.dmg, 10 + 5 + 1 - (3 + 1));
  assert.equal(s.hit, 5 * 2 + 2 + 90 + 15 - (5 * 2 + 4 + 20));
  const back = strikeStats(d, a, flat);
  assert.equal(back.dmg, 10 + 8 - 1 - 3);
  assert.equal(back.hit, 10 + 2 + 75 - 15 - 14);
});

test('tam giác vũ khí: kiếm > rìu > thương > kiếm; phép dùng RES', () => {
  const tri = (x, y) => strikeStats(dummy(x), dummy(y), flat).tri;
  assert.deepEqual([tri('iron_sword', 'iron_axe'), tri('iron_axe', 'iron_lance'), tri('iron_lance', 'iron_sword')], [1, 1, 1]);
  assert.deepEqual([tri('iron_axe', 'iron_sword'), tri('iron_sword', 'iron_sword')], [-1, 0]);
  const mage = { ...dummy('fire'), classId: 'mage' };
  assert.equal(strikeStats(mage, dummy('iron_axe'), flat).dmg, 10 + 5 - 1);
});

test('đánh đúp khi SPD hơn đúng 4, đòn hai sau phản công', () => {
  const run = spd => resolveBattle(dummy('iron_sword', { spd, hp: 99, skl: 60 }), Object.assign(dummy('iron_sword', { hp: 99, atk: 0, skl: 60 }), { hp: 99 }), flat, flat, 1, () => 0.5).strikes.map(s => s.side).join('');
  assert.equal(run(9), 'ada');
  assert.equal(run(8), 'ad');
  assert.equal(run(1), 'add');
});

test('độ bền chỉ trừ khi trúng; về 0 thì gãy và không đánh tiếp', () => {
  const a = dummy('iron_sword', { spd: 20 }), d = Object.assign(dummy('iron_sword', { hp: 99 }), { hp: 99 });
  resolveBattle(a, d, flat, flat, 1, () => 0.9999);
  assert.equal(a.bag[0].uses, 46);
  a.bag[0].uses = 1;
  const log = resolveBattle(a, d, flat, flat, 1, () => 0.3);
  assert.equal(a.bag.length, 0);
  assert.equal(log.strikes[0].broke, 'IRON SWORD');
  assert.equal(log.strikes.filter(s => s.side === 'a').length, 1);
});

test('cung không phản công ở tầm 1', () => {
  const bow = { ...dummy('iron_bow'), classId: 'archer' };
  assert.equal(forecast(dummy('iron_sword'), bow, flat, flat, 1).d, null);
});

test('di chuyển: sông, núi, tường chặn quân bộ; quân bay chỉ bị tường chặn', () => {
  const w = World.create('chapter1', 1);
  const ids = u => new Set([...w.grid.reach(u, [], 60).values()].map(n => w.grid.at(n.x, n.y).id));
  const foot = ids(w.find('accor')), fly = ids(w.find('vesna'));
  for (const t of ['river', 'mountain', 'wall']) assert.ok(!foot.has(t), t);
  assert.ok(fly.has('river') && fly.has('mountain') && !fly.has('wall'));
  for (const p of [[7, 2], [6, 1], [8, 1], [2, 9], [4, 17]]) assert.ok(w.grid.reach(w.find('accor'), [], 90).has(w.grid.key(...p)), `không tới được ${p}`);
});

test('Thuyết Ấn cần Lv10; lên cấp dừng ở Lv35', () => {
  const u = createUnit('accor', 'player', 0, 0);
  u.bag = [newItem('promo_seal')];
  assert.equal(useItem(u, 0).ok, false);
  gainExp(u, 100, () => 0.99);
  assert.equal(u.level, 10);
  assert.equal(useItem(u, 0).ok, true);
  assert.equal(u.classId, 'great_lord');
  assert.equal(u.stats.mov, 6);
  gainExp(u, 9999, () => 0.99);
  assert.equal(u.level, MAX_LEVEL);
});

test('túi tối đa 5 món, đổi trang bị đưa món lên đầu', () => {
  const u = createUnit('lucas', 'player', 0, 0);
  assert.ok(addItem(u, 'vulnerary')); assert.ok(!addItem(u, 'vulnerary'));
  assert.ok(equip(u, 2)); assert.equal(u.bag[0].id, 'javelin');
  assert.ok(!equip(u, 3));
});

// Máy đánh cả hai phe để bắt lỗi luật và đo độ khó.
function autoplay(seed) {
  const w = World.create('chapter1', seed);
  while (!w.outcome() && w.state.turn < 60) {
    for (const id of w.team(w.state.phase).map(u => u.uid)) {
      const u = w.units.find(o => o.uid === id);
      if (!u || u.hp <= 0 || w.outcome()) continue;
      if (u.team === 'player') {
        u.ai = 'advance';
        const pot = u.bag.findIndex(s => itemOf(s).use?.heal);
        if (pot >= 0 && u.hp < u.stats.hp * 0.45) { useItem(u, pot); continue; }
        const staff = staffOf(u);
        if (staff) {
          const reach = [...w.grid.reach(u, w.units).values()].filter(n => n.stop);
          const hurt = w.team('player').filter(o => o !== u && o.hp < o.stats.hp * 0.7).sort((a, b) => a.hp - b.hp);
          let done = false;
          for (const o of hurt) { const n = reach.find(n => distance(n, o) === 1); if (n) { u.x = n.x; u.y = n.y; resolveHeal(u, o, staff, w.rng); done = true; break; } }
          if (done) continue;
        }
      }
      const p = planTurn(w, u, u.team === 'player' ? 'garm' : 'accor');
      u.x = p.node.x; u.y = p.node.y;
      if (p.target) { applyWeapon(u, p); resolveBattle(u, p.target, w.ground(u), w.ground(p.target), distance(u, p.target), w.rng); }
      w.sweep();
      const keys = w.units.map(o => w.grid.key(o.x, o.y));
      assert.equal(new Set(keys).size, keys.length);
      w.units.forEach(o => assert.ok(o.hp > 0 && o.hp <= o.stats.hp && o.bag.length <= 5));
    }
    if (!w.outcome()) w.nextPhase();
  }
  return w;
}
test('200 trận tự đánh: không lỗi luật, độ khó vừa phải', t => {
  let win = 0, stuck = 0, turns = 0, left = 0;
  for (let i = 0; i < 200; i++) {
    const w = autoplay(i * 7919), r = w.outcome();
    if (!r) stuck++;   // máy tự đánh hết vũ khí thì giằng co, người chơi thật còn cửa hàng
    if (r === 'win') { win++; turns += w.state.turn; left += w.team('player').length; }
  }
  t.diagnostic(`thắng ${win}/200, trung bình ${(turns / win).toFixed(1)} lượt, còn ${(left / win).toFixed(1)}/5 quân, giằng co ${stuck}`);
  assert.ok(stuck <= 10, `giằng co ${stuck}`);
  assert.ok(win >= 60 && win <= 185, `thắng ${win}/200`);
});
