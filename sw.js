// Guarda a app no telemóvel para abrir sem internet.
// Sempre que mudares algum ficheiro e o publicares, sobe este número: é isso que faz chegar a versão nova.
const VERSAO = 'treino-v6';
const FICHEIROS = ['./', 'style.css', 'plano.js', 'app.js', 'figuras.js', 'tema.js', 'manifest.webmanifest',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png',
  'fonts/barlow-400.woff2', 'fonts/barlow-500.woff2', 'fonts/barlow-600.woff2', 'fonts/condensed-600.woff2', 'fonts/condensed-700.woff2'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSAO).then(c => c.addAll(FICHEIROS.map(f => new Request(f, { cache: 'reload' }))))));

self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('treino-') && k !== VERSAO) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('message', e => { if (e.data === 'atualizar') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSAO);
    const g = await c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true });
    return g || fetch(e.request);
  })());
});
