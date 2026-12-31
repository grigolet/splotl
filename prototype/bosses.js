// What all bosses share. Each boss lives in its own file (boss-*.js) and adds itself to BOSS:
// x, y: where it starts. mid: its middle, measured from y. top: where the marks are shown. layout: platforms [x,y,w,h].
// parts(b): round hit areas {x,y,r,k:'weak'|'armor'|undefined}. step(b,dt,c): moves it; c={p,sp,side,fly}. draw(b,t): origin at b.x,b.y. foe(f,t): draws its projectiles.
// body: states in which touching it hurts. warn(b,t): red areas before an attack. over(b,t): extra bars. shadow(b): width on the ground. tip: shown when shots keep hitting armour.
// For enemies with health: hp, die(b), big: its health is shown at the top of the screen. guard(b,s): what armour leaves of shot s (0: no armour). alert(b,t): warnings drawn over everything, for mobs.js. burst(b): a Burst went off on it. foeStep(f,dt,p): what its projectiles do besides flying. enter(b,k,dt): walking into a stage.
// foe({...}) throws something: r radius, dmg, g gravity, turn homing, ground:1 runs along the floor, fly:1 passes platforms, life seconds.
const BOSS={};
const parts=(b=g.b)=>BOSS[b.id].parts(b);
const foe=o=>g.foes.push({age:0,r:14,dmg:26,by:g.b.id,...o});
const lead=(T,k=1)=>clamp(g.p.x+g.p.vx*T*k,g.lo+40,g.hi-40); // where the player will be if they keep running
const twice=b=>{ if(g.rage&&!b.again){ b.again=1; return true; } b.again=0; return false; }; // an angry boss does it twice
function bossState(s,t){ g.b.state=s; g.b.t=g.b.full=t; g.b.k=0; const n={tele:'tele',charge:'rush',swoop:'rush',bubbles:'spit'}[s]; if(n)sfx(n); }
// The last .15 s before a strike have a sound of their own, the same for every enemy. The flash that goes with it: fxGlint in beamfx.js. A boss that gets angrier shows it (fxPhase).
function foretell(b){ if(b.state!=='tele'||b.t>.15)b.told=0; else if(!b.told){ b.told=1; sfx('chime',5); } if(g.rage>(b.mood||0)){ b.mood=g.rage; if(!sim&&BOSS[b.id].angry)fxPhase(b,BOSS[b.id].angry(b)); } }
const nextMove=(b,list)=>{ const o=list.filter(a=>a!==b.last); return b.next=b.last=o[Math.random()*o.length|0]; };
// Everything a shot can hit: planted crystals first, then the bodies. e: whose
const shut=e=>g.stage&&(e.x<g.lo-6||e.x>g.hi+6)&&e.state==='enter'; // still behind the gate of light: shots do not pass it
const targets=()=>{ const L=[]; for(const e of g.mobs){ if(e.gone||shut(e))continue; if(e.mk.crystal)onto(e,()=>{ const c=crystal(); L.push({x:c[0],y:c[1],r:CR,k:'weak',cry:e.mk.crystal.by,e}); }); } for(const e of g.mobs)if(!e.gone&&!shut(e))for(const q of parts(e)){ q.e=e; L.push(q); } return L; };
const near=(x,R)=>g.mobs.filter(e=>!e.gone&&!shut(e)&&Math.abs(e.x-x)<R);
// Which enemy is in focus: it stays until it dies, gets far away, or another one is much closer
// With the option "Aim at elites and bosses first" only the elites and bosses in sight count, as long as there is one.
const ELITES=['precentor','marshal','cantrix'], isElite=e=>ELITES.includes(e.id)||BOSSES.some(b=>b.id===e.id&&b.id!=='dummy');
function focus(){ const p=g.p,d=e=>Math.hypot(e.x-p.x,(e.y-p.y)*.6); let L=g.mobs.filter(e=>!e.gone&&!shut(e)); if(!L.length)return; const R=L.length>1&&g.w?L.filter(e=>inReach(e)):L; if(R.length)L=R; if(g.lock){ const E=L.filter(e=>isElite(e)&&d(e)<950); if(E.length)L=E; } if(L.length===1){ g.b=L[0]; return; } const c=L.reduce((a,e)=>d(e)<d(a)?e:a); if(g.b.gone||!L.includes(g.b)||d(g.b)>800||d(c)<d(g.b)*.45)g.b=c; }
// A Burst makes a servant stagger: it stands still for a moment and what it was about to do is off. An attack that already runs is not stopped. The shield of a Door is open for a while.
const STAGGER={t:.8,wait:4,door:3};
function stagger(b){ if(!g.stage||b.hp===null||b.gone||isElite(b)||b.id==='orb'||b.id==='dummy'||b.state==='enter')return; if(b.id==='door')b.broken=STAGGER.door; if(b.id==='herald'||(b.steady||0)>0||b.state in(BOSS[b.id].shape||{}))return; b.stun=STAGGER.t; b.steady=STAGGER.wait; if(b.state==='tele'){ b.state='idle'; b.t=b.full=.4; b.ask=null; g.plan=(g.plan||[]).filter(q=>q.e!==b); } }
// An enemy with health is beaten. BOSS[id].die may show something and return the seconds until it disappears.
// Nobody else is left, and nobody else will come
const lastOne=()=>{ const S=g.stage,L=S.L.scenes; return S.phase==='fight'&&!S.queue.length&&S.i===L.length-1&&S.wave>=L[S.i].waves.length-1&&!g.mobs.some(e=>!e.gone); };
function beaten(e){ hook('fall',e); handDown(e); finePrint(N.debt.fall); e.gone=1; e.hp=0; e.state='gone'; e.t=0; for(const k in e.mk)e.mk[k]=null; g.kills=(g.kills||0)+1; const B=BOSS[e.id]; e.left=B.die?B.die(e)||0:0; if(!sim&&g.stage&&!g.stage.L.school&&(isElite(e)||lastOne()))lastBlow(e,BOSSES.some(b=>b.id===e.id)?'boss':'elite'); if(!B.die){ const c=onto(e,bossMid); burst(c.x,c.y,'#ffe08a',14,420); sfx('pop'); } }
function updateEnemies(dt){ g.mt=(g.mt||0)+dt; for(const e of g.mobs.slice())if(e.gone){ e.t+=dt; e.left-=dt; }else onto(e,()=>updateBoss(dt)); if(g.mobs.some(e=>e.gone&&e.left<=0)){ g.mobs=g.mobs.filter(e=>!e.gone||e.left>0); } }
function updateBoss(dt){ const b=g.b,p=g.p,B=BOSS[b.id],sp=1+g.rage*.2+HARD[g.hard].speed; b.flash-=dt; b.squash*=1-dt*9; if(b.broken>0)b.broken-=dt; if(b.steady>0)b.steady-=dt; stunStep(b,dt); if(b.stun>0){ b.stun-=dt; return; } b.t-=dt; if(!B.step)return; if(b.walkin>0)return walkIn(b,dt); // stage.js
  const fly=(tx,ty,q=1)=>{ b.vx+=(clamp((tx-b.x)*1.8,-330*q,330*q)-b.vx)*dt*4; b.vy+=(clamp((ty-b.y)*2.4,-300*q,300*q)-b.vy)*dt*4; b.x+=b.vx*dt; b.y+=b.vy*dt; };
  B.step(b,dt,{p,sp,side:Math.sign(p.x-b.x)||1,fly}); foretell(b);
  // walking or jumping through the boss is safe; only its body attacks hurt
  if(p.ko<=0&&B.body.includes(b.state)&&parts().some(q=>q.k!=='weak'&&touches(q.x,q.y,q.r+10)))hurt(40,b.x,STUNNERS[b.id]===b.state); }
function updateFoes(dt){ const p=g.p; for(const f of g.foes){ f.age+=dt; f.vy+=(f.g||0)*dt; if(f.turn){ const a=Math.atan2(p.y-34-f.y,p.x-f.x),v=Math.atan2(f.vy,f.vx),s=Math.hypot(f.vx,f.vy),n=v+clamp(((a-v+Math.PI*3)%TAU)-Math.PI,-f.turn*dt,f.turn*dt); f.vx=Math.cos(n)*s; f.vy=Math.sin(n)*s; } f.x+=f.vx*dt; f.y+=f.vy*dt; const F=BOSS[f.by].foeStep; if(F)F(f,dt,p); const cy=f.ground?f.y-22:f.y; if(p.ko<=0&&touches(f.x,cy,f.r+14)){ if(hurt(f.dmg,f.x))f.dead=!f.ground; }
    if(!f.ground&&(!f.fly&&at1(solid,f.x,f.y)>1||f.y>FLOOR)){ burst(f.x,f.y,'#c9b8f5',4,140); f.dead=1; } if(f.x<g.lo-60||f.x>g.hi+60||f.y<-1600||f.age>(f.life||7))f.dead=1; } g.foes=g.foes.filter(f=>!f.dead); }
function flashOver(b,all){ all(); if(b.flash>0){ G.globalCompositeOperation='lighter'; G.globalAlpha=.4; all(); G.globalAlpha=1; G.globalCompositeOperation='source-over'; } }
const drawBoss=(b,t)=>b.stun>0&&!b.gone?drawStunned(b,t):BOSS[b.id].draw(b,t);
// Health over small enemies; a boss with health gets a bar at the top of the screen (hud.js)
function drawHp(b,t=0){ if(b.hp===null||BOSS[b.id].big||b.hp>=b.max)return; const w=Math.min(110,46+b.max*.08),y=b.y+BOSS[b.id].top+18; paint1(INK,()=>G.rect(b.x-w/2-3,y-3,w+6,12)); paint1('#4a2230',()=>G.rect(b.x-w/2,y,w,6)); paint1('#ff6b5c',()=>G.rect(b.x-w/2,y,w*b.hp/b.max,6)); }
function drawFoe(f,t){ if(ART.ready)BOSS[f.by].foe(f,t); else paint1('#8d4dbf',oval(0,0,f.r)); }
