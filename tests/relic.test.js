// Thần khí: dữ liệu, sức cộng, chiêu, mười nhiệm vụ và đường về trại.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RELICS, RELIC_IDS, RELIC_REST, relicOf, relicVal, gainText } from '../src/data/relics.js';
import { TRIALS } from '../src/data/maps/trials.js';
import { DIVINE_IDS } from '../src/data/divine.js';
import { UNITS } from '../src/data/units.js';
import { TERRAIN } from '../src/data/terrain.js';
import { BOSSES } from '../src/data/bosses.js';
import { MUSIC as TRACKS } from '../src/data/music.js';
import { artOf } from '../src/data/arts.js';
import { World } from '../src/core/World.js';
import { perk, settle, weaponsOf } from '../src/core/Unit.js';
import { distance } from '../src/core/Grid.js';
import { resolveBattle } from '../src/core/Combat.js';
import { questsOf, setOut, comeBack, matesOf } from '../src/core/Trial.js';
import { RELIC } from '../src/show/relic.js';
import { wrap } from '../src/core/Assets.js';
import { autoplay } from './bot.js';

const font = new Set([...JSON.parse(readFileSync(new URL('../assets/font/pixelviet.json', import.meta.url))).chars]);
const camp = (n, seed = 7) => { const w = World.create(`chapter${n}`, seed); w.state.camp = 'set'; return w; };

test('mười thần khí khai đủ và chữ vừa khung', () => {
  assert.deepEqual([...RELIC_IDS].sort(), [...DIVINE_IDS].sort());
  for (const [id, r] of Object.entries(RELICS)) {
    assert.equal(r.forms.length, 5, id);
    for (const f of [r.name, ...r.forms]) assert.ok(f.length <= 18, f);
    assert.ok(r.art.name.length <= 18 && wrap(r.art.note, 35).length <= 3, r.art.name);
    for (const t of [...r.lore, `"${r.oath}"`]) assert.ok(wrap(t, 35).length <= 4, t);
    for (const list of Object.values(r.p)) { assert.equal(list.length, 5); assert.ok(list.every((v, i) => !i || v >= list[i - 1])); }
    for (let i = 0; i < 5; i++) assert.ok(gainText(r, i).length <= 37, gainText(r, i));
    assert.equal(typeof RELIC[id], 'function');
    const said = JSON.stringify([r, TRIALS[id].talk, TRIALS[id].win.text, TRIALS[id].reinforcements || [], TRIALS[id].events || {}]);
    if (font.size) for (const c of said) assert.ok(c === ' ' || c === '\\' || font.has(c), `${id}: ${c}`);
  }
});

test('mười bản đồ hợp lệ, mọi đích đến đều tới được', () => {
  for (const [id, t] of Object.entries(TRIALS)) {
    const h = setOut(camp(31), id, World), c = h.chapter, { grid } = h, hero = h.find(id);
    assert.equal(c.lose.unit, id); assert.ok(TRACKS[t.music], t.music);
    assert.ok(t.grid.every(r => r.length === 15 && [...r].every(k => TERRAIN[k])), id);
    for (const p of c.enemies) { assert.ok(UNITS[p.unit], p.unit); if (UNITS[p.unit].boss) assert.ok(BOSSES[p.unit], p.unit); }
    for (const u of h.units) assert.ok(Number.isFinite(grid.at(u.x, u.y).cost.foot), `${id} ${u.defId}`);
    const cells = new Set(h.units.flatMap(u => Array.from({ length: (u.size || 1) ** 2 }, (_, i) => `${u.x + i % (u.size || 1)},${u.y + Math.floor(i / (u.size || 1))}`)));
    assert.equal(cells.size, h.units.reduce((n, u) => n + (u.size || 1) ** 2, 0), `${id}: trùng ô`);
    const walk = grid.reach({ ...hero, classId: 'archer', bag: [], ride: false }, [], 200), goals = [...Object.keys(c.events).map(k => k.split(',').map(Number)), ...(c.win.type === 'seize' ? [[c.win.x, c.win.y]] : [])];
    for (const [x, y] of goals) assert.ok(walk.has(grid.key(x, y)), `${id} ${x},${y}`);
    for (const who of [c.leader, c.win.unit].filter(Boolean)) assert.ok([...c.enemies, ...(c.reinforcements || []).flatMap(r => r.units)].some(p => p.unit === who), who);
    for (const list of Object.values(t.talk)) for (const [who, line] of list) { assert.ok(!who || UNITS[who], who); assert.ok(wrap(line, who ? 27 : 36).length <= 4, line); }
    assert.ok(t.name.length <= 26 && t.win.text.length <= 36, t.name);
  }
});

test('chỉ đi được khi thần thú đã theo; hai người thân nhất đi cùng', () => {
  assert.ok(!questsOf(camp(1)).some(q => q.open));
  const w = camp(9), q = Object.fromEntries(questsOf(w).map(r => [r.id, r]));
  assert.ok(q.accor.open && !q.accor.done); assert.equal(q.young.why, 'none');
  const mates = matesOf(w, 'accor');
  assert.equal(mates.length, 2); assert.ok(!mates.some(u => u.defId === 'accor'));
});

test('thắng thì tướng cầm thần khí về, thua thì trại y nguyên', () => {
  for (const won of [true, false]) {
    const w = camp(9), before = JSON.stringify(w.state), h = setOut(w, 'accor', World);
    assert.equal(h.team('player').length, 3);
    assert.equal(JSON.stringify(w.state), before);
    const reload = new World(JSON.parse(JSON.stringify(h.snapshot())));   // lưu giữa chừng rồi mở lại
    assert.equal(reload.chapter.trial, 'accor'); assert.equal(reload.units.length, h.units.length);
    h.find('rina') && (h.find('accor').exp = 55);
    h.state.gold += 500;
    const back = comeBack(h, won, World), hero = back.find('accor');
    assert.equal(!!hero.relic, won); assert.equal(back.state.chapter, 'chapter9'); assert.equal(back.team('player').length, w.team('player').length);
    if (won) { assert.equal(hero.exp, 55); assert.ok(!questsOf(back).find(q => q.id === 'accor').open); } else assert.equal(JSON.stringify(back.state), before);
  }
});

test('thần khí theo chủ sang màn sau và đổi dáng theo thời đại', () => {
  const w = camp(5), u = w.find('accor');
  u.relic = true;
  assert.equal(relicOf(u).form, 0);
  const n = w.next().find('accor');
  assert.ok(n.relic); assert.equal(relicOf(n).form, n.era - 1); assert.ok(relicOf(n).form > 0);
  assert.equal(perk({ ...n }, 'dmg') - perk({ ...n, relic: false }, 'dmg'), relicVal(n, 'dmg'));
  assert.equal(relicOf({ ...n, team: 'enemy' }), null);
});

test('chiêu thần khí luôn trúng, dùng xong phải nghỉ rồi dùng lại được', () => {
  for (const id of RELIC_IDS) {
    const w = World.create('chapter31', 3), u = w.find(id), art = artOf(`relic:${id}`);
    if (!u) continue;
    assert.ok(!w.strikes(u).some(a => a.relic));
    u.relic = true; u.rage = 0; u.bag = weaponsOf(u).slice(0, 1); u.stats.hp = u.hp = 300;
    assert.equal(w.strikes(u)[0].relic, id);
    const foe = w.team('enemy').find(o => !o.boss && !o.size);
    Object.assign(foe, { x: u.x + 1, y: u.y }); foe.stats.hp = foe.hp = 300;
    const d = [1, 2, 3].find(k => { const g = w.ground(u); return resolveBattle(JSON.parse(JSON.stringify(u)), JSON.parse(JSON.stringify(foe)), g, w.ground(foe), k, () => 0.99, art).strikes.some(s => s.skill); });
    assert.ok(d, id);
    foe.x = u.x + d;
    const log = resolveBattle(u, foe, w.ground(u), w.ground(foe), distance(u, foe), w.rng, art);
    assert.ok(log.strikes[0].hit && log.strikes[0].dmg > 0, id);
    w.aftermath(u, foe, log);
    assert.equal(u.cool, RELIC_REST);
    assert.ok(!w.strikes(u).some(a => a.relic));
    for (const o of w.team('enemy')) o.ai = 'hold';
    for (let i = 0; i < RELIC_REST; i++) { for (const o of w.team('player')) o.hp = o.stats.hp; w.nextPhase(); w.nextPhase(); }
    assert.equal(u.cool, undefined, id);
    u.cool = 2; assert.equal(settle(u).cool, undefined);
  }
});

test('kiểu thắng mới: giữ đủ lượt, ghé đủ nơi; người được che chở ngã là thua', () => {
  const h = setOut(camp(20), 'lucas', World);
  assert.equal(h.outcome(), null); h.state.turn = h.chapter.win.turns; assert.equal(h.outcome(), null);
  h.state.turn++; assert.equal(h.outcome(), 'win');
  h.state.turn = 1; h.find('oldmother').hp = 0; assert.equal(h.outcome(), 'lose');
  const s = setOut(camp(20), 'silke', World), u = s.find('silke');
  for (const k of Object.keys(s.chapter.events)) { assert.equal(s.outcome(), null); [u.x, u.y] = k.split(',').map(Number); assert.ok(s.claim(u).ok); }
  assert.equal(s.outcome(), 'win');
});

test('máy tự chơi qua được cả mười nhiệm vụ', () => {
  for (const id of RELIC_IDS) {
    let won = 0;
    for (let i = 0; i < 8; i++) won += autoplay(setOut(camp(30, i * 7919 + 13), id, World)).outcome() === 'win';
    assert.ok(won >= 2, `${id}: ${won}/8`);
  }
});
