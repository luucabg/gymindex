/* Only this public fallback is cached. Auth, API, RSC, photos and mutations
   always use the network. Keep this allowlist small and independent of builds. */
const CACHE = 'gymindex-public-v2';
const OFFLINE = '/offline.html';
const ICON = '/icons/icon-192.png';
const matchPublic = path => caches.match(path, { cacheName: CACHE }).catch(() => undefined);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(
    [OFFLINE, ICON].map(path => new Request(path, { cache: 'reload', credentials: 'omit', redirect: 'error' }))
  )));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('gymindex-public-') && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('message', event => {
  if (event.data === 'ACTIVATE_UPDATE') event.waitUntil(self.skipWaiting());
});
self.addEventListener('fetch', event => {
  const request = event.request, url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate' && url.pathname !== '/api' && !url.pathname.startsWith('/api/')) {
    event.respondWith(fetch(request).catch(async () => {
      const fallback = await matchPublic(OFFLINE);
      return new Response(fallback?.body ?? 'gymindex: offline', {
        status: 503,
        headers: {
          'Content-Type': fallback ? 'text/html; charset=utf-8' : 'text/plain; charset=utf-8',
          'Cache-Control': 'no-store',
          'Referrer-Policy': 'no-referrer',
          'X-Content-Type-Options': 'nosniff',
          'Content-Security-Policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
        },
      });
    }));
  } else if (url.pathname === ICON && !url.search) {
    event.respondWith(matchPublic(ICON).then(cached => cached || fetch(request)));
  }
});
