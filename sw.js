/* Service Worker for offline / 2G-speed caching (NFR.1) */
const CACHE_NAME = 'upadhisathi-v2';
const SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './assets/icon.svg',
  './css/styles.css',
  './js/i18n.js',
  './js/core.js',
  './js/data.js',
  './js/api.js',
  './js/voice.js',
  './js/onboarding.js',
  './js/screens.js',
  './js/app.js'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(SHELL_ASSETS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_NAME; })
          .map(function (k) { return caches.delete(k); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener('fetch', function (event) {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  // Never cache auth or admin API responses
  if (url.pathname.startsWith('/api/')) {
    return;
  }

  // Cache-first for app shell so 2G / offline reloads stay instant
  event.respondWith(
    caches.match(req).then(function (cached) {
      if (cached) return cached;
      return fetch(req).then(function (networkRes) {
        if (networkRes && networkRes.status === 200 && url.origin === self.location.origin) {
          const clone = networkRes.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(req, clone); });
        }
        return networkRes;
      }).catch(function () {
        return caches.match('./index.html');
      });
    })
  );
});
