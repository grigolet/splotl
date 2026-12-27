// Computer against computer. node checks/duel.js [matches] [starters|bases|brawl]
const mode=process.argv[3]||process.argv[2],BR=mode==='brawl',BS=mode==='bases',MIX=mode==='starters';
const R=require('../server/rules.js')(require('path').join(__dirname,'../prototype')), N=+process.argv[2]||(BS?4:12);
const team=()=>({bot:1,team:[['ilvara','world'],['nyra','tide'],['lumi','lantern']]}), ST=()=>({bot:1,team:[['rhea','day'],['oren','facet'],['tali','reed']]});
let changes=0,swings=0,peakBytes=0,bytes=0,samples=0,pairs=0;
const tunnels=[0,0],visits=[0,0,0],overlooks=[0,0,0],levels=new Set();
let homeHealing=0;
let w=[0,0,0],time=0,steps=0,held=0,contested=0,behind=0,comebacks=0,kos=0,takes=0; const t0=process.hrtime.bigint(), len=[];
for(let i=0;i<N;i++){
  const m=R.newMatch(BR?R.brawlBots(+process.argv[4]||6,R.HEROES):BS?R.fillSix([],R.HEROES):MIX?(i%2?[ST(),team()]:[team(),ST()]):[team(),team()],{ready:.1,server:1,bases:BS,brawl:BR});
  const moving=new Map();
  let n=0,trailing=-1,lead=-1,flips=0;
  while(!m.over&&n++<241*120){
    R.stepMatch(m,R.DT);
    if(BS){
      if(m.bases.some(b=>b.side>=0))held++;
      if(m.bases.some(b=>b.contested))contested++;
      if(n%60===0){
        const d=m.score[0]-m.score[1];
        if(Math.abs(d)>=1){ const next=d>0?0:1; if(lead>=0&&lead!==next)flips++; lead=next; }
        const size=Buffer.byteLength(JSON.stringify(R.snapMatch(m)));
        bytes+=size; samples++; peakBytes=Math.max(peakBytes,size);
        for(const v of m.views){
          const p=v.p,from=moving.get(v);
          if(p.dash||p.dcd)throw Error('dash in Bases');
          if(v.retreat&&v.healing&&(v.side?m.world[0]-p.x:p.x)<=360)homeHealing++;
          if(p.ko>0||!v.retreat&&(!v.target||Math.abs(p.x-v.target.x)<130&&p.y===v.target.y))moving.delete(v);
          else if(!from||Math.abs(p.x-from.x)>70||from.target!==v.target)moving.set(v,{x:p.x,target:v.target,t:m.t});
          else if(m.t-from.t>6)throw Error('bot stalled '+JSON.stringify([v.i,p.x,p.y,v.retreat?'home':v.target.id]));
          if(p.ko>0||!p.ground)continue;
          if(p.y>560)tunnels[+(p.x>m.world[0]/2)]++;
          else levels.add(p.y);
        }
        m.bases.forEach((b,j)=>{
          const on=m.views.filter(v=>v.p.ko<=0&&v.p.ground&&v.p.y===b.y&&Math.abs(v.p.x-b.x)<=130);
          if(on.length)visits[j]++;
          if(m.views.some(v=>v.p.ko<=0&&v.p.ground&&v.p.y<b.y&&Math.abs(v.p.x-b.x)<=130))overlooks[j]++;
          if(b.active&&on.length>1)pairs++;
        });
      }
      if(n===60*120){ const d=m.score[0]-m.score[1]; if(Math.abs(d)>.01)trailing=d>0?1:0; }
    }
  }
  steps+=n;
  if(!m.over)throw Error('match without an end');
  const k=MIX&&i%2?2-m.over.side:m.over.side+1; w[k]=(w[k]||0)+1;
  time+=m.over.why==='time'?1:0; len.push(Math.round(m.t));
  if(BR&&(m.over.rank.length!==m.views.length||m.over.rank[0]!==m.over.side&&m.over.side>=0))throw Error('ranking');
  if(BS){
    if(process.env.BASES_LOG)console.log(JSON.stringify({side:m.over.side,t:Math.round(m.t),why:m.over.why,flips,trailing,peakBytes,bytes,samples,tunnels,visits,pairs,levels:[...levels]}));
    changes+=flips; if(flips)swings++;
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
if(BS)console.log(JSON.stringify({steps,held,contested,behind,comebacks,kos,takes,changes,swings,visits,tunnels,overlooks,homeHealing,pairs,levels:[...levels],meanBytes:Math.round(bytes/samples),peakBytes}));
