// Each group is one wave. Capitals enter from the left. Fliers drop at their lane.
const chapterStage=(c,i)=>'x'+(c+1)+String(i+1).padStart(2,'0');
const crowds=new Map();
// The same stage with n more enemies: copies of its plain ones from the other side, the last waves first. More than 5 at once come as several waves
function moreFoes(L,n){ if(n<1)return L; const key=L.id+'+'+n; if(crowds.has(key))return crowds.get(key); let q;
  if(L.boss)q={...L,hp:L.hp*(1+THREAT.boss*n)}; else { const scenes=L.scenes.map(s=>({...s,waves:s.waves.map(w=>[...w])})),W=scenes.flatMap(s=>s.waves).reverse(),plain=W.map((w,j)=>(p=>p.length?p:L.scenes.flatMap(s=>s.waves).flat().filter(e=>!ELITES.includes(e[0])))(w.filter(e=>!ELITES.includes(e[0])))), other={L:'R',R:'L'};
    for(let k=0;k<n;k++){ const j=k%W.length,p=plain[j],[id,how]=p[(k/W.length|0)%p.length]; W[j].push([id,other[how]||1-how]); }
    for(const s of scenes)s.waves=s.waves.flatMap(w=>(m=>Array.from({length:m},(_,i)=>w.slice(Math.round(i*w.length/m),Math.round((i+1)*w.length/m))))(Math.ceil(w.length/5))); q={...L,scenes}; }
  crowds.set(key,q); return q; }
const CHAPTERS=(()=>{
  const lanes={s:'skid',p:'piper',d:'door',c:'chime',v:'vane',h:'herald',m:'mortar',f:'censer',a:'cantrix',t:'precentor',l:'marshal',u:'auger',r:'reel',n:'mender',q:'chevalier'};
  const waves=s=>s.split(' ').map(w=>[...w].map(k=>{ const a=k.toLowerCase(),left=k!==a; return[lanes[a],'cvat'.includes(a)?left?.28:.72:left?'L':'R']; }));
  // Openings and reinforcements rotate separately so the same formation gets different cover.
  const fronts=['sSp','pPs','dS','sCc','vVp','fSs','cPd','vFs','pFd','mPs','hSs','dVc','mFv','hDp','sMm','vHc','fMp','mHd','cVm','pVfs','dDm','hFv','mPhs','vVdP'];
  const backs=['pSsC','dPp','sSd','pCc','fPv','vVf','dPc','sFf','pVvS','hPs','mSd','vHf','dFc','pMm','hVc','sDmP','mCv','hDpS','mFf','dVvP','hPsM','mVcF','hDsC','mVvP'];
  const trials=['sP tS','cV tP','dS lP','pF tV','vS aD','pM lF','cH tP','mS aV','vF lC','hP tM','dV aS'];
  // The late chapters have their own newcomers: chapter, stage, waves
  const late={2:{3:'uS dUp',10:'rP uRs',16:'uFc rDu'},3:{4:'nDs uNp',11:'rVc nDr',14:'uR q'},4:{2:'rUs nDr',7:'uN qV',11:'uVr nFs',15:'nRv rUcS'},5:{3:'nDu rVp',7:'rN qU',11:'uCn rHs',14:'uRv qN',17:'nMr uVdR'}};
  const names=['Landing','Crossfire','Shields','Overhead','Wingbeats','Hot Coals','Blockade','Smoke','Guard Post','Shells','Flags','Ambush','Furnace','Iron Gate','Volley','High Ground','Sparks','Barricade','Gusts','Outriders','Heavy Guard','Ashes','Rearguard','Last Stand'];
  const rules=[null,null,
    {text:'Enemies have +100 [DEF].',mod(){ change('foe',e=>{ e.def+=100; return e; }); }},
    {text:'Healing restores 50% less HP.',mod(){ change('heal',v=>v*.5); }},
    {text:'Beyond 10 m, deal −25% [DMG].',mod(g){ g.foes2.push(()=>Math.abs(g.p.x-g.b.x)>500?[['dmg',-.25]]:null); }},
    {text:'Marks last 2 s less.',mod(){ change('marktime',v=>Math.max(0,v-2)); }}];
  const bosses=['crab','bell','gulp','monolith','gulp','monolith'];
  // The first prop stands on the crossing, 220 units before the second gate.
  const beyond={
    quay:[['arch',-220,1.1],['pipes',210,.8],['post',520,1],['pipes',1040,1.15],['pipes',1440,.75],['post',1650,1]],
    causeway:[['festarch',-220,1.1],['stall',220,.9],['lanternpole',550,1],['stall',970,1.15],['stall',1350,.8],['lanternpole',1600,1]],
    foundry:[['mould',-220,1],['ladle',220,.8],['anvil',620,1.1],['ladle',1040,1.15],['mould',1500,.9]],
    ramparts:[['standard',-220,1],['brazier',180,1],['standard',480,.85],['alarmbell',880,1.15],['standard',1290,.85],['brazier',1580,1]],
    flood:[['stormlamp',-220,1],['anchor',200,.9],['rowboat',620,1],['stormlamp',1010,.9],['anchor',1420,1.1],['rowboat',1640,.8]],
    citadel:[['candles',-220,1],['orrery',260,.9],['candles',620,1.1],['throne',1040,1],['candles',1370,.9],['orrery',1610,.8]]};
  const light={quay:'#ffb060',causeway:'#ff9a5a',foundry:'#ff5a30',ramparts:'#4a6ad0',flood:'#44bda4',citadel:'#965ac6'};
  let trial=0;
  // One difficulty for everybody (round 34). LIFE: thousands of HP of every stage. Nobody guessed these numbers: checks/tuneexp.py lets a robot that knows the rules play every stage with the teams, cards and gear of a player at that point, until it wins as often at the first try as the goals there say (last boss: 7 times in 100).
  // After a change of heroes, weapons or cards: tuneexp.py solve. X: DEF that the enemies have gained by the end. CROWD: enemies added to the waves, at the first and at the last stage
  const X=[0,75,50,65,55,50], CROWD=[[0,1],[1,3],[2,4],[3,5],[3,6],[4,7]];
  const LIFE=[
    [16.1,11.2,16.6,12.9,10.2,24.1,19.6,14.2,20.8,23.9],
    [36.9,30.4,44.5,57.4,52.6,41.5,69.8,47.6,67.4,75.1,42.6,68.1,71.7,118.4,109.9,131.8,88.1,124.8,90.9,235.1],
    [83,67.1,104.9,82.3,112.9,84.2,122.8,114.2,83.6,136.9,113,169.8,196.7,207.2,197.8,271.1,216.2,245.9,213.5,246.8],
    [53.3,70.1,71.1,94.1,73.6,121.3,122.9,103.9,112.3,163.2,141.4,153.9,148.3,212.3,206.2,197.6,224.9,224.7,250.2,322.9],
    [116.6,114.6,73.6,69.2,91.4,143.3,162.3,144,132,137.3,174.6,156.6,212.7,262.9,231.8,237.4,229.7,310.9,346.4,344.9],
    [124.2,150.5,169.3,135.7,135.5,126.1,234.7,220,231.9,208.1,206.2,176.5,231.1,312.2,318.4,353,409.1,293.8,412.8,698.6]];
  return ['The Harbour','Lantern Road','The Foundry','The Ramparts','Flood Tide','The Citadel'].map((name,c)=>{
    const boss=bosses[c],place=['quay','causeway','foundry','ramparts','flood','citadel'][c],hard=c>>1,n=c?20:10;
    const stages=Array.from({length:n},(_,i)=>{
      if(i===n-1)return{name:['Harbour Crab','The Tower','Baron Gulp','Monolith','The Baron and the Cantrix','The Marshal and the Monolith'][c],place:c>3?place:boss,boss,hp:LIFE[c][i]*1000/TOUGH,with:c===4?['cantrix',.82]:c===5?['marshal','R']:null,waves:[[['boss']]],grow:1,armour:X[c]};
      const difficult=c?i===6||i===13:i===5,j=(i+c*5)%24,k=(i*5+c*3)%24;
      const own=late[c]&&late[c][i+1],usual=difficult?trials[trial++]:fronts[j]+' '+backs[k],list=waves(own||usual);
      const t=Math.min(1,i/(n-2));
      return{name:difficult?(i<8?'The Vanguard':'The Rear Guard'):names[j],hard:+difficult,place,floor:(i*5+c*3)%FLOORS.length,grow:t,armour:Math.round(t*X[c]),waves:list};
    });
    stages.forEach((q,i)=>{
      const id=chapterStage(c,i),B=q.boss&&BOSS[q.boss];
      const scenes=[{name:q.name,lo:0,hi:1760,tint:['#ffb060',0],way:[],waves:q.waves.slice(0,1),layout:B?B.layout:FLOORS[q.floor],props:B?[]:DECO[place]}];
      if(!B)scenes.push({name:q.name,lo:2200,hi:3960,tint:[light[place],.13],way:[],waves:q.waves.slice(1),layout:FLOORS[(q.floor+7)%FLOORS.length],props:beyond[place]});
      LEVELS[id]={...q,id,chapter:c,number:i+1,rush:1,exp:1,sub:`Chapter ${c+1}, stage ${i+1}${B?', boss':q.hard?', hard':''}`,w:scenes[scenes.length-1].hi,target:GOLDT,music:RUSHTRACK[c%RUSHTRACK.length],scenes,
        layout:scenes.flatMap(s=>s.layout.map(([x,...rest])=>[s.lo+x,...rest]))};
      if(B)return; const[lo,hi]=CROWD[c],L=LEVELS[id]=moreFoes(LEVELS[id],Math.round(lo+(hi-lo)*q.grow)-q.hard); q.waves=L.scenes.flatMap(s=>s.waves);
      L.tough=q.tough=LIFE[c][i]*1000/q.waves.flat().reduce((s,[id])=>s+BOSS[id].hp*TOUGH*(ELITES.includes(id)?ELITE:1),0);
    });
    crowds.clear(); return{name,place,boss,hard,rule:rules[c],stages};
  });
})();
// The later in a chapter, the more DEF the enemies have and the harder they hit
// Threat (round 34): the difficulty is the same for everybody. Whoever has finished a chapter may play it again with a Threat of their choice, fixed for the whole run. Per level: one more enemy (a boss gets health instead), more DEF, harder hits, more coins
const THREAT={max:10,def:15,hurt:.04,boss:.07,coins:.2};
// How much harder everything hits, chapter by chapter
const HURT=[1,1.1,1.3,1.5,1.75,2];
const growth=(c,q,threat=0)=>()=>{ const t=q.grow??1, X=(q.armour??0)+threat*THREAT.def; if(threat)change('hurt',v=>v*(1+THREAT.hurt*threat)); if(X)change('foe',e=>{ e.def=Math.max(e.def,Math.min(550,e.def+X)); return e; }); change('hurt',v=>v*HURT[c]*(c?1+.1*t:.9+.1*t)); };
