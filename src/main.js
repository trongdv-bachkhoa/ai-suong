import { Assets } from './core/Assets.js';
import { Audio } from './core/Audio.js';
import { Engine, WIDTH, HEIGHT } from './core/Engine.js';
import { startApp } from './app.js';
import { bindInput } from './core/Input.js';
import { Save } from './core/Save.js';
import { World } from './core/World.js';
import { TitleState } from './states/TitleState.js';
import { WorldState, resume } from './states/WorldState.js';
import { MapState } from './states/MapState.js';

const canvas = document.getElementById('screen'), pad = document.getElementById('pad'), keys = document.getElementById('keys');
/** Chơi bằng ngón tay: app Android luôn vậy, kể cả khi máy báo là có chuột. */
const root = document.documentElement, touch = !!root.dataset.native || matchMedia('(pointer:coarse)').matches;
root.classList.toggle('touch', touch);

/** Phóng to theo bội số nguyên (2x, 3x...); chỉ dùng số lẻ khi màn hình không đủ chỗ cho 2x. */
function fit() {
  if (touch) return fitPhone();
  const wide = Math.min(innerWidth, document.documentElement.clientWidth, screen.width || Infinity);
  const room = innerHeight - 20 - Math.max(pad.offsetHeight, 0) - (keys.offsetHeight ? keys.offsetHeight + 12 : 0);
  const k = Math.min((wide - 12) / WIDTH, room / HEIGHT);
  const zoom = k >= 2 ? Math.floor(k) : Math.min(2, Math.max(1, (wide - 12) / WIDTH));
  document.documentElement.style.setProperty('--zoom', zoom);
}
/** Điện thoại: màn hình game to hết cỡ, phần còn lại chia cho phím. */
function fitPhone() {
  const css = getComputedStyle(document.body), pad = (...sides) => sides.reduce((n, s) => n + parseFloat(css[`padding${s}`]), 0), put = (k, v) => document.documentElement.style.setProperty(k, v);
  const w = document.body.clientWidth - pad('Left', 'Right'), h = document.body.clientHeight - pad('Top', 'Bottom'), wide = w > h;
  const KEYS = 3 * 40 + 6;   // phím nhỏ nhất vẫn bấm được
  let zoom = wide ? Math.min(h / HEIGHT, (w - 2 * (KEYS + 16)) / WIDTH) : Math.min(w / WIDTH, (h - KEYS - 12) / HEIGHT);
  const snap = Math.floor(zoom * devicePixelRatio) / devicePixelRatio;   // vừa khít điểm ảnh thật nếu không phải thu nhỏ nhiều
  if (snap > zoom * 0.94) zoom = snap;
  const room = wide ? Math.min(h - 24, (w - zoom * WIDTH) / 2 - 16) : Math.min(h - zoom * HEIGHT - 12, w / 2 - 14);
  put('--zoom', zoom); put('--cell', `${Math.floor(Math.max(36, Math.min(66, (room - 6) / 3)))}px`);
}
for (const e of ['resize', 'orientationchange']) addEventListener(e, fit);
fit();

async function boot(data) {
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0b0d14';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  try {
    const engine = new Engine(canvas, await Assets.load(), new Audio());
    bindInput(engine, pad);
    Save.restore(data?.save);
    startApp(engine);
    const saved = data?.playing && Save.read();
    engine.push(saved ? resume(new World(saved)) : new TitleState());
    engine.start();
    document.addEventListener('visibilitychange', () => { engine.audio.rest(document.hidden); if (!document.hidden) fit(); });   // ẩn trang thì tắt tiếng
    if (location.hash === '#debug') window.game = engine;   // xem trạng thái trong console khi phát triển
    canvas.focus({ preventScroll: true });
    window.claude?.hot?.snapshot?.(() => ({ save: Save.raw(), playing: engine.stack.some(s => s instanceof MapState || s instanceof WorldState) }));
  } catch (err) {
    keys.textContent = `Không khởi động được game: ${err.message}. Hãy mở qua máy chủ web (npm start), không mở file trực tiếp.`;
    keys.style.display = 'block';
    console.error(err);
  }
}
const hot = window.claude?.hot;
hot?.ready ? hot.ready(boot) : boot(hot?.data);
