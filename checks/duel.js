// Computer against computer. node checks/duel.js [matches] [starters|bases|brawl]
const BR=process.argv[3]==='brawl', BS=process.argv[3]==='bases', MIX=process.argv[3]==='starters';
const R=require('../server/rules.js')(require('path').join(__dirname,'../prototype')), N=+process.argv[2]||12;
const team=()=>({bot:1,team:[['ilvara','world'],['nyra','tide'],['lumi','lantern']]}), ST=()=>({bot:1,team:[['rhea','day'],['oren','facet'],['tali','reed']]});
let w=[0,0,0],time=0,steps=0,held=0,contested=0,behind=0,comebacks=0,kos=0,takes=0; const t0=process.hrtime.bigint(), len=[];
for(let i=0;i<N;i++){
  const m=R.newMatch(BR?R.brawlBots(+process.argv[4]||6,R.HEROES):BS?R.fillSix([],R.HEROES):MIX?(i%2?[ST(),team()]:[team(),ST()]):[team(),team()],{ready:.1,server:1,bases:BS,brawl:BR});
  let n=0,trailing=-1;
  while(!m.over&&n++<190*120){
    R.stepMatch(m,R.DT);
    if(BS){
      if(m.bases.some(b=>b.side>=0))held++;
      if(m.bases.some(b=>b.contested))contested++;
      if(n===60*120){ const d=m.score[0]-m.score[1]; if(Math.abs(d)>.01)trailing=d>0?1:0; }
    }
  }
  steps+=n;
  if(!m.over)throw Error('match without an end');
  const k=MIX&&i%2?2-m.over.side:m.over.side+1; w[k]=(w[k]||0)+1;
  time+=m.over.why==='time'?1:0; len.push(Math.round(m.t));
  if(BR&&(m.over.rank.length!==m.views.length||m.over.rank[0]!==m.over.side&&m.over.side>=0))throw Error('ranking');
  if(BS){
    if(trailing>=0){ behind++; if(trailing===m.over.side)comebacks++; }
    if(m.score.some(n=>!isFinite(n)||n<0||n>100)||m.over.why==='full'&&m.score[m.over.side]!==100)throw Error('score');
    let falls=0,hits=0;
    for(const v of m.views){ hits+=v.kos; falls+=v.falls; takes+=v.takes; if(!(v.held>0))throw Error('never reached a base'); }
    if(falls!==hits)throw Error('falls'); kos+=hits;
  }
  for(const v of m.views)for(const p of [v.p.x,v.p.y])if(!isFinite(p))throw Error('position lost');
}
const ms=Number(process.hrtime.bigint()-t0)/1e6;
console.log(`${BR?'draw and wins by place '+w.join(' '):`draw ${w[0]}, left ${w[1]}, right ${w[2]}`}; by time ${time} of ${N}; seconds ${len.sort((a,b)=>a-b).join(' ')}; one second of play costs ${(ms/(steps/120)).toFixed(1)} ms`);
if(BS)console.log(JSON.stringify({steps,held,contested,behind,comebacks,kos,takes}));
