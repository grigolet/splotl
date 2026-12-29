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
function drawOthers(t){ const mine=g,m=g.pvp; let most=null,mn=0; if(m.brawl)for(const v of m.views)for(const e of v.mobs)if(e.v===mine){ let n=0; for(const k in e.mk)if(e.mk[k])n+=e.mk[k].n; if(n>mn){ mn=n; most=v; } } if(m.brawl&&!winNow())for(const v of m.views)if(v.p.ko<=0){ const p=v.p,y=under(p.x,p.y)+4; line1(()=>G.ellipse(p.x,y,40,9,0,0,TAU),9,INK); line1(()=>G.ellipse(p.x,y,40,9,0,0,TAU),5,sideC(v)); } for(const v of m.views){ const p=v.p,q=v.team[v.a]; if(m.bases&&!baseVisible(mine.p,p))continue; if(v!==mine){ if(v.side===mine.side)inView(v,()=>drawFighter(p,t)); inView(v,()=>{ drawSkillBack(t); for(const r of g.rings)drawRing(r); drawShots(t); drawMuzzle(p,t); drawSkillFront(t); for(const b of g.bits){ G.globalAlpha=clamp(b.life/b.max*1.6,0,1); drawBit(b); } G.globalAlpha=1; });
      if(p.ko<=0&&!winNow()){ const c=sideC(v),y=inView(v,()=>barY(p))-13; paint1(INK,()=>G.rect(p.x-37,y,74,13)); paint1('#4a2230',()=>G.rect(p.x-34,y+3,68,7)); paint1(c,()=>G.rect(p.x-34,y+3,68*q.hp/q.max,7)); } }
    if(v.side!==mine.side)for(const e of v.mobs)if(e.v===mine&&mine.p.ko<=0)inView(v,()=>onto(e,()=>{ drawMarks(t); if(!m.brawl||v===most)drawMarkRow(e.x,e.y+BOSS.rival.top,t); })); }
  // the walls of light that close in at the end
  if(m.walls[0]>0)for(const[x,s]of[[m.walls[0],-1],[m.walls[1],1]]){ G.globalAlpha=.3; paint1('#2f2358',()=>G.rect(s<0?x-900:x,-200,900,H+240)); G.globalAlpha=.85; paint1('#ffe9a8',()=>G.rect(x-4,-200,8,H+240)); for(let i=0;i<9;i++)paint1('#ffc12e',star4(x,((i*97+t*60)%820)-180,16,t*2,.3)); G.globalAlpha=1; } }
// Clock and both teams, in place of the score
function duelHud(t){ if(g.pvp.bases)return basesHud(t); if(g.pvp.brawl)return brawlHud(t); const m=g.pvp,left=Math.max(0,Math.ceil(PVP.time-m.t)); plate(hw/2-60,10,120,58); text(left,hw/2,52,46,left<=40?'#ff8a7a':'#fff'); const e=g.b.v; if(!e)return;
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
const playAlone=mode=>mode==='brawl'?brawlBot():mode==='3v3'?basesBot():duelBot();
function brawlBot(){ duelSet={bot:1,mode:'brawl'}; hangUp(); initAudio(); const L=[{team:myTeam(),name:save.name||'You',me:1},...brawlBots(BRAWL.max-1,HEROES)].map((q,c)=>({...q,c})).sort(()=>Math.random()-.5); beginMatch(newMatch(L,{brawl:1,me:L.findIndex(q=>q.me)})); }
function duelBot(){ duelSet={bot:1,mode:'1v1'}; hangUp(); initAudio(); const ids=Object.keys(HEROES),dps=ids.filter(i=>HEROES[i].role==='DPS'),sup=ids.filter(i=>HEROES[i].role!=='DPS').sort(()=>Math.random()-.5); const T=[dps[Math.random()*dps.length|0],...sup.slice(0,2)].map(i=>[i,HEROES[i].sig]); beginMatch(newMatch([{team:myTeam(),name:save.name||'You'},{team:T,name:'Computer',bot:1}])); }
function stepDuel(dt){ const m=match,own=!watching()&&stillIn(g); readKeys(); music(); if(own)takeInput(m); else { for(const k of['jump','dash','buddy','recall','ult'])input[k]=false; input.swap=input.combo=-1; if(m.you>=0){ Object.assign(m.ins[m.you],freshInput()); if(m.net&&!m.over)netSend(m); } }
  acc+=dt; while(acc>=DT){ acc-=DT; stepMatch(m,DT); } watchStep(m,dt);
  if(m.over){ if(!m.done&&m.over.side>=0){ if(m.brawl)look(m.over.side); for(const v of[g,...m.views])if(v.side===m.over.side)triumph(v); } if((m.done+=dt)>WINT+.3)duelEnd(); } }
function takeInput(m){ const q=m.ins[m.you]; for(const k of['jump','dash','buddy','recall','ult'])if(input[k]){ q[k]=true; if(m.net)m.net.ev[k]=1; input[k]=false; } if(input.swap>=0){ q.swap=input.swap; if(m.net)m.net.ev.w=input.swap; m.swapAt=performance.now(); input.swap=-1; } if(input.combo>=0){ q.combo=input.combo; if(m.net)m.net.ev.c=input.combo; m.swapAt=performance.now(); input.combo=-1; }
  q.x=input.x; q.down=input.down; q.jumpHeld=input.jumpHeld; q.fire=input.fire; q.aim=input.aim; if(m.net)netSend(m); }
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
  if(d.t==='start'){ duelSet={net:1}; initAudio(); l.hist=[]; l.n=0; l.round=d.round; const m=newMatch(d.views,{me:Math.max(0,d.you),you:d.you,remote:1,bases:d.mode==='3v3',brawl:d.mode==='brawl'}); m.net=l; m.views.forEach((v,i)=>{ v.title=d.views[i].title; }); beginMatch(m); }
  if(d.t==='s'&&match&&match.net===l){ let past=null; while(l.hist.length&&l.hist[0].n<=d.k)past=l.hist.shift(); applySnap(match,d.s,match.you,past); } }
function netSend(m){ const l=m.net,q=m.ins[m.you],p=m.views[m.you].p; if(l.ws.readyState!==1)return; const now=performance.now(); const o=[q.x,q.down?1:0,q.jumpHeld?1:0,q.fire?1:0,q.aim===null?null:r2(q.aim)], ev=Object.keys(l.ev).length; if(!ev&&now-(l.at||0)<15)return; l.at=now; l.n++; l.hist.push({n:l.n,x:p.x,y:p.y}); if(l.hist.length>240)l.hist.shift(); l.ws.send(JSON.stringify({t:'i',n:l.n,o,...(ev?{e:l.ev}:{})})); l.ev={}; }

function basesBot(){ duelSet={bot:1,mode:'3v3'}; hangUp(); initAudio(); beginMatch(newMatch(fillSix([{team:[myPick()],name:save.name||'You',side:0}],HEROES),{bases:1})); }

/* ---------- Bases ---------- */
const baseColour=side=>side<0?'#fff5d5':TEAMC[side===g.side?0:1];
const baseName=v=>v.i===v.pvp.you?'You':v.name||HEROES[v.team[0].id].name;
function baseBadge(b,x,y,r){
  const c=baseColour(b.side),light=mix(c,'#fff',.55),shade=mix(c,'#241439',.52);
  paint1(INK,oval(x,y,r+3));
  paint1(vgrad(G,y-r,y+r,light,c,shade),oval(x,y,r));
  paint1('#302942',oval(x,y,r*.89));
  paint1(vgrad(G,y-r,y+r,light,c,shade),oval(x,y,r*.62));
  if(b.progress>0){
    const a=TAU*(b.progress-.25),tint=baseColour(b.taking);
    line1(()=>G.arc(x,y,r*.766,-TAU/4,a),r*.23,tint);
    paint1('#fff',oval(x+Math.cos(a)*r*.766,y+Math.sin(a)*r*.766,r*.1));
  }
  text(b.id,x,y+r*.29,r*.82,'#fff');
}
// The inlaid platform marks the exact width that counts. The same crest and
// capture ring fly over it and appear under the clock, even when off screen.
function drawBases(t){
  for(const b of g.pvp.bases){
    if(b.x<cam-180||b.x>cam+vw+180)continue;
    const c=baseColour(b.side),shade=mix(c,'#29173d',.54),light=mix(c,'#fff',.58),w=BASES.radius;
    at(b.x,b.y,()=>{
      const y=(b.weight>1?-276:-264)+Math.sin(t*2+b.x)*4;
      paint1(vgrad(G,-235,0,rgba(c,0),rgba(c,.12),rgba(c,.59)),()=>G.rect(-w,-235,w*2,235));
      paint1(INK,poly(-w-5,-4,w+5,-4,w+5,16,w-14,35,-w+14,35,-w-5,16));
      paint1(vgrad(G,0,32,light,c,shade),poly(-w,0,w,0,w,14,w-16,30,-w+16,30,-w,14));
      paint1(shade,poly(-w+31,10,w-31,10,w-43,21,-w+43,21));
      paint1(light,rr(-w+40,11,2*w-80,4,2));
      for(const d of[-1,1])at(d*w,0,()=>{
        paint1(vgrad(G,-126,0,rgba(c,0),rgba(c,.6)),poly(-3,-126,4,-126,12,0,-12,0));
        paint1(INK,gem(0,0,22)); paint1(c,gem(0,0,16)); paint1('#fff',gem(-2,-4,8));
      });
      for(let i=0;i<9;i++){
        const k=(i*.382+t*.4)%1;
        paint1(rgba(c,Math.sin(k*Math.PI)),star4((i*97%244)-122,-18-k*150,5+5*Math.sin(k*Math.PI),TAU/4,.27));
      }
      const glow=G.createRadialGradient(0,y,34,0,y,122);
      glow.addColorStop(0,rgba(c,.64)); glow.addColorStop(1,rgba(c,0));
      paint1(glow,oval(0,y,122));
      for(const d of[-1,1])at(0,y,()=>{
        const tail=poly(28,-18,72,-12,104,-20,90,4,102,24,61,32,28,21);
        line1(tail,8,INK); paint1(vgrad(G,-18,32,light,c,shade),tail);
        paint1(shade,poly(43,-14,68,-11,52,22,32,24));
        paint1(light,star4(75,6,12,TAU/4,.36));
      },0,d,1);
      baseBadge(b,0,y,b.weight>1?64:52);
      if(b.weight>1){
        paint1(INK,rr(52,y-24,98,48,9));
        text('x1.5',100,y+12,32,'#ffe690');
      }
      if(b.contested){
        paint1(INK,rr(-241,y-22,176,44,10));
        text('Contested',-153,y+10,28,'#ffdb60');
      }
    });
  }
}
function baseHealing(t){
  for(const v of g.pvp.views){
    const p=v.p;
    if(!v.healing||v.team[0].dead||!baseVisible(g.p,p)||p.x<cam-60||p.x>cam+vw+60)continue;
    for(const d of [-1,1]){
      const phase=still?.5:(t+v.i*.17+d*.25)%1;
      alpha(Math.sin(phase*Math.PI),()=>at(p.x+d*47,p.y-18-phase*70,()=>{
        for(const [r,w,c] of [[11,5,'#24402e'],[9,3,'#a5ec4d']]){
          paint1(c,()=>{ G.rect(-r,-w,2*r,2*w); G.rect(-w,-r,2*w,2*r); });
        }
      }));
    }
  }
}
function baseTags(m,loss){
  const k=wcss/css,used=[];
  for(const v of m.views){
    const p=v.p,x=(p.x-cam)*k;
    if(p.ko>0||x<0||x>hw||!baseVisible(g.p,p))continue;
    const s=baseName(v),w=Math.max(44,s.length*13.4+20);
    const marked=m.views.some(o=>o.mobs.some(e=>e.v===v&&Object.values(e.mk).some(Boolean)));
    let y=Math.max(138,(p.y+(inView(v,()=>vis().topY)??-120)-26-(marked?40:0)+sky+camY)*k);
    // When heroes meet, keep both names off the crest and above the action.
    let left=clamp(x,w/2+4,hw-w/2-4);
    if(left+w/2>hw-306&&y<272)left=Math.min(left,hw-306-w/2);
    if(loss&&Math.abs(y-288)<62){
      if(loss.x<cam)left=Math.max(left,100+w/2);
      else left=Math.min(left,hw-100-w/2);
    }
    for(let i=0;i<6;i++){
      const other=used.find(a=>Math.abs(a.x-left)<(w+a.w)/2+4&&Math.abs(a.y-y)<36);
      if(!other)break;
      const gap=(w+other.w)/2+5,shift=other.x+(left<other.x?-gap:gap);
      if(Math.abs(x-shift)<34&&shift>w/2&&shift<hw-w/2)left=shift;
      else y-=38;
    }
    used.push({x:left,y,w}); nameTag(s,left,y,sideC(v));
  }
}
function baseRoster(v,x){
  const h=v.team[0],down=h.dead,c=sideC(v),s=baseName(v);
  G.globalAlpha=down?.48:1;
  paint1(INK,cut8(x,37,30)); paint1(c,cut8(x,37,27));
  G.save(); G.beginPath(); cut8(x,37,23)(); G.clip();
  paint1(mix(HEROES[h.id].col,'#fff',.24),oval(x,37,26));
  at(x,39,()=>faceIcon(h.id,55)); G.restore(); G.globalAlpha=1;
  if(down)text('×',x,51,43,'#ffdc96');
  else hpBar(x-27,61,54,6,h);
  G.font='24px '+LK.font+',sans-serif';
  at(x,93,()=>text(s,0,0,21,down?'#bfbac6':c),0,Math.min(1,89/Math.max(1,G.measureText(s).width)),1);
}
function basesHud(t){
  const m=g.pvp,mid=hw/2,left=Math.max(0,Math.ceil(BASES.time-m.t));
  const loss=m.bases.filter(b=>b.side===g.side&&b.active&&(b.x<cam||b.x>cam+vw)).sort((a,b)=>b.progress-a.progress)[0];
  if(!winNow())baseTags(m,loss);
  plate(mid-225,7,450,50);
  text(Math.floor(left/60)+':'+String(left%60).padStart(2,'0'),mid,44,32,left<=20?TEAMC[1]:'#fff');
  for(const d of[-1,1]){
    const side=d<0?g.side:1-g.side,c=baseColour(side),score=m.score[side],w=118;
    at(mid+d*54,19,()=>{
      paint1(INK,rr(-4,-4,w+8,33,10)); paint1('#4b445e',rr(0,0,w,25,6));
      if(score>0)paint1(vgrad(G,0,25,mix(c,'#fff',.6),c,mix(c,INK,.35)),rr(0,0,w*score/BASES.win,25,5));
      for(let i=1;i<4;i++)paint1(rgba(INK,.45),()=>G.rect(i*w/4-1,0,2,25));
    },0,d,1);
    text(Math.floor(score),mid+d*198,44,29,c);
    m.views.filter(v=>v.side===side).forEach((v,i)=>baseRoster(v,mid+d*(281+96*i)));
  }
  m.bases.forEach((b,i)=>{
    const x=mid+(i-1)*77;
    baseBadge(b,x,93,b.weight>1?34:29);
    if(b.contested)text('!',x+27,96,26,'#ffdb60');
  });
  baseMap(m);
  if(loss){
    const d=loss.x<cam?-1:1,x=mid+d*(mid-64);
    at(x,288,()=>{ const arrow=poly(-18,-23,14,-23,14,-34,53,0,14,34,14,23,-18,23);
      line1(arrow,8,INK); paint1(vgrad(G,-25,25,'#ffce94',TEAMC[1],'#bd3642'),arrow);
    },0,d,1); text(loss.id,x,300,32,'#fff');
  }
  const b=m.bases.filter(o=>o.event&&m.t-o.event.at<1.8&&(o.side===g.side||o.event.previous===g.side))
    .sort((a,b)=>b.event.at-a.event.at||+b.event.by.includes(m.you)-a.event.by.includes(m.you))[0];
  if(!watching()&&g.team[0].dead)text('Back in '+Math.max(1,Math.ceil(g.p.ko)),mid,166,34,'#fff');
  else if(b)text(b.side<0?b.id+' is lost':(b.event.by.includes(m.you)?'You':'Your team')+' took '+b.id,mid,hh-(watching()?113:58),31,b.side<0?TEAMC[1]:TEAMC[0]);
  else if(m.t<3){
    const y=hh-110;
    plate(mid-270,y,540,80);
    text('Take a base in 2.4 s. Faster together!',mid,y+32,26,'#fff');
    text('B scores 50% more. First to 100 wins.',mid,y+66,24,'#fff1c8');
  }
  netWords(m);
}

// A portcullis of light marks the boundary that only the home team crosses.
function drawSluices(t,dt,reset){
  for(const side of [0,1]){
    const x=side?W-BASES.safe:BASES.safe,c=baseColour(side);
    if(x<cam-400||x>cam+vw+400)continue;
    at(x,FLOOR,()=>{
      paint1(vgrad(G,-480,0,rgba(c,0),rgba(c,.11),rgba(c,.44)),()=>G.rect(-BASES.safe,-480,BASES.safe,480));
      paint1(vgrad(G,-540,0,rgba(c,0),c,c),()=>G.rect(-4,-540,8,540));
      for(let j=0;j<6;j++)paint1(c,gem(0,-((t*44+83*j)%498),9));
      paint1(INK,rr(-BASES.safe,-5,BASES.safe+8,26,6));
      paint1(c,rr(-BASES.safe,0,BASES.safe,11,4));
      for(let j=0;j<3;j++)paint1(c,poly(-48-j*34,-46,-26-j*34,-32,-48-j*34,-18,-48-j*34,-27,-41-j*34,-32,-48-j*34,-37));
    },0,side?-1:1,1);
  }
  const fade=g.sluiceFade||(g.sluiceFade=[]);
  SLUICES.forEach((s,i)=>{
    const target=+seeSluice(g.p,s);
    fade[i]=reset||still?target:(fade[i]||0)+(target-(fade[i]||0))*(1-Math.exp(-dt*12));
    if(Math.abs(s.x-cam-vw/2)>vw/2+BASES.tunnelHalf+BASES.hatch+32)return;
    if(fade[i]>.005)alpha(fade[i],()=>drawVault(s,t));
    for(const x of s.doors)at(x,FLOOR,()=>{
      const w=BASES.hatch;
      paint1(INK,rr(-w,-5,w*2,35,5));
      for(let j=-w+6;j<w;j+=18)paint1('#926752',()=>G.rect(j,0,11,22));
      for(const d of[-1,1])paint1('#ffc556',()=>G.rect(d*(w-10)-6,-5,12,35));
      if(g.p.ko<=0&&g.p.ground&&Math.abs(g.p.x-x)<=w){
        const below=g.p.y===BASES.depth;
        if(below||g.p.y===FLOOR){
          const top=58+(below?BASES.depth-FLOOR:0);
          paint1(INK,rr(-104,top,208,42,10));
          text(below?'Jump out':'Down + Jump',0,top+31,28,'#ffe282');
        }
      }
      for(const y of[10,26])shape('#ffe282',poly(-23,y,0,y+12,23,y,23,y+9,0,y+23,-23,y+9),4);
    });
  });
}
function drawVault(s,t){
  const [a,b]=s.doors,w=BASES.hatch,left=a-w,width=b-a+w*2,bottom=BASES.depth;
  G.save();
  G.beginPath(); G.rect(left,FLOOR+18,width,bottom-FLOOR+54); G.clip();
  paint1(vgrad(G,FLOOR+18,bottom,'#18152d','#363150','#202037'),()=>G.rect(left,FLOOR,width,300));
  for(let i=-3;i<=3;i++)at(s.x+i*BASES.tunnelHalf/3,bottom,()=>{
    const arch=()=>{ G.moveTo(-92,0); G.lineTo(-92,-94); G.arc(0,-94,92,Math.PI,TAU); G.lineTo(92,0); };
    line1(arch,24,'#51425f'); line1(arch,12,'#282339'); paint1('#15162e',arch);
    for(let j=-2;j<=2;j++)paint1('#27253f',()=>G.rect(j*30-5,-148,10,148));
    for(const d of[-1,1])paint1('#67556c',()=>G.rect(d*94-15,-108,30,17));
    if(Math.abs(i)===1){
      flicker(0,-128,82,t,'#ffc56c');
      shape('#ffa548',rr(-12,-145,24,36,6),5);
      paint1('#fff6ba',rr(-6,-140,12,22,4));
    }
  });
  for(const x of s.doors){
    for(const d of[-1,1])paint1('#ba8753',()=>G.rect(x+d*44-5,FLOOR+16,10,224));
    for(let j=0;j<8;j++)paint1('#e5b878',()=>G.rect(x-44,FLOOR+41+j*28,88,7));
  }
  LK.platform(left,bottom,width,55);
  at(s.x,bottom,()=>{
    paint1(vgrad(G,-170,0,'#52ffc400','#53ffc43d','#53ffc499'),()=>G.rect(-84,-170,168,170));
    paint1('#8affd6',rr(-84,-4,168,9,4));
    flicker(0,-111,66,t,'#6cffdc');
    for(const r of[0,TAU/4])at(0,-110,()=>paint1('#b4ffe1',rr(-9,-27,18,54,3)),r);
  });
  G.restore();
}

// Show a moving 42% of the field. Marks are drawn in order so the diamond
// remains visible even when all six players contest the same point.
function baseMap(m){
  const w=286,h=128,x=hw-w-14,y=108,span=W*.42,k=(w-22)/span,lo=clamp(g.p.x-span/2,0,W-span);
  const X=u=>x+11+(u-lo)*k,Y=v=>y+12+v*(h-46)/BASES.depth;
  paint1('#171628df',rr(x,y,w,h,13));
  line1(rr(x,y,w,h,13),3,'#998aa3');
  G.save(); G.beginPath(); G.rect(x+3,y+3,w-6,h-6); G.clip();
  for(const s of SLUICES)if(seeSluice(g.p,s)){
    const [a,b]=s.doors;
    line1(()=>{G.moveTo(X(a),Y(FLOOR)); G.lineTo(X(a),Y(BASES.depth)); G.lineTo(X(b),Y(BASES.depth)); G.lineTo(X(b),Y(FLOOR));},4,'#7b809b');
  }
  for(const [u,v,l]of [[0,FLOOR,W],...LEVELS.bases.layout])
    paint1('#b9b8cb',()=>G.rect(X(u),Y(v),l*k,4));
  for(const s of SLUICES)for(const d of s.doors)paint1('#ffc556',()=>G.rect(X(d)-7,Y(FLOOR),14,5));
  for(const b of m.bases){
    if(b.x<lo||b.x>lo+span)continue;
    const u=clamp(X(b.x),x+21,x+w-21),v=y+h-7,c=baseColour(b.side);
    paint1(c,()=>G.rect(X(b.x-BASES.radius),Y(b.y)-2,2*BASES.radius*k,6));
    paint1(c,rr(u-16,v-21,32,25,5));
    text(b.id,u,v,19,'#fff');
  }
  for(const v of [...m.views.filter(v=>v!==g),g]){
    if(v.p.ko>0||v.p.x<lo||v.p.x>lo+span||!baseVisible(g.p,v.p))continue;
    const u=X(v.p.x),a=Math.max(y+16,Y(v.p.y)-8);
    if(v===g){
      const diamond=r=>poly(u,a-r,u+r,a,u,a+r,u-r,a);
      shape('#fff',diamond(13),4); paint1('#178bc9',diamond(7));
    }
    else shape(sideC(v),oval(u,a,7),4);
  }
  G.restore();
}
