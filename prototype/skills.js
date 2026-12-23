// Skills, ultimates and swapping. One hero fights, two wait; what a hero leaves behind keeps working.
const SWAP=.8, ENERGY=100, LAST={...Object.fromEntries(Object.entries(EFF).map(([k,e])=>[k,e.max])),dream:N.hour.slowT,sleep:N.night.sleep};
const gunOf=id=>save.guns[id]||HEROES[id].sig, coresOf=id=>save.cores[id]||WORN[id], loadout=()=>({boss:save.boss,team:save.team.map(id=>[id,gunOf(id),coresOf(id)])});
const me=()=>g.team[g.a], has=id=>g.team.some(m=>m.id===id&&!m.dead), alive=()=>g.team.filter(m=>!m.dead), gunNow=id=>{ const m=g.team.find(q=>q.id===id); return m&&m.w.id; };
const bossMid=()=>({x:g.b.x,y:g.b.y+BOSS[g.b.id].mid}), heal=(m,n)=>{ if(!m.dead){ m.hp=Math.min(m.max,m.hp+n*(g.pvp?PVP.heal:1)); if(g.pvp&&g.pvp.relay)for(const v of g.pvp.views)if(v!==g&&v.side===g.side&&v.p.ko<=0&&Math.abs(v.p.x-g.p.x)<420)v.team[0].hp=Math.min(v.team[0].max,v.team[0].hp+n*PVP.heal*.7); } };

const maxHp=m=>Math.round(gear(m,'hp'));
// The living hero with the smallest share of their health: the one Mend will heal
const weakest=()=>alive().reduce((a,m)=>!a||m.hp/m.max<a.hp/a.max?m:a,null), mendFor=()=>{ const m=weakest(); return m&&m.hp<m.max?m:null; };
const someone=()=>!g.b.gone&&g.mobs.includes(g.b); // is there an enemy to aim at
const canSkill=id=>id==='oren'?someone():true; // a skill that would do nothing is not spent
function useSkill(){ const m=me(),p=g.p,id=m.id; if(m.cd>0||p.ko>0||g.ready>0)return; if(!canSkill(id)){ g.msg={t:.9,s:'No enemy here'}; return; } m.cd=HEROES[id].cd; g.casts=(g.casts||0)+1; m.castAt=g.t; charge1(m,8); g.back=null; if(wears('rush',m))give('rush'); if(wears('banner',m))give('banner'); if(wears('supply',m)){ give('supply'); for(const q of alive()){ q.ammo=magOf(q); q.load=0; q.rest=0; } } if(teamWears('catalyst')){ give('catalyst'); for(const q of g.team)charge1(q,CORE.catalyst.en*ENERGY/100); } hangOn(id,0); sfx('skill'); if(!sim)castFx('skill'); const c=bossMid();
  if(id==='ilvara'){ give('verdict'); const S=kit(m); if(someone()){ if(!sim)verdictFx(c.x,c.y); damage(N.verdict.pow,c.x,c.y-30,'help',null,id,{S}); if(!g.b.gone){ addMark('burst',id,c.x,c.y,N.verdict.burst,S); if(knows(id,1)&&weakened(g.b,N.verdict.below)){ const e=g.b; delayed(.35,()=>{ if(!e.gone)onto(e,()=>{ const q=bossMid(); if(!sim)verdictFx(q.x,q.y); damage(N.verdict.again,q.x,q.y-30,'help',null,id,{S}); shake(5); }); }); } } } }
  if(id==='rhea'){ give('solar'); sunstroke(); } if(id==='nyra'){ give('moon'); g.shield=N.veil.shield; g.saved=0; g.veilS=kit(m); } if(id==='lumi'){ give('hour'); g.dream=LAST.dream; }
  if(id==='oren'){ give('glass'); throwGlass(N.glass.pow); } if(id==='tali'){ give('ward'); mendOne(); if(knows(id,1))for(const q of alive())if(q!==mended)bowl(q,N.mend.more); } }
// Sunstroke: a straight line from the gun. It hits every enemy it crosses and sets off the Burst on each.
function sunstroke(){ const p=g.p,a=p.aim,x0=p.x,y0=p.y-gunH(p),cx=Math.cos(a),sy=Math.sin(a),S=kit(me()), hit=q=>{ const d=(q.x-x0)*cx+(q.y-y0)*sy; return d>-q.r&&d<N.ray.l&&Math.abs((q.y-y0)*cx-(q.x-x0)*sy)<q.r+N.ray.w; };
  if(!sim)rayFx(x0,y0,a); shake(6); for(const e of g.mobs.slice())if(!e.gone&&!shut(e)&&(parts(e).some(hit)||e.mk.crystal&&onto(e,()=>{ const[x,y]=crystal(); return hit({x,y,r:CR}); })))onto(e,()=>{ const c=bossMid(); damage(N.ray.pow,c.x,c.y-30,'help',null,'rhea',{S}); if(!e.gone)forceBurst('rhea',N.ray.burst+(knows('rhea',1)?N.ray.more:0),S); burst(c.x,c.y,'#ffc12e',12,460); }); }
// Who throws or shoots something out of a jump stays in the air for that long: [skill, ultimate] in seconds
const HANG={rhea:[.45,.9],oren:[.35,.75]}, hangOn=(id,u)=>{ const p=g.p; if(HANG[id]&&!p.ground)p.hang=HANG[id][u]; };
const delayed=(t,fn)=>g.late.push({t,fn}); // something that happens a moment after a skill
const weakened=(b,k)=>b.hp!==null?b.hp<b.max*k:!!g.timed&&g.t>=DUR*(1-k); // a boss without health counts as weak in the last part of the fight
// Mend. What is too much for a bowl becomes a barrier
let mended=null; function bowl(q,n){ if(!q||q.dead)return; const over=q.hp+n*(g.pvp?PVP.heal:1)-q.max; heal(q,n); if(over>0&&knows('tali',1)){ q.guard=Math.min(N.mend.guard*(g.pvp?PVP.heal:1),(q.guard||0)+over); q.guardT=N.mend.guardT; } }
function mendOne(){ mended=weakest(); bowl(mended,N.mend.heal); if(!sim)mendFx(g.team.indexOf(mended)); }
// A barrier takes the damage first. Returns what is left of it
const throughGuard=(m,d)=>{ if(!(m.guard>0))return d; const a=Math.min(m.guard,d); m.guard-=a; if(m.guard<=0&&!sim)burst(g.p.x,g.p.y-40,'#bff5d8',12,320); return d-a; };
// Cut Glass and Rose Window: glass that flies in a straight line and stays in the enemy as a Crystal. left: how many enemies it still goes through
function throwGlass(pow,rose){ const p=g.p,a=p.aim; g.glassy.push({x:p.x+Math.cos(a)*30,y:p.y-gunH(p)+Math.sin(a)*30,a,pow,rose:rose?1:0,left:!rose&&knows('oren',2)?1:0,met:[],S:kit(mate('oren')||me()),age:0,go:0,r:N.glass.r*(rose?1.8:1)}); if(!sim)sfx('shard'); }
function flyGlass(dt){ if(!g.glassy.length)return; for(const q of g.glassy){ q.age+=dt; if(q.from&&q.age<0)continue; const d=N.glass.speed*dt; for(let k=0;k<2&&!q.dead;k++){ q.x+=Math.cos(q.a)*d/2; q.y+=Math.sin(q.a)*d/2; q.go+=d/2; const h=targets().find(z=>!q.met.includes(z.e)&&(!q.only||q.only===z.e)&&dist(z.x,z.y,q.x,q.y)<z.r+q.r); if(h)onto(h.e,()=>glassHit(q,h.e)); } if(q.go>N.glass.l||q.y>FLOOR+30||q.y<-400)q.dead=1; } g.glassy=g.glassy.filter(q=>!q.dead); }
function glassHit(q,e){ q.met.push(e); damage(q.pow,q.x,q.y-24,'help',null,'oren',{S:q.S,ult:q.rose}); if(!e.gone)addMark('crystal','oren',q.x,q.y); if(!sim)glassFx(q.x,q.y); shake(q.rose?9:4); if(q.left-->0)return; q.dead=1;
  if(q.rose===1&&knows('oren',3)){ const c=bossMid(), L=g.mobs.filter(o=>o!==e&&!o.gone&&!shut(o)).map(o=>[o,onto(o,bossMid)]).filter(z=>dist(z[1].x,z[1].y,q.x,q.y)<N.rose.r).sort((m,n)=>dist(m[1].x,m[1].y,q.x,q.y)-dist(n[1].x,n[1].y,q.x,q.y)).slice(0,N.rose.more); for(const[o,z]of L)g.glassy.push({only:o,x:q.x,y:q.y,a:Math.atan2(z.y-q.y,z.x-q.x),pow:N.rose.morePow,rose:2,left:0,met:[e],S:q.S,age:0,go:0,r:N.glass.r}); } }
function useUlt(){ const m=me(),p=g.p,id=m.id,H=HEROES[id]; if(m.en<ENERGY||p.ko>0||g.ready>0)return; m.en=0; g.ults++; m.castAt=g.t; g.back=null; if(wears('rush',m))give('rush'); if(wears('banner',m))give('banner'); p.inv=Math.max(p.inv,g.pvp?.4:1); hangOn(id,1); if(!sim)castFx('ult');
  if(!sim){ g.cut={t:1.15,id,name:H.ult[0],col:H.col}; hitstop=.12; sfx('ult'); } const c=bossMid();
  if(id==='ilvara'){ give('reign'); g.sword={t:0,S:kit(m),n:0}; } if(id==='rhea'){ give('blaze'); if(knows(id,3))m.cd=Math.min(m.cd,N.noon.cd); g.noon={t:0,x:c.x,y:c.y,S:kit(m),n:0}; }
  if(id==='lumi'){ give('night'); g.sleep=g.pvp?PVP.sleep:LAST.sleep; if(knows(id,3))for(const e of g.mobs.slice())if(!e.gone&&!shut(e))onto(e,()=>{ const q=bossMid(); addMark('haunt',id,q.x,q.y,N.night.haunt); }); } if(id==='oren'){ give('rose'); if(someone())throwGlass(N.rose.pow,1); } if(id==='tali'){ give('haven'); if(knows(id,3))delayed(N.haven.at,()=>{ if(alive().length)mendOne(); }); }
  if(id==='nyra'){ const f=!g.dawn&&!g.pvp&&g.team.find(q=>q.dead); give('full',N.full.dur+(alive().length===g.team.length?N.full.more:0)); for(const q of g.team)heal(q,N.full.heal); if(f){ g.dawn=1; f.dead=false; f.hp=N.dawn; g.msg={t:1.4,s:HEROES[f.id].name+' is back!'}; } } }
function swapTo(i,forced){ const p=g.p,m=g.team[i]; if(i===g.a||!m||m.dead||(!forced&&(g.swapT>0||p.ko>0||g.ready>0)))return; if(!sim)enterFx(i); const o=me(); if(!forced&&o.id==='tali'&&g.relay<=0&&g.t-(g.since||0)>=1){ heal(m,N.warm.heal); charge1(m,N.warm.en); g.relay=N.warm.wait; if(!sim)mendFx(i,1); }
  if(!forced&&o.id==='lumi'&&(g.fled||0)<=g.t&&o.castAt!==undefined&&g.t-o.castAt<=N.escape.in){ g.fled=g.t+N.escape.wait; o.cd=Math.max(0,o.cd-N.escape.cd); charge1(m,N.escape.en); } g.focus=0; o.hot=0; g.tempo=g.deadeye=g.rush=0; if(!forced&&teamWears('baton'))give('baton'); g.since=g.t; g.prev=g.a; g.a=i; g.swapT=g.pvp?PVP.swap:SWAP; g.w=m.w; p.cd=Math.max(p.cd,.12); p.inv=Math.max(p.inv,g.pvp?.2:.3); p.squash=-.3; g.swaps++; burst(p.x,p.y-45,HEROES[m.id].col,8,340); sfx('swap'); }
// The small button next to a waiting hero: she comes in and her ultimate starts at once
function callUlt(i){ const m=g.team[i]; if(!m||m.dead||m.en<ENERGY)return true; if(g.p.ko>0||g.ready>0)return false; if(i!==g.a){ if(g.swapT>0)return false; swapTo(i); if(g.a!==i)return false; } const from=g.prev,came=i!==g.a||g.since===g.t; useUlt(); if(save.comeback&&came&&m.en<ENERGY&&HEROES[m.id].role==='Support'&&g.team[from]&&!g.team[from].dead&&from!==i&&!g.pvp)g.back={i:from,t:1.2}; return true; }
// Energy for ultimates: a little with time, more with hits. The bench gets 70%.
const charge1=(m,n)=>{ if(!m.dead)m.en=Math.min(ENERGY,m.en+n); };
function energize(n){ g.team.forEach((m,i)=>charge1(m,n*(i===g.a?1:.7))); }
// What a sword or a sun does once per second, with the strength it had when it was called
function pulse(q,pow,r,by,col){ for(const e of g.mobs.slice())if(!e.gone&&!shut(e)&&parts(e).some(z=>r.y===undefined?Math.abs(z.x-r.x)<z.r+r.r:dist(z.x,z.y,r.x,r.y)<z.r+r.r))onto(e,()=>{ const c=bossMid(); damage(pow,c.x,c.y-50,'help',null,by,{S:q.S,ult:1}); burst(c.x,c.y,col,6,320); }); }
function updateSkills(dt){ const p=g.p,m=bossMid(),rate=g.night>0&&knows('lumi',3)?1+N.night.fast:1; if(g.late.length){ const L=g.late; g.late=[]; for(const q of L)(q.t-=dt)<=0?q.fn():g.late.push(q); } for(const q of g.team)if(q.guard>0&&(q.guardT-=dt)<=0)q.guard=0; flyGlass(dt); for(const k in LAST){ g[k]=Math.max(0,(g[k]||0)-dt); if(g[k]<=0&&g.st[k])g.st[k]=0; } g.swapT=Math.max(0,g.swapT-dt); g.relay=Math.max(0,g.relay-dt);
  if(g.ready<=0){ for(const q of g.team)q.cd=Math.max(0,q.cd-dt*rate); energize(dt*1.4); if(p.ko<=0)heal(me(),dt*((g.full>0?N.full.regen:0)+(g.ward>0?N.mend.regen:0))); 
    if(g.back&&(g.back.t-=dt)<=0){ const i=g.back.i; g.back=null; swapTo(i); } }
  if(g.shield>0){ g.shield-=dt; if(g.shield<=0)bubPop(); }
  if(g.sword){ const q=g.sword,D=N.decree; if(q.t===0)q.x=m.x; const was=q.t; q.t+=dt; if(q.t<.5&&someone())q.x=m.x; if(was<.5&&q.t>=.5){ for(const e of near(q.x,D.r))onto(e,()=>{ const c=bossMid(); damage(D.pow,c.x,c.y-60,'help',null,'ilvara',{S:q.S,ult:1}); if(!e.gone)addMark('burst','ilvara',c.x,c.y,D.burst,q.S); }); burst(q.x,m.y,'#ffc12e',40,760); burst(q.x,m.y,'#fff6d0',18,560); sfx('decree'); shake(18); if(!sim)hitstop=.09; }
    if(q.n<D.ticks&&q.t>=1.5+q.n){ q.n++; pulse(q,D.tick,{x:q.x,r:D.r},'ilvara','#ffc12e'); if(!sim){ q.beat=1; shake(3); } if(q.n===D.ticks&&knows('ilvara',3))for(const e of near(q.x,D.r))onto(e,()=>{ const c=bossMid(); if(!sim)burst(c.x,c.y,'#ffc12e',18,560); forceBurst('ilvara',MARKS.burst.max,q.S); }); } if(q.beat)q.beat=Math.max(0,q.beat-dt*3); if(q.t>.6+D.ticks)g.sword=null; }
  if(g.noon){ const q=g.noon,D=N.noon,was=q.t; q.t+=dt; if(someone()){ const k=q.t<D.at?1:Math.min(1,dt*3); q.x+=(m.x-q.x)*k; q.y+=(m.y-q.y)*k; } // the sun follows its target
    if(was<D.at&&q.t>=D.at){ pulse(q,D.pow,{x:q.x,y:q.y,r:D.r},'rhea','#ffc12e'); burst(q.x,q.y,'#ffc12e',24,620); sfx('slam'); shake(12); if(!sim)hitstop=.06; }
    if(knows('rhea',2)&&was<D.at+D.gap&&q.t>=D.at+D.gap){ pulse(q,D.again,{x:q.x,y:q.y,r:D.r},'rhea','#fff0b8'); burst(q.x,q.y,'#fff6d0',22,700); ring(q.x,q.y,D.r,'#ffd23f',.4,'blast'); sfx('slam'); shake(10); if(!sim)hitstop=.05; }
    if(q.n<D.ticks&&q.t>=D.at+1+q.n){ q.n++; pulse(q,D.tick,{x:q.x,y:q.y,r:D.r},'rhea','#ffb52e'); q.beat=1; } if(q.beat)q.beat=Math.max(0,q.beat-dt*3); if(q.t>D.at+.1+D.ticks)g.noon=null; }
  if(!sim)updateSkillFx(dt); }
// The moon shield ends: it strikes, harder and farther if it blocked something
function bubPop(){ const p=g.p,V=N.veil,S=g.veilS; if(g.saved&&knows('nyra',1)){ if(g.moon>0)give('moon',g.moon+V.more); heal(me(),V.heal); charge1(me(),V.en); } if(!sim)veilFx(g.saved); burst(p.x,p.y-30,'#bff0ff',g.saved?16:6,480); sfx('veil'); shake(5); for(const e of near(p.x,g.saved?V.hitR:V.r))onto(e,()=>{ const c=bossMid(); damage(g.saved?V.hitPow:V.pow,c.x,c.y-40,'help',null,'nyra',{S}); burst(c.x,c.y,'#cfd8ff',14,420); }); g.saved=0; }
// The core Close Call: a stack for every second near an enemy

/* ---------- drawing: icons and the card. What happens in the arena is in skillfx.js ---------- */
const moon=(r,c)=>shape(c,()=>{G.arc(0,0,r,.6,TAU-.6);G.arc(r*.42,0,r*.68,TAU-.95,.95,true);G.closePath()},2.6);
const SKILLART={},ULTART={}; for(const q of CREW){ SKILLART[q]=(z=46)=>icon('s_'+q,z); ULTART[q]=(z=46)=>icon('u_'+q,z); }
// Ultimate card: a slanted strip at the top left with the hero and the name. The fight stays visible and goes on; she cannot be hurt meanwhile.
const BANNER={}, FACEAT={ilvara:[360,150],nyra:[320,170],lumi:[330,235],rhea:[375,248],oren:[312,132],tali:[322,128]}; // face on the banner, in a 600 x 1000 frame
const bannerOf=id=>{ const i=BANNER[id]||(BANNER[id]=Object.assign(new Image(),{src:'img/full-'+id+'.webp'})); return i.complete&&i.naturalWidth?i:null; };
function drawCut(){ const q=g.cut; if(!q)return; const age=1.15-q.t, inn=still?1:1-(1-Math.min(1,age*6))**3, out=still?1:Math.min(1,q.t*6), im=bannerOf(q.id), h=132, y=touch.on?112:252, w=Math.min(560,hw*.4), f=FACEAT[q.id], z=.86, o=G.globalAlpha; G.save(); G.globalAlpha=out; G.translate((1-inn)*-w-40*(1-inn),0);
  const band=(d,b=0)=>()=>{G.moveTo(-40,y-d);G.lineTo(w+46+b,y-d);G.lineTo(w-10+b,y+h+d);G.lineTo(-40,y+h+d);G.closePath()}; paint1(INK,band(10,8)); paint1('#ffc12e',band(6,4)); paint1(q.col,band(0)); G.save(); G.beginPath(); band(0)(); G.clip(); const dark=()=>{G.moveTo(-40,y);G.lineTo(w*.57,y);G.lineTo(w*.47,y+h);G.lineTo(-40,y+h);G.closePath()}; paint1('#1f202b',dark);
  for(let i=0;i<8;i++){ const yy=y+8+i*17,x=((i*397+age*1900)%(w+300))-200; G.globalAlpha=.3*out; paint1('#ffffff',()=>G.rect(x,yy,130+i%4*40,3)); } G.globalAlpha=out;
  if(im){ G.beginPath(); dark(); G.clip(); G.drawImage(im,w*.24-f[0]*z+age*14,y+h*.5-f[1]*z,600*z,1000*z); } G.restore(); text(HEROES[q.id].name,w*.98,y+42,26,'#ffd23f','right'); text(q.name,w*.95,y+94,Math.min(50,w*.92/q.name.length),'#fff','right'); G.restore(); G.globalAlpha=o; }
