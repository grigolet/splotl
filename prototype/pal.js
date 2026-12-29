// The partner of an Expedition (round 33): somebody who does not fight in the team but helps from outside. Their cards join the offers. Mara, the harbour pilot, sends her flying tugboat.
// g.pal: {x, y, on: seconds the boat still shoots, cd, n: its shots, act: is there a third button, coal}. The rules of her cards are in cards.js
const PARTNERS={ mara:{name:'Mara',title:'Harbour Pilot',family:'tug',col:'#1f7f7a',
  story:"Mara has brought ships through the harbour mouth for twenty-six years. When the machines took the pier she put propellers on her tugboat and kept going, a little higher up.",
  num:{pow:.25,rate:3,time:8,cd:22,long:12,side:4,sideR:500,small:.35}} };
const PAL=()=>PARTNERS.mara.num;
function bringPal(o){ g.pal={x:g.p.x-300,y:g.p.y-420,on:0,cd:0,n:0,next:0,f:1,kick:0,...o}; }
const palReady=()=>!!g.pal&&g.pal.act&&g.pal.cd<=0&&g.pal.on<=0&&someone();
function usePal(){ const b=g.pal; if(b&&b.act&&b.cd<=0&&b.on<=0&&!someone())g.msg={t:.9,s:'No enemy here'}; if(!palReady()||g.p.ko>0||g.ready>0)return; b.on=b.act>1?PAL().long:PAL().time; b.cd=PAL().cd; b.next=.35; sfx('whistle'); hook('pal'); }
// One shot of the boat: it flies a quarter of a second
function palShot(pow,wait=0){ const b=g.pal; if(!b)return; delayed(wait+.01,()=>{ if(!someone())return; const e=g.b,c=bossMid(),x=c.x,y=c.y-20; b.f=x<b.x?-1:1; b.kick=1; b.n++; if(!sim){ sfx('mob_shot'); vis().tug=[...(vis().tug||[]),{t:0,x0:b.x+b.f*46,y0:b.y-6,x,y,e}]; }
  delayed(.22,()=>{ if(e.gone)return; onto(e,()=>{ cardDamage(pow,me(),e); if(!e.gone)hook('palhit',e); const q=bossMid(); burst(q.x,q.y-20,'#ffc12e',7,320); }); }); }); }
function updatePal(dt){ const b=g.pal; if(!b)return; const p=g.p,far=b.on>0; b.kick=Math.max(0,b.kick-dt*6); b.cd=Math.max(0,b.cd-dt); const tx=p.x+(far?p.face*30:-p.face*120),ty=p.y-(far?270:235)+Math.sin(g.t*2)*8; b.x+=(tx-b.x)*Math.min(1,dt*3.2); b.y+=(ty-b.y)*Math.min(1,dt*3.2); if(!far)b.f=p.face;
  if(b.on>0&&p.ko<=0){ b.on-=dt; if((b.next-=dt)<=0){ b.next+=1/PAL().rate; palShot(PAL().pow); }
    if(b.on<=0&&b.act>1&&someone())delayed(.1,()=>{ const c=bossMid(); for(const e of g.mobs.slice())if(!e.gone&&!shut(e)&&Math.abs(e.x-c.x)<PAL().sideR)onto(e,()=>{ const q=bossMid(); cardDamage(PAL().side,me(),e); burst(q.x,q.y,'#ffc12e',22,620); }); sfx('boom'); shake(9); }); } }

/* ---------- drawing ---------- */
const TUGIMG=typeof Image==='undefined'?{}:new Image(); TUGIMG.src='img/tug.webp';
function drawPal(t){ const b=g.pal; if(!b)return; const v=vis(),z=b.on>0?1.15:.8; at(b.x-b.kick*5*b.f,b.y,()=>{ if(TUGIMG.complete&&TUGIMG.naturalWidth){ const w=118*z,h=w*TUGIMG.naturalHeight/TUGIMG.naturalWidth; fxGlow('#ffd98a',b.f*14*z,-14*z,26*z,26*z,.35+.2*Math.sin(t*5)); G.save(); G.scale(b.f,1); G.imageSmoothingQuality='high'; G.drawImage(TUGIMG,-w/2,-h*.6,w,h); G.restore(); } },Math.sin(t*2.3)*.05+(b.on>0?.03:0));
  if(!still&&Math.random()<.12)bit(b.x-b.f*18*z,b.y-52*z,-b.f*rnd(40,10),-rnd(60,20),'#f4efe2',rnd(8,4),.7);
  if(v.tug)v.tug=v.tug.filter(q=>{ const k=Math.min(1,q.t/.22),x=q.x0+(q.x-q.x0)*k,y=q.y0+(q.y-q.y0)*k,a=Math.atan2(q.y-q.y0,q.x-q.x0); fxDash(x,y,x-Math.cos(a)*60,y-Math.sin(a)*60,10,'#ffb133'); paint1('#fff6de',oval(x,y,6)); return k<1; }); }
function anchorFx(x,y){ sfx('slam'); shake(6); eff(.34,k=>{ const f=Math.min(1,k*2.4),Y=y-420*(1-f*f); alpha(k<.7?1:(1-k)/.3,()=>at(x,Y,()=>{ line1(()=>{G.moveTo(0,-34);G.lineTo(0,-300);},4,'#c9a36a'); for(const[w,c]of[[15,INK],[8,'#5d6b7a']]){ line1(()=>{G.moveTo(0,-34);G.lineTo(0,26);},w,c); line1(()=>{G.moveTo(-15,-20);G.lineTo(15,-20);},w,c); line1(()=>G.arc(0,-2,28,.35,Math.PI-.35),w,c); } })); }); }
function crateFx(x,y){ sfx('pickup'); const p=g.p; eff(.55,k=>{ const X=x+(p.x-x)*k*k,Y=y-60-150*Math.sin(k*Math.PI)+(p.y-50-y+60)*k; at(X,Y,()=>{ shape('#b98a4a',()=>G.rect(-14,-14,28,28),4); line1(()=>{G.moveTo(-14,-14);G.lineTo(14,14);G.moveTo(14,-14);G.lineTo(-14,14)},3,INK); },k*5); }); }

/* ---------- choosing a partner ---------- */
const palPic=(id,cls)=>{ const i=new Image(); i.alt=''; i.draggable=false; i.src='img/'+id+(cls==='palface'?'-face':'')+'.webp'; i.className=cls; return i; };
// The small sign next to the team, on the page of the Expedition
function palStrip(id){ const b=el('button','palstrip',id?palPic(id,'palface'):ico('plus',28),el('span','',id?PARTNERS[id].name:'Partner')); b.id='palstrip'; b.setAttribute('aria-label','Partner: '+(id?PARTNERS[id].name:'nobody')); b.onclick=()=>partnerPage(); return b; }
function partnerPage(){ state='menu'; here('partner',()=>partnerPage()); const id='mara',Q=PARTNERS[id],F=FAMILIES[Q.family],on=P.pal===id,r=P.run, L=CARDS.filter(c=>c.craft===Q.family);
  const card=el('div','palcard',palPic(id,'palbig'),el('div','palwords',el('h2','',Q.name),el('p','kind',Q.title),el('p','',Q.story)));
  const steps=el('div','ladder',el('div','ladhead',ico(Q.family,44),el('div','',el('h2','',F.name),el('span','',`${L.length} cards. One of them is in every offer`))),el('div','rungs',...stepsOf(Q.family).map((s,i)=>el('div','rung on',el('b','',(i?'+ ':'')+s+' cards'),el('p','',...rich(F.steps[s])))))); steps.style.setProperty('--f',FAMCOL[Q.family]);
  const go=btn('palpick',on?'check':'play',on?'Comes along':'Take along',()=>{ P.pal=on?'':id; sfx('swap'); store(); partnerPage(); },'big'), late=r?el('p','kind',r.pal?`${PARTNERS[r.pal].name} stays until this chapter ends. A change counts from the next one.`:'This chapter began without a partner. A change counts from the next one.'):'';
  press(go,on); fill('collection',headOf('tug','Partner',goBack,go),el('div','famview withpal',el('div','palleft',card,late),el('div','famcards',steps,el('div','cardlist',...L.map(c=>cardBox('div',c,'')))))); requestAnimationFrame(paintPics); }
