const V='jtm-v17',F=['./','index.html','temuan.html','korelasi.html','vendor.html','lapor.html','riwayat.html','style.css','config.js','api.js','gangguan.js','manifest.json','peta.html','petugas.html','logo-es.png','logo-danantara.png','favicon.png','profil.html','fx.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x!=='jtm-data').map(x=>caches.delete(x)))).then(()=>clients.claim())));
// tampil dari cache dulu (cepat), lalu diperbarui diam-diam; perubahan di GitHub terlihat pada bukaan berikutnya
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(caches.open(V).then(async c=>{const lama=await c.match(e.request,{ignoreSearch:true}),baru=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
  if(lama){e.waitUntil(baru.catch(()=>{}));return lama}return baru}))});
