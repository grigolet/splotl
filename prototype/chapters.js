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
  // The day goes on from stage to stage (round 34): each chapter has five lights, and its boss waits in the last one. [colour, strength], laid over the background only
  const DAYS={quay:[['#ffb48c',.2],['#ffffff',0],['#ffb040',.2],['#b0508c',.3],['#1a2458',.5]],causeway:[['#ffd8a0',.2],['#ffffff',0],['#d8506a',.22],['#5a3c96',.34],['#141c46',.46]],foundry:[['#ffffff',0],['#ff7a30',.16],['#a03c50',.26],['#3c50a0',.26],['#ff4620',.24]],
    ramparts:[['#ff9678',.24],['#ffffff',0],['#3c78d2',.2],['#7850c8',.24],['#c83c50',.22]],flood:[['#ffffff',0],['#ffd28c',.2],['#1e966e',.2],['#3c50b4',.28],['#141e46',.42]],citadel:[['#ffffff',0],['#c83c78',.18],['#3c64c8',.22],['#dc9646',.2],['#a01e3c',.28]]};
  const light={quay:'#ffb060',causeway:'#ff9a5a',foundry:'#ff5a30',ramparts:'#4a6ad0',flood:'#44bda4',citadel:'#965ac6'};
  const known=PALS.day.map(q=>hex(q)); for(const[c,k]of DAYS.quay.flatMap(([c,k])=>[[c,k],[c,k+.07]]))if(k>.1)for(const q of new Set(PALS.day.slice(0,DAYPIX))){ const v=hexMix(q,c,k),a=hex(v); if(!known.some(b=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2<90)){ known.push(a); PALS.day.push(v); } }
  let trial=0;
  // One difficulty for everybody (round 34). LIFE: thousands of HP of every stage. Nobody guessed these numbers: checks/tuneexp.py lets a robot that knows the rules play every stage with the teams, cards and gear of a player at that point, until it wins as often at the first try as the goals there say (last boss: 7 times in 100).
  // After a change of heroes, weapons or cards: tuneexp.py solve. X: DEF that the enemies have gained by the end. CROWD: enemies added to the waves, at the first and at the last stage
  const X=[0,75,50,65,55,50], CROWD=[[0,1],[1,3],[2,4],[3,5],[3,6],[4,7]];
  const LIFE=[
    [9.7,13.3,10.9,9,9.3,19.6,14.7,9.9,17.3,15.4],
    [33.8,28.1,45.2,55.3,46.9,46,65.7,34.4,69.1,71.4,40.6,83.4,83.3,104.5,119.8,126.4,99.6,118.1,103.7,198.5],
    [71.9,65.5,95,80,105.1,76.2,123.9,102.9,76.3,130,113,147,193.3,167.4,207.4,231.9,230.8,216.1,187.7,192.5],
    [65.9,78.1,74.5,105.5,83,133,144,101.7,116,180.1,150.1,184.9,181.5,236.9,240.8,240.1,254,290.7,286.1,341.5],
    [127.6,113.8,98.4,75,105.6,164,180.4,164.7,142.5,168.1,186.2,189,247.1,303.6,239.9,289,271.4,336.4,378.9,412.2],
    [132.3,162.4,178,136.9,165.2,147.1,247.9,234.4,237,229,241,234.6,277.9,371.2,355.9,461.2,489.7,339.3,530.9,801.9]];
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
      const id=chapterStage(c,i),B=q.boss&&BOSS[q.boss],day=B&&!['quay','flood','citadel'].includes(place)?DAYS.quay[{bell:3,gulp:2,monolith:4}[q.boss]??4]:DAYS[place][Math.min(4,Math.floor(i*5/n))];
      const scenes=[{name:q.name,lo:0,hi:1760,tint:day,way:[],waves:q.waves.slice(0,1),layout:B?B.layout:FLOORS[q.floor],props:B?[]:DECO[place]}];
      if(!B)scenes.push({name:q.name,lo:2200,hi:3960,tint:day[1]?[day[0],day[1]+.07]:[light[place],.1],way:[],waves:q.waves.slice(1),layout:FLOORS[(q.floor+7)%FLOORS.length],props:beyond[place]});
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
