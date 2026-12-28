// Abre al instante con la copia guardada, con o sin internet. El navegador revisa este archivo cada vez que se abre la app: si cambió la versión, se baja entera por detrás y queda lista.
const CACHE = 'libros-__VERSION__';
const BASE = ['./', 'manifest.webmanifest', 'icono/icono-192.png', 'icono/icono-512.png', __MANIFIESTOS__];
const guardar = (c, u) => fetch(new Request(u, { cache: 'reload' })).then((r) => { if (!r.ok) throw new Error(`${r.status} ${u}`); return c.put(u, r); });
/** El idioma de la persona va aparte y con la versión en el nombre: la versión nueva se trae el suyo, para que sin internet no abra en español. */
async function lenguas(c) { const l = new Set(); for (const k of await caches.keys()) if (k.startsWith('libros-') && k !== CACHE) for (const q of await (await caches.open(k)).keys()) { const m = q.url.match(/\/idiomas\/(\w\w)-[\d.]+\.json$/); if (m) l.add(m[1]); } await Promise.all([...l].map((x) => guardar(c, `idiomas/${x}-__VERSION__.json`).catch(() => {}))); }
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => Promise.all([...BASE.map((u) => guardar(c, u)), lenguas(c)])).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((l) => Promise.all(l.filter((k) => k.startsWith('libros-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const suyo = /\/idiomas\/\w\w-[\d.]+\.json$/.test(u.pathname); if (!suyo && !BASE.some((b) => new URL(b, self.registration.scope).pathname === u.pathname)) return;
  e.respondWith(caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true }).then((y) => y || fetch(e.request).then((r) => { if (r.ok) { const d = r.clone(); e.waitUntil(c.put(e.request, d)); } return r; }))).catch(() => fetch(e.request)));
});
