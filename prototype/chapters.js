// Each group is one wave. Capitals enter from the left. Fliers drop at their lane.
const chapterStage=(c,i)=>'x'+(c+1)+String(i+1).padStart(2,'0');
const CHAPTERS=(()=>{
  const lanes={s:'skid',p:'piper',d:'door',c:'chime',v:'vane',h:'herald',m:'mortar',f:'censer',a:'cantrix',t:'precentor',l:'marshal'};
  const waves=s=>s.split(' ').map(w=>[...w].map(k=>{ const a=k.toLowerCase(),left=k!==a; return[lanes[a],'cvat'.includes(a)?left?.28:.72:left?'L':'R']; }));
  // Openings and reinforcements rotate separately so the same formation gets different cover.
  const fronts=['sSp','pPs','dS','sCc','vVp','fSs','cPd','vFs','pFd','mPs','hSs','dVc','mFv','hDp','sMm','vHc','fMp','mHd','cVm','pVfs','dDm','hFv','mPhs','vVdP'];
  const backs=['pSsC','dPp','sSd','pCc','fPv','vVf','dPc','sFf','pVvS','hPs','mSd','vHf','dFc','pMm','hVc','sDmP','mCv','hDpS','mFf','dVvP','hPsM','mVcF','hDsC','mVvP'];
  const trials=['sP tS','cV aP','dS lP','pF tV','vS aD','pM lF','cH tP','mS aV','vF lC','hP tM','dV aS'];
  const names=['Landing','Crossfire','Shields','Overhead','Wingbeats','Hot Coals','Blockade','Smoke','Guard Post','Shells','Flags','Ambush','Furnace','Iron Gate','Volley','High Ground','Sparks','Barricade','Gusts','Outriders','Heavy Guard','Ashes','Rearguard','Last Stand'];
  const rules=[null,null,
    {text:'Enemies have +100 [DEF].',mod(){ change('foe',e=>{ e.def+=100; return e; }); }},
    {text:'Healing restores 50% less HP.',mod(){ change('heal',v=>v*.5); }},
    {text:'Beyond 10 m, deal −25% [DMG].',mod(g){ g.foes2.push(()=>Math.abs(g.p.x-g.b.x)>500?[['dmg',-.25]]:null); }},
    {text:'Marks last 2 s less.',mod(){ change('marktime',v=>Math.max(0,v-2)); }}];
  const bosses=['crab','bell','gulp','monolith','gulp','monolith'], health=[30,100,106,148,174,218];
  let trial=0;
  return ['The Harbour','Lantern Road','The Foundry','The Ramparts','Flood Tide','The Citadel'].map((name,c)=>{
    const boss=bosses[c],place=['quay','causeway','foundry','ramparts','quay','ramparts'][c],hard=c>>1,n=c?20:10,hp=health[c]*1000;
    const stages=Array.from({length:n},(_,i)=>{
      if(i===n-1)return{name:['Harbour Crab','The Tower','Baron Gulp','Monolith','The Baron and the Cantrix','The Marshal and the Monolith'][c],place:boss,boss,hp:hp/TOUGH,with:c===4?['cantrix',.82]:c===5?['marshal','R']:null,waves:[[['boss']]]};
      const difficult=c?i===6||i===13:i===5,j=(i+c*5)%24,k=(i*5+c*3)%24;
      const list=waves(difficult?trials[trial++]:fronts[j]+' '+backs[k]),base=list.flat().reduce((s,[id])=>s+BOSS[id].hp*TOUGH*(ELITES.includes(id)?ELITE:1),0);
      const target=[36,86,100,117,127,132][c]*1000*(difficult?i<8?.42:.57:.24+.18*i/(n-2));
      return{name:difficult?(i<8?'The Vanguard':'The Rear Guard'):names[j],hard:+difficult,place,floor:(i+c)%FLOORS.length,tough:target/base,waves:list};
    });
    stages.forEach((q,i)=>{
      const id=chapterStage(c,i),B=q.boss&&BOSS[q.boss],layout=(B?B.layout:FLOORS[q.floor]).map(l=>[...l]);
      LEVELS[id]={...q,id,chapter:c,rush:1,exp:1,sub:`Chapter ${c+1}, stage ${i+1}${B?', boss':q.hard?', hard':''}`,w:1760,target:GOLDT,music:RUSHTRACK[c%RUSHTRACK.length],layout,
        scenes:[{name:q.name,lo:0,hi:1760,tint:['#ffb060',0],way:[],waves:q.waves,layout,props:B?[]:DECO[place]}]};
    });
    return{name,place,boss,hard,rule:rules[c],stages};
  });
})();
