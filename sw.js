// Bildirimler ve hızlı açılış. Sayfa ve maç verisi hep önce internetten alınır, saklanan kopya yalnızca bağlantı yokken gösterilir
const DP='mx2';
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==DP).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(h){}e.waitUntil(self.registration.showNotification(d.t||'MatchXray',{body:d.b||'',icon:'/simge-192.png',badge:'/simge-192.png',lang:'tr',data:{u:/^\/(#m_[A-Za-z0-9-]{4,90})?$/.test(d.u)?d.u:'/'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=e.notification.data?.u||'/';e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(c=>new URL(c.url).pathname==='/');if(c){c.postMessage({ac:u});return c.focus()}return self.clients.openWindow(u)}))});
const uzun=r=>{const h=new Headers(r.headers);h.delete('content-encoding');h.delete('content-length');h.delete('transfer-encoding');h.set('Cache-Control','public, max-age=31536000, immutable');return new Response(r.clone().body,{status:r.status,statusText:r.statusText,headers:h})};
const koy=async(k,r)=>{if(r.ok){const c=await caches.open(DP);await c.put(k,r)}};
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin||q.headers.has('range'))return;
  // ana sayfa: internet yoksa son açılan hali
  if(q.mode==='navigate'){if(u.pathname==='/')e.respondWith(fetch(q).then(r=>{e.waitUntil(koy('/',r.clone()));return r}).catch(async h=>{const c=await caches.match('/');if(c)return c;throw h}));return}
  // yazı tipi, simge ve sürüm numaralı dosyalar: saklanan hemen açılır, arkadan yenilenir
  if(/^\/yazi\//.test(u.pathname)||/^\/(simge|logo|top)[^/]*$/.test(u.pathname)||u.searchParams.has('v')&&/\.(js|css)$/.test(u.pathname)){e.respondWith((async()=>{const c=await caches.open(DP),k=u.pathname+u.search,s=await c.match(k),y=fetch(q).then(async r=>{if(!r.ok)return r;const a=uzun(r);e.waitUntil((async()=>{for(const x of await c.keys()){const z=new URL(x.url);if(z.pathname===u.pathname&&z.search!==u.search)await c.delete(x)}await koy(k,a.clone())})());return a});if(s){e.waitUntil(y.catch(()=>{}));return s}return y})());return}
  // maç verisi: önce internet
  if(/^\/[a-z0-9-]+\.js$/.test(u.pathname))e.respondWith(fetch(q).then(r=>{e.waitUntil(koy(u.pathname,r.clone()));return r}).catch(async h=>{const s=await caches.match(u.pathname);if(s)return s;throw h}))});
