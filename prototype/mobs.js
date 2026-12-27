// Servants of the bell: four small machines and one elite. Each is a small boss (see the contract in bosses.js). Drawn from one sheet, img/anime-mobs.webp.
// Only attacks hurt, never touching. A wind-up is always the state 'tele'; what it means is seen in the world, behind the hero (over):
// the ground shivers = jump, light is drawn in at head height = crouch, a shadow or a front that presses the air = get away. With hints on, alert() draws lines and words as well.
const MOBT=.92, LINEY=66, SLIDE=320, DARTV=700; // MOBT: enemies run at .92 of real time (game.js), so real seconds are multiplied by it
const hintsOn=()=>!!(g&&g.lesson); // the words and red lines: only in the introduction. Everywhere else the wind-up is read, not told
const cue=(n,a)=>{ if(typeof SFX!=='undefined'&&SFX[n])sfx(n,a); }; // sounds that may not exist yet
const sec=s=>s*MOBT;
// Who may attack. At most two wind-ups at once, and a low and a high attack never reach the player within 1.2 s of each other.
// kind: low | high | col. a, b: from when to when it can hit, in real seconds from now. The one who has waited longest goes first.
function mayStrike(e,kind,a,b){ const T=g.mt||0, L=g.plan=(g.plan||[]).filter(q=>q.to>T-sec(1.3)&&!(q.e.gone&&q.from>T+sec(.8))), other=kind==='low'?'high':kind==='high'?'low':0; e.ask=e.ask||{T,kind};
  if(g.over!==null||g.mobs.filter(q=>!q.gone&&q.state==='tele').length>=2)return false; const A=T+sec(a),B=T+sec(b),gap=sec(1.3);
  if(other&&(L.some(q=>q.kind===other&&q.from-gap<B&&q.to+gap>A)||g.mobs.some(q=>!q.gone&&q!==e&&q.ask&&q.ask.kind===other&&q.ask.T<e.ask.T-.4)))return false;
  L.push({kind,from:A,to:B,e}); e.ask=null; return true; }
// When a thing flying at v (real units per second) can meet a player who runs towards it, or away from it, also during the wind-up of w seconds
const meets=(b,v,w)=>{ const d=Math.abs(g.p.x-b.x),edge=Math.abs((b.f>0?g.hi:g.lo)-b.x)+60; return[Math.max(0,d-70-332*w)/(v+332),Math.min(edge/v,(d+70+332*w)/(v-332))]; };
const mobWind=(b,next,s)=>{ b.next=next; b.state='tele'; b.t=b.full=sec(s); b.k=0; b.hit=0; b.wind=(b.wind||0)+1; g.taught=g.taught||{}; const w=BOSS[b.id].shape[next]; b.lesson=(g.taught[w]=(g.taught[w]||0)+1)<=3; cue('mob_warn',w); };
const mobGo=(b,state,s)=>{ b.state=state; b.t=b.full=sec(s); b.k=0; };
const windK=b=>clamp(1-b.t/b.full,0,1), side1=b=>Math.sign(g.p.x-b.x)||1, inside=(x,m=36)=>clamp(x,g.lo+m,g.hi-m);
const strike=(b,d,st)=>{ if(!b.hit&&g.p.ko<=0&&hurt(d,b.x-b.f*30,st))b.hit=1; };
function dust(x,n=8,v=260,y=FLOOR){ if(!sim)for(let i=0;i<n;i++){ const d=i%2?1:-1; bit(x+d*rnd(26),y-3,d*rnd(v,v*.3),-rnd(130,20),i%3?'#f7dc9a':'#c4ab71',rnd(12,6),rnd(.55,.3)); } }
// Coming in: walking from outside to b.tx, or falling from the sky
function mobEnter(b,dt,v){ b.t=9; if(b.drop){ if(!b.vy)b.vy=60; b.vy+=2300*dt; b.y+=b.vy*dt; if(b.y>=FLOOR){ b.y=FLOOR; b.vy=0; b.drop=0; b.sq=.6; const big=b.max>400; dust(b.x,big?18:10,big?520:300); ring(b.x,FLOOR-4,big?90:46,'#fff2c9',.28); shake(big?14:3); cue('mob_slide'); if(big)sfx('slam'); mobGo(b,'idle',big?.5:rnd(.4,.1)); } return; }
  b.f=Math.sign(b.tx-b.x)||b.f; mobWalk(b,dt,b.f*v); if(Math.abs(b.x-b.tx)<9){ b.f=side1(b); mobGo(b,'idle',b.now?.05:rnd(.45,.05)); } }
function mobWalk(b,dt,v){ b.vx+=(v-b.vx)*Math.min(1,dt*7); b.x+=b.vx*dt; b.walk+=b.vx*b.f*dt*.075; }
// Two enemies on the ground do not stand inside each other
const apart=(b,R)=>{ let q=0; for(const e of g.mobs)if(e!==b&&!e.gone&&e.y===b.y){ const d=b.x-e.x; if(Math.abs(d)<R)q+=(Math.sign(d)||(g.mobs.indexOf(b)>g.mobs.indexOf(e)?1:-1))*(1-Math.abs(d)/R); } return q*150; };
function mobBase(b,dt){ b.turn=(b.turn??b.f)+(b.f-(b.turn??b.f))*Math.min(1,dt*13); b.sq=(b.sq||0)*(1-Math.min(1,dt*9)); b.age=(b.age||0)+dt; b.slow=(b.slow||0)+(b.vx-(b.slow||0))*Math.min(1,dt*8); }

/* ---------- breaking up ---------- */
// pieces: [part, x, y, size, turn]. They fly apart, bounce once and shrink away.
function mobDie(e){ const B=BOSS[e.id],big=e.max>400; if(!sim){ const x=e.x,y=e.y+B.mid,R=big?190:80; eff(big?1:.6,(k,a)=>{ const q=eo(k); if(k<.5)fxGlow('#b04cff',x,y,R*(1+q),R*(1+q),1-k*2); fxWave(x,y,R*(.3+1.1*q),R*(.3+1.1*q),'#b04cff',a,(big?14:10)*(1-k)**1.5); for(let i=0;i<(big?20:10);i++){ const an=fxr(i*5+(x|0))*TAU,d=R*(.3+1.3*q*fxr(i*3)); paint1(i%3?'#ecc8ff':'#b04cff',gem(x+Math.cos(an)*d,y+Math.sin(an)*d+60*k*k,(big?9:6)*(1-k)+.4,an+a*7)); } }); if(big)fxImpact(x,130,FXP.violet,1.4); } e.y0=e.y; e.gib=B.pieces.map(([n,x,y,s,a=0],i)=>({n,s,a,x:x*e.f,y,vx:x*e.f*4+rnd(230,-230)+Math.sign(e.x-g.p.x)*110,vy:-rnd(big?760:600,260)-(i%2)*90,w:rnd(9,-9)})); cue('mob_die'); sfx('pop'); shake(big?16:4); if(!sim)hitstop=Math.max(hitstop,big?.12:.035); const y=e.y+B.mid; burst(e.x,y,'#c25ee2',big?16:6,big?700:460); g.foes=g.foes.filter(f=>f.src!==e||f.k==='mdart'); return big?1.5:.95; }
function drawGone(e){ const T=BOSS[e.id].pieces&&e.max>400?1.5:.95,k=clamp(e.t/T,0,1),c=BOSS[e.id].mid; if(!e.gib)return;
  if(e.t<.2){ const z=1-e.t/.2,R=e.max>400?190:84; at(0,c,()=>{ paint1(INK,star4(0,0,R*z+9,.5,.3)); paint1('#c25ee2',star4(0,0,R*z,.5,.28)); paint1('#ffffff',star4(0,0,R*.6*z,.5+TAU/8,.3)); }); }
  for(const q of e.gib){ let y=q.y+q.vy*e.t+950*e.t*e.t,z=k>.62?1-(k-.62)/.38:1; const low=FLOOR-e.y0-10; let w=q.w; if(y>low){ y=low-Math.abs(Math.sin((y-low)*.02))*16*(1-k); w*=.6; } at(q.x+q.vx*e.t*(1-k*.3),y,()=>mpart(q.n,0,0,q.s),q.a+w*e.t,e.f*z,z); } }

/* ---------- the sheet and small drawing helpers ---------- */
// [box, joint x,y] on the drawn sheet (2560 x 1440)
const MSHEET={ wedge:[[52,132,530,386],291,386], leg:[[670,78,912,430],757,158], pipe:[[1212,30,1344,472],1278,472], horn:[[1590,82,1958,432],1640,256], frame:[[2114,26,2476,474],2295,474], drop:[[184,514,358,914],270,540], hook:[[632,564,920,894],776,894],
  slab:[[1122,500,1432,924],1277,924], keg:[[1594,548,1952,872],1790,710], dart:[[2086,644,2506,778],2296,710], chest:[[36,962,504,1400],270,1400], pipes:[[614,1010,924,1380],769,1380], arm:[[1030,1050,1518,1332],1100,1186], tower:[[1600,928,1974,1416],1787,1416], shank:[[2160,948,2436,1406],2225,1005] };
function mpart(n,x,y,s,a=0,far=0,sx=1,sy=sx){ const own=MSHEET[n],[b,px,py]=own||MSHEET2[n]; at(x,y,()=>part(own?'mobs':'mobs2',[b[0]-5,b[1]-5,b[2]+5,b[3]+5],px,py,s,far),a,sx,sy); }
// Two legs: the hip stays, the foot swings and lifts. k: folded away
const mobLegs=(b,x,y,w,s,k=0,n='leg')=>{ for(const[o,d,far]of[[Math.PI,w,1],[0,-w,0]]){ const a=b.walk*2.2+o,go=clamp(Math.abs(b.slow||0)/60,0,1); mpart(n,x+d,y-Math.max(0,Math.sin(a))*7*go,s,-Math.cos(a)*.5*go+k*1.1,far,1,1-k*.55); } };
// Everything between here and the pieces is drawn facing right; turning goes through a narrow view, not a jump
const mobAt=(b,fn)=>{ if(!ART.ready)return paint1('#6f3392',oval(0,-40,34)); const z=b.turn??b.f,q=(b.sq||0)+b.squash*.22; at(0,0,()=>flashOver(b,fn),0,(Math.abs(z)<.18?.18*(z<0?-1:1):z)*(1+q*.4),1-q*.4); };
const spark=(x,y,r,t,k=1)=>{ if(k<=0)return; paint1('#8d4dbf',star4(x,y,r*k*1.35,t*5,.3)); paint1('#ffffff',star4(x,y,r*k*.8,-t*7,.34)); };

/* ---------- warnings, drawn over everything ---------- */
const RED='#ff3030', chev=(x,y,r,a)=>at(x,y,()=>{ const p=()=>{G.moveTo(-r,r*.55);G.lineTo(0,-r*.55);G.lineTo(r,r*.55);}; line1(p,r*.95,INK); line1(p,r*.5,'#ffffff'); },a);
const lesson=(b,s,x,y)=>{ if(b.lesson&&hintsOn())text(s,x,y,40,'#ffffff'); };
// low and high lines: x0 is at the attacker. The white core runs along the line and arrives when the attack starts.
function warnLine(b,x0,x1,y,up,t){ const k=windK(b),d=Math.sign(x1-x0)||1,l=Math.abs(x1-x0),on=Math.sin(t*26)>-.3||still; G.drawImage(fxBand(RED),Math.min(x0,x1),y-23,l,46);
  for(const[w,c]of[[20,INK],[13,on?RED:'#b12126']])line1(()=>{G.moveTo(x0,y);G.lineTo(x1,y);},w,c); fxDash(x0,y-3,x1,y-3,6,'#ff9944');
  line1(()=>{G.moveTo(x0,y);G.lineTo(x0+d*l*k,y);},5,'#ffffff');
  fxGlow('#ffffff',x0+d*l*k,y,19,13,.83);
  const n=Math.max(1,Math.floor(l/150)); for(let i=0;i<n;i++)chev(x0+d*l*(i+.5)/n,y+(up?-1:1)*(up?26:-26)+(up?-1:1)*((t*1.6)%1)*10,13,up?0:Math.PI); lesson(b,up?'Jump!':'Crouch!',x0+d*Math.min(l*.5,260),y-54); }
const lowLine=(b,x0,x1,t)=>warnLine(b,x0,x1,FLOOR-14,true,t), highLine=(b,x0,x1,t)=>warnLine(b,x0,x1,FLOOR-LINEY,false,t);
function warnColumn(b,x0,x1,y0,t){ const k=windK(b),w=x1-x0,m=(x0+x1)/2,o=G.globalAlpha; G.globalAlpha=.24+.1*Math.sin(t*26); fxWarningArea(x0,y0,w,FLOOR-y0); G.globalAlpha=.5; paint1(RED,()=>G.rect(m-w*k/2,y0,w*k,FLOOR-y0)); G.globalAlpha=o;
  for(const x of[x0,x1])for(const[z,c]of[[12,INK],[6,RED]])line1(()=>{G.moveTo(x,y0);G.lineTo(x,FLOOR);},z,c); for(const d of[-1,1])chev(m+d*(w/2+24+((t*1.6)%1)*10),FLOOR-52,13,d*Math.PI/2); fxWarningOval(m,FLOOR,w/2,9,RED,t,5); lesson(b,'Away!',m,Math.max(y0,FLOOR-190)-24); }

/* ---------- Skid: a wedge on two feet that folds and slides ---------- */
const mobShared={ mob:1, body:[], tip:'Get behind the shield!', die:mobDie, foe:mobFoe };
BOSS.skid={ ...mobShared, name:'Skid', hp:90, dmg:12, x:900,y:FLOOR, mid:-34, top:-104, shape:{slide:'low'}, shadow:b=>b.gone?0:44,
  parts:b=>[{x:b.x,y:b.y-34,r:34},{x:b.x+b.f*32,y:b.y-20,r:20}],
  pieces:[['wedge',0,-24,.2],['leg',-14,-24,.1],['leg',16,-24,.1],['drop',0,-40,.09]],
  step(b,dt,{p,sp}){ mobBase(b,dt); const st=b.state,d=Math.abs(p.x-b.x); b.fold=clamp((b.fold||0)+dt*(st==='tele'||st==='slide'?5:-3.5),0,1);
    if(st==='enter'){ if(!b.drop&&b.x>g.lo+40&&b.x<g.hi-40&&Math.abs(p.x-b.x)<330)b.tx=b.x; return mobEnter(b,dt,330); }
    if(st==='idle'){ b.f=side1(b); const far=d>285?1:d<150?-1:0; mobWalk(b,dt,b.f*far*230*sp+apart(b,95)); b.x=inside(b.x); if(b.t<=0&&d<330&&p.y>FLOOR-150&&mayStrike(b,'low',.7,1.25))mobWind(b,'slide',.7); }
    else if(st==='tele'){ b.vx*=1-dt*9; b.x=inside(b.x-b.f*26*dt); if(b.t<=0){ mobGo(b,'slide',.55); b.from=b.x; cue('mob_slide'); dust(b.x-b.f*30,6,240); } }
    else if(st==='slide'){ const k=1-Math.max(0,b.t)/b.full; b.vx=b.f*SLIDE*2*(1-k)/b.full; b.x=inside(b.from+b.f*SLIDE*k*(2-k)); if(b.t>sec(.1)&&touches(b.x+b.f*12,FLOOR-12,36))strike(b,12); if(!sim&&Math.random()<.5)bit(b.x-b.f*36,FLOOR-4,-b.f*rnd(120),-rnd(120),Math.random()<.4?'#c25ee2':'#ffc12e',rnd(8,4),.35); if(b.t<=0){ b.vx=0; b.sq=-.3; mobGo(b,'rest',.75); } }
    else if(b.t<=0)mobGo(b,'idle',rnd(1.1,.4)/sp); },
  over(b,t){ if(b.gone)return; const f=b.f,C=FXP.violet; if(b.state==='tele'){ const u=windK(b); fxTremble(b.x+f*40,inside(b.x+f*(SLIDE+60),10),C,u,t,.9); fxGather(b.x+f*44,b.y-12,48,C,u,t,9); fxGlint(b.x+f*44,b.y-14,54,b,C); } else if(b.state==='slide'){ const v=1-(1-b.t/b.full)**3; fxGlow(C.m,b.x+f*30,b.y-12,70,30,.8*v); fxSparks(b.x+f*40,b.y-6,f>0?Math.PI+.5:-.5,1.1,120*v,12,C,t,4); for(let i=0;i<4;i++)paint1(i%2?C.l:C.m,poly(b.x-f*20,b.y-6-i*11,b.x-f*(60+90*fxr(i+(t*24|0)))*v,b.y-9-i*11,b.x-f*20,b.y-12-i*11)); } },
  alert(b,t){ if(hintsOn()&&b.state==='tele')lowLine(b,b.x+b.f*46,inside(b.x+b.f*(SLIDE+60),10),t); },
  draw(b,t){ if(b.gone)return drawGone(b); const k=eo(b.fold||0),st=b.state,tele=st==='tele',bob=Math.sin(b.walk*4.4)*2.5*clamp(Math.abs(b.slow||0)/60,0,1)+Math.sin(t*3+b.x)*1.2; mobAt(b,()=>{ if(tele)G.translate(Math.sin(t*70)*2*windK(b)-7*windK(b),0);
      if(st==='slide')for(const i of[3,2,1])alpha(.2*(4-i),()=>paint1('#c25ee2',()=>{G.moveTo(-40-i*26,-44+i*9);G.lineTo(20,-40);G.lineTo(40,-6);G.lineTo(-40-i*26,-8);G.closePath()}));
      mobLegs(b,-4,-27+k*12,15,.1,k); mpart('wedge',2-k*4,-15+k*13+bob*(1-k),.2,-.1*(1-k)+(tele?-.1*windK(b):0)+(st==='rest'?Math.sin(t*20)*.02:0),0,st==='slide'?1.14:1,st==='slide'?.88:1); if(tele)spark(42,-10,13,t,windK(b)); }); } };

/* ---------- Piper: a tall organ pipe with a horn at head height ---------- */
BOSS.piper={ ...mobShared, name:'Piper', hp:110, dmg:14, x:900,y:FLOOR, mid:-70, top:-160, shape:{note:'high'}, shadow:b=>b.gone?0:30,
  parts:b=>[{x:b.x,y:b.y-36,r:25},{x:b.x,y:b.y-72,r:27},{x:b.x,y:b.y-108,r:24}],
  pieces:[['pipe',0,-24,.24],['horn',10,-66,.15],['leg',-9,-24,.085],['leg',9,-24,.085],['drop',0,-90,.09]],
  step(b,dt,{p,sp}){ mobBase(b,dt); const st=b.state,d=Math.abs(p.x-b.x); b.puff=(b.puff||0)*(1-Math.min(1,dt*7));
    if(st==='enter')return mobEnter(b,dt,300);
    if(st==='idle'){ b.f=side1(b); const wall=b.f>0?b.x-g.lo<80:g.hi-b.x<80, go=d>560?1:d<330&&!wall?-1:0; mobWalk(b,dt,b.f*go*105*sp+apart(b,85)); b.x=inside(b.x); if(b.t<=0){ const[a,z]=meets(b,DARTV*.88,.9); if(mayStrike(b,'high',.9+a,.9+z)){ mobWind(b,'note',.9); b.now=0; } } }
    else if(st==='tele'){ b.vx*=1-dt*9; b.puff=windK(b); if(b.t<=0){ mobGo(b,'rest',.8); b.sq=-.5; foe({k:'mdart',src:b,fly:1,x:b.x+b.f*52,y:FLOOR-LINEY,vx:b.f*DARTV,vy:0,r:8,dmg:14}); cue('mob_shot'); if(!sim)for(let i=0;i<6;i++)bit(b.x+b.f*60,FLOOR-LINEY,b.f*rnd(330,60),rnd(130,-130),i%2?'#c25ee2':'#ffffff',rnd(9,4),.3); } }
    else if(b.t<=0)mobGo(b,'idle',rnd(1.7,1)/sp); },
  over(b,t){ if(b.gone||b.state!=='tele')return; const x=b.x+b.f*58,u=windK(b),C=FXP.violet; fxDraught(x,b.f>0?g.hi:g.lo,FLOOR-LINEY,12,C,u,t); fxGather(x,FLOOR-LINEY,62,C,u,t,10,.8); fxGlint(x,FLOOR-LINEY,58,b,C); },
  alert(b,t){ if(hintsOn()&&b.state==='tele')highLine(b,b.x+b.f*54,b.f>0?g.hi:g.lo,t); },
  draw(b,t){ if(b.gone)return drawGone(b); const st=b.state,k=st==='tele'?windK(b):0,rec=st==='rest'?Math.max(0,b.t/b.full*2-1):0,go=clamp(Math.abs(b.slow||0)/60,0,1),hop=Math.abs(Math.sin(b.walk*2.2))*7*go,br=Math.sin(t*3.2+b.x)*.012; mobAt(b,()=>{ mobLegs(b,0,-23,9,.085); const lean=-.1*eo(k)+.12*rec*-1+Math.sin(b.walk*2.2)*.05*go;
      at(0,-14-hop,()=>{ mpart('pipe',0,0,.24,0,0,1+k*.1+br*2,1-k*.06-br*2); },lean); const q=1+.32*k+.18*Math.sin(t*40)*k*.4-.25*rec; mpart('horn',6-8*k-13*rec,-LINEY-hop*.6,.15,0,0,q,q); if(k>0)spark(42+6*k,-LINEY,18,t,k); }); } };

/* ---------- Chime: a hanging triangle that strikes straight down ---------- */
const CHIMEY=FLOOR-300, CHIMEW=60;
BOSS.chime={ ...mobShared, name:'Chime', hp:90, dmg:12, x:900,y:CHIMEY, mid:-8, top:-108, shape:{drop:'col'}, shadow:b=>b.gone?0:34,
  parts:b=>[{x:b.x,y:b.y-20,r:42},{x:b.x,y:b.y+32,r:20}],
  pieces:[['frame',0,54,.25],['drop',0,-34,.15],['hook',0,-52,.1]],
  step(b,dt,{p,sp}){ mobBase(b,dt); const st=b.state; b.sway=(b.sway||0)+(-b.vx*.0011-(b.sway||0))*Math.min(1,dt*6);
    const to=(x,y,v,q)=>{ b.vx+=(clamp((x-b.x)*2.6,-v,v)-b.vx)*Math.min(1,dt*q); b.vy+=(clamp((y-b.y)*3.4,-460,460)-b.vy)*Math.min(1,dt*6); b.x+=b.vx*dt; b.y+=b.vy*dt; };
    if(st==='enter'){ b.t=9; to(b.tx,CHIMEY,420,5); if(Math.abs(b.y-CHIMEY)<26&&b.x>g.lo+30&&b.x<g.hi-30){ b.drop=0; mobGo(b,'idle',rnd(.5,.1)); } return; }
    if(st==='idle'){ to(inside(p.x+(p.vx||0)*.25+apart(b,120)*.6,70),CHIMEY+Math.sin(b.age*2.2)*14,235*sp,3.4); b.x=inside(b.x,60); if(b.t<=0&&Math.abs(b.x-p.x)<230&&mayStrike(b,'col',1,1.2)){ b.lock=inside(p.x,70); mobWind(b,'drop',1); } }
    else if(st==='tele'){ to(b.lock,CHIMEY-34*windK(b),900,11); if(b.t<=0){ b.x=b.lock; b.vx=0; b.vy=300; mobGo(b,'drop',1); cue('mob_strike'); } }
    else if(st==='drop'){ b.vy+=5200*dt; b.y+=b.vy*dt; if(Math.abs(p.x-b.x)<CHIMEW+8&&p.y>b.y-20)strike(b,12); if(b.y>=FLOOR-50){ b.y=FLOOR-50; b.vy=0; b.sq=.7; dust(b.x,10,330); ring(b.x,FLOOR-4,54,'#ecc8ff',.25); shake(5); mobGo(b,'rest',.95); } }
    else if(b.t<=0){ mobGo(b,'idle',rnd(1.9,1.2)/sp); } },
  over(b,t){ if(b.gone||b.state!=='tele')return; const u=windK(b),C=FXP.violet; fxTarget(b.lock,CHIMEW,C,u,t,b.y+50,1); fxGather(b.x,b.y+56,44,C,u,t,8); fxGlint(b.x,b.y+58,56,b,C); },
  alert(b,t){ if(hintsOn()&&b.state==='tele')warnColumn(b,b.lock-CHIMEW,b.lock+CHIMEW,b.y+50,t); },
  draw(b,t){ if(b.gone)return drawGone(b); const st=b.state,k=st==='tele'?windK(b):0,a=st==='rest'?Math.sin(t*26)*.05*Math.max(0,b.t/b.full):(b.sway||0)+Math.sin(t*1.8+b.x)*.05*(1-k); mobAt(b,()=>{ if(st==='drop')for(const[w,c]of[[34,'#8d4dbf'],[16,'#ecc8ff']])alpha(.7,()=>paint1(c,()=>{G.moveTo(-w,-40);G.lineTo(0,-190);G.lineTo(w,-40);G.closePath()}));
      at(0,-58,()=>{ G.translate(Math.sin(t*66)*2*k,0); mpart('hook',0,5,.105); mpart('frame',0,112,.25,0,0,st==='drop'?.86:1,st==='drop'?1.12:1); mpart('drop',0,16,.15,-a*2.4+Math.sin(t*(3+22*k)+b.x)*(.13+.2*k)); if(k>0)spark(0,116,16,t,k); },a); }); } };

/* ---------- Door: a walking shield. Its light is on its back ---------- */
// guard(b,s): what is left of a shot from the front. A planted crystal softens the shield. A blast goes round it.
const guarded=(front,soft)=>(b,s)=>s.w.aoe||s.area||b.broken>0||b.state==='dizzy'||!(s.part==='armor'||s.cry&&(s.x-b.x)*b.f>0)?0:b.mk.crystal?soft:front;
const SHOVE=180, holdFace=(b,dt,s)=>{ if(side1(b)===b.f)b.late=0; else if((b.late=(b.late||0)+dt)>sec(s)){ b.f*=-1; b.late=0; } };
BOSS.door={ ...mobShared, name:'Door', hp:200, dmg:16, x:900,y:FLOOR, mid:-62, top:-158, shape:{shove:'col'}, shadow:b=>b.gone?0:56, guard:guarded(.4,.7),
  parts:b=>[{x:b.x-46*b.f,y:b.y-58,r:20,k:'weak'},{x:b.x+34*b.f,y:b.y-34,r:32,k:'armor'},{x:b.x+34*b.f,y:b.y-94,r:32,k:'armor'},{x:b.x-10*b.f,y:b.y-58,r:36}],
  pieces:[['slab',34,-6,.3],['keg',-14,-58,.2],['leg',-24,-28,.1],['leg',4,-28,.1]],
  step(b,dt,{p,sp}){ mobBase(b,dt); const st=b.state,d=(p.x-b.x)*b.f;
    if(st==='enter')return mobEnter(b,dt,260);
    if(st==='idle'){ holdFace(b,dt,.45); mobWalk(b,dt,(d>130?b.f*135*sp:0)+apart(b,120)); b.x=inside(b.x,60); if(b.t<=0&&d>0&&d<215&&p.y>FLOOR-160&&mayStrike(b,'col',1,1.3))mobWind(b,'shove',1); }
    else if(st==='tele'){ b.vx*=1-dt*9; if(b.t<=0){ mobGo(b,'shove',.28); b.from=b.x; cue('mob_shove'); dust(b.x-b.f*30,8,300); } }
    else if(st==='shove'){ const k=1-Math.max(0,b.t)/b.full; b.x=inside(b.from+b.f*SHOVE*k*(2-k),60); const e=(p.x-b.x)*b.f; if(e>-10&&e<82&&p.y>FLOOR-104)strike(b,16,1); if(b.t<=0){ b.vx=0; b.sq=-.35; dust(b.x+b.f*50,8,260); shake(4); mobGo(b,'rest',.95); b.late=0; } }
    else if(b.t<=0)mobGo(b,'idle',rnd(1.3,.7)/sp); },
  over(b,t){ if(b.gone||b.state!=='tele')return; const C=FXP.violet; fxShove(b.x+b.f*58,inside(b.x+b.f*(SHOVE+82),4),118,C,windK(b),t); fxGlint(b.x+b.f*58,b.y-64,70,b,C); },
  alert(b,t){ if(hintsOn()&&b.state==='tele'){ const a=b.x+b.f*20,c=inside(b.x+b.f*(SHOVE+82),4); warnColumn(b,Math.min(a,c),Math.max(a,c),FLOOR-118,t); } },
  draw(b,t){ if(b.gone)return drawGone(b); const st=b.state,k=st==='tele'?eo(windK(b)):0,go=clamp(Math.abs(b.slow||0)/60,0,1),bob=Math.abs(Math.sin(b.walk*2.2))*4*go,push=st==='shove'?1:st==='rest'?Math.max(0,b.t/b.full*1.6-.6):0; mobAt(b,()=>{ if(k>0)G.translate(Math.sin(t*60)*1.8*k,0); if(st==='shove')for(const i of[2,1])alpha(.35/i,()=>paint1('#ecc8ff',()=>G.rect(-60-i*34,-118+i*10,60,100-i*16)));
      mobLegs(b,-8,-30,15,.105); mpart('keg',-14-5*k+7*push,-58-bob,.2,-.1*k+Math.sin(b.walk*2.2)*.04*go); const o=b.broken>0?Math.min(1,b.broken*3,(3.01-b.broken)*8):0; mpart('slab',34-22*k+18*push+10*o,-5-bob*.6-5*k,.3,-.3*k+.1*push+(.95+.05*Math.sin(t*9))*o,0,1,1); }); } };

/* ---------- Precentor: twice as tall, a horn in one hand, a shield in the other ---------- */
const ROUNDS=[['shot','shove','wave'],['wave','shove','shot']], WAVEV=430;
BOSS.precentor={ ...mobShared, name:'Precentor', hp:750, dmg:20, x:900,y:FLOOR, mid:-118, top:-272, tip:'Wait for the end of its round, or get behind it!', shape:{shot:'high',shove:'col',wave:'low'}, shadow:b=>b.gone?0:84, guard:guarded(.5,.85),
  parts:b=>[...(b.state==='dizzy'?[{x:b.x,y:b.y-104,r:46,k:'weak'}]:[{x:b.x+62*b.f,y:b.y-60,r:42,k:'armor'},{x:b.x+62*b.f,y:b.y-128,r:42,k:'armor'}]),{x:b.x-6*b.f,y:b.y-112,r:56},{x:b.x,y:b.y-(b.state==='dizzy'?168:204),r:36},{x:b.x,y:b.y-42,r:36}],
  pieces:[['chest',0,-62,.26],['pipes',0,-160,.23],['tower',62,-14,.28],['arm',-20,-130,.24],['shank',-24,-76,.165],['shank',24,-76,.165],['drop',0,-110,.16],['hook',-10,-150,.12]],
  step(b,dt,{p,sp}){ mobBase(b,dt); const st=b.state,d=Math.abs(p.x-b.x); b.low=clamp((b.low||0)+dt*(st==='tele'&&b.next==='shot'||st==='dizzy'?4:-3),0,1); b.open=clamp((b.open||0)+dt*(st==='dizzy'?4:-3),0,1);
    if(st==='enter')return mobEnter(b,dt,200);
    if(st==='idle'){ holdFace(b,dt,.3); const L=ROUNDS[(b.round||0)%2],w=L[b.n||0],shove=w==='shove'; mobWalk(b,dt,b.f*(d>(shove?200:420)?shove?170:80:0)*sp); b.x=inside(b.x,90);
      if(b.t<=0&&side1(b)===b.f){ if(w==='shot'){ const[a,z]=meets(b,DARTV*.88,1.1); if(mayStrike(b,'high',1.1+a,1.1+z))mobWind(b,w,1.1); } else if(w==='wave'){ const[a,z]=meets(b,WAVEV*.88,1.1); if(mayStrike(b,'low',1.1+a,1.1+z))mobWind(b,w,1.1); } else if((d<250||b.t<-sec(2.4))&&mayStrike(b,'col',1.1,1.45))mobWind(b,w,1.1); } }
    else if(st==='tele'){ b.vx*=1-dt*9; if(b.t<=0){ if(b.next==='shot'){ foe({k:'mdart',src:b,fly:1,x:b.x+b.f*110,y:FLOOR-LINEY,vx:b.f*DARTV,vy:0,r:8,dmg:20}); cue('mob_shot'); shake(4); if(!sim)for(let i=0;i<10;i++)bit(b.x+b.f*118,FLOOR-LINEY,b.f*rnd(480,60),rnd(200,-200),i%2?'#c25ee2':'#ffffff',rnd(11,5),.35); mobGo(b,'after',.55); }
        else if(b.next==='wave'){ foe({k:'wave',src:b,ground:1,x:b.x+b.f*70,y:FLOOR,vx:b.f*WAVEV,vy:0,r:20,dmg:20}); sim||fxImpact(b.x+b.f*56,90,FXP.violet,1.5); sfx('slam'); shake(11); b.sq=.5; dust(b.x+b.f*50,14,420); mobGo(b,'after',.7); }
        else { mobGo(b,'shove',.34); b.from=b.x; cue('mob_shove'); dust(b.x-b.f*40,12,360); } } }
    else if(st==='shove'){ const k=1-Math.max(0,b.t)/b.full; b.x=inside(b.from+b.f*210*k*(2-k),90); const e=(p.x-b.x)*b.f; if(e>-10&&e<118&&p.y>FLOOR-150)strike(b,20); if(b.t<=0){ b.vx=0; shake(8); dust(b.x+b.f*70,12,340); mobGo(b,'after',.8); } }
    else if(st==='after'){ if(b.t<=0){ b.n=(b.n||0)+1; if(b.n>=3){ b.n=0; b.round=(b.round||0)+1; b.vx=0; b.sq=.4; cue('mob_die'); mobGo(b,'dizzy',2); } else mobGo(b,'idle',.55/sp); } }
    else if(b.t<=0)mobGo(b,'idle',.7/sp); },
  over(b,t){ if(b.gone)return; const f=b.f,e=f>0?g.hi:g.lo,C=FXP.violet,u=windK(b); if(b.state==='tele'){ if(b.next==='shot'){ fxDraught(b.x+f*116,e,FLOOR-LINEY,13,C,u,t); fxGather(b.x+f*116,FLOOR-LINEY,92,C,u,t,14,.8); fxGlint(b.x+f*116,FLOOR-LINEY,84,b,C); } else if(b.next==='wave'){ fxTremble(b.x+f*40,e,C,u,t,1.1); fxGather(b.x+f*60,FLOOR-20-40*u,80,C,u,t,12); fxGlint(b.x+f*56,FLOOR-24,84,b,C); } else { fxShove(b.x+f*96,inside(b.x+f*330,4),170,C,u,t); fxGlint(b.x+f*96,b.y-90,90,b,C); } }
    else if(b.state==='dizzy'){ const y=b.y-104,T=fxT(t); fxGlow(C.m,b.x,y,110,110,.4); for(const o of[0,.5]){ const q=(T*1.3+o)%1; line1(oval(b.x,y,40+56*q),5*(1-q)+.5,q<.3?'#ffffff':C.l); } fxSparks(b.x,y,-Math.PI/2,2.8,140,10,C,t,1.6); } },
  alert(b,t){ if(b.state!=='tele'||!hintsOn())return; const f=b.f,e=f>0?g.hi:g.lo; if(b.next==='shot')highLine(b,b.x+f*112,e,t); else if(b.next==='wave')lowLine(b,b.x+f*70,e,t); else { const a=b.x+f*20,c=inside(b.x+f*330,4); warnColumn(b,Math.min(a,c),Math.max(a,c),FLOOR-170,t); } },
  draw(b,t){ if(b.gone)return drawGone(b); const st=b.state,w=st==='tele'?b.next:0,k=w?eo(windK(b)):0,low=eo(b.low||0),op=eo(b.open||0),go=clamp(Math.abs(b.slow||0)/60,0,1),bob=Math.sin(b.walk*4.4)*4*go+Math.sin(t*2.1)*2,push=st==='shove'?1:st==='after'&&b.next==='shove'?b.t/b.full:0,kick=st==='after'&&b.next==='shot'?b.t/b.full:0,lift=w==='wave'?k:0; mobAt(b,()=>{ if(k>0)G.translate(Math.sin(t*60)*2*k,0); const y=-60+low*13+bob-lift*13,lean=-.07*k*(w==='shove'?2:1)+.12*push+.13*op;
      // legs: the front one is raised high before the wave
      for(const[d,o,far]of[[24,Math.PI,1],[-22,0,0]]){ const a=b.walk*2.2+o,up=far?lift:0; mpart('shank',d,y-14-Math.max(0,Math.sin(a))*9*go-up*24,.165,-Math.cos(a)*.38*go-up*.75,far,1,1-low*.22); }
      at(0,y,()=>{ const arm=low*(1-op); mpart('chest',0,0,.26); if(op>0)alpha(op,()=>{ spark(0,-62,40+Math.sin(t*9)*5,t*.4); }); mpart('pipes',0,-100+op*9,.23,op*.24+Math.sin(t*2.4)*.02,0,1,1+(w==='shot'?.1*Math.sin(t*34)*k:0)+.03*Math.sin(t*4)); },lean);
      const sx0=62-24*k*(w==='shove'?1:0)+36*push+op*26; mpart('tower',sx0,y+44-bob*.5-(w==='shove'?8*k:0)+op*8,.28,(w==='shove'?-.28*k:0)+.08*push+op*1.32);
      // the horn: carried high beside the shield, laid level in front of it to shoot, dropped when it is open
      const aim=low*(1-op); mpart('arm',-14+22*aim-kick*20,y-70+(-LINEY-y+70)*aim+op*6,.25,(-.42+.42*aim)*(1-op)+op*2.3,0,1+.1*k*(w==='shot'?1:0)); if(w==='shot')spark(112,-LINEY,28,t,k); if(w==='wave')spark(34,-18-24*k,24,t,k); }); } };

/* ---------- what they throw ---------- */
function mobFoe(f,t){ const d=Math.sign(f.vx)||1; if(f.k==='mdart')at(0,0,()=>{ const l=Math.min(150,30+f.age*700),T=fxT(t); fxGlow('#b04cff',-10,0,80,26,.7); for(const[z,q,c]of[[9,1,INK],[6.6,.96,'#7a26d8'],[4.4,.8,'#b04cff'],[2,.6,'#ffffff']])paint1(c,poly(6,-z,-l*q-Math.sin(T*46)*8,0,6,z)); for(const o of[0,Math.PI])line1(()=>{ for(let i=0;i<=8;i++){ const x=4-i*l*.09,y=Math.sin(T*40+i*.9+o)*(3+i*1.1); i?G.lineTo(x,y):G.moveTo(x,y); } },2.2,o?'#ecc8ff':'#b04cff'); mpart('dart',0,0,.15,0,0,1,1+.12*Math.sin(t*40)); },0,d,1);
  else { fxFront(t,f.age,FXP.violet,44); for(const[x,z,a]of[[-32,.6,-.3],[-10,.86,.05]])at(x,8,()=>mpart('drop',0,-20,.17),Math.PI+a,z*(.86+.14*Math.sin(t*30+x)),z); } }
// "Get behind the shield!" and the like are lessons too
for(const id in BOSS){ const s=BOSS[id].tip; Object.defineProperty(BOSS[id],'tip',{get:()=>hintsOn()?s:'',enumerable:true,configurable:true}); }
