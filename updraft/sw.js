const V='updraft-v4';
const CORE=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
// only clear old Updraft caches, never Vert log's
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('updraft-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const page=r.mode==='navigate'||r.url.endsWith('.html')||r.url.endsWith('/');
  e.respondWith(caches.open(V).then(async c=>{
    if(page){ // network first: always the newest app when online
      try{const res=await fetch(r,{cache:'no-cache'});if(res.ok)c.put(r,res.clone());return res}
      catch(err){return (await c.match(r,{ignoreSearch:true}))||c.match('index.html')}
    }
    const hit=await c.match(r,{ignoreSearch:true});
    const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res}).catch(()=>hit);
    return hit||net;
  }));
});
