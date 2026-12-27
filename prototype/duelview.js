// The screen side of fights between people: drawing the others, the bar at the top, and the line to the server. The pages around it are in room.js.
// Everything here can fail without breaking the fights against bosses.

/* ---------- drawing ---------- */
// Crates and the bridge: they stop every shot, so they look heavier than platforms
function drawCover(x,y,w,h){ const crate=w<100; paint1(INK,()=>G.rect(x-4,y-4,w+8,h+8)); paint1(crate?'#7d4f35':'#59658c',()=>G.rect(x,y,w,h)); paint1(crate?'#b57a4a':'#8e9cc4',()=>G.rect(x,y,w,7)); paint1(crate?'#54321f':'#3c4568',()=>G.rect(x,y+h-6,w,6));
  if(crate){ line1(()=>{G.moveTo(x+6,y+12);G.lineTo(x+w-6,y+h-10);G.moveTo(x+w-6,y+12);G.lineTo(x+6,y+h-10)},6,'#54321f'); line1(()=>G.rect(x+3,y+3,w-6,h-6),4,'#d19a5f'); } else for(let i=x+76;i<x+w;i+=76)line1(()=>{G.moveTo(i,y+6);G.lineTo(i,y+h)},4,'#3c4568'); }
function drawShots(t){ const p=g.p; for(const s of g.shots)if(s.age>=0)fromGun(s,()=>drawTrail(s)); const far=muzzle(lookOf(g.w))-6; // a shot shows once it has left the barrel
  for(const s of g.shots)if(s.age>.12||s.age>=0&&dist(s.x,s.y,p.x,p.y-gunH(p))>far){ const a=Math.atan2(s.vy,s.vx),fl=Math.cos(a)<0; shotNo=s.no??=(SHOTS.n=(SHOTS.n+1)%512); fromGun(s,()=>at(s.x,s.y,()=>drawShot(s.w.id,s.ch,t+s.age,0,s.w.id==='world'||s.ch?s.r:0),a,s.big&&s.w.id!=='world'?1.35:1,(fl?-1:1)*(s.big&&s.w.id!=='world'?1.35:1))); } }
// A shot leaves the barrel where the barrel is drawn, and slides onto its real line within a sixth of a second
function fromGun(s,fn){ const o=s.off??=gunOut(Math.atan2(s.vy,s.vx),s.w&&s.w.id,gunUp(g.p)),k=still?0:1-s.age/.17; if(k<=0||!o[0]&&!o[1])return fn(); G.save(); G.translate(o[0]*k,o[1]*k); fn(); G.restore(); }
const TEAMC=['#6fd0ff','#ff8a7a'], BRAWLC=['#6fd0ff','#ff8a7a','#8fe36a','#ffcf4a','#c9a0ff','#ff9ad8'], sideC=v=>v.pvp.brawl?BRAWLC[v.c%6]:v.side===g.side?TEAMC[0]:TEAMC[1]; // friends are always blue, rivals always red; in a brawl everyone has a colour of their own
const SHOTS={n:0};
// In a brawl five rows of marks would lie on top of each other over your head: only the fullest is drawn (most)
function drawOthers(t){ const mine=g,m=g.pvp; if(m.relay)drawGoals(t); let most=null,mn=0; if(m.brawl)for(const v of m.views)for(const e of v.mobs)if(e.v===mine){ let n=0; for(const k in e.mk)if(e.mk[k])n+=e.mk[k].n; if(n>mn){ mn=n; most=v; } } if(m.brawl&&!winNow())for(const v of m.views)if(v.p.ko<=0){ const p=v.p,y=under(p.x,p.y)+4; line1(()=>G.ellipse(p.x,y,40,9,0,0,TAU),9,INK); line1(()=>G.ellipse(p.x,y,40,9,0,0,TAU),5,sideC(v)); } for(const v of m.views){ const p=v.p,q=v.team[v.a]; if(v!==mine){ if(v.side===mine.side)inView(v,()=>drawFighter(p,t)); inView(v,()=>{ drawSkillBack(t); for(const r of g.rings)drawRing(r); drawShots(t); drawMuzzle(p,t); drawSkillFront(t); for(const b of g.bits){ G.globalAlpha=clamp(b.life/b.max*1.6,0,1); drawBit(b); } G.globalAlpha=1; });
      if(p.ko<=0&&!winNow()){ const c=sideC(v),y=inView(v,()=>barY(p))-13; paint1(INK,()=>G.rect(p.x-37,y,74,13)); paint1('#4a2230',()=>G.rect(p.x-34,y+3,68,7)); paint1(c,()=>G.rect(p.x-34,y+3,68*q.hp/q.max,7)); } }
    if(v.side!==mine.side)for(const e of v.mobs)if(e.v===mine&&mine.p.ko<=0)inView(v,()=>onto(e,()=>{ drawMarks(t); if(!m.brawl||v===most)drawMarkRow(e.x,e.y+BOSS.rival.top,t); })); }
  if(m.relay)drawClapper(t);
  // the walls of light that close in at the end
  if(m.walls[0]>0)for(const[x,s]of[[m.walls[0],-1],[m.walls[1],1]]){ G.globalAlpha=.3; paint1('#2f2358',()=>G.rect(s<0?x-900:x,-200,900,H+240)); G.globalAlpha=.85; paint1('#ffe9a8',()=>G.rect(x-4,-200,8,H+240)); for(let i=0;i<9;i++)paint1('#ffc12e',star4(x,((i*97+t*60)%820)-180,16,t*2,.3)); G.globalAlpha=1; } }
// Clock and both teams, in place of the score
function duelHud(t){ if(g.pvp.relay)return relayHud(t); if(g.pvp.brawl)return brawlHud(t); const m=g.pvp,left=Math.max(0,Math.ceil(PVP.time-m.t)); plate(hw/2-60,10,120,58); text(left,hw/2,52,46,left<=40?'#ff8a7a':'#fff'); const e=g.b.v; if(!e)return;
  const x0=hw/2+82; e.team.forEach((q,i)=>{ const x=x0+i*62+22,y=38,r=i===e.a?25:21; G.globalAlpha=q.dead?.45:1; paint1(INK,cut8(x,y,r+3)); paint1(q.dead?'#6d6878':i===e.a?TEAMC[1]:'#e6dfd2',cut8(x,y,r)); G.save(); G.beginPath(); cut8(x,y,r-4)(); G.clip(); paint1(mix(HEROES[q.id].col,'#ffffff',.18),()=>G.rect(x-r,y-r,r*2,r*2)); at(x,y+2,()=>faceIcon(q.id,r*2)); G.restore(); G.globalAlpha=1; if(q.dead)line1(()=>{G.moveTo(x-13,y-13);G.lineTo(x+13,y+13);G.moveTo(x+13,y-13);G.lineTo(x-13,y+13)},6,'#ff5c5c'); hpBar(x-22,y+24,44,8,q); });
  text(e.name||'Rival',x0,92,19,'#ffd0c8','left'); if(m.t>PVP.close-1&&m.t<PVP.close+3)text('The walls are closing!',hw/2,150,34,'#ffe9a8'); netWords(m); }

// A name over a head: big letters in the colour of the player on a dark plate, with a tip that points down
function nameTag(s,x,y,c){ const w=Math.max(44,s.length*13.4+20),h=30; paint1(INK,()=>{ G.rect(x-w/2,y-h,w,h); G.moveTo(x-8,y-1); G.lineTo(x+8,y-1); G.lineTo(x,y+9); G.closePath(); }); paint1(c,()=>G.rect(x-w/2+3,y-6,w-6,3)); text(s,x,y-9,24,c); }
// The brawl: clock in the middle, a small card for every rival beside it, names over the heads
function brawlHud(t){ const m=g.pvp,left=Math.max(0,Math.ceil(BRAWL.time-m.t)),L=m.views.filter(v=>v!==g),half=L.length>>1; if(!winNow())for(const v of m.views)if(v.p.ko<=0){ const x=(v.p.x-cam)*wcss/css,marked=v!==g&&v.mobs.some(e=>e.v===g&&Object.values(e.mk).some(Boolean))||v!==g&&g.mobs.some(e=>e.v===v&&Object.values(e.mk).some(Boolean)),y=(v.p.y+(inView(v,()=>vis().topY)??-120)-24-(marked?46:0)+sky+camY)*wcss/css; if(x>-60&&x<hw+60)nameTag(v===g&&m.you===m.me?'You':v.name||'Player',x,y,sideC(v)); }
  plate(hw/2-60,10,120,58); text(left,hw/2,52,46,left<=40?'#ff8a7a':'#fff'); L.forEach((v,i)=>{ const x=i<half?hw/2-82-(half-i)*110:hw/2+82+(i-half)*110,q=v.team[v.a],out=!stillIn(v),c=sideC(v); G.globalAlpha=out?.45:1; paint1(INK,cut8(x+22,34,24)); paint1(out?'#6d6878':c,cut8(x+22,34,21)); G.save(); G.beginPath(); cut8(x+22,34,17)(); G.clip(); paint1(mix(HEROES[q.id].col,'#ffffff',.18),()=>G.rect(x,12,44,44)); at(x+22,36,()=>faceIcon(q.id,42)); G.restore(); v.team.forEach((o,k)=>{ paint1(INK,()=>G.rect(x+50+k*17,14,15,15)); paint1(o.dead?'#4a4358':c,()=>G.rect(x+53+k*17,17,9,9)); }); hpBar(x+52,38,44,9,q); G.globalAlpha=1; if(out)line1(()=>{G.moveTo(x+9,21);G.lineTo(x+35,47);G.moveTo(x+35,21);G.lineTo(x+9,47)},6,'#ff5c5c'); text(v.name||'You',x+50,80,18,out?'#a9a3b8':c); });
  if(m.news&&m.news.t>0)text(m.news.s,hw/2,150,34,'#ffe9a8'); else if(m.t>BRAWL.close-1&&m.t<BRAWL.close+3)text('The walls are closing!',hw/2,150,34,'#ffe9a8'); netWords(m); }
const netWords=m=>{ if(m.net&&m.net.lost)text('Connection lost. Trying again...',hw/2,220,32,'#ff8a7a'); if(m.ready>0)text(Math.ceil(m.ready),hw/2,262,66,'#ffd23f'); };

/* ---------- playing ---------- */
const myTeam=()=>loadout().team.map(q=>q.slice(0,2)); // cores do not count between players
let duelSet={bot:1,mode:'1v1'}; // what "Again" starts
function beginMatch(m){ match=m; match.done=0; camF=clamp(g.p.x-vw/2,0,Math.max(0,W-vw)); release(); beat=0; state='play'; CREW.forEach(bannerOf); show(null); watchBar(); document.activeElement&&document.activeElement.blur(); last=performance.now(); acc=0; }
const playAlone=mode=>mode==='brawl'?brawlBot():mode==='3v3'?relayBot():duelBot();
function brawlBot(){ duelSet={bot:1,mode:'brawl'}; hangUp(); initAudio(); const L=[{team:myTeam(),name:save.name||'You',me:1},...brawlBots(BRAWL.max-1,HEROES)].map((q,c)=>({...q,c})).sort(()=>Math.random()-.5); beginMatch(newMatch(L,{brawl:1,me:L.findIndex(q=>q.me)})); }
function duelBot(){ duelSet={bot:1,mode:'1v1'}; hangUp(); initAudio(); const ids=Object.keys(HEROES),dps=ids.filter(i=>HEROES[i].role==='DPS'),sup=ids.filter(i=>HEROES[i].role!=='DPS').sort(()=>Math.random()-.5); const T=[dps[Math.random()*dps.length|0],...sup.slice(0,2)].map(i=>[i,HEROES[i].sig]); beginMatch(newMatch([{team:myTeam(),name:save.name||'You'},{team:T,name:'Computer',bot:1}])); }
function stepDuel(dt){ const m=match,own=!watching()&&stillIn(g); readKeys(); music(); if(own)takeInput(m); else { for(const k of['jump','dash','buddy','ult'])input[k]=false; input.swap=input.combo=-1; if(m.you>=0){ Object.assign(m.ins[m.you],freshInput()); if(m.net&&!m.over)netSend(m); } }
  acc+=dt; while(acc>=DT){ acc-=DT; stepMatch(m,DT); } watchStep(m,dt);
  if(m.over){ if(!m.done&&m.over.side>=0){ if(m.brawl)look(m.over.side); for(const v of[g,...m.views])if(v.side===m.over.side)triumph(v); } if((m.done+=dt)>WINT+.3)duelEnd(); } }
function takeInput(m){ const q=m.ins[m.you]; for(const k of['jump','dash','buddy','ult'])if(input[k]){ q[k]=true; if(m.net)m.net.ev[k]=1; input[k]=false; } if(input.swap>=0){ q.swap=input.swap; if(m.net)m.net.ev.w=input.swap; m.swapAt=performance.now(); input.swap=-1; } if(input.combo>=0){ q.combo=input.combo; if(m.net)m.net.ev.c=input.combo; m.swapAt=performance.now(); input.combo=-1; }
  q.x=input.x; q.down=input.down; q.jumpHeld=input.jumpHeld; q.fire=carrying(g)?!!(keys.j||mouse.down||touch.fire!=null):input.fire; q.aim=input.aim; if(m.net)netSend(m); }
function leaveMatch(){ if(match){ match=null; hangUp(); watchBar(); } }

/* ---------- online ---------- */
let line_=null; // {ws, code, token, ev, n, hist, ...}
const canOnline=()=>location.protocol.startsWith('http')&&!/claude/.test(location.hostname);
function hangUp(){ if(line_){ const l=line_; line_=null; l.bye=1; try{ l.ws.send('{"t":"bye"}'); l.ws.close(); }catch{} } }
function tell(s){ const e=$('dmsg'); if(e)e.textContent=s; }
function dial(first,old){ const l=old||{ev:{},n:0,hist:[],tries:0,first}; line_=l; l.ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/play');
  l.ws.onopen=()=>{ l.lost=0; l.ws.send(JSON.stringify(l.token?{t:'back',code:l.code,token:l.token,round:l.round}:first)); };
  l.ws.onmessage=e=>{ let d; try{ d=JSON.parse(e.data); }catch{ return; } if(line_===l)hear(l,d); };
  l.ws.onclose=()=>{ if(l.bye||line_!==l)return; if(l.token&&l.tries++<12){ l.lost=1; setTimeout(()=>line_===l&&dial(first,l),1000); } else { line_=null; const was=match&&match.net===l; if(was){ match=null; duelPage(); } tell(l.token?'The connection is gone.':'Could not reach the server. Online play only works on the game\'s own address.'); if(!$('duel').hidden)room(null); } }; }
function hear(l,d){ if(d.t==='room'){ l.code=d.code; l.token=d.token; l.tries=0; l.room=d; if(match&&match.net===l&&!match.over&&!d.live){ match=null; duelPage(); } if(!$('duel').hidden)room(d); else if(!$('duelend').hidden)waitWords(d); }
  if(d.t==='say')tell(d.s);
  if(d.t==='no'){ l.bye=1; l.ws.close(); line_=null; if(match&&match.net===l||$('duel').hidden){ match=null; duelPage(); } room(null); tell(d.why); }
  if(d.t==='start'){ duelSet={net:1}; initAudio(); l.hist=[]; l.n=0; l.round=d.round; const m=newMatch(d.views,{me:Math.max(0,d.you),you:d.you,remote:1,relay:d.mode==='3v3',brawl:d.mode==='brawl'}); m.net=l; beginMatch(m); }
  if(d.t==='s'&&match&&match.net===l){ let past=null; while(l.hist.length&&l.hist[0].n<=d.k)past=l.hist.shift(); applySnap(match,d.s,match.you,past); } }
function netSend(m){ const l=m.net,q=m.ins[m.you],p=m.views[m.you].p; if(l.ws.readyState!==1)return; const now=performance.now(); const o=[q.x,q.down?1:0,q.jumpHeld?1:0,q.fire?1:0,q.aim===null?null:r2(q.aim)], ev=Object.keys(l.ev).length; if(!ev&&now-(l.at||0)<15)return; l.at=now; l.n++; l.hist.push({n:l.n,x:p.x,y:p.y}); if(l.hist.length>240)l.hist.shift(); l.ws.send(JSON.stringify({t:'i',n:l.n,o,...(ev?{e:l.ev}:{})})); l.ev={}; }

/* ---------- Relay: how it looks ---------- */
// The goals: a ring of light between two posts, in the colour of its side
function drawGoals(t){ const m=g.pvp; for(const s of[0,1]){ const x=bellX(s),y=RELAY.bellY,c=s===g.side?TEAMC[0]:TEAMC[1],hit=m.goal&&m.goal.side!==s?m.goal.t:0,R=RELAY.bellR; for(const d of[-1,1]){ paint1(INK,()=>G.rect(x+d*(R+17)-9,y-26,18,FLOOR-y+26)); paint1('#59658c',()=>G.rect(x+d*(R+17)-5,y-22,10,FLOOR-y+22)); paint1('#8e9cc4',()=>G.rect(x+d*(R+17)-5,y-22,4,FLOOR-y+22)); }
    G.globalAlpha=.22+(hit?.3:.06*Math.sin(t*3)); paint1(c,oval(x,y,R-6,R-6)); G.globalAlpha=1; line1(oval(x,y,R),20,INK); line1(oval(x,y,R),12,c); line1(oval(x,y,R+2),3,'#ffffff'); for(let i=0;i<6;i++){ const a=t*(hit?6:1.1)+i*TAU/6; at(x+Math.cos(a)*R,y+Math.sin(a)*R,()=>shape('#ffffff',gem(0,0,8,a),3)); }
    if(hit>0)for(let i=0;i<3;i++){ G.globalAlpha=Math.max(0,hit/2.2-i*.15); line1(oval(x,y,90+(2.2-hit)*260-i*40),7,'#ffe9a8'); G.globalAlpha=1; } } }
function drawClapper(t){ const m=g.pvp,c=m.c; if(m.goal&&c.wait>.6)return; const col=c.side<0?'#ffd23f':c.side===g.side?TEAMC[0]:TEAMC[1],n=Math.max(1,c.notes.length); G.globalAlpha=.3; paint1(col,oval(c.x,c.y,34+Math.sin(t*6)*4)); G.globalAlpha=1; at(c.x,c.y,()=>{ shape('#ffc12e',star4(0,0,27,t*1.8,.52),4); paint1('#fff6d0',star4(0,0,14,-t*2.4,.4)); for(let i=0;i<n;i++){ const a=t*2.6+i*TAU/n; shape(col,oval(Math.cos(a)*36,Math.sin(a)*36,8),3); } });
  if(c.by<0&&c.idle>RELAY.reset-3)text(Math.ceil(RELAY.reset-c.idle),c.x,c.y-46,28,'#fff'); if(carrying(g)&&!watching()&&g.aimHeld!==null&&g.aimHeld!==undefined){ const a=g.aimHeld==='auto'?throwAim(g):g.aimHeld,vx=Math.cos(a)*RELAY.speed+g.p.vx*.3,vy=Math.sin(a)*RELAY.speed-RELAY.lift; for(let i=1;i<13;i++){ const k=i*.075,x=c.x+vx*k,y=c.y+vy*k+RELAY.g*k*k/2; if(y>FLOOR)break; shape('#ffffff',oval(x,y,7-i*.3),3); } } }
function relayHud(t){ const m=g.pvp,left=Math.max(0,Math.ceil(RELAY.time-m.t)),s=g.side; plate(hw/2-120,10,240,76); text(Math.floor(left/60)+':'+String(left%60).padStart(2,'0'),hw/2,46,34,left<=20?'#ff8a7a':'#fff'); text(m.score[s],hw/2-84,64,52,TEAMC[0]); text(m.score[1-s],hw/2+84,64,52,TEAMC[1]); text('first to '+RELAY.win,hw/2,74,18,'#ffe9a8');
  if(m.goal){ const mine=m.goal.side===s; text((mine?'Goal! ':'Their goal. ')+m.goal.n+(m.goal.n>1?' points':' point'),hw/2,170,48,mine?'#ffd23f':'#ffb0a0'); } else if(carrying(g)&&!watching())text('Run into the red ring, or hold Fire and let go to throw',hw/2,126,24,'#fff'); if(g.p.ko>0&&g.team[0].dead)text('Back in '+Math.ceil(g.p.ko),hw/2,230,44,'#fff'); if(m.net&&m.net.lost)text('Connection lost. Trying again...',hw/2,290,32,'#ff8a7a'); if(m.ready>0)text(Math.ceil(m.ready),hw/2,262,66,'#ffd23f');
  const x=m.c.x-cam; if(x<-20||x>vw+20){ const e=x<0?-1:1; at(e<0?34:hw-34,360,()=>{ shape('#ffd23f',poly(-14,-20,20,0,-14,20),4); },0,e*(1+Math.sin(t*8)*.12),1); } }
function relayBot(){ duelSet={bot:1,mode:'3v3'}; hangUp(); initAudio(); beginMatch(newMatch(fillSix([{team:[myPick()],name:save.name||'You',side:0}],HEROES),{relay:1})); }
