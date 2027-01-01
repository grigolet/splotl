// Online fights: rooms with a four letter code. The server plays the real fight; browsers send only which buttons are held and show what comes back.
// A room lives on between the rounds: everyone sets up their team, chooses to play or to watch, and presses Ready. When all players are ready, the next round starts.
'use strict';
const crypto=require('crypto'), {WebSocketServer}=require('ws');
const LIMIT={rooms:20,seats:12,wait:30*60e3,away:120e3,msgs:150,bytes:2048}, ABC='BCDFGHJKLMNPQRSTVWXZ';
module.exports=(server,R,book=null)=>{ const rooms=new Map(), wss=new WebSocketServer({noServer:true,maxPayload:LIMIT.bytes,perMessageDeflate:false}); let open=0;
  const MODES={'1v1':{max:2,min:2,heroes:3},'3v3':{max:6,min:1,heroes:1},brawl:{max:R.BRAWL.max,min:2,heroes:3}};
  server.on('upgrade',(q,sock,head)=>{ let host=''; try{ host=new URL(q.headers.origin).host; }catch{} if(q.url!=='/play'||host!==q.headers.host||open>=LIMIT.rooms*8){ sock.destroy(); return; } wss.handleUpgrade(q,sock,head,ws=>{ ws.pid=book?book.whoIs(q):null; hello(ws); }); });
  const send=(ws,o)=>{ if(ws&&ws.readyState===1&&ws.bufferedAmount<1e5)ws.send(typeof o==='string'?o:JSON.stringify(o)); }, no=(ws,why)=>{ send(ws,{t:'no',why}); ws.close(); };
  const newCode=()=>{ let c; do c=Array.from({length:4},()=>ABC[crypto.randomInt(ABC.length)]).join(''); while(rooms.has(c)); return c; };
  // Only heroes and weapons that exist, no hero twice, a short plain name
  const teamOf=(t,n)=>{ if(!Array.isArray(t)||t.length!==n)return null; const seen=new Set(), T=[]; for(const q of t){ if(!Array.isArray(q))return null; const[h,w]=q; if(typeof h!=='string'||!Object.hasOwn(R.HEROES,h)||seen.has(h)||!R.WEAPONS.some(o=>o.id===w))return null; seen.add(h); T.push(q[2]===1?[h,w,1]:[h,w]); } return T; };
  const nameOf=s=>typeof s==='string'?s.replace(/[^\p{L}\p{N} _.-]/gu,'').trim().slice(0,12):'';
  const titleId=s=>typeof s==='string'&&/^[a-z]{1,12}$/.test(s)?s:''; // which title somebody wears; the browsers know the names
  function hello(ws){ open++; ws.alive=true; let count=0,since=Date.now(); ws.on('pong',()=>ws.alive=true); ws.on('error',()=>{}); const late=setTimeout(()=>ws.room||ws.close(),8000);
    ws.on('close',()=>{ open--; clearTimeout(late); left(ws,false); });
    ws.on('message',raw=>{ const now=Date.now(); if(now-since>1000){ since=now; count=0; } if(++count>LIMIT.msgs){ ws.terminate(); return; } let d; try{ d=JSON.parse(raw); }catch{ return; } if(!d||typeof d!=='object')return; try{ hear(ws,d); }catch(e){ console.error('message',e.message); } }); }

  /* ---------- what a browser says ---------- */
  function hear(ws,d){ const r=ws.room, s=ws.seat; if(!r)return d.t==='back'?back(ws,d):d.t==='join'?join(ws,d):undefined;
    if(d.t==='i'){ if(r.m&&s.v>=0)buttons(r.m.ins[s.v],s,d); return; } r.touch=Date.now(); const M=MODES[r.mode];
    if(d.t==='bye'){ left(ws,true); ws.close(); }
    if(d.t==='see'&&r.m&&!r.m.over)tellStart(r,s);
    if(d.t==='team'){ const T=teamOf(M.heroes===1?[d.pick]:d.team,M.heroes); if(T){ if(String(T)!==String(s.team))s.ready=0; s.team=T; tellRoom(r); } }
    if(d.t==='ready'){ s.ready=d.on&&!s.watch?1:0; tellRoom(r); maybeBegin(r); }
    if(d.t==='watch'){ if(!d.on&&playersOf(r).length>=M.max)return send(ws,{t:'say',s:'All places are taken. You can watch.'}); s.watch=d.on?1:0; s.ready=0; if(!s.watch)s.side=freeSide(r,s); tellRoom(r); if(s.watch)maybeBegin(r); }
    if(d.t==='side'&&r.mode==='3v3'&&!s.watch&&playersOf(r).filter(o=>o.side===1-s.side).length<3){ s.side=1-s.side; tellRoom(r); }
    if(d.t==='bots'&&r.mode==='brawl'&&Number.isInteger(d.n)){ r.bots=Math.max(0,Math.min(M.max-1,d.n)); tellRoom(r); } }
  function buttons(q,s,d){ const o=d.o; if(!Array.isArray(o))return; const x=+o[0],a=o[4]; q.x=Number.isFinite(x)?Math.max(-1,Math.min(1,x)):0; q.down=!!o[1]; q.jumpHeld=!!o[2]; q.fire=!!o[3]; q.aim=typeof a==='number'&&Number.isFinite(a)?a:null; const e=d.e; if(e&&typeof e==='object'){ for(const k of['jump','buddy','recall','ult'])if(e[k])q[k]=true; if([0,1,2].includes(e.w))q.swap=e.w; if([0,1,2].includes(e.c))q.combo=e.c; } if(Number.isSafeInteger(d.n))s.ack=d.n; }
  // The line was lost for a moment (or the phone showed another app): the same seat again
  function back(ws,d){ const r=rooms.get(d.code), s=r&&r.seats.find(s=>s.token===d.token); if(!s)return no(ws,'That room is gone.'); if(s.ws&&s.ws!==ws){ s.ws.room=null; s.ws.close(); } s.ws=ws; ws.room=r; ws.seat=s; if(r.m&&s.v>=0)r.m.views[s.v].bot=false; tellRoom(r); if(r.m&&!r.m.over&&d.round!==undefined&&d.round!==r.round)tellStart(r,s); }
  function join(ws,d){ const team=teamOf(d.team,3), solo=teamOf([d.pick],1); if(!team||!solo)return no(ws,'That team is not known here. Reload the page.'); let r;
    if(d.code!==undefined){ r=rooms.get(String(d.code).toUpperCase()); if(!r)return no(ws,'There is no room with this code.'); if(r.seats.length>=LIMIT.seats)return no(ws,'This room is full.'); }
    else { if(rooms.size>=LIMIT.rooms)return no(ws,'All rooms are taken. Try again later.'); r={code:newCode(),mode:typeof d.mode==='string'&&Object.hasOwn(MODES,d.mode)?d.mode:'1v1',seats:[],m:null,round:0,bots:0,touch:Date.now(),empty:0}; rooms.set(r.code,r); }
    const M=MODES[r.mode], full=playersOf(r).length>=M.max, s={ws,pid:ws.pid,watch:d.watch||full?1:0,ready:0,v:-1,ack:0,team:M.heroes===1?solo:team,token:crypto.randomBytes(12).toString('hex')};
    let n=1; while(r.seats.some(o=>o.c===n-1))n++; s.c=n-1; s.name=nameOf(d.name)||'Player '+n; s.title=titleId(d.title); s.side=freeSide(r,s); r.seats.push(s); ws.room=r; ws.seat=s; r.touch=Date.now(); tellRoom(r); if(full&&!d.watch)send(ws,{t:'say',s:'All places are taken. You can watch.'}); if(s.watch&&r.m&&!r.m.over)tellStart(r,s); }

  /* ---------- the room ---------- */
  const playersOf=r=>r.seats.filter(s=>!s.watch), freeSide=(r,s)=>playersOf(r).filter(o=>o!==s&&o.side===0).length<(r.mode==='3v3'?3:1)?0:1;
  function tellRoom(r){ const who=r.seats.map(o=>({name:o.name,title:o.title,side:o.side,c:o.c,team:o.team,watch:o.watch,ready:o.ready,away:o.ws?0:1})); r.seats.forEach((s,i)=>send(s.ws,{t:'room',code:r.code,mode:r.mode,token:s.token,live:r.m&&!r.m.over?1:0,bots:r.bots,you:i,who})); }
  function maybeBegin(r){ if(r.m)return; const P=playersOf(r).filter(s=>s.ws); if(P.length&&P.every(s=>s.ready)&&P.length+(r.mode==='brawl'?r.bots:0)>=MODES[r.mode].min)begin(r,P); }
  function begin(r,P){ let L=P.map(s=>({team:s.team,name:s.name,title:s.title,side:s.side,c:s.c,seat:s})); if(r.mode==='3v3')L=R.fillSix(L,R.HEROES);
    if(r.mode==='brawl'){ const free=[0,1,2,3,4,5].filter(c=>!L.some(q=>q.c===c)); for(const q of L)if(q.c>5)q.c=free.shift(); L.push(...R.brawlBots(Math.min(r.bots,R.BRAWL.max-L.length),R.HEROES).map(q=>({...q,c:free.shift()}))); for(let i=L.length;i-->1;){ const j=crypto.randomInt(i+1); [L[i],L[j]]=[L[j],L[i]]; } }
    r.views=L.map(({team,name,title,bot,c})=>({team,name,title,bot,c})); r.m=R.newMatch(r.views,{server:1,ready:3,bases:r.mode==='3v3',brawl:r.mode==='brawl'}); r.tick=r.after=0; r.round++; for(const s of r.seats){ s.v=-1; s.ack=0; s.ready=0; } L.forEach((q,i)=>{ if(q.seat)q.seat.v=i; }); r.pids=L.map(q=>q.seat&&q.seat.pid||null); r.told=0; for(const s of r.seats)tellStart(r,s); tellRoom(r); }
  const tellStart=(r,s)=>send(s.ws,{t:'start',views:r.views,you:s.v,mode:r.mode,round:r.round});
  // Someone is gone: in a running fight the computer plays on for them. Their seat is kept for a while unless they left on purpose.
  function left(ws,wanted){ const r=ws.room, s=ws.seat; if(!r)return; ws.room=null; if(s.ws!==ws)return; s.ws=null; s.away=Date.now(); if(r.m&&s.v>=0){ Object.assign(r.m.ins[s.v],R.freshInput()); r.m.views[s.v].bot=true; } if(wanted)drop(r,s); else { s.ready=0; tellRoom(r); } }
  function drop(r,s){ r.seats.splice(r.seats.indexOf(s),1); for(const o of r.seats)o.ready=0; if(r.seats.length)tellRoom(r); else rooms.delete(r.code); }

  // The result goes into the records of everybody who has an account. The computer counts for nothing, and nobody can beat themselves
  function keep(r){ const o=r.m.over, ids=r.pids.filter(Boolean); if(!book||r.pids.length<2||new Set(ids).size<ids.length||r.pids.filter(Boolean).length<2)return; try{ book.fought(r.mode,Math.round(r.m.t),r.pids.map((p,i)=>[p,o.side===-1?'drawn':(o.rank?o.rank[0]===i:r.m.views[i].side===o.side)?'won':'lost'])); }catch(e){ console.error('record',e.message); } }

  /* ---------- time ---------- */
  let last=performance.now(), acc=0; const timer=setInterval(()=>{ const now=performance.now(); acc=Math.min(.1,acc+(now-last)/1000); last=now; while(acc>=R.DT*2){ acc-=R.DT*2;
      for(const r of rooms.values())if(r.m){ try{ R.stepMatch(r.m,R.DT); R.stepMatch(r.m,R.DT); }catch(e){ console.error('fight stopped',e.stack); for(const s of r.seats)if(s.ws)no(s.ws,'Something went wrong in this fight.'); rooms.delete(r.code); continue; }
        if(++r.tick%2===0){ const s=JSON.stringify(R.snapMatch(r.m)); for(const q of r.seats)if(q.ws)send(q.ws,`{"t":"s","k":${q.ack},"s":${s}}`); } if(r.m.over&&!r.told){ r.told=1; keep(r); } if(r.m.over&&++r.after>60){ r.m=null; r.touch=Date.now(); for(const s of r.seats)s.v=-1; tellRoom(r); } } } },1000/60);
  const sweep=setInterval(()=>{ for(const ws of wss.clients){ if(!ws.alive){ ws.terminate(); continue; } ws.alive=false; ws.ping(); } const now=Date.now(); for(const r of [...rooms.values()]){ if(!r.m&&now-r.touch>LIMIT.wait){ for(const s of r.seats)if(s.ws)no(s.ws,'The room was closed.'); rooms.delete(r.code); continue; } for(const s of r.seats.filter(s=>!s.ws&&now-s.away>LIMIT.away))drop(r,s); } },20e3); timer.unref(); sweep.unref();
  return{rooms}; };
