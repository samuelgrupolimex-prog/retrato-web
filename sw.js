// Retrato · caché en el teléfono: modelos, motor de visión, tutorial y archivos con huella quedan guardados.
// La página (index.html) siempre se pide primero a la red para recibir actualizaciones.
const V = 'retrato-v8';
const HEAVY = /\/(models|wasm|fa|tutorial|demo|assets|voz|fonts)\//;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== V) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin || r.headers.has('range')) return;
  if (HEAVY.test(new URL(r.url).pathname) && !/manifest\.json$/.test(r.url)) {
    e.respondWith((async () => {
      const c = await caches.open(V);
      const hit = await c.match(r, { ignoreSearch: true });
      if (hit) return hit;
      const res = await fetch(r);
      if (res.ok && res.status === 200) c.put(r, res.clone()).catch(() => {});
      return res;
    })());
  } else if (r.mode === 'navigate') {
    e.respondWith(fetch(r).catch(async () => (await caches.match('./')) || (await caches.match('index.html')) || Response.error()));
    e.waitUntil(caches.open(V).then((c) => fetch(r).then((res) => res.ok && c.put('./', res)).catch(() => {})));
  }
});
