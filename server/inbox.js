// A private letter box for big files, such as screen recordings: /send?KEY shows a page, the file comes in parts of 4 MB, and a broken line goes on where it stopped.
// Only with INBOX (a folder outside the game) and INBOX_KEY (a long secret) in the surroundings of the server. Nothing in here can be read from outside, only sent.
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const PART=4<<20, MAXFILE=3*2**30, MAXALL=12*2**30, KINDS=/\.(mp4|mov|webm|mkv|m4v|3gp|png|jpe?g|webp|heic|zip)$/i;
module.exports=({dir,key})=>{
  if(!dir||!key||key.length<24)throw Error('INBOX needs a folder and a key of 24 letters or more'); fs.mkdirSync(dir,{recursive:true,mode:0o700}); const busy=new Set();
  const same=k=>{ const a=crypto.createHash('sha256').update(String(k||'')).digest(),b=crypto.createHash('sha256').update(key).digest(); return crypto.timingSafeEqual(a,b); };
  const nameOf=(name,size)=>{ const n=path.basename(String(name||'')).normalize('NFKD').replace(/[^\w.-]+/g,'_').replace(/^\.+/,'').slice(-90); return KINDS.test(n)&&Number.isSafeInteger(size)&&size>0&&size<=MAXFILE?size+'-'+n:''; };
  const sizeOf=f=>{ try{ return fs.statSync(f).size; }catch{ return 0; } }, all=()=>fs.readdirSync(dir).reduce((s,f)=>s+sizeOf(path.join(dir,f)),0);
  const say=(r,code,o)=>{ r.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'}); r.end(JSON.stringify(o)); };
  const page=fs.readFileSync(path.join(__dirname,'send.html'));
  // True when the request was for the letter box
  return(q,r)=>{ const u=new URL(q.url,'http://x'); if(u.pathname!=='/send')return false;
    if(q.method==='GET'&&!u.searchParams.has('name')){ r.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff',"Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'"}); r.end(page); return true; }
    if(!same(q.headers['x-key'])){ q.resume(); say(r,403,{why:'This link is not complete.'}); return true; }
    const size=+u.searchParams.get('size'),name=nameOf(u.searchParams.get('name'),size); if(!name){ q.resume(); say(r,400,{why:'Only videos and pictures, up to 3 GB each.'}); return true; }
    const done=path.join(dir,name),part=done+'.part',at=()=>fs.existsSync(done)?size:sizeOf(part);
    if(q.method==='GET'){ say(r,200,{at:at(),size}); return true; }
    if(q.method!=='POST'){ q.resume(); r.writeHead(405).end(); return true; }
    const from=+u.searchParams.get('at'); if(busy.has(name)||from!==at()||from>=size){ q.resume(); say(r,409,{at:at()}); return true; }
    if(all()+size-from>MAXALL){ q.resume(); say(r,507,{why:'The box is full. Tell Claude to empty it.'}); return true; }
    busy.add(name); const B=[]; let n=0,bad=0; const end=()=>busy.delete(name); q.on('data',d=>{ n+=d.length; if(n>PART||from+n>size){ bad=1; end(); q.destroy(); } else B.push(d); }); q.on('close',end);
    q.on('end',()=>{ if(bad)return; fs.appendFile(part,Buffer.concat(B),{mode:0o600},e=>{ end(); if(e)return say(r,500,{why:'The server could not write it.'}); const now=sizeOf(part); if(now>=size)fs.renameSync(part,done); say(r,200,{at:now}); }); }); return true; }; };
