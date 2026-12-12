const CACHE_NAME = 'am-art-academia-shell-v5';
const OFFLINE_URL = '/offline.html';
self.addEventListener('install', (event) => { event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll([OFFLINE_URL, '/manifest.webmanifest', '/brand/favicon.svg']))); self.skipWaiting(); });
self.addEventListener('activate', (event) => { event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))); self.clients.claim(); });
self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  const url = new URL(request.url);
  if (url.pathname.startsWith('/api/')) return;
  if (['/account','/admin','/sync','/collaborate','/assistant'].some((route) => url.pathname === route || url.pathname.startsWith(`${route}/`))) return;
  const isNavigation = request.mode === 'navigate';
  const isRsc = request.headers.get('RSC') === '1' || request.headers.get('Accept')?.includes('text/x-component');
  if (isNavigation || isRsc) {
    event.respondWith(fetch(request).then((response) => {
      if (response.ok) { const copy = response.clone(); void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)); }
      return response;
    }).catch(async () => (await caches.match(request)) || (isNavigation ? await caches.match(OFFLINE_URL) : Response.error())));
    return;
  }
  if (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/coloring/templates/') || url.pathname.startsWith('/brand/') || url.pathname.startsWith('/pwa/')) {
    event.respondWith(caches.match(request).then((cached) => cached || fetch(request).then((response) => { if (response.ok) { const copy = response.clone(); void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)); } return response; })));
  }
});
