/* Shows your newest files when online; keeps a copy of the app screens for opening offline. Videos are not stored. */
const CACHE = 'sanandita-v4';
const CORE = ['./', 'index.html', 'config.js', 'css/theme.css', 'css/animations.css', 'css/app.css', 'css/pink.css', 'js/scene.js', 'js/effects.js', 'js/creatures.js', 'js/app.js', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || r.headers.has('range') || /\.(mp4|webm|mp3)$/i.test(new URL(r.url).pathname)) return;
  e.respondWith(fetch(r).then(res => { if (res.status === 200 && new URL(r.url).origin === location.origin) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); } return res; }).catch(() => caches.match(r)));
});
