// Phần "ứng dụng" quanh game: cài ra màn hình chính, chơi khi mất mạng, tự cập nhật, mang ván sang máy khác.
import { TitleState } from './states/TitleState.js';

const PREFIX = 'ai-suong-', HEAD = 'AISUONG1:';
const installed = () => matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches && !document.fullscreenElement || navigator.standalone === true;
const apple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

// ------------------------------------------------------------ mã ván lưu
const toText = bytes => { let s = ''; for (const b of bytes) s += String.fromCharCode(b); return btoa(s); };
const pipe = async (data, stream) => new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(stream)).arrayBuffer());
/** Gói mọi ván lưu trong máy thành một đoạn chữ. */
export async function packSave(store = localStorage) {
  const all = {};
  for (let i = 0; i < store.length; i++) { const k = store.key(i); if (k.startsWith(PREFIX)) all[k] = store.getItem(k); }
  return Object.keys(all).length ? HEAD + toText(await pipe(JSON.stringify(all), new CompressionStream('gzip'))) : '';
}
/** Mở đoạn chữ đó; ném lỗi nếu hỏng. Trả về { khóa: chuỗi }. */
export async function openSave(text) {
  const code = text.replace(/\s+/g, '');
  if (!code.startsWith(HEAD)) throw new Error('không phải mã ván');
  const raw = await pipe(Uint8Array.from(atob(code.slice(HEAD.length)), c => c.charCodeAt(0)), new DecompressionStream('gzip'));
  const all = JSON.parse(new TextDecoder().decode(raw)), rows = Object.entries(all);
  if (!rows.length || !rows.every(([k, v]) => k.startsWith(PREFIX) && typeof v === 'string')) throw new Error('mã ván hỏng');
  for (const [, v] of rows) JSON.parse(v);
  return all;
}

export function startApp(engine) {
  const box = document.getElementById('app'), $ = id => document.getElementById(id), { offline, native } = document.documentElement.dataset;
  if (native) window.gameBack = () => {   // nút Back của app Android; false thì ra ngoài
    if (box?.open) box.close();
    else if (engine.top instanceof TitleState && !engine.top.picking) return false;
    else engine.send('key', 'cancel');
    return true;
  };
  if (native) { let last = null; setInterval(() => { if (engine.top !== last) { last = engine.top; console.info(`MÀN ${last?.constructor.name}`); } }, 500); }   // để tools/apk-test.sh biết game đang ở đâu
  if (!box?.showModal || (!native && (!offline || !('serviceWorker' in navigator)))) return;   // chạy thử tại máy hoặc nhúng trong trang khác
  let prompt = null, reg = null, left = null, armed = false;
  engine.app = { label: () => (native || installed() ? 'CHUYỂN VÁN' : 'CÀI GAME'), open };

  // ---------------------------------------------------------- chơi khi mất mạng
  const state = text => { $('app-state').textContent = text; };
  const tell = msg => (native ? null : navigator.serviceWorker.ready.then(r => r.active?.postMessage(msg)));
  function full() { $('app-full').hidden = true; state('Đang tải để chơi khi mất mạng: 0%'); tell('full'); }
  if (native) { state('Trọn game nằm trong app, không cần mạng.'); $('app-full').hidden = true; } else watch();
  function watch() {
    navigator.serviceWorker.addEventListener('message', ({ data }) => {
      if (data.k !== undefined) state(`Đang tải để chơi khi mất mạng: ${Math.floor(data.k * 100)}%`);
      if (data.fail) { state('Tải dở dang vì mạng yếu. Bấm để tải tiếp.'); $('app-full').hidden = false; }
      if (data.left === undefined) return;
      left = data.left;
      $('app-full').hidden = !left;
      state(left ? 'Muốn chơi khi mất mạng thì tải trọn game về máy.' : 'Đã tải xong, mất mạng vẫn chơi được.');
      if (left && installed() && !full.done) { full.done = true; full(); }
    });
    // Bản mới tải xong thì đợi tới màn hình đầu mới đổi, không cắt ngang trận đang đánh
    let fresh = false;
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && fresh) location.reload(); });
    setInterval(() => {
      if (!reg?.waiting || fresh || box.open || !(engine.top instanceof TitleState) || engine.top.picking) return;
      fresh = true;
      reg.waiting.postMessage('skip');
    }, 1500);
    navigator.serviceWorker.register(offline).then(r => { reg = r; tell('left'); }, () => { state('Trình duyệt này không cho lưu game để chơi khi mất mạng.'); $('app-full').hidden = true; });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg?.update().catch(() => {}); });
    if (installed()) navigator.storage?.persist?.().catch(() => {});
  }

  // ---------------------------------------------------------- cài đặt
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; paint(); });
  addEventListener('appinstalled', () => { prompt = null; full(); paint(); });
  function paint() {
    const inApp = !!native || installed();
    $('app-title').textContent = inApp ? 'Ải Sương trên máy' : 'Cài Ải Sương';
    $('app-install').hidden = inApp || !prompt;
    $('app-apk').hidden = true || inApp || !/Android/.test(navigator.userAgent);
    $('app-steps').hidden = inApp || !!prompt;
    $('app-steps').textContent = apple()
      ? 'iPhone, iPad: mở trang này bằng Safari, bấm nút Chia sẻ (ô vuông có mũi tên lên), chọn "Thêm vào Màn hình chính", rồi bấm "Thêm".'
      : 'Mở menu của trình duyệt (dấu ba chấm), chọn "Cài đặt ứng dụng" hoặc "Thêm vào màn hình chính".';
    $('app-move').textContent = apple()
      ? inApp ? 'Đang chơi dở trong Safari? Ở đó bấm Chép ván, rồi dán vào đây và bấm Nạp ván.' : 'Game cài ra màn hình chính có chỗ lưu riêng. Chép ván ở đây, rồi vào mục này trong game vừa cài để dán.'
      : native ? 'Đang chơi dở trên web? Ở đó vào CÀI GAME, bấm Chép ván, rồi dán vào đây và bấm Nạp ván.' : 'Đổi sang máy khác? Chép ván ở đây, rồi vào mục này trên máy mới để dán.';
    $('app-screen').hidden = inApp || !document.documentElement.requestFullscreen;
  }
  function open() { paint(); armed = false; $('app-load').textContent = 'Nạp ván'; $('app-note').textContent = ''; $('app-code').value = ''; if (left !== 0) tell('left'); box.showModal(); }
  const on = (id, fn) => $(id).addEventListener('click', fn), note = t => { $('app-note').textContent = t; };
  on('app-close', () => box.close());
  on('app-full', full);
  on('app-install', async () => { const p = prompt; prompt = null; await p?.prompt(); paint(); });
  on('app-screen', () => { box.close(); document.documentElement.requestFullscreen().catch(() => {}); });
  // ---------------------------------------------------------- chuyển ván
  on('app-copy', async () => {
    const code = await packSave().catch(() => '');
    if (!code) return note('Máy này chưa có ván nào để chép.');
    $('app-code').value = code; $('app-code').select();
    try { await navigator.clipboard.writeText(code); note('Đã chép. Mở game ở nơi mới, dán vào ô này rồi bấm Nạp ván.'); }
    catch { note('Giữ vào ô trên, chọn Sao chép, rồi dán ở nơi mới.'); }
  });
  on('app-load', async () => {
    let all;
    try { all = await openSave($('app-code').value); } catch { armed = false; $('app-load').textContent = 'Nạp ván'; return note('Mã ván chưa đúng. Dán trọn đoạn mã vào ô trên.'); }
    if (!armed && Object.keys(localStorage).some(k => k.startsWith(PREFIX))) { armed = true; $('app-load').textContent = 'Thay luôn'; return note('Ván đang có ở đây sẽ bị thay. Bấm lần nữa để đồng ý.'); }
    for (const k in all) localStorage.setItem(k, all[k]);
    location.reload();
  });
  $('app-code').addEventListener('input', () => { armed = false; $('app-load').textContent = 'Nạp ván'; });
  for (const type of ['keydown', 'keyup']) box.addEventListener(type, e => e.stopPropagation());   // gõ chữ trong hộp thì game không nghe

  // ---------------------------------------------------------- nút Back của Android: lùi trong game, không thoát ngay
  if (!native && installed() && !apple()) {
    let trapped = false;
    addEventListener('pointerup', () => { if (!trapped) { trapped = true; history.pushState({ game: 1 }, ''); } });
    addEventListener('popstate', () => { trapped = false; if (box.open) box.close(); else engine.send('key', 'cancel'); });
  }
}
