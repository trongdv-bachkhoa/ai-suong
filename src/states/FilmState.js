// Rạp chiếu: từng cảnh của data/films.js, có lia máy, nhân vật đi lại, hiệu ứng trời đất và lời dẫn chạy chữ.
import { INK, CREAM, GOLD, YELLOW } from '../core/UI.js';
import { wrap } from '../core/Assets.js';
import { FILMS, shotsOf } from '../data/films.js';
import { Save } from '../core/Save.js';

const TOP = 34, W = 240, H = 184, ZOOM = 1.16, FADE = 22, PACE = 1.7, HOLD = 170;
const rnd = i => Math.abs(Math.sin(i * 127.1 + 3.7) * 4375.85) % 1;
const ease = k => { const t = Math.max(0, Math.min(1, k)); return t * t * (3 - 2 * t); };

export class FilmState {
  constructor(id, { story, loop } = {}) {
    this.id = id; this.film = FILMS[id]; this.loop = !!loop;
    this.shots = shotsOf(id, story);
    this.at = 0; this.age = 0; this.leaving = 0;
  }
  async enter() {
    const { assets, audio } = this.engine;
    audio.music(this.film.music);
    for (const e of new Set(this.shots.map(s => s.era || 1))) await assets.loadEra(e);
    if (this.film.titan) await assets.loadTitan(this.film.titan);
    this.ready = true;
    this.start();
  }
  start() {
    const { engine, shot } = this, { assets, audio } = engine;
    this.age = this.leaving = 0;
    const say = (this.loop && shot.loop) || shot.text || '';
    this.lines = wrap(say, 36);
    this.length = [...this.lines.join('')].length;
    if (shot.sfx) audio.play(shot.sfx);
    if (shot.music) audio.music(shot.music);
    if (shot.shake) engine.punch(0, shot.shake, 3);
    if (!shot.bg) { this.plate = null; return; }
    const s = assets.manifest.sprites[`scene_${shot.bg}_0`], cv = this.plate = document.createElement('canvas'), g = cv.getContext('2d');
    cv.width = Math.round(W * ZOOM); cv.height = Math.round(H * ZOOM);   // phóng sẵn một lần để lia máy không bị răng cưa
    g.drawImage(assets.source(s), s.x, s.y, s.w, s.h, 0, 0, cv.width, cv.height);
    if (shot.light) { g.fillStyle = shot.light; g.fillRect(0, 0, cv.width, cv.height); }
  }
  get shot() { return this.shots[this.at]; }
  get typed() { return Math.max(0, Math.floor((this.age - FADE) / PACE)); }
  get told() { return this.typed >= this.length; }
  update() {
    if (!this.ready) return;
    this.age++;
    if (this.leaving) { if (++this.leaving > FADE) this.next(); return; }
    if (this.age > FADE + this.length * PACE + (this.shot.card ? 130 : HOLD)) this.leaving = 1;
  }
  next() { if (++this.at >= this.shots.length) this.end(); else this.start(); }
  end() { if (this.over) return; this.over = true; this.at = Math.min(this.at, this.shots.length - 1); Save.seeFilm(this.id); this.engine.close(this); }
  tap() {
    if (!this.ready || this.leaving) return;
    if (!this.told) { this.age = FADE + Math.ceil(this.length * PACE); return; }
    this.engine.audio.play('move');
    this.leaving = 1;
  }
  key(action) { if (action === 'ok') this.tap(); if (action === 'cancel') this.end(); }
  click(x, y) { if (x > 160 && (y > 290 || y < TOP)) this.end(); else this.tap(); }

  draw(ctx) {
    ctx.fillStyle = '#05060c'; ctx.fillRect(0, 0, 240, 320);
    if (!this.ready) return;
    const { assets, tick } = this.engine, { shot, age } = this;
    const dark = this.leaving ? this.leaving / FADE : 1 - Math.min(1, age / FADE);
    if (shot.card) this.card(ctx, shot);
    else {
      ctx.save();
      ctx.beginPath(); ctx.rect(0, TOP, W, H); ctx.clip();
      const [px, py] = shot.pan || [0, 0], k = ease(age / 420) - 0.5, mx = (this.plate.width - W) / 2, my = (this.plate.height - H) / 2;
      const ox = Math.round(px * k), oy = Math.round(py * k);
      ctx.drawImage(this.plate, Math.round(-mx) + ox, TOP + Math.round(-my) + oy);
      const fx = shot.fx || [], back = f => ['stars', 'wander', 'ray', 'fire', 'shard', 'meteor'].includes(f);
      fx.filter(back).forEach(f => this.weather(ctx, f));
      (shot.cast || []).forEach((c, i) => this.player(ctx, c, i, ox, oy));
      fx.filter(f => !back(f)).forEach(f => this.weather(ctx, f));
      ctx.restore();
      ctx.fillStyle = '#5a4a2a'; ctx.fillRect(0, TOP - 1, W, 1); ctx.fillRect(0, TOP + H, W, 1);
      let left = this.typed;
      this.lines.forEach((l, i) => {
        const n = [...l].length;
        if (left > 0) assets.text(ctx, [...l].slice(0, left).join(''), 12, 230 + i * 16, { color: CREAM, shadow: INK });
        left -= n;
      });
    }
    if (dark > 0) { ctx.fillStyle = `rgba(5,6,12,${dark})`; ctx.fillRect(0, TOP - 1, W, H + 80); }
    if (!shot.card) assets.text(ctx, this.film.title, 12, 12, { bold: true, color: GOLD, shadow: INK });
    if (this.told && !this.leaving && tick % 60 < 42) assets.text(ctx, 'Z / BẤM: TIẾP', 12, 302, { color: YELLOW, shadow: INK });
    assets.text(ctx, '[BỎ QUA]', 230, 302, { align: 'right', color: '#8fa4d8', shadow: INK });
  }
  card(ctx, { card, sub }) {
    const { assets } = this.engine, k = Math.min(1, this.age / 10), y = 130 - Math.round((1 - k) * 14), w = Math.round(200 * ease(this.age / 50));
    ctx.fillStyle = '#5a4a2a'; ctx.fillRect(120 - w / 2, 126 - 12, w, 1); ctx.fillRect(120 - w / 2, 190, w, 1);
    assets.text(ctx, card, 120, y, { align: 'center', bold: true, scale: 3, color: '#ffe9a8', shadow: '#5a2412' });
    if (this.age > 40) assets.text(ctx, sub, 120, 202, { align: 'center', color: CREAM, shadow: INK });
  }
  player(ctx, c, i, ox, oy) {
    const { assets } = this.engine, t = Math.max(0, this.age - (c.lag || 0));
    const far = c.to === undefined ? 0 : c.to - c.x, span = Math.max(60, Math.abs(far) * (c.run ? 1.1 : 1.7)), k = Math.min(1, t / span), moving = far && k < 1 && t > 0;
    const set = `battle_${c.who}`, pick = (...names) => names.map(n => `${set}_${n}`).find(n => assets.has(n));
    const beat = Math.floor((this.age + i * 9) / 26), name = c.pose ? pick(c.pose, 'idle_0') : moving && c.run ? pick('run_0', 'idle_0') : pick(`idle_${beat % 4}`, `idle_${beat % 2}`, 'idle_0');
    let alpha = 1;
    if (c.in) alpha *= Math.min(1, t / c.in);
    if (c.out) alpha *= Math.max(0, Math.min(1, (c.out - t) / 60));
    if (alpha <= 0) return;
    const hop = moving ? Math.round(Math.abs(Math.sin(t / (c.run ? 5 : 8))) * (c.run ? 4 : 2)) : 0;
    const x = c.x + far * (c.run ? k : ease(k)) + ox * 1.4, y = TOP + c.y + oy - hop;
    ctx.fillStyle = `rgba(0,0,0,${0.3 * alpha})`; ctx.beginPath(); ctx.ellipse(Math.round(x), TOP + c.y + oy - 1, 20, 3, 0, 0, 7); ctx.fill();
    assets.stand(ctx, name, x, y, { flip: c.flip, mode: c.mode || null, alpha });
  }
  weather(ctx, spec) {
    const [kind, tone] = spec.split('#'), { age } = this, B = TOP + H, dot = (x, y, w, h = w) => ctx.fillRect(Math.round(x), Math.round(y), w, h);
    const col = tone ? `#${tone}` : '#fff';
    if (kind === 'ember') for (let i = 0; i < 26; i++) { const p = (rnd(i) + age / (240 + rnd(i + 9) * 200)) % 1; ctx.globalAlpha = Math.sin(p * Math.PI) * 0.9; ctx.fillStyle = i % 4 ? col : '#fff'; dot(rnd(i + 40) * W + Math.sin(age / 30 + i) * 8, B - p * H * 0.9, 1 + i % 2); }
    if (kind === 'fire') {
      const g = ctx.createLinearGradient(0, B - 90, 0, B); g.addColorStop(0, 'rgba(255,90,20,0)'); g.addColorStop(1, `rgba(255,110,30,${0.5 + Math.sin(age / 9) * 0.08})`); ctx.fillStyle = g; ctx.fillRect(0, B - 90, W, 90);
      for (let i = 0; i < 90; i++) {   // từng đốm lửa bốc lên, nhỏ dần và đổi màu
        const p = (rnd(i) + age / (46 + rnd(i + 4) * 40)) % 1, base = (Math.floor(i / 10) * 29 + rnd(i + 11) * 16) % 250, w = Math.max(1, Math.round((1 - p) * (5 + rnd(i + 2) * 5)));
        ctx.globalAlpha = 0.9 - p * 0.6; ctx.fillStyle = p < 0.25 ? '#ffe9a0' : p < 0.55 ? '#ffa030' : '#d8401c';
        dot(base + Math.sin(p * 5 + i + age / 20) * 4 * p - w / 2, B - 34 - p * (26 + rnd(i + 6) * 34), w, w + 1);
      }
    }
    if (kind === 'fog' || kind === 'fogout') {
      const fade = kind === 'fog' ? 0.8 : Math.max(0, 1 - age / 300), drift = kind === 'fogout' ? age * 0.5 : 0;
      for (let i = 0; i < 16; i++) { const y = TOP + 24 + rnd(i) * 160, x = ((rnd(i + 30) * 360 + age * (0.15 + rnd(i + 7) * 0.35) + drift) % 380) - 70, r = 40 + rnd(i + 3) * 34, g = ctx.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, `rgba(196,208,224,${0.34 * fade})`); g.addColorStop(1, 'rgba(196,208,224,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
    }
    if (kind === 'snow') { ctx.fillStyle = '#eef4ff'; for (let i = 0; i < 46; i++) { ctx.globalAlpha = 0.5 + rnd(i) * 0.5; dot((rnd(i) * 260 + Math.sin(age / 40 + i) * 10 + age * 0.2) % 250 - 5, TOP + (rnd(i + 50) * H + age * (0.35 + rnd(i + 8) * 0.4)) % H, 1 + i % 2); } }
    if (kind === 'rain') { ctx.fillStyle = '#a8bce0'; for (let i = 0; i < 60; i++) { ctx.globalAlpha = 0.45; dot((rnd(i) * 260 - age * 0.8 % 260 + 260) % 260, TOP + (rnd(i + 50) * H + age * 5) % H, 1, 6); } }
    if (kind === 'dust') { ctx.fillStyle = '#ffe9b0'; for (let i = 0; i < 22; i++) { ctx.globalAlpha = 0.25 + Math.sin(age / 30 + i) * 0.2; dot(rnd(i) * W + Math.sin(age / 70 + i) * 14, TOP + (rnd(i + 20) * H + age * 0.12) % H, 1); } }
    if (kind === 'stars') for (let i = 0; i < 44; i++) { ctx.globalAlpha = 0.35 + Math.abs(Math.sin(age / 28 + i * 1.7)) * 0.65; ctx.fillStyle = i % 5 ? '#dfe8ff' : '#ffe9a8'; dot(rnd(i) * W, TOP + rnd(i + 60) * H * 0.42, 1 + (i % 7 === 0)); }
    if (kind === 'wander') {   // ngôi sao biết đi
      const k = ease(age / 420), x = 40 + k * 130, y = TOP + 52 - Math.sin(k * 2.6) * 26, r = 3 + Math.round(Math.abs(Math.sin(age / 14)) * 4);
      for (let i = 1; i < 14; i++) { const q = Math.max(0, k - i * 0.012); ctx.globalAlpha = 0.5 * (1 - i / 14); ctx.fillStyle = '#c09aff'; dot(40 + q * 130, TOP + 52 - Math.sin(q * 2.6) * 26, 2); }
      ctx.globalAlpha = 1; ctx.fillStyle = '#e0c8ff'; dot(x - r, y, r * 2 + 1, 1); dot(x, y - r, 1, r * 2 + 1); ctx.fillStyle = '#fff'; dot(x - 1, y - 1, 3);
    }
    if (kind === 'meteor') for (let i = 0; i < 18; i++) { const p = (rnd(i) + age / 130) % 1, x = 330 * rnd(i + 5) + 40 - p * 130, y = TOP - 10 + p * (H - 30); for (let j = 0; j < 12; j++) { ctx.globalAlpha = (1 - j / 12) * 0.9; ctx.fillStyle = j < 2 ? '#fff' : i % 2 ? '#c070ff' : '#ff9a60'; dot(x + j * 2, y - j * 2.6, j < 4 ? 2 : 1); } }
    if (kind === 'ray') for (let i = 0; i < 5; i++) { ctx.globalAlpha = 0.1 + Math.abs(Math.sin(age / 60 + i)) * 0.1; ctx.fillStyle = '#fff2c0'; ctx.beginPath(); const x = 20 + i * 52 + Math.sin(age / 90 + i) * 6; ctx.moveTo(x, TOP); ctx.lineTo(x + 14, TOP); ctx.lineTo(x - 26, B); ctx.lineTo(x - 60, B); ctx.fill(); }
    if (kind === 'glow') { const g = ctx.createRadialGradient(120, TOP + 130, 4, 120, TOP + 130, 90); g.addColorStop(0, `rgba(220,190,255,${0.3 + Math.sin(age / 16) * 0.12})`); g.addColorStop(1, 'rgba(220,190,255,0)'); ctx.fillStyle = g; ctx.fillRect(0, TOP, W, H); }
    if (kind === 'shard' || kind === 'shardlie') {
      const fall = kind === 'shard', p = fall ? (age % 260) / 260 : 1, x = fall ? 200 - p * 150 : 112, y = fall ? TOP - 10 + p * (H + 20) : TOP + 158 + Math.sin(age / 20) * 3;
      if (fall) for (let j = 1; j < 26; j++) { ctx.globalAlpha = (1 - j / 26) * 0.8; ctx.fillStyle = j % 3 ? '#b070ff' : '#fff'; dot(x + j * 2.4, y - j * 3.2, j < 9 ? 3 : 2); }
      ctx.globalAlpha = 1;
      for (let j = -5; j <= 5; j++) { const w = 6 - Math.abs(j); ctx.fillStyle = j < 0 ? '#f0dcff' : '#a860f0'; dot(x - w / 2, y + j, w); }
    }
    if (kind === 'eyes' && age > 110 && age < 400) { ctx.globalAlpha = Math.min(1, (age - 110) / 30, (400 - age) / 30); ctx.fillStyle = '#c090ff'; dot(114, TOP + 104, 4, 2); dot(122, TOP + 104, 4, 2); }
    ctx.globalAlpha = 1;
  }
}
