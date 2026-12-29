import { Assets } from './core/Assets.js';
import { Audio } from './core/Audio.js';
import { Engine, WIDTH, HEIGHT } from './core/Engine.js';
import { bindInput } from './core/Input.js';
import { Save } from './core/Save.js';
import { World } from './core/World.js';
import { TitleState } from './states/TitleState.js';
import { WorldState, resume } from './states/WorldState.js';
import { MapState } from './states/MapState.js';

const canvas = document.getElementById('screen'), pad = document.getElementById('pad'), keys = document.getElementById('keys');

/** Phóng to theo bội số nguyên (2x, 3x...); chỉ dùng số lẻ khi màn hình không đủ chỗ cho 2x. */
function fit() {
  const wide = Math.min(innerWidth, document.documentElement.clientWidth, screen.width || Infinity);
  const room = innerHeight - 20 - Math.max(pad.offsetHeight, 0) - (keys.offsetHeight ? keys.offsetHeight + 12 : 0);
  const k = Math.min((wide - 12) / WIDTH, room / HEIGHT);
  const zoom = k >= 2 ? Math.floor(k) : Math.min(2, Math.max(1, (wide - 12) / WIDTH));
  document.documentElement.style.setProperty('--zoom', zoom);
}
addEventListener('resize', fit);
fit();

async function boot(data) {
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0b0d14';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  try {
    const engine = new Engine(canvas, await Assets.load(), new Audio());
    bindInput(engine, pad);
    Save.restore(data?.save);
    const saved = data?.playing && Save.read();
    engine.push(saved ? resume(new World(saved)) : new TitleState());
    engine.start();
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
