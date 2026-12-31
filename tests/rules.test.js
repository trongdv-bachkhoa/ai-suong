import test from 'node:test';
import assert from 'node:assert/strict';
import { DIVINE_IDS } from '../src/data/divine.js';
import fs from 'node:fs';
import { ITEMS } from '../src/data/weapons.js';
import { CLASSES, MAX_LEVEL } from '../src/data/classes.js';
import { UNITS } from '../src/data/units.js';
import { TERRAIN } from '../src/data/terrain.js';
import { CHAPTERS, GATES, nextChapter } from '../src/data/maps/index.js';
import { BOSSES, HARD } from '../src/data/bosses.js';
import { START, NODES, DECOR, PAGES as PAGES_OF_WORLD } from '../src/data/worldmap.js';
import { isBuilt } from '../src/core/WorldMap.js';
import { TIPS, TIP_COLS, PAGES } from '../src/data/tips.js';
import { ELEMENTS, ELEMENT_IDS, HOME_ELEMENT, COMBO, EL } from '../src/data/elements.js';
import { DIVINE } from '../src/data/divine.js';
import { ERA_TITLES } from '../src/data/eras.js';
import { ULT, ACTING } from '../src/show/late.js';
import { ACT } from '../src/show/acts.js';
import { actOf } from '../src/states/BattleState.js';
import { planTurn } from '../src/core/AI.js';
import { STAT } from '../src/data/text.js';
import { wrap } from '../src/core/Assets.js';
import { SKILLS, ERA_SKILLS } from '../src/data/skills.js';
import { MUSIC, parseLead, noteHz } from '../src/data/music.js';
import { World } from '../src/core/World.js';
import { Grid, distance } from '../src/core/Grid.js';
import { classOf, movOf, skillOf, stanceOf, weaponsOf, staffOf, titleOf, enrage, promote, addRage, skillReady, createUnit, equip, useItem, gainExp, newItem, addItem, faceOf, isRisen } from '../src/core/Unit.js';
import { RISE_LEVEL, RISE_GAIN, RISE_TITLES } from '../src/data/eras.js';
import { eraRows } from '../src/core/Assets.js';
import { autoplay } from './bot.js';
import { bestWeapon, strikeStats, forecast, resolveBattle } from '../src/core/Combat.js';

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
    for (let i = 0; i < 5; i++) has(`battle_${c.sprite}_atk_${i}`);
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
      if (UNITS[p.unit].titan) continue;   // khổng lồ đứng trên ô cấm
      assert.ok(Number.isFinite(g.at(p.x, p.y).cost[CLASSES[UNITS[p.unit].class].move]), p.unit);
      assert.ok(!used.has(g.key(p.x, p.y))); used.add(g.key(p.x, p.y));
    }
    [...c.shop, ...c.market].forEach(i => assert.ok(ITEMS[i], i));
    assert.equal(new Set(c.market).size, c.market.length);
    assert.ok(NODES[c.id], `bản đồ thế giới thiếu ${c.id}`);
    assert.ok(MUSIC[c.music || 'map']);
    // Mọi rương, làng, cửa hàng và ô cần chiếm đều đi bộ tới được
    const lord = { ...createUnit('accor', 'player', c.players[0].x, c.players[0].y) }, walk = g.reach(lord, [], 200);
    // Cửa máy chỉ mở sau khi chiếm bàn phím: đi thêm một lần với cửa đã mở
    const doors = Object.values(c.events).flatMap(e => e.reward.open || []);
    if (doors.length) { const open = c.grid.map(r => [...r]); for (const [x, y] of doors) open[y][x] = c.base || 'g'; for (const [k, n] of new Grid(open).reach(lord, [], 200)) if (!walk.has(k)) walk.set(k, n); }
    const goals = [...Object.keys(c.events).map(k => k.split(',').map(Number)), ...(c.win.type === 'seize' ? [[c.win.x, c.win.y]] : [])];
    c.grid.forEach((r, y) => r.forEach((t, x) => { if ('SmKAE'.includes(t)) goals.push([x, y]); }));
    for (const [x, y] of goals) assert.ok(walk.has(g.key(x, y)), `${c.id}: không tới được ${x},${y}`);
    for (const e of Object.values(c.events)) if (e.reward.recruit) assert.ok(UNITS[e.reward.recruit]);
    for (const r of c.reinforcements || []) r.units.forEach(p => assert.ok(UNITS[p.unit]));
  }
  for (const t of Object.values(TERRAIN)) has(`scene_${t.scene}_0`);
  for (const [name] of [...DECOR, ...START.art, ...PAGES_OF_WORLD.flatMap(p => [...p.start.art, ...(p.extra || [])]), ...Object.values(NODES).flatMap(n => n.art)]) if (!isBuilt(name)) has(name);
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
  assert.equal(log.strikes[0].broke, 'KIẾM SẮT');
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

test('qua màn: giữ cấp, đồ, vàng; người ngã được cứu về; thua thì chơi lại từ đầu màn', () => {
  const w = World.create('chapter1', 3), a = w.find('accor'), dean = w.find('dean');
  a.level = 14; a.hp = 1; a.bag = [newItem('silver_sword')]; w.state.gold = 777; w.state.turn = 9;
  dean.hp = 0; dean.level = 12;
  assert.ok(w.snapshot().fallen.some(u => u.defId === 'dean'));
  w.sweep();
  const n = w.next();
  assert.equal(n.state.chapter, 'chapter2');
  assert.deepEqual([n.find('accor').level, n.find('accor').hp, n.find('accor').bag[0].id, n.state.gold, n.state.turn], [14, a.stats.hp, 'silver_sword', 777, 1]);
  assert.equal(n.find('dean').level, 12);
  assert.equal(n.team('player').length, 5);
  n.find('accor').level = 20;
  const again = new World(JSON.parse(JSON.stringify(n.state))).restart();
  assert.equal(again.find('accor').level, 14);
  assert.equal(again.restart().find('accor').level, 14);
  assert.equal(nextChapter('chapter40'), null);
});

test('chiêu mộ ở làng, viện binh đúng lượt, chiếm cửa hang', () => {
  const w = World.create('chapter2', 5), a = w.find('accor');
  assert.equal(a.level, 10);
  a.x = 1; a.y = 10;
  assert.ok(w.claim(a).ok);
  const rina = w.find('rina');
  assert.ok(rina.team === 'player' && distance(rina, a) >= 1);
  const before = w.team('enemy').length;
  while (w.state.turn < 4) w.nextPhase();
  assert.equal(w.team('enemy').length, before + 2);
  a.x = 7; a.y = 0; a.acted = false;
  assert.equal(w.outcome(), null);
  a.acted = true;
  assert.equal(w.outcome(), 'win');
  const three = w.next();
  assert.ok(three.find('rina') && three.find('boren'));
  assert.ok(!World.create('chapter3', 1, { party: [] }).find('rina'));
});


test('phe ta thăng cấp thì đổi hình dạng và có tuyệt chiêu mới', () => {
  for (const [id, d] of Object.entries(UNITS)) {
    if (d.ai) continue;   // phe địch
    const u = createUnit(id, 'player', 0, 0), old = CLASSES[u.classId];
    assert.ok(SKILLS[u.classId], id);
    promote(u);
    assert.notEqual(CLASSES[u.classId].sprite, old.sprite);
    assert.ok(SKILLS[u.classId].power > SKILLS[old === CLASSES.lord ? 'lord' : d.class].power);
    assert.ok(skillReady(u));
  }
});

test('tuyệt chiêu: cần đủ nộ, luôn trúng, nhân sát thương rồi về 0', () => {
  const a = createUnit('accor', 'player', 0, 0), d = dummy('iron_axe', { spd: 99 });
  equip(a, a.bag.findIndex(s => s.id === 'rapier'));
  d.hp = d.stats.hp = 200;
  assert.ok(!skillReady(a));
  addRage(a, 500);
  assert.ok(skillReady(a));
  const plain = forecast(a, d, flat, flat, 1).a.dmg, f = forecast(a, d, flat, flat, 1, true).a;
  assert.equal(f.dmg, Math.max(5, plain * 2)); assert.equal(f.hit, 100);
  const log = resolveBattle(a, d, flat, flat, 1, () => 0.999, true);
  assert.equal(log.strikes[0].skill.name, SKILLS.lord.name);
  assert.equal(log.strikes[0].hp, 200 - f.dmg);
  assert.ok(a.rage < 100);
  addRage(d, 500);
  assert.ok(!d.rage);   // địch không tích nộ
});

test('tự chọn vũ khí với tới được mục tiêu và hợp tam giác', () => {
  const lucas = createUnit('lucas', 'player', 0, 0), foe = createUnit('rokh', 'enemy', 0, 1);
  assert.equal(bestWeapon(lucas, foe, flat, flat, 2).id, 'javelin');
  assert.equal(bestWeapon(lucas, foe, flat, flat, 1).id, 'iron_sword');   // kiếm thắng rìu
  assert.equal(bestWeapon(lucas, foe, flat, flat, 3), null);
  assert.equal(lucas.bag[0].id, 'iron_lance');   // chỉ gợi ý, chưa đổi túi đồ
});

test('trùm: còn nửa máu thì cuồng nộ đúng một lần, tuyệt chiêu không hạ người đầy máu', () => {
  for (const [id, b] of Object.entries(BOSSES)) {
    assert.ok(UNITS[id].boss);
    if (b.form.startsWith('era')) { assert.ok(manifest.sprites[`map_${b.form}_idle_3`]); continue; }
    if (b.form.startsWith('beast_')) { assert.ok(DIVINE_IDS.includes(b.form.slice(6)), b.form); continue; }   // hình mượn của thần thú, đặt tên lúc nạp
    for (const n of ['idle_0', 'idle_1', 'atk_0', 'atk_1', 'atk_2', 'atk_3', 'atk_4', 'recover_0']) assert.ok((b.form === 'great_lord' && n === 'recover_0') || manifest.sprites[`battle_${b.form}_${n}`], b.form);
    assert.ok(manifest.sprites[`map_${b.form}_idle_3`]);
  }
  const a = createUnit('accor', 'player', 0, 0), g = createUnit('garm', 'enemy', 0, 1);
  assert.ok(!skillReady({ ...g, rage: 100 }));
  a.stats.atk = 99; a.stats.skl = 99;
  const log = resolveBattle(a, g, flat, flat, 1, () => 0.5);   // đòn đủ giết nhưng trùm trụ lại và biến hình
  assert.equal(log.fury, 'd');
  assert.ok(g.fury && g.hp >= g.stats.hp * 0.3 && skillReady(g));
  a.hp = a.stats.hp; a.stats.def = 0; g.stats.atk = 99;
  assert.equal(resolveBattle(g, a, flat, flat, 1, () => 0.999, true).strikes[0].hp, 1);
  assert.ok(g.rage < 100);
  g.hp = 1;
  a.hp = 9;
  resolveBattle(a, g, flat, flat, 1, () => 0.5);
  assert.equal(g.hp, 0);
  const m = createUnit('morva', 'enemy', 0, 1), foe = createUnit('boren', 'player', 0, 0);
  enrage(m); m.hp = 5;
  const hit = resolveBattle(m, foe, flat, flat, 2, () => 0.5, true).strikes[0];
  assert.ok(m.hp > 5 && hit.drain > 5);
});

test('mức Khó: địch mạnh hơn, giữ nguyên khi qua màn, chơi lại và viện binh', () => {
  const easy = World.create('chapter2', 1), hard = World.create('chapter2', 1, { hard: true });
  const e = easy.find('morva'), h = hard.find('morva');
  assert.equal(h.level, e.level + HARD.levels);
  assert.ok(h.stats.skl > e.stats.skl && h.hp === h.stats.hp);
  assert.equal(hard.find('accor').level, easy.find('accor').level);
  assert.ok(hard.next().state.hard && hard.restart().state.hard && !easy.next().state.hard);
  while (hard.state.turn < 4) hard.nextPhase();
  assert.ok(hard.units.filter(u => u.uid.includes(':t4:')).every(u => u.level === UNITS[u.defId].level + HARD.levels));
});

test('chữ trên giao diện: đủ ký tự trong phông và vừa khung', () => {
  const { chars } = JSON.parse(fs.readFileSync(new URL('../assets/font/pixelviet.json', import.meta.url)));
  const ok = (text, max) => {
    for (const c of text) assert.ok(chars.includes(c), `thiếu "${c}" trong "${text}"`);
    assert.ok([...text].length <= max, `"${text}" dài quá ${max} chữ`);
  };
  for (const c of Object.values(CLASSES)) ok(c.name, 13);
  for (const i of Object.values(ITEMS)) ok(i.name, 13);
  for (const t of Object.values(TERRAIN)) ok(t.name, 9);
  for (const [k, s] of Object.entries(STAT)) ok(s, k === 'dmg' ? 7 : 6);
  for (const l of PAGES.flat()) ok(l, 200);
  for (const e of Object.values(ELEMENTS)) { ok(e.name, 12); e.lines.forEach(l => ok(l, 40)); }
  for (const c of Object.values(COMBO)) for (const id of ELEMENT_IDS) ok(c[id], 16);
  for (const l of Object.values(ERA_SKILLS)) { assert.equal(l.length, 4); l.forEach(n => ok(n, 16)); }
  for (const l of Object.values(ERA_TITLES)) { assert.equal(l.length, 4); l.forEach(n => ok(n, 14)); }
  for (const g of Object.values(GATES)) { ok(g.title, 16); ok(g.name, 20); Object.values(g.talk).flat().forEach(([, t]) => ok(t, 200)); }
  for (const b of Object.values(BOSSES)) { ok(b.skill.name, 16); ok(b.line, 36); }
});

test('lời nhắc cho người mới: đúng lúc, vừa 3 dòng', () => {
  const w = World.create('chapter1', 3), [accor] = w.team('player');
  const m = { world: w, mode: 'idle', selected: null, targetKind: 'attack', targets: [], targetIndex: 0, canSkill: () => false, moves: () => [], foesInRange: () => [] };
  const seen = [], now = () => TIPS.find(t => !seen.includes(t.id) && t.when(m));
  const see = id => {
    const t = now();
    assert.equal(t?.id, id);
    assert.ok(wrap(t.text(m), TIP_COLS).length <= 3, t.text(m));
    seen.push(id);
  };
  see('pick');
  Object.assign(m, { mode: 'move', selected: accor }); see('step');
  m.lens = accor.bag[0]; see('reach');
  m.mode = 'menu'; see('act');
  Object.assign(m, { mode: 'idle', selected: null }); see('next'); see('end');
  assert.equal(now(), undefined);
  w.state.turn = 2;
  Object.assign(m, { mode: 'move', selected: accor, arms: accor.bag.slice(0, 3) }); see('stance');
  Object.assign(m, { mode: 'idle', selected: null }); see('goal'); see('inspect'); see('village');
  const lucas = w.find('lucas'), garm = w.find('garm');
  lucas.hp = 3; see('hurt');
  garm.fury = true; see('fury');
  Object.assign(m, { mode: 'target', selected: lucas, targets: [garm], canSkill: () => true });
  lucas.x = garm.x; lucas.y = garm.y + 1;
  see('skill'); m.moves = () => [{ id: 'thienkiem:1' }]; see('art'); m.moves = () => []; see('aim'); see('triangle');
  Object.assign(m, { mode: 'idle' });
  accor.level = 10; accor.bag.push(newItem('promo_seal')); see('seal');
  Object.assign(m, { mode: 'menu', selected: accor }); accor.divine = true; accor.rage = 100; see('fuse');
  Object.assign(m, { mode: 'move' }); see('ride'); Object.assign(m, { mode: 'menu' });
  m.menu = { items: [{ value: 'blast' }] }; see('barrel');
  assert.equal(seen.length, TIPS.length);
});

test('vũ khí đặc biệt: đánh hai nhát, khắc chế, vũ khí phép, hút máu', () => {
  const a = dummy('brave_sword', { hp: 60 }), d = Object.assign(dummy('iron_sword', { hp: 90 }), { hp: 90 });
  a.hp = 60;
  let log = resolveBattle(a, d, flat, flat, 1, () => 0.5);
  assert.deepEqual(log.strikes.map(s => s.side), ['a', 'a', 'd']);
  a.bag = [newItem('brave_sword')]; a.stats.spd = d.stats.spd + 4;
  assert.deepEqual(resolveBattle(a, d, flat, flat, 1, () => 0.5).strikes.map(s => s.side), ['a', 'a', 'd', 'a', 'a']);
  // Tuyệt chiêu chỉ thay nhát đầu
  Object.assign(a, { rage: 100, team: 'player', classId: 'great_lord', hp: 60 }); d.hp = 90;
  assert.deepEqual(resolveBattle(a, d, flat, flat, 1, () => 0.5, true).strikes.map(s => !!s.skill), [true, false, false, false, false]);

  const dean = createUnit('dean', 'player', 0, 0), vesna = createUnit('vesna', 'enemy', 0, 2), rokh = createUnit('rokh', 'enemy', 0, 2);
  assert.equal(strikeStats(dean, vesna, flat).dmg, dean.stats.atk + 2 + ITEMS.iron_bow.might * 2 - vesna.stats.def);
  assert.equal(strikeStats(dean, rokh, flat).slay, false);
  const mage = { ...dummy('fire_sword') }, wall = dummy('iron_sword', { def: 40, res: 0 });
  assert.equal(strikeStats(mage, wall, flat).dmg, mage.stats.atk + ITEMS.fire_sword.might);

  const thief = dummy('blood_sword', { hp: 40 });
  thief.hp = 10; d.hp = 90;
  log = resolveBattle(thief, d, flat, flat, 1, () => 0.5);
  assert.equal(log.strikes[0].drain, 10 + Math.round(log.strikes[0].dmg / 2));
});

test('trại quân: kho giữ qua màn, thua thì về trại với đồ đã sắm', () => {
  const w = World.create('chapter1', 1), accor = w.find('accor');
  assert.equal(w.state.camp, 'new');
  assert.equal(w.give(accor, 'javelin'), 'bag');   assert.equal(w.give(accor, 'elixir'), 'stash');
  w.state.gold = 12;
  w.march();
  assert.equal(w.state.camp, null);
  accor.hp = 1; accor.bag = []; w.state.stash.pop();
  const again = new World(JSON.parse(JSON.stringify(w.state))).restart();
  assert.deepEqual([again.state.camp, again.state.gold, again.state.stash.length, again.find('accor').bag.length], ['set', 12, 1, 5]);
  again.march();
  assert.equal(again.restart().state.stash[0].id, 'elixir');
  assert.equal(again.next().state.stash[0].id, 'elixir');
  assert.equal(again.next().state.camp, 'new');
});

test('Accor: ba thế theo vũ khí trên tay', () => {
  const a = createUnit('accor', 'player', 0, 0);
  const hold = id => { equip(a, a.bag.findIndex(s => s.id === id)); return a; };
  assert.equal(stanceOf(a), 'LANCE');   // vua vào truyện là đã cưỡi ngựa
  hold('rapier');
  assert.deepEqual([classOf(a).sprite, classOf(a).move, movOf(a)], ['lord', 'foot', 5]);
  assert.deepEqual([classOf(hold('iron_axe')).sprite, movOf(a)], ['lord_axe', 5]);
  assert.deepEqual([classOf(hold('iron_lance')).sprite, classOf(a).move, movOf(a)], ['lord_horse', 'horse', 7]);
  for (const s of ['lord', 'great_lord']) for (const k of ['axe', 'horse']) for (const n of ['idle_0', 'idle_1', 'atk_0', 'atk_4', 'run_0', 'raise_0']) assert.ok(manifest.sprites[`battle_${s}_${k}_${n}`]);
  // Phi ngựa tới nơi thì lượt đó chỉ còn thương
  a.mounted = true;
  assert.deepEqual(weaponsOf(a).map(s => s.id), ['iron_lance']);
  delete a.mounted;
  // Đi càng xa đâm càng đau, tối đa 5
  const d = dummy('iron_axe', { def: 5, lck: 0 }); a.element = 'summon'; a.sect = null;
  const still = strikeStats(a, d, flat).dmg;
  a.dash = 3; assert.equal(strikeStats(a, d, flat).dmg, still + 3);
  a.dash = 9; assert.equal(strikeStats(a, d, flat).dmg, still + 5);
  // Rìu bỏ qua 40% giáp
  hold('iron_axe'); d.stats.def = 10;
  assert.equal(strikeStats(a, d, flat).dmg, a.stats.atk + ITEMS.iron_axe.might - 6);
  // Kiếm: né được thì phản đòn đúng một lần, chắc chắn trúng
  hold('rapier'); d.stats.hp = d.hp = 90;
  const log = resolveBattle(d, a, flat, flat, 1, () => 0.999);
  assert.deepEqual(log.strikes.map(s => [s.side, s.hit, !!s.riposte]).slice(0, 2), [['a', false, false], ['d', true, true]]);
  assert.equal(log.strikes.filter(s => s.riposte).length, 1);
  assert.equal(stanceOf({ ...a, team: 'enemy' }), null);
});

test('rìu lan, sét nhảy: không hạ gục ai, không đụng quân nhà', () => {
  const w = World.create('chapter1', 1), a = w.find('accor'), garm = w.find('garm'), hexer = w.find('hexer'), hold = t => equip(a, a.bag.findIndex(s => ITEMS[s.id].type === t));
  hold('AXE');
  hexer.x = garm.x + 1; hexer.y = garm.y; hexer.hp = 2;
  const out = w.aftermath(a, garm, { strikes: [{ side: 'a', dmg: 20 }, { side: 'd', dmg: 50 }] });
  assert.deepEqual(out.map(o => [o.unit, o.amount]), [[hexer, 1]]);
  a.element = 'thunder'; hold('SWORD'); hexer.hp = 18; hexer.x = garm.x + 2;
  assert.deepEqual(w.aftermath(a, garm, { strikes: [{ side: 'a', dmg: 20 }] }).map(o => [o.unit, o.amount]), [[hexer, 8]]);
  assert.equal(w.aftermath(a, garm, { strikes: [{ side: 'a', dmg: 0 }] }).length, 0);
});

test('sáu hệ: mỗi hệ một luật riêng', () => {
  for (const [id, e] of Object.entries(HOME_ELEMENT)) { assert.ok(ELEMENTS[e]); assert.equal(createUnit(id, 'player', 0, 0).element, e); }
  const hero = el => Object.assign(createUnit('boren', 'player', 0, 0), { element: el, hp: 30 });
  const foe = (o = {}) => Object.assign(dummy('iron_axe', { hp: 90, spd: 1, skl: 8 }), { hp: 90 }, o);
  const base = strikeStats(hero(null), foe(), flat);
  assert.equal(strikeStats(hero('demon'), foe(), flat).dmg, base.dmg + 4);
  assert.equal(strikeStats(hero('holy'), foe({ element: 'shadow' }), flat).dmg, base.dmg + 4);
  assert.equal(strikeStats(foe(), hero('holy'), flat).dmg, strikeStats(foe(), hero(null), flat).dmg - 2);
  assert.equal(strikeStats(foe(), hero('shadow'), flat).hit, Math.min(100, strikeStats(foe(), hero(null), flat).hit) - 15);
  assert.equal(strikeStats(hero('shadow'), foe(), flat, true).crit, base.crit + 20);
  // Ác Ma tự mất máu nhưng không chết, tung tuyệt chiêu thì hóa quỷ
  const demon = hero('demon'); demon.hp = 2; demon.rage = 100;
  let log = resolveBattle(demon, foe({ frozen: 1 }), flat, flat, 1, () => 0.5, true);
  assert.deepEqual([demon.hp, demon.demon, demon.karma, log.demon], [1, EL.demon.form, 1, true]);
  assert.equal(log.strikes.every(s => s.side === 'a'), true);   // địch đóng băng không phản công
  // Sương: chậm, trúng lần nữa thì đóng băng một lần; trùm chỉ chậm
  const ice = hero('frost'), t = foe(), mov = movOf(t);
  resolveBattle(ice, t, flat, flat, 1, () => 0.5);
  assert.deepEqual([t.chill, t.frozen, movOf(t)], [1, undefined, mov - 2]);
  ice.hp = 30; resolveBattle(ice, t, flat, flat, 1, () => 0.5);
  assert.equal(t.frozen, 1);
  delete t.frozen; ice.hp = 30; resolveBattle(ice, t, flat, flat, 1, () => 0.5);
  assert.equal(t.frozen, undefined);
  const boss = foe({ boss: true, chill: 1 }); ice.hp = 30; resolveBattle(ice, boss, flat, flat, 1, () => 0.5);
  assert.equal(boss.frozen, undefined);
});

test('đóng băng mất lượt, tàng hình không bị ngắm, ánh sáng hồi máu, cận vệ hồn tan khi hết trận', () => {
  const w = World.create('chapter1', 4), rokh = w.find('rokh'), [accor, , dean, , sisa] = w.team('player');
  Object.assign(rokh, { x: 7, y: 15 });
  rokh.frozen = rokh.chill = 1;
  assert.equal(planTurn(w, rokh).target, null);
  w.nextPhase(); w.nextPhase();
  assert.deepEqual([rokh.frozen, rokh.chill], [undefined, undefined]);
  for (const u of w.team('player')) if (u !== dean) u.fought = true;
  w.team('player').forEach((u, i) => Object.assign(u, { x: 12 + i % 3, y: 18 + Math.floor(i / 3) }));
  Object.assign(dean, { x: 7, y: 16, hp: 1 });
  assert.equal(planTurn(w, rokh).target, null);
  dean.fought = true;
  assert.equal(planTurn(w, rokh).target, dean);
  w.nextPhase(); accor.frozen = 1; w.nextPhase(); assert.ok(accor.acted && !dean.acted);   // quân ta cũng mất lượt
  // Thánh Quang
  w.nextPhase(); Object.assign(accor, { x: 7, y: 17, hp: 5 }); Object.assign(sisa, { x: 6, y: 16 });
  w.nextPhase();
  assert.equal(accor.hp, 8);
  // Triệu Hồi
  accor.element = 'summon';
  assert.ok(w.canSummon(accor));
  const s = w.summon(accor);
  assert.ok(distance(s, accor) <= 2 && !w.canSummon(accor) && accor.acted);
  assert.equal(w.snapshot().units.length, w.units.length);
  const log = resolveBattle(s, rokh, flat, flat, 1, () => 0.5);
  assert.ok(!log.exp.some(e => e.side === 'a'));
  const next = w.next();
  assert.ok(!next.units.some(u => u.guest) && next.canSummon(next.find('accor')) && next.find('accor').element === 'summon');
  s.hp = 0;
  assert.ok(!w.snapshot().fallen.length);
});

test('ván lưu cũ: được trao hệ, rìu và thương', () => {
  const old = JSON.parse(JSON.stringify(World.create('chapter2', 1).state));
  delete old.elements; old.stash = [];
  for (const u of old.units) if (u.team === 'player') { delete u.element; u.bag = [newItem('rapier')]; }
  const w = new World(old);
  assert.equal(w.find('accor').element, 'frost');
  assert.deepEqual(w.state.stash.map(s => s.id), ['iron_axe', 'iron_lance']);
  assert.equal(new World(JSON.parse(JSON.stringify(w.state))).state.stash.length, 2);
});

test('hoạt cảnh: đủ tuyệt chiêu cho 7 tướng, 6 thời; tên chiêu ghép theo vũ khí và hệ', () => {
  for (const id of Object.keys(HOME_ELEMENT)) for (let e = 0; e < 6; e++) { assert.equal(typeof ULT[id][e].run, 'function'); assert.ok(ULT[id][e].dmg > 0 && ACTING[id][e]); assert.equal(typeof ACT[id][e], 'function'); }
  const a = createUnit('accor', 'player', 0, 0), names = new Set();
  for (const w of [0, 1, 2]) { const b = { ...a, bag: [a.bag[w]] }; for (const el of ELEMENT_IDS) { const s = skillOf({ ...b, element: el }); assert.equal(s.combo.element, el); names.add(s.name); } }
  assert.equal(names.size, 18);
  const own = c => skillOf({ ...a, bag: [newItem('rapier')], classId: c, element: 'frost' });   // kiếm + Sương giữ hai chiêu gốc
  assert.deepEqual(['lord', 'great_lord'].map(c => [own(c).name, own(c).combo.own]), [['SƯƠNG TRẢM', true], ['VẠN SƯƠNG TRẢM', true]]);
});

test('Sisa: tu sĩ đánh được và có Thánh Quang; ván lưu cũ được trao Quang Thuật đúng một lần', () => {
  const w = World.create('chapter1', 1), sisa = w.find('sisa'), light = u => u.bag.filter(s => s.id === 'light').length;
  assert.equal(weaponsOf(sisa).length, 1); assert.equal(skillOf(sisa).name, 'THÁNH QUANG'); assert.ok(staffOf(sisa));
  const old = JSON.parse(JSON.stringify(w.state)); delete old.tome;
  const u = old.units.find(o => o.defId === 'sisa'); u.bag = [newItem('heal_staff')];
  const n = new World(JSON.parse(JSON.stringify(old))); assert.equal(light(n.find('sisa')), 1);
  n.find('sisa').bag = []; assert.equal(light(new World(n.state).find('sisa')), 0);
  u.bag = Array.from({ length: 5 }, () => newItem('vulnerary')); assert.equal(new World(old).state.stash.at(-1).id, 'light');
});

test('chiêu thường riêng: cầm đúng món sở trường thì ra, món khác thì diễn theo vũ khí', () => {
  const act = (hero, era, id, d = 1) => actOf(hero, era, ITEMS[id], d);
  for (const [hero, id] of [['accor', 'rapier'], ['dean', 'iron_bow'], ['lucas', 'iron_lance'], ['rina', 'iron_sword'], ['boren', 'steel_axe']])
    for (let e = 0; e < 6; e++) assert.equal(act(hero, e, id), e, hero);
  assert.deepEqual(['fire', 'thunder', 'ice'].map(id => act('silke', 0, id)), [0, 1, null]);
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(e => act('sisa', e, 'light')), [null, null, null, 3, null, null]);
  assert.deepEqual([act('accor', 0, 'iron_axe'), act('accor', 0, 'fire_sword'), act('lucas', 0, 'javelin', 2)], [null, null, null]);
});

test('vua cưỡi thú: đủ hình sáu thời, thêm giáp, có danh hiệu riêng', () => {
  const a = createUnit('accor', 'player', 0, 0), foe = dummy('iron_lance', { def: 5 }), hold = id => equip(a, a.bag.findIndex(s => s.id === id));
  hold('iron_axe'); const foot = strikeStats(foe, { ...a, bag: [newItem('silver_lance')], team: 'enemy' }, flat).dmg;
  assert.equal(strikeStats(foe, { ...a, bag: [newItem('silver_lance')] }, flat).dmg, Math.max(0, foot - 2));
  hold('iron_lance'); promote(a);
  for (let e = 2; e < 6; e++) { a.era = e; assert.equal(titleOf(a), ERA_TITLES.mounted[e - 2]); for (const k of ['axe', 'horse']) for (const v of ['idle', 'side']) for (let i = 0; i < 4; i++) assert.ok(manifest.sprites[`map_era${e}_accor_${k}_${v}_${i}`]); }
});

for (const [id, g] of Object.entries(GATES)) test(`${id}: Cổng Thời Đại đúng dữ liệu, độ khó vừa phải`, t => {
  assert.equal(g.grid.length, 20);
  g.grid.forEach(r => { assert.equal(r.length, 15); r.forEach(c => assert.ok(TERRAIN[c], c)); });
  const w = World.create(id, 1), used = new Set(), walk = w.grid.reach(w.find('accor'), [], 200);
  for (const u of w.units) {
    const k = w.grid.key(u.x, u.y);
    assert.ok(Number.isFinite(w.grid.at(u.x, u.y).cost[classOf(u).move]), `${u.defId} ${u.x},${u.y}`);
    assert.ok(!used.has(k), u.uid); used.add(k);
    assert.ok(walk.has(k), `không tới được ${u.uid}`);
    if (u.era) assert.ok(manifest.sprites[`map_era${u.era}_${u.look || u.defId}_idle_0`], u.uid);
    if (u.team === 'player') { assert.ok(skillOf(u) && weaponsOf(u).length); assert.notEqual(titleOf(u), classOf(u).name); }
    const { scene } = w.ground(u);
    assert.ok(manifest.sprites[`scene_${scene}_0`], scene);
  }
  assert.equal(w.next(), null);
  let win = 0, turns = 0;
  for (let i = 0; i < 100; i++) { const b = autoplay(World.create(id, i * 7919)); if (b.outcome() === 'win') { win++; turns += b.state.turn; } }
  t.diagnostic(`${id}: thắng ${win}/100, ${(turns / win).toFixed(1)} lượt`);
  assert.ok(win >= 40 && win <= 93, `thắng ${win}/100`);
});

test('thăng bậc theo thời đại: đủ cấp mới được, mỗi thời một lần, sang thời sau lại thăng tiếp', () => {
  for (const [id, era] of [['chapter6', 2], ['chapter10', 3], ['chapter13', 4], ['chapter17', 5]]) {
    const w = World.create(id, 1), u = w.find('silke') || w.find('accor');
    delete u.rise;
    u.level = RISE_LEVEL[era - 2] - 1;
    u.bag = [...u.bag.slice(0, 3), newItem('promo_seal')];
    const at = u.bag.length - 1, atk = u.stats.atk, power = skillOf(u).power, title = titleOf(u), face = faceOf(u);
    assert.equal(useItem(u, at).ok, false);
    u.level++;
    assert.equal(useItem(u, at).ok, true);
    assert.equal(u.stats.atk, atk + RISE_GAIN[u.defId].atk);
    assert.ok(skillOf(u).power > power);
    assert.notEqual(titleOf(u), title);
    assert.notEqual(faceOf(u), face);
    u.bag.push(newItem('promo_seal'));
    assert.equal(useItem(u, u.bag.length - 1).ok, false, 'mỗi thời chỉ một lần');
    if (era < 5) { u.era = era + 1; u.level = 30; assert.ok(!isRisen(u)); assert.equal(useItem(u, u.bag.length - 1).ok, true); }
  }
});
test('thăng bậc ở trại: dùng ấn có sẵn trước, hết ấn thì trừ tiền, thiếu tiền thì thôi', () => {
  const w = World.create('chapter6', 1);
  for (const u of w.team('player')) { delete u.rise; u.level = 20; u.bag = u.bag.filter(s => s.id !== 'promo_seal').slice(0, 4); }
  const [a, b, c] = w.risers(), { price } = w.sealFor(a);
  w.state.stash = [newItem('promo_seal')]; w.state.gold = price;
  assert.ok(w.rise(a)); assert.equal(w.state.gold, price); assert.equal(w.state.stash.length, 0);
  assert.ok(w.rise(b)); assert.equal(w.state.gold, 0);
  assert.equal(w.rise(c), false);
  assert.ok(!w.risers().includes(a) && w.risers().includes(c));
});
test('đủ ảnh: chân dung theo thời đại, hình bản đồ theo thế và theo bậc', () => {
  const has = n => assert.ok(manifest.sprites[n], `thiếu ảnh ${n}`);
  for (const id in RISE_GAIN) for (const era of DIVINE[id].grow ? [5] : [0, 2, 3, 4, 5]) for (const rise of [0, era]) has(faceOf({ defId: id, team: 'player', bag: [], era, rise, classId: era ? CLASSES[UNITS[id].class].promotesTo : UNITS[id].class }));
  for (const e of [1, 2, 3, 4, 5]) for (const { who } of eraRows(e)) if (who !== 'foe') for (let i = 0; i < 4; i++) { has(`map_era${e}_${who}_idle_${i}`); has(`map_era${e}_${who}_side_${i}`); }
  for (const list of [RISE_TITLES, ERA_TITLES]) for (const t of Object.values(list).flat().filter(Boolean)) assert.ok(t.length <= 14, t);
});

test('chữa trị: túi nhiều trượng thì tự lấy cây với tới, cây yếu đủ dùng thì để dành cây mạnh', async () => {
  const { staffFor } = await import('../src/core/Combat.js');
  const w = World.create('chapter1', 1), sisa = w.find('sisa'), a = w.find('accor');
  sisa.bag = [newItem('heal_staff'), newItem('great_staff'), newItem('far_staff')]; a.x = sisa.x + 1; a.y = sisa.y;
  const id = (dx, hp) => { a.x = sisa.x + dx; a.hp = hp; return staffFor(sisa, a)?.id; };
  a.stats.hp = 60;
  assert.equal(id(4, 10), 'far_staff'); assert.equal(id(5, 10), undefined);
  assert.equal(id(1, 1), 'great_staff'); assert.equal(id(1, 59), 'heal_staff');
  sisa.bag.push(newItem('sky_staff')); assert.equal(id(12, 10), 'sky_staff'); assert.equal(id(3, 59), 'far_staff'); assert.equal(id(1, 59), 'heal_staff');
});

test('Thiên Trượng: Sisa có sẵn, ván cũ được trao một lần, sang thời đại mới không bị lò rèn đổi mất', async () => {
  const { reforge } = await import('../src/core/Unit.js'), count = w => [...w.state.units, ...(w.state.away || [])].flatMap(u => u.bag || []).concat(w.state.stash || []).filter(s => s.id === 'sky_staff').length;
  for (const id of ['chapter1', 'chapter4', 'chapter5', 'chapter12', 'chapter20']) { const w = World.create(id, 1); assert.equal(count(w), 1, id); assert.equal(count(new World(JSON.parse(JSON.stringify(w.state)))), 1); }
  const old = JSON.parse(JSON.stringify(World.create('chapter2', 1).state)); delete old.sky; for (const u of old.units) u.bag = u.bag.filter(s => s.id !== 'sky_staff');
  const w = new World(old); assert.equal(count(w), 1);
  w.find('sisa').bag = w.find('sisa').bag.filter(s => s.id !== 'sky_staff'); assert.equal(count(new World(w.state)), 0); assert.equal(count(w.next()), 0);
  const u = World.create('chapter1', 1).find('sisa'); reforge(u, 2); assert.ok(u.bag.some(s => s.id === 'sky_staff')); assert.ok(!u.bag.some(s => s.id === 'heal_staff'));
});

test('người cầm trượng tự chữa được cho mình, cây trượng nào cũng dùng được', async () => {
  const { staffFor, resolveHeal } = await import('../src/core/Combat.js');
  for (const id of ['heal_staff', 'great_staff', 'far_staff', 'sky_staff']) {
    const u = createUnit('sisa', 'player', 3, 3); u.bag = [newItem(id)]; u.hp = 3;
    const slot = staffFor(u, u), uses = slot.uses, r = resolveHeal(u, u, slot, () => 0.5);
    assert.ok(u.hp > 3 && r.before === 3 && r.amount > 0 && u.acted, id); assert.equal(slot.uses, uses - 1);
  }
  const a = createUnit('accor', 'player', 3, 3); a.hp = 3; assert.equal(staffFor(a, a), null);
});
