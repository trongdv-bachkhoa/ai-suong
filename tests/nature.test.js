// Bản đồ biết phản ứng: thùng nổ, lửa lan và tàn, cầu sập rồi dựng lại, băng tan, điện truyền, xô xuống nước.
import test from 'node:test';
import assert from 'node:assert/strict';
import { STAGES } from '../src/data/maps/index.js';
import { World } from '../src/core/World.js';
import { BARREL, BRIDGE_TURNS, ICE_TURNS, FALL, blastOf, barrels, blasts, blast, explode, kindle, react, foretell, tumble, natureOf } from '../src/core/Nature.js';
import { newItem } from '../src/core/Unit.js';

/** Bãi trống với vài ô đặt sẵn, một ta một địch. */
function field(cells = {}, id = 'chapter1') {
  const w = World.create(id, 3);
  w.state.land = {}; for (let y = 0; y < w.grid.h; y++) for (let x = 0; x < w.grid.w; x++) w.state.land[`${x},${y}`] = '.';
  Object.assign(w.state.land, cells); w.mapGrid();
  const u = w.find('accor'), [d, e] = w.team('enemy').filter(o => !o.boss);
  w.state.units = [u, d, e]; Object.assign(u, { x: 5, y: 8, element: null }); Object.assign(d, { x: 5, y: 7, hp: 60 }); Object.assign(e, { x: 1, y: 1, hp: 60 }); d.stats.hp = e.stats.hp = 60;
  return { w, u, d, e };
}
const round = w => { w.nextPhase(); w.nextPhase(); };

test('thùng nổ: màn nào cũng có, không chặn đường, không đè lên ai', () => {
  let total = 0;
  for (const id of Object.keys(STAGES)) {
    const w = World.create(id, 1), list = barrels(w); total += list.length;
    assert.ok(list.length <= 4, id); if (!list.length) console.log(`# ${id} không có thùng`);
    for (const b of list) { assert.ok(!w.unitAt(b.x, b.y), id); assert.ok(!w.chapter.events[`${b.x},${b.y}`]); }
    const u = w.find(w.chapter.lose.unit), zone = g => g.reach({ ...u, sect: null }, [], 400), n = zone(w.grid).size;
    w.state.land = {}; w.mapGrid(); const all = zone(w.grid); assert.equal(all.size, n + list.filter(b => all.has(w.grid.key(b.x, b.y))).length, `${id}: thùng chặn đường`);
  }
  assert.ok(total >= 40, `${total}`);
});
test('thùng nổ: đau cả hai phe, nổ dây chuyền, không hạ gục ai, chỉ bắn được khi trong tầm', () => {
  const { w, u, d, e } = field({ '5,6': BARREL, '7,6': BARREL }); Object.assign(e, { x: 8, y: 6, hp: 3 });
  assert.equal(blasts(w, u).length, 0);   // kiếm không với tới
  u.y = 5; const [b] = blasts(w, u); assert.deepEqual([b.foes.length, b.mates.length], [1, 1]);
  const hp = [u.hp, d.hp]; blast(w, u, b);
  assert.deepEqual([u.hp, d.hp], hp.map(n => Math.max(1, n - blastOf(1)))); assert.equal(e.hp, 1); assert.ok(u.acted); assert.equal(barrels(w).length, 0); assert.equal(w.grid.code(5, 6), STAGES.chapter1.grid[6][5]);
});
test('lửa: lan qua cây, tàn thành tro, đốt cả hai phe', () => {
  const { w, u, d } = field({ '5,7': 'T', '6,7': 'T', '7,7': 'T' }); u.bag = [newItem('fire')];
  assert.equal(natureOf({ bag: u.bag, classId: 'mage', stats: {} }), 'fire');
  const mage = { ...u, classId: 'mage' }; assert.match(foretell(w, mage, d), /cây/);
  react(w, mage, d, 10); assert.ok(w.state.fires['5,7']); assert.ok(!w.state.fires['6,7']);
  Object.assign(u, { x: 6, y: 7 }); const hp = u.hp, foe = d.hp; d.ai = 'hold';
  round(w); assert.ok(w.state.fires['6,7']); assert.ok(d.hp < foe); assert.ok(u.hp < hp);
  round(w); assert.equal(w.grid.code(5, 7), '.'); assert.ok(w.state.scorch['5,7']); assert.ok(w.state.fires['7,7']);
  round(w); round(w); assert.deepEqual(w.state.fires, {}); assert.equal(w.grid.code(7, 7), '.');
});
test('cầu: cháy hết thì sập, người trên cầu rơi, bốn lượt sau dựng lại', () => {
  const { w, d } = field({ '4,7': 'W', '5,7': 'B', '6,7': 'W' }); d.element = null; kindle(w, 5, 7);
  round(w); const hp = d.hp; round(w);
  assert.equal(w.grid.code(5, 7), 'W'); assert.ok(d.y !== 7 || d.x !== 5); assert.ok(d.hp <= hp - FALL);
  const again = new World(JSON.parse(JSON.stringify(w.state)));
  for (let i = 0; i < BRIDGE_TURNS; i++) { assert.equal(again.grid.code(5, 7), 'W'); round(again); }
  assert.equal(again.grid.code(5, 7), 'B');
});
test('băng: nước đóng băng rồi tan, chờ người đứng trên băng, dập lửa', () => {
  const { w, u, d } = field({ '6,7': 'W', '4,7': 'T' }); kindle(w, 4, 7); u.element = 'frost';
  assert.match(foretell(w, u, d), /băng/); react(w, u, d, 10); assert.equal(w.grid.code(6, 7), 'i'); assert.ok(!w.state.fires['4,7']);
  Object.assign(d, { x: 6, y: 7 }); for (let i = 0; i < ICE_TURNS + 1; i++) round(w); assert.equal(w.grid.code(6, 7), 'i');
  d.x = 9; round(w); assert.equal(w.grid.code(6, 7), 'W');
});
test('sét truyền theo nước, xô xuống nước đau và chậm, trùm thì không', () => {
  const { w, u, d, e } = field({ '6,7': 'W', '6,6': 'W' }); u.element = 'thunder'; Object.assign(e, { x: 7, y: 6 });
  w.shots = []; react(w, u, d, 20); assert.equal(e.hp, 53); assert.equal(d.hp, 60);
  w.shots = []; assert.ok(tumble(w, d, 6, 7, 5)); assert.equal(d.hp, 49); assert.ok(d.chill);
  d.boss = true; assert.ok(!tumble(w, d, 6, 7, 5)); d.boss = false; assert.ok(!tumble(w, d, 5, 6, 5));
  w.setLand(5, 6, BARREL); explode(w, 5, 6); assert.ok(w.reacts.some(r => r.kind === 'boom'));
});
