// Oren, Master of Glass (round 35). He puts up a pane; what the team shoots through it hits harder, what the enemies shoot breaks on it. Pressed again it shatters over everybody behind it.
// g.pane (his skill, lives as long as g.glass) and g.wheel (the Rose Window, as long as g.rose) can stand together since round 48: each adds its damage once to a shot (s.glass counts them)
// {x, y the ground it stands on, h, f: the side the enemies are on, hp, big: the Rose Window, S}. g.paneN: hits that went through glass
const paneMax=()=>N.pane.hp*(knows('oren',2)?2:1)+(focusN(mate('oren'))>=3?FOCUS.oren.hp:0);
// Beside each other the window stands on the side of the enemies and shields the pane
const PANEGAP=52, panesUp=()=>[g.wheel,g.pane].filter(Boolean);
function putPane(m,big){ const p=g.p,f=p.face,P0=big?N.rose:N.pane,mate_=big?g.pane:g.wheel; let x=p.x+f*N.pane.ahead; if(mate_&&Math.abs(x-mate_.x)<PANEGAP)x=mate_.x+(big?1:-1)*mate_.f*PANEGAP; x=clamp(x,g.lo+14,g.hi-14); const y=standAt(x,p.y-30);
  if(!panesUp().length)g.paneN=0; g[big?'wheel':'pane']={x,y:y>p.y+150?p.y:y,h:P0.h,f,hp:big?1e9:paneMax(),max:paneMax(),big:big?1:0,S:kit(m),born:g.t}; if(!sim)sfx(big?'ult_oren_up':'pane'); burst(x,y-P0.h/2,'#f0c8ff',big?26:12,300); }
const standAt=(x,y)=>{ if(g.pvp&&g.pvp.bases&&y>FLOOR)return BASES.depth; for(let q=y;q<FLOOR;q+=CELL)if(at1(solid,x,q))return Math.floor(q/CELL)*CELL; return FLOOR; };
// Did something fly through the pane between (x0,y0) and (x1,y1)?
const paneCross=(q,x0,y0,x1,y1,r=0)=>{ if(!q||(x0-q.x)*(x1-q.x)>0||x0===x1&&x0!==q.x)return false; const k=x1===x0?0:(q.x-x0)/(x1-x0),y=y0+(y1-y0)*k; return y>q.y-q.h-r&&y<q.y+r; };
// A shot of a weapon flies through: from now on it counts as amplified. In the Rose Window it becomes three
function throughPane(s,x0,y0){ for(const q of[g.pane,g.wheel])if(q&&!(q.big?s.viaW:s.viaP)&&paneCross(q,s.x,s.y,x0,y0,s.r))passGlass(s,q); } // the pane first: the three shots of the window keep what it gave
function passGlass(s,q){ s.glass=(s.glass||0)+1; s[q.big?'viaW':'viaP']=1; q.lit=1; if(!sim){ q.at=s.y; burst(q.x,s.y,'#ffd0ff',3,220); } if(!q.big||s.shard)return; s.dmg*=N.rose.each; s.shard=1; const v=Math.hypot(s.vx,s.vy),a=Math.atan2(s.vy,s.vx),fan=someone()?Math.min(N.rose.fan,Math.atan2(42,Math.max(60,Math.abs(g.b.x-q.x)))):N.rose.fan; // the three stay together as wide as a body when they arrive
  for(const d of[-1,1])g.shots.push({...s,vx:Math.cos(a+d*fan)*v,vy:Math.sin(a+d*fan)*v,met:s.met&&[...s.met],tr:[],after:1}); }
// The hit of such a shot
function glassHits(x,y,k=1){ if(!panesUp().length||g.b.gone)return; g.paneN=(g.paneN||0)+k; if(g.paneN>=N.pane.every){ g.paneN-=N.pane.every; addMark('crystal','oren',x,y); } }
function breakPane(byFoes){ const q=g.pane; if(!q)return; g.pane=null; g.glass=0; if(!sim){ sfx('pane_break'); paneBreak(q); shake(byFoes?6:10); }
  if(byFoes&&!knows('oren',2))return; const m=mate('oren')||me(),S=kit(m); for(const e of g.mobs.slice())if(!e.gone&&!shut(e)&&parts(e).some(z=>{ const d=(z.x-q.x)*q.f; return d>-z.r-20&&d<N.pane.reach+z.r&&z.y+z.r>q.y-q.h-90&&z.y-z.r<q.y+70; }))onto(e,()=>{ const c=bossMid(); damage(N.pane.pow,c.x,c.y-30,'help',null,'oren',{S}); if(!e.gone)stunFoe(e,N.pane.stun); burst(c.x,c.y,'#ffd0ff',12,420); }); }
// The Rose Window is over: splinters look for the nearest enemies
function roseFalls(q){ if(!sim){ paneBreak(q); sfx('pane_break'); } if(!knows('oren',3))return; const S=kit(mate('oren')||me()), L=g.mobs.filter(e=>!e.gone&&!shut(e)).map(e=>[e,onto(e,bossMid)]).filter(z=>dist(z[1].x,z[1].y,q.x,q.y-q.h/2)<N.rose.r).sort((a,b)=>dist(a[1].x,a[1].y,q.x,q.y)-dist(b[1].x,b[1].y,q.x,q.y));
  for(let i=0;i<N.rose.shards&&L.length;i++){ const[e,c]=L[i%L.length]; delayed(.12+i*.1,()=>{ if(!e.gone)onto(e,()=>{ const z=bossMid(); if(!sim)glassFx(z.x,z.y); damage(N.rose.shard,z.x,z.y-24,'help',null,'oren',{S,ult:1}); if(!e.gone)addMark('crystal','oren',z.x,z.y); }); }); } }
function stepPane(){ for(const q of panesUp())stepGlass(q); }
function stepGlass(q){ if(q.big?g.rose<=0:g.glass<=0){ g[q.big?'wheel':'pane']=null; if(q.big)roseFalls(q); else if(!sim)paneBreak(q,1); return; } q.lit=Math.max(0,(q.lit||0)-.04);
  const stop=(f,d)=>{ f.dead=1; if(!q.big){ q.hp-=d; q.lit=1; } if(!sim){ burst(f.x,f.y,'#ffd0ff',6,260); sfx('clink'); } };
  for(const f of g.foes)if(!f.dead&&!f.ground&&!f.hard&&Math.abs(f.x-q.x)<(f.r||8)+Math.abs(f.vx||0)*DT+5&&f.y>q.y-q.h-(f.r||8)&&f.y<q.y+4)stop(f,f.dmg||f.d||12); if(g.foes.some(f=>f.dead))g.foes=g.foes.filter(f=>!f.dead);
  if(g.pvp)for(const e of g.mobs)for(const s of e.v.shots)if(!s.dead&&!s.stopped&&Math.abs(s.x-q.x)<s.r+Math.abs(s.vx)*DT+4&&s.y>q.y-q.h&&s.y<q.y+4){ s.stopped=1; stop(s,s.dmg*8); }
  if(q.hp<=0)breakPane(1); }

/* ---------- drawing: a pane of stained glass, seen a little from the side ---------- */
const PANEC=['#ff7de0','#8a3cff','#ffc12e','#5fd8ff','#ff5c8a','#b98bff'];
const stained=(w,h)=>{ G.save(); G.beginPath(); paneShape(w,h); G.clip(); for(let i=0;i<8;i++){ const y=-h*i/7; paint1(PANEC[(i*2)%6],poly(-w,y,w*(i%2?-.1:.35),y-h/14,-w,y-h/7)); paint1(PANEC[(i*2+3)%6],poly(w,y+h/14,w*(i%2?-.1:.35),y-h/14,w,y-h/7)); paint1(PANEC[(i+1)%6],poly(-w,y,w*(i%2?-.1:.35),y-h/14,w,y+h/14)); } G.restore(); line1(()=>paneShape(w,h),7,INK); line1(()=>paneShape(w,h),3.6,'#e8a93a'); };
function paneShape(w,h){ G.moveTo(-w,0); G.lineTo(-w,-h*.72); G.quadraticCurveTo(-w*.9,-h*.94,0,-h); G.quadraticCurveTo(w*.9,-h*.94,w,-h*.72); G.lineTo(w,0); G.closePath(); }
function drawPane(t){ for(const q of panesUp())drawGlass(q,t); }
function drawGlass(q,t){ const age=g.t-q.born,k=still?1:pop(Math.min(1,age*4.5)),w=q.big?40:22,h=q.h*k,left=(q.big?g.rose:g.glass),lit=q.lit||0;
  at(q.x,q.y,()=>{ fxGlow(q.big?'#ff9df0':'#c46bff',0,-h*.5,w*2.6+lit*22,h*.72,.28+.3*lit); G.save(); G.beginPath(); paneShape(w,h); G.clip(); G.globalAlpha=.78;
    if(q.big){ const cy=-h*.6,R=w*1.02; for(let i=0;i<12;i++){ const a=i*TAU/12+.13; paint1(PANEC[i%3===0?2:i%2],()=>{ G.moveTo(0,cy); G.arc(0,cy,h,a,a+TAU/12); G.closePath(); }); } for(let i=0;i<8;i++){ const a=i*TAU/8+turn(t*.25); paint1(PANEC[(i*2+3)%6],oval(Math.cos(a)*R*.62,cy+Math.sin(a)*R*.95,R*.27,R*.4,a+TAU/4)); } paint1('#fff0b8',oval(0,cy,R*.3,R*.45)); }
    else for(let i=0;i<8;i++){ const y=-h*i/7; paint1(PANEC[(i*2)%6],poly(-w,y,w*(i%2?-.1:.35),y-h/14,-w,y-h/7)); paint1(PANEC[(i*2+3)%6],poly(w,y+h/14,w*(i%2?-.1:.35),y-h/14,w,y-h/7)); paint1(PANEC[(i+1)%6],poly(-w,y,w*(i%2?-.1:.35),y-h/14,w,y+h/14)); }
    G.globalAlpha=1; line1(()=>{ if(q.big){ for(let i=0;i<12;i++){ const a=i*TAU/12+.13; G.moveTo(Math.cos(a)*w*.55,-h*.6+Math.sin(a)*w*.8); G.lineTo(Math.cos(a)*h,-h*.6+Math.sin(a)*h); } G.ellipse(0,-h*.6,w*.55,w*.8,0,0,TAU); } else for(let i=0;i<8;i++){ const y=-h*i/7; G.moveTo(-w,y); G.lineTo(w*(i%2?-.1:.35),y-h/14); G.lineTo(w,y+h/14); G.moveTo(w*(i%2?-.1:.35),y-h/14); G.lineTo(-w,y-h/7); } },2.6,'#2a1838');
    const s=((t*.32)%1.6-.3)*h; G.globalAlpha=.34+.4*lit; paint1('#ffffff',poly(-w,-s,w,-s-26,w,-s-50,-w,-s-24)); G.globalAlpha=1; if(!q.big&&q.hp<q.max*.55)line1(()=>{ for(let i=0;i<4;i++){ const a=i*1.7; G.moveTo(3,-h*.55); G.lineTo(3+Math.cos(a)*w*.7,-h*.55+Math.sin(a)*30); G.lineTo(Math.cos(a+.3)*w*1.3,-h*.55+Math.sin(a+.3)*58); } },2,'#ffffff'); G.restore();
    line1(()=>paneShape(w,h),q.big?11:8,INK); line1(()=>paneShape(w,h),q.big?6.5:4.4,left<1.5&&Math.sin(t*18)<0?'#ffffff':'#e8a93a'); shape('#8a5a20',()=>G.roundRect(-w-7,-5,w*2+14,9,3),3); });
  if(!q.big){ const z=clamp(q.hp/q.max,0,1); paint1(INK,()=>G.rect(q.x-20,q.y+7,40,6)); paint1('#ffb0f0',()=>G.rect(q.x-19,q.y+8,38*z,4)); } }
function paneBreak(q,soft){ for(let i=0;i<(q.big?34:20);i++){ const s=fxr(i*7+q.x),x0=q.x+(s-.5)*40,y0=q.y-q.h*fxr(i*3+1),vx=(soft?40:q.f*(260+520*fxr(i*5)))*(soft?s-.5:1),vy=-160*fxr(i*11)-40,c=PANEC[i%6]; eff(.6+.4*s,(k,a)=>{ const X=x0+vx*a,Y=Math.min(q.y,y0+vy*a+620*a*a); alpha(1-k*k,()=>at(X,Y,()=>{ paint1(INK,poly(-9,4,0,-13,8,6)); paint1(c,poly(-6,3,0,-9,5,4)); },a*(9+8*s)*(i%2?1:-1))); }); } }
