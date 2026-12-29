// Đấu thần thú: hai con khổng lồ choán cả màn hình, ra miếng cùng lúc. Bấm OK đúng lúc hai vòng tròn khít nhau thì đòn hoàn hảo.
import { panel, hpBar, INK, YELLOW, CREAM, GOLD, DIM } from '../core/UI.js';
import { wrap } from '../core/Assets.js';
import { Fx } from '../core/Fx.js';
import { beastOf } from '../data/divine.js';
import { FOE_BEASTS, DUEL_MOVES, TELLS, PALS } from '../data/duels.js';
import { newDuel, clash, FULL } from '../core/Duel.js';

const KEYS = ['pounce', 'guard', 'blast', 'ult'], ME = { x: 82, y: 246 }, FOE = { x: 154, y: 152 };
const HITAT = 44, WINDOW = [34, 47], END = 112, INTRO = 150;
const SKY = [['#1a2350', '#5a4a7a'], ['#12305a', '#d08a6a'], ['#22202c', '#a05a3a'], ['#0a0c28', '#3a2a80'], ['#05050f', '#2a1450']];
const ink = 'rgba(6,8,20,.86)';

export class DuelState {
  constructor(hero, boss, { era = 1, rng, hard = false, bonus = 0 }) {
    Object.assign(this, { hero, boss, era, beast: beastOf(hero), info: FOE_BEASTS[boss.defId], duel: newDuel(hero, boss, rng, { hard, bonus }), age: 0, mode: 'intro', index: 0, fx: new Fx(), pops: [], motes: [] });
    this.shown = { me: this.duel.me.hp, foe: this.duel.foe.hp };
    const { borrow, row } = this.info;
    this.foeName = f => (borrow ? `divine_${borrow[0]}_${borrow[1]}_${f}` : `foebeast_${row}_${f}`);
    this.foeTone = borrow ? borrow[2] : null;
  }
  enter() {
    const { audio } = this.engine;
    this.engine.rush = 1;
    this.pal = PALS[this.beast.id];
    this.song = audio.want;
    audio.music('fury'); audio.play('charge');
    this.sky = this.paintSky();
    Fx.warm([['claw', this.pal], ['claw', this.info.pal]]);
  }
  /** Trời theo thời đại, chân trời bé xíu để thấy hai con thú to cỡ nào. */
  paintSky() {
    const cv = document.createElement('canvas'), g = cv.getContext('2d'), [a, b] = SKY[this.era - 1], rnd = i => Math.abs(Math.sin(i * 91.7) * 4375.5) % 1;
    cv.width = 240; cv.height = 320;
    const sky = g.createLinearGradient(0, 0, 0, 200); sky.addColorStop(0, a); sky.addColorStop(1, b);
    g.fillStyle = sky; g.fillRect(0, 0, 240, 200);
    for (let i = 0; i < 60; i++) { g.fillStyle = i % 3 ? 'rgba(255,255,255,.35)' : '#fff'; g.fillRect(Math.floor(rnd(i) * 240), Math.floor(rnd(i + 99) * 130), 1, 1); }
    g.fillStyle = 'rgba(10,10,30,.45)';
    for (let i = 0; i < 9; i++) { const x = i * 32 - 10, h = 20 + rnd(i + 7) * 34; g.beginPath(); g.moveTo(x - 26, 152); g.lineTo(x + 4, 152 - h); g.lineTo(x + 34, 152); g.fill(); }
    g.fillStyle = mixed(b, '#10101c', 0.62); g.fillRect(0, 150, 240, 170);
    for (let y = 152, h = 1; y < 320; y += h + 3, h += 1.4) { g.fillStyle = 'rgba(0,0,0,.13)'; g.fillRect(0, y, 240, h); }
    for (let i = 0; i < 34; i++) {   // rừng, nhà, tháp tí hon
      const x = Math.floor(rnd(i + 200) * 240), y = 153 + Math.floor(rnd(i + 300) * 9), tall = [3, 4, 9, 13, 6][this.era - 1] * (0.5 + rnd(i + 400));
      g.fillStyle = '#0c0f1c'; g.fillRect(x, Math.round(y - tall), this.era < 3 ? 3 : 4, Math.round(tall));
      if (this.era > 2 || i % 4 === 0) { g.fillStyle = this.era === 4 ? '#50f6e8' : '#ffd070'; g.fillRect(x + 1, Math.round(y - tall / 2), 1, 1); }
    }
    return cv;
  }
  get moves() { return KEYS.filter(k => k !== 'ult' || this.duel.me.charge >= FULL); }
  key(a) {
    const { audio } = this.engine;
    if (this.mode === 'intro') { if (this.age > 20 && (a === 'ok' || a === 'cancel')) this.age = INTRO; return; }
    if (this.mode === 'pick') {
      const n = this.moves.length;
      if (a === 'left' || a === 'up') { this.index = (this.index + n - 1) % n; audio.play('move'); }
      if (a === 'right' || a === 'down' || a === 'next') { this.index = (this.index + 1) % n; audio.play('move'); }
      if (a === 'ok') this.choose(this.moves[this.index]);
    } else if (this.mode === 'clash' && a === 'ok' && this.press === null && this.age < HITAT) {
      this.press = this.age;
      this.good = this.age >= WINDOW[0];
      audio.play(this.good ? 'chime' : 'miss');
    } else if (this.mode === 'done' && this.age > 40 && (a === 'ok' || a === 'cancel')) this.leave();
  }
  move(x, y) { const i = this.spot(x, y); if (this.mode === 'pick' && i >= 0) this.index = i; }
  click(x, y) {
    if (this.mode !== 'pick') return this.key('ok');
    const i = this.spot(x, y);
    if (i >= 0) { this.index = i; this.key('ok'); }
  }
  spot(x, y) { const n = this.moves.length; return y >= 278 ? Math.max(0, Math.min(n - 1, Math.floor(x / (240 / n)))) : -1; }
  leave() { this.engine.audio.music(this.song); this.engine.close(this, this.duel.over === 'win'); }
  choose(k) { this.engine.audio.play('ok'); Object.assign(this, { mode: 'clash', age: 0, mine: k, foeMove: this.duel.next, press: null, good: false, r: null }); if (k === 'ult' || this.foeMove === 'ult') this.engine.audio.play('charge'); }

  update() {
    const age = ++this.age, { audio } = this.engine;
    this.fx.update(1);
    for (const p of this.pops) { p.life--; p.y -= 0.5; }
    this.pops = this.pops.filter(p => p.life > 0);
    for (const m of this.motes) { m.x += m.vx; m.y += m.vy; m.vy += 0.09; m.life--; }
    this.motes = this.motes.filter(m => m.life > 0);
    for (const k of ['me', 'foe']) this.shown[k] += Math.sign(this.duel[k].hp - this.shown[k]) * Math.min(1, Math.abs(this.duel[k].hp - this.shown[k]));
    if (this.mode === 'intro') {
      if (age === 26) { audio.play(this.info.sfx); this.engine.punch(0, 30, 4); this.dust(FOE, 30); }
      if (age === 84) { audio.play(this.beast.sfx); this.engine.punch(0, 30, 4); this.dust(ME, 30); }
      if (age >= INTRO) this.turn();
    }
    if (this.mode === 'clash') {
      if (age === HITAT) this.strike();
      if (age >= END) { if (this.duel.over) this.finish(); else this.turn(); }
    }
  }
  turn() { this.mode = 'pick'; this.age = 0; this.index = Math.min(this.index, this.moves.length - 1); }
  finish() { this.mode = 'done'; this.age = 0; const win = this.duel.over === 'win'; this.engine.audio.play(win ? 'win' : 'lose'); if (win) { this.engine.punch(4, 40, 5); this.dust(FOE, 50); } }
  dust(at, n) { for (let i = 0; i < n; i++) this.motes.push({ x: at.x + (Math.random() - 0.5) * 120, y: at.y - 2, vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 3, life: 20 + Math.random() * 30, c: i % 3 ? '#c0a890' : '#ffffff' }); }
  strike() {
    const { fx, info, pal } = this, { audio } = this.engine, r = this.r = clash(this.duel, this.mine, this.good), up = p => p.y - 56;
    const put = (list, p, at) => list.forEach(([n, s, d], i) => fx.play(n, p, at.x + (i % 2 ? 12 : -8) * (i > 1), up(at) + (n === 'spikes' || n === 'quake' ? 50 : 0), { scale: s, delay: d || 0 }));
    const SHOW = { pounce: [['claw', 1.5], ['cross', 1, 6]], guard: [['quake', 1.4], ['star', 1.4, 4]], blast: [['blast', 1.1], ['burst', 1, 8]], ult: [['blast', 1.5], ['cross', 1.4, 5], ['rays', 1.4, 10], ['vortex', 1.2, 16]] };
    if (r.dealt) { put(SHOW[r.mine], pal, FOE); this.pops.push({ x: FOE.x, y: 74, text: `-${r.dealt}`, col: YELLOW, life: 60 }); }
    if (r.taken) { put(SHOW[r.foe], info.pal, ME); this.pops.push({ x: ME.x, y: 160, text: `-${r.taken}`, col: '#ff9a8a', life: 60 }); }
    if (!r.dealt && !r.taken) { fx.play('star', 'steel', 118, 160, { scale: 1.2 }); audio.play('clang'); }
    if (r.mine === 'guard' && r.who !== 'foe') { fx.play('guard', 'steel', ME.x + 30, up(ME), { scale: 1.3 }); audio.play('clang'); }
    const big = r.mine === 'ult' || r.foe === 'ult', loud = r.who === 'me' ? r.mine : r.foe;
    if (r.dealt || r.taken) { audio.play({ pounce: 'claw', guard: 'heavy', blast: 'boom', ult: 'boom' }[loud]); this.engine.punch(big ? 10 : r.good ? 8 : 5, big ? 34 : 18, big ? 6 : 3); }
    if (r.perfect) this.pops.push({ x: 120, y: 130, text: 'HOÀN HẢO!', col: '#8affc0', life: 50 });
  }

  // ------------------------------------------------------------ vẽ
  /** Chỗ đứng của mỗi con ở nhịp này của cú va chạm. */
  pose(side) {
    const own = side === 'me', kind = own ? this.mine : this.foeMove, dir = own ? 1 : -1, t = this.age;
    if (this.mode !== 'clash') return { dx: 0, dy: 0 };
    const back = Math.min(1, t / 26), go = Math.max(0, Math.min(1, (t - HITAT + 7) / 7)), home = Math.max(0, Math.min(1, (t - HITAT - 12) / 22));
    const lunge = kind === 'pounce' || kind === 'ult' ? 44 : kind === 'blast' ? -6 : 4;
    const reach = (go - home) * (lunge + 12 * back), hurt = this.r && this.r[own ? 'taken' : 'dealt'] && t < HITAT + 24;
    return { dx: dir * (reach - 12 * back * (1 - go)) + (hurt ? (t % 4 < 2 ? 3 : -3) : 0), dy: -dir * reach * 0.7, hurt: hurt && t < HITAT + 9 };
  }
  creature(ctx, side) {
    const { assets, tick } = this.engine, own = side === 'me', at = own ? ME : FOE, p = this.pose(side), f = Math.floor(tick / 20) % 2, { mode, age, duel } = this;
    const name = own ? `divine_${this.beast.id}_${this.beast.form}_${f}` : this.foeName(f), tone = own ? null : this.foeTone, start = own ? 58 : 0, inn = mode === 'intro' ? Math.max(0, Math.min(1, (age - start) / 26)) : 1;
    if (!inn) return;
    const drop = (1 - inn) ** 2 * -190, x = at.x + p.dx, y = at.y + p.dy + drop + Math.sin(tick / 24 + (own ? 0 : 2)) * 1.5, gone = mode === 'done' && duel.over === (own ? 'lose' : 'win') ? Math.min(1, age / 60) : 0;
    ctx.fillStyle = `rgba(0,0,10,${0.4 * inn * (1 - gone)})`; ctx.beginPath(); ctx.ellipse(at.x + p.dx, at.y - 2, 66, 8, 0, 0, 7); ctx.fill();
    if (gone) return gone < 1 && assets.dissolve(ctx, name, x, y, gone, { flip: !own, drift: own ? -1 : 1 });
    const kind = own ? this.mine : this.foeMove, wind = mode === 'clash' && age < HITAT, charge = duel[side].charge >= FULL || (wind && kind === 'ult');
    if (charge) for (const [ox, oy] of [[-2, 0], [2, 0], [0, -2]]) assets.stand(ctx, name, x + ox, y + oy, { flip: !own, mode: own ? this.beast.col : this.info.col, alpha: 0.35 + Math.sin(tick / 5) * 0.2 });
    assets.stand(ctx, name, x, y, { flip: !own, mode: p.hurt ? 'white' : tone });
    if (wind && own && kind === 'guard') { ctx.globalAlpha = 0.3; assets.stand(ctx, name, x, y, { mode: 'blue' }); ctx.globalAlpha = 1; }
  }
  bar(ctx, put, side, x, y) {
    const { duel, shown } = this, d = duel[side], own = side === 'me', name = own ? this.beast.forms[this.beast.form] : this.info.name;
    ctx.fillStyle = ink; ctx.fillRect(x, y, 128, 33); ctx.fillStyle = own ? this.beast.col : this.info.col; ctx.fillRect(x, y, 128, 1); ctx.fillRect(x, y + 32, 128, 1);
    put(name, x + 5, y + 4, { bold: true, color: own ? YELLOW : '#ffb0a0' });
    hpBar(ctx, x + 5, y + 18, 118, 7, Math.max(0, d.hp), d.max, shown[side]);
    ctx.fillStyle = INK; ctx.fillRect(x + 5, y + 26, 118, 4); ctx.fillStyle = d.charge >= FULL && this.engine.tick % 16 < 8 ? '#ffffff' : '#ff8a3a'; ctx.fillRect(x + 6, y + 27, Math.round(116 * d.charge / FULL), 2);
  }
  draw(ctx) {
    if (!this.sky) return;
    const { assets, tick } = this.engine, { mode, age, duel, info, beast } = this;
    const put = (t, x, y, opt) => assets.text(ctx, t, x, y, { shadow: INK, ...opt }), mid = (t, y, opt) => put(t, 120, y, { align: 'center', bold: true, ...opt });
    ctx.drawImage(this.sky, 0, 0);
    this.fx.draw(ctx, true);
    this.creature(ctx, 'foe'); this.creature(ctx, 'me');
    // hai chủ nhân bé xíu đứng dưới chân thú
    if (mode !== 'intro' || age > 60) assets.stand(ctx, `${assets.unitSet({ ...this.hero, fused: 0 }, 'map')}_idle_${Math.floor(tick / 14) % 4}`, 16, 246);
    assets.stand(ctx, `${assets.unitSet(this.boss, 'map')}_idle_${Math.floor(tick / 14) % 4}`, 225, 156, { mode: this.boss.tone || null });
    if (mode === 'clash' && age > HITAT - 9 && age < HITAT + 14) for (const [own, k] of [[true, this.mine], [false, this.foeMove]]) if (k === 'blast' || k === 'ult') this.beam(ctx, own);
    this.fx.draw(ctx, false);
    for (const m of this.motes) { ctx.fillStyle = m.c; ctx.fillRect(Math.round(m.x), Math.round(m.y), 2, 2); }
    if (mode !== 'intro') { this.bar(ctx, put, 'foe', 4, 4); this.bar(ctx, put, 'me', 108, 212); }
    for (const p of this.pops) assets.text(ctx, p.text, Math.max(50, Math.min(190, p.x)), p.y, { align: 'center', bold: true, scale: 2, color: p.col, shadow: 'outline' });
    if (mode === 'intro') this.intro(ctx, mid);
    if (mode === 'clash' && age < HITAT) {   // vòng nhịp khép dần vào vòng đích
      const r = 15 + (1 - age / (HITAT - 3)) * 46, hot = age >= WINDOW[0];
      const ring = (R, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(120, 178, Math.max(1, R), 0, 7); ctx.stroke(); };
      ring(15, INK, 6); ring(15, hot ? '#8affc0' : '#ffffff', 3); if (this.press === null) ring(r, hot ? '#8affc0' : YELLOW, 2);
      if (this.press === null) mid('Z', 172, { color: hot ? '#8affc0' : CREAM });
    }
    if (mode === 'clash' && this.r && age < HITAT + 50) {
      const { r } = this, word = r.who === 'me' ? `${DUEL_MOVES[r.mine].name} THẮNG ${r.foe === 'ult' ? 'TUYỆT KỸ' : DUEL_MOVES[r.foe].name}!` : r.who === 'foe' ? `${DUEL_MOVES[r.foe].name} CỦA NÓ THẮNG ${DUEL_MOVES[r.mine].name}` : r.foe === 'ult' ? 'ĐỠ ĐƯỢC TUYỆT KỸ!' : 'NGANG SỨC!';
      mid(word, 262, { color: r.who === 'me' ? YELLOW : r.who === 'foe' ? '#ff9a8a' : CREAM, shadow: 'outline' });
    }
    if (mode === 'pick') this.menu(ctx, put, mid);
    if (mode === 'done') {
      const win = duel.over === 'win';
      panel(ctx, 10, 252, 220, 62, win ? 'blue' : 'red');
      mid(win ? 'THẦN THÚ THẮNG!' : 'THẦN THÚ KIỆT SỨC', 258, { color: YELLOW });
      wrap(win ? `${this.boss.name} choáng váng, mất lượt kế. ${this.hero.name} đầy nộ!` : `${this.hero.name} bị thương. Thần thú nghỉ hết màn này.`, 34).forEach((l, i) => mid(l, 275 + i * 14, { bold: false, color: CREAM }));
    }
    void beast; void info; void GOLD;
  }
  beam(ctx, own) {
    const k = Math.min(1, (this.age - HITAT + 9) / 9), fade = Math.max(0, 1 - Math.max(0, this.age - HITAT) / 14), [ax, ay, bx, by] = own ? [122, 152, 150, 92] : [118, 86, 84, 180], col = own ? this.beast.col : this.info.col, big = (own ? this.mine : this.foeMove) === 'ult' ? 2 : 1;
    ctx.globalAlpha = fade;
    for (const [w, c] of [[14 * big, col], [8 * big, '#ffffff']]) for (let i = 0; i <= 40 * k; i++) { const t = i / 40, s = w * (0.6 + 0.4 * Math.sin(i * 0.9 + this.age)); ctx.fillStyle = c; ctx.fillRect(Math.round(ax + (bx - ax) * t - s / 2), Math.round(ay + (by - ay) * t - s / 2), Math.round(s), Math.round(s)); }
    ctx.globalAlpha = 1;
  }
  intro(ctx, mid) {
    const { age, info, beast, boss, hero } = this, foe = age < 62;
    if (age < 22) return mid('MẶT ĐẤT RUNG CHUYỂN...', 40, { color: '#ff9a8a', shadow: 'outline' });
    panel(ctx, 4, 262, 232, 54, 'dark');
    mid(foe ? info.name : beast.forms[beast.form], 268, { color: foe ? '#ff9a8a' : YELLOW });
    wrap(foe ? `${boss.name}: "${info.cry}"` : `${hero.name} gọi thần thú ra nghênh chiến!`, 36).slice(0, 2).forEach((l, i) => mid(l, 284 + i * 14, { bold: false, color: CREAM }));
    if (age > 100) this.engine.assets.text(ctx, 'ĐẤU!', 120, 24, { align: 'center', bold: true, scale: 3, color: YELLOW, shadow: 'outline' });
  }
  menu(ctx, put, mid) {
    const { duel, moves, index } = this, danger = duel.tell === 'ult', n = moves.length, w = 240 / n;
    ctx.fillStyle = ink; ctx.fillRect(0, 249, 240, 71);
    mid(TELLS[duel.tell], 255, { color: danger && this.engine.tick % 16 < 8 ? '#ff8a7a' : YELLOW });
    moves.forEach((k, i) => {
      const on = i === index, x = Math.round(i * w) + 1, gift = duel.me.gift === k;
      panel(ctx, x, 276, Math.round(w) - 2, 42, on ? k === 'ult' ? 'red' : 'blue' : 'dark');
      put(DUEL_MOVES[k].name, x + w / 2 - 1, 282, { align: 'center', bold: true, color: on ? YELLOW : CREAM });
      const hint = k === 'ult' ? 'Xuyên hết' : DUEL_MOVES[k].hint;
      put(n > 3 ? hint.replace('Thắng ', '> ') : hint, x + w / 2 - 1, 299, { align: 'center', color: on ? CREAM : DIM });
      if (gift) put('▲', x + 5, 282, { color: GOLD });
    });
  }
}
/** Pha hai màu #rrggbb. */
function mixed(a, b, k) { const v = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), [p, q] = [v(a), v(b)]; return `rgb(${p.map((c, i) => Math.round(c * (1 - k) + q[i] * k))})`; }
