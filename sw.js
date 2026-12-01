// Keeps a copy of the task on the iPad so it runs with no internet.
// It opens instantly from the saved copy and quietly fetches any update for next time.
const CACHE = 'shape-task-cache';
const FILES = [
  './', './index.html', './manifest.json', './icon-180.png', './icon-192.png', './icon-512.png',
  ...['kusama', 'williams', 'owen', 'ken', 'unsworth', 'olsen'].map(k => `./stimuli/artworks/${k}.jpg`),
  ...['pukumani', 'barlow', 'cossington_smith', 'hinder', 'black', 'fox'].map(k => `./stimuli/new_artworks/${k}.jpg`),
  // Add any other pictures here too, e.g. './stimuli/kitchen.jpg'
];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  const update = caches.open(CACHE).then(cache =>
    fetch(e.request, { cache: 'no-store' }).then(res => { if (res.ok) cache.put(e.request, res.clone()); return res; }).catch(() => null));
  e.waitUntil(update);
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || update.then(res => res || new Response('Offline, and this file was never saved.', { status: 503 }))));
});
