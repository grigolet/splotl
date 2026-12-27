// Entrances, cast poses, skills and ultimates, drawn. The rules are in skills.js and never look at this.
// Layers: sky = behind the platforms, far = behind the boss, back = behind the hero, front = over the hero. Enemy shots are always drawn on top of all of it.
// g.vis holds what only the eye needs. updateSkillFx moves it on, and simulate() never calls that.
const IN=.6, OUT=.32, eo=k=>1-(1-k)**3, pop=k=>1+2.4*(k-1)**3+1.4*(k-1)**2, ramp=(t,a,b)=>clamp((t-a)/(b-a),0,1), turn=t=>still?0:t;
const vis=()=>g.vis||(g.vis={in:null,out:null,cast:null,safe:0,dash:0,seal:0,near:0,break:null,veil:0,gone:null,clock:0,spin:0,foot:0,ember:0});
// The sheet: [box, anchor x,y]
const SX={ ring:[[55,50,485,483],271,268], blade:[[665,24,875,502],770,487], sword:[[1130,0,1430,524],1281,513], crown:[[1546,58,2034,452],1792,440],
  moon:[[18,522,510,1021],266,777], crescent:[[571,577,980,987],775,780], veil:[[1075,523,1483,820],1280,819], splash:[[1541,577,2043,985],1792,968],
  clock:[[17,1031,507,1526],264,1280], hand:[[710,1038,823,1498],769,1375], eye:[[1047,1046,1510,1488],1280,1273], smoke:[[1558,1050,2029,1513],1792,1282],
  banner:[[87,1551,426,2043],263,1584], impact:[[513,1577,1026,1963],768,1961], glass:[[1131,1546,1426,2043],1278,1795], cloud:[[1536,1756,2048,1931],1792,1757] };
// Drawn by code in plain shapes: a crescent with a star hanging in it, and a spiral of violet smoke
const GEO={ crescent(){ shape('#6b8aa8',()=>{G.arc(0,0,200,.75,TAU-.75);G.arc(78,0,142,TAU-1.27,1.27,true);G.closePath()},16); paint1('#cfe0ff',()=>{G.arc(0,0,186,.86,TAU-.86);G.arc(62,0,150,TAU-1.23,1.23,true);G.closePath()}); paint1('#ffffff',()=>{G.arc(0,0,186,1.5,TAU-.95);G.arc(22,8,176,TAU-1.05,1.6,true);G.closePath()}); shape('#ffffff',star4(96,0,58,0,.3),10); },
  smoke(){
    fxGlow('#582783',0,0,234,225,.46);
    for(let i=0;i<6;i++){
      const a=i*1.04,r=86+i*24;
      fxArc(0,0,r,r,a,1.8,53-i*4,i%2?'#632d91cb':'#9541b8c2');
      fxArc(0,0,r,r,a+.2,1.14,12,'#e1adff');
      fxGlow('#b661df',Math.cos(a)*r,Math.sin(a)*r,48,48,.65);
    }
  }
};
const sx=(n,s)=>{ if(GEO[n]){ G.save(); G.scale(s,s); GEO[n](); G.restore(); return; } const q=SX[n]; if(ART.ready)part('skillfx',q[0],q[1],q[2],s); };
const alpha=(a,fn)=>{ const o=G.globalAlpha; G.globalAlpha=o*clamp(a,0,1); fn(); G.globalAlpha=o; };
const flat=(n,x,y,s,a,sq=.27)=>at(x,y,()=>at(0,0,()=>sx(n,s),a),0,1,sq); // a turning sigil lying on the ground
// A vertical shaft, including the healing light along a stage.
function beam(x,y0,y1,w,c){
  if(w<=0||y1<=y0)return;
  G.save(); G.translate(x,y0); G.rotate(Math.PI/2);
  G.drawImage(fxBand(c),0,-w*1.6,y1-y0,w*3.2);
  fxDash(y1-y0,0,0,0,w*.5,c); G.restore();
  fxPool(x,y1,w*1.34,c);
}

/* ---------- state for the eye only ---------- */
// Called just before the hero changes
function enterFx(i){ const v=vis(),p=g.p,m=me(); v.out={t:0,id:m.id,x:p.x,y:p.y,s:{...p,hero:m.id,weapon:lookOf(g.w),dash:false,cast:castNow(),plant:v.plant,flat:1,mood:m.dead?'ko':0,mv:v.mv&&m.dead?{...v.mv,puffs:[]}:0}}; v.in={t:0,id:g.team[i].id,x:p.x,y:p.y,f:p.face}; v.cast=null; v.safe=.35; }
function castFx(kind){ const v=vis(); castBegin(kind,me().id); v.safe=kind==='ult'?1:0; }
function verdictFx(x,y){ vis().break={t:0,x,y}; burst(x,y,'#ffc12e',16,520); }
function veilFx(hit){ const p=g.p; Object.assign(vis(),{gone:{t:0,hit,x:p.x,y:p.y},veil:0}); }
function updateSkillFx(dt){ punchStep(dt); winStep(dt); const v=vis(),p=g.p,to=(k,on,up,down)=>{ v[k]=clamp(v[k]+(on?up:-down)*dt,0,1); };
  for(const[k,end]of[['lance',.4],['in',IN],['out',OUT],['break',.5],['gone',.5],['ray',RAYT],['glass',GLASST],['mend',MENDT]])if(v[k]&&(v[k].t+=dt)>end)v[k]=null; if(v.cast&&((v.cast.t+=dt)>v.cast.max+.25||v.cast.id!==me().id))v.cast=null;
  v.safe=Math.max(0,v.safe-dt); castStep(dt); moveStep(dt); to('dash',p.dash>0,26,8); const armed=g.verdict>0&&since('verdict')<1.1, marks=g.mk.wound||g.mk.haunt||g.mk.crystal;
  v.armed=armed;
  to('seal',armed,3.6,4); to('near',armed&&marks,5,3); to('veil',g.shield>0,4.5,9); to('clock',g.dream>0,2.4,3.2); to('foot',g.verdict>0||g.moon>0||g.full>0,4,4);
  v.spin+=dt*(g.dream>0?.55+13*(1-v.clock)**2:-9);
  if((v.ember-=dt)<=0&&!still&&!g.outro&&!g.win){ v.ember=.07; const q=g.sword;
    if(q&&q.t>.95)bit(q.x+rnd(60,-60),bossMid().y+60-rnd(330)*ramp(q.t,.95,1.25),rnd(60,-60),-rnd(160),'#ffc12e',rnd(7,4),.6);
    if(g.p.ko<=0&&me().id==='ilvara'&&g.verdict>0)bit(p.x+rnd(26,-26),p.y-4,rnd(20,-20),-rnd(150,60),Math.random()<.5?'#ffc12e':'#e8333c',rnd(6,4),.5); } }
/* ---------- the hero, coming and going ---------- */
// A flat one-colour copy of the hero, for afterimages
function silhouette(s,t,c,cv){ const z=px?1/px:scale,o=G; cv=cv||document.createElement('canvas'); const w=Math.ceil(260*z),h=Math.ceil(230*z); if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;} s={...s,flat:1}; G=cv.getContext('2d'); G.setTransform(1,0,0,1,0,0); G.clearRect(0,0,w,h); G.setTransform(1.12*z,0,0,1.12*z,130*z,190*z); drawHero(s,t); G.setTransform(1,0,0,1,0,0); G.globalCompositeOperation='source-atop'; G.fillStyle=c; G.fillRect(0,0,w,h); G.globalCompositeOperation='source-over'; G=o; return cv; }
const PALE={ilvara:'#ffd08a',nyra:'#cfe0ff',lumi:'#c9a8ff',rhea:'#fff0b8',oren:'#dff4ff',tali:'#d2ffe6'}, DEEP={ilvara:'#d8323c',nyra:'#6b8aa8',lumi:'#8d4dbf',rhea:'#e79a2b',oren:'#8a4f96',tali:'#2f9e78'}; let glowCv=null;
// She leaves in strips: Ilvara is cut apart, Nyra rises like mist, Lumi drifts off in waves
function drawLeaving(t){ const q=vis().out; if(!q||!ART.ready)return; const k=q.t/OUT; if(!q.im)q.im=silhouette(q.s,t,DEEP[q.id]); const n=10,h=q.im.height/n,z=q.im.width/260;
  alpha((1-k)*1.3,()=>{ if(still){ G.drawImage(q.im,q.x-130,q.y-190,260,230); return; } for(let i=0;i<n;i++){ const e=k*k, dx=q.id==='ilvara'?(i%2?1:-1)*e*90:q.id==='lumi'?Math.sin(i*1.1+k*7)*e*60:Math.sin(i*2.3)*e*16, dy=q.id==='nyra'?-e*(30+(n-i)*13):0, s=1-k*.85; G.drawImage(q.im,0,i*h,q.im.width,h,q.x-130+dx,q.y-190+i*h/z+dy+h/z*(1-s)/2,260,h/z*s); } }); }
function drawArrivalBack(t){ const q=vis().in; if(!q||still)return; starterInBack(q,q.t/IN); const k=q.t/IN, o=Math.min(1,k/.22,(1-k)/.5), x=q.x, y=q.y;
  if(q.id==='ilvara'){ const w=eo(o); // a rift between two unrolling banners
    for(const d of[-1,1])at(x+d*(30+34*eo(Math.min(1,k*2.4))),y-172,()=>sx('banner',.27),d*.03,1,Math.max(.02,w));
    for(const[c,a,b]of[['#1c1420',38,150],['#ffc12e',34,143],['#b82b49',26,128],['#fff0b8',11,100]])paint1(c,()=>{G.moveTo(x,y-72-b);G.lineTo(x+a*w,y-72);G.lineTo(x,y-72+Math.min(b*.62,74));G.lineTo(x-a*w,y-72);G.closePath()}); }
  if(q.id==='nyra'){ const e=eo(Math.min(1,k*3)); at(x,y-88,()=>sx('crescent',.42*(.5+.5*e)),-.5+e*.5,o,o); }
  if(q.id==='lumi'){ const e=eo(Math.min(1,k*1.6)); for(const i of[0,1])at(x,y-62,()=>sx('smoke',.4*(.35+.75*e)),i*Math.PI+k*4.4,o,o); } }
function drawArrivalFront(t){ const q=vis().in; if(!q||still)return; starterInFront(q,q.t/IN); const k=q.t/IN,x=q.x,y=q.y;
  if(q.id==='ilvara'&&k<.5){ const e=k*2; for(const d of[-1,1])paint1('#ffc12e',()=>{G.moveTo(x,y+4);G.lineTo(x+d*130*eo(e),y-1);G.lineTo(x,y-11*(1-e));G.closePath()}); }
  if(q.id==='nyra'&&k>.22){ const e=ramp(k,.22,1); at(x,y+6,()=>sx('splash',.2+.24*eo(e)),0,1,e<.55?1:Math.max(.02,(1-e)/.45)); }
  if(q.id==='lumi'&&k<.62)for(let i=0;i<7;i++){ const a=i*TAU/7+k*3,d=20+82*eo(k); shape(i%2?'#ffe75c':'#9fd162',star4(x+Math.cos(a)*d,y-60+Math.sin(a)*d*.85,24*(1-k*.9),a,.36),1.8); } }
function drawFighter(p,t){ if(g.stage&&g.stage.intro&&g.stage.intro.t<8.3)return; if(g.win&&drawWin(p,t)||drawDaze(p,t))return; const v=vis(),q=v.in,id=me().id,s={...p,hero:id,aim:p.aim,look:Math.sin(p.aim),weapon:lookOf(g.w),dash:p.dash>0,dk:v.dash,cast:castNow(),plant:v.plant,shoot:v.shoot,sway:v.sway,mood:p.ko>0?'ko':0,mv:v.mv,come:q&&!still?q.t:9}; { const c=v.cast,A=c&&TOWARD[c.id]&&TOWARD[c.id][c.kind]; if(A&&c.t<A[1]&&(v.shoot<.3||c.t<.3)){ s.face=c.face; if(c.id==='rhea'&&c.kind==='skill')s.aim=c.aim; } } drawPuffs(); if(p.inv>0&&p.ko<=0&&v.safe<=0&&!(v.mv&&v.mv.hit)&&(t*16|0)%2)return;
  let x=p.x,y=p.y,r=0,z=1.12,w=1.12,k=1; if(q&&!still){ k=Math.min(1,q.t/.26); const e=eo(k); // only the picture is late: she already moves and fires from her real place
    if(q.id==='ilvara'){ x-=q.f*46*(1-e); w*=.35+.65*e; } if(q.id==='nyra')y-=62*(1-k)*(1-k*.4); if(STARTERS.includes(q.id))y-=24*(1-k)*(1-k); if(q.id==='lumi'){ z*=.25+.75*pop(k); w=z; r=q.f*-2.6*(1-e); y-=40*(1-e); } }
  if(p.ko<=0&&g.fxlist&&g.fxlist.length)at(p.x,p.y,()=>heroAura(g.fxlist,t)); if(s.cast&&!s.mood)castGhosts(s,t,s.cast);
  const ghost=p.ghost>0&&p.ko<=0; at(x,y-(r?50:0),()=>{ if(r)G.translate(0,50/1.12); alpha(ghost?.55:1,()=>{ if(p.power>0)fxGlow('#ffd23f',0,-40,65+Math.sin(turn(t*20))*4,79,.72*combatLight()); drawHero(s,t); }); if(k<.75&&ART.ready){ glowCv=silhouette(s,t,PALE[id],glowCv); alpha((.75-k)*2.6,()=>G.drawImage(glowCv,-130/1.12,-190/1.12,260/1.12,230/1.12)); } },r,w,z); }

/* ---------- casting: what opens at her feet ---------- */
function drawCastBack(t){ const c=vis().cast,p=g.p; if(!c)return; const T=c.max+.25,k=c.t/T,o=Math.min(1,k*6,(1-k)*3),e=eo(Math.min(1,k*2.2)),big=c.kind==='ult'&&c.id!=='lumi'?1.35:1,up=castLift(); starterCast(c,o,e,big,t);
  if(c.id==='ilvara'){ fxPool(p.x,p.y+3,84*e*big,'#ffc12e',o); fxWave(p.x,p.y+3,85*e*big,21*e*big,'#ffc12e',turn(c.t*3),5*o); for(let i=0;i<5;i++){ const a=(i-2)*.42; alpha(o,()=>at(p.x,p.y-46,()=>{ fxDash(0,-46-26*e*big,0,-96-54*e*big,13*o,'#c25524'); fxDash(-2,-49-26*e*big,0,-96-54*e*big,7*o,'#ffe19a'); },a)); } }
  if(c.id==='nyra'&&c.kind==='ult')at(p.x,p.y-66-castLift(),()=>sx('crescent',.44*e*big),turn(-.9+e*.9),o,o);
  if(c.id==='lumi'){ at(p.x,p.y-60-up,()=>sx('smoke',.36*e*big),turn(k*3.4),o,o); at(p.x,p.y-60-up,()=>sx('smoke',.36*e*big),Math.PI+turn(k*3.4),o,o); if(c.kind==='skill')at(p.x-p.face*4,p.y-164-10*e,()=>sx('glass',.14),turn(Math.PI*eo(ramp(k,.15,.7))),o,o); } }
// While a boost lasts, its sign lies under whoever fights
function drawFootSign(t){ const v=vis(),p=g.p,f=v.foot; if(f<=0||p.ko>0||g.fxlist)return; const mine=me().id==='ilvara'&&g.verdict>0;
  const r=(mine?61:49)*f,c=mine?'#ffbf35':g.full>0?'#fff0b8':'#cfe0ff';
  fxPool(p.x,p.y+4,r,c,f);
  fxWave(p.x,p.y+4,r,r*.23,c,turn(t*1.5),4*f);
}

const since=k=>(g.mx[k]||LAST[k])-g[k]; // seconds since this effect began
/* ---------- Ilvara: Crown's Verdict and Final Decree ---------- */
const SPOKES=[[-.16,1],[Math.PI+.16,1],[-Math.PI/2,1.32]]; // where the three blades wait, and how far out
// The seal: three gilded arcs, inside them three crimson ones that turn the other way, a ruby in every gap
function sealArcs(R,a,only=-1,z=1){
  if(only<0)fxRim(0,0,R,R,'#ff9944',.47);
  for(let i=0;i<3;i++){
    if(only>=0&&i!==only)continue;
    const b=a+i*TAU/3,c=-a*1.4+i*TAU/3,r=R-15;
    fxArc(0,2,R,R,b+.1,1.88,10*z,'#762439');
    fxArc(0,0,R,R,b+.1,1.88,7*z,'#ffc12e');
    fxArc(0,0,R,R,b+.15,1.35,3.8*z,'#fff6c1');
    fxArc(0,0,r,r,c+.13,1.48,6*z,'#ac1635');
    fxArc(0,0,r,r,c+.24,.96,2.7*z,'#ff7552');
    const x=Math.cos(b)*R,y=Math.sin(b)*R;
    fxGlow('#ffb133',x,y,28,28,.76);
    shape('#ffc12e',gem(x,y,13*z,b),2); paint1('#d8323c',gem(x,y,7*z,b));
    paint1('#fff6de',star4(x-3,y-3,5*z,b,.42));
  }
}
const RSEAL=168;
function drawSealFar(t){ if(g.b.id==='none')return; const v=vis(),m=bossMid(); if(v.seal>0){ const e=pop(v.seal); alpha(v.seal*2,()=>at(m.x,m.y-14,()=>sealArcs(RSEAL*(1.6-.6*e)-8*eo(v.near),turn(t*.5)-(1-e)*3))); }
  if(v.break&&!still){ const k=v.break.t/.5; for(let i=0;i<3;i++){ const a=(i+.5)*TAU/3+1; at(v.break.x+Math.cos(a)*170*eo(k),v.break.y-14+Math.sin(a)*130*eo(k)+k*k*90,()=>sealArcs(RSEAL-8,1,i,1.2),(i%2?1:-1)*k*.8,1-k*.8); } } }
function drawSealFront(t){ if(g.b.id==='none')return; const v=vis(),m=bossMid(),b=v.break, k=b?b.t/.5:0, crown=(x,y,z=1)=>at(x,y,()=>sx('crown',.16*z),0,1,z);
  if(v.seal>0||(b&&k<.3)){ const e=b?1:pop(v.seal), hit=b?eo(k/.3):0, n=eo(v.near), d=b?100*(1-hit)+10:(196-62*n+(n>0?Math.sin(turn(t*9))*6*n:0))*(1.7-.7*e), c=b||m; alpha(b?1:v.seal*2,()=>{ for(const[a,l]of SPOKES)at(c.x+Math.cos(a)*d*l,c.y-14+Math.sin(a)*d*l,()=>sx('blade',.28),a+Math.PI/2); if(!b)crown(m.x,c.y-14-d*SPOKES[2][1]-137); }); } // the crown rides on the upper blade
  if(b){ const z=1-k; at(b.x,b.y,()=>{ paint1('#ffc12e',star4(0,0,230*z,.4,.1)); paint1('#fff0b8',star4(0,0,150*z,.4+TAU/8,.12)); }); if(k>.3){ const q=(k-.3)/.7; for(const d of[-1,1])at(b.x+d*46*eo(q),b.y-190-50*eo(q)+q*q*70,()=>{ G.save(); G.beginPath(); G.rect(d<0?-60:0,-80,60,100); G.clip(); sx('crown',.2); G.restore(); },d*q*.8,1-q*.9); } } } // it breaks in two
const GATE=48; // height of the gate in the sky
function drawDecree(t){ const q=g.sword; if(!q)return; const m=bossMid(),x=q.x,T=q.t,fall=ramp(T,.32,.5),tip=T<.32?GATE+100*eo(ramp(T,.1,.32)):GATE+100+((FLOOR-m.y>200?m.y+72:FLOOR-6)-GATE-100)*fall*fall, open=eo(ramp(T,0,.16))*(1-ramp(T,.62,.85));
  if(T<.5){ alpha(.55,()=>beam(x,GATE,FLOOR,3+16*ramp(T,.05,.3)*(1-fall*.6),'#fff0b8')); fxWave(x,FLOOR+2,150*(1.25-ramp(T,0,.5)),20,'#ffc12e',T,5); }
  else { const w=1-eo(ramp(T,.5,.78)); if(w>0){ alpha(.7,()=>beam(x,-SKY-60,FLOOR,120*w,'#ffc12e')); alpha(.9,()=>beam(x,-SKY-60,FLOOR,66*w,'#fff0b8')); } }
  if(open>0)flat('ring',x,GATE,.74*open,turn(T*4),.24);
  const air=FLOOR-m.y>200; // a flying boss is struck in the air: no cracks in the ground
  if(T>.5&&!air){ const k=ramp(T,.5,.62),out=1-ramp(T,.95,1.3); for(let i=0;i<8;i++){ const d=(i-3.5)/3.5,l=Math.sign(d)*(50+Math.abs(d)*150)*eo(k),j=(i%3-1)*7; shape('#ffc12e',()=>{G.moveTo(x+l*.16,FLOOR+3);G.lineTo(x+l*.5,FLOOR+13+j+7*out);G.lineTo(x+l,FLOOR+17+j*2);G.lineTo(x+l*.55,FLOOR+11+j-6*out);G.closePath()},3.4*out+.4); } }
  const END=.6+N.decree.ticks,cut=ramp(T,END-.3,END), b=SX.sword, s=.74; if(T>.1&&cut<1){ G.save(); if(T<.5){ G.beginPath(); G.rect(x-200,GATE,400,H); G.clip(); if(fall>0)for(const d of[-1,1])alpha(.8,()=>paint1('#ffc12e',()=>{G.moveTo(x+d*62,tip-120);G.lineTo(x+d*74,tip-140-260*fall);G.lineTo(x+d*52,tip-150);G.closePath()})); }
    const y0=b[0][1]+(b[0][3]-b[0][1])*cut; if(T>1){ const z=q.beat||0; G.globalAlpha*=.62+.38*z; if(z>0){ const e=1-z; fxWave(x,FLOOR+3,N.decree.r*(.25+.75*eo(e)),26*(.25+.75*eo(e)),'#ffc12e',e,8*z+.5); beam(x,tip-300,FLOOR,34*z,'#fff0b8'); } else fxPool(x,FLOOR+3,N.decree.r*.25,'#ffc12e'); }
    at(x,tip,()=>{ if(ART.ready)part('skillfx',[b[0][0],y0,b[0][2],b[0][3]],b[1],b[2],s); if(cut)paint1('#fff0b8',star4(0,(y0-b[2])*s,58*(1-cut),turn(t*3),.14)); }); G.restore(); }
  if(T>=.5&&T<.98){ const k=ramp(T,.5,.98); at(x,air?m.y+86:FLOOR+6,()=>sx('impact',.5+.42*eo(Math.min(1,k*3))),0,1,k<.4?1:Math.max(.02,(1-k)/.6)); } }

/* ---------- Nyra: Moon Veil and Full Moon ---------- */
const VH=80, veilAt=()=>({x:g.p.x,y:g.p.y+16});
function crescents(t,front){
  const k=vis().veil; if(k<=0)return;
  const {x,y}=veilAt(),T=turn(t);
  if(!front){ fxRim(x,y-VH,54*k,72*k,'#a4d6ff',.82); fxPool(x,g.p.y+3,52*k,'#a4d6ff'); }
  for(let i=0;i<3;i++){
    const a=T*2.1+i*TAU/3,s=Math.sin(a);
    if((s>0)===front)at(x+Math.cos(a)*86*k,y-72+s*29,()=>{
      fxGlow('#94baff',0,0,25,25,.75); moon(12*(1+s*.2),i?'#cfe0ff':'#ffffff');
    },T*1.6+i,k);
  }
}
function drawVeil(t){
  const v=vis(),k=v.veil,{x,y}=veilAt();
  if(k>0){
    const last=g.shield<.7&&!still?.8+.2*Math.cos(t*26):1;
    alpha(last,()=>fxShellLight(x,y-VH,pop(k),t,true));
  }
  const q=v.gone; if(q){ const e=q.t/.5,X=q.x,Y=q.y-62; if(q.hit&&e<.3)alpha(1-e*2.4,()=>paint1('#ffffff',oval(X,Y,78*(1+e),92*(1+e))));
    if(q.hit&&e<.8)at(X,Y,()=>paint1('#ffffff',star4(0,0,190*(1-e*1.25),.4,.09))); const n=q.hit?14:8; for(let i=0;i<n;i++){ const a=i*TAU/n+.2,d=(48+(q.hit?150:46)*eo(e)),z=(q.hit?1.25:.8)*(1-e*.85); at(X+Math.cos(a)*d,Y+Math.sin(a)*d*1.05+e*e*70,()=>shape(['#cfe0ff','#8c8ee4','#ffffff','#d2ccdb'][i%4],()=>{G.moveTo(0,-20);G.lineTo(11,-3);G.lineTo(4,17);G.lineTo(-9,6);G.closePath()},2.6),a+turn(e*(i%2?5:-5)),z); } } }
const moonPos=k=>({x:cam+vw*.61,y:400-eo(k)*245});
function drawMoonFar(t){ const f=g.full; if(f<=0)return; const T=since('full'),k=still?1:Math.min(1,T/.7),o=Math.min(1,T*5,f*2.5),{x,y}=moonPos(k); alpha(o,()=>{ fxGlow('#aecfe0',x,y,218+Math.sin(turn(t*1.7))*5,215,.88); at(x,y,()=>sx('moon',.56)); }); }
function drawMoonLight(t){ const f=g.full,p=g.p; if(f<=0||p.ko>0)return; const T=since('full'),k=ramp(T,.3,.65),{x,y}=moonPos(1),o=(T<2?1:Math.max(.35,1-(T-2)*1.3))*Math.min(1,f*2); if(k<=0)return; // one shaft from the moon to whoever fights
  const dx=(p.x-x)*k,dy=(p.y+6-y)*k,len=Math.hypot(dx,dy);
  alpha(o*k*.54,()=>at(x,y,()=>{ G.drawImage(fxBand('#cfe0ff'),0,-106,len,212); fxDash(len,0,0,0,52,'#fff0b8'); },Math.atan2(dy,dx)));
  fxPool(x+dx,y+dy,76,'#cfe0ff',o*k);
}
function drawMoonFront(t){ const T=since('full'),p=g.p; if(g.full<=0||p.ko>0)return; if(T>1.18&&T<1.8){ const e=ramp(T,1.18,1.8); at(p.x,p.y+8,()=>sx('splash',.26+.26*eo(e)),0,1,e<.5?1:Math.max(.02,(1-e)*2)); }
  if(T<2.4&&!still)for(let i=0;i<6;i++){ const q=(t*.9+i/6)%1; if(T>.6)alpha((1-q)*2,()=>shape(i%2?'#fff0b8':'#ffffff',star4(p.x+Math.sin(i*2.4)*44,p.y-q*140,11*(1-q*.5),0,.3),2)); } }

/* ---------- Lumi: Dream Hour and Endless Night ---------- */
function drawClockFar(t){ if(g.b.id==='none')return; const v=vis(),k=v.clock; if(k<=0)return; const m=bossMid(),up=g.dream>0,e=pop(k),z=up?.35+.65*e:1.25-.25*k; alpha(Math.min(1,k*1.6),()=>at(m.x,m.y-16,()=>{ fxGlow('#321954',0,0,246,246,.84); fxRim(0,0,188,188,'#b773ff',.7);
    alpha(.82,()=>sx('clock',.84));
    for(let i=0;i<3;i++){
      const a=turn(-v.spin*.52)+i*TAU/3;
      fxArc(0,0,205,205,a,1.62,5.6,'#ffe7ac');
      paint1('#fff6d8',star4(205*Math.cos(a),205*Math.sin(a),10,a,.28));
    } at(0,0,()=>sx('hand',.56),v.spin); at(0,0,()=>sx('hand',.44),v.spin/12+2.1); },turn(-t*.06),z)); }
// What is slowed leaves pale copies of itself where it just was
function drawEchoes(t){ const o=Math.max(vis().clock*(g.dream>0?1:0),0); if(o<=0||g.sleep>0)return; for(const f of g.foes)for(const i of[3,2,1]){ const s=i*.1; if(f.age>s*.4)alpha(o*(.62-i*.14),()=>at(f.x-f.vx*s,f.y-f.vy*s+.5*(f.g||0)*s*s,()=>drawFoe(f,t-i*.1),0,(f.k==='wave'?Math.sign(f.vx):1)*(1-i*.1),1-i*.1)); } }
const lens=(x,y,w,h,d=h)=>{G.moveTo(x-w,y);G.quadraticCurveTo(x,y-h*2,x+w,y);G.quadraticCurveTo(x,y+d*2,x-w,y);G.closePath();};
// 0 = day, 1 = the great eyelid over the scene is shut
const nightK=()=>g.sleep>0?Math.min(1,(LAST.sleep-g.sleep)/.86,g.sleep/.5):0;
function drawNightFar(t){ const k=nightK(); if(k<=0)return; const x=cam-60,w=vw+120,y=-SKY-60,h=H+SKY+400,e=still?1:g.sleep>.5?k**2.4:k*k*(3-2*k);
  alpha(still?.5*k:.5,()=>{ G.beginPath(); G.rect(x,y,w,h); if(e<1)lens(cam+vw/2,230,vw*.78,430*(1-e)); G.fillStyle='#2f2358'; G.fill('evenodd'); });
  if(e<1&&!still){
    const X=cam+vw/2,W=vw*.78,H=430*(1-e);
    for(let d=-1;d<=1;d+=2){
      const U=230+2*d*H;
      paint1('#3118579c',()=>{ G.moveTo(X-W,230); G.quadraticCurveTo(X,U,X+W,230); G.quadraticCurveTo(X,U+42*d,X-W,230); });
      paint1('#bda2f4',()=>{ G.moveTo(X-W,230); G.quadraticCurveTo(X,U,X+W,230); G.quadraticCurveTo(X,U+7*d,X-W,230); });
      fxGlow('#c9a8ff',X,230+d*H,vw*.28,24,.44);
    }
  }
  for(let i=0;i<11;i++){ const X=(i*211+turn(t)*7)%(vw+80)+cam-40,Y=-40+(i*137)%330; paint1(i%3?'#d9ccff':'#ffe08a',star4(X,Y,(7+i%3*3)*e*(.8+.2*Math.sin(turn(t*2)+i)),0,.28)); }
  const m=bossMid(),X=m.x,Y=clamp(m.y-232,60,240),c=still?1:ramp(LAST.sleep-g.sleep,.62,.88),a=Math.min(1,k*2.5); alpha(a,()=>at(X,Y,()=>{ fxGlow('#552a80',0,0,170,114,.72); if(c>=1)sx('eye',.66*(1+.03*Math.sin(turn(t*2)))); else { // an open eye whose lid comes down
      const W=104,U=52*(1-c)+6; shape('#fff7e9',()=>lens(0,0,W,U,28),6); G.save(); G.beginPath(); lens(0,0,W,U,28); G.clip(); shape('#8d4dbf',oval(0,-4,34),5); paint1('#ffe08a',oval(0,-4,20)); paint1('#1c1420',oval(0,-4,7,17)); G.restore(); shape('#5a3a70',()=>{G.moveTo(-W-10,0);G.quadraticCurveTo(0,-128,W+10,0);G.quadraticCurveTo(0,-U*2,-W-10,0);G.closePath()},5); } })); }
function drawNightFront(t){ const k=nightK(); if(k<=0)return; const e=eo(k),n=Math.ceil(vw/300)+1; // clouds hang in from the top, and small moons rise from the sleeper
  for(let i=0;i<n;i++)at(cam+i*300+Math.sin(turn(t*.5)+i)*14,-sky-72+66*e+(i%2)*10,()=>sx('cloud',.66),0,i%2?-1:1,1);
  const m=bossMid(); if(!still)for(let i=0;i<4;i++){ const q=(t*.32+i/4)%1; alpha(Math.min(1,q*5,(1-q)*2.5)*k,()=>at(m.x+(i-1.5)*52+Math.sin(q*7+i)*16,m.y-50-q*150,()=>i%2?shape('#ffe08a',star4(0,0,15,0,.3),2.4):moon(13,'#d9ccff'),Math.sin(q*5+i)*.4)); } }

/* ---------- layers, called by view.js ---------- */
// The sky layer lies behind platforms and ground, so nothing you can stand on is ever covered
function drawSkillSky(t){
  const o=combatLight(); if(!o)return;
  alpha(o,()=>{ drawRose(t); drawMoonNight(); drawNightFar(t); drawMoonFar(t); drawClockFar(t); drawSealFar(t); });
}
function drawSkillFar(){
  const o=combatLight(); if(!o)return;
  alpha(o,()=>{ const k=Math.max(nightK()*.3,g.full>0&&g.sleep<=0?Math.min(1,(since('full'))*2,g.full*2)*.14:0); if(k>0)alpha(k,()=>paint1('#2f2358',()=>G.rect(cam-60,FLOOR-1,vw+120,H))); });
} // the quay darkens a little too
// The scene behind the fighters cools down a little. Boss, heroes and shots keep their colours.
function drawMoonNight(){ const f=g.full>0?Math.min(1,(since('full'))*2,g.full*2)*.3:0, d=vis().clock*.17, a=Math.max(f,d); if(a>0&&g.sleep<=0)alpha(a,()=>paint1(f>d?'#1f2c66':'#5a3a9a',()=>G.rect(cam-60,-SKY-60,vw+120,H+SKY+400))); }
function drawSkillBack(t){
  // The queue is drawn immediately after this layer (also in rival views).
  for(const q of g.rings)if(!q.fn&&(q.kind==='ring'||q.kind==='blast'||q.kind==='rift'))q.fn=fxRipple;
  const o=combatLight(); if(!o)return;
  alpha(o,()=>{ drawMoonLight(t); drawSealFront(t); drawArrivalBack(t); drawCastBack(t); drawFootSign(t); drawRoseFoot(t); drawHaven(t); drawLeaving(t); crescents(t,false); });
}
// Silver Conduit: a thin lance of moonlight from high above
function lanceFx(x,y){ vis().lance={t:0,x,y}; sfx('chime',2); }
function drawLance(){ const q=vis().lance; if(!q)return; const k=q.t/.4,X=q.x+150,Y=-sky-40,e=eo(Math.min(1,k*2.6)),w=1-k; const x1=X+(q.x-X)*e,y1=Y+(q.y-20-Y)*e; at(X,Y,()=>fxRay(Math.hypot(x1-X,y1-Y),10*w+.5,'#8994e4','#dff4ff',q.t),Math.atan2(y1-Y,x1-X)); if(e>=1)at(q.x,q.y-20,()=>shape('#ffffff',star4(0,0,64*w+2,k*2,.16),2.4)); }
function drawSkillFront(t){
  const o=combatLight(); if(!o)return;
  alpha(o,()=>{ drawArrivalFront(t); drawVeil(t); crescents(t,true); drawMoonFront(t); drawNightFront(t); starterFront(t); drawDecree(t); drawLance(); drawEchoes(t); });
}
