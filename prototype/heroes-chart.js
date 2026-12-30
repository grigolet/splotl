// Rhea, Storm Cartographer (round 36). Her hits set pins at the places she shot from; a pin takes the colour of a mark. Sunstroke fires one ray from her and one from each pin.
// g.pins: {x, y, k: the mark or null for gold, t, max, born}
const pinLife=()=>N.ray.dur+(knows('rhea',1)?N.ray.long:0), pinGap=()=>N.ray.gap*(g.noon&&knows('rhea',3)?N.noon.near:1);
function pinHere(){ const p=g.p,x=p.x,y=p.y-gunH(p),near_=g.pins.find(q=>dist(q.x,q.y,x,y)<pinGap()),used=g.pins.filter(q=>q!==near_).map(q=>q.k),on=PREP.filter(k=>g.mk[k]),k=on.find(q=>!used.includes(q))||on[0]||null;
  if(near_){ near_.t=near_.max; if(k&&(!near_.k||used.includes(near_.k)&&!used.includes(k))){ near_.k=k; near_.born=g.t; } return; }
  const q={x,y,k,t:pinLife(),max:pinLife(),born:g.t}; g.pins.push(q); if(g.pins.length>N.ray.max)g.pins.shift(); hook('pin',q); if(!sim){ sfx('pin'); burst(x,y,pinCol(k),6,220); }
  if(g.noon&&someone())delayed(.12,()=>{ const T=new Map(),S=kit(mate('rhea')||me()); pinRay(q,S,T); for(const[e,n]of T)if(!e.gone)onto(e,()=>{ const c=bossMid(); addMark('burst','rhea',c.x,c.y,n,S); }); }); }
// One ray from (x,y) along a, through every enemy. T counts how many rays touched each of them
function castRay(x,y,a,k,S,T,pow){ const cx=Math.cos(a),sy=Math.sin(a),R=N.ray, hit=q=>{ const d=(q.x-x)*cx+(q.y-y)*sy; return d>-q.r&&d<R.l&&Math.abs((q.y-y)*cx-(q.x-x)*sy)<q.r+R.w; };
  for(const e of g.mobs.slice())if(!e.gone&&!shut(e)&&(parts(e).some(hit)||e.mk.crystal&&onto(e,()=>{ const[u,v]=crystal(); return hit({x:u,y:v,r:CR}); })))onto(e,()=>{ const c=bossMid(),W=g.mk.wound,o={S,dmg:k==='haunt'?[['shred',1]]:undefined}, one=(p,dy)=>{ if(!e.gone)damage(p,c.x,c.y-30-dy,'help',null,'rhea',o); };
    if(k==='crystal'){ one(R.facet,0); one(R.facet,26); } else one((pow||R.pow)+(k==='wound'&&W?R.wound*Math.min(R.wounds,W.n):0),0); T.set(e,(T.get(e)||0)+1); burst(c.x,c.y,pinCol(k),9,420); }); }
function pinRay(q,S,T){ if(!someone())return; const c=bossMid(),a=Math.atan2(c.y-q.y,c.x-q.x); castRay(q.x,q.y,a,q.k,S,T); if(!sim){ colourRay(q.x,q.y,a,q.k); sfx('sunray',1); } }
function sunstroke(){ const p=g.p,S=kit(me()),T=new Map(),L=g.pins.slice(),y=p.y-gunH(p),more=knows('rhea',1)?N.ray.more:0; if(!sim)rayFx(p.x,y,p.aim); shake(6); castRay(p.x,y,p.aim,null,S,T); g.pins=[];
  const end=()=>{ for(const[e,n]of T)if(!e.gone)onto(e,()=>forceBurst('rhea',n*N.ray.burst+more,S)); };
  if(!L.length)return end(); L.forEach((q,i)=>delayed(.07*(i+1),()=>{ pinRay(q,S,T); shake(3); }));
  const all=new Set(L.map(q=>q.k).filter(Boolean)).size>=3, t=.07*(L.length+1); if(all)delayed(t+.12,()=>{ if(!someone())return; const c=bossMid(); castRay(c.x,c.y-600,Math.PI/2,null,S,T,N.ray.sky); hook('threepins'); if(!sim){ skyRay(c.x,c.y); sfx('slam'); shake(14); hitstop=.06; } }); delayed(t+(all?.2:.02),end); }
function stepPins(dt){ if(!g.pins.length)return; const m=mate('rhea'); if(!m||m.dead){ g.pins=[]; return; } for(const q of g.pins)q.t-=dt; if(g.pins.some(q=>q.t<=0))g.pins=g.pins.filter(q=>q.t>0); }

/* ---------- drawing ---------- */
const PINC={wound:'#35d0e8',haunt:'#b56bff',crystal:'#ff86e2'}, pinCol=k=>PINC[k]||'#ffc12e';
const FX36={}; [['hawkup','hawkdown','hawkgrip','hawkdive'],['pin','moon0','moon1','moon2'],['wave36','bowl36','lotus36','ribbon36']].forEach((r,j)=>r.forEach((n,i)=>FX36[n]=[i*512,j*512,i*512+512,j*512+512]));
// One piece of the sheet of round 36, centred, so many units wide
const fx36=(n,w)=>{ const b=FX36[n]; if(ART.ready)part('fx36',b,(b[0]+b[2])/2,(b[1]+b[3])/2,w/460); };
function colourRay(x,y,a,k){ const c=pinCol(k); eff(.42,(q)=>{ const w=(q<.16?q/.16:(1-(q-.16)/.84)**1.5)*26; if(w<.6)return; at(x,y,()=>{ G.globalAlpha*=.5; paint1(c,()=>G.rect(0,-w*1.5,N.ray.l,w*3)); G.globalAlpha*=2; paint1(c,()=>G.rect(0,-w*.8,N.ray.l,w*1.6)); paint1('#ffffff',()=>G.rect(0,-w*.34,N.ray.l,w*.68)); paint1('#ffffff',star4(0,0,w*2.4,q*5,.24)); },a); }); }
function skyRay(x,y){ eff(.6,(q)=>{ const w=(1-q)**1.6*70; for(const[z,c]of[[1,'#ff86e2'],[.72,'#b56bff'],[.46,'#35d0e8'],[.2,'#ffffff']])alpha(z===1?.6:.95,()=>paint1(c,()=>G.rect(x-w*z,-SKY-80,w*z*2,y+SKY+80))); at(x,y,()=>paint1('#ffffff',star4(0,0,170*(1-q),q*2,.16))); fxWave(x,FLOOR+3,60+220*eo(q),14+40*eo(q),'#ffe08a',q,8*(1-q)+.5); }); }
function drawPins(t){ if(!g.pins.length)return; const L=g.pins; if(L.length>1)alpha(.5,()=>{ for(let i=0;i<L.length;i++){ const a=L[i],b=L[(i+1)%L.length]; if(L.length===2&&i)break; G.save(); G.setLineDash([9,8]); G.lineDashOffset=-t*20; line1(()=>{ G.moveTo(a.x,a.y); G.lineTo(b.x,b.y); },4,INK); line1(()=>{ G.moveTo(a.x,a.y); G.lineTo(b.x,b.y); },2,'#ffe08a'); G.restore(); } });
  for(const q of L){ const k=pop(Math.min(1,(g.t-q.born)*5)),o=q.t<2?.55+.45*Math.sin(t*12):1; alpha(o,()=>at(q.x,q.y+(still?0:Math.sin(t*3+q.x)*3),()=>{ fxGlow(pinCol(q.k),0,0,30,30,.7); if(q.k){ paint1(INK,oval(0,0,19)); paint1(pinCol(q.k),oval(0,0,16)); } fx36('pin',44); if(q.k)at(0,0,()=>icon(q.k,20)); },Math.sin(t*1.5+q.y)*.12,k,k)); } }
