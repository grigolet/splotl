// The partners of an Expedition (round 33, four more in round 50: their rules are in pals.js): somebody who does not fight in the team but helps from outside. Their cards join the offers. Mara, the harbour pilot, sends her flying tugboat.
// g.pal: {x, y, on: seconds the boat still shoots, cd, n: its shots, act: is there a third button, coal}. The rules of her cards are in cards.js
const PARTNERS={ mara:{name:'Mara',title:'Harbour Pilot',family:'tug',col:'#1f7f7a',
  story:"Mara has brought ships through the harbour mouth for twenty-six years. When the machines took the pier she put propellers on her tugboat and kept going, a little higher up.",
  num:{pow:.25,rate:3,time:8,cd:22,long:12,side:4,sideR:500,small:.35}},
 anselm:{name:'Anselm',title:'Lighthouse Keeper',family:'beacon',col:'#8a5f12',
  story:"Anselm has kept the great lamp burning for forty-four years and never slept through a storm. Since the tower was hit, he takes the light to where it is needed.",
  num:{r:150,every:8,fast:5,dmg:.08,vul:.06,time:8,cd:22,wide:2,burn:.6,cut:4,en:5,heal:4,cr:.08,cdmg:.25,far:500,fdmg:.6,step:.04,stepT:10,steps:4,guard:.15}},
 odile:{name:'Odile',title:'Pawnbroker',family:'pawn',col:'#6d2148',
  story:"Odile buys everything: rings, medals, promises. She has never cheated anybody, and nobody has ever left her shop with more than they brought.",
  num:{every:8,max:6,more:10,dmg:.06,cr:.008,sell:.8,r:400,cd:16,hp:15,give:2,gap:6,twice:.35,need:5,cost:3,half:.7,hdmg:.2,toss:.5,tdmg:.15,ult:.04,pay:10,pdmg:.12,payT:10,pays:10}},
 tobias:{name:'Tobias',title:'Clockmaker',family:'cogs',col:'#9a4f1e',
  story:"Tobias repaired the big clock of the town hall at nineteen and has been late for everything ever since. He says that time is only a spring that somebody has to wind.",
  num:{dmg:.05,dur:12,max:8,stop:3,cd:26,fast:4,again:.25,each:2,spring:6,more:.4,oil:.8,spare:.25,in:3,step:4,sdmg:.15,wait:10,pat:.6,last:20,ldmg:.2}},
 wren:{name:'Wren',title:'Flying Courier',family:'post',col:'#2c6fa6',
  story:"Wren has delivered letters through fog, hail and two sea battles. One parcel is still in her bag: the address on it is a house that is no longer there.",
  num:{life:8,dmg:.1,dur:6,en:6,n:4,cd:20,blow:.6,r:250,bench:6,ex:.3,exT:4,back:2.2,guard:12,marks:1,cut:1.5,tail:1,tailT:6,round:14,rdmg:.15,rT:8}} };
const PAL=()=>PARTNERS.mara.num;
const palNum=(b=g.pal)=>PARTNERS[b.id].num, palLong=b=>b.id==='mara'?b.act>1?PAL().long:PAL().time:b.id==='tobias'?PARTNERS.tobias.num.stop:PARTNERS[b.id].num.time||1;
// guest: the others, whose cards came along on the way (round 51). They fly further behind, smaller, and never bring a button
function bringPal(o,guest){ const b={id:'mara',x:g.p.x-300,y:g.p.y-420,on:0,cd:0,n:0,next:0,f:1,kick:0,guest:0,...o}; if(guest){ b.act=0; (g.guests??=[]).push(b); b.guest=g.guests.length; } else g.pal=b; return b; }
const crewOf=()=>g.pal?[g.pal,...g.guests||[]]:g.guests||[], palIn=id=>crewOf().find(b=>b.id===id);
const palReady=()=>!!g.pal&&g.pal.act&&g.pal.cd<=0&&g.pal.on<=0&&someone()&&(g.pal.id!=='odile'||g.pal.tokens>0);
function usePal(){ const b=g.pal; if(b&&b.act&&b.cd<=0&&b.on<=0&&!someone())g.msg={t:.9,s:'No enemy here'}; if(!palReady()||g.p.ko>0||g.ready>0)return; b.cd=palNum().cd; if(b.id!=='mara')usePal2(b); else { b.on=palLong(b); b.next=.35; sfx('whistle'); } hook('pal'); }
// One shot of the boat: it flies a quarter of a second
function palShot(pow,wait=0){ const b=palIn('mara'); if(!b)return; delayed(wait+.01,()=>{ if(!someone())return; const e=g.b,c=bossMid(),x=c.x,y=c.y-20; b.f=x<b.x?-1:1; b.kick=1; b.n++; if(!sim){ sfx('mob_shot'); vis().tug=[...(vis().tug||[]),{t:0,x0:b.x+b.f*46,y0:b.y-6,x,y,e}]; }
  delayed(.22,()=>{ if(e.gone)return; onto(e,()=>{ cardDamage(pow,me(),e); if(!e.gone)hook('palhit',e); const q=bossMid(); burst(q.x,q.y-20,'#ffc12e',7,320); }); }); }); }
function updatePal(dt){ for(const b of crewOf())stepPal(b,dt); }
function stepPal(b,dt){ if(b.id!=='mara')return stepPal2(b,dt); const p=g.p,far=b.on>0; b.kick=Math.max(0,b.kick-dt*6); b.cd=Math.max(0,b.cd-dt); const tx=p.x+(far?p.face*30:-p.face*(120+70*b.guest)),ty=p.y-(far?270:235+26*b.guest)+Math.sin(g.t*2+b.guest)*8; b.x+=(tx-b.x)*Math.min(1,dt*3.2); b.y+=(ty-b.y)*Math.min(1,dt*3.2); if(!far)b.f=p.face;
  if(b.on>0&&p.ko<=0){ b.on-=dt; if((b.next-=dt)<=0){ b.next+=1/PAL().rate; palShot(PAL().pow); }
    if(b.on<=0&&b.act>1&&someone())delayed(.1,()=>{ const c=bossMid(); for(const e of g.mobs.slice())if(!e.gone&&!shut(e)&&Math.abs(e.x-c.x)<PAL().sideR)onto(e,()=>{ const q=bossMid(); cardDamage(PAL().side,me(),e); burst(q.x,q.y,'#ffc12e',22,620); }); sfx('boom'); shake(9); }); } }

/* ---------- drawing ---------- */
const PALIMG={}, palImg=id=>{ let i=PALIMG[id]; if(!i&&typeof Image!=='undefined'){ i=PALIMG[id]=new Image(); i.src='img/'+(id==='mara'?'tug':'helper-'+id)+'.webp'; } return i&&i.complete&&i.naturalWidth?i:null; };
function drawPal(t){ for(const b of crewOf().reverse())drawPal1(b,t); }
function drawPal1(b,t){ if(b.id!=='mara')return drawPal2(b,t); const v=vis(),z=b.on>0?1.15:b.guest?.6:.8,TUGIMG=palImg('mara'); at(b.x-b.kick*5*b.f,b.y,()=>{ if(TUGIMG){ const w=118*z,h=w*TUGIMG.naturalHeight/TUGIMG.naturalWidth; fxGlow('#ffd98a',b.f*14*z,-14*z,26*z,26*z,.35+.2*Math.sin(t*5)); G.save(); G.scale(b.f,1); G.imageSmoothingQuality='high'; G.drawImage(TUGIMG,-w/2,-h*.6,w,h); G.restore(); } },Math.sin(t*2.3)*.05+(b.on>0?.03:0));
  if(!still&&Math.random()<.12)bit(b.x-b.f*18*z,b.y-52*z,-b.f*rnd(40,10),-rnd(60,20),'#f4efe2',rnd(8,4),.7);
  if(v.tug)v.tug=v.tug.filter(q=>{ const k=Math.min(1,q.t/.22),x=q.x0+(q.x-q.x0)*k,y=q.y0+(q.y-q.y0)*k,a=Math.atan2(q.y-q.y0,q.x-q.x0); fxDash(x,y,x-Math.cos(a)*60,y-Math.sin(a)*60,10,'#ffb133'); paint1('#fff6de',oval(x,y,6)); return k<1; }); }
function anchorFx(x,y){ sfx('slam'); shake(6); eff(.34,k=>{ const f=Math.min(1,k*2.4),Y=y-420*(1-f*f); alpha(k<.7?1:(1-k)/.3,()=>at(x,Y,()=>{ line1(()=>{G.moveTo(0,-34);G.lineTo(0,-300);},4,'#c9a36a'); for(const[w,c]of[[15,INK],[8,'#5d6b7a']]){ line1(()=>{G.moveTo(0,-34);G.lineTo(0,26);},w,c); line1(()=>{G.moveTo(-15,-20);G.lineTo(15,-20);},w,c); line1(()=>G.arc(0,-2,28,.35,Math.PI-.35),w,c); } })); }); }
function crateFx(x,y){ sfx('pickup'); const p=g.p; eff(.55,k=>{ const X=x+(p.x-x)*k*k,Y=y-60-150*Math.sin(k*Math.PI)+(p.y-50-y+60)*k; at(X,Y,()=>{ shape('#b98a4a',()=>G.rect(-14,-14,28,28),4); line1(()=>{G.moveTo(-14,-14);G.lineTo(14,14);G.moveTo(14,-14);G.lineTo(-14,14)},3,INK); },k*5); }); }

/* ---------- choosing a partner ---------- */
const palPic=(id,cls)=>{ const i=new Image(); i.alt=''; i.draggable=false; i.src='img/'+id+(cls==='palface'?'-face':'')+'.webp'; i.className=cls; return i; };
// The small sign next to the team, on the page of the Expedition
function palStrip(id,fn){ const b=el('button','palstrip',id?palPic(id,'palface'):ico('minus',28),el('span','',id?PARTNERS[id].name:'No partner')); b.id='palstrip'; b.setAttribute('aria-label','Partner: '+(id?PARTNERS[id].name:'nobody')); b.onclick=fn||(()=>partnerPage()); return b; }
// Before a chapter: the team and the partner, then Start. In a running chapter: only a look at the partner who came along
let palAt=0; function partnerPage(at,go){ state='menu'; if(at!==undefined)palAt=at; here('partner',()=>partnerPage(palAt,go)); const r=P.run&&P.run.c===palAt&&!go?P.run:null,id=r?r.pal:P.pal,C=CHAPTERS[palAt]; if(r&&!id)return allCards('expedition'); const Q=PARTNERS[id],F=FAMILIES[Q.family],L=CARDS.filter(c=>c.craft===Q.family);
  const tiles=r?'':el('div','paltiles',...Object.entries(PARTNERS).map(([k,q])=>{ const b=press(el('button','paltile',palPic(k,'palface'),el('b','',q.name)),k===id); b.id='pal-'+k; b.style.setProperty('--f',FAMCOL[q.family]); b.onclick=()=>{ P.pal=k; sfx('swap'); store(); partnerPage(palAt,go); const f=document.querySelector('.withpal .famcards'); if(f)f.scrollTop=0; }; return b; }));
  const card=el('div','palcard',palPic(id,'palbig'),el('div','palwords',el('h2','',Q.name),el('p','kind',Q.title),el('p','',Q.story)));
  const steps=el('div','ladder',el('div','ladhead',ico(Q.family,44),el('div','',el('h2','',F.name),el('span','',`${L.length} cards. Your first choice is between 3 of them`))),F.intro?el('p','palintro',...rich(F.intro)):'',el('div','rungs',...stepsOf(Q.family).map((s,i)=>el('div','rung on',el('b','',(i?'+ ':'')+s+' cards'),el('p','',...rich(F.steps[s])))))); steps.style.setProperty('--f',FAMCOL[Q.family]);
  const lock=el('p','pallock',ico('lock',20),el('span','','Team, partner, weapons and cores stay the same until the chapter ends or you reset it.'));
  const start=r?'':btn('setgo','play','Start',()=>{ startExpedition(palAt,threatPick); cardPage(); },'big');
  fill('collection',headOf('heroes',r?'Partner':`Chapter ${palAt+1}`,goBack,r?'':teamStrip(),start),el('div','famview withpal',el('div','palleft',tiles,lock,card),el('div','famcards',steps,el('div','cardlist',...L.map(c=>cardBox('div',c,'')))))); requestAnimationFrame(paintPics); }
