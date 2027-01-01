// Serves the game files. Listens on this machine only; the tunnel brings visitors in. Online fights are in rooms.js.
'use strict';
const http=require('http'), fs=require('fs'), path=require('path'), zlib=require('zlib'), crypto=require('crypto');
const ROOT=path.resolve(process.env.ROOT||path.join(__dirname,'..','prototype')), PORT=+process.env.PORT||8940;
const TYPE={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.webm':'video/webm','.mp4':'video/mp4','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const cache=new Map();
// The list of all files for playing without internet (offline.js): name, check sum, size. Made again when a file changes
let list={at:0,body:''}; const sums=new Map();
function sum(p){ const file=path.join(ROOT,p),st=fs.statSync(file),old=sums.get(p); if(old&&old.m===st.mtimeMs&&old.s===st.size)return old; const e={m:st.mtimeMs,s:st.size,tag:crypto.createHash('sha1').update(fs.readFileSync(file)).digest('base64url').slice(0,16)}; sums.set(p,e); return e; }
function files(){ if(Date.now()-list.at<5000)return list.body; const out=[]; (function walk(d){ for(const e of fs.readdirSync(path.join(ROOT,d),{withFileTypes:true})){ if(e.name.startsWith('.'))continue; const p=d?d+'/'+e.name:e.name; if(e.isDirectory())walk(p); else if(p!=='sw.js'&&TYPE[path.extname(p)]){ const f=sum(p); out.push([p,f.tag,f.s]); } } })('');
  out.sort((a,b)=>a[0]<b[0]?-1:1); list={at:Date.now(),body:JSON.stringify({version:crypto.createHash('sha1').update(JSON.stringify(out)).digest('hex').slice(0,12),files:out})}; return list.body; }
function load(rel){ const file=path.normalize(path.join(ROOT,rel)); if(!file.startsWith(ROOT+path.sep)||rel.split('/').some(p=>p.startsWith('.')))return null; const type=TYPE[path.extname(file)]; if(!type)return null;
  let st; try{ st=fs.statSync(file); }catch{ return null; } if(!st.isFile())return null; const old=cache.get(file); if(old&&old.m===st.mtimeMs&&old.s===st.size)return old;
  const raw=fs.readFileSync(file), text=/text|json/.test(type), e={m:st.mtimeMs,s:st.size,type,raw,gz:text?zlib.gzipSync(raw):null,tag:'"'+crypto.createHash('sha1').update(raw).digest('base64url').slice(0,16)+'"'}; cache.set(file,e); return e; }
// Errors the game reports about itself (menu.js, tellServer): one line each in oops.log beside the live copy, at most 200 a day. No addresses, no names.
const OOPS=process.env.OOPS||path.join(__dirname,'..','..','oops-'+PORT+'.log'); let oops={day:'',n:0};
function report(q,r){ let b=''; q.on('data',d=>{ b+=d; if(b.length>3000)q.destroy(); }); q.on('end',()=>{ r.writeHead(204).end(); const day=new Date().toISOString().slice(0,10); if(oops.day!==day)oops={day,n:0}; if(oops.n++>=200)return; try{ const o=JSON.parse(b); fs.appendFile(OOPS,new Date().toISOString()+' '+JSON.stringify([String(o.what).slice(0,700),String(o.at||'').slice(0,200)])+'\n',()=>{}); }catch{} }); }
// Accounts (accounts.js): only when DB says where the book lies. It never lies in the folder of the game, which is replaced at every update
let acc=null; if(process.env.DB)try{ acc=require('./accounts.js')({file:process.env.DB,client:process.env.GOOGLE_CLIENT_ID||''}); acc.backup(); }catch(e){ console.error('accounts are off:',e.message); }
// A private letter box for screen recordings (inbox.js): only when INBOX and INBOX_KEY are set
let box=null; if(process.env.INBOX)try{ box=require('./inbox.js')({dir:process.env.INBOX,key:process.env.INBOX_KEY}); }catch(e){ console.error('the letter box is off:',e.message); }
// Borrowed computers for the tuning (farm.js): only when both keys are set
let farm=null; if(process.env.FARM_KEY)try{ farm=require('./farm.js')({key:process.env.FARM_KEY,admin:process.env.FARM_ADMIN}); }catch(e){ console.error('no borrowed computers:',e.message); }
const server=http.createServer((q,r)=>{ if(box&&q.url.startsWith('/send')&&box(q,r))return; if(farm&&q.url.startsWith('/work')&&farm(q,r))return; if(q.url.startsWith('/api/')){ if(!acc){ r.writeHead(404,{'Cache-Control':'no-store'}).end(); return; } acc.answer(q,r).catch(e=>{ console.error('account',e.message); if(!r.headersSent)r.writeHead(500); r.end(); }); return; } if(q.method==='POST'&&/^\/oops$/.test(q.url))return report(q,r); if(q.method!=='GET'&&q.method!=='HEAD'){ r.writeHead(405).end(); return; } let p; try{ p=decodeURIComponent(new URL(q.url,'http://x').pathname); }catch{ r.writeHead(400).end(); return; }
  if(p==='/health'){ r.writeHead(200,{'Content-Type':'text/plain'}).end('ok'); return; }
  if(p==='/files.json'){ r.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(q.url.endsWith('?v')?JSON.stringify({version:JSON.parse(files()).version}):files()); return; } const e=load(p.endsWith('/')?p.slice(1)+'index.html':p.slice(1)); if(!e){ r.writeHead(404,{'Content-Type':'text/plain'}).end('Not found'); return; }
  const h={'Content-Type':e.type,'ETag':e.tag,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex','X-Game':'splotl','Vary':'Accept-Encoding'}; if(q.headers['if-none-match']?.includes(e.tag)){ r.writeHead(304,h).end(); return; }
  // A part of a film or a sound: Safari plays no film from a server that cannot do this
  if(!e.gz){ h['Accept-Ranges']='bytes'; const n=e.raw.length,m=/^bytes=(\d*)-(\d*)$/.exec(q.headers.range||''),same=!q.headers['if-range']||q.headers['if-range']===e.tag; if(m&&(m[1]||m[2])&&same){ const from=m[1]?+m[1]:Math.max(0,n-m[2]), to=m[1]&&m[2]?Math.min(+m[2],n-1):n-1; if(from>to||from>=n){ r.writeHead(416,{'Content-Range':'bytes */'+n}).end(); return; } h['Content-Range']=`bytes ${from}-${to}/${n}`; h['Content-Length']=to-from+1; r.writeHead(206,h); r.end(q.method==='HEAD'?undefined:e.raw.subarray(from,to+1)); return; } }
  const gz=e.gz&&/gzip/.test(q.headers['accept-encoding']||''), b=gz?e.gz:e.raw; if(gz)h['Content-Encoding']='gzip'; h['Content-Length']=b.length; r.writeHead(200,h); r.end(q.method==='HEAD'?undefined:b); });
try{ require('./rooms.js')(server,require('./rules.js')(ROOT),acc); }catch(e){ console.error('online fights are off:',e.message); } // the game itself must stay reachable
server.listen(PORT,'127.0.0.1',()=>console.log('Splotl on 127.0.0.1:'+PORT));
