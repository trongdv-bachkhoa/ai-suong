// Luật tổng lực: góp thanh chung và đòn cả đội.
import { UNIONS, FORCE_MAX, FORCE, BOSS_CAP } from '../data/unions.js';
import { strikeStats } from './Combat.js';

export const unionOf = w => UNIONS[w.chapter.era || 1];
export const crew = w => w.team('player').filter(u => !u.guest && !u.summoned && !u.still && !u.owner);
export function charge(w, n) { const s = w.state; if (!s.united && s.phase) s.force = Math.min(FORCE_MAX, (s.force || 0) + n); }
/** Góp sau một cuộc giao tranh. */
export function chargeFight(w, a, d) { charge(w, (a.team === 'player' ? FORCE.hit : FORCE.hurt) + ([a, d].some(u => u.team === 'enemy' && u.hp <= 0) ? FORCE.kill : 0)); }
export const canUnite = w => w.state.phase === 'player' && !w.state.united && (w.state.force || 0) >= FORCE_MAX && crew(w).length > 1 && w.team('enemy').length > 0;
/** Sát lực dự tính lên một quân địch. */
export function uniteHurt(w, o) {
  const us = crew(w), art = unionOf(w), mean = us.reduce((n, u) => n + (strikeStats(u, o, w.ground(o))?.dmg || 0), 0) / us.length;
  const n = Math.round(mean * art.power * (0.8 + 0.1 * us.length) + 3);
  return Math.min(o.boss || o.titan ? Math.round(o.stats.hp * BOSS_CAP) : Infinity, Math.max(3, n));
}
/** Tung đòn. Trả về danh sách trúng để vẽ, người ngã, vàng nhận và máu được hồi. */
export function unite(w) {
  const art = unionOf(w), s = w.state, heroes = crew(w), foes = w.team('enemy'), hits = [], healed = [];
  const plan = foes.map(o => [o, uniteHurt(w, o)]);
  let gold = 0;
  s.united = true; s.force = 0;
  for (const [o, n] of plan) {
    const least = o.floor || (o.boss ? 1 : 0), cut = Math.min(o.hp - least, n);   // trùm không ngã vì đòn này
    if (cut <= 0) continue;
    o.hp -= cut;
    hits.push({ unit: o, amount: cut, kind: 'art', from: null });
    if (o.hp <= 0) { gold += w.bounty(o); continue; }
    if (art.chill) o.chill = Math.max(o.chill || 0, art.chill);
    if (art.freeze) o.frozen = Math.max(o.frozen || 0, 1);
  }
  if (art.heal) for (const u of heroes) { const n = Math.min(u.stats.hp - u.hp, Math.ceil(u.stats.hp * art.heal)); if (n > 0) { u.hp += n; healed.push({ unit: u, amount: n }); } }
  if (art.again) for (const u of heroes) if (!u.frozen) u.acted = false;
  const fell = hits.filter(h => h.unit.hp <= 0).length;
  w.sweep();
  return { art, heroes, hits, healed, gold, fell, total: hits.reduce((n, h) => n + h.amount, 0) };
}
