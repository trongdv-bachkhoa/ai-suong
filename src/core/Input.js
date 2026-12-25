// Gom bàn phím, chuột, cảm ứng và bàn phím ảo thành sự kiện chung: key(action), move(x, y), click(x, y).
import { WIDTH, HEIGHT } from './Engine.js';

const KEYS = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  z: 'ok', Z: 'ok', Enter: 'ok', ' ': 'ok', x: 'cancel', X: 'cancel', Escape: 'cancel', Backspace: 'cancel',
  q: 'next', Q: 'next',
};
const REPEAT = new Set(['up', 'down', 'left', 'right']);

export function bindInput(engine, pad) {
  const { canvas, audio } = engine;
  addEventListener('keydown', e => {
    const action = KEYS[e.key];
    if (!action || e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.activeElement?.closest?.('#pad') && (e.key === 'Enter' || e.key === ' ')) return;
    e.preventDefault();
    audio.wake();
    if (!e.repeat || REPEAT.has(action)) engine.send('key', action);
  });
  const at = e => {
    const r = canvas.getBoundingClientRect();
    return [Math.floor((e.clientX - r.left) / r.width * WIDTH), Math.floor((e.clientY - r.top) / r.height * HEIGHT)];
  };
  canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') engine.send('move', ...at(e)); });
  canvas.addEventListener('click', e => { audio.wake(); engine.send('click', ...at(e)); });
  canvas.addEventListener('contextmenu', e => { e.preventDefault(); engine.send('key', 'cancel'); });
  pad.addEventListener('click', e => {
    const action = e.target.closest('[data-key]')?.dataset.key;
    if (action) { audio.wake(); engine.send('key', action); }
  });
}
