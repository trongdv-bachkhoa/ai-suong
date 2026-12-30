// Thế đánh, môn phái, luật thời đại, lựa chọn và kết truyện.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { STYLES } from '../src/data/styles.js';
import { SECTS, SECT_IDS, SECRET_AT, HOME_SECT, DUOS, ACTS, TASK_STEPS, RANKS } from '../src/data/sects.js';
import { CHAPTERS, PARTS, partOf } from '../src/data/maps/index.js';
import { ENDINGS, endingsOf, endings2, endings3 } from '../src/data/endings.js';
import { ITEMS } from '../src/data/weapons.js';
import { World } from '../src/core/World.js';
import { Grid, distance } from '../src/core/Grid.js';
import { resolveBattle, strikeStats } from '../src/core/Combat.js';
import { createUnit, styleOf, newItem, rankIn, duoOf, train, movOf, classOf, attackWeapon, isPromoted, skillOf, titleOf } from '../src/core/Unit.js';

const flat = { def: 0, avo: 0 };
const { chars } = JSON.parse(fs.readFileSync(new URL('../assets/font/pixelviet.json', import.meta.url)));
const ok = (text = '', max) => { for (const c of text) assert.ok(chars.includes(c), `thiếu "${c}" trong "${text}"`); assert.ok([...text].length <= max, `"${text}" dài quá ${max}`); };
const hero = (id, ...bag) => Object.assign(createUnit(id, 'player', 0, 0), { bag: bag.map(newItem), element: null, sect: null });
/** Ván trống trải để thử luật: chỉ có người cần thử, đứng ở giữa đồng. */
const arena = (sect, id = 'accor') => {
  const w = World.create('chapter1', 5), u = w.find(id), foes = w.team('enemy').filter(o => !o.boss).slice(0, 2);
  w.state.camp = null;
  w.chapter = { ...w.chapter, grid: Array.from({ length: 20 }, () => Array(15).fill('g')), reinforcements: [] };
  w.mapGrid();
  w.units.length = 0; w.units.push(u, ...foes);
  Object.assign(u, { x: 7, y: 10, sect, element: null });
  foes.forEach((f, i) => Object.assign(f, { x: 7 + i, y: 3, hp: 40, stats: { ...f.stats, hp: 40 } }));
  return { w, u, foes };
};

test('thế đánh: bảy tướng, mỗi tướng ít nhất hai thế, chữ vừa khung', () => {
  assert.equal(Object.keys(STYLES).length, 7);
  for (const { set } of Object.values(STYLES)) { assert.ok(Object.keys(set).length >= 2); for (const s of Object.values(set)) { ok(s.name, 12); ok(s.note, 26); } }
  assert.equal(styleOf(hero('dean', 'iron_bow')).name, 'CUNG THẾ');
  assert.equal(styleOf(hero('dean', 'long_bow')).name, 'PHỤC KÍCH');
  assert.equal(styleOf(hero('silke', 'fire')).name, 'HỎA PHÁP');
  assert.equal(styleOf(hero('silke', 'ice')).name, 'TĨNH PHÁP');
  assert.equal(styleOf(hero('rina', 'killing_edge')).name, 'BẠT ĐAO');
  assert.equal(styleOf(hero('boren', 'iron_lance')).name, 'THỦ THÀNH');
  assert.equal(styleOf({ ...hero('boren', 'iron_axe'), team: 'enemy' }).name, undefined);
  const foe = Object.assign(createUnit('garm', 'enemy', 1, 0), { stats: { hp: 60, atk: 20, skl: 5, spd: 1, lck: 0, def: 10, res: 0, mov: 5 }, hp: 60 });
  const base = (u, id) => u.stats.atk + ITEMS[id].might;
  const b = hero('boren', 'iron_axe');
  assert.ok(strikeStats(b, foe, flat).dmg > strikeStats({ ...b, team: 'enemy' }, foe, flat).dmg);   // xuyên giáp
  const s = hero('sisa', 'light'); s.hp = 1; s.stats.spd = 1;
  resolveBattle(s, { ...foe, bag: [newItem('iron_axe')] }, flat, flat, 2, () => 0);
  assert.ok(s.hp > 1 && base(s, 'light') > 0);   // KHAI QUANG hút máu
});

test('18 môn phái: đủ chữ, đủ nhiệm vụ, sáu bí truyền học được trong truyện', () => {
  assert.equal(SECT_IDS.length, 18);
  assert.equal(new Set(SECT_IDS.map(id => SECTS[id].name)).size, 18);
  for (const s of Object.values(SECTS)) {
    ok(s.name, 12); assert.ok(s.lines.length <= 3); s.lines.forEach(l => ok(l, 40)); ok(s.task, 32); assert.equal(s.arms.length, 5); s.arms.forEach(a => ok(a, 20)); ok(s.greet, 200); ok(s.master, 200);
    Object.values(s.v).forEach(v => assert.equal(v.length, RANKS.length));
    s.acts.forEach(a => assert.ok(ACTS[a]));
  }
  for (const d of DUOS) { ok(d.note, 40); d.pair.forEach(p => assert.ok(SECTS[p])); }
  assert.equal(Object.keys(SECRET_AT).length, 6);
  for (const [s, id] of Object.entries(SECRET_AT)) assert.ok(CHAPTERS[id].teach === s || Object.values(CHAPTERS[id].events).some(e => e.reward.sect === s), `${id} không dạy ${s}`);
  for (const [u, s] of Object.entries(HOME_SECT)) assert.equal(createUnit(u, 'player', 0, 0).sect, s);
});

test('lên bậc môn phái theo nhiệm vụ; phái phụ luôn ở bậc 1; hợp kích cần đúng cặp', () => {
  const u = createUnit('accor', 'player', 0, 0);
  assert.equal(rankIn(u, 'longthuong'), 1);
  train(u, 'longthuong', TASK_STEPS[0]); assert.equal(rankIn(u, 'longthuong'), 2);
  train(u, 'longthuong', TASK_STEPS[1]); assert.equal(rankIn(u, 'longthuong'), 3);
  assert.equal(duoOf(u), null);
  u.sect2 = 'longky'; assert.equal(duoOf(u).id, 'skyfall'); assert.equal(rankIn(u, 'longky'), 1);
  assert.ok(!rankIn(u, 'thanhy'));
});

test('nút môn phái: trụ, bẫy, hình nộm, đóng băng, tấu nhạc, hồi sinh, gọi hồn, chiếm quyền, đổi chỗ, quay ngược', () => {
  { const { w, u, foes: [f] } = arena('coquan');
    assert.deepEqual(w.actsOf(u), ['turret', 'trap']);
    const t = w.act(u, 'turret').unit; assert.ok(t.guest && t.still && distance(t, u) <= 2 && w.left(u, 'turret') === 0);
    w.act(u, 'trap'); const keys = Object.keys(w.state.traps); assert.ok(keys.length >= 3);
    const [x, y] = keys[0].split(',').map(Number), hp = f.hp; Object.assign(f, { x, y: y - 3 });
    const zone = w.grid.reach(f, w.units, 9), go = w.approach(f, { node: zone.get(w.grid.key(x, y)), target: null });
    assert.deepEqual(go.path.at(-1), { x, y }); assert.ok(f.hp < hp && !w.state.traps[keys[0]]); }
  { const { w, u } = arena('anhmon'); const d = w.act(u, 'decoy').unit; assert.ok(d.decoy && d.hp === 1 && u.ghost); }
  { const { w, u } = arena('nguhanh'); w.setLand(7, 9, '~'); assert.ok(w.actsOf(u).includes('freeze')); w.act(u, 'freeze'); assert.ok(Number.isFinite(w.grid.at(7, 9).cost.foot)); }
  { const { w, u } = arena('nhacphuong'), p = Object.assign(createUnit('dean', 'player', 7, 9), { uid: 'd', acted: true }); w.units.push(p); assert.deepEqual(w.actTargets(u, 'song'), [p]); w.act(u, 'song', p); assert.equal(p.acted, false); }
  { const { w, u } = arena('thanhy'); w.state.fallen = [Object.assign(createUnit('dean', 'player', 1, 1), { uid: 'd', hp: 0 })]; const p = w.act(u, 'revive').unit; assert.ok(p.hp > 0 && w.find('dean') === p && !w.state.fallen.length); }
  { const { w, u, foes: [f] } = arena('vonghon'); Object.assign(f, { x: 8, y: 10, hp: 0 }); w.sweep(); assert.ok(w.actsOf(u).includes('raise')); assert.equal(w.act(u, 'raise').unit.team, 'player'); }
  { const { w, u } = arena('madao'); const m = Object.assign(createUnit('gunpost', 'enemy', 9, 10), { uid: 'm' }); w.units.push(m); assert.deepEqual(w.actTargets(u, 'hack'), [m]); w.act(u, 'hack', m); assert.equal(m.team, 'player'); }
  { const { w, u } = arena('suongmon'), p = Object.assign(createUnit('dean', 'player', 3, 10), { uid: 'd' }); w.units.push(p); w.act(u, 'swap', p); assert.deepEqual([u.x, p.x], [3, 7]); }
  { const { w, u } = arena('thienco'); w.nextPhase(); w.nextPhase(); u.hp = 5; const r = w.act(u, 'rewind').world; assert.ok(r.find('accor').hp > 5 && w.left(r.find('accor'), 'rewind') === 0); }
  { const { w, u } = arena('nguthu'); const b = w.act(u, 'beast').unit; assert.equal(classOf(b).name, classOf(createUnit('wolf', 'player', 0, 0)).name); }
});

test('luật môn phái trong trận: canh bắn, đẩy lùi, đỡ đòn, độc, long kỵ bay', () => {
  { const { w, u, foes: [f] } = arena('thantien', 'dean'); u.bag = [newItem('iron_bow')]; w.nextPhase(); assert.ok(u.watch);
    const hp = f.hp; Object.assign(f, { x: 7, y: 5 }); const zone = w.grid.reach(f, w.units, 9); w.approach(f, { node: zone.get(w.grid.key(7, 8)), target: null }); assert.ok(f.hp < hp && !u.watch); }
  { const { w, u, foes: [f] } = arena('quyenmon'); Object.assign(f, { x: 7, y: 9 }); w.aftermath(u, f, { strikes: [{ side: 'a', hit: true, dmg: 5 }] }); assert.equal(f.y, 8); }
  { const { w, u, foes: [f] } = arena('doccoc'); Object.assign(f, { x: 7, y: 9 }); const log = resolveBattle(u, f, flat, flat, 1, () => 0); w.aftermath(u, f, log); assert.ok(f.venom >= 1 || f.hp <= 0); }
  { const { u } = arena('longky'); assert.equal(classOf(u).move, 'fly'); assert.ok(movOf(u) > 0); }
});

test('chiến trường mới: thành nộp thuế, pháo ngắm trước, cổng dịch chuyển, máy điều khiển', () => {
  const town = World.create('chapter6', 2);   // chương có thành
  const c = Object.values(CHAPTERS).find(o => o.towns); assert.ok(c);
  const t = World.create(c.id, 2), [k] = t.towns(), [x, y] = k.split(',').map(Number), a = t.find('accor'); void town;
  t.state.units = t.units.filter(o => o === a || o.boss);
  Object.assign(a, { x, y }); const gold = t.state.gold; t.nextPhase(); t.nextPhase(); assert.equal(t.state.gold, gold + c.towns.tax);
  const g = Object.values(CHAPTERS).find(o => o.barrage), w = World.create(g.id, 2);
  while (w.state.turn < g.barrage.from) w.nextPhase();
  if (w.state.phase !== 'player') w.nextPhase();
  assert.equal(w.state.aim.length, g.barrage.n);
  const p = w.state.aim[0], u = w.unitAt(p.x, p.y), hp = u.hp; assert.ok(w.aimedAt(p.x + 1, p.y)); w.nextPhase(); assert.ok(u.hp < hp || hp === 1);
  const rows = Array.from({ length: 20 }, () => Array(15).fill('Q')); rows[2][2] = 'e'; rows[17][12] = 'e';
  const n = new Grid(rows).reach({ ...createUnit('accor', 'player', 2, 3) }, [], 3); assert.ok(n.has(new Grid(rows).key(12, 17)));
  const m = World.create('chapter13', 2), lord = m.find('dean'); Object.assign(lord, { x: 5, y: 9 }); const r = m.claim(lord); assert.ok(r.ok); assert.notEqual(m.grid.code(7, 4), CHAPTERS.chapter13.grid[4][7]);
  Object.assign(lord, { x: 9, y: 9 }); m.claim(lord); assert.ok(!m.team('enemy').some(o => o.classId === 'turret'));
});

test('truyện: 40 màn, 9 phần, lựa chọn đổi đội hình, bảy cái kết', () => {
  assert.equal(Object.keys(CHAPTERS).length, 40); assert.equal(PARTS.length, 9); assert.deepEqual(['chapter1', 'chapter5', 'chapter6', 'chapter20', 'chapter21', 'chapter30', 'chapter31', 'chapter40'].map(partOf), [0, 0, 1, 4, 5, 6, 7, 8]);
  for (const c of Object.values(CHAPTERS)) for (const [, text] of [...Object.values(c.talk || {}).flat(), ...Object.values(c.events).map(e => [0, e.text]), ...Object.values(c.events).filter(e => e.done).map(e => [0, e.done]), [0, c.win.text], [0, c.name], ...(c.reinforcements || []).map(r => [0, r.text]), ...(c.choice ? [[0, c.choice.text], ...c.choice.options.map(o => [0, o[1]])] : []), ...(c.choice ? c.choice.options.flatMap(o => o[2]) : [])]) ok(text, 220);
  const keys = Object.values(CHAPTERS).filter(c => c.choice).map(c => c.choice.key).sort(); assert.deepEqual(keys, ['chancellor', 'hunter', 'lucas', 'silke', 'varkas']);
  const kind = { chancellor: 'spare', lucas: 'spare', silke: 'spare' };
  assert.deepEqual(endingsOf(kind), ['break', 'keep', 'mist']); assert.deepEqual(endingsOf({ ...kind, lucas: 'kill' }), ['break', 'keep']);
  assert.deepEqual(endings2({ varkas: 'trust' }), ['cut', 'weave']); assert.deepEqual(endings2({ varkas: 'banish' }), ['cut']);
  assert.deepEqual(Object.values(CHAPTERS).filter(c => c.ending).map(c => c.id), ['chapter20', 'chapter30', 'chapter40']);
  assert.deepEqual(endings3({ hunter: 'spare' }), ['free', 'name']); assert.deepEqual(endings3({}), ['free']);
  for (const e of Object.values(ENDINGS)) { ok(e.pick, 20); ok(e.title, 28); e.lines.forEach(l => ok(l, 220)); }
  const has = (id, story, who) => !!World.create(id, 1, { story }).find(who);
  assert.ok(has('chapter10', { lucas: 'spare' }, 'lucas') && !has('chapter10', { lucas: 'kill' }, 'lucas'));
  assert.ok(has('chapter17', { ...kind }, 'silke') && !has('chapter17', { silke: 'kill' }, 'silke') && !has('chapter12', {}, 'silke'));
  assert.ok(has('chapter28', { varkas: 'trust' }, 'mistking') && !has('chapter28', { varkas: 'banish' }, 'mistking') && !has('chapter27', {}, 'mistking'));
});

test('sang thời đại mới: đổi hình, rèn lại vũ khí, đồ thừa vào kho, người vắng giữ cấp', () => {
  let w = World.create('chapter5', 3); w.find('lucas').level = 17; w = w.next();
  assert.equal(w.state.chapter, 'chapter6'); assert.equal(w.state.forged.length, w.team('player').length);
  for (const u of w.team('player')) { assert.equal(u.era, 2); assert.ok(classOf(u) && u.bag.length && u.bag.length <= 5); u.bag.forEach(s => assert.ok(ITEMS[s.id])); }
  const nine = World.create('chapter8', 3, { party: w.team('player') }).next();
  assert.ok(!nine.find('lucas') && nine.state.away.some(u => u.defId === 'lucas' && !u.bag.length));
  nine.state.story.lucas = 'spare'; assert.ok(nine.next().find('lucas').level >= 17);
  assert.ok(!World.create('chapter7', 3, { party: w.team('player') }).state.forged);
});

test('ván lưu trước khi có môn phái vẫn chơi tiếp được', () => {
  const s = JSON.parse(JSON.stringify(World.create('chapter3', 1).state)); delete s.sects; delete s.story; s.units.forEach(u => delete u.sect);
  const w = new World(s); assert.deepEqual(w.state.sects, ['nguthu']); assert.equal(w.find('accor').sect, 'longthuong'); assert.equal(w.next().state.chapter, 'chapter4');
});

test('Phần 2 và 3: qua màn 20, 30 thì đi tiếp, tướng mới có đủ hình, chiêu, vũ khí; trận cuối là khổng lồ', () => {
  let w = World.create('chapter20', 4); w.state.story.ending = 'break'; w = w.next();
  assert.equal(w.state.chapter, 'chapter21'); assert.equal(w.state.story.ending, 'break');
  for (let n = 22; n <= 30; n++) { w = w.next(); assert.equal(w.state.chapter, `chapter${n}`); assert.equal(new World(JSON.parse(JSON.stringify(w.state))).units.length, w.units.length); }
  assert.equal(w.find('titan6').titan, 'core'); { const f = new World(JSON.parse(JSON.stringify(w.state))); f.find('titan6').hp = 0; assert.equal(f.outcome(), 'win'); }
  w.state.story.ending = 'cut';   // Phần 3 đi tiếp từ đúng ván ấy
  for (let n = 31; n <= 40; n++) { w = w.next(); assert.equal(w.state.chapter, `chapter${n}`); assert.equal(new World(JSON.parse(JSON.stringify(w.state))).units.length, w.units.length); }
  assert.equal(w.next(), null);
  assert.equal(w.team('player').length, 10);
  for (const id of ['young', 'mai', 'mistking']) { const u = w.find(id); assert.ok(u && !u.guest && attackWeapon(u) && isPromoted(u) && u.bag.length <= 5, id); ok(skillOf(u).name, 20); ok(titleOf(u), 16); }
  assert.equal(w.find('titan7').titan, 'core'); assert.equal(w.outcome(), null); w.find('titan7').hp = 0; assert.equal(w.outcome(), 'win');
});
