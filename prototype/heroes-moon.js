// Nyra, Moon Oracle (round 36). Her veil blocks a hit and calls the moon: it hangs over whoever fights, strikes by itself, and grows with good blocks.
// g.moon: the time it is still there. g.phase: 0 crescent, 1 half, 2 full. g.moonT: seconds until the next beam. g.shieldAt: when the shield went up
const phaseNow=()=>g.full>0?2:g.phase||0;
function moonUp(t=N.veil.dur){ if(!(g.moon>0)){ g.phase=0; g.moonT=.7; g.moonAt=g.t; } give('moon',t); }
function moonGrows(n){ if(!(g.moon>0))return; const was=g.phase; g.phase=Math.min(2,g.phase+n); if(g.phase>was){ hook('moon',g.phase); if(!sim){ g.moonPop=g.t; sfx('moongrow',g.phase); } } }
function raiseVeil(m){ g.shield=N.veil.shield; g.shieldAt=g.t; g.saved=0; g.twice=focusN(m)>=3?1:0; moonUp(); }
// A hit lands on the shield. Returns true when it was blocked
function veilBlocks(){ if(!(g.shield>0))return false; const p=g.p,V=N.veil,quick=g.t-g.shieldAt<=V.quick; g.saved=1; g.blocks=(g.blocks||0)+1; moonGrows(quick?2:1); if(g.twice){ g.twice=0; sfx('clink'); return true; }
  g.shield=0; if(knows('nyra',1)){ if(g.moon>0)give('moon',g.moon+V.more); heal(me(),V.heal); charge1(me(),V.en); } if(!sim){ veilFx(1); if(quick)g.words.push({x:p.x,y:p.y-150,s:'PERFECT',c:'#dfe8ff',z:36,age:0}); } burst(p.x,p.y-30,'#bff0ff',16,480); sfx('veil'); shake(5); return true; }
const moonKit=m=>g.moon>0&&phaseNow()>=2?[['dmg',N.veil.dmg,giver(m,'nyra')]]:[];
function moonStrike(k=1){ const m=mate('nyra')||me(),c=bossMid(),i=phaseNow(); damage(N.veil.beam[i]*k*(1+focusN(m)*FOCUS.nyra.each),c.x,c.y-50,'help',null,'nyra',{S:kit(m)}); burst(c.x,c.y,'#dfe8ff',5+4*i,320+60*i); if(!sim)moonBeam(c.x,c.y,i); }
function stepMoon(dt){ if(g.shield>0&&(g.shield-=dt)<=0){ g.shield=0; if(!sim&&!g.saved)veilFx(0); } if(!(g.moon>0))return; if((g.moonT-=dt*(g.full>0?2:1))<=0){ if(someone()&&g.p.ko<=0&&g.ready<=0){ g.moonT=N.veil.every; moonStrike(); } else g.moonT=.15; } }

/* ---------- drawing ---------- */
const skyMoon=t=>{ const p=g.p,k=still?1:eo(Math.min(1,(g.t-(g.moonAt||0))*1.6)); return{x:p.x-p.face*62,y:p.y-196+(still?0:Math.sin(t*1.6)*6)-(1-k)*120,k}; };
function moonBeam(X,Y,i){ const a=skyMoon(g.t),big=[.7,1,1.4][i]; sfx('moonbeam',i); if(i===2)shake(4); eff(.46,(q)=>{ const b=skyMoon(g.t),dx=X-b.x,dy=Y-b.y,l=Math.hypot(dx,dy),w=(q<.18?q/.18:(1-(q-.18)/.82)**1.7)*22*big; if(w<.5)return; at(b.x,b.y,()=>{ alpha(.45,()=>paint1('#8fb0ff',()=>G.rect(0,-w*1.6,l,w*3.2))); paint1('#cfe0ff',()=>G.rect(0,-w*.85,l,w*1.7)); paint1('#ffffff',()=>G.rect(0,-w*.4,l,w*.8)); },Math.atan2(dy,dx)); at(X,Y,()=>{ paint1('#ffffff',star4(0,0,62*big*(1-q),q*3,.18)); line1(oval(0,0,(24+62*eo(q))*big),7*(1-q)+.4,'#cfe0ff'); }); }); }
function drawHeroMoon(t){ if(!(g.moon>0)||g.p.ko>0||winNow())return; const{x,y,k}=skyMoon(t),i=phaseNow(),up=pop(Math.min(1,(g.t-(g.moonPop||-9))*3)),o=g.moon<2?.6+.4*Math.sin(t*11):1,soon=clamp(1-g.moonT/.35,0,1); alpha(k*o,()=>{ fxGlow('#9dbcff',x,y,[34,44,60][i]+soon*16,[34,44,60][i]+soon*16,.55+.3*soon); at(x,y,()=>fx36('moon'+i,[50,56,66][i]),Math.sin(t*.8)*.08,up,up); });
  const q=g.moon/(g.mx.moon||N.veil.dur); alpha(.9,()=>{ line1(()=>G.arc(x,y,[31,34,40][i],-TAU/4,-TAU/4+TAU*q),5,INK); line1(()=>G.arc(x,y,[31,34,40][i],-TAU/4,-TAU/4+TAU*q),2.4,'#dfe8ff'); }); }
