// Playing without internet: on request the whole game is stored on the phone or computer, sw.js hands it out when there is no connection. A newer version is fetched by itself later, only the files that changed.
const OFF={on:false,got:0,all:0,mb:0,busy:0,bad:'',ver:'',list:null}, OFFBOX='splotl-';
const offMay=()=>'serviceWorker'in navigator&&'caches'in window&&window.isSecureContext&&/^https?:$/.test(location.protocol);
const NOLINE='No internet. Online play needs a connection. The game against bots works without.';
const noLine=()=>navigator.onLine===false;
// Every film exists twice, for different browsers: only the kind this one plays is stored
function offWants(f){ if(/(^|\/)lab|\.map$|share\.jpg$/.test(f))return false; const v=filmTag(); if(f.startsWith('film/'))return f.endsWith(v.canPlayType('video/webm; codecs="vp9"')?'.webm':'.mp4'); if(f.startsWith('title/'))return f.startsWith('title/'+TITLE_FILM+'.'); if(f.startsWith('demo/'))return f.endsWith(v.canPlayType('video/mp4')?'.mp4':'.webm'); return true; }
async function offList(){ const r=await fetch('files.json',{cache:'no-store'}); if(!r.ok)throw Error('list'); const j=await r.json(); j.files=j.files.filter(f=>offWants(f[0])); return j; }
async function offDone(){ for(const n of await caches.keys())if(n.startsWith(OFFBOX)){ const r=await(await caches.open(n)).match('/_done'); if(r)return{name:n,...await r.json()}; } return null; }
async function offTake(quiet){ if(OFF.busy)return; OFF.busy=1; OFF.bad=''; OFF.quiet=quiet; offShow(); let stage='net';
  try{ const L=await offList(), name=OFFBOX+L.version, box=await caches.open(name), old=await offDone(), had=old&&old.name!==name?await caches.open(old.name):null, was=old?old.tags:{}; OFF.all=L.files.reduce((a,f)=>a+f[2],0); OFF.got=0;
    if(!quiet){ await navigator.serviceWorker.register('sw.js'); if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>0); }
    const rest=[...L.files], one=async()=>{ for(let f;f=rest.shift();){ const[path,tag,size]=f, key=new URL(path,location.href).pathname; let ok=!!await box.match(key);
      if(!ok&&had&&was[path]===tag){ const r=await had.match(key); if(r){ await box.put(key,r); ok=true; } }
      for(let n=0;!ok&&n<4;n++)try{ const r=await fetch(path,{cache:'no-cache',headers:{'X-Fresh':'1'}}); if(!r.ok)throw Error(path); const b=await r.blob(); if(b.size!==size)throw Error(path+' size'); stage='box'; await box.put(key,new Response(b,{headers:{'Content-Type':r.headers.get('Content-Type')||''}})); stage='net'; ok=true; }catch(e){ if(stage==='box'||n===3)throw e; await new Promise(k=>setTimeout(k,900*(n+1))); }
      OFF.got+=size; offShow(); } };
    await Promise.all(Array.from({length:quiet?2:5},one));
    await box.put('/_done',new Response(JSON.stringify({version:L.version,mb:OFF.all/1e6,tags:Object.fromEntries(L.files.map(f=>[f[0],f[1]]))}),{headers:{'Content-Type':'application/json'}}));
    for(const n of await caches.keys())if(n.startsWith(OFFBOX)&&n!==name)await caches.delete(n);
    const reg=await navigator.serviceWorker.ready; reg.active.postMessage('new'); OFF.on=true; OFF.mb=OFF.all/1e6; OFF.ver=L.version;
  }catch(e){ OFF.bad=stage==='box'?'There is not enough free space, or a private window does not allow it.':'The connection broke. What has arrived is kept.'; }
  OFF.busy=0; offShow(); }
async function offDrop(){ for(const n of await caches.keys())if(n.startsWith(OFFBOX))await caches.delete(n); for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister(); OFF.on=false; OFF.bad=''; offShow(); }
const offWords=()=>OFF.busy&&!OFF.quiet?`${(OFF.got/1e6).toFixed(0)} of ${(OFF.all/1e6).toFixed(0)} MB. Keep the game open.`:OFF.bad&&!OFF.quiet?OFF.bad:OFF.on?`Ready, ${OFF.mb.toFixed(0)} MB on this device. ${OFF.busy?'A newer version is being fetched.':'Open the same address or the same icon without internet.'}`:'Expedition, Challenge, Academy, Practice and fights against bots work without a connection. Online play does not.';
function offlineBox(){ const d=el('div','',el('h2','','Play without internet')); if(!offMay()){ d.append(el('p','','This browser window cannot store the game.')); return d; }
  const row=el('div','row'), p=el('p','offwords'), bar=el('div','offbar',el('i')); d.id='offline'; d.append(row,bar,p); d.draw=()=>{ const at=document.activeElement&&document.activeElement.id; row.replaceChildren(...OFF.busy&&!OFF.quiet?[]:OFF.on?[btn('offdrop','','Remove from this device',offDrop)]:[btn('offget','',OFF.size?`Store the game, ${OFF.size} MB`:'Store the game',()=>offTake())]); bar.hidden=!(OFF.busy&&!OFF.quiet); bar.firstChild.style.width=(100*OFF.got/(OFF.all||1)).toFixed(1)+'%'; p.textContent=offWords(); if(at&&$(at))$(at).focus(); };
  d.draw(); if(!OFF.size&&!OFF.on)offList().then(L=>{ OFF.size=Math.round(L.files.reduce((a,f)=>a+f[2],0)/1e6); offShow(); },()=>{}); return d; }
function offShow(){ const d=$('offline'); if(d&&d.draw)d.draw(); }
// At the start: is there a copy, and is it still the newest? Fetching waits until a menu is open
if(offMay()&&!PLANLESS)offDone().then(o=>{ if(!o)return; OFF.on=true; OFF.mb=o.mb; OFF.ver=o.version; navigator.serviceWorker.register('sw.js').catch(()=>0); if(noLine())return; offList().then(L=>{ if(L.version===o.version)return; const go=()=>state==='menu'?offTake(true):setTimeout(go,4000); setTimeout(go,6000); },()=>{}); }).catch(()=>{});
// Always the newest game. A phone keeps an app open for days without loading it again, and a slow start may come from the stored copy. So the version is compared at the start and whenever the game is looked at again; when there is a newer one, the page loads again as soon as the first page or the harbour is on the screen
const FRESH={ran:'',old:false,at:0};
const freshAsk=async()=>{ if(!/^https?:/.test(location.protocol)||PLANLESS||noLine())return ''; try{ const r=await fetch('files.json?v',{cache:'no-store'}); return r.ok&&r.headers.get('Content-Type').includes('json')?(await r.json()).version||'':''; }catch{ return ''; } };
const boxedNow=()=>new Promise(ok=>{ const w=navigator.serviceWorker&&navigator.serviceWorker.controller; if(!w)return ok(false); const c=new MessageChannel(); c.port1.onmessage=e=>ok(!!e.data); setTimeout(()=>ok(false),1500); w.postMessage('boxed?',[c.port2]); });
function freshTurn(){ if(!FRESH.old||match||OFF.busy||tourAt>=0||($('title').hidden&&$('map').hidden)||document.querySelector('[role=dialog]'))return; let n=0; try{ n=+sessionStorage.fresh||0; sessionStorage.fresh=Date.now(); }catch{} if(Date.now()-n>3e5)location.reload(); } // at most once in 5 minutes, so it can never run in circles
async function freshLook(){ if(Date.now()-FRESH.at<6e4)return; FRESH.at=Date.now(); const v=await freshAsk(); if(!v)return; if(!FRESH.ran)FRESH.ran=OFF.on&&await boxedNow()?OFF.ver:v; if(v!==FRESH.ran)FRESH.old=true; freshTurn(); }
setTimeout(freshLook,2500); setInterval(freshTurn,3000); document.addEventListener('visibilitychange',()=>{ if(!document.hidden)freshLook(); });
