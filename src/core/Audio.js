// Tiếng động và nhạc nền 8-bit tạo bằng WebAudio, không cần tệp âm thanh.
import { MUSIC, parseLead, noteHz } from '../data/music.js';

const TUNES = {
  move: [[440, 0.03, 'square', 440, 0.02]],
  ok: [[620, 0.06, 'square', 880, 0.04]],
  cancel: [[420, 0.07, 'square', 260, 0.04]],
  step: [[140, 0.04, 'triangle', 90, 0.08]],
  swing: [[900, 0.12, 'sawtooth', 200, 0.03]],
  cast: [[300, 0.35, 'sine', 1200, 0.06]],
  hit: [[220, 0.18, 'sawtooth', 55, 0.1]],
  heavy: [[160, 0.3, 'sawtooth', 35, 0.14], [90, 0.35, 'square', 30, 0.08]],
  cutin: [[330, 0.09, 'square', 660, 0.05], [660, 0.35, 'sawtooth', 1320, 0.04, 0.09]],
  crit: [[1400, 0.08, 'square', 500, 0.06], [260, 0.5, 'sawtooth', 32, 0.16, 0.02], [70, 0.45, 'square', 28, 0.1, 0.02]],
  bow: [[700, 0.07, 'triangle', 1500, 0.08], [1500, 0.12, 'sine', 500, 0.03, 0.06]],
  boom: [[120, 0.45, 'sawtooth', 30, 0.14], [400, 0.2, 'square', 60, 0.05]],
  zap: [[1800, 0.07, 'sawtooth', 300, 0.07], [1500, 0.09, 'square', 200, 0.06, 0.08], [2000, 0.2, 'sawtooth', 80, 0.09, 0.16]],
  void: [[90, 0.5, 'sawtooth', 400, 0.08], [500, 0.3, 'square', 40, 0.07, 0.3]],
  slice: [[1600, 0.09, 'sawtooth', 380, 0.03]],
  thrust: [[500, 0.08, 'triangle', 1500, 0.06]],
  cleave: [[420, 0.16, 'sawtooth', 90, 0.06]],
  claw: [[1100, 0.05, 'sawtooth', 300, 0.04], [1000, 0.05, 'sawtooth', 260, 0.04, 0.05], [900, 0.07, 'sawtooth', 220, 0.04, 0.1]],
  clang: [[1900, 0.25, 'square', 1700, 0.05], [2530, 0.35, 'triangle', 2400, 0.07]],
  breath: [[90, 0.5, 'sawtooth', 160, 0.08]],
  crackle: [[2200, 0.06, 'sawtooth', 200, 0.05]],
  chime: [[1047, 0.25, 'triangle', 1047, 0.07], [1568, 0.4, 'triangle', 1568, 0.06, 0.08], [2093, 0.5, 'sine', 2093, 0.05, 0.16]],
  charge: [[220, 0.3, 'sawtooth', 880, 0.05], [330, 0.35, 'square', 1320, 0.03, 0.06]],
  rise: [[110, 1.4, 'sawtooth', 880, 0.05], [165, 1.4, 'triangle', 1320, 0.06, 0.1]],
  roar: [[70, 0.9, 'sawtooth', 220, 0.14], [105, 1, 'square', 45, 0.08, 0.1], [180, 0.7, 'sawtooth', 50, 0.08, 0.35]],
  miss: [[800, 0.14, 'sine', 350, 0.06]],
  heal: [[523, 0.14, 'triangle', 523, 0.09], [659, 0.14, 'triangle', 659, 0.09, 0.09], [784, 0.2, 'triangle', 784, 0.09, 0.18]],
  fall: [[300, 0.5, 'sawtooth', 40, 0.08]],
  break: [[1200, 0.08, 'square', 300, 0.06], [180, 0.2, 'sawtooth', 60, 0.08, 0.07]],
  coin: [[988, 0.07, 'square', 988, 0.04], [1319, 0.2, 'square', 1319, 0.04, 0.07]],
  level: [[523, 0.1, 'square', 523, 0.05], [659, 0.1, 'square', 659, 0.05, 0.1], [784, 0.1, 'square', 784, 0.05, 0.2], [1046, 0.3, 'square', 1046, 0.05, 0.3]],
  win: [[392, 0.2, 'square', 392, 0.05], [523, 0.2, 'square', 523, 0.05, 0.2], [659, 0.2, 'square', 659, 0.05, 0.4], [784, 0.6, 'square', 784, 0.05, 0.6]],
  lose: [[392, 0.3, 'triangle', 392, 0.09], [330, 0.3, 'triangle', 330, 0.09, 0.3], [262, 0.7, 'triangle', 262, 0.09, 0.6]],
};

// Tiếng xì đi kèm: dài (giây), to, tần số lọc, kiểu lọc
const HISS = {
  hit: [0.12, 0.16, 1800, 'lowpass'], heavy: [0.24, 0.2, 1200, 'lowpass'], crit: [0.24, 0.2, 1800, 'lowpass'], boom: [0.24, 0.24, 900, 'lowpass'],
  slice: [0.12, 0.12, 3500, 'highpass'], thrust: [0.08, 0.1, 2800, 'highpass'], cleave: [0.2, 0.14, 1400, 'highpass'], claw: [0.16, 0.12, 2600, 'highpass'],
  roar: [0.24, 0.24, 500, 'lowpass'], breath: [0.24, 0.2, 700, 'lowpass'], crackle: [0.08, 0.14, 4000, 'highpass'], zap: [0.2, 0.14, 2500, 'highpass'],
};

const LOOKAHEAD = 0.3;   // giây nhạc được xếp lịch trước

export class Audio {
  constructor() {
    this.on = true;
    this.musicOn = true;
    this.ctx = null;
    this.want = null;       // bản nhạc màn hình hiện tại muốn phát
    this.playing = null;
    this.position = {};     // nhớ chỗ đang phát của từng bản để quay lại không phải nghe từ đầu
    this.songs = {};
  }
  /** Trình duyệt chỉ cho phát tiếng sau thao tác của người chơi. */
  wake() {
    try {
      if (!this.ctx) {
        this.ctx = new AudioContext();
        this.master = this.ctx.createDynamicsCompressor();
        this.master.connect(this.ctx.destination);
        const n = this.ctx.sampleRate / 4, buffer = this.ctx.createBuffer(1, n, this.ctx.sampleRate), data = buffer.getChannelData(0);
        for (let i = 0; i < n; i++) data[i] = Math.random() * 2 - 1;
        this.noise = buffer;
        setInterval(() => this.schedule(), 80);
      }
      if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
    } catch { this.ctx = null; }
  }

  rest(hidden) { if (hidden) this.ctx?.suspend().catch(() => {}); else this.ctx?.resume().catch(() => {}); }

  tone(out, hz, start, length, type, volume, to = hz) {
    const osc = this.ctx.createOscillator(), gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(hz, start);
    if (to !== hz) osc.frequency.exponentialRampToValueAtTime(to, start + length);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain).connect(out);
    osc.start(start);
    osc.stop(start + length);
  }
  hiss(out, start, length, volume, cutoff, kind = 'highpass') {
    const src = this.ctx.createBufferSource(), filter = this.ctx.createBiquadFilter(), gain = this.ctx.createGain();
    src.buffer = this.noise;
    filter.type = kind;
    filter.frequency.value = cutoff;
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    src.connect(filter).connect(gain).connect(out);
    src.start(start);
    src.stop(start + length);
  }
  play(name) {
    if (!this.on || !this.ctx) return;
    const now = this.ctx.currentTime;
    for (const [from, length, type, to, volume, delay = 0] of TUNES[name]) this.tone(this.master, from, now + delay, length, type, volume, to);
    if (HISS[name]) this.hiss(this.master, now, ...HISS[name]);
  }

  /** Chọn nhạc nền; null là im lặng. */
  music(name) { this.want = name; this.schedule(); }

  song(name) {
    if (!this.songs[name]) {
      const m = MUSIC[name], { notes, steps } = parseLead(m.lead);
      this.songs[name] = { ...m, steps, at: new Map(notes.map(n => [n.step, n])), sec: 30 / m.bpm };
    }
    return this.songs[name];
  }
  schedule() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime, target = this.musicOn && !document.hidden ? this.want : null;
    if (target !== this.playing) {
      if (this.bus) {   // tắt nhanh bản cũ, kể cả các nốt đã xếp lịch
        this.position[this.playing] = this.step;
        this.bus.gain.setTargetAtTime(0, now, 0.04);
        const old = this.bus;
        setTimeout(() => old.disconnect(), 500);
        this.bus = null;
      }
      this.playing = target;
      if (target) {
        this.bus = this.ctx.createGain();
        this.bus.gain.value = this.song(target).volume;
        this.bus.connect(this.master);
        this.step = Math.floor((this.position[target] || 0) / 8) * 8;   // vào lại từ đầu ô nhịp
        this.time = now + 0.06;
      }
    }
    if (!target) return;
    const song = this.song(target);
    if (this.time < now) this.time = now + 0.05;
    while (this.time < now + LOOKAHEAD) {
      this.playStep(song, this.step % song.steps, this.time);
      this.step++;
      this.time += song.sec;
    }
  }
  playStep(song, step, t) {
    const { bus } = this, beat = step % 8, [root, third, fifth] = song.chords[Math.floor(step / 8)], sec = song.sec;
    const n = song.at.get(step);
    if (n) {
      this.tone(bus, n.hz, t, n.length * sec * 0.95 + 0.05, 'square', 0.045);
      this.tone(bus, n.hz * 1.005, t, n.length * sec * 0.9 + 0.05, 'sawtooth', 0.014);
    }
    const arp = [root, third, fifth, third][beat % 4];
    this.tone(bus, noteHz(arp) * (beat % 4 ? 1 : 2), t, sec * 0.8, 'square', 0.014);
    const bass = noteHz(root);
    if (song.bass === 'long' && beat === 0) this.tone(bus, bass, t, sec * 7.5, 'triangle', 0.13);
    if (song.bass === 'march' && beat % 2 === 0) this.tone(bus, beat === 4 ? bass * 1.5 : bass, t, sec * 1.6, 'triangle', 0.14);
    if (song.bass === 'drive') this.tone(bus, beat % 4 === 3 ? bass * 2 : bass, t, sec * 0.85, 'triangle', 0.15);
    const d = song.drums[beat];
    if (d === 'k') this.tone(bus, 150, t, 0.13, 'sine', 0.22, 42);
    if (d === 's') this.hiss(bus, t, 0.12, 0.09, 1500);
    if (d === 'h') this.hiss(bus, t, 0.035, 0.035, 7000);
  }
}
