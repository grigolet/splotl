// Fights between people: 1v1, teams of three (bases.js), and the brawl, everyone against everyone. The same file runs in the browser and on the server, and never draws.
// Every player has a complete fight of their own (a "view": the same object as g). In it the other players are the enemies: BOSS.rival.
// So every weapon, mark, skill and ultimate works exactly as against a boss, only the damage is scaled and lands on the other player's hero.
// A match: {views, ins, t, over, server}. views[i].side says who belongs together.
const PVP={time:120,close:80,closing:14,dmg:.072,help:.6,haven:.4,hit:28,ult:45,heal:.5,swap:1.2,sleep:2.5,marks:5,hp:.2,def:30,slow:.25,mul:{ilvara:1.25,rhea:.95,nyra:.8,lumi:.55,oren:1.3,tali:1.3,casimir:1,aurel:1,vesna:.9},range:620,bases:1.2,gang:.3,gangT:1.5,ko:1,safe:1.2};
// Round 49: a hill in the middle with a stone bridge over it, crates to hide behind, terraces at both ends, light gratings between. Everything mirrored
{ const half=[[0,500,600,60,3,[0,160]],[252,352,240,20],[660,392,192,20],[964,504,64,56,3],[1060,312,192,20]], w=3000;
LEVELS.breakwater={ w, wall:3, layout:[...half.flatMap(q=>{ const[x,y,b,h,k,r]=q; return[q,[w-x-b,y,b,h,k,r&&[r[1],r[0]]]]; }),[1180,464,640,96,3,[210,210]],[1332,240,336,44,3]], start:[760,2240] }; }
// Steps rise 136 units at a time. The outer overlooks span the side
// rings, and the two high approaches meet on a deck above the bridge.
const quayHalf=[[456,424,380,40],[752,288,416,40],[1048,424,288,40],
  [1264,152,480,40],[1206,504,64,56,3],[1738,504,64,56,3],[1672,424,280,40],[1840,288,392,40],
  [2112,152,320,40],[2256,424,360,40],[2480,288,352,40],[2688,152,336,40]];
LEVELS.bases={w:BASES.width,start:[104,BASES.width-104],layout:[
  ...quayHalf,...quayHalf.map(([x,y,w,h,k])=>[BASES.width-x-w,y,w,h,k]),
  [BASES.width/2-256-280,BASES.bridge,512+560,FLOOR-BASES.bridge,3,[280,280]] /* the bridge is a hill */,[BASES.width/2-208,288,416,40]],
  scenes:[{lo:0,props:[['arch',192,1],['post',900,.8],['post',BASES.width-900,.8],['arch',BASES.width-192,1]]}]};
// The brawl: up to six players, each a side of their own. The last one with a hero standing wins.
// crowd: for every further rival who hit you within the last crowdT seconds, each hit counts less: 1 / (1 + crowd x further rivals). At 1 a crowd hurts no more than a single rival; dmg (for every player beyond the first) makes up for the time that costs. Without it the two who start at the edges win nearly always, because the others are shot from both sides.
const BRAWL={max:6,dmg:.12,crowd:1,crowdT:2.5,time:150,close:85,gap:1200,wide:3000};
LEVELS.ring={ w:3600, wall:3, layout:[[1420,404,760,40,3],[1104,514,64,46,3],[2432,514,64,46,3],[700,514,64,46,3],[2836,514,64,46,3],[330,420,250,40],[3020,420,250,40],[800,300,210,40],[2590,300,210,40],[1660,262,280,40]] };
const brawlStart=(i,n)=>LEVELS.ring.w/2+(i-(n-1)/2)*Math.min(BRAWL.gap,BRAWL.wide/Math.max(1,n-1));
const matchTime=m=>m.brawl?BRAWL.time:PVP.time, closeAt=m=>m.brawl?BRAWL.close:PVP.close;
// Computer players for a brawl: a damage dealer first, then two others, every team different
function brawlBots(n,H){ const mix=L=>L.sort(()=>Math.random()-.5), ids=Object.keys(H), D=mix(ids.filter(i=>H[i].role==='DPS')), S=ids.filter(i=>H[i].role!=='DPS'); return Array.from({length:n},(_,i)=>{ const d=D[i%D.length]; return{team:[d,...mix([...S]).slice(0,2)].map(q=>[q,H[q].sig]),name:'Computer '+(i+1),bot:1}; }); }
const inView=(v,fn)=>{ const was=g; g=v; try{ return fn(); } finally{ g=was; } };
const freshInput=()=>({x:0,down:false,jump:false,jumpHeld:false,dash:false,buddy:false,recall:false,ult:false,swap:-1,combo:-1,fire:false,aim:null});
let match=null; // the one being played here

BOSS.rival={ x:0,y:0,mid:0,top:-78,body:[],tip:'',shadow:()=>0,layout:[],
  parts:b=>{ const p=b.v.p; if(p.ko>0||p.inv>0||p.dash>0||p.ghost>0)return[]; return p.low?[{x:p.x,y:p.y-20,r:19}]:[{x:p.x,y:p.y-26,r:19},{x:p.x,y:p.y-56,r:19}]; },
  draw(b,t){
    const k=b.v.p.ko; if(k<=0||k>.3&&!(k>9&&k<997.6))inView(b.v,()=>at(-b.x,-b.y,()=>drawFighter(b.v.p,t))); }, foe(){} };
const rivalOf=v=>({...enemy('rival'),v,f:1,x:v.p.x,y:v.p.y-44});

// me: the view that is shown; you: the view that is played here, -1 for someone who only watches
function newMatch(sels,opt={}){ const level=opt.brawl?'ring':opt.bases?'bases':'breakwater', L=LEVELS[level], m={me:opt.me||0,you:opt.you??(opt.me||0),brawl:!!opt.brawl,t:0,ready:opt.ready??3,over:null,server:!!opt.server,remote:!!opt.remote,views:[],ins:[],tick:0,walls:[0,L.w]};
  sels.forEach((s,i)=>{ newGame({team:s.team.map(q=>[q[0],q[1],[],q[2]?2:0]),boss:'rival',level,hard:0}); g.pvp=m; g.i=i; g.kos=0; g.c=s.c??i; g.side=opt.brawl?i:i%2; g.name=s.name||''; g.bot=g.cpu=!!s.bot; g.ready=m.ready; g.p.x=opt.brawl?brawlStart(i,sels.length):L.start[g.side]; g.p.face=g.p.x>L.w/2?-1:1; m.views.push(g); m.ins.push(freshInput()); });
  for(const v of m.views){ for(const q of v.team)q.hp=q.max=Math.round(maxHp(q)*(opt.bases?PVP.bases:1)*(v.team.some(o=>o.id==='tali')?1+PVP.hp:1)); v.mobs=m.views.filter(q=>q.side!==v.side).map(rivalOf); v.b=v.mobs[0]; } if(opt.bases)startBases(m); m.world=[W,CW,solid.slice()]; g=m.views[opt.me||0]; return m; }

// Damage from one player to another. One hit, with everything it sets off, can take at most PVP.hit; an ultimate PVP.ult.
function pvpDamage(e,d,ult,kind,own){
  if(e.v.pvp.bases&&(baseSafe(e.v)||!baseVisible(g.p,e.v.p)||!baseVisible(e.v.p,g.p)))return 0;
  d*=PVP.dmg*(PVP.mul[own]||1)*(kind==='help'&&!ult?PVP.help:1); const cap=ult?PVP.ult:PVP.hit, room=Math.max(0,cap-(e.took||0)); d=Math.min(d,room); e.took=(e.took||0)+d; const v=e.v, by=g; if(d<=0||v.pvp.remote||v.pvp.over)return d;
  return inView(v,()=>{ const p=g.p,q=me(); if(p.ko>0||q.dead)return 0; if(veilBlocks()){ p.inv=Math.max(p.inv,.25); return 0; }
    if(v.pvp.brawl)d*=(1+BRAWL.dmg*(v.pvp.views.length-1))*crowded(v,by.i); if(v.pvp.bases)d*=crowded(v,by.i,PVP.gang,PVP.gangT); d=throughGuard(q,softer(d)); if(q.id==='casimir'&&g.credit>0){ writeDebt(d); return d; } q.hp-=d; if(q.hp<=0)by.kos++; g.hits++; p.squash=Math.max(p.squash,.12); if(!sim&&g===match?.views[match.me]){ shake(3); if(d>8){ sfx('hurt'); say('ouch'); } }
    if(q.hp<=0){ q.hp=0; q.dead=true; q.fell=g.t; p.ko=PVP.ko; p.vx=p.vy=0; sfx('fall'); if(g.pvp.bases){ p.ko=BASES.back; v.falls++; } else if(!alive().length)p.ko=999; } return d; }); }
function crowded(v,by,k=BRAWL.crowd,T=BRAWL.crowdT){ const L=v.hitBy||(v.hitBy={}); L[by]=v.pvp.t; let n=0; for(const k in L)if(v.pvp.t-L[k]<T)n++; return 1/(1+k*(n-1)); }
const softer=d=>d*(g.haven>0?1-PVP.haven:1)*(me().id==='ilvara'?1-N.points.guard*crownLeft():1); // Tali's Sanctuary, weaker between people

function stepMatch(m,dt){ [W,CW,solid]=m.world; const keep=g, held={...input}; m.tick++; if(m.ready>0)m.ready-=dt; else if(!m.over)m.t+=dt;
  if(m.bases)stepBases(m,dt); else if(m.t>closeAt(m)){ const L=m.world[0],k=Math.min(1,(m.t-closeAt(m))/PVP.closing),in2=(L-1420)/2*k; m.walls=[in2,L-in2]; }
  m.views.forEach((v,i)=>{
    g=v;
    v.lo=m.bases&&v.side?BASES.safe:m.walls[0];
    v.hi=m.bases&&!v.side?BASES.width-BASES.safe:m.walls[1];
    for(const e of v.mobs){
      const p=e.v.p, protectedHero=p.ko>0||m.bases&&baseSafe(e.v);
      e.x=p.x; e.y=p.y-44;
      e.gone=protectedHero||m.bases&&!baseVisible(v.p,p)?1:0;
      e.left=9; e.took=Math.max(0,(e.took||0)-dt*PVP.hit*9);
      // Losing sight of a rival must not wipe the team's shared marks.
      if(protectedHero)for(const k in e.mk)e.mk[k]=null;
    }
    if(v.bot&&!m.remote)(m.bases?thinkBases:think)(v,m.ins[i],dt); Object.assign(input,m.ins[i]); if(m.bases)input.dash=false; if(m.over)Object.assign(input,freshInput()); update(dt); const q=m.ins[i]; q.jump=q.dash=q.buddy=q.recall=q.ult=false; q.swap=q.combo=-1; });
  if(m.bases&&!m.remote&&!m.over&&m.ready<=0)healBases(m,dt);
  g=keep; Object.assign(input,held); hitstop=slow=0;
  for(const v of m.views)if(v.out===undefined&&!m.bases&&v.team.every(q=>q.dead))v.out=m.t;
  if(!m.bases&&!m.over&&!m.remote){ const left=m.views.filter(v=>v.out===undefined).length, time=m.t>=matchTime(m); if(left<2||time){ const R=standing(m), d=betterThan(R[1],R[0]); m.over={side:Math.abs(d)<.01?-1:R[0].side,why:time?'time':'ko',rank:R.map(v=>v.i)}; } } }
// Who is ahead: whoever fell later, then more heroes standing, then more health. Below 0: a is better
const sizeUp=v=>({out:v.out??1e9,live:v.team.filter(q=>!q.dead).length,hp:v.team.reduce((a,q)=>a+q.hp/q.max,0)});
function betterThan(b,a){ const x=sizeUp(a),y=sizeUp(b); return y.out-x.out||y.live-x.live||y.hp-x.hp; }
const standing=m=>[...m.views].sort((a,b)=>betterThan(b,a));
// How much slower a hero walks because of what the other side did
const pvpSlow=()=>{ const s=g.mobs.some(e=>e.v.sleep>0); return s?1-PVP.slow:1; };
// Auto aim against people: only near enough and with a free line. With something thick between, everybody shoots straight ahead
function pvpAim(ask){ const p=g.p,y0=p.y-gunH(p); let best=null,bd=g.w.range+20; for(const e of g.mobs){ if(e.gone)continue; const q=e.v.p,ty=q.y-(q.low?20:44),d=Math.hypot(q.x-p.x,ty-y0); if(d>bd)continue; if(!hidden(q.x,ty)){ best=Math.atan2(ty-y0,q.x-p.x); bd=d; } } return best??(ask?null:p.face<0?Math.PI:0); }

/* ---------- a player played by the computer ---------- */
function think(v,q,dt){ const b=v.brain||(v.brain={t:0,go:0,want:360,duck:0,fire:0}), p=v.p, e=v.b, r=e.v.p, m=v.team[v.a]; q.jumpHeld=true; b.t-=dt; b.duck-=dt; if(p.ko>0||v.ready>0){ q.x=0; q.fire=false; return; }
  const dx=r.x-p.x,d=Math.abs(dx),s=Math.sign(dx)||1;
  if(b.t<=0){ b.t=rnd(.55,.25); b.want=Math.min(m.id==='rhea'?rnd(590,510):rnd(470,230),m.w.range*.85); b.fire=Math.random()<.86; b.go=d>b.want+70?s:d<b.want-90?-s:Math.random()<.5?0:(Math.random()<.5?1:-1); if(p.x<v.lo+90)b.go=1; if(p.x>v.hi-90)b.go=-1; if(d<900&&hidden(r.x,r.y-44)&&Math.random()<.75)b.go=s;
    if(Math.random()<.22&&p.ground)q.jump=true; const low=m.hp/m.max; if(v.swapT<=0&&(low<.35&&Math.random()<.5||Math.random()<.12)){ let to=-1,h=low+.1; v.team.forEach((o,i)=>{ if(i!==v.a&&!o.dead&&o.hp/o.max>h){ h=o.hp/o.max; to=i; } }); if(to>=0)q.swap=to; }
    const marks=e.mk.wound||e.mk.haunt||e.mk.crystal; if(m.id==='ilvara'){ if(d<760&&m.cd<=0&&crownBot())q.buddy=true; else if(m.cd<=0&&pointsOut().length&&crownLeft()<=2&&Math.random()<.15)q.recall=true; } else if(d<640&&wiseSkill(m)&&Math.random()<.4&&(HEROES[m.id].role!=='DPS'||marks||m.id==='casimir'||m.id==='vesna'))wiseHold(m)?q.recall=true:q.buddy=true; if(d<620&&m.en>=ENERGY&&Math.random()<.5)q.ult=true; }
  // sees a shot coming, late and not always
  for(const o of e.v.shots)if(!o.seen&&Math.abs(o.x-p.x)<190&&(o.x-p.x)*o.vx<0){ o.seen=1; if(Math.random()<.4){ if(o.y<p.y-44&&Math.random()<.6)b.duck=.45; else if(p.ground)q.jump=true; } }
  if(p.wall&&p.ground)q.jump=true; if(e.gone){ b.go=0; } q.down=b.duck>0; q.x=b.go; q.fire=b.fire&&d<m.w.range+30&&!e.gone; q.aim=null; }

/* ---------- what travels over the network ---------- */
const PKEYS=['x','y','vx','vy','face','aim','dash','ghost','dcd','inv','ko','air','low','cd'], GKEYS=['a','swapT',...Object.keys(EFF),'sleep','owe','wrote','beatT','shield','hits','casts','ults','kos'], r2=v=>Math.round(v*100)/100;
function snapMatch(m){ return{t:r2(m.t),r:r2(m.ready),o:m.over,w:m.walls.map(Math.round),...(m.bases?basesSnap(m):{}),v:m.views.map(v=>({p:PKEYS.map(k=>r2(v.p[k]||0)),gr:v.p.ground?1:0,g:GKEYS.map(k=>r2(v[k]||0)),m:v.team.map(q=>[r2(q.hp),r2(q.en),r2(q.cd),q.dead?1:0,q.n,q.ammo,r2(q.load),r2(q.spin||0)]),k:v.mobs.map(e=>Object.keys(e.mk).map(k=>e.mk[k]?[e.mk[k].n,r2(e.mk[k].t),e.mk[k].by]:0)),i:{x:r2(m.ins[v.i].x),f:m.ins[v.i].fire?1:0,a:m.ins[v.i].aim===null?null:r2(m.ins[v.i].aim),d:m.ins[v.i].down?1:0},n:v.name,b:v.bot?1:0,st:Object.fromEntries(Object.entries(v.st).filter(q=>q[1]>1)),...(v.spikes.length?{s:v.spikes.map(q=>[Math.round(q.x),Math.round(q.y),r2(q.a),q.st,r2(q.age),q.extra?1:0,q.boom?1:0])}:{})}))}; }
// Sia's points (crown.js). Those of others are taken over as they are. One's own fly at once on the button; only when the server has seen something else for half a second, its points count
function takePoints(L=[],all){ const my=g.spikes, same=my.length===L.length&&my.every((q,i)=>(q.st===2)===(L[i][3]===2)); if(!all){ if(same){ g.pointsOff=0; my.forEach((q,i)=>{ const s=L[i]; if(q.st!==1||s[3]!==1)return; q.age=s[4]; const dx=(s[0]-q.x)*.2,dy=(s[1]-q.y)*.2; if(q.e){ q.dx+=dx; q.dy+=dy; } else if(!q.fall){ q.x+=dx; q.y+=dy; } }); return; } if(!g.pointsOff)g.pointsOff=g.t; if(g.t-g.pointsOff<.5)return; g.pointsOff=0; }
  if(all&&L.length>my.length&&me().id==='ilvara'&&L[L.length-1][3]===0){ castFx('toss'); sfx('shard'); }
  if(all&&me().id==='ilvara'&&L.some(s=>s[3]===2&&!s[6])&&!my.some(q=>q.st===2)){ castFx('skill'); sfx('skill'); }
  g.spikes=L.map((s,i)=>{ const o=my[i], q=o&&o.st===s[3]?o:{met:[],go:0,go2:1,v:N.points.speed,S:kit(mate('ilvara')||me())}; return Object.assign(q,{x:o&&o.st===s[3]?q.x+(s[0]-q.x)*.4:s[0],y:o&&o.st===s[3]?q.y+(s[1]-q.y)*.4:s[1],a:s[2],st:s[3],age:s[4],extra:s[5],boom:s[6],e:null,fall:0}); }); }
// Brings the local copy in line with the server. A correction also moves the places remembered for the inputs still on their way: otherwise the next messages correct the same error again, and after a pause the hero swings from wall to wall. me: which view is mine; past: where I thought I was when the server's last known input was made
function applySnap(m,s,me_,past){ m.t=s.t; m.ready=s.r; m.over=s.o; m.walls=s.w; if(s.bases)applyBases(m,s); s.v.forEach((q,i)=>{ const v=m.views[i],p=v.p,o={}; PKEYS.forEach((k,j)=>o[k]=q.p[j]); v.name=q.n; v.bot=!!q.b; v.ready=s.r;
    const a=q.g[0], was=v.team.map(t=>t.hp), back=m.bases&&v.team[0].dead&&!q.m[0][3]; if(a!==v.a&&!(i===me_&&m.swapAt&&performance.now()-m.swapAt<400))inView(v,()=>{ if(!v.team[a].dead||true){ enterFx(a); v.a=a; v.w=v.team[a].w; p.squash=-.3; sfx('swap'); say('go'); } });
    q.m.forEach(([hp,en,cd,dead,n,ammo,load,spin=0],j)=>{ const t=v.team[j]; t.hp=hp; t.dead=!!dead; if(i!==me_){ t.en=en; t.cd=cd; t.n=n; t.ammo=ammo; t.load=load; t.spin=spin; } else { if(Math.abs((t.spin||0)-spin)>.25)t.spin=spin; if(Math.abs(t.en-en)>4)t.en=en; if(Math.abs(t.cd-cd)>.6)t.cd=cd; if(!load&&!t.load&&Math.abs(t.ammo-ammo)>t.w.mag*.2)t.ammo=ammo; } });
    if(i===me_){ const lost=was[v.a]-v.team[v.a].hp; if(lost>0){ shake(3); m.sore=(m.sore||0)+lost; if(m.sore>12){ m.sore=0; sfx('hurt'); inView(v,()=>say('ouch')); } } }
    if(o.ko>0&&p.ko<=0)sfx('fall'); p.ko=o.ko; p.inv=o.inv;
    // A respawn is a teleport, even when the last input has already been acknowledged.
    // A packet from the other floor cannot be blended through the ceiling.
    // For our hero compare with the acknowledged position, so that a new
    // jump or drop still in flight isn't undone by the previous packet.
    const from=i===me_&&past||p;
    const floorChange=m.bases&&((from.y>FLOOR)!==(o.y>FLOOR)||q.gr&&Math.abs(o.y-from.y)>90);
    if(i===me_&&(back||floorChange)){ past={x:p.x,y:p.y}; p.face=o.face; p.ground=!!q.gr; }
    if(i===me_){ if(past){ const ex=o.x-past.x,ey=o.y-past.y,X=p.x,Y=p.y; if(back||floorChange||Math.hypot(ex,ey)>140||o.ko>0){ p.x+=ex; p.y+=ey; p.vx=o.vx; p.vy=o.vy; } else { p.x+=ex*.12; if(p.ground)p.y+=Math.abs(ey)>30?ey:0; else p.y+=ey*.1; } if(m.net&&m.net.hist)for(const h of m.net.hist){ h.x+=p.x-X; h.y+=p.y-Y; } } }
    else { const ex=o.x-p.x,ey=o.y-p.y,far=Math.hypot(ex,ey)>150; p.x+=far?ex:ex*.35; p.y+=far?ey:ey*.35;
      if(m.bases){ if(q.gr||floorChange)p.y=o.y; p.ground=!!q.gr; }
      p.vx=o.vx; p.vy=o.vy; p.face=o.face; p.low=o.low; if(o.dash>0&&p.dash<=0)p.dash=o.dash; p.ghost=o.ghost; const n=m.ins[i]; n.x=q.i.x; n.fire=!!q.i.f; n.aim=q.i.a===null?null:o.aim; n.down=!!q.i.d; }
    if(i!==me_)inView(v,()=>{ const c=q.g[GKEYS.indexOf('casts')],u=q.g[GKEYS.indexOf('ults')],h=me(); if(c>(g.casts||0)&&h.id!=='ilvara'){ h.cd=0; useSkill(); } takePoints(q.s,1); if(u>g.ults){ h.en=ENERGY; useUlt(); } g.casts=c; g.ults=u; }); // the others' skills are played here too, so they are seen
    if(i===me_)inView(v,()=>takePoints(q.s));
    GKEYS.forEach((k,j)=>{ if(k==='a'||k==='casts'||k==='ults')return; const x=q.g[j]; if(i===me_&&k==='swapT'){ return; } if(x>0&&!(v[k]>0)){ v[k]=x; } else if(Math.abs((v[k]||0)-x)>.35)v[k]=x; });
    for(const k in q.st||{})v.st[k]=q.st[k];
    q.k.forEach((mk,j)=>{ const e=v.mobs[j]; Object.keys(e.mk).forEach((k,z)=>{ const x=mk[z]; if(!x){ if(e.mk[k]&&e.mk[k].t<e.mk[k].max-.5)e.mk[k]=null; return; } if(!e.mk[k])inView(v,()=>onto(e,()=>addMark(k,x[2],e.x,e.y))); if(e.mk[k]){ e.mk[k].t=x[1]; } }); }); }); }
