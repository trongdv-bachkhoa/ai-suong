// Chinh Phạt: bản đồ liền nhau, chữ vừa khung, luật đúng, máy tự chơi thống nhất được, không đụng ván truyện.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as R from '../src/core/Realm.js';
import { NATIONS, PLACES, EVENTS, MINE, FREE, DAWNS, COST, MAX } from '../src/data/realm.js';
import { World } from '../src/core/World.js';
import { Save } from '../src/core/Save.js';
import { Grid } from '../src/core/Grid.js';
import { UNITS } from '../src/data/units.js';
import { createUnit } from '../src/core/Unit.js';
import { wrap } from '../src/core/Assets.js';
import { autoplay } from './bot.js';

const { chars } = JSON.parse(fs.readFileSync(new URL('../assets/font/pixelviet.json', import.meta.url)));
const again = w => new World(JSON.parse(JSON.stringify(w.snapshot())));
test('chinh phạt: ván nào cũng đủ năm nước, mọi vùng đi tới được', () => {
  const maps = new Set();
  for (let s = 1; s <= 60; s++) {
    const r = R.newRealmMap(s * 7919), seen = new Set([0]), go = [0];
    assert.equal(r.lands.length, 14); assert.equal(r.nations.length, 4); assert.equal(new Set(r.lands.map(l => l.name)).size, 14, `hạt ${s}: trùng tên`);
    while (go.length) for (const j of r.lands[go.pop()].near) { assert.ok(r.lands[j].near.length); if (!seen.has(j)) { seen.add(j); go.push(j); } }
    assert.equal(seen.size, 14);
    for (const id of [MINE, ...r.nations.map(n => n.id)]) { assert.ok(R.ofNation(r, id).length >= 2, `hạt ${s}: ${id}`); assert.equal(R.ofNation(r, id).filter(l => l.cap).length, 1); }
    maps.add(r.lands.map(l => `${l.x},${l.y}`).join()); assert.deepEqual(R.newRealmMap(s * 7919), r);
  }
  assert.equal(maps.size, 60);
});
test('chinh phạt: chữ và quân', () => {
  const fits = (t, w, rows) => { for (const c of t) assert.ok(chars.includes(c), `${c} trong ${t}`); assert.ok(wrap(t, w).length <= rows, t); };
  for (const n of Object.values(NATIONS)) { assert.ok(UNITS[n.ruler].boss); for (const m of n.men) assert.ok(UNITS[m], m); fits(n.boast, 28, 4); fits(n.name, 14, 1); }
  for (const n of Object.values(PLACES).flat()) fits(n, 13, 1);
  for (const e of EVENTS) { fits(e.text.replace('%n', 'HƯ VÔ QUỐC').replace('%p', 'CHỢ LẠC ĐÀ'), 27, 5); assert.equal(e.opts.length, 2); assert.ok(e.opts.some(o => !(o[1].gold < 0)) || e.opts.some(o => o[1].gold >= -50)); for (const [b, , t] of e.opts) { fits(b, 22, 1); fits(t, 37, 4); } }
  for (const d of Object.values(DAWNS)) assert.ok(wrap(d.join(' '), 34).length <= 6);
});
test('chinh phạt: ra trận, thắng thua, lưu lại, tiếp quân địch', () => {
  Save.write(World.create('chapter4', 9).state); const main = JSON.stringify(Save.read());
  for (let s = 1; s <= 12; s++) {
    const w = R.newRealm(s * 31), r = w.state.realm; r.era = 1 + s % 5; for (const n of r.nations) n.truce = 0;
    const cap = r.lands.findIndex(l => l.cap && l.owner !== MINE), src = r.lands[r.lands[cap].near[0]]; Object.assign(src, { owner: MINE, troops: 9, cap: false });
    const nation = r.lands[cap].owner, f = R.launch(w, cap), c = f.chapter, g = new Grid(c.grid), way = g.reach(createUnit('accor', 'player', c.players[0].x, c.players[0].y), [], 999);
    for (const p of c.enemies) assert.ok(way.has(g.key(p.x, p.y)), `hạt ${s}: ${p.unit} kẹt`);
    assert.equal(new Set(f.units.map(u => `${u.x},${u.y}`)).size, f.units.length); assert.equal(c.win.type, 'defeat'); assert.equal(f.team('player').filter(u => u.guest).length, 3);
    assert.deepEqual(again(f).chapter.enemies, c.enemies);
    const won = R.settleFight(again(f), true); assert.equal(won.fallen, nation); assert.ok(won.gear); assert.equal(won.world.state.realm.lands[cap].owner, MINE); assert.ok(won.world.state.realm.tired);
    const rest = R.ofNation(won.world.state.realm, nation).length; R.judge(won.world, nation, 'annex'); assert.equal(R.ofNation(won.world.state.realm, nation).length, 0); assert.ok(rest >= 0);
    const lost = R.settleFight(f, false); assert.equal(lost.world.state.realm.lands[cap].owner, nation); assert.equal(lost.world.team('player').length, 7);
    const me = r.lands.findIndex(l => l.owner === MINE && l.cap), raid = { nation, from: cap, to: me, troops: 6 };
    r.raids = [{ ...raid }]; const d = R.settleFight(R.launch(w, me, raid), false); assert.equal(d.world.state.realm.lands[me].owner, nation); assert.equal(d.world.state.realm.raids.length, 0); assert.ok(R.ofNation(d.world.state.realm, MINE).some(l => l.cap), 'dời đô');
  }
  assert.equal(JSON.stringify(Save.read()), main);
});
test('chinh phạt: lệnh, giá, hòa ước, việc trong mùa', () => {
  const w = R.newRealm(77), r = w.state.realm, l = R.ofNation(r, MINE)[0], foe = r.nations[0];
  w.state.gold = 100; assert.ok(!R.order(w, l, 'troops')); w.state.gold = 9999; const n = l.troops; assert.ok(R.order(w, l, 'troops')); assert.equal(l.troops, n + 1); assert.equal(w.state.gold, 9999 - COST.troops);
  while (R.order(w, l, 'wall')); assert.equal(l.wall, MAX.wall); assert.ok(R.makePeace(w, foe.id)); assert.ok(foe.truce > 0);
  const base = r.lands.find(o => o.owner === foe.id); base.near.push(r.lands.indexOf(l)); l.near.push(r.lands.indexOf(base)); assert.equal(R.canAttack(r, base), 'truce'); foe.truce = 0; assert.equal(R.canAttack(r, base), 'ok');
  for (const e of EVENTS) for (const i of [0, 1]) { const o = R.newRealm(5 + i), q = o.state.realm; q.event = { id: e.id, land: q.lands.findIndex(x => x.owner === FREE), nation: q.nations[0].id }; assert.ok(!/%/.test(R.eventText(q))); const gear = R.decide(o, i); assert.equal(!!gear, !!e.opts[i][1].gear); assert.equal(q.event, null); assert.ok(o.state.gold >= 0); again(o); }
});
test('chinh phạt: máy tự chơi thống nhất được thiên hạ', () => {
  let won = 0, fights = 0, lost = 0;
  const fight = (w, at, raid) => { const f = R.launch(w, at, raid); autoplay(f); const win = f.outcome() === 'win'; fights++; lost += !win; const o = R.settleFight(f, win); if (o.fallen) R.judge(o.world, o.fallen, 'annex'); return o.world; };
  for (let s = 0; s < 4; s++) {
    let w = R.newRealm(s * 7919 + 3);
    for (;;) {
      const r = w.state.realm;
      if (R.verdict(r) || r.season > 45) break;
      for (const l of R.ofNation(r, MINE)) if (l.near.some(i => r.lands[i].owner !== MINE) && l.troops < 4) R.order(w, l, 'troops');
      const t = r.lands.map((l, i) => [l, i]).filter(([l]) => R.canAttack(r, l) === 'ok').sort((a, b) => a[0].troops - b[0].troops)[0];
      if (t) if (!t[0].cap && R.sendOdds(r, t[0]) > 0.7) R.send(w, t[0]); else w = fight(w, t[1]);
      if (R.verdict(w.state.realm)) continue;
      R.endSeason(w);
      for (const q = () => w.state.realm.raids; q().length;) { const raid = q()[0]; if (w.state.realm.lands[raid.to].owner !== MINE) q().shift(); else if (s % 2) R.holdRaid(w); else w = fight(w, raid.to, raid); }
      if (w.state.realm.event) R.decide(w, 0);
      if (!R.verdict(w.state.realm)) w = again(R.dawn(w) || w);
    }
    won += R.verdict(w.state.realm) === 'win';
  }
  assert.ok(won >= 3, `thắng ${won}/4`); assert.ok(lost < fights * 0.5 && fights > 15, `${lost}/${fights}`);
  console.log(`thống nhất ${won}/4, thua ${lost}/${fights} trận`);
});
