// Giữ game trong máy để chơi khi mất mạng. tools/build.mjs điền FILES: { đường dẫn: [mã băm, 1 nếu tải sau] }.
// Mỗi tệp cất theo mã băm nên bản mới chỉ tải lại những tệp đã đổi.
const FILES = {/*FILES*/};
const NAME = 'ai-suong', key = p => new URL(`${p}?v=${FILES[p][0]}`, registration.scope).href;
const core = Object.keys(FILES).filter(p => !FILES[p][1]);

async function keep(cache, p) {
  const hit = await cache.match(key(p));
  if (hit) return hit;
  const r = await fetch(new URL(p, registration.scope), { cache: 'no-cache' });
  if (!r.ok) throw new Error(`${p}: ${r.status}`);
  await cache.put(key(p), r.clone());
  return r;
}
/** Tải nhiều tệp, bốn cái một lúc. */
async function many(list, tell) {
  const cache = await caches.open(NAME), left = [...list];
  let done = 0;
  await Promise.all([0, 1, 2, 3].map(async () => { while (left.length) { await keep(cache, left.shift()); tell?.(++done / list.length); } }));
}
async function missing() {
  const cache = await caches.open(NAME), have = new Set((await cache.keys()).map(r => r.url));
  return Object.keys(FILES).filter(p => !have.has(key(p)));
}
addEventListener('install', e => e.waitUntil(many(core)));
addEventListener('activate', e => e.waitUntil((async () => {
  const cache = await caches.open(NAME), live = new Set(Object.keys(FILES).map(key));
  for (const r of await cache.keys()) if (!live.has(r.url)) await cache.delete(r);
  await clients.claim();
})()));
addEventListener('fetch', e => {
  const url = new URL(e.request.url), root = new URL(registration.scope);
  if (e.request.method !== 'GET' || url.origin !== root.origin || !url.pathname.startsWith(root.pathname)) return;
  const p = url.pathname.slice(root.pathname.length) || 'index.html';
  if (!FILES[p]) return;
  e.respondWith((async () => {
    const cache = await caches.open(NAME);
    try { return await keep(cache, p); } catch { return fetch(e.request); }
  })());
});
// 'skip': dùng bản mới ngay. 'left': còn thiếu mấy tệp. 'full': tải nốt mọi thứ, báo tiến độ về trang.
addEventListener('message', e => {
  const say = o => e.source?.postMessage(o);
  if (e.data === 'skip') skipWaiting();
  if (e.data === 'left') e.waitUntil(missing().then(m => say({ left: m.length })));
  if (e.data === 'full') e.waitUntil(missing().then(m => many(m, k => say({ k }))).then(() => say({ left: 0 }), () => say({ fail: true })));
});
