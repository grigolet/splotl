// Bases, three against three. The server and offline game own the zones and scores.
// 'side' owns the base. 'taking' is the team filling its ring (even as it drains).
const BASES={time:180,win:100,rate:.51,back:5,take:3,decay:.35,radius:130};
const baseSpawn=v=>v.side?LEVELS.breakwater.w-160:160;
function startBases(m){
  m.bases=[520,1500,2480].map((x,i)=>({x,id:'ABC'[i],side:-1,taking:-1,progress:0,contested:false,active:false}));
  m.score=[0,0];
  const share={};
  for(const v of m.views){
    v.p.x=baseSpawn(v)+(v.side?-1:1)*(v.i>>1)*100;
    v.falls=v.takes=v.held=0;
    // Friends share the marks they leave. Only the first ticks each mark.
    for(const e of v.mobs){ const k=v.side+':'+e.v.i; if(share[k]){ e.mk=share[k]; e.guest=1; } else share[k]=e.mk; }
  }
}
function fillSix(L,H){ const out=[], ids=Object.keys(H).sort(()=>Math.random()-.5), sides=[0,1].map(s=>L.filter(q=>q.side===s)); for(const T of sides){ T.length=Math.min(3,T.length); while(T.length<3){ const used=T.map(q=>q.team[0][0]), dps=used.some(i=>H[i].role==='DPS'), id=ids.find(i=>!used.includes(i)&&(H[i].role==='DPS')===!dps)||ids.find(i=>!used.includes(i))||ids[0]; T.push({team:[[id,H[id].sig]],name:H[id].name,bot:1}); } } for(let i=0;i<3;i++)out.push(sides[0][i],sides[1][i]); return out; }

function stepBases(m,dt){
  for(const v of m.views){
    const p=v.p,h=v.team[0];
    if(!h.dead)continue;
    // updatePlayer finishes the countdown and grants PVP.safe. A client waits
    // for the server to restore health and move the hero to the spawn point.
    if(m.remote||m.over)p.ko=Math.max(p.ko,dt*2);
    else if(p.ko<=dt){ h.dead=false; h.hp=h.max; p.x=baseSpawn(v); p.y=FLOOR; p.face=v.side?-1:1; }
  }
  if(m.remote||m.ready>0||m.over)return;
  // Future gadgets (dash, shield, health) belong here, before counting occupants.
  // Read m.ins[v.i] and keep charges and cooldowns on v, mirrored in basesSnap.
  for(const b of m.bases){
    const on=m.views.filter(v=>v.p.ko<=0&&v.p.ground&&v.p.y===FLOOR&&Math.abs(v.p.x-b.x)<=BASES.radius);
    for(const v of on)v.held+=dt;
    const side=on.length?on[0].side:-1;
    b.contested=on.some(v=>v.side!==side);
    b.active=!b.contested&&side>=0&&side!==b.side;
    if(b.side>=0)m.score[b.side]=Math.min(BASES.win,m.score[b.side]+dt*BASES.rate);
    if(b.contested)continue;
    const amount=dt*(1+(on.length-1)*.5)/BASES.take;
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
    stats:m.views.map(v=>[v.kos,v.falls,v.takes,r2(v.held)])};
}
function applyBases(m,s){
  m.score=s.sc;
  s.bases.forEach(([side,taking,progress,contested,active,event],i)=>Object.assign(m.bases[i],{side,taking,progress,contested,active,event}));
  s.stats.forEach(([kos,falls,takes,held],i)=>Object.assign(m.views[i],{kos,falls,takes,held}));
}

// Decide together. Count humans near a base first, then assign the closest
// defenders and attackers. A second helper is useful under fire, never a third.
function assignBases(m,side){
  const friends=m.views.filter(v=>v.side===side&&v.p.ko<=0), bots=friends.filter(v=>v.bot);
  const plans=m.bases.map(b=>{
    const near=v=>v.p.ko<=0&&Math.abs(v.p.x-b.x)<340;
    return {b,foes:m.views.filter(v=>v.side!==side&&near(v)).length,n:friends.filter(v=>!v.bot&&near(v)).length};
  });
  while(bots.length){
    let best=-Infinity,who,plan;
    for(const v of bots)for(const a of plans){
      const {b,foes,n}=a, ours=b.side===side, d=Math.abs(v.p.x-b.x);
      if(n>=2)continue;
      let value=ours?(foes?4:0):b.side<0?4:3.5;
      if(b.taking===side)value+=b.progress*2;
      if(ours&&b.taking>=0)value+=b.progress;
      value+=v.target===b?1.1:0;
      value-=d/660+n*(foes?2:3.3);
      if(value>best){ best=value; who=v; plan=a; }
    }
    who.target=plan.b; who.post=plan.n++; bots.splice(bots.indexOf(who),1);
  }
}
function thinkBases(v,q,dt){
  const m=v.pvp,p=v.p,h=v.team[0];
  q.aim=null; q.jumpHeld=false; q.down=false; q.fire=false; q.x=0;
  if(p.ko>0||v.ready>0)return;
  if(!v.target||m.tick%72===0&&v===m.views.find(o=>o.side===v.side&&o.bot&&o.p.ko<=0))assignBases(m,v.side);
  const b=v.target,dir=v.side?-1:1;
  let enemy=null,range=Infinity;
  for(const e of v.mobs)if(!e.gone){ const d=Math.hypot(e.x-p.x,e.y+44-p.y); if(d<range){ range=d; enemy=e; } }
  if(enemy)v.b=enemy;
  if((v.decide=(v.decide||0)-dt)<=0){
    v.decide=rnd(.65,.3);
    v.offset=dir*(v.post?76:-72)+rnd(24,-24);
    if(range<590){
      if(h.cd<=0&&Math.random()<.58)q.buddy=true;
      if(h.en>=ENERGY&&Math.random()<.65)q.ult=true;
      if(range<320&&p.ground&&Math.random()<.13)q.jump=true;
      v.offset+=rnd(42,-42);
    }
  }
  const dx=b.x+clamp(v.offset,-104,104)-p.x;
  q.x=Math.abs(dx)>20?Math.sign(dx):0;
  q.fire=range<PVP.range;
  if(Math.abs(dx)>410&&p.dcd<=0&&p.ground)q.dash=true;
  if(p.ground&&p.y<FLOOR&&Math.abs(dx)<320)q.down=q.jump=true;
}
