// Réseau d'abord (les mises à jour arrivent tout de suite), copie locale si pas de connexion.
const CACHE = 'dinde-v17';
const ASSETS = ['./', 'index.html', 'style.css', 'app.js', 'config.js', 'manifest.webmanifest', 'icons/icon-192.png',
  'bg/maison.jpg', 'bg/maison2.jpg', 'bg/grange.jpg', 'bg/grange2.jpg', 'bg/pipi.jpg', 'bg/coucher2.jpg', 'bg/chaises.jpg', 'bg/boites.jpg',
  'fonts/bangers-latin-400-normal.woff2', 'fonts/comic-neue-latin-400-normal.woff2', 'fonts/comic-neue-latin-700-normal.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(fetch(url.href, { cache: 'no-cache' })
    .then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./'))));
});
