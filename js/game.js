// Màn hình, điều khiển và hoạt cảnh. Luật chơi nằm ở engine.js.
import * as E from './engine.js';
import { LEVEL, TALK, SPEAKER, KIND } from './data.js';
import { T, HEAD, WORLD, SCENE, UNIT, FACE, drawTerrain, drawScene, drawMist } from './sprites.js';

const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const map = $('map'), g = map.getContext('2d');
const land = drawTerrain(), mist = drawMist(WORLD.w, WORLD.h, 3);

let s = null;               // trạng thái trận đấu
let mode = 'title';         // title | idle | selected | menu | target | busy
let sel = null, origin = null, zone = null, hits = null, spot = null;
let targets = [], aim = null, act = 'attack', inspect = null, danger = null;
let cur = { x: 4, y: 8 }, scale = 2, fast = false, saved = null;
const fx = new Map();       // độ lệch hiển thị của từng quân khi đang chuyển động
const ghosts = [];          // quân vừa ngã, đang mờ dần
let pops = [];

/* ---------- Lưu trận ---------- */
const KEY = 'ai-suong-save';
function save() {
  saved = s.status === 'play' ? JSON.stringify(s) : null;
  try { saved ? localStorage.setItem(KEY, saved) : localStorage.removeItem(KEY); } catch {}
}
function load(raw) {
  try { const o = JSON.parse(raw); return o && o.v === 1 && o.status === 'play' && Array.isArray(o.units) ? o : null; } catch { return null; }
}

/* ---------- Âm thanh ---------- */
let audio = null, sound = true;
function beep(f, d = .08, type = 'square', to = f, vol = .05, wait = 0) {
  if (!sound || !audio) return;
  const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime + wait;
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + d);
  v.gain.setValueAtTime(vol, t);
  v.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(v).connect(audio.destination);
  o.start(t); o.stop(t + d);
}
const sfx = {
  pick: () => beep(520, .06, 'square', 700),
  back: () => beep(400, .07, 'square', 260),
  step: () => beep(150, .04, 'triangle', 90, .08),
  hit: () => beep(210, .16, 'sawtooth', 60, .09),
  crit: () => { beep(700, .1, 'square', 1400); beep(260, .28, 'sawtooth', 45, .11, .06); },
  miss: () => beep(900, .12, 'sine', 400, .05),
  heal: () => [523, 659, 784].forEach((f, i) => beep(f, .16, 'triangle', f, .08, i * .08)),
  level: () => [523, 659, 784, 1046].forEach((f, i) => beep(f, .16, 'square', f, .05, i * .1)),
  fall: () => beep(300, .5, 'sawtooth', 40, .07),
  win: () => [392, 523, 659, 784, 1046].forEach((f, i) => beep(f, .3, 'square', f, .05, i * .14)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => beep(f, .4, 'triangle', f, .09, i * .25)),
};
function wakeAudio() {
  try { audio ??= new AudioContext(); if (audio.state === 'suspended') audio.resume().catch(() => {}); } catch {}
}

/* ---------- Thời gian ---------- */
const pace = () => (fast ? .4 : 1) * (calm ? .6 : 1);
const wait = ms => new Promise(r => setTimeout(r, ms * pace()));
function tween(ms, f) {
  const t0 = performance.now(), d = ms * pace();
  return new Promise(done => {
    const step = () => { const k = Math.min(1, (performance.now() - t0) / d); f(k); k < 1 ? requestAnimationFrame(step) : done(); };
    step();
  });
}

/* ---------- Vẽ ---------- */
function fit() {
  if ($('game').hidden) return;
  const wide = innerWidth > 860, pad = innerWidth > 860 ? 32 : 16;
  const w = innerWidth - pad - (wide ? 286 : 0), h = innerHeight - document.querySelector('header').offsetHeight - (wide ? 28 : 150);
  const k = Math.max(innerWidth < 860 ? .9 : 1, Math.min(w / WORLD.w, Math.max(h / WORLD.h, 1.6)));
  const css = Math.min(k, w / WORLD.w);
  $('stage').style.width = Math.floor(WORLD.w * css) + 'px';
  $('stage').style.height = Math.floor(WORLD.h * css) + 'px';
  scale = Math.max(2, Math.ceil(css * (devicePixelRatio || 1)));
  map.width = WORLD.w * scale; map.height = WORLD.h * scale;
}
const tint = (k, fill, edge) => {
  const x = k % E.W * T, y = Math.floor(k / E.W) * T;
  g.fillStyle = fill; g.fillRect(x + 1, y + 1, T - 2, T - 2);
  g.strokeStyle = edge; g.lineWidth = 1; g.strokeRect(x + 1.5, y + 1.5, T - 3, T - 3);
};
function drawUnit(u, t, alpha = 1) {
  const f = fx.get(u.id) || {}, x = u.x * T + (f.x || 0), y = u.y * T + (f.y || 0);
  g.globalAlpha = .35 * alpha; g.fillStyle = '#1c1420';
  g.beginPath(); g.ellipse(x + 12, y + 22, 9, 2.6, 0, 0, 7); g.fill();
  g.globalAlpha = alpha;
  const img = UNIT[u.look], spent = u.acted && s.phase === u.team && mode !== 'busy';
  g.drawImage(spent ? img.gray : img[calm ? 0 : (Math.floor(t / 420) + u.x) % 2], x, y - HEAD);
  if (f.flash) { g.globalAlpha = f.flash * .8; g.globalCompositeOperation = 'lighter'; g.drawImage(img[0], x, y - HEAD); g.drawImage(img[0], x, y - HEAD); g.globalCompositeOperation = 'source-over'; }
  g.globalAlpha = alpha;
  const hp = f.hp ?? u.hp;
  g.fillStyle = '#1c1420'; g.fillRect(x + 3, y + 23, 18, 3);
  g.fillStyle = hp / u.maxhp < .35 ? '#ff5a45' : u.team === 'player' ? '#7dc4ff' : '#ffb14a';
  g.fillRect(x + 4, y + 24, Math.ceil(16 * hp / u.maxhp), 1);
  if (u.boss || u.lord) { g.fillStyle = '#1c1420'; g.fillRect(x + 0, y + 15, 6, 6); g.fillStyle = '#f4c542'; g.fillRect(x + 1, y + 17, 4, 3); g.fillRect(x + 1, y + 16, 1, 1); g.fillRect(x + 4, y + 16, 1, 1); }
  g.globalAlpha = 1;
}
function draw(t) {
  requestAnimationFrame(draw);
  if (mode === 'title') return drawTitle(t);
  if (!s) return;
  g.setTransform(scale, 0, 0, scale, 0, 0);
  g.imageSmoothingEnabled = false;
  g.drawImage(land, 0, 0);
  // Sóng lấp lánh
  g.fillStyle = '#a8dcec';
  LEVEL.map.forEach((row, y) => [...row].forEach((c, x) => {
    if (c !== '~') return;
    for (let i = 0; i < 2; i++) {
      const p = (t / 1600 + x * .37 + y * .61 + i * .5) % 1;
      if (!calm) g.fillRect(x * T + 5 + (i * 9 + y * 5) % 13, Math.floor(y * T + p * T), 3, 1);
    }
  }));
  g.fillStyle = 'rgba(60,25,20,.13)';
  for (let x = 1; x < E.W; x++) g.fillRect(x * T, 0, 1, WORLD.h);
  for (let y = 1; y < E.H; y++) g.fillRect(0, y * T, WORLD.w, 1);
  if (danger) for (const k of danger) tint(k, 'rgba(190,20,50,.22)', 'rgba(150,10,40,.35)');
  if (inspect) for (const k of inspect.set) tint(k, 'rgba(210,30,30,.34)', 'rgba(255,190,170,.7)');
  if (mode === 'selected') {
    for (const k of hits) tint(k, 'rgba(215,30,40,.5)', 'rgba(255,190,170,.75)');
    for (const n of zone.values()) if (n.stop) tint(E.key(n.x, n.y), 'rgba(38,98,255,.62)', 'rgba(205,226,255,.9)');
    const n = zone.get(E.key(cur.x, cur.y));
    if (n && n.stop) { g.fillStyle = '#fff'; for (const p of E.pathTo(n)) g.fillRect(p.x * T + 10, p.y * T + 10, 4, 4); }
  }
  if (mode === 'target') for (const o of targets) tint(E.key(o.x, o.y), act === 'heal' ? 'rgba(60,190,90,.5)' : 'rgba(215,40,35,.5)', '#fff');
  for (const u of [...s.units].sort((a, b) => a.y - b.y)) drawUnit(u, t);
  for (const d of ghosts) drawUnit(d.u, t, d.a);
  g.globalAlpha = .55;
  const mx = calm ? 0 : (t / 90) % WORLD.w;
  g.drawImage(mist, mx, 0); g.drawImage(mist, mx - WORLD.w, 0);
  g.globalAlpha = 1;
  if (mode !== 'busy') {
    const c = mode === 'target' && aim ? aim : cur, o = calm ? 0 : Math.round(Math.sin(t / 180) * .5 + .5), x = c.x * T - o, y = c.y * T - o, w = T + o * 2;
    for (const [col, d] of [['#1c1420', 0], ['#fff6d8', 1]]) {
      g.fillStyle = col; const L = 7 - d, W = 3 - d * 1.5;
      for (const [cx, cy, sx, sy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + w, 1, -1], [x + w, y + w, -1, -1]]) {
        g.fillRect(cx + (sx < 0 ? -L : 0) + sx * d * .7, cy + (sy < 0 ? -W : 0) + sy * d * .7, L, W);
        g.fillRect(cx + (sx < 0 ? -W : 0) + sx * d * .7, cy + (sy < 0 ? -L : 0) + sy * d * .7, W, L);
      }
    }
  }
  pops = pops.filter(p => t - p.t < p.life);
  g.textAlign = 'center'; g.lineJoin = 'round';
  for (const p of pops) {
    const k = Math.max(0, (t - p.t) / p.life);
    g.font = `${p.size}px VT323, monospace`;
    g.globalAlpha = k > .7 ? (1 - k) / .3 : 1;
    const half = g.measureText(p.text).width / 2 + 2;
    const x = Math.max(half, Math.min(WORLD.w - half, p.x)), y = Math.max(p.size, p.y - Math.sin(Math.min(1, k * 2) * 1.57) * 9);
    g.lineWidth = 3; g.strokeStyle = '#1c1420'; g.strokeText(p.text, x, y);
    g.fillStyle = p.color; g.fillText(p.text, x, y);
  }
  g.globalAlpha = 1;
}
const pop = (u, text, color = '#fff', size = 15, life = 950) =>
  pops.push({ x: u.x * T + 12, y: u.y * T + 2, text, color, size, life: life * Math.max(.6, pace()), t: performance.now() });

const sc = $('scene'), sg = sc.getContext('2d');
let sceneImg, sceneMist;
sc.width = SCENE.w; sc.height = SCENE.h;
function drawTitle(t) {
  sceneImg ??= drawScene(); sceneMist ??= drawMist(SCENE.w, SCENE.h, 11);
  sg.drawImage(sceneImg, 0, 0);
  const x = calm ? 0 : Math.floor(t / 60) % SCENE.w;
  sg.globalAlpha = .75; sg.drawImage(sceneMist, x, 40); sg.drawImage(sceneMist, x - SCENE.w, 40); sg.globalAlpha = 1;
}

/* ---------- Bảng thông tin ---------- */
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
let shown = '';
function info(force) {
  if (!s) return;
  const u = E.unitAt(s, cur.x, cur.y) || sel, t = E.terrain(cur.x, cur.y);
  const sig = JSON.stringify([u, cur]);
  if (!force && sig === shown) return;
  shown = sig;
  $('land').replaceChildren(el('b', { textContent: t.name }), el('span', { textContent: t.foot > 90 ? 'Không qua được' : `Né +${t.avo}  Thủ +${t.def}${t.heal ? '  Hồi máu' : ''}` }));
  const card = $('card');
  if (!u) { card.replaceChildren(el('p', { textContent: 'Đưa con trỏ lên một quân để xem chỉ số.', style: 'margin:0' })); return; }
  const pic = el('canvas', { width: FACE[u.look] ? 64 : T, height: FACE[u.look] ? 64 : T });
  pic.getContext('2d').drawImage(FACE[u.look] || UNIT[u.look][0], 0, FACE[u.look] ? 0 : -3);
  const w = E.weapon(u);
  const row = (k, v) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v }));
  card.replaceChildren(
    el('div', { className: 'head' + (u.team === 'enemy' ? ' foe' : '') }, pic, el('div', {}, el('b', { textContent: u.name }), u.cls === u.name ? `Cấp ${u.lv}` : `${u.cls} cấp ${u.lv}`)),
    el('div', { textContent: `Máu ${u.hp}/${u.maxhp}` }),
    el('div', { className: 'bar' }, el('i', { className: u.hp / u.maxhp < .35 ? 'low' : '', style: `width:${100 * u.hp / u.maxhp}%` })),
    el('dl', { className: 'stats' }, row('Công', u.str), row('Khéo', u.skl), row('Tốc', u.spd), row('Thủ', u.def), row('Kháng', u.res), row('Bước', u.mov)),
    el('p', { className: 'gear', textContent: `${w.name} (${KIND[w.kind]}), lực ${w.mt}, tầm ${w.min === w.max ? w.min : w.min + '-' + w.max}` }),
    ...(u.team === 'player' ? [el('div', { textContent: `Thuốc ×${u.potions}   Kinh nghiệm ${u.exp}/100` })] : []));
}
function hint() {
  const m = {
    idle: 'Chọn một quân áo xanh để đi. Bấm vào quân địch để xem tầm đánh của nó.',
    selected: 'Ô xanh là chỗ đi tới được, ô đỏ là chỗ đánh tới được. Bấm thẳng vào địch để đánh.',
    menu: 'Chọn hành động. Hủy thì quân quay về ô cũ.',
    target: act === 'heal' ? 'Chọn đồng đội cần hồi máu.' : 'Kiếm khắc rìu, rìu khắc giáo, giáo khắc kiếm.',
    busy: s && s.phase === 'enemy' ? 'Quân Xích Triều đang hành động.' : '',
  };
  $('hint').textContent = m[mode] ?? '';
}
function refresh() {
  $('turn').textContent = `Lượt ${s.turn}: ${s.phase === 'player' ? 'quân ta' : 'quân địch'}`;
  $('turn').className = s.phase === 'player' ? '' : 'foe';
  $('goal').textContent = LEVEL.goal;
  $('end').disabled = mode === 'busy';
  if (danger) buildDanger();
  hint(); info(true);
}
function setMode(m) { mode = m; if (m !== 'menu') $('menu').hidden = true; if (m !== 'target') { $('fore').hidden = true; aim = null; } refresh(); }
function buildDanger() { danger = new Set(E.team(s, 'enemy').flatMap(u => [...E.threat(s, u)])); }

/* ---------- Hội thoại ---------- */
let advance = null;
async function talk(id) {
  const back = mode; setMode('busy');
  const box = $('talk'); box.hidden = false;
  let skip = false;
  $('skip').onclick = e => { e.stopPropagation(); skip = true; advance?.(); };
  for (const [who, text] of TALK[id]) {
    if (skip) break;
    $('who').textContent = SPEAKER[who] || '';
    $('face').hidden = !who;
    if (who) $('face').getContext('2d').drawImage(FACE[who], 0, 0);
    let n = 0, full = false;
    await new Promise(next => {
      const tick = setInterval(() => {
        n++; $('say').textContent = text.slice(0, n);
        if (n % 3 === 0) beep(who === 'macsa' ? 130 : 330, .02, 'square', 300, .012);
        if (n >= text.length) { full = true; clearInterval(tick); }
      }, calm ? 4 : 22);
      advance = () => {
        if (skip || full) { clearInterval(tick); advance = null; next(); }
        else { full = true; clearInterval(tick); $('say').textContent = text; }
      };
    });
  }
  advance = null; box.hidden = true;
  setMode(back);
}
$('talk').onclick = () => advance?.();

async function banner(text, foe) {
  const b = $('banner');
  b.textContent = text; b.className = foe ? 'foe' : ''; b.hidden = false;
  await wait(850);
  b.hidden = true;
}

/* ---------- Hoạt cảnh ---------- */
async function walk(u, path) {
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i];
    sfx.step();
    await tween(95, k => fx.set(u.id, { x: (a.x + (b.x - a.x) * k - u.x) * T, y: (a.y + (b.y - a.y) * k - u.y) * T }));
  }
  const end = path[path.length - 1];
  u.x = end.x; u.y = end.y;
  fx.delete(u.id);
}
// Phát lại các sự kiện mà engine trả về. `before` giữ hình ảnh quân trước khi đánh.
async function play(ev, before) {
  const look = id => E.byId(s, id) || before.get(id);
  const fallen = ev.filter(e => e.t === 'die').map(e => ({ u: before.get(e.id), a: 1 }));
  ghosts.push(...fallen);
  const hp = new Map([...before].map(([id, u]) => [id, u.hp]));
  for (const [id, v] of hp) fx.set(id, { hp: v });
  for (const e of ev) {
    if (e.t === 'blow') {
      const a = look(e.by), b = look(e.to), d = Math.hypot(b.x - a.x, b.y - a.y), ux = (b.x - a.x) / d, uy = (b.y - a.y) / d, reachy = d > 1.1;
      const push = v => fx.set(a.id, { hp: hp.get(a.id), x: ux * v, y: uy * v });
      await tween(110, k => push(-4 * k));
      await tween(reachy ? 90 : 70, k => push(reachy ? -4 + 6 * k : -4 + 15 * k));
      if (!e.hit) { sfx.miss(); pop(b, 'Trượt', '#e9e4f5', 13); }
      else { e.crit ? sfx.crit() : sfx.hit(); pop(b, e.crit ? `${e.dmg}!` : String(e.dmg), e.crit ? '#ffd94a' : '#ffffff', e.crit ? 24 : 18); }
      const from = hp.get(b.id);
      await tween(260, k => {
        push((reachy ? 2 : 11) * (1 - k));
        const v = from + (e.hp - from) * k;
        fx.set(b.id, e.hit ? { hp: v, flash: e.dmg ? 1 - k : 0, x: Math.sin(k * 25) * 2 * (1 - k) } : { hp: from, x: -uy * 6 * Math.sin(k * 3.14), y: ux * 6 * Math.sin(k * 3.14) });
      });
      hp.set(b.id, e.hp);
      fx.set(a.id, { hp: hp.get(a.id) }); fx.set(b.id, { hp: e.hp });
      await wait(230);
    } else if (e.t === 'die') {
      sfx.fall();
      const gh = fallen.find(x => x.u.id === e.id);
      await tween(450, k => { gh.a = 1 - k; });
    } else if (e.t === 'heal') {
      sfx.heal(); fx.delete(e.id);
      pop(look(e.id), `+${e.n}`, '#8df08a', 18); info(true);
      await wait(500);
    } else if (e.t === 'level') {
      const N = { hp: 'máu', str: 'công', skl: 'khéo', spd: 'tốc', def: 'thủ', res: 'kháng' };
      sfx.level();
      pop(look(e.id), `Lên cấp ${e.lv}!`, '#ffd94a', 17, 1700);
      await wait(350);
      const u = look(e.id);
      pops.push({ x: u.x * T + 12, y: u.y * T + 34, text: Object.keys(e.up).map(k => `+1 ${N[k]}`).join('  '), color: '#fff', size: 12, life: 1600, t: performance.now() });
      await wait(1300);
    }
  }
  for (const f of fallen) ghosts.splice(ghosts.indexOf(f), 1);
  fx.clear();
}
async function battle(a, d) {
  mode = 'busy'; refresh();
  if ((a.boss || d.boss) && !s.flags.boss) { s.flags.boss = true; await talk('boss'); }
  const before = new Map([a, d].map(u => [u.id, { ...u }]));
  const ev = E.fight(s, a, d);
  save();
  await play(ev, before);
}

/* ---------- Lượt chơi ---------- */
async function after() {
  sel = zone = hits = origin = spot = null;
  if (s.status !== 'play') return finish();
  if (E.team(s, 'player').every(u => u.acted)) return endTurn();
  setMode('idle');
}
async function endTurn() {
  sel = null; inspect = null;
  mode = 'busy';
  E.nextPhase(s);
  save(); refresh();
  await enemyTurn();
}
async function enemyTurn() {
  mode = 'busy'; refresh();
  await banner('Lượt quân địch', true);
  // Quân ở gần đánh trước để không chặn đường nhau; quân đã đi thì bỏ qua (khi nạp lại giữa chừng).
  const near = u => Math.min(...E.team(s, 'player').map(p => E.dist(u, p)));
  for (const id of E.team(s, 'enemy').sort((a, b) => near(a) - near(b)).map(u => u.id)) {
    const u = E.byId(s, id);
    if (!u || u.acted) continue;
    const p = E.aiPlan(s, u);
    if (p.node.x !== u.x || p.node.y !== u.y || p.target) {
      cur = { x: u.x, y: u.y }; info();
      await walk(u, E.pathTo(p.node));
      if (p.target) { await wait(180); await battle(u, p.target); }
    }
    u.acted = true;
    if (s.status !== 'play') return finish();
    save();
    await wait(90);
  }
  const ev = E.nextPhase(s);
  save(); refresh();
  await banner(`Lượt ${s.turn}`, false);
  await play(ev.filter(e => e.t === 'heal'), new Map());
  const wave = ev.find(e => e.t === 'wave');
  if (wave) { const u = E.byId(s, wave.ids[0]); cur = { x: u.x, y: u.y }; await talk(wave.talk); }
  const lead = E.team(s, 'player').find(u => u.lord);
  cur = { x: lead.x, y: lead.y };
  setMode('idle');
}
async function finish() {
  save(); setMode('busy');
  const win = s.status === 'win';
  win ? sfx.win() : sfx.lose();
  await talk(win ? 'win' : 'lose');
  const n = E.team(s, 'player').length;
  const again = el('button', { className: 'big', textContent: win ? 'Đánh lại' : 'Thử lại', onclick: () => start(E.newGame(), true) });
  const home = el('button', { className: 'big ghost', textContent: 'Màn hình chính', onclick: toTitle });
  $('over').replaceChildren(
    el('h2', { textContent: win ? 'Giữ được ải' : 'Ải đã mất' }),
    el('p', { textContent: win ? `Hạ Mặc Sa sau ${s.turn} lượt, còn ${n}/5 người đứng vững.` : `Lạc Vân ngã xuống ở lượt ${s.turn}. Giữ người yếu máu ở phía sau và kéo về đồn gác để hồi.` }),
    el('div', { className: 'row' }, again, home));
  $('over').hidden = false;
  again.focus();
}

/* ---------- Điều khiển ---------- */
function select(u) {
  sel = u; inspect = null; origin = { x: u.x, y: u.y };
  zone = E.reach(s, u);
  hits = new Set();
  for (const k of E.threat(s, u)) { const n = zone.get(k); if (!n || !n.stop) hits.add(k); }
  sfx.pick(); setMode('selected');
}
function foesFrom(u, p = u) { return E.team(s, 'enemy').filter(o => E.inRange(u, p, o)); }
function openMenu() {
  setMode('menu');
  const u = sel, items = [];
  if (foesFrom(u).length) items.push(['Tấn công', () => pickTarget('attack')]);
  if (E.canHeal(s, u).length) items.push(['Hồi máu', () => pickTarget('heal')]);
  if (u.potions && u.hp < u.maxhp) items.push([`Thuốc ×${u.potions}`, async () => { mode = 'busy'; const ev = E.drink(s, u); save(); setMode('busy'); await play(ev, new Map()); after(); }]);
  items.push(['Chờ', () => { u.acted = true; save(); sfx.pick(); after(); }], ['Hủy', cancel]);
  const m = $('menu');
  m.replaceChildren(...items.map(([t, f]) => el('button', { textContent: t, onclick: f })));
  m.hidden = false;
  const k = $('stage').clientWidth / WORLD.w, right = (u.x + 1) * T * k + 6, W = $('stage').clientWidth;
  m.style.left = (right + 150 > W ? Math.max(0, u.x * T * k - 156) : right) + 'px';
  m.style.top = Math.max(0, Math.min($('stage').clientHeight - m.offsetHeight, u.y * T * k - 10)) + 'px';
  m.firstChild.focus({ preventScroll: true });
}
function pickTarget(kind, first) {
  act = kind;
  targets = kind === 'heal' ? E.canHeal(s, sel) : foesFrom(sel);
  setMode('target');
  aimAt(first || targets[0]);
  map.focus({ preventScroll: true });
}
function aimAt(o) {
  aim = o; cur = { x: o.x, y: o.y }; sfx.pick(); info();
  const box = $('fore'), go = el('button', { className: 'hot', textContent: act === 'heal' ? 'Hồi máu' : 'Đánh', onclick: confirm }), no = el('button', { textContent: 'Quay lại', onclick: cancel });
  const tb = el('table');
  if (act === 'heal') tb.append(el('tr', {}, el('td', { textContent: `${o.name}: ${o.hp} → ${Math.min(o.maxhp, o.hp + E.healPower(sel))} máu` })));
  else {
    const f = E.forecast(sel, o), sign = x => !x ? '' : x.tri > 0 ? ' ▲' : x.tri < 0 ? ' ▼' : '';
    const line = (a, k, b) => tb.append(el('tr', {}, el('td', { className: 'us', textContent: a }), el('th', { textContent: k }), el('td', { className: 'them', textContent: b })));
    const v = (x, fn) => x ? fn(x) : '–';
    line(sel.name + sign(f.a), 'khắc hệ', o.name + sign(f.d));
    line(sel.hp, 'Máu', o.hp);
    line(...[f.a, f.d].map(x => v(x, x => x.dmg + (x.times > 1 ? ' ×2' : ''))).flatMap((x, i) => i ? [x] : [x, 'Sát thương']));
    line(...[f.a, f.d].map(x => v(x, x => x.hit + '%')).flatMap((x, i) => i ? [x] : [x, 'Trúng']));
    line(...[f.a, f.d].map(x => v(x, x => x.crit + '%')).flatMap((x, i) => i ? [x] : [x, 'Chí mạng']));
  }
  box.replaceChildren(tb, el('div', { className: 'row' }, go, no));
  box.hidden = false;
  const low = (sel.y + o.y) / 2 > E.H / 2 - .5;
  box.style.top = low ? '6px' : 'auto'; box.style.bottom = low ? 'auto' : '6px';
}
async function confirm() {
  if (mode !== 'target') return;
  const o = aim, u = sel;
  setMode('busy');
  if (act === 'heal') { const ev = E.heal(s, u, o); save(); await play(ev, new Map()); }
  else await battle(u, o);
  after();
}
function cancel() {
  if (mode === 'busy' || mode === 'title') return;
  sfx.back();
  if (mode === 'target') return openMenu();
  if (mode === 'menu') { sel.x = origin.x; sel.y = origin.y; cur = { ...origin }; select(sel); map.focus({ preventScroll: true }); return; }
  sel = inspect = null; setMode('idle');
}
async function goTo(n, then) {
  const u = sel; setMode('busy');
  await walk(u, E.pathTo(n));
  cur = { x: u.x, y: u.y };
  then ? pickTarget('attack', then) : openMenu();
}
function press(x, y) {
  if (mode === 'busy' || mode === 'title') return;
  cur = { x, y }; info();
  const u = E.unitAt(s, x, y);
  if (mode === 'menu') return cancel();
  if (mode === 'target') {
    if (!targets.includes(u)) return cancel();
    return u === aim ? confirm() : aimAt(u);
  }
  if (mode === 'selected') {
    const n = zone.get(E.key(x, y));
    if (n && n.stop) return goTo(n);
    if (u && u.team === 'enemy') {
      // Tự chọn ô đứng: ưu tiên chỗ không bị phản đòn, rồi địa hình tốt, rồi gần.
      const spots = [...zone.values()].filter(n => n.stop && E.inRange(sel, n, u));
      const worth = n => (E.forecast(sel, u, n).d ? 0 : 10) + E.terrain(n.x, n.y).def * 2 + E.terrain(n.x, n.y).avo / 10 - n.cost * .1;
      if (spots.length) return goTo(spots.sort((a, b) => worth(b) - worth(a))[0], u);
    }
    if (u && u.team === 'player' && !u.acted) return select(u);
    return cancel();
  }
  if (u && u.team === 'player' && !u.acted) return select(u);
  if (u && u.team === 'enemy' && inspect?.id !== u.id) { sfx.pick(); inspect = { id: u.id, set: E.threat(s, u) }; return; }
  inspect = null;
}
const tileAt = e => {
  const r = map.getBoundingClientRect();
  return { x: Math.max(0, Math.min(E.W - 1, Math.floor((e.clientX - r.left) / r.width * E.W))), y: Math.max(0, Math.min(E.H - 1, Math.floor((e.clientY - r.top) / r.height * E.H))) };
};
map.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && (mode === 'idle' || mode === 'selected')) { cur = tileAt(e); info(); } });
map.addEventListener('click', e => { const t = tileAt(e); press(t.x, t.y); });
$('stage').addEventListener('contextmenu', e => { e.preventDefault(); cancel(); });

const toggle = (id, on) => $(id).setAttribute('aria-pressed', on);
function askEnd() { if (mode === 'busy' || mode === 'title') return; if (mode === 'menu' || mode === 'target') { sel.x = origin.x; sel.y = origin.y; } setMode('busy'); endTurn(); }
$('end').onclick = askEnd;
$('danger').onclick = () => { danger ? danger = null : buildDanger(); toggle('danger', !!danger); };
$('speed').onclick = () => { fast = !fast; toggle('speed', fast); };
$('sound').onclick = () => { sound = !sound; toggle('sound', sound); };

addEventListener('keydown', e => {
  if (mode === 'title' || e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key.toLowerCase(), onBtn = document.activeElement?.tagName === 'BUTTON', ok = k === 'enter' || k === ' ' || k === 'z';
  if (!$('talk').hidden) { if (k === 'escape') $('skip').click(); else if (ok && document.activeElement !== $('skip')) { e.preventDefault(); if (!e.repeat) advance?.(); } return; }
  const dir = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] }[k];
  if (k === 'escape' || k === 'x') return cancel();
  if (k === 'm') return $('sound').click();
  if (k === 'f') return $('speed').click();
  if (mode === 'busy') return;
  if (k === 'e') return askEnd();
  if (k === 'r') return $('danger').click();
  if (mode === 'menu') {
    const b = [...$('menu').children], i = b.indexOf(document.activeElement);
    if (dir) { e.preventDefault(); b[(i + (dir[0] + dir[1]) + b.length) % b.length].focus(); }
    else if (k === 'z') document.activeElement.click();
    return;
  }
  if (dir) {
    e.preventDefault();
    if (mode === 'target') { const i = targets.indexOf(aim); return aimAt(targets[(i + dir[0] + dir[1] + targets.length) % targets.length]); }
    cur = { x: Math.max(0, Math.min(E.W - 1, cur.x + dir[0])), y: Math.max(0, Math.min(E.H - 1, cur.y + dir[1])) };
    info();
  } else if (ok && !(onBtn && k !== 'z')) { e.preventDefault(); if (!e.repeat) press(cur.x, cur.y); }
  else if (k === 'n') {
    const free = E.team(s, 'player').filter(u => !u.acted);
    if (free.length && mode !== 'target') { const i = free.findIndex(u => u.x === cur.x && u.y === cur.y), u = free[(i + 1) % free.length]; cur = { x: u.x, y: u.y }; info(); }
  }
});
addEventListener('resize', () => { fit(); if (mode === 'menu') openMenu(); });

/* ---------- Khởi động ---------- */
function toTitle() {
  mode = 'title'; $('game').hidden = true; $('title').hidden = false;
  $('resume').hidden = !load(saved);
}
async function start(state, fresh) {
  s = state; sel = inspect = danger = null; toggle('danger', false);
  fx.clear(); ghosts.length = 0; pops = [];
  $('title').hidden = true; $('over').hidden = true; $('game').hidden = false;
  const lead = E.byId(s, 'van');
  cur = { x: lead.x, y: lead.y };
  mode = 'busy'; fit(); refresh(); save();
  map.focus({ preventScroll: true });
  if (fresh) { await talk('open'); await banner('Lượt 1', false); }
  if (s.phase === 'enemy') return enemyTurn();
  if (E.team(s, 'player').every(u => u.acted)) return endTurn();
  setMode('idle');
}
$('new').onclick = () => { wakeAudio(); start(E.newGame(), true); };
$('resume').onclick = () => { wakeAudio(); const o = load(saved); o ? start(o, false) : toTitle(); };
addEventListener('pointerdown', () => { if (audio) wakeAudio(); });

function boot(data) {
  try { saved = localStorage.getItem(KEY); } catch {}
  if (data?.save) saved = data.save;
  toTitle();
  const o = data?.playing && load(saved);
  if (o) start(o, false);
  requestAnimationFrame(draw);
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ save: saved, playing: mode !== 'title' }));
hot?.ready ? hot.ready(boot) : boot(hot?.data);
