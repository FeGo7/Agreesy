// Agreesy Service Worker (Network-First for 100% instant UI updates, Cache for offline)
const CACHE_NAME = 'agreesy-v95';
const ASSETS = [
  './',
  './index.html',
  './css/fonts.css',
  './manifest.json?v=4',
  './icon.svg?v=4',
  './icon-64.webp',
  './icon-192.png?v=4',
  './js/bundle.min.js?v=92',
  './options_gallery/gouache/art_craft.webp',
  './options_gallery/gouache/sunset_boat.webp',
  './options_gallery/gouache/pasta.webp',
  './options_gallery/gouache/pizza.webp',
  './options_gallery/gouache/sushi.webp',
  './options_gallery/gouache/movies.webp',
  './options_gallery/gouache/chores.webp',
  './options_gallery/gouache/cocktails.webp',
  './options_gallery/gouache/vacation.webp',
  './options_gallery/gouache/gifts.webp',
  './options_gallery/gouache/cheese.webp',
  './options_gallery/gouache/ramen.webp',
  './options_gallery/gouache/salad.webp',
  './options_gallery/gouache/coffee.webp',
  './options_gallery/gouache/burger.webp',
  './options_gallery/gouache/boardgames.webp',
  './options_gallery/gouache/dining.webp',
  './options_gallery/gouache/eggs.webp',
  './options_gallery/gouache/potatoes.webp',
  './options_gallery/gouache/spa.webp',
  './options_gallery/gouache/couch.webp',
  './options_gallery/gouache/dumplings.webp',
  './options_gallery/gouache/mountains.webp',
  './options_gallery/gouache/roadtrip.webp',
  './options_gallery/gouache/icecream.webp',
  './options_gallery/gouache/beer.webp',
  './options_gallery/gouache/mystery.webp',
  './options_gallery/gouache/grill.webp',
  './options_gallery/gouache/mediterranean.webp',
  './options_gallery/gouache/culture.webp',
  './options_gallery/gouache/scifi.webp',
  './options_gallery/gouache/trophy.webp',
  './options_gallery/gouache/homecare.webp',
  './options_gallery/gouache/city.webp',
  './options_gallery/gouache/tech.webp',
  './options_gallery/gouache/bowling.webp',
  './options_gallery/gouache/soup.webp'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((k) => {
          if (k !== CACHE_NAME) {
            console.log('[SW] Purging old cache:', k);
            return caches.delete(k);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Network-First for same-origin resources; safe offline fallback for navigation only
self.addEventListener('fetch', (event) => {
  const req = event.request;
  const isSameOrigin = req.url.startsWith(self.location.origin);
  event.respondWith(
    fetch(req)
      .then((networkRes) => {
        if (isSameOrigin && networkRes && networkRes.status === 200 && req.method === 'GET') {
          const clone = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return networkRes;
      })
      .catch(() => {
        return caches.match(req, { ignoreSearch: true }).then((cached) => {
          if (cached) return cached;
          if (req.mode === 'navigate') return caches.match('./index.html');
          return new Response('', { status: 504, statusText: 'Offline' });
        });
      })
  );
});
