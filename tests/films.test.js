// Phim kể chuyện: hình có thật, chữ vừa khung, chiếu đúng chỗ.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { FILMS, FILM_AFTER, shotsOf } from '../src/data/films.js';
import { CHAPTERS } from '../src/data/maps/index.js';
import { MUSIC } from '../src/data/music.js';
import { eraRows, OWN_LOOKS, BEAST_LOOKS, wrap } from '../src/core/Assets.js';

const read = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url)));
const { sprites } = read('assets/manifest.json'), { chars } = read('assets/font/pixelviet.json');
const audio = fs.readFileSync(new URL('../src/core/Audio.js', import.meta.url), 'utf8');

test('phim: cảnh nền, nhân vật, nhạc, tiếng động đều có thật', () => {
  for (const [id, f] of Object.entries(FILMS)) for (const s of f.shots) {
    if (s.bg) assert.ok(sprites[`scene_${s.bg}_0`], `${id}: ${s.bg}`); else assert.ok(s.card && s.sub);
    for (const m of [f.music, s.music]) if (m) assert.ok(MUSIC[m], m);
    if (s.sfx) assert.match(audio, new RegExp(`^  ${s.sfx}: `, 'm'));
    for (const c of s.cast || []) {
      const era = /^era(\d)_(.+)$/.exec(c.who);
      const own = OWN_LOOKS.find(([who]) => c.who === `own_${who}`), titan = /^era[67]_(titan[67])$/.exec(c.who);
      if (c.who.startsWith('beast_')) assert.ok(['sisa', ...Object.values(BEAST_LOOKS).map(l => l[0])].includes(c.who.slice(6)), c.who); else if (titan) assert.equal(FILMS[id].titan, titan[1]); else if (own) assert.ok(sprites[`battle_${own[1]}_idle_0`], `${id}: ${c.who}`); else if (era) { assert.equal(Number(era[1]), s.era); assert.ok(eraRows(s.era).some(r => r.who === era[2]), `${id}: ${c.who}`); } else assert.ok(sprites[`battle_${c.who}_idle_0`], `${id}: ${c.who}`);
    }
  }
});
test('phim: lời dẫn vừa 4 dòng, tên phim vừa menu, đủ dấu', () => {
  const fits = t => { for (const c of t) assert.ok(chars.includes(c), `thiếu "${c}"`); };
  for (const f of Object.values(FILMS)) {
    fits(f.title); assert.ok(f.title.length <= 26, f.title);
    for (const s of f.shots) for (const t of [s.text, s.loop]) if (t) { fits(t); const l = wrap(t, 36); assert.ok(l.length <= 4 && l.every(x => x.length <= 36), t); }
  }
});
test('phim: chiếu sau đúng màn, lời theo lựa chọn', () => {
  for (const [c, f] of Object.entries(FILM_AFTER)) { assert.ok(CHAPTERS[c]); assert.ok(FILMS[f]); }
  assert.equal(shotsOf('crown', { chancellor: 'kill' }).length, 3);
  assert.notEqual(shotsOf('crown', { chancellor: 'kill' })[1].text, shotsOf('crown', { chancellor: 'spare' })[1].text);
});
