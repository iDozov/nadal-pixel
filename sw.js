/* Nadal Pixel — service worker.
   - index.html e o resto de páxinas: sempre da rede (así cada QR abre a última versión); só se usa a copia gardada se non hai conexión.
   - scripts con marca de versión (?v=...): da caché ao momento, porque unha marca nova é un ficheiro novo.
   - imaxes: da caché ao momento e actualízanse por detrás para a seguinte visita.
   Resultado: a segunda vez que se abre o xogo (outro QR, outra fase) cárgase case ao instante. */
const CACHE = 'np-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (u.searchParams.has('v')){
    e.respondWith(caches.open(CACHE).then(async c => {
      const v = await c.match(r); if (v) return v;
      const n = await fetch(r);
      if (n.ok){ c.put(r, n.clone()); for (const q of await c.keys()){ const qu = new URL(q.url); if (qu.pathname === u.pathname && qu.search !== u.search) c.delete(q); } }
      return n;
    }));
  } else if (/\.png$/.test(u.pathname)){
    /* imaxes: a copia gardada ao momento e, de paso, actualízase para a próxima vez */
    e.respondWith(caches.open(CACHE).then(async c => {
      const v = await c.match(r), n = fetch(r).then(x => { if (x.ok) c.put(r, x.clone()); return x; });
      if (v){ e.waitUntil(n.catch(() => {})); return v; }
      return n;
    }));
  } else if (r.mode === 'navigate'){
    e.respondWith(fetch(r).then(n => { const k = n.clone(); caches.open(CACHE).then(c => c.put(u.pathname, k)); return n; })
      .catch(() => caches.match(u.pathname)));
  }
});
