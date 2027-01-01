// Plays many fights at once. run(jobs) -> results in the same order. If a borrowed computer is online (server/farm.js), it does everything; otherwise two cores of this machine.
// Needs FARM (http://127.0.0.1:port) and FARM_ADMIN for the first way; LOCAL=1 forces the second.
'use strict';
const{Worker,isMainThread,parentPort}=require('worker_threads');
if(!isMainThread){ const doJob=require('./simbox.js').box(); parentPort.on('message',([i,j])=>{ let v; try{ v=doJob(j); }catch(e){ v={error:String(e.stack||e).slice(0,400)}; } parentPort.postMessage([i,v]); }); return; }
const A=process.env.FARM,H={'X-Key':process.env.FARM_ADMIN||''}, nap=ms=>new Promise(r=>setTimeout(r,ms));
const call=async(at,body)=>{ const r=await fetch(A+'/work'+at,{method:body?'POST':'GET',headers:H,body:body&&JSON.stringify(body)}); if(!r.ok)throw Error('farm '+r.status); return r.json(); };
function here(jobs,out,todo=jobs.map((_,i)=>i).filter(i=>out[i]===undefined)){ return new Promise((ok,no)=>{ let left=todo.length; if(!left)return ok(out); const W=Array.from({length:+process.env.CORES||2},()=>{ const w=new Worker(__filename),next=()=>{ const i=todo.shift(); if(i===undefined)w.terminate(); else w.postMessage([i,jobs[i]]); }; w.on('message',([i,v])=>{ out[i]=v; if(!--left){ W.forEach(x=>x.terminate()); ok(out); } else next(); }); w.on('error',no); next(); return w; }); }); }
let sent=false,where='';
async function run(jobs){ const out=Array(jobs.length); let t0=Date.now(); if(A&&!process.env.LOCAL)try{ if((await call('/take')).online){ const q=await call('/put',{jobs,...sent?{}:{code:require('./simbox.js').source()}}); sent=true; if(!where)console.error(where='on a borrowed computer'); let last=Date.now(),n=0;
      while(n<jobs.length){ await nap(400); const r=await call('/take'); if(r.batch!==q.batch)throw Error('somebody else uses the farm'); for(const[i,v]of r.done){ if(out[i]===undefined)n++; out[i]=v; } if(r.done.length||r.online)last=Date.now(); if(Date.now()-last>45e3)throw Error('the borrowed computer is gone'); } } }catch(e){ console.error(e.message+', going on here'); }
  await here(jobs,out); const bad=out.find(v=>v&&v.error); if(bad)throw Error(bad.error); run.ms=Date.now()-t0; return out; }
module.exports={run};
