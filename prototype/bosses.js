// What all bosses share. Each boss lives in its own file (boss-*.js) and adds itself to BOSS:
// x, y: where it starts. mid: its middle, measured from y. top: where the marks are shown. layout: platforms [x,y,w,h].
// parts(b): round hit areas {x,y,r,k:'weak'|'armor'|undefined}. step(b,dt,c): moves it; c={p,sp,side,fly}. draw(b,t): origin at b.x,b.y. foe(f,t): draws its projectiles.
// body: states in which touching it hurts. warn(b,t): red areas before an attack. over(b,t): extra bars. shadow(b): width on the ground. tip: shown when shots keep hitting armour.
// foe({...}) throws something: r radius, dmg, g gravity, turn homing, ground:1 runs along the floor, fly:1 passes platforms, life seconds.
const BOSS={};
const parts=(b=g.b)=>BOSS[b.id].parts(b);
const foe=o=>g.foes.push({age:0,r:14,dmg:26,...o});
const lead=(T,k=1)=>clamp(g.p.x+g.p.vx*T*k,40,W-40); // where the player will be if they keep running
const twice=b=>{ if(g.rage&&!b.again){ b.again=1; return true; } b.again=0; return false; }; // an angry boss does it twice
function bossState(s,t){ g.b.state=s; g.b.t=t; g.b.k=0; if(s==='tele')sfx('tele'); }
const nextMove=(b,list)=>{ const o=list.filter(a=>a!==b.last); return b.next=b.last=o[Math.random()*o.length|0]; };
function updateBoss(dt){ const b=g.b,p=g.p,B=BOSS[b.id],sp=1+g.rage*.2+HARD[g.hard].speed; b.flash-=dt; b.squash*=1-dt*9; b.t-=dt; if(!B.step)return;
  const fly=(tx,ty,q=1)=>{ b.vx+=(clamp((tx-b.x)*1.8,-330*q,330*q)-b.vx)*dt*4; b.vy+=(clamp((ty-b.y)*2.4,-300*q,300*q)-b.vy)*dt*4; b.x+=b.vx*dt; b.y+=b.vy*dt; };
  B.step(b,dt,{p,sp,side:Math.sign(p.x-b.x)||1,fly});
  // walking or jumping through the boss is safe; only its body attacks hurt
  if(p.ko<=0&&B.body.includes(b.state)&&parts().some(q=>q.k!=='weak'&&dist(q.x,q.y,p.x,p.y-26)<q.r+10))hurt(40,b.x); }
function updateFoes(dt){ const p=g.p; for(const f of g.foes){ f.age+=dt; f.vy+=(f.g||0)*dt; if(f.turn){ const a=Math.atan2(p.y-34-f.y,p.x-f.x),v=Math.atan2(f.vy,f.vx),s=Math.hypot(f.vx,f.vy),n=v+clamp(((a-v+Math.PI*3)%TAU)-Math.PI,-f.turn*dt,f.turn*dt); f.vx=Math.cos(n)*s; f.vy=Math.sin(n)*s; } f.x+=f.vx*dt; f.y+=f.vy*dt; const cy=f.ground?f.y-22:f.y; if(p.ko<=0&&dist(f.x,cy,p.x,p.y-26)<f.r+14){ if(hurt(f.dmg,f.x))f.dead=!f.ground; }
    if(!f.ground&&(!f.fly&&at1(solid,f.x,f.y)||f.y>FLOOR)){ burst(f.x,f.y,'#c9b8f5',4,140); f.dead=1; } if(f.x<-40||f.x>W+40||f.y<-1600||f.age>(f.life||7))f.dead=1; } g.foes=g.foes.filter(f=>!f.dead); }
function flashOver(b,all){ all(); if(b.flash>0){ G.globalCompositeOperation='lighter'; G.globalAlpha=.4; all(); G.globalAlpha=1; G.globalCompositeOperation='source-over'; } }
const drawBoss=(b,t)=>BOSS[b.id].draw(b,t);
function drawFoe(f,t){ if(ART.ready)BOSS[g.b.id].foe(f,t); else paint1('#8d4dbf',oval(0,0,f.r)); }
