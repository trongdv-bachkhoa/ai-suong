// Sáu chiêu của mỗi môn phái: chữ vừa khung, mở đúng mốc, chiêu nào cũng tung được và có tác dụng.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ARTS, UNLOCK, TWIN_ARTS, ART_FX, HEAD_START, artOf } from '../src/data/arts.js';
import { SECT_IDS } from '../src/data/sects.js';
import { PALETTES, FX_NAMES } from '../src/core/Fx.js';
import { wrap } from '../src/core/Assets.js';
import { World } from '../src/core/World.js';
import { distance } from '../src/core/Grid.js';
import { resolveBattle, forecast } from '../src/core/Combat.js';
import { artsOf, artCount, perk, train, movOf } from '../src/core/Unit.js';

const { chars } = JSON.parse(fs.readFileSync(new URL('../assets/font/pixelviet.json', import.meta.url)));
const arena = (sect, lore = 99) => {
  const w = World.create('chapter1', 5), u = w.find('accor'), pal = w.find('silke'), foes = w.team('enemy').filter(o => !o.boss).slice(0, 3);
  w.chapter = { ...w.chapter, grid: Array.from({ length: 20 }, () => Array(15).fill('g')), reinforcements: [] };
  w.mapGrid();
  w.units.length = 0; w.units.push(u, pal, ...foes);
  Object.assign(u, { x: 7, y: 10, sect, element: null, lore: { [sect]: lore } });
  Object.assign(pal, { x: 6, y: 10, sect: null, element: null, hp: 3 });
  foes.forEach((f, i) => Object.assign(f, { x: 7 + (i === 2 ? 1 : 0), y: 9 - (i === 1 ? 1 : 0), hp: 60, element: null, stats: { ...f.stats, hp: 60 } }));
  return { w, u, pal, foes };
};
const fight = (w, a, d, art) => w.aftermath(a, d, resolveBattle(a, d, w.ground(a), w.ground(d), distance(a, d), () => 0.5, art));

test('18 phái, mỗi phái sáu chiêu tên không trùng, chữ vừa khung', () => {
  assert.deepEqual(Object.keys(ARTS).sort(), [...SECT_IDS].sort());
  const names = new Set();
  for (const [id, list] of Object.entries(ARTS)) {
    assert.equal(list.length, UNLOCK.length, id);
    assert.equal(list[0].kind, 'base');
    assert.ok(list.some(a => a.kind === 'pass') && list.filter(a => ['hit', 'field'].includes(a.kind)).length >= 3, id);
    for (const a of list) {
      for (const c of a.name + a.note) assert.ok(chars.includes(c), `thiếu "${c}" trong ${a.name}`);
      assert.ok([...a.name].length <= 18 && wrap(a.note, 36).length <= 2, a.name);
      assert.ok(!names.has(a.name), a.name); names.add(a.name);
    }
    const [pal, marks] = ART_FX[id];
    assert.ok(PALETTES[pal] && marks.every(n => FX_NAMES.includes(n)), id);
  }
  assert.equal(names.size, 108);
});

test('chiêu mở theo nhiệm vụ, phái phụ chỉ hai chiêu, địch không có', () => {
  const { u, foes } = arena('thienkiem', 0);
  UNLOCK.forEach((n, i) => { u.lore.thienkiem = n; assert.equal(artCount(u, 'thienkiem'), i + 1); });
  u.lore.thienkiem = 0;
  train(u, 'thienkiem', 6);
  assert.deepEqual(u.news, ['thienkiem:1', 'thienkiem:2']);
  u.sect2 = 'longthuong';
  assert.ok(artsOf(u).includes('longthuong:1') && !artsOf(u).includes('longthuong:2'));
  assert.equal(artCount(u, 'longthuong'), TWIN_ARTS);
  foes[0].sect = 'thienkiem'; foes[0].lore = { thienkiem: 99 };
  assert.deepEqual(artsOf(foes[0]), []);
  for (const n of Object.values(HEAD_START)) assert.ok(n > 0);
});

test('chiêu nào cũng tung được, trừ lượt và có tác dụng thật', () => {
  for (const [sect, list] of Object.entries(ARTS)) list.forEach((raw, i) => {
    if (raw.kind === 'base') return;
    const id = `${sect}:${i}`, art = artOf(id), { w, u, pal, foes } = arena(sect);
    if (sect === 'madao' && raw.when === 'machine') return;
    if (art.kind === 'pass') { for (const k of Object.keys(art.p)) assert.ok(art.p[k], id); return; }
    const uses = w.left(u, id);
    assert.equal(uses, art.uses, id);
    if (art.kind === 'hit') {
      const plain = forecast(u, foes[0], w.ground(u), w.ground(foes[0]), 1), strong = forecast(u, foes[0], w.ground(u), w.ground(foes[0]), 1, art);
      assert.ok(strong.a.dmg > (plain.a.base || plain.a.dmg) && strong.a.hit === 100, id);
      const hp = foes[0].hp;
      fight(w, u, foes[0], art);
      assert.ok(foes[0].hp < hp, id);
      if (art.eff.splash) assert.ok(foes[2].hp < 60, `${id} lan`);
      if (art.eff.line) assert.ok(foes[1].hp < 60, `${id} xuyên`);
      if (art.eff.chill) assert.ok(foes[0].chill || foes[0].frozen, `${id} chậm`);
      if (art.eff.venom) assert.ok(foes[0].venom >= art.eff.venom, `${id} độc`);
    } else {
      pal.acted = true; pal.venom = 2;
      assert.ok(w.actsOf(u).includes(id), `${id} không bấm được`);
      const [t] = art.aim ? w.actTargets(u, id) : [], n = w.units.length, before = JSON.stringify([w.units, w.state.fires]);
      const r = w.act(u, id, t);
      assert.equal(r.text, art.name);
      assert.notEqual(JSON.stringify([w.units, w.state.fires]), before);
      if (art.foe?.hurt) assert.ok(w.shots.length, id);
      if (art.ally?.heal) assert.ok(pal.hp > 3, `${id} hồi`);
      if (art.ally?.ready) assert.ok(!pal.acted, `${id} đi thêm`);
      if (art.spawn) assert.equal(w.units.length, n + art.spawn.n, id);
      assert.ok(w.units.every(o => o.hp > 0));
    }
    assert.equal(w.left(u, id), uses - 1, id);
  });
});

test('nội công và trợ lực: cộng đúng lúc, hết hạn đúng lượt', () => {
  const { w, u, foes } = arena('longthuong');
  assert.equal(movOf(u), movOf({ ...u, sect: null }) + 1);
  u.sect = 'thienkiem'; u.lore.thienkiem = 99;
  assert.equal(perk(u, 'dmg', foes[0]), 4);
  u.hp--; assert.equal(perk(u, 'dmg', foes[0]), 0);
  w.act(u, 'thienkiem:3');
  assert.equal(perk(u, 'dodge'), 25);
  w.nextPhase(); assert.equal(perk(u, 'dodge'), 25);
  w.nextPhase(); assert.equal(perk(u, 'dodge'), 0);
  const deep = new World(JSON.parse(JSON.stringify(w.state)));   // ván lưu giữ được chiêu đã dùng
  assert.equal(deep.left(deep.find('accor'), 'thienkiem:3'), 1);
  assert.ok(w.cast().accor.face);
});
