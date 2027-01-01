// Damage and the four weapons: firing, flying, hitting. Drawing is in shots.js.
// kind: weapon | core | help (skills) | mark. s: the shot. by: the hero, for everything that is not a shot. o: see reckon in combat.js, and ult: counts as an ultimate
function damage(pow,x,y,kind,s,by,o={}){ if(g.timeup)return 0; const own=s?s.own:by,m=mate(own)||me(); let S=o.S||s&&s.S||kit(m), spot=1,cry=0,weak=0;
  if(s){ const k=s.part,B=BOSS[g.b.id],gd=B.guard,left=gd?gd(g.b,s):0; if(s.cry){ spot=tw('crystal',SPOT.crystal+focusN(mate('oren'))*FOCUS.oren.each); cry=1; } else if(left)spot=left; else if(k==='weak'){ spot=SPOT.weak; weak=1; } else if(g.b.state==='dizzy')spot=SPOT.dizzy; else if(k==='armor'&&!gd&&!s.sharp)spot=SPOT.armor; }
  if(g.stage&&!g.pvp)spot*=wardCut(g.b); // a Herald's banner (mobs2.js)
  if(s&&s.w.near&&!s.area&&Math.hypot(s.x-g.p.x,s.y-g.p.y+40)<s.w.near)o={...o,dmg:[...(o.dmg||[]),['dmg',s.w.pas[1].dmg,'']]};
  if(s&&s.glass)o={...o,dmg:[...(o.dmg||[]),['dmg',N.pane.dmg*s.glass,S.id==='oren'?'':'h:oren']]};
  let[d,crit]=o.flat?[o.flat*spot,false]:reckon(pow,S,{spot,cry,weak,skill:kind==='help'&&!o.ult&&!o.as,shot:!!s,as:kind==='core'?'core':kind==='help'?'h:'+own:undefined,...o}); if(S.id==='casimir'&&g.owe>0&&!o.flat)payDebt(d/S.atk,m); if(!o.flat){ seamTakes(g.b,d); if(g.halt>0)haltTakes(g.b,d); } if(o.flat){ const k='w:'+own; g.src[k]=(g.src[k]||0)+d; } if(g.tw.deal)d*=tw('deal',1,{kind,s,m,crit,o}); if(g.pvp){ d=pvpDamage(g.b,d,o.ult,kind,S.id); if(d<=0)return 0; } if(g.b.state==='gulp')g.b.eat+=d; if(g.b.hp!==null&&!g.b.gone&&(g.b.hp-=d)<=0)beaten(g.b); if(o.burst&&!g.b.gone){ stagger(g.b); if(BOSS[g.b.id].burst)BOSS[g.b.id].burst(g.b); }
  if(s){ if(m.id==='rhea'&&!g.b.gone)pinHere(); hawkHit(s,S); if(!m.dead)m.hitAt=g.t; if(crit&&m.id==='rhea'&&focusN(m)){ const n=focusN(m); if(n>=3&&s.ch&&!g.b.gone)addMark('burst','rhea',x,y,FOCUS.rhea.burst,S); if(n>=6)m.cd=Math.max(0,m.cd-FOCUS.rhea.cd); } hook('hit',g.b,s,crit,d); }
  g.score+=d; if(d>(g.top||0))g.top=d; if(crit)g.crits=(g.crits||0)+1; if(s&&m===me()&&!g.pvp){ if(wears('tempo',m))give('tempo'); if(crit&&wears('deadeye',m))give('deadeye'); } g.line[Math.min(19,g.t/3|0)]+=d; const large=d>400; const n=sim?0:g.nums.find(n=>n.k===kind&&n.crit===crit&&n.age<.12&&g.t-n.born<.5&&!large); if(n){n.v+=d;n.age=0;} else if(!sim)g.nums.push({x:x+[0,-34,32,-16,50][(g.lane=(g.lane|0)+1)%5],y:y-[0,14,6,26,18][g.lane%5],v:d,age:0,born:g.t,k:kind,big:large,crit,part:cry||weak?'weak':s&&s.part});
  if(large&&!still)g.b.flash=.05; g.b.squash=Math.min(.5,g.b.squash+(large?.3:.05)); return d; }
// Every weapon fills the ultimates at the same speed, however fast it shoots.
const effort=s=>2.1/(s.w.rate*s.w.n)*(s.after?.3:1)*(s.w.thru||s.ch&&s.w.ch.thru?.6:1)*(s.ret?.5:1);
function gain(s){ const e=effort(s); energize(e); }
// A blast: hurts every enemy it reaches and wipes out enemy shots. hit: the enemy that was already hit directly.
function blast(s,w,R,hit){ for(const f of g.foes)if(!f.ground&&(!f.hard||R>150)&&dist(f.x,f.y,s.x,s.y)<R+f.r){ f.dead=1; burst(f.x,f.y,'#d8f6ff',5,220); } g.foes=g.foes.filter(f=>!f.dead); let any=false;
  for(const e of g.mobs){ if(e.gone||e===hit||shut(e))continue; const q=parts(e).find(q=>dist(q.x,q.y,s.x,s.y)<q.r+R); if(q)onto(e,()=>{ const m=bossMid(); s.part=q.k==='weak'?0:q.k; s.cry=0; s.area=1; damage(s.dmg*w.splash,(s.x+m.x)/2,(s.y+m.y)/2-14,s.src,s); gain(s); any=true; }); } return any; }
/* ---------- ammunition ---------- */
// An empty magazine reloads by itself. So does one that rests for a second (a shot stops that), and that of every hero on the bench.
const reloading=m=>m.load>0;
const startLoad=(m,own)=>{ m.load=m.loadAll=tw('load',m.w.load,m); m.topup=!!own; if(m===me())sfx('unload'); };
function updateAmmo(dt){ if(tw('noload',0))return; for(const m of g.team){ if(m.dead)continue; const here=m===me(); if(m.load>0){ if(here&&m.topup&&m.ammo>0&&input.fire){ m.load=0; m.rest=0; continue; } if((m.load-=dt)<=0){ m.load=0; m.rest=0; m.ammo=magOf(m); hook('reload',m); if(wears('arsenal',m)&&here)give('arsenal'); if(here)sfx('reload'); } } else if(m.ammo<=0)startLoad(m); else if(m.ammo<magOf(m)){ m.rest=here?(m.rest||0)+dt:9; if(m.rest>=RELOAD.rest)startLoad(m,1); } } }
// Share of the time in which a weapon shoots, and does not reload
const duty=(w,rate=1,mag=w.mag)=>{ const t=mag/(w.rate*rate); return t/(t+w.load); };
// Is the next shot the charged one?
const lookOf=w=>w.look||(w.myth?w.id+'*':w.id); // the cadet pistol of the prologue behaves like a poor Daybreak but looks different
const countsUp=w=>w.id!=='reed'&&w.id!=='loom'&&!w.look; // Reed has nothing to charge
const vortexIn=m=>Math.max(0,(m.vortex??-99)+m.w.vortex.wait-g.t);
const charge=m=>m.w.beam?Math.min(1,((m.halo||0)+1)/m.w.every,1-Math.max(0,(m.haloT??-99)+m.w.wait-g.t)/m.w.wait):m.w.every?Math.min(1,(m.n+1)/m.w.every):m.w.hits?((m.cut||0)+1)/hitsFor(m):!countsUp(m.w)?0:Math.min(g.mk.haunt?g.mk.haunt.n/maxOf('haunt'):0,1-vortexIn(m)/m.w.vortex.wait);
const hitsFor=m=>m.w.hits;
const loaded=m=>m.w.beam?false:m.w.every?m.n+1>=m.w.every:m.w.id==='lantern'&&!!g.mk.haunt&&g.mk.haunt.n>=maxOf('haunt')&&vortexIn(m)<=0;
// The beam: from the barrel to the first thing it touches. Platforms do not stop light.
function beamLine(){ const p=g.p,a=p.aim,cx=Math.cos(a),sy=Math.sin(a),x0=p.x,y0=p.y-gunH(p),ps=targets(); for(let d=20;d<g.w.beam;d+=7){ const x=x0+cx*d,y=y0+sy*d, h=ps.find(q=>dist(q.x,q.y,x,y)<q.r); if(h)return{x,y,len:d+14,hit:h,cry:h.cry}; if((g.pvp&&g.pvp.bases?baseWall(x,y):y>FLOOR)||x<0||x>W||at1(solid,x,y)===3)return{x,y,len:d,floor:1}; } return{len:g.w.beam}; }
function beamTick(m,w,S){ const L=beamLine(); if(L.hit)onto(L.hit.e,()=>{ { const p=g.p,via=panesUp().filter(q=>paneCross(q,p.x,p.y-gunH(p),L.x,L.y,8)),gl=via.length,s={w,own:m.id,S,part:L.hit.k,cry:L.cry,x:L.x,y:L.y,glass:gl}; if(gl){ for(const q of via)q.lit=1; glassHits(L.x,L.y); } damage(w.dmg*(via.some(q=>q.big)?N.rose.n*N.rose.each:1),L.x+rnd(8,-8),L.y-14,'weapon',s); gain(s); if(g.p.n%3===0)hitSound(L.hit.k); if(!sim&&g.p.n%2===0){ const f=()=>hitSparks(L.x,L.y,g.p.aim,w.id); w.myth?asMyth(w.id,f):f(); } if(w.myth===1)mythHit(m,s,w);
    m.halo=(m.halo||0)+1; if(m.halo>=w.every&&(m.haloT??-99)+w.wait<=g.t){ m.halo=0; m.haloT=g.t; shoot(m,w,w.ch,g.p.aim,S); g.p.big=true; sfx('big_prism'); } } }); }
function shoot(m,w,C,a,S,i=0,count=1){ const p=g.p, an=a+(count>1&&w.home?(i-.5)*w.spread:count>1&&w.fan?(i/(count-1)-.5)*w.fan+rnd(w.spread,-w.spread):rnd(w.spread,-w.spread)), sp=w.speed*(C&&C.speed||1);
  g.shots.push({x:p.x+Math.cos(a)*34,y:p.y-gunH(p)+Math.sin(a)*34,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,r:(C&&C.r||w.r),dmg:w.dmg*(C&&C.dmg||1),src:'weapon',S,age:0,life:C&&C.life||w.life,home:C&&C.home||w.home||0,thru:C&&C.thru!==undefined?C.thru:w.thru||0,ret:C&&C.ret||0,ch:!!C,hitT:0,w,own:m.id,pass:0,ox:p.x,oy:p.y-gunH(p)}); if(w.lob)lobShot(g.shots[g.shots.length-1],w,a); }
function fire(){ const p=g.p,w=g.w,m=me(),a=p.aim; p.n++; m.rest=0; if(!w.free&&!tw('noammo',0))m.ammo=Math.max(0,m.ammo-1); if(teamWears('volley')&&++g.vol%CORE.volley.shots===0)give('volley'); const C=loaded(m)?w.ch:null; m.n=C?0:m.n+1; const S=kit(m); S.x=p.x; if(C&&w.vortex)m.vortex=g.t; if(C&&w.id==='day'&&m.id==='rhea')S.L.push(['wdmg',N.first.sun,'']);
  if(w.beam){ p.big=false; beamTick(m,w,S); p.kick=p.big?1:Math.max(p.kick,.12+rnd(.1)); p.vx-=Math.cos(a)*w.kick*.5; if(p.n%2)sfx('prism'); return; } const count=C&&C.n||w.n;
  for(let i=0;i<count;i++)shoot(m,w,C,a,S,i,count);
  p.kick=1; const k=w.kick*(C?1.8:1); p.vx-=Math.cos(a)*k*(p.ground?.5:.8); if(!p.ground)p.vy-=Math.sin(a)*k*.8; p.big=!!C; sfx((C?'big_':'')+(w.look||w.id)); if(w.myth&&(C||p.n%3===0))sfx('mythshot'); if(C||w.kick>100)shake(C?5:3); }
// Moves a shot. Returns what it meets: ground, platform or cover. Shots that leave the arena are simply gone.
// Shots pass thin platforms (1) and stop at the ground (2) and at thick ones (3). The same for the shots of enemies (bosses.js)
const stopAt=(x,y)=>{ const v=at1(solid,x,y); return v>1?v:0; };
function moveShot(s,dt){ s.x+=s.vx*dt; s.y+=s.vy*dt; if(s.x<-70||s.x>W+70)s.dead=1; const y=s.y+s.r*.4; return y>=FLOOR&&g.pvp&&g.pvp.bases?(baseWall(s.x,y)?3:0):stopAt(s.x,y); }
// What a hit looks like, and what it leaves on the enemy
function impact(s,w){ if(w.myth&&!sim&&!HUE)return asMyth(w.id,()=>impact(s,w)); const id=w.id,R=w.aoe?(s.ch&&w.ch.aoe||w.aoe):0; if(s.glass)glassHits(s.x,s.y); if(R)blast(s,w,R,g.b); fx(id,s.ch?'big':'hit',s.x,s.y,R||(s.ch?HIT[id]*2.2:HIT[id]),R?.55:s.ch?.5:id==='tide'?.24:.36); sim||hitSparks(s.x,s.y,Math.atan2(s.vy,s.vx),id,s.ch||id==='world'); if(id==='world'){ burst(s.x,s.y,PLASMA[4],10,420); shake(s.ch?10:5); hitstop=Math.max(hitstop,.03); } else burst(s.x,s.y,w.lite,s.ch?14:3,s.ch?420:200); if(id==='lantern')sfx('haunt'); else if(R)sfx(s.ch?'boom_big':'boom');
  const m=mate(s.own); if(m&&w.myth===1)mythHit(m,s,w); if(g.b.gone)return; if(!m)return; const k=1, every=(f,n,mark)=>{ m[f]=(m[f]||0)+k; while(m[f]>=n){ m[f]-=n; addMark(mark,s.own,s.x,s.y,1,s.S); } };
  if(id==='world')addMark('burst',s.own,s.x,s.y,k,s.S);
  if(id==='day'){ m.hot=(m.hot||0)+1; if(m.hot>=w.focus&&m===me())give('focus'); every('drip',w.per,'burst'); }
  if(w.fan||w.spool)every('drip',w.per,'burst');
  if(id==='loom'){ m.drip=(m.drip||0)+(s.after?.5:1); if(m.drip>=w.per&&!g.b.seam){ m.drip=0; sew(g.b,s.own,s.S); } } if(w.lob&&s.ch)addCloud(s.x,s.y,s.own);
  if(id==='tide'){ if(s.ch){ addMark('wound',s.own,s.x,s.y,1); for(const q of g.team)heal(q,w.heal); } else every('drip',w.per,'wound'); }
  if(id==='reed')every('drip',w.per,'wound');
  if(id==='lantern'){ if(s.ch){ const h=g.mk.haunt; if(h){ h.t=h.max=Math.max(h.t,HEROES[s.own].role==='Support'?MARKS.haunt.sup:MARKS.haunt.last); } const en=w.vortex.en; for(const q of g.team)charge1(q,en); } else if(!s.pass)addMark('haunt',s.own,s.x,s.y,k,s.S); }
  if(id==='facet'&&s.sharp)addMark('crystal',s.own,s.x,s.y);
  if(id==='prism'&&!s.fed){ s.fed=1; addMark('crystal',s.own,s.x,s.y); } }
// A shot ends where the reach of its weapon ends, seen from where it was fired. What comes back or circles stays inside
const spent=s=>dist(s.x,s.y,s.ox,s.oy)>=s.w.range;
// Can the weapon in the hand hit this enemy from here?
const inReach=(e,w=g.w)=>{ const p=g.p,y=p.y-gunH(p); return parts(e).some(q=>dist(q.x,q.y,p.x,y)-q.r<w.range+(w.aoe||0)*.5); }, anyReach=()=>g.pvp?pvpAim(1)!==null:g.mobs.some(e=>!e.gone&&!shut(e)&&inReach(e));
// The end of a shot that hit no one: plasma explodes, the rest just splashes
function burstOpen(s,w){ if(w.myth&&!sim&&!HUE)return asMyth(w.id,()=>burstOpen(s,w)); if(w.myth===1&&MYTH[w.id].here){ const m=mate(s.own); if(m)mythHit(m,s,w); } if(w.aoe){ const R=s.ch&&w.ch.aoe||w.aoe; if(w.lob&&s.ch)addCloud(s.x,s.y,s.own); blast(s,w,R); fx(w.id,s.ch?'big':'hit',s.x,s.y,R,.55); sim||hitSparks(s.x,s.y,Math.atan2(s.vy,s.vx),w.id,1,1); shake(5); sfx(s.ch?'boom_big':'boom'); } else fx(w.id,'hit',s.x,s.y,HIT[w.id]*.6,.2); s.dead=1; }
function hitSound(part){ if(part==='armor'&&!sim&&!g.tip&&++g.blocked>12){ g.tip=1; g.msg={t:2,s:BOSS[g.b.id].tip}; } if(part==='weak')sfx('weak'); else sfx(part==='armor'?'clink':'hit'); }
const HIT={tide:38,lantern:40,prism:52,day:34,facet:44,reed:28,cinder:36,gale:26,loom:26,smoke:60}; // how large a hit looks
function updateShots(dt){ const ps=targets(),mid=bossMid(),cr=crystal(); if(!sim){ const on=g.w.beam&&input.fire&&!reloading(me())&&g.p.ko<=0&&g.ready<=0&&g.over===null; g.bw=(g.bw||0)+((on?1:0)-(g.bw||0))*Math.min(1,dt*(on?16:22)); if(on)g.beam={...beamLine(),w:10}; else if(g.bw<.03||!g.w.beam)g.beam=null; } for(const s of g.shots){ const w=s.w; s.age+=dt; if(s.age<0)continue; s.hitT-=dt; if(!sim){ s.tr=s.tr||[]; s.tt=(s.tt||0)-dt; if(s.tt<=0){ s.tt=.016; s.tr.push(s.x,s.y); if(s.tr.length>TRAIL[w.id]*2)s.tr.splice(0,2); } }
    if(s.home&&!(s.pass&&s.hitT>0)){ const to=cr?{x:cr[0],y:cr[1]}:mid, a=Math.atan2(to.y-s.y,to.x-s.x), v=Math.atan2(s.vy,s.vx), sp=Math.hypot(s.vx,s.vy), d=((a-v+Math.PI*3)%TAU)-Math.PI, n=v+clamp(d,-1,1)*Math.min(1,s.home*dt*(1+Math.min(3,s.age))); s.vx=Math.cos(n)*sp; s.vy=Math.sin(n)*sp; }
    const X0=s.x,Y0=s.y; if(s.g)s.vy+=s.g*dt;
    if(s.ret){ if(s.age>s.ret||s.back||spent(s)){ if(s.age<s.ret)s.ret=s.age; if(!s.back){s.back=1;s.hitT=0;} const dx=g.p.x-s.x,dy=g.p.y-26-s.y,l=Math.hypot(dx,dy); if(l<34||s.age>3){s.dead=1;continue;} const sp=Math.min(1050,(s.age-s.ret)*2600); s.vx=dx/l*sp; s.vy=dy/l*sp; } else { s.vx*=1-dt*1.1; s.vy*=1-dt*1.1; } s.x+=s.vx*dt; s.y+=s.vy*dt; }
    else { const n=moveShot(s,dt); if(s.dead)continue; if(n&&!(s.home&&n===1)||w.aoe&&spent(s)){ burstOpen(s,w); continue; } } // flames and the drill squeeze past platforms
    if(g.pane||g.wheel)throughPane(s,X0,Y0);
    if(s.hitT<=0){ const h=ps.find(q=>!q.e.gone&&!(s.met&&s.met.includes(q.e))&&dist(q.x,q.y,s.x,s.y)<q.r+s.r); if(h)onto(h.e,()=>{ s.part=h.k; s.cry=h.cry||0; if(w.hits){ const m=mate(s.own); if(m&&(m.cut=(m.cut||0)+1)>=hitsFor(m)){ m.cut=0; s.sharp=1; s.dmg*=w.big/w.dmg; } }
        damage(s.dmg,s.x,s.y-14,s.src,s); gain(s); hitSound(h.k); impact(s,w);
        if(s.ret)s.hitT=9; else if((s.ch&&w.ch.through||w.through)&&(s.met=s.met||[]).push(h.e)<=(s.ch&&w.ch.through||w.through)){ if(w.through)s.after=1; } else if(s.pass<s.thru){ s.pass++; s.hitT=.36; if(!s.ch)s.dmg*=.7; s.life=Math.max(s.life,s.age+1.6); } else s.dead=1; }); }
    if(!s.ret&&spent(s)){ if(s.pass&&s.home){ const a=Math.atan2(s.oy-s.y,s.ox-s.x),v=Math.hypot(s.vx,s.vy); if(s.vx*Math.cos(a)+s.vy*Math.sin(a)<0){ s.vx=Math.cos(a)*v; s.vy=Math.sin(a)*v; } } else { s.dead=1; if(!sim)bit(s.x,s.y,s.vx*.1,s.vy*.1,w.lite,5,.18); } } if(s.age>s.life&&!s.ret)s.dead=1; if(s.y<-300||s.y>(g.pvp&&g.pvp.bases?BASES.depth:H)+50)s.dead=1; }
  g.shots=g.shots.filter(s=>!s.dead); }
// When the last enemy falls, the weapon still points there for a moment instead of jumping to the horizon
// Where a level shot from this hero meets the body: the height closest to the gun at which it hits something soft. Tall enemies are no longer shot at the middle, which tilted far shots up into the platforms (round 36)
function levelY(b,gy){ if(BOSS[b.id].aim||b.id==='dummy'||b.id==='rival')return null; const P=parts(b); if(P.some(q=>q.k==='weak'))return null; const L=P.filter(q=>q.k!=='armor'); if(!L.length)return null; return L.map(q=>clamp(gy,q.y-q.r*.5,q.y+q.r*.5)).reduce((a,y)=>Math.abs(y-gy)<Math.abs(a-gy)?y:a); }
// Something thick between the gun and (x,y)?
function hidden(x,y){ if(!thick)return false; const p=g.p,y0=p.y-gunH(p),d=dist(x,y,p.x,y0); for(let s=20;s<d;s+=10)if(at1(solid,p.x+(x-p.x)*s/d,y0+(y-y0)*s/d)===3)return true; return false; }
function aimAt(){ const p=g.p,b=g.b,c=crystal(); if(input.aim!==null)return input.aim; if(g.pvp)return pvpAim(); if(b.id==='none'&&g.aimed&&g.t-g.aimed.t<.8)return g.aimed.a; if(b.id==='none')return(Math.abs(input.x)>.1?input.x:p.face)<0?Math.PI:0; const ty=levelY(b,p.y-gunH(p))??(BOSS[b.id].aim?BOSS[b.id].aim(b,p):bossMid().y); if(g.mobs.length&&!g.lesson&&hidden(c?c[0]:b.x,c?c[1]:ty))return b.x<p.x?Math.PI:0; const a=c?Math.atan2(c[1]-(p.y-gunH(p)),c[0]-p.x):g.mobs.length?Math.atan2(ty-(p.y-gunH(p)),b.x-p.x):p.face<0?Math.PI:0; g.aimed={a,t:g.t}; return a; }
