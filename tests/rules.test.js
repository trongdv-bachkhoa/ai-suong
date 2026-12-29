import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ITEMS } from '../src/data/weapons.js';
import { CLASSES, MAX_LEVEL } from '../src/data/classes.js';
import { UNITS } from '../src/data/units.js';
import { TERRAIN } from '../src/data/terrain.js';
import { CHAPTERS, nextChapter } from '../src/data/maps/index.js';
import { BOSSES, HARD } from '../src/data/bosses.js';
import { START, NODES, DECOR } from '../src/data/worldmap.js';
import { TIPS, TIP_COLS, PAGES } from '../src/data/tips.js';
import { STAT } from '../src/data/text.js';
import { wrap } from '../src/core/Assets.js';
import { SKILLS } from '../src/data/skills.js';
import { MUSIC, parseLead, noteHz } from '../src/data/music.js';
import { World } from '../src/core/World.js';
import { Grid, distance } from '../src/core/Grid.js';
import { enrage, promote, addRage, skillReady, createUnit, equip, useItem, gainExp, newItem, addItem } from '../src/core/Unit.js';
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
      assert.ok(Number.isFinite(g.at(p.x, p.y).cost[CLASSES[UNITS[p.unit].class].move]), p.unit);
      assert.ok(!used.has(g.key(p.x, p.y))); used.add(g.key(p.x, p.y));
    }
    [...c.shop, ...c.market].forEach(i => assert.ok(ITEMS[i], i));
    assert.equal(new Set(c.market).size, c.market.length);
    assert.ok(NODES[c.id], `bản đồ thế giới thiếu ${c.id}`);
    assert.ok(MUSIC[c.music || 'map']);
    // Mọi rương, làng, cửa hàng và ô cần chiếm đều đi bộ tới được
    const lord = { ...createUnit('accor', 'player', c.players[0].x, c.players[0].y) }, walk = g.reach(lord, [], 200);
    const goals = [...Object.keys(c.events).map(k => k.split(',').map(Number)), ...(c.win.type === 'seize' ? [[c.win.x, c.win.y]] : [])];
    c.grid.forEach((r, y) => r.forEach((t, x) => { if ('SmKAE'.includes(t)) goals.push([x, y]); }));
    for (const [x, y] of goals) assert.ok(walk.has(g.key(x, y)), `${c.id}: không tới được ${x},${y}`);
    for (const e of Object.values(c.events)) if (e.reward.recruit) assert.ok(UNITS[e.reward.recruit]);
    for (const r of c.reinforcements || []) r.units.forEach(p => assert.ok(UNITS[p.unit]));
  }
  for (const t of Object.values(TERRAIN)) has(`scene_${t.scene}_0`);
  for (const [name] of [...DECOR, ...START.art, ...Object.values(NODES).flatMap(n => n.art)]) has(name);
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
  assert.equal(nextChapter('chapter3'), null);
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

for (const id of Object.keys(CHAPTERS)) test(`${id}: 200 trận tự đánh, không lỗi luật, độ khó vừa phải`, t => {
  let win = 0, stuck = 0, turns = 0, left = 0, level = 0;
  for (let i = 0; i < 200; i++) {
    const w = autoplay(World.create(id, i * 7919)), r = w.outcome();
    if (!r) stuck++;   // máy tự đánh hết vũ khí thì giằng co, người chơi thật còn cửa hàng
    if (r === 'win') { win++; turns += w.state.turn; left += w.team('player').length; level += w.team('player').reduce((s, u) => s + u.level, 0) / w.team('player').length; }
  }
  t.diagnostic(`${id}: thắng ${win}/200, trung bình ${(turns / win).toFixed(1)} lượt, còn ${(left / win).toFixed(1)} quân, cấp cuối ${(level / win).toFixed(1)}, giằng co ${stuck}`);
  assert.ok(stuck <= 10, `giằng co ${stuck}`);
  assert.ok(win >= 60 && win <= 185, `thắng ${win}/200`);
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
  d.hp = d.stats.hp = 200;
  assert.ok(!skillReady(a));
  addRage(a, 500);
  assert.ok(skillReady(a));
  const plain = forecast(a, d, flat, flat, 1).a.dmg, f = forecast(a, d, flat, flat, 1, true).a;
  assert.equal(f.dmg, Math.max(5, plain * 2)); assert.equal(f.hit, 100);
  const log = resolveBattle(a, d, flat, flat, 1, () => 0.999, true);
  assert.equal(log.strikes[0].skill.name, SKILLS.lord.name);
  assert.equal(d.hp, 200 - f.dmg);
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
    for (const n of ['idle_0', 'idle_1', 'atk_0', 'atk_1', 'atk_2', 'atk_3', 'atk_4', 'recover_0']) assert.ok(manifest.sprites[`battle_${b.form}_${n}`], b.form);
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
  assert.ok(m.hp > 5 && hit.drain === m.hp);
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
});

test('lời nhắc cho người mới: đúng lúc, vừa 3 dòng', () => {
  const w = World.create('chapter1', 3), [accor] = w.team('player');
  const m = { world: w, mode: 'idle', selected: null, targetKind: 'attack', targets: [], targetIndex: 0, canSkill: () => false, foesInRange: () => [] };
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
  w.state.turn = 2; see('goal'); see('inspect'); see('village');
  const lucas = w.find('lucas'), garm = w.find('garm');
  lucas.hp = 3; see('hurt');
  garm.fury = true; see('fury');
  Object.assign(m, { mode: 'target', selected: lucas, targets: [garm], canSkill: () => true });
  lucas.x = garm.x; lucas.y = garm.y + 1;
  see('skill'); see('aim'); see('triangle');
  Object.assign(m, { mode: 'idle' });
  accor.level = 10; accor.bag.push(newItem('promo_seal')); see('seal');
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
  assert.equal(strikeStats(dean, vesna, flat).dmg, dean.stats.atk + ITEMS.iron_bow.might * 2 - vesna.stats.def);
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
  assert.equal(w.give(accor, 'javelin'), 'bag'); w.give(accor, 'dagger');
  assert.equal(w.give(accor, 'elixir'), 'stash');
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
