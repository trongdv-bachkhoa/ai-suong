// Chiêu của lính: ai cũng có, chữ vừa khung, một lần mỗi trận, từ lượt 2, không hạ gục người đầy máu.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DRILLS, drillOf } from '../src/data/drills.js';
import { CHAPTERS } from '../src/data/maps/index.js';
import { UNITS } from '../src/data/units.js';
import { PALETTES, FX_NAMES } from '../src/core/Fx.js';
import { wrap } from '../src/core/Assets.js';
import { World } from '../src/core/World.js';
import { createUnit } from '../src/core/Unit.js';
import { resolveBattle } from '../src/core/Combat.js';
import { perk } from '../src/core/Unit.js';

const { chars } = JSON.parse(fs.readFileSync(new URL('../assets/font/pixelviet.json', import.meta.url)));
const flat = { def: 0, avo: 0 };

test('mọi loại lính trong truyện đều có chiêu, chữ vừa khung', () => {
  for (const [id, c] of Object.entries(CHAPTERS)) for (const p of [...c.enemies, ...(c.reinforcements || []).flatMap(r => r.units)]) {
    const u = createUnit(p.unit, 'enemy', 0, 0);
    if (u.titan) continue;   // tay khổng lồ có chiêu riêng
    if (!u.boss) assert.ok(drillOf(u), `${id}: ${UNITS[p.unit].name} (${u.classId}) chưa có chiêu`);
    else assert.equal(drillOf(u), null);
  }
  for (const d of Object.values(DRILLS)) {
    for (const c of d.name + d.note) assert.ok(chars.includes(c), `thiếu "${c}" trong ${d.name}`);
    assert.ok([...d.name].length <= 16 && wrap(d.note, 36).length <= 2, d.name);
    assert.ok(PALETTES[d.fx[0]] && d.fx[1].every(n => FX_NAMES.includes(n)), d.name);
  }
});

test('chiêu của lính: từ lượt 2, một lần, không hạ gục người đầy máu, có thể trượt', () => {
  const w = World.create('chapter1', 5), a = w.team('enemy').find(u => w.state.turn && drillOf(u)?.kind === 'hit'), d = w.find('silke');
  assert.equal(w.drill(a), null);
  w.state.turn = 2;
  const drill = w.drill(a);
  assert.ok(drill);
  a.stats.atk = 90; a.stats.spd = 1; d.stats.spd = 3;
  Object.assign(a, { x: d.x, y: d.y - 1 });
  const log = resolveBattle(a, d, flat, flat, 1, () => 0, drill);
  w.aftermath(a, d, log);
  assert.ok(log.strikes[0].skill === drill && log.strikes[0].hp === 1);
  assert.equal(w.drill(a), null);
  const b = w.team('enemy').find(u => u !== a && drillOf(u)?.kind === 'hit');
  d.hp = d.stats.hp; b.stats.skl = 0; d.stats.spd = 60;
  const miss = resolveBattle(b, d, flat, flat, 1, () => 0.999, w.drill(b));
  assert.ok(!miss.strikes[0].hit && !miss.strikes[0].skill);
});

test('lính khiên dựng khiên khi ta lại gần, hết hạn thì thôi', () => {
  const w = World.create('chapter1', 5), g = w.team('enemy').find(u => drillOf(u)?.kind === 'guard'), a = w.find('accor');
  w.state.turn = 2;
  Object.assign(a, { x: g.x, y: g.y + 3 });
  const r = w.brace(g);
  assert.ok(r.covered.includes(g));
  assert.equal(perk(g, 'wall'), 4);
  assert.equal(w.brace(g), null);
  w.nextPhase(); w.nextPhase(); w.nextPhase(); w.nextPhase();
  assert.equal(perk(g, 'wall'), 0);
});
