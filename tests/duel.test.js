// Đấu thần thú: đủ dữ liệu cho mọi trùm, đọc điệu bộ thì thắng nhiều hơn bấm bừa, thưởng phạt đúng.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { FOE_BEASTS, DUEL_MOVES, TELLS, GIFTS, PALS } from '../src/data/duels.js';
import { DIVINE_IDS } from '../src/data/divine.js';
import { STAGES } from '../src/data/maps/index.js';
import { UNITS } from '../src/data/units.js';
import { World } from '../src/core/World.js';
import { newDuel, clash, championOf, FULL } from '../src/core/Duel.js';
import { wrap } from '../src/core/Assets.js';

const { chars } = JSON.parse(fs.readFileSync(new URL('../assets/font/pixelviet.json', import.meta.url)));
const COUNTER = { pounce: 'guard', guard: 'blast', blast: 'pounce', ult: 'guard' }, KINDS = ['pounce', 'guard', 'blast'];

test('đấu thú: trùm nào cũng có thú, chữ vừa khung và có trong phông', () => {
  const png = fs.readFileSync(new URL('../assets/era/foebeasts.png', import.meta.url)), rows = png.readUInt32BE(20) / 146;
  for (const c of Object.values(STAGES)) for (const p of c.enemies) if (UNITS[p.unit].boss && !c.hunt) assert.ok(FOE_BEASTS[p.unit], p.unit);
  for (const [id, b] of Object.entries(FOE_BEASTS)) {
    assert.ok(b.borrow ? DIVINE_IDS.includes(b.borrow[0]) : b.row < rows, id); assert.ok(KINDS.includes(b.likes)); assert.ok(b.name.length <= 19, b.name);
    assert.ok(wrap(`${UNITS[id].name}: "${b.cry}"`, 36).length <= 2, b.cry);
    for (const c of b.name + b.cry) assert.ok(chars.includes(c), `${id}: thiếu "${c}"`);
  }
  for (const t of Object.values(TELLS)) assert.ok(t.length <= 38);
  for (const id of DIVINE_IDS) assert.ok(KINDS.includes(GIFTS[id]) && PALS[id]);
  for (const k of KINDS) assert.equal(DUEL_MOVES[DUEL_MOVES[k].beats].beats === k, false);
});
test('đấu thú: đọc điệu bộ thắng phần lớn, bấm bừa thì hên xui, trận nào cũng ngắn', () => {
  const w = World.create('chapter8', 1), hero = w.find('accor'), boss = w.find('admiral');
  const play = (read, hard) => {
    let wins = 0, rounds = 0;
    for (let i = 0; i < 600; i++) {
      const d = newDuel(hero, boss, w.rng, { hard });
      while (!d.over) clash(d, read ? d.tell === 'ult' ? 'guard' : d.me.charge >= FULL ? 'ult' : COUNTER[d.tell] : KINDS[Math.floor(w.rng() * 3)], false);
      wins += d.over === 'win'; rounds += d.round;
      assert.ok(d.round < 30);
    }
    return [wins / 600, rounds / 600];
  };
  const smart = play(true, false), blind = play(false, false), tough = play(true, true);
  console.log(`# đọc điệu bộ ${smart}, bấm bừa ${blind}, khó ${tough}`);
  assert.ok(smart[0] > 0.8 && smart[0] <= 1); assert.ok(blind[0] > 0.1 && blind[0] < 0.5); assert.ok(tough[0] < smart[0] && tough[0] > 0.45);
  assert.ok(smart[1] < 9 && blind[1] < 9);
});
test('đấu thú: thắng thì trùm choáng, thua thì thần thú nghỉ, mỗi màn một lần', () => {
  for (const won of [true, false]) {
    const w = World.create('chapter8', 1), hero = w.find('accor'), boss = w.find('admiral');
    assert.equal(championOf(w, boss, hero), hero); hero.hp = boss.hp = 3;
    w.settleDuel(hero, boss, won);
    assert.ok(hero.hp >= 1 && boss.hp >= 1); assert.equal(championOf(w, boss, hero), null);
    assert.equal(w.left(hero, 'divine:accor'), won ? 1 : 0);
    if (won) { assert.equal(hero.rage, 100); w.nextPhase(); assert.ok(boss.frozen); w.nextPhase(); assert.ok(!boss.frozen); }
  }
  const w = World.create('chapter1', 1); assert.equal(championOf(w, w.find('garm')), null);
});
