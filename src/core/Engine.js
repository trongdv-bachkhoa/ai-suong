// Vòng lặp game cố định 60 FPS và ngăn xếp màn hình (state).
// State có thể cài: enter(), update(), still() (thay update khi hình khựng), draw(ctx), key(action), move(x, y), click(x, y), overlay = true nếu vẽ đè lên state dưới.
export const WIDTH = 240, HEIGHT = 320;
const STEP = 1000 / 60;

export class Engine {
  constructor(canvas, assets, audio) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.assets = assets;
    this.audio = audio;
    this.stack = [];
    this.timers = [];
    this.queue = [];
    this.tick = 0;
    this.speed = 1;       // tùy chọn FAST trong menu
    this.rush = 1;        // tăng tạm thời khi giữ/bấm OK lúc xem giao tranh
    this.shake = 0;       // số nhịp còn rung
    this.shakePower = 2;
    this.freeze = 0;      // khựng hình khi trúng đòn (số nhịp)
    this.slow = 1;        // < 1 là quay chậm
    this.last = 0;
    this.lag = 0;
  }
  get top() { return this.stack[this.stack.length - 1]; }

  start() {
    const frame = now => {
      this.lag += Math.min(100, now - (this.last || now));
      this.last = now;
      while (this.lag >= STEP) { this.lag -= STEP; this.step(); }
      this.render();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  step() {
    this.tick++;
    const events = this.queue;
    this.queue = [];
    for (const [type, ...args] of events) this.top?.[type]?.(...args);
    if (this.shake > 0) this.shake--;
    if (this.freeze > 0) { this.freeze -= this.speed * this.rush; this.tick--; this.top?.still?.(); return; }
    const dt = STEP * this.speed * this.rush * this.slow;
    for (const t of this.timers) {
      t.time += dt;
      t.fn?.(Math.min(1, t.time / t.length));
    }
    const done = this.timers.filter(t => t.time >= t.length);
    this.timers = this.timers.filter(t => t.time < t.length);
    done.forEach(t => t.resolve());
    this.top?.update?.();
  }
  render() {
    const { ctx } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#0b0d14';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    if (this.shake) {   // rung tắt dần
      const p = Math.max(1, Math.round(this.shakePower * Math.min(1, this.shake / 10)));
      ctx.translate(this.shake % 2 ? p : -p, (this.shake % 3 - 1) * Math.ceil(p / 2));
    }
    let from = this.stack.length - 1;
    while (from > 0 && this.stack[from].overlay) from--;
    for (const s of this.stack.slice(Math.max(0, from))) s.draw(ctx);
  }

  /** Đòn trúng: khựng `stop` nhịp rồi rung `shake` nhịp. */
  punch(stop, shake, power = 2) { this.freeze = stop; this.shake = shake; this.shakePower = power; }

  /** Đưa sự kiện nhập vào hàng đợi; state trên cùng nhận ở nhịp kế tiếp. */
  send(type, ...args) {
    if (type === 'move') this.queue = this.queue.filter(e => e[0] !== 'move');
    this.queue.push([type, ...args]);
  }
  push(state) {
    state.engine = this;
    this.stack.push(state);
    state.enter?.();
  }
  /** Mở state con và chờ nó đóng; giá trị trả về là đối số của close(). */
  open(state) {
    return new Promise(resolve => { state.resolve = resolve; this.push(state); });
  }
  close(state, result) {
    this.stack = this.stack.filter(s => s !== state);
    state.resolve?.(result);
  }
  reset(state) {
    this.stack = [];
    this.timers = [];
    this.queue = [];
    this.rush = this.slow = 1;
    this.freeze = this.shake = 0;
    this.push(state);
  }
  wait(ms) { return this.tween(ms, null); }
  tween(ms, fn) { return new Promise(resolve => this.timers.push({ time: 0, length: Math.max(1, ms), fn, resolve })); }
}
