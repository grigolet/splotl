// Movement between and inside the pages: pages that come and go, the curtain before a fight, numbers that count up, and the painted maps with small figures on them. For the eye only; with "reduced motion" everything is there at once.
const DYN=['map','shop','story','expedition','cards','challenge','training','practice','records','way','collection']; // pages that are built anew every time: their old content may fly away
let ghost_=null; const dropGhost=()=>{ if(ghost_){ ghost_.remove(); ghost_=null; } };
// The old page fades (or the map comes closer to the place that was tapped: [x,y] in pixels) while the new one is already there
function ghost(id,to){ dropGhost(); if(still||!DYN.includes(id))return; const s=$(id); if(!s.firstChild)return; const d=el('div','ghost '+(to?'zoom':'')); d.inert=true; d.append(...s.childNodes); d.dataset.from=id; d.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id')); if(to)d.style.transformOrigin=to[0]+'px '+to[1]+'px'; document.body.append(d); ghost_=d; d.addEventListener('animationend',e=>{ if(e.target===d&&ghost_===d)dropGhost(); }); setTimeout(()=>{ if(ghost_===d)dropGhost(); },600); }
const replay=(e,c)=>{ if(still||!e)return; e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
let zoomTo=null; // where the map was tapped
function pageMoves(old,id){ if(old===id)return; if(old)ghost(old,zoomTo); zoomTo=null; if(id)replay($(id),'enter'); }
// Before a fight: two dark wings with the name of the place part in the middle. The fight already runs behind it
function curtain(title,sub){ const old=document.querySelector('.curtain'); if(old)old.remove(); if(still)return; const d=el('div','curtain',el('i'),el('i'),el('div','',el('b','',title),sub?el('span','',sub):'')); d.setAttribute('aria-hidden','true'); document.body.append(d); setTimeout(()=>d.remove(),1150); }
// A number that counts from a to b
function rollTo(e,a,b,ms=650,fmt=num){ if(still||a===b){ e.textContent=fmt(b); return; } const t0=performance.now(); e.textContent=fmt(a); const f=()=>{ const k=clamp((performance.now()-t0)/ms,0,1),q=1-(1-k)**3; e.textContent=fmt(a+(b-a)*q); if(k<1&&e.isConnected)requestAnimationFrame(f); else e.textContent=fmt(b); }; requestAnimationFrame(f); }
const later_=(ms,fn)=>still?fn():setTimeout(fn,ms);

/* ---------- painted maps ---------- */
// MAPS[name]: spots and paths in shares of the picture (0 to 1). Written from art-source/maps/spots.json
const MAPSIZE=[1600,800], mapPics={};
const mapImg=n=>loadPic(mapPics,n,'img/map-'+n+'.webp',()=>document.querySelectorAll('.mapbase').forEach(c=>{ c.done=0; paintPics(); }));
// How the picture lies in a box of W x H: it always fills it. fy: which part is kept when it is too high
const mapFit=(W,H,fx=.5,fy=.5)=>{ const s=Math.max(W/MAPSIZE[0],H/MAPSIZE[1]); return{s:s*MAPSIZE[0],h:s*MAPSIZE[1],x:(W-MAPSIZE[0]*s)*fx,y:(H-MAPSIZE[1]*s)*fy}; };
let mapNow=null; // the map on the screen: {name, figs, base, live, box}
// figs: [[u, v, size, fn(t)], ...] small figures drawn over the map, size in pixels of the screen for 100 units of the world. zero selects native map units. kids: elements with .spot=[u,v] stand on their place
function mapView(name,figs,...kids){ mapImg(name); const base=el('canvas','px photo raw mapbase'),live=el('canvas','maplive'),box=el('div','mapview',base,live,...kids); base.pic=(k,W,H)=>{ const q=mapImg(name),f=mapFit(W,H); if(!q.ok){ const y=k.createLinearGradient(0,0,0,H); y.addColorStop(0,'#33415c'); y.addColorStop(1,'#1d1a2b'); k.fillStyle=y; k.fillRect(0,0,W,H); return; } k.drawImage(q.i,f.x,f.y,f.s,f.h); }; mapNow={name,figs,base,live,box,at:0,t0:performance.now()}; requestAnimationFrame(placeSpots); return box; }
// Upright screens show a piece of the map, the rest is a swipe away
const mapWide=b=>b.clientHeight>b.clientWidth?b.clientHeight*2:b.clientWidth, mapScroll={};
function placeSpots(){ const m=mapNow; if(!m||!m.box.isConnected)return; const b=m.box,W=mapWide(b),H=b.clientHeight,f=mapFit(W,H); if(!W||!H)return; const slide=W>b.clientWidth; b.classList.toggle('slide',slide); for(const c of[m.base,m.live])c.style.width=slide?W+'px':'';
  for(const e of b.children)if(e.spot){ const[u,v,r]=e.spot; if(r){ e.style.width=2*r*f.s+'px'; e.style.height=1.75*r*f.s+'px'; }
    // Preserve the top of the hit area and allow room for the full plate below each scene.
    let lift=0;
    if(m.name==='harbour'){
      const bottom={'go-expedition':380,'go-challenge':350,'go-heroes':647,'go-shop':643,'go-training':610,'go-versus':610}[e.id];
      if(bottom){
        const extra=Math.max(0,(bottom/800-v)*f.h+e.lastElementChild.offsetHeight-e.offsetHeight/2);
        e.style.height=e.offsetHeight+extra+'px';
        lift=extra/2;
      }
    }
    const w=e.offsetWidth,h=e.offsetHeight,p=e.keep||[4,4,4,4],x=clamp(f.x+u*f.s,p[3]+w/2,W-p[1]-w/2),y=clamp(f.y+v*f.h+lift,p[0]+h/2,H-p[2]-h/2); e.style.left=x+'px'; e.style.top=y+'px'; }
  if(slide){ b.scrollLeft=mapScroll[m.name]??(f.x+(m.look??.3)*f.s-b.clientWidth/2); b.onscroll=()=>{ mapScroll[m.name]=b.scrollLeft; }; } m.at=0; m.base.done=0; paintPics(); }
addEventListener('resize',()=>requestAnimationFrame(placeSpots));
// The figures, about 25 pictures a second, in the pixels of the game
function liveMaps(now){ const m=mapNow; if(!m||!m.live.isConnected||!ART.ready||now-m.at<(still?1e9:38)&&m.at)return; m.at=now; const c=m.live,D=cv.width/innerWidth,n=menuPix(),W=Math.max(1,Math.round(c.clientWidth*D/n)),H=Math.max(1,Math.round(c.clientHeight*D/n)); if(c.width!==W||c.height!==H){ c.width=W; c.height=H; } const k=c.getContext('2d'); if(!k||!c.clientWidth)return; const o=G,f=mapFit(W,H),t=still?1:now/1000,big=Math.max(.8,W/860); G=k; k.setTransform(1,0,0,1,0,0); k.clearRect(0,0,W,H); k.imageSmoothingQuality=m.name==='harbour'?'low':'high';
  try{ for(const[u,v,z,fn,free]of m.figs){ const x=typeof u==='function'?u(t):u,y=typeof v==='function'?v(t):v; k.save(); k.translate(f.x+x*f.s,f.y+y*f.h); const S=z===0?f.s/1600:z*big/100; k.scale(S,S); if(!free){ k.fillStyle='rgba(20,14,34,.34)'; k.beginPath(); k.ellipse(0,3,34,8,0,0,TAU); k.fill(); } fn(t); k.restore(); } } finally{ while(G!==o)G=o; k.setTransform(1,0,0,1,0,0); k.globalAlpha=1; } }
// Who may stand on a map
const figHero=(id,o={})=>t=>drawHero({...restPose(id),weapon:HEROES[id].sig,...o,...o.walk?{vx:180*(o.face||1),phase:t*8}:{}},t), figFoe=(id,o={})=>{ const e=enemy(id,{x:0,y:BOSS[id].y,f:-1,hp:100,...o}); return t=>{ const y=FLOOR-BOSS[id].y; e.walk=t*3; G.translate(0,-y); onto(e,()=>drawBoss(e,t)); }; };
const figGull=(s,d)=>t=>{ const a=Math.sin((t+s)*7)*.8; line1(()=>{ G.moveTo(-20,-6*a); G.quadraticCurveTo(-9,-9,0,0); G.quadraticCurveTo(9,-9,20,-6*a); },5,'#ffffff'); };
const figGlint=(s,c='#ffffff')=>t=>{ const k=Math.max(0,Math.sin(t*1.3+s*2.4)); if(k>.05)paint1(c,star4(0,0,24*k,0,.22)); };

/* ---------- the opening of the game ---------- */
// The place first, then the person: the camera comes back over the quay, Rhea runs in, her name stands beside her. Then the first lesson begins. A tap or a key goes on at once
const SHOT={pan:2.2,run:1.5,name:2.3,end:5.4};
function openShot(){ if(still)return curtain('The Silent Quay','Introduction'); const S=g.stage; S.open={t:0}; g.lo=0; g.p.x=STARTX-560; S.cam.x=STARTX-vw/2+1500; curtain('The Silent Quay','Introduction'); const go=()=>{ if(S.open&&S.open.t>.5)S.open.t=Math.max(S.open.t,SHOT.end); }; S.open.go=go; addEventListener('pointerdown',go); addEventListener('keydown',go); }
function stepShot(dt){ const S=g.stage,o=S.open,p=g.p,k=soft01(between(o.t+=dt,.7,.7+SHOT.pan)),end=STARTX-vw/2; input.fire=input.jump=input.buddy=input.recall=input.pal=input.ult=input.down=false; S.cam.x=clamp(end+1500*(1-k),0,W); S.cam.v=0; input.x=o.t>SHOT.run&&p.x<STARTX-6?1:0;
  if(!o.card&&o.t>=SHOT.name&&o.t<SHOT.end){ o.card=el('div','namecard',faceOf('rhea',92),el('div','',el('b','','Rhea'),el('span','',HEROES.rhea.title))); document.body.append(o.card); requestAnimationFrame(paintPics); }
  if(o.t>=SHOT.end){ removeEventListener('pointerdown',o.go); removeEventListener('keydown',o.go); S.open=null; p.x=STARTX; p.vx=0; input.x=0; S.cam.x=clamp(end,0,W); g.lo=STARTX-240; g.t=0; if(o.card){ const c=o.card; c.classList.add('out'); setTimeout(()=>c.remove(),260); } } }
