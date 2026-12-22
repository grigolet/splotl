// Sir Pinchalot, the hermit crab: charges, jumps with shock waves, spits bubbles
BOSS.crab={ x:1300,y:FLOOR,mid:-115,top:-228,body:['charge','slam'],shadow:()=>110,tip:'Claws block shots. Get behind him!',
  layout:[[250,430,250,46],[760,330,240,46],[1260,430,250,46],[520,215,130,36],[1110,215,130,36]],
  aim:(b,p)=>b.y-(p.y<FLOOR-120?120:95),
  parts:b=>{ const f=b.f; return[{x:b.x-84*f,y:b.y-120,r:38,k:'weak'},{x:b.x-10*f,y:b.y-112,r:80},{x:b.x+70*f,y:b.y-60,r:52,k:'armor'}]; },
  step(b,dt,{p,sp,side}){
  if(b.state==='idle'){ b.f=side; const d=Math.abs(p.x-b.x); if(d>260){b.x+=side*110*sp*dt;b.walk+=dt*11;} if(b.t<=0){ const o=['charge','slam','bubbles'].filter(a=>a!==b.last); b.next=b.last=o[Math.random()*o.length|0]; bossState('tele',(b.next==='bubbles'?.5:.75)/sp); } }
  else if(b.state==='tele'){ if(b.t<=0){ bossState(b.next,b.next==='bubbles'?.9:3); if(b.next==='slam'){ b.vy=-1050; b.vx=clamp((lead(.7)-b.x)/.9,-860,860); } } }
  else if(b.state==='charge'){ b.x+=b.f*760*sp*dt; b.walk+=dt*34; if(!sim&&Math.random()<.4)bit(b.x-b.f*90,FLOOR,rnd(80,-80),-rnd(160),'#f7dc9a',rnd(12,5),.5); if((b.f>0&&b.x>g.hi-120)||(b.f<0&&b.x<g.lo+120)){ b.x=clamp(b.x,g.lo+120,g.hi-120); shake(12); sfx('slam'); b.squash=-.5; if(twice(b)){ b.f*=-1; b.next='charge'; bossState('tele',.5); } else bossState('dizzy',1.9/sp); } }
  else if(b.state==='slam'){ b.vy+=2350*dt; b.y+=b.vy*dt; b.x=clamp(b.x+b.vx*dt,g.lo+120,g.hi-120); if(b.y>=FLOOR&&b.vy>0){ b.y=FLOOR; b.squash=.6; shake(13); sfx('slam'); for(const d of[-1,1])foe({k:'wave',ground:1,x:b.x+d*110,y:FLOOR,vx:d*540*sp,vy:0,r:24}); if(twice(b)){ b.next='slam'; bossState('tele',.34); } else bossState('rest',.6/sp); } }
  else if(b.state==='bubbles'){ const n=7+g.rage*3, due=(.9-b.t)/.9*n|0; while(b.k<due){ b.k++; const T=rnd(1.35,.9), tx=b.k%2?lead(T,rnd(1.1,.3)):p.x+rnd(320,-320); foe({k:'bubble',x:b.x+b.f*60,y:b.y-130,vx:(tx-b.x)/T,vy:-(430+rnd(150)),g:1150,r:19}); } if(b.t<=0)bossState('idle',.6/sp); }
  else if(b.t<=0){ bossState('idle',(b.state==='dizzy'?.4:.7)/sp); } },
  warn(b,t){ if(b.next==='charge')G.fillRect(b.f>0?b.x:g.lo,FLOOR-150,b.f>0?g.hi-b.x:b.x-g.lo,150); if(b.next==='slam'){G.beginPath();G.ellipse(clamp(g.p.x,g.lo+120,g.hi-120),FLOOR,130,16,0,0,TAU);G.fill()} },
  draw:drawCrab,
  foe(f,t){ f.k==='wave'?part('crab',[1916,936,2526,1244],2280,1215,.15):at(0,0,()=>part('crab',[1380,934,1826,1236],1699,1070,f.r/118),Math.atan2(f.vy,f.vx)); } };
function drawCrab(b,t){ const dz=b.state==='dizzy',tele=b.state==='tele',q=b.squash,wk=b.walk||0,bob=Math.sin(wk*.5)*3+Math.sin(t*2.4)*1.5; G.scale(b.f*(1+q*.35),1-q*.35); if(tele)G.translate(Math.sin(t*60)*3,0);
  const leg=(x,o,far)=>at(x,-54,()=>part('crab',[768,792,1140,1360],1012,900,.132,far),.12+Math.sin(wk+o)*.32);
  const all=()=>{ for(const[x,o]of[[-26,.9],[14,2.7],[54,4.3]])leg(x,o,1);
    part('crab',[8,136,684,704],105+84/.315,477+(120-bob*.6)/.315,.315);
    for(const[x,o]of[[-46,0],[-4,1.8],[36,3.6]])leg(x,o,0);
    const up=tele&&b.next==='slam'?-.9:tele?-.35:dz?.55:Math.sin(t*2.4)*.05, cy=(tele?-10:0)+bob;
    at(22,-38+cy,()=>part('crab',[92,904,536,1274],165,1084,.17),up*.8+.1);
    at(50,-58+bob,()=>part('crab',dz?[1294,150,1860,702]:[688,140,1264,702],dz?1573:977,425,.235),dz?Math.sin(t*5)*.06:0);
    at(74,-40+cy,()=>part('crab',[1876,148,2548,700],1945,470,.165),up); };
  all(); if(b.flash>0){ G.globalCompositeOperation='lighter'; G.globalAlpha=.4; all(); G.globalAlpha=1; G.globalCompositeOperation='source-over'; } }
