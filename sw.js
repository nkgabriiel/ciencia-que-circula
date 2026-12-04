// Service worker: guarda o site no aparelho para funcionar sem internet.
// Estratégia network-first: com rede, busca sempre a versão mais nova e
// atualiza a cópia; sem rede (ou rede lenta), usa a cópia guardada.
//
// Ao adicionar arquivos novos ao site, inclua-os em FILES e aumente VERSION.

const VERSION = 'v22';
const CACHE = `ciencia-que-circula-${VERSION}`;
const NETWORK_TIMEOUT = 3500;

const FILES = [
  './',
  './index.html',
  './css/fonts.css',
  './css/style.css',
  './css/lab.css',
  './css/game.css',
  './css/rooms.css',
  './css/challenge.css',
  './css/motion.css',
  './css/mark.css',
  './css/quick.css',
  './js/botany.js',
  './js/lab.js',
  './js/game.js',
  './js/rooms.js',
  './js/challenge.js',
  './js/qr.js',
  './js/takeaway.js',
  './js/mark.js',
  './js/quick.js',
  './js/album.js',
  './js/sound.js',
  './js/app.js',
  './rules/expedition.lua',
  './vendor/fengari-web.js',
  './assets/mark.svg',
  './assets/fonts/font-0.woff2',
  './assets/fonts/font-1.woff2',
  './assets/fonts/font-2.woff2',
  './assets/fonts/font-3.woff2',
  './assets/fonts/font-4.woff2',
  './assets/fonts/field-serif.woff2',
  './assets/fitotipia-example.webp',
  './assets/fitotipia-shade.webp',
  './assets/real-fitotipia.webp',
  './assets/specimen-dried.webp',
  './assets/rooms-ibirapuera.webp',
  './assets/rooms-curation.png',
  './assets/game-cover.png',
  './assets/game-map.png',
  './assets/trail-map.png',
  './assets/trail-cabin.png',
  './assets/trail-cabin-room.png',
  './assets/trail-player.png',
  './assets/trail-iris.png',
  './assets/trail-props.png',
  './assets/trail-museum.png',
  './assets/trail-guide.png',
  './assets/trail-delton.png',
  './assets/trail-delton-portrait.png',
  './assets/trail-explorer-portrait.png',
  './assets/trail-fossil-icon.png',
  './assets/fossil-dactylioceras.webp',
  './assets/fossil-ammonite-section.webp',
  './assets/fossil-elrathia.webp',
  './assets/trail-sky.png',
  './assets/trail-terrace.png',
  './assets/trail-city-night.png',
  './assets/scope-moon.png',
  './assets/scope-belt.png',
  './assets/scope-telescope.png',
  './assets/trail-assembly.png',
  './assets/trail-gallery.png',
  './assets/game-explorer.png',
  './assets/game-biologist.png',
  './assets/lab-character-a.png',
  './assets/lab-character-b.png',
  './assets/lab-mask-mariposa.png',
  './assets/lab-mask-lua.png',
  './assets/lab-mask-ramo.png',
  './assets/leaf-guava.webp',
  './assets/leaf-guava-cut.webp',
  './assets/leaf-monstera.webp',
  './assets/leaf-monstera-cut.webp',
  './assets/leaf-pothos.webp',
  './assets/leaf-pothos-cut.webp',
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith('ciencia-que-circula-') && key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

async function fromCache(request) {
  const cache = await caches.open(CACHE);
  const match = await cache.match(request, {ignoreSearch: true});
  if (match) return match;
  // Navegação sem cópia exata (ex.: /?v=2#lab): entrega a página principal.
  if (request.mode === 'navigate') return cache.match('./index.html');
  return undefined;
}

self.addEventListener('fetch', event => {
  const {request} = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;

  event.respondWith((async () => {
    const network = fetch(request).then(async response => {
      if (response.ok && response.type === 'basic') {
        const cache = await caches.open(CACHE);
        await cache.put(request, response.clone());
      }
      return response;
    });
    // Mantém o service worker vivo até a cópia ser atualizada, mesmo se o cache responder antes.
    event.waitUntil(network.catch(() => {}));

    const timeout = new Promise(resolve => setTimeout(resolve, NETWORK_TIMEOUT));
    try {
      const response = await Promise.race([network, timeout]);
      if (response) return response;
    } catch {
      // Sem rede: cai para a cópia guardada abaixo.
    }
    const cached = await fromCache(request);
    if (cached) return cached;
    return network; // Nada guardado: espera a rede (ou falha normalmente).
  })());
});
