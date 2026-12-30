// Thần thú: số liệu, quy phục đúng màn, tiến hóa theo thời đại, chiêu giáng thế một lần mỗi màn.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DIVINE, DIVINE_IDS, LATE_IDS, beastOf } from '../src/data/divine.js';
import { artOf } from '../src/data/arts.js';
import { CHAPTERS } from '../src/data/maps/index.js';
import { World } from '../src/core/World.js';
import { perk } from '../src/core/Unit.js';
import { wrap } from '../src/core/Assets.js';

const { chars } = JSON.parse(fs.readFileSync(new URL('../assets/font/pixelviet.json', import.meta.url)));

test('thần thú: đủ năm hình dạng, chữ có trong phông và vừa khung', () => {
  assert.equal(DIVINE_IDS.length, 10); assert.deepEqual(LATE_IDS, ['young', 'mai', 'mistking']);
  for (const id of LATE_IDS) assert.ok(DIVINE[id].grow.length === 4 && DIVINE[id].grow.every(c => CHAPTERS[c]), id);
  for (const [id, d] of Object.entries(DIVINE)) {
    assert.ok(CHAPTERS[d.from], id); assert.equal(d.forms.length, 5); assert.equal(Object.values(d.p)[0].length, 5);
    for (const t of [d.name, ...d.forms, d.gain, d.art.name, d.art.note, ...d.vow, d.oath, d.bow]) for (const c of t) assert.ok(chars.includes(c), `${id}: thiếu "${c}"`);
    for (const t of [...d.vow, d.bow]) assert.ok(wrap(t, 35).length <= 4, t);
    assert.ok(wrap(`"${d.oath}"`, 35).length <= 3); assert.ok(wrap(d.art.note, 35).length <= 3, d.art.note); assert.ok(wrap(d.art.note, 37).length <= 2, d.art.note);
    assert.equal(artOf(`divine:${id}`).divine, id);
  }
  assert.equal(artOf('divine:garm'), null);
});
test('thần thú: quy phục sau đúng màn, đi theo và tự tiến hóa qua năm thời đại', () => {
  let w = World.create('chapter1', 3); assert.ok(!w.units.some(beastOf));
  w = w.next(); assert.deepEqual(w.state.vows, ['accor']); assert.equal(beastOf(w.find('accor')).form, 0); assert.ok(!beastOf(w.find('dean')));
  const seen = new Set();
  for (delete w.state.vows; w; w = w.next()) {
    const b = beastOf(w.find('accor')); assert.equal(b.form, (w.chapter.era || 1) - 1); seen.add(b.form);
    for (const id of LATE_IDS) assert.equal(beastOf(World.create('chapter31', 4).find(id)).form, 4);   // sang Phần 3 vẫn giữ hình cuối
  assert.equal(new World(JSON.parse(JSON.stringify(w.state))).units.filter(beastOf).length, w.units.filter(beastOf).length);
  }
  assert.equal(seen.size, 5);
  assert.equal(World.create('chapter20', 1).units.filter(beastOf).length, 7);
  assert.ok(!World.create('chapter20', 1).units.some(u => u.team === 'enemy' && beastOf(u)));
});
test('thần thú: ván lưu cũ được xem bù cảnh quy phục, vào thẳng giữa truyện thì không', () => {
  const s = JSON.parse(JSON.stringify(World.create('chapter4', 2).state)); assert.ok(!s.vows);
  delete s.beasts; s.units.forEach(u => delete u.divine);
  assert.deepEqual(new World(s).state.vows, ['accor', 'dean', 'silke']);
});
test('thần thú: giáng thế một lần mỗi màn, không giết hẳn, màn sau dùng lại được', () => {
  for (const id of DIVINE_IDS) {
    const w = World.create(LATE_IDS.includes(id) ? 'chapter29' : 'chapter17', 5), u = w.find(id), f = w.team('enemy')[0], key = `divine:${id}`;
    Object.assign(f, { x: u.x, y: u.y - 1 }); u.hp = 5;
    assert.equal(w.actsOf(u)[0], key, id); assert.equal(w.left(u, key), 1);
    const hp = f.hp, r = w.act(u, key);
    if (r.art.foe) assert.ok(f.hp < hp && f.hp >= 1); if (r.art.ally?.heal) assert.ok(u.hp > 5);
    assert.ok(u.acted); assert.equal(w.left(u, key), 0); assert.equal(w.next().left(w.next().find(id) || w.find(id), key), w.next().find(id) ? 1 : 0);
  }
  const w = World.create('chapter17', 5), u = w.find('accor'), n = perk(u, 'dmg'); u.divine = false; assert.equal(n - perk(u, 'dmg'), DIVINE.accor.p.dmg[4]);
});
test('thần thú: ba tướng Phần 2 gặp thần thú sau khi gia nhập, rồi lớn dần theo màn', () => {
  let w = World.create('chapter22', 4); assert.ok(!beastOf(w.find('young')));
  const seen = { young: [], mai: [], mistking: [] }, met = {};
  for (w = w.next(); w.state.chapter !== 'chapter31'; w = w.next()) {
    for (const id of w.state.vows || []) met[id] = w.state.chapter;
    delete w.state.vows;
    for (const id of LATE_IDS) { const b = beastOf(w.find(id) || {}); if (b) seen[id].push(b.form); }
    for (const [id, was] of w.state.grew || []) assert.ok(w.find(id).divine > was);
    if (w.state.chapter === 'chapter24') assert.deepEqual(w.state.grew, [['young', 1]]);
  }
  assert.deepEqual(met, { young: 'chapter23', mai: 'chapter24', mistking: 'chapter29' });
  assert.deepEqual(seen, { young: [0, 1, 1, 2, 2, 3, 3, 4], mai: [0, 1, 1, 2, 2, 3, 4], mistking: [2, 4] });
  assert.equal(new World(JSON.parse(JSON.stringify(World.create('chapter30', 2).state))).units.filter(beastOf).length, 10);
});
