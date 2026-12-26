const V='cabinet-v11';
const SHELL=['./','index.html','config.js','seed.json','manifest.webmanifest','icons/icon-192.png','icons/logo.webp'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
// เมื่อมีรุ่นใหม่ ลบของเก่าแล้วเปิดหน้าที่ค้างอยู่ใหม่ให้เอง ผู้ใช้ไม่ต้องปิดเปิดแอป
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const old=(await caches.keys()).filter(x=>x.startsWith('cabinet-')&&x!==V);
  await Promise.all(old.map(x=>caches.delete(x)));
  await self.clients.claim();
  if(old.length)for(const c of await self.clients.matchAll({type:'window'}))c.navigate(c.url).catch(()=>{});
})()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  const font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(u.origin!==location.origin&&!font)return;          // ข้อมูลจากชีตไม่ผ่านแคชของ service worker
  const save=r=>{if(r.ok||r.type==='opaque'){const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));}return r;};
  e.respondWith(font
    ? caches.match(e.request).then(m=>m||fetch(e.request).then(save))
    : fetch(new Request(e.request.url,{cache:'no-cache'})).then(save)   // GitHub Pages ให้จำไฟล์ 10 นาที จึงต้องถามของใหม่ทุกครั้ง
     .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))));
});
