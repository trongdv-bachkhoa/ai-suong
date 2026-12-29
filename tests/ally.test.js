// Trợ tướng: chữ vừa khung, gọi vào trận, thân thiết và nghỉ đúng luật, tuyệt chiêu dùng được.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ALLIES, ALLY_IDS, BOND_MAX } from '../src/data/allies.js';
import { BOSSES } from '../src/data/bosses.js';
import { UNITS } from '../src/data/units.js';
import { CHAPTERS } from '../src/data/maps/index.js';
import { World } from '../src/core/World.js';
import { skillOf, perk } from '../src/core/Unit.js';
import { autoplay } from './bot.js';
import { wrap } from '../src/core/Assets.js';

const { chars } = JSON.parse(fs.readFileSync(new URL('../assets/font/pixelviet.json', import.meta.url)));
test('trợ tướng: dữ liệu đủ, chữ có trong phông và vừa khung', () => {
  for (const [id, a] of Object.entries(ALLIES)) {
    assert.ok(CHAPTERS[a.from].enemies.some(p => p.unit === id) && BOSSES[id], id); assert.equal(a.talks.length, BOND_MAX); assert.ok(a.title.length <= 21 && UNITS[id].name.length <= 15, id);
    const face = UNITS[id].face; assert.ok(wrap(a.ask, face ? 27 : 36).length <= 5, `${id} ask`); assert.ok(wrap(a.note, 37).length <= 2);
    for (const [who, text] of [...a.yes, ...a.no, ...a.talks.flat()]) { assert.ok(UNITS[who], who); assert.ok(wrap(text, UNITS[who].face ? 27 : 36).length <= 4, text); }
    for (const c of [a.ask, a.title, a.note, ...[...a.yes, ...a.no, ...a.talks.flat()].map(l => l[1])].join('')) assert.ok(chars.includes(c), `${id}: thiếu "${c}"`);
  }
});
test('trợ tướng: vào trận cạnh Accor, có tuyệt chiêu, xong trận thì thân hơn và nghỉ một màn', () => {
  let w = World.create('chapter6', 4);
  assert.deepEqual(Object.keys(w.state.allies), ['hanphong', 'chancellor']);
  assert.ok(!World.create('chapter1', 1).state.allies.hanphong);
  w.state.call = 'hanphong'; w.march();
  const u = w.find('hanphong');
  assert.ok(u && u.guest && !u.boss && u.team === 'player' && !u.sect); assert.equal(skillOf(u).name, BOSSES.hanphong.skill.name); assert.equal(perk(u, 'wall'), 4);
  assert.equal(w.restart().find('hanphong'), null); assert.equal(w.restart().state.call, 'hanphong');   // thua thì về trại, chọn lại được
  w = w.next();
  assert.deepEqual(w.state.allies.hanphong, { bond: 1, rest: true }); assert.deepEqual(w.state.chat, ['hanphong', 0]); assert.ok(!w.allyReady('hanphong') && !w.find('hanphong'));
  assert.ok(!w.state.allies.sandking); w.recruit('sandking');
  w.state.call = 'sandking'; w.march(); w.find('sandking').hp = 0; w.sweep();
  w = w.next(); assert.deepEqual(w.state.allies, { hanphong: { bond: 1 }, chancellor: { bond: 0 }, sandking: { bond: 0, rest: true } }); assert.ok(!w.state.chat);
  assert.equal(World.create('gate2', 1).state.allies, undefined);
});
test('trợ tướng: đánh trọn một màn ở mọi thời đại, không lỗi luật', () => {
  let win = 0, plain = 0;
  for (const [ch, id] of [['chapter7', 'hanphong'], ['chapter9', 'snowqueen'], ['chapter12', 'major'], ['chapter14', 'overseer'], ['chapter18', 'admiral'], ['chapter17', 'librarian'], ['chapter16', 'warlord'], ['chapter10', 'sandking'], ['chapter13', 'chancellor']]) for (let i = 0; i < 12; i++) {
    const w = World.create(ch, i * 131); w.state.call = id; w.march(); assert.ok(w.find(id), id); win += autoplay(w).outcome() === 'win';
    plain += autoplay(World.create(ch, i * 131)).outcome() === 'win';
  }
  console.log(`# có trợ tướng thắng ${win}/108, không có ${plain}/108`);
  assert.equal(ALLY_IDS.length, 9);
});
