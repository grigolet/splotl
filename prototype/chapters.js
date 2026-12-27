// Each group is one wave. Capitals enter from the left. Fliers drop at their lane.
const chapterStage=(c,i)=>'x'+(c+1)+String(i+1).padStart(2,'0');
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
  const bosses=['crab','bell','gulp','monolith','gulp','monolith'], health=[18,132,118,152,174,218];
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
  // How a chapter grows (council, docs/council/round30): thousands of HP in one stage = B x (a + b t + d t^3), t from 0 at the first to 1 at the last stage before the boss.
  // The cards make a team stronger with every stage, so the last third grows fastest. H: the hard stages. X: DEF that the enemies have gained by the end
  const CURVE=[[36,.17,.11,0,[.32],0],[86,.17,.14,.365,[.31,.61],75],[100,.21,.18,.16,[.39,.64],50],[117,.21,.18,.15,[.39,.63],65],[127,.22,.17,.12,[.38,.6],55],[132,.22,.17,.11,[.38,.59],50]];
  return ['The Harbour','Lantern Road','The Foundry','The Ramparts','Flood Tide','The Citadel'].map((name,c)=>{
    const boss=bosses[c],place=['quay','causeway','foundry','ramparts','flood','citadel'][c],hard=c>>1,n=c?20:10,hp=health[c]*1000,[B,a,b,d,H,X]=CURVE[c];
    const stages=Array.from({length:n},(_,i)=>{
      if(i===n-1)return{name:['Harbour Crab','The Tower','Baron Gulp','Monolith','The Baron and the Cantrix','The Marshal and the Monolith'][c],place:c>3?place:boss,boss,hp:hp/TOUGH,with:c===4?['cantrix',.82]:c===5?['marshal','R']:null,waves:[[['boss']]],grow:1,armour:X};
      const difficult=c?i===6||i===13:i===5,j=(i+c*5)%24,k=(i*5+c*3)%24;
      const own=late[c]&&late[c][i+1],usual=difficult?trials[trial++]:fronts[j]+' '+backs[k],list=waves(own||usual),base=list.flat().reduce((s,[id])=>s+BOSS[id].hp*TOUGH*(ELITES.includes(id)?ELITE:1),0);
      const t=Math.min(1,i/(n-2)), target=B*1000*(difficult?H[i<8?0:1]:a+b*t+d*t**3);
      return{name:difficult?(i<8?'The Vanguard':'The Rear Guard'):names[j],hard:+difficult,place,floor:(i+c)%FLOORS.length,tough:target/base,grow:t,armour:Math.round(t*X),waves:list};
    });
    stages.forEach((q,i)=>{
      const id=chapterStage(c,i),B=q.boss&&BOSS[q.boss];
      const scenes=[{name:q.name,lo:0,hi:1760,tint:['#ffb060',0],way:[],waves:q.waves.slice(0,1),layout:B?B.layout:FLOORS[q.floor],props:B?[]:DECO[place]}];
      if(!B)scenes.push({name:q.name,lo:2200,hi:3960,tint:[light[place],.13],way:[],waves:q.waves.slice(1),layout:FLOORS[(q.floor+1)%FLOORS.length],props:beyond[place]});
      LEVELS[id]={...q,id,chapter:c,number:i+1,rush:1,exp:1,sub:`Chapter ${c+1}, stage ${i+1}${B?', boss':q.hard?', hard':''}`,w:scenes[scenes.length-1].hi,target:GOLDT,music:RUSHTRACK[c%RUSHTRACK.length],scenes,
        layout:scenes.flatMap(s=>s.layout.map(([x,...rest])=>[s.lo+x,...rest]))};
    });
    return{name,place,boss,hard,rule:rules[c],stages};
  });
})();
// The later in a chapter, the more DEF the enemies have and the harder they hit
const growth=(c,q)=>()=>{ const t=q.grow??1, X=q.armour??0; if(X)change('foe',e=>{ e.def=Math.max(e.def,Math.min(550,e.def+X)); return e; }); change('hurt',v=>v*(c?1+.1*t:.9+.1*t)); };
