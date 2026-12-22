// Drawn cut-out heroes on one skeleton, their weapons, the bosses and the scenery.
// Numbers are positions in the original hero sheet (2560 x 1440). build.py moves column c right by 60*c; SHIFT adds the same here.
const ART={ready:false}, CAST=['ilvara','nyra','lumi'], KS={arsenal:.4,crab:.6,gulp:.6,fx:.5,stage:.5,backdrop:1}, FILES=[...CAST,...Object.keys(KS)].map(n=>'anime-'+n);
function half(c){ const n=document.createElement('canvas'); n.width=Math.max(1,c.width>>1); n.height=Math.max(1,c.height>>1); const k=n.getContext('2d'); k.imageSmoothingQuality='high'; k.drawImage(c,0,0,n.width,n.height); return n; }
function loadArt(done){ const mip=c=>[c,half(c),half(half(c))]; Promise.all(FILES.map(n=>new Promise((ok,no)=>{ const i=new Image(), kind=n.slice(6); i.onload=()=>{ const c=document.createElement('canvas'); c.width=i.width; c.height=i.height; c.getContext('2d').drawImage(i,0,0); let far=null; if(CAST.includes(kind)||kind==='crab'||kind==='gulp'){ far=document.createElement('canvas'); far.width=c.width; far.height=c.height; const k=far.getContext('2d'); k.drawImage(c,0,0); k.globalCompositeOperation='source-atop'; k.fillStyle='rgba(34,24,66,.34)'; k.fillRect(0,0,c.width,c.height); far=mip(far); } ART[n]={k:KS[kind]||.3,near:mip(c),far}; ok(); }; i.onerror=()=>no(Error('Could not load '+n)); i.src='img/'+n+'.webp'; }))).then(()=>{ART.ready=true;done();}).catch(e=>{ART.error=e.message;console.warn(e.message);done();}); }
const sheetOf=n=>ART['anime-'+n];
// Draw box [x0,y0,x1,y1] of a sheet so that its point (px,py) lands on the origin. s = world units per sheet pixel.
function part(sheet,b,px,py,s,far){ const A=sheetOf(sheet),set=(far&&A.far)||A.near,m=G.getTransform(),e=s/A.k*Math.sqrt(Math.abs(m.a*m.d-m.b*m.c)), j=e<.3?2:e<.6?1:0, c=set[j], q=A.k/(1<<j); G.imageSmoothingQuality='high'; G.drawImage(c,b[0]*q,b[1]*q,(b[2]-b[0])*q,(b[3]-b[1])*q,(b[0]-px)*s,(b[1]-py)*s,(b[2]-b[0])*s,(b[3]-b[1])*s); }
// A limb image has two joints. It is scaled and turned so that they land exactly on the two bone ends.
function bone(sheet,l,x1,y1,x2,y2,far){ const[b,ax,ay,bx,by,len,wide=1]=l, s=len/Math.hypot(bx-ax,by-ay); at(x1,y1,()=>part(sheet,b,ax,ay,s,far),Math.atan2(y2-y1,x2-x1)-Math.atan2(by-ay,bx-ax),wide,1); }

/* limb: [box, upper joint x,y, lower joint x,y, bone length, extra width]. head/loose: [box, joint x,y, scale, place x,y] */
const DRAWN=[
{ id:'ilvara',sheet:'ilvara',T:20,sole:4.1,
  head:[[77,37,524,685],280,640,.058], yell:[1572,781,2006,1403], out:[2110,781,2542,1403], torso:[[615,118,990,708],800,215,610,.053], near:[665,310], far:[955,305],
  ua:[[1116,150,1466,670],1288,285,1270,590,10.5,1.15], fa:[[1615,159,1964,693],1760,236,1860,590,12.5,1.15], th:[[144,861,371,1374],268,965,250,1280,10,1.45], sh:[[604,836,885,1393],714,905,690,1265,11.5,1.35],
  hair:[[2090,41,2506,741],2380,120,.052,-6,-15], tail:[[982,836,1493,1401],1262,890,.05,-1,-4] },
{ id:'nyra',sheet:'nyra',T:20,sole:4,
  head:[[49,50,516,650],290,600,.058], yell:[1552,767,2021,1362], out:[2068,767,2535,1363], torso:[[633,117,1000,689],808,190,590,.054], near:[690,280], far:[935,280],
  ua:[[1147,137,1419,639],1290,265,1276,565,10.5,1.25], fa:[[1623,125,1964,642],1770,200,1880,550,12.5,1.15], th:[[138,837,410,1310],276,960,262,1240,10,1.25], sh:[[617,826,912,1336],738,905,705,1225,11.5,1.25],
  hair:[[2177,51,2389,705],2320,120,.047,-9,-9], tail:[[1015,793,1485,1374],1285,840,.047,-1,-4] },
{ id:'lumi',sheet:'lumi',T:20,sole:4.3,
  head:[[27,143,559,620],300,585,.067], yell:[1487,836,2018,1314], out:[2035,835,2559,1314], torso:[[594,101,1003,690],784,165,510,.058], near:[730,245], far:[910,250],
  ua:[[1119,189,1428,608],1274,280,1276,550,10.5], fa:[[1612,166,1881,673],1776,235,1788,565,12.5,1.15], th:[[136,821,396,1336],266,950,256,1260,10,1.35], sh:[[598,793,902,1375],732,880,728,1240,11.5,1.3],
  hair:[[2032,124,2539,684],2310,170,.055,-3,-14], tail:[[1008,821,1451,1382],1325,840,.05,-1,-4] },
];
{ const P=22, SHIFT=60, mv=(b,c)=>[b[0]-P+SHIFT*c,b[1]-P,b[2]+P+SHIFT*c,b[3]+P]; for(const h of DRAWN){ const[hb,hx,hy,hs]=h.head,face=(b,c)=>[mv(b,c),b[0]+hx-hb[0]+SHIFT*c,b[1]+hy-hb[1],hs]; h.faces=[face(hb,0),face(h.yell,3),face(h.out,4)]; const t=h.torso; h.torso=[mv(t[0],1),t[1]+SHIFT,...t.slice(2)]; h.near[0]+=SHIFT; h.far[0]+=SHIFT;
  const limb=(k,c)=>{ const l=h[k]; h[k]=[mv(l[0],c),l[1]+SHIFT*c,l[2],l[3]+SHIFT*c,...l.slice(4)]; }, loose=(k,c)=>{ const l=h[k]; if(l)h[k]=[mv(l[0],c),l[1]+SHIFT*c,...l.slice(2)]; }; limb('ua',2); limb('fa',3); limb('th',0); limb('sh',1); loose('hair',4); loose('tail',2); 
  h.leg=h.th[5]+h.sh[5]+h.sole; } }

// art: [box, grip x,y, front handle x,y, muzzle x,y]. core: middle x,y and radius of the glowing chamber.
const pad=(a,b,c,d)=>[a-20,b-20,c+20,d+20], HZ=1.5, RS=.058;
const ARMS={ tide:{art:[pad(32,136,1258,650),275,560,790,560,1256,403]}, lantern:{art:[pad(1299,138,2540,650),1549,560,2082,563,2539,397]}, prism:{art:[pad(1292,786,2548,1274),1560,1192,2085,1184,2547,989]},
  world:{s:.056,art:[pad(22,870,1258,1378),275,1280,816,1291,1256,1128],core:[648,1128,88]} };
const muzzle=id=>{ const r=ARMS[id]; return((r.art[5]-r.art[1])*(r.s||RS)-3)*HZ*1.12; };
function weaponArt(id,s=.0425){ const b=ARMS[id].art[0]; if(ART.ready)part('arsenal',b,(b[0]+b[2])/2,(b[1]+b[3])/2,s); }

const SOUL=['#2a1150','#6a1fd0','#9a3df0','#d08bff','#f7e8ff'];
function ghostTrail(s){ const t=s.tr,n=t.length/2; for(let i=0;i<n;i+=2){ const k=i/n,a=i*2.3+s.age*7,x=t[i*2]+Math.sin(a)*5,y=t[i*2+1]+Math.cos(a)*5-(1-k)*9; G.globalAlpha=.25+k*.6; paint1(i%4?SOUL[2]:SOUL[3],()=>{ const r=2+k*6; G.moveTo(x,y-r*2.1); G.quadraticCurveTo(x+r*1.3,y,x,y+r); G.quadraticCurveTo(x-r*1.3,y,x,y-r*2.1); G.closePath(); }); } G.globalAlpha=1; }

/* ---------- drawn effects: [box, anchor x,y]. The anchor is the head of a shot, the barrel end of a flash, the middle of an impact ---------- */
const FX={ world:{shot:[[37,236,394,372],341,307],ch:[[474,141,1072,452],925,298],flash:[[1137,139,1535,454],1139,298],hit:[[1574,79,2019,493],1806,300]},
  tide:{shot:[[37,706,406,824],354,765],ch:[[453,593,1068,894],960,730],flash:[[1125,610,1524,881],1131,788],hit:[[1585,560,2013,925],1804,765]},
  lantern:{shot:[[25,1160,399,1314],350,1238],ch:[[438,1057,1080,1405],987,1210],flash:[[1132,1098,1534,1360],1139,1240],hit:[[1582,1013,2017,1431],1802,1231]},
  prism:{shot:[[41,1671,413,1777],344,1724],ch:[[473,1519,1056,1911],838,1722],flash:[[1126,1558,1517,1864],1132,1728],hit:[[1574,1492,2025,1933],1800,1717]} };
const fxPart=(w,k,s)=>{ const f=FX[w][k]; if(ART.ready)part('fx',f[0],f[1],f[2],s); };
const SIZE={world:[.3,.34],tide:[.18,.36],lantern:[.21,.34],prism:[.22,.27]}, FLASH={world:.36,tide:.17,lantern:.2,prism:.24}, HIT={world:.3,tide:.1,lantern:.13,prism:.15};
// A flying shot: it flickers by flipping top and bottom, and breathes in length. The Halo spins instead.
function drawShot(id,ch,t,nb=0){ const s=SIZE[id][ch?1:0]*(1+nb*.2), f=(t*18|0)%2?-1:1; if(id==='prism'&&ch){ for(const o of[0,Math.PI])at(0,0,()=>part('fx',[838,1519,1056,1911],838,1722,s),t*15+o); return; }
  if(id==='lantern'||(id==='tide'&&ch))at(0,Math.sin(t*13)*3,()=>fxPart(id,ch?'ch':'shot',s),Math.sin(t*10)*.09,1+.07*Math.sin(t*17),1); else at(0,0,()=>fxPart(id,ch?'ch':'shot',s),0,1+.08*Math.sin(t*31),f);
  if(id==='world'&&nb)for(let i=0;i<nb;i++)zigzag(Math.cos(t*30+i*2)*12,Math.sin(t*30+i*2)*12,Math.cos(t*30+i*2+.5)*(26+nb*6),Math.sin(t*30+i*2+.5)*(26+nb*6),7,PLASMA[4],1.6,(t*24|0)*5+i); }

/* ---------- plasma: violet when fresh, then blue, cyan and white as it bounces ---------- */
const PLASMA=['#6a35ff','#5a4dff','#3f6bff','#19a8ff','#19e0ff'], PCORE=['#c9a8ff','#cdbcff','#cfe0ff','#d8f6ff','#ffffff'], RIM='#1c0f52', GILT='#ffe08a';
const gem=(x,y,r,a=0)=>()=>{ const c=Math.cos(a),s=Math.sin(a); G.moveTo(x+c*r*1.7,y+s*r*1.7); G.lineTo(x-s*r*.8,y+c*r*.8); G.lineTo(x-c*r*1.7,y-s*r*1.7); G.lineTo(x+s*r*.8,y-c*r*.8); G.closePath(); };
const star4=(x,y,r,a=0,k=.16)=>()=>{ for(let i=0;i<8;i++){ const z=i%2?r*k:r*(i%4?.62:1),b=a+i*TAU/8; i?G.lineTo(x+Math.cos(b)*z,y+Math.sin(b)*z):G.moveTo(x+Math.cos(b)*z,y+Math.sin(b)*z); } G.closePath(); };
function zigzag(x1,y1,x2,y2,amp,c,w,seed){ const R=seeded(1+(seed*7919|0)%99991), n=5, dx=x2-x1, dy=y2-y1, l=Math.hypot(dx,dy)||1, P=[[x1,y1]]; for(let i=1;i<n;i++){ const o=(R()-.5)*2*amp; P.push([x1+dx*i/n-dy/l*o,y1+dy*i/n+dx/l*o]); } P.push([x2,y2]); const path=()=>P.forEach((q,i)=>i?G.lineTo(...q):G.moveTo(...q)); line1(path,w*2.2,c); line1(path,w,'#ffffff'); }
function plasmaTrail(s){ const t=s.tr,n=t.length/2,b=Math.min(4,s.nb); for(const[w,c,a]of[[1,PLASMA[b],.55],[.55,PLASMA[Math.min(4,b+2)],.8],[.18,'#ffffff',1]]){ G.globalAlpha=a; for(let i=1;i<n;i++){ G.lineWidth=Math.max(.5,(16+s.nb*6)*w*i/n); G.strokeStyle=c; G.lineCap='round'; G.beginPath(); G.moveTo(t[i*2-2],t[i*2-1]); G.lineTo(t[i*2],t[i*2+1]); G.stroke(); } } G.globalAlpha=1; if(b)for(let i=4;i<n;i+=5)zigzag(t[i*2-8],t[i*2-7],t[i*2],t[i*2+1],10+b*4,PLASMA[4],1.3,(s.age*30|0)*13+i); }
// The chamber on the gun breathes, with two gilded sparks circling it
function coreFx(x,y,r,t){ G.globalAlpha=.3+.25*Math.sin(t*5); paint1('#d8f6ff',oval(x,y,r*(.62+.1*Math.sin(t*5)))); G.globalAlpha=1; paint1('#ffffff',star4(x,y,r*(.75+.2*Math.sin(t*9)),t*1.4,.12)); for(const o of[0,Math.PI]){ const a=t*3.2+o; paint1(o?GILT:'#19e0ff',gem(x+Math.cos(a)*r*1.45,y+Math.sin(a)*r*.6,1.1,a)); } }
function plasmaMuzzle(x,y,a,charge,kick,t){ at(x,y,()=>{ if(kick>.35){ const z=kick; paint1(PLASMA[1],star4(6,0,58*z,0,.2)); paint1('#ffffff',star4(6,0,36*z,0,.22)); line1(oval(6*z,0,11+20*(1-z),26+34*(1-z)),4*z,PLASMA[4]); }
  else if(charge>.15){ const r=2+8*charge; paint1(PLASMA[0],oval(0,0,r*1.35)); paint1(PLASMA[4],oval(0,0,r)); paint1('#ffffff',oval(0,0,r*.55)); for(let i=0;i<6;i++){ const q=(t*2.6+i/6)%1,b=i*2.4+t,d=(1-q)*38; paint1(i%2?PLASMA[3]:PCORE[0],gem(Math.cos(b)*d,Math.sin(b)*d,1+q*1.8,b)); } } },a); }
function plasmaRing(q){ const k=1-q.life/q.max, n=q.n||0, e=1-(1-k)**3, R=q.r;
  if(q.kind==='rift'){ paint1(PLASMA[Math.min(4,n)],star4(q.x,q.y,R*1.5*(1-k*.5),q.y,.14)); paint1('#ffffff',star4(q.x,q.y,R*(1-k),q.y,.16)); line1(oval(q.x,q.y,R*(.4+e)),7*(1-k)+.5,PLASMA[4]); return; }
  if(k<.3)paint1(RIM,oval(q.x,q.y,R*(.55+k))); line1(oval(q.x,q.y,R*(.35+e)),(15+n*4)*(1-k)+.5,PLASMA[Math.min(4,n)]); line1(oval(q.x,q.y,R*(.3+e*.72)),5*(1-k)+.5,'#d8f6ff'); line1(oval(q.x,q.y,R*(.5+e*.95),R*(.16+e*.3)),3.4*(1-k)+.4,GILT);
  if(k<.75){ paint1(PLASMA[4],star4(q.x,q.y,R*(1.75-k*1.4),.4+q.x,.12)); paint1('#ffffff',star4(q.x,q.y,R*(1.25-k*1.5),.4+q.x,.18)); }
  for(let i=0;i<7+n*2;i++){ const a=i*TAU/(7+n*2)+q.x, d=R*(.35+e*1.15); shape(i%3?PLASMA[(i+n)%5]:GILT,gem(q.x+Math.cos(a)*d,q.y+Math.sin(a)*d,(5+n)*(1-k*.8),a),1.8); }
  if(n>1&&k<.6)for(let i=0;i<n+1;i++){ const a=i*TAU/(n+1)+q.y; zigzag(q.x,q.y,q.x+Math.cos(a)*R*1.4,q.y+Math.sin(a)*R*1.4,R*.25,PLASMA[4],2,(k*12|0)*17+i); } }


function pose(h,s,t){ const L=h.leg, dir=Math.sign(s.vx*s.face)||1, ph=s.phase*dir, run=s.ground&&Math.abs(s.vx)>30, br=Math.sin(t*2.6);
  if(s.mood==='ko')return{hip:-8,lean:-.3,feet:[[21,-1,-.9],[27,0,-1.1]],br:br*1.6};
  if(s.dash)return{hip:-L+9,lean:.5,feet:[[-23,-5,.9],[21,-1,-.15]],br:0};
  if(!s.ground)return s.vy<0?{hip:-L-1,lean:.1,feet:[[-11,-3,.8],[9,-15,.25]],br:0}:{hip:-L-1,lean:-.04,feet:[[-12,-9,.5],[10,-4,-.2]],br:0};
  const crouch=Math.max(0,s.squash)*24;
  if(run){ const f=o=>{ const a=ph+o,q=Math.sin(a); return[-Math.cos(a)*17,-Math.max(0,q)*13,q>0?.7*Math.max(0,Math.cos(a)):-.12]; }; return{hip:-L+3+Math.cos(ph*2)*1.6+crouch,lean:.17*dir,feet:[f(Math.PI),f(0)],br:0}; }
  return{hip:-L+1+br*.5+crouch,lean:.02,feet:[[-7,0,0],[7,0,0]],br}; }

function drawnPose(h,s,t){ const P=pose(h,s,t), L=h.leg; if(s.mood==='ko')return{...P,hip:-9,feet:[[19,-1,-.9],[25,0,-1.1]]}; if(s.dash)return{hip:-L+5,lean:.4,feet:[[-18,-7,1],[17,-5,-.25]],br:0}; if(s.ground&&Math.abs(s.vx)<=30){ P.feet=[[9,0,0],[-2,0,0]]; P.hip-=.9; } return P; }
function drawCutout(h,s,t){ const z=HZ, P=drawnPose(h,s,t), T=h.T, trail=clamp(s.vx*s.face*.0012,-.3,.62)+(s.dash?.25:0), lift=clamp((s.ground?0:s.vy)*.0006,-.35,.5), sway=Math.sin(t*2.2)*.035+Math.sin(t*12)*.03*Math.min(1,Math.abs(trail)*3), ko=s.mood==='ko', br=P.br;
  const la=Math.atan2(Math.sin(s.aim),Math.abs(Math.cos(s.aim))), wa=la-P.lean, k=(s.kick||0)*6, ry=ARMS[s.weapon], gs=ry.s||RS, sh='arsenal', w=ry.art, gx=-3-Math.cos(wa)*k+Math.max(0,Math.sin(wa))*3, gy=-T+22-Math.sin(wa)*k-br*.4, R=(x,y)=>[gx+Math.cos(wa)*x-Math.sin(wa)*y,gy+Math.sin(wa)*x+Math.cos(wa)*y];
  const [tb,nx,ny,hy,ts]=h.torso, sp=([x,y])=>[(x-nx)*ts,-T+(y-ny)*ts-br*.35], ns=sp(h.near), fs=sp(h.far), upper=fn=>at(0,P.hip,fn,P.lean), torsoY=T/((hy-ny)*ts);
  const arm=(from,to,far)=>{ const[ex,ey,hx,hy2]=joint(from[0],from[1],to[0],to[1],h.ua[5],h.fa[5],1); bone(h.sheet,h.ua,from[0],from[1],ex,ey,far); bone(h.sheet,h.fa,ex,ey,hx,hy2,far); };
  const leg=(hx,f,far)=>{ const[fx,fy,r]=f,[kx,ky,ax,ay]=joint(hx,P.hip,fx-3-Math.sin(r)*3,fy-h.sole,h.th[5],h.sh[5],-1); bone(h.sheet,h.th,hx,P.hip-1,kx,ky,far); bone(h.sheet,h.sh,kx,ky,ax,ay,far); };
  G.save(); G.scale(s.face*z,z);
  const loose=(o,a,y)=>at(o[4],o[5]+y,()=>part(h.sheet,o[0],o[1],o[2],o[3]),a);
  upper(()=>{ if(h.hair)loose(h.hair,.05+trail*1.25+lift*1.6+sway*1.6-P.lean,-T); });
  upper(()=>arm(fs,ko?[13,-1]:R((w[3]-w[1])*gs,(w[4]-w[2])*gs),1));
  if(h.tail)upper(()=>loose(h.tail,trail*.75+lift+sway-P.lean*.5,0));
  leg(4,P.feet[0],1); leg(-3.6,P.feet[1],0);
  upper(()=>{ at(0,0,()=>part(h.sheet,tb,nx,hy,ts),0,1+br*.006,torsoY*(1+br*.012)); const f=h.faces[ko?2:s.dash||s.talk>0||s.power>0||(s.kick>.02&&t%4<1.3)?1:0]; at(1,-T+1.5-br*.45,()=>part(h.sheet,f[0],f[1],f[2],f[3]),clamp(la*.4,-.32,.32)-P.lean*.75+(ko?.4:0)+(s.talk>0?Math.sin(s.talk*34)*.05:0)); });
  if(!ko)upper(()=>at(gx,gy,()=>{ part(sh,w[0],w[1],w[2],gs); if(ry.core)coreFx((ry.core[0]-w[1])*gs,(ry.core[1]-w[2])*gs,ry.core[2]*gs,t); },wa));
  upper(()=>arm(ns,ko?[-4,0]:[gx,gy],0));
  G.restore(); }
function drawHero(s,t){ if(ART.ready)drawCutout(pick(DRAWN,s.hero),s,t); else paint1('rgba(255,255,255,.25)',oval(0,-38,16,36)); }
const restPose=hero=>({hero,vx:0,face:1,ground:true,squash:0,phase:0,talk:0,kick:0,aim:-.12,mood:0,dash:false,weapon:gunOf(hero)});

/* ---------- drawn bosses ---------- */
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
function flashOver(b,all){ all(); if(b.flash>0){ G.globalCompositeOperation='lighter'; G.globalAlpha=.4; all(); G.globalAlpha=1; G.globalCompositeOperation='source-over'; } }
// Baron Gulp: the origin is the middle of his round body
const GULP={jaw:0};
function drawGulp(b,t){ if(!ART.ready)return; const S=.34,q=b.squash,dz=b.state==='dizzy',tele=b.state==='tele',suck=b.state==='gulp',sw=b.state==='swoop',open=suck?1:tele&&b.next==='gulp'?.75:b.state==='lamps'?.55:sw?.8:.12+.1*Math.sin(t*2.6); b.jaw=(b.jaw||0)+(open-(b.jaw||0))*.2; const breath=suck?Math.sin(t*22)*.02:0;
  G.scale(b.f*(1+q*.35+breath),1-q*.35-breath); G.rotate(dz?Math.sin(t*4)*.12:sw?.08:Math.sin(t*1.7)*.04); if(tele)G.translate(Math.sin(t*60)*3,0);
  flashOver(b,()=>{ at(-88,2,()=>part('gulp',[2008,116,2504,654],2488,395,.27),Math.sin(t*(sw?24:suck?16:5))*.16); at(20,58,()=>part('gulp',[119,878,543,1290],180,930,.2,1),.5+Math.sin(t*6+1)*.25);
    at(50,-72,()=>part('gulp',[678,814,1242,1351],757,1300,.27),.34+Math.sin(t*2.2)*.07+(dz?.35:0)+(b.state==='lamps'?-.25*Math.abs(Math.sin(t*12)):0));
    dz?part('gulp',[656,38,1275,705],960,420,S):part('gulp',[17,38,627,705],320,420,S);
    if(!dz)at(-6,34,()=>part('gulp',[1341,280,1880,637],1398,482,.225),-.42+b.jaw*.62+(sw?Math.sin(t*26)*.12:0));
    at(-34,34,()=>part('gulp',[119,878,543,1290],180,930,.22),.35+Math.sin(t*(sw?20:6))*.3); }); }
function drawDummy(b,t){ if(!ART.ready)return; const q=b.squash; at(0,108,()=>flashOver(b,()=>part('gulp',[1959,743,2523,1418],2298,1410,.36)),Math.sin(t*22)*q*.22,1+q*.12,1-q*.12); }
const drawBoss=(b,t)=>b.id==='crab'?drawCrab(b,t):b.id==='gulp'?drawGulp(b,t):drawDummy(b,t);
function drawFoe(f,t){ if(!ART.ready)return paint1('#8d4dbf',oval(0,0,f.r)); if(f.k==='wave')part('crab',[1916,936,2526,1244],2280,1215,.15); else if(f.k==='tooth')at(0,0,()=>part('gulp',[1490,782,1716,1036],1603,909,.23),f.age*9); else if(f.k==='lamp')at(0,0,()=>part('gulp',[1366,1095,1796,1335],1667,1216,f.r/105),Math.atan2(f.vy,f.vx),1+.08*Math.sin(t*20+f.x)); else at(0,0,()=>part('crab',[1380,934,1826,1236],1699,1070,f.r/118),Math.atan2(f.vy,f.vx)); }

/* ---------- looks ---------- */
PALS.day=[...new Set([...PIX,...'f5efde f6efeb ecdddb c9dcdf f8e2cf f2dcc3 d1c0cf b7d2e2 f5b63c f0bd5b f6c299 fac51b f0a877 e19e49 aecfe0 a3cbe4 97c4e1 60cac0 8dbcce aea5ab 4f8582 79a7be 69a8ba 66a8a7 b48364 53afab 5f90af 24a095 1c8f86 b56b46 f67d37 ec4f3b e25d1c 827880 7d7542 8d4dbf 94531f d43431 b53e37 c72b2a 6d4733 854934 9e2120 761c1a 546b97 157972 431e71 405169 675c68 1b403c 493c49 6b460f 313052 023031 443533 382a20 56221a 211e27 1c1420 5b2be0 6a35ff 3f6bff 19a8ff 19e0ff c9a8ff cfe0ff d8f6ff 1c0f52 ffe08a f9f3f4 fce7c0 f5d28d f8cbb4 f3c36b f1e1e2 e4af92 d2ccdb c49b72 27dafa c0b6bc dfc750 ef7ee3 c48222 ae95cd 9f8299 7fb8a2 56bec7 a37d5b 886240 e64582 b82b49 62628d 605168 4f2445 6b4c2f 126bcd 42444f 38313f 10366c 332632 1f422b 1c2548 2d1e2c 4e3517 831e3c b329eb 6e10e2 5f0894 5a121f 280bb6 2a0974 db4d70 b03a5e f7e9d5 f6c29b edc07a f5bb5d ece3e1 f8d9ac cfc9d3 c25ee2 e6a952 aaacb8 c89773 b08357 85788a 626055 8e673f 6f3392 af333d 782631 474440 754e28 383966 3d353e 433330 4e181e 283b82 322a31 292327 212e5b 262246 57391a'.split(' ').map(c=>'#'+c)])];
const DAY={ id:'anime',name:'Anime',font:'"Anton"',ink:'#1c1420',sand:'#34506b',pal:'day',
  shape(f,p,lw){ if(f){ paint1(f,p); if(lw>=2&&isHex(f))lit(p,[lw>4?[-4,-8,15,this.dark(f)]:[-1,-2.2,4.6,this.dark(f)]]); } if(lw)line1(p,Math.max(2.4,lw*.9),INK); },
  dark:memo(c=>mix(c,'#3a2858',.34)),
  backdrop(g,w,h){ if(ART.ready)g.drawImage(ART['anime-backdrop'].near[0],0,0,w,h); else { g.fillStyle='#8fbfdc'; g.fillRect(0,0,w,h); } },
  platform(x,y,w,h){ if(!ART.ready)return paint1('#8b6a4a',()=>G.rect(x,y,w,h)); const b=(x+y)/10%2|0?[127,135,2435,495]:[127,595,2435,964], s=(h+4)/(b[3]-b[1]), e=170, m=(w+6-2*e*s)/s; at(x-3,y-2,()=>{ part('stage',[b[0],b[1],b[0]+e,b[3]],b[0],b[1],s); part('stage',[b[2]-e,b[1],b[2],b[3]],b[2]-e-(e+m),b[1],s); part('stage',[b[0]+e,b[1],b[0]+e+m+1,b[3]],b[0],b[1],s); }); },
  // The dock strip is cut in the middle of two planks and mirrored, so the joins never show.
  ground(g,w,y,h){ g.fillStyle=this.sand; g.fillRect(0,y,w,h-y); if(!ART.ready)return; const b=[450,1126,2125,1329], s=.44, L=(b[2]-b[0])*s; for(let x=0,i=0;x<w;x+=L-1,i++)i%2?at(x+L,y-4,()=>part('stage',b,b[0],b[1],s),0,-1,1):at(x,y-4,()=>part('stage',b,b[0],b[1],s)); } };
const LOOKS=[{ ...DAY, id:'animepix', name:'Anime pixels', font:'"Silkscreen"', pixel:1.45 },DAY]; LK=LOOKS[0];
