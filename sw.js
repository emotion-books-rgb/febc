/* 빛을 따라서 앱 — 항상 최신 페이지를 먼저 보여주고, 인터넷이 끊겼을 때만 저장본을 엽니다. */
const CACHE = 'febc-app-v1';
const FILES = ['/', '/manifest.json', '/icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE)
    .then(c => Promise.allSettled(FILES.map(f => c.add(f))))
    .then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // 공유 링크(?v=...)는 모두 같은 페이지이므로 한 벌만 저장
  const path = new URL(req.url).pathname;
  const key = path === '/' || path === '/index.html' ? '/' : path;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req);
      if (res.ok) e.waitUntil(cache.put(key, res.clone()));
      return res;
    } catch (err) {
      return (await cache.match(key)) || Response.error();
    }
  })());
});
