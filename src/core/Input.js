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
  // Ngón tay: đặt xuống là sáng mục đó, trượt để đổi, nhấc lên mới chọn. Trên bản đồ thì trượt để kéo bản đồ.
  let finger = null, touched = 0;
  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' || finger) return;
    canvas.setPointerCapture?.(e.pointerId);
    const [x, y] = at(e);
    finger = { id: e.pointerId, x, y, lx: x, ly: y, slid: false };
    if (engine.top?.menu) engine.send('move', x, y);
  });
  canvas.addEventListener('pointermove', e => {
    if (e.pointerId !== finger?.id) return;
    const [x, y] = at(e), { top } = engine;
    if (!finger.slid && Math.hypot(x - finger.x, y - finger.y) < 9) return;
    finger.slid = true;
    if (top?.pan?.(finger.lx - x, finger.ly - y)) finger.pan = true; else if (!finger.pan) engine.send('move', x, y);
    finger.lx = x; finger.ly = y;
  });
  const lift = e => {
    if (e.pointerId !== finger?.id) return;
    const f = finger, [x, y] = at(e);
    finger = null; touched = performance.now();
    audio.wake();
    if (e.type === 'pointercancel' || f.pan) return;
    if (!f.slid) engine.send('click', f.x, f.y);
    else if (engine.top?.menu?.hit(x, y) >= 0) engine.send('click', x, y);
  };
  canvas.addEventListener('pointerup', lift);
  canvas.addEventListener('pointercancel', lift);
  // Chặn cú bấm giả trình duyệt bắn thêm sau khi nhấc tay: hộp vừa mở ra sẽ bị nó bấm trúng nút
  canvas.addEventListener('touchend', e => { e.preventDefault(); audio.wake(); }, { passive: false });
  canvas.addEventListener('click', e => { if (performance.now() - touched < 700) return; audio.wake(); engine.send('click', ...at(e)); });
  canvas.addEventListener('contextmenu', e => { e.preventDefault(); if (!finger && performance.now() - touched > 700) engine.send('key', 'cancel'); });
  // Phím ảo ăn ngay khi chạm; giữ phím mũi tên thì đi tiếp
  const held = new Map();
  const drop = e => { const h = held.get(e.pointerId); if (!h) return; clearTimeout(h.timer); h.b.classList.remove('on'); held.delete(e.pointerId); audio.wake(); };
  pad.addEventListener('pointerdown', e => {
    const b = e.target.closest('[data-key]');
    if (!b) return;
    drop(e);
    const action = b.dataset.key, h = { b };
    e.preventDefault();
    b.classList.add('on');
    if (e.pointerType !== 'mouse') navigator.vibrate?.(8);
    engine.send('key', action);
    const again = () => { engine.send('key', action); h.timer = setTimeout(again, 110); };
    if (REPEAT.has(action)) h.timer = setTimeout(again, 330);
    held.set(e.pointerId, h);
  });
  for (const type of ['pointerup', 'pointercancel']) addEventListener(type, drop);
  addEventListener('blur', () => { for (const id of [...held.keys()]) drop({ pointerId: id }); });
  pad.addEventListener('contextmenu', e => e.preventDefault());
  pad.addEventListener('click', e => {   // bàn phím hoặc trình đọc màn hình bấm nút
    const action = e.target.closest('[data-key]')?.dataset.key;
    if (action && !e.detail) { audio.wake(); engine.send('key', action); }
  });
}
