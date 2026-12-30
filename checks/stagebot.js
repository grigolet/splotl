// A bot runs through a stage without drawing. For checks (checks/stage.py) and for balance. care: how often it reacts rightly to a warning (0 to 1). fire: share of the time it shoots; 1 is a machine, a person is nearer .6.
// The later servants (mobs2.js): what a warned player does. Returns where to run; x: where the bot wants to go
const DODGE2={ away(p,c,R){ let s=Math.sign(p.x-c)||1; if(c+s*R<g.lo+30||c+s*R>g.hi-30)s=-s; return s; },
  censer:(e,p,x)=>e.state==='tele'&&Math.abs(p.x-e.lock)<100?DODGE2.away(p,e.lock,100):x,
  vane:(e,p,x)=>['tele','dive'].includes(e.state)&&Math.abs(p.x-e.lock)<120?Math.sign(e.x-p.x)||1:x, // under it
  herald:(e,p,x)=>e.state==='tele'&&Math.abs(p.x-e.x)<150?DODGE2.away(p,e.x,150):x, mortar:(e,p,x)=>x,
  marshal(e,p,x){ const d=(p.x-e.x)*e.f; if(e.state==='tele'&&e.next==='stamp'&&d>-30&&d<205)return DODGE2.away(p,e.x+e.f*90,115); if(p.ground&&d>0&&(e.state==='charge'&&d-LANCE<607*.2||e.state==='wheel'&&e.flip&&e.t<.12&&d<LANCE+70))input.jump=true; return x; },
  cantrix(e,p,x){ if((e.state==='tele'&&e.t<.25||e.state==='beam')&&(p.x-e.x)*e.f>30){ input.down=true; return 0; } return x; },
  orb:(e,p,x)=>e.fuse<1.1&&Math.abs(p.x-e.x)<135?DODGE2.away(p,e.x,135):x,
  foes(p,x,ok){ for(const f of g.foes){ if(f.k==='fire'&&ok(f,1)){ const d=p.x-f.x; if(Math.abs(d)<100)return Math.sign(d)||1; if(Math.abs(d)<135&&Math.sign(x)===-Math.sign(d))x=0; } }
    const S=g.foes.filter(f=>f.k==='shell'); if(S.length&&ok(S[0].src,'s'+S[0].src.wind)){ const free=q=>!g.foes.some(f=>(f.k==='shell'||f.k==='fire')&&Math.abs(f.x-q)<(f.k==='fire'?90:62)); if(free(p.x))return 0; for(let d=8;d<220;d+=8)for(const s of[1,-1])if(p.x+s*d>g.lo+30&&p.x+s*d<g.hi-30&&free(p.x+s*d))return s; } return x; } };
// Somebody who knows the rules (round 34). The numbers in PRO were found by trying thousands of fights (checks/tunebot.py), not guessed.
// stay: seconds the main hero stays at least. dwell: seconds a support stays at most. goal: marks before it leaves. fresh: a mark with less time left is due. load: a reload longer than this is spent with the others.
// help: how many effects of the supports the main hero waits for with the ultimate. sick: below this share of health somebody else comes. pace: seconds between two decisions
const PRO={stay:1.6,dwell:2.5,goal:5,fresh:2,load:.2,help:1,sick:.36,pace:.12};
function proBot(q=PRO){ let wait=0; return(since,none)=>{ if((wait-=DT)>0)return since; wait=q.pace*(.6+.8*Math.random()); const T=g.team,m=me(),go=i=>{ if(i<0||i===g.a||g.swapT>0||T[i].dead||!onTime(.2)&&m.hp>m.max*.3)return since; input.swap=i; return 0; };
  const dps=T.findIndex(x=>!x.dead&&HEROES[x.id].role==='DPS'),lead=dps<0?T.findIndex(x=>!x.dead):dps, lone=T.filter(x=>!x.dead).length<2, helps=Object.keys(EFF).filter(k=>EFF[k].by&&!EFF[k].self&&g[k]>2).length, want=x=>({wound:q.goal,haunt:q.goal,crystal:1})[x.w.mark]||0, marked=x=>{ const k=x.w.mark,M=g.mk[k]; return !want(x)||!!M&&M.n>=want(x)&&M.t>q.fresh; };
  if(palReady()&&!none)input.pal=true; if(none)return g.a===lead?since:go(lead);
  const ready=(x,i)=>i!==lead&&!x.dead&&(x.en>=ENERGY||x.id!=='ilvara'&&x.cd<=0), hurt_=weakest(), low=m.hp<m.max*q.sick;
  // what this hero has to give
  if(m.en>=ENERGY&&onTime(.2)&&(g.a!==lead||lone||helps>=q.help||!T.some((x,i)=>ready(x,i)))){ input.ult=true; return since; }
  if(m.id==='ilvara'){ if(crownBot())input.buddy=true; } else if(wiseSkill(m)&&(onTime(.2)||m.id==='casimir')&&(m.id!=='tali'||hurt_&&hurt_.hp<hurt_.max*.8||!(g.ward>=1)))input.buddy=true;
  if(lone)return since; if(low){ const L=T.map((x,i)=>i).filter(i=>i!==g.a&&!T[i].dead&&T[i].hp/T[i].max>m.hp/m.max+.15).sort((a,b)=>T[b].hp/T[b].max-T[a].hp/T[a].max); if(L.length)return go(L[0]); }
  const due=()=>{ let i=T.findIndex(ready); if(i<0)i=T.findIndex((x,j)=>j!==lead&&!x.dead&&!marked(x)&&!(x.load>.2)); return i; };
  if(g.a===lead){ if(reloading(m)&&m.load>q.load){ const i=due(); return go(i>=0?i:T.findIndex((x,j)=>j!==lead&&!x.dead&&!(x.load>.2))); } return since>q.stay?go(due()):since; }
  const wait4=T[lead].load>.25; if(m.cd<=0&&m.id!=='tali'&&since<q.dwell||m.en>=ENERGY)return since; if((marked(m)||since>q.dwell||reloading(m))&&(!wait4||reloading(m)&&m.load>T[lead].load))return go(lead); return since; }; }
function simStage(o={}){ const keep=g,st=state,keepCheck=stageCheck,keepRun=typeof RUN==='undefined'?null:RUN,care=o.care??.85; sim=true; stageCheck=null; newStage(o.level||STAGE1,o.from,o.sel); if(o.challenge){ RUN={ch:o.challenge,picks:o.picks,used:0,i:0}; g.run='chal'; g.limit=o.sel.limit; }
  const R={time:0,falls:0,hits:0,done:0,most:0,tele:0,gap:99,outside:0,longEnter:0,maxCam:0,jerk:0,arenas:[],kills:0,by:{},winds:{}}, pass=[]; let cd=0,since=0,camV=0,stuck=0,lowAt=-9,lastHits=0,end=false,mark=0; const roll=new Map(), ok=(e,k)=>{ const key=e; if(!roll.has(key)||roll.get(key).k!==k)roll.set(key,{k,v:Math.random()<care}); return roll.get(key).v; };
  const time=()=>o.challenge?RUN.used+rushTime():g.stage.L.exp?rushTime():g.t,max=o.max||420; let steps=0;
  while(!end&&time()<max&&steps++<(max+(o.challenge?45:15))/DT){ const p=g.p,S=g.stage,L=g.mobs.filter(e=>!e.gone),b=g.b,none=b.id==='none'; const t=o.challenge?g.t:time(); if(!S.crossing)since+=DT; input.fire=!S.crossing&&(t*1.7+(t*.37|0))%1<(o.fire??1); input.aim=null; input.jumpHeld=true; input.down=false; const d=b.x-p.x,s=Math.sign(d)||1; let x=0;
    if(none||S.phase==='walk'&&b.x<p.x)x=S.locked?Math.sign((g.lo+g.hi)/2-p.x)*(Math.abs((g.lo+g.hi)/2-p.x)>40):1; else { const near=Math.min(b.id==='chime'?230:o.near||330,(g.w.range||900)*.8-90); x=Math.abs(d)>near+90?s:Math.abs(d)<near-60?-s:0; if((p.x<g.lo+110&&x<0)||(p.x>g.hi-110&&x>0))x=-x; }
    if(!none&&(b.id==='door'||b.id==='precentor')&&b.guard!==0&&(b.f>0)===(d<0)&&['idle','rest','after'].includes(b.state)&&Math.abs(d)<430&&S.locked){ x=s; }
    for(const e of L){ if(e.state!=='tele'&&e.state!=='slide'&&e.state!=='shove'&&e.state!=='drop'||!e.next||!BOSS[e.id].shape)continue; const k=BOSS[e.id].shape[e.next],D=p.x-e.x,front=D*e.f>0; if(!ok(e,e.wind)||DODGE2[e.id])continue;
      if(k==='col'){ const c=e.lock??e.x+e.f*140,R=e.lock!==undefined?95:e.id==='door'?170:215; if(Math.abs(p.x-c)<R&&(e.t<sec(.75)||e.state!=='tele')){ x=Math.sign(p.x-c)||1; if(c+x*R<g.lo+30||c+x*R>g.hi-30)x=-x; } }
      if(k==='low'&&front&&e.id==='skid'&&Math.abs(D)<430&&p.ground&&(e.state==='slide'?e.t>.2&&Math.abs(D)<150:e.t<sec(.06)))input.jump=true; }
    x=DODGE2.foes(p,x,ok); for(const e of L)if(DODGE2[e.id]&&ok(e,e.wind))x=DODGE2[e.id](e,p,x);
    if(b.id==='bell'&&(b.state==='tele'||b.state==='high'||b.state==='low')&&ok(b,b.wind)){ const was=input.x; input.x=x; BOSS.bell.bot(b,p); x=input.x; input.x=was; }
    for(const f of g.foes){ if(f.k==='fire'||f.k==='shell'||f.k==='coal')continue; const T=(p.x-f.x)/((f.vx*.88)-p.vx||1); if(T<-.12||T>1)continue; const good=ok(f,1); if(f.k==='mdart'&&good&&T<.4){ input.down=true; } if(f.k==='wave'&&good&&T<.17&&p.ground)input.jump=true; if(f.k!=='mdart'&&f.k!=='wave'&&T<.3&&p.ground&&Math.random()<.1)input.jump=true; }
    if(b.id==='crab'||b.id==='bell'){ if(BOSS[b.id].body.includes(b.state)&&Math.abs(d)<240&&Math.random()<.08&&p.ground)input.jump=true; if(b.state==='charge'&&p.ground&&Math.abs(d)<300&&Math.random()<.1)input.jump=true; }
    if(input.down&&input.jump)input.jump=false; input.x=S.crossing?1:x;
    if(o.brain){ if(p.ko<=0&&!S.crossing)since=o.brain(since,none); } else { if(p.ko<=0&&!none&&me().id==='ilvara'&&Math.random()<.04&&crownBot())input.buddy=true; if(palReady()&&Math.random()<.02)input.pal=true;
    if(p.ko<=0&&!none&&Math.random()<.02){ const m=me(),any=g.mk.wound||g.mk.haunt||g.mk.crystal; if(m.en>=ENERGY)input.ult=true; else if(m.id!=='ilvara'&&wiseSkill(m)&&(any||HEROES[m.id].role==='Support'))input.buddy=true; else if(since>3.5||me().hp<me().max*.3){ const L=g.team.map((q,i)=>i).filter(i=>i!==g.a&&!g.team[i].dead); if(L.length){ input.swap=L.sort((a,c)=>g.team[c].hp/g.team[c].max-g.team[a].hp/g.team[a].max)[0]; since=0; } } } }
    const at=[S.i,S.locked],hb=g.hits,cx0=S.cam.x; end=update(DT); const T=time(), N=g.mobs.filter(e=>!e.gone); if(g.hits>hb){ const q=N.filter(e=>e.hit&&e.state!=='tele').map(e=>e.id)[0]||'shot'; R.by[q]=(R.by[q]||0)+1; }
    if(S.i!==at[0]||end)R.arenas.push(+(T-mark).toFixed(1)),mark=T; R.most=Math.max(R.most,N.filter(e=>e.id!=='orb').length); R.tele=Math.max(R.tele,N.filter(e=>e.state==='tele').length); const v=(S.cam.x-cx0)/DT; R.maxCam=Math.max(R.maxCam,Math.abs(v)); R.jerk=Math.max(R.jerk,Math.abs(v-camV)/DT); camV=v;
    for(const e of N){ if((e.wind||0)>(e.sawWind||0)){ e.sawWind=e.wind; R.winds[e.id]=(R.winds[e.id]||0)+1; } if(S.locked&&e.state!=='enter'&&!e.walkin&&(e.x<g.lo-5||e.x>g.hi+5))R.outside++; if(g.sleep<=0)e.ins=e.state==='enter'?(e.ins||0)+DT:0; if(e.ins)R.longEnter=Math.max(R.longEnter,e.ins); if(e.state==='slide'&&e.t>.1&&Math.abs(e.x-p.x)<60&&!e.seenLow){ e.seenLow=1; pass.push([T,'low']); } if(e.state!=='slide')e.seenLow=0; }
    if(b.id==='bell'&&b.state==='high'&&b.sawHigh!==b.wind){ b.sawHigh=b.wind; pass.push([T,'high']); }
    for(const f of g.foes)if((f.k==='mdart'||f.k==='wave'&&f.src)&&!f.passed&&Math.abs(f.x-p.x)<34){ f.passed=1; pass.push([T,f.k==='mdart'?'high':'low']); }
    if(end&&o.challenge&&nextScene()){ end=false; since=0; roll.clear(); } }
  pass.forEach((a,i)=>pass.slice(i+1).forEach(c=>{ if(a[1]!==c[1])R.gap=Math.min(R.gap,+(c[0]-a[0]).toFixed(2)); })); Object.assign(R,{time:+time().toFixed(1),falls:g.falls,hits:g.hits,taken:Math.round(g.taken),done:g.done&&g.over===null?1:0,kills:g.kills||0,lost:g.over!==null?g.stage.L.scenes[g.stage.i].name:0,longEnter:+R.longEnter.toFixed(1),maxCam:Math.round(R.maxCam),jerk:Math.round(R.jerk),check:stageCheck&&stageCheck.i});
  if(o.challenge){ R.timeout=!!g.timeup; RUN=keepRun; } sim=false; g=keep; state=st; stageCheck=keepCheck; buildTerrain(placeOf(g.sel)); release(); input.down=input.jump=input.dash=false; hitstop=slow=0; return R; }
