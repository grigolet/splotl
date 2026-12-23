// The Monolith: floating obsidian blocks around a diamond core. The origin is the core.
// The two fists fly on their own (b.h). Their guard is the armour: while they are away the core is open.
const SLAB=138, FISTY=FLOOR-64, ROWS=[522,442,362,282,202,122], GAPS=[0,1,2,1], AWAY=['track','hang','drop','stuck'];
const fistsOf=b=>b.h||(b.h=[1,-1].map(k=>({k,x:b.x+k*b.f*110,y:b.y+70,s:'home',t:0})));
// Prism beam. b.k is the time since it started. It sweeps the floor from below the boss to the far wall; an angry boss sweeps back.
const SWEEP=1.75, REST=.5;
function beamNow(b){ const T=SWEEP/(1+g.rage*.12), k=b.state==='beam'?b.k:0, back=k>T, u=back?1-Math.max(0,k-T-REST)/T:k/T, x=b.x,y=b.y-SLAB, tx=b.f>0?x+90+(W-20-x-90)*u:x-90-(x-90-20)*u, a=Math.atan2(FLOOR-y,tx-x), c=Math.cos(a),s=Math.sin(a);
  let l=60; while(l<2200&&!at1(solid,x+c*l,y+s*l)&&x+c*l>0&&x+c*l<W)l+=6; return{x,y,a,l,on:b.state==='beam'&&(!back||k>T+REST),end:T*(g.rage?2:1)+(g.rage?REST:0)}; } // platforms stop it: they give shade
// Block storm: walls of blocks from one side, each with a gap of two rows. b.k is the time since it started.
const wallsOf=b=>{ if(!b.wall){ const n=3+g.rage,d=Math.random()<.5?1:-1; let last=-1; b.wall=Array.from({length:n},()=>{ let q; do q=GAPS[Math.random()*4|0]; while(q===last); return{d,gap:last=q}; }); } return b.wall; };
const WAIT=1.3, wallAt=(i,sp)=>WAIT+i*1.55/sp;
const shardN=()=>5+g.rage*2, shardAt=(b,i,n)=>{ const a=-Math.PI*(.1+.8*(i+.5)/n); return[b.x-Math.cos(a)*205*b.f,b.y-50+Math.sin(a)*185]; };
BOSS.monolith={ x:1300,y:290,near:400,mid:0,top:-232,body:[],shadow:b=>b.state==='storm'?40:84,tip:'The fists guard the core. Shoot while they are away!',
  layout:[[250,416,220,46],[770,416,220,46],[1290,416,220,46]],
  parts:b=>{ const c={x:b.x,y:b.y}; if(b.state==='storm')return[{...c,r:66,k:'armor'}]; if(b.state==='dizzy')return[{...c,r:58,k:'weak'}];
    return[{...c,r:38,k:'weak'},...fistsOf(b).filter(h=>h.s==='home').map(h=>({x:h.x,y:h.y,r:50,k:'armor'})),{x:b.x,y:b.y-SLAB,r:50},{x:b.x-102*b.f,y:b.y-62,r:36},{x:b.x+102*b.f,y:b.y-62,r:36},{x:b.x,y:b.y+118,r:38}]; },
  step(b,dt,{p,sp,side,fly}){ const st=b.state,H=fistsOf(b),hover=290+Math.sin(g.t*1.4)*14;
    b.turn=(b.turn??b.f)+(b.f-(b.turn??b.f))*Math.min(1,dt*11); b.orb=(b.orb||0)+dt*(1+g.rage*.9)*(st==='storm'?2.4:1); b.apart=clamp((b.apart||0)+dt*(st==='storm'?2:st==='dizzy'?-.48*sp:-2),0,1); b.cool=(b.cool||0)-dt;
    if(st==='idle'){ b.f=side; fly(clamp(p.x-side*420,210,W-210),hover,.8); if(b.t<=0){ nextMove(b,['slam','beam','storm','shards']); if(b.next==='beam')b.f=p.x<W/2?-1:1; b.wall=null; if(b.next==='storm')wallsOf(b); bossState('tele',{slam:.6,beam:1.15,storm:.8,shards:.55}[b.next]/sp); } }
    else if(st==='tele'){ if(b.next==='beam')fly(b.f>0?330:W-330,215,3.4); else if(b.next==='storm')fly(W/2,290,2.4); else { b.f=side; fly(b.x,hover); }
      if(b.t<=0){ bossState(b.next,99); sfx({slam:'dash',beam:'prismbeam',storm:'gather',shards:'chime'}[b.next]); } }
    // Fists drop where the player is heading, one after the other. Each has its own little clock, see below.
    else if(st==='slam'){ b.f=side; fly(b.x,hover); const n=2+g.rage; for(const h of H)if(b.k<n&&b.cool<=0&&(h.s==='home'||h.s==='stuck'&&h.t<=0)){ b.k++; b.cool=.62/sp; h.s='track'; h.t=.55/sp; }
      if(b.k>=n&&!H.some(h=>AWAY.includes(h.s))){ if(g.rage>1){ b.last=b.next='shards'; bossState('tele',.35); } else bossState('idle',.8/sp); } }
    else if(st==='beam'){ b.k+=dt; fly(b.f>0?330:W-330,215); const q=beamNow(b); if(q.on){ const dx=p.x-q.x,dy=p.y-26-q.y,along=dx*Math.cos(q.a)+dy*Math.sin(q.a),off=Math.abs(dy*Math.cos(q.a)-dx*Math.sin(q.a)); if(p.ko<=0&&along>0&&along<q.l+30&&off<36)hurt(42,q.x); if(!sim&&(b.burn=(b.burn||0)-dt)<=0){ b.burn=.05; monoScorch(q,monoC(b)); } }
        if(!sim){ if(b.lit&&!q.on||b.k>q.end)monoBeamEnd(b.lit||q,monoC(b)); b.lit=q.on&&b.k<=q.end?q:null; } if(b.k>q.end)bossState('idle',.7/sp); }
    else if(st==='storm'){ const L=wallsOf(b),was=b.k; b.k+=dt; fly(W/2,290); L.forEach((q,i)=>{ const T=wallAt(i,sp); if(was<T&&b.k>=T){ sfx('stone'); ROWS.forEach((y,j)=>{ if(j<q.gap||j>q.gap+1)foe({k:'block',hard:1,fly:1,x:q.d>0?-34:W+34,y,vx:q.d*430*sp,vy:0,r:30}); }); } });
      if(b.k>wallAt(L.length,sp)+.3){ b.wall=null; g.b.squash=.4; sfx('crumble'); bossState('dizzy',2.6/sp); } }
    else if(st==='shards'){ b.f=side; fly(b.x,hover); const n=shardN(),was=b.k; b.k+=dt; for(let i=0;i<n;i++){ const T=.5+i*.19/sp; if(was<T&&b.k>=T){ const[x,y]=shardAt(b,i,n),D=dist(x,y,p.x,p.y-30),v=700*sp,tx=i%2?p.x:lead(D/v),a=Math.atan2(p.y-30-y,tx-x); foe({k:'shard',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:13}); sfx('shard'); } } if(b.k>.6+n*.19/sp)bossState('idle',.8/sp); }
    else { if(st==='dizzy')fly(b.x,320); if(b.t<=0)bossState('idle',.5/sp); }
    // The guard follows the player a little late, so a quick jump finds a way past it
    const want=Math.atan2(clamp(p.y-40-b.y,-60,200),p.x-b.x), d=((want-(b.guard??want)+Math.PI*3)%TAU)-Math.PI; b.guard=(b.guard??want)+d*Math.min(1,dt*3.4);
    for(const h of H){ h.t-=dt; const to=(x,y,k)=>{ const m=Math.min(1,dt*k); h.x+=(x-h.x)*m; h.y+=(y-h.y)*m; }, out=st!=='slam', f=b.f;
      if(h.s==='track'){ to(clamp(p.x+p.vx*.38,60,W-60),92,9); if(out)h.s='back'; else if(h.t<=0){ h.s='hang'; h.t=.3/sp; sfx('tele'); } }
      else if(h.s==='hang'){ h.y-=dt*60; if(out)h.s='back'; else if(h.t<=0)h.s='drop'; }
      else if(h.s==='drop'){ h.y+=1950*dt; if(p.ko<=0&&touches(h.x,h.y+16,72))hurt(42,h.x); if(h.y>=FISTY){ h.y=FISTY; h.s='stuck'; h.t=.6/sp; shake(13); sfx('fist'); sim||fxImpact(h.x,86,monoC(b),1.7); for(const q of[-1,1])foe({k:'wave',ground:1,x:h.x+q*60,y:FLOOR,vx:q*470*sp,vy:0,r:22}); } }
      else if(h.s==='stuck'){ if(h.t<=-.35||h.t<=0&&(out||b.k>=2+g.rage))h.s='back'; }
      else { const w=b.next,q=st==='storm'?[h.k*62,0]:st==='dizzy'?[h.k*205,-40]:h.k<0&&(st==='beam'||st==='tele'&&w==='beam')?[-f*112,-SLAB+20]:st==='tele'&&w==='slam'?[h.k*130,-130]:st==='shards'||st==='tele'&&w==='shards'?(h.k>0?[f*168,-70]:[Math.cos(b.guard)*98,Math.sin(b.guard)*98]):h.k>0?[Math.cos(b.guard)*98,Math.sin(b.guard)*98]:[-f*128,64];
        to(b.x+q[0],b.y+q[1],h.s==='back'?7:12); if(h.s==='back'&&dist(h.x,h.y,b.x+q[0],b.y+q[1])<34)h.s='home'; } } },
  angry:b=>monoC(b), die:monoDie,
  warn(b,t){ if(!hintsOn())return; if(b.next==='slam'){ G.beginPath(); G.ellipse(lead(.4),FLOOR,84,14,0,0,TAU); G.fill(); }
    if(b.next==='beam'){ const x=b.x,y=b.y-SLAB,e=b.f>0?W-20:20; G.beginPath(); G.moveTo(x,y); G.lineTo(x+90*b.f,FLOOR); G.lineTo(e,FLOOR); G.closePath(); G.fill(); } },
  over:monolithOver, draw:drawMonolith,
  foe(f,t){ const s=monoSheet(g.b); if(f.k==='wave'){ fxFront(t,f.age,monoC(g.b),40); for(const[x,z,a]of[[-30,.62,-.3],[-8,.9,.1]])at(x,8,()=>part(s,M.shard,1930,1203,.17),a-Math.PI/2,z*(.86+.14*Math.sin(t*30+x)),z); }
    else if(f.k==='block'){ const[C,L]=monoGlow(g.b),d=Math.sign(f.vx),a=f.age*1.6*d,j=t*24|0; for(const[z,k,c]of[[38,150,C],[24,118,L],[11,86,'#ffffff']])paint1(c,()=>{ G.moveTo(-d*8,-z); for(let i=0;i<=4;i++){ G.lineTo(-d*(k*(.5+.5*fxr(j+i*7+f.y))),-z+z*2*(i+.2)/4.4); G.lineTo(-d*34,-z+z*2*(i+.7)/4.7); } G.lineTo(-d*8,z); G.closePath(); }); for(let i=0;i<3;i++){ const q=(t*2.4+fxr(i+(f.y|0)))%1; at(-d*(50+q*120),(fxr(i*3+(f.y|0))-.5)*60+q*q*26,()=>{ paint1(INK,()=>G.rect(-6*(1-q)-1.6,-6*(1-q)-1.6,12*(1-q)+3.2,12*(1-q)+3.2)); paint1(i?'#4a4668':L,()=>G.rect(-6*(1-q),-6*(1-q),12*(1-q),12*(1-q))); },t*5+i); } at(0,0,()=>{ paint1(C,()=>{for(let i=0;i<6;i++)G.lineTo(Math.sin(i*TAU/6)*46,Math.cos(i*TAU/6)*46);G.closePath();}); part(s,M.cube,1575,1213,.21); },a); } else { const v=Math.atan2(f.vy,f.vx),C=monoC(g.b); at(0,0,()=>{ fxGlow(C.m,-20,0,70,24,.6); const l=Math.min(110,f.age*600); for(const[z,q,c]of[[9,1,C.d],[6,.8,C.m],[2.6,.55,'#ffffff']])paint1(c,poly(10,-z,-l*q-Math.sin(t*40)*6,0,10,z)); for(let i=0;i<3;i++){ const k=(t*3+i/3)%1; paint1(C.l,gem(-20-k*90,Math.sin(i*4+t*9)*9*k,4*(1-k)+.5)); } },v); at(0,0,()=>part(s,M.shard,2330,1203,.17),v,1.05,1.05*(Math.cos(v)<0?-1:1)); } } };

/* ---------- drawing ---------- */
// Boxes on the sheet (2560 x 1440)
const M={torso:[114,29,647,473],slab:[836,9,1154,480],split:[1404,8,1758,474],shoulder:[1984,62,2452,442],fist:[162,494,528,965],side:[730,547,1175,919],hand:[1328,494,1851,967],spike:[2080,500,2369,968],gem:[180,999,509,1410],open:[766,981,1149,1415],cube:[1394,1029,1756,1398],shard:[1926,1101,2492,1305]};
const monoC=b=>g.rage>1&&b.state!=='menu'?FXP.pink:FXP.cyan;
const monoGlow=b=>g.rage>1&&b.state!=='menu'?['#ff4fb8','#ffc4e6']:['#35e0cf','#d4fff8'];
// From the last 20 seconds on its light is magenta. The second set of pictures is made once, from the first, when the boss is first drawn (so not in the middle of a fight).
function monoSheet(b){ if(!ART['anime-monolith2']){ const A=sheetOf('monolith'),pink=o=>{ const c=document.createElement('canvas'); c.width=o.width; c.height=o.height; const k=c.getContext('2d'); k.drawImage(o,0,0); const d=k.getImageData(0,0,c.width,c.height),q=d.data;
    for(let i=0;i<q.length;i+=4){ const r=q[i],v=Math.max(q[i+1],q[i+2]); if(q[i+3]&&q[i+1]>r+16&&q[i+2]>r+16){ q[i]=Math.min(255,v*1.14); q[i+1]=r; q[i+2]=v*.82; } } k.putImageData(d,0,0); return[c,half(c),half(half(c))]; }; ART['anime-monolith2']={k:A.k,near:pink(A.near[0]),far:pink(A.far[0])}; } return g.rage<2?'monolith':'monolith2'; }
function drawMonolith(b,t){ if(!ART.ready)return; const S=monoSheet(b),[C,L]=monoGlow(b),st=b.state,tele=st==='tele',turn=b.turn??b.f,z=Math.abs(turn)<.16?.16*(turn<0?-1:1):turn,ap=b.apart||0,e=ap*ap*(3-2*ap),orb=b.orb||0,H=fistsOf(b),beam=st==='beam',far=e>.5?1:0;
  const gone=st==='gone',dk=gone?b.t:0,fall=gone?Math.max(0,dk-.7):0; if(gone&&dk>1.5){ if(!b.boom&&!sim){ b.boom=1; shake(18); sfx('boom_big'); fxImpact(b.x,150,monoC(b),1.4); } return fxDying(0,0,130,monoC(b),dk,1.5); }
  const buzz=gone?Math.sin(t*70)*6*Math.min(1,dk*2):tele?Math.sin(t*60)*3:0, bob=(k,a=4)=>Math.sin(t*1.7+k)*a, pulse=1+.06*Math.sin(t*6), W1=(w,...p)=>{ const l=()=>{G.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)G.lineTo(p[i],p[i+1]);}; line1(l,w*2.1,INK); line1(l,w*1.5,C); line1(l,w*.5,L); };
  // one block of the body; falling apart, it drifts out to (ox,oy) and slowly turns. Pale, because only the walls hurt
  const block=(box,x,y,s,k,ox,oy,a=0,dim=far)=>{ G.globalAlpha=1-e*.5; at(x+ox*e+fall*k*26*(k%2?-1:1),Math.min(y+oy*e+bob(k)*(1+e*2)+fall*fall*900*(.6+fxr(k*9)*.8),gone?FLOOR-b.y-30:9e9),()=>part(S,box,(box[0]+box[2])/2,(box[1]+box[3])/2,s*(1-e*.25),dim),a+e*Math.sin(orb*.5+k)*.6); G.globalAlpha=1; };
  const fist=(h,back)=>{ const x=h.x-b.x,y=h.y-b.y,open=h.k>0&&(st==='shards'||tele&&b.next==='shards')&&h.s==='home',hold=st==='storm',box=open?M.hand:hold?M.side:M.fist,face=hold?-Math.sign(x||1):open?b.f:h.k*b.f>0?b.f:-b.f, tilt=h.s==='home'&&!hold&&!open?-clamp(x/900,-.12,.12)*face:0;
    at(x+(h.s==='hang'?Math.sin(t*70)*3:0),y+(h.s==='home'?bob(h.k*2,5):0),()=>part(S,box,(box[0]+box[2])/2,(box[1]+box[3])/2,open?.3:hold?.27:.29,back),tilt,face,1); };
  const cubes=front=>{ for(let i=0;i<6;i++){ const a=orb*.8+i*TAU/6,s=Math.sin(a); if((s>0)!==front)continue; const R=178+(i%3)*16+e*70; at(Math.cos(a)*R,-20+s*46+(i%2?-58:50),()=>part(S,M.cube,1575,1213,.052+.022*(i%3),!front),a*1.3+i); } };
  G.save(); G.translate(buzz,0); G.scale(1+b.squash*.1,1-b.squash*.1);
  const cast=st==='shards'||tele&&b.next==='shards',rear=H[1].s==='home'&&st!=='storm'&&!cast; // while one hand casts, the other fist guards in front
  cubes(false); if(rear)fist(H[1],1);
  G.save(); G.scale(z,1);
  flashOver(b,()=>{ block(M.shoulder,-112,-58,.2,3,-150,-20,-.15,1);
    if(e<.35){ W1(7,0,-SLAB,0,120); W1(4,-100,-52,-30,-34); W1(4,104,-52,30,-34); }
    block(M.spike,4,126,.27,1,-70,130,0); block(M.torso,18,22,.35,0,190,60);
    block(beam?M.split:M.slab,2,-SLAB,.3,2,-40,-70,beam?.04*Math.sin(t*30):tele&&b.next==='beam'?-.12:0); block(M.shoulder,112,-58,.24,4,120,-120,.1); });
  G.restore();
  const free=st!=='storm'&&!H.some(h=>h.s==='home'&&dist(h.x,h.y,b.x,b.y)<112), dz=st==='dizzy', q=dz?.21*pulse:free?.17*pulse:.15; // the core swells while it is open
  if(dz||free||tele)line1(gemPath(0,0,(dz?74:54)+Math.sin(t*9)*5),4,tele?L:C);
  at(0,0,()=>part(S,dz?M.open:M.gem,dz?957:344,dz?1198:1204,q),dz?Math.sin(t*5)*.07:0);
  for(const h of H)if(h!==H[1]||!rear)fist(h,0);
  if(st==='shards'){ const n=shardN(),sp=1+g.rage*.2+HARD[g.hard].speed; for(let i=0;i<n;i++)if(b.k<.5+i*.19/sp){ const[x,y]=shardAt(b,i,n),k=clamp(b.k*4-i*.12,0,1),a=Math.atan2(g.p.y-30-y,g.p.x-x); at(x-b.x,y-b.y,()=>part(S,M.shard,2200,1203,.17*k),a,1,Math.cos(a)<0?-1:1); } }
  if(e<.5)cubes(true); G.restore(); if(gone)fxDying(0,0,130,monoC(b),dk,1.5); }
const gemPath=(x,y,r)=>()=>{G.moveTo(x,y-r*1.25);G.lineTo(x+r,y);G.lineTo(x,y+r*1.25);G.lineTo(x-r,y);G.closePath();};
// The beam leaves a glowing seam where it ran over the ground or a platform; when it ends it breaks into flakes
function monoScorch(q,C){ const x=q.x+Math.cos(q.a)*q.l,y=q.y+Math.sin(q.a)*q.l,s=Math.random()*400|0; eff(.8,k=>{ const c=k<.16?'#ffffff':k<.36?C.l:k<.66?C.m:C.d; alpha(Math.min(1,(1-k)*3),()=>{ line1(()=>{G.moveTo(x-20,y+2);G.lineTo(x-4,y+(fxr(s)>.5?6:-1));G.lineTo(x+20,y+3);},7,INK); line1(()=>{G.moveTo(x-20,y+2);G.lineTo(x-4,y+(fxr(s)>.5?6:-1));G.lineTo(x+20,y+3);},3.6*(1-k*.6),c); }); for(let i=0;i<2;i++){ const X=x+(fxr(s+i)-.5)*60*k,Y=y-(40+70*fxr(s+i*3))*k; paint1(i?C.m:C.l,gem(X,Y,4.5*(1-k)+.4,1.57)); } }); }
function monoBeamEnd(q,C){ eff(.5,(k,a)=>{ at(q.x,q.y,()=>fxBeamEnd(q.l,24,C,k,11),q.a); if(k<.4)fxFlare(q.x,q.y,46*(1-k*2.5),C,a); }); }
function monoDie(b){ g.foes=g.foes.filter(f=>f.by!=='monolith'); b.wall=null; b.apart=.2; for(const h of fistsOf(b)){ h.x=b.x+h.k*150; h.y=b.y+30; h.s='home'; } shake(14); sfx('crumble'); return 2.4; }
// Behind the hero: everything that gathers, the marks on the ground, the beam and the wall that is about to come
function monolithOver(b,t){ if(b.gone)return; const C=monoC(b),T=fxT(t),st=b.state,tele=st==='tele',u=tele?windK(b):0; if(g.rage>1)fxRage(b.x,b.y-20,130,150,C,t);
  if(tele&&b.next==='slam')for(const h of fistsOf(b)){ fxGather(h.x,h.y,70,C,u,t,8); if(aboutTo(b))fxGlint(h.x,h.y,70,b,C); } // the fists drink light and rise
  if(tele&&b.next==='shards'){ const h=fistsOf(b)[0]; fxGather(h.x,h.y-20,120,C,u,t,16); fxGlint(h.x,h.y-30,90,b,C); }
  if(tele&&b.next==='storm'){ fxGather(b.x,b.y,260,C,u,t,26); fxGlint(b.x,b.y,130,b,C); }
  for(const h of fistsOf(b)){ if(h.s==='track'&&h.y<165||h.s==='hang')fxTarget(h.x,74,C,h.s==='hang'?.55+.45*clamp(1-h.t/.3,0,1):.3,t,h.y+64,1);
    if(h.s==='hang'){ const z=clamp(1-h.t/.3,0,1); fxGather(h.x,h.y,84,C,z,t,8); if(h.t<.12){ paint1('#ffffff',star4(h.x,h.y+40,70*Math.sin(clamp(1-h.t/.12,0,1)*3.1),t*3,.16)); } }
    if(h.s==='drop')for(let i=0;i<7;i++){ const x=h.x+(i-3)*17,l=90+190*fxr(i+(T*30|0)*3); paint1(i%2?C.m:i===2||i===4?'#ffffff':C.l,poly(x-8,h.y-34,x,h.y-34-l,x+8,h.y-34)); } }
  if(st==='beam'||tele&&b.next==='beam'){ const q=beamNow(b),x2=q.x+Math.cos(q.a)*q.l,y2=q.y+Math.sin(q.a)*q.l,ph=g.rage?SWEEP/(1+g.rage*.12):9;
    if(q.on){ const age=st==='beam'?(b.k>ph+REST?b.k-ph-REST:b.k):0,ign=clamp(1-age/.14,0,1),end=q.end-b.k,k=Math.min(1,end*12+.1); at(q.x,q.y,()=>fxBeam(q.l,24,C,t,{ign,k}),q.a);
      fxFlare(q.x,q.y,(44+50*ign)*k,C,t); if(ign>0)for(const[z,c]of[[12,INK],[7,C.m],[3,'#ffffff']])line1(oval(q.x,q.y,30+130*eo(1-ign)),z*ign+.4,c);
      fxGlow(C.m,x2,y2,150,46,.85*k); fxFlare(x2,y2,62*k,C,t+1); fxSparks(x2,y2,-Math.PI/2-Math.cos(q.a)*.5,2.2,190,20,C,t,3); // where it bites: sparks, stones and glowing dust
      for(let i=0;i<7;i++){ const f=T*2.4+fxr(i*3),w=f%1,X=x2+(fxr(i+(f|0))-.5)*170*w,Y=y2-Math.sin(w*3)*70*fxr(i*7+(f|0)),z=6*(1-w)+1; at(X,Y,()=>{ paint1(INK,()=>G.rect(-z-1.5,-z-1.5,z*2+3,z*2+3)); paint1(i%2?'#c4ab71':C.l,()=>G.rect(-z,-z,z*2,z*2)); },f*7); } }
    else { const w=tele?u:clamp((b.k-ph)/REST,0,1),d=tele?b.f:-b.f; fxGather(q.x,q.y,180,C,w,t,28); at(q.x,q.y,()=>fxDraught(20,q.l,0,16,C,w,t),q.a); // light runs over the ground in the direction the beam will sweep
      fxGlow(C.m,x2,y2,70,20,.4+.5*w); for(let i=0;i<9;i++){ const f=(T*1.1+i/9)%1,X=x2+d*f*520,z=(1-f)*(6+6*w)*Math.min(1,f*8); paint1(INK,gem(X,FLOOR-8,z+2)); paint1(i%2?C.l:C.m,gem(X,FLOOR-8,z)); } if(tele)fxGlint(q.x,q.y,120,b,C); else if(w>.7)paint1('#ffffff',star4(q.x,q.y,110*Math.sin((w-.7)/.3*3.1),t*3,.17)); } }
  if(b.wall&&(st==='storm'||tele)){ const sp=1+g.rage*.2+HARD[g.hard].speed,k=st==='storm'?b.k:0,i=b.wall.findIndex((q,i)=>wallAt(i,sp)>k),q=b.wall[i]; if(q&&(i===0||wallAt(i,sp)-k<WAIT)){ const near=clamp(1-(wallAt(i,sp)-k)/WAIT,0,1),x=q.d>0?Math.max(0,cam):Math.min(W,cam+vw),d=q.d,ww=Math.min(W,cam+vw)-Math.max(0,cam),S=monoSheet(b),gy=ROWS[q.gap]-40;
      // the stones of the next wall push in at the edge they come from; the gap shines, and air is drawn through it
      alpha(.25+.3*near,()=>{ G.drawImage(fxBand(C.m),0,0,2,64,d>0?x:x-ww*.6,gy-96,ww*.6,192); }); for(let n=0;n<12;n++){ const f=T*(.6+.5*near)+fxr(n*3),z=f%1,X=x+d*z*ww*.62,Y=gy+(fxr(n*5+(f|0))-.5)*124; line1(()=>{G.moveTo(X,Y);G.lineTo(X+d*(40+60*near),Y);},3.4*(1-z)+.5,n%3?C.l:'#ffffff'); }
      const X0=x+d*(-46+92*eo(near)); ROWS.forEach((y,j)=>{ if(j>=q.gap&&j<=q.gap+1){ if(j===q.gap)for(const[w,c]of[[10,INK],[5.4,near>.88?'#ffffff':C.m]])line1(()=>{G.moveTo(x+d*70,gy-74);G.lineTo(x+d*22,gy-74);G.lineTo(x+d*22,gy+74);G.lineTo(x+d*70,gy+74);},w,c); return; } const sh=3*near+1;
        for(let n=0;n<3;n++){ const l=(80+230*near)*(.5+fxr(j*3+n)),Y=y-26+n*26; paint1(n===1?C.m:C.d,poly(x,Y-7,x+d*l,Y,x,Y+7)); } fxGlow(C.m,X0,y,70,50,.3+.5*near);
        at(X0+Math.sin(T*50+j*2)*sh,y+Math.cos(T*43+j)*sh,()=>{ paint1(near>.88?'#ffffff':C.m,()=>{for(let i=0;i<6;i++)G.lineTo(Math.sin(i*TAU/6)*47,Math.cos(i*TAU/6)*47);G.closePath();}); part(S,M.cube,1575,1213,.21); },T*.6+j); }); } }
  if(st==='dizzy'){ const z=1; for(let i=0;i<6;i++){ const an=T*.8+i*TAU/6; alpha(.45,()=>paint1(i%2?C.m:C.l,poly(b.x,b.y,b.x+Math.cos(an-.08)*170,b.y+Math.sin(an-.08)*170,b.x+Math.cos(an+.08)*170,b.y+Math.sin(an+.08)*170))); } for(const o of[0,.5]){ const q=(T*1.2+o)%1; line1(gemPath(b.x,b.y,60+60*q),5*(1-q)+.5,q<.3?'#ffffff':C.l); } fxSparks(b.x,b.y,-Math.PI/2,6,150,10,C,t,1.5); }
  if(hintsOn())monoHints(b,t); }
// The red signs of a first lesson
function monoHints(b,t){ const[C,L]=monoGlow(b),blink=.5+.2*Math.sin(t*30);
  for(const h of fistsOf(b))if(h.s==='track'&&h.y<165||h.s==='hang'){ const w=h.s==='hang'?62:34; G.globalAlpha=h.s==='hang'?.5+.2*Math.sin(t*40):.22; paint1('#ff3030',()=>G.rect(h.x-w,h.y+64,w*2,FLOOR-h.y-64)); G.globalAlpha=1; if(h.s==='hang')line1(oval(h.x,FLOOR,80,12),5,'#ff3030'); }
  if(b.wall&&(b.state==='storm'||b.state==='tele')){ const sp=1+g.rage*.2+HARD[g.hard].speed,k=b.state==='storm'?b.k:0,i=b.wall.findIndex((q,i)=>wallAt(i,sp)>k),q=b.wall[i]; if(q&&(i===0||wallAt(i,sp)-k<WAIT)){ const w=330,x=q.d>0?Math.max(0,cam):Math.min(W,cam+vw)-w; { const near=clamp(1-(wallAt(i,sp)-k)/WAIT,0,1), x0=Math.max(0,cam), ww=Math.min(W,cam+vw)-x0; ROWS.forEach((y,j)=>{ const safe=j>=q.gap&&j<=q.gap+1, z=ww*(.25+.75*near); G.globalAlpha=safe?.16:.13+.17*near; paint1(safe?C:'#ff3030',()=>G.rect(q.d>0?x0:x0+ww-z,y-39,z,78)); }); G.globalAlpha=1; } // the blocked rows fill up red across the whole screen, the gap stays in the light of the boss
      // only the next wall, at the edge it comes from
      ROWS.forEach((y,j)=>{ const safe=j>=q.gap&&j<=q.gap+1; G.globalAlpha=safe?.85:blink+.15; for(let n=0;n<3;n++){ const X=q.d>0?x+30+n*100:x+w-30-n*100,s=q.d*(1-n*.16); if(safe){ if(!n&&j===q.gap)line1(gemPath(q.d>0?x+70:x+w-70,y-40,46+Math.sin(t*12)*5),7,C); } else paint1('#ff3030',()=>{G.moveTo(X,y-32);G.lineTo(X+70*s,y);G.lineTo(X,y+32);G.lineTo(X+24*s,y);G.closePath();}); } }); G.globalAlpha=1; } } }
