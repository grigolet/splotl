// Sir Pinchalot, the hermit crab: charges, jumps with shock waves, spits bubbles
BOSS.crab={ x:1300,y:FLOOR,mid:-115,top:-228,body:['charge','slam'],shadow:()=>110,tip:'Claws block shots. Get behind him!',
  layout:[[250,430,250,46],[760,330,240,46],[1260,430,250,46],[520,215,130,36],[1110,215,130,36]],
  aim:(b,p)=>b.y-(p.y<FLOOR-120?120:95),
  parts:b=>{ const f=b.f; return[{x:b.x-84*f,y:b.y-120,r:38,k:'weak'},{x:b.x-10*f,y:b.y-112,r:80},{x:b.x+70*f,y:b.y-60,r:52,k:'armor'}]; },
  step(b,dt,{p,sp,side}){
  if(b.state==='idle'){ b.f=side; const d=Math.abs(p.x-b.x); if(d>260){b.x+=side*110*sp*dt;b.walk+=dt*11;} if(b.t<=0){ const o=['charge','slam','bubbles'].filter(a=>a!==b.last); b.next=b.last=o[Math.random()*o.length|0]; bossState('tele',(b.next==='bubbles'?.5:.75)/sp); } }
  else if(b.state==='tele'){ if(b.next==='slam')slamSpot(b); if(b.t<=0){ bossState(b.next,b.next==='bubbles'?.9:3); if(b.next==='slam'){ b.vy=-1050; b.vx=(b.sx-b.x)/(2100/2350); } } }
  else if(b.state==='charge'){ b.x+=b.f*760*sp*dt; b.walk+=dt*34; if(!sim&&Math.random()<.4)bit(b.x-b.f*90,FLOOR,rnd(80,-80),-rnd(160),'#f7dc9a',rnd(12,5),.5); if((b.f>0&&b.x>g.hi-120)||(b.f<0&&b.x<g.lo+120)){ b.x=clamp(b.x,g.lo+120,g.hi-120); shake(12); sfx('slam'); sim||crabWall(b); b.squash=-.5; if(twice(b)){ b.f*=-1; b.next='charge'; bossState('tele',.5); } else bossState('dizzy',1.9/sp); } }
  else if(b.state==='slam'){ b.vy+=2350*dt; b.y+=b.vy*dt; b.x=clamp(b.x+b.vx*dt,g.lo+120,g.hi-120); if(b.y>=FLOOR&&b.vy>0){ b.y=FLOOR; b.x=b.sx; b.sx=null; b.squash=.6; shake(13); sfx('slam'); sim||fxImpact(b.x,125,FXP.amber,1.6); for(const d of[-1,1])foe({k:'wave',ground:1,x:b.x+d*110,y:FLOOR,vx:d*540*sp,vy:0,r:24}); if(twice(b)){ b.next='slam'; bossState('tele',.34); } else bossState('rest',.6/sp); } }
  else if(b.state==='bubbles'){ const n=7+g.rage*3, due=(.9-b.t)/.9*n|0; while(b.k<due){ b.k++; const T=rnd(1.35,.9), tx=b.k%2?lead(T,rnd(1.1,.3)):p.x+rnd(320,-320); foe({k:'bubble',x:b.x+b.f*60,y:b.y-130,vx:(tx-b.x)/T,vy:-(430+rnd(150)),g:1150,r:19}); } if(b.t<=0)bossState('idle',.6/sp); }
  else if(b.t<=0){ bossState('idle',(b.state==='dizzy'?.4:.7)/sp); } },
  angry:()=>FXP.amber, die(b){ g.foes=[]; shake(12); sfx('crumble'); return 2.2; }, over:crabOver,
  warn(b,t){ if(!hintsOn())return; if(b.next==='charge')fxWarningArea(b.f>0?b.x:g.lo,FLOOR-150,b.f>0?g.hi-b.x:b.x-g.lo,150); if(b.next==='slam'){const x=slamSpot(b); paint1('#ff3030',oval(x,FLOOR,130,16)); fxRim(x,FLOOR,130,16,'#ff9944');} },
  draw:drawCrab,
  foe(f,t){ if(f.k==='wave')return fxFront(t,f.age,FXP.sea,56); at(0,0,()=>{ for(let i=1;i<4;i++)line1(oval(-i*17,Math.sin(t*12+i)*3,f.r*(.55-i*.12)),2.4,i%2?'#dff4ff':'#5cc8f2'); },Math.atan2(f.vy,f.vx)); at(0,0,()=>part('crab',[1380,934,1826,1236],1699,1070,f.r/118),Math.atan2(f.vy,f.vx)); } };
// Sand, foam and gold: it digs in before it runs, and its landing place is marked while it is in the air
// Where his jump comes down. Chosen once, when he starts to crouch, and never changed: the mark on the ground is a promise
const slamSpot=b=>b.sx??(b.sx=clamp(clamp(lead(.6),b.x-760,b.x+760),g.lo+120,g.hi-120));
function crabOver(b,t){ if(b.gone)return; const C=FXP.amber,u=windK(b),f=b.f,T=fxT(t); if(g.rage>1)fxRage(b.x,b.y-110,110,100,C,t);
  if(b.state==='tele'){ if(b.next==='charge'){ fxShove(b.x+f*110,clamp(b.x+f*560,g.lo,g.hi),150,C,u,t); for(let i=0;i<10;i++){ const q=(T*2.6+fxr(i))%1; paint1(i%2?'#dcc79a':'#a98a5f',oval(b.x-f*(50+q*130*fxr(i*3)),FLOOR-6-Math.sin(q*3)*50*fxr(i*7),(12-q*10)*(.4+.6*u))); } fxGlint(b.x+f*96,b.y-60,90,b,C); }
    else if(b.next==='slam'){ fxTarget(slamSpot(b),130,C,u*.6,t,-60); fxTremble(b.x,b.x+130,C,u*.7,t,1); fxTremble(b.x,b.x-130,C,u*.7,t,1); fxGlint(b.x,b.y-30,110,b,C); }
    else { fxGather(b.x+f*60,b.y-130,90,FXP.sea,u,t,14); fxGlint(b.x+f*60,b.y-130,70,b,FXP.sea); } }
  if(b.state==='slam'){ const h=FLOOR-b.y,s=(-b.vy+Math.sqrt(Math.max(0,b.vy*b.vy+4700*h)))/2350; fxTarget(slamSpot(b),130,C,clamp(1-s/.9,.35,1),t,b.y); if(b.vy>0)for(let i=0;i<7;i++){ const x=b.x+(i-3)*32,l=70+150*fxr(i+(T*28|0)); paint1(i%2?C.m:C.l,poly(x-8,b.y-170,x,b.y-170-l,x+8,b.y-170)); } }
  if(b.state==='charge'){ for(let i=0;i<8;i++){ const y=b.y-14-i*20,l=80+170*fxr(i*3+(T*26|0)); paint1(i%3?C.l:'#ffffff',poly(b.x-f*70,y-5,b.x-f*(90+l),y,b.x-f*70,y+5)); } fxSparks(b.x+f*60,FLOOR-4,f>0?Math.PI+.5:-.5,1,190,16,C,t,3.6); } }
function crabWall(b){ const x=b.x+b.f*110,y=b.y-70,f=b.f; eff(.6,(k,a)=>{ const e=eo(k); if(k<.3)fxFlare(x,y,120*(1-k*3.3),FXP.amber,a); fxWave(x,y,20+40*e,40+130*e,FXP.amber.m,e,10*(1-k)); fxStones(x,y,10,420,a,31,FXP.amber); fxDust(x-f*40,FLOOR,130,k,9); }); }
function drawCrab(b,t){ if(b.state==='gone'){ if(b.t<1.3)at(Math.sin(t*70)*5*b.t,0,()=>drawCrab({...b,state:'dizzy',t:1},t)); else if(!b.boom&&!sim){ b.boom=1; shake(16); fxImpact(b.x,150,FXP.amber,1.3); } return fxDying(0,-110,125,FXP.amber,b.t,1.3); }  const dz=b.state==='dizzy',tele=b.state==='tele',q=b.squash,wk=b.walk||0,bob=Math.sin(wk*.5)*3+Math.sin(t*2.4)*1.5; G.scale(b.f*(1+q*.35),1-q*.35); if(tele)G.translate(Math.sin(t*60)*3,0);
  const leg=(x,o,far)=>at(x,-54,()=>part('crab',[768,792,1140,1360],1012,900,.132,far),.12+Math.sin(wk+o)*.32);
  const all=()=>{ for(const[x,o]of[[-26,.9],[14,2.7],[54,4.3]])leg(x,o,1);
    part('crab',[8,136,684,704],105+84/.315,477+(120-bob*.6)/.315,.315);
    for(const[x,o]of[[-46,0],[-4,1.8],[36,3.6]])leg(x,o,0);
    const up=tele&&b.next==='slam'?-.9:tele?-.35:dz?.55:Math.sin(t*2.4)*.05, cy=(tele?-10:0)+bob;
    at(22,-38+cy,()=>part('crab',[92,904,536,1274],165,1084,.17),up*.8+.1);
    at(50,-58+bob,()=>part('crab',dz?[1294,150,1860,702]:[688,140,1264,702],dz?1573:977,425,.235),dz?Math.sin(t*5)*.06:0);
    at(74,-40+cy,()=>part('crab',[1876,148,2548,700],1945,470,.165),up); };
  all(); if(b.flash>0){ G.globalCompositeOperation='lighter'; G.globalAlpha=.4; all(); G.globalAlpha=1; G.globalCompositeOperation='source-over'; } }
