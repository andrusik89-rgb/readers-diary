const CACHE = 'reader-diary-v1.1.1';
const APP_SHELL = [
  '/readers-diary/',
  '/readers-diary/index.html',
  '/readers-diary/privacy-policy.html',
  '/readers-diary/manifest.webmanifest',
  '/readers-diary/icons/icon-192.png',
  '/readers-diary/icons/icon-512.png'
];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('reader-diary-') && key !== CACHE).map(key => caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate' && APP_SHELL.includes(url.pathname)) {
    const cachePath = url.pathname === '/readers-diary/' ? '/readers-diary/index.html' : url.pathname;
    event.respondWith(fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(cachePath, copy)).catch(() => {});
      }
      return response;
    }).catch(() => caches.match(cachePath)));
    return;
  }
  if (APP_SHELL.includes(url.pathname)) {
    event.respondWith(caches.match(request).then(cached => cached || fetch(request)));
  }
});
