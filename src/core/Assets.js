// Nạp manifest + atlas, vẽ sprite theo tên. Tên giống hệt tên file trong assets/sliced/.
import { RELIC_IDS } from '../data/relics.js';
import { PET_IDS } from '../data/pets.js';
import { classOf, stanceOf, styleKey, isRisen, isPromoted } from './Unit.js';
import { BOSSES } from '../data/bosses.js';
import { fuseOf } from '../data/fusions.js';
import { LATE_IDS } from '../data/divine.js';

/** Đang chơi mà mất mạng thì cứ ba giây thử lại, không để game đứng hình; lúc mở game thì báo lỗi sau vài lần. */
const loadImage = (src, tries = 3) => new Promise((ok, fail) => {
  const net = globalThis.document?.getElementById?.('net'), img = new Image();
  img.onload = () => { if (net) net.hidden = true; ok(img); };
  img.onerror = () => {
    if (--tries <= 0) return fail(new Error(`Không nạp được ${src}`));
    if (net) net.hidden = false;
    setTimeout(() => { img.src = ''; img.src = src; }, 3000);
  };
  img.src = src;
});
const loadJson = async src => {
  const r = await fetch(src);
  if (!r.ok) throw new Error(`Không nạp được ${src} (${r.status})`);
  return r.json();
};

/** Thứ tự hàng trong assets/divine.png (BEASTS của tools/divine.py). */
const DIVINE_ROWS = ['accor', 'dean', 'lucas', 'rina', 'sisa', 'silke', 'boren'];
/** Thế có hình riêng ở từng thời đại, đúng thứ tự hàng trong assets/era/v<e>.png (tools/era/forms.py). Thế không có ở đây dùng hình gốc của thời đó. */
export const ERA_FORMS = {
  1: ['lucas_sword', 'lucas_axe', 'dean_far', 'dean_quick', 'dean_knife', 'silke_bolt', 'silke_calm', 'sisa_light', 'rina_draw', 'boren_lance', 'boren_sword'],
  2: ['lucas_sword', 'lucas_axe', 'dean_far', 'dean_knife', 'silke_bolt', 'silke_calm', 'sisa_staff', 'rina_flow', 'boren_lance', 'boren_sword'],
  3: ['lucas_sword', 'lucas_axe', 'dean_quick', 'dean_knife', 'silke_bolt', 'silke_calm', 'sisa_staff', 'rina_flow', 'boren_lance', 'boren_sword'],
  4: ['lucas_sword', 'lucas_axe', 'dean_quick', 'dean_knife', 'silke_fire', 'silke_calm', 'sisa_staff', 'rina_flow', 'boren_lance', 'boren_sword'],
  5: ['lucas_sword', 'lucas_axe', 'dean_far', 'dean_knife', 'silke_fire', 'silke_bolt', 'sisa_light', 'rina_flow', 'boren_lance', 'boren_sword'],
};
const BASE_ROWS = ['accor', 'silke', 'dean', 'sisa', 'lucas', 'rina', 'boren', 'foe', 'accor_axe', 'accor_horse'];
/** Các hàng của một thời đại sau khi ghép: [{ who, sheet, row, crest }]; crest là hàng trang sức trong u<e>.png. */
export function eraRows(e) {
  const forms = ERA_FORMS[e].map((who, row) => ({ who, sheet: 'v', row }));
  if (e === 1) return [...forms, ...forms.map(f => ({ ...f, who: `${f.who}_up`, row: f.row + forms.length }))];
  const base = [...BASE_ROWS.map((who, row) => ({ who, sheet: 's', row })), ...forms];
  return [...base, ...base.filter(b => b.who !== 'foe').map((b, i) => ({ ...b, who: `${b.who}_up`, crest: i * 2 }))];
}

/** Người Phần 2 mang màu riêng để không lẫn với lính cùng hình: [ai, bộ hình gốc, màu nhuộm, ánh sáng thêm]. */
export const OWN_LOOKS = [['mai', 'dragon', '#ffb830'], ['mistking', 'mage_red', '#9a78ff', '#14102c'], ['thread', 'spirit', '#ff70b8'], ['page', 'watcher', '#f0d8a0', '#302a18'], ['moondragon', 'wyrm', '#a8c8ff', '#283858']];

/** Quân Phần 3 mượn hình: thần thú tổ là [tướng, dáng thời đại], bầy hóa dại là hàng trong foebeasts.png, thu nhỏ lại. */
export const BEAST_LOOKS = { wildtiger: ['rina', 3], wildelephant: ['boren', 2], wildeagle: ['dean', 3], wildserpent: ['silke', 3], wildqilin: ['lucas', 3], wildphoenix: ['mai', 3], wildturtle: ['mistking', 3], wilddragon: ['accor', 2], goldturtle: ['mistking', 1], ogre: ['silke', 2], nightbird: ['mai', 0] };
const PACK_LOOKS = { packwolf: 8, packfox: 0, packturtle: 9, packdragon: 10, packbird: 1, packmist: 4 };
const POSES = { hurt_0: 0, recover_0: 1, idle_0: 0, idle_1: 1, idle_2: 0, idle_3: 1, run_0: 1, atk_0: 0, atk_1: 1, atk_2: 1, atk_3: 1, atk_4: 0, raise_0: 1 };

/** Chỗ ngồi trên lưng từng thần thú: lệch trước sau và cao so với đáy hình. Con đầu ở assets/ride.png, còn lại theo thứ tự hàng của assets/mounts.png. */
const SEATS = { accor: [5, 51], dean: [-4, 64], lucas: [-11, 58], rina: [-10, 60], sisa: [-4, 57], silke: [-32, 54], boren: [-22, 70], young: [-10, 60], mai: [-4, 64], mistking: [-13, 76] };

export class Assets {
  static async load(root = '') {
    const a = new Assets();
    [a.manifest, a.fontInfo, a.fontImage] = await Promise.all([
      loadJson(root + 'assets/manifest.json'), loadJson(root + 'assets/font/pixelviet.json'), loadImage(root + 'assets/font/pixelviet.png'),
    ]);
    a.atlas = await loadImage(root + a.manifest.atlas);
    a.tinted = new Map();
    a.root = root;
    const [pets, divine, divine2, dragon, wild, ride, mounts, relics, foebeasts] = await Promise.all(['pets', 'divine', 'divine2', 'dragon', 'wild', 'ride', 'mounts', 'relics', 'era/foebeasts'].map(n => loadImage(`${root}assets/${n}.png`)));
    a.sheets = { pets, divine, divine2, dragon, wild, ride, mounts, relics, foebeasts };
    for (let i = 0; i < foebeasts.height / 146; i++) for (const f of [0, 1]) a.manifest.sprites[`foebeast_${i}_${f}`] = { sheet: 'foebeasts', x: f * 180, y: i * 146, w: 180, h: 146, fw: 180, fh: 142, ox: 0, oy: 0 };
    a.cutPets();
    a.cutDivine();
    a.cutRelics();
    a.castBeasts();
    for (const [who, from, col, glow] of OWN_LOOKS) a.dress(who, from, col, glow);
    return a;
  }
  /** Tấm pet do tools/pets.py vẽ: mỗi hàng một con, 9 ô giao tranh rồi 6 ô bản đồ. */
  cutPets() {
    const W = 104, H = 76, M = 30, put = (name, x, y, w, h, foot) => { this.manifest.sprites[name] = { sheet: 'pets', x, y, w, h, fw: w, fh: h - foot, ox: 0, oy: 0 }; };
    PET_IDS.forEach((id, r) => [1, 2, 3].forEach((stage, s) => {
      ['idle_0', 'idle_1', 'atk_0'].forEach((n, f) => put(`pet_${id}_${stage}_${n}`, (s * 3 + f) * W, r * H, W, H, 4));
      for (const f of [0, 1]) put(`petmap_${id}_${stage}_${f}`, W * 9 + (s * 2 + f) * M, r * H, M, M, 2);
    }));
  }
  /** Thần khí do tools/relics.py vẽ: mỗi hàng một món, năm dáng cỡ lớn, cỡ bay sau lưng, cỡ biểu tượng. Tâm của món ở giữa ô. */
  cutRelics() {
    RELIC_IDS.forEach((id, r) => { for (let i = 0; i < 5; i++) for (const [kind, x, w, h] of [['relic', i * 116, 116, 146], ['relicmid', 580 + i * 60, 60, 76], ['relicmap', 880 + i * 34, 34, 42]]) this.manifest.sprites[`${kind}_${id}_${i}`] = { sheet: 'relics', x, y: r * 146, w, h, fw: w, fh: h, ox: 0, oy: 0 }; });
  }
  /** Hai tấm thần thú do tools/divine.py vẽ (tấm sau là ba con của Phần 2), rồi rồng mới của Accor do tools/dragon.py vẽ và chín con dữ do tools/wild.py vẽ, đè lên con cũ: mỗi hàng một con, năm thời đại x hai nhịp, hình lớn rồi hình bản đồ. */
  cutDivine() {
    const W = 180, H = 146, M = 40;
    for (const [sheet, ids] of [['divine', DIVINE_ROWS], ['divine2', LATE_IDS], ['dragon', ['accor']], ['wild', ['dean', 'lucas', 'rina', 'sisa', 'silke', 'boren', ...LATE_IDS]]]) ids.forEach((id, r) => { for (let i = 0; i < 10; i++) for (const [kind, x, w, h] of [['divine', i * W, W, H], ['divinemap', W * 10 + i * M, M, M]]) this.manifest.sprites[`${kind}_${id}_${i >> 1}_${i % 2}`] = { sheet, x, y: r * H, w, h, fw: w, fh: h - (kind === 'divine' ? 4 : 1), ox: 0, oy: 0 }; });
    // thần thú chở người (tools/ride.py, tools/mounts.py): hàng trên là cả con, hàng dưới là yên, chân và đầu thú, vẽ đè lên người cưỡi
    for (const [n, id] of Object.keys(SEATS).entries()) for (let i = 0; i < 10; i++) for (const [r, part] of ['', 'front'].entries()) for (const [kind, x, w, h] of [['ride', i * W, W, H], ['ridemap', W * 10 + i * 48, 48, M]]) this.manifest.sprites[`${kind}${part}_${id}_${i >> 1}_${i % 2}`] = { sheet: n ? 'mounts' : 'ride', x, y: (n ? n * 2 - 2 + r : r) * H, w, h, fw: w, fh: h, ox: 0, oy: 0 };
  }
  /**
   * Người cưỡi thần thú `id`: con thú, rồi `rider(x, y, ctx)` vẽ người (chỉ phần trên yên), rồi yên và chân đè lên. (x, y) là chỗ chân người nếu đứng trên đất.
   */
  mount(ctx, id, form, beat, x, y, { map = false, flip = false, alpha = 1, mode = null } = {}, rider) {
    const [kind, dx, seat, hip] = map ? ['ridemap', Math.round(SEATS[id][0] * 0.27), Math.round(SEATS[id][1] * 0.26), 7] : ['ride', ...SEATS[id], 28], X = x - (flip ? -dx : dx), opt = { flip, alpha, mode };
    this.stand(ctx, `${kind}_${id}_${form}_${beat}`, X, y, opt);
    if (map) {
      ctx.save();
      ctx.beginPath(); ctx.rect(x - 200, y - 400, 400, 400 - seat + 3); ctx.clip();
      rider(x, y - seat + hip, ctx);
      ctx.restore();
    } else {   // vẽ người ra tấm riêng, cho áo choàng và hào quang tan dần ở ngang yên thay vì bị cắt phẳng
      const w = 280, h = 230, cv = this.saddle = this.saddle || Object.assign(document.createElement('canvas'), { width: w, height: h }), g = cv.getContext('2d'), end = h - hip + 3;
      g.clearRect(0, 0, w, h);
      rider(w / 2, h, g);
      g.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < 22; i++) { g.fillStyle = `rgba(0,0,0,${(i + 1) / 22})`; g.fillRect(0, end - 22 + i, w / 2 - 24, 1); g.fillRect(w / 2 + 24, end - 22 + i, w / 2 - 24, 1); }
      g.fillStyle = '#000'; g.fillRect(0, end, w, h);
      g.globalCompositeOperation = 'source-over';
      ctx.drawImage(cv, Math.round(x) - w / 2, Math.round(y) - seat + hip - h);
    }
    this.stand(ctx, `${kind}front_${id}_${form}_${beat}`, X, y, opt);
  }
  /** Đặt tên bộ hình cho thần thú tổ (và dáng cuồng nộ beast_...), cùng bầy thú hóa dại thu nhỏ từ thú của trùm. */
  castBeasts() {
    const S = this.manifest.sprites, alias = (set, big, small) => {
      for (const [n, f] of Object.entries(POSES)) S[`battle_${set}_${n}`] = S[`${big}_${f}`];
      for (const kind of ['idle', 'side']) for (let i = 0; i < 4; i++) S[`map_${set}_${kind}_${i}`] = S[`${small}_${i % 2}`];
    };
    for (const [u, [id, form]] of Object.entries(BEAST_LOOKS)) { alias(`own_${u}`, `divine_${id}_${form}`, `divinemap_${id}_${form}`); }
    for (const id of Object.keys(SEATS)) alias(`beast_${id}`, `divine_${id}_4`, `divinemap_${id}_4`);
    const rows = Object.entries(PACK_LOOKS), sizes = [['pack', 116, 94, 0], ['packmap', 38, 31, 232]], cv = this.sheets.packs = document.createElement('canvas');
    cv.width = 308; cv.height = rows.length * 94;
    const g = cv.getContext('2d', { willReadFrequently: true });
    g.imageSmoothingQuality = 'high';
    rows.forEach(([u, r], i) => {
      for (const [n, w, h, x0] of sizes) for (const f of [0, 1]) {
        const x = x0 + f * w, y = i * 94;
        g.drawImage(this.sheets.foebeasts, f * 180, r * 146, 180, 146, x, y, w, h);
        S[`${n}_${u}_${f}`] = { sheet: 'packs', x, y, w, h, fw: w, fh: h - (h > 40 ? 3 : 1), ox: 0, oy: 0 };
      }
      alias(`own_${u}`, `pack_${u}`, `packmap_${u}`);
    });
    const px = g.getImageData(0, 0, cv.width, cv.height), d = px.data;
    for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : 0;   // viền gọn như hình vẽ tay
    g.putImageData(px, 0, 0);
  }
  /** Bộ hình riêng cho `who`: chép mọi khung của bộ `from`, nhuộm sang màu `col`, sáng thêm bằng `glow`. */
  dress(who, from, col, glow) {
    const key = `own_${who}`, list = Object.entries(this.manifest.sprites).filter(([n]) => ['battle', 'map'].some(k => n.startsWith(`${k}_${from}_`)) && (from.endsWith('_red') || !n.includes('_red_')));
    const c = this.sheets[key] = document.createElement('canvas'), g = c.getContext('2d');
    c.width = Math.max(...list.map(([, s]) => s.w)); c.height = list.reduce((n, [, s]) => n + s.h, 0);
    let y = 0;
    const cells = list.map(([n, s]) => { g.drawImage(this.source(s), s.x, s.y, s.w, s.h, 0, y, s.w, s.h); const cell = [n.replace(`_${from}_`, `_${key}_`), { ...s, sheet: key, x: 0, y }]; y += s.h; return cell; });
    const shape = document.createElement('canvas'); shape.width = c.width; shape.height = c.height; shape.getContext('2d').drawImage(c, 0, 0);
    for (const [op, fill] of [['color', col], ['screen', glow]]) if (fill) { g.globalCompositeOperation = op; g.fillStyle = fill; g.fillRect(0, 0, c.width, c.height); }
    g.globalCompositeOperation = 'destination-in'; g.drawImage(shape, 0, 0);
    Object.assign(this.manifest.sprites, Object.fromEntries(cells));
  }
  /** Ảnh chứa sprite: atlas chung, hoặc tấm riêng của một thời đại. */
  source(s) { return s.sheet ? this.sheets[s.sheet] : this.atlas; }
  /**
   * Nạp bộ hình giao tranh của thời đại e, mỗi hàng 9 khung 208x156. Thời 1: hình theo thế (v1).
   * Thời 2..5: s là 7 tướng, tên địch chính và Accor cầm rìu, cưỡi thú; v là các thế khác; u là lớp trang sức sau và trước của người đã thăng bậc.
   */
  async loadEra(e) {
    e = e || 1;
    const key = `era${e}`, W = 208, H = 156;
    if (this.sheets[key]) return;
    const [s, v, u] = await Promise.all((e > 1 ? ['s', 'v', 'u'] : ['', 'v', '']).map(n => n && loadImage(`${this.root}assets/era/${n}${e}.png`, Infinity)));
    const rows = eraRows(e), cv = document.createElement('canvas'), g = cv.getContext('2d');
    cv.width = W * 9; cv.height = H * rows.length;
    const names = { idle_0: 0, idle_1: 1, idle_2: 2, idle_3: 3, run_0: 4, atk_0: 5, atk_1: 5, atk_2: 4, atk_3: 6, atk_4: 7, raise_0: 8 };
    const foe = { idle_0: 0, idle_1: 1, idle_2: 2, idle_3: 3, atk_0: 5, atk_1: 5, atk_2: 8, atk_3: 8, atk_4: 8, raise_0: 8, hurt_0: 6, recover_0: 7 };
    rows.forEach(({ who, sheet, row, crest }, r) => {
      const put = (img, from) => g.drawImage(img, 0, from * H, W * 9, H, 0, r * H, W * 9, H), img = sheet === 's' ? s : v;
      if (who === 'foe') for (let i = 0; i < 9; i++) { g.save(); g.translate((i + 1) * W, 0); g.scale(-1, 1); g.drawImage(img, i * W, row * H, W, H, 0, r * H, W, H); g.restore(); }   // địch vẽ sẵn quay trái: lật lại cho cùng hướng với mọi bộ hình khác
      else { if (crest >= 0) put(u, crest); put(img, row); if (crest >= 0) put(u, crest + 1); }
      if (crest >= 0) {   // hào quang cao hơn khung hình: cho mờ dần ở mép trên thay vì cắt ngang
        const f = g.createLinearGradient(0, r * H, 0, r * H + 16);
        f.addColorStop(0, '#000'); f.addColorStop(1, 'rgba(0,0,0,0)');
        g.globalCompositeOperation = 'destination-out'; g.fillStyle = f; g.fillRect(0, r * H, W * 9, 16); g.globalCompositeOperation = 'source-over';
      }
      for (const [n, i] of Object.entries(who === 'foe' ? foe : names)) this.manifest.sprites[`battle_${key}_${who}_${n}`] = { sheet: key, x: i * W, y: r * H, w: W, h: H, fw: W, fh: who.startsWith('accor_horse') ? 146 : 131, ox: who === 'foe' ? -5 : 5, oy: 0 };
    });
    this.sheets[key] = cv;
  }
  /** Bảy dáng hợp thể của thời đại e (tools/era/fusesheet.py): 7 khung 208x196, rồi 2 khung bản đồ 40x40. Khung cao hơn hình thường cho đủ cánh và sừng. */
  async loadFusions(e) {
    e = e || 1;
    const key = `fuse${e}`, W = 208, H = 196, M = 40;
    if (this.sheets[key]) return;
    const img = await loadImage(`${this.root}assets/era/f${e}.png`, Infinity);
    const names = { idle_0: 0, idle_1: 1, idle_2: 0, idle_3: 1, run_0: 2, atk_0: 3, atk_1: 3, atk_2: 2, atk_3: 4, atk_4: 5, raise_0: 6 };
    DIVINE_ROWS.forEach((id, r) => {
      const put = (name, x, w, h, fh, ox = 0) => { this.manifest.sprites[name] = { sheet: key, x, y: r * H, w, h, fw: w, fh, ox, oy: 0 }; };
      for (const [n, i] of Object.entries(names)) put(`battle_${key}_${id}_${n}`, i * W, W, H, 171, 5);
      for (const kind of ['idle', 'side']) for (let i = 0; i < 4; i++) put(`map_${key}_${id}_${kind}_${i}`, W * 7 + (i % 2) * M, M, M, M);
    });
    this.sheets[key] = img;
  }
  /**
   * Hình của ba tướng Phần 2 có trong `units` (tools/era/late.py): hàng đầu là áo thăng bậc, năm hàng sau là năm dáng hợp thể.
   * Mỗi hàng 7 khung 208x196 rồi 2 khung bản đồ 40x40, giống tấm hợp thể của bảy tướng.
   */
  async loadLate(units) {
    const W = 208, H = 196, M = 40, names = { idle_0: 0, idle_1: 1, idle_2: 0, idle_3: 1, run_0: 2, atk_0: 3, atk_1: 3, atk_2: 2, atk_3: 4, atk_4: 5, raise_0: 6 };
    await Promise.all(LATE_IDS.filter(id => units.some(u => u.defId === id && u.team === 'player') && !this.sheets[`late_${id}`]).map(async id => {
      const sheet = `late_${id}`, img = await loadImage(`${this.root}assets/era/${sheet}.png`, Infinity);
      const saddle = id === 'mai' ? this.sheets.saddle_mai = await loadImage(`${this.root}assets/era/saddle_mai.png`, Infinity) : null;   // Mai lúc cưỡi phụng: bỏ con rồng vàng
      for (let r = saddle ? -1 : 0; r < 6; r++) {
        const own = r < 0 ? 'saddle_mai' : sheet, set = r > 0 ? `fuse${r}_${id}` : own, cutTop = r > 0 ? 0 : 40, put = (name, x, y, w, h, fh, ox = 0) => { this.manifest.sprites[name] = { sheet: own, x, y, w, h, fw: w, fh, ox, oy: 0 }; };
        for (const [n, i] of Object.entries(names)) put(`battle_${set}_${n}`, i * W, Math.max(0, r) * H + cutTop, W, H - cutTop, 171 - cutTop, 5);
        for (const kind of ['idle', 'side']) for (let i = 0; i < 4; i++) put(`map_${set}_${kind}_${i}`, W * 7 + (i % 2) * M, Math.max(0, r) * H, M, M, M);
      }
      this.sheets[sheet] = img;
    }));
  }
  /** Trùm khổng lồ của thời đại e (tools/titans.py): hàng trên 8 ô bản đồ 240x160, hàng dưới 6 ô giao tranh 240x196. */
  async loadTitan(id) {
    if (this.sheets[id]) return;
    const img = await loadImage(`${this.root}assets/era/${id}.png`, Infinity), W = 240, e = id.slice(5);
    const put = (name, x, y, h) => { this.manifest.sprites[name] = { sheet: id, x: x * W, y, w: W, h, fw: W, fh: h - 5, ox: 0, oy: 0 }; };
    ['body_0', 'body_1', 'open_0', 'open_1', 'left_0', 'right_0', 'left_1', 'right_1'].forEach((n, i) => put(`${id}_${n}`, i, 0, 160));
    for (const [look, idle, swing, hurt] of [[id, 0, 2, 1], [`${id}x`, 3, 4, 5]])
      for (const [n, i] of Object.entries({ idle_0: idle, idle_1: idle + 1, idle_2: idle, idle_3: idle + 1, run_0: idle, atk_0: swing, atk_1: swing, atk_2: swing, atk_3: idle, atk_4: idle, raise_0: swing, hurt_0: hurt, recover_0: idle })) for (const kind of ['battle', 'map']) put(`${kind}_era${e}_${look}_${n}`, i, 160, 196);
    this.sheets[id] = img;
  }
  has(name) { return name in this.manifest.sprites; }
  count(group) { return this.manifest.groups[group]?.length || 0; }

  /** Vẽ sprite, góc trên trái tại (x, y). mode: 'gray' | 'white' | 'red' | 'blue' | 'gold' cho bản đổi màu. */
  draw(ctx, name, x, y, { flip = false, alpha = 1, mode = null, scale = 1 } = {}) {
    const s = this.manifest.sprites[name];
    if (!s) throw new Error(`Thiếu sprite ${name}`);
    const src = mode ? this.recolored(name, s, mode) : this.source(s);
    const sx = mode ? 0 : s.x, sy = mode ? 0 : s.y, ox = (s.ox || 0) * scale, oy = (s.oy || 0) * scale;   // ox, oy: phần trống đã cắt khi đóng gói
    x = Math.round(x); y = Math.round(y);
    const old = ctx.globalAlpha;
    ctx.globalAlpha = old * alpha;
    if (flip) {
      ctx.save();
      ctx.translate(x + (s.fw || s.w) * scale, y);
      ctx.scale(-1, 1);
      ctx.drawImage(src, sx, sy, s.w, s.h, ox, oy, s.w * scale, s.h * scale);
      ctx.restore();
    } else ctx.drawImage(src, sx, sy, s.w, s.h, x + ox, y + oy, s.w * scale, s.h * scale);
    ctx.globalAlpha = old;
  }
  /** Vẽ theo điểm neo giữa cạnh dưới (bàn chân) tại (x, y). */
  stand(ctx, name, x, y, opt) {
    const s = this.manifest.sprites[name];
    if (!s) throw new Error(`Thiếu sprite ${name}`);
    this.draw(ctx, name, x - (s.fw || s.w) / 2, y - (s.fh || s.h), opt);
  }
  /**
   * Vẽ nhân vật giao tranh có biến dạng, để một khung hình tĩnh vẫn chuyển động.
   * lean: ngả người về phía trước (số điểm ảnh ở đỉnh đầu). breath: thân trên hạ xuống; head: riêng phần đầu.
   * squash: < 1 là nén người xuống, > 1 là vươn lên.
   */
  actor(ctx, name, x, y, { flip = false, mode = null, alpha = 1, lean = 0, breath = 0, head = 0, squash = 1 } = {}) {
    const s = this.manifest.sprites[name];
    if (!s) throw new Error(`Thiếu sprite ${name}`);
    const src = mode ? this.recolored(name, s, mode) : this.source(s);
    const sx = mode ? 0 : s.x, sy = mode ? 0 : s.y, left = s.ox - s.fw / 2, bottom = s.fh - s.oy;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale((flip ? -1 : 1) * (1 + (1 - squash) * 0.7), squash);
    const shift = j => {   // độ lệch của hàng j tính từ trên xuống
      const up = (bottom - j) / 80;
      return [Math.round(lean * Math.max(0, up) ** 1.4), up > 0.68 ? head : up > 0.36 ? breath : 0];
    };
    // Vẽ từ chân lên thành từng dải cùng độ lệch; dải trên đè lên dải dưới nên không hở.
    for (let end = s.h; end > 0;) {
      const [dx, dy] = shift(end - 1);
      let from = end - 1;
      while (from > 0) { const [a, b] = shift(from - 1); if (a !== dx || b !== dy) break; from--; }
      const n = end - from + (end < s.h ? 1 : 0);   // chờm 1 hàng để hai dải lệch nhau không hở khe
      ctx.drawImage(src, sx, sy + from, s.w, n, left + dx, from - bottom + dy, s.w, n);
      end = from;
    }
    ctx.restore();
  }
  /** Tan biến theo từng dòng điểm ảnh, k chạy 0 -> 1. drift là hướng gió. */
  dissolve(ctx, name, x, y, k, { flip = false, drift = 1 } = {}) {
    const s = this.manifest.sprites[name], src = k < 0.35 ? this.recolored(name, s, 'white') : this.source(s);
    const [ox, oy] = k < 0.35 ? [0, 0] : [s.x, s.y];
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y) - s.fh + s.oy);
    if (flip) ctx.scale(-1, 1);
    for (let j = 0; j < s.h; j++) {
      const r = Math.abs(Math.sin(j * 91.7) * 437.5) % 1, t = Math.max(0, (k * 1.5 - (j / s.h) * 0.5) / (0.35 + r * 0.65));
      if (t >= 1) continue;
      ctx.globalAlpha = 1 - t;
      ctx.drawImage(src, ox, oy + j, s.w, 1, Math.round(s.ox - s.fw / 2 + (flip ? -drift : drift) * t * t * 40 * (r + 0.3)), Math.round(j - t * t * 22 * r), s.w, 1);
    }
    ctx.restore();
  }
  recolored(name, s, mode) {
    const key = `${mode}:${name}`;
    let c = this.tinted.get(key);
    if (c) return c;
    c = document.createElement('canvas');
    c.width = s.w; c.height = s.h;
    const g = c.getContext('2d');
    g.drawImage(this.source(s), s.x, s.y, s.w, s.h, 0, 0, s.w, s.h);
    if (mode === 'gray') {
      g.globalCompositeOperation = 'saturation'; g.fillStyle = '#888'; g.fillRect(0, 0, s.w, s.h);
      g.globalCompositeOperation = 'destination-in';
      g.drawImage(this.source(s), s.x, s.y, s.w, s.h, 0, 0, s.w, s.h);
    } else if (mode.startsWith('light')) {   // 'light#rrggbb': nhuộm theo ánh sáng của cảnh
      g.globalCompositeOperation = 'multiply'; g.fillStyle = mode.slice(5); g.fillRect(0, 0, s.w, s.h);
      g.globalCompositeOperation = 'destination-in';
      g.drawImage(this.source(s), s.x, s.y, s.w, s.h, 0, 0, s.w, s.h);
    } else {
      g.globalCompositeOperation = 'source-in';
      g.fillStyle = mode[0] === '#' ? mode : { white: '#fff', red: '#ff4a3a', blue: '#6ab4ff', gold: '#ffd84a' }[mode];
      g.fillRect(0, 0, s.w, s.h);
    }
    this.tinted.set(key, c);
    return c;
  }

  /** Tên bộ hình của một nhân vật: quân địch dùng bản đỏ nếu có. kind: 'map' | 'battle'. */
  unitSet(u, kind) {
    if (u.ride && stanceOf(u) === 'LANCE') u = { ...u, bag: [] };   // trên lưng rồng thì không vẽ ngựa
    const fused = fuseOf(u), fuse = fused && `${kind}_fuse${fused.form + 1}_${fused.id}`;
    if (fuse && this.has(`${fuse}_idle_0`)) return fuse;
    if (u.ride && this.has(`${kind}_saddle_${u.defId}_idle_0`)) return `${kind}_saddle_${u.defId}`;
    if (isRisen(u) && ['AXE', 'LANCE'].indexOf(stanceOf(u)) < 0 && this.has(`${kind}_late_${u.defId}_idle_0`)) return `${kind}_late_${u.defId}`;
    if (!u.fury && this.has(`${kind}_own_${u.defId}_idle_0`)) return `${kind}_own_${u.defId}`;
    const key = u.defId === 'accor' ? null : styleKey(u)?.toLowerCase(), first = names => names.find(n => this.has(`${n}_idle_0`));
    if (u.era) {
      const base = `${kind}_era${u.era}_${u.look || u.defId}${{ AXE: '_axe', LANCE: '_horse' }[stanceOf(u)] || ''}`, up = isRisen(u) ? '_up' : '';
      const own = first([`${base}_${key}${up}`, `${base}${up}`]);
      if (own || !u.defId || u.look) return own || base;   // Accor trẻ, Mai, Varkas không có áo thời sau: dùng hình của lớp
    }
    const own = key && first([`${kind}_era1_${u.defId}_${key}${isPromoted(u) ? '_up' : ''}`]);
    if (own) return own;
    if (u.fury) return `${kind}_${BOSSES[u.defId].form}`;
    const base = `${kind}_${classOf(u).sprite}`;
    return u.team === 'enemy' && this.has(`${base}_red_idle_0`) ? `${base}_red` : base;
  }

  text(ctx, str, x, y, { color = '#fff', bold = false, align = 'left', shadow = null, scale = 1 } = {}) {
    const f = this.fontInfo, chars = [...String(str)];
    const adv = f.w * scale, width = chars.length * adv;
    x = Math.round(align === 'center' ? x - width / 2 : align === 'right' ? x - width : x);
    y = Math.round(y) - f.head * scale;   // y là đỉnh dòng 12px, phần dấu nhô lên trên
    const paint = (sheet, ox, oy) => chars.forEach((c, i) => {
      if (c === ' ') return;
      const k = Math.max(0, f.chars.indexOf(c) < 0 ? f.chars.indexOf('?') : f.chars.indexOf(c));
      ctx.drawImage(sheet, k % f.cols * f.w, (Math.floor(k / f.cols) + (bold ? f.rows : 0)) * f.h, f.w, f.h, x + i * adv + ox, y + oy, adv, f.h * scale);
    });
    if (shadow === 'outline') {
      const dark = this.font('#1a1010');
      for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) paint(dark, ox * scale, oy * scale);
    } else if (shadow) paint(this.font(shadow), scale, scale);
    paint(this.font(color), 0, 0);
    return width;
  }
  font(color) {
    const key = `font:${color}`;
    let c = this.tinted.get(key);
    if (c) return c;
    c = document.createElement('canvas');
    c.width = this.fontImage.width; c.height = this.fontImage.height;
    const g = c.getContext('2d');
    g.drawImage(this.fontImage, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = color;
    g.fillRect(0, 0, c.width, c.height);
    this.tinted.set(key, c);
    return c;
  }
}

/** Ngắt dòng theo số ký tự (phông đơn cách, 6px mỗi chữ). */
export function wrap(str, cols) {
  const lines = [''];
  for (const word of str.split(' ')) {
    const line = lines[lines.length - 1];
    if (!line) lines[lines.length - 1] = word;
    else if (line.length + 1 + word.length <= cols) lines[lines.length - 1] = `${line} ${word}`;
    else lines.push(word);
  }
  return lines;
}
