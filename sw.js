const CACHE='trivia-v2-historia-2026-27-v281';
const ROOT=new URL('./',self.location.href);
const DATA=new URL('data.json?version=2026-27-prioridades-v281',ROOT).href;
const INDEX=new URL('index.html',ROOT).href;
const SHELL=[ROOT.href,INDEX,new URL('manifest.webmanifest',ROOT).href,DATA];
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(SHELL.map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  await Promise.all((await caches.keys()).filter(k=>k!==CACHE&&(k.startsWith('trivia-v2-')||k.startsWith('trivia-cache-')||k.startsWith('trivia-pwa-'))).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(url.origin!==ROOT.origin||!url.pathname.startsWith(ROOT.pathname))return;
  const isData=url.pathname===new URL('data.json',ROOT).pathname;
  const isPage=e.request.mode==='navigate'||url.pathname===ROOT.pathname||url.pathname===new URL('index.html',ROOT).pathname;
  if(isData||isPage){
    const canonical=isData?DATA:INDEX;
    e.respondWith((async()=>{
      const c=await caches.open(CACHE);
      try{
        const r=await fetch(e.request,{cache:'no-store'});
        if(!r.ok)throw Error('HTTP '+r.status);
        await c.put(canonical,r.clone());return r;
      }catch(err){return (await c.match(canonical))||Response.error()}
    })());
  }else{
    e.respondWith((async()=>{const c=await caches.open(CACHE),hit=await c.match(e.request);if(hit)return hit;const r=await fetch(e.request);if(r.ok)await c.put(e.request,r.clone());return r})());
  }
});
