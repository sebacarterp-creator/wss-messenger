// WSS Messenger — service worker: notificaciones push y caché básica
const CACHE = 'wss-messenger-v19';
const SHELL = ['./', './index.html', './app.js', './manifest.webmanifest', './icons/icon-192.png?v=2', './icons/logo.svg?v=2', './icons/badge-96.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Red primero para la app (siempre la versión más nueva); caché si no hay señal
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request).then((r) => r || caches.match('./index.html')))
  );
});

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { title: 'WSS Messenger', body: e.data ? e.data.text() : '' }; }
  const urgent = !!d.urgent;
  const opts = {
    body: d.body || '',
    tag: d.tag || undefined,
    renotify: true,
    icon: './icons/icon-192.png?v=2',
    badge: './icons/badge-96.png',
    data: { url: d.url || './', kind: d.kind },
    requireInteraction: urgent,
    vibrate: urgent ? [500, 200, 500, 200, 900, 300, 500] : [200, 100, 200],
    silent: false,
  };
  e.waitUntil((async () => {
    await self.registration.showNotification(d.title || 'WSS Messenger', opts);
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    wins.forEach((w) => w.postMessage({ type: 'push', payload: d }));
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const target = new URL(e.notification.data?.url || './', self.registration.scope).href;
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const w of wins) {
      if (w.url.startsWith(self.registration.scope)) {
        await w.focus();
        w.postMessage({ type: 'open', url: target });
        return;
      }
    }
    await self.clients.openWindow(target);
  })());
});
