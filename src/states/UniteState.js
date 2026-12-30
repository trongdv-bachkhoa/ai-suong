// Phim tổng lực: từng người hiện mặt, cả đội đứng chung một hàng, rồi đòn chung của thời đại giáng xuống. Bấm để tua.
import { panel, INK, YELLOW, CREAM, GOLD } from '../core/UI.js';
import { wrap } from '../core/Assets.js';
import { Fx } from '../core/Fx.js';
import { faceOf } from '../core/Unit.js';

const TOP = 34, H = 184, FLOOR = TOP + 158, LINE = 100, FIRE = 178, BOOM = 292, END = 384;
const FACE_FRAME = 10, SPOTS = [[120, 2], [66, -8], [174, -8], [20, -16], [220, -16], [96, -36], [146, -36]];
const rnd = i => { const s = Math.sin(i * 91.7 + 3.1) * 43758.5; return s - Math.floor(s); };
const ease = k => 1 - (1 - Math.max(0, Math.min(1, k))) ** 3;

export class UniteState {
  /** result: từ unite(); era: thời đại; scene: tên nền; foes: vài quân địch để vẽ. */
  constructor({ art, heroes, hits, total, fell, gold }, { era = 1, scene = 'field' } = {}) {
    Object.assign(this, { art, heroes: heroes.slice(0, 7), hits, total, fell, gold, era, scene: `scene_${scene}_0`, age: 0, fx: new Fx(), motes: [], shake: 0 });
    this.foes = hits.map(h => h.unit).sort((a, b) => (b.titan === 'core') - (a.titan === 'core') || !!b.boss - !!a.boss).filter((u, i, all) => !u.titan || (u.titan === 'core' || !all.some(o => o.titan === 'core')) && all.findIndex(o => o.titan) === i).slice(0, 5);
  }
  enter() {
    const { assets, audio } = this.engine;
    this.sets = new Map([...this.heroes, ...this.foes].map(u => [u, assets.unitSet(u, 'battle')]));
    if (!assets.has(this.scene)) this.scene = 'scene_field_0';
    audio.play('charge');
  }
  update() {
    const age = ++this.age, { audio } = this.engine, { pal } = this.art, n = this.heroes.length;
    if (age === 6) Fx.warm([['burst', pal], ['blast', 'fire']]);
    if (age === 12) Fx.warm([['shafts', pal], ['rays', pal]]);
    if (age < LINE - 12 && age % FACE_FRAME === 2 && age / FACE_FRAME < n) audio.play('swing');
    if (age === LINE) { audio.play('rise'); this.fx.play('circle', pal, 120, FLOOR, { back: true, life: FIRE - LINE }); }
    if (age === LINE + 34) audio.play('charge');
    if (age > LINE && age < FIRE) { const a = Math.random() * 6.28, r = 70 + Math.random() * 60; this.motes.push({ x: 120 + Math.cos(a) * r, y: FLOOR - 50 + Math.sin(a) * r * 0.7, vx: -Math.cos(a) * r / 26, vy: -Math.sin(a) * r * 0.7 / 26, life: 26 }); }
    if (age >= FIRE && age < BOOM) this.strike(age - FIRE);
    if (age === BOOM) {
      audio.play('boom'); this.engine.punch(14, 40, 8); this.motes = [];
      this.fx.play('shafts', pal, 120, FLOOR, { back: true }); this.fx.play('rays', pal, 120, FLOOR - 50, { back: true });
      for (let i = 0; i < 110; i++) { const a = Math.random() * 6.28, v = 1 + Math.random() * 5; this.motes.push({ x: 120, y: FLOOR - 50, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 24 + Math.random() * 40 }); }
    }
    this.shake = Math.max(0, this.shake - 0.35);
    this.fx.update(1);
    for (const m of this.motes) { m.x += m.vx; m.y += m.vy; m.life--; }
    this.motes = this.motes.filter(m => m.life > 0);
    if (age >= END) this.engine.close(this);
  }
  /** Tiếng và khói lửa của đòn; hình chính nằm ở các hàm e1..e5. */
  strike(t) {
    const { audio } = this.engine, { era, art } = this, x = 24 + rnd(t) * 192, y = FLOOR - rnd(t + 50) * 56;
    const every = { 1: 6, 2: 9, 3: 7, 4: 8, 5: 12 }[era], from = { 1: 14, 2: 30, 3: 26, 4: 34, 5: 40 }[era];
    if (t === 2) audio.play({ 1: 'rise', 2: 'charge', 3: 'swing', 4: 'chime', 5: 'void' }[era]);
    if (t < from || t % every) return;
    audio.play(t % (every * 2) ? art.sfx : 'heavy');
    this.shake = 4;
    this.fx.play(era === 1 ? 'burst' : era === 4 ? 'spikes' : 'blast', era === 2 || era === 3 ? t % 2 ? 'fire' : 'dust' : art.pal, x, y, { scale: 0.7 + rnd(t + 9) * 0.5 });
  }
  key(a) { if (a === 'ok' || a === 'cancel') this.age = this.age < LINE - 1 ? LINE - 1 : this.age < BOOM - 1 ? BOOM - 1 : this.age > BOOM + 14 ? END - 1 : this.age; }
  click() { this.key('ok'); }
  draw(ctx) {
    if (!this.sets) return;
    const { age } = this;
    ctx.fillStyle = '#050714'; ctx.fillRect(0, 0, 240, 320);
    if (age < LINE) this.faces(ctx, age); else this.stage(ctx, age);
    const flash = age < LINE ? Math.max(0, (age - LINE + 8) / 8) : age < BOOM ? Math.max(1 - (age - LINE) / 12, (age - BOOM + 10) / 10, 0) : Math.max(0, 1 - (age - BOOM) / 22);
    if (flash > 0) { ctx.fillStyle = `rgba(255,255,255,${Math.min(1, flash).toFixed(2)})`; ctx.fillRect(0, 0, 240, 320); }
  }
  /** Mỗi người một dải chéo lao vào từ hai bên. */
  faces(ctx, age) {
    const { assets } = this.engine, n = this.heroes.length, h = 320 / n;
    this.heroes.forEach((u, i) => {
      const k = ease((age - i * FACE_FRAME) / 11); if (k <= 0) return;
      const left = i % 2 === 0, off = (1 - k) * (left ? -260 : 260), y = i * h, col = ['#1c3f9a', '#7a1f38', '#1d6b57', '#7a5a1a', '#4a2a86', '#1a5a86', '#7a3a1a'][i];
      ctx.save();
      ctx.translate(Math.round(off), 0);
      ctx.beginPath(); ctx.moveTo(-20, y + 7); ctx.lineTo(260, y - 5); ctx.lineTo(260, y + h - 6); ctx.lineTo(-20, y + h + 6); ctx.closePath(); ctx.clip();
      ctx.fillStyle = col; ctx.fillRect(-20, y - 8, 280, h + 16);
      ctx.fillStyle = 'rgba(255,255,255,.16)';
      for (let q = 0; q < 12; q++) ctx.fillRect(((q * 67 + age * (left ? 9 : -9)) % 300 + 300) % 300 - 30, y + rnd(q + i * 13) * h, 40, 1);
      const face = faceOf(u), s = face && assets.manifest.sprites[face];
      if (s) { const z = 90 / (s.fw || s.w), W = 90, x = left ? 6 : 144; assets.draw(ctx, face, x, y + h / 2 - W * 0.42, { scale: z, flip: !left }); }
      assets.text(ctx, u.name, left ? 226 : 14, y + h / 2 - 8, { align: left ? 'right' : 'left', bold: true, scale: 2, color: '#ffffff', shadow: 'outline' });
      ctx.restore();
      ctx.save(); ctx.translate(Math.round(off), 0); ctx.strokeStyle = '#ffe14a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-20, y + h + 6); ctx.lineTo(260, y + h - 6); ctx.stroke(); ctx.restore();
    });
  }
  stage(ctx, age) {
    const { assets, tick } = this.engine, { art, era } = this, t = age - FIRE;
    const put = (s, x, y, o) => assets.text(ctx, s, x, y, { align: 'center', bold: true, shadow: INK, ...o });
    ctx.save();
    ctx.beginPath(); ctx.rect(0, TOP, 240, H); ctx.clip();
    if (this.shake) ctx.translate(Math.round((Math.random() - 0.5) * this.shake * 2), Math.round((Math.random() - 0.5) * this.shake * 2));
    assets.draw(ctx, this.scene, 0, TOP);
    ctx.fillStyle = `rgba(4,6,26,${age < FIRE ? 0.55 : age < BOOM ? 0.38 : 0.25})`; ctx.fillRect(-9, TOP - 9, 260, H + 18);
    this.fx.draw(ctx, true);
    if (age >= FIRE && age < BOOM) {
      this[`back${era}`]?.(ctx, t);
      ctx.save();
      if (!this.foes[0]?.titan) { ctx.translate(120, FLOOR); ctx.scale(0.72, 0.72); ctx.translate(-120, -FLOOR); }   // đứng xa ra cho thấy trọn đòn đánh
      this.foes.forEach((u, i) => {
        const [dx, dy] = [[0, 0], [-78, -4], [78, -4], [-40, -26], [42, -26]][i], hit = t > 30 && (tick + i * 3) % 12 < 3, set = this.sets.get(u);
        const x = 120 + dx + (t > 30 ? Math.round(Math.sin(t * 1.3 + i) * 2) : 0);
        if (this.foes[0]?.titan && i) return;
        assets.actor(ctx, `${set}_${t > 30 && assets.has(`${set}_hurt_0`) ? 'hurt_0' : `idle_${Math.floor(tick / 14) % 2}`}`, x, FLOOR + dy, { flip: u.team === 'enemy' ? false : true, mode: hit ? 'white' : u.tone || null });
      });
      ctx.restore();
      this[`e${era}`](ctx, t);
    } else this.lineup(ctx, age);
    this.fx.draw(ctx, false);
    ctx.fillStyle = art.col;
    this.motes.forEach((m, i) => { ctx.globalAlpha = Math.min(1, m.life / 12); ctx.fillStyle = i % 3 ? art.col : '#ffffff'; ctx.fillRect(Math.round(m.x), Math.round(m.y), 2, 2); });
    ctx.restore();
    ctx.fillStyle = art.col; ctx.fillRect(0, TOP - 1, 240, 1); ctx.fillRect(0, TOP + H, 240, 1);
    put('TỔNG LỰC', 120, 6, { scale: 2, color: tick % 20 < 10 ? YELLOW : '#ffffff', shadow: 'outline' });
    const w = Math.min(118, (age - LINE) * 10);
    panel(ctx, 120 - w, 224, w * 2, 28, 'dark');
    if (w < 118) return;
    put(art.name, 120, art.name.length > 18 ? 231 : 229, { scale: art.name.length > 18 ? 1 : 2, color: tick % 30 < 15 ? YELLOW : art.col });
    if (age < BOOM) return wrap(`"${art.cry}"`, 36).forEach((l, i) => put(l, 120, 260 + i * 14, { bold: false, color: CREAM }));
    put(`Tổng sát lực: ${Math.round(this.total * ease((age - BOOM) / 30))}`, 120, 258, { color: '#ffb04a', scale: 1 });
    put([this.fell ? `Hạ ${this.fell} quân địch` : '', this.gold ? `nhận ${this.gold} vàng` : ''].filter(Boolean).join(', ') || `Trúng ${this.hits.length} quân địch`, 120, 274, { color: GOLD });
    put(art.note, 120, 292, { bold: false, color: '#a8f07a' });
  }
  lineup(ctx, age) {
    const { assets, tick } = this.engine, late = age >= BOOM, t = late ? age - BOOM : age - LINE, order = this.heroes.map((u, i) => [u, SPOTS[i]]).sort((a, b) => a[1][1] - b[1][1]);
    ctx.save(); ctx.translate(120, FLOOR); ctx.scale(0.84, 0.84); ctx.translate(-120, -FLOOR);
    for (const [u, [x, dy]] of order) {
      const i = this.heroes.indexOf(u), k = late ? 1 : ease((t - i * 3) / 16), side = x < 120 ? -1 : 1, set = this.sets.get(u);
      const pose = late ? `idle_${Math.floor(tick / 18 + i) % 2}` : t > 36 ? assets.has(`${set}_raise_0`) ? 'raise_0' : 'atk_0' : 'idle_0', px = x + (1 - k) * side * 150, py = FLOOR + dy + 4;
      ctx.fillStyle = 'rgba(0,0,10,.45)'; ctx.fillRect(px - 16, py - 2, 32, 4);
      assets.actor(ctx, `${set}_${pose}`, px, py, { flip: x > 120 });
      if (!late && t > 40) assets.actor(ctx, `${set}_${pose}`, px, py, { flip: x > 120, mode: this.art.col, alpha: 0.2 + 0.25 * Math.sin(t / 3) + Math.max(0, (t - 60) / 40) });
    }
    ctx.restore();
  }
  // ---- năm kiểu đòn; t là số nhịp từ lúc khai hỏa (0 tới BOOM - FIRE)
  /** Vạn kiếm rơi từ trời, cuối cùng là một thanh khổng lồ. */
  e1(ctx, t) {
    const blade = (x, y, s, c) => {
      ctx.fillStyle = '#2a3a6a'; ctx.fillRect(x - 2 * s, y - 27 * s, 4 * s, 26 * s);
      ctx.fillStyle = c; ctx.fillRect(x - s, y - 26 * s, 2 * s, 25 * s); ctx.fillStyle = '#ffffff'; ctx.fillRect(x - s, y - 26 * s, s, 22 * s);
      ctx.fillStyle = '#c8861a'; ctx.fillRect(x - 5 * s, y - 29 * s, 10 * s, 2 * s); ctx.fillStyle = '#6a3a1a'; ctx.fillRect(x - s, y - 35 * s, 2 * s, 6 * s); ctx.fillStyle = '#ffe14a'; ctx.fillRect(x - s, y - 37 * s, 2 * s, 2 * s);
    };
    for (let i = 0; i < 46; i++) {
      const born = 4 + i * 1.7, k = (t - born) / 12; if (k <= 0) continue;
      const x = Math.round(12 + rnd(i) * 216), end = FLOOR - 40 + rnd(i + 70) * 52, y = k < 1 ? TOP - 20 + (end - TOP + 20) * k : end;
      if (k < 1) { ctx.fillStyle = 'rgba(255,240,170,.4)'; ctx.fillRect(x - 1, y - 74, 2, 44); }
      blade(x, Math.round(y), 1, i % 3 ? '#a8c8f0' : '#ffe58a');
    }
    const k = (t - 84) / 24; if (k > 0) { const y = Math.round(TOP - 40 + (FLOOR - TOP + 56) * Math.min(1, k * k)); ctx.fillStyle = `rgba(255,236,150,${0.5 * Math.min(1, k * 2)})`; ctx.fillRect(86, TOP, 68, H); blade(120, y, 5, '#ffe58a'); }
  }
  /** Hạm đội xếp ngoài khơi, đạn pháo bay cong vào. */
  back2(ctx, t) {
    for (let i = 0; i < 5; i++) {
      const k = ease((t - i * 3) / 20), x = Math.round(24 + i * 48 + (1 - k) * (i % 2 ? 160 : -160)), y = TOP + 62 + (i % 2) * 7;
      ctx.fillStyle = '#1a1020'; ctx.fillRect(x - 17, y, 34, 6); ctx.fillRect(x - 13, y + 6, 26, 3); ctx.fillStyle = '#5a3420'; ctx.fillRect(x - 16, y + 1, 32, 2);
      ctx.fillStyle = '#3a2a30'; for (const m of [-9, 0, 9]) ctx.fillRect(x + m, y - 24, 1, 24);
      ctx.fillStyle = '#f0e2c0'; for (const m of [-9, 0, 9]) { ctx.fillRect(x + m - 3, y - 22, 7, 8); ctx.fillRect(x + m - 4, y - 12, 9, 9); }
      ctx.fillStyle = '#c8283a'; ctx.fillRect(x + 1, y - 28, 6, 4);
      if (t > 20 && (t + i * 5) % 16 < 4) { ctx.fillStyle = '#fff3a8'; ctx.fillRect(x - 6, y + 1, 5, 4); ctx.fillStyle = '#ff9c26'; ctx.fillRect(x + 3, y, 7, 6); }
    }
  }
  e2(ctx, t) {
    for (let i = 0; i < 30; i++) {
      const k = (t - 18 - i * 2.8) / 20; if (k <= 0 || k >= 1) continue;
      const x0 = 24 + (i % 5) * 48, x1 = 26 + rnd(i) * 190, x = x0 + (x1 - x0) * k, y = TOP + 64 + (FLOOR - TOP - 74) * k - Math.sin(k * Math.PI) * 56, r = 2 + k * 5;
      ctx.fillStyle = 'rgba(255,150,60,.45)'; ctx.fillRect(Math.round(x - (x1 - x0) * 0.04 - r / 2), Math.round(y - 5), Math.round(r), Math.round(r));
      ctx.fillStyle = '#0c0c14'; ctx.fillRect(Math.round(x - r), Math.round(y - r / 2), Math.round(r * 2), Math.round(r)); ctx.fillRect(Math.round(x - r / 2), Math.round(y - r), Math.round(r), Math.round(r * 2)); ctx.fillStyle = '#8a94a8'; ctx.fillRect(Math.round(x - r / 2), Math.round(y - r / 2), 2, 2);
    }
  }
  /** Ba đợt máy bay lướt ngang thả bom. */
  e3(ctx, t) {
    const plane = (x, y, s) => {
      ctx.fillStyle = '#141a22'; ctx.fillRect(x - 15 * s, y - s, 30 * s, 5 * s); ctx.fillRect(x - 4 * s, y - 9 * s, 9 * s, 21 * s); ctx.fillRect(x - 17 * s, y - 6 * s, 5 * s, 7 * s);
      ctx.fillStyle = '#6f7c8c'; ctx.fillRect(x - 14 * s, y, 27 * s, 2 * s); ctx.fillStyle = '#4c5866'; ctx.fillRect(x - 3 * s, y - 8 * s, 6 * s, 8 * s); ctx.fillRect(x - 3 * s, y + 4 * s, 6 * s, 7 * s); ctx.fillStyle = '#8fdcff'; ctx.fillRect(x + 8 * s, y - s, 4 * s, 2 * s);
      ctx.fillStyle = '#ff9c26'; ctx.fillRect(x - (20 + (t % 3) * 3) * s, y, 5 * s, 2 * s);
    };
    for (let i = 0; i < 9; i++) {
      const wave = Math.floor(i / 3), x = Math.round(-50 + (t - 4 - wave * 26 - (i % 3) * 5) * 7.2), y = TOP + 26 + (i % 3) * 15 + wave * 3; if (x < -48 || x > 290) continue;
      plane(x, y, i % 3 === 1 ? 2 : 1);
    }
    for (let i = 0; i < 32; i++) {
      const k = (t - 14 - i * 2.6) / 15; if (k <= 0 || k >= 1) continue;
      const x = Math.round(8 + ((i % 11) * 22) + k * 14), y = Math.round(TOP + 40 + (FLOOR - TOP - 44) * k * k);
      ctx.fillStyle = '#141a22'; ctx.fillRect(x - 2, y - 5, 5, 10); ctx.fillStyle = '#c8283a'; ctx.fillRect(x - 1, y + 2, 3, 3); ctx.fillStyle = '#8a94a8'; ctx.fillRect(x - 3, y - 7, 7, 2);
    }
  }
  /** Khóa mục tiêu rồi cột sáng vệ tinh quét ngang. */
  back4(ctx, t) { ctx.strokeStyle = 'rgba(80,230,255,.35)'; ctx.lineWidth = 1; for (let i = 0; i < 9; i++) { const y = TOP + 96 + i * i * 1.4; ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(240, y + 0.5); ctx.stroke(); } void t; }
  e4(ctx, t) {
    const sat = Math.round(TOP + 16 - 40 * (1 - ease(t / 18)));
    if (t < 40) for (let i = 0; i < Math.min(5, this.foes.length || 1); i++) {   // khung khóa mục tiêu
      const x = 120 + [0, -58, 58, -30, 32][i], y = FLOOR - 34 - [0, 4, 4, 22, 22][i], r = Math.round(18 + 40 * (1 - ease((t - i * 4) / 16)));
      ctx.fillStyle = t % 8 < 4 ? '#ff4a6a' : '#ffd0da';
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ctx.fillRect(x + sx * r - (sx > 0 ? 7 : 0), y + sy * r, 8, 2); ctx.fillRect(x + sx * r, y + sy * r - (sy > 0 ? 7 : 0), 2, 8); }
    }
    if (t > 34) {
      const k = (t - 34) / 80, x = 120 + Math.sin(k * 9) * 78, w = 9 + 16 * ease((t - 34) / 14) + (t % 4) + (t > 92 ? (t - 92) * 5 : 0);
      for (const [q, c] of [[1.9, 'rgba(70,120,255,.35)'], [1.3, 'rgba(110,220,255,.6)'], [0.6, '#ffffff']]) { ctx.beginPath(); ctx.fillStyle = c; ctx.moveTo(120 - 3, sat + 8); ctx.lineTo(120 + 3, sat + 8); ctx.lineTo(x + w * q, FLOOR + 14); ctx.lineTo(x - w * q, FLOOR + 14); ctx.fill(); }
      ctx.fillStyle = '#ffffff'; for (let i = 0; i < 10; i++) ctx.fillRect(Math.round(x + (rnd(i + t) - 0.5) * 90), Math.round(FLOOR + 8 - rnd(i * 3 + t) * 34), 2, 3);
    }
    ctx.fillStyle = '#0c1024'; ctx.fillRect(74, sat - 6, 92, 12); ctx.fillStyle = '#2f5ac8'; for (let i = 0; i < 4; i++) { ctx.fillRect(76 + i * 8, sat - 4, 7, 8); ctx.fillRect(133 + i * 8, sat - 4, 7, 8); }
    ctx.fillStyle = '#c8d4f4'; ctx.fillRect(110, sat - 9, 20, 16); ctx.fillStyle = '#5a6890'; ctx.fillRect(114, sat - 5, 12, 8); ctx.fillStyle = '#50e6ff'; ctx.fillRect(117, sat + 4, 6, 6);
  }
  /** Bảy ngôi sao tụ lại thành thiên hà rồi nuốt tất cả. */
  back5(ctx, t) {
    ctx.fillStyle = 'rgba(8,2,26,.6)'; ctx.fillRect(-9, TOP - 9, 260, H + 18);
    for (let i = 0; i < 60; i++) { ctx.fillStyle = rnd(i + 5) > 0.7 ? '#ffe6a0' : '#c8b8ff'; if ((t + i * 7) % 40 > 5) ctx.fillRect(Math.round(rnd(i) * 240), Math.round(TOP + rnd(i + 200) * H), 1, 1); }
    const k = ease((t - 24) / 50), cx = 120, cy = TOP + 82; if (k <= 0) return;
    for (let i = 0; i < 520; i++) {
      const arm = i % 3, d = (i / 520) ** 0.7 * 128 * k, a = d / 26 + arm * 2.094 - t / 11 + (rnd(i) - 0.5) * 0.7;
      ctx.fillStyle = d < 24 ? '#ffffff' : ['#d0a0ff', '#8fdcff', '#ff9ad0'][arm]; ctx.globalAlpha = 0.9 - d / 200;
      ctx.fillRect(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d * 0.55), d < 60 ? 2 : 1, d < 60 ? 2 : 1);
    }
    ctx.globalAlpha = 1;
  }
  e5(ctx, t) {
    const n = this.heroes.length, cy = TOP + 82;
    for (let i = 0; i < n; i++) {   // mỗi tướng một ngôi sao
      const k = ease((t - i * 3) / 34), a = i / n * 6.283 + t / 13, r = 130 - 104 * k, x = Math.round(120 + Math.cos(a) * r), y = Math.round(cy + Math.sin(a) * r * 0.55), s = 3 + (t + i) % 6 / 3;
      ctx.fillStyle = 'rgba(255,240,180,.35)'; ctx.fillRect(x - 6, y - 6, 13, 13); ctx.fillStyle = '#fff3a8'; ctx.fillRect(x - s * 2.4, y, s * 4.8, 1); ctx.fillRect(x, y - s * 2.4, 1, s * 4.8); ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 2, y - 2, 5, 5);
    }
    for (let i = 0; i < 26; i++) {   // sao băng trút xuống
      const k = (t - 38 - i * 2.4) / 13; if (k <= 0 || k >= 1) continue;
      const x = 120 + (rnd(i) - 0.5) * 210 * k, y = cy + (FLOOR - cy) * k;
      ctx.strokeStyle = i % 2 ? '#d0a0ff' : '#fff3a8'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(Math.round(x), Math.round(y)); ctx.lineTo(Math.round(120 + (x - 120) * 0.75), Math.round(cy + (y - cy) * 0.75)); ctx.stroke();
    }
    if (t > 90) { const r = (t - 90) * 7; ctx.fillStyle = `rgba(230,210,255,${Math.min(0.8, (t - 90) / 26)})`; ctx.beginPath(); ctx.ellipse(120, cy, r, r * 0.6, 0, 0, 7); ctx.fill(); }
  }
}
