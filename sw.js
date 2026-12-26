'use strict';
// Red primero (siempre la última versión) y copia guardada si no hay conexión.
const CACHE = 'lumbre-1';
const BASE = ['./', './estilo.css', './datos.js', './logica.js', './dibujo.js', './app.js', './manifest.webmanifest', './iconos/180.png', './iconos/192.png', './iconos/512.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('lumbre-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const guardada = () => caches.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true });
  e.respondWith((async () => {
    try {
      const r = await fetch(e.request, { cache: 'no-cache', signal: AbortSignal.timeout(4000) });
      if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copia))); }
      return r;
    } catch { return (await guardada()) || Response.error(); }
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(v => (v[0] ? v[0].focus() : self.clients.openWindow('./'))));
});
