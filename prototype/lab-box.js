// The workshop's copy of the game: the very same rule files, run in a closed box without screen or sound, with some numbers changed.
// loadBox() fetches the files once. makeBox(files, edits) builds a game with those edits: {'WEAPONS.day.dmg': .3, 'N.ray.pow': 2, ...}. Used by the page (lab.js) and by the worker (lab-work.js).
const BOXFILES='data looks art sound core shots bosses stun boss-monolith boss-crab boss-bell boss-gulp boss-dummy mobs combat weapons mythic marks skills crown heroes-pane heroes-dream heroes-debt heroes-chart heroes-moon heroes-river heroes-falcon heroes-cores heroes-beat heroes-arms heroes-found pal player game bases duel bot'.split(' ');
const loadBox=()=>Promise.all(BOXFILES.map(f=>fetch(f+'.js').then(r=>{ if(!r.ok)throw Error(f+'.js: '+r.status); return r.text(); })));
// Texts and talents are written while data.js runs, so the edits go in between its parts
const SEAMS=[['/* ---------- marks ---------- */','N','SPOT','BODY','FOES','RELOAD'],['/* ---------- weapons ---------- */','MARKS'],['/* ---------- heroes ---------- */','WEAPONS'],['const STARTERS=','HEROES'],['const CORES=[','CORE']];
function applyEdits(edits,name,obj){ for(const path in edits){ const k=path.split('.'); if(k[0]!==name)continue; let o=Array.isArray(obj)?obj.find(q=>q.id===k[1]):obj; const rest=k.slice(Array.isArray(obj)?2:1), last=rest.pop(); for(const q of rest)o=o&&o[q]; if(o&&typeof o[last]==='number')o[last]=edits[path]; } }
function makeBox(files,edits={}){ let data=files[0]; for(const[at,...names]of SEAMS){ if(!data.includes(at))throw Error('data.js has no '+at); data=data.replace(at,()=>`;${names.map(n=>`__edit(${JSON.stringify(n)},${n});`).join('')}\n${at}`); }
  const nothing=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:nothing,apply:()=>nothing,construct:()=>nothing,set:()=>true}), Img=function(){return nothing;};
  return new Function('__edit','document','localStorage','Image','matchMedia','addEventListener','window','Path2D','requestAnimationFrame',[data,...files.slice(1),PROBE].join('\n;\n'))((n,o)=>applyEdits(edits,n,o),nothing,{},Img,()=>({matches:false}),()=>{},{},Img,()=>0); }
// Runs inside the box. scene: {team:[{id,gun}],a,core,foe,far,low,spot,marks:{wound,haunt,crystal},fx:[..],extra:{dmg:.1}}
const PROBE=`
function release(){}
function mythOf(){ return 0; } function enhOf(){} // the workshop looks at legendary weapons with all enhancements
sim=true; state='play'; newGame({boss:'dummy',hard:0,team:[['rhea','day']]});
function probe(sc){ FOES.dummy=FOES[sc.foe]; newGame({boss:'dummy',hard:0,team:sc.team.map(t=>[t.id,t.gun,t.core?[t.core]:[]])}); g.ready=0; g.a=sc.a; g.w=me().w; g.p.x=300; g.b.x=sc.far?1200:500; if(sc.low)g.t=DUR*.75;
  const m=me(),w=m.w,c=bossMid(), from=k=>(g.team.find(q=>q.w.mark===k)||g.team.find(q=>HEROES[q.id].role==='Support')||m).id;
  for(const k of PREP)if(sc.marks[k]>0)addMark(k,from(k),c.x,c.y,sc.marks[k]); for(const k of sc.fx)if(EFF[k])give(k,EFF[k].max,EFF[k].stack||1);
  const S=kit(m); for(const k in sc.extra)if(sc.extra[k])S.L.push([k,sc.extra[k],'x']);
  const O={normal:{spot:1},weak:{spot:SPOT.weak,weak:1},crystal:{spot:SPOT.crystal,cry:1},open:{spot:SPOT.dizzy},armor:{spot:SPOT.armor}}[sc.spot]; if(sc.spot==='open')g.b.state='dizzy';
  const hit=(pow,o,K=S)=>{ const b=brackets(pow,K,o),F={...b.F}; delete F.cr; const plain=Object.values(F).reduce((a,v)=>a*v,b.base)*b.spot, cr=o.nocrit?0:b.cr; return{plain,crit:plain*(1+b.cd),avg:plain*(1+cr*b.cd),F,cr:b.cr,cd:b.cd,spot:b.spot,R:b.R,A:b.A,base:b.base}; };
  const one=hit(1,{...O,shot:1}), rof=1+Math.min(CAPS.rof,total(S.L,'rof')), rate=w.rate*rof, load=duty(w,rof), power=powerPerSecond(w)*rof*load, hits=rate*w.n*load;
  const stacks=w.mark!=='burst'?0:w.id==='world'?hits:hits/w.per, max=MARKS.burst.max, bp=burstParts(m,max), burst=hit(bp.pow,{burst:1,dmg:bp.dmg}), flat=p=>p?hit(p,{}).avg:0;
  const H=g.mk.haunt, own=H&&mate(H.by), burn=H&&own?hit(MARKS.haunt.burn*H.n,{nocrit:1},H.S||kit(own)).avg:0;
  const core=0;
  const q=N, sk={ilvara:q.points.n*(q.points.pow+q.points.back),rhea:q.ray.pow,nyra:q.veil.beam[1]*q.veil.dur/q.veil.every,vesna:q.hawk.dive,tali:q.flood.pow,oren:q.pane.pow,lumi:q.hour.plain,casimir:q.debt.settle,aurel:q.beat.pow}[m.id]||0, ul={ilvara:q.decree.pow+q.decree.tick*q.decree.ticks,rhea:q.noon.pow+q.noon.tick*q.noon.ticks,casimir:q.ruin.pow,aurel:q.finale.pow,nyra:q.veil.beam[2]*q.full.dur/q.veil.every*2,vesna:q.hunt.pow*8,tali:q.haven.pow}[m.id]||0;
  return{hero:m.id,gun:w.id,atk:S.atk*one.F.atk,shot:hit(w.dmg,{...O,shot:1}),one,burst:burst.avg,skill:flat(sk),ult:flat(ul),parts:{shots:one.avg*power,bursts:stacks/max*burst.avg,core,burn},rate,load,mag:w.mag,empty:w.mag/(w.rate*rof),stacks}; }
return{WEAPONS,HEROES,MARKS,CORE,CORES,EFF,N,SPOT,STATS,BODY,FOES,RELOAD,BOSSES,CREW,METRE,NEAR,pc,powerPerSecond,duty,statSheet,probe,simulate};`;
