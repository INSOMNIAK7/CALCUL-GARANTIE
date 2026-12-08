/* Service worker — Calcul Marge & Garantie : fonctionnement hors connexion.
   La liste des fichiers et la version sont injectées par scripts/build.mjs. */
const VERSION = '1.1.0-7c7f62170b';
const CACHE = 'cmg-' + VERSION;
const FICHIERS = ["./","./apple-touch-icon.png","./chunk-CVWYIWWU.js","./chunk-NVUCYYHI.js","./chunk-O4XGJNAT.js","./chunk-SQE76S5B.js","./favicon-32.png","./icon-192.png","./icon-512.png","./index.html","./main-BU2VXLYV.js","./main-JYW4QBTZ.css","./manifest.webmanifest","./maskable-512.png"];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((cles) => Promise.all(cles.filter((k) => k.startsWith('cmg-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // aucune requête externe n'est interceptée
  // Pages : réseau d'abord (pour recevoir les mises à jour), cache sinon.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copie = res.clone();
          caches.open(CACHE).then((c) => c.put('./index.html', copie));
          return res;
        })
        .catch(() => caches.match('./index.html')),
    );
    return;
  }
  // Fichiers statiques versionnés : cache d'abord.
  e.respondWith(
    caches.match(req).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok) {
            const copie = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copie));
          }
          return res;
        }),
    ),
  );
});
