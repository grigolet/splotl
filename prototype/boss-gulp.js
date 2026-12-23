// Baron Gulp, the flying anglerfish: inhales, throws lamps, swoops. The origin is the middle of his round body
const GLOW=[156,-104], MOUTH=[78,42]; // the lantern and the mouth, seen from his middle
BOSS.gulp={ x:1300,y:290,near:380,mid:0,top:-158,body:['swoop'],shadow:b=>clamp(120-(FLOOR-b.y)*.14,40,110),tip:'His back is armoured. Face him!',
  layout:[[150,430,250,46],[755,430,250,46],[1360,430,250,46],[470,290,190,42],[1100,290,190,42]],
  parts:b=>{ const f=b.f; return[{x:b.x+GLOW[0]*f,y:b.y+GLOW[1],r:36,k:'weak'},{x:b.x+34*f,y:b.y+6,r:78},{x:b.x-46*f,y:b.y,r:76,k:'armor'}]; },
  step(b,dt,{p,sp,side,fly}){ const low=()=>clamp(p.y-46,190,FLOOR-98);
  if(b.state==='idle'){ b.f=side; fly(clamp(p.x-side*390,170,W-170),250+Math.sin(g.t*1.7)*40); if(b.t<=0){ nextMove(b,['gulp','lamps','swoop']); b.eat=0; bossState('tele',(b.next==='lamps'?.5:.95)/sp); } }
  else if(b.state==='tele'){ if(b.next==='swoop'){ if(b.t>.3)fly(b.f>0?150:W-150,low(),2.6); if(b.t<=.32&&!b.lock){ b.lock=1; } b.f=b.x<W/2?1:-1; } else { b.f=side; fly(clamp(p.x-side*300,170,W-170),b.next==='gulp'?low()-20:260); }
    if(b.t<=0){ b.lock=0; if(b.next==='gulp'){ bossState('gulp',2.3); sfx('inhale'); } else bossState(b.next,b.next==='lamps'?1.2:4); } }
  else if(b.state==='gulp'){ const mx=b.x+MOUTH[0]*b.f,my=b.y+MOUTH[1],d=dist(mx,my,p.x,p.y-30); b.bit-=dt; if(p.ko<=0&&p.dash<=0&&(p.x-b.x)*b.f>-20&&d<760){ p.x+=Math.sign(mx-p.x)*Math.min(Math.abs(mx-p.x),(185+g.rage*35)*dt*(1.25-d/1000)); if(!p.ground)p.vy+=(my-(p.y-30))*dt*2.2; }
    if(!sim&&Math.random()<.5){ const a=rnd(.9,-.9)+(b.f>0?0:Math.PI),q=rnd(420,200); bit(mx+Math.cos(a)*q,my+Math.sin(a)*q,-Math.cos(a)*q*2.2,-Math.sin(a)*q*2.2-200,'#dff4ff',5,.42); }
    if(d<74&&b.bit<=0&&p.ko<=0){ if(hurt(45,mx-b.f*60)){ b.bit=1; b.squash=.5; sfx('slam'); } }
    if(b.eat>=CHOKE*(1+g.rage*.25)){ b.squash=.6; sfx('choke'); shake(8); burst(mx,my,'#b05cff',18,420); g.msg={t:1,s:'He is choking!'}; bossState('dizzy',2.8/sp); } else if(b.t<=0)bossState('rest',.7/sp); }
  else if(b.state==='lamps'){ b.f=side; fly(b.x,b.y); const n=5+g.rage*2,due=(1.2-b.t)/1*n|0; while(b.k<Math.min(n,due)){ b.k++; const x=b.x+GLOW[0]*b.f,y=b.y+GLOW[1],a=Math.atan2(p.y-40-y,p.x-x)+rnd(.9,-.9); foe({k:'lamp',fly:1,x,y,vx:Math.cos(a)*230*sp,vy:Math.sin(a)*230*sp,r:16,turn:1.45,life:4.8}); sfx('lamp'); } if(b.t<=0)bossState('idle',.8/sp); }
  else if(b.state==='swoop'){ b.x+=b.f*860*sp*dt; b.y+=Math.sin(g.t*20)*20*dt; if(!sim&&Math.random()<.5)bit(b.x-b.f*100,b.y+rnd(50,-50),-b.f*200,0,'#dff4ff',6,.4); if((b.f>0&&b.x>W-120)||(b.f<0&&b.x<120)){ b.x=clamp(b.x,120,W-120); b.vx=b.vy=0; shake(12); sfx('slam'); sim||crabWall(b); b.squash=-.5; const n=6+g.rage*3; for(let i=0;i<n;i++)foe({k:'tooth',x:i%3?clamp(p.x+rnd(520,-520),40,W-40):lead(.9+i*.2,i?rnd(1):0),y:-170-i*110,vx:0,vy:470*sp,r:17}); if(twice(b)){ b.next='swoop'; bossState('tele',.75); } else bossState('rest',1.3/sp); } }
  else { if(b.state==='dizzy')b.y+=(Math.min(b.y+40,FLOOR-110)-b.y)*dt*1.5; if(b.t<=0){ b.vx=b.vy=0; bossState('idle',(b.state==='dizzy'?.5:.4)/sp); } } },
  angry:()=>FXP.sea, die(b){ g.foes=[]; shake(12); sfx('choke'); return 2.2; },
  warn(b,t){ if(!hintsOn())return; if(b.next==='swoop')G.fillRect(b.f>0?b.x:0,b.y-84,b.f>0?W-b.x:b.x,168); },
  over(b,t){ if(b.gone)return; const C=FXP.sea,Y=FXP.gold,f=b.f,T=fxT(t),u=b.state==='tele'?windK(b):0,gx=b.x+GLOW[0]*f,gy=b.y+GLOW[1]; if(g.rage>1)fxRage(b.x,b.y,120,110,C,t);
    if(b.state==='tele'){ if(b.next==='swoop'){ fxDraught(b.x+f*110,f>0?W:0,b.y,76,C,u,t); fxGather(b.x+f*70,b.y,140,C,u,t,16); fxGlint(b.x+f*90,b.y,110,b,C); } else if(b.next==='lamps'){ fxGather(gx,gy,90,Y,u,t,14); fxGlint(gx,gy,80,b,Y); } else { const mx=b.x+MOUTH[0]*f,my=b.y+MOUTH[1]; fxGather(mx,my,190,C,u,t,18); fxGlint(mx,my,90,b,C); } }
    if(b.state==='swoop')for(let i=0;i<9;i++){ const y=b.y-76+i*19,l=90+210*fxr(i*3+(T*26|0)); paint1(i%3?C.l:'#ffffff',poly(b.x-f*70,y-5,b.x-f*(90+l),y,b.x-f*70,y+5)); }
    if(b.state==='lamps')fxFlare(gx,gy,30+8*Math.sin(T*30),Y,t);
    if(b.state==='gulp'){ const mx=b.x+MOUTH[0]*f,my=b.y+MOUTH[1]; for(let i=0;i<16;i++){ const F=T*1.7+fxr(i*3),q=1-F%1,an=(fxr(i*5+(F|0))-.5)*1.5*q,d=60+640*q,X=mx+f*Math.cos(an)*d,Y1=my+Math.sin(an)*d; line1(()=>{G.moveTo(X,Y1);G.lineTo(X+f*Math.cos(an)*(20+50*q),Y1+Math.sin(an)*(20+50*q));},3.4*(1-q)+.6,i%3?C.l:'#ffffff'); } }
    if(b.state==='gulp'){ const mx=b.x+MOUTH[0]*b.f,my=b.y+MOUTH[1];  for(let i=0;i<5;i++){ const q=1-(t*1.6+i/5)%1; G.globalAlpha=.55*(1-q); line1(()=>G.ellipse(mx+b.f*q*330,my,16+q*40,34+q*120,0,0,TAU),4,'#ffffff'); } G.globalAlpha=1; }
    if(b.state==='gulp'){ const q=Math.min(1,b.eat/(CHOKE*(1+g.rage*.25))); shape('#1c1b26',rr(b.x-62,b.y+128,124,16,8),2.5); paint1('#ffd23f',rr(b.x-60,b.y+130,Math.max(12,120*q),12,6)); } },
  draw:drawGulp,
  foe(f,t){ if(f.k==='tooth'){ const y=under(f.x,Math.max(0,f.y))-f.y,z=clamp(1-y/560,.2,1); line1(()=>G.ellipse(0,y+2,26*z,5*z,0,0,TAU),6,INK); line1(()=>G.ellipse(0,y+2,26*z,5*z,0,0,TAU),2.8,'#5cc8f2'); for(const[w,l,c]of[[11,90,'#5cc8f2'],[5,64,'#ffffff']])paint1(c,poly(-w,-6,0,-l-Math.sin(t*40)*10,w,-6)); } else fxGlow('#ffc12e',0,0,46,46,.6); f.k==='tooth'?at(0,0,()=>part('gulp',[1490,782,1716,1036],1603,909,.23),f.age*9):at(0,0,()=>part('gulp',[1366,1095,1796,1335],1667,1216,f.r/105),Math.atan2(f.vy,f.vx),1+.08*Math.sin(t*20+f.x)); } };
function drawGulp(b,t){ if(!ART.ready)return; if(b.state==='gone'){ if(b.t<1.3)at(Math.sin(t*70)*5*b.t,Math.min(FLOOR-110-b.y,b.t*b.t*120),()=>drawGulp({...b,state:'dizzy',t:1},t)); else if(!b.boom&&!sim){ b.boom=1; shake(16); sfx('pop'); } return fxDying(0,Math.min(FLOOR-110-b.y,b.t*b.t*120),125,FXP.sea,b.t,1.3); } const S=.34,q=b.squash,dz=b.state==='dizzy',tele=b.state==='tele',suck=b.state==='gulp',sw=b.state==='swoop',open=suck?1:tele&&b.next==='gulp'?.75:b.state==='lamps'?.55:sw?.8:.12+.1*Math.sin(t*2.6); b.jaw=(b.jaw||0)+(open-(b.jaw||0))*.2; const breath=suck?Math.sin(t*22)*.02:0;
  G.scale(b.f*(1+q*.35+breath),1-q*.35-breath); G.rotate(dz?Math.sin(t*4)*.12:sw?.08:Math.sin(t*1.7)*.04); if(tele)G.translate(Math.sin(t*60)*3,0);
  flashOver(b,()=>{ at(-88,2,()=>part('gulp',[2008,116,2504,654],2488,395,.27),Math.sin(t*(sw?24:suck?16:5))*.16); at(20,58,()=>part('gulp',[119,878,543,1290],180,930,.2,1),.5+Math.sin(t*6+1)*.25);
    at(50,-72,()=>part('gulp',[678,814,1242,1351],757,1300,.27),.34+Math.sin(t*2.2)*.07+(dz?.35:0)+(b.state==='lamps'?-.25*Math.abs(Math.sin(t*12)):0));
    dz?part('gulp',[656,38,1275,705],960,420,S):part('gulp',[17,38,627,705],320,420,S);
    if(!dz)at(-6,34,()=>part('gulp',[1341,280,1880,637],1398,482,.225),-.42+b.jaw*.62+(sw?Math.sin(t*26)*.12:0));
    at(-34,34,()=>part('gulp',[119,878,543,1290],180,930,.22),.35+Math.sin(t*(sw?20:6))*.3); }); }
