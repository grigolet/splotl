// The fights that the tuning asks for (tune.js). They run without a page, see simbox.js. doJob({k,...}) -> numbers
const PALS5=['mara','anselm','odile','tobias','wren'];
// The cards of a run as the game offers them: a partner, three cards after every stage. pick 1: somebody who collects families and looks at the next bonus. 0: takes anything
function runDeck(team,pal,seed,len,pick){ const have=[]; let r=seed*48271%2147483647; const rnd=()=>(r=r*48271%2147483647)/2147483647;
  const worth=k=>{ const n=cardCount(have),q=CARD_BY_ID[k]; let v=0; for(const f of[q.craft,q.move]){ const S=stepsFor(f,pal),x=n[f]+1,next=S.find(z=>z>=x); if(next)v+=1+.45*x+(next===x?1.6:0)+(S.at(-1)-x<2&&x>2?.6:0); } return v+(FAMILIES[q.craft].hero?.8:0)+rnd()*.9; };
  for(let i=0;i<len;i++){ const o=drawCards(have,team,3,seed+97*i,pal); have.push(pick?o.map(k=>[worth(k),k]).sort((a,b)=>b[0]-a[0])[0][1]:o[rnd()*o.length|0]); } return have; }
const dice=(seed,f)=>{ let r=seed; const old=Math.random; Math.random=()=>((r=Math.imul(1664525,r)+1013904223>>>0)/4294967296); try{ return f(); }finally{ Math.random=old; } };
const JOBS={ ping:()=>CHAPTERS.length,
  // One stage of the Expedition. squad: ['rhea oren tali',family,move], gear -2..2, f: factor for the health, brain [care, fire, knows the rules], myth: how many of the team carry a Mythic weapon, enh: enhancements of each, cards: instead of a deck of its own, pro: other numbers for the robot
  stage({c,i,s,j=0,squad,gear,f=1,brain,pick=1,cards,pal=PALS5[(s*3+j)%5],pro,threat=0,myth,enh}){ builds=[squad]; const team=lineup(0,Math.max(-1,gear)),C=CHAPTERS[c],ids=cards||runDeck(team,pal,10513+s*7919,i+1,pick),mods=[cardMods(ids,pal)]; if(gear<-1)for(const q of team)if(HEROES[q[0]].role!=='DPS')q[1]='pistol'; if(myth!==undefined)team.forEach((q,i)=>{ q[3]=i<myth?1:0; }); if(enh!==undefined)team.forEach(q=>{ q[4]=enh; }); if(C.rule)mods.push(C.rule.mod); mods.push(growth(c,C.stages[i],threat)); mods.push(g=>{ g.limit=170; });
    const L=LEVELS[chapterStage(c,i)],keep=[L.tough,L.hp]; if(L.tough)L.tough*=f; if(L.hp)L.hp*=f; try{ return dice(s*77+j*1009+13,()=>{ const q=simStage({level:chapterStage(c,i),care:brain[0],fire:brain[1],max:170,brain:brain[2]?proBot({...PRO,...pro}):null,sel:{team,mods,hard:C.hard}}); return [q.done,q.time,q.taken,q.arenas]; }); }finally{ [L.tough,L.hp]=keep; } } };
sim=true; newGame({boss:'dummy',team:[['rhea','day'],['oren','facet'],['tali','reed']]}); // simStage puts back what was there
function doJob(q){ return JOBS[q.k](q); }
