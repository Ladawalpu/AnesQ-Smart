const V='cabinet-v4';
const SHELL=['./','index.html','config.js','seed.json','manifest.webmanifest','icons/icon-192.png','icons/logo.webp'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('cabinet-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  const font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(u.origin!==location.origin&&!font)return;          // ข้อมูลจากชีตไม่ผ่านแคชของ service worker
  const save=r=>{if(r.ok||r.type==='opaque'){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));}return r;};
  e.respondWith(font
    ? caches.match(e.request).then(m=>m||fetch(e.request).then(save))
    : fetch(e.request).then(save).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))));
});
