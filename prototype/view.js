// Drawing the fight. World and screen buttons have their own scale: the world shows more, the buttons keep their size.
// Where the ground lies on the screen: on a phone at 71% of the height, so both thumbs have their place below it. Elsewhere lower.
const FLOORAT={touch:.71,keys:.8}, thumbs=()=>typeof touch==='undefined'?matchMedia('(pointer:coarse)').matches:touch.on;
const cv=$('c'), cx=cv.getContext('2d'), VIEW=1720, VIEWH=850, SKY=140, BW=2145, BH=H+SKY; let px=0, vw=1600, scale=1, cam=0, camF=0, css=1, wcss=1, sky=100, hw=1385, hh=H, lowest=H, camY=0;
// The pixels are the same everywhere: one covers LK.pixel units of the world on every screen. The picture is drawn small, enlarged by a whole number, and the browser fits that canvas to the screen.
// On a phone the same picture is held in a hand, so its pixels start bigger there. The option "Pixel size" sets it anywhere from 1 to 5 units
const PIXBASE=1.45, pixNow=()=>save.pix||(thumbs()?2.1:PIXBASE);
function resize(){ const d=Math.min(3,devicePixelRatio||1), w=innerWidth,h=innerHeight,tall=w/h<1.1; css=tall?Math.max(w/1000,h/1900):Math.min(h/H,w/1385); hw=w/css; hh=h/css; wcss=tall?css:Math.min(h/VIEWH,w/VIEW); if(LK.pixel){ px=pixNow(); scale=clamp(Math.ceil(px*wcss*d-.25),1,8)/px; } else { px=0; scale=wcss*Math.min(2,d); } cv.width=Math.round(w/wcss*scale); cv.height=Math.round(h/wcss*scale); vw=w/wcss; const vh=h/wcss; sky=tall?clamp((vh-H)*.4,0,SKY):clamp(vh*FLOORAT[thumbs()?'touch':'keys']-FLOOR,0,SKY); lowest=vh-sky; seenBy=thumbs(); setLook(save.look,true); }
let low=null, hudLow=null, seenBy=null;
// The browser reset the graphics chip: every canvas on it is empty now, also those kept from earlier. Painted pictures live in ordinary memory (keep in cutout.js); all that was made from them is thrown away here and drawn again.
const CHIP={n:0,at:-1e4}; function graphicsLost(){ const now=performance.now(); if(now-CHIP.at<250)return; CHIP.at=now; CHIP.n++; low=hudLow=null; tiles.length=0; for(const n in sized)delete sized[n];
  setTimeout(()=>{ if(!snapper)snapper=undefined; if(!bender)bender=undefined; low=hudLow=null; tiles.length=0; for(const n in sized)delete sized[n]; document.querySelectorAll('canvas.px').forEach(c=>c.done=0); paintPics(); },500); }
for(const e of['contextlost','contextrestored'])cv.addEventListener(e,graphicsLost);
// A dot on the chip: if it is gone when the page is seen again, everything else on the chip is gone too
const dot=document.createElement('canvas'); dot.width=dot.height=300; const setDot=()=>{ const k=dot.getContext('2d'); k.fillStyle='#fff'; k.fillRect(0,0,300,300); }, dotGone=()=>{ const n=document.createElement('canvas'); n.width=n.height=1; const k=n.getContext('2d',{willReadFrequently:true}); k.drawImage(dot,0,0,1,1); return k.getImageData(0,0,1,1).data[3]<200; }; setDot();
const lookAgain=()=>{ if(!document.hidden&&dotGone()){ graphicsLost(); setDot(); } }; for(const e of['focus','pageshow'])addEventListener(e,()=>setTimeout(lookAgain,120)); document.addEventListener('visibilitychange',()=>setTimeout(lookAgain,120));
function setLook(id,sized){ LK=pick(LOOKS,id); INK=LK.ink; if(!sized){resize();return;} if(document.fonts)document.fonts.load('20px '+LK.font).catch(()=>{}); if(g)drawTerrain(placeOf(g.sel)); }
function nextLook(id){ save.look=id||LOOKS[(LOOKS.indexOf(LK)+1)%LOOKS.length].id; store(); setLook(save.look); }
addEventListener('resize',resize); resize();
// While the buttons are drawn small, their letters wait in a queue and are written at full sharpness afterwards.
let later=null;
function text(s,x,y,size,fill,align='center'){ if(later){ later.push([[s,x,y,size,fill,align],G.getTransform(),G.globalAlpha]); return; } s+=''; size*=1.14; G.font=size+'px '+LK.font+',sans-serif'; G.textAlign=align; G.lineJoin='round'; G.lineWidth=size*.22; G.strokeStyle=INK; G.strokeText(s,x,y); G.fillStyle=fill; G.fillText(s,x,y); }
function preview(){ const w=g.w,p=g.p; if(input.aim===null||state!=='play'||p.ko>0)return; const s={x:p.x+Math.cos(p.aim)*34,y:p.y-gunH(p)+Math.sin(p.aim)*34,vx:Math.cos(p.aim)*w.speed,vy:Math.sin(p.aim)*w.speed,r:w.r}; const ps=targets(); G.fillStyle='#fff'; G.strokeStyle=INK; G.lineWidth=2; const max=w.beam?.55:w.range/w.speed,x0=s.x,y0=s.y; let n=0,on=null,D=0;
  for(let t=0;t<max;t+=DT){ const h=moveShot(s,DT,w); D=dist(s.x,s.y,x0,y0); if(h&&(!(w.beam||w.home)||s.y>FLOOR)||D>w.range)break; const hit=ps.find(q=>dist(q.x,q.y,s.x,s.y)<q.r+s.r); if(++n%5===0||hit){ G.beginPath(); G.arc(s.x,s.y,hit?11:4*(1-t/max*.5),0,TAU); G.fillStyle=hit?(hit.k==='weak'?'#ffd23f':hit.k==='armor'?'#97a5b5':'#fff'):'#fff'; G.stroke(); G.fill(); } if(hit){ on=hit; break; } } crosshair(x0,y0,p.aim,D,on); }
// Where the shot will arrive. It slides along the line instead of jumping
const CROSS={d:300}; function crosshair(x0,y0,a,d,on){ CROSS.d+=(clamp(d,60,620)-CROSS.d)*.3; const x=x0+Math.cos(a)*CROSS.d,y=y0+Math.sin(a)*CROSS.d,r=on?17:21,c=on?'#ffd23f':'#ffffff'; for(const[w,k]of[[8,INK],[3.6,c]]){ line1(oval(x,y,r),w,k); line1(()=>{ for(let i=0;i<4;i++){ const b=i*TAU/4,u=Math.cos(b),v=Math.sin(b); G.moveTo(x+u*(r-7),y+v*(r-7)); G.lineTo(x+u*(r+11),y+v*(r+11)); } },w,k); } paint1(INK,oval(x,y,5)); paint1(c,oval(x,y,3)); }
function drawBit(q){ const k=q.r*(.4+.6*q.life/q.max); if(px){ const z=Math.max(2,k*1.6); G.fillStyle=q.c; G.fillRect(q.x-z/2,q.y-z/2,z,z); } else paint1(q.c,oval(q.x,q.y,k)); }
const under=(x,y)=>{ if(g.pvp&&g.pvp.bases&&y>FLOOR)return BASES.depth; for(let q=y-6;q<FLOOR;q+=CELL)if(at1(solid,x,q))return Math.floor(q/CELL)*CELL; return FLOOR; };
// The camera keeps the hero in the middle, but with weight: running, the hero gets ahead of it; standing, it slowly catches up. It may look EDGE beyond a wall, so nobody hides under a thumb in a corner.
const EDGE=240, CAMT=.68, camBox=(lo,hi)=>{ const a=lo-EDGE,b=hi+EDGE-vw; return a<b?[a,b]:[(a+b)/2,(a+b)/2]; };
const camGo=(c,lo,hi,dt,x=g.p.x)=>{ const[a,b]=camBox(lo,hi); damp(c,clamp(x-vw/2,a,b),CAMT,dt,1600); };
const eye={x:0,v:0,g:null,t:0};
function draw(time){ const main=cx,t=time/1000,p=g.p,b=g.b; let c=cx,k=scale; if(seenBy!==thumbs())resize(); cx.setTransform(1,0,0,1,0,0); const dtc=clamp(t-eye.t,0,.05); eye.t=t;
  const bases=g.pvp&&g.pvp.bases,reset=bases&&(eye.g!==g.b0||Math.abs(p.x-(eye.lastX??p.x))>600);
  eye.lastX=p.x;
  if(g.stage)camF=stageCam(); else { if(reset||eye.g!==g.b0||state==='menu'){ eye.g=g.b0; const[a,z]=camBox(0,W); eye.x=clamp(p.x-vw/2,a,z); eye.v=0; } // upright phones see little: there the camera leans towards the enemy
    camGo(eye,0,W,dtc,vw<W*.7&&!g.pvp?p.x*.62+b.x*.38:p.x); camF=eye.x; } cam=camF; const sn=v=>px?Math.round(v/px)*px:v; cam=sn(cam);
  if(bases){
    // Leave room above for tags and below for the two thumbs. Follow a
    // change of deck more closely than the brief arc of a jump.
    // From the top deck keep the entire ring in sight below the hero.
    const vh=lowest+sky,rise=clamp((FLOOR-p.y)*.31+Math.max(0,288-p.y)*.47,0,200);
    const goal=vh*(thumbs()?.66:.72)-sky-p.y-rise;
    camY=reset?goal:camY+(goal-camY)*(1-Math.exp(-dtc*8));
  } else camY+=(clamp((250-p.y)*.5,0,110)-camY)*Math.min(1,dtc*3.2); // high up on platforms the view rises a little
  if(px){ if(!low)low=document.createElement('canvas'); const w=Math.ceil(vw/px),h=Math.ceil((lowest+sky)/px); if(low.width!==w||low.height!==h){low.width=w;low.height=h;} c=low.getContext('2d'); k=1/px; }
  G=c; c.setTransform(1,0,0,1,0,0); c.fillStyle=LK.sand; c.fillRect(0,0,c.canvas.width,c.canvas.height); const oy=sn(sky+camY);
  const kd=Math.exp(-dtc*17), sx=sn(rnd(g.shake,-g.shake)+KICK.x),sy=sn(rnd(g.shake,-g.shake)+KICK.y); KICK.x*=kd; KICK.y*=kd; const Z=closer(),z=Z?Z.z:1; if(px)c.imageSmoothingEnabled=z>1; { c.setTransform(k*z,0,0,k*z,sx*k+(Z?(Z.x-cam)*k*(1-z):0),(sy+oy)*k+(Z?Z.y*k*(1-z):0)); } if(g.stage)lookX=cam+vw/2; else lookX+=((p.x*.75+b.x*.25)-lookX)*.06; lookY+=((FLOOR-p.y)-lookY)*.08; const crossing=g.stage&&g.stage.next; if(crossing)lookX=sceneLook(cam); drawScenery(c,t,vw); c.translate(-cam,0); if(g.stage)stageBack(t);
  drawSkillSky(t); drawGround(c,cam,cam+vw); drawPropLife(t,cam,cam+vw); drawDeep(c,cam,cam+vw); if(bases){ drawSluices(t,dtc,reset); drawBases(t); } if(crossing)drawCrossing(c,t); if(px)c.imageSmoothingEnabled=false;
  const gd=(x,r,y)=>{c.fillStyle='rgba(43,27,61,.22)';c.beginPath();c.ellipse(x,y+5,r,7,0,0,TAU);c.fill()}; gd(p.x,26,under(p.x,p.y)); for(const e of g.mobs)gd(e.x,BOSS[e.id].shadow(e),g.prac?under(e.x,e.y):FLOOR); for(const f of g.foes)if(f.k==='tooth')gd(f.x,clamp(26-(FLOOR-f.y)*.02,8,24),under(f.x,Math.max(0,f.y)));
  drawScars(); drawSkillFar(t); drawLastFar(); for(const e of g.mobs)if(e.state==='tele'&&BOSS[e.id].warn)onto(e,()=>{ c.globalAlpha=.3+.25*Math.sin(t*30); c.fillStyle='#ff3030'; BOSS[e.id].warn(e,t); c.globalAlpha=1; });
  for(const e of g.mobs)if(!bases||baseVisible(p,e.v.p))onto(e,()=>{ const[jx,jy]=jarred(e); at(e.x+jx,e.y+jy,()=>holding(e)?holding(e)(()=>drawBoss(e,t)):drawBoss(e,t)); if(e.gone)return; drawMarks(t); if(e!==bossNow())drawMarkRow(e.x,e.y+BOSS[e.id].top,t); if(!BOSS[e.id].big&&e!==bossNow())drawHp(e,t); }); drawWreck(); if(g.prac)drawTurret(t);
  if(g.stage){ drawStage(t); frameArena(c); } else if(!g.pvp)drawEnds(t);
  for(const e of g.mobs)if(BOSS[e.id].over)onto(e,()=>BOSS[e.id].over(e,t)); if(!g.pvp)stunSigns(t);
  drawSkillBack(t); for(const q of g.rings)drawRing(q);
  if(g.pvp)drawOthers(t);
  drawEndDark(t); drawFighter(p,t);
  if(bases)baseHealing(t);
  if(state!=='menu'&&!g.win&&!g.outro&&!(g.stage&&(g.stage.intro||g.stage.open)))heroBar(p);
  drawShots(t);
  drawMuzzle(p,t); drawSkillFront(t); drawSparks();
  for(const q of g.bits){ c.globalAlpha=clamp(q.life/q.max*1.6,0,1); drawBit(q); } c.globalAlpha=1; // what we throw around lies under what can hurt us
  drawLast();
  if(endDark()<.5)for(const f of g.foes)at(f.x,f.y,()=>drawFoe(f,t),0,f.k==='wave'?Math.sign(f.vx):1,1);
  if(endDark()<.5)for(const e of g.mobs)if(!e.gone&&BOSS[e.id].alert)onto(e,()=>BOSS[e.id].alert(e,t));
  if(px){ const f=slowPix>90||crossing?null:getSnapper(),img=f?f(low,palNow()):low; main.imageSmoothingEnabled=false; main.setTransform(1,0,0,1,0,0); const ox=Z?(Z.x-cam+sx)*scale*(1-z):0,oz=Z?(Z.y+oy+sy)*scale*(1-z):0,n=Math.round(px*scale); main.drawImage(img,0,0,low.width*n,low.height*n); /* closer or not, a pixel stays a pixel */ c=main; G=main; c.setTransform(scale*z,0,0,scale*z,(sx-cam)*scale*z+ox,(sy+oy)*scale*z+oz); }
  if(state==='play')preview();
  if(endDark()<.5)for(const w of g.words){ const k=w.age/.9,z=Math.min(1,.5+w.age*7)*(1+Math.max(0,.12-w.age)*3); at(w.x,w.y-k*26,()=>{ G.transform(1,0,-.2,1,0,0); G.globalAlpha=k>.7?(1-k)*3.3:1; text(w.s,0,14,w.z,w.c); G.globalAlpha=1; },-.05,z); }
  if(endDark()<.5)for(const n of g.nums.slice(-14)){ const k=n.age/.8, s=(n.big?40:n.part==='weak'?27:n.part==='armor'?17:22)*(n.age<.08?1.4-n.age*5:1); c.globalAlpha=k>.6?(1-k)*2.5:1; text(Math.round(n.v),n.x,n.y-k*54,s,n.k==='core'?'#ffb52e':n.k==='help'?'#a5ec4d':n.k==='mark'?'#ff9df0':n.part==='armor'?'#c9ced8':n.part==='weak'?'#ffe04a':'#fff'); } c.globalAlpha=1;
  // One translucent fill over the finished field, below every HUD layer.
  if(bases&&g.team[0].dead&&!watching()){
    c.setTransform(1,0,0,1,0,0); c.fillStyle='rgba(102,102,102,.68)'; c.fillRect(0,0,cv.width,cv.height);
  }
  if(state!=='menu')drawHud(t); }

/* ---------- the place around the fight ---------- */
// A Challenge crossing has two independent sets of tiles. Both skies keep their single-arena parallax.
const sceneLook=x=>880+(x+vw/2-880)*.34/.62;
function drawCrossing(c,t){ const S=g.stage,join=S.join,x=cam-CHALSTEP; if(S.loading||join>cam+vw+140)return;
  const old=place,ground=tileOf,cache=tiles,look=lookX; c.save();
  try{ c.beginPath(); c.rect(join,-1000,vw+CHALSTEP,lowest+2000); c.clip(); c.translate(cam,0);
    place=S.next.place; tileOf=S.next; tiles=S.tiles||(S.tiles=[]); lookX=sceneLook(x);
    drawScenery(c,t,vw); c.translate(-x,0); drawGround(c,x,x+vw); drawPropLife(t,x,x+vw); drawDeep(c,x,x+vw);
    const e=S.waiting; if(e){ paint1('rgba(43,27,61,.22)',oval(e.x,FLOOR+5,BOSS[e.id].shadow(e),7)); onto(e,()=>at(e.x,e.y,()=>drawBoss(e,t))); }
  } finally { c.restore(); place=old; tileOf=ground; tiles=cache; lookX=look; }
  // The hero passes in front of a stone pier. Its foot covers the join in the road.
  at(join,FLOOR,()=>{
    const slab=(x,y,w,h,k)=>{ c.fillStyle=k; c.fillRect(x,y,w,h); };
    slab(-60,-1000,120,1000,'#2e2a41');
    for(let i=0;i<13;i++){ const y=-82*i; slab(-55,y-77,110,73,'#514967'); slab(-48,y-77,68,73,'#6e6680'); slab(-55,y-77,108,5,'#8c83a0'); }
    for(const y of[-510,-116,-45]){ slab(-72,y,144,36,'#342c43'); slab(-68,y+4,136,18,'#ae7652'); slab(-68,y+4,136,6,'#f1bc72'); }
    slab(-84,-27,168,28,'#332c43'); slab(-80,-23,160,14,'#766781');
    shape('#af7449',gem(0,-320,40),6); paint1('#ffe390',gem(0,-320,27)); paint1('#704857',gem(0,-320,14));
    slab(-12,0,24,lowest+400,'#272538'); slab(-8,0,16,8,'#be9063');
  }); }
// On a wide screen the foreground frames the playable width, then draws back as the camera is released.
function frameArena(c){ const S=g.stage,A=S.L.scenes[S.i],k=S.cam.frame||0,w=(vw-(A.hi-A.lo))/2-ARENA_PAD; if(w<12||!k)return;
  const margin=w*k*k*(3-2*k);
  for(const d of[-1,1]){ c.save(); c.translate(cam+(d===1?vw:0),0); c.scale(-d,1);
    const y=-1000,h=lowest+2000; c.fillStyle='#171526'; c.fillRect(-120,y,margin+120,h);
    c.fillStyle='#302a42'; c.fillRect(margin-16,y,12,h); c.fillStyle='#51445a'; c.fillRect(margin-5,y,3,h);
    for(let i=-5;i<10;i++){ const v=i*164; c.fillStyle='#211c30'; c.fillRect(margin-96,v,86,154); c.fillStyle='#393047'; c.fillRect(margin-96,v,86,6); }
    c.restore(); } }
// Under the painted quay: dark stone that sinks into black. On a phone the thumbs rest here, so nothing important is drawn.
function drawDeep(c,x0,x1){ const y0=H-4,y1=lowest-camY+20; if(y1<=y0)return; const D=deepOf(); c.fillStyle=vgrad(c,y0,y0+230,D[0],D[1],D[2]); c.fillRect(x0-40,y0,x1-x0+80,y1-y0);
  for(let j=0;j<4;j++){ const y=y0+6+j*52,h=46,w=168; if(y>y1)break; G.globalAlpha=.5-j*.13; for(let i=Math.floor((x0-60)/w);i*w<x1+60;i++){ const x=i*w+(j%2?w/2:0),r=((i*7+j*13)%5+5)%5; paint1(r===1?D[3]:r===3?D[4]:D[5],()=>G.rect(x+3,y+3,w-6,h-6)); paint1(D[6],()=>G.rect(x+3,y+3,w-6,4)); } } G.globalAlpha=1; }
// Where the arena ends: a curtain of light that shows itself when the hero comes near
function drawEnds(t){ for(const[x,d]of[[0,-1],[W,1]]){ const k=clamp(1-(Math.abs(g.p.x-x)-60)/300,0,1); alpha(.35,()=>paint1('#ffe08a',()=>G.rect(x+d*5-3,FLOOR-26,6,26))); if(k<=0)continue; for(let i=0;i<4;i++)alpha(k*(.34-.075*i),()=>paint1(i?'#c25ee2':'#ecc8ff',()=>G.rect(x+(d>0?0:-1)*(i*16+14)+(d>0?i*16:0),FLOOR-330,i?16:6,330)));
    for(let i=0;i<5;i++){ const y=FLOOR-((i*70+(still?0:t*60))%330); alpha(k*.8,()=>paint1('#ffffff',star4(x+d*4,y,7,0,.4))); } } }
// Health over the head of the hero on the field, and below it the next charged shot
// The bar floats over the highest point of the head, whatever the hero does: it rises at once and sinks slowly
function barY(p){ const v=vis(),m=G.getTransform(),y=clamp((v.top===undefined?p.y-gunH(p)-60:(v.top-m.f)/m.d)-17,p.y-255,p.y-75),now=performance.now(),d=clamp((now-(v.topAt||now))/1000,0,.1); v.topAt=now; const o=y-p.y; v.topY=v.topY===undefined?o:Math.min(o,v.topY+d*120); return p.y+v.topY; }
function heroBar(p){ if(p.ko>0)return; const m=me(),w=78,x=p.x-w/2,y=barY(p)-15,k=clamp(m.hp/m.max,0,1),c=k>.6?'#a8e04a':k>.3?'#ffc12e':'#ff5c5c'; m.lag=Math.max(k,(m.lag??k)-.012);
  paint1(INK,()=>G.rect(x-3,y-3,w+6,15)); paint1('#3a3550',()=>G.rect(x,y,w,9)); paint1('#ffffff',()=>G.rect(x,y,w*m.lag,9)); paint1(c,()=>G.rect(x,y,w*k,9)); if(m.guard>0)paint1('#dffff0',()=>G.rect(x,y,w*Math.min(1,m.guard/m.max),4)); for(let i=1;i<10;i++)paint1(INK,()=>G.rect(x+w*i/10-.8,y,1.6,9));
  const q=charge(m); if(reloading(m)){ const k=clamp(1-m.load/(m.loadAll||m.w.load),0,1); paint1(INK,()=>G.rect(x-3,y+12,w+6,8)); paint1('#4a4358',()=>G.rect(x,y+12,w,5)); paint1('#ffffff',()=>G.rect(x,y+12,w*k,5)); } else if(m.w.every||m.w.hits||countsUp(m.w)){ paint1(INK,()=>G.rect(x-3,y+12,w+6,7)); paint1('#3a2030',()=>G.rect(x,y+12,w,4)); if(q>0)paint1(loaded(m)?'#ffd23f':g.w.lite,()=>G.rect(x,y+12,w*Math.min(1,q),4)); } }
