// The six playable heroes: role, skill, passive and ultimate. One fights, two wait on the bench.
// DPS heroes make their own shots stronger. Support heroes make the whole team stronger, also from the bench, but their own shots are 25% weaker.
const KIT={
  rilvara:{ role:'DPS', col:'#d8323c', sum:'Hits much harder for 5 seconds. Loves weak spots.', cd:12,
    skill:{id:'s_mark',name:"Crown's Verdict",desc:'Ilvara deals 50% more damage for 5 seconds.'}, passive:['No Mercy','Her weak-spot hits deal 30% more.'], ult:['Final Decree','A giant golden sword falls on the boss.'] },
  rvesper:{ role:'DPS', col:'#8b6cf0', sum:'Shots that never miss, and stars that fall by themselves.', cd:14,
    skill:{id:'s_orbit',name:'Fixed Stars',desc:'For 4 seconds his shots curve in and count as weak-spot hits.'}, passive:['Lucky Star','While he fights, his hits call down small stars.'], ult:['Starfall','Twenty stars rain on the boss.'] },
  rsaya:{ role:'DPS', col:'#1fa58a', sum:'Quick lightning. Dashing makes her stronger.', cd:9,
    skill:{id:'s_talis',name:'Thunder Talismans',desc:'Six talismans stick to the boss, then lightning strikes each one.'}, passive:['Static','After a dash she deals 25% more damage for 3 seconds.'], ult:['Thousand Thunders','Sixteen lightning bolts hammer the boss.'] },
  rnyra:{ role:'Support', col:'#4a63c8', sum:'Shield and healing. Team damage +20% after her skill.', cd:12,
    skill:{id:'s_moon',name:'Moon Veil',desc:'Blocks one hit for 3 seconds. The team deals 20% more damage for 7 seconds.'}, passive:['Moonlight','The team deals 5% more damage and slowly heals.'], ult:['Full Moon','Heals 50. The team deals 40% more damage for 8 seconds.'] },
  rcassia:{ role:'Support', col:'#e0407f', sum:'Multiplies shots: plant her crystal, then shoot through it.', cd:13,
    skill:{id:'s_prism',name:'Prism Bloom',desc:'Plants a crystal for 8 seconds. Shots that fly through it split in two.'}, passive:['Facets','Weak-spot hits of the whole team deal 20% more.'], ult:['Kaleidoscope','For 7 seconds every shot gets two extra copies.'] },
  rlumi:{ role:'Support', col:'#7c4a9e', sum:'Slows the boss. Everyone\'s skills come back faster.', cd:13,
    skill:{id:'s_dream',name:'Dream Hour',desc:'Slows the boss and its shots for 4 seconds.'}, passive:['Lullaby','Skills of the whole team recharge 25% faster.'], ult:['Endless Night','The boss sleeps for 4.5 seconds and takes 60% more damage.'] } };
const TEAMSIZE=3, CREW=Object.keys(KIT), SWAP=.8, ENERGY=100;
const heroOf=id=>pick(HEROES,id), short=id=>heroOf(id).name.split(',')[0], gunOf=id=>save.guns[id]||heroOf(id).sig||'popper';
const loadout=()=>({boss:save.boss,core:save.core,team:save.team.map(id=>[id,gunOf(id)])});
const me=()=>g.team[g.a], has=id=>g.team.some(m=>m.id===id), bossMid=()=>({x:g.b.x,y:g.b.id==='crab'?g.b.y-115:g.b.y});
const TALIS=6, PRISM_R=74, LAST={verdict:5,home:4,moon:7,full:8,dream:4,sleep:4.5,kalei:7,charged:3};

/* ---------- rules ---------- */
function useSkill(){ const m=me(),p=g.p,id=m.id; if(m.cd>0||p.ko>0||g.ready>0)return; m.cd=KIT[id].cd; m.en=Math.min(ENERGY,m.en+8); sfx('buddy'); ring(p.x,p.y-45,95,KIT[id].col,.35);
  if(id==='rilvara')g.verdict=LAST.verdict;
  if(id==='rnyra'){ g.shield=3; g.moon=LAST.moon; }
  if(id==='rvesper')g.home=LAST.home;
  if(id==='rlumi')g.dream=LAST.dream;
  if(id==='rcassia')g.prism={x:clamp(p.x+p.face*190,60,W-60),y:p.y-gunY(),t:8};
  if(id==='rsaya')g.tal=Array.from({length:TALIS},(_,i)=>({t:0,x0:p.x,y0:p.y-50,a:i*TAU/TALIS,hit:.75+i*.13})); }
function useUlt(){ const m=me(),p=g.p,id=m.id; if(m.en<ENERGY||p.ko>0||g.ready>0)return; m.en=0; g.ults++; p.inv=Math.max(p.inv,.6);
  if(!sim){ g.cut={t:1.15,hero:heroOf(id),name:KIT[id].ult[0],col:KIT[id].col}; hitstop=.75; sfx('ult'); }
  if(id==='rilvara')g.sword={t:0};
  if(id==='rnyra'){ g.full=LAST.full; p.hp=Math.min(100,p.hp+50); }
  if(id==='rvesper')g.rain=Array.from({length:20},(_,i)=>({t:-.2-i*.12,big:1}));
  if(id==='rlumi')g.sleep=LAST.sleep;
  if(id==='rcassia')g.kalei=LAST.kalei;
  if(id==='rsaya')g.storm={t:0,n:0}; }
function swapTo(i){ const p=g.p; if(i===g.a||!g.team[i]||g.swapT>0||p.ko>0||g.ready>0)return; g.a=i; g.swapT=SWAP; g.w=me().w; g.home=0; p.n=0; p.cd=Math.max(p.cd,.12); p.inv=Math.max(p.inv,.3); p.squash=-.3; g.swaps++; const c=KIT[me().id].col; ring(p.x,p.y-45,80,c,.3); burst(p.x,p.y-45,c,14,340); burst(p.x,p.y-45,'#ffffff',5,260); sfx('swap'); }
// Energy for ultimates: a little with time, more with hits. The bench gets 70%.
function energize(n){ g.team.forEach((m,i)=>m.en=Math.min(ENERGY,m.en+n*(i===g.a?1:.7))); }
// Boosts from heroes. Every extra point is credited to the hero who caused it.
function boosts(mul,own,weak,shot){ if(shot&&KIT[own].role==='Support')mul(.75,'w:'+own); if(weak&&own==='rilvara')mul(1.3,'h:rilvara'); if(weak&&has('rcassia'))mul(1.2,'h:rcassia'); if(own==='rilvara'&&g.verdict>0)mul(1.5,'h:rilvara'); if(own==='rsaya'&&g.charged>0)mul(1.25,'h:rsaya');
  if(has('rnyra'))mul(1.05,'h:rnyra'); if(g.moon>0)mul(1.2,'h:rnyra'); if(g.full>0)mul(1.4,'h:rnyra'); if(g.sleep>0)mul(1.6,'h:rlumi'); }
function bolt(x,y,d,by){ damage(d,x,y-20,'help',null,by); if(!sim){ g.bolts.push({x,y,t:.2}); } burst(x,y,'#fff27a',6,300); sfx('zap'); shake(4); }
function updateSkills(dt){ const p=g.p,m=bossMid(),rate=has('rlumi')?1.25:1; for(const k in LAST)g[k]=Math.max(0,g[k]-dt); g.swapT=Math.max(0,g.swapT-dt);
  if(g.ready<=0){ for(const q of g.team)q.cd=Math.max(0,q.cd-dt*rate); energize(dt*2); if(has('rnyra')&&p.ko<=0)p.hp=Math.min(100,p.hp+dt*1.5); }
  if(p.dash>0&&me().id==='rsaya')g.charged=LAST.charged;
  if(g.shield>0){ g.shield-=dt; if(g.shield<=0)bubPop(); }
  if(g.prism){ const q=g.prism; if((q.t-=dt)<=0){ burst(q.x,q.y,'#7ff0e8',14,320); g.prism=null; }
    else { const add=[]; for(const s of g.shots)if(s.age>=0&&!s.split&&dist(s.x,s.y,q.x,q.y)<PRISM_R){ s.split=1; s.dmg*=.65; const v=Math.hypot(s.vx,s.vy),a=Math.atan2(s.vy,s.vx); add.push({...s,tr:null,vx:Math.cos(a+.07)*v,vy:Math.sin(a+.07)*v}); s.vx=Math.cos(a-.07)*v; s.vy=Math.sin(a-.07)*v; q.flash=.12; } g.shots.push(...add); q.flash=Math.max(0,(q.flash||0)-dt); } }
  if(g.tal){ for(const q of g.tal){ q.t+=dt; const k=Math.min(1,q.t/.5), e=k*k*(3-2*k), tx=m.x+Math.cos(q.a+q.t*.6)*66, ty=m.y+Math.sin(q.a+q.t*.6)*52; q.x=q.x0+(tx-q.x0)*e; q.y=q.y0+(ty-q.y0)*e-Math.sin(k*Math.PI)*120; if(q.t>q.hit){ q.dead=1; bolt(q.x,q.y,32,'rsaya'); } } g.tal=g.tal.filter(q=>!q.dead); if(!g.tal.length)g.tal=null; }
  if(g.storm){ const q=g.storm; q.t+=dt; while(q.n<16&&q.t>.15+q.n*.15){ q.n++; bolt(m.x+rnd(80,-80),m.y+rnd(50,-40),38,'rsaya'); } if(q.n>=16)g.storm=null; }
  if(g.sword){ const q=g.sword; if(q.t===0)q.x=m.x; const was=q.t; q.t+=dt; if(q.t<.5)q.x=m.x; if(was<.5&&q.t>=.5){ damage(620,m.x,m.y-60,'help',null,'rilvara'); burst(m.x,m.y,'#ffc12e',40,760); burst(m.x,m.y,'#fff6d0',18,560); ring(m.x,m.y,230,'#ffc12e',.45,'blast'); sfx('slam'); sfx('nova',4); shake(18); if(!sim)hitstop=.09; } if(q.t>1.3)g.sword=null; }
  for(const q of g.rain){ if(!q.x){ q.x=1; q.dx=rnd(95,-95); q.dy=rnd(45,-45); } q.t+=dt; if(q.t>=.4){ q.dead=1; const x=m.x+q.dx,y=m.y+q.dy; damage(q.big?33:45,x,y-20,'help',null,'rvesper'); burst(x,y,'#ffe08a',7,360); ring(x,y,q.big?54:40,'#b79bff',.25,'blast'); sfx('chime',Math.random()*5|0); shake(3); } } g.rain=g.rain.filter(q=>!q.dead);
  if(g.bolts.length){ for(const q of g.bolts)q.t-=dt; g.bolts=g.bolts.filter(q=>q.t>0); } }
function kaleido(s){ if(g.kalei<=0||s.split===2)return; for(const o of[-.13,.13]){ const v=Math.hypot(s.vx,s.vy),a=Math.atan2(s.vy,s.vx)+o; g.shots.push({...s,tr:null,split:2,help:'rcassia',dmg:s.dmg*.4,vx:Math.cos(a)*v,vy:Math.sin(a)*v}); } s.split=2; }

/* ---------- drawing ---------- */
const crown=(z=1)=>{ shape('#ffc12e',()=>{G.moveTo(-15*z,9*z);G.lineTo(-18*z,-8*z);G.lineTo(-8*z,0);G.lineTo(0,-17*z);G.lineTo(8*z,0);G.lineTo(18*z,-8*z);G.lineTo(15*z,9*z);G.closePath()},3); shape('#e8333c',gem(0,1*z,4*z,Math.PI/2),1.8); };
const moon=(r,c)=>shape(c,()=>{G.arc(0,0,r,.6,TAU-.6);G.arc(r*.42,0,r*.68,TAU-.95,.95,true);G.closePath()},2.6);
const paper=z=>{ shape('#fff6e0',()=>G.rect(-6*z,-11*z,12*z,22*z),2.2); line1(()=>{G.moveTo(2*z,-7*z);G.lineTo(-2.5*z,0);G.lineTo(2*z,0);G.lineTo(-2*z,7*z)},2.2*z,'#e8333c'); };
const boltShape=z=>()=>{G.moveTo(4*z,-18*z);G.lineTo(-11*z,3*z);G.lineTo(-1*z,3*z);G.lineTo(-5*z,18*z);G.lineTo(11*z,-5*z);G.lineTo(1*z,-5*z);G.closePath()};
function sword(z){ shape('#fff2c4',()=>{G.moveTo(0,0);G.lineTo(-17*z,-34*z);G.lineTo(-14*z,-150*z);G.lineTo(14*z,-150*z);G.lineTo(17*z,-34*z);G.closePath()},4*Math.min(1,z*2)); paint1('#ffc12e',()=>{G.moveTo(0,-12*z);G.lineTo(-5*z,-40*z);G.lineTo(-4*z,-146*z);G.lineTo(4*z,-146*z);G.lineTo(5*z,-40*z);G.closePath()}); shape('#ffc12e',()=>{G.moveTo(-46*z,-166*z);G.lineTo(-36*z,-146*z);G.lineTo(36*z,-146*z);G.lineTo(46*z,-166*z);G.lineTo(0,-156*z);G.closePath()},4*Math.min(1,z*2)); shape('#8a1f2a',()=>G.rect(-6*z,-198*z,12*z,38*z),3*Math.min(1,z*2)); shape('#e8333c',gem(0,-152*z,9*z,Math.PI/2),2); }
function bloom(r,t,fl){ for(const[i,a]of[-1.15,1.15,-.6,.6,0].entries())at(0,r*.55,()=>{ shape(fl&&i===4?'#ffffff':['#53c9c3','#53c9c3','#f29be4','#f29be4','#d9fbff'][i],()=>{G.moveTo(0,0);G.lineTo(-r*.24,-r*.7);G.lineTo(0,-r*1.45);G.lineTo(r*.24,-r*.7);G.closePath()},3); paint1('rgba(255,255,255,.65)',()=>{G.moveTo(0,-r*.1);G.lineTo(-r*.12,-r*.7);G.lineTo(0,-r*1.3);G.closePath()}); },a+Math.sin(t*2+i)*.04); }
const SKILLART={ rilvara:()=>crown(1), rnyra:()=>at(0,0,()=>moon(17,'#dfe6f5'),-.5), rlumi:()=>{ at(-3,3,()=>moon(14,'#c8b8ff'),-.4); shape('#c9e84a',star4(11,-10,9,0,.35),2); }, rsaya:()=>{ at(-6,2,()=>paper(1),-.3); at(6,-1,()=>paper(1.05),.25); }, rvesper:()=>{ shape('#ffd23f',star4(0,0,18,0,.3),2.6); line1(()=>G.ellipse(0,0,20,7,-.4,0,TAU),2.6,'#8b6cf0'); }, rcassia:t=>at(0,2,()=>bloom(13,t)) };
const ULTART={ rilvara:()=>at(-3,20,()=>sword(.21),.35), rnyra:()=>{ shape('#f3f0dc',oval(0,0,17),3); paint1('#cfd3e6',oval(-5,-4,4)); paint1('#cfd3e6',oval(6,5,5)); }, rlumi:()=>{ at(-5,2,()=>moon(16,'#c8b8ff'),-.4); G.font='16px "Lilita One"'; text('z',10,-4,17,'#fff'); text('z',3,7,12,'#fff'); }, rsaya:()=>shape('#ffd23f',boltShape(1.05),3), rvesper:()=>{ for(const[x,y,r]of[[-9,-6,9],[8,-9,8],[1,8,12]])shape('#ffd23f',star4(x,y,r,.2,.35),2.4); }, rcassia:t=>{ for(let i=0;i<6;i++)shape(i%2?'#53c9c3':'#f29be4',gem(Math.cos(i*TAU/6)*10,Math.sin(i*TAU/6)*10,6,i*TAU/6),2.2); paint1('#fff',oval(0,0,4)); } };
function drawSkillBack(t){ const dim=Math.max(g.dream>0?Math.min(.3,g.dream*.5):0,g.sleep>0?Math.min(.5,g.sleep):0), night=Math.max(dim,g.full>0?Math.min(.34,g.full*.5):0); if(night>0){ G.globalAlpha=night; paint1(dim>=night?'#5a3a9a':'#1f2c66',()=>G.rect(cam-60,-60,vw+120,H+200)); G.globalAlpha=1; for(let i=0;i<9;i++){ const x=((i*211+t*14)%(vw+100))+cam-50,y=60+(i*137)%360+Math.sin(t+i)*14; at(x,y,()=>i%3||!dim?paint1('#d9ccff',star4(0,0,7,t*.6+i,.3)):moon(13,'#c8b8ff'),Math.sin(t*.7+i)*.3); } }
  if(g.full>0){ const k=Math.min(1,(LAST.full-g.full)*2.2,g.full*3), x=cam+vw*.5,y=330-k*150; G.globalAlpha=k; paint1('#8fa0e0',oval(x,y,118)); paint1('#f3f0dc',oval(x,y,102)); for(const[a,b,r]of[[-34,-26,20],[30,18,28],[-20,44,13],[44,-40,11]])paint1('#d5d6e4',oval(x+a,y+b,r)); G.globalAlpha=1; }
  if(g.prism){ const q=g.prism; at(q.x,q.y,()=>{ line1(oval(0,0,PRISM_R*(1+.03*Math.sin(t*6))),2.5,'#7ff0e8'); for(let i=0;i<4;i++){const a=t*1.5+i*TAU/4; shape('#f29be4',gem(Math.cos(a)*PRISM_R,Math.sin(a)*PRISM_R,4,a),1.8);} bloom(46,t,q.flash>0); },0,Math.min(1,(8-q.t)*6,q.t*4+.1)); } }
function drawSkillFront(t){ const m=bossMid(),p=g.p,id=me().id; if(g.verdict>0&&id==='rilvara'){ const k=Math.min(1,(5-g.verdict)*4); at(m.x,m.y-150-(1-k)*170+Math.sin(t*4)*4,()=>crown(2.1),(1-k)*.5); line1(oval(m.x,m.y,128,104),3+Math.sin(t*9),'#ffc12e'); }
  if(g.home>0)for(let i=0;i<5;i++){ const a=t*3+i*TAU/5; shape(i%2?'#ffd23f':'#b79bff',star4(p.x+Math.cos(a)*58,p.y-48+Math.sin(a)*20,11,t*2+i,.3),2.2); }
  if(g.kalei>0)for(let i=0;i<6;i++){ const a=t*2+i*TAU/6; shape(i%2?'#53c9c3':'#f29be4',gem(p.x+Math.cos(a)*62,p.y-54+Math.sin(a)*62,6,a),2); }
  if(g.moon>0||g.full>0)line1(oval(p.x,p.y+2,40+Math.sin(t*6)*3,9),3,'#cfd8ff');
  if(g.charged>0&&id==='rsaya')for(let i=0;i<2;i++)zigzag(p.x-34+i*60,p.y-90,p.x-24+i*50,p.y-14,16,'#ffc12e',1.6,(t*14|0)*7+i);
  if(g.sleep>0)for(let i=0;i<3;i++){ const k=(t*.6+i/3)%1; G.globalAlpha=1-k; text('Z',m.x+40+k*50+Math.sin(k*9)*8,m.y-90-k*90,20+k*26,'#e4d8ff'); G.globalAlpha=1; }
  for(const q of g.tal||[])if(q.x!==undefined)at(q.x,q.y,()=>paper(1.15),Math.sin(t*9+q.a)*.3); for(const q of g.bolts){ zigzag(q.x+30,-20,q.x,q.y,34,'#ffc12e',5,(q.t*30|0)*31+q.x); shape('#fff27a',star4(q.x,q.y,58*q.t/.2,q.x,.25),2.5); }
  for(const q of g.rain)if(q.t>0){ const k=q.t/.4,x=m.x+q.dx+(1-k)*230,y=m.y+q.dy-(1-k)*520; line1(()=>{G.moveTo(x,y);G.lineTo(x+46,y-104)},9,'#b79bff'); line1(()=>{G.moveTo(x,y);G.lineTo(x+30,y-68)},4,'#ffffff'); shape('#ffd23f',star4(x,y,q.big?24:16,t*9,.35),3); }
  if(g.sword){ const q=g.sword,k=Math.min(1,q.t/.5),y=m.y+70-(1-k*k)*760; G.globalAlpha=q.t>1?Math.max(0,(1.3-q.t)/.3):Math.min(1,q.t*8); at(q.x,y,()=>sword(1.75)); if(q.t<.5)line1(oval(q.x,m.y+60,130*(1.4-k),22),4,'#ffc12e'); G.globalAlpha=1; } }
// Ultimate cut-in: the whole-body banner behind a slanted band, with the name in large letters. The game holds still meanwhile.
const FACES={}, SPOT={ilvara:[360,150],nyra:[320,170],saya:[400,270],vesper:[310,190],cassia:[365,180],lumi:[330,235]}; // face on the banner, in a 600 x 1000 frame
const bannerOf=h=>{ const i=FACES[h.sheet]||(FACES[h.sheet]=Object.assign(new Image(),{src:'img/full-'+h.sheet+'.webp'})); return i.complete&&i.naturalWidth?i:null; };
function drawCut(){ const q=g.cut; if(!q)return; const age=1.15-q.t, inn=still?1:1-(1-Math.min(1,age*5))**3, out=still?1:Math.min(1,q.t*6), im=bannerOf(q.hero), h=300, y=150, f=SPOT[q.hero.sheet]||[320,200], z=1.42, cx0=vw*.26; G.globalAlpha=.5*Math.min(inn,out); G.fillStyle='#0e0a18'; G.fillRect(0,0,vw,lowest); G.globalAlpha=out; G.save(); G.translate((1-inn)*-vw,0);
  const band=(d,b)=>()=>{G.moveTo(-60,y+40-d);G.lineTo(vw+60,y-30-d);G.lineTo(vw+60,y+h-40+b);G.lineTo(-60,y+h+30+b);G.closePath()}; paint1(q.col,band(12,12)); paint1('#1f202b',band(0,0)); G.beginPath(); band(0,0)(); G.clip();
  for(let i=0;i<16;i++){ const yy=y-20+i*23,x=((i*397+age*2600)%(vw+500))-300; G.globalAlpha=.35*out; paint1(i%3?q.col:'#ffffff',()=>{G.moveTo(x,yy);G.lineTo(x+260+i%4*60,yy-13);G.lineTo(x+260+i%4*60,yy-11+i%3);G.closePath()}); } G.globalAlpha=out;
  if(im)G.drawImage(im,cx0-f[0]*z+age*26,y+h*.44-f[1]*z,600*z,1000*z); G.restore(); G.font='100px '+LK.font+',"Lilita One",sans-serif'; const s=Math.min(84,vw*.47/G.measureText(q.name).width*100); text(q.name,vw*.97+(1-inn)*400,y+h*.62,s,'#fff','right'); text(short(q.hero.id),vw*.97+(1-inn)*600,y+h*.62-s*1.05,34,'#ffd23f','right'); G.globalAlpha=1; }
function faceIcon(h){ const f=h.faces[0],b=f[0],k=50/Math.max(b[2]-b[0],b[3]-b[1]); if(ART.ready)part(h.sheet,b,(b[0]+b[2])/2,(b[1]+b[3])/2,k); }

/* ---------- on-screen buttons for team, skill and ultimate ---------- */
const big=(s,x,y,z,c)=>text(s,x,y+z*.35,z,c);
// Not usable: the button turns see-through and the seconds are written on it at full strength.
function abilityBtn(q,ult,t,label){ const m=me(),cd=KIT[m.id].cd,off=ult?m.en<ENERGY:m.cd>0,k=ult?m.en/ENERGY:1-m.cd/cd; G.globalAlpha=off?.32:q.dn?1:.92; paint1(off?'#cfc9da':ult?'#ffd23f':'#ffffff',oval(q.x,q.y,q.r*(q.dn?.93:1))); at(q.x,q.y,()=>(ult?ULTART:SKILLART)[m.id](t),0,q.r/30*(off?.8:1)); line1(oval(q.x,q.y,q.r),4,INK); G.globalAlpha=1;
  if(off){ line1(()=>G.arc(q.x,q.y,q.r-2,-Math.PI/2,-Math.PI/2+TAU*k),6,ult?'#ffd23f':'#ffffff'); big(ult?Math.floor(k*100)+'%':Math.ceil(m.cd)+'',q.x,q.y,q.r*(ult?.62:.95),'#fff'); }
  else if(ult){ const r=q.r+7+Math.sin(t*7)*3; line1(oval(q.x,q.y,r),4,'#fff2a8'); for(let i=0;i<3;i++){ const a=t*2.4+i*TAU/3; shape('#fff',star4(q.x+Math.cos(a)*r,q.y+Math.sin(a)*r,9,a,.3),2); } }
  if(label)text(label,q.x+q.r*.72,q.y+q.r*.98,19,'#fff'); }
function faceBtn(q,i,t,label){ const m=g.team[i],on=i===g.a,K=KIT[m.id],wait=!on&&g.swapT>0; G.globalAlpha=wait||g.p.ko>0?.45:1; paint1(on?'#ffd23f':'#2c2740',oval(q.x,q.y,q.r)); G.save(); G.beginPath(); G.arc(q.x,q.y,q.r-3,0,TAU); G.clip(); paint1(on?'#fff1b8':K.col,()=>G.rect(q.x-q.r,q.y-q.r,q.r*2,q.r*2)); at(q.x,q.y+q.r*.08,()=>faceIcon(heroOf(m.id)),0,q.r/29); G.restore(); line1(oval(q.x,q.y,q.r),on?7:4,on?'#ffd23f':INK);
  if(!on){ if(m.cd>0){ line1(()=>G.arc(q.x,q.y,q.r-1,-Math.PI/2,-Math.PI/2+TAU*(1-m.cd/K.cd)),5,'#ffffff'); } else line1(oval(q.x,q.y,q.r-1),5,'#8be04e'); }
  G.globalAlpha=1; if(m.en>=ENERGY)shape('#ffd23f',star4(q.x+q.r*.74,q.y-q.r*.7,14+Math.sin(t*7)*2,t,.36),2.6); if(label)text(label,q.x-q.r*.74,q.y+q.r*.95,20,'#fff'); }
// Everything that is active right now, as small icons with a bar each
function chips(x,y,t){ const L=[[g.verdict,5,SKILLART.rilvara],[g.home,4,SKILLART.rvesper],[g.charged,3,ULTART.rsaya],[g.shield,3,SKILLART.rnyra],[g.moon,7,()=>shape('#8be04e',()=>{G.moveTo(0,-16);G.lineTo(15,1);G.lineTo(6,1);G.lineTo(6,15);G.lineTo(-6,15);G.lineTo(-6,1);G.lineTo(-15,1);G.closePath()},2.6)],[g.full,8,ULTART.rnyra],[g.prism?g.prism.t:0,8,SKILLART.rcassia],[g.kalei,7,ULTART.rcassia],[g.dream,4,SKILLART.rlumi],[g.sleep,4.5,ULTART.rlumi]].filter(a=>a[0]>0); L.slice(0,6).forEach(([v,m,f],i)=>{ const X=x+i*46; paint1('rgba(43,27,61,.6)',rr(X-20,y-19,40,46,9)); at(X,y-1,()=>f(t),0,.78); shape('#fff',rr(X-16,y+19,Math.max(4,32*v/m),5,2),0); }); }
