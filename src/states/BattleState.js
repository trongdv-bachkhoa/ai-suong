// Giao tranh 1v1. Kết quả đã được Combat.js tính xong; state này chỉ diễn lại theo nhật ký.
import { fullSet } from '../data/gear.js';
import { BONDS } from '../data/bonds.js';
import { RUNES } from '../data/forge.js';
import { drawArm } from './ItemCard.js';
import { STAT } from '../data/text.js';
import { panel, mix, hpBar, glyph, INK, GOLD, CREAM, YELLOW } from '../core/UI.js';
import { Fx, PALETTES } from '../core/Fx.js';
import { PETS, stageOf } from '../data/pets.js';
import { relicOf } from '../data/relics.js';
import { beastOf } from '../data/divine.js';
import { fuseOf } from '../data/fusions.js';
import { damageText } from '../core/Combat.js';
import { ELEMENTS } from '../data/elements.js';
import { Stage } from '../show/Stage.js';
import { ULT } from '../show/late.js';
import { LATE_SKILLS } from '../data/skills.js';
import { ART_FX } from '../data/arts.js';
import { SECTS } from '../data/sects.js';
import { faceOf, isPromoted, isRisen, classOf, equippedItem, attackWeapon, STAT_KEYS } from '../core/Unit.js';

const FLOOR = 192;                 // chân nhân vật
const HOME = { left: 60, right: 180 };
const petX = f => f.home - f.dir * 36;   // chỗ pet đứng, sau lưng chủ
const CHEST = FLOOR - 42;          // tầm ngực, nơi đòn đánh chạm vào
// Vệt vũ khí cận chiến theo loại: tên hiệu ứng, lệch so với đối thủ (về phía người đánh), độ cao, tiếng
const SWINGS = {
  SWORD: { fx: ['slash', 'upslash'], back: 34, y: CHEST, sound: 'slice' },
  LANCE: { fx: ['thrust'], back: 0, y: CHEST, sound: 'thrust' },
  AXE: { fx: ['cleave'], back: 34, y: FLOOR - 46, sound: 'cleave' },
  CLAW: { fx: ['claw'], back: 4, y: CHEST, sound: 'claw' },
};
// Hiệu ứng cần dựng trước theo phép
const SPELLS = {
  fire: ['circle', 'comet', 'burst', 'ground', 'blast'],
  thunder: ['circle', 'zap'],
  ice: ['circle', 'comet', 'spikes', 'burst'],
  wind: ['circle', 'comet', 'vortex', 'slash'],
  dark: ['circle', 'orb', 'vortex', 'spikes'],
  holy: ['circle', 'shafts', 'rays'],
  heal: ['circle', 'halo', 'halo2'],
};
// Màu hạt theo hiệu ứng vũ khí
const COLORS = {
  slash: ['#ffffff', '#ffe89a', '#ffb84a'],
  fire: ['#ffe14a', '#ff9a2a', '#ff4a1a'],
  thunder: ['#ffffff', '#9ae0ff', '#ffe86a'],
  dark: ['#d08aff', '#7a2ad0', '#2a0a4a'],
  ice: ['#ffffff', '#a8e4ff', '#5ab0f0'],
  wind: ['#ffffff', '#a8f0c0', '#4ac090'],
  holy: ['#ffffff', '#fff3b0', '#ffd84a'],
  heal: ['#ffffff', '#a8f07a', '#4ad08a'],
};
// Vệt sáng của hệ chồng lên đòn thường: [hiệu ứng, bảng màu, sát đất?]
const ACCENT = {
  frost: [['burst', 'ice'], ['spikes', 'ice', true]], thunder: [['zap', 'thunder']], shadow: [['spikes', 'dark', true]],
  demon: [['spikes', 'blood', true]], holy: [['rays', 'holy']], summon: [['halo2', 'heal', true]],
};
const READY = 'idle_1';            // thế thủ, vũ khí đã cầm trên tay
// Ánh sáng của cảnh phủ lên nhân vật để không bị rời khỏi nền
const LIGHT = { forest: '#eff7e8', swamp: '#dce9e2', dungeon: '#f6e8d2', lava: '#ffe2cc', throne: '#f9ede2' };
const DEFAULT_ANIM = { seq: [0, 1, 2, 3, 4], impact: 3 };

const OWN = { accor: 'SWORD', dean: 'BOW', lucas: 'LANCE', rina: 'SWORD', boren: 'AXE' };
/** Chiêu thường riêng của tướng ứng với món đang cầm: số thứ tự trong ACT, null thì diễn theo loại vũ khí. */
export function actOf(hero, era, weapon, distance) {
  if (hero === 'sisa') return era === 3 ? 3 : null;   // các thời khác chiêu thường của Sisa là phép chữa, xem playHeal
  if (era > 1) return era;
  if (hero === 'silke') return { fire: 0, thunder: 1 }[weapon.fx] ?? null;   // cầu lửa hay cầu sét tùy sách
  return weapon.type !== OWN[hero] || weapon.fx !== 'slash' && weapon.type !== 'BOW' || (hero !== 'dean' && !era && distance > 1) ? null : era;
}

export class BattleState {
  constructor(data) {
    Object.assign(this, data);
    this.k = 0;            // độ mở màn
    this.fx = new Fx();
    this.particles = [];
    this.rings = [];
    this.bolts = [];
    this.ghosts = [];
    this.white = 0;        // chớp trắng (số nhịp)
    this.dark = 0;         // độ tối nền mong muốn
    this.dim = 0;          // độ tối nền hiện tại
    this.focus = 0;        // vệt tập trung quanh mục tiêu khi chí mạng
    this.rain = [];        // tên rơi trong tuyệt chiêu
    this.combo = null;     // bộ đếm nhát đánh { n, dmg, born, x }
    this.zoom = this.beam = this.cut = this.shot = null;
    this.pops = [];
    this.message = null;
    this.expPanel = null;
    this.levelPanel = null;
    // Quân ta luôn đứng bên trái.
    const aLeft = this.a.team === 'player' || this.d.team !== 'player';
    const f = (u, side, left, hp) => ({
      u, side, left, dir: left ? 1 : -1, home: left ? HOME.left : HOME.right, x: left ? HOME.left : HOME.right,
      hp, trailHp: hp, frame: 'idle_0', flash: 0, dy: 0, lean: 0, leanTo: 0, squash: 1, old: null, glow: null, set2: fullSet(u)?.col, fly: classOf(u).move === 'fly', fade: 0, gone: false, trail: false, ghost: null, weapon: this.weaponOf(u, side), set: null,
    });
    const start = this.kind === 'heal' ? { a: this.a.hp, d: this.result.before } : this.log.start;
    this.fighters = { a: f(this.a, 'a', aLeft, start.a), d: f(this.d, 'd', !aLeft, start.d) };
    this.solo = this.kind === 'heal' && this.a === this.d;   // tự chữa cho mình: một người đứng giữa sân
    if (this.solo) { const me = this.fighters.a; me.home = me.x = 120; me.hp = me.trailHp = start.d; this.fighters = { a: me }; }
    for (const f of Object.values(this.fighters)) f.demon = f.u.demon && !this.log?.demon;
    this.pending = this.needed();
  }
  /** Hoạt cảnh riêng của tướng ta cho đòn này, null nếu diễn kiểu chung. */
  showOf(s, f) {
    const { u } = f, hero = u.defId;
    if (u.team !== 'player' || !ULT[hero] || this.kind === 'heal') return null;
    const era = u.era || (isPromoted(u) ? 1 : 0);
    if (s.skill?.relic) return { kind: 'relic', hero, era, relic: relicOf(u) };
    if (s.skill?.sect || s.skill?.fuse) return null;   // chiêu môn phái và chiêu hợp thể diễn bằng playSkill với màu riêng
    if (u.ride && !s.skill) return { kind: 'act', hero, era, stance: `RIDE_${hero}` };
    if (LATE_SKILLS[hero]) return s.skill && isRisen(u) && !fuseOf(u) ? { kind: 'ult', hero, era } : null;   // ba tướng Phần 2: tuyệt chiêu riêng mở khi thăng bậc
    if (fuseOf(u) && !s.skill) { const act = actOf(hero, u.era, f.weapon, this.distance); return u.era > 1 && act !== null ? { kind: 'act', hero, era } : null; }   // không cưỡi ngựa, vung bằng dáng hợp thể
    if (s.skill?.combo && !s.skill.combo.own) return { kind: 'combo', hero, era, ...s.skill.combo };
    if (s.skill) return { kind: 'ult', hero, era };
    if (hero === 'accor' && ['AXE', 'LANCE'].includes(f.weapon.type)) return { kind: 'act', hero, era, stance: f.weapon.type };
    const act = actOf(hero, era, f.weapon, this.distance);
    return act === null ? null : { kind: 'act', hero, era: act };
  }
  /** Vũ khí lúc bắt đầu trận (có thể đã gãy khi diễn lại). */
  weaponOf(u, side) {
    if (this.kind === 'heal') return side === 'a' ? this.result.staff : equippedItem(u);
    return this.log.forecast[side]?.weapon || attackWeapon(u);
  }
  /** Các hiệu ứng trận này sẽ dùng; update() dựng dần mỗi nhịp một cái trong lúc mở màn. */
  needed() {
    const list = [['star', 'gold']];
    for (const f of Object.values(this.fighters)) {
      const w = f.weapon;
      if (!w || (this.kind === 'heal' && f.side === 'd')) continue;
      if (w.type === 'BREATH') list.push(['breath', 'fire'], ['burst', 'fire'], ['ground', 'fire']);
      else if (SPELLS[w.fx]) for (const name of SPELLS[w.fx]) list.push([name, w.fx]);
      else for (const name of SWINGS[w.type]?.fx || ['thrust']) list.push([name, this.edge(f)]);
      if (w.type === 'AXE') list.push(['quake', 'dust']);
      for (const [name, pal] of ACCENT[f.u.element] || []) list.push([name, pal]);
    }
    if (this.log?.strikes[0]?.skill) list.push(['cross', 'gold'], ['blast', 'fire'], ['quake', 'dust'], ['rays', 'holy']);
    if (this.log?.duo) { const [pal, marks] = BONDS[this.log.duo.id].fx; list.push(...marks.map(n => [n, pal]), ['cross', pal], ['circle', pal]); }
    const art = this.log?.art && (this.log.art.fx || ART_FX[this.log.art.sect]);
    if (art) list.push(['circle', art[0]], ...art[1].map(n => [n, art[0]]));
    if (this.log?.strikes.some(s => s.crit)) list.push(['cross', 'gold']);
    if (this.log?.strikes.some(s => s.hit && !s.dmg)) list.push(['guard', 'steel']);
    return list;
  }
  /** Màu vệt vũ khí: quân ta xanh thép, đã thăng cấp thì vàng, địch đỏ. */
  edge(f) { return f.u.team === 'enemy' ? 'blood' : isPromoted(f.u) ? 'gold' : 'steel'; }
  key(action) { if (action === 'ok' || action === 'cancel') this.engine.rush = 4; }
  click() { this.engine.rush = 4; }
  move() {}

  async enter() {
    const { engine } = this, both = Object.values(this.fighters);
    const { playing, want } = engine.audio, before = playing || want;
    if (this.kind !== 'heal') engine.audio.music(both.some(f => f.u.fury && this.log.fury !== f.side) ? 'fury' : this.a.boss || this.d.boss ? 'boss' : 'battle');
    for (const f of both) f.flare = 1;   // thần thú hiện ra cùng chủ
    for (const f of both) f.set = engine.assets.unitSet(this.log?.fury === f.side ? { ...f.u, fury: false } : f.u, 'battle');   // biến hình diễn sau trận
    await engine.tween(280, k => {   // hai bên trượt vào sân
      this.k = Math.min(1, k * 1.6);
      for (const f of both) f.x = f.home - f.dir * 110 * (1 - k) ** 2;
    });
    for (const f of both) { this.pose(f, READY); f.squash = 0.93; }
    await engine.wait(170);
    this.stage = new Stage(engine, ctx => this.backdrop(ctx, engine.assets));
    if (this.kind === 'heal') await this.playHeal();
    else for (const s of this.log.strikes) { await this.playStrike(s); await this.aftereffect(s); }
    if (this.log?.duo) await this.duoStrike(this.log.duo);
    if (this.log?.pet) await this.petStrike(this.log.pet);
    if (this.log?.demon) await this.possess(this.fighters.a);
    if (this.gold && both.some(f => f.hp <= 0)) { engine.audio.play('coin'); await this.say(`Nhận ${this.gold} G`, 650); }
    for (const e of (this.log || this.result).exp) await this.playExp(e);
    await engine.wait(120);
    await engine.tween(160, k => { this.k = 1 - k; });
    engine.rush = engine.slow = 1;
    engine.audio.music(before);
    engine.close(this);
  }
  async say(text, ms = 900) {
    this.message = text;
    await this.engine.wait(ms);
    this.message = null;
  }
  pose(f, name) {
    const next = this.engine.assets.has(`${f.set}_${name}`) ? name : 'idle_0';
    if (next === f.frame) return;
    f.old = { frame: f.frame, life: 6 };   // khung cũ mờ dần để hai tư thế nối vào nhau
    f.frame = next;
  }

  // ------------------------------------------------------------ một đòn đánh
  async playStrike(s) {
    const show = this.showOf(s, this.fighters[s.side]), mark = this.fighters[s.side === 'a' ? 'd' : 'a'];
    if (s.ward) this.petCall(mark, 'turtle');
    if (s.reborn) { this.saved = mark; this.stone = s.reborn === 'gear'; }
    if (s.riposte) { this.pop(this.fighters[s.side], 'PHẢN KÍCH!', '#8fd8ff', 1, -14); this.engine.audio.play('chime'); }
    if (show) return this.playShow(s, show);
    if (s.skill) return this.playSkill(s);
    const { engine } = this, me = this.fighters[s.side], foe = this.fighters[s.side === 'a' ? 'd' : 'a'];
    const { seq, impact } = classOf(me.u).battle || DEFAULT_ANIM, w = me.weapon;
    const ranged = this.distance > 1 || w.type === 'BOW' || w.fx !== 'slash', from = me.home;
    const near = foe.home - me.dir * 64, magic = w.fx !== 'slash', breath = w.type === 'BREATH';
    let circle = null;
    this.pose(me, `atk_${seq[0]}`);
    if (s.crit) await this.cutIn(me);
    me.ghost = s.crit ? 'gold' : me.left ? 'blue' : 'red';

    if (ranged) {
      if (magic && !breath) circle = this.fx.play('circle', w.fx, me.x, FLOOR, { back: true });
      engine.audio.play(w.fx !== 'slash' ? 'cast' : 'swing');
      for (let i = 0; i < impact; i++) {
        this.pose(me, `atk_${seq[i]}`);
        if (magic) { this.gather(me, w.fx); me.glow = COLORS[w.fx][1]; }
        me.leanTo = -2 - i;
        await engine.wait(95);
      }
      // Khung tung chiêu của pháp sư có sẵn ngọn lửa trong hình nên chỉ dùng cho phép lửa
      if (classOf(me.u).sprite !== 'mage' || w.fx === 'fire') this.pose(me, `atk_${seq[impact]}`);
      me.leanTo = w.type === 'BOW' ? -5 : 5;   // cung giật lùi, phép thì đẩy tới
      me.glow = null;
      if (w.type === 'BOW') engine.audio.play('bow');
      await this.projectile(me, foe, w);
      this.fx.stop(circle, 14);
    } else {
      // Lấy đà lùi một nhịp rồi lao vút tới, để lại bóng mờ
      me.leanTo = -7;
      me.squash = 0.94;
      await engine.tween(110, k => { me.x = from - me.dir * 7 * k; });
      me.leanTo = 10;
      this.dust(me, 6);
      engine.audio.play('swing');
      me.trail = true;
      await engine.tween(150, k => {
        me.x = from - me.dir * 7 + (near - from + me.dir * 7) * k * k;
        this.pose(me, `atk_${seq[Math.min(impact - 1, Math.floor(k * impact))]}`);
      });
      me.trail = false;
      me.leanTo = 4;
      me.squash = 0.92;
      this.pose(me, `atk_${seq[impact]}`);
      this.swing(me, foe, w);
      await engine.wait(30);
    }

    if (s.hit) { this.runeHit(foe, s, w); await this.impact(me, foe, s, w); }
    else {
      engine.audio.play('miss');
      this.pop(foe, 'TRƯỢT', CREAM, 1);
      this.dark = 0;
      foe.leanTo = 0;
      foe.ghost = 'white';
      foe.trail = true;
      await engine.tween(300, k => { foe.x = foe.home - foe.dir * 26 * Math.sin(k * Math.PI); if (k > 0.5) foe.trail = false; });
      foe.x = foe.home;
    }
    if (s.drain) await this.drink(me, s.drain);
    if (s.broke) { engine.audio.play('break'); await this.say(`${s.broke} đã gãy!`, 900); }

    this.pose(me, seq[impact + 1] !== undefined ? `atk_${seq[impact + 1]}` : READY);
    me.leanTo = me.x !== from ? -5 : 0;
    const x0 = me.x;
    if (x0 !== from) await engine.tween(150, k => { me.x = x0 + (from - x0) * (1 - (1 - k) ** 2); });
    else await engine.wait(60);
    me.leanTo = 0;
    this.pose(me, READY);
    await engine.wait(80);
  }

  /** Diễn hoạt cảnh trong src/show; máu tụt theo từng nhát, tổng đúng bằng s.dmg. */
  async playShow(s, show) {
    const { engine } = this, me = this.fighters[s.side], foe = this.fighters[s.side === 'a' ? 'd' : 'a'], ult = show.kind !== 'act';
    if (ult || s.crit) { engine.audio.play(ult ? 'charge' : 'swing'); await this.cutIn(me, s.skill?.name); this.white = 0; }
    this.combo = { n: 0, dmg: 0, born: 0, x: me.left ? 34 : 206 };
    const start = foe.hp;
    let shown = false;
    await this.stage.play(show, { heroSet: me.set, ride: me.u.ride ? beastOf(me.u) : null, foeSet: foe.set, foeTone: foe.u.tone, total: s.dmg, miss: !s.hit, heavy: !!foe.u.boss, onHit: (n, big) => {
      if (!s.hit) { engine.audio.play('miss'); return this.pop(foe, 'TRƯỢT', CREAM, 1); }
      if (!s.dmg) { if (!shown) this.pop(foe, 'KHÔNG HỀ HẤN', '#b8d4ff', 1); shown = true; return; }
      const dmg = this.combo.dmg + n, last = dmg >= s.dmg;
      this.combo = { ...this.combo, n: this.combo.n + 1, dmg, born: engine.tick, last };
      foe.hp = Math.max(last ? s.hp : Math.max(1, s.hp), start - dmg);
      if (last && !shown) { shown = true; if (!ult) this.runeHit(foe, s, me.weapon); this.pop(foe, `-${s.dmg}`, s.crit || ult ? '#ff9a3a' : YELLOW, 3); if (s.crit) this.pop(foe, 'BẠO KÍCH!', '#ffe14a', 1, -32); }
    } });
    foe.hp = s.hp;
    foe.x = foe.home; me.x = me.home; me.turn = 1;
    this.pose(me, READY);
    this.pose(foe, READY);
    if (s.hp <= 0) await this.fallen(me, foe);
    this.combo = null;
    if (s.drain) await this.drink(me, s.drain);
    if (s.broke) { engine.audio.play('break'); await this.say(`${s.broke} đã gãy!`, 900); }
    await engine.wait(80);
  }
  /** Đòn đánh đôi: bạn thân lao vào từ ngoài sân, hai người chém chéo nhau qua mục tiêu. */
  async duoStrike({ id, mate, dmg, hp }) {
    const { engine, fx } = this, me = this.fighters.a, foe = this.fighters.d, { name, col, fx: [pal, marks] } = BONDS[id], out = me.home - me.dir * 120, near = foe.home - me.dir * 40, past = foe.home + me.dir * 34;
    const { seq, impact } = classOf(mate).battle || DEFAULT_ANIM, own = classOf(me.u).battle || DEFAULT_ANIM;
    const pal2 = this.partner = { ...me, u: mate, x: out, set: engine.assets.unitSet(mate, 'battle'), weapon: attackWeapon(mate), frame: READY, old: null, glow: col, ghost: col, trail: true, petAt: null, demon: false, ice: false };
    const run = async (f, x1, ms) => { const x0 = f.x; await engine.tween(ms, k => { f.x = x0 + (x1 - x0) * k; }); };
    engine.audio.play('charge');
    await engine.wait(120);
    await run(pal2, me.home - me.dir * 26, 220);
    pal2.trail = false;
    await this.cutIn(me, name, col, 860, pal2);
    this.dark = 0.55; me.glow = col; me.ghost = pal2.ghost = col; me.trail = pal2.trail = true;
    fx.play('circle', pal, foe.x, FLOOR, { back: true, life: 40 });
    // Người bạn chém xuyên qua, rồi chủ nối nhát thứ hai
    const cut = (f, i, s, hit) => {
      this.pose(f, `atk_${s[hit]}`);
      fx.play(marks[i], pal, foe.x, ['quake', 'shafts', 'halo', 'spikes'].includes(marks[i]) ? FLOOR + 2 : CHEST, { dir: me.dir });
      engine.audio.play(i ? 'boom' : 'slice');
      engine.punch(i ? 7 : 4, 12, 3);
      this.sparks(foe.x, CHEST, i ? 30 : 16, ['#ffffff', col, col], me.dir, 1.3);
      foe.flash = 1; foe.leanTo = foe.lean = -9;
      if (engine.assets.has(`${foe.set}_hurt_0`)) this.pose(foe, 'hurt_0');
    };
    const half = Math.floor(dmg / 2), start = foe.hp;
    this.pose(pal2, `atk_${seq[0]}`);
    await run(pal2, near, 170);
    cut(pal2, 0, seq, impact); this.pop(foe, `-${half}`, col, 2, -22); foe.hp = Math.max(hp, start - half);
    await run(pal2, past, 130);
    foe.flash = 0;
    this.pose(me, `atk_${own.seq[0]}`);
    await run(me, near, 150);
    cut(me, 1, own.seq, own.impact); this.pop(foe, `-${dmg - half}`, col, 3); foe.hp = hp;
    fx.play('cross', pal, foe.x, CHEST, { at: 2 });
    this.rings.push({ x: foe.x, y: CHEST, r: 8, life: 18, color: col, big: true });
    this.white = 5;
    await engine.tween(300, k => { foe.flash = k < 0.3 ? 1 : 0; foe.x = foe.home + me.dir * 11 * Math.sin(k * Math.PI); });
    foe.x = foe.home; foe.leanTo = 0; foe.flash = 0; this.dark = 0;
    if (hp <= 0) await this.fallen(me, foe); else this.pose(foe, READY);
    me.trail = false; me.glow = null; pal2.turn = -1;
    this.pose(me, READY); this.pose(pal2, READY);
    await Promise.all([run(me, me.home, 230), run(pal2, out, 330)]);
    this.partner = null; me.ghost = null;
    await engine.wait(80);
  }
  /** Linh trong vũ khí nổ thêm một nhịp ngay chỗ trúng. */
  runeHit(foe, s, w) {
    const r = s.dmg && RUNES[w?.rune];
    if (!r) return;
    this.fx.play(...r.fx, foe.x, r.fx[0] === 'spikes' ? FLOOR + 2 : CHEST, { delay: 5 });
    this.engine.audio.play(r.sfx);
    this.sparks(foe.x, CHEST, 14, ['#ffffff', r.col, r.col], -foe.dir, 1.2);
    if (!this.runes?.has(foe)) (this.runes = this.runes || new Set()).add(foe), this.pop(foe, r.name, r.col, 1, -44);
  }
  /** Pet kêu một tiếng: chữ nổi, tiếng động và hiệu ứng ngay chỗ chủ. */
  petCall(f, id) {
    const { pop, col, sfx, fx: [name, pal] } = PETS[id];
    this.engine.audio.play(sfx);
    this.pop(f, pop, col, 1, -14);
    this.fx.play(name, pal, f.x, CHEST, { at: 1 });
    f.hop = 14;
  }
  /** Pet lao sang đánh một đòn rồi chạy về. */
  async petStrike({ side, id, dmg, hp, drain }) {
    const { engine } = this, me = this.fighters[side], foe = this.fighters[side === 'a' ? 'd' : 'a'], { col } = PETS[id], reach = foe.home - me.dir * 40 - petX(me);
    const move = (from, to, ms, high) => engine.tween(ms, k => { me.petAt = { x: from + (to - from) * k, y: -Math.sin(k * Math.PI) * high }; });
    engine.audio.play('step');
    await engine.wait(90);
    me.petHit = true;
    await move(0, reach, 230, 26);
    this.petCall(foe, id);
    me.hop = 0; foe.hop = 0;
    foe.flash = 1; foe.lean = foe.leanTo = -9;
    engine.punch(hp <= 0 ? 8 : 5, 12, 3);
    this.sparks(foe.x, FLOOR - 40, 22, ['#ffffff', col, col], me.dir, 1);
    this.pop(foe, `-${dmg}`, col, 2);
    if (engine.assets.has(`${foe.set}_hurt_0`)) this.pose(foe, 'hurt_0');
    foe.hp = hp;
    await engine.tween(230, k => { foe.flash = k < 0.4 ? 1 : 0; foe.x = foe.home + me.dir * 9 * Math.sin(k * Math.PI); });
    foe.x = foe.home; foe.leanTo = 0; foe.flash = 0;
    me.petHit = false;
    if (hp <= 0) await this.fallen(me, foe); else this.pose(foe, READY);
    await move(reach, 0, 240, 18);
    me.petAt = null;
    if (drain) await this.drink(me, drain);
    await engine.wait(80);
  }
  /** Thần thú như linh ảnh sau lưng chủ; bừng sáng khi chủ bạo kích hoặc tung chiêu (f.flare). */
  drawBeast(ctx, assets, f, tick) {
    const b = beastOf(f.u);
    if (!b || f.u.fused || f.u.ride || f.gone || f.fade) return;
    f.flare = Math.max(0, (f.flare || 0) - 0.012);
    const name = `divine_${b.id}_${b.form}_${Math.floor(tick / 22) % 2}`, x = f.home - f.dir * 26 + (f.x - f.home) * 0.25, y = FLOOR - 32 + Math.round(Math.sin(tick / 26) * 2) - Math.round(f.flare * 8), opt = { flip: !f.left };
    assets.stand(ctx, name, x, y, { ...opt, alpha: Math.min(1, 0.62 + f.flare * 0.7) });
    if (f.flare > 0) assets.stand(ctx, name, x, y, { ...opt, mode: b.col, alpha: f.flare * 0.35 });
  }
  /** Thần khí lơ lửng chếch trên vai chủ; lúc tung chiêu của nó thì món đồ nằm trong hoạt cảnh. */
  drawRelic(ctx, assets, f, tick) {
    const r = relicOf(f.u);
    if (!r || f.gone || f.fade) return;
    const x = Math.round(f.x - f.dir * 38), y = FLOOR - 96 + Math.round(Math.sin(tick / 20 + 1) * 3), name = `relicmid_${r.id}_${r.form}`, beat = 0.5 + 0.5 * Math.sin(tick / 14);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 2, x, y, 34);
    g.addColorStop(0, r.col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = 0.16 + 0.16 * beat + (f.flare || 0) * 0.3; ctx.fillStyle = g; ctx.fillRect(x - 34, y - 34, 68, 68);
    ctx.restore();
    assets.draw(ctx, name, x - 30, y - 38, { alpha: f.u.cool && !this.log?.art?.relic ? 0.6 : 1 });
  }
  drawPet(ctx, assets, f, tick) {
    const { pet } = f.u;
    if (!pet || f.gone || f.fade || f.u.team !== 'player' || f.u.guest) return;
    if (f.hop > 0) f.hop -= 0.5;
    const at = f.petAt || { x: 0, y: f.hop > 0 ? -Math.abs(Math.sin(f.hop / 14 * Math.PI)) * 14 : 0 }, x = petX(f) + at.x + f.x - f.home, back = f.petAt && !f.petHit;
    ctx.fillStyle = 'rgba(6,8,20,.35)'; ctx.fillRect(Math.round(x) - 13, FLOOR + 3, 26, 4); ctx.fillRect(Math.round(x) - 10, FLOOR + 2, 20, 6);
    const light = LIGHT[this.groundD.scene];
    assets.stand(ctx, `pet_${pet.id}_${stageOf(pet)}_${f.petHit ? 'atk_0' : `idle_${Math.floor(tick / 18) % 2}`}`, x, FLOOR + 6 + at.y, { flip: f.left === !!back, mode: light ? `light${light}` : null });
  }
  /** Dấu ấn của hệ sau mỗi đòn: chậm, đóng băng, trả giá bằng máu. */
  async aftereffect(s) {
    if (this.saved) {   // phượng hoàng kéo chủ khỏi cửa tử
      if (this.stone) { this.pop(this.saved, 'GIÁP ĐÁ ĐỠ!', '#ffcf6a', 1, -14); this.engine.audio.play('clang'); this.fx.play('guard', 'gold', this.saved.x, CHEST, { dir: this.saved.dir }); } else this.petCall(this.saved, 'phoenix');
      this.white = 5; this.saved = null;
      await this.engine.wait(500);
    }
    const { engine, fx } = this, me = this.fighters[s.side], foe = this.fighters[s.side === 'a' ? 'd' : 'a'];
    if (s.cost) { me.hp = s.cost; this.pop(me, '-2', '#ff5a4a', 1); }
    if (s.frost === 'ice' || (s.frost && !foe.cold)) {
      foe.cold = true;
      engine.audio.play('crackle');
      fx.play('spikes', 'ice', foe.x, FLOOR + 2, { at: 1 });
      this.pop(foe, s.frost === 'ice' ? 'ĐÓNG BĂNG!' : 'BỊ CHẬM', '#a8e4ff', 1, -14);
      if (s.frost === 'ice') { foe.ice = true; await engine.wait(420); }
    }
  }
  /** Tung tuyệt chiêu hệ Ác Ma xong thì hóa quỷ. */
  async possess(me) {
    const { engine } = this;
    if (me.hp <= 0) return;
    engine.audio.play('roar');
    this.dark = 0.6;
    me.demon = true;
    this.fx.play('spikes', 'blood', me.x, FLOOR + 2, { at: 1 });
    this.rings.push({ x: me.x, y: CHEST, r: 6, life: 14, color: '#ff2a3a', big: true });
    engine.punch(4, 24, 3);
    await this.say('HÓA QUỶ TRONG 3 LƯỢT!', 1100);
    this.dark = 0;
  }

  /** Vệt vũ khí cận chiến; đánh nhiều lần thì đổi chiều chém. */
  swing(me, foe, w) {
    const s = SWINGS[w.type] || SWINGS.SWORD, turn = me.swings = (me.swings ?? -1) + 1;
    this.engine.audio.play(s.sound);
    this.fx.play(s.fx[turn % s.fx.length], this.edge(me), foe.home - me.dir * s.back, s.y, { dir: me.dir, at: 1 });
    // Người đã thăng cấp có thêm một vệt vọng theo sau
    if (isPromoted(me.u)) this.fx.play(s.fx[(turn + 1) % s.fx.length], 'steel', foe.home - me.dir * (s.back - 8), s.y, { dir: me.dir, delay: 5 });
  }

  // ------------------------------------------------------------ tuyệt chiêu
  /** Diễn chuỗi nhát đánh rồi dứt điểm; tổng sát thương đúng bằng s.dmg đã tính. */
  async playSkill(s) {
    const { engine, fx } = this, me = this.fighters[s.side], foe = this.fighters[s.side === 'a' ? 'd' : 'a'];
    const { style, hits, name } = s.skill, w = me.weapon, start = foe.hp, chain = hits - 1;
    const { seq, impact } = classOf(me.u).battle || DEFAULT_ANIM;
    this.pose(me, `atk_${seq[0]}`);
    engine.audio.play('charge');
    const { sect, foe: drill } = s.skill, own = sect ? SECTS[sect].col : s.skill.col, [pal, marks] = s.skill.fx || ART_FX[sect] || [SPELLS[w.fx] ? w.fx : 'holy', []], tones = own ? PALETTES[pal].slice(1, 4) : COLORS[w.fx];
    const mark = (i, delay = 0) => { const n = marks[i % marks.length]; if (n) fx.play(n, pal, foe.x, ['quake', 'ground', 'spikes', 'shafts', 'halo', 'circle'].includes(n) ? FLOOR + 2 : CHEST, { dir: i % 2 ? -me.dir : me.dir, at: 1, delay }); };
    await this.cutIn(me, name, own || null, drill ? 380 : s.skill.uses > 1 ? 480 : 720);
    this.dark = 0.6;
    this.focusSide = s.side;
    this.focus = 40;
    me.glow = own || '#ffd84a';
    this.fx.play('circle', pal, me.x, FLOOR, { back: true, life: 50 });
    for (let i = 0; i < (drill ? 2 : 5); i++) { this.gather(me, SPELLS[pal] ? pal : SPELLS[w.fx] ? w.fx : 'holy'); await engine.wait(70); }
    me.ghost = 'gold';
    this.combo = { n: 0, dmg: 0, born: 0, x: me.left ? 34 : 206 };
    for (let i = 0; i < chain; i++) {
      await this.skillStep(me, foe, w, style, i, seq, impact);
      // Phần cuối dành cho nhát dứt điểm
      const share = Math.floor(s.dmg * 0.6 * (i + 1) / chain) - this.combo.dmg;
      this.combo = { ...this.combo, n: i + 1, dmg: this.combo.dmg + share, born: engine.tick };
      foe.hp = Math.max(1, start - this.combo.dmg);
      foe.flash = 1; foe.lean = -8 - (i % 2) * 5;
      foe.x = foe.home + me.dir * (3 + (i % 3) * 3);
      engine.audio.play(i % 2 ? 'hit' : 'slice');
      this.sparks(foe.x, CHEST + (i % 3 - 1) * 12, 9, tones, me.dir * (i % 2 ? -1 : 1), 1.1);
      if (own) mark(i);
      engine.punch(2, 6, 2);
      await engine.wait(34);
      foe.flash = 0;
    }
    await this.skillEnd(me, foe, w, style, seq, impact);
    this.combo = { ...this.combo, n: hits, dmg: s.dmg, born: engine.tick, last: true };
    fx.play('cross', 'gold', foe.x, CHEST, { dir: me.dir, at: 2 });
    if (w.fx === 'slash') fx.play('rays', 'holy', foe.x, CHEST, { at: 1 });
    if (own) { marks.forEach((_, i) => mark(i, i * 5)); this.sparks(foe.x, CHEST, 30, tones, me.dir, 1.4); this.rings.push({ x: foe.x, y: CHEST, r: 8, life: 18, color: own, big: true }); }
    me.trail = false;
    me.turn = 1;
    await this.impact(me, foe, { ...s, crit: true, title: name }, w);
    me.glow = null;
    this.pose(me, READY);
    if (s.drain) await this.drink(me, s.drain);
    const x0 = me.x;
    if (x0 !== me.home) await engine.tween(190, k => { me.x = x0 + (me.home - x0) * (1 - (1 - k) ** 2); });
    me.leanTo = 0;
    if (s.broke) { engine.audio.play('break'); await this.say(`${s.broke} đã gãy!`, 900); }
    await engine.wait(160);
    this.combo = null;
  }
  /** Hút máu: lên tới `hp`. */
  async drink(me, hp) {
    const { engine, fx } = this;
    if (hp <= me.hp) return;
    engine.audio.play('heal');
    this.pop(me, `+${hp - me.hp}`, '#a8f07a', 2);
    me.hp = hp;
    fx.play('halo', 'heal', me.x, FLOOR, { back: true });
    fx.play('halo2', 'heal', me.x, FLOOR);
    await engine.wait(320);
  }
  async skillStep(me, foe, w, style, i, seq, impact) {
    const { engine, fx } = this, x = foe.home, spot = () => [x + (Math.random() - 0.5) * 34, CHEST + (Math.random() - 0.5) * 40];
    if (style === 'flurry') {   // lướt qua lại hai bên, mỗi lượt một nhát
      const side = i % 2 ? -1 : 1, from = me.x, to = x + me.dir * side * 46;
      me.trail = true;
      this.pose(me, `atk_${seq[impact - 1]}`);
      await engine.tween(i ? 52 : 110, k => { me.x = from + (to - from) * k; me.dy = -14 * Math.sin(k * Math.PI) * (i % 3); });
      me.dy = 0;
      this.pose(me, `atk_${seq[impact]}`);
      fx.play(i % 2 ? 'upslash' : 'slash', i % 3 === 2 ? 'gold' : this.edge(me), x - me.dir * side * 30, CHEST + (i % 3 - 1) * 8, { dir: me.dir * side, at: 1 });
      me.turn = -side;          // quay mặt lại phía mục tiêu
    } else if (style === 'charge') {   // phi xuyên qua, vòng lại từ mép màn hình
      const a = me.home - me.dir * 110, b = x + me.dir * 120;
      me.trail = true;
      this.pose(me, `atk_${seq[impact]}`);
      if (!i) { const from = me.x; await engine.tween(120, k => { me.x = from + (a - from) * k * k; }); }
      this.dust(me, 8);
      engine.audio.play('thrust');
      await engine.tween(150, k => { me.x = a + (x - a) * k; });
      fx.play('thrust', this.edge(me), x, CHEST + (i % 3 - 1) * 9, { dir: me.dir, at: 1 });
      engine.tween(110, k => { me.x = x + (b - x) * k; });
    } else if (style === 'smash') {   // nhảy lên bổ xuống, đất nứt
      const near = x - me.dir * 52, from = me.x;
      me.trail = true;
      this.pose(me, `atk_${seq[impact - 1]}`);
      await engine.tween(i ? 150 : 210, k => { me.x = from + (near - from) * k; me.dy = -46 * Math.sin(k * Math.PI); });
      me.dy = 0; me.squash = 0.84;
      this.pose(me, `atk_${seq[impact]}`);
      engine.audio.play('heavy');
      fx.play('cleave', this.edge(me), x - me.dir * 34, FLOOR - 46, { dir: me.dir, at: 2 });
      fx.play('quake', 'dust', x, FLOOR, { back: true, at: 1 });
      this.debris(x);
    } else if (style === 'rain') {
      this.pose(me, `atk_${seq[impact]}`);
      me.lean = -7;
      engine.audio.play('bow');
      for (let j = 0; j < 3; j++) this.rain.push({ x: x + (Math.random() - 0.5) * 70, life: 14 + j * 3, dir: me.dir });
      await engine.wait(i ? 58 : 190);
      const [sx, sy] = spot();
      fx.play('star', 'gold', sx, sy, { at: 2 });
    } else {   // spell
      this.pose(me, `atk_${seq[impact - 1]}`);
      const [sx, sy] = spot();
      await engine.wait(70);
      if (w.fx === 'thunder') { this.bolt(sx, i % 2 ? 1 : 2); engine.audio.play('crackle'); this.white = 2; }
      else if (w.fx === 'fire') { fx.play('burst', 'fire', sx, sy, { at: 2 }); this.embers(sx, 8); }
      else if (w.fx === 'dark') fx.play(i % 2 ? 'spikes' : 'vortex', 'dark', i % 2 ? sx : x, i % 2 ? FLOOR + 2 : CHEST, { at: i % 2 ? 2 : 7 });
      else if (w.fx === 'ice') fx.play(i % 2 ? 'spikes' : 'burst', 'ice', sx, i % 2 ? FLOOR + 2 : sy, { at: 2 });
      else if (w.fx === 'wind') fx.play(i % 2 ? 'slash' : 'vortex', 'wind', i % 2 ? sx : x, i % 2 ? sy : CHEST, { at: i % 2 ? 1 : 5, dir: i % 4 < 2 ? 1 : -1 });
      else fx.play(i % 2 ? 'rays' : 'shafts', 'holy', i % 2 ? sx : x, i % 2 ? sy : FLOOR, { at: 2 });
    }
  }
  /** Lấy đà cho nhát dứt điểm. */
  async skillEnd(me, foe, w, style, seq, impact) {
    const { engine, fx } = this, x = foe.home, near = x - me.dir * 60;
    foe.x = x;
    me.turn = 1;
    if (style === 'rain' || style === 'spell') {
      me.leanTo = -8;
      for (let i = 0; i < 4; i++) { this.gather(me, w.fx === 'slash' ? 'holy' : w.fx); await engine.wait(70); }
      me.leanTo = 6;
      if (style === 'rain') {
        engine.audio.play('bow');
        const p = this.shot = { x: me.x + 46 * me.dir, y: CHEST, dir: me.dir, k: 0 }, x0 = p.x;
        await engine.tween(110, k => { p.x = x0 + (x - x0) * k; });
        this.shot = null;
      } else {
        this.beam = { x, life: 24, color: { fire: '255,150,50', thunder: '150,210,255', dark: '170,80,255', ice: '140,210,255', wind: '130,240,180' }[w.fx] || '255,240,170' };
        if (w.fx === 'thunder') for (const dx of [-26, 0, 26]) this.bolt(x + dx, 2);
        fx.play(w.fx === 'fire' ? 'blast' : w.fx === 'thunder' ? 'zap' : w.fx === 'dark' || w.fx === 'ice' ? 'spikes' : w.fx === 'wind' ? 'vortex' : 'shafts', SPELLS[w.fx] ? w.fx : 'holy', x, ['fire', 'thunder', 'wind'].includes(w.fx) ? CHEST : FLOOR, { at: 1 });
      }
      return;
    }
    const back = me.home - me.dir * (style === 'charge' ? 110 : 10), from = me.x;
    if (style === 'charge') me.x = back;
    else await engine.tween(130, k => { me.x = from + (back - from) * k; me.dy = -18 * Math.sin(k * Math.PI); });
    me.dy = 0; me.leanTo = -9;
    this.pose(me, `atk_${seq[0]}`);
    await engine.wait(style === 'charge' ? 60 : 170);
    me.leanTo = 10; me.trail = true;
    this.dust(me, 10);
    engine.audio.play('cleave');
    const jump = style === 'smash' ? 60 : 0, x0 = me.x;
    this.pose(me, `atk_${seq[impact - 1]}`);
    await engine.tween(style === 'smash' ? 240 : 130, k => { me.x = x0 + (near - x0) * k; me.dy = -jump * Math.sin(k * Math.PI); });
    me.dy = 0;
    this.pose(me, `atk_${seq[impact]}`);
    this.swing(me, foe, w);
    if (style === 'smash') { fx.play('quake', 'dust', x, FLOOR, { back: true }); fx.play('blast', 'dust', x, CHEST + 14, { back: true, at: 2 }); this.debris(x); this.debris(x - 20); }
    await engine.wait(20);
  }

  /** Chí mạng: nền tối lại, chân dung lướt ngang màn hình. */
  async cutIn(me, title = 'BẠO KÍCH', col = null, ms = 720, two = null) {
    me.flare = 1;
    const { engine } = this;
    engine.audio.play('cutin');
    this.cut = { f: me, k: 0, title, col, two };
    await engine.tween(ms, k => { this.cut.k = k; });
    this.cut = null;
    this.white = 4;
  }

  /** Đường bay của đòn đánh xa, kết thúc đúng lúc chạm mục tiêu. */
  async projectile(me, foe, w) {
    const { engine, fx } = this, x0 = me.x + me.dir * 46, x1 = foe.x - me.dir * 8;
    if (w.type === 'BREATH') {
      this.dark = 0.35;
      engine.audio.play('breath');
      fx.play('breath', 'fire', me.x + me.dir * 26, FLOOR - 48, { dir: me.dir });
      await engine.wait(300);
    } else if (w.fx === 'thunder') {
      this.dark = 0.6;
      fx.play('circle', 'thunder', foe.x, FLOOR, { back: true, life: 60 });
      await engine.wait(150);
      for (const dx of [-24, 20]) { this.bolt(foe.x + dx); engine.audio.play('crackle'); this.white = 2; await engine.wait(80); }
      this.bolt(foe.x, 2);
    } else if (w.fx === 'holy') {
      this.dark = 0.45;
      fx.play('circle', 'holy', foe.x, FLOOR, { back: true, life: 70 });
      await engine.wait(140);
      engine.audio.play('chime');
      fx.play('shafts', 'holy', foe.x, FLOOR);
      await engine.wait(210);
    } else {
      const p = { x: x0, y: CHEST, dir: me.dir, k: 0, icon: w.type === 'BOW' ? null : w.icon, magic: null };
      if (w.fx !== 'slash') { p.magic = w.fx; p.e = fx.play(w.fx === 'dark' ? 'orb' : 'comet', w.fx, x0, CHEST, { dir: me.dir, at: 5 }); this.dark = 0.4; }
      this.shot = p;
      await engine.tween(p.magic ? 230 : 150, k => { p.x = x0 + (x1 - x0) * k; p.k = k; if (p.e) p.e.x = p.x; });
      this.shot = null;
      if (p.e) p.e.end = 0;
      if (w.fx === 'dark') {   // cầu bóng tối hút mục tiêu vào rồi mới nổ
        engine.audio.play('void');
        fx.play('vortex', 'dark', foe.x, CHEST);
        foe.leanTo = 5;
        await engine.wait(330);
      }
    }
  }
  /** Hiệu ứng lúc đòn chạm mục tiêu. */
  burst(me, foe, s, w, heavy) {
    const { fx } = this, x = foe.x;
    if (w.fx === 'fire') { fx.play(s.crit || s.hp <= 0 ? 'blast' : 'burst', 'fire', x, CHEST, { at: 2 }); fx.play('ground', 'fire', x, FLOOR + 3, { delay: 8 }); this.embers(x, 26); }
    else if (w.fx === 'thunder') { fx.play('zap', 'thunder', x, CHEST); fx.play('zap', 'thunder', x, CHEST + 14, { delay: 14, dir: -1 }); }
    else if (w.fx === 'dark') fx.play('spikes', 'dark', x, FLOOR + 2, { at: 2 });
    else if (w.fx === 'holy') fx.play('rays', 'holy', x, CHEST, { at: 2 });
    else if (w.fx === 'ice') { fx.play('burst', 'ice', x, CHEST, { at: 2 }); fx.play('spikes', 'ice', x, FLOOR + 2, { at: 2 }); }
    else if (w.fx === 'wind') { fx.play('vortex', 'wind', x, CHEST, { at: 4 }); for (const dir of [1, -1]) fx.play('slash', 'wind', x, CHEST, { dir, at: 1, delay: dir > 0 ? 0 : 6 }); }
    else {
      fx.play('star', 'gold', x - me.dir * 6, CHEST);
      if (w.type === 'BOW' || this.distance > 1) fx.play('thrust', this.edge(me), x, CHEST, { dir: me.dir, at: 2 });
      if (w.type === 'AXE') { fx.play('quake', 'dust', x, FLOOR, { back: true, at: 1 }); this.debris(x - me.dir * 10); this.dust(foe, 8); }
    }
    if (s.crit) { this.focus = 26; this.focusSide = foe.side; if (w.fx === 'slash') fx.play('cross', 'gold', x, CHEST, { dir: me.dir, at: 2 }); }
    for (const [name, pal, low] of ACCENT[me.u.element] || []) if (pal !== w.fx) fx.play(name, pal, x, low ? FLOOR + 2 : CHEST, { at: 1, delay: 4 });
    if (heavy) this.rings.push({ x, y: CHEST, r: 6, life: 14, color: s.crit ? '#ffe14a' : COLORS[w.fx][0], big: true });
  }

  async impact(me, foe, s, w) {
    const { engine } = this, dead = s.hp <= 0, magic = w.fx !== 'slash';
    if (!s.dmg) return this.guard(me, foe);
    const heavy = s.crit || dead || w.type === 'AXE';
    engine.audio.play(s.crit ? 'crit' : magic ? { fire: 'boom', thunder: 'zap', dark: 'void', holy: 'crit', ice: 'crackle', wind: 'slice' }[w.fx] : heavy ? 'heavy' : 'hit');
    foe.flash = 1;
    foe.lean = foe.leanTo = heavy ? -15 : -9;
    foe.squash = heavy ? 0.88 : 0.94;
    this.white = s.crit ? 5 : dead ? 3 : 0;
    engine.punch(s.crit ? 13 : heavy ? 8 : 5, s.crit ? 30 : heavy ? 18 : 10, s.crit ? 6 : heavy ? 4 : 2);
    this.burst(me, foe, s, w, heavy);
    this.sparks(foe.x, FLOOR - 40, s.crit ? 46 : heavy ? 28 : 16, COLORS[w.fx], me.dir, s.crit ? 1.6 : 1);
    this.pop(foe, `-${s.dmg}`, s.crit ? '#ff9a3a' : YELLOW, s.crit ? 3 : 2);
    if (s.crit) { this.pop(foe, s.title || 'BẠO KÍCH!', '#ffe14a', 1, -32); this.zoom = { x: foe.x, k: 1 }; }
    if (engine.assets.has(`${foe.set}_hurt_0`)) this.pose(foe, 'hurt_0');
    foe.hp = s.hp;
    if (magic) foe.glow = COLORS[w.fx][1];   // thân còn ánh màu phép
    if (dead) engine.slow = 0.45;
    const push = dead ? 26 : s.crit ? 18 : heavy ? 13 : 8;
    await engine.tween(dead ? 260 : 250, k => {
      foe.flash = k < 0.2 ? 1 : k < 0.6 && Math.floor(k * 20) % 2 ? 1 : 0;
      foe.x = foe.home + me.dir * push * (dead ? Math.sqrt(k) : Math.sin(Math.min(1, k * 1.15) * Math.PI));
      foe.dy = dead ? -10 * Math.sin(k * Math.PI) : 0;
    });
    foe.flash = 0; foe.dy = 0; foe.leanTo = 0; foe.glow = null;
    this.dark = 0;
    if (dead) await this.fallen(me, foe);
    else {
      foe.x = foe.home;
      this.pose(foe, READY);
      await engine.wait(90);
    }
  }

  /** Tan biến. */
  async fallen(me, foe) {
    const { engine } = this;
    engine.slow = 1;
    if (foe.u.titan) {   // khổng lồ gãy một phần thì vẫn đứng đó, chỉ lảo đảo; đổ hẳn thì để bản đồ diễn
      engine.audio.play('boom');
      for (let i = 0; i < 4; i++) this.fx.play(i % 2 ? 'burst' : 'blast', 'fire', foe.x + (i * 37) % 70 - 35, CHEST + (i * 23) % 40 - 20, { delay: i * 5, scale: 0.8 });
      await engine.tween(620, k => { foe.x = foe.home + Math.sin(k * 34) * 4 * (1 - k); });
      foe.x = foe.home;
      return;
    }
    engine.audio.play('fall');
    await engine.tween(620, k => {
      foe.fade = k;
      if (engine.tick % 3 === 0) this.sparks(foe.x, FLOOR - 26, 2, ['#ffffff', '#cfd8f0'], me.dir, 0.5);
    });
    foe.gone = true;
  }

  /** Giáp quá dày: đòn bật ra, không mất máu. */
  async guard(me, foe) {
    const { engine } = this;
    engine.audio.play('clang');
    this.fx.play('guard', 'steel', foe.x, CHEST, { dir: foe.dir });
    this.fx.play('star', 'gold', foe.x + foe.dir * 14, CHEST);
    this.sparks(foe.x + foe.dir * 12, CHEST, 14, COLORS.slash, foe.dir, 1);
    this.pop(foe, 'KHÔNG HỀ HẤN', '#b8d4ff', 1);
    engine.punch(6, 8, 2);
    await engine.tween(240, k => { foe.x = foe.home + me.dir * 5 * Math.sin(k * Math.PI); });
    foe.x = foe.home;
    this.dark = 0;
    await engine.wait(90);
  }

  // ------------------------------------------------------------ hạt và ánh sáng
  sparks(x, y, n, colors, dir, power) {
    for (let i = 0; i < n; i++) {
      const a = (Math.random() - 0.5) * 2.6, v = (1 + Math.random() * 3.2) * power;
      this.particles.push({ x, y: y + (Math.random() - 0.5) * 16, vx: Math.cos(a) * v * dir, vy: Math.sin(a) * v - 0.8, g: 0.11, life: 16 + Math.random() * 20, size: Math.random() < 0.35 ? 3 : 2, streak: 1.6, color: colors[i % colors.length] });
    }
  }
  /** Tàn lửa bay lên. */
  embers(x, n) {
    for (let i = 0; i < n; i++) this.particles.push({ x: x + (Math.random() - 0.5) * 50, y: FLOOR - Math.random() * 50, vx: (Math.random() - 0.5) * 0.9, vy: -0.4 - Math.random() * 1.1, g: -0.012, life: 26 + Math.random() * 34, size: 1 + i % 2, color: COLORS.fire[i % 3] });
  }
  dust(f, n) {
    for (let i = 0; i < n; i++) this.particles.push({ x: f.x - f.dir * 6, y: FLOOR - 2, vx: -f.dir * (0.5 + Math.random() * 1.6), vy: -Math.random() * 0.9, g: 0.02, life: 14 + Math.random() * 10, size: 3, color: i % 2 ? '#d9c9a4' : '#b8a47c' });
  }
  debris(x) {
    for (let i = 0; i < 12; i++) this.particles.push({ x: x + (Math.random() - 0.5) * 24, y: FLOOR - 2, vx: (Math.random() - 0.5) * 3, vy: -1.5 - Math.random() * 3, g: 0.2, life: 26, size: 2 + i % 3, color: ['#7a6448', '#a48c66', '#4d3d2c'][i % 3] });
  }
  /** Hạt năng lượng hút về tay người niệm chú. */
  gather(me, fx) {
    for (let i = 0; i < 7; i++) {
      const a = Math.random() * 6.28, r = 26 + Math.random() * 14, x = me.x + me.dir * 32, y = FLOOR - 50;
      this.particles.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, vx: -Math.cos(a) * r / 14, vy: -Math.sin(a) * r / 14, g: 0, life: 14, size: 2, color: COLORS[fx][i % COLORS[fx].length] });
    }
  }
  /** Tia sét từ trời xuống, có nhánh rẽ; power 2 là tia chính. */
  bolt(x, power = 1) {
    const points = [], jag = n => (Math.random() - 0.5) * n;
    for (let y = 20; y < FLOOR; y += 11) points.push([x + jag(24) * (1 - y / FLOOR * 0.6), y]);
    points.push([x, FLOOR]);
    this.bolts.push({ points, life: 13 + power * 3, width: 3 + power * 2 });
    for (let i = 2; i < points.length - 4; i += 3) {
      const side = Math.random() < 0.5 ? -1 : 1, branch = [points[i]];
      for (let j = 1; j < 5; j++) branch.push([branch[j - 1][0] + side * (4 + Math.random() * 7), branch[j - 1][1] + 5 + Math.random() * 7]);
      this.bolts.push({ points: branch, life: 9 + power * 3, width: 3 });
    }
  }
  /** Lúc khựng hình chỉ có chớp trắng tắt dần, để thấy rõ khoảnh khắc trúng đòn. */
  still() {
    if (this.white > 0) this.white--;
    for (const f of Object.values(this.fighters)) if (f.flash > 0) f.flash = Math.max(0, f.flash - 0.2);   // trắng vài nhịp rồi hiện lại hình
    this.prepare();
  }
  prepare() { if (this.pending.length) Fx.warm([this.pending.shift()]); }
  /** Chạy mỗi nhịp, tự dừng khi hình đang khựng. */
  update() {
    const { tick, slow: dt } = this.engine;
    this.prepare();
    if (this.stage?.on) this.stage.update(this.engine.speed * this.engine.rush);
    this.fx.update(dt);
    if (this.focus > 0) this.focus -= dt;
    for (const a of this.rain) a.life -= dt;
    this.rain = this.rain.filter(a => a.life > 0);
    for (const f of Object.values(this.fighters)) if (!f.gone && f.u.element && tick % (f.demon ? 3 : 9) === 0) {   // hào quang của hệ
      const col = ELEMENTS[f.u.element].col;
      this.particles.push({ x: f.x + (Math.random() - 0.5) * 50, y: FLOOR - 2 - Math.random() * 24, vx: 0, vy: -0.4 - Math.random() * 0.6, g: 0, life: 30, size: f.demon ? 2 : 1, plus: Math.random() < 0.25, color: col[Math.random() < 0.6 ? 0 : 1] });
    }
    for (const f of Object.values(this.fighters)) if (!f.gone && f.set2 && tick % 5 === 0) {   // hào quang của bộ đồ đủ ba món
      this.particles.push({ x: f.x + (Math.random() - 0.5) * 54, y: FLOOR - Math.random() * 50, vx: 0, vy: -0.3 - Math.random() * 0.5, g: 0, life: 34, size: 2, plus: Math.random() < 0.5, color: f.set2 });
    }
    for (const f of Object.values(this.fighters)) if (isPromoted(f.u) && !f.gone && tick % 7 === 0) {   // hào quang của người đã thăng cấp
      this.particles.push({ x: f.x + (Math.random() - 0.5) * 46, y: FLOOR - 4 - Math.random() * 30, vx: 0, vy: -0.5 - Math.random() * 0.5, g: 0, life: 30, size: 1, plus: Math.random() < 0.3, color: f.u.team === 'enemy' ? '#ff8a5a' : '#ffe89a' });
    }
    for (const p of this.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.life -= dt; if (p.g && p.y > FLOOR + 6) { p.y = FLOOR + 6; p.vy *= -0.4; p.vx *= 0.6; } }
    for (const list of ['rings', 'bolts', 'ghosts']) { for (const o of this[list]) o.life -= dt; this[list] = this[list].filter(o => o.life > 0); }
    this.particles = this.particles.filter(p => p.life > 0);
    if (this.beam && --this.beam.life <= 0) this.beam = null;
    if (this.white > 0) this.white--;
    if (this.zoom && (this.zoom.k -= 0.035) <= 0) this.zoom = null;
    this.dim += (this.dark - this.dim) * 0.25;
    for (const f of [...Object.values(this.fighters), ...(this.partner ? [this.partner] : [])]) {
      f.lean += (f.leanTo - f.lean) * 0.3 * dt;
      f.squash += (1 - f.squash) * 0.16 * dt;
      if (f.old && (f.old.life -= dt) <= 0) f.old = null;
      if (f.trailHp > f.hp) f.trailHp = Math.max(f.hp, f.trailHp - Math.max(0.25, (f.trailHp - f.hp) * 0.06)); else f.trailHp = f.hp;
      if (f.trail && tick % 2 === 0) this.ghosts.push({ name: `${f.set}_${f.frame}`, x: f.x, flip: f.left === (f.turn === -1), mode: f.ghost || 'white', life: 12 });
    }
    const s = this.shot;
    if (s) {
      const colors = s.magic ? COLORS[s.magic] : ['#ffffff', '#cfe0ff'];
      for (let i = 0; i < (s.magic ? 3 : 1); i++) this.particles.push({ x: s.x - s.dir * 6, y: s.y + (Math.random() - 0.5) * (s.magic ? 12 : 1), vx: -s.dir * Math.random(), vy: (Math.random() - 0.5) * 0.6, g: 0, life: 12, size: s.magic ? 3 : 1, color: colors[i % colors.length] });
    }
  }

  async playHeal() {
    const { engine, result: r } = this, me = this.fighters.a, t = this.fighters.d || me;
    if (r.skill) { engine.audio.play('charge'); await this.cutIn(me, r.skill.name); this.fx.play('shafts', 'heal', t.x, FLOOR, { delay: 24 }); this.fx.play('rays', 'heal', t.x, CHEST, { delay: 30 }); }
    engine.audio.play('cast');
    const { u } = me, era = u.era || (isPromoted(u) ? 1 : 0), show = !this.solo && u.team === 'player' && u.defId === 'sisa' && era !== 3;   // thời hiện đại Sisa ném kim tiêm, đó là đòn đánh
    if (show) await this.stage.play({ kind: 'act', hero: 'sisa', era }, { heroSet: me.set, foeSet: t.set, total: 0, onHit() {} });
    const circle = show ? null : this.fx.play('circle', 'heal', me.x, FLOOR, { back: true });
    if (!show) for (let i = 0; i < 4; i++) { this.pose(me, `atk_${i}`); this.gather(me, 'heal'); me.glow = COLORS.heal[1]; await engine.wait(100); }
    me.glow = null;
    engine.audio.play('heal');
    this.beam = { x: t.x, life: 40, color: '168,240,122' };
    if (circle) this.fx.stop(circle, 20);
    this.fx.play('circle', 'heal', t.x, FLOOR, { back: true, life: 66 });
    this.fx.play('halo', 'heal', t.x, FLOOR, { back: true });
    this.fx.play('halo2', 'heal', t.x, FLOOR);
    t.glow = COLORS.heal[1];
    this.pop(t, `+${r.amount}`, '#a8f07a', 2);
    await engine.tween(450, k => {
      t.hp = Math.round(r.before + r.amount * k);
      if (engine.tick % 2 === 0) this.particles.push({ x: t.x + (Math.random() - 0.5) * 40, y: FLOOR - Math.random() * 10, vx: 0, vy: -0.8 - Math.random(), g: 0, life: 34, size: engine.tick % 4 ? 1 : 2, plus: true, color: COLORS.heal[engine.tick % 3] });
    });
    t.glow = null;
    this.pose(me, READY);
    if (r.broke) { engine.audio.play('break'); await this.say(`${r.broke} đã gãy!`, 1200); }
    await engine.wait(250);
  }
  pop(f, text, color, scale, dy = 0) { this.pops.push({ f, text, color, scale, dy, born: this.engine.tick }); }

  async playExp({ side, amount, fromExp, fromLevel, ups }) {
    const { engine } = this, u = this.fighters[side].u;
    if (!amount || (fromLevel === u.level && fromExp === u.exp)) return;
    const p = this.expPanel = { name: u.name, exp: fromExp, amount };
    await engine.wait(80);
    await engine.tween(120 + amount * 5, k => { p.exp = (fromExp + amount * k) % 100; if (engine.tick % 4 === 0) engine.audio.play('move'); });
    p.exp = u.exp;
    await engine.wait(220);
    this.expPanel = null;
    for (const up of ups) {
      engine.audio.play('level');
      // Bảng hiện chỉ số trước khi tăng rồi cộng dần từng dòng.
      const gains = STAT_KEYS.filter(k => up.gains[k]);
      const l = this.levelPanel = { u, level: up.level, gains: up.gains, shown: new Set(), old: Object.fromEntries(STAT_KEYS.map(k => [k, u.stats[k] - this.later(ups, up, k)])) };
      this.fx.play('rays', 'holy', this.fighters[side].x, CHEST, { back: true });
      await engine.wait(350);
      for (const k of gains) { l.shown.add(k); engine.audio.play('ok'); await engine.wait(150); }
      await engine.wait(800);
      this.levelPanel = null;
    }
  }
  /** Tổng mức tăng từ lần lên cấp này trở đi, để suy ngược chỉ số cũ. */
  later(ups, from, key) { return ups.slice(ups.indexOf(from)).reduce((n, x) => n + (x.gains[key] || 0), 0); }

  // ------------------------------------------------------------ vẽ
  draw(ctx) {
    const { assets, tick } = this.engine;
    if (this.k < 1) {   // mở màn từ giữa ra
      ctx.fillStyle = '#05070d';
      ctx.fillRect(0, 0, 240, 320);
      const h = Math.round(160 * this.k);
      ctx.save();
      ctx.beginPath(); ctx.rect(-4, 160 - h, 248, h * 2); ctx.clip();
      this.scene(ctx, assets, tick);
      ctx.restore();
    } else this.scene(ctx, assets, tick);
  }
  /** Nền cảnh, kèm bản lật hai bên để lúc rung không hở mép. */
  backdrop(ctx, assets) {
    const name = `scene_${this.groundD.scene}_0`;
    for (const x of [-240, 240, 0]) assets.draw(ctx, name, x, 28, { flip: !!x });
    if ([this.groundA.id, this.groundD.id].includes('bridge')) this.drawDeck(ctx);
  }
  scene(ctx, assets, tick) {
    ctx.save();
    ctx.beginPath(); ctx.rect(-8, 26, 256, 188); ctx.clip();
    if (this.stage?.on) {
      this.stage.draw(ctx);
      for (const f of Object.values(this.fighters)) this.embers(ctx, f, f.home, FLOOR, tick);
      this.fx.draw(ctx, false);
    }
    else this.drawField(ctx, assets, tick);
    ctx.restore();
    if (this.stage?.on) this.stage.drawWords(ctx);
    this.drawUi(ctx, assets, tick);
  }
  drawField(ctx, assets, tick) {
    if (this.zoom) {   // ống kính dí sát khi chí mạng
      const z = 1 + 0.3 * Math.min(1, this.zoom.k * 1.6);
      ctx.translate(this.zoom.x, FLOOR - 40); ctx.scale(z, z); ctx.translate(-this.zoom.x, -(FLOOR - 40));
    }
    this.backdrop(ctx, assets);
    if (this.dim > 0.02) { ctx.fillStyle = `rgba(6,8,30,${this.dim.toFixed(2)})`; ctx.fillRect(-60, 0, 360, 240); }
    if (this.focus > 0) this.drawFocus(ctx, tick);
    for (const g of this.ghosts) assets.stand(ctx, g.name, g.x, FLOOR, { flip: g.flip, mode: g.mode, alpha: g.life / 12 * 0.45 });
    if (this.beam) this.drawBeam(ctx);
    this.fx.draw(ctx, true);
    for (const f of [this.fighters.d, this.fighters.a]) if (f) { this.drawBeast(ctx, assets, f, tick); this.drawRelic(ctx, assets, f, tick); }
    for (const f of [this.fighters.d, this.fighters.a]) {
      if (!f) continue;
      if (f.gone) continue;
      const name = `${f.set}_${f.frame}`;
      if (f.fade) assets.dissolve(ctx, name, f.x, FLOOR, f.fade, { flip: !f.left, drift: -f.dir });
      else this.drawFighter(ctx, assets, f, name, tick);
    }
    if (this.partner) this.drawFighter(ctx, assets, this.partner, `${this.partner.set}_${this.partner.frame}`, tick);
    for (const f of Object.values(this.fighters)) this.drawPet(ctx, assets, f, tick);
    for (const b of this.bolts) this.drawBolt(ctx, b);
    for (const a of this.rain) {   // tên rơi chéo xuống mục tiêu
      const k = a.life / 16, x = Math.round(a.x - a.dir * k * 60), y = Math.round(FLOOR - 6 - k * 170);
      for (let j = 0; j < 9; j++) { ctx.fillStyle = j < 2 ? '#ffffff' : j < 6 ? '#ffe28a' : 'rgba(255,190,80,.5)'; ctx.fillRect(x - a.dir * j, y - j * 3, 2, 3); }
    }
    if (this.shot && !this.shot.magic) this.drawShot(ctx, assets);
    this.fx.draw(ctx, false);
    for (const r of this.rings) this.drawRing(ctx, r);
    for (const p of this.particles) {
      ctx.globalAlpha = Math.min(1, p.life / 8);
      ctx.fillStyle = p.color;
      const x = Math.round(p.x), y = Math.round(p.y);
      ctx.fillRect(x, y, p.size, p.size);
      if (p.streak) ctx.fillRect(Math.round(p.x - p.vx * p.streak), Math.round(p.y - p.vy * p.streak), p.size - 1, p.size - 1);   // đuôi tia lửa
      if (p.plus) { ctx.fillRect(x - p.size, y, p.size * 3, p.size); ctx.fillRect(x, y - p.size, p.size, p.size * 3); }
    }
    ctx.globalAlpha = 1;
    if (this.cut) this.drawCutIn(ctx, assets);
    if (this.white) { ctx.fillStyle = `rgba(255,255,255,${this.white * 0.13})`; ctx.fillRect(-60, 0, 360, 240); }
  }
  drawUi(ctx, assets, tick) {
    this.pops = this.pops.filter(p => tick - p.born < 52);
    for (const p of this.pops) {
      const t = tick - p.born, jump = t < 12 ? Math.sin(t / 12 * Math.PI) * 18 : t < 20 ? Math.sin((t - 12) / 8 * Math.PI) * 6 : 0;
      const scale = p.scale > 1 && t < 4 ? p.scale + 1 : p.scale;   // số nảy to lúc vừa hiện
      const half = p.text.length * 3 * scale;
      assets.text(ctx, p.text, Math.max(half + 2, Math.min(238 - half, p.f.home)), 92 + p.dy - jump - (scale - p.scale) * 6, { align: 'center', color: t < 3 ? '#ffffff' : p.color, bold: true, scale, shadow: 'outline' });
    }
    if (this.combo?.n) this.drawCombo(ctx, assets, tick);
    this.drawTop(ctx, assets);
    this.drawBottom(ctx, assets);
    if (this.message) { panel(ctx, 30, 56, 180, 26); assets.text(ctx, this.message, 120, 63, { align: 'center', shadow: INK }); }
    if (this.expPanel) this.drawExp(ctx, assets);
    if (this.levelPanel) this.drawLevel(ctx, assets);
  }
  /** Hơi sáng bốc lên quanh người cầm vũ khí đã rèn, bậc càng cao càng dày. */
  embers(ctx, f, x, y, tick) {
    const { weapon: arm } = f;
    if (!arm?.lv || f.gone || f.hp <= 0) return;
    for (let i = 0; i < arm.lv * 4 + (arm.rune ? 9 : 0); i++) {
      const r = Math.abs(Math.sin(i * 91.7) * 437.5) % 1, k = (tick / (46 + r * 30) + r * 7) % 1, w = i % 3 ? 1 : 2, X = Math.round(x - 30 + r * 60 + Math.sin(tick / 14 + i) * 3), Y = Math.round(y - 2 - k * 74);
      ctx.globalAlpha = (1 - k) * 0.5; ctx.fillStyle = '#10142a'; ctx.fillRect(X - 1, Y - 1, w + 2, w + 3);
      ctx.globalAlpha = 1 - k * k; ctx.fillStyle = i % 4 ? arm.col : '#ffffff'; ctx.fillRect(X, Y, w, w + 1);
    }
    ctx.globalAlpha = 1;
  }
  drawFighter(ctx, assets, f, name, tick) {
    if (f.u.ride) return this.drawRider(ctx, assets, f, name, tick);
    const calm = f.frame.startsWith('idle') && !f.flash, beat = tick / 11 + (f.left ? 0 : 2.4);
    const hover = f.fly ? Math.round(Math.sin(tick / 16 + (f.left ? 0 : 2)) * 3) - 5 : 0, y = FLOOR + Math.round(f.dy) + hover;
    // Bóng dưới chân, nhỏ và nhạt dần khi rời mặt đất
    const lift = Math.min(1, -(f.dy + hover) / 26), half = (f.fly ? 34 : 24) * (1 - lift * 0.35);
    ctx.fillStyle = `rgba(6,8,20,${(0.42 - lift * 0.16).toFixed(2)})`;
    for (const [dy, k] of [[-3, 0.6], [-2, 0.85], [-1, 1], [0, 1], [1, 0.85], [2, 0.6]]) ctx.fillRect(Math.round(f.x - half * k), FLOOR + dy, Math.round(half * 2 * k), 1);
    const light = f.u.tone?.slice(5) || LIGHT[this.groundD.scene], opt = { flip: f.left === (f.turn === -1), lean: f.lean, squash: f.squash, mode: light ? `light${light}` : null };
    if (calm) { opt.breath = Math.sin(beat) > 0.1 ? 1 : 0; opt.head = Math.sin(beat - 0.7) > 0.1 ? 1 : 0; }   // đầu nhịp chậm hơn ngực
    if (f.old) assets.actor(ctx, `${f.set}_${f.old.frame}`, f.x - f.dir * 2, y, { ...opt, alpha: f.old.life / 6 * 0.5 });
    assets.actor(ctx, name, f.x, y, { ...opt, mode: f.flash ? 'white' : opt.mode });
    if (f.demon) assets.actor(ctx, name, f.x, y, { ...opt, mode: '#ff1a2a', alpha: 0.24 + 0.1 * Math.sin(tick / 7) });
    if (f.ice) assets.actor(ctx, name, f.x, y, { ...opt, mode: '#8fd8ff', alpha: 0.5 });
    if (fuseOf(f.u) && calm) assets.actor(ctx, name, f.x, y, { ...opt, mode: fuseOf(f.u).col, alpha: 0.07 + 0.06 * Math.sin(tick / 9) });
    const { weapon: arm } = f;
    if (arm?.rune && calm) assets.actor(ctx, name, f.x, y, { ...opt, mode: arm.col, alpha: 0.05 + 0.05 * Math.sin(tick / 10) });
    this.embers(ctx, f, f.x, y, tick);
    if (f.glow) assets.actor(ctx, name, f.x, y, { ...opt, mode: f.glow, alpha: 0.13 + 0.09 * Math.sin(tick / 3) });
  }
  /** Người trên lưng thần thú: thú lướt theo từng bước lao, người ngồi yên vẫn vung vũ khí. */
  drawRider(ctx, assets, f, name, tick) {
    const hover = Math.round(Math.sin(tick / 16) * 3) - 4, y = FLOOR + 10 + Math.round(f.dy * 0.5) + hover, { form } = beastOf(f.u), light = LIGHT[this.groundD.scene], flip = !f.left;
    ctx.fillStyle = 'rgba(6,8,20,.36)';
    for (const [dy, k] of [[-3, 0.6], [-1, 0.95], [1, 0.8]]) ctx.fillRect(Math.round(f.x - 62 * k), FLOOR + 4 + dy, Math.round(124 * k), 2);
    const tone = light ? `light${light}` : null, opt = { flip: f.left === (f.turn === -1), lean: f.lean, squash: f.squash, mode: f.flash ? 'white' : tone };
    if (f.frame.startsWith('idle')) { opt.breath = Math.sin(tick / 11) > 0.1 ? 1 : 0; opt.head = Math.sin(tick / 11 - 0.7) > 0.1 ? 1 : 0; }
    assets.mount(ctx, f.u.defId, form, Math.floor(tick / 14) % 2, f.x, y, { flip, mode: opt.mode }, (X, Y, g) => {
      assets.actor(g, name, X, Y, opt);
      if (f.demon) assets.actor(g, name, X, Y, { ...opt, mode: '#ff1a2a', alpha: 0.24 + 0.1 * Math.sin(tick / 7) });
      if (f.ice) assets.actor(g, name, X, Y, { ...opt, mode: '#8fd8ff', alpha: 0.5 });
      if (f.glow) assets.actor(g, name, X, Y, { ...opt, mode: f.glow, alpha: 0.13 + 0.09 * Math.sin(tick / 3) });
    });
    this.embers(ctx, f, f.x, y - 40, tick);
  }
  drawCutIn(ctx, assets) {
    const { f, k } = this.cut, { tick } = this.engine;
    const open = Math.min(1, k * 7, (1 - k) * 7), h = Math.round(35 * open), mid = 112;
    ctx.fillStyle = `rgba(0,0,10,${0.7 * open})`; ctx.fillRect(-60, 0, 360, 240);
    if (h < 2) return;
    ctx.save();
    // Dải nghiêng
    ctx.beginPath(); ctx.moveTo(-8, mid - h + 8); ctx.lineTo(248, mid - h - 8); ctx.lineTo(248, mid + h - 8); ctx.lineTo(-8, mid + h + 8); ctx.closePath(); ctx.clip();
    ctx.fillStyle = this.cut.col ? mix(this.cut.col, '#101a50', 0.45) : f.u.team === 'enemy' ? '#8c1420' : '#1a4ad0'; ctx.fillRect(-8, 60, 256, 110);
    for (let i = 0; i < 26; i++) {   // vệt tốc độ
      const y = 66 + (i * 37) % 96, len = 30 + (i * 53) % 70, x = ((i * 71 + tick * (9 + i % 5)) % 360) - 90;
      ctx.fillStyle = i % 3 ? 'rgba(255,255,255,.28)' : 'rgba(255,225,74,.6)';
      ctx.fillRect(f.left ? x : 240 - x - len, y, len, i % 4 ? 1 : 2);
    }
    const slide = (1 - Math.min(1, k * 5)) ** 2 * 120 - k * 14, x = f.left ? 8 - slide : 136 + slide;
    if (this.cut.two) for (const [i, o] of [f, this.cut.two].entries()) {   // đánh đôi: hai khuôn mặt hai bên
      const X = i ? 140 + slide : 4 - slide;
      if (fuseOf(o.u) || (o.u.era && !assets.has(faceOf(o.u)))) assets.draw(ctx, `${o.set}_${READY}`, X - 160, fuseOf(o.u) ? -80 : 0, { scale: 2, flip: !i });
      else assets.draw(ctx, faceOf(o.u), X, 62, { scale: 2, flip: !!i });
    }
    else if (f.u.era || fuseOf(f.u)) assets.draw(ctx, `${f.set}_${READY}`, x - 160, fuseOf(f.u) ? -80 : 0, { scale: 2, flip: !f.left, mode: f.u.tone || null });
    else if (f.u.face) assets.draw(ctx, faceOf(f.u), x, 62, { scale: 2, flip: !f.left });
    else {   // quái vật không có chân dung: con to vẽ cỡ thường, con nhỏ phóng đôi
      const name = `${f.set}_${READY}`, scale = assets.manifest.sprites[name].w > 72 ? 1 : 2;
      assets.draw(ctx, name, x + 48 - 88 * scale, scale === 2 ? -14 : 36, { scale, flip: !f.left });
    }
    ctx.restore();
    ctx.fillStyle = YELLOW;
    for (let i = -8; i < 248; i += 2) { const y = 8 - (i + 8) / 16; ctx.fillRect(i, Math.round(mid - h + y), 2, 2); ctx.fillRect(i, Math.round(mid + h + y), 2, 2); }
    if (k > 0.16 && k < 0.92) {
      const { title, two } = this.cut, cx = two ? 120 : f.left ? 172 : 68;
      if (two) assets.text(ctx, title, 120, 126, { align: 'center', bold: true, scale: title.length > 18 ? 1 : 2, color: tick % 6 < 3 ? '#ffffff' : YELLOW, shadow: 'outline' });
      else if (title.length * 12 > 132 && title.includes(' ')) {   // tên dài: tách hai dòng cho chữ vẫn to
        const near = title.indexOf(' ', title.length / 2 - 2), cut = near > 0 ? near : title.lastIndexOf(' ');
        [title.slice(0, cut), title.slice(cut + 1)].forEach((t, i) => assets.text(ctx, t, cx, 88 + i * 28, { align: 'center', bold: true, scale: 2, color: tick % 6 < 3 ? '#ffffff' : YELLOW, shadow: 'outline' }));
      } else assets.text(ctx, title, cx, 100, { align: 'center', bold: true, scale: 2, color: tick % 6 < 3 ? '#ffffff' : YELLOW, shadow: 'outline' });
    }
  }
  /** Bộ đếm nhát đánh, nảy lên mỗi lần trúng. */
  drawCombo(ctx, assets, tick) {
    const { n, dmg, born, x, last } = this.combo, t = tick - born, big = last || t < 4 ? 3 : 2;
    assets.text(ctx, String(n), x, 44 - (big - 2) * 6, { align: 'center', bold: true, scale: big, color: last ? '#ff9a3a' : YELLOW, shadow: 'outline' });
    assets.text(ctx, 'ĐÒN', x, 74, { align: 'center', bold: true, color: CREAM, shadow: 'outline' });
    assets.text(ctx, String(dmg), x, 87, { align: 'center', bold: true, color: '#ffb04a', shadow: 'outline' });
  }
  drawBeam(ctx) {
    const { x, life, color = '255,240,170' } = this.beam, w = Math.min(1, life / 10);
    for (const [r, a] of [[24, 0.25], [15, 0.4], [6, 0.8]]) { ctx.fillStyle = `rgba(${color},${a * w})`; ctx.fillRect(Math.round(x - r * w), 0, Math.round(r * 2 * w), FLOOR); }
  }
  /** Vệt trắng chĩa vào mục tiêu trên nền tối khi chí mạng. */
  drawFocus(ctx, tick) {
    const { x } = this.fighters[this.focusSide] || this.fighters.d, a = Math.min(1, this.focus / 12);
    ctx.fillStyle = `rgba(10,4,30,${0.6 * a})`; ctx.fillRect(-60, 0, 360, 240);
    for (let i = 0; i < 30; i++) {
      const t = i / 30 * 6.283 + (tick >> 2) * 0.37, r0 = 62 + (i * 37 + (tick >> 1) * 13) % 34, w = 0.012 + (i % 4) * 0.009;
      ctx.fillStyle = i % 3 ? `rgba(255,255,255,${0.55 * a})` : `rgba(255,214,90,${0.8 * a})`;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(t) * r0, CHEST + Math.sin(t) * r0);
      ctx.lineTo(x + Math.cos(t - w) * 260, CHEST + Math.sin(t - w) * 260);
      ctx.lineTo(x + Math.cos(t + w) * 260, CHEST + Math.sin(t + w) * 260);
      ctx.fill();
    }
  }
  drawBolt(ctx, { points, life, width }) {
    if (life % 4 < 1) return;
    for (const [w, c] of [[width, 'rgba(110,190,255,.7)'], [Math.max(1, width - 3), '#ffffff']]) {
      ctx.fillStyle = c;
      for (let i = 1; i < points.length; i++) {
        const [x0, y0] = points[i - 1], [x1, y1] = points[i], n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), y1 - y0)));
        for (let j = 0; j <= n; j++) ctx.fillRect(Math.round(x0 + (x1 - x0) * j / n - w / 2), Math.round(y0 + (y1 - y0) * j / n), w, 2);
      }
    }
  }
  drawRing(ctx, { x, y, life, color, big }) {
    const r = (14 - life) * (big ? 4.2 : 2.8) + 6, n = Math.ceil(r * 1.6);
    ctx.globalAlpha = life / 14;
    ctx.fillStyle = color;
    for (let i = 0; i < n; i++) { const a = i / n * 6.283; ctx.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), 2, 2); }
    ctx.globalAlpha = 1;
  }
  drawDeck(ctx) {
    ctx.fillStyle = '#2f6f9f'; ctx.fillRect(-8, 178, 256, 36);
    ctx.fillStyle = '#5aa6c8'; for (let x = this.engine.tick / 4 % 24 - 24; x < 240; x += 24) ctx.fillRect(Math.round(x), 206, 12, 1);
    ctx.fillStyle = '#5a3a1e'; ctx.fillRect(0, 180, 240, 22);
    for (let x = 0; x < 240; x += 12) { ctx.fillStyle = x % 24 ? '#a9713a' : '#b8804a'; ctx.fillRect(x, 181, 11, 18); ctx.fillStyle = '#cf9a60'; ctx.fillRect(x, 181, 11, 1); }
    ctx.fillStyle = '#3a2412'; ctx.fillRect(0, 199, 240, 3);
  }
  drawShot(ctx, assets) {
    const p = this.shot, left = p.dir < 0;
    if (p.icon) {
      ctx.save();
      ctx.translate(Math.round(p.x), Math.round(p.y));
      ctx.rotate(p.k * 9 * p.dir);
      assets.draw(ctx, p.icon, -8, -8, {});
      ctx.restore();
      return;
    }
    const x = Math.round(p.x), y = Math.round(p.y), box = (dx, dy, w, h) => ctx.fillRect(left ? x - dx - w : x + dx, y + dy, w, h);
    ctx.fillStyle = 'rgba(255,255,255,.35)'; box(-58, 0, 46, 1);   // vệt gió
    ctx.fillStyle = 'rgba(255,255,255,.6)'; box(-34, 0, 22, 1);
    ctx.fillStyle = INK; box(-17, -1, 30, 3);
    ctx.fillStyle = '#c98f50'; box(-16, 0, 24, 1);
    ctx.fillStyle = '#e8eef8'; box(8, -2, 3, 5); box(11, -1, 2, 3); box(13, 0, 2, 1); box(-18, -3, 5, 2); box(-18, 2, 5, 2);
  }
  drawTop(ctx, assets) {
    for (const f of Object.values(this.fighters)) {
      const x = this.solo ? 61 : f.left ? 2 : 121;
      panel(ctx, x, 2, 117, 24, f.u.team === 'enemy' ? 'red' : 'blue');
      const mark = f.u.element && f.u.name.length < 16, at = mark ? 21 : 7;   // tên dài thì bỏ dấu hệ, rồi bỏ cấp
      if (mark) glyph(ctx, f.u.element, x + 7, 9);
      assets.text(ctx, f.u.name, x + at, 8, { bold: true, shadow: INK });
      const level = this.levelPanel?.u === f.u ? this.levelPanel.level : f.u.level;
      if (at + f.u.name.length * 6 < 82) assets.text(ctx, `Lv${level}`, x + 109, 8, { bold: true, shadow: INK, color: GOLD, align: 'right' });
    }
  }
  drawBottom(ctx, assets) {
    const two = n => String(n).padStart(2, '0');
    ctx.fillStyle = '#0a1a48'; ctx.fillRect(0, 212, 240, 108);
    for (const f of Object.values(this.fighters)) {
      const x = this.solo ? 65 : f.left ? 2 : 128, s = this.log?.forecast[f.side], max = Math.max(f.u.stats.hp, f.hp);
      panel(ctx, x, 214, 110, 104, f.u.team === 'enemy' ? 'red' : 'blue');
      const put = (t, px, y, opt) => assets.text(ctx, t, x + px, y, { bold: true, shadow: INK, ...opt });
      put(STAT.hp, 8, 219, { color: GOLD });
      put(`${two(f.hp)}/${two(max)}`, 102, 219, { align: 'right' });
      hpBar(ctx, x + 8, 233, 94, 8, f.hp, max, f.trailHp);
      const rows = this.kind === 'heal' ? [['', ''], ['', ''], ['', '']] : [[STAT.hit, s ? `${s.hit}%` : '--'], [STAT.dmg, s ? damageText(s) : '--'], [STAT.crit, s ? `${s.crit}%` : '--']];
      rows.forEach(([k, v], i) => { put(k, 8, 246 + i * 14, { color: GOLD }); put(v, 102, 246 + i * 14, { align: 'right' }); });
      if (s?.tri) put(s.tri > 0 ? '▲' : '▼', 53, 260, { color: s.tri > 0 ? '#a8f07a' : '#ffb0a0' });
      if (f.weapon) { drawArm(ctx, assets, f.weapon, x + 5, 296); put(f.weapon.name, 27, 298, { bold: false, color: f.weapon.col || '#fff' }); }
      else put('--', 8, 298);
    }
    if (this.solo) return;
    panel(ctx, 108, 250, 24, 22, 'dark');
    assets.text(ctx, this.kind === 'heal' ? '+' : 'VS', 120, 255, { align: 'center', bold: true, color: YELLOW, shadow: INK });
  }
  drawExp(ctx, assets) {
    const p = this.expPanel;
    panel(ctx, 40, 76, 160, 40);
    assets.text(ctx, `${p.name}  EXP +${p.amount}`, 120, 81, { align: 'center', bold: true, shadow: INK });
    ctx.fillStyle = INK; ctx.fillRect(52, 99, 136, 9);
    ctx.fillStyle = '#e8b83a'; ctx.fillRect(53, 100, Math.round(134 * p.exp / 100), 7);
    ctx.fillStyle = '#ffe89a'; ctx.fillRect(53, 100, Math.round(134 * p.exp / 100), 2);
  }
  drawLevel(ctx, assets) {
    const l = this.levelPanel;
    panel(ctx, 10, 34, 220, 116);
    assets.text(ctx, 'LÊN CẤP!', 120, 38, { align: 'center', bold: true, scale: 2, color: this.engine.tick % 16 < 8 ? YELLOW : CREAM, shadow: INK });
    if (l.u.face) { ctx.fillStyle = GOLD; ctx.fillRect(18, 71, 50, 50); assets.draw(ctx, faceOf(l.u), 19, 72); }
    assets.text(ctx, `Lv ${l.level}`, 43, 126, { align: 'center', bold: true, color: GOLD, shadow: INK });
    STAT_KEYS.forEach((k, i) => {
      const x = i % 2 ? 154 : 80, y = 70 + Math.floor(i / 2) * 17, up = l.shown.has(k);
      assets.text(ctx, STAT[k], x, y, { color: GOLD, bold: true, shadow: INK });
      assets.text(ctx, l.old[k] + (up ? l.gains[k] : 0), x + 46, y, { align: 'right', bold: true, color: up ? '#a8f07a' : CREAM, shadow: INK });
      if (up) assets.text(ctx, '+1', x + 50, y, { bold: true, color: '#a8f07a', shadow: INK });
    });
  }
}
