// Skills, ultimates and swapping. One hero fights, two wait; what a hero leaves behind keeps working.
const SWAP=.8, ENERGY=100, LAST={verdict:N.verdict,moon:N.moon,full:N.full,dream:N.dream,sleep:N.sleep};
const gunOf=id=>save.guns[id]||HEROES[id].sig, loadout=()=>({boss:save.boss,core:save.core,team:CREW.map(id=>[id,gunOf(id)])});
const me=()=>g.team[g.a], has=id=>g.team.some(m=>m.id===id&&!m.dead), alive=()=>g.team.filter(m=>!m.dead), gunNow=id=>{ const m=g.team.find(q=>q.id===id); return m&&m.w.id; };
const bossMid=()=>({x:g.b.x,y:g.b.y+BOSS[g.b.id].mid}), heal=(m,n)=>{ if(!m.dead)m.hp=Math.min(m.max,m.hp+n); };

function useSkill(){ const m=me(),p=g.p,id=m.id; if(m.cd>0||p.ko>0||g.ready>0)return; m.cd=HEROES[id].cd; m.en=Math.min(ENERGY,m.en+8); sfx('skill'); ring(p.x,p.y-45,95,HEROES[id].col,.35);
  if(id==='ilvara'){ g.verdict=LAST.verdict; g.nextBurst=1; } if(id==='nyra'){ g.shield=N.shield; g.moon=LAST.moon; } if(id==='lumi')g.dream=LAST.dream; }
function useUlt(){ const m=me(),p=g.p,id=m.id,H=HEROES[id]; if(m.en<ENERGY||p.ko>0||g.ready>0)return; m.en=0; g.ults++; p.inv=Math.max(p.inv,1);
  if(!sim){ g.cut={t:1.15,id,name:H.ult[0],col:H.col}; hitstop=.12; sfx('ult'); }
  if(id==='ilvara')g.sword={t:0}; if(id==='lumi')g.sleep=LAST.sleep;
  if(id==='nyra'){ g.full=LAST.full; for(const q of g.team)heal(q,N.fullHeal); const f=!g.dawn&&g.team.find(q=>q.dead); if(f){ g.dawn=1; f.dead=false; f.hp=N.dawn; g.msg={t:1.4,s:HEROES[f.id].name+' is back!'}; } } }
function swapTo(i,forced){ const p=g.p,m=g.team[i]; if(i===g.a||!m||m.dead||(!forced&&(g.swapT>0||p.ko>0||g.ready>0)))return; g.a=i; g.swapT=SWAP; g.w=m.w; p.cd=Math.max(p.cd,.12); p.inv=Math.max(p.inv,.3); p.squash=-.3; g.swaps++; const c=HEROES[m.id].col; ring(p.x,p.y-45,80,c,.3); burst(p.x,p.y-45,c,14,340); burst(p.x,p.y-45,'#ffffff',5,260); sfx('swap'); }
// Energy for ultimates: a little with time, more with hits. The bench gets 70%.
function energize(n){ g.team.forEach((m,i)=>{ if(!m.dead)m.en=Math.min(ENERGY,m.en+n*(i===g.a?1:.7)); }); }
// Every extra point of damage is credited to the hero who caused it.
function boosts(mul,own,weak){ if(own==='ilvara'){ if(weak)mul(1+N.mercy,'h:ilvara'); if(g.verdict>0)mul(1+N.verdictDmg,'h:ilvara'); const f=g.team.filter(m=>m.dead).length; if(f)mul(1+N.lastOne*f,'h:ilvara'); }
  if(g.moon>0)mul(1+N.moonDmg,'h:nyra'); if(g.full>0)mul(1+N.fullDmg,'h:nyra'); if(g.sleep>0)mul(1+N.sleepDmg,'h:lumi'); const w=g.mk.wound; if(w)mul(1+MARKS.wound.each*w.n,'m:'+w.by); }
function updateSkills(dt){ const p=g.p,m=bossMid(),rate=has('lumi')?1+N.lull:1; for(const k in LAST)g[k]=Math.max(0,g[k]-dt); if(g.verdict<=0)g.nextBurst=0; g.swapT=Math.max(0,g.swapT-dt);
  if(g.ready<=0){ for(const q of g.team)q.cd=Math.max(0,q.cd-dt*rate); energize(dt*1.4); if(has('nyra')&&p.ko<=0)heal(me(),dt*N.regen); }
  if(g.shield>0){ g.shield-=dt; if(g.shield<=0)bubPop(); }
  if(g.sword){ const q=g.sword; if(q.t===0)q.x=m.x; const was=q.t; q.t+=dt; if(q.t<.5)q.x=m.x; if(was<.5&&q.t>=.5){ burstMarks('ilvara',undefined,1); damage(N.decree,m.x,m.y-60,'help',null,'ilvara'); burst(m.x,m.y,'#ffc12e',40,760); burst(m.x,m.y,'#fff6d0',18,560); ring(m.x,m.y,230,'#ffc12e',.45,'blast'); sfx('slam'); shake(18); if(!sim)hitstop=.09; } if(q.t>1.3)g.sword=null; } }
function bubPop(){ const p=g.p; burst(p.x,p.y-30,'#bff0ff',24,480); sfx('pop'); shake(5); const m=bossMid(); if(dist(p.x,p.y,m.x,m.y)<(g.saved?1100:420)){ damage(g.saved?N.veilHit:N.veil,m.x,m.y-40,'help',null,'nyra'); burst(m.x,m.y,'#cfd8ff',14,420); } g.saved=0; }

/* ---------- drawing ---------- */
const crown=(z=1)=>{ shape('#ffc12e',()=>{G.moveTo(-15*z,9*z);G.lineTo(-18*z,-8*z);G.lineTo(-8*z,0);G.lineTo(0,-17*z);G.lineTo(8*z,0);G.lineTo(18*z,-8*z);G.lineTo(15*z,9*z);G.closePath()},3); shape('#e8333c',gem(0,1*z,4*z,Math.PI/2),1.8); };
const moon=(r,c)=>shape(c,()=>{G.arc(0,0,r,.6,TAU-.6);G.arc(r*.42,0,r*.68,TAU-.95,.95,true);G.closePath()},2.6);
function sword(z){ shape('#fff2c4',()=>{G.moveTo(0,0);G.lineTo(-17*z,-34*z);G.lineTo(-14*z,-150*z);G.lineTo(14*z,-150*z);G.lineTo(17*z,-34*z);G.closePath()},4*Math.min(1,z*2)); paint1('#ffc12e',()=>{G.moveTo(0,-12*z);G.lineTo(-5*z,-40*z);G.lineTo(-4*z,-146*z);G.lineTo(4*z,-146*z);G.lineTo(5*z,-40*z);G.closePath()}); shape('#ffc12e',()=>{G.moveTo(-46*z,-166*z);G.lineTo(-36*z,-146*z);G.lineTo(36*z,-146*z);G.lineTo(46*z,-166*z);G.lineTo(0,-156*z);G.closePath()},4*Math.min(1,z*2)); shape('#8a1f2a',()=>G.rect(-6*z,-198*z,12*z,38*z),3*Math.min(1,z*2)); shape('#e8333c',gem(0,-152*z,9*z,Math.PI/2),2); }
const SKILLART={},ULTART={}; for(const q of CREW){ SKILLART[q]=(z=46)=>icon('s_'+q,z); ULTART[q]=(z=46)=>icon('u_'+q,z); }
function drawSkillBack(t){ const dim=Math.max(g.dream>0?Math.min(.3,g.dream*.5):0,g.sleep>0?Math.min(.5,g.sleep):0), night=Math.max(dim,g.full>0?Math.min(.34,g.full*.5):0); if(night>0){ G.globalAlpha=night; paint1(dim>=night?'#5a3a9a':'#1f2c66',()=>G.rect(cam-60,-SKY-60,vw+120,H+SKY+400)); G.globalAlpha=1; for(let i=0;i<9;i++){ const x=((i*211+t*14)%(vw+100))+cam-50,y=20+(i*137)%400+Math.sin(t+i)*14; at(x,y,()=>i%3||!dim?paint1('#d9ccff',star4(0,0,7,t*.6+i,.3)):moon(13,'#c8b8ff'),Math.sin(t*.7+i)*.3); } }
  if(g.full>0){ const k=Math.min(1,(LAST.full-g.full)*2.2,g.full*3), x=cam+vw*.5,y=310-k*170; G.globalAlpha=k; paint1('#8fa0e0',oval(x,y,118)); paint1('#f3f0dc',oval(x,y,102)); for(const[a,b,r]of[[-34,-26,20],[30,18,28],[-20,44,13],[44,-40,11]])paint1('#d5d6e4',oval(x+a,y+b,r)); G.globalAlpha=1; } }
function drawSkillFront(t){ const m=bossMid(),p=g.p,id=me().id; if(g.verdict>0){ const k=Math.min(1,(5-g.verdict)*4); at(m.x,m.y-168-(1-k)*170+Math.sin(t*4)*4,()=>crown(2.1),(1-k)*.5); line1(oval(m.x,m.y,140,116),3+Math.sin(t*9),'#ffc12e'); }
  if(g.moon>0||g.full>0)line1(oval(p.x,p.y+2,40+Math.sin(t*6)*3,9),3,'#cfd8ff');
  if(g.sleep>0)for(let i=0;i<3;i++){ const k=(t*.6+i/3)%1; G.globalAlpha=1-k; text('Z',m.x+40+k*50+Math.sin(k*9)*8,m.y-90-k*90,20+k*26,'#e4d8ff'); G.globalAlpha=1; }
  if(g.sword){ const q=g.sword,k=Math.min(1,q.t/.5),y=m.y+70-(1-k*k)*860; G.globalAlpha=q.t>1?Math.max(0,(1.3-q.t)/.3):Math.min(1,q.t*8); at(q.x,y,()=>sword(1.75)); if(q.t<.5)line1(oval(q.x,m.y+60,130*(1.4-k),22),4,'#ffc12e'); G.globalAlpha=1; } }
// Ultimate card: a slanted strip at the top left with the hero and the name. The fight stays visible and goes on; she cannot be hurt meanwhile.
const BANNER={}, SPOT={ilvara:[360,150],nyra:[320,170],lumi:[330,235]}; // face on the banner, in a 600 x 1000 frame
const bannerOf=id=>{ const i=BANNER[id]||(BANNER[id]=Object.assign(new Image(),{src:'img/full-'+id+'.webp'})); return i.complete&&i.naturalWidth?i:null; };
function drawCut(){ const q=g.cut; if(!q)return; const age=1.15-q.t, inn=still?1:1-(1-Math.min(1,age*6))**3, out=still?1:Math.min(1,q.t*6), im=bannerOf(q.id), h=132, y=112, w=Math.min(560,hw*.4), f=SPOT[q.id], z=.86, o=G.globalAlpha; G.save(); G.globalAlpha=out; G.translate((1-inn)*-w-40*(1-inn),0);
  const band=(d,b=0)=>()=>{G.moveTo(-40,y-d);G.lineTo(w+46+b,y-d);G.lineTo(w-10+b,y+h+d);G.lineTo(-40,y+h+d);G.closePath()}; paint1(INK,band(10,8)); paint1('#ffc12e',band(6,4)); paint1(q.col,band(0)); G.save(); G.beginPath(); band(0)(); G.clip(); paint1('#1f202b',()=>{G.moveTo(-40,y);G.lineTo(w*.52,y);G.lineTo(w*.42,y+h);G.lineTo(-40,y+h);G.closePath()});
  for(let i=0;i<8;i++){ const yy=y+8+i*17,x=((i*397+age*1900)%(w+300))-200; G.globalAlpha=.3*out; paint1('#ffffff',()=>G.rect(x,yy,130+i%4*40,3)); } G.globalAlpha=out;
  if(im)G.drawImage(im,w*.24-f[0]*z+age*14,y+h*.5-f[1]*z,600*z,1000*z); G.restore(); text(HEROES[q.id].name,w*.98,y+42,26,'#ffd23f','right'); text(q.name,w*.95,y+94,Math.min(50,w*.92/q.name.length),'#fff','right'); G.restore(); G.globalAlpha=o; }
