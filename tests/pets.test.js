// Pet: số liệu, tìm chủ, đổi chủ, cho ăn, trợ chiến, đỡ đòn, tái sinh, mang sang màn sau.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PETS, PET_IDS, GROW, FEED, stageOf } from '../src/data/pets.js';
import { CHAPTERS } from '../src/data/maps/index.js';
import { World } from '../src/core/World.js';
import { resolveBattle } from '../src/core/Combat.js';
import { perk } from '../src/core/Unit.js';
import { wrap } from '../src/core/Assets.js';

const { chars } = JSON.parse(fs.readFileSync(new URL('../assets/font/pixelviet.json', import.meta.url)));
const flat = { def: 0, avo: 0 };
const duel = id => { const w = World.create('chapter3', 5), a = w.find('accor'), d = w.team('enemy').find(u => !u.boss); a.pet = { id, exp: GROW[2] }; a.stats.hp = a.hp = 60; d.stats.hp = d.hp = 200; return { w, a, d }; };

test('pet: số liệu đủ ba bậc, chữ vừa khung', () => {
  for (const [id, p] of Object.entries(PETS)) {
    assert.ok(CHAPTERS[p.from], id); assert.equal(p.forms.length, 3);
    for (const v of [...Object.values(p.p), p.aid?.odds, p.aid?.power, p.ward?.odds].filter(Boolean)) assert.equal(v.length, 3);
    for (const t of [p.note, p.tale, p.name, p.pop, ...p.forms]) for (const c of t) assert.ok(chars.includes(c), `${id}: thiếu "${c}"`);
    assert.ok(wrap(p.note, 37).length <= 2, p.note); assert.ok(wrap(p.note, 35).length <= 3 && wrap(p.tale, 35).length <= 4, id);
    for (const f of p.forms) assert.ok(f.length <= 18);
  }
  assert.deepEqual([0, 20, 59, 60].map(exp => stageOf({ exp })), [1, 2, 2, 3]);
});
test('pet: nở sau màn, tìm đúng chủ, đi theo sang màn sau', () => {
  let w = World.create('chapter1', 3); assert.equal(w.pets().length, 0);
  w = w.next(); assert.equal(w.state.egg, 'wolf'); assert.equal(w.find('accor').pet.id, 'wolf');
  w.find('accor').pet.exp = 25; w = new World(JSON.parse(JSON.stringify(w.state)));
  const n = w.next(); assert.equal(n.state.egg, 'mist'); assert.equal(n.find('silke').pet.id, 'mist'); assert.equal(n.find('accor').pet.exp, 25);
  assert.equal(n.restart().pets().length, 2);
  assert.ok(!n.next().next().state.egg);   // màn 4 không có trứng
});
test('pet: vào thẳng giữa truyện, ván lưu cũ, người vắng mặt', () => {
  const w = World.create('chapter20', 2); assert.equal(w.pets().length, 7); assert.equal(new Set(w.pets().map(r => r.pet.id)).size, 7);
  const old = JSON.parse(JSON.stringify(World.create('chapter9', 2).state)); delete old.kennel; old.units.forEach(u => delete u.pet);
  assert.equal(new World(old).pets().length, 6);
  const nine = World.create('chapter8', 3).next(); assert.ok(!nine.find('lucas')); assert.ok(nine.pets().some(r => r.pet.id === 'dragon'));   // Lucas bỏ đi, rồng ở lại
});
test('pet: đổi chủ và cho ăn', () => {
  const w = World.create('chapter4', 2), a = w.find('accor'), l = w.find('lucas');
  assert.equal(a.pet.id, 'wolf'); w.leash('dragon', a); assert.equal(a.pet.id, 'dragon'); assert.equal(l.pet.id, 'wolf');
  w.leash('dragon', null); assert.ok(!a.pet && w.state.kennel.length === 1); w.leash('dragon', a); assert.equal(w.pets().length, 3); assert.equal(w.state.kennel.length, 0);
  const gold = w.state.gold = 9999, exp = l.pet.exp; assert.equal(w.feed('wolf'), 'ok'); assert.equal(l.pet.exp, exp + FEED.gain); assert.ok(w.state.gold < gold);
  w.state.gold = 0; assert.equal(w.feed('dragon'), 'poor'); w.state.gold = 9999; for (let i = 1; i < FEED.times; i++) w.feed('wolf'); assert.equal(w.feed('wolf'), 'full');
});
test('pet: ra đòn, cộng sức, lớn lên, địch thì không', () => {
  for (const id of PET_IDS.filter(k => PETS[k].aid)) {
    const { w, a, d } = duel(id), log = resolveBattle(a, d, flat, flat, 1, () => 0.01);
    assert.equal(log.pet.id, id); assert.ok(log.pet.dmg > 0 && d.hp === log.pet.hp); assert.equal(a.pet.exp, GROW[2] + 1);
    w.aftermath(a, d, log); if (id === 'dragon') assert.ok(w.state.fires); if (id === 'mist') assert.ok(d.chill);
  }
  const { a, d } = duel('wolf'); a.sect = null; assert.equal(perk(a, 'crit', d), PETS.wolf.p.crit[2]);
  a.pet.exp = 19; assert.equal(resolveBattle(a, d, flat, flat, 1, () => 0.99).grown, 'a'); assert.equal(stageOf(a.pet), 2);
});
test('pet: rùa đỡ một nửa, phượng hoàng cứu một lần mỗi màn', () => {
  const t = duel('turtle'); let log = resolveBattle(t.d, t.a, flat, flat, 1, () => 0.01); assert.equal(log.strikes.filter(s => s.ward).length, 1);
  const { a, d } = duel('phoenix'); a.hp = 1; d.stats.atk = 99; log = resolveBattle(d, a, flat, flat, 1, () => 0.01);
  assert.ok(log.strikes.some(s => s.reborn)); assert.ok(a.reborn);
  a.hp = 1; resolveBattle(d, a, flat, flat, 1, () => 0.01); assert.equal(a.hp, 0);
});
test('bản đưa lên web mang đủ mọi tệp hình mà game nạp', () => {
  const read = f => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), dir = new URL('../.github/workflows/', import.meta.url);
  const flow = fs.readdirSync(dir).map(f => read(`.github/workflows/${f}`)).join('\n'), copy = read('tools/build.mjs').split('\n').find(l => l.startsWith('const COPY'));
  assert.match(flow, /node tools\/build\.mjs _site/);
  for (const [, f] of read('src/core/Assets.js').matchAll(/'(assets\/[\w./]+)'/g)) assert.ok(copy.includes(f) || copy.includes(f.split('/').slice(0, 2).join('/')), `${f} không được chép lên web`);
});
