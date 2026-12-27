// مسجد التسامح: يفتح التطبيق بلا إنترنت، ويقدّم الخطب المحفوظة من الهاتف
const V='minbar-20261227063222',AUD='minbar-audio';
const FILES=['./','index.html','khutab.js','manifest.json','fonts/khalid.woff2','fonts/naskh.woff2','fonts/poppins400.woff2','fonts/poppins600.woff2','fonts/poppins700.woff2','img/entete-6.png','img/name.png','img/logo-color.png','img/icone5-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('minbar-')&&x!==V&&x!==AUD).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
async function part(req,res){const r=/bytes=(\d*)-(\d*)/.exec(req.headers.get('range')||'');if(!r)return res;const b=await res.blob(),n=b.size;let a=r[1]===''?n-(+r[2]):+r[1],z=r[1]!==''&&r[2]!==''?Math.min(+r[2],n-1):n-1;
  if(a>=n||a>z)return new Response('',{status:416,headers:{'Content-Range':'bytes */'+n}});
  return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Range':`bytes ${a}-${z}/${n}`,'Content-Length':String(z-a+1),'Accept-Ranges':'bytes'}})}
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);if(u.origin!==location.origin)return;
  if(/\.mp3$/.test(u.pathname)){e.respondWith(caches.open(AUD).then(c=>c.match(u.href)).then(h=>h?part(q,h):fetch(q)));return}
  if(q.mode==='navigate'&&!/\/(index\.html)?$/.test(u.pathname))return;
  if(q.mode==='navigate'||/khutab\.js$/.test(u.pathname)){e.respondWith(fetch(q).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(k=>k.put(q.mode==='navigate'?'index.html':'khutab.js',c))}return r}).catch(()=>caches.match(q.mode==='navigate'?'index.html':'khutab.js',{cacheName:V})));return}
  if(/manifest\.json$|\/icon[^/]*\.png$/.test(u.pathname)){e.respondWith(fetch(q,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(k=>k.put(q,c));return r}throw 0}).catch(()=>caches.match(q,{ignoreSearch:true}).then(h=>h||Response.error())));return}
  e.respondWith(caches.match(q,{ignoreSearch:true}).then(h=>h||fetch(q).then(r=>{if(r.ok){const c=r.clone();caches.open(V).then(k=>k.put(q,c))}return r})))});
