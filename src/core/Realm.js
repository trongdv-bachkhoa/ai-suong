// Luật chế độ Chinh Phạt Thiên Hạ: chia đất ngẫu nhiên, chiếm đất, thu thuế, nước địch tự đánh nhau và đánh ta. Không vẽ gì ở đây.
import { World } from './World.js';
import { fbm } from './Noise.js';
import { NATIONS, NATION_IDS, MINE, FREE, PLACES, KINDS, MAX, COST, TAX, TRUCE, ERA_LANDS, EVENTS } from '../data/realm.js';
import { SECRET_AT } from '../data/sects.js';
import { PETS, PET_IDS } from '../data/pets.js';
import { DIVINE } from '../data/divine.js';
import { ITEMS } from '../data/weapons.js';
import { MAX_LEVEL } from '../data/classes.js';
import { SETS, GEAR_SLOTS } from '../data/gear.js';
import { gain, stockOf } from './Gear.js';
import { catchUp, createUnit, newItem, promote, isPromoted, settle } from './Unit.js';

export const MAP_W = 240, MAP_H = 209, LANDS = 14;
/** Tung xúc xắc của ván: nằm trong state nên nạp lại không đổi được vận. */
function roll(realm) {
  realm.dice = (realm.dice + 0x6d2b79f5) >>> 0;
  let t = realm.dice;
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const pick = (realm, list) => list[Math.floor(roll(realm) * list.length)];
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/** Điểm (x, y) thuộc vùng nào; -1 là biển. */
export function landAt(realm, x, y) {
  const o = realm.seed % 997, X = x + (fbm(x / 22 + o, y / 22) - 0.5) * 36, Y = y + (fbm(x / 22, y / 22 + o) - 0.5) * 36;
  let best = -1, d = 1e9;
  realm.lands.forEach((l, i) => { const k = Math.hypot(X - l.x, Y - l.y); if (k < d) { d = k; best = i; } });
  const rim = Math.max(0, 12 - Math.min(x, y, MAP_W - x, MAP_H - y)) * 2.2;
  return d + rim > 37 + (fbm(x / 13 + o, y / 13 + 40) - 0.5) * 24 ? -1 : best;
}
/** Vùng nào giáp vùng nào; đảo rời thì nối bằng đường biển. */
function borders(realm) {
  const { lands } = realm, S = 3, W = Math.floor(MAP_W / S), H = Math.floor(MAP_H / S), at = [], n = {};
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) at.push(landAt(realm, x * S, y * S));
  const touch = (a, b) => { if (a >= 0 && b >= 0 && a !== b) { const k = `${Math.min(a, b)},${Math.max(a, b)}`; n[k] = (n[k] || 0) + 1; } };
  at.forEach((a, i) => { if ((i + 1) % W) touch(a, at[i + 1]); if (i + W < at.length) touch(a, at[i + W]); });
  lands.forEach(l => { l.near = []; });
  const join = (a, b) => { lands[a].near.push(b); lands[b].near.push(a); };
  for (const [k, c] of Object.entries(n)) if (c >= 3) join(...k.split(',').map(Number));
  realm.ferry = [];
  for (;;) {
    const seen = new Set([0]), go = [0];
    while (go.length) for (const j of lands[go.pop()].near) if (!seen.has(j)) { seen.add(j); go.push(j); }
    if (seen.size === lands.length) return;
    let best = null;
    for (const a of seen) lands.forEach((l, b) => { if (!seen.has(b) && (!best || far(l, lands[a]) < best[2])) best = [a, b, far(l, lands[a])]; });
    join(best[0], best[1]); realm.ferry.push([best[0], best[1]]);
  }
}
/** Bản đồ mới: mười bốn vùng, ta và bốn nước, mỗi nước hai vùng, còn lại là đất vô chủ. */
export function newRealmMap(seed) {
  const realm = { seed, dice: seed, season: 1, era: 1, tired: false, lands: [], nations: [], raids: [], event: null, fight: null, fights: 0, story: [] };
  const spots = [];
  for (let gap = 47, tries = 0; spots.length < LANDS; tries++) {
    if (tries > 300) { gap -= 2; tries = 0; }
    const p = { x: Math.round(26 + roll(realm) * 188), y: Math.round(34 + roll(realm) * 142) };
    if (spots.every(q => far(p, q) >= gap)) spots.push(p);
  }
  realm.lands = spots.map(p => ({ ...p, kind: 'grass', name: '', owner: FREE, troops: 2, wall: 0, market: 0, near: [] }));
  borders(realm);
  const { lands } = realm, caps = [lands.indexOf([...lands].sort((a, b) => far(b, { x: 120, y: 105 }) - far(a, { x: 120, y: 105 }))[Math.floor(roll(realm) * 4)])];
  while (caps.length < 5) caps.push(lands.map((l, i) => [i, Math.min(...caps.map(c => far(l, lands[c])))]).sort((a, b) => b[1] - a[1])[0][0]);
  const who = [MINE], pool = [...NATION_IDS];
  while (who.length < 5) who.push(...pool.splice(Math.floor(roll(realm) * pool.length), 1));
  const HOME = { sandking: 'sand', snowqueen: 'snow', morva: 'swamp', [MINE]: 'grass' };
  caps.forEach((c, i) => Object.assign(lands[c], { owner: who[i], cap: true, troops: i ? 5 : 4, wall: 1, market: i ? 0 : 1, kind: HOME[who[i]] || 'waste' }));
  caps.forEach((c, i) => {
    const l = pick(realm, lands[c].near.map(j => lands[j]).filter(o => o.owner === FREE)) || [...lands].filter(o => o.owner === FREE).sort((a, b) => far(a, lands[c]) - far(b, lands[c]))[0];
    Object.assign(l, { owner: who[i], troops: 3, kind: lands[c].kind });
  });
  for (const l of lands) if (l.owner === FREE) { l.kind = pick(realm, KINDS); l.troops = 2 + Math.floor(roll(realm) * 2); }
  const names = Object.fromEntries(KINDS.map(k => [k, [...PLACES[k]]]));
  for (const l of lands) { const list = names[l.kind].length ? names[l.kind] : names.grass; [l.name] = list.splice(Math.floor(roll(realm) * list.length), 1); }
  realm.nations = who.slice(1).map(id => ({ id, truce: 2, dead: false }));   // hai mùa đầu chưa ai đánh ta
  return realm;
}

export const ofNation = (realm, id) => realm.lands.filter(l => l.owner === id);
export const nationOf = (realm, id) => realm.nations.find(n => n.id === id);
export const bordering = (realm, l) => l.near.some(i => realm.lands[i].owner === MINE);
const guardOf = l => l.troops + l.wall * 1.3 + (l.cap ? 2 : 0);
const oddsOf = (a, d) => Math.max(0.05, Math.min(0.95, a * a / (a * a + d * d)));
/** Vùng của `id` sát vùng l và đông quân nhất. */
export const sourceOf = (realm, l, id = MINE) => l.near.map(i => realm.lands[i]).filter(o => o.owner === id).sort((a, b) => b.troops - a.troops)[0] || null;
export const sendOdds = (realm, l) => { const s = sourceOf(realm, l); return s && s.troops > 1 ? oddsOf(s.troops - 1, guardOf(l)) : 0; };
export const holdOdds = (realm, raid) => 1 - oddsOf(raid.troops, guardOf(realm.lands[raid.to]));
export const incomeOf = realm => ofNation(realm, MINE).reduce((n, l) => n + TAX.land + l.market * TAX.market + (l.cap ? TAX.cap : 0), 0);
export const bribeOf = raid => 200 + raid.troops * 120;
export const peacePrice = (realm, id) => COST.peace + COST.peaceEach * ofNation(realm, id).length;

// ------------------------------------------------------------ đội quân giữa hai trận
const SECTS = Object.keys(SECRET_AT);
function party(w) {
  const all = JSON.parse(JSON.stringify([...w.units, ...(w.state.fallen || []), ...(w.state.away || [])].filter(u => u.team === 'player' && !u.guest)));
  for (const u of all) { settle(u); for (const s of u.bag) if (ITEMS[s.id].type !== 'ITEM') s.uses = ITEMS[s.id].maxUses; }   // thợ của triều đình mài lại đồ
  return all;
}
function build(w, realm, seed) {
  const { state } = w, n = World.create('realm', seed >>> 0, { party: party(w), gold: state.gold, stash: state.stash, sects: SECTS, kennel: state.kennel, ore: state.ore, bonds: { ...state.bonds }, told: { ...state.told }, realm });
  for (const k of ['vault', 'fresh_gear']) if (state[k]) n.state[k] = state[k];
  delete n.state.start;
  return n;
}
export function newRealm(seed = Date.now() >>> 0) {
  const realm = newRealmMap(seed >>> 0), w = World.create('realm', seed >>> 0, { gold: 1800, sects: SECTS, kennel: [], ore: 3, realm });
  for (const u of w.team('player')) {
    if (!isPromoted(u)) promote(u);
    Object.assign(u, { hp: u.stats.hp, divine: !!DIVINE[u.defId] });
    const pet = PET_IDS.find(id => PETS[id].home === u.defId);
    if (pet) u.pet = { id: pet, exp: 0 };
  }
  delete w.state.start;
  return w;
}
const mean = w => { const us = party(w); return us.reduce((n, u) => n + u.level, 0) / us.length; };
const SOLDIERS = [['guardsman', 'boren'], ['marksman', 'dean'], ['rider', 'lucas']];
/** Đem quân ra trận: đánh vùng `at`, hoặc giữ vùng đó trước toán quân `raid`. Quân đóng gần đó cử vài người theo. */
export function launch(w, at, raid = null) {
  const realm = JSON.parse(JSON.stringify(w.state.realm)), l = realm.lands[at], era = realm.era, level = Math.max(8, Math.round(mean(w)) - 1);
  realm.fight = { kind: raid ? 'defend' : 'attack', era, at, from: raid?.from, name: l.name, nation: raid ? raid.nation : l.owner, troops: raid ? raid.troops : l.troops, wall: l.wall, cap: !raid && !!l.cap, heat: Math.min(3, realm.fights * 0.15), level, seed: Math.floor(roll(realm) * 1e9) };
  realm.fights++;
  const n = build(w, realm, realm.fight.seed), help = raid ? l.troops : (sourceOf(realm, l)?.troops || 1) - 1, lead = n.find('accor');
  n.team('enemy').forEach((u, i) => { u.ai = n.chapter.enemies[i].ai || u.ai; });
  for (const u of n.team('player')) u.rage = 30;
  SOLDIERS.slice(0, Math.min(3, Math.ceil(help / 3))).forEach(([id, look], i) => {
    const u = createUnit(id, 'player', lead.x, lead.y, level), add = n.chapter.boost.bonus, spot = n.freeSpot(u, lead.x, lead.y);
    if (!spot) return;
    for (const k in add) u.stats[k] += Math.round(add[k] * 0.6);
    Object.assign(u, { ...spot, x: spot.x, y: spot.y, name: 'QUÂN TA', hp: u.stats.hp, uid: `troop:${i}`, guest: true, sect: null, element: null, ...(era > 1 ? { look, era, tone: 'light#a8c8ff' } : {}) });
    n.units.push(u);
  });
  return n;
}
function take(realm, l, id, troops) {
  const old = l.owner, wasCap = l.cap;
  Object.assign(l, { owner: id, troops: Math.max(1, Math.min(MAX.troops, troops)), wall: Math.max(0, l.wall - 1), cap: false });
  if (!wasCap) return null;
  if (old === MINE) {   // mất thủ phủ thì dời đô, hết đất thì hết ván
    const [seat] = ofNation(realm, MINE).sort((a, b) => b.troops - a.troops);
    if (seat) seat.cap = true;
    return null;
  }
  nationOf(realm, old).dead = true;
  if (id !== MINE) for (const o of ofNation(realm, old)) o.owner = id;
  return old;
}
/** Nước đã mất vua: thu hết đất về ('annex') hay lấy kho vàng rồi thả dân ('plunder'). */
export function judge(w, nation, how) {
  const { realm } = w.state, rest = ofNation(realm, nation);
  for (const l of rest) if (how === 'annex') { l.owner = MINE; l.troops = Math.max(1, l.troops - 1); } else { l.owner = FREE; l.troops = Math.min(3, l.troops); }
  if (how === 'plunder') w.state.gold += 1500 + rest.length * 700;
}
function giveGear(w) {   // món đội đang có ít nhất trong bộ của thời này
  const set = Object.keys(SETS)[w.state.realm.era - 1], own = id => stockOf(w, id) + w.units.filter(u => Object.values(u.gear || {}).includes(id)).length;
  const id = GEAR_SLOTS.map(s => `${set}_${s}`).sort((a, b) => own(a) - own(b))[0];
  gain(w, id); w.state.fresh_gear = [...(w.state.fresh_gear || []), id];
  return id;
}
/** Xong trận: trả về { world, win, gold, gear, fallen: nước vừa mất vua }. */
export function settleFight(w, win) {
  const realm = JSON.parse(JSON.stringify(w.state.realm)), f = realm.fight, l = realm.lands[f.at], out = { win, kind: f.kind, at: f.at, gold: 0, gear: null, fallen: null };
  realm.fight = null;
  if (f.kind === 'attack') {
    const s = sourceOf(realm, l);
    realm.tired = true;
    if (win) { out.fallen = take(realm, l, MINE, 2); out.gold = 300 + f.troops * 80 + (f.cap ? 1200 : 0); } else { if (s) s.troops = Math.max(1, s.troops - 2); l.troops = Math.max(1, l.troops - 1); }
    if (s && win) s.troops = Math.max(1, s.troops - 1);
  } else {
    realm.raids.shift();
    if (win) out.gold = 250 + f.troops * 60; else take(realm, l, f.nation, Math.ceil(f.troops * 0.7));
  }
  const n = build(w, realm, w.state.seed + 1);
  n.state.gold += out.gold;
  if (win) n.state.ore += f.cap ? 5 : 2;
  if (out.fallen) out.gear = giveGear(n);
  return Object.assign(out, { world: n });
}

// ------------------------------------------------------------ lệnh trong mùa
const BUY = { troops: () => COST.troops, wall: l => COST.wall[l.wall], market: l => COST.market[l.market] };
export const priceOf = (l, what) => (l[what] >= MAX[what] ? null : BUY[what](l));
export function order(w, l, what) {
  const price = priceOf(l, what);
  if (price === null || l.owner !== MINE || w.state.gold < price) return false;
  w.state.gold -= price; l[what]++;
  return true;
}
export function makePeace(w, id) {
  const { realm } = w.state, price = peacePrice(realm, id);
  if (w.state.gold < price) return false;
  w.state.gold -= price; nationOf(realm, id).truce = TRUCE;
  return true;
}
/** Đánh được vùng này lúc này không: 'ok', 'far' chưa giáp, 'truce' đang hòa ước, 'tired' mùa này đã đánh. */
export function canAttack(realm, l) {
  if (l.owner === MINE) return 'mine';
  if (!bordering(realm, l)) return 'far';
  if (nationOf(realm, l.owner)?.truce > 0) return 'truce';
  return realm.tired ? 'tired' : 'ok';
}
/** Sai quân đi thay Accor. Thủ phủ thì phải thân chinh. */
export function send(w, l) {
  const { realm } = w.state, s = sourceOf(realm, l), odds = sendOdds(realm, l), win = roll(realm) < odds, n = s.troops - 1;
  realm.tired = true;
  s.troops = 1;
  if (win) take(realm, l, MINE, Math.ceil(n * (0.4 + odds * 0.5))); else { s.troops += Math.floor(n * 0.3); l.troops = Math.max(1, l.troops - Math.ceil(n / 3)); }
  return { win, from: realm.lands.indexOf(s) };
}
export function holdRaid(w) {
  const { realm } = w.state, raid = realm.raids.shift(), l = realm.lands[raid.to], win = roll(realm) < holdOdds(realm, raid);
  if (win) l.troops = Math.max(1, l.troops - Math.floor(raid.troops / 3)); else take(realm, l, raid.nation, Math.ceil(raid.troops * 0.6));
  return { win, raid };
}
export function bribe(w) {
  const { realm } = w.state, price = bribeOf(realm.raids[0]);
  if (w.state.gold < price) return false;
  w.state.gold -= price;
  const raid = realm.raids.shift();
  realm.lands[raid.from].troops = Math.min(MAX.troops, realm.lands[raid.from].troops + raid.troops);
  nationOf(realm, raid.nation).truce = 1;
  return true;
}

/** Hết mùa: thu thuế, bốn nước đi nước cờ của mình. Trả về các cuộc hành quân để diễn lại; đánh vào ta thì nằm ở realm.raids. */
export function endSeason(w) {
  const { realm } = w.state, tax = incomeOf(realm), moves = [], late = realm.season > 8;
  w.state.gold += tax;
  realm.tired = false; realm.season++;
  for (const nat of realm.nations) {
    if (nat.dead) continue;
    const own = ofNation(realm, nat.id), rim = own.filter(l => l.near.some(i => realm.lands[i].owner !== nat.id));
    for (let i = 0; i < 1 + (own.length > 3) + (roll(realm) < 0.35); i++) { const l = pick(realm, rim.length ? rim : own); l.troops = Math.min(MAX.troops, l.troops + 1); }
    if (roll(realm) < 0.2) { const l = own.find(o => o.cap) || own[0]; l.wall = Math.min(MAX.wall, l.wall + 1); }
    if (nat.truce > 0) nat.truce--;
    let best = null;
    for (const s of own) for (const i of s.near) {
      const l = realm.lands[i];
      if (l.owner === nat.id || s.troops < 3 || (l.owner === MINE && (nat.truce > 0 || realm.raids.length >= (late ? 2 : 1))) || (l.cap && l.owner !== MINE && realm.season < 7)) continue;
      const odds = oddsOf(s.troops - 1, guardOf(l)), score = odds + roll(realm) * 0.25 + (l.owner === MINE ? 0.1 : l.owner === FREE ? 0.05 : 0);
      if (odds > 0.4 && (!best || score > best.score)) best = { s, l, i, odds, score };
    }
    if (!best || roll(realm) < (best.l.owner === MINE ? 0.5 : 0.25)) continue;   // không phải mùa nào cũng có giặc
    const { s, l, i, odds } = best, n = s.troops - 1, from = realm.lands.indexOf(s), was = l.owner;
    s.troops = 1;
    if (was === MINE) { realm.raids.push({ nation: nat.id, from, to: i, troops: n }); continue; }
    const win = roll(realm) < odds, fell = win ? take(realm, l, nat.id, Math.ceil(n * 0.6)) : null;
    if (!win) { s.troops += Math.floor(n * 0.3); l.troops = Math.max(1, l.troops - Math.ceil(n / 3)); }
    moves.push({ nation: nat.id, from, to: i, win, was, fell });
  }
  realm.event = roll(realm) < 0.6 ? drawEvent(realm) : null;
  return { tax, moves };
}
/** Đủ đất thì vương quốc sang thời đại mới, mỗi mùa nhiều nhất một thời. Trả về World mới hoặc null. */
export function dawn(w) {
  const { realm } = w.state, own = ofNation(realm, MINE).length;
  if (realm.era >= 5 || own < ERA_LANDS[realm.era - 1]) return null;
  return build(w, { ...realm, era: realm.era + 1 }, w.state.seed + 7);
}
export const verdict = realm => (!ofNation(realm, MINE).length ? 'lose' : realm.nations.every(n => n.dead) ? 'win' : null);

// ------------------------------------------------------------ việc trong mùa
function drawEvent(realm) {
  const join = realm.lands.findIndex(l => l.owner === FREE && bordering(realm, l)), foes = realm.nations.filter(n => !n.dead);
  const list = EVENTS.filter(e => e.id !== realm.last && (e.need !== 'join' || join >= 0) && (e.need !== 'foe' || foes.length)), e = pick(realm, list);
  realm.last = e.id;
  return { id: e.id, land: join, nation: foes.length ? pick(realm, foes).id : null };
}
export function eventText(realm) {
  const { id, land, nation } = realm.event, e = EVENTS.find(o => o.id === id);
  return e.text.replace('%p', realm.lands[land]?.name || '').replace('%n', NATIONS[nation]?.name || '');
}
export const eventOf = realm => EVENTS.find(e => e.id === realm.event.id);
export const canPay = (w, fx) => !(fx.gold < 0) || w.state.gold >= -fx.gold;
/** Chọn cách thứ i; trả về món đồ nhận được nếu có. */
export function decide(w, i) {
  const { state } = w, { realm } = state, fx = eventOf(realm).opts[i][1], own = ofNation(realm, MINE), { land, nation } = realm.event, some = d => l => { l.troops = Math.max(1, Math.min(MAX.troops, l.troops + d)); };
  realm.event = null;
  state.gold = Math.max(0, state.gold + (fx.gold || 0));
  if (fx.all) own.forEach(some(fx.all));
  if (fx.one) some(fx.one)([...own].sort((a, b) => a.troops - b.troops)[0]);
  if (fx.crack) { const l = own.find(o => o.wall) || own[0]; l.wall = Math.max(0, l.wall - 1); }
  if (fx.join && realm.lands[land].owner === FREE) realm.lands[land].owner = MINE;
  if (fx.peace) nationOf(realm, nation).truce += fx.peace;
  if (fx.exp) for (const u of w.team('player')) { catchUp(u, Math.min(MAX_LEVEL, u.level + 1)); u.hp = u.stats.hp; }
  if (fx.seal) state.stash = [...(state.stash || []), newItem('promo_seal')];
  return fx.gear ? giveGear(w) : null;
}
/** Hết nước thù: đất vô chủ tự về, tính công. */
export function crown(w) {
  const { realm } = w.state;
  for (const l of realm.lands) l.owner = MINE;
  realm.over = 'win';
  return realm.season;
}
