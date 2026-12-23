// Six more servants of the bell, for the later stages. They work like those in mobs.js and share its helpers. Drawn from one sheet, img/anime-mobs2.webp.
// For the stage table (hp before TOUGH; a unit is 2 cm, 50 units are one metre):
//   id       hp   how it comes in                         what it does
//   censer   70   'L' 'R' walks, number = falls in         throws a coal: 3 m of floor burn for 5 s. Platforms are safe. At most three fires at once
//   vane     60   'L' 'R' flies in, number = from above    diagonal dive through the place where the hero stood, then hangs open for 1.3 s
//   herald   90   'L' 'R' or number                        banner: everyone else within 8 m takes 40% less. Put it into waves with others; alone it only has a weak gong
//   mortar  110   'L' 'R' or number                        three shells 180 apart (90 of safe floor between them), hops away from anyone closer than 4 m
//   marshal 800   'L' 'R' or number (elite)                lance charge, 16 m there and back, then 2 s open. Stamps when you are close. Wants an arena of 1,300 or more
//   cantrix 700   'L' 'R' flies in, number = from above    (elite) beam at head height, then two orbs (enemies of their own, id 'orb', never call them), then 2 s open
// While marshal rides or cantrix sings, mayStrike keeps attacks of the opposite height away.
Object.assign(DEFS,{marshal:320,cantrix:260,orb:100});
const FOET=.88, fsec=s=>s*FOET; // what is thrown runs at .88 of real time (game.js)

/* ---------- the sheet and drawing helpers ---------- */
// [box, joint x,y, second joint x,y ...] on the drawn sheet (2560 x 1440)
const MSHEET2={
  bowl:[[200,1259,414,1412],307,1383,257,1396,356,1396], lid:[[393,1053,586,1240],489,1234], stilt:[[1537,1053,1587,1233],1563,1077,1563,1210], spike:[[759,1053,802,1239],780,1075,780,1233], coal:[[696,1259,875,1388],786,1323], cock:[[1205,1053,1368,1235],1282,1190], wing:[[432,1259,678,1398],457,1333],
  sickle:[[820,1053,1000,1236],978,1213], arrow:[[893,1259,1147,1331],1022,1293], gong:[[604,1053,741,1240],616,1085,681,1182], coat:[[1982,735,2081,928],2032,820], helm:[[1386,1053,1519,1234],1455,1222], limb:[[2205,735,2274,925],2237,756,2248,905], flag:[[1018,1053,1187,1236],1101,1065],
  sun:[[2099,735,2187,928],2143,818], toad:[[18,1053,246,1241],132,1218,82,1078], haunch:[[1605,1053,1821,1229],1649,1093], paw:[[18,1259,182,1416],47,1289], bomb:[[2292,735,2450,924],2373,844], boot:[[264,1053,375,1241],291,1079,291,1236], horse:[[1085,735,1572,1020],1328,895,1127,895,1530,891],
  neck:[[588,18,994,377],695,347], mane:[[2103,404,2525,708],2477,448], plate:[[18,18,321,386],174,327,170,47], gaskin:[[1426,18,1624,372],1535,76,1518,340], hoof:[[1933,18,2108,358],1995,61,2015,353], visor:[[1012,18,1408,374],1171,352], greave:[[1642,18,1915,365],1682,76],
  lance:[[1839,1053,2417,1225],1951,1137,2413,1137], pennon:[[1590,735,1964,969],1608,851], fist:[[286,735,679,1025],367,798,627,932], crest:[[339,18,570,383],458,204], mask:[[711,404,952,714],852,698], song:[[970,404,1210,714],1111,698], bust:[[1651,404,1890,709],1771,695],
  halo:[[2126,18,2478,343],2305,181], puff:[[1908,404,2085,709],2011,431,1999,687], hand:[[449,404,693,715],505,432,651,654], robe1:[[18,404,240,717],130,428], robe2:[[258,404,431,716],345,422], hips:[[697,735,1067,1024],881,748], cage:[[1382,404,1633,710],1508,574],
  bells:[[18,735,268,1035],144,767], robe3:[[1228,404,1364,711],1297,420] };
const box2=b=>[b[0]-5,b[1]-5,b[2]+5,b[3]+5];
// A limb between two points; it is scaled so that both joints of the drawing fit
const limb2=(n,l,x1,y1,x2,y2,far=0,w=1)=>{ const[b,ax,ay,bx,by]=MSHEET2[n]; bone('mobs2',[box2(b),ax,ay,bx,by,l,w],x1,y1,x2,y2,far); };
const legs2=(n1,l1,n2,l2,hx,hy,fx,fy,dir,far,w=1)=>{ const[kx,ky,ax,ay]=joint(hx,hy,fx,fy,l1,l2,dir); limb2(n2,l2,kx,ky,ax,ay,far,w); limb2(n1,l1,hx,hy,kx,ky,far,w); };
// Cloth: strips, each turned a little further than the one before. a(i): turn of strip i. down: it hangs, otherwise it flies to the right
function cloth2(n,x,y,s,N,a,{far=0,z=1,down=1}={}){ const[b,px,py]=MSHEET2[n],L=((down?b[3]:b[2])-(down?py:px))/N; G.save(); G.translate(x,y); down?G.scale(1,z):G.scale(z,1); for(let i=0;i<N;i++){ G.rotate(a(i)); const o=(down?py:px)+i*L,p=i?o:(down?b[1]:b[0])-5,q=i<N-1?o+L+7:(down?b[3]:b[2])+5; part('mobs2',down?[b[0]-5,p,b[2]+5,q]:[p,b[1]-5,q,b[3]+5],down?px:o,down?o:py,s,far); down?G.translate(0,L*s):G.translate(L*s,0); } G.restore(); }
const rod2=(x0,y0,x1,y1,w=4)=>{ for(const[z,c]of[[w+4,INK],[w,'#c98a36'],[w*.35,'#f4cf85']])line1(()=>{G.moveTo(x0,y0);G.lineTo(x1,y1);},z,c); };
// A foot on the ground: ph is the step, A half the stride, up how high it lifts
const foot2=(ph,A,up)=>[-Math.cos(ph)*A,-Math.max(0,Math.sin(ph))*up];
// mobBase, and in addition: b.ph steps that fit the ground (A: half a stride), b.hang: a pendulum that everything loose hangs on, b.dir: which way it leans
function base2(b,dt,A=18){ mobBase(b,dt); b.ph=(b.ph||0)+b.vx*b.f*dt*Math.PI/(2*A); const ax=(b.vx-(b.was??b.vx))/dt; b.was=b.vx; b.hv=(b.hv||0)+(-(b.hang||0)*70-(b.hv||0)*5-clamp(ax*b.f,-3000,3000)*.012)*dt; b.hang=clamp((b.hang||0)+b.hv*dt,-1.1,1.1); }
const going=b=>clamp(Math.abs(b.slow||0)/60,0,1), ease2=k=>k*k*(3-2*k), toward=(b,f,to,dt,v)=>{ b[f]=(b[f]??to)+(to-(b[f]??to))*Math.min(1,dt*v); };
const fly2=(b,dt,x,y,v,q)=>{ b.vx+=(clamp((x-b.x)*2.6,-v,v)-b.vx)*Math.min(1,dt*q); b.vy+=(clamp((y-b.y)*3.4,-460,460)-b.vy)*Math.min(1,dt*6); b.x+=b.vx*dt; b.y+=b.vy*dt; };
function flyIn(b,dt,y,v){ b.t=9; b.f=side1(b); fly2(b,dt,b.tx,y,v,5); if(Math.abs(b.y-y)<30&&Math.abs(b.x-b.tx)<60&&b.x>g.lo+30&&b.x<g.hi-30){ b.drop=0; mobGo(b,'idle',rnd(.6,.2)); } }
const apartAir=(b,R)=>g.mobs.reduce((q,e)=>{ const d=b.x-e.x; return e===b||e.gone||Math.abs(e.y-b.y)>90||Math.abs(d)>R?q:q+(Math.sign(d)||(g.mobs.indexOf(b)>g.mobs.indexOf(e)?1:-1))*(1-Math.abs(d)/R); },0)*150;
const others=b=>g.mobs.filter(e=>e!==b&&!e.gone&&e.id!=='orb'&&!shut(e));
const small2={ ...mobShared, tip:'' };

/* ---------- Censer: a burning bowl on stilts ---------- */
const FIREW=75, CENSER={hip:-76,thigh:40,shin:42};
BOSS.censer={ ...small2, name:'Censer', hp:70, dmg:12, x:900,y:FLOOR, mid:-98, top:-186, shape:{toss:'col'}, shadow:b=>b.gone?0:34, foe:foe2, foeStep:foeStep2,
  parts:b=>[{x:b.x,y:b.y-98,r:32},{x:b.x,y:b.y-136,r:22},{x:b.x,y:b.y-46,r:22}],
  pieces:[['bowl',0,-80,.3],['lid',0,-112,.3],['stilt',-14,-60,.3],['stilt',14,-60,.3],['spike',-14,-24,.28],['spike',14,-24,.28],['coal',0,-96,.14],['coal',10,-90,.1]],
  die(e){ for(const f of g.foes)if(f.own===e)f.life=Math.min(f.life,f.age+.45); return mobDie(e); },
  step(b,dt,{p,sp}){ base2(b,dt,17); const st=b.state,d=Math.abs(p.x-b.x); b.jolt=(b.jolt||0)*(1-Math.min(1,dt*5));
    if(st==='enter')return mobEnter(b,dt,200);
    if(st==='idle'){ b.f=side1(b); const wall=b.f>0?b.x-g.lo<80:g.hi-b.x<80, go=d>540?1:d<300&&!wall?-1:0; mobWalk(b,dt,b.f*go*72*sp+apart(b,90)); b.x=inside(b.x); if(b.t<=0&&d<680&&g.foes.filter(f=>f.k==='fire'||f.k==='coal').length<3&&mayStrike(b,'col',1.75,2.1)){ b.lock=p.x; mobWind(b,'toss',1.1); cue('mob_lid'); } }
    else if(st==='tele'){ b.vx*=1-dt*9; if(b.t>b.full*.42){ b.lock+=(inside(p.x,40)-b.lock)*Math.min(1,dt*9); b.f=Math.sign(b.lock-b.x)||b.f; } if(b.t<=0){ const T=.8,G0=1750,x=b.x+b.f*12,y=b.y-128; foe({k:'coal',src:b,fly:1,g:G0,x,y,vx:(b.lock-x)/T,vy:(FLOOR-y-.5*G0*T*T)/T,r:10,dmg:12}); mobGo(b,'rest',1); b.jolt=1; b.sq=-.35; cue('mob_shot'); if(!sim)for(let i=0;i<9;i++)bit(x,y,b.f*rnd(260,-20),-rnd(330,80),i%3?'#ff8a1e':'#fff0b8',rnd(9,4),.5); } }
    else if(b.t<=0)mobGo(b,'idle',rnd(2.2,1.3)/sp); },
  over(b,t){ if(b.gone||b.state!=='tele')return; const u=windK(b),C=FXP.amber,x0=b.x+b.f*12,y0=b.y-132,L=b.lock-x0,T=fxT(t),late=u>.86,Y=k=>y0+(FLOOR-y0)*k*k-470*k*(1-k)*.62;
    fxGlow(C.m,x0,y0,46+30*u,46+30*u,.4+.4*u); // the way the coal will take: drops of light that run along it
    const n=16; for(let i=0;i<n;i++){ const k=((i+T*3.2)%n)/n; if(k>u*1.7)continue; const z=(3+4.5*u)*(1-.35*k); paint1(INK,oval(x0+L*k,Y(k),z+2)); paint1(late?'#ffffff':i%2?C.l:C.m,oval(x0+L*k,Y(k),z)); }
    fxGlow(C.m,b.lock,FLOOR,FIREW*1.3,20+18*u,.3+.5*u); for(const[z,c]of[[8,INK],[4,late?'#ffffff':C.m]])line1(()=>G.ellipse(b.lock,FLOOR+2,FIREW*eo(Math.min(1,u*3)),9,0,0,TAU),z,c); line1(()=>G.ellipse(b.lock,FLOOR+2,FIREW*(1-u)+4,2+7*(1-u),0,0,TAU),3,C.l); fxGlint(x0,y0+6,52,b,C); },
  alert(b,t){ if(hintsOn()&&b.state==='tele')warnColumn(b,b.lock-FIREW,b.lock+FIREW,FLOOR-90,t); },
  draw(b,t){ if(b.gone)return drawGone(b); const T=(b.age||0)+b.x*.01,st=b.state,k=st==='tele'?windK(b):0,wind=ease2(Math.min(1,k*1.5)),j=b.jolt||0,go=going(b),C=CENSER; mobAt(b,()=>{
      const hy=C.hip+wind*17-j*7+Math.abs(Math.sin(b.ph||0))*-4*go+Math.sin(T*2.6)*1.6, hx=-4*wind+j*7, tilt=-.2*wind+.42*j+Math.sin(b.ph||0)*.05*go+(b.hang||0)*.12, leg=(o,x,far)=>{ const[a,y]=foot2((b.ph||0)+o,17*go,15); legs2('stilt',C.thigh,'spike',C.shin,x+hx,hy+3,x*1.25+a+hx*.2,y,-1,far); };
      leg(Math.PI,13,1); leg(0,-13,0);
      at(hx,hy-2,()=>{ const lift=st==='tele'?eo(Math.min(1,k*4))*20+Math.sin(T*46)*2.6*k:j>.02?20*j:0, open=st==='tele'?.35+.5*wind:.85*j;
        if(k>0||j>.1){ fxGlow('#ff8a1e',0,-46,44*Math.max(k,j),50*Math.max(k,j),.9); for(let i=0;i<5;i++){ const q=(T*2.2+fxr(i*7))%1,x=(i-2)*8+Math.sin(T*9+i)*3,h=(14+30*k)*(1-q*.4)*(.6+.5*fxr(i)); paint1(i%2?'#ff512a':'#ffc12e',poly(x-6*(1-q*.5),-32,x+Math.sin(T*14+i)*5,-34-h,x+6*(1-q*.5),-32)); } if(k>.45)mpart('coal',0,-30-26*ease2((k-.45)/.55),.13,T*2,0,1+.08*Math.sin(T*30)); }
        at(-28,-36-lift,()=>mpart('lid',28,0,.3),-open+(st==='rest'?Math.sin(b.t*30)*.06*(b.t/b.full):Math.sin((b.ph||0)*2)*.03*go)); // its hinge is behind
        mpart('bowl',0,0,.3); fxGlow('#ff8a1e',0,-20,30,18,.35+.2*Math.sin(T*7)+.3*k); },tilt);
      for(let i=0;i<4;i++){ const q=(T*.55+i/4)%1,x=hx+Math.sin(q*6+i*2+T)*7*q-(b.slow||0)*b.f*.25*q; alpha(.5*(1-q)*Math.min(1,q*6),()=>paint1(i%2?'#b9a9c9':'#8d7fa3',oval(x,hy-84-q*46,3+8*q))); } }); } };

/* ---------- Vane: an iron weathercock that dives ---------- */
const VANEY=FLOOR-285;
BOSS.vane={ ...small2, name:'Vane', hp:60, dmg:14, x:900,y:VANEY, mid:-6, top:-92, shape:{dive:'col'}, shadow:b=>b.gone?0:30, foe:foe2,
  parts:b=>b.state==='rest'?[{x:b.x,y:b.y-6,r:36,k:'weak'}]:[{x:b.x+b.f*8,y:b.y-10,r:32},{x:b.x-b.f*28,y:b.y-6,r:24}],
  pieces:[['cock',0,-8,.36],['wing',-6,-14,.36],['wing',6,-10,.34],['sickle',-24,4,.34],['arrow',0,20,.46]],
  step(b,dt,{p,sp}){ base2(b,dt); const st=b.state; b.flap=(b.flap||0)+dt*(st==='rest'?22:st==='dive'?0:7.5+Math.min(5,Math.abs(b.vx)*.02)); toward(b,'fold',st==='tele'||st==='dive'?1:0,dt,9); toward(b,'pitch',st==='dive'||st==='climb'?Math.atan2(b.vy,Math.abs(b.vx)||1)*(st==='climb'?.7:1):st==='tele'?b.aim*.8:st==='rest'?Math.sin(b.age*11)*.35*(b.t/b.full):clamp(b.vx*b.f*.0012,-.3,.3),dt,st==='climb'?14:10);
    if(st==='enter')return flyIn(b,dt,VANEY,430);
    if(st==='idle'){ const s=Math.sign(b.x-p.x)||1,room=s>0?g.hi-p.x>240:p.x-g.lo>240; b.f=side1(b); fly2(b,dt,inside(p.x+(room?s:-s)*255+apartAir(b,170),60),VANEY+Math.sin(b.age*2.6)*16,260*sp,3); b.x=inside(b.x,50); const d=Math.abs(p.x-b.x); if(b.t<=0&&d>110&&d<430&&mayStrike(b,'col',1,1.5)){ b.lock=inside(p.x,60); b.f=Math.sign(b.lock-b.x)||1; const a=Math.atan2(FLOOR-58-b.y,Math.abs(b.lock-b.x)); b.aim=clamp(a,.5,1.25); mobWind(b,'dive',1); b.hx=b.x; b.hy=b.y; } }
    else if(st==='tele'){ const k=ease2(windK(b)),q=46*k; b.vx=b.vy=0; b.x=inside(b.hx-b.f*Math.cos(b.aim)*q,40); b.y=b.hy-Math.sin(b.aim)*q; if(b.t<=0){ const a=Math.atan2(FLOOR-58-b.y,Math.abs(b.lock-b.x)); mobGo(b,'dive',1); b.vx=b.f*Math.cos(a)*1180; b.vy=Math.sin(a)*1180; cue('mob_dive'); } }
    else if(st==='dive'){ b.x=inside(b.x+b.vx*dt,40); b.y+=b.vy*dt; if(touches(b.x,b.y,31))strike(b,14); if(b.y>=FLOOR-56){ b.y=FLOOR-56; mobGo(b,'climb',.6); dust(b.x,8,340); sfx('clink'); shake(4); if(!sim)for(let i=0;i<8;i++)bit(b.x,FLOOR-6,b.f*rnd(420,80),-rnd(200,40),i%2?'#ffc12e':'#ffffff',rnd(7,3),.35); } }
    else if(st==='climb'){ b.vy=Math.max(-640,b.vy-6200*dt); b.vx*=1-dt*2.4; b.x=inside(b.x+b.vx*dt,40); b.y=Math.min(FLOOR-54,b.y+b.vy*dt); if(b.y>FLOOR-90&&touches(b.x,b.y,28))strike(b,14); if(b.y<FLOOR-175||b.t<=0){ mobGo(b,'rest',1.3); b.sq=.4; } }
    else { b.vx*=1-dt*4; b.vy+=((FLOOR-150-b.y)*5-b.vy)*Math.min(1,dt*4); b.x=inside(b.x+b.vx*dt,40); b.y+=b.vy*dt; if(b.t<=0)mobGo(b,'idle',rnd(1.8,1.1)/sp); } },
  over(b,t){ if(b.gone)return; const C=FXP.sea,T=fxT(t); if(b.state==='tele'){ const u=windK(b),a=Math.atan2(FLOOR-58-b.y,Math.abs(b.lock-b.x)),L=(FLOOR-58-b.y)/Math.sin(a),late=u>.84; at(b.x,b.y,()=>{ // a thread of wind along the way it will come
        for(let i=0;i<9;i++){ const q=(T*(1.3+u)+fxr(i*5))%1,x=60+(L-60)*q,l=(26+60*u)*(1-q*.4),y=(fxr(i*3+((T*(1.3+u)+fxr(i*5))|0))-.5)*(34-16*u); if(q<u*1.6)line1(()=>{G.moveTo(x,y);G.lineTo(Math.min(L,x+l),y);},1.6+1.6*u,i%2?C.l:C.m); }
        const E=60+(L-60)*Math.min(1,u*1.8); for(const[w,c]of[[5.5,INK],[2.6,late?'#ffffff':C.l]])line1(()=>{G.moveTo(56,0);for(let i=1;i<=12;i++)G.lineTo(56+(E-56)*i/12,Math.sin(i*1.6-T*18)*3.4*(1-u));},w,c); },a*b.f,b.f,1);
      const x=b.lock; for(const[z,c]of[[7,INK],[3.4,late?'#ffffff':C.m]])line1(()=>G.ellipse(x,FLOOR+2,44-14*u,8,0,T*3,T*3+4.6),z,c); fxGlint(b.x+b.f*30*Math.cos(b.aim),b.y+30*Math.sin(b.aim),58,b,C); }
    else if(b.state==='dive'){ const a=Math.atan2(b.vy,b.vx); at(b.x,b.y,()=>{ for(let i=0;i<6;i++){ const y=(i-2.5)*12,l=70+110*fxr(i+(T*30|0)); paint1(i%2?C.l:'#ffffff',poly(-18,y-2.5,-18-l,y*.6,-18,y+2.5)); } line1(()=>{G.moveTo(-10,-34);G.quadraticCurveTo(64,0,-10,34);},4,'#ffffff'); },a); }
    else if(b.state==='rest'){ const a=Math.min(1,b.t*4),y=b.y-52; for(let i=0;i<3;i++){ const q=T*5+i*TAU/3; alpha(a,()=>{ paint1(INK,star4(b.x+Math.cos(q)*34,y+Math.sin(q)*9,11,q,.4)); paint1(i?'#ffe08a':'#ffffff',star4(b.x+Math.cos(q)*34,y+Math.sin(q)*9,8,q,.38)); }); } } },
  alert(b,t){ if(hintsOn()&&b.state==='tele')warnColumn(b,b.lock-60,b.lock+60,FLOOR-110,t); },
  draw(b,t){ if(b.gone)return drawGone(b); const st=b.state,F=b.fold||0,k=st==='tele'?windK(b):0,beat=Math.sin(b.flap||0),fl=beat*.75+.45,shut2=st==='tele'?1.25+Math.sin(b.age*60)*.05*k:.22, a=fl*(1-F)+shut2*F, bob=-beat*5*(1-F); mobAt(b,()=>at(0,bob,()=>{
      mpart('sickle',-20,8,.36,-.12-(b.hang||0)*.5+.1*Math.sin(b.age*5)+.35*F*(st==='dive'?1:0)); mpart('wing',6,-14,.36,a*.92+.16,1,-1,1); // the far wing
      at(0,20,()=>mpart('arrow',4,0,.5,0,0,1,1),st==='rest'?Math.sin(b.age*17)*.5*(b.t/b.full):Math.sin(b.age*3)*.05*(1-F)); mpart('cock',8,1,.46,-.06*k); mpart('wing',-6,-6,.4,a,0,-1,1+.12*Math.abs(Math.cos(b.flap||0))*(1-F));
      if(k>0)spark(66,20,15,t,k); },b.pitch||0)); } };

/* ---------- Herald: its banner shields all the others ---------- */
const WARDR=400, WARDK=.6;
const wards=(h,e)=>h!==e&&h.id==='herald'&&!h.gone&&h.state==='stand'&&Math.abs(h.x-e.x)<=WARDR;
// What is left of a hit on e, of any kind (damage in weapons.js)
const wardCut=e=>e.id!=='herald'&&e.id!=='orb'&&g.mobs.some(h=>wards(h,e))?WARDK:1;
BOSS.herald={ ...small2, name:'Herald', hp:90, dmg:8, x:900,y:FLOOR, mid:-80, top:-222, shape:{gong:'col'}, shadow:b=>b.gone?0:32, foe:foe2,
  parts:b=>[{x:b.x,y:b.y-50,r:24},{x:b.x,y:b.y-92,r:26},{x:b.x,y:b.y-136,r:20}],
  pieces:[['coat',0,-80,.46],['helm',0,-122,.25],['boot',-9,-44,.27],['boot',9,-44,.27],['limb',14,-104,.27],['flag',24,-170,.42],['sun',26,-190,.3],['gong',-20,-90,.26]],
  // a Burst goes off on it: the banner falls
  burst(b){ if(b.gone||b.state==='enter')return; if(b.state==='raise'||b.state==='stand'){ sfx('pop'); if(!sim){ const x=b.x+b.f*26; eff(.6,(k,a)=>{ for(let i=0;i<14;i++){ const q=fxr(i*5)*TAU,d=30+150*eo(k)*fxr(i*3+1); paint1(i%2?'#ffc12e':'#fff0b8',gem(x+Math.cos(q)*d,FLOOR-190+Math.sin(q)*d+90*k*k,9*(1-k)+.5,q+a*8)); } }); } } b.vx=0; b.again2=2.4; b.sq=.5; mobGo(b,'dizzy',2); },
  step(b,dt,{p,sp}){ base2(b,dt,15); const st=b.state,d=Math.abs(p.x-b.x),L=others(b),by=L.filter(e=>Math.abs(e.x-b.x)<WARDR-40); toward(b,'up',st==='stand'?1:0,dt,st==='stand'?16:7); toward(b,'limp',st==='dizzy'?1:0,dt,8); b.again2=Math.max(0,(b.again2||0)-dt); b.swing=(b.swing||0)*(1-Math.min(1,dt*3));
    if(st==='enter')return mobEnter(b,dt,240);
    if(st==='idle'){ b.f=side1(b); const wall=b.f>0?b.x-g.lo<70:g.hi-b.x<70; let v; if(L.length){ const m=L.reduce((s,e)=>s+e.x,0)/L.length-b.f*90; v=d<330&&!wall?-b.f*150:Math.abs(m-b.x)>60?Math.sign(m-b.x)*150:0; } else v=d>115?b.f*125:0;
      mobWalk(b,dt,v*sp+apart(b,80)); b.x=inside(b.x); if(b.t<=0&&by.length&&!b.again2){ b.vx=0; mobGo(b,'raise',1); cue('mob_banner'); } else if(b.t<=0&&!L.length&&d<150&&p.y>FLOOR-150&&mayStrike(b,'col',.9,1.05))mobWind(b,'gong',.9); }
    else if(st==='raise'){ b.vx*=1-dt*9; if(b.t<=0){ mobGo(b,'stand',9); b.lone=0; b.sq=-.4; shake(3); if(!sim)for(const e of others(b))if(Math.abs(e.x-b.x)<=WARDR)ring(e.x,e.y+BOSS[e.id].mid,70,'#ffe08a',.4); } }
    else if(st==='stand'){ b.vx*=1-dt*9; b.t=9; b.f=side1(b); b.lone=L.some(e=>Math.abs(e.x-b.x)<=WARDR)?0:(b.lone||0)+dt; if(b.lone>.5){ b.again2=.8; mobGo(b,'idle',.5); } }
    else if(st==='tele'){ b.vx*=1-dt*9; if(b.t<=0){ mobGo(b,'rest',1); b.swing=1; cue('bell1'); if(!sim){ const x=b.x; eff(.45,k=>{ const e=eo(k); for(const[w,c]of[[13,INK],[7,'#ffc12e'],[3,'#ffffff']])line1(()=>G.ellipse(x,FLOOR-52,130*e,66*e,0,0,TAU),w*(1-k)+.3,c); }); } if(d<130&&p.y>FLOOR-105)strike(b,8); } }
    else if(b.t<=0)mobGo(b,'idle',(st==='dizzy'?.4:rnd(1.8,1.1))/sp); },
  over(b,t){ if(b.gone)return; const C=FXP.gold,T=fxT(t),x=b.x+b.f*(b.state==='raise'?56:30),y=b.y-(b.state==='raise'?192:244);
    if(b.state==='raise'){ const u=windK(b); fxGlow(C.m,x,y+30,60+50*u,60+50*u,.3+.4*u); for(let i=0;i<3;i++){ const q=(u*1.7+i/3)%1; if(u*1.7+i/3>.33)for(const[w,c]of[[6.5,INK],[3.4,q>.8?'#ffffff':C.m]])line1(()=>G.ellipse(b.x,FLOOR+2,30+(1-q)*110,(30+(1-q)*110)*.12,0,0,TAU),w*q+.4,c); if(u*1.7+i/3>.33)for(const[w,c]of[[6,INK],[3,C.l]])line1(oval(x,y+20,14+66*(1-q)),w*q+.3,c); } }
    else if(b.state==='stand'){ fxGlow(C.m,x,y+20,74,74,.4); for(const e of g.mobs)if(wards(b,e)){ const B=BOSS[e.id],ex=e.x,ey=e.y+B.mid,h=(B.mid-B.top)*.72+16,w=Math.min(h*1.05,h*.6+34),L=Math.hypot(ex-x,ey-y); // a thread from the banner, and a shell of light round the one it protects
          for(const[z,c]of[[5,INK],[2.4,C.m]])line1(()=>{G.moveTo(x,y+14);for(let i=1;i<=14;i++){ const k=i/14; G.lineTo(x+(ex-x)*k,y+14+(ey-y-14)*k+Math.sin(k*Math.PI)*(26+5*Math.sin(T*5-k*9))); }},z,c); for(let i=0;i<3;i++){ const k=(T*.9+i/3)%1; paint1('#ffffff',gem(x+(ex-x)*k,y+14+(ey-y-14)*k+Math.sin(k*Math.PI)*(26+5*Math.sin(T*5-k*9)),4.6,0)); }
          alpha(.13+.04*Math.sin(T*6),()=>paint1(C.m,oval(ex,ey,w,h))); for(const o of[0,1,2])for(const[z,c]of[[6,INK],[3,o?C.m:C.l]])line1(()=>G.ellipse(ex,ey,w,h,0,T*1.7+o*TAU/3,T*1.7+o*TAU/3+1.05),z,c); } }
    else if(b.state==='tele'){ const u=windK(b),gx=b.x-b.f*0; fxGather(gx+b.f*22,b.y-70,46,C,u,t,8); for(const[z,c]of[[7,INK],[3.4,u>.84?'#ffffff':C.m]])line1(()=>G.ellipse(b.x,FLOOR+2,130*eo(Math.min(1,u*3)),11,0,0,TAU),z,c); fxGlint(gx+b.f*22,b.y-70,44,b,C); } 
    else if(b.state==='dizzy'){ const a=Math.min(1,b.t*4); for(let i=0;i<3;i++){ const q=T*5+i*TAU/3,X=b.x+b.f*14+Math.cos(q)*30,Y=b.y-140+Math.sin(q)*8; alpha(a,()=>{ paint1(INK,star4(X,Y,11,q,.4)); paint1(i?'#ffe08a':'#ffffff',star4(X,Y,8,q,.38)); }); } } },
  alert(b,t){ if(hintsOn()&&b.state==='tele')warnColumn(b,b.x-130,b.x+130,FLOOR-105,t); },
  draw(b,t){ if(b.gone)return drawGone(b); const T=(b.age||0)+b.x*.01,st=b.state,go=going(b),up=b.up||0,lp=b.limp||0,r=st==='raise'?windK(b):0,dip=r?Math.sin(Math.min(1,r*1.5)*Math.PI*.5)*(r>.8?1-(r-.8)*5:1):0,gk=st==='tele'?ease2(windK(b)):0,hop=Math.abs(Math.sin(b.ph||0))*4*go, S=b.swing||0; mobAt(b,()=>{
      const hy=-50+dip*11+lp*12-hop+Math.sin(T*2.4)*1.2, lean=.08*go+.2*dip+.42*lp-.09*up; for(const[o,x,far]of[[Math.PI,8,1],[0,-7,0]]){ const[a,y]=foot2((b.ph||0)+o,15*go,11); limb2('boot',50,x,hy+4+0,x+a+(x>0?6:-4)*(dip+lp),y,far); }
      at(0,hy,()=>{ const flut=Math.sin(T*4)*.02+(b.hang||0)*.16; // far arm with the gong
        const ga=.35-1.35*gk+1.1*S*Math.cos(S*9)+(b.hang||0)*.5; at(10,-64,()=>{ limb2('limb',40,0,0,Math.sin(-.5-.5*gk)*-40,Math.cos(.5+.5*gk)*40,1); at(Math.sin(.5+.5*gk)*40,Math.cos(.5+.5*gk)*40,()=>mpart('gong',0,0,.29,(b.hang||0)*.9+Math.sin(T*2.2)*.08+Math.sin(T*50)*.14*gk+S*Math.sin(S*30)*.6),0); },0);
        mpart('coat',0,-10,.48,flut,0,1+.05*Math.sin(T*2.4)*.4,1); mpart('helm',1+lp*5,-55,.25,.1*Math.sin(T*1.7)*(1-up)+.5*lp-.16*up+.12*dip);
        // the banner: on its way it is carried low and half furled, then it dips, shoots up and opens
        const L=72+44*up, pa=(.24*(1-up)+.12*go*(1-up)+.5*dip+1.15*lp)-lean+(b.hang||0)*.12, hx=35-3*up+dip*7, hy2=-44-22*up+dip*16+lp*16; at(hx,hy2,()=>{ rod2(0,44+up*20,0,-L-20,4.4); mpart('sun',0,-L-14,.3,0,0,1+.12*up); const z=.5+.5*up+.12*dip, w=.09+.05*up; cloth2('flag',0,-L+2,.46+.05*up,8,i=>i?Math.sin(T*(5+2*up)-i*.95)*w+(b.hang||0)*.2+(b.slow||0)*b.f*.0009-pa*.1:Math.sin(T*3)*.03,{z});},pa);
        const sx=-7,sy=-66,q=Math.hypot(hx-sx,hy2-sy); limb2('limb',Math.max(30,q),sx,sy,hx,hy2,0,1.05); },lean); }); } };

/* ---------- Mortar: a cauldron like a toad ---------- */
const SHELLGAP=180, SHELLR=45, SHELLT=1.2, BLIND=200;
BOSS.mortar={ ...small2, name:'Mortar', hp:110, dmg:16, x:900,y:FLOOR, mid:-48, top:-122, shape:{lob:'col'}, shadow:b=>b.gone?0:54, foe:foe2, foeStep:foeStep2,
  parts:b=>[{x:b.x+b.f*18,y:b.y-44,r:38},{x:b.x-b.f*26,y:b.y-48,r:34}],
  pieces:[['toad',0,-6,.5],['haunch',-26,-40,.3],['haunch',-18,-40,.3],['paw',34,-38,.3],['paw',24,-38,.3],['bomb',-10,-80,.2]],
  step(b,dt,{p,sp}){ base2(b,dt); const st=b.state,d=Math.abs(p.x-b.x),leap=(x,h)=>{ b.from=b.x; b.to=inside(x,60); b.high=h; b.f=Math.sign(b.to-b.x)||b.f; mobGo(b,'crouch',.24); };
    if(st==='enter')return mobEnter(b,dt,210);
    if(st==='idle'){ b.vx=0; b.f=side1(b); const push=apart(b,120); if(d<BLIND&&b.t<b.full-.15){ const s=-side1(b),wall=s>0?g.hi-b.x<170:b.x-g.lo<170; leap(wall?p.x-s*300:b.x+s*270,wall?190:105); } else if(b.t<=0&&d>=BLIND&&d<760&&mayStrike(b,'col',2,2.9)){ mobWind(b,'lob',.8); b.n=0; } else if(b.t<=-.1&&(d>640||Math.abs(push)>20))leap(b.x+(d>640?side1(b)*150:Math.sign(push)*90),60); }
    else if(st==='crouch'){ if(b.t<=0){ mobGo(b,'hop',.3+b.high*.0022); b.sq=-.5; cue('mob_slide'); dust(b.x,5,190); } }
    else if(st==='hop'){ const k=1-Math.max(0,b.t)/b.full; b.vx=(b.to-b.from)/b.full; b.x=b.from+(b.to-b.from)*k; b.y=FLOOR-4*b.high*k*(1-k); if(b.t<=0){ b.x=b.to; b.y=FLOOR; b.vx=0; b.sq=.8; dust(b.x,10,300); shake(4); b.f=side1(b); mobGo(b,'idle',.55); } }
    else if(st==='tele'){ if(b.t<=0){ b.aimX=p.x; b.way=Math.sign(p.vx)||b.f; mobGo(b,'fire',0); } }
    else if(st==='fire'){ if(b.t<=0){ if(b.n<3){ const x=inside(b.aimX+[0,1,-1][b.n]*b.way*SHELLGAP,30); b.n++; foe({k:'shell',src:b,ground:1,x,y:FLOOR,ox:b.x-b.f*25-x,oy:-78,vx:0,vy:0,r:-99,dmg:16,life:SHELLT+1}); cue('mob_mortar'); b.sq=.75; shake(4); if(!sim)for(let i=0;i<8;i++)bit(b.x-b.f*28,b.y-84,-b.f*rnd(120,-40),-rnd(420,120),i%3?'#8d7fa3':'#ffc12e',rnd(12,5),.45); b.t=b.full=sec(.38); } else mobGo(b,'rest',1.1); } }
    else if(b.t<=0)mobGo(b,'idle',rnd(1.9,1.1)/sp); },
  over(b,t){ if(b.gone||b.state!=='tele')return; const u=windK(b),C=FXP.violet,x=b.x-b.f*27,y=b.y-80; fxGather(x,y-8,54,C,u,t,10); fxGlow('#ff8a1e',x,y,26*u,26*u,.8); fxGlint(x,y-6,50,b,C); },
  draw(b,t){ if(b.gone)return drawGone(b); const T=(b.age||0)+b.x*.01,st=b.state,k=st==='tele'?windK(b):0,cr=st==='crouch'?1-b.t/b.full:0,air=st==='hop'?Math.sin((1-Math.max(0,b.t)/b.full)*Math.PI):0,kh=st==='hop'?1-Math.max(0,b.t)/b.full:0,puff=k*(1+.06*Math.sin(T*44)),br=Math.sin(T*2.3)*.022, sq=b.sq||0; mobAt(b,()=>{
      const tilt=st==='hop'?-.38+.76*kh:-.1*cr-.07*k, y=-4+cr*7+3*k; const hind=(x,far)=>mpart('haunch',x,-39+cr*6-air*4,.31,air*.9*(1-kh*.6)-.1*cr,far,1+air*.25,1-cr*.18), fore=(x,far)=>mpart('paw',x,-37+cr*5-air*6,.3,-air*.8+kh*.5*air,far);
      hind(-14,1); fore(42,1); at(0,y,()=>{ mpart('toad',2,0,.52,0,0,1+.13*puff+br+cr*.05,1-.03*puff-br-cr*.12+(k>.6?.06*Math.sin(T*60):0)); const f=st==='fire'?Math.max(0,b.t/b.full*2-1):0; if(k>0||f>0)fxGlow('#ff8a1e',-26,-74,24,16,Math.max(k*.8,f)); if(f>0){ paint1(INK,star4(-30,-94,42*f+4,.3,.34)); paint1('#ff8a1e',star4(-30,-94,42*f,.3,.32)); paint1('#ffffff',star4(-30,-94,26*f,.8,.34)); } if(k>0){ spark(27,-54,9,T,k); spark(52,-55,7,T+1,k); } },tilt); hind(-32,0); fore(24,0); }); } };

/* ---------- Marshal: a knight on a clockwork horse ---------- */
const RIDEV=660, RIDE=800, LANCE=246, HORSEY=-93;
BOSS.marshal={ ...small2, name:'Marshal', hp:800, dmg:22, x:900,y:FLOOR, mid:-118, top:-300, shape:{charge:'low',stamp:'col'}, shadow:b=>b.gone?0:104, foe:foe2,
  parts:b=>{ const z=b.state==='dizzy'; return[{x:b.x+b.f*(z?26:4),y:b.y-(z?150:188),r:z?46:38,k:z?'weak':undefined},{x:b.x+b.f*(z?44:8),y:b.y-(z?196:238),r:26},{x:b.x-b.f*50,y:b.y-92,r:48},{x:b.x+b.f*42,y:b.y-92,r:48},{x:b.x+b.f*102,y:b.y-(z?96:150),r:34}]; },
  pieces:[['horse',0,-94,.38],['neck',74,-96,.3],['mane',-88,-116,.24],['plate',-6,-150,.24],['visor',-4,-216,.17],['lance',30,-150,.42],['crest',36,-170,.2],['gaskin',-72,-92,.17],['gaskin',72,-92,.17],['hoof',-72,-50,.17],['hoof',72,-50,.17],['fist',-10,-200,.19]],
  step(b,dt,{p,sp}){ base2(b,dt,b.state==='charge'?78:36); const st=b.state,d=Math.abs(p.x-b.x); toward(b,'low',st==='tele'&&b.next==='charge'||st==='charge'||st==='wheel'&&b.t<b.full*.42?1:0,dt,5); toward(b,'open',st==='dizzy'?1:0,dt,6); toward(b,'rear',st==='tele'&&b.next==='stamp'?1:st==='wheel'&&b.t<b.full*.72&&b.t>b.full*.3?.8:0,dt,st==='stamp'?34:8); toward(b,'ride',st==='charge'?1:0,dt,7);
    const run=()=>{ mobGo(b,'charge',4); b.hit=0; b.to=inside(b.x+b.f*Math.max(RIDE,(p.x-b.x)*b.f+LANCE+240),125); b.v=0; b.beat=0; cue('mob_lance'); dust(b.x-b.f*70,14,420); shake(5); };
    if(st==='enter')return mobEnter(b,dt,230);
    if(st==='idle'){ holdFace(b,dt,.25); const wall=b.f>0?b.x-g.lo<150:g.hi-b.x<150,go=d>620?1:d<330&&!wall&&b.last2==='stamp'?-1:0; mobWalk(b,dt,b.f*go*150*sp); b.x=inside(b.x,110);
      if(b.t<=0&&side1(b)===b.f){ if(d<195&&b.last2!=='stamp'){ if(p.y>FLOOR-200&&mayStrike(b,'col',1,1.2)){ b.last2='stamp'; mobWind(b,'stamp',1); } } else if(mayStrike(b,'low',1.2,1.2+2*RIDE/RIDEV/.92+1.8)){ b.last2='charge'; b.pass=0; mobWind(b,'charge',1.2); } } }
    else if(st==='tele'){ b.vx*=1-dt*9; if(b.next==='charge')b.x=inside(b.x-b.f*22*dt,110); if(b.t<=0){ if(b.next==='charge')run(); else { mobGo(b,'stamp',.13); } } }
    else if(st==='charge'){ cue('mob_gallop'); b.v=Math.min(RIDEV,b.v+3600*dt); b.vx=b.f*b.v; b.x+=b.vx*dt; if((b.beat-=dt)<=0){ b.beat=.21; dust(b.x-b.f*50,4,260); shake(3); }
      const y=q=>FLOOR-60-75*(1-q),lx=q=>b.x+b.f*(30+(LANCE-30)*q); if([.8,1].some(q=>touches(lx(q),y(q),10))||touches(b.x+b.f*50,FLOOR-56,25))strike(b,22);
      if((b.to-b.x)*b.f<=66){ mobGo(b,b.pass?'halt':'wheel',b.pass?.4:.95); b.pass++; b.from=b.x; b.flip=0; cue('mob_slide'); dust(b.x+b.f*80,16,420); shake(6); } }
    else if(st==='wheel'||st==='halt'){ const T=sec(.34),a=b.full-b.t,k=Math.min(1,a/T); if(!b.flip){ const x=b.from+(b.to-b.from)*(1-(1-k)**2); b.vx=(x-b.x)/dt; b.x=x; if(!sim&&k<1&&Math.random()<.6)bit(b.x+b.f*rnd(110,40),FLOOR-5,b.f*rnd(260,60),-rnd(160),Math.random()<.5?'#ffc12e':'#ffffff',rnd(8,4),.35); if(st==='wheel'&&b.t<b.full*.5){ b.flip=1; b.vx=0; b.f=side1(b); } } else b.vx=0;
      if(st==='wheel'&&b.t<sec(.15)&&!b.rang){ b.rang=1; sfx('chime',5); } if(b.t<=0){ b.rang=0; b.vx=0; if(st==='wheel')run(); else { b.sq=.5; cue('mob_die'); mobGo(b,'dizzy',2); } } }
    else if(st==='stamp'){ if(b.t<=0){ const x=(p.x-b.x)*b.f; if(x>-20&&x<185&&p.y>FLOOR-95)strike(b,20); sim||fxImpact(b.x+b.f*96,100,FXP.violet,1.5); sfx('slam'); shake(13); b.sq=.55; dust(b.x+b.f*90,16,440); mobGo(b,'after',.95); } }
    else if(b.t<=0)mobGo(b,'idle',(st==='dizzy'?.7:.5)/sp); },
  over(b,t){ if(b.gone)return; const f=b.f,C=FXP.violet,T=fxT(t); if(b.state==='tele'||b.state==='wheel'&&b.flip){ const u=b.state==='wheel'?clamp(1-b.t/(b.full*.5),0,1):windK(b); if(b.next==='charge'){ const e=inside(b.x+f*(RIDE+120),6); fxTremble(b.x+f*70,e,C,u,t,1.15); fxGather(b.x+f*(LANCE-14),FLOOR-62,54,C,u,t,9,.7); if(b.state==='wheel'&&b.t<sec(FLASHT))fxGlint(b.x+f*LANCE,FLOOR-60,84,{state:'tele',t:b.t},C); fxGlint(b.x+f*LANCE,FLOOR-60,84,b,C); } else { fxTarget(b.x+f*92,92,C,u,t,FLOOR-190,1); fxGlint(b.x+f*92,FLOOR-150,84,b,C); } }
    else if(b.state==='charge'){ const v=b.v/RIDEV,x=b.x+f*LANCE; fxGlow(C.m,x,FLOOR-60,46,34,.8*v); for(let i=0;i<3;i++){ const q=(T*4+i/3)%1; line1(()=>G.ellipse(x-f*q*70,FLOOR-60-q*18,4+7*q,8+24*q,f*.3,0,TAU),(3.6*(1-q)+.4)*v,i%2?'#ffffff':C.l); } for(let i=0;i<7;i++){ const l=(60+150*fxr(i+(T*26|0)))*v,y=FLOOR-20-i*34; paint1(i%2?C.l:'#ffffff',poly(b.x-f*(70+i*3),y-2.4,b.x-f*(90+l),y,b.x-f*(70+i*3),y+2.4)); } }
    else if(b.state==='dizzy'){ const x=b.x+f*28,y=b.y-150; fxGlow(C.m,x,y,80,80,.2); for(const o of[0,.5]){ const q=(T*1.3+o)%1; line1(oval(x,y,36+52*q),5*(1-q)+.5,q<.3?'#ffffff':C.l); } fxSparks(x,y,-Math.PI/2,2.8,120,9,C,t,1.6); } },
  alert(b,t){ if(b.state!=='tele'||!hintsOn())return; if(b.next==='charge')lowLine(b,b.x+b.f*90,inside(b.x+b.f*RIDE,10),t); else { const a=b.x-b.f*20,c=inside(b.x+b.f*185,4); warnColumn(b,Math.min(a,c),Math.max(a,c),FLOOR-140,t); } },
  draw(b,t){ if(b.gone)return drawGone(b); const T=(b.age||0),st=b.state,low=ease2(clamp(b.low||0,0,1)),op=eo(clamp(b.open||0,0,1)),rear=b.rear||0,ride=b.ride||0,go=going(b)*(1-ride),k=st==='tele'?windK(b):0,ph=b.ph||0,br=Math.sin(T*2.2),paw=st==='tele'&&b.next==='charge'?Math.max(0,Math.sin(k*Math.PI*4))*(k<.8?1:0):0,skid=(st==='wheel'||st==='halt')&&!b.flip?1:0; mobAt(b,()=>{
      if(ride>.3)for(const i of[2,1])alpha(.16*(3-i)*ride,()=>paint1('#8d4dbf',()=>{G.moveTo(-60-i*34,-150);G.lineTo(20,-160);G.lineTo(20,-50);G.lineTo(-70-i*34,-54);G.closePath();}));
      at(-66,0,()=>{ G.translate(66,0); // the whole animal rears round its hind feet
        const bob=Math.abs(Math.sin(ph))*-5*go+Math.sin(ph*1)*-9*ride+br*1.4*(1-ride), pit=Math.cos(ph)*.085*ride+.2*op-.1*skid+.05*low*(1-ride), y=HORSEY+bob+14*op+7*skid+4*low*(1-ride);
        const cs=Math.cos(pit),sn=Math.sin(pit),P=(x,yy)=>[x*cs-yy*sn,y+x*sn+yy*cs], hip=P(-76,0),sho=P(76,0);
        // hind legs push, front legs reach. Walking: one after the other. Galloping: in pairs
        const leg=(hind,far)=>{ const J=hind?hip:sho,o=ride>.5?(hind?0:2.5)+(far?.55:0):(hind?0:Math.PI*.5)+(far?Math.PI:0),A=36*go+66*ride; let[x,yy]=foot2(ph+o,A,16*go+34*ride); x+=J[0]+(hind?-4:4)+(far?9:0); if(rear>.02){ if(hind)x+=rear*16; else { const q=Math.sin(T*13+(far?1.6:0)); x+=rear*(34+10*q); yy-=rear*(62+13*q); } } if(!hind&&op>0){ x+=op*(far?20:-40); yy-=0; } if(skid)x+=hind?38:30; if(!hind&&!far){ yy-=paw*26; x-=paw*16; }
          legs2('gaskin',48,'hoof',52,J[0]+(far?8:0),J[1]+2,x,yy-2,hind?-1:(op>.5?1:-1)*(hind?1:-1),far,1.12); };
        leg(1,1); leg(0,1);
        cloth2('mane',...P(-84,-20),.25,1,()=>0,{});
        const nk=P(66,-6); mpart('neck',nk[0],nk[1],.31,pit+.1*low+.62*op-.2*rear+.12*ride*Math.sin(ph+1)+br*.02+(b.hang||0)*.12-.22*skid+Math.sin(ph*2)*.03*go);
        // the shield on the far side
        const seat=P(-12,-52), lean=.05+.3*low*(1-ride)+.42*ride+.62*op-.3*rear*(1-op)-.24*skid; at(seat[0],seat[1],()=>{ mpart('crest',36+6*low,-34+10*op,.21,-lean*.5+.06*br+(b.hang||0)*.2,1); },lean);
        leg(1,0); mpart('horse',P(0,0)[0],P(0,0)[1],.385,pit); leg(0,0);
        at(seat[0],seat[1],()=>{ mpart('visor',1+3*op,-64,.175,-lean*.62+.5*op+.05*br+.1*Math.sin(ph*2)*ride); mpart('plate',0,0,.245,0,0,1,1+.012*br); if(op>0)alpha(op,()=>spark(4,-38,26+4*Math.sin(T*9),T*.4)); },lean);
        mpart('greave',seat[0]+2,seat[1]+3,.2,pit*.6-.1*rear+.1*Math.sin(ph)*ride);
        // arm and lance: upright on the way, lowered for the ride, dropped at the end
        const s0=[-10,-52],c=Math.cos(lean),z=Math.sin(lean),sh=[seat[0]+s0[0]*c-s0[1]*z,seat[1]+s0[0]*z+s0[1]*c], aa=-.42*(1-low)*(1-op)+.42*low+1.0*op, ax=50,ay=26, H=[sh[0]+(ax*Math.cos(aa)-ay*Math.sin(aa)),sh[1]+(ax*Math.sin(aa)+ay*Math.cos(aa))];
        // when it rides, the tip is where the rules say: LANCE ahead, 60 over the floor
        const L=214, want=Math.asin(clamp((-60-H[1])/L,-.9,.9)), la=(-1.22+.05*br+(b.hang||0)*.25-.12*rear)*(1-low)*(1-op)+want*low*(1-op)+op*Math.asin(clamp((-9-H[1])/(L*1.02),-.9,.9))+.02*Math.sin(T*50)*k, reach=(LANCE-H[0])/Math.max(.3,Math.cos(want))/L, sx=1+(clamp(reach,.8,1.25)-1)*ride;
        at(H[0],H[1],()=>{ const fl=clamp((b.slow||0)*b.f*.004,-1,1.4); cloth2('pennon',150*sx,3,.25,7,i=>i?Math.sin(T*(6+8*ride)-i*.9)*(.17-.05*ride):(ride>.4?Math.PI:Math.PI*ride+(Math.PI/2-la)*(1-ride))+(b.hang||0)*.3,{down:0,z:1-.4*op}); mpart('lance',0,0,.42,0,0,1.105*sx,1); if(k>0&&b.next==='charge'||ride>.2)spark(214*sx,0,20,T,Math.max(k,ride*.7)); },la);
        mpart('fist',sh[0],sh[1],.193,aa);
        for(let i=0;i<3;i++)if(ride>.2||k>0){ const q=(T*2.4+i/3)%1,X=P(158,-84+0); alpha((1-q)*.55*Math.max(ride,k),()=>paint1('#d9cbe6',oval(X[0]-q*70*ride+q*20*k,X[1]+22-q*12,4+9*q))); } // steam from the nostrils
      },-.5*rear); }); } };

/* ---------- Cantrix: a masked singer in a dress of banners ---------- */
const SONGY=FLOOR-190, BEAMT=.55, FUSE=4, ORBR=110;
const beamFrom=b=>b.x+b.f*84;
BOSS.cantrix={ ...small2, name:'Cantrix', hp:700, dmg:20, x:900,y:SONGY, mid:-24, top:-172, shape:{song:'high'}, shadow:b=>b.gone?0:58, foe:foe2,
  parts:b=>{ const l=b.lie||0,z=b.state==='dizzy'; return[{x:b.x+b.f*34*l,y:b.y-34*(1-l)-8*l,r:32,k:z?'weak':undefined},{x:b.x+b.f*(6+68*l),y:b.y-88+66*l,r:30},{x:b.x-b.f*44*l,y:b.y+34*(1-l),r:42},{x:b.x-b.f*110*l,y:b.y+96*(1-l)*(z?.4:1),r:34}]; },
  pieces:[['hips',0,10,.26],['bust',0,-4,.21],['mask',4,-60,.22],['halo',0,-90,.3],['robe1',0,50,.33],['robe2',-28,50,.32],['robe2',28,50,.32],['puff',-18,-40,.13],['hand',20,-40,.15],['bells',-10,10,.14]],
  die(e){ for(const q of g.mobs)if(q.id==='orb'&&q.src===e&&!q.gone){ burst(q.x,q.y,'#c25ee2',8,260); q.gone=1; q.state='gone'; q.t=9; q.left=0; } return mobDie(e); },
  step(b,dt,{p,sp}){ base2(b,dt); const st=b.state,d=Math.abs(p.x-b.x),mine=g.mobs.filter(e=>e.id==='orb'&&e.src===b&&!e.gone); toward(b,'lie',st==='tele'||st==='beam'?1:0,dt,st==='tele'?7:4); toward(b,'arms',st==='cast'||st==='choir'?1:0,dt,6); toward(b,'open',st==='dizzy'?1:0,dt,5); b.voice=(b.voice||0)*(1-Math.min(1,dt*3));
    const hover=(x,y,v,q=3)=>{ fly2(b,dt,inside(x,90),y+Math.sin(b.age*1.9)*9,v,q); b.x=inside(b.x,80); };
    if(st==='enter')return flyIn(b,dt,SONGY,300);
    if(st==='idle'){ holdFace(b,dt,.2); hover(p.x-b.f*(d<300?400:Math.min(d,430)),SONGY,170*sp); if(b.t<=0&&side1(b)===b.f&&mayStrike(b,'high',1.1,1.1+BEAMT+.1)){ b.vx=0; mobWind(b,'song',1.1); b.hx=b.x; } }
    else if(st==='tele'){ fly2(b,dt,b.hx,FLOOR-50,300,6); if(b.t<=0){ b.y=FLOOR-50; mobGo(b,'beam',BEAMT); b.vx=b.vy=0; cue('mob_song'); shake(6); } }
    else if(st==='beam'){ b.y=FLOOR-50; b.vx=0; if((p.x-beamFrom(b))*b.f>-34&&touches(p.x,FLOOR-LINEY,15))strike(b,20); if(b.t<=0)mobGo(b,'after',.45); }
    else if(st==='after'){ hover(b.x,SONGY-14,120,4); if(b.t<=0){ b.f=side1(b); mobGo(b,'cast',.8); } }
    else if(st==='cast'){ hover(b.x,SONGY-26,120,4); if(b.t<=0){ const hp=Math.max(1,Math.round(b.max*60/BOSS.cantrix.hp)); for(const s of[-1,1]){ const e=enemy('orb',{hp}); Object.assign(e,{src:b,x:b.x+s*44,y:b.y-96,f:s,tx:inside(p.x+s*135,70),ty:FLOOR-215-(s>0?26:0),state:'float',t:9,fuse:sec(FUSE)}); g.mobs.push(e); } b.voice=1; cue('mob_orb'); mobGo(b,'choir',FUSE+.2); } }
    else if(st==='choir'){ holdFace(b,dt,.3); hover(p.x-b.f*430,SONGY-26,120); if(!mine.length||b.t<=0){ b.vx*=.3; cue('mob_die'); mobGo(b,'dizzy',2.3); } }
    else if(st==='dizzy'){ b.vx*=1-dt*5; b.x=inside(b.x+b.vx*dt,80); b.y+=(FLOOR-106-b.y)*Math.min(1,dt*5); if(b.t<=0)mobGo(b,'idle',.9/sp); } },
  over(b,t){ if(b.gone)return; const f=b.f,C=FXP.violet,T=fxT(t),y=FLOOR-LINEY,x=beamFrom(b),e=f>0?g.hi:g.lo; if(b.state==='tele'){ const u=windK(b); fxDraught(x,e,y,13,C,u,t); fxGather(x,y,78*(.4+.6*u),C,u,t,13,.8); fxGlint(x,y,84,b,C); }
    else if(b.state==='beam'){ const k=Math.min(1,b.t/b.full*3,(b.full-b.t)*20); at(x,y,()=>fxBeam(Math.abs(e-x),15,C,t,{ign:clamp(b.t/b.full*2-1,0,1),k}),f>0?0:Math.PI); fxFlare(x+f*14,y,34*k,C,t); for(let i=0;i<3;i++){ const q=(T*3+i/3)%1; line1(()=>G.ellipse(x+f*q*90,y,6+12*q,22+30*q,0,0,TAU),4*(1-q)+.4,i%2?'#ffffff':C.l); } }
    else if(b.state==='cast'){ const u=windK(b); for(const s of[-1,1])fxGather(b.x+s*46,b.y-96,44,C,u,t,7); }
    else if(b.state==='choir'){ for(let i=0;i<3;i++){ const q=(T*.8+i/3)%1; line1(()=>G.arc(b.x+f*20,b.y-82,30+90*q,-.7+(f<0?Math.PI:0),.7+(f<0?Math.PI:0)),3.4*(1-q)+.3,C.l); } }
    else if(b.state==='dizzy'){ const X=b.x,Y=b.y-32; fxGlow(C.m,X,Y,80,80,.2); for(const o of[0,.5]){ const q=(T*1.3+o)%1; line1(oval(X,Y,36+52*q),5*(1-q)+.5,q<.3?'#ffffff':C.l); } fxSparks(X,Y,-Math.PI/2,2.8,120,9,C,t,1.6); } },
  alert(b,t){ if(hintsOn()&&b.state==='tele')highLine(b,beamFrom(b),b.f>0?g.hi:g.lo,t); },
  draw(b,t){ if(b.gone)return drawGone(b); const T=b.age||0,st=b.state,lie=ease2(clamp(b.lie||0,0,1)),op=ease2(clamp(b.open||0,0,1)),up=ease2(clamp(b.arms||0,0,1)),k=st==='tele'?windK(b):0,beam1=st==='beam',sing=beam1||k>.3||st==='choir'||st==='cast',H=b.hang||0,drift=clamp((b.slow||0)*b.f*.0016,-.35,.35); mobAt(b,()=>{ if(beam1)G.translate(Math.sin(T*90)*1.6-6,0); at(0,0,()=>{
      const rot=1.45*lie+.24*op+drift*.6, hem=(FLOOR-6-b.y)/Math.max(.12,Math.cos(rot))-62, z=clamp(hem/104,.3,1), wide=1+(1-z)*.35, wave=(o,a=.07)=>i=>(i?Math.sin(T*(3+3*lie)-i*.8+o)*a*(1+lie):0)+(H*.07-drift*.1)+(lie*.085);
      // halo and hood behind
      const hx=0,hy=-58; at(hx-2,hy-28+op*16,()=>mpart('halo',0,0,.31+.02*up+.03*k,T*.35*(1-op)+op*.5,1,1,1),0);
      const robe=(n,x,o,s,far)=>cloth2(n,x*wide,56,s,7,wave(o),{far,z}); robe('robe3',-40,1.1,.36,1); robe('robe3',40,3.4,.36,1); robe('robe2',-27,.4,.33,1); robe('robe2',28,2.6,.33,1); robe('robe1',1,1.8,.345,0);
      const arm=(sx,sy,x,y,far)=>{ const[ex,ey,ax,ay]=joint(sx,sy,x,y,32,42,-1); limb2('hand',42,ex,ey,ax,ay,far); limb2('puff',34,sx,sy,ex,ey,far,1.05); }, sw=Math.sin(T*1.6), con=st==='choir'?1:0;
      const mix=(a,c,d,e)=>{ const q=1-Math.max(lie,op,up),r=v=>a[v]*q+c[v]*lie+d[v]*op*(1-lie)+e[v]*up*(1-lie)*(1-op); return[r(0),r(1)]; };
      arm(15,-37,...mix([44,-4+sw*3],[-26,26],[34,34],[66+con*10*Math.sin(T*3.1),-86+con*16*Math.cos(T*3.1)]),1);
      mpart('hips',0,-6,.265,Math.sin(T*2)*.02+H*.1,0,1-.18*lie,1); mpart('bells',-30,22,.13,H*1.1+Math.sin(T*2.6)*.12,0); mpart('bells',30,22,.13,H*1.1+Math.sin(T*2.6+1)*.12,0);
      mpart('bust',0,0,.215,0,0,1+.05*k*Math.sin(T*3)+.06*k,1+.03*k); if(op>0)alpha(op,()=>spark(4,-32,24+4*Math.sin(T*9),T*.4));
      mpart(sing?'song':'mask',2,-54,.225,-rot*.97*Math.max(lie,0)+.05*sw+.55*op-.2*up+.1*lie*k,0,1,1); if(sing){ const q=-rot*.97*lie+.05*sw-.2*up; at(2,-54,()=>{ fxGlow('#b04cff',23,-13,22+20*k,22+20*k,.6+.3*Math.sin(T*20)); },q); }
      arm(-15,-37,...mix([30,2+sw*4],[-44,2],[10,40],[-64-con*10*Math.sin(T*3.1+1),-74+con*16*Math.sin(T*3.1)]),0);
    },1.45*lie+.24*op+drift*.6); }); } };
// The orbs of the Cantrix: small enemies. Shot down, they are harmless. After four seconds they fall and burst over the floor
BOSS.orb={ ...small2, name:'Orb', hp:60, dmg:18, x:900,y:FLOOR-220, mid:0, top:-66, shape:{}, shadow:b=>b.gone?0:20, foe:foe2, parts:b=>[{x:b.x,y:b.y,r:34}], pieces:[['cage',0,0,.24],['drop',-6,-8,.12],['drop',8,6,.1]],
  die(e){ g.kills--; return mobDie(e); },
  step(b,dt){ base2(b,dt); b.fuse-=dt; const u=clamp(1-b.fuse/sec(FUSE),0,1); if(b.src.gone){ beaten(b); return; } b.t=9; if(b.fuse>sec(.22)){ fly2(b,dt,b.tx,b.ty+Math.sin(b.age*3+b.f)*9-26*Math.max(0,1-b.fuse/sec(.6)),420,4); return; }
    b.vy=Math.max(b.vy,300)+5200*dt; b.vx*=1-dt*9; b.y+=b.vy*dt; if(b.y>=FLOOR-28){ if(g.p.ko<=0&&Math.abs(g.p.x-b.x)<ORBR&&g.p.y>FLOOR-95)hurt(18,b.x); if(!sim){ const x=b.x; fxImpact(x,ORBR,FXP.violet,1.4); eff(.4,k=>{ const e=eo(k); fxGlow('#b04cff',x,FLOOR-20,ORBR*1.4*e,90*e,1-k); }); } sfx('slam'); shake(10); b.gone=1; b.hp=0; b.state='gone'; b.t=9; b.left=0; for(const k in b.mk)b.mk[k]=null; } },
  over(b,t){ if(b.gone)return; const u=clamp(1-b.fuse/sec(FUSE),0,1),C=FXP.violet; fxTarget(b.x,ORBR,C,u,t,b.y+34,1); if(b.fuse<sec(FLASHT+.2))fxGlint(b.x,b.y,66,{state:'tele',t:Math.max(0,b.fuse-sec(.2))},C); },
  draw(b,t){ if(b.gone){ if(b.gib)drawGone(b); return; } const T=b.age||0,u=clamp(1-b.fuse/sec(FUSE),0,1),beat=Math.sin(T*(5+16*u*u))*(.03+.09*u),r=1+beat; mobAt(b,()=>{ fxGlow(u>.8?'#ff4fb8':'#b04cff',0,0,48*r+20*u,48*r+20*u,.6+.3*u); for(let i=0;i<3;i++){ const a=T*2.4+i*TAU/3; paint1('#ecc8ff',gem(Math.cos(a)*40,Math.sin(a)*13,4,a)); } mpart('cage',0,0,.245*Math.min(1,.3+T*3),Math.sin(T*2)*.12+(b.hang||0),0,r,2-r); if(u>.7)alpha((u-.7)*3*(.5+.5*Math.sin(T*30)),()=>paint1('#ffffff',star4(0,0,24,T*3,.4))); }); } };

/* ---------- what they throw ---------- */
// Moves on its own rules: called for every foe of these enemies after it moved (updateFoes in bosses.js)
function foeStep2(f,dt,p){
  if(f.k==='coal'&&f.y>=FLOOR-8&&!f.dead){ f.dead=1; foe({k:'fire',by:'censer',own:f.src,ground:1,x:inside(f.x,20),y:FLOOR,vx:0,vy:0,r:-99,dmg:10,life:fsec(5)}); cue('mob_burn'); shake(4); if(!sim)for(let i=0;i<14;i++)bit(f.x,FLOOR-8,rnd(320,-320),-rnd(360,60),i%3?'#ff8a1e':'#fff0b8',rnd(10,4),.5); }
  else if(f.k==='fire'){ if(f.age>.12&&f.age<f.life-.3&&p.ko<=0&&p.y>FLOOR-22&&Math.abs(p.x-f.x)<FIREW+6)hurt(f.dmg,f.x); }
  else if(f.k==='shell'&&f.age>=fsec(SHELLT)&&!f.dead){ f.dead=1; if(p.ko<=0&&Math.abs(p.x-f.x)<SHELLR&&p.y>FLOOR-84)hurt(f.dmg,f.x); cue('mob_shell'); shake(8); if(!sim){ const x=f.x; fxImpact(x,SHELLR*1.15,FXP.violet,1.1); eff(.32,k=>{ const e=eo(k); fxGlow('#ff8a1e',x,FLOOR-24,70*e,64*e,1-k); paint1('#ff8a1e',star4(x,FLOOR-26,62*(1-k),.4,.4)); paint1('#ffffff',star4(x,FLOOR-26,42*(1-k),1.1,.42)); }); } } }
function foe2(f,t){ const T=fxT(t);
  if(f.k==='coal'){ const a=Math.atan2(f.vy,f.vx); at(0,0,()=>{ fxGlow('#ff8a1e',-8,0,54,30,.8); for(const[z,l,c]of[[13,76,INK],[10,68,'#ff512a'],[6.5,48,'#ffc12e'],[3,28,'#ffffff']])paint1(c,()=>{G.moveTo(8,-z);G.quadraticCurveTo(-l*.5,-z*.9,-l,Math.sin(T*34)*7);G.quadraticCurveTo(-l*.5,z*.9,8,z);G.closePath();}); },a); mpart('coal',0,0,.15,f.age*11); return; }
  if(f.k==='fire'){ const k=Math.min(1,f.age*7,(f.life-f.age)*2.4),W1=FIREW; if(k<=0)return; fxGlow('#ff512a',0,-6,W1*1.25,46*k,.75*k); paint1(INK,()=>G.ellipse(0,3,W1+4,8,0,0,TAU)); paint1('#ff512a',()=>G.ellipse(0,2,W1,5.4,0,0,TAU)); paint1('#ffc12e',()=>G.ellipse(0,1.6,W1*.8,3,0,0,TAU));
    const tongue=(x,w,h,lean)=>()=>{G.moveTo(x-w,2);G.quadraticCurveTo(x-w*1.1,-h*.45,x+lean,-h);G.quadraticCurveTo(x+w*.5,-h*.5,x+w,2);G.closePath();}; const L=[]; for(let i=0;i<10;i++){ const x=(i-4.5)*W1*.2,q=1-(x/W1)**2*.55,h=(24+26*fxn(T*5+i*13))*q*k; L.push([x,9.5,h,Math.sin(T*8+i*1.9)*8]); }
    for(const[x,w,h,l]of L)paint1(INK,tongue(x,w+2.6,h+4,l)); for(const[x,w,h,l]of L)paint1('#ff512a',tongue(x,w,h,l)); for(const[x,w,h,l]of L)paint1('#ffa62e',tongue(x,w*.7,h*.72,l*.7)); for(const[x,w,h,l]of L)paint1('#fff0b8',tongue(x,w*.38,h*.42,l*.4));
    for(let i=0;i<6;i++){ const q=(T*1.1+fxr(i*3))%1; paint1(i%2?'#ffc12e':'#ff512a',gem((fxr(i*5+((T*1.1+fxr(i*3))|0))-.5)*W1*1.7+Math.sin(q*9)*5,-18-62*q*k,4*(1-q)+.6,1.57)); } return; }
  if(f.k==='shell'){ const u=clamp(f.age/fsec(SHELLT),0,1),C=FXP.violet,late=u>.84,x=f.ox*(1-u),y=f.oy*(1-u)-1500*u*(1-u); // up and out of sight, then down on its ring
    fxGlow(C.m,0,0,SHELLR*1.4,16+16*u,.35+.5*u); alpha(.25+.35*u,()=>paint1(INK,oval(0,3,SHELLR*(.3+.65*u),7*(.4+.6*u)))); for(const[z,c]of[[8,INK],[4.2,late?'#ffffff':C.m]])line1(()=>G.ellipse(0,2,SHELLR*eo(Math.min(1,u*6)),9,0,0,TAU),z,c); line1(()=>G.ellipse(0,2,SHELLR*(1.9-1.9*u)+3,(SHELLR*(1.9-1.9*u)+3)*.18,0,0,TAU),3.2,late?'#ffffff':C.l);
    for(let i=0;i<4;i++){ const a=T*2+i*TAU/4; paint1(C.l,lozenge(6,4.5,Math.cos(a)*SHELLR,2+Math.sin(a)*8)); }
    const vx=-f.ox,vy=-f.oy-1500*(1-2*u),a=Math.atan2(vy,vx); at(x,y,()=>{ for(const[z,l,c]of[[11,84,INK],[8,76,'#7a26d8'],[4,50,'#ecc8ff']])paint1(c,poly(0,-z,-l,0,0,z)); mpart('bomb',0,0,.21,-Math.PI/2+Math.PI+Math.PI); },a); return; } }
