// Machines coming apart. For the eye only: the rules never look at this file.
// wreck(e,draw,o): a beaten machine is thrown the way the last shots went, its biggest piece flies on, smoking, and blows up a second time. draw(i): paints piece i of its sheet.
// wreckStep(dt) moves pieces, screws, smoke; it also lets machines smoke and lose screws while they are being shot. drawScars lies on the ground, drawWreck above the machines and below every warning.
const WRECK={g:null,p:[],s:[],m:[],most:46}, IRON=['#d8932b','#f4cf85','#8f7fa8','#c9c2dd'];
const wreckHere=()=>{ if(WRECK.g!==g){ WRECK.g=g; WRECK.p=[]; WRECK.s=[]; WRECK.m=[]; } return WRECK; };
const junk=q=>{ const P=wreckHere().p; if(P.length>=WRECK.most){ const i=P.findIndex(o=>!o.draw); P.splice(i<0?0:i,1); } P.push({t:0,a:0,w:0,n:0,...q}); };
const smoke=(x,y,r,vx=0,vy=-60,c='#5b5068')=>{ const M=wreckHere().m; if(still||M.length>=34)return; M.push({x,y,r,vx:vx+rnd(18,-18),vy:vy-rnd(40),c,t:0,life:rnd(.85,.55)}); };
const scar=(x,r)=>{ const S=wreckHere().s; if(S.length>9)S.shift(); S.push({x,r,t:0,i:Math.random()*99|0}); };
// Screws, springs and cogs. dir: where to, v: how fast
function screws(x,y,n,dir,v){ for(let i=0;i<n;i++){ const a=dir+rnd(1.1,-1.1),u=rnd(v,v*.35); junk({k:i%4?i%2?'nut':'bolt':'cog',c:IRON[i%4],r:rnd(6.5,3.2),x:x+rnd(14,-14),y:y+rnd(14,-14),vx:Math.cos(a)*u,vy:Math.sin(a)*u-170,w:rnd(22,-22),life:rnd(1.9,1.1)}); } }
// Where the last shots pushed it
const pushOf=e=>{ const p=g.p,d=Math.sign(e.x-p.x)||p.face||1,a=p.aim; return Number.isFinite(a)&&Math.abs(Math.cos(a))>.25&&Math.sign(Math.cos(a))===d?clamp(Math.sin(a),-.75,.4):-.25; };
function wreck(e,draw,o={}){ if(sim)return; const big=isElite(e),f=e.f||1,d=Math.sign(e.x-g.p.x)||1,up=pushOf(e),P=BOSS[e.id].pieces,v=big?520:390,far=Math.max(0,...P.map(q=>q[3]*(1+Math.abs(q[2])*.004))); wreckHere();
  let main=-1; P.forEach((q,i)=>{ if(main<0&&q[3]*(1+Math.abs(q[2])*.004)>=far)main=i; });
  P.forEach(([,x,y,,a=0],i)=>{ const m=i===main; junk({draw:()=>draw(i),f,x:e.x+x*f,y:e.y+y,a:a*f,vx:d*rnd(v,v*.35)+x*f*3.2+(m?d*110:0),vy:up*v*.7-rnd(big?620:470,210)-(m?110:0),w:m?d*rnd(9,5):rnd(13,-13),life:m?(big?.95:.62):rnd(2.1,1.35),main:m,big}); });
  screws(e.x,e.y+BOSS[e.id].mid,big?16:7,d>0?-.4:Math.PI+.4,big?760:560); scar(e.x,big?86:44); for(let i=0;i<(big?7:3);i++)smoke(e.x+rnd(30,-30),e.y+BOSS[e.id].mid+rnd(24,-24),big?26:17,d*60); }
function wreckStep(dt){ const W=wreckHere();
  for(const q of W.p){ q.t+=dt; if(q.rest)continue; q.vy+=1750*dt; q.x+=q.vx*dt; q.y+=q.vy*dt; q.a+=q.w*dt; const low=under(q.x,Math.min(q.y,FLOOR-1)-14)-(q.draw?11:4);
    if(q.vy>0&&q.y>=low){ q.y=low; if(q.main&&q.n===0&&q.t>.2)q.life=Math.min(q.life,q.t+.06); q.n++; if(q.n===1&&q.draw)dust(q.x,3,130,low+8); if(q.vy<150||q.n>4){ q.rest=1; q.vx=q.vy=q.w=0; } else { q.vy*=-.42; q.vx*=.62; q.w*=-.55; } }
    if(q.main&&!q.rest&&(q.puff=(q.puff||0)-dt)<=0){ q.puff=.045; smoke(q.x,q.y,q.big?17:12,0,-20,'#74607e'); } }
  for(const q of W.p)if(q.main&&q.t>=q.life){ const r=q.big?86:52; eff(.42,(k,a)=>{ const z=eo(k); if(k<.5)fxGlow('#ff9a3c',q.x,q.y,r*(1+z),r*(1+z),1-k*2); fxWave(q.x,q.y,r*(.3+z),r*(.3+z),'#ffb347',a,8*(1-k)**1.5); if(k<.3)paint1('#ffffff',star4(q.x,q.y,r*(1-k*3),a*3,.3)); }); screws(q.x,q.y,q.big?6:3,-Math.PI/2,430); for(let i=0;i<3;i++)smoke(q.x,q.y,q.big?22:15); sfx(q.big?'boom':'pop'); shake(q.big?7:2.5); }
  W.p=W.p.filter(q=>q.t<q.life); for(const q of W.m){ q.t+=dt; q.x+=q.vx*dt; q.y+=q.vy*dt; } W.m=W.m.filter(q=>q.t<q.life); for(const q of W.s)q.t+=dt; W.s=W.s.filter(q=>q.t<3.2);
  // Machines show what they have been through: below half they smoke, and an elite loses screws at two thirds and at one third
  if(!g.pvp)for(const e of g.mobs){ if(e.gone||!BOSS[e.id].mob||!(e.max>0))continue; const k=e.hp/e.max,big=isElite(e),n=k<.34?2:k<.67?1:0; if(big&&n>(e.worn||0)){ e.worn=n; const y=e.y+BOSS[e.id].mid; screws(e.x,y,8,-Math.PI/2,520); for(let i=0;i<4;i++)smoke(e.x+rnd(30,-30),y,20); sfx('crack_open'); shake(5); }
    if(k<.5&&(e.puffs=(e.puffs||0)-dt)<=0){ e.puffs=k<.25?.1:.2; smoke(e.x+rnd(12,-12),e.y+BOSS[e.id].mid-10,big?16:9,0,-80); if(k<.25&&Math.random()<.4)bit(e.x+rnd(16,-16),e.y+BOSS[e.id].mid,rnd(160,-160),-rnd(260,90),'#ffd23f',4,.35); } } }
function drawScars(){ if(WRECK.g!==g)return; for(const q of WRECK.s){ const k=clamp((3.2-q.t)/1.1,0,1),z=Math.min(1,.5+q.t*7); alpha(.42*k,()=>{ paint1('#191320',oval(q.x,FLOOR+5,q.r*z,8)); for(let i=0;i<6;i++){ const a=fxr(q.i+i)*2-1; paint1('#191320',poly(q.x+a*q.r*.7*z,FLOOR+1,q.x+a*q.r*1.55*z,FLOOR+5,q.x+a*q.r*.7*z,FLOOR+9)); } }); if(q.t<.9)alpha(.7*(1-q.t/.9),()=>paint1('#ff8a3c',oval(q.x,FLOOR+5,q.r*.5*z,4))); } }
function drawWreck(){ if(WRECK.g!==g)return; const x0=cam-80,x1=cam+vw+80;
  for(const q of WRECK.m)if(q.x>x0&&q.x<x1){ const k=q.t/q.life; alpha(.5*(1-k),()=>paint1(q.c,oval(q.x,q.y,q.r*(.5+k*.9)))); }
  for(const q of WRECK.p){ if(q.x<x0||q.x>x1)continue; const z=q.main?1:clamp((q.life-q.t)*4.5,0,1); if(q.draw){ if(ART.ready)at(q.x,q.y,q.draw,q.a,q.f*z,z); continue; }
    at(q.x,q.y,()=>{ const r=q.r*z; if(q.k==='bolt'){ paint1(INK,()=>G.rect(-r*1.5,-r*.75,r*3,r*1.5)); paint1(q.c,()=>G.rect(-r*1.1,-r*.4,r*2.2,r*.8)); } else if(q.k==='nut'){ paint1(INK,gem(0,0,r*1.35)); paint1(q.c,gem(0,0,r*.85)); } else { paint1(INK,star4(0,0,r*2.1,0,.62)); paint1(q.c,star4(0,0,r*1.5,0,.62)); paint1(INK,oval(0,0,r*.4)); } },q.a); } }
