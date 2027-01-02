// Drawn cut-out heroes on one skeleton.
// Numbers are positions in the original hero sheet (2560 x 1440). build.py moves column c right by 60*c; SHIFT adds the same here.
const ART={ready:false}, CAST=['ilvara','nyra','lumi','rhea','oren','tali','casimir','aurel','vesna'], KS={mythic:.6,casts:1,moves:1,arsenal:.4,arsenal3:.4,icons2:.375,icons3:.375,icons4:.375,cores:.375,fx36:.5,crab:.6,gulp:.6,monolith:.6,bell:.6,mobs:.45,mobs2:.6,skillfx:.75,school:.5,stage:.5,icons:.375,ui:.25,'bg-sky':1,'bg-far':1,'bg-mid':1,'bg-near':1}, FILES=[...CAST,...Object.keys(KS)].map(n=>'anime-'+n);
// A picture that is drawn once and kept. Phones and computers reset their graphics chip now and then (memory, sleep, another app); a canvas on the chip is empty afterwards.
// 'willReadFrequently' keeps it in ordinary memory, where it survives. What is drawn anew from these pictures (tiles, layers) watches CHIP.n, see graphicsLost in view.js.
function keep(w,h){ const c=document.createElement('canvas'); c.width=w; c.height=h; c.getContext('2d',{willReadFrequently:true}); return c; }
function half(c){ const n=keep(Math.max(1,c.width>>1),Math.max(1,c.height>>1)); const k=n.getContext('2d'); k.imageSmoothingQuality='high'; k.drawImage(c,0,0,n.width,n.height); return n; }
function loadArt(done,step){ const mip=c=>[c,half(c),half(half(c))]; Promise.all(FILES.map(n=>new Promise((ok,no)=>{ const i=new Image(), kind=n.slice(6); i.onload=()=>{ const c=keep(i.width,i.height); c.getContext('2d').drawImage(i,0,0); const dim=CAST.includes(kind)||['crab','gulp','monolith','bell','mobs','mobs2'].includes(kind); ART[n]={k:KS[kind]||.3,near:kind[2]==='-'?[c]:mip(c),dim}; if(step)step(); ok(); }; i.onerror=()=>no(Error('Could not load '+n)); i.src='img/'+n+'.webp'; }))).then(()=>{ART.ready=true;if(typeof dressUp!=='undefined')dressUp();done();}).catch(e=>{ART.error=e.message;console.warn(e.message);done();}); }
// Icons: one drawn sheet, 4 columns x 5 rows. size: how large it is drawn, in the units of the caller.
const ICONS={}; [['ilvara','nyra','lumi','fire'],['s_ilvara','s_nyra','s_lumi','jump'],['u_ilvara','u_nyra','u_lumi','dash'],['wound','haunt','crystal','burst'],['echo','over','heavy','close']].forEach((r,j)=>r.forEach((n,i)=>{ const[a,b]=[[2,282],[304,554],[557,814],[816,1042],[1058,1280]][j]; ICONS[n]=[i*512,a*2,i*512+512,b*2]; }));
[['rhea','oren','tali'],['s_rhea','s_oren','s_tali'],['u_rhea','u_oren','u_tali']].forEach((r,j)=>r.forEach((n,i)=>ICONS[n]=[i*512,j*512,i*512+512,j*512+512,'icons2'])); // the starters' own sheet, 3 x 3
[['casimir','lumi','oren','aurel'],['s_casimir','s_lumi','s_oren','s_aurel'],['u_casimir','u_lumi','u_oren','u_aurel'],['groove','seam','smoke','coin']].forEach((r,j)=>r.forEach((n,i)=>ICONS[n]=[i*512,j*512,i*512+512,j*512+512,'icons3'])); // round 35, 4 x 4
[['vesna','rhea','tali','nyra'],['s_vesna','s_rhea','s_tali','s_nyra'],['u_vesna','u_rhea','u_tali','u_nyra'],['pin','bowl','moon','prey']].forEach((r,j)=>r.forEach((n,i)=>ICONS[n]=[i*512,j*512,i*512+512,j*512+512,'icons4'])); // round 36, 4 x 4
// The core sets, 6 x 3 (round 36)
'tempo deadeye hunter rush siege arsenal dice hourglass carousel catalyst volley chorus baton banner supply duet heirloom yoke'.split(' ').forEach((n,i)=>{ const x=i%6*512,y=(i/6|0)*512; ICONS[n]=[x,y,x+512,y+512,'cores']; CORE_ART[n]=()=>part('cores',ICONS[n],x+256,y+256,50/512); });
if(typeof UIICONS!=='undefined')UIICONS.forEach((n,i)=>{ const x=i%10*512,y=(i/10|0)*512; ICONS['m_'+n]=[x,y,x+512,y+512,'ui']; }); // the signs of the menus (art-source/ui), 10 in a row
function icon(n,size){ if(CORE_ART[n]){ at(0,0,()=>CORE_ART[n](),0,size/46); return; } const b=ICONS[n]; if(ART.ready&&b)part(b[4]||'icons',b,(b[0]+b[2])/2,(b[1]+b[3])/2,size/540); }
const sheetOf=n=>ART['anime-'+n];
// Draw box [x0,y0,x1,y1] of a sheet so that its point (px,py) lands on the origin. s = world units per sheet pixel.
// The darker copy for what is behind the body (far arm, far leg) is made when it is first needed: nine heroes at once would cost 100 MB for nothing. dim: this sheet has one
const dusk=A=>{ if(A.duskOf!==A.near){ const o=A.near[0],c=keep(o.width,o.height),k=c.getContext('2d'); k.drawImage(o,0,0); k.globalCompositeOperation='source-atop'; k.fillStyle='rgba(34,24,66,.34)'; k.fillRect(0,0,c.width,c.height); A.dusk=[c,half(c),half(half(c))]; A.duskOf=A.near; } return A.dusk; };
function part(sheet,b,px,py,s,far){ const A=sheetOf(sheet),set=far&&A.dim?dusk(A):A.near,m=G.getTransform(),e=s/A.k*Math.sqrt(Math.abs(m.a*m.d-m.b*m.c)), j=e<.3?2:e<.6?1:0, c=set[j], q=A.k/(1<<j); G.imageSmoothingQuality='high'; G.drawImage(c,b[0]*q,b[1]*q,(b[2]-b[0])*q,(b[3]-b[1])*q,(b[0]-px)*s,(b[1]-py)*s,(b[2]-b[0])*s,(b[3]-b[1])*s); }
// A limb image has two joints. It is scaled and turned so that they land exactly on the two bone ends.
function bone(sheet,l,x1,y1,x2,y2,far){ const[b,ax,ay,bx,by,len,wide=1]=l, s=len/Math.hypot(bx-ax,by-ay); at(x1,y1,()=>part(sheet,b,ax,ay,s,far),Math.atan2(y2-y1,x2-x1)-Math.atan2(by-ay,bx-ax),wide,1); }

/* limb: [box, upper joint x,y, lower joint x,y, bone length, extra width]. head/loose: [box, joint x,y, scale, place x,y] */
const DRAWN=[
{ id:'ilvara',sheet:'ilvara',T:20,sole:4.1,
  head:[[23,41,518,702],290,648,.057], yell:[1544,782,2008,1394], out:[2075,782,2536,1397], torso:[[619,117,991,709],800,205,610,.053], near:[672,285], far:[945,285],
  ua:[[1115,153,1393,661],1290,245,1235,600,10.5,1.15], fa:[[1592,159,1946,695],1762,236,1852,600,12.5,1.15], th:[[145,866,377,1370],276,955,240,1290,10,1.35], sh:[[605,845,890,1387],713,905,697,1225,11.5,1.3],
  hair:[[2055,46,2511,752],2380,120,.052,-6,-15], tail:[[978,836,1488,1396],1255,890,.05,-1,-4] },
{ id:'nyra',sheet:'nyra',T:20.5,sole:4.1,
  head:[[19,131,517,684],330,602,.061], yell:[1484,823,1986,1365], out:[2004,823,2506,1368], torso:[[590,112,1033,770],800,180,640,.053], near:[680,272], far:[965,268],
  ua:[[1112,147,1406,668],1268,240,1244,565,10.5,1.2], fa:[[1548,151,1942,710],1728,220,1845,600,12.5,1.15], th:[[118,818,400,1373],268,915,240,1290,10,1.4], sh:[[600,818,901,1386],735,895,695,1262,11.5,1.3],
  hair:[[2099,120,2460,779],2413,200,.047,-9,-12], tail:[[946,818,1483,1344],1310,860,.047,-1,-4] },
{ id:'lumi',sheet:'lumi',T:20,sole:4.3,
  head:[[14,150,567,640],305,605,.063], yell:[1479,830,2013,1304], out:[2017,831,2551,1307], torso:[[588,108,1035,716],778,165,505,.057], near:[695,240], far:[915,240],
  ua:[[1139,257,1408,591],1274,300,1276,550,10.5], fa:[[1625,153,1857,693],1762,218,1755,620,12.5,1.15], th:[[132,825,385,1340],262,930,240,1262,10,1.35], sh:[[603,806,883,1375],728,880,694,1235,11.5,1.3],
  hair:[[1947,183,2543,702],2330,225,.05,-3,-14], tail:[[968,832,1440,1343],1312,850,.05,-1,-4] },
// The starters. hair: whatever hangs behind the back (Rhea's half-cape, the ends of Oren's apron and of Tali's sash)
{ id:'rhea',sheet:'rhea',T:20.5,sole:4.1,
  head:[[22,133,545,705],335,592,.061], yell:[1482,809,2005,1385], out:[2033,809,2545,1380], torso:[[572,104,1006,722],800,180,632,.054], near:[712,300], far:[960,270],
  ua:[[1103,146,1421,659],1268,240,1244,565,10.5,1.2], fa:[[1558,147,1939,711],1728,220,1845,600,12.5,1.15], th:[[113,816,403,1374],268,915,240,1290,10,1.4], sh:[[594,816,904,1399],735,900,700,1275,11.5,1.3],
  hair:[[2086,136,2466,709],2400,240,.045,-6,1,.5], tail:[[1030,817,1434,1387],1280,855,.047,-1,-4] },
{ id:'oren',sheet:'oren',T:20.5,sole:4.1,
  head:[[69,140,487,671],238,612,.062], yell:[1554,816,1972,1348], out:[2077,820,2500,1356], torso:[[581,112,1023,697],822,200,612,.055], near:[662,285], far:[972,265],
  ua:[[1120,148,1400,660],1262,240,1244,565,10.5,1.2], fa:[[1558,154,1926,697],1722,226,1826,592,12.5,1.15], th:[[108,807,396,1376],260,905,244,1270,10,1.45], sh:[[569,807,913,1397],724,890,696,1262,11.5,1.35],
  hair:[[2087,126,2459,697],2296,170,.03,-9,19], tail:[[1010,812,1477,1370],1276,848,.047,-1,-4] },
{ id:'tali',sheet:'tali',T:20.5,sole:4.1,
  head:[[13,79,541,749],345,600,.061], yell:[1448,732,1980,1385], out:[1968,732,2517,1384], torso:[[575,114,1031,731],805,180,632,.053], near:[672,305], far:[965,278],
  ua:[[1095,115,1399,675],1262,250,1244,565,10.5,1.2], fa:[[1529,139,1938,710],1745,215,1840,605,12.5,1.15], th:[[96,810,415,1381],262,910,240,1290,10,1.4], sh:[[584,813,903,1381],730,895,690,1262,11.5,1.3],
  hair:[[2012,153,2457,701],2400,240,.04,-6,14], tail:[[983,825,1451,1389],1285,855,.047,-1,-4] },
// Round 35. hair: Casimir's coat, Aurel's pony tail
{ id:'casimir',sheet:'casimir',T:20.5,sole:4.1,
  head:[[75,136,494,699],284,592,.061], yell:[1534,805,1954,1381], out:[2061,808,2482,1381], torso:[[574,49,1024,710],815,165,640,.054], near:[652,265], far:[985,250],
  ua:[[1111,112,1429,646],1268,250,1256,580,10.5,1.2], fa:[[1565,129,1926,686],1735,215,1838,588,12.5,1.15], th:[[109,792,391,1372],262,895,236,1268,10,1.4], sh:[[584,795,894,1387],722,890,702,1262,11.5,1.3],
  hair:[[2087,94,2465,708],2290,135,.064,-6,0,.34], tail:[[1060,819,1426,1063],1256,850,.05,-1,-4] },
{ id:'aurel',sheet:'aurel',T:20.5,sole:4.1,
  head:[[55,130,502,678],285,612,.061], yell:[1547,823,1986,1360], out:[2067,823,2504,1360], torso:[[590,105,1037,748],800,180,632,.054], near:[660,275], far:[975,265],
  ua:[[1121,149,1399,656],1268,240,1244,565,10.5,1.2], fa:[[1564,150,1937,704],1735,226,1845,608,12.5,1.15], th:[[118,816,398,1374],268,915,240,1290,10,1.4], sh:[[592,816,915,1390],736,900,692,1272,11.5,1.3],
  hair:[[2060,133,2438,707],2385,212,.044,-8,-10,.5], tail:[[1028,820,1473,1342],1270,850,.047,-1,-4] },
// Round 36. hair: Vesna's hair, Rhea's torn cape, Tali's ribbons, Nyra's braid
{ id:'vesna',sheet:'vesna',T:20.5,sole:4.1,
  head:[[55,121,536,729],290,605,.061], yell:[1523,806,2010,1401], out:[2049,806,2532,1400], torso:[[567,94,1053,721],800,175,632,.054], near:[700,265], far:[985,260],
  ua:[[1116,136,1434,672],1268,240,1250,590,10.5,1.2], fa:[[1504,143,1942,722],1720,215,1840,610,12.5,1.15], th:[[116,814,402,1385],268,915,240,1300,10,1.4], sh:[[566,813,922,1391],718,890,705,1262,11.5,1.3],
  hair:[[1984,131,2508,730],2400,200,.048,-4,-14], tail:[[982,818,1460,1328],1270,850,.05,-1,-4] },
];
// Boots are parts of their own (art-source/build.py: third row of the sheet), ft: where the boot begins. arm: elbow x,y and palm x,y in the drawn arm. cap: what lies over the shoulder [x,y of the joint, size, how much it turns with the arm]
const ENDS={ ilvara:{arm:[1688,452,1852,600],bend:48,ft:1176,as:.048,front:[1050,870,1442,1204]}, nyra:{front:[1100,905,1490,1255],arm:[1640,440,1833,607],ft:1187}, vesna:{front:[1245,872,1470,1150],arm:[1655,425,1835,612],ft:1177,cap:[1272,250,.045,.35]}, lumi:{arm:[1700,452,1756,618],ft:1142}, casimir:{arm:[1684,418,1838,588],ft:1177,cap:[1268,238,.045,.35]}, aurel:{arm:[1668,430,1845,608],ft:1187}, rhea:{front:[1130,925,1440,1300],arm:[1640,427,1833,607],ft:1187,cap:[1268,245,.045,.35]}, oren:{arm:[1676,415,1826,592],ft:1157}, tali:{front:[1090,925,1455,1250],arm:[1660,427,1833,607],ft:1152,cap:[1262,262,.045,.35]} };
{ const P=22, SHIFT=60, mv=(b,c)=>[b[0]-P+SHIFT*c,b[1]-P,b[2]+P+SHIFT*c,b[3]+P]; for(const h of DRAWN){ const[hb,hx,hy,hs]=h.head,face=(b,c)=>[mv(b,c),b[0]+hx-hb[0]+SHIFT*c,b[1]+hy-hb[1],hs]; h.faces=[face(hb,0),face(h.yell,3),face(h.out,4)]; const t=h.torso; h.torso=[mv(t[0],1),t[1]+SHIFT,...t.slice(2)]; h.near[0]+=SHIFT; h.far[0]+=SHIFT;
  const limb=(k,c)=>{ const l=h[k]; h[k]=[mv(l[0],c),l[1]+SHIFT*c,l[2],l[3]+SHIFT*c,...l.slice(4)]; }, loose=(k,c)=>{ const l=h[k]; if(l)h[k]=[mv(l[0],c),l[1]+SHIFT*c,...l.slice(2)]; }; limb('ua',2); limb('fa',3); limb('th',0); limb('sh',1); loose('hair',4); loose('tail',2); 
  { const q0=ENDS[h.id],q=q0.arm,k=SHIFT*3,ts=q0.as||h.torso[4],[Sx,Sy]=[h.fa[1],h.fa[2]],[x,y,px,py]=[q[0]+k,q[1],q[2]+k,q[3]]; // the arm: shoulder, elbow, palm
    h.arm={H:q0.bend||80,b:h.fa[0],S:[Sx,Sy],E:[x,y],P:[px,py],s:ts,U:Math.hypot(x-Sx,y-Sy)*ts,F:Math.hypot(px-x,py-y)*ts,a1:Math.atan2(y-Sy,x-Sx),a2:Math.atan2(py-y,px-x)}; h.arm.R=h.arm.U+h.arm.F-.1; if(q0.front){ const[a,b,c,d]=q0.front; const X=q0.cap?520:0; h.front=[[a-P+SHIFT*2+X,b-P+580,c+P+SHIFT*2+X,d+P+580],h.tail[1]+X,h.tail[2]+580,h.tail[3],q0.fx??.3,-3.4]; } const c=ENDS[h.id].cap; if(c){ const b=h.ua[0]; h.cap={b:[b[0],b[1]+1320,b[2],Math.min(1956,b[3]+1320)],x:c[0]+SHIFT*2,y:c[1]+1320,s:c[2],r:c[3]}; } }
  { const E=ENDS[h.id],q=h.sh,s=q[5]/Math.hypot(q[3]-q[1],q[4]-q[2]),w=q[6]||1,b=q[0]; h.boot={b:[b[0],E.ft+360-P,b[2],b[3]+360],x:q[3],y:q[4]+360,s,w,toe:(b[2]-P-34-q[3])*s*w,heel:(b[0]+P+14-q[3])*s*w,sole:(b[3]-P+6-q[4])*s}; h.sole=h.boot.sole; }
  h.leg=h.th[5]+h.sh[5]+h.sole; } }
// Where the ankle is when a boot stands at [x, y, turned by r]: raised heels roll over the toes, raised toes over the heel, so the sole never sinks into the ground. Off the ground (y) it turns freely
function ankle(h,[fx,fy,r]){ const B=h.boot,k=clamp(1+fy/9,0,1),c=(r>0?B.toe:B.heel)*k,C=Math.cos(r),S=Math.sin(r); return[fx-3+c-(c*C-B.sole*S*k),fy-(c*S+B.sole*(1+(C-1)*k))]; }

// art: [box, grip x,y, front handle x,y, muzzle x,y]. core: middle x,y and radius of the glowing chamber.
const pad=(a,b,c,d)=>[a-20,b-20,c+20,d+20], HZ=1.5, RS=.058;
const ARMS={ tide:{s:.053,art:[pad(122,136,1258,650),285,545,692,545,1256,403]}, lantern:{s:.053,art:[pad(1384,138,2540,650),1557,545,1968,545,2539,397]}, prism:{s:.053,art:[pad(1386,786,2548,1274),1568,1176,1968,1168,2547,989]},
  day:{sheet:'arsenal3',s:.05,art:[[12,933,1198,1408],148,1284,477,1323,1147,1154],ember:[1111,1154]}, facet:{sheet:'arsenal3',s:.05,art:[[1296,819,2475,1561],1458,1330,1896,1330,2445,1179]}, reed:{sheet:'arsenal3',s:.05,art:[[9,1694,1189,2271],211,2127,562,2158,1170,1885]},
  pistol:{sheet:'school',s:.05,art:[[106,240,658,590],196,452,372,492,640,328]},
  cinder:{sheet:'arsenal3',s:.05,art:[[20,10,1180,790],179,570,597,600,1040,390],ember:[1010,395]}, gale:{sheet:'arsenal3',s:.05,art:[[1295,50,2470,740],1436,554,1817,593,2330,374]},
  loom:{sheet:'arsenal3',s:.05,art:[[12,2407,1228,2913],125,2812,612,2795,1217,2687]}, smoke:{sheet:'arsenal3',s:.05,art:[[1292,2407,2412,3125],1412,2912,1730,2950,2385,2712],ember:[2350,2700]},
  world:{s:.053,art:[pad(114,870,1258,1378),285,1264,706,1274,1256,1128],core:[648,1128,88]},
  // The Mythic forms, packed and measured by art-source/mythic52/sheet.py
  'day*':{sheet:'mythic',s:.05,art:[[0,0,1262,535],168,353,510,437,1167,262]},
  'world*':{sheet:'mythic',s:.05,art:[[1275,0,2533,623],1487,449,1931,491,2516,333]},
  'tide*':{sheet:'mythic',s:.05,art:[[0,637,1235,1370],192,1158,596,1165,1221,1021]},
  'lantern*':{sheet:'mythic',s:.05,art:[[1248,637,2533,1205],1477,1067,1893,1099,2517,935]},
  'prism*':{sheet:'mythic',s:.05,art:[[0,1383,1320,2062],270,1837,684,1872,1308,1713]},
  'cinder*':{sheet:'mythic',s:.05,art:[[1333,1383,2408,2080],1469,1877,1866,1922,2330,1728]},
  'gale*':{sheet:'mythic',s:.05,art:[[0,2093,1297,2867],176,2638,560,2730,1070,2475]},
  'facet*':{sheet:'mythic',s:.05,art:[[1310,2093,2562,2905],1559,2610,1951,2610,2546,2472]},
  'reed*':{sheet:'mythic',s:.05,art:[[0,2918,1222,3772],241,3481,607,3523,1200,3262]},
  'loom*':{sheet:'mythic',s:.05,art:[[1235,2918,2507,3665],1392,3431,1890,3444,2484,3314]},
  'smoke*':{sheet:'mythic',s:.05,art:[[0,3785,1155,4578],167,4344,473,4425,1140,4155]} };
// How far in front of the body the grip is held. The back of the weapon lies under and behind the near arm (round 22). LIFT: how much higher than the line of the shots
const HOLDX={tide:-1,lantern:-1,prism:-1,world:-1,day:0,facet:0,reed:0,cinder:-2,gale:-1,loom:0,smoke:-2,pistol:3}, LIFT=-4, LOWER={tide:1.5,smoke:1.5}; // LOWER: a tall weapon is carried lower, so that it leaves the mouth free
const muzzle=id=>{ const r=ARMS[id]; return((r.art[5]-r.art[1])*(r.s||RS)-3+(HOLDX[id]||0))*HZ*1.12; };
// room: [half the width, half the height] around the middle that the light of a weapon may fill, so that no edge cuts it
function weaponArt(id,s=.0425,room){ const r=ARMS[id],b=r.art[0],x=(b[0]+b[2])/2,y=(b[1]+b[3])/2; if(!ART.ready)return; if(id.endsWith('*')){ const C=MYTHC[id.slice(0,-1)].c,p=still?.5:.5+.5*Math.sin(performance.now()/420); const gy=(r.art[6]-y)*s,rx=(b[2]-b[0])*s*.56,ry=(b[3]-b[1])*s*(.44+.05*p); fxGlow(C[2],0,gy,room?Math.min(rx,room[0]):rx,room?Math.min(ry,room[1]-Math.abs(gy)):ry,.45+.2*p); } part(r.sheet||'arsenal',b,x,y,s); if(r.ember)emberFx((r.ember[0]-x)*s,(r.ember[1]-y)*s,s*(room?Math.min(150,(room[0]/s-(r.ember[0]-x))/2.1,(room[1]/s-Math.abs(r.ember[1]-y))/1.45):150),still?0:performance.now()/1000,0); }
// The dawn in the muzzle of Daybreak: a light that breathes, a gleam that runs round the golden cap, and motes that drift off. k: just fired
function emberFx(x,y,r,t,k){ const p=.5+.5*Math.sin(t*3.1); fxGlow('#ffb02e',x+r*.25,y,r*(1.5+.35*p+k),r*(1.15+.3*p+.7*k),.55+.25*p); fxGlow('#fff6d0',x+r*.2,y,r*(.62+.14*p+.4*k),r*(.62+.14*p+.4*k),.75); const q=(t*.55)%1; if(q<.45)alpha(Math.sin(q/.45*Math.PI),()=>line1(()=>G.arc(x-r*.12,y,r*.36,-1.4+q*4.4,-.7+q*4.4),r*.13,'#ffffff'));
  for(let i=0;i<4;i++){ const u=(t*.6+i*.27)%1,a=Math.sin(i*2.4+Math.floor(t*.6+i*.27)*1.7)*.9; alpha(Math.min(1,u*5)*(1-u),()=>paint1(i%2?'#fff0b8':'#ffc12e',oval(x+r*(.4+u*1.1),y+r*(a*.6-u*.5),r*.1*(1.3-u)))); } }
// One foot of a run. On the ground it lands on the heel, lies flat, and leaves over the toes; in the air the heel kicks up and the leg swings through
function stride(a){ const u=(((a/Math.PI)%2)+2)%2, S=ease3; if(u>=1){ const k=u-1; return[15.5-33*k,0,k<.18?-.3*(1-k/.18):k>.5?.85*S((k-.5)/.5):0]; }
  const k=S(u); return[-17.5+33*k,-14*Math.sin(Math.PI*Math.pow(u,.8)),u<.3?.85+.35*u/.3:u<.8?1.2-1.4*S((u-.3)/.5):-.2-.1*(u-.8)/.2]; }
function pose(h,s,t){ const L=h.leg, dir=Math.sign(s.vx*s.face)||1, ph=s.phase*dir, run=s.ground&&Math.abs(s.vx)>30, br=Math.sin(t*2.6);
  if(s.mood==='ko')return{hip:-8,lean:-.3,feet:[[21,-1,-.9],[27,0,-1.1]],br:br*1.6};
  if(s.dash)return{hip:-L+9,lean:.5,feet:[[-23,-5,.9],[21,-1,-.15]],br:0};
  if(!s.ground)return s.mv&&s.mv.puffs?airPose(h,s):s.vy<0?{hip:-L-1,lean:.1,feet:[[-11,-3,.8],[9,-15,.25]],br:0}:{hip:-L-1,lean:-.04,feet:[[-12,-9,.5],[10,-4,-.2]],br:0};
  const crouch=Math.max(0,s.squash)*24;
  if(run)return{hip:-L+3.2+Math.cos(ph*2)*1.5+crouch,lean:.17*dir,feet:[stride(ph+Math.PI),stride(ph)],br:0,gy:Math.cos(ph*2+.9)*.9,ga:Math.sin(ph*2)*.025,long:1.04};
  return{hip:-L+1+br*.5+crouch,lean:.02,feet:[[-7,0,0],[7,0,0]],br}; }

// How each one stands: always ready to fire, knees bent, weapon on the target (round 24). H: how deep, lean, f and b: where the front and the back foot stand, g: height of the grip under the shoulder in a cast, br: breath [size, seconds]
const STANCE={ rhea:{H:5,lean:.22,f:12,b:-13.5,g:22,br:[1.7,2.4]}, oren:{H:4.8,lean:.14,f:13,b:-12.5,g:22,br:[1.5,3]}, tali:{H:6,lean:.25,f:11,b:-15.5,g:23,br:[1.8,2.2]},
  vesna:{H:4.8,lean:.1,f:13,b:-12,g:22,br:[2.3,2.2]}, casimir:{H:4.4,lean:.08,f:14,b:-13,g:22,br:[1.5,3.1]}, aurel:{H:5.6,lean:.13,f:13,b:-12,g:22,br:[2.1,2]},
  ilvara:{H:5.4,lean:.12,f:14,b:-13.5,g:23,br:[1.6,3.2]}, nyra:{H:5,lean:.17,f:14,b:-12.5,g:23,br:[1.7,2.8]}, lumi:{H:5.2,lean:.11,f:12,b:-11.5,g:22,br:[1.8,2.5]} };
const RECOIL={loom:.4,smoke:1.4,reed:.75,prism:.45,tide:.85,lantern:.75,world:1.7,cinder:1.9,gale:.5,pistol:.5,day:.9,facet:1.15}; // how hard a weapon pushes back
for(const k in ARMS)if(k.endsWith('*'))for(const T of[HOLDX,LOWER,RECOIL]){ const o=k.slice(0,-1); if(T[o]!==undefined)T[k]=T[o]; }
// Standing still she breathes: chest, head and weapon rise and sink. While she fires, hardly
function stand(id,P,s,L,t){ const S=STANCE[id]; if(!S)return P; const b=Math.sin(t*TAU/S.br[1])*S.br[0]*(1-.75*(s.shoot||0));
  return{...P,br:b,hip:-L+S.H+b*.3+Math.max(0,s.squash)*24,lean:S.lean-b*.012,x:1.5,feet:[[S.f,0,0],[S.b,0,0]],head:S.lean*.35+b*.012,gx:0,gy:S.g-22,ga:0}; }

// Aiming steeply is done with the whole body: down, the hips go back, the shoulders come over the weapon and the eyes follow the barrel; up, the back arches. e: 0 to 1, how steep, d: 1 down, -1 up.
// No limb is ever stretched: the weapon comes to the hands (round 21).
// gunOff: how far the weapon is then held away from the body [across the aim, along it], in units of the figure. Flash and shots start there too (shots.js).
const level=a=>Math.atan2(Math.sin(a),Math.abs(Math.cos(a))), steep=a=>{ const l=level(a); return{d:l<0?-1:1,e:ease3(clamp(l<0?(-l-.1)/1.1:(l-.3)/.95,0,1))}; };
// gunUp: kneeling, running and in the air the weapon is held higher, with the body
const gunUp=p=>5*(p.duck||0)+(p.ground?4.5*(1-(p.duck||0))*clamp((Math.abs(p.vx||0)-40)/160,0,1):6);
const gunOff=(a,id,up=0)=>{ const q=steep(a),LIFT1=LIFT-(LOWER[id]||0)+up; return q.d>0?[-LIFT1-2*q.e,12*q.e]:[6*q.e-LIFT1*Math.max(0,1+level(a)/.4),-4*q.e]; };
// the same in the arena, from the middle of the hero
const gunOut=(a,id,up)=>{ const[s,l]=gunOff(a,id,up),f=Math.cos(a)<0?-1:1,z=HZ*1.12; return[(Math.cos(a)*l-Math.sin(a)*s*f)*z,(Math.sin(a)*l+Math.cos(a)*s*f)*z]; };
function aimed(P,s,w){ const{d,e}=steep(s.aim),k=e*w; if(k<=0)return P; return d>0?{...P,lean:P.lean*(1-.6*k)+.58*k,x:(P.x||0)-9*k,hip:P.hip+(s.ground?2.5*k:0),look:k,gd:k}:{...P,lean:P.lean*(1-.8*k)-.2*k,x:(P.x||0)-4*k,look:-k,gd:k}; }
const blend=(a,b,k)=>{ const m=(x,y)=>x+(y-x)*k; return{long:m(a.long||1,b.long||1),x:m(a.x||0,b.x||0),gx:m(a.gx||0,b.gx||0),gy:m(a.gy||0,b.gy||0),ga:m(a.ga||0,b.ga||0),head:m(a.head||0,b.head||0),hip:m(a.hip,b.hip),lean:m(a.lean,b.lean),br:m(a.br,b.br),feet:a.feet.map((f,i)=>f.map((v,j)=>m(v,b.feet[i][j])))}; };
function drawnPose(h,s,t){ const dk=s.dk??(s.dash?1:0), c=s.cast&&s.cast.p; let P=pose(h,{...s,dash:false},t); const L=h.leg; if(s.mood==='ko')return{...P,hip:-9,feet:[[19,-1,-.9],[25,0,-1.1]]}; const idle=s.ground&&Math.abs(s.vx)<=30; if(idle)P=stand(h.id,P,s,L,t); const kb=(s.kick||0)*(RECOIL[s.weapon]||.8); if(kb>0){ P.lean-=.11*kb; P.x=(P.x||0)-2.6*kb; P.head=(P.head||0)+.07*kb; } // the shot pushes the shoulders back
  if(dk>0)P=blend(P,{hip:-L+5,lean:.4,feet:[[-18,-7,1],[17,-5,-.25]],br:0},dk);
  if(s.duck>0){ const r=Math.abs(s.vx)>20; P=blend(P,{hip:P.hip+10.5,lean:P.lean+.24,feet:r?P.feet.map(([x,y,a])=>[x*.8+2,y*.6,a]):[[13,0,0],[-22,0,.85]],br:P.br},s.duck*(s.ground?1:0)); }
  if(c){ const pl=s.plant??1,w=c.lw*pl,m=(a,b)=>a+(b-a)*w; P={...P,x:c.x*pl+(P.x||0)*(1-pl),lean:P.lean*(1-.5*s.cast.k)+c.lean*(.7+.3*pl),hip:m(P.hip,-L+.1+P.br*.5)+c.hip*pl,feet:[[m(P.feet[0][0],c.ax),m(P.feet[0][1],c.ay),m(P.feet[0][2],0)],[m(P.feet[1][0],c.bx),m(P.feet[1][1],c.by),m(P.feet[1][2],0)]]}; } if(s.mv)P=weigh(P,h,s); return aimed(P,s,(1-dk)*(c?1-Math.max(c.cw,c.nw,c.fw)*(1-(s.shoot||0)):1)); } // casts.js: legs of the cast on the ground (plant 1), of the movement otherwise
// A part that bends: drawn in five strips, each turned a little further
function bendPart(sheet,b,px,py,s,bend){ if(Math.abs(bend)<.04){ part(sheet,b,px,py,s); return; } const n=5,H=(b[3]-py)/n; G.save(); for(let i=0;i<n;i++){ const y=i?py+i*H:b[1]; part(sheet,[b[0],y,b[2],Math.min(b[3],py+(i+1)*H+14)],px,py+i*H,s); G.translate(0,H*s); G.rotate(bend/n); } G.restore(); }
// The drawn arm M, seen from its shoulder. d: how much further the elbow is bent than in the drawing, spread over twelve strips
function bendArm(sheet,M,z,d,far){ const{b,S:[sx,sy],E:[ex,ey],P:[px,py]}=M,s=M.s*z; if(Math.abs(d)<.03){ part(sheet,b,sx,sy,s,far); return; }
  const n=12,H=M.H,mid=y=>y<ey?sx+(ex-sx)*(y-sy)/(ey-sy):ex+(px-ex)*(y-ey)/(py-ey), Y=i=>ey-H+2*H*i/(n-1), o=5; let x0=sx,y0=sy; G.save(); part(sheet,[b[0],b[1],b[2],Y(0)+o],sx,sy,s,far);
  for(let i=0;i<n;i++){ const y=Y(i),x=mid(y); G.translate((x-x0)*s,(y-y0)*s); G.rotate(d/n); x0=x; y0=y; part(sheet,[b[0],y-o,b[2],i<n-1?Y(i+1)+o:b[3]],x,y,s,far); } G.restore(); }
// Key poses drawn in one piece, for the moment an ultimate holds: [box, a point in it, where that point goes, seen from the feet]. Made by art-source/casts.py, six sheet pixels per unit
const POSES={ ilvara:[[[4,4,790,620],333,616,-6,0]], nyra:[[[798,4,1233,514],1035,266,-2,-30]], lumi:[[[1241,4,1659,516],1449,354,0,-32]], oren:[[[4,628,467,1088],235,1084,2,0]], tali:[[[475,628,931,1071],731,1064,0,0]], casimir:[[[939,628,1491,1094],1214,1090,0,0]], aurel:[[[1499,628,1912,1114],1704,936,0,-34]], vesna:[[[4,1122,440,1621],248,1617,0,0]], rhea:[[[448,1122,920,1602],684,1597,0,0]] };
function drawPose(h,c,since,s){ const q=POSES[h.id][c.art-1], b=.11*Math.exp(-since*13)*Math.cos(since*26), w=Math.sin(since*5); at(q[3],q[4],()=>{ G.transform(1,0,.02*w,1,0,0); headTop(s,(q[0][0]-q[1])/6,(q[0][1]-q[2])/6,(q[0][2]-q[1])/6); part('casts',q[0],q[1],q[2],1/6); },0,1+b,1-b); } // it lands like rubber and then breathes
// The far hand closes round the front handle: palm and wrist lie behind the weapon, these four fingers in front of it. They turn with the handle, so they always hold it. Colours: the glove in the shade
const GLOVE={ilvara:['#fdbb94','#ffd3b4'],nyra:['#c07844','#dc935a'],vesna:['#553a30','#6f4e42'],lumi:['#4b1c40','#6b2b58'],casimir:['#e2a67c','#f3bf95'],aurel:['#d99a63','#efb680'],rhea:['#f0935a','#ffab70'],oren:['#a8683c','#c98450'],tali:['#f0b090','#ffcdb0']};
function fingers(id){ const[c,l]=GLOVE[id]; paint1(INK,()=>G.roundRect(-1.9,-4.3,6.3,8.6,2)); for(let i=0;i<4;i++){ const y=-3.5+i*1.78,x=i===0||i===3?.45:0; paint1(c,()=>G.roundRect(-1.2+x,y,4.8-x,1.68,.8)); paint1(l,()=>G.roundRect(-.6+x,y+.15,2.6-x,.55,.27)); } }
function drawCutout(h,s,t){ if(s.mv&&drawMoved(h,s,t))return; const z=HZ, P=drawnPose(h,s,t), T=h.T, ko=s.mood==='ko', C=ko?null:s.cast, c=C&&C.p, pl=s.plant??1, sw=C&&s.sway||lag(s), trail=clamp((s.mv&&s.mv.puffs?s.mv.h:s.vx)*s.face*.0012,-.3,.62)+.25*(s.dk??(s.dash?1:0)), lift=clamp((s.mv&&s.mv.puffs?s.mv.u:s.ground?0:s.vy)*.0006,-.35,.5), sway=Math.sin(t*2.2)*.035+Math.sin(t*12)*.03*Math.min(1,Math.abs(trail)*3), br=P.br, X=P.x||0;
  const la=Math.atan2(Math.sin(s.aim),Math.abs(Math.cos(s.aim))), kw=(s.kick||0)*(RECOIL[s.weapon]||.8), wa=la-P.lean+(P.ga||0)-kw*.13, k=2+4*kw-2*(1-Math.min(1,kw*4)), ry=ARMS[s.weapon], gs=ry.s||RS, sh=ry.sheet||'arsenal', w=ry.art;
  let gx=-3-Math.cos(wa)*k+Math.max(0,Math.sin(wa))*3+(P.gx||0), gy=-T+22-LIFT-3*(s.ground?s.duck||0:0)-Math.sin(wa)*k-br*.4+(P.gy||0), ga=wa, gz=1; const steepK=P.gd||0, lineK=c?Math.max(steepK,1-C.k):1; gx+=HOLDX[s.weapon]||0; const turnBy=(a,x,y)=>[Math.cos(a)*x-Math.sin(a)*y,Math.sin(a)*x+Math.cos(a)*y];
  if(lineK>0){ // the barrel always lies on the line of the shot; aiming steeply it is held away from the body
    const o=gunOff(s.aim,s.weapon,gunUp(s)), by=(w[6]-w[2])*gs, p=turnBy(la-kw*.13,-1-k+(HOLDX[s.weapon]||0),-by), piv=[-Math.sin(la)*o[0]+Math.cos(la)*o[1],-gunH({duck:s.duck||0})/(z*1.12)+Math.cos(la)*o[0]+Math.sin(la)*o[1]-(s.ground&&!ko?br*.55:0)], to=turnBy(-P.lean,piv[0]+p[0]-X,piv[1]+p[1]-P.hip); gx+=(to[0]-gx)*lineK; gy+=(to[1]-gy)*lineK; ga+=(la-P.lean-kw*.13-ga)*lineK; }
  if(c&&c.cw>0){ const q=c.cw*(1-(s.shoot||0)), low=c.cy>14?1-pl:0, [cx,cy,ca]=low?[c.cx+(-15-c.cx)*low,c.cy+(-6-c.cy)*low,c.ca+(1.25-c.ca)*low]:[c.cx,c.cy,c.ca], /* laid on the ground, but on her back when she runs or jumps */ mx=((w[0][0]+w[0][2])/2-w[1])*gs,my=((w[0][1]+w[0][3])/2-w[2])*gs, a=turnBy(ga,mx,my),to=turnBy(-P.lean,cx-X,cy-h.leg-P.hip), X1=gx+a[0]+(to[0]-gx-a[0])*q,Y1=gy+a[1]+(to[1]-gy-a[1])*q; gz=1+(c.cz-1)*q; const da=-ca-P.lean-ga; ga+=(da-TAU*Math.round(da/TAU))*q; const b=turnBy(ga,mx*gz,my*gz); gx=X1-b[0]; gy=Y1-b[1]; } // the cast moves the weapon by its middle. While she shoots it hangs in its place and needs no hands
  if(c&&s.shoot){ const d=turnBy(-P.lean,0,c.fly*pl*s.shoot); gx+=d[0]; gy+=d[1]; } // the shots still leave from where they always do
  const R=(x,y)=>{ const p=turnBy(ga,x*gz,y*gz); return[gx+p[0],gy+p[1]]; };
  const [tb,nx,ny,hy,ts]=h.torso, sp=([x,y])=>[(x-nx)*ts,-T+(y-ny)*ts-br*.35], ns=sp(h.near), fs=sp(h.far), upper=fn=>at(X,P.hip,fn,P.lean), torsoY=T/((hy-ny)*ts), A=h.arm.R;
  // One drawing from the shoulder to the fist. It turns at the shoulder and bends only at its drawn elbow (bendArm)
  const arm=(from,to,far,l=1)=>{ const M=h.arm, D=Math.hypot(to[0]-from[0],to[1]-from[1])+.1, z=clamp(Math.max(c?l:1,D/M.R),1,c?1.1:1.05), [ex,ey,tx,ty]=joint(from[0],from[1],to[0],to[1],M.U*z,M.F*z,1), b1=Math.atan2(ey-from[1],ex-from[0]), b2=Math.atan2(ty-ey,tx-ex); let d=b2-b1-M.a2+M.a1; d-=TAU*Math.round(d/TAU);
    at(from[0],from[1],()=>bendArm(h.sheet,M,z,d,far),b1-M.a1); if(h.cap)at(from[0],from[1],()=>part(h.sheet,h.cap.b,h.cap.x,h.cap.y,h.cap.s,far),(b1-Math.PI/2)*h.cap.r); };
  const BT=h.boot, leg=(hx,f,far)=>{ hx+=X; const q=[f[0],f[1],f[2]||(f[1]<-1?.045*Math.min(-f[1],14):0)], lg=P.long||1, [wx,wy]=ankle(h,q), [kx,ky,ax,ay]=joint(hx,P.hip,wx,wy,h.th[5]*lg,h.sh[5]*lg,-1), th=Math.atan2(ay-ky,ax-kx)-Math.PI/2, k=clamp(1+q[1]/9,0,1), r=q[2]*k+clamp(q[2],th-.35,th+.6)*(1-k);
    bone(h.sheet,h.th,hx,P.hip-1,kx,ky,far); at(ax,ay,()=>part(h.sheet,BT.b,BT.x,BT.y,BT.s,far),r,BT.w,1); bone(h.sheet,h.sh,kx,ky,ax,ay,far); };
  G.save(); { const e=Math.exp(stretch(s)); G.scale(s.face*z/Math.sqrt(e),z*e); } { const f=flipNow(s); if(f){ G.translate(0,-33); G.rotate(f); G.translate(0,33); } }
  if(c){ const u=Math.cos(c.turn), e=Math.exp(c.sq); G.translate(0,-c.fly*pl); castAround(h,C,X,P.hip,0); G.save(); if(c.rot){ G.translate(0,-30); G.rotate(c.rot); G.translate(0,30); } G.scale(Math.sign(u||1)*(.5+.5*Math.abs(u))/Math.sqrt(e),e); }
  const loose=(o,a,y,b=0,sy=1)=>at(o[4],o[5]+y,()=>bendPart(h.sheet,o[0],o[1],o[2],o[3],b),a+(o[6]||0),1,sy);
  const weapon=()=>gz>.09&&upper(()=>at(gx,gy,()=>{ const my=s.weapon.endsWith('*')&&!s.flat&&s.weapon.slice(0,-1); if(my)mythHeld(my,w,gs,t,s.kick||0,0); part(sh,w[0],w[1],w[2],gs); if(my)mythHeld(my,w,gs,t,s.kick||0,1); if(ry.core)coreFx((ry.core[0]-w[1])*gs,(ry.core[1]-w[2])*gs,ry.core[2]*gs,t); if(ry.ember&&!s.flat)emberFx((ry.ember[0]-w[1])*gs,(ry.ember[1]-w[2])*gs,150*gs,t,s.kick||0); },ga,gz)), behind=c&&!(s.shoot>.5)?c.gb:0;
  // a hand is on the weapon, or where the cast puts it
  const hand=(grip,from,a,r,q)=>{ if(!c||q<=0)return grip; r=Math.min(r,1.08); const x=from[0]+Math.cos(-a-P.lean)*r*A,y=from[1]+Math.sin(-a-P.lean)*r*A; return[grip[0]+(x-grip[0])*q,grip[1]+(y-grip[1])*q]; };
  let reach=1; const held=()=>R((w[3]-w[1])*gs*reach,(w[4]-w[2])*gs-.8); while(!c&&reach>.4&&Math.hypot(held()[0]-fs[0],held()[1]-fs[1])>A*1.04)reach-=.04; // too far away: the hand slides back along the weapon
  const free=hand(held(),fs,c&&c.fa,c&&c.fr,c?c.fw:0), near=hand([gx,gy],ns,c&&c.na,c&&c.nr,c?c.nw:0), front=c&&c.fw>.4&&!c.fb;
  if(c&&c.art&&pl>.55){ const armed=(s.shoot||0)>.3; if(!armed)weapon(); G.restore(); G.save(); drawPose(h,c,C.t-castSince(C),s); if(armed)weapon(); G.restore(); if(!s.flat)castTrails(h,C,pl); castAround(h,C,X,P.hip,1); G.restore(); return; }
  if(behind===1)weapon();
  upper(()=>{ if(h.hair)loose(h.hair,.05+trail*1.25+lift*1.6+sway*1.6-P.lean+sw.h,-T,clamp(sw.h*.7+sw.hv*.05,-.9,1.2)); });
  const farOn=ko?0:1-(c?c.fw:0); if(!front)upper(()=>arm(fs,ko?[13,-1]:free,1,1));
  if(h.tail)upper(()=>loose(h.tail,trail*.75+lift+sway-P.lean*(c?.75:.5)+sw.s*.6,0,sw.s*.5+clamp(sw.sv*.03,-.3,.3),c?1:clamp((-P.hip-1)/((h.tail[0][3]-h.tail[2])*h.tail[3]),.35,1))); // low down, the cloth folds instead of sinking into the ground
  leg(4,P.feet[0],1); if(behind===2)weapon(); leg(-3.6,P.feet[1],0);
  if(h.front)upper(()=>loose(h.front,trail*.3+sway*.6-P.lean*.45+sw.s*.3,0,sw.s*.25,c?1:clamp((-P.hip-1)/((h.front[0][3]-h.front[2])*h.front[3]),.35,1)));
  upper(()=>{ at(0,0,()=>part(h.sheet,tb,nx,hy,ts),0,1+br*.006,torsoY*(1+br*.012)); const f=h.faces[ko?2:s.dash||(c&&c.face)||s.talk>0||s.power>0||(!c&&s.kick>.02&&t%4<1.3)?1:0]; at(1,-T+1.5-br*.45,()=>{ part(h.sheet,f[0],f[1],f[2],f[3]); headTop(s,(f[0][0]-f[1])*f[3],(f[0][1]-f[2])*f[3],(f[0][2]-f[1])*f[3]); },clamp(la*(.4+.12*steepK),-.32-.3*steepK,.32+.42*steepK)*(c?Math.max(1-C.k,steepK):1)-P.lean*(.75+.25*steepK)+(P.head||0)*(c?1-C.k:1)+(c?c.head:0)+(ko?.4:0)+(s.talk>0?Math.sin(s.talk*34)*.05:0)); });
  if(c&&!s.flat)castTrails(h,C,pl);
  if(!ko&&!behind){ weapon(); if(!front&&farOn>.5)upper(()=>at(free[0],free[1]-.6,()=>fingers(h.id),ga,.86,.84)); } // the fingers of the far hand close round the front handle
  if(front)upper(()=>arm(fs,free,0,c.fl));
  upper(()=>arm(ns,ko?[-4,0]:near,0,1));
  if(c&&c.glow>.05&&!s.flat){ const H=castAnim(C.c).hand==='n'?near:free, a=C.t*2; upper(()=>at(H[0]+3,H[1]-3,()=>{ paint1(INK,star4(0,0,13*c.glow,a,.42)); paint1(CASTC[h.id],star4(0,0,10.6*c.glow,a,.4)); })); }
  if(c){ G.restore(); castAround(h,C,X,P.hip,1); } G.restore(); }
// Remembers how high the hero reaches on the screen, so that the health bar never covers a face (heroBar in view.js)
function headTop(s,x0,y0,x1){ if(s.flat||!s.mv||s.mv!==vis().mv)return; const m=G.getTransform(); vis().top=Math.min(m.b*x0+m.d*y0,m.b*x1+m.d*y0)+m.f; }
function drawHero(s,t){ if(ART.ready)drawCutout(pick(DRAWN,s.hero),s,t); else paint1('rgba(255,255,255,.25)',oval(0,-38,16,36)); }
const restPose=hero=>({hero,vx:0,face:1,ground:true,squash:0,phase:0,talk:0,kick:0,aim:-.12,mood:0,dash:false,weapon:handOf(hero)});
