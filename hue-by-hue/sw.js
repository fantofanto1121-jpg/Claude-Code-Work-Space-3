// 一度開いた絵は通信がなくても塗れるように残す
const C='hue-10';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!=C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin||u.pathname.endsWith('.mp3'))return;
  const keep=r=>{if(r.status==200){const c=r.clone();e.waitUntil(caches.open(C).then(x=>x.put(e.request,c)))}return r};
  e.respondWith(/\/[adts]\//.test(u.pathname)?caches.match(e.request).then(h=>h||fetch(e.request).then(keep)):fetch(e.request).then(keep).catch(()=>caches.match(e.request)))});
