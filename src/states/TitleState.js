import { Menu, INK, YELLOW } from '../core/UI.js';
import { Save } from '../core/Save.js';
import { World } from '../core/World.js';
import { MapState } from './MapState.js';

const PARADE = ['cavalier', 'archer', 'lord', 'mage', 'cleric'];

export class TitleState {
  enter() {
    this.engine.audio.music('title');
    const saved = Save.read();
    const items = [{ label: 'NEW GAME', value: 'new' }];
    if (saved) items.unshift({ label: 'CONTINUE', value: 'continue' });
    this.menu = new Menu(this.engine.assets, items, 70, 214, { width: 100 });
  }
  key(action) {
    const r = this.menu.key(action);
    if (r === 'move') this.engine.audio.play('move');
    if (r === 'ok') this.choose();
  }
  move(x, y) { const i = this.menu.hit(x, y); if (i >= 0) this.menu.index = i; }
  click(x, y) { const i = this.menu.hit(x, y); if (i >= 0) { this.menu.index = i; this.choose(); } }
  choose() {
    this.engine.audio.play('ok');
    const saved = this.menu.value === 'continue' && Save.read();
    this.engine.reset(new MapState(saved ? new World(saved) : World.create(), !saved));
  }
  draw(ctx) {
    const { assets, tick } = this.engine;
    assets.draw(ctx, 'scene_night_0', 0, 0);
    ctx.fillStyle = '#0e1626';
    ctx.fillRect(0, 184, 240, 136);
    for (let i = 0; i < 6; i++) { ctx.fillStyle = `rgba(14,22,38,${i / 6})`; ctx.fillRect(0, 160 + i * 4, 240, 4); }
    assets.text(ctx, 'ẢI SƯƠNG', 120, 44, { align: 'center', bold: true, scale: 4, color: '#ffe9a8', shadow: '#5a2412' });
    assets.text(ctx, 'Chiến thuật theo lượt', 120, 102, { align: 'center', shadow: 'outline' });
    PARADE.forEach((c, i) => assets.stand(ctx, `battle_${c}_idle_0`, 24 + i * 48, 204, {}));
    this.menu.draw(ctx);
    if (tick % 60 < 42) assets.text(ctx, 'Z / ENTER / CLICK', 120, 270, { align: 'center', color: YELLOW, shadow: INK });
    assets.text(ctx, 'v0.3', 236, 304, { align: 'right', color: '#5f6f9c' });
  }
}
