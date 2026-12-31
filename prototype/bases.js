// Bases, three against three. The server and offline game own the zones and scores.
// 'side' owns the base. 'taking' is the team filling its ring (even as it drains).
const BASES={time:240,win:100,rate:.32,back:5,take:2.4,pair:1.5,trio:1,decay:.35,radius:130,
  width:6496,safe:360,sideX:1504,bridge:424,depth:800,hatch:96,tunnelHalf:648,
  homeHeal:.2,lightHeal:.12,quietHeal:.05,quietTime:3};
const baseSpawn=v=>v.side?BASES.width-104:104;
// The sluices run under A and C. Positions alone determine the room, including
// for a late spectator. The same test governs sight, targeting and the map.
const SLUICES=[BASES.sideX,BASES.width-BASES.sideX].map(x=>({x,doors:[x-BASES.tunnelHalf,x+BASES.tunnelHalf]}));
const sluiceAt=x=>SLUICES.find(s=>Math.abs(x-s.x)<=BASES.tunnelHalf+BASES.hatch);
const inSluice=p=>p.y>FLOOR&&sluiceAt(p.x);
const hatchAt=(x,s=sluiceAt(x))=>s&&s.doors.find(d=>Math.abs(d-x)<=BASES.hatch);
const seeSluice=(p,s)=>inSluice(p)===s||p.y>=FLOOR-84&&p.y<=FLOOR&&s.doors.some(x=>Math.abs(x-p.x)<BASES.hatch+72);
const baseVisible=(p,q)=>{ const s=inSluice(q); return !s||seeSluice(p,s); };
const baseSafe=v=>(v.side?BASES.width-v.p.x:v.p.x)<=BASES.safe;

// A hatch is a one-way platform. Down + jump opens it, a jump under the
// ladder carries you back through. The walls stop sideways movement.
function moveSluice(p,s,dt){
  const [a,b]=s.doors, w=BASES.hatch-12;
  p.x=clamp(p.x,a-w,b+w);
  const y=p.y+p.vy*dt;
  if(Math.min(p.y,y)<FLOOR+132){
    const d=p.x<s.x?a:b;
    if(Math.abs(p.x-d)>w&&p.y>=FLOOR+132){ p.y=FLOOR+132; p.vy=0; return; }
    p.x=clamp(p.x,d-w,d+w);
  }
  p.y=Math.min(y,BASES.depth);
  p.ground=p.y===BASES.depth;
  if(p.ground){ p.vy=0; p.coyote=.1; p.air=1; }
}
function baseWall(x,y){
  if(y<FLOOR)return false;
  const s=sluiceAt(x);
  return !s||y>=BASES.depth||y<FLOOR+36&&!hatchAt(x,s);
}
function startBases(m){
  m.bases=[BASES.sideX,BASES.width/2,BASES.width-BASES.sideX].map((x,i)=>({x,y:i===1?BASES.bridge:FLOOR,weight:i===1?1.5:1,id:'ABC'[i],side:-1,taking:-1,progress:0,contested:false,active:false}));
  m.score=[0,0];
  const share={};
  for(const v of m.views){
    v.p.x=baseSpawn(v)+(v.side?-1:1)*(v.i>>1)*88;
    v.falls=v.takes=v.held=0;
    v.actions=v.quiet=0; v.healing=false;
    // Friends share the marks they leave. Only the first ticks each mark.
    for(const e of v.mobs){ const k=v.side+':'+e.v.i; if(share[k]){ e.mk=share[k]; e.guest=1; } else share[k]=e.mk; }
  }
}
function fillSix(L,H){ const out=[], ids=Object.keys(H).sort(()=>Math.random()-.5), sides=[0,1].map(s=>L.filter(q=>q.side===s)); for(const T of sides){ T.length=Math.min(3,T.length); while(T.length<3){ const used=T.map(q=>q.team[0][0]), dps=used.some(i=>H[i].role==='DPS'), id=ids.find(i=>!used.includes(i)&&(H[i].role==='DPS')===!dps)||ids.find(i=>!used.includes(i))||ids[0]; T.push({team:[[id,H[id].sig]],name:H[id].name,bot:1}); } } for(let i=0;i<3;i++)out.push(sides[0][i],sides[1][i]); return out; }

// Count actual shots, hits and casts after all six turns, including hits by
// later players in the same step. A held button during reload does not count.
function healBases(m,dt){
  for(const v of m.views){
    const p=v.p,h=v.team[0],actions=p.n+v.hits+(v.casts||0)+v.ults+v.tosses;
    const quiet=!h.dead&&actions===v.actions;
    v.actions=actions;
    v.quiet=quiet?v.quiet+dt:0;
    const s=inSluice(p),light=s&&p.ground&&Math.abs(p.x-s.x)<84;
    const rate=Math.max(baseSafe(v)?BASES.homeHeal:0,light?BASES.lightHeal:0,
      v.quiet>BASES.quietTime+1e-9?BASES.quietHeal:0);
    v.healing=!h.dead&&h.hp<h.max&&rate>0;
    if(v.healing)h.hp=Math.min(h.max,h.hp+dt*h.max*rate);
  }
}

function stepBases(m,dt){
  for(const v of m.views){
    const p=v.p,h=v.team[0];
    if(!h.dead)continue;
    // updatePlayer finishes the countdown and grants PVP.safe. A client waits
    // for the server to restore health and move the hero to the spawn point.
    if(m.remote||m.over)p.ko=Math.max(p.ko,dt*2);
    else if(p.ko<=dt){ h.dead=false; h.hp=h.max; p.x=baseSpawn(v); p.y=FLOOR; p.drop=0; v.target=null; v.spikes=[]; v.retreat=false; p.face=v.side?-1:1; }
  }
  if(m.remote||m.ready>0||m.over)return;
  for(const b of m.bases){
    const on=m.views.filter(v=>v.p.ko<=0&&v.p.ground&&v.p.y===b.y&&Math.abs(v.p.x-b.x)<=BASES.radius);
    for(const v of on)v.held+=dt;
    const side=on.length?on[0].side:-1;
    b.contested=on.some(v=>v.side!==side);
    b.active=!b.contested&&side>=0&&side!==b.side;
    if(b.side>=0)m.score[b.side]=Math.min(BASES.win,m.score[b.side]+dt*BASES.rate*b.weight);
    if(b.contested)continue;
    const amount=dt/(on.length===3?BASES.trio:on.length===2?BASES.pair:BASES.take);
    if(!b.active||b.progress>0&&side!==b.taking){
      b.progress=Math.max(0,b.progress-(side<0?dt*BASES.decay/BASES.take:amount));
      if(!b.progress)b.taking=-1;
      continue;
    }
    b.taking=side;
    b.progress+=amount;
    if(b.progress<1-1e-9)continue;
    const previous=b.side;
    b.side=previous<0?side:-1;
    if(b.side>=0)for(const v of on)v.takes++;
    b.event={at:m.t,previous,by:on.map(v=>v.i)};
    b.progress=0; b.taking=-1; b.active=false;
  }
  const full=Math.max(...m.score)>=BASES.win;
  if(full||m.t>=BASES.time-1e-9){
    const d=m.score[0]-m.score[1];
    m.over={side:Math.abs(d)<1e-8?-1:d>0?0:1,why:full?'full':'time'};
  }
}
function basesSnap(m){
  return {sc:m.score,bases:m.bases.map(b=>[b.side,b.taking,r2(b.progress),+b.contested,+b.active,b.event&&m.t-b.event.at<2?b.event:null]),
    stats:m.views.map(v=>[v.kos,v.falls,v.takes,r2(v.held),+v.healing])};
}
function applyBases(m,s){
  m.score=s.sc;
  s.bases.forEach(([side,taking,progress,contested,active,event],i)=>Object.assign(m.bases[i],{side,taking,progress,contested,active,event}));
  s.stats.forEach(([kos,falls,takes,held,healing],i)=>Object.assign(m.views[i],{kos,falls,takes,held,healing:!!healing}));
}

// Decide together. Count humans near a base first, then assign the closest
// defenders and attackers. A second helper is useful under fire, never a third.
function assignBases(m,side){
  const friends=m.views.filter(v=>v.side===side&&v.p.ko<=0), bots=friends.filter(v=>v.bot&&!v.retreat);
  const plans=m.bases.map(b=>{
    const near=v=>v.p.ko<=0&&!inSluice(v.p)&&Math.abs(v.p.x-b.x)<340;
    return {b,foes:m.views.filter(v=>v.side!==side&&near(v)).length,n:friends.filter(v=>!v.bot&&near(v)).length};
  });
  while(bots.length){
    let best=-Infinity,who,plan;
    for(const v of bots)for(const a of plans){
      const {b,foes,n}=a, ours=b.side===side, d=Math.abs(v.p.x-b.x);
      if(n>=2)continue;
      let value=ours?(foes?4:0):b.side<0?4:3.5;
      value+=b.weight>1?1.15:0;
      if(b.taking===side)value+=b.progress*2;
      if(ours&&b.taking>=0)value+=b.progress;
      value+=v.target===b?1.1:0;
      value-=d/840+n*(foes?1.6:3.3);
      if(value>best){ best=value; who=v; plan=a; }
    }
    if(who.target!==plan.b){
      // A runner can flank a defended base through its tunnel. The other
      // member of a pair takes the high road or races straight to the ring.
      const roll=Math.random();
      who.route=roll<(who.team[0].hp<who.team[0].max*.55?.68:.27)?'low':roll<.68?'high':'road';
      who.decide=who.perch=0;
    }
    who.target=plan.b; who.post=plan.n++; bots.splice(bots.indexOf(who),1);
  }
}
function thinkBases(v,q,dt){
  const m=v.pvp,p=v.p,h=v.team[0];
  q.aim=null; q.jumpHeld=true; q.down=false; q.fire=false; q.x=0;
  if(p.ko>0||v.ready>0)return;
  const health=h.hp/h.max;
  if(v.retreat&&baseSafe(v)&&health>=.9)v.retreat=false;
  if(!v.retreat&&health<.3&&!m.bases.some(b=>b.active&&b.side<0&&b.taking===v.side&&b.progress>.68&&
    p.ground&&b.y===p.y&&Math.abs(p.x-b.x)<=BASES.radius)){
    v.retreat=true; v.target=null; v.route='road';
  }
  if(!v.retreat&&(!v.target||m.tick%72===0&&v===m.views.find(o=>o.side===v.side&&o.bot&&!o.retreat&&o.p.ko<=0)))assignBases(m,v.side);
  const b=v.target,dir=v.side?-1:1;
  let enemy=null,range=Infinity;
  for(const e of v.mobs)if(!e.gone){ const d=Math.hypot(e.x-p.x,e.y+44-p.y); if(d<range){ range=d; enemy=e; } }
  if(enemy)v.b=enemy;
  // Let quiet healing run on the way home and between distant fights.
  const rest=v.retreat||health<.7&&range>440&&Math.abs(b.x-p.x)>340;
  if(!rest&&(v.decide=(v.decide||0)-dt)<=0){
    v.decide=rnd(.65,.3);
    v.offset=dir*(v.post?76:-72)+rnd(24,-24);
    if(range<590){
      if(h.id==='ilvara'?crownBot():h.cd<=0&&Math.random()<.58)q.buddy=true;
      if(h.en>=ENERGY&&Math.random()<.65)q.ult=true;
      v.offset+=rnd(42,-42);
    }
  }
  const goal=v.retreat?baseSpawn(v)+dir*180:b.x+clamp(v.offset||0,-94,94);
  const dx=goal-p.x,d=Math.abs(dx),sign=Math.sign(dx);
  q.x=d>18?sign:0;
  q.fire=!rest&&range<h.w.range;
  if(p.wall&&p.ground)q.jump=true;
  const room=inSluice(p);
  if(room){
    const exit=room.doors[goal>room.x?1:0];
    q.x=Math.abs(exit-p.x)>34?Math.sign(exit-p.x):0;
    if(p.ground&&Math.abs(exit-p.x)<60){ q.jump=true; v.route='road'; }
    return;
  }
  if(!p.ground||v.retreat)return;
  if(p.y<b.y&&d<160){
    // Briefly fire from the overlook before dropping onto the ring.
    if(v.route==='high'&&range<h.w.range){
      v.perch=(v.perch||0)+dt;
      if(v.perch<.7)return;
    }
    v.route='road'; q.jump=q.down=true; return;
  }
  if(p.y>b.y&&d<220){ q.jump=true; return; }
  if(v.route==='low'&&p.y===FLOOR){
    const s=sluiceAt(p.x);
    if(s&&sign*(s.x-p.x)>0&&sign*(b.x-s.x)>0&&hatchAt(p.x,s)){
      q.down=q.jump=true; return;
    }
  }
  if(v.route==='high'&&d>180&&LEVELS.bases.layout.some(([x,y,w])=>
    p.y-y===136&&x<p.x+sign*164&&x+w>p.x+sign*164)){ q.jump=true; return; }
}
