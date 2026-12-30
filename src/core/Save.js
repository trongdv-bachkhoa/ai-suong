// Lưu trận vào localStorage đầu mỗi lượt đi. Trình duyệt chặn lưu thì game vẫn chạy bình thường.
import { CHAPTERS } from '../data/maps/index.js';

const KEY = 'ai-suong-j2me';
const TIPS = 'ai-suong-tips';
const GATES = 'ai-suong-gates';
const ENDINGS = 'ai-suong-endings';
const TOWER = 'ai-suong-tower';
const REALM = 'ai-suong-realm';
const FILMS = 'ai-suong-films';
let memory = null, tips = null, gates = null, endings = null, films = null, tower = null, realm = null;

export const Save = {
  write(state) {
    memory = JSON.stringify(state);
    try { localStorage.setItem(KEY, memory); } catch { /* chế độ riêng tư */ }
  },
  read() {
    let raw = memory;
    try { raw = localStorage.getItem(KEY) ?? memory; } catch { /* dùng bản trong bộ nhớ */ }
    try {
      const s = JSON.parse(raw);
      return s?.version === 2 && CHAPTERS[s.chapter] && Array.isArray(s.units) ? s : null;
    } catch { return null; }
  },
  clear() {
    memory = null;
    try { localStorage.removeItem(KEY); } catch { /* không có gì để xóa */ }
  },
  /** Lời nhắc cho người mới: { off, seen: [id] }. Lưu riêng vì dùng chung cho mọi ván. */
  readTips() {
    let raw = tips;
    try { raw = localStorage.getItem(TIPS) ?? tips; } catch { /* dùng bản trong bộ nhớ */ }
    try { const t = JSON.parse(raw); return { off: !!t.off, seen: Array.isArray(t.seen) ? t.seen : [] }; } catch { return { off: false, seen: [] }; }
  },
  writeTips(t) {
    tips = JSON.stringify(t);
    try { localStorage.setItem(TIPS, tips); } catch { /* chế độ riêng tư */ }
  },
  /** Những Cổng Thời Đại đã vượt: [id]. */
  readGates() {
    let raw = gates;
    try { raw = localStorage.getItem(GATES) ?? gates; } catch { /* dùng bản trong bộ nhớ */ }
    try { const g = JSON.parse(raw); return Array.isArray(g) ? g : []; } catch { return []; }
  },
  passGate(id) {
    gates = JSON.stringify([...new Set([...Save.readGates(), id])]);
    try { localStorage.setItem(GATES, gates); } catch { /* chế độ riêng tư */ }
  },
  /** Những cái kết đã thấy: [id]. */
  readEndings() {
    let raw = endings;
    try { raw = localStorage.getItem(ENDINGS) ?? endings; } catch { /* dùng bản trong bộ nhớ */ }
    try { const e = JSON.parse(raw); return Array.isArray(e) ? e : []; } catch { return []; }
  },
  passEnding(id) {
    endings = JSON.stringify([...new Set([...Save.readEndings(), id])]);
    try { localStorage.setItem(ENDINGS, endings); } catch { /* chế độ riêng tư */ }
  },
  /** Những đoạn phim đã xem: [id]. */
  readFilms() {
    let raw = films;
    try { raw = localStorage.getItem(FILMS) ?? films; } catch { /* dùng bản trong bộ nhớ */ }
    try { const f = JSON.parse(raw); return Array.isArray(f) ? f : []; } catch { return []; }
  },
  seeFilm(id) {
    films = JSON.stringify([...new Set([...Save.readFilms(), id])]);
    try { localStorage.setItem(FILMS, films); } catch { /* chế độ riêng tư */ }
  },
  /** Tháp vô tận: { best, runs, run }. run là lượt leo đang dở, null nếu không có. */
  readTower() {
    let raw = tower;
    try { raw = localStorage.getItem(TOWER) ?? tower; } catch { /* dùng bản trong bộ nhớ */ }
    try { const t = JSON.parse(raw), ok = t.run?.tower && Array.isArray(t.run.units); return { best: t.best || 0, runs: t.runs || 0, run: ok ? t.run : null }; } catch { return { best: 0, runs: 0, run: null }; }
  },
  writeTower(change) {
    tower = JSON.stringify({ ...Save.readTower(), ...change });
    try { localStorage.setItem(TOWER, tower); } catch { /* chế độ riêng tư */ }
  },
  /** Chinh Phạt: { wins, best, run }. best là số mùa ít nhất để thống nhất, 0 nếu chưa lần nào. */
  readRealm() {
    let raw = realm;
    try { raw = localStorage.getItem(REALM) ?? realm; } catch { /* dùng bản trong bộ nhớ */ }
    try { const t = JSON.parse(raw), ok = t.run?.realm?.lands && Array.isArray(t.run.units); return { wins: t.wins || 0, best: t.best || 0, run: ok ? t.run : null }; } catch { return { wins: 0, best: 0, run: null }; }
  },
  writeRealm(change) {
    realm = JSON.stringify({ ...Save.readRealm(), ...change });
    try { localStorage.setItem(REALM, realm); } catch { /* chế độ riêng tư */ }
  },
  restore(raw) { if (raw) memory = raw; },
  raw: () => memory,
};
