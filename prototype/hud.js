// Buttons, bars and portraits over the fight.
// Buttons, bars and the ultimate card use the same pixel size as the world
let hudBad=0; // how often a phone had no memory for the small picture of the buttons: then they are drawn directly
function drawHud(t){ if(state==='done'||g.stage&&g.stage.open)return; const u=css*scale/wcss, main=cx; G=main; main.setTransform(u,0,0,u,0,0); if(!px||hudBad>3){ hud(t); drawCut(t); drawEndWord(t); return; } const n=Math.round(px*scale); if(!hudLow)hudLow=document.createElement('canvas'); const w=Math.ceil(cv.width/n),h=Math.ceil(cv.height/n); if(hudLow.width!==w||hudLow.height!==h){hudLow.width=w;hudLow.height=h;} const c=hudLow.getContext('2d'); if(!c||c.isContextLost&&c.isContextLost()){ hudBad++; hudLow=null; hud(t); drawCut(t); drawEndWord(t); return; } c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,w,h); c.setTransform(u/n,0,0,u/n,0,0); G=c; later=[]; hud(t); const L=later; later=null; G=main; main.setTransform(1,0,0,1,0,0); main.imageSmoothingEnabled=false; main.drawImage(hudLow,0,0,w*n,h*n);
  for(const[a,m,o]of L){ main.setTransform(m.a*n,m.b*n,m.c*n,m.d*n,m.e*n,m.f*n); main.globalAlpha=o; text(...a); } main.globalAlpha=1; main.setTransform(u,0,0,u,0,0); main.imageSmoothingEnabled=true; main.imageSmoothingQuality='high'; drawCut(t); drawEndWord(t); } // the banner is never pixelated
let btns=[];
const keySize=(s,z)=>s.length>3?z*.68:s.length>1?z*.82:z; // long names of keys are written smaller
function hud(t){ if(g.outro&&!g.pvp&&endDark()>.05)return; const p=g.p,cur=me(),sa=26; spots=[]; if(g.pvp)duelHud(t); else if(g.stage)stageHud(t); else { if(g.timed)text(Math.max(0,Math.ceil(DUR-g.t)),hw/2,42,42,g.t>50?'#ff8a7a':'#ffc12e'); if(g.prac)pracHud(); else bossBar(t); }
  if(g.msg&&!g.outro)text(g.msg.s,hw/2,g.cut?296:176,Math.min(46,hw*.6/g.msg.s.length*2),'#fff'); countDown(t); if(winNow())return;
  const ox=g.b.x-cam; if(g.b.id!=='none'&&!(g.pvp&&g.pvp.bases)&&(ox<-50||ox>vw+50)){ const e=ox<0?-1:1; at(e<0?34:hw-34,300,()=>shape('#ff5c5c',poly(-14,-20,20,0,-14,20),4),0,e*(1+Math.sin(t*8)*.12),1); }
  const eyes=state!=='edit'&&watching(); if(eyes)btns=[]; // someone who watches sees the same signs, without keys: on a phone at the right, because sound and pause are at the left
  const fx=eyes&&touch.on?hw-242:sa+36,up=eyes?72:0;
  if(eyes||!touch.on&&state!=='edit'){ if(g.team.length>1)g.team.forEach((m,i)=>{ faceBtn({x:fx+i*92,y:56,r:36},i,t,eyes?'':keyTag('h'+i)); callBtn({x:fx+i*92,y:134,r:24},i,t,eyes?'':keyTag('v'+i)); }); const A=[{x:sa+38,y:hh-60-up,r:38},{x:sa+130,y:hh-60-up,r:38},{x:sa+228,y:hh-66-up,r:46}],P=g.lesson&&g.lesson.pulse; if(!locked('fire'))fireBtn(A[2],t); if(!locked('buddy'))abilityBtn(A[0],0,t,eyes?'':keyTag('skill')); if(!locked('ult'))abilityBtn(A[1],1,t,eyes?'':keyTag('ult')); if(g.pal&&g.pal.act)palBtn({x:sa+324,y:hh-60-up,r:38},t,eyes?'':keyTag('pal')); if(P){ const q=P==='buddy'?A[0]:P==='ult'?A[1]:P[0]==='h'&&g.team[P[1]]?{x:sa+36+P[1]*92,y:56,r:36}:null; if(q)drawPulse(q,t); } fxBar(t); drawInfo(); return; } fxBar(t);
  if(!touch.on&&state!=='edit')return; btns=layout(); if(g.lesson&&state!=='edit')btns=btns.filter(q=>!locked(q.k));
  for(const q of btns){ q.dn=touch[q.k]!=null; G.globalAlpha=BA=q.o; if(q.k==='buddy'||q.k==='ult')abilityBtn(q,q.k==='ult',t); else if(q.k==='pal')palBtn(q,t); else if(q.k[0]==='h')faceBtn(q,+q.k[1],t); else if(q.k[0]==='v')callBtn(q,+q.k[1],t); else if(q.k==='fire')fireBtn(q,t); else { G.globalAlpha=BA*(q.dn?1:.6); disc(q.x,q.y,q.r*(q.dn?.93:1),'#2b2f4a',METAL_); at(q.x,q.y,()=>icon(q.k,q.r*1.45)); } G.globalAlpha=BA=1; if(g.lesson&&g.lesson.pulse===q.k)drawPulse(q,t); if(state==='edit'&&edit.k===q.k)line1(oval(q.x,q.y,q.r+9),5,'#ffd23f'); }
  const aimed_=touch.fire!=null&&input.aim!==null&&btns.find(q=>q.k==='fire'); if(aimed_){ const q=aimed_; shape('#fff',oval(q.x+Math.cos(input.aim)*q.r*.76,q.y+Math.sin(input.aim)*q.r*.76,16),4); }
  const h=stickHome(), s=touch.stick||{ox:h.x,oy:h.y,x:h.x,y:h.y}; G.globalAlpha=.6*h.o; paint1('rgba(255,255,255,.35)',oval(s.ox,s.oy,h.r)); line1(oval(s.ox,s.oy,h.r),4,INK); const dx=s.x-s.ox,dy=s.y-s.oy,m=Math.min(1,h.r*.75/Math.max(1,Math.hypot(dx,dy))); paint1('#fff',oval(s.ox+dx*m,s.oy+dy*m,h.r*.46)); G.globalAlpha=1; if(g.lesson&&g.lesson.pulse==='stick')drawPulse(h,t); if(state==='edit'&&edit.k==='stick')line1(oval(h.x,h.y,h.r+9),5,'#ffd23f'); drawInfo(); }
/* Button layout: offsets are measured from the bottom corners, so they survive a change of screen size. */
// Everything the thumbs need lies below the ground line (29% of the height). The faces stand in a column at the right edge, over the sky. pal: the partner of an Expedition, only there with 4 of their cards.
const CTL={fire:[96,94,70,'Fire'],jump:[84,226,46,'Jump'],buddy:[218,62,46,''],ult:[322,66,49,''],pal:[224,172,40,'Partner'],h0:[56,540,30,''],h1:[56,464,30,''],h2:[56,388,30,''],stick:[150,102,82,'']};
const BTNS=['fire','jump','buddy','ult','pal','h0','h1','h2','v0','v1','v2'];
const ctl=k=>{ const d=CTL[k],c=save.ctl[k]||{}; return{x:c.x??d[0],y:c.y??d[1],r:d[2]*(c.s||1),s:d[3],o:c.o??1}; };
let BA=1; // how solid the button is that is being drawn: the player's own choice, 1 is as designed
const baseY=()=>hh>H+150?H+(hh-H)*.5+90:H;
function layout(){ const team=state==='edit'||g.team.length>1; return BTNS.filter(k=>k[0]==='h'?team&&(state==='edit'||!!g.team[k[1]]):k[0]==='v'?state!=='edit'&&team&&!!g.team[k[1]]&&+k[1]!==g.a&&!g.team[k[1]].dead:k==='pal'?state==='edit'||!!(g.pal&&g.pal.act):true).map(k=>{ let c; if(k[0]==='v'){ c=ctl('h'+k[1]); const right=c.x<hw/2; c={x:c.x+(right?1:-1)*(c.r*1.95+4),y:c.y,r:c.r*.8,s:'',o:c.o}; } else c=ctl(k); return{k,x:clamp(hw-c.x,c.r,hw-c.r),y:clamp(baseY()-c.y,c.r,hh-c.r),r:c.r,s:c.s,o:c.o}; }); }
function stickHome(){ const c=ctl('stick'); return{x:clamp(c.x,c.r,hw-c.r),y:clamp(baseY()-c.y,c.r,hh-c.r),r:c.r,o:c.o}; }
const edit={k:'jump',id:null};
// From the options with a hero to look at; from the pause over the fight as it stands (online it goes on)
function openEdit(back){ edit.back=back===1; if(edit.back)release(); state='edit'; $('options').hidden=$('paused').hidden=true; $('editbar').hidden=false; edit.k='jump'; if(!edit.back)newGame(loadout()); showSize(); }
function closeEdit(){ if(!edit.back)return options(); $('editbar').hidden=true; state='play'; pause(); }
function showSize(){ $('size').value=(save.ctl[edit.k]||{}).s||1; $('solid').value=1-((save.ctl[edit.k]||{}).o??1); $('which').textContent={fire:'Fire',jump:'Jump',buddy:'Skill',ult:'Ultimate',pal:'Partner',h0:nameAt(0),h1:nameAt(1),h2:nameAt(2),stick:'Move'}[edit.k]; }
const nameAt=i=>save.team[i]?HEROES[save.team[i]].name:'Hero '+(i+1);
function setCtl(o){ save.ctl[edit.k]={...save.ctl[edit.k],...o}; store(); }
const faceIcon=(id,z=64)=>icon(id,z);

/* ---------- on-screen buttons for team, skill and ultimate ---------- */
const big=(s,x,y,z,c)=>text(s,x,y+z*.35,z,c);
const cut8=(x,y,r,k=.42)=>()=>{ const q=r*k; G.moveTo(x-r+q,y-r);G.lineTo(x+r-q,y-r);G.lineTo(x+r,y-r+q);G.lineTo(x+r,y+r-q);G.lineTo(x+r-q,y+r);G.lineTo(x-r+q,y+r);G.lineTo(x-r,y+r-q);G.lineTo(x-r,y-r+q);G.closePath(); };
// Round button for actions, eight-cornered frame for heroes: ink outside, a metal rim, a darker lower half
function disc(x,y,r,fill,rim){ paint1(INK,oval(x,y,r+2)); paint1(rim,oval(x,y,r-2)); paint1(fill,oval(x,y,r-6)); }
const METAL_='#d9a441';
// The plate behind words over the fight: dark, with a thin brass frame and a rivet in each corner, like the frames of the menus
function plate(x,y,w,h){ const k=G.globalAlpha,q=Math.min(12,h/3),way=d=>()=>{G.moveTo(x+q,y+d);G.lineTo(x+w-q,y+d);G.lineTo(x+w-d,y+q);G.lineTo(x+w-d,y+h-q);G.lineTo(x+w-q,y+h-d);G.lineTo(x+q,y+h-d);G.lineTo(x+d,y+h-q);G.lineTo(x+d,y+q);G.closePath()}; G.globalAlpha=k*.68; paint1('#161936',way(0)); G.globalAlpha=k*.9; line1(way(2),5,INK); line1(way(2),2.4,METAL_); if(h>=40&&w>=70)for(const X of[x+9,x+w-9])for(const Y of[y+9,y+h-9])paint1('#f0c669',oval(X,Y,2.3)); G.globalAlpha=k; }
// Not usable: the button turns see-through and the seconds are written on it at full strength.
function abilityBtn(q,ult,t,label){ const m=me(),cd=HEROES[m.id].cd,two=!ult&&second(m),off=ult?m.en<ENERGY:!skillReady(m),k=ult?m.en/ENERGY:1-m.cd/cd,r=q.r*(q.dn?.93:1); G.globalAlpha=BA*(off?.34:1); disc(q.x,q.y,r,mix(HEROES[m.id].col,'#15131f',ult?.45:.62),ult&&!off?'#ffd23f':METAL_); at(q.x,q.y,()=>(ult?ULTART:SKILLART)[m.id](r*1.5)); G.globalAlpha=BA*1;
  if(off){ line1(()=>G.arc(q.x,q.y,q.r-4,-Math.PI/2,-Math.PI/2+TAU*k),7,ult?'#ffd23f':'#ffffff'); big(ult?Math.floor(k*100)+'%':Math.ceil(m.cd)+'',q.x,q.y,q.r*(ult?.66:.95),'#fff'); }
  else if(ult){ const z=q.r+8+Math.sin(t*7)*3; line1(oval(q.x,q.y,z),4,'#fff2a8'); for(let i=0;i<3;i++){ const a=t*2.4+i*TAU/3; shape('#fff',star4(q.x+Math.cos(a)*z,q.y+Math.sin(a)*z,10,a,.3),2); } }
  if(!ult&&m.id==='vesna'){ const H=hawkers(); H.forEach((h,i)=>{ const X=q.x+(i?1:-1)*q.r*.46,Y=q.y-q.r*1.02,k3=h.st==='hold'?h.t/N.hawk.dur:h.st==='free'?1:0; at(X,Y,()=>{ paint1(INK,oval(0,0,13)); paint1(h.st==='hold'?'#ffc12e':h.st==='free'?'#eaf8ff':'#4a4358',oval(0,0,9.5)); if(h.st==='hold')line1(()=>G.arc(0,0,13,-Math.PI/2,-Math.PI/2+TAU*clamp(k3,0,1)),4,'#fff'); }); }); } // one dot for each falcon: white free, golden holding, dark on its way back
  if(two&&m.id!=='vesna'){ const cr=m.id==='casimir',k2=cr?g.credit/(g.mx.credit||1):g.glass/(g.mx.glass||1),c=cr&&g.owe>0?'#ff7a4a':'#ffd23f'; line1(()=>G.arc(q.x,q.y,q.r+4,-Math.PI/2,-Math.PI/2+TAU*clamp(k2,0,1)),9,INK); line1(()=>G.arc(q.x,q.y,q.r+4,-Math.PI/2,-Math.PI/2+TAU*clamp(k2,0,1)),5,c); if(cr&&g.owe>0)big(Math.ceil(g.owe)+'',q.x,q.y+q.r*.62,q.r*.5,'#ffd9b0'); } // a second press ends it
  if(!ult&&m.id==='lumi'&&encoreOf()){ const X=q.x-q.r*.74,Y=q.y-q.r*.74,z=q.r*.42; paint1(INK,oval(X,Y,z+3)); paint1('#7c3cd0',oval(X,Y,z)); at(X,Y,()=>icon('s_'+encoreOf(),z*1.9)); } // the skill her shadow would repeat
  if(!ult&&m.id==='ilvara'&&!off)pointCount(q,t);
  if(label)text(label,q.x+q.r*.8,q.y+q.r*.98,keySize(label,22),'#fff'); }
// Sia: one small point for each on her crown. When all are thrown an arrow turns: the next press calls them back
function pointCount(q,t){ const n=crownAll(),left=crownLeft(),r=q.r+3; if(!left&&pointsOut().length){ const a=t*3,R=q.r*.8; for(const[w,c]of[[11,INK],[5.5,'#ffd98a']])line1(()=>{ for(const d of[0,Math.PI]){ G.moveTo(q.x+Math.cos(a+d)*R,q.y+Math.sin(a+d)*R); G.arc(q.x,q.y,R,a+d,a+d+2.1); } },w,c); for(const d of[0,Math.PI])at(q.x+Math.cos(a+d+2.1)*R,q.y+Math.sin(a+d+2.1)*R,()=>shape('#ffd98a',poly(-9,-3,9,-3,0,12),3),a+d+2.1); }
  for(let i=0;i<n;i++){ const a=-Math.PI/2+(i-(n-1)/2)*.36; at(q.x+Math.cos(a)*r,q.y+Math.sin(a)*r,()=>shape(i<left?'#ffd23f':'#4a4358',poly(-5,-5,0,-13,5,-5,0,6),3),a+Math.PI/2); } }
// The partner: the seconds until they come again; while the tugboat shoots a green ring runs out
function palBtn(q,t,label){ const b=g.pal||{cd:0,on:0,act:1},off=b.cd>0&&b.on<=0,r=q.r*(q.dn?.93:1); G.globalAlpha=BA*(off?.34:1); const id=b.id||(P.run&&P.run.pal)||P.pal||'mara',im=palImg(id); disc(q.x,q.y,r,PARTNERS[id].col,METAL_); if(im){ const w=r*1.75*Math.min(1,im.naturalWidth/im.naturalHeight),h=w*im.naturalHeight/im.naturalWidth; G.drawImage(im,q.x-w/2,q.y-h/2,w,h); } G.globalAlpha=BA;
  if(b.on>0)line1(()=>G.arc(q.x,q.y,q.r-2,-Math.PI/2,-Math.PI/2+TAU*Math.min(1,b.on/palLong({id,...b}))),7,'#8ff0a4'); else if(off){ line1(()=>G.arc(q.x,q.y,q.r-4,-Math.PI/2,-Math.PI/2+TAU*(1-b.cd/PARTNERS[id].num.cd)),7,'#ffffff'); big(Math.ceil(b.cd)+'',q.x,q.y,q.r*.95,'#fff'); }
  if(id==='odile'&&b.tokens&&!off)big(b.tokens+'',q.x+q.r*.62,q.y-q.r*.62,q.r*.7,'#ffd23f');
  if(label)text(label,q.x+q.r*.8,q.y+q.r*.98,keySize(label,22),'#fff'); }
// A weapon that never runs out (free: the pistol of the introduction) shows a lying eight
function endless(x,y,r){ for(const[w,c]of[[r*1.15,INK],[r*.5,'#fff']])line1(()=>{ G.moveTo(x,y); G.bezierCurveTo(x+r*1.1,y-r*1.7,x+r*2.7,y-r*1.1,x+r*2.7,y); G.bezierCurveTo(x+r*2.7,y+r*1.1,x+r*1.1,y+r*1.7,x,y); G.bezierCurveTo(x-r*1.1,y-r*1.7,x-r*2.7,y-r*1.1,x-r*2.7,y); G.bezierCurveTo(x-r*2.7,y+r*1.1,x-r*1.1,y+r*1.7,x,y); },w,c); }
// The fire button shows the weapon in hand. The ring is the magazine, the number the shots that are left; while reloading it fills up again.
function fireBtn(q,t){ const m=me(),w=m.w,L=reloading(m),k=L?clamp(1-m.load/(m.loadAll||w.load),0,1):m.ammo/magOf(m),low=!L&&k<=.25,b=ARMS[lookOf(w)].art[0],r=q.r*(q.dn?.94:1); G.globalAlpha=BA*(q.dn?1:.86); disc(q.x,q.y,r,L?'#2b2838':mix(w.col,'#15131f',.66),METAL_); G.globalAlpha=BA*(L?.45:1); at(q.x,q.y,()=>weaponArt(lookOf(w),Math.min(r*1.62/(b[2]-b[0]),r*1.1/(b[3]-b[1]))));
  G.globalAlpha=BA; line1(oval(q.x,q.y,r-3),7,'#4a4358'); if(k>0)line1(()=>G.arc(q.x,q.y,r-3,-Math.PI/2,-Math.PI/2+TAU*Math.min(1,k)),7,L?'#ffffff':low&&!still&&Math.sin(t*14)<0?'#ffffff':low?'#ff5c5c':'#ffc12e'); if(w.free)endless(q.x,q.y+r*.58,r*.15); else big(L?m.load.toFixed(1):m.ammo+'',q.x,q.y+r*(L?0:.58),r*(L?.62:.4),L?'#fff':low?'#ff8a7a':'#fff'); G.globalAlpha=1; }
// A portrait with its own health bar. The hero on the field is greyed out, bright portraits can be called in, fallen heroes get a cross.
function faceBtn(q,i,t,label){ const m=g.team[i],on=i===g.a&&!m.dead,K=HEROES[m.id],wait=!on&&!m.dead&&(g.swapT>0||g.p.ko>0),r=q.r*(on?.84:q.dn?.95:1); G.globalAlpha=BA*(m.dead?.55:on?.68:wait?.7:1); paint1(INK,cut8(q.x,q.y,r+3)); paint1(on||m.dead?'#6d6878':m.en>=ENERGY?'#ffd23f':METAL_,cut8(q.x,q.y,r)); G.save(); G.beginPath(); cut8(q.x,q.y,r-5)(); G.clip(); paint1(on||m.dead?'#8a8694':mix(K.col,'#ffffff',.18),()=>G.rect(q.x-r,q.y-r,r*2,r*2)); at(q.x,q.y+r*.06,()=>faceIcon(m.id,r*2.02)); if(on||m.dead){ G.globalAlpha=BA*(m.dead?.62:.55); paint1(m.dead?'#4a4654':'#6d6878',()=>G.rect(q.x-r,q.y-r,r*2,r*2)); }
  else if(wait||!skillReady(m)){ G.globalAlpha=BA*.5; paint1('#15131f',()=>G.rect(q.x-r,q.y-r,r*2,r*2*(wait?g.p.ko>0?1:Math.min(1,g.swapT/SWAP):m.cd/K.cd))); } G.restore(); G.globalAlpha=BA*1;
  const mv=g.vis&&g.vis.mend; if(!m.dead&&(m===mendGlow()||mv&&mv.i===i)){ const z=mv&&mv.i===i?9*(1-mv.t/MENDT):0; for(const[w,c]of[[9,INK],[5,mv&&mv.i===i?'#ffffff':'#7fe0b0']])line1(cut8(q.x,q.y,r+6+z+(still?0:Math.sin(t*6)*1.6)),w,c); } // who will be healed, or just was
  if(m.dead){ const z=r*.5; for(const[w,c]of[[13,INK],[7,'#ff5c5c']])line1(()=>{G.moveTo(q.x-z,q.y-z);G.lineTo(q.x+z,q.y+z);G.moveTo(q.x+z,q.y-z);G.lineTo(q.x-z,q.y+z)},w,c); }
  else if(m.en>=ENERGY)shape('#ffd23f',star4(q.x+r*.82,q.y-r*.8,15+Math.sin(t*7)*2,t,.36),2.6);
  hpBar(q.x-r,q.y+r*.84,r*2,15,m); if(label)text(label,q.x-r*.78,q.y-r*.42,keySize(label,23),'#fff'); }
// Health in notches of 10
function hpBar(x,y,w,h,m){ const k=m.hp/m.max,n=Math.round(m.max/10); paint1(INK,()=>G.rect(x-3,y-3,w+6,h+6)); paint1('#3a3550',()=>G.rect(x,y,w,h)); if(k>0){ const c=k>.6?'#7ed321':k>.3?'#ffc12e':'#ff5c5c'; paint1(c,()=>G.rect(x,y,w*k,h)); G.globalAlpha*=.35; paint1('#ffffff',()=>G.rect(x,y,w*k,h*.36)); G.globalAlpha/=.35; } if(m.guard>0)paint1('#dffff0',()=>G.rect(x,y,w*Math.min(1,m.guard/m.max),h*.42)); if(w/n>9)for(let i=1;i<n;i++)paint1(INK,()=>G.rect(x+w*i/n-1,y,2,h)); }
// The portrait Mend would heal right now: only while Tali fights and her skill is ready
const mendGlow=()=>me().id==='tali'&&me().cd<=0&&g.p.ko<=0?mendFor():null;
/* ---------- the ultimate of a waiting hero: one tap brings her in and starts it ---------- */
function callBtn(q,i,t,label){ const m=g.team[i]; if(m.dead||i===g.a)return; const on=m.en>=ENERGY,r=q.r*(q.dn?.92:1); G.globalAlpha=BA*(on?1:.42); disc(q.x,q.y,r,on?mix(HEROES[m.id].col,'#15131f',.35):'#2b2838',on?'#ffd23f':'#8d86a0'); at(q.x,q.y,()=>ULTART[m.id](r*1.5)); G.globalAlpha=BA*1;
  if(!on)line1(()=>G.arc(q.x,q.y,r-2,-Math.PI/2,-Math.PI/2+TAU*m.en/ENERGY),4.5,'#ffd23f'); else { line1(oval(q.x,q.y,r+5+(still?0:Math.sin(t*7)*2)),3.4,'#fff2a8'); if(label)text(label,q.x+r*.9,q.y+r,keySize(label,20),'#fff'); } }

/* ---------- the boss: ten layers of health, one over the other ---------- */
// A 60 second boss cannot die: its ten layers together are the damage of the gold medal. Whoever gets through them starts again on golden layers.
const LAYERC=['#e8333c','#f0662e','#f5a02e','#e8c832','#9fd142','#3fbf7a','#2fb6c9','#3f86e8','#7a5cf0','#c04cf0'];
const barOf=b=>b.hp!==null?b.max:pick(BOSSES,b.id).bar*foeTimes(b.id,'hp',g), bossLeft=b=>b.hp!==null?b.hp:barOf(b)-g.score;
const bossNow=()=>g.pvp?null:g.stage?g.mobs.find(e=>BOSS[e.id].big&&e.hp!==null&&!e.gone)||null:g.b.id==='none'?null:g.b;
// Narrow, close to the top edge. Its marks stand in a row below it, not on the boss (view.js leaves them out there).
function bossBar(t){ const b=bossNow(); if(!b)return; const all=barOf(b),left=bossLeft(b),lay=all/10,w=Math.min(420,hw*.3),h=11,x=hw/2-w/2,y=g.stage?80:58; spots.push({x:x-70,y:y-16,w:w+110,h:h+24,kind:'foe',id:b.id}); b.lag=b.lag===undefined||b.lag<left?left:b.lag; if(b.lag-left>lay*2.5)b.lag=left+lay*2.5; b.hold=b.seenLeft===left?(b.hold||0)+1:0; b.seenLeft=left; b.lag=Math.max(left,b.lag-(b.lag-left)*(b.hold>14?.12:.018)-lay*.0012);
  const gold=left<=0, pos=v=>{ const q=((v%lay)+lay)%lay; return q/lay; }, n=gold?Math.floor(-left/lay)+1:Math.ceil(left/lay), k=left>0&&pos(left)===0?1:pos(left), c=gold?(n%2?'#ffd23f':'#ff9d2e'):LAYERC[Math.min(9,n-1)], under=gold?(n%2?'#ff9d2e':'#ffd23f'):n>1?LAYERC[n-2]:'#2b2234';
  paint1(INK,()=>G.rect(x-3,y-3,w+6,h+6)); paint1(under,()=>G.rect(x,y,w,h)); G.globalAlpha*=.38; paint1('#1c1420',()=>G.rect(x,y,w,h)); G.globalAlpha/=.38;
  const lagN=gold?0:Math.ceil(b.lag/lay), z=lagN>n?1:Math.max(k,pos(b.lag)||k); paint1('#fff7e9',()=>G.rect(x+w*k,y,w*Math.max(0,z-k),h)); paint1(c,()=>G.rect(x,y,w*k,h)); G.globalAlpha*=.32; paint1('#ffffff',()=>G.rect(x,y,w*k,h*.34)); G.globalAlpha/=.32; paint1('#ffffff',()=>G.rect(x+w*k-2,y,3,h));
  text(gold?'+'+n:'x'+n,x+w+10,y+h,21,gold?'#ffd23f':'#fff','left'); text(g.stage?bossName(b):Math.round(g.score).toLocaleString('en'),x-10,y+h,19,'#fff','right');
  const S=.78,M=Object.keys(b.mk).filter(q=>b.mk[q]),my=y+h+30; at(hw/2,my,()=>onto(b,()=>drawMarkRow(0,0,t)),0,S); M.forEach((q,i)=>{ const X=hw/2+(i-(M.length-1)/2)*84*S; spots.push({x:X-34,y:my-22,w:68,h:40,kind:'mark',id:q}); }); }

/* ---------- a tap on a square or a mark says what it is ---------- */
let spots=[], info=null; // spots: where they were drawn in this picture. info: what is explained at the moment
const ATTR={atk:'ATK',dmg:'DMG',cr:'Crit Rate',cd:'Crit DMG',pen:'DEF Pen',rof:'Fire Rate',close:'Close DMG',long:'Long DMG',vul:'Vulnerable'}, LOST={xpen:'PEN RES',xcr:'CRIT RES',xcd:'CRIT DMG RES'};
const FXMORE={ moon:()=>g.shield>0?'Shield: blocks 1 hit.':'', night:()=>g.sleep>0?'Enemies asleep.':'', credit:()=>g.owe>0?`Debt: ${Math.ceil(g.owe)} HP.`:g.wrote>0?'Debt paid.':'', reign:()=>g.sword?`Giant point: ${pc(N.decree.tick)} of ATK per second.`:'', blaze:()=>g.noon?`Sun: ${pc(N.noon.tick)} of ATK per second.`:'', haven:()=>`${pc(N.haven.cut)} less damage taken. Kept: ${Math.round(g.kept||0)} points.` };
// [title, who it is for and how much]
const foeWords=id=>{ const E=foeLine(id); return[`DEF ${E.def}`,...[['PEN RES',E.rpen],['CRIT RES',E.rcr],['CRIT DMG RES',E.rcd]].filter(q=>q[1]).map(([n,v])=>n+' '+pc(v)),...STUNNERS[id]?[`STUN ${STUN.hero} s (${STUNNAMES[id]})`]:[]]; }; // what is zero is left out
function explain(kind,id){ if(kind==='foe')return[(BOSSES.find(o=>o.id===id)||BOSS[id]).name,foeWords(id).join(', ')+'.']; if(kind==='mark'){ const m=bossNow()&&bossNow().mk[id],M=MARKS[id]; return m?[M.name+(M.max>1?` ${m.n} of ${M.max}`:''),M.simple]:null; }
  if(!(g[id]>0))return null; const E=EFF[id],n=E.stack?g.st[id]||1:1, add=id==='focus'?(me().id==='rhea'?N.first:weapon('day').pas[1]):E.add, who=E.by?HEROES[E.by]:null, name=id==='pride'&&g.prideall?'Crown cards':who?(E.icon[0]==='u'?who.ult:who.skill)[0]+', '+who.name:E.gun?weapon(E.gun).pas[0]+', '+weapon(E.gun).name:setOf(E.core).name+' cores';
  const all=E.talent&&knows(E.by,E.talent[0])?Object.entries(E.talent[1]).reduce((o,[k,v])=>({...o,[k]:(o[k]||0)+v}),{...add}):add, L=[...Object.entries(all).filter(([k])=>ATTR[k]).map(([k,v])=>`${ATTR[k]} +${pc(v*n)}`),...Object.entries(all).filter(([k])=>LOST[k]).map(([k,v])=>`${LOST[k]} -${pc(v)}`),...E.note?[E.note]:[]].join(', ');
  return[name,`${add.vul||add.xcr||add.xcd||add.xpen?'Enemies':E.self&&!(id==='pride'&&g.prideall)?who.name:E.by||E.core&&!E.own&&!E.now?'Team':HEROES[me().id].name}: ${L}. ${FXMORE[id]?FXMORE[id]():''}`.trim()]; }
function tapInfo(x,y){ const q=spots.find(q=>x>q.x&&x<q.x+q.w&&y>q.y&&y<q.y+q.h); if(!q)return false; info=info&&info.id===q.id?null:{...q,end:performance.now()+4500}; sfx('swap'); return true; }
const wrap=(s,n)=>{ const L=['']; for(const w of s.split(' ')){ if((L[L.length-1]+' '+w).trim().length>n)L.push(''); L[L.length-1]=(L[L.length-1]+' '+w).trim(); } return L; };
function drawInfo(){ if(!info)return; const e=performance.now()<info.end&&explain(info.kind,info.id); if(!e){ info=null; return; } const L=wrap(e[1],46),w=Math.max(e[0].length*11.5,...L.map(s=>s.length*9.6))+34,h=36+L.length*22, x=clamp(info.x+info.w/2-w/2,10,hw-w-10), y=info.kind!=='fx'?info.y+info.h+6:info.y-h-4;
  paint1(INK,()=>G.rect(x-3,y-3,w+6,h+6)); paint1('#262338',()=>G.rect(x,y,w,h)); text(e[0],x+17,y+27,23,'#ffe9a8','left'); L.forEach((s,i)=>text(s,x+17,y+50+i*22,19,'#fff','left')); }

/* ---------- everything that is active, in a row at the bottom ---------- */
// Everything comes from EFF in data.js. The row keeps the order in which the effects began; a renewed effect keeps its place.
// dim: does nothing at the moment (its hero is away). rim: a second, shorter part of the same effect
const FXRIM={ moon:()=>[g.shield,N.veil.shield], night:()=>[g.sleep,N.night.sleep], reign:()=>g.sword?[.5+N.decree.ticks-g.sword.t,.5+N.decree.ticks]:0, blaze:()=>g.noon?[N.noon.at+N.noon.ticks-g.noon.t,N.noon.at+N.noon.ticks]:0 };
const FXOF=()=>Object.entries(EFF).filter(([k])=>g[k]>0).map(([id,E])=>{ const r=FXRIM[id]&&FXRIM[id](); return{id,icon:E.icon,col:E.by?HEROES[E.by].col:E.gun?weapon(E.gun).col:'#ffc12e',t:g[id],max:g.mx[id]||E.max,n:E.stack?g.st[id]||1:1,dim:!!(E.self&&E.by!==me().id&&!(id==='pride'&&g.prideall)||E.if&&!E.if(me())),rim:r&&r[0]>0?r[0]/r[1]:0}; });
function fxNow(){ const L=g.fxlist=FXOF(), O=g.fxorder||(g.fxorder=[]); for(const q of L)if(!O.includes(q.id))O.push(q.id); g.fxorder=O.filter(id=>L.some(q=>q.id===id)); return g.fxorder.map(id=>L.find(q=>q.id===id)); }
function fxBar(t){ const L=fxNow(),n=Math.min(8,L.length); if(!n||state==='edit')return; const s=46,gap=7,x0=hw/2-(n*(s+gap)-gap)/2,y=hh-s-12-(watching()?64:0); L.slice(0,n).forEach((q,i)=>{ const x=x0+i*(s+gap); spots.push({x:x-3,y:y-12,w:s+6,h:s+24,kind:'fx',id:q.id}); const k=clamp(q.t/q.max,0,1),low=q.t<1.2&&!still&&Math.sin(t*16)<0; paint1(INK,()=>G.rect(x-2,y-2,s+4,s+4)); paint1(mix(q.col,'#15131f',.62),()=>G.rect(x,y,s,s)); G.globalAlpha=q.dim?.4:1; at(x+s/2,y+s/2,()=>icon(q.icon,s*.98)); G.globalAlpha=1; if(q.rim){ paint1(INK,()=>G.rect(x+5,y+s-11,s-10,6)); paint1('#8fe6ff',()=>G.rect(x+6,y+s-10,(s-12)*clamp(q.rim,0,1),4)); }
    // what has run out is in the dark, from above; a bright edge goes down with it
    const u=s*(1-k); if(u>.5){ G.globalAlpha=.62; paint1('#0d0a14',()=>G.rect(x,y,s,u)); G.globalAlpha=1; paint1(low?'#ff8a7a':'#fff',()=>G.rect(x,y+u-1,s,2)); } if(q.n>1)text(q.n,x+s-3,y+s-4,24,'#fff','right'); }); }

/* ---------- three, two, one, go, and the end ---------- */
function shout(s,y,z,c,k=1,a=1){ const o=G.globalAlpha; G.globalAlpha=o*a; at(hw/2,y,()=>{ G.transform(1,0,-.16,1,0,0); text(s,0,z*.35,z,c); },0,k); G.globalAlpha=o; }
function countDown(t){ if(g.pvp||g.outro)return; if(g.ready>0&&g.count){ const q=1-(g.ready/COUNT)%1,k=still?1:1+Math.max(0,.3-q)*4; shout(g.count,hh*.38,150,['','#ff6a4a','#ffc12e','#ffffff'][g.count],k,q>.8?(1-q)*5:1); } else if(g.cheer>0){ g.cheer-=1/60; const q=1-g.cheer/.8; shout('GO!',hh*.38,170,'#ffd23f',still?1:1+q*.5+Math.max(0,.15-q)*5,Math.min(1,g.cheer*3)); } }
