/* Offline mode. After the first visit (over https), the site keeps working without internet,
   which helps new arrivals who don't have a phone plan yet.
   When you change any file, raise VERSION so phones download the new files. */
var VERSION = 'first-steps-2026-12-11-11';

var FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/style.css',
  'img/icon.svg',
  'img/icon-180.png',
  'img/icon-192.png',
  'img/icon-512.png',
  'img/qr.svg',
  'fonts/inter-latin.woff2',
  'fonts/inter-latin-ext.woff2',
  'fonts/inter-cyrillic.woff2',
  'fonts/inter-cyrillic-ext.woff2',
  'js/theme.js',
  'js/config.js',
  'js/icons.js',
  'js/i18n.js',
  'js/storage.js',
  'js/model.js',
  'js/ui.js',
  'js/map.js',
  'js/transit.js',
  'data/map-places.js',
  'vendor/leaflet/leaflet.js',
  'vendor/leaflet/leaflet.css',
  'js/router.js',
  'js/app.js',
  'js/views/onboarding.js',
  'js/views/home.js',
  'js/views/checklist.js',
  'js/views/step.js',
  'js/views/jobs.js',
  'js/views/around.js',
  'js/views/bus.js',
  'js/views/help.js',
  'js/views/settings.js',
  'data/links.js',
  'data/places.js',
  'data/steps.js',
  'data/job-boards.js',
  'data/help.js',
  'lang/en.js',
  'lang/fr.js',
  'lang/hi.js',
  'lang/pa.js',
  'lang/zh.js',
  'lang/mn.js',
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(VERSION)
      // 'reload' skips the browser's own cache, so a new VERSION always stores the newest files.
      .then(function (cache) { return cache.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); })); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

// Serve from the phone first (fast, works offline), and refresh the copy in the background.
// The bus timetable list (data/transit/index.json) asks the network first, so a new timetable
// shows up the same day; the copy on the phone is the fallback when offline.
// Live bus times come from another site (the relay) and are never stored.
self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (/\/data\/transit\/index\.json$/.test(new URL(req.url).pathname)) {
    event.respondWith(
      caches.open(VERSION).then(function (cache) {
        return fetch(req).then(function (res) {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        }).catch(function () { return cache.match(req, { ignoreSearch: true }); });
      })
    );
    return;
  }
  event.respondWith(
    caches.open(VERSION).then(function (cache) {
      return cache.match(req, { ignoreSearch: true }).then(function (cached) {
        var network = fetch(req).then(function (res) {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        }).catch(function () { return cached; });
        return cached || network;
      });
    })
  );
});
