// Âm thanh 8-bit tạo bằng WebAudio, không cần tệp âm thanh.
const TUNES = {
  move: [[440, 0.03, 'square', 440, 0.02]],
  ok: [[620, 0.06, 'square', 880, 0.04]],
  cancel: [[420, 0.07, 'square', 260, 0.04]],
  step: [[140, 0.04, 'triangle', 90, 0.08]],
  swing: [[900, 0.12, 'sawtooth', 200, 0.03]],
  cast: [[300, 0.35, 'sine', 1200, 0.06]],
  hit: [[220, 0.18, 'sawtooth', 55, 0.1]],
  crit: [[900, 0.1, 'square', 1500, 0.05], [240, 0.35, 'sawtooth', 40, 0.13, 0.05]],
  miss: [[800, 0.14, 'sine', 350, 0.06]],
  heal: [[523, 0.14, 'triangle', 523, 0.09], [659, 0.14, 'triangle', 659, 0.09, 0.09], [784, 0.2, 'triangle', 784, 0.09, 0.18]],
  fall: [[300, 0.5, 'sawtooth', 40, 0.08]],
  break: [[1200, 0.08, 'square', 300, 0.06], [180, 0.2, 'sawtooth', 60, 0.08, 0.07]],
  coin: [[988, 0.07, 'square', 988, 0.04], [1319, 0.2, 'square', 1319, 0.04, 0.07]],
  level: [[523, 0.1, 'square', 523, 0.05], [659, 0.1, 'square', 659, 0.05, 0.1], [784, 0.1, 'square', 784, 0.05, 0.2], [1046, 0.3, 'square', 1046, 0.05, 0.3]],
  win: [[392, 0.2, 'square', 392, 0.05], [523, 0.2, 'square', 523, 0.05, 0.2], [659, 0.2, 'square', 659, 0.05, 0.4], [784, 0.6, 'square', 784, 0.05, 0.6]],
  lose: [[392, 0.3, 'triangle', 392, 0.09], [330, 0.3, 'triangle', 330, 0.09, 0.3], [262, 0.7, 'triangle', 262, 0.09, 0.6]],
};

export class Audio {
  constructor() { this.on = true; this.ctx = null; }
  /** Trình duyệt chỉ cho phát tiếng sau thao tác của người chơi. */
  wake() {
    try {
      this.ctx ??= new AudioContext();
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    } catch { this.ctx = null; }
  }
  play(name) {
    if (!this.on || !this.ctx) return;
    for (const [from, length, type, to, volume, delay = 0] of TUNES[name]) {
      const osc = this.ctx.createOscillator(), gain = this.ctx.createGain(), t = this.ctx.currentTime + delay;
      osc.type = type;
      osc.frequency.setValueAtTime(from, t);
      osc.frequency.exponentialRampToValueAtTime(to, t + length);
      gain.gain.setValueAtTime(volume, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
      osc.connect(gain).connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + length);
    }
  }
}
