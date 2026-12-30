// Hợp thể: số liệu, điều kiện, ba lượt rồi tách ra, chiêu riêng dùng một lần, có đủ hình cho năm thời đại.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DIVINE_IDS, LATE_IDS, beastOf } from '../src/data/divine.js';
import { FUSIONS, FUSE_TURNS, fuseOf } from '../src/data/fusions.js';
import { World } from '../src/core/World.js';
import { perk, titleOf, weaponsOf, itemOf, equip } from '../src/core/Unit.js';
import { resolveBattle, mendOf } from '../src/core/Combat.js';
import { wrap } from '../src/core/Assets.js';

const { chars } = JSON.parse(fs.readFileSync(new URL('../assets/font/pixelviet.json', import.meta.url)));
const ready = (id, chapter = LATE_IDS.includes(id) ? 'chapter30' : 'chapter17') => { const w = World.create(chapter, 5), u = w.find(id); u.rage = 100; return { w, u }; };

test('hợp thể: đủ mười tướng, năm dáng, chữ có trong phông và vừa khung', () => {
  assert.deepEqual(Object.keys(FUSIONS).sort(), [...DIVINE_IDS].sort());
  for (const [id, f] of Object.entries(FUSIONS)) {
    assert.equal(new Set(f.forms).size, 5, id);
    for (const t of [...f.forms, f.cry, f.art.name, f.art.note]) for (const c of t) assert.ok(chars.includes(c), `${id}: thiếu "${c}"`);
    for (const t of f.forms) assert.ok(t.length <= 16, `${t} ${t.length}`);
    assert.ok(wrap(`"${f.cry}"`, 36).length <= 2, f.cry); assert.ok(wrap(f.art.note, 36).length <= 3, f.art.note);
  }
  for (let e = 1; e <= 5; e++) {   // 7 khung 208x196 và 2 khung bản đồ 40x40, 7 hàng
    const b = fs.readFileSync(new URL(`../assets/era/f${e}.png`, import.meta.url));
    assert.deepEqual([b.readUInt32BE(16), b.readUInt32BE(20)], [208 * 7 + 80, 196 * 7]);
  }
  for (const id of LATE_IDS) {   // áo thăng bậc và năm dáng của từng người Phần 2
    const b = fs.readFileSync(new URL(`../assets/era/late_${id}.png`, import.meta.url));
    assert.deepEqual([b.readUInt32BE(16), b.readUInt32BE(20)], [208 * 7 + 80, 196 * 6]);
  }
});
test('hợp thể: cần thần thú và đầy nộ, không mất lượt, mỗi màn một lần', () => {
  const { w, u } = ready('accor'); u.hp = 5; u.venom = 3;
  assert.ok(w.canFuse(u)); u.rage = 99; assert.ok(!w.canFuse(u)); u.rage = 100;
  u.divine = false; assert.ok(!w.canFuse(u)); u.divine = true;
  const wall = perk(u, 'wall'), n = w.fuse(u);
  assert.ok(n > 0 && !u.venom && !u.acted && u.rage === 0 && perk(u, 'wall') > wall);
  assert.equal(titleOf(u), FUSIONS.accor.forms[4]); assert.ok(!w.actsOf(u).includes('divine:accor'));
  u.rage = 100; assert.ok(!w.canFuse(u));
  assert.equal(fuseOf(new World(JSON.parse(JSON.stringify(w.state))).find('accor')).form, 4);
  for (let i = 1; i <= FUSE_TURNS; i++) { assert.ok(fuseOf(u), `lượt ${i}`); w.nextPhase(); assert.equal(!!fuseOf(u), i < FUSE_TURNS); if (i < FUSE_TURNS) w.nextPhase(); }
  assert.equal(perk(u, 'wall'), wall); assert.ok(!w.canFuse(u)); assert.ok(beastOf(u));
  const next = w.next().find('accor'); assert.ok(!next.fused && !next.used);
});
test('hợp thể: chiêu riêng luôn trúng, chỉ dùng khi đang hợp thể và một lần', () => {
  for (const id of DIVINE_IDS) {
    const { w, u } = ready(id), f = w.team('enemy').find(o => !o.boss), own = () => w.strikes(u).find(a => a.fuse);
    const arm = weaponsOf(u)[0], d = itemOf(arm).minRange; equip(u, u.bag.indexOf(arm));
    assert.ok(!own()); w.fuse(u); assert.equal(own().fuse, id);
    Object.assign(f, { x: u.x, y: u.y - d, hp: 500 }); f.stats.hp = 500; w.team('player').forEach(o => { o.hp = Math.min(o.hp, 5); });
    const log = resolveBattle(u, f, w.ground(u), w.ground(f), d, w.rng, own()); w.aftermath(u, f, log);
    assert.equal(log.strikes[0].skill.fuse, id); assert.ok(log.strikes[0].dmg > 0, id); assert.ok(!own(), id);
    if (id === 'sisa') assert.ok(log.mended.length);
  }
  const { w, u } = ready('sisa'), s = { might: 10 }, n = mendOf(u, s); w.fuse(u); assert.ok(mendOf(u, s) > n);
});
