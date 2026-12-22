// The Ninth Bell: a huge bronze bell that walks on four iron legs. The first, easiest boss. The origin is on the ground, in the middle.
// Always the same order: Low Toll (jump), High Toll (crouch), Hammer (walk out of the column). After the hammer it stands open and the clapper hangs out.
const BELL_ORDER=['low','high','hammer'], BELL_WARN={low:1.1,high:1.1,hammer:1.2}, BELL_PAUSE=1.3, BELL_OPEN=3.5, BELL_COL=100; // seconds; half the width of the column
const BELL_BEAM=80, BELL_HALF=22, BELL_GEM=88; // heights over the ground: middle of the beam, half its thickness, the clapper when it hangs out
const bellRed=b=>b.hp!==null?b.hp<.35*b.max:g.timed&&g.t>=40;
const bellFast=()=>1+HARD[g.hard].speed; // it does not get faster over time, only with the chosen strength
const bellRing=b=>{ for(const d of[-1,1])foe({k:'wave',ground:1,x:b.x+d*20,y:FLOOR,vx:d*420*bellFast(),vy:0,r:16,dmg:18,own:b}); b.squash=.5; shake(11); sfx('slam'); burst(b.x,FLOOR-8,'#f7dc9a',12,380); };
const bellPassed=b=>!g.foes.some(f=>f.own===b&&(f.x-g.p.x)*Math.sign(f.vx)<160); // its waves are well behind the player: a wave and the beam never meet
// The word over the hero is shown until that attack was avoided once
const bellKnown=k=>(save.bell||{})[k], bellLearn=(b,k)=>{ if(!sim&&g.hits===b.seen&&!bellKnown(k)){ save.bell={...save.bell,[k]:1}; store(); } };
BOSS.bell={ x:1300,y:FLOOR,near:300,mid:-205,top:-400,big:1,body:[],shadow:()=>130,tip:'After the hammer the clapper hangs out. Hit it!', layout:[],
  aim:b=>b.y-(b.state==='open'?BELL_GEM:(b.rim??140)+62),
  parts:b=>{ const x=b.x,y=b.y-(b.rim??140),L=[{x,y:y-60,r:74},{x:x-62,y:y-42,r:48},{x:x+62,y:y-42,r:48},{x,y:y-140,r:60}]; if(b.state==='open')L.unshift({x,y:b.y-BELL_GEM,r:38,k:'weak'}); return L; },
  step(b,dt,{p,side}){ const st=b.state,q=bellFast(),red=bellRed(b),w=b.next;
    const rim=st==='open'?150:st==='low'?(b.k<.16||b.k>1&&b.k<1.16?26:70):st==='tele'&&w==='low'?(b.t>.12?64:120):st==='high'||st==='tele'&&w==='high'?134:140; b.rim=(b.rim??140)+(rim-(b.rim??140))*Math.min(1,dt*(st==='low'||st==='tele'&&w==='low'&&b.t<.12?26:7));
    if(red&&!b.red){ b.red=1; b.flash=.1; shake(8); sfx('weak'); if(b.hp!==null)g.msg={t:1.4,s:'Its light turns red!'}; }
    if(st==='idle'){ b.f=side; const in1=g.lo+170,in2=g.hi-170, to=b.x<in1?in1:b.x>in2?in2:Math.abs(p.x-b.x)>400?clamp(p.x-side*380,in1,in2):b.x, s=clamp(to-b.x,-120*dt,120*dt); b.x+=s; b.walk+=s; // it comes closer, but never retreats
      const nx=BELL_ORDER[(BELL_ORDER.indexOf(w)+1)%3];
      if(b.t<=0&&b.x>g.lo+140&&b.x<g.hi-140&&(nx==='low'||bellPassed(b))){ b.next=nx; b.seen=g.hits; b.hx=p.x; b.arm=Math.sign(p.x-b.x)||1; b.T=BELL_WARN[nx]/q; bossState('tele',b.T); } }
    else if(st==='tele'){ if(b.t<=0){ if(w==='low'){ b.two=red; bossState('low',(red?1.4:.4)); bellRing(b); } else if(w==='high'){ bossState('high',.6); sfx('stone'); sfx('weak'); }
        else { bossState('open',BELL_OPEN); shake(16); sfx('slam'); burst(b.hx,FLOOR-10,'#f7dc9a',20,560); if(p.ko<=0&&Math.abs(p.x-b.hx)<BELL_COL)hurt(24,b.hx); bellLearn(b,'hammer'); } } }
    else if(st==='low'){ const was=b.k; b.k+=dt; if(b.two&&was<1&&b.k>=1)bellRing(b); if(b.t<=0)bossState('idle',red?.2:BELL_PAUSE); }
    else if(st==='high'){ if(p.ko<=0&&touches(p.x,b.y-BELL_BEAM,BELL_HALF+2))hurt(20,b.x); if(b.t<=0){ bellLearn(b,'high'); bossState('idle',BELL_PAUSE); } }
    else if(b.t<=0)bossState('idle',BELL_PAUSE);
    if(w==='low'&&st==='idle'&&g.hits===b.seen&&bellPassed(b))bellLearn(b,'low'); },
  die(b){ g.foes=g.foes.filter(f=>f.own!==b); g.msg={t:2,s:'The bell falls silent'}; shake(16); sfx('slam'); sfx('weak'); return 2.4; },
  bot(b,p){ const t=b.state==='tele'?b.t:9; input.down=b.state==='high'||b.next==='high'&&t<.3; if(input.down){input.x=0;input.jump=false;} if(b.next==='hammer'&&t<.9&&Math.abs(p.x-b.hx)<115)input.x=p.x-g.lo<200?1:g.hi-p.x<200?-1:Math.sign(p.x-b.hx)||1; }, // for simulate(): a player who has learned the three answers
  draw:drawBell, over:bellOver,
  foe(f,t){ const[C,L]=bellGlow(f.own); for(const[x,h,w]of[[-34,24,5],[-18,36,7],[2,48,10]]){ const z=h+Math.sin(t*26+x)*3, p=()=>{G.moveTo(x-16,0);G.quadraticCurveTo(x+18,-z*.35,x+4,-z);}; line1(p,w+6,INK); line1(p,w,C); line1(p,w*.4,L); } } };

/* ---------- drawing ---------- */
// Boxes on the sheet (2560 x 1440)
const BELLART={body:[56,17,593,487],open:[696,17,1233,487],crown:[1317,69,1882,444],arm:[1965,168,2515,370],thigh:[228,487,420,950],shin:[850,487,1012,828],foot:[850,808,1103,956],hammer:[1386,496,1813,957],chain:[2184,498,2295,955],clap:[218,964,424,1435],hot:[858,964,1064,1435],shard:[1366,1000,1840,1417],bit:[2084,1089,2387,1335]};
const bellGlow=b=>b.red&&b.state!=='menu'?['#e8333c','#ffd0b0']:['#b04cff','#ecc8ff'];
// The red set of pictures is made once from the violet one, when a bell is drawn for the first time
function bellSheet(b){ if(!ART['anime-bell2']){ const A=sheetOf('bell'),red=o=>{ const c=document.createElement('canvas'); c.width=o.width; c.height=o.height; const k=c.getContext('2d'); k.drawImage(o,0,0); const d=k.getImageData(0,0,c.width,c.height),q=d.data;
    for(let i=0;i<q.length;i+=4){ const r=q[i],e=q[i+1],v=q[i+2]; if(q[i+3]&&v>e+45&&r>e+20){ q[i]=Math.min(255,v*1.05); q[i+1]=Math.min(255,e*.8+20); q[i+2]=Math.min(255,e*.75+30); } } k.putImageData(d,0,0); return[c,half(c),half(half(c))]; }; ART['anime-bell2']={k:A.k,near:red(A.near[0]),far:red(A.far[0])}; } return b.red?'bell2':'bell'; }
const bellEase=(v,a,b)=>{ const k=clamp((v-a)/(b-a),0,1); return k*k*(3-2*k); };
// A chain of whole links between two points
function bellChain(S,x1,y1,x2,y2,s=.2){ const B=BELLART.chain,D=Math.hypot(x2-x1,y2-y1),N=352*s; at(x1,y1,()=>{ for(let d=0;d<D;d+=N){ const h=Math.min(352,(D-d)/s); at(0,d,()=>part(S,[B[0],B[1]+4,B[2],B[1]+4+h],2239,B[1]+4,s)); } },Math.atan2(y2-y1,x2-x1)-Math.PI/2); }
// Where the thrown hammer is, in the world: up out of the picture, down on the column, and back on its chain. null: it hangs on its arm.
function bellThrown(b,x,y){ const top=-330; if(b.state==='tele'&&b.next==='hammer'){ const u=1-b.t/b.T; if(u<.3)return null; if(u<.55){ const k=(u-.3)/.25; return[x+(b.hx-x)*k*k*.6,y+(top-y)*k,.23+.1*k]; } const k=clamp((u-.84)/.16,0,1); return[b.hx,top+(FLOOR-top)*k*k,.44]; }
  if(b.state==='open'){ const k=bellEase(BELL_OPEN-b.t,1.5,2.3); return k<1?[b.hx+(x-b.hx)*k,FLOOR+(y-FLOOR)*k-Math.sin(k*3.14)*70,.44+(.23-.44)*k]:null; } return null; }
function drawBell(b,t){ if(!ART.ready)return; const S=bellSheet(b),A=BELLART,[C,L]=bellGlow(b),st=b.state,gone=st==='gone',w=b.next,tele=st==='tele',open=st==='open'||gone, dead=gone?b.t:0, u=tele?1-b.t/b.T:0, e=dead>1.5?1:0;
  const low=tele&&w==='low',high=st==='high'||tele&&w==='high',walk=b.walk||0,step=walk/58, moving=st==='idle'&&Math.abs(walk-(b.was??walk))>.01; b.was=walk;
  const rim=gone?140-128*bellEase(dead,.25,.75):(b.rim??140)+(moving?Math.abs(Math.sin(step*Math.PI))*7:Math.sin(t*2)*2.5), buzz=low||gone&&dead<.7?Math.sin(t*62)*3:0, fade=gone?clamp((2.4-dead)*2.5,0,1):1;
  G.globalAlpha=fade; // legs: the feet stand still while the body moves over them
  const leg=(k,far)=>{ const n=far?1:0, z=far?.86:1, ph=((step+(k>0?.5:0)+(far?.25:0))%2+2)%2, sw=clamp(ph-1,0,1), off=moving||Math.abs(walk)>1?(ph<1?.5-ph:sw-.5)*46:0, lift=ph>1&&moving?Math.sin(sw*Math.PI)*20:0;
    const wide=clamp((140-rim)/110,0,1), hx=k*(far?36:64)+buzz, hy=-rim-14, fx=k*(far?66:104)+off+k*wide*(far?16:34), fy=-26*z-lift-(far?7:0), [kx,ky,ax,ay]=joint(hx,hy,fx,fy,78*z,66*z,k>0?-1:1);
    bone(S,[A.thigh,324,557,322,883,78*z],hx,hy,kx,ky,far); at(ax,ay,()=>part(S,A.foot,935,830,.24*z,far),0,k,1); bone(S,[A.shin,943,555,932,826,66*z],kx,ky,ax,ay,far); };
  const lean=(moving?Math.sin(step*Math.PI)*.025:0)+(high&&tele?Math.sin(t*16)*.035*u:0)+(gone?.16*bellEase(dead,.3,.8):0)+(st==='open'?Math.sin(t*5)*.02:0);
  const gem=(open?BELL_GEM+Math.sin(t*4)*3:high?BELL_BEAM:st==='idle'?rim-14:rim-4), drop=rim-gem, swing=st==='open'?Math.sin(t*3.4)*.12:0;
  for(const k of[-1,1])leg(k,1);
  if(!gone){ const len=305*.36; if(high||st==='open'){ const r=(st==='open'?54:40)*(1+.07*Math.sin(t*(high?30:9))); paint1(rgba(C,.35),oval(0,-gem,r*1.25)); } // the clapper; its gem hangs `drop` under the rim
    G.save(); G.beginPath(); G.rect(-200,-rim-12,400,rim+12); G.clip(); at(0,-rim+drop-len,()=>part(S,st==='open'||high?A.hot:A.clap,st==='open'||high?960:321,1290-305,.36),swing); G.restore(); }
  if(!e)for(const k of[-1,1])leg(k,0);
  const arms=front=>{ for(const k of[-1,1]){ const mine=(tele&&w==='hammer'||st==='open')&&k===b.arm; if(mine!==front)continue; const u2=mine&&tele?u:0;
      const rest=.22+Math.sin(t*1.8+k)*.05+(moving?Math.sin(step*Math.PI+k)*.08:0), a=(mine&&tele?rest+.55*bellEase(u2,0,.18)-1.75*bellEase(u2,.18,.32)+.5*bellEase(u2,.8,1):mine&&st==='open'?-.25+(.25+rest)*bellEase(BELL_OPEN-b.t,1.5,2.3):rest)+(gone?.9*bellEase(dead,.2,.7):0);
      const X=k*86,Y=-rim-168, ex=X+k*Math.cos(a)*97, ey=Y+Math.sin(a)*97, hang=58, thr=mine?bellThrown(b,b.x+ex,b.y+ey+hang+10):null;
      const hx=thr?thr[0]-b.x:ex+Math.sin(t*2+k)*5, hy=thr?thr[1]-b.y:Math.min(0,ey+hang+99), hs=thr?thr[2]:.23, ring=hy-437*hs;
      bellChain(S,ex,ey,hx,ring,thr?.17:.15); at(hx,hy,()=>part(S,A.hammer,1599,946,hs)); at(X,Y,()=>part(S,A.arm,2044,242,.24),a*k,k,1); } };
  arms(false);
  G.save(); G.translate(buzz,-rim); G.rotate(lean); G.scale(1+b.squash*.09,1-b.squash*.09);
  if(!e)flashOver(b,()=>{ at(0,-176,()=>part(S,A.crown,1599,384,.31)); at(0,0,()=>part(S,open?A.open:A.body,open?964:324,443,.44)); });
  if(tele||high){ const z=(26+Math.sin(t*20)*5)*(.6+u); paint1(rgba(L,.75),star4(1,-116,z*(high?1.7:1),t*2,.24)); }
  G.restore();
  if(e){ const k=dead-1.5; if(!b.boom&&!sim){ b.boom=1; shake(12); sfx('pop'); burst(b.x,b.y-90,L,26,560); burst(b.x,b.y-60,'#f5a83d',18,460); } for(const[box,px,py,s,x,y,vx,a]of[[A.shard,1603,1208,.3,40,-90,130,.7],[A.shard,1603,1208,.26,-60,-70,-170,-1],[A.bit,2235,1212,.3,-20,-130,-60,2],[A.bit,2235,1212,.26,70,-50,220,-2],[A.crown,1599,384,.3,0,-150,30,.5]])at(x+vx*k,Math.min(-24,y-170*k+640*k*k),()=>part(S,box,px,py,s),a*k); }
  else arms(true); G.globalAlpha=1; }
// Drawn over everything: the warnings and the beam. Low line: jump. High line: crouch. Column: get out.
function bellOver(b,t){ if(b.gone)return; const st=b.state,w=b.next,tele=st==='tele',p=g.p,[C,L]=bellGlow(b),R='#ff3030',u=tele?1-b.t/b.T:1,x0=Math.max(g.lo,cam),x1=Math.min(g.hi,cam+vw),blink=.75+.25*Math.sin(t*26);
  const chev=(x,y,a,z=1)=>at(x,y,()=>{ const q=()=>{G.moveTo(-15,8);G.lineTo(0,-8);G.lineTo(15,8);}; line1(q,13,INK); line1(q,7,'#ffffff'); },a,z), hint=s=>text(s,clamp(p.x,x0+190,x1-190),p.y-138,34,'#ffd23f');
  if(tele&&w==='low'){ G.globalAlpha=.16+.2*u; paint1(R,()=>G.rect(x0,FLOOR-44,x1-x0,44)); G.globalAlpha=1; const l=()=>{G.moveTo(x0,FLOOR-3);G.lineTo(x1,FLOOR-3);}; line1(l,9,INK); line1(l,5,R); // the waves will run this way
    for(const d of[-1,1])for(let i=0;i<9;i++){ const x=b.x+d*(150+i*105+(t*170)%105); if(x>x0&&x<x1&&Math.abs(x-p.x)>50)chev(x,FLOOR-22,d*TAU/4,.8); } if(!bellKnown('low'))hint(b.t<.25?'Jump over the wave!':'Get ready to jump'); }
  if(st==='low'||st==='idle'&&w==='low'){ const f=g.foes.find(f=>f.own===b&&(p.x-f.x)*Math.sign(f.vx)>0); if(f&&Math.abs(f.x-p.x)<330&&!bellKnown('low'))hint('Jump!'); }
  if(w==='high'&&(tele||st==='high')){ const y=b.y-BELL_BEAM,lo=y+BELL_HALF,hi=y-BELL_HALF,edge=(q,a,c)=>line1(()=>{G.moveTo(x0,q);G.lineTo(x1,q);},a,c);
    if(tele){ G.globalAlpha=.12+.26*u*blink; paint1(R,()=>G.rect(x0,hi,x1-x0,lo-hi)); G.globalAlpha=1; edge(lo,9,INK); edge(lo,5,R); G.globalAlpha=.7; edge(hi,3,R); G.globalAlpha=1; for(let x=Math.ceil(x0/220)*220;x<x1;x+=220)if(Math.abs(x-p.x)>70&&Math.abs(x-b.x)>170)chev(x,lo+22+Math.sin(t*9)*4,Math.PI,.8); }
    else { const k=Math.min(1,b.t*9),h=BELL_HALF*k,l=G.createLinearGradient(0,y-h,0,y+h); [[0,C],[.24,C],[.36,L],[.46,'#ffffff'],[.6,'#ffffff'],[.7,L],[.8,C],[1,C]].forEach(([q,c])=>l.addColorStop(q,c)); paint1(l,()=>G.rect(x0,y-h,x1-x0,h*2)); edge(y+h,7,INK); edge(y+h-4,3,'#ffffff'); edge(y-h,4,INK);
      for(const o of[0,Math.PI])line1(()=>{ for(let x=x0;x<=x1;x+=14){ const Y=y+Math.sin(x*.03-t*24*Math.sign(x-b.x||1)+o)*h*.6; x>x0?G.lineTo(x,Y):G.moveTo(x,Y); } },2.5,C); paint1('#ffffff',star4(b.x,y,44+Math.sin(t*40)*7,t*5,.36)); }
    if(!bellKnown('high'))hint(touch.on?'Crouch! Pull the stick down':'Crouch! Hold S'); }
  if(tele&&w==='hammer'){ const x=b.hx,z=BELL_COL; G.globalAlpha=.16+.12*blink; paint1(R,()=>G.rect(x-z,-SKY,z*2,FLOOR+SKY)); G.globalAlpha=.3; paint1(R,()=>G.rect(x-z*u,-SKY,z*2*u,FLOOR+SKY)); G.globalAlpha=1; for(const d of[-1,1]){ const l=()=>{G.moveTo(x+d*z,-SKY);G.lineTo(x+d*z,FLOOR);}; line1(l,8,INK); line1(l,4,R); for(const q of[0,26])chev(x+d*(z+30+q+Math.sin(t*10)*5),FLOOR-120,d*TAU/4); }
    line1(oval(x,FLOOR,z,12),5,R); const T=bellThrown(b,b.x,b.y-300); if(u>.84&&T)at(T[0],T[1],()=>part(bellSheet(b),BELLART.hammer,1599,946,T[2])); if(!bellKnown('hammer'))hint('Get out of the red!'); }
  if(st==='open'){ const y=b.y-BELL_GEM,r=60+Math.sin(t*9)*6; for(let i=0;i<4;i++){ const a=t*1.8+i*TAU/4,l=()=>G.arc(b.x,y,r,a,a+.8); line1(l,9,INK); line1(l,5,'#ffd23f'); } text('Hit it now!',b.x,b.y-448,30,'#ffd23f'); } }
