// Drawing the fight. World and screen buttons have their own scale: the world shows more, the buttons keep their size.
const cv=$('c'), cx=cv.getContext('2d'), VIEW=1600, VIEWH=740, SKY=140, BW=2145, BH=H+SKY; let px=0, vw=1600, scale=1, cam=0, camF=0, css=1, wcss=1, sky=100, hw=1385, hh=H, lowest=H;
function resize(){ const d=Math.min(2,devicePixelRatio||1), w=innerWidth,h=innerHeight,tall=w/h<1.1; cv.width=w*d; cv.height=h*d; css=tall?Math.max(w/1000,h/1900):Math.min(h/H,w/1385); hw=w/css; hh=h/css; wcss=tall?css:Math.min(h/VIEWH,w/VIEW); if(LK.pixel){ const s0=wcss*d; px=Math.max(1,Math.round(LK.pixel*s0))/s0; } else px=0; scale=wcss*d; vw=w/wcss; const vh=h/wcss; sky=clamp((vh-H)*(tall?.4:1),0,SKY); lowest=vh-sky; setLook(save.look,true); }
let low=null, hudLow=null;
function setLook(id,sized){ LK=pick(LOOKS,id); INK=LK.ink; if(!sized){resize();return;} if(document.fonts)document.fonts.load('20px '+LK.font).catch(()=>{}); if(g)drawTerrain(g.sel.boss); }
function nextLook(id){ save.look=id||LOOKS[(LOOKS.indexOf(LK)+1)%LOOKS.length].id; store(); setLook(save.look); }
addEventListener('resize',resize); resize();
// While the buttons are drawn small, their letters wait in a queue and are written at full sharpness afterwards.
let later=null;
function text(s,x,y,size,fill,align='center'){ if(later){ later.push([[s,x,y,size,fill,align],G.getTransform(),G.globalAlpha]); return; } s+=''; size*=1.14; G.font=size+'px '+LK.font+',sans-serif'; G.textAlign=align; G.lineJoin='round'; G.lineWidth=size*.22; G.strokeStyle=INK; G.strokeText(s,x,y); G.fillStyle=fill; G.fillText(s,x,y); }
function preview(){ const w=g.w,p=g.p; if(input.aim===null||state!=='play'||p.ko>0)return; const s={x:p.x+Math.cos(p.aim)*34,y:p.y-GUNY+Math.sin(p.aim)*34,vx:Math.cos(p.aim)*w.speed,vy:Math.sin(p.aim)*w.speed,r:w.r,left:w.bounce||0}; const ps=parts(); G.fillStyle='#fff'; G.strokeStyle=INK; G.lineWidth=2; const max=w.beam?.55:w.bounce?1.6:Math.min(.6,w.life); let n=0;
  for(let t=0;t<max;t+=DT){ const h=moveShot(s,DT,w); if(h){ if(s.left<=0)break; s.left--; reflect(s,h); } const hit=ps.find(q=>dist(q.x,q.y,s.x,s.y)<q.r+s.r); if(++n%5===0||hit){ G.beginPath(); G.arc(s.x,s.y,hit?11:4*(1-t/max*.5),0,TAU); G.fillStyle=hit?(hit.k==='weak'?'#ffd23f':hit.k==='armor'?'#97a5b5':'#fff'):'#fff'; G.stroke(); G.fill(); } if(hit)break; } }
function drawBit(q){ const k=q.r*(.4+.6*q.life/q.max); if(px){ const z=Math.max(2,k*1.6); G.fillStyle=q.c; G.fillRect(q.x-z/2,q.y-z/2,z,z); } else paint1(q.c,oval(q.x,q.y,k)); }
const under=(x,y)=>{ for(let q=y-6;q<FLOOR;q+=CELL)if(at1(solid,x,q))return Math.floor(q/CELL)*CELL; return FLOOR; };
function draw(time){ const main=cx,t=time/1000,p=g.p,b=g.b; let c=cx,k=scale; cx.setTransform(1,0,0,1,0,0);
  const want=vw>=W?(W-vw)/2:clamp((p.x*.62+b.x*.38)-vw/2,Math.max(0,p.x-vw*.82),Math.min(W-vw,p.x-vw*.18)); camF+=(clamp(want,Math.min(0,W-vw),Math.max(0,W-vw))-camF)*(state==='menu'?1:.09); if(vw>=W)camF=(W-vw)/2; cam=camF; const sn=v=>px?Math.round(v/px)*px:v; cam=sn(cam);
  if(px){ if(!low)low=document.createElement('canvas'); const w=Math.ceil(vw/px),h=Math.ceil((lowest+sky)/px); if(low.width!==w||low.height!==h){low.width=w;low.height=h;} c=low.getContext('2d'); k=1/px; c.imageSmoothingEnabled=false; }
  G=c; c.setTransform(1,0,0,1,0,0); c.fillStyle=LK.sand; c.fillRect(0,0,c.canvas.width,c.canvas.height); const oy=sn(sky);
  const sx=sn(rnd(g.shake,-g.shake)),sy=sn(rnd(g.shake,-g.shake)); c.setTransform(k,0,0,k,sx*k,(sy+oy)*k); lookX+=((p.x*.75+b.x*.25)-lookX)*.06; lookY+=((FLOOR-p.y)-lookY)*.08; drawScenery(c,t,vw); c.translate(-cam,0);
  c.drawImage(terr,0,0,W,H);
  const gd=(x,r,y)=>{c.fillStyle='rgba(43,27,61,.22)';c.beginPath();c.ellipse(x,y+5,r,7,0,0,TAU);c.fill()}; gd(p.x,26,under(p.x,p.y)); gd(b.x,BOSS[b.id].shadow(b),FLOOR); for(const f of g.foes)if(f.k==='tooth')gd(f.x,clamp(26-(FLOOR-f.y)*.02,8,24),under(f.x,Math.max(0,f.y)));
  if(b.state==='tele'&&BOSS[b.id].warn){ c.globalAlpha=.3+.25*Math.sin(t*30); c.fillStyle='#ff3030'; BOSS[b.id].warn(b,t); c.globalAlpha=1; }
  at(b.x,b.y,()=>drawBoss(b,t)); drawMarks(t); const top=b.y+BOSS[b.id].top; drawMarkRow(b.x,top,t);
  if(g.c==='over'&&g.goo>.2){ shape('#1c1b26',rr(b.x-62,top+22,124,12,6),2.5); paint1('#ff9d2e',rr(b.x-60,top+24,Math.max(8,120*g.goo/10),8,4)); }
  if(BOSS[b.id].over)BOSS[b.id].over(b,t); if(b.state==='dizzy')text('Hit it now!',b.x,top-28,30,'#ffd23f');
  drawSkillBack(t); for(const q of g.rings)drawRing(q);
  if(p.ghost>0&&p.ko<=0)G.globalAlpha=.55; if(!(p.inv>0&&p.ko<=0&&(t*16|0)%2))at(p.x,p.y,()=>{ if(p.power>0){G.globalAlpha=.4;paint1('#ffd23f',oval(0,-40,50+Math.sin(t*20)*4));G.globalAlpha=1;} drawHero({...p,hero:me().id,look:Math.sin(p.aim),weapon:g.w.id,dash:p.dash>0,mood:p.ko>0?'ko':0},t); },0,1.12); G.globalAlpha=1; // see-through while nothing can hit you
  if(p.ko<=0&&state!=='menu'){ const q=charge(me()); shape('#1c1b26',rr(p.x-24,p.y+11,48,8,4),2); if(q>0)paint1(loaded(me())?'#ffd23f':g.w.lite,rr(p.x-23,p.y+12,Math.max(6,46*q),6,3)); }
  for(const s of g.shots)if(s.age>=0)drawTrail(s); const far=muzzle(g.w.id)-6; // a shot shows once it has left the barrel
  for(const s of g.shots)if(s.age>.12||s.age>=0&&dist(s.x,s.y,p.x,p.y-GUNY)>far){ const a=Math.atan2(s.vy,s.vx),fl=Math.cos(a)<0; at(s.x,s.y,()=>drawShot(s.w.id,s.ch,t+s.age,Math.min(4,s.nb),s.w.id==='world'||s.ch?s.r:0),a,s.big&&s.w.id!=='world'?1.35:1,(fl?-1:1)*(s.big&&s.w.id!=='world'?1.35:1)); }
  drawMuzzle(p,t); drawSkillFront(t); if(g.shield>0){ const y=p.y-54,r=74+Math.sin(t*9)*2; G.globalAlpha=.75; shape('rgba(200,190,255,.4)',oval(p.x,y,r),4); paint1('#fff',oval(p.x-r*.42,y-r*.5,9,5,-.6)); G.globalAlpha=1; }
  for(const f of g.foes)at(f.x,f.y,()=>drawFoe(f,t),0,f.k==='wave'?Math.sign(f.vx):1,1);
  for(const q of g.bits){ c.globalAlpha=clamp(q.life/q.max*1.6,0,1); drawBit(q); } c.globalAlpha=1;
  if(px){ const f=slowPix>90?null:getSnapper(),img=f?f(low,LK.pal):low; main.imageSmoothingEnabled=false; main.setTransform(1,0,0,1,0,0); main.drawImage(img,0,0,low.width*px*scale,low.height*px*scale); c=main; G=main; c.setTransform(scale,0,0,scale,(sx-cam)*scale,(sy+oy)*scale); }
  if(state==='play')preview();
  for(const w of g.words){ const k=w.age/.9,z=Math.min(1,.5+w.age*7)*(1+Math.max(0,.12-w.age)*3); at(w.x,w.y-k*26,()=>{ G.transform(1,0,-.2,1,0,0); G.globalAlpha=k>.7?(1-k)*3.3:1; text(w.s,0,14,w.z,w.c); G.globalAlpha=1; },-.05,z); }
  for(const n of g.nums){ const k=n.age/.8, s=(n.big?40:n.part==='weak'?27:n.part==='armor'?17:22)*(n.age<.08?1.4-n.age*5:1); c.globalAlpha=k>.6?(1-k)*2.5:1; text(Math.round(n.v),n.x,n.y-k*54,s,n.k==='core'?'#ffb52e':n.k==='help'?'#a5ec4d':n.k==='mark'?'#ff9df0':n.part==='armor'?'#c9ced8':n.part==='weak'?'#ffe04a':'#fff'); } c.globalAlpha=1;
  if(state!=='menu')drawHud(t); }
