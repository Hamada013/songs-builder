importScripts('./release.js');
const PREFIX = 'yalla-sing-', CACHE = PREFIX + self.SONGS_RELEASE.version;
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(self.SONGS_RELEASE.files.map(url => new Request(url, { cache: 'reload' }))))));
self.addEventListener('activate', event => event.waitUntil((async () => { for (const key of await caches.keys()) if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key); await self.clients.claim(); })()));
self.addEventListener('message', event => { if (event.data === 'ACTIVATE') self.skipWaiting(); });
self.addEventListener('fetch', event => {
    const url = new URL(event.request.url); if (event.request.method !== 'GET' || url.origin !== location.origin || !url.href.startsWith(self.registration.scope)) return;
    event.respondWith((async () => {
        const cache = await caches.open(CACHE), hit = event.request.mode === 'navigate' && url.pathname.endsWith('/') ? await cache.match('index.html') : await cache.match(event.request, { ignoreSearch: true });
        if (!hit) return fetch(event.request);
        // Safari plays audio only when a range request gets a 206 answer.
        const range = /bytes=(\d+)-(\d*)/.exec(event.request.headers.get('range') || ''); if (!range) return hit;
        const body = await hit.arrayBuffer(), from = Number(range[1]), to = range[2] ? Math.min(Number(range[2]), body.byteLength - 1) : body.byteLength - 1;
        return new Response(body.slice(from, to + 1), { status: 206, headers: { 'Content-Type': hit.headers.get('Content-Type') || 'audio/mp4', 'Content-Range': `bytes ${from}-${to}/${body.byteLength}`, 'Content-Length': String(to - from + 1), 'Accept-Ranges': 'bytes' } });
    })());
});
