// Pictures of a run that can be shared, all 1360 x 640: 60 seconds of Practice, a won Challenge with its difficulties, a finished Expedition chapter with its cards.
// The last two are kept with the best result: P.best[boss].feat and P.done[chapter].feat
// {k 'chal' or 'exp', at, t seconds, d damage, team like in P.runs, p per hero [shots, marks, skills], o [cores, weak spots, cards or pacts, heroes not in the team at the end], n [best hit, critical hits, Bursts, Double Bursts, ultimates, switches, hits taken, enemies beaten], chal: id, pts, picks, s [seconds per scene]; exp: c, th Threat, tries, cards}
const cardWords=r=>`${r.k==='chal'?`${CHALLENGES.find(c=>c.id===r.id).name}, ${r.pts} points in ${mmss(r.t)}. `:r.k?`Chapter ${r.c+1} complete with ${r.cards.length} cards. `:''}${num(r.d)} damage${r.k?'':` in ${r.t} seconds`}. `+r.team.map(([h,w,cs])=>`${HEROES[h].name} with ${weapon(w).name}${cs.length?', '+cs.map((q,i)=>(i?2:4)+' '+setOf(q).name).join(' and '):''}`).join('; ');
async function shareRun(c,name){ c.redraw(); const b=await new Promise(ok=>c.toBlob(ok,'image/png')), f=new File([b],name,{type:'image/png'}); try{ if(navigator.canShare&&navigator.canShare({files:[f]})&&touch.on)return await navigator.share({files:[f],title:'Afterburst'}); }catch(e){ if(e.name==='AbortError')return; } const a=el('a'); a.href=URL.createObjectURL(b); a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),4000); const q=$('runshare'); if(q)q.lastChild.textContent='Saved'; }
const CARDW=1360, CARDH=640, cardPics={};
function runCard(r,paint=paintRun,more=()=>true){ const c=el('canvas','runcard'); c.width=CARDW; c.height=CARDH; c.setAttribute('role','img'); c.setAttribute('aria-label',cardWords(r)); let n=0; const redraw=c.redraw=()=>{ const o=G,l=later; later=null; G=c.getContext('2d'); try{ G.setTransform(1,0,0,1,0,0); G.globalAlpha=1; G.clearRect(0,0,CARDW,CARDH); G.imageSmoothingEnabled=true; G.imageSmoothingQuality='high'; paint(r); } finally{ G=o; later=l; } };
  const wait=()=>{ if(c.isConnected||n<3)redraw(); const all=r.team.every(q=>{ const L=liveOf(lookId(q[0])); return L.ok||L.bad; })&&coreFrame().ok&&loadPic(cardPics,'logo','img/logo.webp').ok&&more()&&ART.ready; if(!all&&n++<80)setTimeout(wait,200); }; wait(); if(document.fonts)document.fonts.ready.then(redraw); return c; }
function paintRun(r){ const W=CARDW,H=CARDH,x=G, box=(a,b,w,h,c)=>{ x.fillStyle=c; x.beginPath(); x.roundRect(a,b,w,h,8); x.fill(); }, sum=Math.max(1,r.p.flat().reduce((a,b)=>a+b,0)+r.o[0]+r.o[1]);
  let y=x.createLinearGradient(0,0,W,H); y.addColorStop(0,'#2b2f6b'); y.addColorStop(.55,'#1d1d48'); y.addColorStop(1,'#141230'); x.fillStyle=y; x.fillRect(0,0,W,H);
  x.save(); x.beginPath(); x.rect(0,0,820,H); x.clip(); for(let i=0;i<18;i++){ const a=i*TAU/18; y=x.createRadialGradient(410,330,30,410,330,620); y.addColorStop(0,'rgba(255,205,95,.20)'); y.addColorStop(1,'rgba(255,190,80,0)'); paint1(y,()=>{ x.moveTo(410,330); x.lineTo(410+Math.cos(a-.09)*700,330+Math.sin(a-.09)*700); x.lineTo(410+Math.cos(a+.09)*700,330+Math.sin(a+.09)*700); x.closePath(); }); } x.restore();
  const n=r.team.length,cw=780/3,x0=24+(3-n)*cw/2;
  r.team.forEach(([id,gun,cs,myth,enh],i)=>{ const K=HEROES[id],X=x0+i*cw,m=X+cw/2, L=liveOf(lookId(id)),own=r.p[i].reduce((a,b)=>a+b,0),w=weapon(gun);
    y=x.createLinearGradient(0,20,0,H-20); y.addColorStop(0,K.col+'00'); y.addColorStop(.55,K.col+'88'); y.addColorStop(1,K.col+'44'); x.fillStyle=y; x.beginPath(); x.roundRect(X+5,20,cw-10,H-40,10); x.fill();
    if(L.ok){ const h=356,ww=h*720/FIG[1]; x.fillStyle='rgba(8,5,20,.45)'; x.beginPath(); x.ellipse(m,384,82,11,0,0,TAU); x.fill(); x.drawImage(L.i,0,FIG[0],720,FIG[1],m-ww*.48,388-h,ww,h); }
    x.fillStyle='rgba(12,9,28,.78)'; x.beginPath(); x.roundRect(X+5,392,cw-10,H-412,10); x.fill(); text(K.name,X+20,426,32,'#fff','left'); if(enh)text('+'+enh,X+cw-20,426,24,'#8ff0a4','right');
    at(X+70,466,()=>weaponArt(gun,1/9.2),0,.74); text(w.name,X+134,462,20,'#ffe9a8','left'); if(myth)text('Mythic',X+134,482,16,'#ff9ad0','left');
    if(cs.length)cs.forEach((c,j)=>{ const a=X+14+j*(cw-28)/2; at(a+27,524,()=>drawCoreSet(c,56)); text((j?2:4)+'x',a+58,520,18,'#ffc12e','left'); text(setOf(c).name,a+58,538,setOf(c).name.length>7?13.5:15.5,'#fff','left'); }); else text('No cores',X+20,528,18,'#c3bcd6','left');
    const share=own/sum; box(X+18,560,cw-36,14,'#15131f'); let a=X+20; r.p[i].forEach((v,k)=>{ const u=(cw-40)*v/sum; if(u>=1){ x.fillStyle=['#ffc12e','#4fe0e8','#ff7ab0'][k]; x.fillRect(a,562,u,10); a+=u; } }); text(Math.round(share*100)+'%',X+20,602,25,'#fff','left'); text(num(own),X+cw-20,602,21,'#ffe9a8','right'); });
  // The right side: the number, the course of the fight, the counts
  const R=832,RW=W-R-28; const lg=cardPics.logo; if(lg&&lg.ok){ const h=74,ww=h*lg.i.naturalWidth/lg.i.naturalHeight; x.drawImage(lg.i,W-26-ww,16,ww,h); } text(r.b!=='dummy'?foeCalled(r.b):r.tu?'Training target and turret':'Training target',R,48,25,'#ffc12e','left'); text(r.fell?`Team down after ${r.t} seconds`:'60 seconds',R,76,20,'#c3bcd6','left');
  text(num(r.d),R,152,66,'#fff','left'); text(num(dps(r))+' damage per second',R,184,24,'#ffe9a8','left');
  const mx=Math.max(1,...r.l),bw=RW/20; box(R-6,200,RW+12,142,'rgba(12,9,28,.6)'); r.l.forEach((v,i)=>{ const h=Math.max(2,112*v/mx); x.fillStyle=v===mx?'#ffe9a8':'#ffc12e'; x.fillRect(R+i*bw+2,320-h,bw-4,h); }); for(const s of[0,20,40,60])text(s+' s',R+RW*s/60,338,13.5,'#c3bcd6',s===0?'left':s===60?'right':'center');
  [['#ffc12e','Shots',0],['#4fe0e8','Marks',1],['#ff7ab0','Skills',2]].forEach(([c,s,k],i)=>{ const a=R+i*RW/5; x.fillStyle=c; x.fillRect(a,356,14,14); text(`${s} ${Math.round(r.p.reduce((m,q)=>m+q[k],0)/sum*100)}%`,a+20,369,16,'#fff','left'); }); text(`Cores ${Math.round(r.o[0]/sum*100)}%`,R+RW*.62,369,16,'#fff','left'); text(`Weak spots ${Math.round(r.o[1]/sum*100)}%`,R+RW,369,16,'#fff','right');
  const q=r.n; [['Best hit',q.top],['Critical hits',q.cr],['Bursts',q.bu],['Double Bursts',q.db],['Skills',q.sk],['Ultimates',q.ul],['Swaps',q.sw],['Hits taken',q.hit]].forEach(([s,v],i)=>{ const a=R+(i%4)*RW/4,b=388+(i/4|0)*92; box(a,b,RW/4-8,82,'rgba(12,9,28,.6)'); text(num(v||0),a+RW/8-4,b+42,27,'#fff'); text(s,a+RW/8-4,b+68,15,'#ffe9a8'); });
  text(`${runDay(r)}, ${runTime(r)}`,R,608,17,'#c3bcd6','left'); text('afterburst.cloud',W-28,608,20,'#ffc12e','right');
  for(const[d,w,c]of[[5,10,INK],[7,5,'#e0a93a'],[11,2,'#fff0b8']]){ x.strokeStyle=c; x.lineWidth=w; x.strokeRect(d,d,W-2*d,H-2*d); } }

/* ---------- counting over several fights ---------- */
const COUNTS=['top','crits','bursts','doubles','ults','swaps','hits','kills'];
// One stage or scene: damage by source, damage, counts. Of a stage that is played again only the won try stays
const tallyOf=()=>({s:Object.fromEntries(Object.entries(g.src).filter(q=>q[1]>=1).map(([k,v])=>[k,Math.round(v)])),d:Math.round(g.score),n:COUNTS.map(k=>Math.round(g[k]||0))});
const gearNow=()=>g.team.map((m,i)=>[m.id,m.w.key||m.w.id,[...m.cs],g.sel.team[i][3]?1:0,m.enh||0]);
function featOf(L,more){ const s={},n=COUNTS.map(()=>0); let d=0; for(const q of L.filter(Boolean)){ d+=q.d; for(const k in q.s)s[k]=(s[k]||0)+q.s[k]; q.n.forEach((v,i)=>n[i]=i?n[i]+v:Math.max(n[i],v)); }
  const team=gearNow(),ids=team.map(q=>q[0]),of=(k,id)=>s[k+':'+id]||0; let rest=0; for(const k in s){ const id=k.split(':')[1]; if(id&&!ids.includes(id))rest+=s[k]; }
  return{...more,at:Math.round(Date.now()/1e3),t:Math.round(more.t),d,team,p:ids.map(id=>[of('w',id),of('m',id),of('h',id)]),o:[s.core||0,s.spot||0,s.run||0,rest],n}; }

/* ---------- the picture of a Challenge or a chapter ---------- */
const featPlace=r=>r.k==='chal'?CHALLENGES.find(c=>c.id===r.id).place:PLACEOF[r.c], featBoss=r=>r.k==='chal'?CHALLENGES.find(c=>c.id===r.id).boss:CHAPTERS[r.c].boss, PLACEOF=['quay','causeway','foundry','ramparts','flood','citadel'];
const featArt=r=>[loadPic(cardPics,'place-'+featPlace(r),`img/place-${featPlace(r)}.webp`),loadPic(cardPics,'boss-'+featBoss(r),`img/boss-${featBoss(r)}.webp`),...r.k==='exp'?[...new Set(r.cards)].map(id=>loadPic(cardPics,'card-'+id,`img/card-${id}.webp`)):[]];
const featCard=r=>runCard(r,paintFeat,()=>featArt(r).every(q=>q.ok||q.bad));
// Fill a box with a picture, cut to its shape
const cover=(q,a,b,w,h,y=.5)=>{ if(!q.ok)return; const W=q.i.naturalWidth,H=q.i.naturalHeight,s=Math.max(w/W,h/H); G.drawImage(q.i,(W-w/s)/2,(H-h/s)*y,w/s,h/s,a,b,w,h); };
const wide=(s,z)=>{ G.font=z*1.14+'px '+LK.font+',sans-serif'; return G.measureText(s).width; }; // text() draws 1.14 times the size
const fitText=(s,x,y,z,w,c,al)=>{ const k=wide(s,z); text(s,x,y,k>w?z*w/k:z,c,al); };
function paintFeat(r){ const W=CARDW,H=CARDH,x=G, box=(a,b,w,h,c,q=8)=>{ x.fillStyle=c; x.beginPath(); x.roundRect(a,b,w,h,q); x.fill(); }, [place,boss]=featArt(r), sum=Math.max(1,r.p.flat().reduce((a,b)=>a+b,0)+r.o.reduce((a,b)=>a+b,0));
  let y=x.createLinearGradient(0,0,W,H); y.addColorStop(0,'#2b2f6b'); y.addColorStop(1,'#141230'); x.fillStyle=y; x.fillRect(0,0,W,H); cover(place,0,0,W,H);
  y=x.createLinearGradient(0,0,W,0); y.addColorStop(0,'rgba(24,22,64,.35)'); y.addColorStop(.42,'rgba(20,18,52,.80)'); y.addColorStop(1,'rgba(20,18,52,.86)'); x.fillStyle=y; x.fillRect(0,0,W,H);
  // The team
  const n=r.team.length,cw=192,x0=20+(3-n)*cw/2;
  r.team.forEach(([id,gun,cs,myth,enh],i)=>{ const K=HEROES[id],X=x0+i*cw,m=X+cw/2,L=liveOf(lookId(id)),own=r.p[i].reduce((a,b)=>a+b,0),share=own/sum;
    y=x.createLinearGradient(0,20,0,H-20); y.addColorStop(0,K.col+'22'); y.addColorStop(.5,K.col+'bb'); y.addColorStop(1,K.col+'55'); x.fillStyle=y; x.beginPath(); x.roundRect(X+4,20,cw-8,H-40,10); x.fill();
    if(L.ok){ const h=318,ww=h*720/FIG[1]; x.save(); x.beginPath(); x.rect(X-14,14,cw+28,330); x.clip(); x.fillStyle='rgba(8,5,20,.45)'; x.beginPath(); x.ellipse(m,336,66,9,0,0,TAU); x.fill(); x.drawImage(L.i,0,FIG[0],720,FIG[1],m-ww*.48,340-h,ww,h); x.restore(); }
    box(X+4,344,cw-8,H-364,'rgba(12,9,28,.84)',10); text(K.name,X+16,374,27,'#fff','left'); if(enh)text('+'+enh,X+cw-16,374,21,'#8ff0a4','right');
    at(X+54,404,()=>weaponArt(gun,1/11),0,.66); fitText(weapon(gun).name,X+cw-16,406,17,82,'#ffe9a8','right'); if(myth)text('Mythic',X+cw-16,424,14.5,'#ff9ad0','right');
    cs.forEach((c,j)=>{ const b=458+j*48; at(X+37,b,()=>drawCoreSet(c,46)); text((j?2:4)+'x',X+68,b+6,18,'#ffc12e','left'); fitText(setOf(c).name,X+94,b+6,17,82,'#fff','left'); }); if(!cs.length)text('No cores',X+16,470,17,'#c3bcd6','left');
    box(X+14,546,cw-28,13,'#15131f'); let a=X+16; r.p[i].forEach((v,k)=>{ const u=(cw-32)*v/sum; if(u>=1){ x.fillStyle=['#ffc12e','#4fe0e8','#ff7ab0'][k]; x.fillRect(a,548,u,9); a+=u; } }); text(Math.round(share*100)+'%',X+16,592,24,'#fff','left'); text(num(own),X+cw-16,592,18,'#ffe9a8','right'); });
  // The head: the boss, the name, the result
  const R=616,RW=W-R-28,E=R+RW, chal=r.k==='chal'; x.save(); x.beginPath(); x.arc(R+66,92,60,0,TAU); x.fillStyle='#23232a'; x.fill(); x.clip(); cover(boss,R+6,32,120,120); x.restore(); for(const[w,c]of[[9,INK],[5,'#e0a93a']]){ x.strokeStyle=c; x.lineWidth=w; x.beginPath(); x.arc(R+66,92,62,0,TAU); x.stroke(); }
  const lg=cardPics.logo; if(lg&&lg.ok){ const h=70,ww=h*lg.i.naturalWidth/lg.i.naturalHeight; x.drawImage(lg.i,W-26-ww,18,ww,h); }
  const T=R+148; if(chal){ fitText(CHALLENGES.find(c=>c.id===r.id).name,T,50,26,290,'#ffc12e','left'); text(r.pts+(r.pts===1?' point':' points'),T,112,58,'#fff','left'); text(`Challenge won in ${mmss(r.t)}`,T,146,22,'#ffe9a8','left'); }
  else { text(`Expedition, chapter ${r.c+1}`,T,50,24,'#ffc12e','left'); fitText(CHAPTERS[r.c].name,T,108,54,E-T,'#fff','left'); text([`Complete in ${mmss(r.t)}`,r.tries===1?'1 retry':`${r.tries} retries`,...r.th?[`Threat ${r.th}`]:[]].join('  ·  '),T,146,22,'#ffe9a8','left'); }
  (chal?paintPicks:paintDeck)(r,R,168,RW,306,box);
  // The counts, and where the damage came from
  [['Damage',r.d],['Best hit',r.n[0]],['Critical hits',r.n[1]],['Bursts',r.n[2]],['Double Bursts',r.n[3]],['Ultimates',r.n[4]],['Beaten',r.n[7]],['Hits taken',r.n[6]]].forEach(([s,v],i)=>{ const w=RW/8,a=R+i*w; box(a,488,w-6,62,'rgba(12,9,28,.72)'); fitText(num(v),a+w/2-3,518,22,w-16,'#fff'); fitText(s,a+w/2-3,539,13.5,w-14,'#ffe9a8'); });
  const by=[['#ffc12e','Shots',r.p.reduce((a,q)=>a+q[0],0)],['#4fe0e8','Marks',r.p.reduce((a,q)=>a+q[1],0)],['#ff7ab0','Skills',r.p.reduce((a,q)=>a+q[2],0)],['','Cores',r.o[0]],['','Weak spots',r.o[1]],['',chal?'Pacts':'Cards',r.o[2]],['','Other heroes',r.o[3]]].filter(q=>q[2]/sum>=.005); let a=R; for(const[c,s,v]of by){ if(c){ x.fillStyle=c; x.fillRect(a,564,13,13); a+=19; } const w=`${s} ${Math.round(v/sum*100)}%`; text(w,a,576,16,'#fff','left'); a+=wide(w,16)+16; }
  text(`${runDay(r)}, ${runTime(r)}`,R,608,17,'#c3bcd6','left'); text('afterburst.cloud',E,608,20,'#ffc12e','right');
  for(const[d,w,c]of[[5,10,INK],[7,5,'#e0a93a'],[11,2,'#fff0b8']]){ x.strokeStyle=c; x.lineWidth=w; x.strokeRect(d,d,W-2*d,H-2*d); } }
const signAt=(n,x,y,z)=>at(x,y,()=>icon(ICONS['m_'+n]?'m_'+n:n,z));
// The deck: every card in the order it was taken, then how many of each family
function paintDeck(r,X,Y,W,H,box){ const n=r.cards.length,cols=n<=10?5:7,rows=Math.max(1,Math.ceil(n/cols)),gap=8,fh=36,w=(W-gap*(cols-1))/cols,h=Math.min(w*.92,(H-fh-8-gap*(rows-1))/rows),x=G,name=cols<6?19:15.5,strip=name+9;
  r.cards.forEach((id,i)=>{ const c=cardOf(id),a=X+i%cols*(w+gap),b=Y+(i/cols|0)*(h+gap),q=cardPics['card-'+id],z=cols<6?30:23; if(!c)return; box(a,b,w,h,INK,7); box(a+2,b+2,w-4,h-4,FAMCOL[c.craft],6); x.save(); x.beginPath(); x.rect(a+5,b+5,w-10,h-10-strip); x.clip(); if(q)cover(q,a+5,b+5,w-10,h-10-strip,.3); x.restore(); box(a+5,b+h-5-strip,w-10,strip,'#1b1838',3); fitText(c.name,a+w/2,b+h-5-strip/2+name*.36,name,w-16,'#fff');
    [c.craft,c.move].forEach((k,j)=>{ const u=j?a+w-6-z/2:a+6+z/2,v=b+6+z/2; x.fillStyle='rgba(15,12,34,.82)'; x.beginPath(); x.arc(u,v,z/2+1,0,TAU); x.fill(); signAt(k,u,v,z*.86); }); });
  const L=Object.entries(cardCount(r.cards)).filter(q=>q[1]).sort((a,b)=>b[1]-a[1]),fw=Math.min(76,W/Math.max(1,L.length)); L.forEach(([k,v],i)=>{ const a=X+i*fw,b=Y+H-fh; box(a,b,fw-6,fh-4,'rgba(12,9,28,.72)',6); signAt(k,a+18,b+16,25); text(v+'',a+fw-16,b+23,20,'#ffc12e'); }); }
// The chosen difficulties, then the time of every scene
function paintPicks(r,X,Y,W,H,box){ const L=HURDLES.filter(h=>r.picks[h.id]),n=L.length,big=n<=6,cols=n<=4?2:big?3:n<=20?4:5,rows=Math.max(1,Math.ceil(n/cols)),gap=8,fh=50,x=G,w=(W-gap*(cols-1))/cols,h=Math.min(big?116:78,(H-fh-10-gap*(rows-1))/rows),z=Math.min(50,h-8),lines=(s,z_,mw)=>{ const out=['']; for(const u of s.split(' ')){ const k=out.length-1,v=out[k]?out[k]+' '+u:u; if(out[k]&&wide(v,z_)>mw)out.push(u); else out[k]=v; } return out; };
  if(!n){ box(X,Y,W,78,'rgba(12,9,28,.72)'); text('No difficulty chosen',X+W/2,Y+47,22,'#c3bcd6'); }
  L.forEach((q,i)=>{ const a=X+i%cols*(w+gap),b=Y+(i/cols|0)*(h+gap),v=r.picks[q.id],mark=typeof v==='string',m=big?b+33:b+h/2,tx=a+z+16,tw=w-z-24,pt=hurdleCost(q,v),two=h>=44; box(a,b,w,h,q.twist?'rgba(120,28,48,.88)':'rgba(38,42,110,.88)'); x.strokeStyle=q.twist?'#ff8f7a':'#e0a93a'; x.lineWidth=2; x.beginPath(); x.roundRect(a+1,b+1,w-2,h-2,8); x.stroke(); x.fillStyle='#15131f'; x.beginPath(); x.arc(a+8+z/2,m,z/2,0,TAU); x.fill(); signAt(mark?v:q.icon,a+8+z/2,m,z*.8);
    fitText(q.name,tx,two?m-3:m+6,cols<4?21:17.5,tw,'#fff','left'); if(two)fitText([...q.steps.length>1&&!mark?[`Level ${v}`]:[],`${pt} point${pt===1?'':'s'}`].join(', '),tx,m+18,cols<4?17:14.5,tw,'#ffc12e','left'); if(big){ const e=n<=4?17:14; lines(q.text(v).replace(/[[\]]/g,''),e,w-24).slice(0,3).forEach((u,j)=>text(u,a+12,b+(n<=4?82:76)+j*(e+1.5),e,'#d9d4ee','left')); }; });
  const s=r.s||[],k=s.length||1,mx=Math.max(1,...s); s.forEach((v,i)=>{ const sw=W/k,a=X+i*sw,b=Y+H-fh; box(a,b,sw-6,fh-4,'rgba(12,9,28,.72)',6); box(a+10,b+34,(sw-26)*v/mx,6,i===3?'#ff7a5c':'#ffc12e',3); text(i===3?'Boss':`Scene ${i+1}`,a+10,b+25,17,'#ffe9a8','left'); text(v.toFixed(1)+' s',a+sw-16,b+25,19,'#fff','right'); }); }

/* ---------- its page ---------- */
// then: what comes after it (the rewards). Without it the arrow leads back
function featPage(r,then){ state='menu'; here('feat',()=>featPage(r,then)); const c=featCard(r),chal=r.k==='chal',go=()=>{ while(PAGES.length&&PAGES[PAGES.length-1].key==='feat')PAGES.pop(); then(); };
  fill('records',el('header','',btn('backbtn','back','',then?go:goBack,'plainback'),el('span','runrank',ico(chal?'challenge':'expedition',34),el('b','',chal?'Challenge won!':'Chapter complete!')),el('span','gap'),btn('runshare','deck','Share',()=>shareRun(c,`afterburst-${chal?r.id+'-'+r.pts:'chapter-'+(r.c+1)}.png`)),then?btn('featgo','play','Continue',go,'big'):''),el('div','runbox',c)); requestAnimationFrame(paintPics); }
