// One hit, in full:  Power x [ATK] x [DMG] x [Range] x [Crit] x [DEF] x [Vulnerable] x [Spot]
// Everything in the same bracket is added first, then the brackets are multiplied. No hidden curves. Decided in docs/council/round13/.
// A "part" is [attribute, value, who gave it]. Who: 'h:nyra' a hero's skill or talent, 'm:oren' a mark, 'core', 'spot', or '' the attacker's own.
const tuneFor=id=>({...EVEN,...(save.tune&&save.tune[id])}), foeDef=b=>b.id==='rival'?Math.min(450,heroDef(b.v.team[b.v.a],b.v)):DEFS[b.id]??DEFMOB;
const heroDef=(m,v=g)=>HEROES[m.id].def+(m.tune&&m.tune.vit||0)*VITDEF+(v.team.some(q=>q.id==='tali')?v.pvp?PVP.def:N.sturdy.def:0);
const mate=id=>g.team.find(q=>q.id===id), giver=(m,id)=>m.id===id?'':'h:'+id;
const lasts=k=>g[k]>0, stacks=k=>lasts(k)?EFF[k].stack?g.st[k]||1:1:0;
function give(k,t=EFF[k].max,n=1){ const E=EFF[k]; g.mx[k]=g[k]=Math.max(t,g[k]||0); if(E.stack)g.st[k]=Math.min(E.stack,(g[k]>0&&g.st[k]||0)+n); }
// Everything hero m brings to a hit at this moment, before looking at the enemy. bare: for the menu, without a fight
function kit(m,bare){ const H=HEROES[m.id],w=m.w,T=m.tune||{},L=[], add=(o,who='',n=1)=>{ for(const k in o)if(k!=='atk'||who!=='flat')L.push([k,o[k]*n,who==='flat'?'':who]); };
  add(H.add); add(w.add,'flat'); for(const k in T)if(k!=='vit'&&T[k])L.push([k,T[k]*STATS[k][2],'']);
  if(m.id==='ilvara'&&w.id==='world')L.push(['rof',N.toll.rof,'']); if(w.id==='day'&&(bare||lasts('focus')&&m===me())){ const f=m.id==='rhea'?N.first:w.pas[1]; L.push(['cr',f.cr,''],['cd',f.cd,'']); }
  if(bare)return{id:m.id,atk:H.atk+w.add.atk,L}; if(g.c==='heavy')L.push(['wdmg',CORE.heavy.dmg,'core']);
  for(const k in EFF){ const n=stacks(k),E=EFF[k]; if(!n||E.gun||E.self&&E.by!==m.id||E.if&&!E.if(m))continue; add(E.add,E.core?'core':giver(m,E.by),n); }
  if(m.id==='ilvara'){ const f=g.team.filter(q=>q.dead).length; if(f)L.push(['atk',N.demand.fall*f,'']); } if(has('nyra')&&m===me()&&m.hp/m.max>N.light.over)L.push(['atk',N.light.atk,giver(m,'nyra')]);
  return{id:m.id,atk:H.atk+w.add.atk,L,x:g.p.x}; }
const total=(L,k)=>L.reduce((s,q)=>q[0]===k?s+q[1]:s,0), fireRate=(m,bare)=>1+Math.min(CAPS.rof,total(kit(m,bare).L,'rof'));
// What the enemy in focus adds: its marks, and everything that depends on them. o: {spot, burst, cry (the crystal was hit), weak}
function against(m,w,o){ const L=[],M=g.mk,b=g.b, W=M.wound,F=M.haunt,C=M.crystal;
  if(W)L.push(['vul',W.n*(W.deep?N.tide.each:MARKS.wound.vul),'m:'+W.by]); if(F)L.push(['shred',F.n*(F.deep?N.shift.def:MARKS.haunt.def)/1000,'m:'+F.by]);
  if(C&&(o.cry||o.burst))L.push(['cr',MARKS.crystal.cr,'m:'+C.by]); if(g.sleep>0)L.push(['cr',N.night.cr,'h:lumi']);
  // passives of the weapons: they work for the whole team while enough of their mark is on the enemy
  for(const q of g.team){ const v=q.w,k=v.mark,n=k&&k!=='burst'&&M[k]?M[k].n:0; if(!n||n<v.need||q.dead)continue; let a=v.pas[1]; if(q.id==='oren'&&v.id==='facet')a={pen:N.edge.pen}; if(q.id==='tali'&&v.id==='reed')a={dmg:N.reed.dmg}; for(const z in a)if(!L.some(p=>p[3]===v.id&&p[0]===z))L.push([z,a[z],q===m?'':'h:'+q.id,v.id]); }
  if(C&&o.cry&&has('oren')&&m.id!=='oren')L.push(['pen',N.longer.pen,'h:oren']); if(has('oren')&&(o.burst?C:o.cry||o.weak))L.push(['dmg',o.burst?N.clear.burst:N.clear.dmg,giver(m,'oren')]);
  if(m.id==='ilvara'){ if(o.weak||o.cry||b.state==='dizzy')L.push(['dmg',N.mercy,'']); const n=(W?1:0)+(F?1:0)+(C?1:0); if(n)L.push(['dmg',N.demand.each*n,'']); }
  if(m.id==='rhea'&&(b.hp!==null?b.hp<b.max/2:g.timed?g.t>=DUR/2:0))L.push(['dmg',N.shadow,'']); return L; }
const farNow=(m,x)=>{ const d=Math.abs(g.b.x-x); return m.far=d>NEAR+20?1:d<NEAR-20?0:m.far??(d>NEAR?1:0); };
// Returns the damage, and writes down who caused how much of it. pow: part of ATK. S: a kit taken when the shot was fired. o: {part, cry, spot, burst, shot, nocrit, dmg: extra [DMG]}
// The brackets of one hit, before the dice: A all parts, F the multipliers, cr and cd the critical chance and damage. The workshop (lab.js) reads the same.
function brackets(pow,S,o){ const m=mate(S.id)||me(), P=g.pvp, A=[...S.L,...against(m,m.w,o)]; if(o.dmg)A.push(...o.dmg); if(o.shot)for(const q of S.L)if(q[0]==='wdmg')A.push(['dmg',q[1],q[2]]);
  const far=farNow(m,S.x??g.p.x), sum=k=>total(A,k), F={}, own=S.id;
  F.atk=1+sum('atk'); F.dmg=1+sum('dmg'); const R=far?'long':'close'; F[R]=1+sum(R); F.vul=1+Math.min(P?.1+.12:CAPS.vul,sum('vul'));
  const def0=Math.min(CAPS.def,foeDef(g.b)/1000), cut=P?.25:1, left=Math.max(0,Math.min(CAPS.def,Math.max(0,foeDef(g.b)/1000-Math.min(cut,sum('shred'))))-Math.min(CAPS.pen,cut,sum('pen'))); F.pen=(1-left)/(1-def0);
  const cr=clamp(sum('cr'),0,CAPS.cr), cd=Math.min(P?1:CAPS.cd,sum('cd')); return{A,F,R,cr,cd,own,base:pow*S.atk*(1-def0),spot:o.spot||1}; }
function reckon(pow,S,o){ const{A,F,R,cr,cd,own,base,spot}=brackets(pow,S,o), crit=!o.nocrit&&Math.random()<cr; F.cr=crit?1+cd:1;
  const d=base*F.atk*F.dmg*F[R]*F.vul*F.pen*F.cr*spot, all=Math.log(Math.max(1.0001,d/base)), credit=(k,v)=>{ g.src[k]=(g.src[k]||0)+v; };
  // the share of each part: its bracket's share of the whole gain, then by size inside the bracket
  credit(o.as||'w:'+own,base); const gain=d-base; if(gain>0){ let rest=gain; const each=(f,keys)=>{ if(f<=1)return; const v=gain*Math.log(f)/all, L=A.filter(q=>keys.includes(q[0])&&q[1]>0), t=L.reduce((s,q)=>s+q[1]/(q[0]==='cr'?Math.max(.01,cr):q[0]==='cd'?Math.max(.01,cd):1),0); for(const q of L){ const e=v*q[1]/(q[0]==='cr'?Math.max(.01,cr):q[0]==='cd'?Math.max(.01,cd):1)/t; credit(q[2]||'w:'+own,e); rest-=e; } };
    each(F.atk,['atk']); each(F.dmg,['dmg']); each(F[R],[R]); each(F.vul,['vul']); each(F.pen,['pen','shred']); each(F.cr,['cr','cd']); credit(spot>1?(o.cry?'m:'+(g.mk.crystal?g.mk.crystal.by:own):'spot'):'w:'+own,rest); } else credit('w:'+own,gain);
  return[d,crit]; }
// For the menu: an average hit of this hero against an enemy with that much DEF
function statSheet(id,gun,tune,def=300,far=1){ const m={id,w:pick(WEAPONS,gun),tune},K=kit(m,1),s=k=>total(K.L,k),w=m.w, cr=clamp(s('cr'),0,1),cd=s('cd'),left=Math.max(0,def/1000-Math.min(CAPS.pen,s('pen'))), hit=K.atk*(1+s('atk'))*(1+s('dmg'))*(1+s(far?'long':'close'))*(1-left), rate=1+Math.min(CAPS.rof,s('rof'));
  return{atk:Math.round(K.atk*(1+s('atk'))),hp:Math.round(HEROES[id].hp*(1+(tune.vit||0)*STATS.vit[2])),def:HEROES[id].def+(tune.vit||0)*VITDEF,cr,cd,pen:s('pen'),close:s('close'),long:s('long'),rof:rate-1,plain:hit*w.dmg,crit:hit*w.dmg*(1+cd),burst:hit*MARKS.burst.pow*MARKS.burst.max*(1+cr*cd),dps:hit*(1+cr*cd)*powerPerSecond(w)*rate*duty(w,rate)}; }
function powerPerSecond(w){ const c=w.ch; if(w.id==='lantern')return w.dmg*1.7*w.n*w.rate+w.vortex.pow/w.vortex.wait; if(w.hits)return(w.dmg*(w.hits-1)+w.big)/w.hits*w.rate; if(w.beam)return w.dmg*w.rate+w.dmg*c.dmg*2/w.wait; if(!c)return w.dmg*w.rate; return((w.every-1)*w.dmg+w.dmg*c.dmg*(1+(c.thru||0)))/w.every*w.rate; }
