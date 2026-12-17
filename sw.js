const V='finals-v25',F=['./','index.html','manifest.json','icon-pink-180.png','icon-pink-192.png','icon-pink-512.png','final-exams.ics','study-reminders.ics','jspdf.umd.min.js','pdf.min.js','pdf.worker.min.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(F.map(u=>fetch(u,{cache:'no-store'}).then(r=>c.put(u,r)))))) ;self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const same=new URL(q.url).origin===location.origin;
  e.respondWith(fetch(same?new Request(q,{cache:'no-store'}):q).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(x=>x.put(q,c))}return r}).catch(()=>caches.match(q).then(r=>r||caches.match('index.html'))))});
