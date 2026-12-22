// Everything that flies, flashes and explodes, drawn. Rules are in weapons.js.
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
// Trails: plasma for the Worldender, foam for the Tidepiercer, wisps for the lantern, two coloured lines for the prism
function drawTrail(s){ const id=s.w.id,t=s.tr; if(!t||t.length<4)return; if(id==='world')return plasmaTrail(s); if(id==='lantern')return ghostTrail(s); const n=t.length/2; for(const[c,w,o]of id==='tide'?[['#1c9fb8',s.ch?20:9,0],['#ffffff',s.ch?7:3,0]]:[['#ff8fe8',s.ch?12:6,-3],['#7fe9ff',s.ch?12:6,3]]){ G.strokeStyle=c; G.lineCap='round'; for(let i=1;i<n;i++){ G.globalAlpha=.75*i/n; G.lineWidth=w*i/n; G.beginPath(); G.moveTo(t[i*2-2],t[i*2-1]+o); G.lineTo(t[i*2],t[i*2+1]+o); G.stroke(); } } G.globalAlpha=1; }
function drawRing(q){ if(q.n!==undefined)return plasmaRing(q); const k=1-q.life/q.max; if(q.kind==='spr'){ const e=1-(1-k)**3, z=q.s*(.35+.85*e)*(k>.65?1-(k-.65)*1.6:1); if(k<.22)paint1('#ffffff',oval(q.x,q.y,q.s*150*(1-k*3))); G.globalAlpha=k>.7?(1-k)*3.3:1; at(q.x,q.y,()=>fxPart(q.w,q.k,z),q.a*(1+k)); G.globalAlpha=1; return; }
  const R=q.r*(.35+.65*Math.sqrt(k)); G.globalAlpha=1-k*k; if(q.kind==='blast'){ shape(q.c,()=>{for(let i=0;i<20;i++){const z=R*(i%2?.62:1+.12*Math.sin(i*5+q.x)),b=i*TAU/20;i?G.lineTo(q.x+Math.cos(b)*z,q.y+Math.sin(b)*z):G.moveTo(q.x+z,q.y)}G.closePath()},4); if(k<.5)paint1('#ffffff',oval(q.x,q.y,R*(.55-k))); } else { G.strokeStyle=q.c; G.lineWidth=8*(1-k)+1; G.beginPath(); G.arc(q.x,q.y,R,0,TAU); G.stroke(); } G.globalAlpha=1; }
// At the barrel: the flash while firing, and a growing star when the charged shot is ready
function drawMuzzle(p,t){ if(p.ko>0)return; const id=g.w.id,M=muzzle(id),x=p.x+Math.cos(p.aim)*M,y=p.y-GUNY+Math.sin(p.aim)*M; at(x,y,()=>{ if(p.kick>.3)fxPart(id,'flash',FLASH[id]*(p.big?1.8:1)*(.55+.6*p.kick)); else if(loaded(me())){ const r=15+Math.sin(t*16)*4; paint1(g.w.col,star4(0,0,r*1.7,t*3,.3)); paint1('#ffffff',star4(0,0,r,t*3,.3)); } },p.aim,1,(p.n%2?1:-1)); }
