// Four arenas, three crossings and one clock. Each row gives the place, floor and waves.
const CHALLENGES=[], CHALSTEP=2080, CHALEASE=[.66,.95,1.1,1.18];
// ease: how tough all four scenes are. The four bosses rise, the first one can be beaten with three Daybreaks and no cores
function addChallenge(boss,hp,ease,rows,arena=BOSS[boss].layout){
  const name=bossName({id:boss}),C={id:boss,name,boss,place:rows[0][0],scenes:[]}; CHALLENGES.push(C);
  rows.concat([[boss,null,[['boss']]]]).forEach(([place,floor,...waves],i)=>{
    const id='c'+boss+(i+1),last=i===3,layout=(last?arena:FLOORS[floor]).map(a=>a.slice());
    const scene={name,lo:0,hi:1760,tint:['#ffb060',0],way:[],waves,layout,props:last?[]:DECO[place]};
    const L=LEVELS[id]={id,name,rush:1,chal:1,sub:'Scene '+(i+1)+' of 4',w:1760,place,music:RUSHTRACK[i%2],scenes:[scene],layout};
    if(!i)L.hard=1; // Start with full energy. Further scenes carry what remains.
    if(last){ L.boss=boss; L.hp=Math.round(hp*ease); }
    else { const base=waves.flat().reduce((n,[k])=>n+BOSS[k].hp*(ELITES.includes(k)?ELITE:1),0);
      L.tough=ease*[13200,22000,33000][i]/(base*TOUGH); }
    if(i){ const prev=LEVELS[C.scenes[i-1]]; prev.next=id;
      LEVELS[prev.id+'walk']={w:CHALSTEP+L.w,place:prev.place,layout:prev.layout.concat(layout.map(([x,...a])=>[x+CHALSTEP,...a]))}; }
    C.scenes.push(id);
  });
}
addChallenge('crab',12400,CHALEASE[0],[
  ['quay',0,[['skid','L'],['skid','R'],['piper','R']],[['door','R'],['piper','L'],['chime',.6]]],
  ['causeway',1,[['vane',.3],['piper','R'],['precentor',.7],['censer','L']]],
  ['foundry',2,[['marshal',.64],['precentor',.78],['mortar','R']]]]);
addChallenge('bell',14300,CHALEASE[1],[
  ['quay',3,[['piper','L'],['chime',.5],['piper','R']],[['door','L'],['skid','R'],['chime',.7]]],
  ['foundry',0,[['mortar','L'],['marshal','R'],['herald','L'],['vane',.6]]],
  ['ramparts',1,[['cantrix',.72],['precentor',.3],['piper','R']]]]);
addChallenge('gulp',12000,CHALEASE[2],[
  ['causeway',2,[['censer','L'],['skid','R'],['skid','L']],[['piper','L'],['skid','L'],['skid','R']]],
  ['ramparts',3,[['piper','R'],['marshal','R'],['piper','L'],['skid','R']]],
  ['foundry',1,[['marshal',.68],['marshal',.81],['skid','R']]]],FLOORS[2]);
addChallenge('monolith',13200,CHALEASE[3],[
  ['foundry',3,[['mortar','L'],['skid','R'],['herald','R']],[['door','L'],['censer','R'],['skid','L']]],
  ['ramparts',2,[['vane',.6],['precentor',.3],['mortar','R'],['chime',.5]]],
  ['quay',1,[['marshal','L'],['marshal','R'],['skid','R']]]]);

// Steps hold the total points for that choice. Mark immunity saves a mark name in place of a number.
const HURDLES=[
  ['hp','Enemy HP',[1,2,3,4,5,6,7,8],s=>'Enemies have +'+25*s+'% [HP].'],
  ['atk','Enemy damage',[1,2,3,4],s=>'Enemies deal +'+25*s+'% [DMG].'],
  ['def','Enemy DEF',[1,2,3],s=>'Enemies have +'+80*s+' [DEF], up to 900.'],
  ['time','Less time',[1,2,4],s=>20*s+' s less. Finish in '+(210-20*s)+' s.'],
  ['reload','Slow reload',[1,2],s=>'Reload time +'+30*s+'%, including on the bench.'],
  ['slowskill','Slow skills',[1,2],s=>'Skill cooldowns +'+25*s+'%.'],
  ['noenergy','Less energy',[1,2],s=>'Energy from hits and time −'+35*s+'%.','ult'],
  ['swapslow','Slow switches',[1,2],s=>'Switch cooldown +'+s+' s, to '+(SWAP+s).toFixed(2)+' s.','swap'],
  ['noheal','Weak healing',[1,2],s=>'Healing and barriers −'+(s===1?40:75)+'%. Scene 3 restores heroes to at least '+(s===1?36:15)+'% [HP].'],
  ['clock','Long stuns',[2],()=> 'Hero stuns last 1.5 s. Servant hits above 15 [DMG] also stun.'],
  ['elite','More elites',[3],()=> 'One more elite in each of scenes 1, 2 and 3.'],
  ['skull','Falling shells',[1,2],s=>'Every '+(s===1?9:6)+' s a shell targets your position for 16 [DMG].'],
  ['ember','Burning ground',[1],()=> 'Fallen elites leave 3 m of fire for 5 s. Each hit deals 10 [DMG].'],
  ['res','Enemy resistance',[2,4],s=>s===1?'Enemies gain +15% [CRIT RES] and +20% [CRIT DMG RES].':'Enemies gain +25% [CRIT RES], +35% [CRIT DMG RES] and +10% [PEN RES].'],
  ['nomark','Immune to a mark',[2],s=>PREP.includes(s)?'Enemies are immune to ['+MARKS[s].name+'].':'Enemies are immune to one mark from your weapons.'],
  ['air','In the air',[2],()=> 'Shots deal −30% [DMG] on the ground and +20% in the air. Fall 35% slower while firing.','move'],
  ['stand','Stand still',[2],()=> 'Run speed −30%. Stand still for 1.5 s for +20% [DMG] and stun immunity until you move.','move'],
  ['close','Close range',[2],()=> 'Within 6 m, +15% [DMG]. Beyond 10 m, −45% [DMG].','range'],
  ['long','Long range',[2],()=> 'Within 8 m, −45% [DMG]. Beyond 12 m, +15% [DMG].','range'],
  ['drain','Losing health',[2],()=> 'The active hero loses 3% of max [HP] per second down to 15%. Below 50% [HP], +25% [Fire Rate].'],
  ['ammo','Big magazine',[2],()=> 'Magazines hold 50% more rounds. Reload time +120%, including on the bench.','reload'],
  ['swap','Rare switches',[3],()=> 'Switch cooldown is 8 s. After 5 s on the field, +15% [ATK] until switched.','swap'],
  ['relaychoir','Quick switches',[2],()=> 'Switch in for +20% [DMG] for 3 s. After 6 s on the field, −30% [DMG] until switched.','swap'],
  ['ult','Skills feed ultimates',[2],()=> 'No energy from hits or time. Each skill gives the team 15 energy. Ultimates deal +25% [DMG].','ult'],
  ['glass','Fragile',[3],()=> 'Heroes have −35% max [HP]. Hits on weak spots and [Crystal] deal +20% [DMG].'],
  ['powder','Stronger Bursts',[2],()=> 'Shots deal −25% [DMG]. Bursts deal +35% [DMG]. Double Bursts refill 15% of the magazine.']
].map(([id,name,steps,text,tag=id],i)=>({id,name,steps,text,tag,kinds:id==='nomark'?team=>hurdleMarks(team):undefined,icon:id,twist:+(i>=15),need:+'000001111222333'.concat('11112223333')[i]}));
// Every beaten boss opens the next one, more penalties, and room for one more pact. tier: how many are beaten, 0 to 3
const hurdleCap=tier=>[12,18,24,Infinity][tier], chalTier=()=>Math.min(3,CHALLENGES.filter(c=>bestOf(c.id).pts>=0).length), chalOpen=c=>{ const i=CHALLENGES.indexOf(c); return !i||bestOf(c.id).pts>=0||bestOf(CHALLENGES[i-1].id).pts>=0; };
const hurdleTime=p=>210-20*(p.time||0);
const hurdleCost=(h,s)=>h.id==='nomark'?PREP.includes(s)?2:0:Number.isInteger(s)&&h.steps[s-1]||0;
const hurdlePoints=p=>HURDLES.reduce((n,h)=>n+hurdleCost(h,p[h.id]),0);
// Pacts never use up the limit: only penalties do. The score (records, coins, what opens) stays within the limit, pacts included
const penaltyPoints=p=>HURDLES.reduce((n,h)=>n+(h.twist?0:hurdleCost(h,p[h.id])),0), hurdleScore=(p,tier)=>Math.min(hurdleCap(tier),hurdlePoints(p));
const hurdleMarks=team=>PREP.filter(k=>team.some(m=>{
  const w=typeof m==='string'?gunOf(m):Array.isArray(m)?m[1]:m.w;
  return (typeof w==='string'?anyGun(w):w)?.mark===k;
}));
function hurdleBlocked(p,id,s,team,tier){
  const h=HURDLES.find(q=>q.id===id);
  if(!h)return 'Unknown difficulty.';
  if(!s)return '';
  const need=Math.max(h.need,id==='hp'&&s>4?s>6?3:2:0);
  if(need>tier)return 'Beat '+CHALLENGES[need-1].name+' first.';
  if(id==='nomark'&&!hurdleMarks(team).includes(s))return 'Choose a mark your team leaves.';
  if(!hurdleCost(h,s))return 'Choose a valid step.';
  const other=HURDLES.find(q=>q.id!==id&&q.tag===h.tag&&p[q.id]);
  if(other)return 'Remove '+other.name+' first.';
  if(id==='drain'&&!p.atk)return 'Requires Enemy damage.';
  const next={...p,[id]:s};
  if(h.twist){
    const n=HURDLES.filter(q=>q.twist&&next[q.id]).length;
    if(n>tier)return n>3?'All 3 pact slots are full.':'Beat '+CHALLENGES[tier].name+' to take one pact more.';
    if(penaltyPoints(next)<4*n)return (n===1?'A pact needs 4 penalty points. ':'Pact number '+n+' needs '+4*n+' penalty points. ')+'You have '+penaltyPoints(next)+'.';
  }
  return !h.twist&&penaltyPoints(next)>hurdleCap(tier)?'All '+hurdleCap(tier)+' penalty points are used. Take another penalty off first.':'';
}
function cleanPicks(p,team,tier){
  const out={}; // Check the penalties before the pacts that need them.
  for(const {id} of HURDLES)if(p[id]&&!hurdleBlocked(out,id,p[id],team,tier))out[id]=p[id];
  return out;
}

function hurdleMods(p){ return g=>{
  const factor=(k,n)=>change(k,v=>v*n);
  if(p.hp)factor('foehp',1+.25*p.hp);
  if(p.atk)factor('hurt',1+.25*p.atk);
  if(p.def||p.res)change('foe',e=>{
    if(p.def)e.def=Math.min(900,e.def+80*p.def);
    if(p.res){ e.rcr+=p.res===1?.15:.25; e.rcd+=p.res===1?.2:.35; if(p.res===2)e.rpen+=.1; }
    return e;
  });
  if(p.reload)factor('load',1+.3*p.reload);
  if(p.slowskill)factor('cd',1+.25*p.slowskill);
  if(p.noenergy)factor('energy',1-.35*p.noenergy);
  if(p.swapslow)change('swapcd',v=>v+p.swapslow);
  if(p.noheal){ const k=p.noheal===1?.6:.25; factor('heal',k); factor('guard',k); }
  if(p.clock){ change('herostun',()=>1.5); change('stuns',(v,d)=>v||d>15&&!g.stage.L.boss); }
  if(p.elite){
    // updateStage sets up the first wave before the first step hook.
    let added=false;
    when('step',()=>{ const S=g.stage; if(added||S.L.boss||S.wave!==0)return;
      S.queue.push([ELITES[+S.L.id.slice(-1)-1],.54]); added=true;
    });
  }
  if(p.skull){
    const gap=p.skull===1?9:6,used=g.sel.limit===undefined?0:hurdleTime(p)-g.sel.limit; let next=gap-used%gap;
    when('step',()=>{ if(g.t<next||g.over!==null||g.stage.phase!=='fight')return;
      next+=gap; foe({by:'mortar',k:'shell',src:{wind:next},ground:1,x:g.p.x,y:FLOOR,ox:0,oy:-740,vx:0,vy:0,r:-99,dmg:16,life:SHELLT+1}); cue('mob_mortar');
    });
  }
  if(p.ember)when('fall',e=>{ if(ELITES.includes(e.id))foe({by:'censer',k:'fire',ground:1,x:e.x,y:FLOOR,vx:0,vy:0,r:-99,dmg:10,life:fsec(5)}); });
  if(p.nomark)change('nomark',(v,k)=>v||p.nomark===k);
  if(p.air){ g.kits.push(()=>[['wdmg',g.p.ground?-.3:.2]]); change('fall',v=>input.fire?v*.65:v); }
  if(p.stand){
    let stillFor=0;
    factor('run',.7);
    when('step',dt=>{ const q=g.p; stillFor=q.ground&&!q.vx&&q.ko<=0?stillFor+dt:0; });
    change('nostun',v=>v||stillFor>=1.5);
    g.kits.push(()=>stillFor>=1.5?[['dmg',.2]]:null);
  }
  if(p.close||p.long)g.foes2.push(()=>{ const d=Math.abs(g.b.x-g.p.x);
    return [['dmg',p.close?(d<=300?.15:d>500?-.45:0):(d<=400?-.45:d>600?.15:0)]];
  });
  if(p.drain){
    when('step',dt=>{ const m=me(); if(!m.dead&&m.hp>.15*m.max&&g.over===null&&g.stage.phase==='fight')m.hp=Math.max(.15*m.max,m.hp-dt*.03*m.max); });
    g.kits.push(m=>m===me()&&m.hp<m.max*.5?[['rof',.25]]:null);
  }
  if(p.ammo){ factor('mag',1.5); factor('load',2.2); }
  if(p.swap){ change('swapcd',()=>8); g.kits.push(m=>m===me()&&g.t-g.since>=5?[['atk',.15]]:null); }
  if(p.relaychoir)g.kits.push(m=>{ const t=g.t-g.since; return m===me()?[['dmg',t>=6?-.3:g.swaps&&t<3?.2:0]]:null; });
  if(p.ult){ factor('energy',0); when('skill',()=>{ for(const m of g.team)charge1(m,15); }); g.foes2.push((m,o)=>o.ult?[['dmg',.25]]:null); }
  if(p.glass){ factor('maxhp',.65); g.foes2.push((m,o)=>o.weak||o.cry?[['dmg',.2]]:null); }
  if(p.powder){
    g.kits.push(()=>[['wdmg',-.25]]); change('burstdmg',v=>v+.35);
    let doubles=0; // A killing hit clears the marks before the burst event.
    when('burst',(e,by)=>{ if(g.doubles===doubles)return; doubles=g.doubles;
      const m=mate(by),n=magOf(m); m.ammo=Math.min(n,m.ammo+Math.ceil(.15*n)); if(m.ammo>0)m.load=0;
    });
  }
}; }
