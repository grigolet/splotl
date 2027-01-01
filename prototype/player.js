// The hero on the field: health, moving, jumping, dashing.
// Hits get 25% harder each time the boss gets angrier. Every hero has their own health. When one falls, the next one jumps in. When all three are down, the fight is over.
function hurt(d,x,st){ d=Math.round(d*tw('hurt',1)*(1+RAGE*g.rage)*HARD[g.hard].hit*(g.haven>0?1-N.haven.cut:1)*(me().id==='ilvara'?1-N.points.guard*crownLeft():1)*(g.soft||1)*(1-Math.min(CAPS.def,heroDef(me())/1000))); const p=g.p,m=me(); if(p.ko>0||g.ready>0||g.over!==null)return false; if(p.dash>0||p.ghost>0){ if(!p.dodged){ p.dodged=1; g.dodges++; hook('dodge',d); } return false; } if(p.inv>0)return false; hook('struck',d);
  if(veilBlocks()){ p.inv=.6; return false; } if(tw('insured',0)){ p.inv=.8; sfx('clink'); return false; } riverKeeps(d);
  d=throughGuard(m,d); if(d<=0){ p.inv=.6; sfx('clink'); return true; } if(m.id==='casimir'&&g.credit>0){ writeDebt(d); g.hits++; p.inv=.5; p.squash=.2; return true; } d=yoked(m,d); m.hp-=d; g.hits++; p.inv=1; p.vx=Math.sign(p.x-x||1)*420; p.vy=-420; p.ground=false; p.squash=.5; p.hang=0; shake(8); hitstop=.05; sfx('hurt'); burst(p.x,p.y-30,'#fff',9,300);
  if(m.hp<=0&&g.prac&&g.b.id==='dummy')m.hp=1; // nobody falls at the training target
  if(m.hp<=0){ m.hp=0; m.dead=true; m.fell=g.t; p.ko=1.3; p.hop=0; sfx('fall'); if(alive().length)g.msg={t:1.4,s:HEROES[m.id].name+' is down!'}; else { g.over=2; g.msg={t:2,s:'Your team has fallen'}; } } else { say('ouch'); if(tw('stuns',st,d))stunHero(); } hook('hurt',m,d); return true; }
// Is the body inside something thick at x? Feet may be up to 14 units below an edge, they step up
const TALL=66, inThick=(x,y=g.p.y)=>{ for(let u=14;u<=(g.p.low?34:TALL);u+=8)if(at1(solid,x-11,y-u)===3||at1(solid,x+11,y-u)===3)return true; return false; };
function updatePlayer(dt){ const p=g.p,bases=g.pvp&&g.pvp.bases,room=bases&&inSluice(p);
  for(const k of['coyote','buf','dash','ghost','dcd','inv','power','talk','stun','stunSafe'])p[k]=Math.max(0,(p[k]||0)-dt); p.squash*=1-dt*11; p.kick*=1-dt*14;
  if(p.ko>0&&g.over===null&&(p.ko-=dt)<=0){ const i=g.team.findIndex(m=>!m.dead); swapTo(i,1); p.inv=g.pvp?PVP.safe:2; p.vy=-500; say('go'); }
  const ok=p.ko<=0&&g.ready<=0&&!(p.stun>0), ix=ok?clamp(input.x,-1,1):0;
  p.low=ok&&p.ground&&input.down&&p.dash<=0&&p.drop<=0?1:0; p.duck=clamp((p.duck||0)+(p.low?9:-9)*dt,0,1); // down: crouch, and walk crouched
  const max=(p.low?150:332)*tw('run',1)*(g.pvp?pvpSlow():1);
  if(input.jump){p.buf=.13;input.jump=false;}
  if(input.dash){ input.dash=false; if(ok&&p.dcd<=0){ p.dash=.17; p.ghost=g.pvp?.24:.45; p.dodged=0; p.dcd=tw('dashcd',DASHCD); hook('dash'); p.hang=0; p.vx=(Math.abs(ix)>.2?Math.sign(ix):p.face)*920; p.vy=0; sfx('dash'); } }
  if(p.dash>0){ p.vy=0; if(!sim&&Math.random()<.5)bit(p.x,p.y-rnd(40),rnd(30,-30),0,accent(),rnd(10,5),.3); }
  else { const acc=p.ground?(ix?4200:3600):2600, tgt=ix*max; if(Math.abs(p.vx)>max&&Math.sign(p.vx)===Math.sign(tgt||p.vx))p.vx-=clamp(p.vx-tgt,-acc*.7*dt,acc*.7*dt); else p.vx+=clamp(tgt-p.vx,-acc*dt,acc*dt);
    if(p.hang>0){ p.hang-=dt; p.vy=0; p.vx*=1-Math.min(1,dt*9); } else { p.vy+=(p.vy<0&&!input.jumpHeld&&!room?4200:p.vy>0?2700*tw('fall',1):2100)*dt; p.vy=Math.min(p.vy,1150); } }
  if(ok&&p.buf>0){
    if(bases&&input.down&&p.ground&&p.y===FLOOR&&hatchAt(p.x)){ p.ground=false; p.buf=p.coyote=0; p.vy=160; p.y++; }
    // A landing can be supported by either foot at a platform edge.
    else if(input.down&&p.ground&&(at1(solid,p.x,p.y+3)===1||bases&&p.y<FLOOR&&[-11,11].some(dx=>at1(solid,p.x+dx,p.y+3)===1))){ p.drop=.22; p.ground=false; p.buf=0; p.vy=120; } else if(p.coyote>0||p.air>0){ if(p.coyote<=0){p.air--;hook('airjump',me());burst(p.x,p.y,accent(),6,180);} p.coyote=0; p.buf=0; p.vy=room&&p.y===BASES.depth&&hatchAt(p.x,room)?-1100:-820; p.ground=false; p.dash=0; p.hop=1; p.squash=-.38; sfx('jump'); } }
  p.drop=Math.max(0,p.drop-dt); const below=room||bases&&inSluice(p); const X0=p.x; p.x=clamp(p.x+p.vx*dt,g.lo+22,g.hi-22); p.wall=0; if(thick&&!below&&p.x!==X0&&X0>=g.lo+22&&X0<=g.hi-22&&inThick(p.x)&&!inThick(X0)){ p.wall=Math.sign(p.x-X0); p.x=X0; p.vx=0; }
  if(below)moveSluice(p,below,dt);
  else {
    const foot=y=>{ for(const o of[-11,0,11]){ const v=at1(solid,p.x+o,y); if(v>1||(v&&p.drop<=0))return true; } return false; };
    const was=p.ground, vy=p.vy, y0=p.y; if(p.vy>=0){ const lift=was?12:thick&&[-11,0,11].some(o=>at1(solid,p.x+o,y0)===3)?14:0; /* a foot that meets the edge or the slope of a block steps up */ let ny=y0+p.vy*dt+(was?11:0), y=y0-lift, hit=false; if(!foot(y0-(lift?lift+1:4)))for(;y<=ny;y+=1)if(foot(y)){hit=true;break;}
      if(hit){ p.y=Math.floor(y/CELL)*CELL; p.vy=0; p.ground=true; p.coyote=.1; p.air=1; if(!was){ if(p.hop){ p.hop=0; hook('land',me()); onBeat('land'); } p.squash=Math.min(.45,vy/1700); if(vy>300){sfx('land');burst(p.x,p.y,'#f7dc9a',5,140);} } } else { p.y=y0+p.vy*dt; p.ground=false; } }
    else { p.y+=p.vy*dt; p.ground=false; if(thick&&[-11,0,11].some(o=>at1(solid,p.x+o,p.y-TALL)===3)&&!inThick(p.x,y0)){ p.y=y0; p.vy=0; } } if(p.y>FLOOR){if(p.hop){p.hop=0;hook('land',me());onBeat('land');}p.y=FLOOR;p.vy=0;p.ground=true;p.coyote=.1;p.air=1;} if(p.y<-20){p.y=-20;p.vy=Math.max(0,p.vy);}
  }
  if(p.ground&&ix)g.ran=(g.ran||0)+Math.abs(p.vx)*dt; p.phase+=Math.abs(p.vx)*dt*.05; 
  if(!(p.stun>0))p.aim=aimAt(); if(p.stun>0); else if(input.fire||input.aim!==null)p.face=Math.cos(p.aim)<0?-1:1; else if(Math.abs(ix)>.1)p.face=Math.sign(ix);
  p.cd-=dt; for(const m of g.team)if(m.w.spool){ const S=m.w.spool,on=m===me()&&ok&&input.fire&&!reloading(m)&&m.ammo>0; m.spin=clamp((m.spin||0)+dt/(on?S.up:-S.down),0,1); } const turn=g.w.spool?g.w.spool.from+(1-g.w.spool.from)*(me().spin||0):1; if(g.ready<=0)updateAmmo(dt); if(ok&&input.fire&&p.cd<=0&&!reloading(me())&&(me().ammo>0||me().w.free)){ p.cd=Math.max(0,p.cd+1/(g.w.rate*turn*fireRate(me()))); if(p.cd<=0||p.cd>2)p.cd=1/g.w.rate; fire(); } else if(p.cd<0)p.cd=0;
  if(input.swap>=0){ const i=input.swap; input.swap=-1; swapTo(i); } if(input.combo>=0){ g.want={i:input.combo,t:ULTT+.3}; input.combo=-1; } if(g.want){ if((g.want.t-=dt)<=0)g.want=null; else if(callUlt(g.want.i))g.want=null; } if(input.recall){input.recall=false; if(ok)holdSkill(me()); } if(input.buddy){input.buddy=false;if(ok)useSkill();} if(input.pal){input.pal=false;if(ok)usePal();} if(input.ult){input.ult=false;if(ok)useUlt();} }
