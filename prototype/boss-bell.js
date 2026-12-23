// The Ninth Bell: a huge bronze bell that walks on four iron legs. The first, easiest boss. The origin is on the ground, in the middle.
// Always the same order: Low Toll (jump), High Toll (crouch), Hammer (leave the column). After the hammer it stands open and the clapper hangs out.
// Times are real seconds, so they go through sec() like those of the small enemies (mobs.js). Nothing is written on the screen: low = the rim presses down and the ground shivers, high = the clapper drinks light at head height, hammer = its shadow grows in a ring of hooks.
const BELL_ORDER=['low','high','hammer'], BELL_WARN={low:1.1,high:1.1,hammer:1.2}, BELL_PAUSE=1.3, BELL_OPEN=3.5, BELL_COL=100, BELL_WAVE=420; // seconds; half the width of the column; speed of the wave
const BELL_BEAM=80, BELL_HALF=22, BELL_GEM=88; // heights over the ground: middle of the beam, half its thickness, the clapper when it hangs out
const bellRed=b=>b.hp!==null?b.hp<.35*b.max:g.timed&&g.t>=40;
const bellFast=()=>1+HARD[g.hard].speed; // it does not get faster over time, only with the chosen strength
const bellRing=b=>{ for(const d of[-1,1])foe({k:'wave',ground:1,x:b.x+d*20,y:FLOOR,vx:d*BELL_WAVE/.88*bellFast(),vy:0,r:16,dmg:18,src:b}); b.squash=.5; shake(11); sfx('toll_low'); sim||fxImpact(b.x,95,bellC(b),1.5); }; // enemy shots run at .88 of real time
const bellPassed=b=>!g.foes.some(f=>f.src===b&&(f.x-g.p.x)*Math.sign(f.vx)<120*bellFast()); // its waves are behind the player: a wave and the beam never meet
// It shares the turns with other enemies (mayStrike), so a low and a high attack never arrive together
function bellMay(b,w,q){ const s=BELL_WARN[w]/q; if(g.plan)g.plan=g.plan.filter(e=>e.e!==b); if(w==='low'){ const[a,z]=meets(b,BELL_WAVE*q,s); return mayStrike(b,'low',s+a,s+z+(bellRed(b)?1:0)); } return w==='high'?mayStrike(b,'high',s,s+.6):mayStrike(b,'col',s,s+.1); }
BOSS.bell={ x:1300,y:FLOOR,near:300,mid:-205,top:-425,big:1,body:[],shadow:()=>130,tip:'After the hammer the clapper hangs out. Hit it!', layout:[], shape:{low:'low',high:'high',hammer:'col'},
  aim:b=>b.y-(b.state==='dizzy'?BELL_GEM:(b.rim??140)+62),
  parts:b=>{ const x=b.x,y=b.y-(b.rim??140),L=[{x,y:y-60,r:74},{x:x-62,y:y-42,r:48},{x:x+62,y:y-42,r:48},{x,y:y-140,r:60}]; if(b.state==='dizzy')L.unshift({x,y:b.y-BELL_GEM,r:38,k:'weak'}); return L; },
  // It walks into the arena with heavy steps
  enter(b,k,dt){ const from=g.hi+260, x=from+((b.home??b.x)-from)*(1-(1-k)**1.4), was=b.walk/58|0; b.walk+=x-b.x; b.x=x; b.f=-1; if((b.walk/58|0)!==was){ shake(6); sfx('stone'); dust(b.x-90,5,220); } },
  step(b,dt,{p,side}){ const st=b.state,q=bellFast(),red=bellRed(b),w=b.next, go=(s,t)=>{ b.state=s; b.t=sec(t); b.k=0; };
    const drop=st==='tele'&&w==='low'&&b.t<.12, rim=st==='dizzy'?150:st==='low'?(b.k<.16||b.k>1&&b.k<1.16?26:70):st==='tele'&&w==='low'?(drop?120:64):st==='high'||st==='tele'&&w==='high'?134:140; b.rim=(b.rim??140)+(rim-(b.rim??140))*Math.min(1,dt*(st==='low'||drop?26:7));
    if(red&&!b.red){ b.red=1; b.flash=.1; shake(8); sfx('rage'); sim||fxPhase(b,FXP.red); if(b.hp!==null&&hintsOn())g.msg={t:1.4,s:'Its light turns red!'}; }
    if(st==='idle'){ b.f=side; const in1=g.lo+170,in2=g.hi-170, to=b.x<in1?in1:b.x>in2?in2:Math.abs(p.x-b.x)>400?clamp(p.x-side*380,in1,in2):b.x, s=clamp(to-b.x,-120*dt,120*dt); b.x+=s; b.walk+=s; // it comes closer, but never retreats
      const nx=BELL_ORDER[(BELL_ORDER.indexOf(w)+1)%3];
      if(b.t<=0&&b.x>g.lo+140&&b.x<g.hi-140&&(nx==='low'||bellPassed(b))&&bellMay(b,nx,q)){ b.seen=g.hits; b.lock=p.x; b.arm=side; mobWind(b,nx,BELL_WARN[nx]/q); if(!SFX.mob_warn)sfx('tele'); } }
    else if(st==='tele'){ if(b.t<=0){ if(w==='low'){ b.two=red; go('low',red?1.4:.4); bellRing(b); } else if(w==='high'){ go('high',.6); sfx('toll_high'); }
        else { go('dizzy',BELL_OPEN); shake(16); sfx('toll_hammer'); sfx('crack_open'); sim||bellHammerFx(b); if(p.ko<=0&&Math.abs(p.x-b.lock)<BELL_COL)hurt(24,b.lock); } } }
    else if(st==='low'){ const was=b.k; b.k+=dt/MOBT; if(b.two&&was<1&&b.k>=1)bellRing(b); if(b.t<=0)go('idle',red?.2:BELL_PAUSE); }
    else if(st==='high'){ if(p.ko<=0&&touches(p.x,b.y-BELL_BEAM,BELL_HALF+2))hurt(20,b.x); if(p.low)b.k=1; if(b.t<=0){ if(!sim&&b.k&&g.hits===b.seen&&!save.bell){ save.bell=1; store(); } sim||bellBeamEnd(b); go('idle',BELL_PAUSE); } } // save.bell: has crouched under it once, needs no hint any more
    else if(b.t<=0)go('idle',BELL_PAUSE); },
  die(b){ g.foes=g.foes.filter(f=>f.src!==b); g.msg={t:2,s:'The bell falls silent'}; shake(16); sfx('crumble'); sfx('boom_big'); return 2.4; },
  bot(b,p){ const t=b.state==='tele'?b.t:9; input.down=b.state==='high'||b.next==='high'&&t<.3; if(input.down){input.x=0;input.jump=false;} if(b.next==='hammer'&&t<.9&&Math.abs(p.x-b.lock)<115)input.x=p.x-g.lo<200?1:g.hi-p.x<200?-1:Math.sign(p.x-b.lock)||1; if(p.ground&&Math.abs(p.x-b.x)<100&&(b.next==='low'&&t<.12||b.state==='low'&&b.two&&b.k>.86&&b.k<.95))input.jump=true; }, // for simulate(): a player who has learned the three answers
  draw:drawBell, over:bellOver, alert:bellAlert,
  foe(f,t){ fxFront(t,f.age,bellC(f.src),50); } };

/* ---------- drawing ---------- */
// Boxes on the sheet (2560 x 1440)
const BELLART={body:[56,17,593,487],open:[696,17,1233,487],crown:[1317,69,1882,444],arm:[1965,168,2515,370],thigh:[228,487,420,950],shin:[850,487,1012,828],foot:[850,808,1103,956],hammer:[1386,496,1813,957],chain:[2184,498,2295,955],clap:[218,964,424,1435],hot:[858,964,1064,1435],shard:[1366,1000,1840,1417],bit:[2084,1089,2387,1335]};
const bellC=b=>b.red&&b.state!=='menu'?FXP.red:FXP.violet;
const bellGlow=b=>b.red&&b.state!=='menu'?['#e8333c','#ffd0b0']:['#b04cff','#ecc8ff'];
// The red set of pictures is made once from the violet one, when a bell is drawn for the first time
function bellSheet(b){ if(!ART['anime-bell2']){ const A=sheetOf('bell'),red=o=>{ const c=document.createElement('canvas'); c.width=o.width; c.height=o.height; const k=c.getContext('2d'); k.drawImage(o,0,0); const d=k.getImageData(0,0,c.width,c.height),q=d.data;
    for(let i=0;i<q.length;i+=4){ const r=q[i],e=q[i+1],v=q[i+2]; if(q[i+3]&&v>e+45&&r>e+20){ q[i]=Math.min(255,v*1.05); q[i+1]=Math.min(255,e*.8+20); q[i+2]=Math.min(255,e*.75+30); } } k.putImageData(d,0,0); return[c,half(c),half(half(c))]; }; ART['anime-bell2']={k:A.k,near:red(A.near[0]),far:red(A.far[0])}; } return b.red?'bell2':'bell'; }
const bellEase=(v,a,b)=>{ const k=clamp((v-a)/(b-a),0,1); return k*k*(3-2*k); };
// A chain of whole links between two points
function bellChain(S,x1,y1,x2,y2,s=.2){ const B=BELLART.chain,D=Math.hypot(x2-x1,y2-y1),N=352*s; at(x1,y1,()=>{ for(let d=0;d<D;d+=N){ const h=Math.min(352,(D-d)/s); at(0,d,()=>part(S,[B[0],B[1]+4,B[2],B[1]+4+h],2239,B[1]+4,s)); } },Math.atan2(y2-y1,x2-x1)-Math.PI/2); }
// Where the thrown hammer is, in the world: up out of the picture, down on the column, and back on its chain. null: it hangs on its arm.
function bellThrown(b,x,y){ const top=-330; if(b.state==='tele'&&b.next==='hammer'){ const u=windK(b); if(u<.3)return null; if(u<.55){ const k=(u-.3)/.25; return[x+(b.lock-x)*k*k*.6,y+(top-y)*k,.23+.1*k]; } const k=clamp((u-.84)/.16,0,1); return[b.lock,top+(FLOOR-top)*k*k,.44]; }
  if(b.state==='dizzy'){ const k=bellEase(BELL_OPEN-b.t/MOBT,1.5,2.3); return k<1?[b.lock+(x-b.lock)*k,FLOOR+(y-FLOOR)*k-Math.sin(k*3.14)*70,.44+(.23-.44)*k]:null; } return null; }
function drawBell(b,t){ if(!ART.ready)return; const S=bellSheet(b),A=BELLART,[C,L]=bellGlow(b),st=b.state,gone=st==='gone',w=b.next,tele=st==='tele',open=st==='dizzy'||gone, dead=gone?b.t:0, u=tele?windK(b):0, e=dead>1.5?1:0;
  const low=tele&&w==='low',high=st==='high'||tele&&w==='high',walk=b.walk||0,step=walk/58, moving=st==='idle'&&Math.abs(walk-(b.was??walk))>.01; b.was=walk;
  const rim=gone?140-128*bellEase(dead,.25,.75):(b.rim??140)+(moving?Math.abs(Math.sin(step*Math.PI))*7:Math.sin(t*2)*2.5), buzz=low||gone&&dead<.7?Math.sin(t*62)*3:0, fade=gone?clamp((2.4-dead)*2.5,0,1):1;
  G.globalAlpha=fade; // legs: the feet stand still while the body moves over them
  const leg=(k,far)=>{ const n=far?1:0, z=far?.86:1, ph=((step+(k>0?.5:0)+(far?.25:0))%2+2)%2, sw=clamp(ph-1,0,1), off=moving||Math.abs(walk)>1?(ph<1?.5-ph:sw-.5)*46:0, lift=ph>1&&moving?Math.sin(sw*Math.PI)*20:0;
    const wide=clamp((140-rim)/110,0,1), hx=k*(far?36:64)+buzz, hy=-rim-14, fx=k*(far?66:104)+off+k*wide*(far?16:34), fy=-26*z-lift-(far?7:0), [kx,ky,ax,ay]=joint(hx,hy,fx,fy,78*z,66*z,k>0?-1:1);
    bone(S,[A.thigh,324,557,322,883,78*z],hx,hy,kx,ky,far); at(ax,ay,()=>part(S,A.foot,935,830,.24*z,far),0,k,1); bone(S,[A.shin,943,555,932,826,66*z],kx,ky,ax,ay,far); };
  const lean=(moving?Math.sin(step*Math.PI)*.025:0)+(high&&tele?Math.sin(t*16)*.035*u:0)+(gone?.16*bellEase(dead,.3,.8):0)+(st==='dizzy'?Math.sin(t*5)*.02:0);
  const gem=(open?BELL_GEM+Math.sin(t*4)*3:high?BELL_BEAM:st==='idle'?rim-14:rim-4), drop=rim-gem, swing=st==='dizzy'?Math.sin(t*3.4)*.12:0;
  if(!e)for(const k of[-1,1])leg(k,1);
  if(!gone){ const len=305*.36; if(high||st==='dizzy'){ const r=(st==='dizzy'?54:40)*(1+.07*Math.sin(t*(high?30:9))); paint1(rgba(C,.35),oval(0,-gem,r*1.25)); } // the clapper; its gem hangs `drop` under the rim
    G.save(); G.beginPath(); G.rect(-200,-rim-12,400,rim+12); G.clip(); at(0,-rim+drop-len,()=>part(S,st==='dizzy'||high?A.hot:A.clap,st==='dizzy'||high?960:321,1290-305,.36),swing); G.restore(); }
  if(!e)for(const k of[-1,1])leg(k,0);
  const arms=front=>{ for(const k of[-1,1]){ const mine=(tele&&w==='hammer'||st==='dizzy')&&k===b.arm; if(mine!==front)continue; const u2=mine&&tele?u:0;
      const rest=.22+Math.sin(t*1.8+k)*.05+(moving?Math.sin(step*Math.PI+k)*.08:0), a=(mine&&tele?rest+.55*bellEase(u2,0,.18)-1.75*bellEase(u2,.18,.32)+.5*bellEase(u2,.8,1):mine&&st==='dizzy'?-.25+(.25+rest)*bellEase(BELL_OPEN-b.t/MOBT,1.5,2.3):rest)+(gone?.9*bellEase(dead,.2,.7):0);
      const X=k*86,Y=-rim-168, ex=X+k*Math.cos(a)*97, ey=Y+Math.sin(a)*97, hang=58, thr=mine?bellThrown(b,b.x+ex,b.y+ey+hang+10):null;
      const hx=thr?thr[0]-b.x:ex+Math.sin(t*2+k)*5, hy=thr?thr[1]-b.y:Math.min(0,ey+hang+99), hs=thr?thr[2]:.23, ring=hy-437*hs;
      bellChain(S,ex,ey,hx,ring,thr?.17:.15); at(hx,hy,()=>part(S,A.hammer,1599,946,hs)); at(X,Y,()=>part(S,A.arm,2044,242,.24),a*k,k,1); } };
  if(!e)arms(false);
  G.save(); G.translate(buzz,-rim); G.rotate(lean); G.scale(1+b.squash*.09,1-b.squash*.09);
  if(!e)flashOver(b,()=>{ at(0,-176,()=>part(S,A.crown,1599,384,.31)); at(0,0,()=>part(S,open?A.open:A.body,open?964:324,443,.44)); });
  if(tele||high){ const z=(26+Math.sin(t*20)*5)*(.6+u); paint1(rgba(L,.75),star4(1,-116,z*(high?1.7:1),t*2,.24)); }
  G.restore();
  if(e){ const k=dead-1.5; if(!b.boom&&!sim){ b.boom=1; shake(14); sfx('pop'); fxImpact(b.x,130,bellC(b),1.6); burst(b.x,b.y-60,'#f5a83d',16,460); } for(const[box,px,py,s,x,y,vx,a,low]of[[A.hammer,1599,726,.23,-128,-50,-20,-.25,50],[A.hammer,1599,726,.23,132,-50,20,.25,50],[A.shard,1603,1208,.3,40,-90,130,.4,52],[A.shard,1603,1208,.26,-60,-70,-170,-.5,46],[A.bit,2235,1212,.3,-20,-130,-60,2,24],[A.bit,2235,1212,.26,70,-50,220,-2,22],[A.crown,1599,256,.3,0,-190,30,.5,46]])at(x+vx*k,Math.min(-low,y-170*k+640*k*k),()=>part(S,box,px,py,s),a*k); }
  else arms(true); G.globalAlpha=1; if(gone)fxDying(0,e?-90:-rim-70,120,bellC(b),dead,1.5); }
// ---------- energy ----------
const bellEnds=b=>[Math.max(g.lo,cam-60),Math.min(g.hi,cam+vw+60)];
function bellBeamEnd(b){ const C=bellC(b),x=b.x,y=b.y-BELL_BEAM,[x0,x1]=bellEnds(b); eff(.5,(k,a)=>{ for(const[e,d]of[[x1,1],[x0,-1]])at(x,y,()=>fxBeamEnd(Math.abs(e-x),BELL_HALF,C,k,d*31+40),0,d,1); if(k<.4)fxFlare(x,y,56*(1-k*2.5),C,a+2); }); }
// The hammer has landed: a crater, and sparks along the chain
function bellHammerFx(b){ const C=bellC(b),x=b.lock,s=Math.random()*300|0; fxImpact(x,BELL_COL+34,C,3); eff(.5,(k,a)=>{ const x0=b.x+(b.arm||1)*150,y0=b.y-(b.rim??140)-150; for(let i=0;i<16;i++){ const q=i/15,X=x0+(x-x0)*q,Y=y0+(FLOOR-190-y0)*q,z=clamp(1-Math.abs(k*1.5-(1-q))*3,0,1); if(z>.05)paint1(i%2?'#ffffff':C.l,star4(X,Y,24*z,i+a*9,.24)); } fxSparks(x,FLOOR-20,-Math.PI/2,2.6,230*(1-k*.3),14*(1-k)|0,C,a,3); }); }
// Behind the hero: the wind-ups, the beam, and the light that spills out of the open bell
function bellOver(b,t){ if(b.gone)return; const C=bellC(b),[x0,x1]=bellEnds(b),w=b.next,y=b.y-BELL_BEAM,T=fxT(t); if(b.red)fxRage(b.x,b.y-200,130,190,C,t);
  if(b.state==='tele'){ const u=windK(b);
    if(w==='low'){ fxGlow(C.m,b.x,b.y-8,90+190*u,16+34*u,.4+.5*u); for(const e of[x0,x1])fxTremble(b.x,e,C,u,t,1.15); // its rim presses on the ground: light and dust squeeze out under it
      const k=clamp(u*1.4,0,1); for(let i=0;i<8;i++){ const f=T*2.2+fxr(i),q=f%1,d=i%2?1:-1; paint1(i%3?'#dcc79a':C.l,oval(b.x+d*(70+q*(60+110*k)),b.y-6-q*18,(9+7*k)*(1-q)*k+.4)); } fxGlint(b.x,b.y-24,120,b,C); }
    else if(w==='high'){ for(const e of[x0,x1])fxDraught(b.x,e,y,BELL_HALF,C,u,t); fxGather(b.x,y,90+90*u,C,u,t,18,.62); const r=16+34*u*u; paint1(C.m,star4(b.x,y,r*1.5,T*4,.3)); paint1('#ffffff',star4(b.x,y,r,-T*5,.34)); fxGlint(b.x,y,130,b,C); }
    else fxTarget(b.lock,BELL_COL,C,u,t,-SKY,0); }
  if(b.state==='high'){ const age=(sec(.6)-b.t)/MOBT,ign=clamp(1-age/.13,0,1),k=Math.min(1,b.t*14); for(const[e,d]of[[x1,1],[x0,-1]])at(b.x,y,()=>fxBeam(Math.abs(e-b.x),BELL_HALF,C,t+d,{ign,k}),0,d,1);
    fxGlow(C.m,b.x,y,150,90,.8*k); fxFlare(b.x,y,(58+60*ign)*k,C,t); if(ign>0){ const z=1-ign; for(const[q,c]of[[13,INK],[8,C.m],[3.5,'#ffffff']])line1(oval(b.x,y,40+150*eo(z)),q*ign+.4,c); }
    // the ground below the beam catches its light, and dust is torn along
    fxGlow(C.m,(x0+x1)/2,FLOOR,(x1-x0)/2,13,.5*k); for(let i=0;i<16;i++){ const q=(T*1.4+fxr(i))%1,d=i%2?1:-1,X=b.x+d*(60+q*(d>0?x1-b.x:b.x-x0)),h=4+9*fxr(i*3); line1(()=>{G.moveTo(X,FLOOR-h);G.lineTo(X+d*(26+20*fxr(i*7)),FLOOR-h);},2.6*(1-q)+.6,i%3?'#dcc79a':C.l); } }
  if(b.state==='dizzy'){ const gx=b.x,gy=b.y-BELL_GEM,a=BELL_OPEN-b.t/MOBT,z=Math.min(1,a*5,b.t*3); // the shell stands open: light falls out in blades, the heart beats
    alpha(.5*z,()=>{ for(let i=0;i<5;i++){ const an=Math.PI/2+(i-2)*.42+Math.sin(T*1.7+i)*.09; paint1(i%2?C.m:C.l,poly(gx+(i-2)*12,gy-64,gx+Math.cos(an-.09)*190,Math.min(FLOOR+4,gy-20+Math.sin(an-.09)*190),gx+Math.cos(an+.09)*190,Math.min(FLOOR+4,gy-20+Math.sin(an+.09)*190))); } });
    fxGlow(C.m,gx,gy,(120+14*Math.sin(T*9))*z,(120+14*Math.sin(T*9))*z,.34); for(const o of[0,.5]){ const q=(T*1.3+o)%1; line1(oval(gx,gy,34+60*q),(5*(1-q)+.5)*z,q<.3?'#ffffff':C.l); }
    for(let i=0;i<4;i++){ const an=T*1.5+i*TAU/4,l=()=>G.arc(gx,gy,62+3*Math.sin(T*9),an,an+.7); line1(l,8.4*z,INK); line1(l,4.6*z,i%2?'#ffffff':C.l); } fxSparks(gx,gy-30,-Math.PI/2,2.4,130,9,C,t,1.6); if(a<.2)fxFlare(gx,gy,125*(1-a*5),C,t); } }
// Over everything: the falling hammer. With hints on also the lines and words of a first lesson: low = jump, high = crouch, column = get out.
function bellAlert(b,t){ const w=b.next,p=g.p,tele=b.state==='tele',less=b.lesson;
  if(tele&&w==='hammer'){ if(hintsOn())warnColumn(b,b.lock-BELL_COL,b.lock+BELL_COL,-SKY,t); const T=bellThrown(b,b.x,b.y-300),u=windK(b); if(u>.84&&T){ const C=bellC(b); for(let i=0;i<7;i++){ const x=T[0]+(i-3)*30,l=120+150*fxr(i+(t*30|0)); paint1(i%2?C.m:C.l,poly(x-6,T[1]-190,x,T[1]-190-l,x+6,T[1]-190)); } at(T[0],T[1],()=>part(bellSheet(b),BELLART.hammer,1599,946,T[2])); } }
  if(!hintsOn())return; if(tele&&w!=='hammer'){ const line=w==='low'?lowLine:highLine; b.lesson=0; for(const d of[-1,1])line(b,b.x+d*(w==='low'?30:70),d>0?g.hi:g.lo,t); b.lesson=less; } // the word stands over the hero instead of on the line
  const how=w==='high'&&!save.bell, s=how&&(tele||b.state==='high')?touch.on?'Crouch! Pull the stick down':'Crouch! Hold S':tele&&less&&w!=='hammer'?w==='low'?'Jump!':'Crouch!':''; if(s){ const x0=Math.max(g.lo,cam),x1=Math.min(g.hi,cam+vw),z=s.length*9+20; text(s,clamp(p.x,x0+z,x1-z),FLOOR-168,40,how?'#ffd23f':'#ffffff'); } }
