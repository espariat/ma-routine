const CACHE = 'ma-routine-pages-v1';
const base = new URL('./', self.location.href);
const assets = ['./','./index.html','./manifest.json','./icon.png'].map(p=>new URL(p,base).href);
self.addEventListener('install', event => event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(assets);
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const u=new URL(event.request.url);
  if(event.request.method!=='GET'||u.origin!==base.origin||!u.pathname.startsWith(base.pathname)) return;
  event.respondWith((async()=>{
    try {
      const response=await fetch(event.request);
      if(response.ok){const cache=await caches.open(CACHE);await cache.put(event.request,response.clone());}
      return response;
    } catch {
      return (await caches.match(event.request))||(event.request.mode==='navigate'?await caches.match(assets[0]):Response.error());
    }
  })());
});
