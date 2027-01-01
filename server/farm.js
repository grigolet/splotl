// Borrowed computers: /work#KEY is a page that plays test fights for the tuning of the game and sends the numbers back. Only with FARM_KEY (for helpers) and FARM_ADMIN (for checks/simrun.js on this machine) in the surroundings of the server.
// A helper can only fetch fights and hand in numbers. Only the admin key can put in work, and only from this machine itself. Everything lives in memory.
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const LEASE=90e3, WAIT=20e3, MAXBODY=48<<20;
module.exports=({key,admin})=>{
  if(!key||!admin||key.length<24||admin.length<24||key===admin)throw Error('two different keys of 24 letters or more, please');
  const sha=x=>crypto.createHash('sha256').update(String(x||'')).digest(), is=(a,b)=>crypto.timingSafeEqual(sha(a),sha(b)), page=fs.readFileSync(path.join(__dirname,'work.html'));
  let code=null,hash='',todo=[],out=new Map(),done=[],total=0,batch=0,sleepers=[]; const seen=new Map();
  const say=(r,c,o)=>{ if(r.writableEnded||r.destroyed)return; r.writeHead(c,{'Content-Type':'application/json','Cache-Control':'no-store'}); r.end(JSON.stringify(o)); };
  const body=(q,max,f)=>{ const B=[]; let n=0; q.on('data',d=>{ n+=d.length; if(n>max)q.destroy(); else B.push(d); }); q.on('end',()=>{ let v; try{ v=JSON.parse(Buffer.concat(B).toString()||'{}'); }catch{ v=null; } f(v); }); };
  const online=()=>{ const t=Date.now()-35e3; for(const[k,v]of seen)if(v<t)seen.delete(k); return seen.size; };
  const late=()=>{ const t=Date.now(); for(const[i,q]of out)if(t-q.t>LEASE){ out.delete(i); todo.push(q.job); } };
  const give=(r,n)=>{ late(); if(!todo.length)return false; const L=todo.splice(0,n); for(const j of L)out.set(j.i,{t:Date.now(),job:j}); say(r,200,{batch,hash,jobs:L}); return true; };
  const wake=()=>{ while(sleepers.length&&todo.length){ const s=sleepers.shift(); clearTimeout(s.w); give(s.r,s.n); } };
  setInterval(()=>{ late(); wake(); },5e3).unref();
  return(q,r)=>{ const u=new URL(q.url,'http://x'); if(!/^\/work(\/|$)/.test(u.pathname))return false; const at=u.pathname.slice(5), local=!q.headers['cf-connecting-ip']&&!q.headers['x-forwarded-for'];
    if(at===''&&q.method==='GET'){ r.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex','Referrer-Policy':'no-referrer',"Content-Security-Policy":"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline' blob: 'unsafe-eval'; worker-src blob:; connect-src 'self'"}); r.end(page); return true; }
    const boss=local&&is(q.headers['x-key'],admin); if(!boss&&!is(q.headers['x-key'],key)){ q.resume(); say(r,403,{why:'This link is not complete.'}); return true; }
    if(at==='/code'){ q.resume(); say(r,code?200:404,{hash,code}); return true; }
    if(at==='/next'&&q.method==='POST'){ body(q,2<<20,v=>{ if(!v||typeof v.id!=='string')return say(r,400,{}); seen.set(v.id.slice(0,40),Date.now()); if(seen.size>200)seen.clear();
        if(v.batch===batch&&Array.isArray(v.got))for(const[i,x]of v.got)if(Number.isInteger(i)&&out.has(i)){ out.delete(i); done.push([i,x]); }
        const n=Math.max(1,Math.min(20,v.n|0)); if(give(r,n))return; const s={r,n,w:setTimeout(()=>{ sleepers=sleepers.filter(x=>x!==s); say(r,200,{batch,hash,jobs:[]}); },WAIT)}; sleepers.push(s); r.on('close',()=>{ clearTimeout(s.w); sleepers=sleepers.filter(x=>x!==s); }); }); return true; }
    if(!boss){ q.resume(); say(r,403,{}); return true; }
    if(at==='/put'&&q.method==='POST'){ body(q,MAXBODY,v=>{ if(!v||!Array.isArray(v.jobs))return say(r,400,{}); if(v.code){ code=v.code; hash=sha(JSON.stringify(code)).toString('hex').slice(0,16); } batch++; out.clear(); done=[]; total=v.jobs.length; todo=v.jobs.map((job,i)=>({i,job})); wake(); say(r,200,{batch,online:online()}); }); return true; }
    if(at==='/take'){ q.resume(); const L=done; done=[]; say(r,200,{batch,done:L,left:todo.length+out.size,online:online()}); return true; }
    q.resume(); say(r,404,{}); return true; }; };
