// 一度読んだ素材を端末に残し、次からすぐ始められるようにする
const N='momo-590acf4c89',K=/\/(tex|snd|font|img)\/|\/(game|net|chunk)-[A-Z0-9]+\.js$/;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==N&&x.startsWith('momo-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||e.request.headers.has('range')||/\/snd\/m\d/.test(u.pathname)||!K.test(u.pathname))return;
  e.respondWith(caches.open(N).then(async c=>await c.match(e.request)||fetch(e.request).then(r=>{if(r.status===200)c.put(e.request,r.clone());return r})))});
