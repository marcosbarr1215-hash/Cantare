const CACHE='cantare-fotos-2';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('cantare-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;e.respondWith(fetch(r).then(s=>{if(s.ok){const c=s.clone();caches.open(CACHE).then(a=>a.put(r,c))}return s}).catch(()=>caches.match(r,{ignoreSearch:true})))});