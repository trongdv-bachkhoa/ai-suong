// Kinh thành ở trại: nhìn thành lớn dần, bấm vào khu đất để xây hoặc nâng tầng.
import { panel, INK, GOLD, CREAM, YELLOW, DIM } from '../core/UI.js';
import { wrap } from '../core/Assets.js';
import { TOWN, TOWN_IDS, TOWN_COST, TOWN_CAP, TOWN_NAMES } from '../data/town.js';
import { paintTown, PLOTS } from '../core/TownArt.js';

const TOP = 22, ORDER = ['wall', 'arena', 'forge', 'stable', 'school', 'market'], CLOTH = ['#e85a5a', '#5aa8e8', '#ffd060', '#8ad080', '#ffffff', '#c090f0'];
export class TownState {
  constructor(world, save) { Object.assign(this, { world, save, at: 2, word: '', built: null }); }
  enter() { this.paint(); }
  paint() { this.art = paintTown(this.world.chapter.era || 1, this.world.state.town, ORDER[this.at]); }
  get id() { return ORDER[this.at]; }
  get level() { return this.world.state.town?.[this.id] || 0; }
  key(a) {
    const { audio } = this.engine;
    if (a === 'cancel') { audio.play('cancel'); return this.engine.close(this); }
    if (a === 'ok') return this.build();
    const n = this.at, to = { left: [0, 0, 2, 2, 3, 4], right: [1, 1, 3, 4, 5, 5], up: [0, 1, 0, 0, 1, 1], down: [2, 5, 2, 3, 4, 5] }[a]?.[n];
    if (to !== undefined && to !== n) { this.at = to; this.word = ''; audio.play('move'); this.paint(); }
  }
  build() {
    const r = this.world.build(this.id), { audio } = this.engine;
    if (r !== 'ok') { this.word = { poor: 'Kho không đủ vàng.', max: 'Đã xây tới tầng cao nhất.', era: 'Phải sang thời Hiện Đại mới xây được tầng 3.' }[r]; return audio.play('cancel'); }
    this.word = `"${TOWN[this.id].say[this.level - 1]}"`;
    this.built = { tick: this.engine.tick, at: PLOTS[this.id] };
    audio.play('boom'); this.engine.punch(0, 14, 2);
    this.paint(); this.save();
  }
  click(x, y) {
    if (y >= 296) return this.key(x < 120 ? 'ok' : 'cancel');
    const i = ORDER.findIndex(id => { const [a, b] = PLOTS[id]; return Math.abs(x - a) < 30 && y < b + TOP + 6 && y > b + TOP - 48; });
    if (i < 0) return;
    if (i === this.at) return this.build();
    this.at = i; this.word = ''; this.engine.audio.play('move'); this.paint();
  }
  update() { if (this.built && this.engine.tick - this.built.tick === 34) this.engine.audio.play('level'); }
  draw(ctx) {
    if (!this.art) return;
    const { assets, tick } = this.engine, { world, id, level } = this, { state } = world, era = world.chapter.era || 1, info = TOWN[id], total = TOWN_IDS.reduce((n, k) => n + (state.town?.[k] || 0), 0);
    const put = (t, x, y, opt) => assets.text(ctx, t, x, y, { shadow: INK, ...opt });
    ctx.fillStyle = '#0a1230'; ctx.fillRect(0, 0, 240, 320); ctx.drawImage(this.art, 0, TOP);
    for (let i = 0; i < 4 + total * 2; i++) {   // dân đi lại: thành càng lớn càng đông
      const lane = i % 2 ? 139 : 197, dir = i % 4 < 2 ? 1 : -1, x = ((i * 53 + dir * tick * (0.18 + (i % 5) * 0.05)) % 250 + 250) % 250 - 5, y = TOP + lane - (i % 3), hop = Math.floor(tick / 8 + i) % 2;
      ctx.fillStyle = INK; ctx.fillRect(Math.round(x) - 1, y - 7 - hop, 4, 8); ctx.fillStyle = CLOTH[i % 6]; ctx.fillRect(Math.round(x), y - 4 - hop, 2, 4); ctx.fillStyle = '#f0c8a0'; ctx.fillRect(Math.round(x), y - 6 - hop, 2, 2);
    }
    if (state.town?.forge) { const [a, b] = PLOTS.forge; for (let i = 0; i < 4; i++) { const k = (tick / 90 + i / 4) % 1; ctx.fillStyle = `rgba(230,230,240,${0.4 * (1 - k)})`; ctx.fillRect(Math.round(a + 11 + k * 8), Math.round(TOP + b - 32 - k * 26), 3 + k * 4, 3 + k * 3); } }
    const [px, py] = PLOTS[id]; assets.text(ctx, '▼', px, TOP + py - 58 + Math.abs(Math.sin(tick / 12)) * 5, { align: 'center', bold: true, color: YELLOW, shadow: 'outline' });
    if (this.built && tick - this.built.tick < 40) {
      const k = (tick - this.built.tick) / 40, [a, b] = this.built.at;
      for (let i = 0; i < 26; i++) { const t = i * 2.4, r = 8 + k * (20 + i % 5 * 8); ctx.fillStyle = i % 3 ? `rgba(220,200,160,${1 - k})` : `rgba(255,225,74,${1 - k})`; ctx.fillRect(Math.round(a + Math.cos(t) * r), Math.round(TOP + b - 16 + Math.sin(t) * r * 0.7), 4 - k * 2, 4 - k * 2); }
    }
    panel(ctx, 2, 2, 236, 20, 'dark'); put(TOWN_NAMES[era - 1], 10, 6, { bold: true }); put(`${state.gold} G`, 230, 6, { align: 'right', bold: true, color: GOLD });
    panel(ctx, 2, 222, 236, 72, 'dark');
    assets.draw(ctx, info.icon, 9, 227); put(info.name, 30, 228, { bold: true, color: YELLOW });
    for (let i = 0; i < 3; i++) { ctx.fillStyle = INK; ctx.fillRect(178 + i * 17, 230, 15, 9); ctx.fillStyle = i < level ? '#ffd060' : '#33405e'; ctx.fillRect(179 + i * 17, 231, 13, 7); }
    if (this.word) wrap(this.word, 37).slice(0, 3).forEach((l, i) => put(l, 10, 246 + i * 14, { color: YELLOW }));
    else {
      const now = wrap(info.note.split('%n').join(info.v[Math.max(0, level - 1)]), 37);
      now.forEach((l, i) => put(l, 10, 246 + i * 14, { color: level ? '#a8f07a' : CREAM }));
      put(!level ? 'Chưa xây.' : level < 3 ? `Tầng sau: ${info.v[level]}` : 'Tầng cao nhất rồi!', 10, 248 + now.length * 14, { color: level === 3 ? GOLD : DIM });
    }
    const cost = TOWN_COST[level], locked = level >= TOWN_CAP[era - 1], label = level === 3 ? 'ĐÃ XONG' : locked ? 'CHỜ THỜI SAU' : `${level ? 'NÂNG TẦNG' : 'XÂY'} ${cost} G`;
    [[label, !locked && level < 3 && state.gold >= cost], ['QUAY LẠI', true]].forEach(([t, ok], i) => { panel(ctx, 2 + i * 119, 296, 117, 22, i ? 'dark' : 'blue'); put(t, 60 + i * 119, 301, { align: 'center', bold: true, color: ok ? i ? CREAM : YELLOW : DIM }); });
  }
}
