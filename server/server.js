// Serves the game files. Listens on this machine only; the tunnel brings visitors in. Online fights are in rooms.js.
'use strict';
const http=require('http'), fs=require('fs'), path=require('path'), zlib=require('zlib'), crypto=require('crypto');
const ROOT=path.resolve(process.env.ROOT||path.join(__dirname,'..','prototype')), PORT=+process.env.PORT||8940;
const TYPE={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.webp':'image/webp','.png':'image/png','.webm':'video/webm','.mp4':'video/mp4','.mp3':'audio/mpeg','.ogg':'audio/ogg','.woff2':'font/woff2'};
const cache=new Map();
function load(rel){ const file=path.normalize(path.join(ROOT,rel)); if(!file.startsWith(ROOT+path.sep)||rel.split('/').some(p=>p.startsWith('.')))return null; const type=TYPE[path.extname(file)]; if(!type)return null;
  let st; try{ st=fs.statSync(file); }catch{ return null; } if(!st.isFile())return null; const old=cache.get(file); if(old&&old.m===st.mtimeMs&&old.s===st.size)return old;
  const raw=fs.readFileSync(file), text=/text|json/.test(type), e={m:st.mtimeMs,s:st.size,type,raw,gz:text?zlib.gzipSync(raw):null,tag:'"'+crypto.createHash('sha1').update(raw).digest('base64url').slice(0,16)+'"'}; cache.set(file,e); return e; }
// Errors the game reports about itself (menu.js, tellServer): one line each in oops.log beside the live copy, at most 200 a day. No addresses, no names.
const OOPS=process.env.OOPS||path.join(__dirname,'..','..','oops-'+PORT+'.log'); let oops={day:'',n:0};
function report(q,r){ let b=''; q.on('data',d=>{ b+=d; if(b.length>3000)q.destroy(); }); q.on('end',()=>{ r.writeHead(204).end(); const day=new Date().toISOString().slice(0,10); if(oops.day!==day)oops={day,n:0}; if(oops.n++>=200)return; try{ const o=JSON.parse(b); fs.appendFile(OOPS,new Date().toISOString()+' '+JSON.stringify([String(o.what).slice(0,700),String(o.at||'').slice(0,200)])+'\n',()=>{}); }catch{} }); }
const server=http.createServer((q,r)=>{ if(q.method==='POST'&&/^\/oops$/.test(q.url))return report(q,r); if(q.method!=='GET'&&q.method!=='HEAD'){ r.writeHead(405).end(); return; } let p; try{ p=decodeURIComponent(new URL(q.url,'http://x').pathname); }catch{ r.writeHead(400).end(); return; }
  if(p==='/health'){ r.writeHead(200,{'Content-Type':'text/plain'}).end('ok'); return; } const e=load(p.endsWith('/')?p.slice(1)+'index.html':p.slice(1)); if(!e){ r.writeHead(404,{'Content-Type':'text/plain'}).end('Not found'); return; }
  const h={'Content-Type':e.type,'ETag':e.tag,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex','Vary':'Accept-Encoding'}; if(q.headers['if-none-match']?.includes(e.tag)){ r.writeHead(304,h).end(); return; }
  const gz=e.gz&&/gzip/.test(q.headers['accept-encoding']||''), b=gz?e.gz:e.raw; if(gz)h['Content-Encoding']='gzip'; h['Content-Length']=b.length; r.writeHead(200,h); r.end(q.method==='HEAD'?undefined:b); });
try{ require('./rooms.js')(server,require('./rules.js')(ROOT)); }catch(e){ console.error('online fights are off:',e.message); } // the game itself must stay reachable
server.listen(PORT,'127.0.0.1',()=>console.log('Splotl on 127.0.0.1:'+PORT));
