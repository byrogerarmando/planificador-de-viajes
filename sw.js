/* Funcionamiento sin conexión: la app, las portadas y lo ya visto
   (mapas, fuentes) quedan guardados para usarse sin internet. */
const VERSION = 'v21';
const CORE = `core-${VERSION}`;
const RUNTIME = `runtime-${VERSION}`;
const TILES = 'tiles-v1';
const MAX_TILES = 400;

// Las fotos que se guardan para usar sin conexión salen de data.js (portadas, fotos de la pareja y fondo)
self.window = self;
try { importScripts('data.js'); } catch (e) { /* sin data.js: solo la app */ }
const SEED = self.SEED || {};
const covers = [...(SEED.trips || []).map((t) => t.cover), SEED.backdrop].filter((c) => c && !c.startsWith('idb:'));
const APP_SHELL = [
  './', 'index.html', 'styles.css', 'app.js', 'data.js', 'icon.svg', 'manifest.webmanifest',
  ...(SEED.avatars || []).filter(Boolean),
  ...covers.flatMap((c) => ['p', 'm', 's'].map((v) => `${c}-${v}.jpg`))
];

self.addEventListener('install', (e) => {
  // Una por una: si falta alguna foto, la app igual queda instalada
  e.waitUntil(caches.open(CORE).then((c) => Promise.all(APP_SHELL.map((u) => c.add(u).catch(() => {}))).then(() => self.skipWaiting())));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => ![CORE, RUNTIME, TILES].includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function trimTiles() {
  const c = await caches.open(TILES);
  const keys = await c.keys();
  for (let i = 0; i < keys.length - MAX_TILES; i++) await c.delete(keys[i]);
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Teselas de mapa: primero caché, luego red
  if (/tile\.openstreetmap\.org|arcgisonline\.com/.test(url.host)) {
    e.respondWith(caches.open(TILES).then(async (c) => {
      const hit = await c.match(req);
      if (hit) return hit;
      try {
        const res = await fetch(req);
        if (res.ok || res.type === 'opaque') { c.put(req, res.clone()); trimTiles(); }
        return res;
      } catch (err) { return hit || Response.error(); }
    }));
    return;
  }

  // Datos en vivo (clima, cambio, geocodificación): siempre red
  if (url.pathname.includes('/api/sync') || url.pathname.includes('/api/foto')) return;
  if (/open-meteo\.com|er-api\.com|nominatim|dolarapi\.com|datos\.gov\.co/.test(url.host) || url.pathname.includes('/api/')) return;

  if (url.origin === location.origin) {
    // Fotos: primero caché (no cambian)
    if (url.pathname.includes('/assets/')) {
      e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CORE).then((c) => c.put(req, copy)); }
        return res;
      })));
      return;
    }
    // Código: primero red (siempre la última versión); sin conexión, la copia guardada
    e.respondWith(fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(RUNTIME).then((c) => c.put(req, copy)); }
      return res;
    }).catch(async () => (await caches.match(req, { ignoreSearch: true })) || caches.match('index.html')));
    return;
  }

  // Fuentes y Leaflet: caché con actualización en segundo plano
  if (/fonts\.(googleapis|gstatic)\.com|unpkg\.com/.test(url.host)) {
    e.respondWith(caches.open(RUNTIME).then(async (c) => {
      const hit = await c.match(req);
      const net = fetch(req).then((res) => { c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    }));
  }
});
