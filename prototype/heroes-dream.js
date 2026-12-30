// Lumi, Dream Thief (round 35). Her shadow repeats the last skill of a teammate (Encore) or steals the marks of an enemy (Theft). A coin decides whether the skill is ready again.
// g.lastCast: {id, t} the last skill of a teammate. g.vis.shade: what the eye needs of the shadow
const encoreOf=()=>{ const q=g.lastCast; return q&&g.t-q.t<=N.hour.in&&mate(q.id)?q.id:null; };
function useShadow(m){ const id=encoreOf(); if(id){ g.lastCast=null; shadeFx('encore',id); delayed(.22,()=>shadowRepeat(id,N.hour.echo)); } else theft(m);
  const won=Math.random()<N.hour.coin+(focusN(m)>=3?FOCUS.lumi.coin:0); if(!g.pvp||g.pvp.server||sim){ if(won)m.cd=.5; } g.coins=(g.coins||0)+1; if(won)g.lucky1=(g.lucky1||0)+1; if(!sim){ coinFx(won); delayed(.55,()=>sfx(won?'coin_win':'coin')); } }
// All marks of the target go to others, one more of each; it keeps half. Alone it takes the blow
function theft(m){ const e=g.b; if(!someone())return; const S=kit(m),c=bossMid(),L=Object.keys(e.mk).filter(k=>e.mk[k]).map(k=>[k,e.mk[k].n]), all=L.reduce((s,q)=>s+q[1],0); shadeFx('theft',null,e);
  if(!all){ damage(N.hour.plain,c.x,c.y-30,'help',null,'lumi',{S}); if(!e.gone)addMark('haunt','lumi',c.x,c.y,N.hour.haunt,S); return; }
  const to=g.mobs.filter(o=>o!==e&&!o.gone&&!shut(o)).map(o=>[o,onto(o,bossMid)]).filter(z=>dist(z[1].x,z[1].y,c.x,c.y)<N.hour.far).sort((a,b)=>dist(a[1].x,a[1].y,c.x,c.y)-dist(b[1].x,b[1].y,c.x,c.y)).slice(0,N.hour.to);
  for(const[k,n]of L){ const M=e.mk[k]; if(M&&n>1&&k!=='crystal'){ M.n=Math.ceil(n/2); M.pts.length=Math.min(M.pts.length,M.n); } }
  if(!to.length){ damage(N.hour.each*all,c.x,c.y-30,'help',null,'lumi',{S}); return; }
  for(const[o,z]of to)onto(o,()=>{ if(!sim)thiefFx(c.x,c.y,z.x,z.y); for(const[k,n]of L)if(!o.gone)addMark(k,'lumi',z.x,z.y,n+1,S); }); }
// The shadow does what somebody else has just done, k: how strong. It uses the attributes of the hero whose skill it is
function shadowRepeat(id,k){ const m=mate(id); if(!m)return; const S=kit(m),c=bossMid(),o={S,as:'h:lumi'}, hitAll=(pow,r,fn)=>{ if(!someone())return; for(const e of g.mobs.slice())if(!e.gone&&!shut(e)&&parts(e).some(q=>dist(q.x,q.y,c.x,c.y)<q.r+r))onto(e,()=>{ const z=bossMid(); damage(pow*k,z.x,z.y-34,'help',null,id,o); if(!e.gone&&fn)fn(e,z); burst(z.x,z.y,'#c79bff',8,360); }); };
  hook('echo',id,k); if(!sim)shadeFx('blow',id,someone()?g.b:null);
  if(id==='rhea'&&someone()){ damage(N.ray.pow*k,c.x,c.y-30,'help',null,id,o); if(!g.b.gone)forceBurst('rhea',N.ray.burst+(knows('rhea',1)?N.ray.more:0),S); }
  if(id==='ilvara')for(let i=0,n=Math.round(crownAll()*k);i<n;i++)delayed(i*.09,()=>{ if(someone()){ const z=bossMid(),p=g.p; throwPoint(m,{a:Math.atan2(z.y-p.y+gunH(p),z.x-p.x),extra:1,boom:1,age:N.points.ripe}); } });
  if(id==='oren')hitAll(N.pane.pow,150,(e,z)=>{ stunFoe(e,N.pane.stun*k); if(e===g.b)addMark('crystal','oren',z.x,z.y); });
  if(id==='tali'){ heal(weakest(),N.mend.heal*k); give('ward',N.mend.dur*k); } if(id==='nyra'){ if(g.moon>0)moonGrows(1); moonUp(N.veil.dur*k); if(someone())moonStrike(k); }
  if(id==='vesna'&&someone()){ const e=g.b; if(!sim)diveFx(e,1); e.leash=g.t+N.hawk.dur*k; e.leashV=N.hawk.vul; delayed(.34,()=>{ if(!e.gone)onto(e,()=>{ const z=bossMid(); damage(N.hawk.dive*k,z.x,z.y-34,'help',null,id,o); }); }); }
  if(id==='casimir')hitAll(N.debt.settle,N.debt.r); if(id==='aurel'){ if(someone())bolt(k); give('groove'); } }

/* ---------- drawing: her violet shadow, the coin, the stolen marks ---------- */
const SHADEC=['#2a1150','#7c3cd0','#d7b0ff'];
function shadeFx(kind,id,e){ if(sim)return; const p=g.p,v=g; const f=p.face; if(kind==='blow')return blowFx(id,e);
  eff(.6,(k,a)=>{ const c=e&&!e.gone?onto(e,bossMid):{x:p.x+f*150,y:p.y-70},q=eo(Math.min(1,k*1.9)),x=p.x+(c.x-p.x)*q*.94,y=p.y-46+(c.y-p.y+46)*q; alpha(Math.min(1,(1-k)*2.4)*.9,()=>shadeBody(x,y,f,1+.2*q,kind==='theft'&&k>.4?-1:1)); for(let i=1;i<4;i++){ const z=Math.max(0,q-i*.09); alpha(.24*(1-k)*(1-i*.22),()=>shadeBody(p.x+(c.x-p.x)*z*.94,p.y-46+(c.y-p.y+46)*z,f,1-.05*i,1)); } }); }
// A flat figure of smoke with a pointed hat and one reaching hand
function shadeBody(x,y,f,z,grab){ at(x,y,()=>{ G.scale(f*z,z); const body=c=>paint1(c,()=>{ G.moveTo(-58,36); G.quadraticCurveTo(-34,14,-20,-6); G.quadraticCurveTo(-26,-22,-14,-30); G.lineTo(-30,-32); G.quadraticCurveTo(-8,-46,-4,-70); G.quadraticCurveTo(-16,-74,-22,-66); G.quadraticCurveTo(-12,-88,6,-74); G.quadraticCurveTo(10,-48,30,-34); G.lineTo(12,-30); G.quadraticCurveTo(20,-18,12,-8); G.quadraticCurveTo(30,-12,52,-16+grab*2); G.lineTo(64,-24); G.lineTo(60,-14); G.lineTo(70,-14); G.lineTo(60,-7); G.lineTo(66,0); G.lineTo(52,-4); G.quadraticCurveTo(30,6,10,8); G.quadraticCurveTo(-10,34,-58,36); G.closePath(); }); fxGlow('#8a3cff',0,-20,70,60,.5); G.save(); G.translate(-2,3); body(SHADEC[0]); G.restore(); body(SHADEC[1]); paint1('#ffffff',oval(8,-21,3.4,2)); paint1(SHADEC[2],crescentAt(2,-62,7)); }); }
const crescentAt=(x,y,r)=>()=>{ G.arc(x,y,r,.6,TAU-.6); G.arc(x+r*.42,y,r*.68,TAU-.95,.95,true); G.closePath(); };
function blowFx(id,e){ const c=e&&!e.gone?onto(e,bossMid):{x:g.p.x,y:g.p.y-50}; sfx('shade'); eff(.5,(k,a)=>{ alpha(1-k,()=>{ for(let i=0;i<3;i++)line1(()=>G.arc(c.x,c.y,40+70*eo(k)+i*13,i*2+k*4,i*2+k*4+1.9),9*(1-k)+1,SHADEC[1+i%2]); at(c.x,c.y-96-30*k,()=>icon('s_'+id,58*pop(Math.min(1,k*5)))); }); }); g.words.push({x:c.x,y:c.y-150,s:'ENCORE',c:'#d7b0ff',z:34,age:0}); }
function thiefFx(x0,y0,x1,y1){ for(let i=0;i<7;i++)eff(.42+.05*i,(k)=>{ const q=ease3(k),h=-90*Math.sin(q*Math.PI)*(1+i%3*.3); at(x0+(x1-x0)*q,y0+(y1-y0)*q+h,()=>{ paint1(SHADEC[0],oval(0,0,10,10)); paint1(SHADEC[1+i%2],star4(0,0,11,k*9+i,.35)); }); }); }
// The coin spins up over her hat, turns and shows the moon (good) or a blank side
function coinFx(won){ const p=g.p; g.coin={t:0,won}; }
function drawCoin(t){ const c=g.coin; if(!c)return; c.t+=clamp(t-(c.last??t),0,.05); c.last=t; const p=g.p,q=Math.min(1,c.t/.55),end=c.t-.55; if(c.t>1.35){ g.coin=null; return; } const y=p.y-150-90*Math.sin(q*Math.PI)-(end>0?0:0),turnK=end>0?1:Math.abs(Math.cos(c.t*26)); alpha(end>.5?1-(end-.5)/.3:1,()=>at(p.x+p.face*18,y,()=>{ if(end>0&&c.won){ fxGlow('#ffd23f',0,0,40,40,.7); for(let i=0;i<8;i++){ const a=i*TAU/8,r=22+34*Math.min(1,end*3); paint1('#ffe9a0',star4(Math.cos(a)*r,Math.sin(a)*r,7*(1-Math.min(1,end*1.6)),a,.3)); } } const r=17*(end>0?pop(Math.min(1,end*7+.4)):1); G.scale(Math.max(.12,turnK),1); shape(end>0&&!c.won?'#8b859c':'#ffc12e',oval(0,0,r),4); paint1(end>0&&!c.won?'#5d566c':'#fff0b8',end>0&&c.won||end<=0?crescentAt(0,0,r*.55):oval(0,0,r*.4)); })); }
