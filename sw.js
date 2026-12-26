// Zuerst das Netz (damit Updates sofort ankommen), ohne Netz die gespeicherte Fassung
const LAGER = 'moewenalarm-1';
const DATEIEN = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(LAGER).then(l => l.addAll(DATEIEN))); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(n => Promise.all(n.filter(k => k.startsWith('moewenalarm-') && k !== LAGER).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const schrift = u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
  if (u.origin !== location.origin && !schrift) return;
  const holen = () => fetch(e.request).then(a => {
    if (a.ok || a.type === 'opaque') { const k = a.clone(); e.waitUntil(caches.open(LAGER).then(l => l.put(e.request, k))); }
    return a;
  });
  const lager = () => caches.open(LAGER).then(l => l.match(e.request, { ignoreSearch: !schrift }));
  e.respondWith(schrift ? lager().then(a => a || holen()) : holen().catch(() => lager().then(a => a || Response.error())));
});
