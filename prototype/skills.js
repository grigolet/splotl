// Skills, ultimates and swapping. One hero fights, two wait; what a hero leaves behind keeps working.
const SWAP=.8, ENERGY=100, LAST={...Object.fromEntries(Object.entries(EFF).map(([k,e])=>[k,e.max])),dream:N.hour.slowT,sleep:N.night.sleep};
const gunOf=id=>save.guns[id]||HEROES[id].sig, loadout=()=>({boss:save.boss,core:save.core,team:save.team.map(id=>[id,gunOf(id)])});
const me=()=>g.team[g.a], has=id=>g.team.some(m=>m.id===id&&!m.dead), alive=()=>g.team.filter(m=>!m.dead), gunNow=id=>{ const m=g.team.find(q=>q.id===id); return m&&m.w.id; };
const bossMid=()=>({x:g.b.x,y:g.b.y+BOSS[g.b.id].mid}), heal=(m,n)=>{ if(!m.dead){ m.hp=Math.min(m.max,m.hp+n*(g.pvp?PVP.heal:1)); if(g.pvp&&g.pvp.relay)for(const v of g.pvp.views)if(v!==g&&v.side===g.side&&v.p.ko<=0&&Math.abs(v.p.x-g.p.x)<420)v.team[0].hp=Math.min(v.team[0].max,v.team[0].hp+n*PVP.heal*.7); } };

// Sturdy: with Tali in the team everyone starts with more health
const maxHp=(id,team)=>{ const m=team.find(q=>q.id===id); return Math.round(HEROES[id].hp*(1+(m&&m.tune&&m.tune.vit||0)*STATS.vit[2]+(team.some(q=>q.id==='tali')?N.sturdy.hp:0))); };
// The living hero with the smallest share of their health: the one Mend will heal
const weakest=()=>alive().reduce((a,m)=>!a||m.hp/m.max<a.hp/a.max?m:a,null), mendFor=()=>{ const m=weakest(); return m&&m.hp<m.max?m:null; };
const someone=()=>!g.b.gone&&g.mobs.includes(g.b); // is there an enemy to aim at
const canSkill=id=>id==='oren'?someone():true; // a skill that would do nothing is not spent
function useSkill(){ const m=me(),p=g.p,id=m.id; if(m.cd>0||p.ko>0||g.ready>0)return; if(!canSkill(id)){ g.msg={t:.9,s:'No enemy here'}; return; } m.cd=HEROES[id].cd; g.casts=(g.casts||0)+1; m.castAt=g.t; charge1(m,8); g.back=null; sfx('skill'); if(!sim)castFx('skill'); const c=bossMid();
  if(id==='ilvara'){ give('verdict'); const S=kit(m); if(someone()){ if(!sim)verdictFx(c.x,c.y); damage(N.verdict.pow,c.x,c.y-30,'help',null,id,{S}); if(!g.b.gone)addMark('burst',id,c.x,c.y,N.verdict.burst,S); } }
  if(id==='rhea'){ give('solar'); sunstroke(); } if(id==='nyra'){ give('moon'); g.shield=N.veil.shield; g.saved=0; g.veilS=kit(m); } if(id==='lumi'){ give('hour'); g.dream=LAST.dream; }
  if(id==='oren'){ give('glass'); cutGlass(N.glass.pow); } if(id==='tali'){ give('ward'); const q=weakest(); heal(q,N.mend.heal); if(!sim)mendFx(g.team.indexOf(q)); } }
// Sunstroke: a straight line from the gun. It hits every enemy it crosses and sets off the Burst on each.
function sunstroke(){ const p=g.p,a=p.aim,x0=p.x,y0=p.y-gunH(p),cx=Math.cos(a),sy=Math.sin(a),S=kit(me()), hit=q=>{ const d=(q.x-x0)*cx+(q.y-y0)*sy; return d>-q.r&&d<N.ray.l&&Math.abs((q.y-y0)*cx-(q.x-x0)*sy)<q.r+N.ray.w; };
  if(!sim)rayFx(x0,y0,a); shake(6); for(const e of g.mobs.slice())if(!e.gone&&!shut(e)&&(parts(e).some(hit)||e.mk.crystal&&onto(e,()=>{ const[x,y]=crystal(); return hit({x,y,r:CR}); })))onto(e,()=>{ const c=bossMid(); damage(N.ray.pow,c.x,c.y-30,'help',null,'rhea',{S}); if(!e.gone)forceBurst('rhea',N.ray.burst,S); burst(c.x,c.y,'#ffc12e',12,460); }); }
// Cut Glass: a Crystal on the side of the target that faces him
function cutGlass(pow){ const c=bossMid(),x=c.x+(Math.sign(g.p.x-c.x)||1)*36,y=c.y-6; damage(pow,c.x,c.y-30,'help',null,'oren'); if(g.b.gone)return; addMark('crystal','oren',x,y); if(!sim)glassFx(x,y); }
function useUlt(){ const m=me(),p=g.p,id=m.id,H=HEROES[id]; if(m.en<ENERGY||p.ko>0||g.ready>0)return; m.en=0; g.ults++; m.castAt=g.t; g.back=null; p.inv=Math.max(p.inv,g.pvp?.4:1); if(!sim)castFx('ult');
  if(!sim){ g.cut={t:1.15,id,name:H.ult[0],col:H.col}; hitstop=.12; sfx('ult'); } const c=bossMid();
  if(id==='ilvara'){ give('reign'); g.sword={t:0,S:kit(m),n:0}; } if(id==='rhea'){ give('blaze'); g.noon={t:0,x:c.x,y:c.y,S:kit(m),n:0}; }
  if(id==='lumi'){ give('night'); g.sleep=g.pvp?PVP.sleep:LAST.sleep; } if(id==='oren'){ give('rose'); if(someone())cutGlass(N.rose.pow); } if(id==='tali')give('haven');
  if(id==='nyra'){ const f=!g.dawn&&!g.pvp&&g.team.find(q=>q.dead); give('full',N.full.dur+(alive().length===g.team.length?N.full.more:0)); for(const q of g.team)heal(q,N.full.heal); if(f){ g.dawn=1; f.dead=false; f.hp=N.dawn; g.msg={t:1.4,s:HEROES[f.id].name+' is back!'}; } } }
function swapTo(i,forced){ const p=g.p,m=g.team[i]; if(i===g.a||!m||m.dead||(!forced&&(g.swapT>0||p.ko>0||g.ready>0)))return; if(!sim)enterFx(i); const o=me(); if(!forced&&o.id==='tali'&&g.relay<=0&&g.t-(g.since||0)>=1){ heal(m,N.warm.heal); charge1(m,N.warm.en); g.relay=N.warm.wait; if(!sim)mendFx(i,1); }
  if(!forced&&o.id==='lumi'&&(g.fled||0)<=g.t&&o.castAt!==undefined&&g.t-o.castAt<=N.escape.in){ g.fled=g.t+N.escape.wait; o.cd=Math.max(0,o.cd-N.escape.cd); charge1(m,N.escape.en); } g.focus=0; o.hot=0; g.since=g.t; g.prev=g.a; g.a=i; g.swapT=g.pvp?PVP.swap:SWAP; g.w=m.w; p.cd=Math.max(p.cd,.12); p.inv=Math.max(p.inv,g.pvp?.2:.3); p.squash=-.3; g.swaps++; burst(p.x,p.y-45,HEROES[m.id].col,8,340); sfx('swap'); }
// The small button next to a waiting hero: she comes in and her ultimate starts at once
function callUlt(i){ const m=g.team[i]; if(!m||m.dead||m.en<ENERGY)return true; if(g.p.ko>0||g.ready>0)return false; if(i!==g.a){ if(g.swapT>0)return false; swapTo(i); if(g.a!==i)return false; } const from=g.prev,came=i!==g.a||g.since===g.t; useUlt(); if(save.comeback&&came&&m.en<ENERGY&&HEROES[m.id].role==='Support'&&g.team[from]&&!g.team[from].dead&&from!==i&&!g.pvp)g.back={i:from,t:1.2}; return true; }
// Energy for ultimates: a little with time, more with hits. The bench gets 70%.
const charge1=(m,n)=>{ if(!m.dead)m.en=Math.min(ENERGY,m.en+n*(has('lumi')?1+N.lull.en:1)); };
function energize(n){ g.team.forEach((m,i)=>charge1(m,n*(i===g.a?1:.7))); }
// What a sword or a sun does once per second, with the strength it had when it was called
function pulse(q,pow,r,by,col){ for(const e of g.mobs.slice())if(!e.gone&&!shut(e)&&parts(e).some(z=>r.y===undefined?Math.abs(z.x-r.x)<z.r+r.r:dist(z.x,z.y,r.x,r.y)<z.r+r.r))onto(e,()=>{ const c=bossMid(); damage(pow,c.x,c.y-50,'help',null,by,{S:q.S,ult:1}); burst(c.x,c.y,col,6,320); }); }
function updateSkills(dt){ const p=g.p,m=bossMid(),rate=has('lumi')?1+N.lull.cd:1; for(const k in LAST){ g[k]=Math.max(0,(g[k]||0)-dt); if(g[k]<=0&&g.st[k])g.st[k]=0; } g.swapT=Math.max(0,g.swapT-dt); g.relay=Math.max(0,g.relay-dt);
  if(g.ready<=0){ for(const q of g.team)q.cd=Math.max(0,q.cd-dt*rate); energize(dt*1.4); if(p.ko<=0)heal(me(),dt*((has('nyra')?N.light.regen:0)+(g.full>0?N.full.regen:0)+(g.ward>0?N.mend.regen:0))); closeCall(dt);
    if(g.back&&(g.back.t-=dt)<=0){ const i=g.back.i; g.back=null; swapTo(i); } }
  if(g.shield>0){ g.shield-=dt; if(g.shield<=0)bubPop(); }
  if(g.sword){ const q=g.sword,D=N.decree; if(q.t===0)q.x=m.x; const was=q.t; q.t+=dt; if(q.t<.5&&someone())q.x=m.x; if(was<.5&&q.t>=.5){ for(const e of near(q.x,D.r))onto(e,()=>{ const c=bossMid(); damage(D.pow,c.x,c.y-60,'help',null,'ilvara',{S:q.S,ult:1}); if(!e.gone)addMark('burst','ilvara',c.x,c.y,D.burst,q.S); }); burst(q.x,m.y,'#ffc12e',40,760); burst(q.x,m.y,'#fff6d0',18,560); sfx('decree'); shake(18); if(!sim)hitstop=.09; }
    if(q.n<D.ticks&&q.t>=1.5+q.n){ q.n++; pulse(q,D.tick,{x:q.x,r:D.r},'ilvara','#ffc12e'); if(!sim){ q.beat=1; shake(3); } } if(q.beat)q.beat=Math.max(0,q.beat-dt*3); if(q.t>.6+D.ticks)g.sword=null; }
  if(g.noon){ const q=g.noon,D=N.noon,was=q.t; q.t+=dt; if(someone()){ const k=q.t<D.at?1:Math.min(1,dt*3); q.x+=(m.x-q.x)*k; q.y+=(m.y-q.y)*k; } // the sun follows its target
    if(was<D.at&&q.t>=D.at){ pulse(q,D.pow,{x:q.x,y:q.y,r:D.r},'rhea','#ffc12e'); burst(q.x,q.y,'#ffc12e',24,620); sfx('slam'); shake(12); if(!sim)hitstop=.06; }
    if(q.n<D.ticks&&q.t>=D.at+1+q.n){ q.n++; pulse(q,D.tick,{x:q.x,y:q.y,r:D.r},'rhea','#ffb52e'); q.beat=1; } if(q.beat)q.beat=Math.max(0,q.beat-dt*3); if(q.t>D.at+.1+D.ticks)g.noon=null; }
  if(!sim)updateSkillFx(dt); }
// The moon shield ends: it strikes, harder and farther if it blocked something
function bubPop(){ const p=g.p,V=N.veil,S=g.veilS; if(g.saved&&g.moon>0)give('moon',g.moon+V.more); if(!sim)veilFx(g.saved); burst(p.x,p.y-30,'#bff0ff',g.saved?16:6,480); sfx('veil'); shake(5); for(const e of near(p.x,g.saved?V.hitR:V.r))onto(e,()=>{ const c=bossMid(); damage(g.saved?V.hitPow:V.pow,c.x,c.y-40,'help',null,'nyra',{S}); burst(c.x,c.y,'#cfd8ff',14,420); }); g.saved=0; }
// The core Close Call: a stack for every second near an enemy
function closeCall(dt){ if(g.c!=='close')return; const p=g.p,on=p.ko<=0&&g.mobs.some(e=>!e.gone&&e.id!=='none'&&Math.abs(e.x-p.x)<NEAR+(g.nearT>0?20:-20)); if(!on){ g.nearT=0; return; } if((g.nearT=(g.nearT||0)+dt)>=1){ g.nearT-=1; give('near'); } }

/* ---------- drawing: icons and the card. What happens in the arena is in skillfx.js ---------- */
const moon=(r,c)=>shape(c,()=>{G.arc(0,0,r,.6,TAU-.6);G.arc(r*.42,0,r*.68,TAU-.95,.95,true);G.closePath()},2.6);
const SKILLART={},ULTART={}; for(const q of CREW){ SKILLART[q]=(z=46)=>icon('s_'+q,z); ULTART[q]=(z=46)=>icon('u_'+q,z); }
// Ultimate card: a slanted strip at the top left with the hero and the name. The fight stays visible and goes on; she cannot be hurt meanwhile.
const BANNER={}, FACEAT={ilvara:[360,150],nyra:[320,170],lumi:[330,235],rhea:[331,128],oren:[312,132],tali:[322,128]}; // face on the banner, in a 600 x 1000 frame
const bannerOf=id=>{ const i=BANNER[id]||(BANNER[id]=Object.assign(new Image(),{src:'img/full-'+id+'.webp'})); return i.complete&&i.naturalWidth?i:null; };
function drawCut(){ const q=g.cut; if(!q)return; const age=1.15-q.t, inn=still?1:1-(1-Math.min(1,age*6))**3, out=still?1:Math.min(1,q.t*6), im=bannerOf(q.id), h=132, y=touch.on?112:252, w=Math.min(560,hw*.4), f=FACEAT[q.id], z=.86, o=G.globalAlpha; G.save(); G.globalAlpha=out; G.translate((1-inn)*-w-40*(1-inn),0);
  const band=(d,b=0)=>()=>{G.moveTo(-40,y-d);G.lineTo(w+46+b,y-d);G.lineTo(w-10+b,y+h+d);G.lineTo(-40,y+h+d);G.closePath()}; paint1(INK,band(10,8)); paint1('#ffc12e',band(6,4)); paint1(q.col,band(0)); G.save(); G.beginPath(); band(0)(); G.clip(); paint1('#1f202b',()=>{G.moveTo(-40,y);G.lineTo(w*.52,y);G.lineTo(w*.42,y+h);G.lineTo(-40,y+h);G.closePath()});
  for(let i=0;i<8;i++){ const yy=y+8+i*17,x=((i*397+age*1900)%(w+300))-200; G.globalAlpha=.3*out; paint1('#ffffff',()=>G.rect(x,yy,130+i%4*40,3)); } G.globalAlpha=out;
  if(im)G.drawImage(im,w*.24-f[0]*z+age*14,y+h*.5-f[1]*z,600*z,1000*z); G.restore(); text(HEROES[q.id].name,w*.98,y+42,26,'#ffd23f','right'); text(q.name,w*.95,y+94,Math.min(50,w*.92/q.name.length),'#fff','right'); G.restore(); G.globalAlpha=o; }
