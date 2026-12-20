// Works offline. Only touches its own caches (the finals planner keeps its own).
const V='cpe341-v4',F=['./','index.html','app.js','pdf.js','questions.js','fonts.js','jspdf.umd.min.js','manifest.json','fredoka.woff2','reels.html','reels-data.js','cairo-arabic-700-normal.woff2','cairo-arabic-800-normal.woff2','nunito.woff2','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.all(F.map(u=>fetch(u,{cache:'no-store'}).then(r=>{if(!r.ok)throw Error(u);return c.put(u,r)})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('cpe341-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
  e.respondWith(fetch(new Request(q.url,{cache:'no-store'})).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(V).then(x=>x.put(q,c)))}return r}).catch(()=>caches.match(q,{ignoreSearch:true}).then(r=>r||(q.mode==='navigate'?caches.match('index.html'):Response.error()))))});
