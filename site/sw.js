'use strict';
const SCOPE = self.registration.scope;
const PREFIX = 'muyassar:' + SCOPE + ':';
const SHELL = PREFIX + 'shell-v2';
const IMPORT = PREFIX + 'import-v1';
const importMarker = new URL('__review_import__', SCOPE).href;
const DATA = PREFIX + 'offline-v1';
const CORE = ['./', 'index.html', 'app.js', 'style.css', 'pwa.js', 'manifest.webmanifest', 'icon.svg', 'review-import.js'];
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
async function importedResponse(req) {
  const cache = await caches.open(IMPORT);
  if (!(await cache.match(importMarker))) return null;
  const stored = await cache.match(req.url);
  if (!stored) return null;
  if (req.method === 'HEAD') return new Response(null, {status:200,headers:stored.headers});
  const range = req.headers.get('range');
  if (!range) return stored;
  const blob=await stored.blob(), size=blob.size;
  const match=range.match(/^bytes=(\d*)-(\d*)$/);
  if(!match || (!match[1]&&!match[2])) return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
  const start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));
  const end=match[1]&&match[2]?Math.min(size-1,Number(match[2])):size-1;
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=size||end<start)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
  return new Response(blob.slice(start,end+1,blob.type),{status:206,headers:{'Content-Type':blob.type,'Content-Range':'bytes '+start+'-'+end+'/'+size,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'}});
}
self.addEventListener('fetch', event => {
  const req = event.request;
  const path = scopedPath(req.url);
  if (path === null) return;
  const privatePath = path === 'content/local-review/index.json' || /^content\/local-review\/[a-zA-Z0-9/_-]+\.webp$/.test(path) || /^content\/originals\/[a-f0-9]{16}\.pdf$/.test(path);
  if (privatePath && ['GET','HEAD'].includes(req.method)) {
    event.respondWith((async()=>{
      const imported=await importedResponse(req);
      if(imported)return imported;
      try{return await fetch(req);}
      catch(error){
        if(req.method==='GET' && !req.headers.has('range') && dataPath(path)){
          const saved=await (await caches.open(DATA)).match(req);
          if(saved)return saved;
        }
        throw error;
      }
    })());
    return;
  }
  if (req.method !== 'GET' || req.headers.has('range')) return;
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
