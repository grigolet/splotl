// Sia's crown points (round 33). She throws them one by one, they stay in the enemy or in the ground, and she calls them all back: they fly through everything on their way to her crown.
// One point: x, y, st 0 flies out, 1 lies, 2 comes back. age: how long it has been lying. e with dx, dy: the enemy it sticks in. extra: does not belong to the crown. boom: comes back by itself
const crownAll=()=>tw('points',N.points.n), crownLeft=()=>Math.max(0,crownAll()-g.spikes.filter(q=>!q.extra).length), pointsOut=()=>g.spikes.filter(q=>q.st<2);
const ripeness=q=>Math.min(1,q.age/N.points.ripe), backPow=q=>N.points.back*(1+N.points.grow*ripeness(q));
// Chances that are thrown hit after hit have a limit to bad luck: 10% comes at the latest with the 10th hit, 35% with the 3rd (round 35). Chances of a single event, such as Lumi's coin, stay a true throw of the dice
const LUCKY={late:1}, chanceOf=p=>Math.min(1,tw('luck',p)), lateAt=p=>Math.ceil(LUCKY.late/p);
function lucky(k,p){ p=chanceOf(p); const n=g.luck[k]=(g.luck[k]||0)+1; if(Math.random()<p||n>=lateAt(p)){ g.luck[k]=0; return true; } return false; }
function throwPoint(m,o={}){ const p=g.p,a=o.a??p.aim; g.tosses++; g.spikes.push({x:p.x+Math.cos(a)*24,y:p.y-gunH(p)+Math.sin(a)*24,a,st:0,age:0,go:0,met:[],S:kit(m),...o}); if(!sim)sfx('shard'); }
// The button of her skill: a point flies, or, with none left, all come back. Held down (input.recall) they come back at once
function crownSkill(m,call){ const P0=N.points; if(m.cd>0||!call&&g.t<g.tossT)return; const out=pointsOut().length>0;
  if(!call&&crownLeft()>0&&reaches(P0.reach)){ g.tossT=g.t+P0.gap; throwPoint(m); if(!sim)castFx('toss'); return; }
  if(out&&(call||crownLeft()<=0||!someone())){ callPoints(m); return; } if(!call)g.msg={t:.9,s:someone()?'Too far away':'No enemy here'}; }
// What a player of the computer does with her button: throw all, wait until most are ripe, call them back. True: press it now
const crownBot=()=>{ if(me().cd>0||g.t<g.tossT)return false; if(crownLeft()>0)return reaches(N.points.reach); const L=pointsOut(); return L.length>0&&L.filter(q=>ripeness(q)>=.7).length>=L.length*.6; };
function callPoints(m,ripe,away){ const L=pointsOut(),R={hit:[]}; if(!L.length)return; for(const q of L){ if(ripe)q.age=N.points.ripe; q.st=2; q.met=[]; q.R=R; q.S=kit(m); q.e=null; q.v=Math.max(N.points.speed,dist(q.x,q.y,g.p.x,g.p.y-60)/.5); } if(away)m.cd=Math.max(m.cd,tw('cd',HEROES.ilvara.cd,m)); else skillUsed(m,'ilvara'); }
function pointHit(q,e){ q.met.push(e); const m=mate('ilvara'),P0=N.points,back=q.st===2; onto(e,()=>{ const weak=back&&knows('ilvara',1)&&weakened(e,P0.below);
    damage(back?backPow(q):P0.pow,q.x,q.y-24,'help',null,'ilvara',{S:q.S,dmg:weak||tw('pointdmg',0)?[['dmg',(weak?P0.more:0)+tw('pointdmg',0),'']]:undefined}); if(e.gone)return;
    let n=back?0:P0.burst; if(back&&focusN(m)>=3&&q.R&&!q.R.hit.includes(e)){ q.R.hit.push(e); n=FOCUS.ilvara.burst; } if(!back)n+=tw('pointburst',0); if(n)addMark('burst','ilvara',q.x,q.y,n,q.S); });
  if(!sim)burst(q.x,q.y,back?'#fff0b8':'#ffc12e',back?9:6,back?420:300); if(back)shake(2+2*ripeness(q)); }
const pointFloor=q=>(g.pvp&&g.pvp.bases&&q.y>FLOOR?BASES.depth:FLOOR)-6; // under the bridges of 3 against 3 there is a second floor
function flyPoints(dt){ if(!g.spikes.length)return; const p=g.p;
  for(const q of g.spikes){
    if(q.st===0){ const d=N.points.speed*dt; q.x+=Math.cos(q.a)*d; q.y+=Math.sin(q.a)*d; q.go+=d; const h=targets().find(z=>!q.met.includes(z.e)&&dist(z.x,z.y,q.x,q.y)<z.r+N.points.r); if(h){ pointHit(q,h.e); if(!h.e.gone&&!q.boom)Object.assign(q,{st:1,e:h.e,dx:q.x-h.e.x,dy:q.y-h.e.y}); else if(q.boom)comeBack(q); }
      if(q.st===0&&((g.pvp&&g.pvp.bases?baseWall(q.x,q.y):q.y>FLOOR-4)||q.go>N.points.reach*1.25||q.y<-300)){ if(q.boom)comeBack(q); else { q.st=1; q.fall=q.y<pointFloor(q)+2; } } }
    else if(q.st===1){ q.age+=dt; if(q.e){ if(q.e.gone||!g.mobs.includes(q.e)){ q.e=null; q.fall=1; q.vy=-160; } else { q.x=q.e.x+q.dx; q.y=q.e.y+q.dy; } } if(q.fall){ q.vy=(q.vy||0)+1800*dt; q.y+=q.vy*dt; const low=pointFloor(q); if(q.y>=low){ q.y=low; q.fall=0; } } }
    else { const dx=p.x-q.x,dy=p.y-60-q.y,d=Math.hypot(dx,dy)||1,s=q.v*dt; q.a=Math.atan2(dy,dx); if(!q.go2){ q.go2=1; const own=targets().find(z=>dist(z.x,z.y,q.x,q.y)<z.r+N.points.r+14); if(own)pointHit(q,own.e); }
      if(d<=s+16){ q.dead=1; const m=mate('ilvara'); if(!q.boom&&m&&!m.dead){ give('pride'); if(tw('pointagain',0)&&lucky('again',tw('pointagain',0))){ const a=someone()?Math.atan2(bossMid().y-p.y+60,bossMid().x-p.x):q.a; q.next={x:p.x,y:p.y-60,a,st:0,age:0,go:0,met:[],S:q.S,extra:1,boom:1}; } } if(!sim)sfx('clink'); }
      else { q.x+=dx/d*s; q.y+=dy/d*s; for(const z of targets())if(!q.met.includes(z.e)&&dist(z.x,z.y,q.x,q.y)<z.r+N.points.r)pointHit(q,z.e); } } }
  const more=g.spikes.filter(q=>q.next).map(q=>q.next); g.spikes=g.spikes.filter(q=>!q.dead); g.spikes.push(...more); }
function comeBack(q){ q.st=2; q.met=[]; q.v=N.points.speed; q.go2=1; }
// Final Decree: what is still on her crown falls with the great spike, fully charged, and may be called at once
function crownRain(x,S){ const m=mate('ilvara'),n=crownLeft(); for(let i=0;i<n;i++)g.spikes.push({x:x+(i-(n-1)/2)*66,y:-60-i%2*50,a:Math.PI/2,st:1,fall:1,vy:900,age:N.points.ripe,go:0,met:[],S}); if(m)m.cd=0; }

/* ---------- drawing ---------- */
const POINTZ=.17, sxPoint=(z=1)=>sx('blade',POINTZ*z); // on its sheet the point looks down, its tip is the origin
function drawPoints(t){ for(const q of g.spikes){ const k=ripeness(q),back=q.st===2, a=q.st===1?(q.e?q.a:q.a>0&&q.a<Math.PI?q.a:Math.PI/2+(Math.cos(q.a)<0?.35:-.35)):q.a;
    if(q.st!==1){ const l=back?120+60*k:90; fxDash(q.x,q.y,q.x-Math.cos(a)*l,q.y-Math.sin(a)*l,back?12+6*k:9,back?'#ffd98a':'#ffc12e'); }
    if(q.st===1&&k>.05){ fxGlow(k>=1?'#ff5a3c':'#ffc12e',q.x-Math.cos(a)*20,q.y-Math.sin(a)*20,20+16*k+(k>=1?Math.sin(t*8)*3:0),20+16*k,.35+.45*k); }
    at(q.x,q.y,()=>sxPoint(back?1.15:1),a-Math.PI/2);
    if(q.st===1&&k>=1)paint1('#fff6de',star4(q.x-Math.cos(a)*34,q.y-Math.sin(a)*34,7+3*Math.sin(t*8+q.x),turn(t*2),.2)); } }
// The points that are left float in a fan over her head
function drawCrown(t){ const p=g.p,m=me(); if(m.id!=='ilvara'||p.ko>0||winNow())return; const n=crownLeft(),y0=p.y-218+(p.duck||0)*22; for(let i=0;i<n;i++){ const k=i-(n-1)/2; at(p.x+k*13,y0+Math.abs(k)*5+(still?0:Math.sin(t*3+i)*2),()=>sxPoint(.5),Math.PI+k*.2); } }
