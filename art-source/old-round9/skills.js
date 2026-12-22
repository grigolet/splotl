// Skills, ultimates and swapping. One hero fights, two wait; what a hero leaves behind keeps working.
const SWAP=.8, ENERGY=100, LAST={verdict:5,moon:7,full:8,dream:4,sleep:4.5};
const gunOf=id=>save.guns[id]||HEROES[id].sig, loadout=()=>({boss:save.boss,core:save.core,team:CREW.map(id=>[id,gunOf(id)])});
const me=()=>g.team[g.a], has=id=>g.team.some(m=>m.id===id&&!m.dead), alive=()=>g.team.filter(m=>!m.dead), gunNow=id=>{ const m=g.team.find(q=>q.id===id); return m&&m.w.id; };
const bossMid=()=>({x:g.b.x,y:g.b.id==='crab'?g.b.y-115:g.b.y}), heal=(m,n)=>{ if(!m.dead)m.hp=Math.min(m.max,m.hp+n); };

function useSkill(){ const m=me(),p=g.p,id=m.id; if(m.cd>0||p.ko>0||g.ready>0)return; m.cd=HEROES[id].cd; m.en=Math.min(ENERGY,m.en+8); sfx('skill'); ring(p.x,p.y-45,95,HEROES[id].col,.35);
  if(id==='ilvara'){ g.verdict=LAST.verdict; g.nextBurst=1; } if(id==='nyra'){ g.shield=3; g.moon=LAST.moon; } if(id==='lumi')g.dream=LAST.dream; }
function useUlt(){ const m=me(),p=g.p,id=m.id,H=HEROES[id]; if(m.en<ENERGY||p.ko>0||g.ready>0)return; m.en=0; g.ults++; p.inv=Math.max(p.inv,.6);
  if(!sim){ g.cut={t:1.15,id,name:H.ult[0],col:H.col}; hitstop=.75; sfx('ult'); }
  if(id==='ilvara')g.sword={t:0}; if(id==='lumi')g.sleep=LAST.sleep;
  if(id==='nyra'){ g.full=LAST.full; for(const q of g.team)heal(q,50); const f=!g.dawn&&g.team.find(q=>q.dead); if(f){ g.dawn=1; f.dead=false; f.hp=50; g.msg={t:1.4,s:HEROES[f.id].name+' is back!'}; } } }
function swapTo(i,forced){ const p=g.p,m=g.team[i]; if(i===g.a||!m||m.dead||(!forced&&(g.swapT>0||p.ko>0||g.ready>0)))return; g.a=i; g.swapT=SWAP; g.w=m.w; p.cd=Math.max(p.cd,.12); p.inv=Math.max(p.inv,.3); p.squash=-.3; g.swaps++; const c=HEROES[m.id].col; ring(p.x,p.y-45,80,c,.3); burst(p.x,p.y-45,c,14,340); burst(p.x,p.y-45,'#ffffff',5,260); sfx('swap'); }
// Energy for ultimates: a little with time, more with hits. The bench gets 70%.
function energize(n){ g.team.forEach((m,i)=>{ if(!m.dead)m.en=Math.min(ENERGY,m.en+n*(i===g.a?1:.7)); }); }
// Every extra point of damage is credited to the hero who caused it.
function boosts(mul,own,weak){ if(own==='ilvara'){ if(weak)mul(1.3,'h:ilvara'); if(g.verdict>0)mul(1.5,'h:ilvara'); const f=g.team.filter(m=>m.dead).length; if(f)mul(1+.2*f,'h:ilvara'); }
  if(g.moon>0)mul(1.2,'h:nyra'); if(g.full>0)mul(1.4,'h:nyra'); if(g.sleep>0)mul(1.6,'h:lumi'); const w=g.mk.wound; if(w)mul(1+MARKS.wound.each*w.n,'m:'+w.by); }
function updateSkills(dt){ const p=g.p,m=bossMid(),rate=has('lumi')?1.25:1; for(const k in LAST)g[k]=Math.max(0,g[k]-dt); if(g.verdict<=0)g.nextBurst=0; g.swapT=Math.max(0,g.swapT-dt);
  if(g.ready<=0){ for(const q of g.team)q.cd=Math.max(0,q.cd-dt*rate); energize(dt*1.4); if(has('nyra')&&p.ko<=0)heal(me(),dt*1.5); }
  if(g.shield>0){ g.shield-=dt; if(g.shield<=0)bubPop(); }
  if(g.sword){ const q=g.sword; if(q.t===0)q.x=m.x; const was=q.t; q.t+=dt; if(q.t<.5)q.x=m.x; if(was<.5&&q.t>=.5){ burstMarks('ilvara',undefined,1); damage(560,m.x,m.y-60,'help',null,'ilvara'); burst(m.x,m.y,'#ffc12e',40,760); burst(m.x,m.y,'#fff6d0',18,560); ring(m.x,m.y,230,'#ffc12e',.45,'blast'); sfx('slam'); shake(18); if(!sim)hitstop=.09; } if(q.t>1.3)g.sword=null; } }
function bubPop(){ const p=g.p; burst(p.x,p.y-30,'#bff0ff',24,480); sfx('pop'); shake(5); const m=bossMid(); if(dist(p.x,p.y,m.x,m.y)<(g.saved?1100:420)){ damage(g.saved?180:70,m.x,m.y-40,'help',null,'nyra'); burst(m.x,m.y,'#cfd8ff',14,420); } g.saved=0; }

/* ---------- drawing ---------- */
const crown=(z=1)=>{ shape('#ffc12e',()=>{G.moveTo(-15*z,9*z);G.lineTo(-18*z,-8*z);G.lineTo(-8*z,0);G.lineTo(0,-17*z);G.lineTo(8*z,0);G.lineTo(18*z,-8*z);G.lineTo(15*z,9*z);G.closePath()},3); shape('#e8333c',gem(0,1*z,4*z,Math.PI/2),1.8); };
const moon=(r,c)=>shape(c,()=>{G.arc(0,0,r,.6,TAU-.6);G.arc(r*.42,0,r*.68,TAU-.95,.95,true);G.closePath()},2.6);
function sword(z){ shape('#fff2c4',()=>{G.moveTo(0,0);G.lineTo(-17*z,-34*z);G.lineTo(-14*z,-150*z);G.lineTo(14*z,-150*z);G.lineTo(17*z,-34*z);G.closePath()},4*Math.min(1,z*2)); paint1('#ffc12e',()=>{G.moveTo(0,-12*z);G.lineTo(-5*z,-40*z);G.lineTo(-4*z,-146*z);G.lineTo(4*z,-146*z);G.lineTo(5*z,-40*z);G.closePath()}); shape('#ffc12e',()=>{G.moveTo(-46*z,-166*z);G.lineTo(-36*z,-146*z);G.lineTo(36*z,-146*z);G.lineTo(46*z,-166*z);G.lineTo(0,-156*z);G.closePath()},4*Math.min(1,z*2)); shape('#8a1f2a',()=>G.rect(-6*z,-198*z,12*z,38*z),3*Math.min(1,z*2)); shape('#e8333c',gem(0,-152*z,9*z,Math.PI/2),2); }
const SKILLART={ ilvara:()=>crown(1), nyra:()=>at(0,0,()=>moon(17,'#dfe6f5'),-.5), lumi:()=>{ at(-3,3,()=>moon(14,'#c8b8ff'),-.4); shape('#c9e84a',star4(11,-10,9,0,.35),2); } };
const ULTART={ ilvara:()=>at(-3,20,()=>sword(.21),.35), nyra:()=>{ shape('#f3f0dc',oval(0,0,17),3); paint1('#cfd3e6',oval(-5,-4,4)); paint1('#cfd3e6',oval(6,5,5)); }, lumi:()=>{ at(-5,2,()=>moon(16,'#c8b8ff'),-.4); text('z',10,-4,17,'#fff'); text('z',3,7,12,'#fff'); } };
function drawSkillBack(t){ const dim=Math.max(g.dream>0?Math.min(.3,g.dream*.5):0,g.sleep>0?Math.min(.5,g.sleep):0), night=Math.max(dim,g.full>0?Math.min(.34,g.full*.5):0); if(night>0){ G.globalAlpha=night; paint1(dim>=night?'#5a3a9a':'#1f2c66',()=>G.rect(cam-60,-SKY-60,vw+120,H+SKY+400)); G.globalAlpha=1; for(let i=0;i<9;i++){ const x=((i*211+t*14)%(vw+100))+cam-50,y=20+(i*137)%400+Math.sin(t+i)*14; at(x,y,()=>i%3||!dim?paint1('#d9ccff',star4(0,0,7,t*.6+i,.3)):moon(13,'#c8b8ff'),Math.sin(t*.7+i)*.3); } }
  if(g.full>0){ const k=Math.min(1,(LAST.full-g.full)*2.2,g.full*3), x=cam+vw*.5,y=310-k*170; G.globalAlpha=k; paint1('#8fa0e0',oval(x,y,118)); paint1('#f3f0dc',oval(x,y,102)); for(const[a,b,r]of[[-34,-26,20],[30,18,28],[-20,44,13],[44,-40,11]])paint1('#d5d6e4',oval(x+a,y+b,r)); G.globalAlpha=1; } }
function drawSkillFront(t){ const m=bossMid(),p=g.p,id=me().id; if(g.verdict>0){ const k=Math.min(1,(5-g.verdict)*4); at(m.x,m.y-168-(1-k)*170+Math.sin(t*4)*4,()=>crown(2.1),(1-k)*.5); line1(oval(m.x,m.y,140,116),3+Math.sin(t*9),'#ffc12e'); }
  if(g.moon>0||g.full>0)line1(oval(p.x,p.y+2,40+Math.sin(t*6)*3,9),3,'#cfd8ff');
  if(g.sleep>0)for(let i=0;i<3;i++){ const k=(t*.6+i/3)%1; G.globalAlpha=1-k; text('Z',m.x+40+k*50+Math.sin(k*9)*8,m.y-90-k*90,20+k*26,'#e4d8ff'); G.globalAlpha=1; }
  if(g.sword){ const q=g.sword,k=Math.min(1,q.t/.5),y=m.y+70-(1-k*k)*860; G.globalAlpha=q.t>1?Math.max(0,(1.3-q.t)/.3):Math.min(1,q.t*8); at(q.x,y,()=>sword(1.75)); if(q.t<.5)line1(oval(q.x,m.y+60,130*(1.4-k),22),4,'#ffc12e'); G.globalAlpha=1; } }
// Ultimate cut-in: the banner behind a slanted band, with the name in large letters. The game holds still meanwhile.
const BANNER={}, SPOT={ilvara:[360,150],nyra:[320,170],lumi:[330,235]}; // face on the banner, in a 600 x 1000 frame
const bannerOf=id=>{ const i=BANNER[id]||(BANNER[id]=Object.assign(new Image(),{src:'img/full-'+id+'.webp'})); return i.complete&&i.naturalWidth?i:null; };
function drawCut(){ const q=g.cut; if(!q)return; const age=1.15-q.t, inn=still?1:1-(1-Math.min(1,age*5))**3, out=still?1:Math.min(1,q.t*6), im=bannerOf(q.id), h=300, y=150, f=SPOT[q.id], z=1.42, cx0=hw*.26; G.globalAlpha=.5*Math.min(inn,out); G.fillStyle='#0e0a18'; G.fillRect(0,0,hw,hh); G.globalAlpha=out; G.save(); G.translate((1-inn)*-hw,0);
  const band=(d,b)=>()=>{G.moveTo(-60,y+40-d);G.lineTo(hw+60,y-30-d);G.lineTo(hw+60,y+h-40+b);G.lineTo(-60,y+h+30+b);G.closePath()}; paint1(q.col,band(12,12)); paint1('#1f202b',band(0,0)); G.beginPath(); band(0,0)(); G.clip();
  for(let i=0;i<16;i++){ const yy=y-20+i*23,x=((i*397+age*2600)%(hw+500))-300; G.globalAlpha=.35*out; paint1(i%3?q.col:'#ffffff',()=>{G.moveTo(x,yy);G.lineTo(x+260+i%4*60,yy-13);G.lineTo(x+260+i%4*60,yy-11+i%3);G.closePath()}); } G.globalAlpha=out;
  if(im)G.drawImage(im,cx0-f[0]*z+age*26,y+h*.44-f[1]*z,600*z,1000*z); G.restore(); G.font='100px '+LK.font+',"Lilita One",sans-serif'; const s=Math.min(84,hw*.47/G.measureText(q.name).width*100); text(q.name,hw*.97+(1-inn)*400,y+h*.62,s,'#fff','right'); text(HEROES[q.id].name,hw*.97+(1-inn)*600,y+h*.62-s*1.05,34,'#ffd23f','right'); G.globalAlpha=1; }
function faceIcon(id){ const h=pick(DRAWN,id),f=h.faces[0],b=f[0],k=50/Math.max(b[2]-b[0],b[3]-b[1]); if(ART.ready)part(id,b,(b[0]+b[2])/2,(b[1]+b[3])/2,k); }

/* ---------- on-screen buttons for team, skill and ultimate ---------- */
const big=(s,x,y,z,c)=>text(s,x,y+z*.35,z,c);
// Not usable: the button turns see-through and the seconds are written on it at full strength.
function abilityBtn(q,ult,t,label){ const m=me(),cd=HEROES[m.id].cd,off=ult?m.en<ENERGY:m.cd>0,k=ult?m.en/ENERGY:1-m.cd/cd; G.globalAlpha=off?.32:q.dn?1:.92; paint1(off?'#cfc9da':ult?'#ffd23f':'#ffffff',oval(q.x,q.y,q.r*(q.dn?.93:1))); at(q.x,q.y,()=>(ult?ULTART:SKILLART)[m.id](t),0,q.r/30*(off?.8:1)); line1(oval(q.x,q.y,q.r),4,INK); G.globalAlpha=1;
  if(off){ line1(()=>G.arc(q.x,q.y,q.r-2,-Math.PI/2,-Math.PI/2+TAU*k),6,ult?'#ffd23f':'#ffffff'); big(ult?Math.floor(k*100)+'%':Math.ceil(m.cd)+'',q.x,q.y,q.r*(ult?.62:.95),'#fff'); }
  else if(ult){ const r=q.r+7+Math.sin(t*7)*3; line1(oval(q.x,q.y,r),4,'#fff2a8'); for(let i=0;i<3;i++){ const a=t*2.4+i*TAU/3; shape('#fff',star4(q.x+Math.cos(a)*r,q.y+Math.sin(a)*r,9,a,.3),2); } }
  if(label)text(label,q.x+q.r*.72,q.y+q.r*.98,19,'#fff'); }
// A face with its own health bar. Fallen heroes turn grey and get a cross.
function faceBtn(q,i,t,label){ const m=g.team[i],on=i===g.a&&!m.dead,K=HEROES[m.id],wait=!on&&g.swapT>0,r=q.r; G.globalAlpha=m.dead?.5:wait||g.p.ko>0?.6:1; paint1(on?'#ffd23f':'#2c2740',oval(q.x,q.y,r)); G.save(); G.beginPath(); G.arc(q.x,q.y,r-3,0,TAU); G.clip(); paint1(m.dead?'#6d6878':on?'#fff1b8':K.col,()=>G.rect(q.x-r,q.y-r,r*2,r*2)); at(q.x,q.y+r*.08,()=>faceIcon(m.id),0,r/29); if(m.dead){ G.globalAlpha=.6; paint1('#4a4654',()=>G.rect(q.x-r,q.y-r,r*2,r*2)); } G.restore(); G.globalAlpha=1; line1(oval(q.x,q.y,r),on?7:4,on?'#ffd23f':INK);
  if(m.dead){ const z=r*.5; line1(()=>{G.moveTo(q.x-z,q.y-z);G.lineTo(q.x+z,q.y+z);G.moveTo(q.x+z,q.y-z);G.lineTo(q.x-z,q.y+z)},12,INK); line1(()=>{G.moveTo(q.x-z,q.y-z);G.lineTo(q.x+z,q.y+z);G.moveTo(q.x+z,q.y-z);G.lineTo(q.x-z,q.y+z)},6,'#ff5c5c'); }
  else { if(!on){ if(m.cd>0)line1(()=>G.arc(q.x,q.y,r-1,-Math.PI/2,-Math.PI/2+TAU*(1-m.cd/K.cd)),5,'#ffffff'); else line1(oval(q.x,q.y,r-1),5,'#8be04e'); } if(m.en>=ENERGY)shape('#ffd23f',star4(q.x+r*.74,q.y-r*.7,14+Math.sin(t*7)*2,t,.36),2.6); }
  hpBar(q.x-r,q.y+r*.86,r*2,13,m); if(label)text(label,q.x-r*.8,q.y-r*.45,20,'#fff'); }
function hpBar(x,y,w,h,m){ const k=m.hp/m.max; shape('#1c1b26',rr(x,y,w,h,h/2),3); if(k>0)paint1(k>.6?'#7fd84a':k>.3?'#ffc12e':'#ff5c5c',rr(x+2,y+2,Math.max(h-4,(w-4)*k),h-4,(h-4)/2)); }
// Boosts that are active right now, as small icons with a bar each
const UP=()=>shape('#8be04e',()=>{G.moveTo(0,-16);G.lineTo(15,1);G.lineTo(6,1);G.lineTo(6,15);G.lineTo(-6,15);G.lineTo(-6,1);G.lineTo(-15,1);G.closePath()},2.6);
function chips(x,y,t){ const L=[[g.verdict,5,SKILLART.ilvara],[g.shield,3,SKILLART.nyra],[g.moon,7,UP],[g.full,8,ULTART.nyra],[g.dream,4,SKILLART.lumi],[g.sleep,4.5,ULTART.lumi],[g.p.power,4,()=>CORE_ART.close()]].filter(a=>a[0]>0); L.slice(0,6).forEach(([v,m,f],i)=>{ const X=x+i*46; paint1('rgba(28,27,38,.7)',rr(X-20,y-19,40,46,9)); at(X,y-1,()=>f(t),0,.78); shape('#fff',rr(X-16,y+19,Math.max(4,32*v/m),5,2),0); }); }
