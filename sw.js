// Pinby service worker: offline cache + notification clicks
const CACHE = 'pinby-v21';
const FILES = ['./', 'index.html', 'places.js', 'app.js', 'style.css', 'manifest.json', 'config.js', 'vendor/supabase.js',
  'vendor/maplibre-gl-csp.js', 'vendor/maplibre-gl-csp-worker.js', 'vendor/maplibre-gl.css', 'vendor/fonts/inter-latin.woff2', 'pinby-icono-192.png', 'pinby-icono-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return; // map tiles and search go to the network
  // Always check the server for a newer version (GitHub Pages lets browsers keep files for 10 minutes)
  e.respondWith(fetch(e.request.url, { cache: 'no-cache' }).then(r => {
    const copy = r.clone();
    caches.open(CACHE).then(c => c.put(e.request, copy));
    return r;
  }).catch(() => caches.match(e.request)));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const pin = e.notification.data && e.notification.data.pin;
  const target = './' + (pin ? '#pin-' + pin : '');
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) {
      c.postMessage({ type: 'open-pin', pin });
      return c.focus();
    }
    return self.clients.openWindow(target);
  }));
});
