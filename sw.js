// Offline-Betrieb: Alle Dateien werden beim ersten Start gemeinsam gespeichert. VERSION und FILES schreibt tools/stamp.js.
const VERSION = 'dc71733122fd';
const FILES = ["./","manifest.webmanifest","css/app.css","fonts/figtree.woff2","fonts/zilla-600.woff2","fonts/zilla-700.woff2","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png","js/audit.js","js/bots.js","js/cards.js","js/coach.js","js/engine.js","js/glossary.js","js/lessons.js","js/main.js","js/quizzes.js","js/ranges.js","js/review.js","js/store.js","js/table.js","js/ui.js","js/widgets.js","js/zahlen.js"];
const NAME = 'poker-trainer-' + VERSION;
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('poker-trainer-') && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(NAME).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? c.match('./') : null) || fetch(e.request))));
});
