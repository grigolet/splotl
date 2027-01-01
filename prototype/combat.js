// One hit, in full:  Power x [ATK] x [DMG] x [Range] x [Crit] x [DEF] x [Vulnerable] x [Spot]
// Everything in the same bracket is added first, then the brackets are multiplied. No hidden curves. Decided in docs/council/round13/.
// A "part" is [attribute, value, who gave it]. Who: 'h:nyra' a hero's skill or talent, 'm:oren' a mark, 'core', 'spot', or '' the attacker's own.
// xpen, xcr, xcd: what the enemy lost of its resistances to the three
const setOf=id=>CORES.find(c=>c.id===id), four=m=>m.cs&&m.cs[0]||'', plus=(m,k)=>(m.cs||[]).reduce((s,id)=>s+(setOf(id)&&setOf(id).two[k]||0),0);
const wears=(id,m)=>four(m)===id, teamWears=id=>g.team.some(m=>!m.dead&&wears(id,m)); // four cores of a set
const gear=(m,k)=>BODY[k]+(m.w.add[k]||0)+plus(m,k)+(m.enh&&FOCUS[m.id].stat===k?FOCUS[m.id].gift*m.enh:0);
// The focus of a hero: one attribute that makes the hero better in steps. How many steps are reached. Not between players
const focusN=m=>{ if(!m||m.enh===undefined||g&&g.pvp)return 0; const F=FOCUS[m.id]; return clamp(Math.floor((gear(m,F.stat)-F.from)/F.step+1e-6)+1,0,F.max); };
// Legendary weapons are the ones in the table. The mythic one has more of some attributes, stronger shots and a strike of its own (mythic.js). myth 2, between people: it only looks like one
const anyGun=id=>id==='pistol'?PISTOL:pick(WEAPONS,id), MYTHIC={}, gunFor=(id,myth)=>{ const w=anyGun(id); if(!myth||w.key)return w; const key=w.id+myth; if(MYTHIC[key])return MYTHIC[key]; const look=typeof MYTHC==='undefined'?{}:{col:MYTHC[w.id].col,lite:MYTHC[w.id].lite}; const q=MYTHIC[key]=Object.assign(Object.create(w),{myth,...look}); if(myth===2)return q; Object.defineProperty(q,'text',{value:[...w.text,['Mythic',`Every shot does +${pc(MYTHSHOT)} [DMG].`],[MYTH[w.id].name,MYTH[w.id].text]]}); return Object.assign(q,{add:Object.fromEntries([...new Set([...Object.keys(w.add),...Object.keys(w.more)])].map(k=>[k,(w.add[k]||0)+(w.more[k]||0)]))}); }; // an attribute of a hero, from everything equipped, and from bought enhancements (gift)
const magOf=m=>Math.max(1,Math.round(tw('mag',m.w.mag*(1+plus(m,'mag')),m))); // shots in the magazine of this hero
// What the team gets from two cores of a living hero. The same set twice counts once
const teamGift=(T,k)=>CORES.reduce((s,c)=>s+(c.two[k]&&T.some(q=>!q.dead&&(q.cs||[]).includes(c.id))?c.two[k]:0),0);
const heroDef=m=>gear(m,'def')+(g&&g.pvp&&has('tali')?PVP.def:0);
const FOEKEYS=['def','rpen','rcr','rcd'], rivalStat=b=>{ const m=b.v.team[b.v.a],o=Object.fromEntries(FOEKEYS.map(k=>[k,gear(m,k)])); o.def=Math.min(450,o.def); return o; }, FOECAP=.9, foeTimes=(id,what,s=save)=>id==='dummy'||id==='orb'||id==='rival'?1:s[(BOSSES.some(q=>q.id===id)?'b':'f')+what]??1, foeLine=(id,k=foeTimes(id,'def'),q=foeTimes(id,'res'))=>{ const E=FOES[id]||FOEMOB,R=v=>Math.min(FOECAP,Math.round(v*q*1000)/1000); return k===1&&q===1?E:{...E,def:Math.min(FOECAP*1000,Math.round(E.def*k)),rpen:R(E.rpen),rcr:R(E.rcr),rcd:R(E.rcd)}; }, foeStat=b=>{ if(b.id==='rival')return rivalStat(b); const E=foeLine(b.id,foeTimes(b.id,'def',g),foeTimes(b.id,'res',g)); return g.tw.foe?tw('foe',{...E}):E; }, foeDef=b=>foeStat(b).def;
// The sliders of the options: health, DEF and resistances of all bosses (b) and of all other enemies (f), as a factor. They count at once, also for who is already on the field
const TUNES=['bhp','bdef','bres','fhp','fdef'], tunesOf=(sel,s=save)=>Object.fromEntries(TUNES.map(k=>[k,sel[k]??s[k]??1])), isTuned=()=>TUNES.some(k=>g[k]!==1);
function tune(k,v){ save[k]=v; if(!g||g.pvp)return; const was=g[k]; g[k]=v; if(k.slice(1)!=='hp'||v===was)return; for(const e of g.mobs)if(e.hp!==null&&!e.gone&&foeTimes(e.id,'hp',{fhp:0,bhp:0,[k]:2})===2){ e.hp*=v/was; e.max*=v/was; } }
const knows=(id,n)=>{ const m=g&&g.team&&g.team.find(q=>q.id===id); return!m||m.enh===undefined||m.enh>=n; }; // has this hero enhancement n (1 to 3)? Between players everyone has all three (enh is not set)
const mate=id=>g.team.find(q=>q.id===id), giver=(m,id)=>m.id===id?'':'h:'+id;
const asleep=()=>g.sleep>0||g.halt>0, lasts=k=>g[k]>0, stacks=k=>lasts(k)?EFF[k].stack?g.st[k]||1:1:0;
function give(k,t=EFF[k].max,n=1){ const E=EFF[k]; if(E.stack)g.st[k]=Math.min(E.stack,(g[k]>0&&g.st[k]||0)+n); g.mx[k]=g[k]=Math.max(t,g[k]||0); }
// Everything hero m brings to a hit at this moment, before looking at the enemy. bare: for the menu, without a fight
function kit(m,bare){ const w=m.w,L=[], add=(o,who='',n=1)=>{ for(const k in o)L.push([k,o[k]*n,who]); };
  for(const k in w.add)if(k!=='atk'&&k!=='hp'&&k!=='def'&&k[0]!=='r')L.push([k,w.add[k],'']);
  if(m.cs)for(const k in STATS)if(!['atk','hp','def','mag','tatk'].includes(k)&&k[0]!=='r'&&plus(m,k))L.push([k,plus(m,k),'core']);
  { const v=teamGift(bare?[m]:g.team,'tatk'); if(v)L.push(['atk',v,'core']); }
  { const C=CORE[four(m)]; if(C)for(const k of{tempo:['rof'],deadeye:['cr'],hunter:['dmg'],rush:['rof'],siege:['atk'],arsenal:['rof']}[four(m)]||[])L.push([k,C[k],'core']); }
  if((HEROES[m.id].trained||[]).includes(w.cls)&&!w.key)L.push(['dmg',TRAINED,'']); if(m.id==='ilvara'&&w.id==='world')L.push(['rof',N.toll.rof,'']); if(m.id==='casimir'&&w.id==='cinder')L.push(['rof',N.iron.rof,'']); if(m.id==='vesna'&&w.id==='gale')L.push(['rof',N.wind.rof,'']); if(w.id==='day'&&!w.key&&(bare||lasts('focus')&&m===me())){ const f=m.id==='rhea'?N.first:w.pas[1]; L.push(['cr',f.cr,''],['cd',f.cd,'']); }
  if(w.myth===1)L.push(['wdmg',MYTHSHOT,'']);
  if(w.spool&&(bare||(m.spin||0)>=1))L.push(['cd',w.pas[1].cd,'']);
  if(bare)return{id:m.id,atk:gear(m,'atk'),L};
  for(const k in EFF){ const n=stacks(k),E=EFF[k]; if(!n||E.gun||E.own&&!(m===me()&&wears(E.core,m))||E.now&&m!==me()||E.self&&E.by!==m.id||E.if&&!E.if(m))continue; add(E.add,E.core?'core':giver(m,E.by),n); if(E.talent&&knows(E.by,E.talent[0]))add(E.talent[1],giver(m,E.by)); if(E.high&&focusN(mate(E.by))>=6)add(E.high,giver(m,E.by)); }
  if(m.id==='casimir')L.push(...debtKit(m)); L.push(...moonKit(m),...coreKit(m)); if(m.id==='rhea'){ const n=focusN(m); if(n)L.push(['cd',n*FOCUS.rhea.each,'']); } for(const f of g.kits)for(const[k,v]of f(m)||[])if(v)L.push([k,v,'run']);
  moreCore(L); return{id:m.id,atk:gear(m,'atk'),L,x:g.p.x}; }
const moreCore=L=>{ const k=tw('corepow',1); if(k!==1)for(const q of L)if(q[2]==='core')q[1]*=k; return L; }; // a room of the Academy in which cores are stronger
const total=(L,k)=>L.reduce((s,q)=>q[0]===k?s+q[1]:s,0), fireRate=(m,bare)=>1+Math.min(CAPS.rof,total(kit(m,bare).L,'rof'));
// What the enemy in focus adds: its marks, and everything that depends on them. o: {spot, burst, cry (the crystal was hit), weak}
function against(m,w,o){ const L=[],M=g.mk,b=g.b, W=M.wound,F=M.haunt,C=M.crystal;
  if(W)L.push(['vul',W.n*MARKS.wound.vul,'m:'+W.by]); if(F)L.push(['shred',F.n*MARKS.haunt.def/1000,'m:'+F.by]);
  if(C&&(o.cry||o.burst))L.push(['cr',MARKS.crystal.cr,'m:'+C.by]); 
  // passives of the weapons: they work for the whole team while enough of their mark is on the enemy
  for(const q of g.team){ const v=q.w,k=v.mark,n=k&&k!=='burst'&&M[k]?M[k].n:0; if(!n||n<v.need||q.dead)continue; const a=v.pas[1]; for(const z in a)if(!L.some(p=>p[3]===v.id&&p[0]===z))L.push([z,a[z],q===m?'':'h:'+q.id,v.id]); }
  { const v=preyOf(b); if(v)L.push(['vul',v,giver(m,'vesna')]); } L.push(...coreFoe(M));
  { const q=inCloud(); if(q){ const C=anyGun('smoke').cloud,who=q.by===m.id?'':'h:'+q.by; L.push(['cr',C.cr,who],['cd',C.cd,who]); } }
  if(wears('hunter',m)){ const n=Object.keys(M).filter(k=>M[k]).length; if(n)L.push(['dmg',CORE.hunter.each*n,'core']); }
  if(wears('siege',m)&&(isElite(b)||b.id==='dummy'))L.push(['dmg',CORE.siege.dmg,'core']);
  if(C&&o.cry&&C.by==='oren'&&knows('oren',1))L.push(['dmg',N.good.dmg,giver(m,'oren')]); for(const f of g.foes2)for(const[k,v]of f(m,o)||[])if(v)L.push([k,v,'run']); return moreCore(L); }
const farNow=(m,x)=>{ const d=Math.abs(g.b.x-x); return m.far=d>NEAR+20?1:d<NEAR-20?0:m.far??(d>NEAR?1:0); };
// Returns the damage, and writes down who caused how much of it. pow: part of ATK. S: a kit taken when the shot was fired. o: {part, cry, spot, burst, shot, nocrit, dmg: extra [DMG]}
// The brackets of one hit, before the dice: A all parts, F the multipliers, cr and cd the critical chance and damage. The workshop (lab.js) reads the same.
function brackets(pow,S,o){ const m=mate(S.id)||me(), P=g.pvp, A=[...S.L,...against(m,m.w,o)]; if(o.dmg)A.push(...o.dmg); if(o.skill&&(g.answer||0)>g.t&&S.id===g.answerer)A.push(['dmg',CORE.duet.skill,'core']); if(o.shot)for(const q of S.L)if(q[0]==='wdmg')A.push(['dmg',q[1],q[2]]);
  const far=farNow(m,S.x??g.p.x), sum=k=>total(A,k), F={}, own=S.id;
  F.atk=1+sum('atk'); F.dmg=1+sum('dmg'); const R=far?'long':'close'; F[R]=1+sum(R); F.vul=1+Math.min(P?.1+.12:CAPS.vul,sum('vul'));
  const E=foeStat(g.b), D=E.def/1000, cap=P?CAPS.def:FOECAP, def0=Math.min(cap,D), cut=P?.25:1, left=Math.max(0,Math.min(cap,Math.max(0,D-Math.min(cut,sum('shred'))))-clamp(sum('pen')+sum('xpen')-E.rpen,0,Math.min(CAPS.pen,cut))); F.pen=(1-left)/(1-def0);
  const cr=clamp(sum('cr')+sum('xcr')-E.rcr,0,CAPS.cr), cd=clamp(sum('cd')+sum('xcd')-E.rcd,0,P?1:CAPS.cd); return{A,F,R,cr,cd,own,base:pow*S.atk*(1-def0),spot:o.spot||1}; }
function reckon(pow,S,o){ const{A,F,R,cr,cd,own,base,spot}=brackets(pow,S,o), crit=!o.nocrit&&Math.random()<cr; F.cr=crit?1+cd:1;
  const d=base*F.atk*F.dmg*F[R]*F.vul*F.pen*F.cr*spot, all=Math.log(Math.max(1.0001,d/base)), credit=(k,v)=>{ g.src[k]=(g.src[k]||0)+v; };
  // the share of each part: its bracket's share of the whole gain, then by size inside the bracket
  credit(o.as||'w:'+own,base); const gain=d-base; if(gain>0){ let rest=gain; const by=q=>q[1]/(/cr$/.test(q[0])?Math.max(.01,cr):/cd$/.test(q[0])?Math.max(.01,cd):1), each=(f,keys)=>{ if(f<=1)return; const v=gain*Math.log(f)/all, L=A.filter(q=>keys.includes(q[0])&&q[1]>0), t=L.reduce((s,q)=>s+by(q),0); for(const q of L){ const e=v*by(q)/t; credit(q[2]||'w:'+own,e); rest-=e; } };
    each(F.atk,['atk']); each(F.dmg,['dmg']); each(F[R],[R]); each(F.vul,['vul']); each(F.pen,['pen','xpen','shred']); each(F.cr,['cr','cd','xcr','xcd']); credit(spot>1?(o.cry?'m:'+(g.mk.crystal?g.mk.crystal.by:own):'spot'):'w:'+own,rest); } else credit('w:'+own,gain);
  return[d,crit]; }
// For the menu: an average hit of this hero against that enemy (a line of FOES)
const statSheet=(id,gun,foe,far,cs)=>fireSheet({id,w:gunFor(gun,mythOf(gun)),cs,enh:enhOf(id)},foe,far);
function fireSheet(m,foe=FOES.dummy,far=1){ const K=kit(m,1),s=k=>total(K.L,k),w=m.w, cr=clamp(s('cr')-foe.rcr,0,1),cd=Math.max(0,s('cd')-foe.rcd),left=Math.max(0,Math.min(FOECAP,foe.def/1000)-clamp(s('pen')-foe.rpen,0,CAPS.pen)), rate=1+Math.min(CAPS.rof,s('rof')); let hit=K.atk*(1+s('dmg')+s('wdmg'))*(1+s(far?'long':'close'))*(1-left);
  hit*=1+s('atk'); return{plain:hit*w.dmg,crit:hit*w.dmg*(1+cd),burst:hit*MARKS.burst.pow*MARKS.burst.max*(1+cr*cd),dps:hit*(1+cr*cd)*(powerPerSecond(w)+(w.myth===1?mythPerSecond(w)*(1+s('dmg'))/(1+s('dmg')+s('wdmg')):0))*rate*duty(w,rate,magOf(m))}; }
function powerPerSecond(w){ const c=w.ch; if(w.id==='lantern')return w.dmg*1.7*w.n*w.rate+w.vortex.pow/w.vortex.wait; if(w.id==='loom')return w.dmg*w.rate*(1+w.seam.part*2); if(w.hits)return(w.dmg*(w.hits-1)+w.big)/w.hits*w.rate; if(w.beam)return w.dmg*w.rate+w.dmg*c.dmg*2/w.wait; if(!c)return w.dmg*w.rate; if(w.fan)return((w.every-1)*w.dmg*w.n+w.dmg*c.dmg)/w.every*w.rate; if(w.spool)return((w.every-1)*w.dmg+w.dmg*c.dmg)/w.every*w.rate*.85; return((w.every-1)*w.dmg+w.dmg*c.dmg*(1+(c.thru||0)))/w.every*w.rate; }
