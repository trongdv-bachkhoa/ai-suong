// Lưu trận vào localStorage đầu mỗi lượt đi. Trình duyệt chặn lưu thì game vẫn chạy bình thường.
import { CHAPTERS } from '../data/maps/index.js';

const KEY = 'ai-suong-j2me';
let memory = null;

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
  restore(raw) { if (raw) memory = raw; },
  raw: () => memory,
};
