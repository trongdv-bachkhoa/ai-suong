// Chọn lời nhắc cho người mới. Ghi nhớ lời đã hiện qua Save.tips nên chơi lại không bị nhắc nữa.
import { Save } from './Save.js';
import { TIPS } from '../data/tips.js';

export class Tips {
  constructor() {
    this.state = Save.readTips();
    this.shown = new Set();
    this.now = null;
  }
  get on() { return !this.state.off; }
  /** Tắt hẳn, hoặc bật lại từ đầu. */
  toggle() {
    this.state = { off: this.on, seen: [] };
    this.shown.clear();
    this.now = null;
    Save.writeTips(this.state);
  }
  /** Gọi mỗi nhịp với MapState hiện tại. */
  look(map) {
    this.now = this.on ? TIPS.find(t => !this.state.seen.includes(t.id) && t.when(map)) || null : null;
    if (this.now) this.shown.add(this.now.id);
  }
  /** Người chơi vừa xong một hành động: những lời đã hiện coi như đã học. */
  learn() {
    if (!this.shown.size) return;
    this.state.seen.push(...this.shown);
    this.shown.clear();
    Save.writeTips(this.state);
  }
}
