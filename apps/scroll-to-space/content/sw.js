const CACHE_PREFIX = 'scroll-to-space:' + self.registration.scope + ':';
const CACHE = CACHE_PREFIX + '2';
const SHELL = ['./', './index.html', './fixture.json', './rights-ledger.tsv', './data-manifest.json', './og.png', './washington-dc-ascent-v1.webp', './nasa-earth-limb.jpg'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => event.waitUntil((async () => {
  const keys = await caches.keys();
  await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE)
    .map(key => caches.delete(key)));
  await self.clients.claim();
})()));

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  const url = new URL(request.url);
  if (url.pathname.startsWith('/api/') || url.href.slice(self.registration.scope.length).startsWith('api/')
      || request.headers.has('authorization') || request.headers.has('x-eazo-session')) return;
  const isPage = request.mode === 'navigate';
  const isStatic = /\.(?:js|css|woff2?|png|jpe?g|svg|webp|json|tsv|mp4|webm|ico)$/i.test(url.pathname);
  if (!isPage && !isStatic) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (!isPage) {
      const cached = await cache.match(request);
      if (cached) return cached;
    }
    let response;
    try {
      response = await fetch(request);
    } catch (error) {
      if (isPage) return (await cache.match('./index.html')) ?? Response.error();
      throw error;
    }
    if (!isPage && response.status === 200 && !/no-store|private/i.test(response.headers.get('cache-control') ?? '')) {
      const copy = response.clone();
      event.waitUntil(cache.put(request, copy).catch(() => {}));
    }
    return response;
  })());
});
