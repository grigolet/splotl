// The game without internet. This small helper of the browser hands out the copy that offline.js has stored. It only exists for players who asked for that copy.
// With a connection the newest files are used. Without one, or when the server does not answer within 4 seconds, everything comes from the copy: one start never mixes the two unless a single file fails.
const BOX='splotl-', WAIT=4000, boxed=new Set();
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
let full=null; // the finished copy
async function copy(){ if(full&&await caches.has(full))return caches.open(full); full=null; for(const n of(await caches.keys()).reverse())if(n.startsWith(BOX)){ const c=await caches.open(n); if(await c.match('/_done')){ full=n; return c; } } return null; }
self.addEventListener('message',e=>{ if(e.data==='new')full=null; if(e.data==='boxed?'&&e.ports[0])e.ports[0].postMessage(boxed.has(e.source&&e.source.id)); });
const late=(q,ms)=>new Promise((ok,no)=>{ const c=new AbortController(),t=setTimeout(()=>{ c.abort(); no(Error('late')); },ms); fetch(q,{signal:c.signal}).then(r=>{ clearTimeout(t); ok(r); },no); });
// Films are asked for in pieces: a stored file must be cut the same way
async function piece(r,range){ const m=/bytes=(\d*)-(\d*)/.exec(range||''); if(!m||!m[1]&&!m[2])return r; const b=await r.blob(),n=b.size,a=m[1]?+m[1]:n-m[2],z=m[1]&&m[2]?Math.min(+m[2],n-1):n-1; if(a>=n)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${n}`}});
  return new Response(b.slice(a,z+1,b.type),{status:206,headers:{'Content-Type':r.headers.get('Content-Type')||b.type,'Content-Length':String(z-a+1),'Content-Range':`bytes ${a}-${z}/${n}`,'Accept-Ranges':'bytes'}}); }
async function stored(q){ const c=await copy(); if(!c)return null; let p=new URL(q.url).pathname; if(p.endsWith('/'))p+='index.html'; const r=await c.match(p); return r?piece(r,q.headers.get('Range')):null; }
async function page(e){ const id=e.resultingClientId; try{ const r=await late(e.request,WAIT); if(r.ok&&r.headers.get('X-Game')==='splotl'){ boxed.delete(id); return r; } }catch{} // a sign-in page of a train or a plane is not the game
  const r=await stored(e.request); if(r){ if(boxed.size>20)boxed.clear(); boxed.add(id); return r; } return fetch(e.request); }
async function file(e){ if(boxed.has(e.clientId)){ const r=await stored(e.request); if(r)return r; }
  try{ const r=await(self.navigator.onLine===false?late(e.request,800):fetch(e.request)); if(r.ok||r.status===304)return r; const s=await stored(e.request); return s||r; }catch(x){ const s=await stored(e.request); if(s)return s; throw x; } }
self.addEventListener('fetch',e=>{ const q=e.request,u=new URL(q.url); if(q.method!=='GET'||u.origin!==location.origin||/^\/(play|health|files\.json|sw\.js|me|api|send|work)\b/.test(u.pathname)||q.headers.has('X-Fresh'))return; e.respondWith(q.mode==='navigate'?page(e):file(e)); });
