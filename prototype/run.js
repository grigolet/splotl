// Runs: several stages, one after the other. Expedition (a card after every stage, saved after each) and Challenge (one clock, health carries over). The pages are in pages.js.
let RUN=null; // the challenge being played: {kind:'chal',ch,picks,i,used}. The running expedition is kept in the save: P.run
const EVEN=Object.fromEntries(TUNES.map(k=>[k,1])); // the sliders of the workshop do not count here
const planTeam=ids=>(ids||save.team).filter(mayHero).map(id=>[id,gunOf(id),coresOf(id),mythOf(gunOf(id)),enhOf(id)]);
const COINS=[[0,20],[5,30],[10,40],[15,50],[20,70],[25,90],[30,110]], coinsFor=p=>{ let v=20; for(let i=1;i<COINS.length;i++){ const[a,x]=COINS[i-1],[b,y]=COINS[i]; if(p>=a)v=x+(y-x)*Math.min(1,(p-a)/(b-a)); } return Math.round(v); }, SEALS=[[10,100],[20,200],[30,350]];
const PART=[30,40,50,60,70,80], partsOf=q=>q.boss?6:q.hard?3:1;
function goRun(level,o,quick){ initAudio(); stageCheck=null; newStage(level,null,{...EVEN,...o}); g.run=o.run; if(o.limit)g.limit=o.limit; if(!still)g.ready=COUNT*3+(quick?.7:.55); release(); beat=0; state='play'; camF=g.stage.cam.x; g.team.forEach(m=>{ bannerOf(m.id); winArt(m.id); dazeArt(m.id); }); show(null); document.activeElement&&document.activeElement.blur();
  if(g.run==='exp')curtain('Stage '+g.stage.L.number,g.stage.L.name); else if(g.run==='chal'&&!RUN.i)curtain(RUN.ch.name,'4 scenes, '+mmss(limitOf())); }

/* ---------- Expedition ---------- */
// Team, partner, weapons and cores stay as they are until the chapter ends or is reset (rounds 50 and 51). What was empty at the start can still be filled: a pistol gives way to a weapon, a hero without cores gets some.
// Mythic and the enhancements are not a choice but progress: they count from the next stage on
const runTeam=()=>{ const r=P.run; return r.team||(r.team=[...(inPlan()?save.team:save.other&&save.other.team||save.team)].filter(h=>P.heroes.includes(h))); };
// P.run.gear: hero -> [weapon, [cores]]. The pistol and no cores are the empty places
function runGear(){ const r=P.run,L=runTeam(),G=r.gear=r.gear||{},at=inPlan()?save:save.other||save, held=()=>new Set(Object.values(G).map(q=>q[0]).filter(w=>w!=='pistol')); for(const h of L){ const q=G[h]=G[h]||['pistol',[]]; if(q[0]==='pistol'){ const w=(at.guns||{})[h]; if(w&&P.guns.includes(w)&&!held().has(w))q[0]=w; } if(!q[1].length)q[1]=[...(at.cores||{})[h]||[]]; } return G; }
const runGun=id=>(runGear()[id]||['pistol'])[0], runCores=id=>(runGear()[id]||[0,[]])[1], runSel=()=>runTeam().map(id=>[id,runGun(id),runCores(id),mythOf(runGun(id)),enhOf(id)]);
// New cards: so often per chapter. They count for an offer as well as for the last card of the deck, which goes back for a new offer after a defeat
const DRAWS=c=>c?5:3;
// A new deck (round 54): all cards go back and are chosen again, one offer for each stage up to the present one. So often per chapter; partner, team and stage stay. r.redeal: there are still cards to choose before the fight
const NEWDECKS=10, decksLeft=()=>P.run?P.run.decks??NEWDECKS:0, mayRedeal=()=>!!P.run&&P.run.i>0&&P.run.cards.length>0&&decksLeft()>0;
function newDeck(){ if(!mayRedeal())return; const r=P.run; r.decks=decksLeft()-1; r.cards=[]; r.draws=DRAWS(r.c); r.seed=1+(Math.random()*1e9|0); r.redeal=1; offerNow(); store(); }
function startExpedition(c,threat=0){ P.run={c,threat:P.done[c]?threat:0,pal:P.pal,team:save.team.filter(mayHero),i:0,cards:[],offer:null,seed:1+(Math.random()*1e9|0),draws:DRAWS(c),decks:NEWDECKS,tries:0,t:0}; runGear(); offerNow(); store(); }
const lastStage=r=>r.i>=CHAPTERS[r.c].stages.length-1;
function offerNow(no=[]){ const r=P.run,k=r.redeal?r.cards.length:r.i,q=CHAPTERS[r.c].stages[k-1]; r.offer=drawCards(r.cards,runSel(),q&&q.hard?4:3,r.seed+k*97+r.draws*7919,r.pal||'',no); }
function takeCard(id){ const r=P.run,was=cardSteps(r.cards,r.pal||'').map(s=>s.family+s.step), out=[0,0]; if(!r.offer||!r.offer.includes(id))return null; r.cards.push(id); r.offer=null; if(r.redeal){ if(r.cards.length<=r.i)offerNow(); else delete r.redeal; } if(!P.cards[id]){ P.cards[id]=1; out[1]+=10; } for(const s of cardSteps(r.cards,r.pal||'')){ const k=s.family+s.step; if(!was.includes(k)&&!P.fams[k]){ P.fams[k]=1; out[1]+=15; } } store(); return out[1]?earn(0,out[1]):null; }
function redraw(){ const r=P.run; if(!r||!r.offer||r.draws<1)return; const no=r.offer; r.draws--; offerNow(no); store(); }
// The card of this stage goes back, for another offer
const maySwap=()=>{ const r=P.run; return !!r&&!r.offer&&r.draws>0&&r.cards.length===r.i+1; };
function swapLast(){ if(!maySwap())return; const r=P.run,old=r.cards.pop(); r.draws--; offerNow([old]); store(); }
function playStage(quick){ const r=P.run,C=CHAPTERS[r.c],mods=[cardMods(r.cards,r.pal||'')]; if(C.rule&&C.rule.mod)mods.push(C.rule.mod); mods.push(growth(r.c,C.stages[r.i],r.threat||0)); goRun(chapterStage(r.c,r.i),{threat:r.threat||0,team:runSel(),hard:C.hard,mods,run:'exp'},quick); }
// Back to any stage that was won: the cards from there on are given back. Before stage i there are i cards in the deck
function backTo(i){ const r=P.run; if(!r||i>=r.i||i<0)return; r.i=i; r.cards=r.cards.slice(0,i); if(r.log)r.log=r.log.slice(0,i); r.lost=-1; offerNow(); store(); }

/* ---------- Challenge ---------- */
const bestOf=id=>P.best[id]||{pts:-1,t:0};
function startChallenge(ch,picks){ RUN={kind:'chal',ch,picks,i:0,used:0,log:[],rival:recordTry(ch.id)||logOf(ch.id)[0]||null,pts:hurdleScore(picks,chalTier())}; goRun(ch.scenes[0],{team:planTeam(),hard:0,mods:[hurdleMods(picks)],run:'chal',limit:hurdleTime(picks)}); prepareScene(); }
// Get the next pictures while the fight is on. Keep the current scenery until both sides can be drawn.
function prepareScene(){ const S=g.stage; if(sim||!S.L.next)return; const L=LEVELS[S.L.next]; S.loading=true; loadPlace(L.place).then(()=>{ S.loading=false; }); }
// Both floors are solid on the crossing. The handoff moves the camera and hero together back to local coordinates.
function crossScene(){ const S=g.stage; freeCamera(); S.crossing=true; S.next=LEVELS[S.L.next]; S.join=(S.L.w+CHALSTEP)/2; S.arrive=CHALSTEP+rushStart(S.next); g.hi=S.arrive+22; g.foes=[]; g.shots=[]; g.want=null; seat();
  buildTerrain(S.L.id+'walk'); if(!sim){ drawTerrain(S.L.id); if(S.next.boss)S.waiting=enemy(S.next.boss,{x:1160,t:.9}); } }
function walkScene(dt){ const S=g.stage,c=S.cam,p=g.p; S.t+=dt; updateEnemies(dt); seat();
  const fire=input.fire; input.fire=input.buddy=input.recall=input.pal=input.ult=false; input.swap=input.combo=-1; updatePlayer(dt); input.fire=fire;
  // The old victory pause allowed 1.5 seconds of recovery, however long the player waits.
  if(S.t<=1.5)updateSkills(dt);
  const a=arenaBox(0,S.L.w)[0],b=clamp(S.arrive-vw/2,...arenaBox(CHALSTEP,W)),lead=Math.min(490,vw*.28);
  if(S.loading){ p.x=Math.min(p.x,S.L.w-22); return; }
  damp(c,clamp(p.x+lead-vw/2,a,b),.46,dt,1200);
  if(p.x>=S.arrive&&c.x+Math.max(0,(vw-S.next.w)/2-ARENA_PAD)>=S.join+90)g.done=1; }
function nextScene(){ const r=RUN,S=g.stage; if(!r||g.run!=='chal'||g.over!==null||!S.next||!g.done)return false;
  splitNow(); (r.sum=r.sum||[]).push({...tallyOf(),s:{}}); const old=g,p=old.p; r.used+=S.at; r.i++; if(old.falls)r.fell=1; if(old.hits)r.hit=1;
  const limit=hurdleTime(r.picks)-r.used; newStage(S.next.id,null,{...old.sel,mods:[hurdleMods(r.picks)],limit}); g.run='chal'; g.limit=limit; g.ready=0;
  g.team.forEach((m,j)=>{ const q=old.team[j]; m.dead=q.dead; m.hp=q.dead?0:Math.min(m.max,q.hp); m.en=q.en; m.cd=q.cd; m.fell=q.fell; if(r.i===2){ const h=tw('heal',m.max*.6); if(m.dead||m.hp<h){ m.dead=false; m.hp=Math.max(m.hp,Math.round(h)); } } });
  if(r.i===2)g.msg={t:1.4,s:'Your team is healed'}; g.a=g.team[old.a].dead?g.team.findIndex(m=>!m.dead):old.a; g.w=me().w; g.src={...old.src}; g.stage.seen=g.team.map(m=>[m.hp,m.dead]);
  for(const k of['y','vx','vy','ground','air','phase','face','aim','coyote','buf','drop','dash','dcd','duck','squash'])g.p[k]=p[k];
  g.stage.cam={...S.cam,x:S.cam.x-CHALSTEP}; seat(); prepareScene(); return true; }

/* ---------- the end ---------- */
function runDone(){ state='done'; release(); const won=g.over===null,S=g.stage; if(S.L.rush)g.t=rushTime(); if(won)winTitles(...titlesOfRun()); if(g.run==='chal')return chalDone(won); if(g.run==='exp')return expDone(won); if(g.run==='room')return roomDone(won); return storyDone(won); }
function chalDone(won){ if(won)splitNow(); const tried=keepTry(won),r=RUN,t=r.used+g.t,b=bestOf(r.ch.id),recordWas=b.try,out={title:won?r.pts+(r.pts===1?' point':' points'):g.timeup?'Time is up':'Team down',top:won?r.ch.name:`${r.ch.name}, ${r.pts} points`,line:won?mmss(t):`Scene ${r.i+1} of ${r.ch.scenes.length}`,again:()=>startChallenge(r.ch,r.picks),change:()=>challengePage(r.ch.id),grow:!won&&b.pts<0}; let c=0,x=0,feat=null; if(won){ feat=featOf([...r.sum||[],tallyOf()],{k:'chal',id:r.ch.id,pts:r.pts,picks:{...r.picks},s:r.log.map(q=>q[0]),t}); const was=chalTier(),nx=CHALLENGES[CHALLENGES.indexOf(r.ch)+1],shut=nx&&!chalOpen(nx); c=coinsFor(r.pts); x=25; for(const[n,v]of SEALS)if(r.pts>=n&&b.pts<n)c+=v; if(r.pts>b.pts||r.pts===b.pts&&t<b.t){ P.best[r.ch.id]={pts:r.pts,t,team:g.team.map(m=>m.id),picks:r.picks,try:tried,feat}; out.record=1; cry('record'); acctBest(r.ch.id,r.pts,t); } if(shut)out.fresh=nx; if(chalTier()>was)out.note=`${shut?nx.name+' is waiting for you. ':''}${HURDLES.filter(h=>h.need===chalTier()&&!h.twist).length} new penalties, ${HURDLES.filter(h=>h.need===chalTier()&&h.twist).length} new pacts, and room for ${chalTier()===1?'your first pact':chalTier()+' pacts'}.`; } out.splits=[tried,r.rival,r.rival&&r.rival===recordWas?'Against your record':'Against your last try']; out.feat=feat; const e=c||x?earn(c,x):null; store(); if(feat)return featPage(feat,()=>endPage(out,e)); endPage(out,e); }
function expDone(won){ const r=P.run,C=CHAPTERS[r.c],q=C.stages[r.i],last=lastStage(r); r.t+=g.t; if(!won){ r.tries++; r.lost=r.i; store(); return endPage({title:g.timeup?'Time is up':'Team down',top:`Chapter ${r.c+1}, stage ${r.i+1}`,line:g.timeup?`${rushLeft()} left`:mmss(g.t),again:()=>playStage(1),change:()=>expeditionPage(),retry:'Retry stage '+(r.i+1),swap:maySwap()?()=>{ swapLast(); cardPage(); }:null,deck:mayRedeal(),note:'Same stage, same deck.'+(maySwap()?' Swap card: choose your last card again.':'')+(mayRedeal()?' New deck: choose all cards again.':'')},null); }
  const n=partsOf(q),was=r.threat||0,pay=[Math.round(PART[r.c]*n*(1+THREAT.coins*was)),q.boss?96:q.hard?48:16]; (r.log=r.log||[])[r.i]={...tallyOf(),t:Math.round(g.t*10)/10}; if(!last){ const e=earn(...pay); r.i++; offerNow(); store(); return cardPage({t:g.t,e}); } const b=P.done[r.c],feat=featOf(r.log,{k:'exp',c:r.c,th:was,tries:r.tries,cards:r.cards,t:r.t}),old=b&&b.feat,better=!old||was>old.th||was===old.th&&(r.tries<old.tries||r.tries===old.tries&&feat.t<old.t); P.done[r.c]={feat:better?feat:old,tries:b?Math.min(b.tries,r.tries):r.tries,cards:r.cards,n:(b?b.n:0)+1,threat:Math.max(b&&b.threat||0,was)}; P.chapter=Math.max(P.chapter,Math.min(CHAPTERS.length-1,r.c+1)); const e=earn(...pay),cards=r.cards; P.run=null; store(); featPage(feat,()=>endPage({feat,title:'Chapter '+(r.c+1)+' complete',top:C.name+(was?`, Threat ${was}`:''),line:r.tries===1?'1 retry':r.tries+' retries',cards,change:()=>expeditionPage(),next:r.c+1<CHAPTERS.length?()=>expeditionPage(r.c+1):null},e)); }
function storyDone(won){ const id=g.stage.L.id,o=OPENING[P.step],first=!P.story[id]&&!P.paid[id],q=starsOf(g.stage.L,g.t,g.falls).map(Number); if(!won)return endPage({title:'Team down',top:g.stage.L.name,line:mmss(g.t),again:()=>playStory(id,stageCheck),change:()=>storyPage(id)},null);
  const b=P.story[id],prior=starsHave(id),earned=q.map((v,i)=>+(v||prior[i])); P.story[id]={t:b?Math.min(b.t,g.t):g.t,won:earned,stars:earned.filter(Boolean).length}; const e=earn(first?100:20,first?100:25); if(o&&o.stage===id)P.step++; store(); endPage({title:mmss(g.t),top:g.stage.L.name,stars:q,level:g.stage.L,change:menu,next:P.step<OPENING.length?openingGo:null,again:P.step<OPENING.length?null:()=>playStory(id)},e); }
function playStory(id,from){ const o=OPENING[P.step],n=o&&o.stage===id?o.team:0; stageCheck=from||null; initAudio(); newStage(id,from,{...EVEN,team:planTeam(),hard:0,mods:SOLO[Math.min(save.team.length,n||3)]?[SOLO[Math.min(save.team.length,n||3)]]:[]}); g.run='story'; release(); beat=0; state='play'; camF=g.stage.cam.x; save.team.forEach(bannerOf); show(null); curtain(g.stage.L.name,'Long stage'); document.activeElement&&document.activeElement.blur(); }
function openingGo(){ const o=OPENING[P.step]; if(!o)return menu(); if(o.school)return startSchool({plan:o.school}); playStory(o.stage); }
