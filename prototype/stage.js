// Stages: run, fight in an arena, run on. A stage is data; everything below the table works for any stage.
// w: width of the world. target: seconds for the third star. boss: which one waits at the end, hp: its health. place: scenery (places.js). music: track (sound.js).
// heal: where a quiet light stands, one or several. scenes: {name, lo, hi, way, waves, layout, props, tint}
//   lo, hi: the arena. way: who waits before it, [[hero x that calls them, id, how, extra], ...]. waves: [[id, how, extra], ...]
//   how: 'L' or 'R' = walks in from that side, a number 0..1 = falls in at that share of the arena. extra: any field of the enemy (hp, now: attacks at once)
//   layout: platforms [x from lo, y, w, h]. props: things behind the platforms [kind, x from lo, size]. tint: [colour, strength] of the light
// Chapter 1 was decided by the council: docs/council/round14/decision.md
const LEVELSRC={ quay:{ name:'The Silent Quay', sub:'Stage 1', w:6160, tough:2.05, target:95, place:'quay', heal:[4230], scenes:[
  { name:'Slipway', lo:820, hi:2220, tint:['#ffb060',0], way:[[330,'skid',.0,{x:1040}],[470,'skid',.0,{x:1330}]],
    waves:[[['skid','R'],['skid','R'],['skid','L']],[['skid','L'],['skid','R'],['chime',.5],['skid','R']]],
    layout:[[-330,440,190,40],[190,416,220,46],[990,416,220,46]], props:[['post',-560,1],['post',-120,1],['post',1530,1],['arch',700,1]] },
  { name:'Customs', lo:2670, hi:4070, tint:['#ffb060',.13], way:[[2300,'piper','R',{hp:160,now:1,x:2990}]],
    waves:[[['piper','R'],['piper','L'],['skid','R']],[['piper','L'],['piper','R'],['skid','L'],['skid','R'],['chime',.5]]],
    layout:[[90,430,190,46],[1120,430,190,46],[540,330,320,46]], props:[['post',-330,1],['post',-90,1],['pipes',330,.8],['pipes',1000,.8],['post',1500,1]] },
  { name:'Boathouse', lo:4520, hi:5920, tint:['#d8623a',.2], way:[],
    waves:[[['door','R']],[['door','L'],['piper','R'],['skid','R'],['skid','L']],[['precentor',.72]]],
    layout:[[-290,430,190,40],[230,416,220,46],[950,416,220,46],[600,270,200,40]], props:[['pipes',120,1.15],['pipes',520,1],['pipes',860,1.25],['pipes',1240,.9],['post',-90,1]] } ] },

 causeway:{ name:'The Lantern Causeway', sub:'Stage 2', w:6160, tough:2.2, target:110, place:'causeway', music:'causeway', heal:[4230], scenes:[
  { name:'Lantern Gate', lo:820, hi:2220, tint:['#ff9a5a',.0], way:[[380,'skid','R',{x:900}],[560,'vane','R',{x:1250}]],
    waves:[[['censer','R'],['skid','L']],[['censer','L'],['skid','R'],['skid','L'],['piper','R']]],
    layout:[[-330,430,200,40],[120,430,260,46],[570,330,260,46],[1020,430,260,46]], props:[['lanternpole',-420,1],['festarch',640,1],['stall',250,1],['lanternpole',1180,1],['stall',1560,1]] },
  { name:'Silk Row', lo:2670, hi:4070, tint:['#ff9a5a',0.08], way:[[2350,'vane','R',{x:2950}]],
    waves:[[['vane',.35],['vane',.7]],[['vane',.5],['piper','R'],['censer','L']],[['censer','R'],['vane',.3],['skid','L'],['piper','R']]],
    layout:[[-260,440,190,40],[200,420,230,46],[970,420,230,46],[590,300,220,40]], props:[['stall',-340,1],['lanternpole',40,1],['stall',700,1],['lanternpole',1300,1]] },
  { name:'Toll House', lo:4520, hi:5920, tint:['#ff9a5a',0.16], way:[],
    waves:[[['door','R'],['censer','L']],[['vane',.5],['piper','L'],['censer','R'],['skid','R']],[['cantrix',.68]]],
    layout:[[-290,430,190,40],[150,430,240,46],[1010,430,240,46],[580,330,240,46]], props:[['lanternpole',-300,1],['festarch',700,1.05],['stall',1180,1],['lanternpole',80,1]] } ] },

 foundry:{ name:'The Iron Court', sub:'Stage 3, hard', w:6160, tough:2.9, target:165, place:'foundry', music:'foundry', heal:[2420,4230], scenes:[
  { name:'Slag Pit', lo:820, hi:2220, tint:['#ff5a30',.0], way:[[420,'mortar','R',{x:1150}]],
    waves:[[['mortar','R'],['door','L']],[['herald','R'],['skid','R'],['skid','L'],['piper','R']],[['precentor',.7],['herald','L']]],
    layout:[[-320,430,190,40],[190,416,220,46],[990,416,220,46],[600,300,200,40]], props:[['anvil',-330,1],['ladle',60,1],['anvil',1180,1],['mould',1530,1]] },
  { name:'Casting Hall', lo:2670, hi:4070, tint:['#ff5a30',0.08], way:[],
    waves:[[['herald','R'],['mortar','L'],['vane',.5],['censer','R']],[['marshal','R'],['herald','L'],['skid','L']]],
    layout:[[130,420,240,46],[1030,420,240,46],[580,320,240,46]], props:[['mould',-320,1],['anvil',420,1],['ladle',1290,1]] },
  { name:'The Great Mould', lo:4520, hi:5920, tint:['#ff5a30',0.14], way:[],
    waves:[[['marshal','R'],['piper','L'],['vane',.5]],[['cantrix',.7],['precentor',.25]],[['marshal','L'],['mortar','R'],['herald','R']]],
    layout:[[-290,430,190,40],[130,420,240,46],[1030,420,240,46],[580,310,240,46]], props:[['ladle',-300,1],['mould',60,1],['anvil',720,1],['mould',1340,1]] } ] },

 ramparts:{ name:'The Moonlit Ramparts', sub:'Stage 4', w:7240, tough:2.35, target:130, place:'ramparts', music:'ramparts', heal:[5330], scenes:[
  { name:'Banner Walk', lo:1240, hi:2640, tint:['#4a6ad0',.0], way:[[300,'skid','R',{x:760}],[420,'vane','R',{x:980}],[700,'piper','R',{x:1300}],[860,'skid','L',{x:800}]],
    waves:[[['door','R'],['mortar','L']],[['vane',.35],['vane',.65],['piper','R'],['skid','L']]],
    layout:[[-760,430,200,40],[-330,350,200,40],[190,416,220,46],[990,416,220,46]], props:[['brazier',-820,1],['standard',-420,1],['brazier',90,1],['standard',700,1],['brazier',1310,1]] },
  { name:'Clock Terrace', lo:3500, hi:4900, tint:['#4a6ad0',0.08], way:[[2820,'censer','R',{x:3260}],[3000,'vane','R',{x:3500}],[3160,'vane','L',{x:3100}]],
    waves:[[['chime',.3],['chime',.7],['skid','R']],[['herald','R'],['vane',.5],['skid','L'],['piper','R']],[['mortar','L'],['censer','R'],['chime',.5]]],
    layout:[[-560,430,200,40],[-240,340,190,40],[130,430,240,46],[1030,430,240,46],[590,310,220,40]], props:[['standard',-440,1],['brazier',40,1],['standard',330,1],['standard',1000,1],['brazier',1340,1]] },
  { name:'Citadel Gate', lo:5600, hi:7000, tint:['#4a6ad0',.0], way:[],
    waves:[[['door','R'],['door','L'],['mortar','R']],[['herald','L'],['censer','R'],['vane',.5],['piper','L']],[['marshal','R'],['herald','L']]],
    layout:[[-290,430,190,40],[150,420,230,46],[1020,420,230,46],[590,300,220,40]], props:[['brazier',-250,1],['standard',120,1],['brazier',480,1],['brazier',920,1],['standard',1280,1]] } ] },

 gate:{ name:'The Old Stone', sub:'Boss', w:1760, target:120, place:'gate', music:'gate', boss:'monolith', hp:26000, scenes:[
  { name:'The Sea Gate', lo:0, hi:1760, tint:['#7a5ae0',0], way:[], waves:[[['boss']]], layout:[], props:[['runestone',150,1],['dolmen',620,1],['wreck',1180,1],['runestone',1590,1]] } ] } }; // one screen wide: the Monolith measures its attacks from the edges of the world
// The boss brings the platforms of its own arena
{ const G1=LEVELSRC.gate.scenes[0]; G1.layout=BOSS.monolith.layout.map(q=>[...q]); }
for(const id in LEVELSRC){ const L=LEVELSRC[id]; LEVELS[id]=Object.assign(L,{id,layout:L.scenes.flatMap(s=>s.layout.map(([x,...q])=>[s.lo+x,...q]))}); }
if(!save.stages)save.stages={}; if(!save.mode)save.mode='stage'; if(!save.level)save.level='quay'; // best run of each stage: {t, falls, stars}
const STAGE1='quay', CHAPTER=['prologue','quay','causeway','foundry','ramparts','gate'], heals=L=>[].concat(L.heal||[]), MOSTMOBS=5, GLIDE=1.6; let stageCheck=null; // the gate to try again from
// Stands in for "no enemy": auto aim, skills and marks need something to point at. It is never in g.mobs, so nothing can hit it.
BOSS.none={ x:900,y:FLOOR-70,mid:0,top:-900,body:[],shadow:()=>0,tip:'',parts:()=>[],draw(){},foe(){} };
BOSS.crab.big=1;
const bossName=e=>(BOSSES.find(o=>o.id===e.id)||BOSS[e.id]).name, mmss=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');

/* ---------- starting, and starting again from a gate ---------- */
function newStage(id,from,sel){ const L=LEVELS[id]; if(L.exp)from=stageCheck=null; newGame({...loadout(),...sel,boss:'none',level:id}); const none=g.b, i=from?from.i:0, x=i?L.scenes[i-1].hi-240:200; none.gone=1; g.mobs=[]; g.p.x=x; g.timed=false; g.falls=0; g.taken=0;
  g.stage={L,i,phase:'walk',t:0,none,queue:[],wait:0,way:0,wave:-1,gate:0,opened:-9,healed:0,look:1,cam:{x:0,v:0,soft:.5},seen:g.team.map(m=>[m.hp,m.dead])}; const S=g.stage;
  if(from){ for(const k of['t','falls','taken','hits','bursts','doubles','ults','dodges','score'])g[k]=from[k]; g.src={...from.src}; g.team.forEach((m,j)=>{ const q=from.team[j]; if(q&&q.id===m.id){ m.hp=Math.max(q.hp,m.max*.6); m.en=q.en; } }); S.healed=from.healed; } // everyone stands again, with at least 60% health; time and falls stay
  g.lo=i?L.scenes[i-1].lo:0; g.hi=L.scenes[i].hi; seat(); S.cam.x=clamp(x-vw/2,...camBox(0,W)); if(L.rush)rushReady(); g.ready=from?.7:COUNT*3; g.b0={}; lookX=S.cam.x+vw/2; g.msg=null; S.seen=g.team.map(m=>[m.hp,m.dead]); return g; }
function startStage(from){ if(levelNow()==='prologue')return startSchool(from); initAudio(); stageCheck=from||null; newStage(from&&from.level||levelNow(),from); release(); beat=0; state='play'; camF=g.stage.cam.x; CREW.forEach(bannerOf); show(null); document.activeElement&&document.activeElement.blur(); }
const play=()=>save.mode!=='boss'?startStage():start(), again=()=>g.stage&&g.stage.finished?menu():g.stage?startStage(g.over!==null?stageCheck:null):start();

/* ---------- the rules of a run ---------- */
const seat=()=>{ const n=g.stage.none,p=g.p; n.x=p.x+p.face*420; n.y=p.y-70; g.b=n; }; // the stand-in walks ahead of the hero
const nobody=()=>!g.mobs.some(e=>!e.gone);
const unseen=()=>!g.mobs.some(e=>!e.gone&&!shut(e));
const TOUGH=5, ELITE=1.25; // health of the servants times this, and of the elites again. Each stage has its own factor on top: tough
function callMob([id,how,o={}]){ const S=g.stage,A=S.L.scenes[S.i],w=A.hi-A.lo, side=how==='L'?-1:1, drop=typeof how==='number', x=o.x||(drop?A.lo+w*how:0), out=S.L.rush?w/2+50:Math.max(w/2+150,vw/2+80), c=(A.lo+A.hi)/2, e=enemy(id,{...o,hp:(o.hp||BOSS[id].hp)*TOUGH*(ELITES.includes(id)?ELITE:1)*(S.L.tough||1)*foeTimes(id,'hp',g)*tw('foehp',1,id)});
  e.state='enter'; e.f=-side; if(id==='chime'){ e.tx=x||c; e.x=e.tx; e.y=-190; e.drop=1; } else if(drop){ e.tx=e.x=x; e.y=-210; e.drop=1; } else { e.x=S.phase==='walk'?x+520:c+side*out; e.tx=x||(side<0?A.lo+110+rnd(70):A.hi-110-rnd(70)); } g.mobs.push(e); return e; }
// The boss walks in. While it does, walkIn moves it instead of its own step. BOSS[id].enter(b,k,dt) may do it more beautifully (k: 0 to 1).
const WALKIN=2.4;
function callBoss(){ const S=g.stage,L=S.L,id=L.boss,A=S.L.scenes[S.i],e=enemy(id,{hp:L.hp*TOUGH*foeTimes(id,'hp',g)*tw('foehp',1,id)}); e.home=Math.min(A.hi-340,A.lo+1160); e.x=A.hi+260; e.walkin=WALKIN; g.mobs.push(e); cue('bell3'); shake(8); return e; }
function walkIn(b,dt){ const k0=1-b.walkin/WALKIN; b.walkin=Math.max(0,b.walkin-dt); const k=1-b.walkin/WALKIN,B=BOSS[b.id],A=g.stage.L.scenes[g.stage.i]; if(B.enter)B.enter(b,k,dt); else { const at=q=>A.hi+260+(b.home-A.hi-260)*(1-(1-q)**1.6); b.x=at(k); b.walk+=dt*11; b.f=-1; if((k*6|0)!==(k0*6|0)){ shake(5); dust(b.x,6,240); } } if(b.walkin<=0){ b.walkin=0; b.state='idle'; b.t=.9; } }
// Everyone who still stands gets back to 60% health, and the fallen come back
function mendAll(k=.6){ for(const m of g.team){ if(m.dead){ m.dead=false; m.hp=0; } m.hp=Math.max(m.hp,Math.round(m.max*k)); } g.msg={t:1.6,s:'The light mends your team'}; cue('gate'); if(!sim){ burst(g.p.x,g.p.y-40,'#ffe08a',20,420); nova&&ring(g.p.x,g.p.y-40,150,'#fff0b8',.5); } }
function lockArena(){ const S=g.stage,A=S.L.scenes[S.i],c=S.cam; if(S.crossing){ S.walked=g.t-S.used; S.crossing=false; } S.phase='glide'; S.t=0; S.wave=-1; S.locked=1; S.shut=g.t; g.lo=A.lo; g.hi=A.hi; c.x0=c.x; c.v0=c.v; c.k=0; cue('gate'); S.way=99;
  for(const e of g.mobs)if(!e.gone&&e.state!=='enter'&&(e.x<g.lo+30||e.x>g.hi-30)){ e.state='enter'; e.drop=0; e.tx=clamp(e.x,g.lo+90,g.hi-90); } else if(e.state==='enter')e.tx=clamp(e.tx,g.lo+90,g.hi-90); }
function openGate(){ const S=g.stage,L=S.L,p=g.p; cue('bell'+Math.min(4,S.i)); cue('gate'); S.locked=0; S.opened=g.t; S.openX=L.exp?[g.hi]:[g.lo,g.hi]; S.cam.soft=1.25; S.look=0; shake(5); S.phase='walk'; S.t=0; S.i++; S.way=0; S.from=p.x; g.hi=L.scenes[S.i].hi; if(!sim)for(let i=0;i<16;i++)bit(S.openX[S.openX.length-1],FLOOR-rnd(420),rnd(200,-200),-rnd(120),i%2?'#ffe08a':'#ffffff',rnd(10,5),.7);
  if(L.exp){ S.wave=-1; S.crossing=true; S.cam.soft=.45; return; }
  stageCheck={level:L.id,i:S.i,healed:S.healed,src:{...g.src},team:g.team.map(m=>({id:m.id,hp:m.hp,en:m.en}))}; for(const k of['t','falls','taken','hits','bursts','doubles','ults','dodges','score'])stageCheck[k]=g[k]; }
function stageHealth(){ const S=g.stage; g.team.forEach((m,i)=>{ const q=S.seen[i]; if(m.hp<q[0]-.01)g.taken+=q[0]-m.hp; if(m.dead&&!q[1])g.falls++; q[0]=m.hp; q[1]=m.dead; }); }
function updateStage(dt){ if(g.stage.L.school)return updateSchool(dt); const S=g.stage,L=S.L,p=g.p,A=L.scenes[S.i]; glideCam(dt);
  stageHealth();
  if(g.sleep>0){ for(const e of g.mobs)if(e.gone){ e.t+=dt; e.left-=dt; } g.mobs=g.mobs.filter(e=>!e.gone||e.left>0); } // what is beaten falls apart even while the rest sleeps
  if(g.ready>0||g.over!==null){ if(unseen())seat(); return; } if(S.used!==undefined&&!S.crossing&&S.at===undefined)S.used=g.t-(S.walked||0); S.t+=dt; S.wait-=dt; const n=g.mobs.filter(e=>!e.gone).length;
  if(S.queue.length&&S.wait<=0&&g.sleep<=0&&n<MOSTMOBS){ const q=S.queue.shift(); S.wait=.38; q[0]==='boss'?callBoss():callMob(q); }
  if(S.phase==='walk'){ while(S.way<A.way.length&&p.x>A.way[S.way][0])S.queue.push(A.way[S.way++].slice(1));
    if(p.x>(heals(L)[S.healed]??1e9)){ S.healed++; mendAll(); } if(p.x>A.lo+150)lockArena(); }
  else if(S.phase==='glide'){ if(S.t>(L.exp?.35:GLIDE*.85)){ S.phase='fight'; S.t=0; S.wait=0; } }
  else if(S.phase==='fight'){ if(!S.queue.length&&S.wait<=0&&nobody()){ if(++S.wave<A.waves.length){ const w=A.waves[S.wave],boss=w[0][0]==='boss'; S.queue=w.slice(); S.wait=L.rush?.3:S.wave?.7:.1; if(boss){ S.wait=2.6; S.toll=0; } S.t=0; } else { S.phase='calm'; S.t=0; } }
    if(S.toll!==undefined&&S.toll<3&&S.t>.35+S.toll*.75){ cue('bell'+S.toll++); shake(4+S.toll*2); for(const r of[180,330])ring((A.lo+A.hi)/2,200,r,'#ecc8ff',.8); } }
  else if(S.phase==='calm'){ for(const f of g.foes)burst(f.x,f.y,'#ecc8ff',4,150); g.foes=[]; const last=S.i===L.scenes.length-1; if(!last&&S.t>.6)openGate(); else if(last){ if(S.t>.5&&!S.won){ S.won=1; cue('bell4'); } if(S.t>(L.rush?1.5:2.4))g.done=1; } }
  if(unseen())seat(); }

/* ---------- the camera ---------- */
// It follows the hero with weight, as in every fight (camGo in view.js). In an arena it may look only a little past the gates.
const damp=(c,to,T,dt,cap)=>{ const o=2/T,x=o*dt,e=1/(1+x+.48*x*x+.235*x*x*x),d=clamp(c.x-to,-cap*T,cap*T),q=(c.v+o*d)*dt,goal=c.x-d; c.v=(c.v-o*q)*e; c.x=goal+(d+q)*e; };
function glideCam(dt){ const S=g.stage,c=S.cam,p=g.p,A=S.L.scenes[S.i];
  c.soft+=(CAMT-c.soft)*Math.min(1,dt*1.1); const[a,b]=S.locked?camBox(A.lo,A.hi):camBox(0,W); const glide=S.phase==='glide'; damp(c,clamp(p.x-vw/2,a,b),glide?S.L.exp?.32:.9:c.soft,dt,glide&&S.L.exp?2200:900); }
const stageCam=()=>g.stage.cam.x;

/* ---------- drawing ---------- */
const hexMix=(a,b,k)=>{ const p=hex(a),q=hex(b); return'#'+p.map((v,i)=>Math.round(v+(q[i]-v)*k).toString(16).padStart(2,'0')).join(''); };
// The light changes slowly on the way from one arena to the next
function stageBack(t){ const S=g.stage,L=S.L.scenes,m=cam+vw/2; let a=L[0].tint,b=a,k=0; for(let i=1;i<L.length;i++){ const x0=(L[i-1].lo+L[i-1].hi)/2,x1=(L[i].lo+L[i].hi)/2; if(m>x0){ a=L[i-1].tint; b=L[i].tint; k=clamp((m-x0)/(x1-x0),0,1); } } const q=k*k*(3-2*k); alpha(a[1]+(b[1]-a[1])*q,()=>paint1(hexMix(a[0],b[0],q),()=>G.rect(cam-60,-SKY-60,vw+120,H+SKY+400))); }
// The pixel look knows a fixed set of colours. The sky needs its own shades for each light, or it turns to noise.
for(const L of Object.values(LEVELSRC))if(L.place==='quay')for(const{tint:[c,k]}of L.scenes)if(k)for(const q of['#72beea','#86c7f2','#a1d7f5','#b8dcf3','#d7ebf1','#fff7e9','#f8cbb4','#eee3eb','#c9dfea','#b5cbd9'])for(const z of[k*.5,k])PALS.day.push(hexMix(q,c,z));
// Things standing on the quay, part of the painted ground: flat, darker and cooler than everything you can touch
const HAZE=['#a4b7c6','#869bb1','#6b8aa8','#c2d3dc'], hz=(c,p)=>{ paint1(c,p); line1(p,2.2,HAZE[2]); }, box=(x,y,w,h)=>()=>G.rect(x,y,w,h);
const PROP={ post(){ hz(HAZE[1],box(-5,-190,10,190)); hz(HAZE[0],box(-14,-14,28,14)); line1(()=>{G.moveTo(0,-184);G.quadraticCurveTo(40,-196,44,-160);},4,HAZE[2]); hz(HAZE[0],()=>{G.moveTo(30,-128);G.lineTo(36,-160);G.lineTo(52,-160);G.lineTo(58,-128);G.closePath();}); paint1('#fff0b8',star4(44,-140,10,0,.4)); },
  pipes(){ for(const[x,h,w]of[[-78,230,30],[-40,310,34],[0,380,38],[42,290,34],[80,210,30]]){ hz(HAZE[0],box(x-w/2,-h,w,h)); paint1(HAZE[3],box(x-w/2+4,-h+4,6,h-8)); paint1(HAZE[1],box(x+w/2-9,-h+3,7,h-6)); paint1('#c4b69b',box(x-w/2+1,-h+26,w-2,8)); paint1(HAZE[2],()=>{G.moveTo(x-w*.26,-70);G.lineTo(x,-100);G.lineTo(x+w*.26,-70);G.closePath();}); } hz(HAZE[1],box(-108,-34,216,34)); },
  arch(){ for(const d of[-1,1]){ hz(HAZE[0],box(d*96-13,-250,26,250)); paint1(HAZE[3],box(d*96-9,-246,6,240)); hz(HAZE[1],box(d*96-20,-18,40,18)); } hz(HAZE[0],()=>{G.moveTo(-128,-250);G.lineTo(-104,-282);G.lineTo(104,-282);G.lineTo(128,-250);G.closePath();}); line1(()=>{G.moveTo(0,-250);G.lineTo(0,-226);},4,HAZE[2]); hz('#c4b69b',()=>{G.moveTo(-18,-226);G.lineTo(18,-226);G.quadraticCurveTo(24,-180,40,-166);G.lineTo(-40,-166);G.quadraticCurveTo(-24,-180,-18,-226);G.closePath();}); paint1('#ddcdb0',box(-38,-173,76,4)); } };
function drawProps(L,x0,x1){ if(!L.scenes||!ART.ready)return; for(const s of L.scenes)for(const[k,x,z]of s.props||[]){ const X=s.lo+x; if(X>x0-300&&X<x1+300)at(X,FLOOR,()=>PROP[k](),0,z); } }
// Gate of light: bars that rise out of the ground, with diamonds that travel up. Violet while shut, golden while it dissolves
function drawGate(x,k,gold,t){ if(k<=0)return; const h=FLOOR+SKY+40,c=gold?'#ffe08a':'#c25ee2',l=gold?'#ffffff':'#ecc8ff',H1=h*eo(k); alpha(.26,()=>paint1(c,()=>G.rect(x-15,FLOOR-H1,30,H1))); for(const d of[-15,15])for(const[w,q]of[[7,INK],[3.4,c]])line1(()=>{G.moveTo(x+d,FLOOR);G.lineTo(x+d,FLOOR-H1);},w,q); line1(()=>{G.moveTo(x,FLOOR);G.lineTo(x,FLOOR-H1);},3,l);
  for(let i=0;i<8;i++){ const y=FLOOR-((i*92+turn(t*46))%736); if(FLOOR-y<H1)at(x,y,()=>{ shape(c,gem(0,0,13,Math.PI/2),3); paint1(l,gem(0,0,5,Math.PI/2)); }); } shape('#c48222',()=>{G.moveTo(x-30,FLOOR);G.lineTo(x-21,FLOOR-17);G.lineTo(x+21,FLOOR-17);G.lineTo(x+30,FLOOR);G.closePath();},3.4); }
function drawStage(t){ const S=g.stage,L=S.L; if(S.locked){ const k=clamp((g.t-S.shut)/(L.exp?.35:.55),0,1); drawGate(g.lo,k,0,t); drawGate(g.hi,k,0,t); } else if(S.openX){ const k=1-(g.t-S.opened)/(L.exp?.45:.7); if(k>0)for(const x of S.openX)drawGate(x,Math.min(1,k),1,t); }
  if(L.school)drawSchool(t); for(const[i,x]of heals(L).entries())if(Math.abs(x-cam-vw/2)<vw){ const on=S.healed<=i; if(on)for(const[w,a]of[[74,.16],[44,.22],[16,.4]])alpha(a+.03*Math.sin(t*3),()=>beam(x,-SKY-40,FLOOR,w,'#fff0b8')); alpha(on?1:.45,()=>{ line1(()=>G.ellipse(x,FLOOR+2,70,12,0,0,TAU),7,INK); line1(()=>G.ellipse(x,FLOOR+2,70,12,0,0,TAU),3.6,'#ffe08a'); }); if(on)for(let i=0;i<5;i++){ const q=(turn(t)*.35+i/5)%1; alpha(Math.min(1,(1-q)*2),()=>{ const X=x+Math.sin(i*2.4+t)*42,Y=FLOOR-20-q*250; paint1('#c48222',star4(X,Y,19,0,.38)); paint1(i%2?'#ffe08a':'#ffffff',star4(X,Y,14,0,.36)); }); } } }
// Clock, one diamond per arena, the way on, and the health of the boss
function stageHud(t){ if(g.stage.L.school)return schoolHud(t); if(g.stage.L.rush)return rushHud(t); plate(hw/2-60,10,120,58); text(mmss(g.t),hw/2,38,26,'#fff'); stageDiamonds(hw/2,54); bossBar(t); wayOn(t); }
function stageDiamonds(mid,y){ const S=g.stage,n=S.L.scenes.length; for(let i=0;i<n;i++){ const x=mid+(i-(n-1)/2)*24,on=i<S.i||S.won; paint1(INK,gem(x,y,7.5)); paint1(on?'#ffd23f':i===S.i&&S.locked?'#c25ee2':'#6d6878',gem(x,y,5)); } }
function wayOn(t){ const S=g.stage;
  if(S.phase==='walk'&&S.i&&nobody()&&!S.queue.length&&g.over===null&&g.p.x<S.L.scenes[S.i].lo+(S.L.exp?150:100)){ const x=hw*.7+(still?0:Math.sin(t*6)*9),y=250; at(x,y,()=>{ shape('#ffc12e',poly(-46,-15,4,-15,4,-36,48,0,4,36,4,15,-46,15),6); }); text('Go',x-8,y-44,40,'#fff'); } }

/* ---------- result ---------- */
const starsOf=(L,t,falls)=>[true,falls===0,t<=L.target], starRow=(q,z=30)=>pic(q.length*36,34,()=>q.forEach((on,i)=>shape(on?'#ffd23f':'#4a4666',star4((i-(q.length-1)/2)*36,0,16,0,.42),3)),'stars');
function stageDone(){ if(g.stage.L.school)return schoolDone(); if(g.run)return runDone(); state='done'; release(); show('done'); const S=g.stage,L=S.L; if(S.at)g.t=S.at; const lost=g.over!==null,A=L.scenes[S.i]; const q=starsOf(L,g.t,g.falls),n=q.filter(Boolean).length,best=save.stages[L.id]; let fresh=false;
  if(!lost){ fresh=!best||g.t<best.t; save.stages[L.id]={t:fresh?g.t:best.t,falls:Math.min(g.falls,best?best.falls:99),stars:Math.max(n,best?best.stars:0)}; store(); }
  $('verdict').textContent=lost?g.timeup?`Time is up: ${L.name}`:`Your team fell: ${A.name}`:`${L.sub} cleared: ${L.name}`; $('score').replaceChildren(mmss(g.t),...(lost?[]:[starRow(q)])); const falls=g.falls===1?'1 hero fell':g.falls?g.falls+' heroes fell':'Nobody fell';
  $('versus').textContent=lost?(stageCheck?`From the gate you go on with ${mmss(stageCheck.t)} on the clock.`:L.rush?`${rushLeft()} ${rushLeft()===1?'enemy was':'enemies were'} still standing.`:'Beat an arena to reach a gate.'):`${falls}. ${fresh?best?'New best time!':'First time through!':'Your best is '+mmss(best.t)+'.'} ${n<3?q[1]?`Third star: under ${mmss(L.target)}.`:'A star for a run where nobody falls.':'All three stars!'}`;
  $('again').textContent=lost&&stageCheck?'Try again from the gate':'Again'; const nx=L.rush&&!lost&&rushNext(L.id); $('afresh').hidden=!(lost&&stageCheck||nx); $('afresh').textContent=nx?'Next: '+nx[1]+'-'+nx[2]:'From the start'; fates(); damageBars(); $('facts').textContent=`${falls}. Hit ${g.hits} times, ${Math.round(g.taken)} health lost, dodged ${g.dodges}. ${g.kills||0} enemies beaten, ${g.bursts} Burst${g.bursts===1?'':'s'}.`; $('time').hidden=true; $('timeh').textContent='This run'; const now=save.stages[L.id]; $('gridh').textContent='Stars'; $('grid').innerHTML=[['Finished',!lost],['Nobody fell',!lost&&q[1]],['Under '+mmss(L.target),!lost&&q[2]]].map(([s,on])=>`<li><b>${on?'Yes':'Not yet'}</b> ${s}</li>`).join('')+(now?`<p>Best time ${mmss(now.t)}, best stars ${now.stars} of 3</p>`:''); $('done').scrollTop=0; }
