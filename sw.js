/* Opstelling · © 2026 Christian Hernandez. Alle rechten voorbehouden.
   Eerst het netwerk (altijd de nieuwste versie), zonder internet de bewaarde kopie. */
const CACHE = 'opstelling-v10';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png', './handleiding.pdf'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const fromCache = () => caches.match(req, {ignoreSearch: true})
    .then(hit => hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined));
  const fromNet = fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  });
  /* trage verbinding langs het veld: na 4 s de bewaarde kopie */
  const timeout = new Promise(resolve => setTimeout(resolve, 4000)).then(fromCache);
  e.respondWith(
    Promise.race([fromNet, timeout])
      .then(res => res || fromNet)
      .catch(() => fromCache().then(hit => hit || fromNet))
  );
});
