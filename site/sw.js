'use strict';
const SCOPE = self.registration.scope;
const PREFIX = 'muyassar:' + SCOPE + ':';
const SHELL = PREFIX + 'shell-v1';
const DATA = PREFIX + 'offline-v1';
const CORE = ['./', 'index.html', 'app.js', 'style.css', 'pwa.js', 'manifest.webmanifest', 'icon.svg'];
const absolute = path => new URL(path, SCOPE).href;
function scopedPath(url) {
  return url.startsWith(SCOPE) ? url.slice(SCOPE.length) : null;
}
function dataPath(path) {
  return typeof path === 'string' && /^(?:content\/(?:manifest|verses|readings)\.json|content\/local-review\/index\.json|content\/(?:positions|local-review)\/[a-zA-Z0-9/_-]+\.webp)$/.test(path);
}
self.addEventListener('install', event => {
  event.waitUntil(caches.open(SHELL).then(cache => cache.addAll(CORE.map(absolute))));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(PREFIX + 'shell-') && key !== SHELL) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  const path = scopedPath(req.url);
  if (req.method !== 'GET' || req.headers.has('range') || path === null) return;
  if (req.mode === 'navigate' && (path === '' || /^index\.html(?:\?.*)?$/.test(path))) {
    event.respondWith((async () => {
      const cache = await caches.open(SHELL);
      try {
        const response = await fetch(req);
        if (response.ok) await cache.put(absolute('index.html'), response.clone()).catch(() => {});
        return response;
      } catch {
        return (await cache.match(absolute('index.html'))) || Response.error();
      }
    })());
    return;
  }
  if (CORE.includes(path)) {
    event.respondWith((async () => {
      const cache = await caches.open(SHELL);
      try {
        const response = await fetch(req);
        if (response.ok) await cache.put(req, response.clone()).catch(() => {});
        return response;
      } catch {
        return (await cache.match(req)) || Response.error();
      }
    })());
    return;
  }
  if (dataPath(path)) {
    event.respondWith((async () => {
      // Only the user's explicit download stores source material.
      try { return await fetch(req); }
      catch (error) {
        const saved = await (await caches.open(DATA)).match(req);
        if (saved) return saved;
        throw error;
      }
    })());
  }
});
