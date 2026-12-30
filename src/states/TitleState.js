import { Menu, INK, YELLOW } from '../core/UI.js';
import { Save } from '../core/Save.js';
import { CHAPTERS, GATES, PARTS } from '../data/maps/index.js';
import { World } from '../core/World.js';
import { ElementState } from './ElementState.js';
import { MapState } from './MapState.js';
import { HelpState } from './HelpState.js';
import { resume } from './WorldState.js';
import { openRealm } from './RealmState.js';
import { TowerState } from './TowerState.js';
import { FilmState } from './FilmState.js';
import { FILMS } from '../data/films.js';

const PARADE = ['cavalier', 'archer', 'lord', 'mage', 'cleric'];

export class TitleState {
  enter() {
    this.engine.audio.music('title');
    this.showMain();
  }
  showMain() {
    const saved = Save.read(), items = [{ label: 'CHƠI MỚI', value: 'new' }, { label: 'CHỌN MÀN', value: 'pick' }, { label: 'CHINH PHẠT THIÊN HẠ', value: 'realm' }, { label: 'THỬ THÁCH', value: 'trial' }, { label: 'CÁCH CHƠI', value: 'help' }];
    if (saved) items.unshift({ label: `TIẾP TỤC (${Object.keys(CHAPTERS).indexOf(saved.chapter) + 1}${saved.hard ? ' KHÓ' : ''})`, value: 'continue' });
    if (Save.readEndings().includes('keep')) items.splice(saved ? 2 : 1, 0, { label: 'VÒNG LẶP 2', value: 'loop' });
    if (this.engine.app) items.push({ label: this.engine.app.label(), value: 'app' });
    this.picking = this.chapter = null;
    this.loop = 0;
    this.menu = new Menu(this.engine.assets, items, 50, 208, { width: 140 });
  }
  /** Chinh Phạt: đi tiếp ván dở hoặc chia lại thiên hạ. */
  showRealm() {
    this.picking = 'realm';
    const { run, wins, best } = this.record = Save.readRealm();
    this.menu = new Menu(this.engine.assets, [...(run ? [{ label: `ĐI TIẾP (MÙA ${run.realm.season})`, value: 'go' }] : []), { label: run ? 'BỎ VÁN CŨ, CHIA LẠI' : 'THIÊN HẠ MỚI', value: 'fresh' }], 50, 220, { width: 140 });
    this.note = wins ? `Thống nhất ${wins} lần, nhanh nhất ${best} mùa` : 'Mỗi ván một bản đồ, bốn nước thù';
  }
  showParts() {
    this.picking = 'part';
    this.menu = new Menu(this.engine.assets, PARTS.map(([name, a, b], i) => ({ label: `${i + 1}. ${name} (${a}-${b})`, value: i })).concat({ label: 'XEM LẠI PHIM', value: 'films' }), 32, 208, { width: 176 });
  }
  /** Rạp phim: đoạn mở đầu luôn xem được, các đoạn khác mở sau khi gặp trong truyện. */
  showFilms() {
    this.picking = 'film';
    const seen = Save.readFilms();
    this.menu = new Menu(this.engine.assets, Object.entries(FILMS).map(([id, f]) => (id === 'opening' || seen.includes(id) ? { label: f.title, value: id } : { label: '? ? ?', value: id, off: true })), 26, 200, { width: 188 });
  }
  showChapters(part) {
    this.picking = 'chapter';
    const [, a, b] = PARTS[part];
    this.menu = new Menu(this.engine.assets, Object.values(CHAPTERS).slice(a - 1, b).map((c, i) => ({ label: `${a + i}. ${c.name}`, value: c.id })), 22, 208, { width: 196 });
  }
  /** Bốn trận ở các thời đại sau, chơi riêng, không đụng ván đang lưu. */
  showGates() {
    this.picking = 'chapter';
    const passed = Save.readGates();
    this.menu = new Menu(this.engine.assets, Object.values(GATES).map(c => ({ label: `${c.title}${passed.includes(c.id) ? ' (XONG)' : ''}`, value: c.id })), 32, 208, { width: 176 });
  }
  showModes(chapter) {
    this.picking = 'mode';
    this.chapter = chapter;
    this.menu = new Menu(this.engine.assets, [{ label: 'THƯỜNG', value: 'normal' }, { label: 'KHÓ', value: 'hard' }], 62, 208, { width: 116 });
  }
  key(action) {
    const r = this.menu.key(action);
    if (r === 'move') this.engine.audio.play('move');
    if (r === 'ok') this.choose();
    if (r === 'cancel' && this.picking) { this.engine.audio.play('cancel'); this.showMain(); }
  }
  move(x, y) { const i = this.menu.hit(x, y); if (i >= 0) this.menu.index = i; }
  click(x, y) { const i = this.menu.hit(x, y); if (i >= 0) { this.menu.index = i; this.key('ok'); } else this.key('cancel'); }
  choose() {
    const { value } = this.menu;
    this.engine.audio.play('ok');
    if (value === 'app') return this.engine.app.open();
    if (value === 'pick') return this.showParts();
    if (value === 'films') return this.showFilms();
    if (this.picking === 'film') return this.engine.open(new FilmState(value)).then(() => this.engine.audio.music('title'));
    if (this.picking === 'part') return this.showChapters(value);
    if (value === 'loop') { this.loop = 1; return this.showModes('chapter1'); }
    if (value === 'realm') return this.showRealm();
    if (this.picking === 'realm') return this.engine.reset(openRealm(value === 'go' ? this.record.run : null));
    if (value === 'trial') { this.picking = 'trial'; this.menu = new Menu(this.engine.assets, [{ label: 'THÁP VÔ TẬN', value: 'tower' }, { label: 'CỔNG THỜI ĐẠI', value: 'gate' }], 50, 220, { width: 140 }); return; }
    if (value === 'gate') return this.showGates();
    if (value === 'tower') return this.engine.reset(new TowerState('door'));
    if (value === 'help') return this.engine.open(new HelpState());
    if (value === 'new') return this.showModes('chapter1');
    if (this.picking === 'chapter') return this.showModes(value);
    if (GATES[this.chapter]) {
      const world = World.create(this.chapter, undefined, { hard: value === 'hard' });
      return this.engine.open(new ElementState(world, { go: () => this.engine.reset(new MapState(world)) }));
    }
    const world = value === 'continue' ? new World(Save.read()) : World.create(this.chapter, undefined, { hard: value === 'hard', loop: this.loop }), go = () => this.engine.reset(resume(world));
    if (value !== 'continue' && this.chapter === 'chapter1') return this.engine.open(new FilmState('opening', { loop: this.loop })).then(go);
    go();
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
    if (this.picking === 'mode') assets.text(ctx, this.loop ? 'Vòng lặp 2: địch hơn 2 cấp, Accor nhớ mọi thứ' : this.menu.value === 'hard' ? 'Địch cao cấp và khỏe hơn' : 'Dành cho lần chơi đầu', 120, 254, { align: 'center', color: '#c8d4f4' });
    if (this.picking === 'realm') assets.text(ctx, this.note, 120, 266, { align: 'center', color: '#c8d4f4' });
    if (tick % 60 < 42 && this.menu.y + this.menu.h < 300) assets.text(ctx, globalThis.document?.documentElement?.classList?.contains('touch') ? 'CHẠM ĐỂ CHỌN' : 'Z / ENTER / BẤM ĐỂ CHỌN', 120, 302, { align: 'center', color: YELLOW, shadow: INK });
    assets.text(ctx, 'v2.14.1', 236, 304, { align: 'right', color: '#5f6f9c' });
  }
}
