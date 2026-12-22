const CACHE = 'cantare-v12';
const ASSETS = ['./', 'index.html', 'app.js', 'app.css', 'manifest.webmanifest',
  'react.production.min.js', 'react-dom.production.min.js', 'supabase.js',
  'icon.svg', 'assets/cantare-app-192.png', 'assets/cantare-app-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(ASSETS.map(a => c.add(a))))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('cantare-') && k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.endsWith('supabase.co') || url.hostname.includes('google.com')) return; // datos siempre en vivo
  const isOwn = url.origin === self.location.origin;
  if (isOwn && (req.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('app.js') || url.pathname.endsWith('app.css'))) {
    // red primero, caché si no hay conexión
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(ca => ca.put(req, c)); return r; })
      .catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
    return;
  }
  if (isOwn || url.hostname.includes('fonts.g')) {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { const c = res.clone(); caches.open(CACHE).then(ca => ca.put(req, c)); return res; })));
  }
});
