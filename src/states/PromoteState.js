// Cảnh thăng cấp: người cũ hóa bóng sáng, chớp nhanh dần giữa hai hình dạng rồi hiện ra lớp mới.
import { panel, INK, GOLD, CREAM, YELLOW } from '../core/UI.js';
import { STAT, ARMS } from '../data/text.js';
import { Fx } from '../core/Fx.js';
import { classOf, skillOf, titleOf, gainOf, isRisen } from '../core/Unit.js';

const X = 120, FLOOR = 178, CHEST = FLOOR - 42;

// Màu của lần thăng bậc theo thời đại
const LOOKS = {
  2: { palette: 'fire', light: '255,176,96', colors: ['#ffffff', '#ffd08a', '#ff9a4a'] },
  3: { palette: 'fire', light: '255,120,90', colors: ['#ffffff', '#ffb08a', '#ff5a3a'] },
  4: { palette: 'thunder', light: '90,220,255', colors: ['#ffffff', '#8af0ff', '#ff6ac8'] },
  5: { palette: 'dark', light: '200,150,255', colors: ['#ffffff', '#d8a8ff', '#8fe0ff'] },
};

export class PromoteState {
  /** before: bản chép của nhân vật trước khi thăng cấp; after: nhân vật đã thăng cấp. */
  constructor(before, after) {
    Object.assign(this, { before, after, fx: new Fx(), motes: [], white: 0, dim: 0, form: 'old', glow: 0, pose: 'idle_1', rows: 0, done: false });
    Object.assign(this, { palette: 'holy', light: '255,226,140', colors: ['#ffffff', '#ffe89a', '#ffc84a'], backdrop: 'scene_chapel_0', flip: false, music: null, roar: 'level' });
    if (isRisen(after)) Object.assign(this, LOOKS[after.era], { backdrop: `scene_era${after.era}_0` });
    this.warm = [['circle', 'holy'], ['shafts', 'holy'], ['rays', 'holy'], ['star', 'gold']];
  }
  async enter() {
    const { engine } = this, { audio } = engine, set = u => engine.assets.unitSet(u, 'battle');
    this.sets = { old: set(this.before), new: set(this.after) };
    const { playing, want } = audio, music = this.music || playing || want;
    audio.music(null);
    await engine.tween(350, k => { this.dim = k; });
    this.fx.play('circle', this.palette, X, FLOOR, { back: true });
    audio.play('cast');
    await engine.wait(450);
    audio.play('rise');
    this.gather = true;
    await engine.tween(1000, k => { this.glow = k; });
    // Chớp qua lại giữa hai bóng, nhanh dần
    for (let gap = 190, i = 0; gap > 26; gap *= 0.8, i++) {
      this.form = i % 2 ? 'old' : 'new';
      audio.play('move');
      await engine.wait(gap);
    }
    this.form = 'new';
    this.gather = false;
    this.white = 1;
    audio.play('crit');
    engine.punch(8, 34, 5);
    this.fx.play('shafts', this.palette, X, FLOOR);
    this.fx.play('rays', this.palette, X, CHEST);
    for (let i = 0; i < 70; i++) this.mote(X, CHEST, Math.random() * 6.28, 1 + Math.random() * 3.4);
    await engine.tween(620, k => { this.glow = 1 - k; });
    audio.play(this.roar);
    this.name = 0.01;
    await engine.tween(300, k => { this.name = Math.max(0.01, k); });
    // Phô diễn một đòn trong hình dạng mới
    const { battle } = classOf(this.after), seq = battle?.seq || [0, 1, 2, 3, 4];
    for (const i of seq) { this.pose = `atk_${i}`; if (i === seq[2]) audio.play('swing'); await engine.wait(120); }
    this.pose = 'idle_1';
    this.fx.play('star', 'gold', X + 26, CHEST);
    for (let i = 1; i <= 5; i++) { this.rows = i; audio.play('ok'); await engine.wait(150); }
    audio.music(music);
    this.done = true;
  }
  mote(x, y, a, v) { this.motes.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 30 + Math.random() * 30, color: this.colors[this.motes.length % 3] }); }
  key(action) { if (action === 'ok' || action === 'cancel') { if (this.done) this.engine.close(this); else this.engine.rush = 4; } }
  click() { this.key('ok'); }
  still() { this.white *= 0.9; }
  update() {
    if (this.warm.length) Fx.warm([this.warm.shift()]);
    this.fx.update(1);
    if (this.done) this.engine.rush = 1;
    this.white = this.white > 0.02 ? this.white * 0.93 : 0;
    if (this.gather) for (let i = 0; i < 2; i++) {   // hạt sáng hút vào người
      const a = Math.random() * 6.28, r = 70 + Math.random() * 40;
      this.motes.push({ x: X + Math.cos(a) * r, y: CHEST + Math.sin(a) * r, vx: -Math.cos(a) * r / 26, vy: -Math.sin(a) * r / 26, life: 26, color: this.colors[i] });
    }
    for (const m of this.motes) { m.x += m.vx; m.y += m.vy; if (!this.gather) { m.vx *= 0.96; m.vy = m.vy * 0.96 + 0.03; } m.life--; }
    this.motes = this.motes.filter(m => m.life > 0);
  }
  draw(ctx) {
    const { assets, tick } = this.engine, put = (t, x, y, opt) => assets.text(ctx, t, x, y, { bold: true, shadow: INK, ...opt });
    ctx.fillStyle = '#070a1c'; ctx.fillRect(0, 0, 240, 320);
    assets.draw(ctx, this.backdrop, 0, 0, { alpha: 0.55 });
    ctx.fillStyle = 'rgba(6,8,30,.35)'; ctx.fillRect(0, 0, 240, 184);
    for (let i = 0; i < 16; i++) {   // hào quang xoay phía sau
      const a = i / 16 * 6.283 + tick / 160, w = 0.1;
      ctx.fillStyle = `rgba(${this.light},${(0.05 + 0.11 * (this.name ? 1 : this.glow)).toFixed(3)})`;
      ctx.beginPath(); ctx.moveTo(X, CHEST); ctx.lineTo(X + Math.cos(a - w) * 200, CHEST + Math.sin(a - w) * 200); ctx.lineTo(X + Math.cos(a + w) * 200, CHEST + Math.sin(a + w) * 200); ctx.fill();
    }
    ctx.fillStyle = '#070a1c'; ctx.fillRect(0, 186, 240, 134);
    this.fx.draw(ctx, true);
    ctx.fillStyle = 'rgba(4,4,16,.5)'; ctx.fillRect(X - 26, FLOOR - 1, 52, 3); ctx.fillRect(X - 20, FLOOR - 2, 40, 5);
    const name = `${this.sets[this.form]}_${this.pose}`, breath = this.glow ? 0 : Math.sin(tick / 11) > 0.1 ? 1 : 0;
    assets.actor(ctx, name, X, FLOOR, { breath, head: breath, flip: this.flip });
    if (this.glow) assets.actor(ctx, name, X, FLOOR, { flip: this.flip, mode: 'white', alpha: Math.min(1, this.glow * 1.1) });
    this.fx.draw(ctx, false);
    for (const m of this.motes) { ctx.globalAlpha = Math.min(1, m.life / 12); ctx.fillStyle = m.color; ctx.fillRect(Math.round(m.x), Math.round(m.y), 2, 2); }
    ctx.globalAlpha = 1;
    this.caption(ctx, put, tick);
    if (this.done && tick % 40 < 26) put('OK', 120, 304, { align: 'center', color: YELLOW });
    if (this.white) { ctx.fillStyle = `rgba(255,255,255,${this.white.toFixed(2)})`; ctx.fillRect(0, 0, 240, 320); }
    if (this.dim < 1) { ctx.fillStyle = `rgba(5,7,13,${1 - this.dim})`; ctx.fillRect(0, 0, 240, 320); }
  }
  /** Phần chữ dưới sân khấu. */
  caption(ctx, put, tick) {
    put(this.after.name, 120, 192, { align: 'center', color: CREAM });
    if (this.name) {
      const w = Math.round(224 * this.name);
      panel(ctx, 120 - w / 2, 208, w, 28);
      if (this.name === 1) put(titleOf(this.after), 120, 210, { align: 'center', scale: 2, color: tick % 30 < 15 ? YELLOW : '#fff6c8' });
    } else put(titleOf(this.before), 120, 210, { align: 'center', color: '#8fa2d8', bold: false });
    const gain = gainOf(this.after), keys = Object.keys(STAT).filter(k => gain[k]);
    keys.slice(0, this.rows * 2).forEach((k, i) => {
      const x = 14 + (i % 4) * 56, y = 242 + Math.floor(i / 4) * 14;
      put(STAT[k], x, y, { color: GOLD }); put(`+${gain[k]}`, x + 46, y, { align: 'right', color: '#a8f07a' });
    });
    if (this.rows > 4) {
      const fresh = classOf(this.after).weapons.filter(w => !classOf(this.before).weapons.includes(w)).map(w => ARMS[w]);
      if (fresh.length) put(`Dùng thêm: ${fresh.join(', ')}`, 120, 272, { align: 'center' });
      const s = skillOf(this.after);
      if (s) put(`${isRisen(this.after) ? 'Mạnh thêm' : 'Tuyệt chiêu mới'}: ${s.name}`, 120, 287, { align: 'center', color: '#ffb04a' });
    }
  }
}
