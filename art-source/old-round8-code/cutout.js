// Drawn cut-out heroes on the shared skeleton. The SAME joints drive every drawing style: a look only says which set of sheets to use.
// Numbers are positions in the original hero sheet (2560 x 1440). build.py moves column c right by 60*c; SHIFT adds the same here.
const ART={ready:false}, CAST=['saya','vesper','cassia','lumi','ilvara','auren','nyra','rowan','vera','dozer','nico','odette'], KS={weapons:.3,arms:.4,world:.4,bold:.4,bold2:.4,crab:.6,stage:.5,backdrop:1};
const FILES=[...CAST,'weapons','arms','world','bold','bold2','crab','stage','backdrop'].map(n=>'anime-'+n);
function half(c){ const n=document.createElement('canvas'); n.width=Math.max(1,c.width>>1); n.height=Math.max(1,c.height>>1); const k=n.getContext('2d'); k.imageSmoothingQuality='high'; k.drawImage(c,0,0,n.width,n.height); return n; }
function loadArt(done){ const mip=c=>[c,half(c),half(half(c))]; Promise.all(FILES.map(n=>new Promise((ok,no)=>{ const i=new Image(), kind=n.split('-')[1]; i.onload=()=>{ const c=document.createElement('canvas'); c.width=i.width; c.height=i.height; c.getContext('2d').drawImage(i,0,0); let far=null; if(CAST.includes(kind)||kind==='crab'){ far=document.createElement('canvas'); far.width=c.width; far.height=c.height; const k=far.getContext('2d'); k.drawImage(c,0,0); k.globalCompositeOperation='source-atop'; k.fillStyle='rgba(34,24,66,.34)'; k.fillRect(0,0,c.width,c.height); far=mip(far); } ART[n]={k:KS[kind]||.3,near:mip(c),far}; ok(); }; i.onerror=()=>no(Error('Could not load '+n)); i.src='img/'+n+'.webp'; }))).then(()=>{ART.ready=true;done();}).catch(e=>{ART.error=e.message;console.warn(e.message);done();}); }
const sheetOf=n=>ART['anime-'+n];
// Draw box [x0,y0,x1,y1] of a sheet so that its point (px,py) lands on the origin. s = world units per sheet pixel.
function part(sheet,b,px,py,s,far){ const A=sheetOf(sheet),set=(far&&A.far)||A.near,m=G.getTransform(),e=s/A.k*Math.sqrt(Math.abs(m.a*m.d-m.b*m.c)), j=e<.3?2:e<.6?1:0, c=set[j], q=A.k/(1<<j); G.imageSmoothingQuality='high'; G.drawImage(c,b[0]*q,b[1]*q,(b[2]-b[0])*q,(b[3]-b[1])*q,(b[0]-px)*s,(b[1]-py)*s,(b[2]-b[0])*s,(b[3]-b[1])*s); }
// A limb image has two joints. It is scaled and turned so that they land exactly on the two bone ends.
function bone(sheet,l,x1,y1,x2,y2,far){ const[b,ax,ay,bx,by,len,wide=1]=l, s=len/Math.hypot(bx-ax,by-ay); at(x1,y1,()=>part(sheet,b,ax,ay,s,far),Math.atan2(y2-y1,x2-x1)-Math.atan2(by-ay,bx-ax),wide,1); }

/* limb: [box, upper joint x,y, lower joint x,y, bone length, extra width]. head/loose: [box, joint x,y, scale, place x,y] */
const DRAWN=[
{ id:'rilvara',sheet:'ilvara',eye:.25,skill:'s_mark',sig:'pinball',name:'Ilvara, Crimson Empress',royal:1,T:20,sole:4.1,
  head:[[77,37,524,685],280,640,.058], yell:[1572,781,2006,1403], out:[2110,781,2542,1403], torso:[[615,118,990,708],800,215,610,.053], near:[665,310], far:[955,305],
  ua:[[1116,150,1466,670],1288,285,1270,590,10.5,1.15], fa:[[1615,159,1964,693],1760,236,1860,590,12.5,1.15], th:[[144,861,371,1374],268,965,250,1280,10,1.45], sh:[[604,836,885,1393],714,905,690,1265,11.5,1.35],
  hair:[[2090,41,2506,741],2380,120,.052,-6,-15], tail:[[982,836,1493,1401],1262,890,.05,-1,-4] },
{ id:'rnyra',sheet:'nyra',skill:'s_moon',sig:'popper',name:'Nyra, Moon Oracle',royal:1,T:20,sole:4,
  head:[[49,50,516,650],290,600,.058], yell:[1552,767,2021,1362], out:[2068,767,2535,1363], torso:[[633,117,1000,689],808,190,590,.054], near:[690,280], far:[935,280],
  ua:[[1147,137,1419,639],1290,265,1276,565,10.5,1.25], fa:[[1623,125,1964,642],1770,200,1880,550,12.5,1.15], th:[[138,837,410,1310],276,960,262,1240,10,1.25], sh:[[617,826,912,1336],738,905,705,1225,11.5,1.25],
  hair:[[2177,51,2389,705],2320,120,.047,-9,-9], tail:[[1015,793,1485,1374],1285,840,.047,-1,-4] },
{ id:'rsaya',sheet:'saya',sig:'popper',skill:'s_talis',name:'Saya, Storm Shrine',royal:1,T:20,sole:4,
  head:[[48,144,489,592],240,570,.061], yell:[1565,855,2014,1302], out:[2081,857,2531,1303], torso:[[572,77,991,683],764,150,500,.057], near:[715,225], far:[905,230],
  ua:[[1090,86,1488,656],1320,235,1285,565,10.5,1.15], fa:[[1627,130,1968,650],1756,210,1880,510,12.5], th:[[160,845,390,1330],272,950,252,1250,10,1.4], sh:[[608,785,897,1404],744,870,735,1270,11.5,1.4],
  hair:[[2098,15,2496,728],2390,130,.053,-8,-17], tail:[[1052,778,1459,1401],1320,800,.046,-2,-5] },
{ id:'rvesper',sheet:'vesper',sig:'ducky',skill:'s_orbit',name:'Vesper, Star Sorcerer',royal:1,T:20.5,sole:4,
  head:[[21,72,540,634],310,590,.059], yell:[1502,787,2014,1349], out:[2039,785,2552,1350], torso:[[629,85,1000,705],810,150,550,.053], near:[700,290], far:[920,290],
  ua:[[1174,112,1389,678],1280,225,1276,585,10.5,1.6], fa:[[1591,105,1908,685],1750,195,1810,575,12.5,1.3], th:[[155,807,369,1360],262,915,256,1280,10,1.75], sh:[[616,807,898,1374],726,895,725,1250,11.5,1.35],
  over:[[1991,150,2536,610],2260,410,.08,1,5], tail:[[995,772,1438,1412],1330,815,.049,-2,-5] },
{ id:'rcassia',sheet:'cassia',sig:'soda',skill:'s_prism',name:'Cassia, Prism Duchess',royal:1,T:20,sole:4.2,
  head:[[47,108,535,598],314,535,.062], yell:[1537,830,2026,1321], out:[2061,831,2550,1326], torso:[[644,66,997,695],806,140,500,.057], near:[712,220], far:[920,220],
  ua:[[1105,175,1436,605],1360,265,1308,550,10.5,1.1], fa:[[1674,124,1914,627],1762,200,1808,515,12.5,1.15], th:[[175,820,379,1316],276,920,242,1255,10,1.65], sh:[[620,796,911,1370],740,870,728,1235,11.5,1.35],
  front:[[2074,162,2527,622],2486,362,.05,-3,-3], tail:[[1036,788,1455,1390],1370,820,.047,-1,-4] },
{ id:'rlumi',sheet:'lumi',sig:'bees',skill:'s_dream',name:'Lumi, Dream Witch',royal:1,T:20,sole:4.3,
  head:[[27,143,559,620],300,585,.067], yell:[1487,836,2018,1314], out:[2035,835,2559,1314], torso:[[594,101,1003,690],784,165,510,.058], near:[730,245], far:[910,250],
  ua:[[1119,189,1428,608],1274,280,1276,550,10.5], fa:[[1612,166,1881,673],1776,235,1788,565,12.5,1.15], th:[[136,821,396,1336],266,950,256,1260,10,1.35], sh:[[598,793,902,1375],732,880,728,1240,11.5,1.3],
  hair:[[2032,124,2539,684],2310,170,.055,-3,-14], tail:[[1008,821,1451,1382],1325,840,.05,-1,-4] },
{ id:'rauren',sheet:'auren',eye:.21,sig:'ducky',name:'Auren, Sun King',royal:1,old:1,skill:'s_mark',T:20.5,sole:4,
  head:[[30,109,515,571],306,545,.063], yell:[1522,822,2008,1283], out:[2054,825,2537,1283], torso:[[582,78,992,655],805,170,565,.053], near:[655,255], far:[965,255],
  ua:[[1070,120,1507,626],1240,300,1236,565,10.5], fa:[[1644,114,1931,664],1774,200,1822,570,12.5,1.2], th:[[127,827,385,1333],258,935,270,1245,10,1.4], sh:[[608,791,909,1374],768,890,735,1250,11.5,1.35],
  cape:[[1023,806,1480,1370],1310,840,.07,-4,2] },
{ id:'rrowan',sheet:'rowan',eye:.13,sig:'bees',name:'Rowan, Thorn Knight',royal:1,old:1,skill:'s_moon',T:20.5,sole:4,
  head:[[71,93,514,612],325,575,.062], yell:[1565,796,2017,1310], out:[2081,798,2528,1310], torso:[[618,133,985,702],785,195,600,.055], near:[685,285], far:[930,280],
  ua:[[1091,124,1444,668],1285,300,1276,595,10.5,1.15], fa:[[1654,175,1910,655],1778,245,1822,578,12.5,1.2], th:[[151,841,395,1323],262,955,250,1245,10,1.4], sh:[[659,830,927,1356],766,900,745,1240,11.5,1.35],
  cape:[[1054,781,1459,1388],1345,815,.067,-4,2] },
{ id:'ivera',sheet:'vera',name:'Vera, captain',T:20,sole:4.6,
  head:[[59,94,540,632],274,590,.059], yell:[1511,812,1992,1346], out:[2044,812,2525,1346], torso:[[605,124,1030,660],824,196,580,.054], near:[678,300], far:[950,290],
  ua:[[1143,122,1427,666],1290,265,1293,530,10], fa:[[1620,135,1931,673],1756,240,1792,558,11.5], th:[[110,827,424,1350],264,980,266,1203,9.5], sh:[[590,818,909,1369],742,950,709,1254,11],
  hair:[[2063,77,2503,721],2452,300,.05,-9,-13], tail:[[995,837,1475,1327],1249,880,.047,-1,-4] },
{ id:'idozer',sheet:'dozer',name:'Dozer, demolition',T:21,sole:5,
  head:[[77,132,472,625],243,585,.06], yell:[1587,827,1978,1320], out:[2111,827,2508,1320], torso:[[559,95,1029,659],799,186,594,.058], near:[650,285], far:[985,280],
  ua:[[1137,114,1468,651],1326,275,1272,545,10.5], fa:[[1629,114,2023,655],1762,232,1889,530,12], th:[[60,807,446,1347],289,985,256,1183,8.8], sh:[[579,793,977,1374],750,934,728,1242,11.5],
  back:[[1079,871,1486,1325],1425,1100,.05,-9,-9] },
{ id:'inico',sheet:'nico',name:'Nico, street racer',T:20,sole:5,
  head:[[22,135,569,598],274,556,.061], yell:[1467,831,2015,1296], out:[2009,830,2553,1296], torso:[[602,102,1089,680],832,210,610,.053], near:[694,325], far:[1005,330],
  ua:[[1166,116,1477,689],1340,268,1313,550,10], fa:[[1611,123,1950,696],1754,255,1812,584,12], th:[[87,808,441,1363],287,985,270,1200,9.2], sh:[[569,785,979,1379],760,940,740,1244,11.4],
  tail:[[1069,808,1413,1365],1339,870,.045,-7,-3] },
{ id:'iodette',sheet:'odette',name:'Odette, champion',T:20.5,sole:4.4,
  head:[[47,98,526,602],294,585,.06], yell:[1538,792,2018,1296], out:[2060,791,2542,1296], torso:[[581,110,1010,671],819,196,585,.056], near:[675,275], far:[960,270],
  ua:[[1143,141,1421,627],1275,290,1283,535,10], fa:[[1631,141,1980,643],1787,235,1872,532,11.5], th:[[128,819,419,1336],284,965,264,1210,10], sh:[[636,792,957,1352],763,925,735,1236,11.5],
  tail:[[1048,859,1481,1335],1290,890,.047,-1,-3] },
];
{ const P=22, SHIFT=60, mv=(b,c)=>[b[0]-P+SHIFT*c,b[1]-P,b[2]+P+SHIFT*c,b[3]+P]; for(const h of DRAWN){ const[hb,hx,hy,hs]=h.head,face=(b,c)=>[mv(b,c),b[0]+hx-hb[0]+SHIFT*c,b[1]+hy-hb[1],hs]; h.faces=[face(hb,0),face(h.yell,3),face(h.out,4)]; const t=h.torso; h.torso=[mv(t[0],1),t[1]+SHIFT,...t.slice(2)]; h.near[0]+=SHIFT; h.far[0]+=SHIFT;
  const limb=(k,c)=>{ const l=h[k]; h[k]=[mv(l[0],c),l[1]+SHIFT*c,l[2],l[3]+SHIFT*c,...l.slice(4)]; }, loose=(k,c)=>{ const l=h[k]; if(l)h[k]=[mv(l[0],c),l[1]+SHIFT*c,...l.slice(2)]; }; limb('ua',2); limb('fa',3); limb('th',0); limb('sh',1); loose('hair',4); loose('tail',2); loose('back',2); loose('cape',2); loose('over',4); loose('front',4);
  h.group=h.royal&&!h.old?'royal':'drawn'; h.drawn=1; h.legs=1; h.leg=h.th[5]+h.sh[5]+h.sole; } }
HEROES.unshift(...DRAWN);
GROUPS.unshift({id:'royal',name:'Crowned heroes',note:'Six playable heroes. Three deal damage. Three support the team: their own shots are 25% weaker.'},{id:'drawn',name:'Earlier heroes',note:'From past rounds. Only to look at.'});

// [box, grip x,y, front handle x,y]
const GUNS={popper:[[14,84,826,676],140,520,540,560],soda:[[854,100,1674,684],996,520,1354,560],ducky:[[1688,112,2540,684],1803,520,2162,560],banana:[[14,794,790,1330],140,1175,547,1212],bees:[[824,742,1674,1338],949,1175,1359,1212],pinball:[[1680,832,2550,1346],1869,1175,2227,1212]};
const GS=.053, flatWeapon=drawWeapon, flatShot=drawShot;
/* Royal weapons: oversized, serious, one rarity each. For now they borrow the behaviour of the toy with the same id.
   art: [box, grip x,y, front handle x,y, muzzle x,y] */
const RARE={
  popper:{name:'Tidepiercer',rarity:'Rare',col:'#2f86ff',lite:'#bfe6ff',desc:'Repeating rifle of the drowned fleet. Fast and steady, never the wrong choice.'},
  bees:{name:'Wraith Lantern',rarity:'Epic',col:'#9a3df0',lite:'#ecc8ff',desc:'Frees ghost flames that chase the target, fly through it and turn back to strike again.'},
  ducky:{name:'Sunspire',rarity:'Legendary',col:'#ff9d1e',lite:'#fff2b0',desc:'Lobs a small sun over the claws. It bounces twice, then explodes.'},
  soda:{name:'Petalstorm',rarity:'Epic',col:'#e8308f',lite:'#ffd3e6',desc:'A storm of blades shaped like petals. Huge damage, but only at close range.'},
  banana:{name:'Prism Halo',rarity:'Epic',col:'#2cc4d6',lite:'#ffc4f4',desc:'Throws a spinning crystal ring. It passes through everything and hits again on the way back.'} };
const pad=(a,b,c,d)=>[a-20,b-20,c+20,d+20];
const LASTARMS={
  popper:{...RARE.popper,sheet:'arms',art:[pad(45,145,1236,688),328,584,824,600,1224,419]},
  bees:{...RARE.bees,sheet:'arms',art:[pad(1305,40,2524,720),1587,584,2080,600,2512,424]},
  ducky:{...RARE.ducky,sheet:'arms',art:[pad(25,723,1235,1371),333,1224,824,1264,1224,976]},
  soda:{...RARE.soda,sheet:'arms',art:[pad(1292,761,2532,1395),1584,1224,2117,1256,2512,1016]} };
const BOLD={
  popper:{...RARE.popper,sheet:'bold',art:[pad(32,136,1258,650),275,560,790,560,1256,403]},
  bees:{...RARE.bees,sheet:'bold',art:[pad(1299,138,2540,650),1549,560,2082,563,2539,397]},
  ducky:{...RARE.ducky,sheet:'bold',art:[pad(14,742,1264,1287),264,1192,795,1200,1264,1016]},
  soda:{...RARE.soda,sheet:'bold',art:[pad(1296,764,2540,1289),1533,1192,2082,1203,2539,1013]},
  banana:{...RARE.banana,sheet:'bold2',art:[pad(1292,786,2548,1274),1560,1192,2085,1184,2547,989]} };
// Four designs for the mythic weapon. core: middle x,y and radius of the plasma chamber.
const WORLDS=[['Eclipse',pad(29,167,1250,643),280,536,832,552,1240,384,[659,384,92]],['Shattered',pad(1302,242,2541,643),1555,536,2101,552,2528,384,[1990,384,60]],['Astrolabe',pad(19,764,1263,1262),259,1152,784,1168,1210,1000,[600,995,95]],['Greatblade',pad(1288,776,2544,1263),1520,1152,2032,1168,2528,1000,[1827,995,70]]]
  .map(([design,b,...a])=>({name:'Worldender',design,rarity:'Mythic',col:'#6a35ff',lite:'#d8f6ff',desc:'Holds a dying star. Each bounce adds 60% damage and makes the plasma grow. Drag to aim and plan the angle.',sheet:'world',s:.054,plasma:1,art:[b,...a.slice(0,6)],core:a[6]}));
BOLD.pinball={...WORLDS[0],sheet:'bold2',s:.056,art:[pad(22,150,1258,658),275,560,816,571,1256,408],core:[648,408,88]};
const HZ=1.5, RS=.058, TOYS=WEAPONS.map(w=>({name:w.name,desc:w.desc}));
const armsOf=id=>save.arms===1?(id==='pinball'?WORLDS[0]:LASTARMS[id]):BOLD[id]; // 0 bold designs, 1 those of round 7
const royal=id=>LK.set&&ART.ready?armsOf(id):null;
function setArms(){ WEAPONS.forEach((w,i)=>{ const r=armsOf(w.id); w.name=r?r.name:TOYS[i].name; w.desc=r?r.rarity+'. '+r.desc:TOYS[i].desc; }); }
const muzzle=id=>{ const r=royal(id); return r?((r.art[5]-r.art[1])*(r.s||RS)-3)*HZ*1.12:52; };
drawWeapon=function(id,goo){ if(!ART.ready||!LK.set)return flatWeapon(id,goo); const r=royal(id), w=r?r.art:GUNS[id]; at(-4,8,()=>part(r?r.sheet||'royal':'weapons',w[0],w[1],w[2],.05)); };
function weaponIcon(id){ const r=royal(id); if(!r)return at(-6,4,()=>drawWeapon(id),0,.95); const b=r.art[0]; part(r.sheet||'royal',b,(b[0]+b[2])/2,(b[1]+b[3])/2,.0425); }

/* ---------- plasma: violet when fresh, then blue, cyan and white as it bounces ---------- */
const PLASMA=['#6a35ff','#5a4dff','#3f6bff','#19a8ff','#19e0ff'], PCORE=['#c9a8ff','#cdbcff','#cfe0ff','#d8f6ff','#ffffff'], RIM='#1c0f52', GILT='#ffe08a';
const gem=(x,y,r,a=0)=>()=>{ const c=Math.cos(a),s=Math.sin(a); G.moveTo(x+c*r*1.7,y+s*r*1.7); G.lineTo(x-s*r*.8,y+c*r*.8); G.lineTo(x-c*r*1.7,y-s*r*1.7); G.lineTo(x+s*r*.8,y-c*r*.8); G.closePath(); };
const star4=(x,y,r,a=0,k=.16)=>()=>{ for(let i=0;i<8;i++){ const z=i%2?r*k:r*(i%4?.62:1),b=a+i*TAU/8; i?G.lineTo(x+Math.cos(b)*z,y+Math.sin(b)*z):G.moveTo(x+Math.cos(b)*z,y+Math.sin(b)*z); } G.closePath(); };
function zigzag(x1,y1,x2,y2,amp,c,w,seed){ const R=seeded(1+(seed*7919|0)%99991), n=5, dx=x2-x1, dy=y2-y1, l=Math.hypot(dx,dy)||1, P=[[x1,y1]]; for(let i=1;i<n;i++){ const o=(R()-.5)*2*amp; P.push([x1+dx*i/n-dy/l*o,y1+dy*i/n+dx/l*o]); } P.push([x2,y2]); const path=()=>P.forEach((q,i)=>i?G.lineTo(...q):G.moveTo(...q)); line1(path,w*2.2,c); line1(path,w,'#ffffff'); }
function plasmaBall(r,n,t){ n=Math.min(4,n); const c=PLASMA[n], tick=t*24|0, blob=(k,ph,f)=>()=>{ for(let i=0;i<=20;i++){ const a=i/20*TAU,z=r*k*(1+.1*Math.sin(a*3+t*17+ph)+.07*Math.sin(a*5-t*23)); i?G.lineTo(Math.cos(a)*z*f,Math.sin(a)*z):G.moveTo(Math.cos(a)*z*f,Math.sin(a)*z); } G.closePath(); };
  for(const[o,l,w]of[[-.62,2.5,.42],[.62,2.3,.42],[0,3.7+n*.4,.6]]){ const q=l*(1+.16*Math.sin(t*41+o*9)); shape(o?PLASMA[Math.max(0,n-1)]:c,()=>{ G.moveTo(0,r*(o-w)); G.quadraticCurveTo(-r*q*.5,r*(o*1.5-w),-r*q,r*o*1.2); G.quadraticCurveTo(-r*q*.5,r*(o*1.5+w),0,r*(o+w)); G.closePath(); },0); }
  paint1(RIM,blob(1.52,0,1)); paint1(c,blob(1.3,0,1)); paint1(PLASMA[Math.min(4,n+2)],()=>{ G.arc(0,0,r*1.02,t*11,t*11+Math.PI); G.arc(Math.cos(t*11)*r*.3,Math.sin(t*11)*r*.3,r*.72,t*11+Math.PI,t*11,true); G.closePath(); }); paint1(PCORE[n],oval(r*.12,0,r*.6)); if(n>1)paint1('#ffffff',star4(r*.1,0,r*(1.1+n*.16),t*5));
  for(let i=0;i<n;i++){ const a=(tick*2.4+i*TAU/n)%TAU; zigzag(Math.cos(a)*r,Math.sin(a)*r,Math.cos(a+.4)*r*(2+n*.18),Math.sin(a+.4)*r*(2+n*.18),r*.4,PLASMA[4],1.5,tick*5+i); }
  at(0,0,()=>{ const e=oval(0,0,r*2.05,r*.62); line1(e,3.6,RIM); line1(e,1.7,GILT); for(let i=0;i<=n;i++){ const a=t*9+i*TAU/(n+1); shape(GILT,gem(Math.cos(a)*r*2.05,Math.sin(a)*r*.62,r*.26,a),1.6); } },.5+Math.sin(t*6)*.25); }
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

/* ---------- ghost flames of the Wraith Lantern ---------- */
const SOUL=['#2a1150','#6a1fd0','#9a3df0','#d08bff','#f7e8ff'];
// A flame that flies head first: three licking tails, a pale heart and two dark hollow eyes
function ghostFlame(r,t){ const w=i=>Math.sin(t*19+i*2.1)*r*.45, body=k=>()=>{ G.moveTo(r*1.5*k,0); G.bezierCurveTo(r*1.4*k,-r*1.25*k,-r*.2,-r*1.45*k,-r*1.1*k,-r*.95*k); G.quadraticCurveTo(-r*2*k,-r*.9*k+w(0)*.5,-r*2.9*k,-r*1.15*k+w(0)); G.quadraticCurveTo(-r*2*k,-r*.35*k,-r*1.8*k,-r*.3*k); G.quadraticCurveTo(-r*3*k,-r*.1*k+w(1)*.5,-r*4.2*k,w(1)); G.quadraticCurveTo(-r*2.8*k,r*.4*k,-r*1.8*k,r*.4*k); G.quadraticCurveTo(-r*2*k,r*.9*k,-r*2.7*k,r*1.2*k+w(2)); G.quadraticCurveTo(-r*1.8*k,r*1.15*k,-r*1.1*k,r*.95*k); G.bezierCurveTo(-r*.2,r*1.45*k,r*1.4*k,r*1.25*k,r*1.5*k,0); G.closePath(); };
  paint1(SOUL[0],body(1.22)); paint1(SOUL[2],body(1)); paint1(SOUL[3],body(.72)); paint1(SOUL[1],oval(r*.35,0,r*.95,r*.8)); for(const y of[-1,1])paint1(SOUL[4],()=>{ G.moveTo(r*1.15,r*.12*y); G.lineTo(r*.2,r*.62*y); G.quadraticCurveTo(r*.1,r*.2*y,r*1.15,r*.12*y); G.closePath(); }); }
function ghostTrail(s){ const t=s.tr,n=t.length/2; for(let i=0;i<n;i+=2){ const k=i/n,a=i*2.3+s.age*7,x=t[i*2]+Math.sin(a)*5,y=t[i*2+1]+Math.cos(a)*5-(1-k)*9; G.globalAlpha=.25+k*.6; paint1(i%4?SOUL[2]:SOUL[3],()=>{ const r=2+k*6; G.moveTo(x,y-r*2.1); G.quadraticCurveTo(x+r*1.3,y,x,y+r); G.quadraticCurveTo(x-r*1.3,y,x,y-r*2.1); G.closePath(); }); } G.globalAlpha=1; }
// Impact: a crown of small flames rises and curls around the spot
function soulRing(q){ const k=1-q.life/q.max,R=q.r*(.4+.7*Math.sqrt(k)); if(k<.35)paint1(SOUL[4],oval(q.x,q.y,R*(.7-k))); line1(oval(q.x,q.y,R,R*.55),5*(1-k)+.5,SOUL[3]); for(let i=0;i<6;i++){ const a=i*TAU/6+q.x+k*1.6,r=(q.n?9:7)*(1-k*.8),x=q.x+Math.cos(a)*R,y=q.y+Math.sin(a)*R*.55-k*26; for(const[z,c]of[[1.5,SOUL[0]],[1.1,SOUL[2]],[.55,SOUL[4]]])paint1(c,()=>{ const e=r*z; G.moveTo(x,y-e*2.2); G.quadraticCurveTo(x+e*1.4,y,x,y+e); G.quadraticCurveTo(x-e*1.4,y,x,y-e*2.2); G.closePath(); }); } }

// Simple energy shots until each of the other royal weapons gets its own
drawShot=function(id,r,goo,t=0,nb=0){ const q=royal(id); if(!q)return flatShot(id,r,goo,t); if(q.plasma)return plasmaBall(r,nb,t); const f=1+.12*Math.sin(t*40);
  if(id==='popper'){ shape(q.col,()=>{G.moveTo(r*2.6,0);G.quadraticCurveTo(0,-r*1.2,-r*2.4,0);G.quadraticCurveTo(0,r*1.2,r*2.6,0);G.closePath()},2.5); paint1(q.lite,oval(r*.5,0,r*1.2,r*.4)); }
  else if(id==='soda'){ shape(q.col,()=>{G.moveTo(r*1.7,0);G.quadraticCurveTo(0,-r*1.3,-r*1.5,-r*.2);G.quadraticCurveTo(-r*.4,r*1.1,r*1.7,0);G.closePath()},2); paint1(q.lite,oval(r*.3,-r*.15,r*.7,r*.22,-.2)); }
  else if(id==='bees')ghostFlame(r,t);
  else if(id==='banana'){ line1(oval(0,0,r*1.25),r*.62,INK); line1(oval(0,0,r*1.25),r*.34,'#fff2c4'); for(let i=0;i<6;i++){ const a=i*TAU/6; shape(i%2?'#53d9e6':'#f29be4',gem(Math.cos(a)*r*1.45,Math.sin(a)*r*1.45,r*.52,a+.9),2.2); } }
  else if(id==='ducky'){ shape(q.col,()=>{for(let i=0;i<16;i++){const a=i*TAU/16+t*3,z=r*(i%2?1.05:1.65*f);i?G.lineTo(Math.cos(a)*z,Math.sin(a)*z):G.moveTo(Math.cos(a)*z,Math.sin(a)*z)}G.closePath()},3); paint1(q.lite,oval(0,0,r*.75)); }
  else { shape(q.col,()=>{G.moveTo(r*1.5,0);G.quadraticCurveTo(r*1.1,-r*1.5,-r*.6,-r*1.1);G.lineTo(-r*2.4*f,-r*1.3);G.lineTo(-r*1.5,-r*.2);G.lineTo(-r*3*f,r*.3);G.lineTo(-r*1.2,r*.5);G.lineTo(-r*1.9,r*1.4);G.quadraticCurveTo(r*1.2,r*1.6,r*1.5,0);G.closePath()},3); paint1(q.lite,oval(r*.2,0,r*.75)); } };

function drawnPose(h,s,t){ const P=pose(h,s,t), L=h.leg; if(s.mood==='ko')return{...P,hip:-9,feet:[[19,-1,-.9],[25,0,-1.1]]}; if(s.dash)return{hip:-L+5,lean:.4,feet:[[-18,-7,1],[17,-5,-.25]],br:0}; if(s.ground&&Math.abs(s.vx)<=30){ P.feet=[[9,0,0],[-2,0,0]]; P.hip-=.9; } return P; }
function drawCutout(h,s,t,bones){ const z=HZ, P=drawnPose(h,s,t), T=h.T, trail=clamp(s.vx*s.face*.0012,-.3,.62)+(s.dash?.25:0), lift=clamp((s.ground?0:s.vy)*.0006,-.35,.5), sway=Math.sin(t*2.2)*.035+Math.sin(t*12)*.03*Math.min(1,Math.abs(trail)*3), ko=s.mood==='ko', B=[], br=P.br;
  const la=Math.atan2(Math.sin(s.aim),Math.abs(Math.cos(s.aim))), wa=la-P.lean, k=(s.kick||0)*6, ry=royal(s.weapon), gs=ry?ry.s||RS:GS, sh=ry?ry.sheet||'royal':'weapons', w=ry?ry.art:GUNS[s.weapon], gx=(ry?-3:2)-Math.cos(wa)*k+Math.max(0,Math.sin(wa))*3, gy=-T+(ry?22+(ry.drop||0):19)-Math.sin(wa)*k-br*.4, R=(x,y)=>[gx+Math.cos(wa)*x-Math.sin(wa)*y,gy+Math.sin(wa)*x+Math.cos(wa)*y];
  const [tb,nx,ny,hy,ts]=h.torso, sp=([x,y])=>[(x-nx)*ts,-T+(y-ny)*ts-br*.35], ns=sp(h.near), fs=sp(h.far), upper=fn=>at(0,P.hip,fn,P.lean), torsoY=T/((hy-ny)*ts);
  const arm=(from,to,far)=>{ const[ex,ey,hx,hy2]=joint(from[0],from[1],to[0],to[1],h.ua[5],h.fa[5],1); bone(h.sheet,h.ua,from[0],from[1],ex,ey,far); bone(h.sheet,h.fa,ex,ey,hx,hy2,far); B.push([1,from[0],from[1],ex,ey,hx,hy2]); };
  const leg=(hx,f,far)=>{ const[fx,fy,r]=f,[kx,ky,ax,ay]=joint(hx,P.hip,fx-3-Math.sin(r)*3,fy-h.sole,h.th[5],h.sh[5],-1); bone(h.sheet,h.th,hx,P.hip-1,kx,ky,far); bone(h.sheet,h.sh,kx,ky,ax,ay,far); B.push([0,hx,P.hip,kx,ky,ax,ay]); };
  G.save(); G.scale(s.face*z,z);
  const loose=(o,a,y)=>at(o[4],o[5]+y,()=>part(h.sheet,o[0],o[1],o[2],o[3]),a);
  if(h.cape)upper(()=>loose(h.cape,.12+trail*.95+lift+sway*1.3-P.lean*.6,-T));
  upper(()=>{ if(h.back)loose(h.back,-.05+sway*.6,-br*.4-4); if(h.hair)loose(h.hair,.05+trail*1.25+lift*1.6+sway*1.6-P.lean,-T); });
  upper(()=>arm(fs,ko?[13,-1]:R((w[3]-w[1])*gs,(w[4]-w[2])*gs),1));
  if(h.tail)upper(()=>loose(h.tail,trail*.75+lift+sway-P.lean*.5,0));
  leg(4,P.feet[0],1); leg(-3.6,P.feet[1],0);
  if(h.front)upper(()=>loose(h.front,trail*.3+sway*.8-P.lean*.4,0));
  upper(()=>{ at(0,0,()=>part(h.sheet,tb,nx,hy,ts),0,1+br*.006,torsoY*(1+br*.012)); const f=h.faces[ko?2:s.dash||s.talk>0||s.power>0||(s.kick>.02&&t%4<1.3)?1:0]; at(1,-T+1.5-br*.45,()=>part(h.sheet,f[0],f[1],f[2],f[3]),clamp(la*.4,-.32,.32)-P.lean*.75+(ko?.4:0)+(s.talk>0?Math.sin(s.talk*34)*.05:0)); });
  if(h.over)upper(()=>loose(h.over,Math.sin(t*1.7)*.06-P.lean*.5,-T+Math.sin(t*2.3)*1.2));
  if(!ko)upper(()=>at(gx,gy,()=>{ part(sh,w[0],w[1],w[2],gs); if(ry&&ry.core)coreFx((ry.core[0]-w[1])*gs,(ry.core[1]-w[2])*gs,ry.core[2]*gs,t); },wa));
  upper(()=>arm(ns,ko?[-4,0]:[gx,gy],0));
  if(bones){ const dot=(x,y)=>{paint1('#fff',oval(x,y,2.2));line1(oval(x,y,2.2),1.3,'#140f2e')}; for(const[u,...p]of B){ const f=()=>{line1(()=>{G.moveTo(p[0],p[1]);G.lineTo(p[2],p[3]);G.lineTo(p[4],p[5])},2.2,'#ff3da0');for(let i=0;i<6;i+=2)dot(p[i],p[i+1])}; u?upper(f):f(); } upper(()=>{line1(()=>{G.moveTo(0,0);G.lineTo(0,-T);G.lineTo(0,-T-13)},2.2,'#ff3da0');dot(0,0);dot(0,-T);dot(0,-T-13)}); }
  G.restore(); }
const drawnAdult=drawAdult; drawAdult=function(h,s,t,b){ if(!h.drawn)return drawnAdult(h,s,t,b); if(ART.ready)drawCutout(h,s,t,b); else paint1('rgba(255,255,255,.25)',oval(0,-38,16,36)); };

/* ---------- drawn boss ---------- */
const flatCrab=drawCrab;
drawCrab=function(b,t){ if(!ART.ready||!LK.set)return flatCrab(b,t); const dz=b.state==='dizzy',tele=b.state==='tele',q=b.squash,wk=b.walk||0,bob=Math.sin(wk*.5)*3+Math.sin(t*2.4)*1.5; G.scale(b.f*(1+q*.35),1-q*.35); if(tele)G.translate(Math.sin(t*60)*3,0);
  const leg=(x,o,far)=>at(x,-54,()=>part('crab',[768,792,1140,1360],1012,900,.132,far),.12+Math.sin(wk+o)*.32);
  const all=()=>{ for(const[x,o]of[[-26,.9],[14,2.7],[54,4.3]])leg(x,o,1);
    part('crab',[8,136,684,704],105+84/.315,477+(120-bob*.6)/.315,.315);
    for(const[x,o]of[[-46,0],[-4,1.8],[36,3.6]])leg(x,o,0);
    const up=tele&&b.next==='slam'?-.9:tele?-.35:dz?.55:Math.sin(t*2.4)*.05, cy=(tele?-10:0)+bob;
    at(22,-38+cy,()=>part('crab',[92,904,536,1274],165,1084,.17),up*.8+.1);
    at(50,-58+bob,()=>part('crab',dz?[1294,150,1860,702]:[688,140,1264,702],dz?1573:977,425,.235),dz?Math.sin(t*5)*.06:0);
    at(74,-40+cy,()=>part('crab',[1876,148,2548,700],1945,470,.165),up); };
  all(); if(b.flash>0){ G.globalCompositeOperation='lighter'; G.globalAlpha=.4; all(); G.globalAlpha=1; G.globalCompositeOperation='source-over'; } };
function drawnFoe(f){ if(!ART.ready||!LK.set||f.k==='spike')return false; if(f.k==='wave')part('crab',[1916,936,2526,1244],2280,1215,.15); else at(0,0,()=>part('crab',[1380,934,1826,1236],1699,1070,f.r/118),Math.atan2(f.vy,f.vx)); return true; }

/* ---------- looks ---------- */
PALS.day=[...new Set([...PIX,...'f5efde f6efeb ecdddb c9dcdf f8e2cf f2dcc3 d1c0cf b7d2e2 f5b63c f0bd5b f6c299 fac51b f0a877 e19e49 aecfe0 a3cbe4 97c4e1 60cac0 8dbcce aea5ab 4f8582 79a7be 69a8ba 66a8a7 b48364 53afab 5f90af 24a095 1c8f86 b56b46 f67d37 ec4f3b e25d1c 827880 7d7542 8d4dbf 94531f d43431 b53e37 c72b2a 6d4733 854934 9e2120 761c1a 546b97 157972 431e71 405169 675c68 1b403c 493c49 6b460f 313052 023031 443533 382a20 56221a 211e27 1c1420 5b2be0 6a35ff 3f6bff 19a8ff 19e0ff c9a8ff cfe0ff d8f6ff 1c0f52 ffe08a f9f3f4 fce7c0 f5d28d f8cbb4 f3c36b f1e1e2 e4af92 d2ccdb c49b72 27dafa c0b6bc dfc750 ef7ee3 c48222 ae95cd 9f8299 7fb8a2 56bec7 a37d5b 886240 e64582 b82b49 62628d 605168 4f2445 6b4c2f 126bcd 42444f 38313f 10366c 332632 1f422b 1c2548 2d1e2c 4e3517 831e3c b329eb 6e10e2 5f0894 5a121f 280bb6 2a0974 db4d70 b03a5e f7e9d5 f6c29b edc07a f5bb5d ece3e1 f8d9ac cfc9d3 c25ee2 e6a952 aaacb8 c89773 b08357 85788a 626055 8e673f 6f3392 af333d 782631 474440 754e28 383966 3d353e 433330 4e181e 283b82 322a31 292327 212e5b 262246 57391a'.split(' ').map(c=>'#'+c)])];
const DAY={ ...HARBOUR, id:'anime', name:'Anime', set:'anime', ink:'#1c1420', sand:'#34506b', soft:false, pal:'day',
  shape(f,p,lw){ if(f){ paint1(f,p); if(lw>=2&&isHex(f))lit(p,[lw>4?[-4,-8,15,this.dark(f)]:[-1,-2.2,4.6,this.dark(f)]]); } if(lw)line1(p,Math.max(2.4,lw*.9),INK); },
  dark:memo(c=>mix(c,'#3a2858',.34)),
  backdrop(g,w,h,l){ if(!ART.ready)return HARBOUR.backdrop(g,w,h,l); if(!l)g.drawImage(ART['anime-backdrop'].near[0],0,0,w,h); },
  platform(x,y,w,h,R){ if(!ART.ready)return HARBOUR.platform.call(this,x,y,w,h,R); const b=(x+y)/10%2|0?[127,135,2435,495]:[127,595,2435,964], s=(h+4)/(b[3]-b[1]), e=170, m=(w+6-2*e*s)/s; at(x-3,y-2,()=>{ part('stage',[b[0],b[1],b[0]+e,b[3]],b[0],b[1],s); part('stage',[b[2]-e,b[1],b[2],b[3]],b[2]-e-(e+m),b[1],s); part('stage',[b[0]+e,b[1],b[0]+e+m+1,b[3]],b[0],b[1],s); }); },
  // The dock strip is cut in the middle of two planks and mirrored, so the joins never show.
  ground(g,w,y,h,R){ if(!ART.ready)return HARBOUR.ground.call(this,g,w,y,h,R); g.fillStyle=this.sand; g.fillRect(0,y,w,h-y); const b=[450,1126,2125,1329], s=.44, L=(b[2]-b[0])*s; for(let x=0,i=0;x<w;x+=L-1,i++)i%2?at(x+L,y-4,()=>part('stage',b,b[0],b[1],s),0,-1,1):at(x,y-4,()=>part('stage',b,b[0],b[1],s)); } };
LOOKS.unshift({ ...DAY, id:'animepix', name:'Anime pixels', font:'"Silkscreen"', pixel:1.45, bit:'square' },DAY);
const MAIN=LOOKS.slice(0,2); // the two looks still in the running; the older ones stay in the code
