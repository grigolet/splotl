const STRIDE={run:200,wait:4}, STRIDETEXT='A stride is 4 m of running, once per 4 s.';
// Family steps add up. The key doubles as the icon.
const FAMILIES=(()=>{
  const family=(craft,name,a,b,c)=>({name,craft,steps:{3:a,5:b,7:c}});
  return{
    powder:family(1,'Burst','[Burst] +20% [DMG].','A [Burst] hits other enemies within 4 m for 60% of [ATK].','3 [Burst] marks trigger a full 4-mark hit.'),
    brass:family(1,'Ammo','Magazine size +30%.','A reload gives the team +55% [DMG] for 6 s.','Gain +15% [Crit Rate] and +90% [Crit DMG]. The last third of a magazine deals +60% [DMG].'),
    salt:family(1,'Wound','Up to 8 [Wound] marks per enemy.','Each excess [Wound] hits for 85% of [ATK], up to 3 hits per second.','Each [Wound] gives 3% more [Vulnerable], 5% in all. On defeat, all pass to the nearest enemy within 8 m.'),
    wick:family(1,'Haunt','[Haunt] burn +25%.','Defeated enemies pass up to 3 [Haunt] marks to each enemy within 6 m.','Up to 9 [Haunt] marks per enemy.'),
    shard:family(1,'Crystal','[Crystal] hits gain +0.08 [Spot] (base ×1.26).','Every 8th [Crystal] hit strikes other enemies within 6 m for 50% of [ATK].','Against enemies with a [Crystal], gain +75% [Crit DMG].'),
    hearth:family(1,'Healing','Excess healing becomes a barrier of up to 30 HP for 8 s.','With a barrier, gain +55% [DMG].','Each 25 HP healed, including excess, gives the team +8% [DMG], +2% [Crit Rate] and +10% [Crit DMG] this stage, up to 8 times.'),
    skill:family(0,'Skill','Skills recharge 20% faster.','After a skill, the team gains +20% [DMG] for 6 s.','Every 3rd team skill recharges instantly, at most once per 5 s.'),
    ult:family(0,'Ultimate','Start with at least 40 energy per hero.','Ultimates gain +50% [DMG].','An ultimate gives each other hero 35 energy.'),
    swap:family(0,'Switch','The incoming hero gains +15% [Fire Rate] and [DMG] for 5 s, once per 4 s.','The outgoing hero strikes the target for 120% of [ATK], once per 4 s.','Every 3rd voluntary switch triggers a full [Burst]. Count one switch per 4 s.'),
    // A stride: STRIDE.run of running, at most once per STRIDE.wait. The key is from the time of the dash button (round 30)
    dash:family(0,'Footwork','Each stride gives +12% [Fire Rate] for 3 s.','Each stride gives the team +20% [DMG] for 4 s.','Every 2nd stride charges the next weapon hit: 150% of [ATK] more, and 1 of each mark your team can apply.')
    ,
    // Cards made for one hero: only offered while that hero is in the team
    crown:{name:'Crown',craft:1,hero:'ilvara',steps:{2:'Crown points gain +120% [DMG], both ways.',4:"7 points instead of 5, ready 3 s sooner. The [DMG] Sia gains from points that come back counts for the whole team."}},
    // Cards of a partner: only offered in a chapter with that partner
    tug:{name:'Tugboat',craft:1,pal:'mara',steps:{2:'The team gains +10% [DMG].',4:`A third skill button: the tugboat shoots for ${PAL().time} s, ${PAL().rate} times per second for ${pc(PAL().pow)} of [ATK]. Cooldown ${PAL().cd} s.`,6:`The tugboat shoots for ${PAL().long} s and ends with a broadside: ${pc(PAL().side)} of [ATK] to each enemy within ${mt(PAL().sideR)} of the target.`}},
    ...PALFAMS()
  };
})();
// Whoever plans a deck gets more out of it than somebody who takes anything (round 51): every complete family, which means its last bonus, gives the whole team more [DMG]. For Crown that is a bonus of its own
const COMPLETE=.3; { const t=`Family complete: the team gains +${pc(COMPLETE)} [DMG].`; for(const F of Object.values(FAMILIES))if(F.hero)F.steps[6]=t; else F.steps[Math.max(...Object.keys(F.steps))]+=' '+t; }
// A partner who only comes along with single cards gives the first bonus, not the others (round 51)
const stepsFor=(k,pal)=>FAMILIES[k].pal&&pal!==undefined&&FAMILIES[k].pal!==pal?stepsOf(k).slice(0,1):stepsOf(k);
const BONDS=Object.keys(FAMILIES).filter(k=>FAMILIES[k].hero||FAMILIES[k].pal), stepsOf=k=>Object.keys(FAMILIES[k].steps).map(Number), topOf=k=>Math.max(...stepsOf(k)), upTo=k=>Array.from({length:topOf(k)},(_,i)=>i+1);
const CHANCE={again:.5,gems:.5,cargo:.3,anchor:.05,flare:.1,more:.2}, oddsOf=p=>`${pc(p)} chance`; // every chance is written on the card. A chance of 10% comes at the latest with the 10th try in a row (lucky in crown.js)
const CARDS=[
  ['fuse','Short Fuse','After a skill, the next [Burst] gains +60% [DMG].'],
  ['horn','Powder Horn','Skills apply 2 [Burst] marks to the target.'],
  ['grand','Grand Charge','Ultimates trigger a full [Burst] on each enemy within 8 m.'],
  ['echo','Long Echo','A [Burst] gives each hero 3 energy, once per second.'],
  ['match','Passed Match','After a switch, the next 3 weapon hits each apply 1 [Burst] mark.'],
  ['hot','Hot Hands','After a switch, [Burst] gains +30% [DMG] for 6 s.'],
  ['spark','Spark Trail','Land after a jump to apply 2 [Burst] marks to the target, once per 6 s.'],
  ['running','Running Fire','Each stride gives [Burst] +25% [DMG] for 4 s.'],
  ['belt','Fresh Belt','Use a skill to refill your magazine and gain +15% [Fire Rate] for 6 s.'],
  ['drum','Drum Major','After a skill, team shots cost no ammo for 5 s.'],
  ['salute','Full Salute','After an ultimate, the team gains +30% [Fire Rate] for 8 s.'],
  ['counted','Counted Shots','A reload gives each hero 5 energy, once per 4 s.'],
  ['barrel','Warm Barrel','The incoming hero gains +25% [Fire Rate] for 5 s.'],
  ['empty','Empty Hands','Leave with less than 25% ammo to give the incoming hero +35% [DMG] for 6 s.'],
  ['quick','Quick Hands','A stride during a reload finishes it, once per 6 s.'],
  ['low','Low Brass','Crouch for 0.4 s to gain +18% [Fire Rate] for 3 s, once per 5 s.'],
  ['brine','Brine','Skills apply 2 [Wound] marks to each enemy within 8 m.'],
  ['sea','Open Sea','Skills gain +8% [DMG] per [Wound] on the enemy.'],
  ['tide','Spring Tide','Ultimates fill the target with [Wound] marks for 10 s.'],
  ['red','Red Water','Every 5th new [Wound] gives each hero 1 energy, once per second.'],
  ['salt','Salt Hands','For 6 s, the incoming hero gains +4% [DMG] per [Wound] on the enemy.'],
  ['water','Low Water','After a switch, the next 4 weapon hits each apply 1 [Wound].'],
  ['cut','Cutwater','A stride hits the nearest enemy within 4 m for 60% of [ATK] and applies 2 [Wound] marks.'],
  ['slip','Slippery Deck','Take 25% less damage while your target has at least 4 [Wound] marks.'],
  ['oil','Lamp Oil','After a skill, [Haunt] burn increases by 50% for 6 s.'],
  ['dreams','Long Dreams','While any [Haunt] burns, skills recharge 20% faster.'],
  ['vigil','Vigil Light','Ultimates gain +7% [DMG] per [Haunt] on the enemy.'],
  ['smoke','Smoke','Defeat an enemy with [Haunt] to give each hero 5 energy.'],
  ['lamp','Passed Lamp','Switch to apply 2 [Haunt] marks to the target.'],
  ['moth','Moth','For 6 s, the incoming hero gains +20% [DMG] against enemies with at least 3 [Haunt] marks.'],
  ['wisp',"Will-o'-Wisp",'Land after a jump to apply 2 [Haunt] marks to each enemy within 6 m, once per 6 s.'],
  ['shadow','Shadow Step','Each stride increases [Haunt] burn by 75% for 2 s.'],
  ['cold','Cold Cut','Skills stun the target for 1 s.'],
  ['edge','Fine Edge','After a skill, gain +10% [Crit Rate] and +20% [Crit DMG] for 6 s.'],
  ['cathedral','Cathedral','Ultimates apply 1 [Crystal] to each enemy within 8 m.'],
  ['tone','Clear Tone','A critical [Crystal] hit gives each hero 1 energy, once per second.'],
  ['mirror','Mirror Door','Switch to refresh all [Crystal] marks and gain +20% [Crit DMG] for 6 s.'],
  ['weak','Weak Moment','Switch within 3 s of stunning an enemy to gain +40% [DMG] for 6 s.'],
  ['splinter','Splinter Step','Jump again in the air to apply 1 [Crystal] and stun the target for 1 s, once per 7 s.'],
  ['view','Clear View','While you are in the air, gain +12% [Crit Rate].'],
  ['bread','Bread and Salt','Skills heal the active hero for 10 HP.'],
  ['plate','Full Plate','For 8 s after a skill, gain +1.5% [DMG] per 10 HP you have.'],
  ['harvest','Harvest Feast','Ultimates heal each hero for 30 HP.'],
  ['kept','Kept Flame','Each 25 HP healed gives each hero 3 energy, once per 2 s.'],
  ['table','Set Table','The incoming hero gains a 15 HP barrier for 6 s.'],
  ['bowl','Second Bowl','Enter at full HP for +20% [DMG] for 6 s. Waiting heroes heal 2 HP per second.'],
  ['feet','Sure Feet','Land after a jump to heal 8 HP, once per 6 s.'],
  ['open','Open Door','For 4 s after a stride, gain +14% [DMG] while above 80% HP.']
].map(([id,name,text],i)=>{ const keys=Object.keys(FAMILIES),move=keys[6+(i>>1)%4]; if(move==='swap')text+=' Switch bonuses trigger once per 4 s.'; if(/stride/.test(text))text+=' '+STRIDETEXT; return{id,name,text,craft:keys[i>>3],move}; }), MAINCARDS=CARDS.length;
for(const[id,craft,move,name,text]of[
  ['again','crown','skill','Once More',`A point that comes back has a ${oddsOf(CHANCE.again)} to fly out and back once more.`],
  ['gems','crown','ult','Red Gems',`A thrown point has a ${oddsOf(CHANCE.gems)} to apply 1 more [Burst].`],
  ['ripe','crown','skill','Hot Gold','Each [Burst] charges all points in the arena fully.'],
  ['gate','crown','swap','Last Look',"When Sia leaves, her points fly back, fully charged."],
  ['quay','crown','dash','Quay Walk','Each stride of Sia throws 1 extra point that is not taken from her crown, up to 3 at a time. '+STRIDETEXT],
  ['luck','crown','ult','Lucky Point',`Every chance on your cards rises by ${pc(CHANCE.more)}. Sia gains +12% [Crit Rate].`],
  ['whistle','tug','skill',"Pilot's Whistle",`Each skill calls 2 tugboat shots for ${pc(PAL().small)} of [ATK] each.`],
  ['cargo','tug','dash','Lost Cargo',`A defeated enemy has a ${oddsOf(CHANCE.cargo)} to leave a crate: 10 HP, 6 energy and a full magazine for the active hero.`],
  ['anchor','tug','swap','Loose Anchor',`A weapon hit has a ${oddsOf(CHANCE.anchor)} to drop an anchor: 150% of [ATK] and a 1 s stun. Once per 3 s.`],
  ['flare','tug','ult','Signal Flare',`A tugboat shot has a ${oddsOf(CHANCE.flare)} to apply 1 of each mark your team can apply.`],
  ['coal','tug','ult','Good Coal','Each tugboat shot that hits gives the team +2% [DMG] for 5 s, up to 8 times.'],
  ['rope','tug','swap','Tow Rope',`Each switch calls 2 tugboat shots for ${pc(PAL().small)} of [ATK] each. Switch bonuses trigger once per 4 s.`],
  ['wake','tug','dash','Low Pass',`Each stride calls 1 tugboat shot for ${pc(PAL().small)} of [ATK]. `+STRIDETEXT], ...PALCARDS() ])CARDS.push({id,name,text,craft,move});
const CARD_BY_ID=Object.fromEntries(CARDS.map(q=>[q.id,q]));
function cardCount(ids){ const n=Object.fromEntries(Object.keys(FAMILIES).map(k=>[k,0])); for(const id of ids){ const q=CARD_BY_ID[id]; if(q){ n[q.craft]++; n[q.move]++; } } return n; }
function cardSteps(ids,pal){ const n=cardCount(ids),out=[]; for(const family in n)for(const step of stepsFor(family,pal))if(n[family]>=step)out.push({family,step,text:FAMILIES[family].steps[step]}); return out; }
function cardMarks(team){ const marks=new Set(); for(const[id,w]of team){ const k=anyGun(w||HEROES[id].sig).mark; if(k)marks.add(k); if(id==='rhea'||id==='ilvara')marks.add('burst'); if(id==='oren')marks.add('crystal'); if(id==='lumi')marks.add('haunt'); } return marks; }
// pal: the partner of the chapter. undefined: no partners at all. Cards of the others that do nothing on their own (ALONE) wait for a card that makes them work
const ALONE={coal:['whistle','rope','wake'],flare:['whistle','rope','wake'],stamp:['pledge','auction','umbrella','toss'],pledge:['auction','umbrella','interest','half']};
function cardPool(team,pal,have=[]){ const marks=cardMarks(team); return CARDS.filter(q=>{ const F=FAMILIES[q.craft]; return F.hero?team.some(m=>m[0]===F.hero):F.pal?pal!==undefined&&(F.pal===pal||!ALONE[q.id]||ALONE[q.id].some(id=>have.includes(id))):q.craft==='brass'||q.craft==='hearth'||marks.has(F.name.toLowerCase()); }); }
// The first offer of a chapter: only cards of the partner. After that each place in an offer belongs to the partner with the chance OWN, as long as there are cards left; the cards of the other partners come a little less often than common ones.
// RARE: cards that turned out stronger than the rest (checks/cardpower.py) come less often, weak ones more often. The game does not say so
const OWN=.27, GUEST=.5, RARE={grand:.5,tail:.7,spring:.75,salute:.8,luck:.8,edge:.85,mirror:.85,oil:.85};
function drawCards(have,team,n,seed,pal,no=[]){
  const all=cardPool(team,pal,have).filter(q=>!have.includes(q.id)),ownCard=q=>!!pal&&FAMILIES[q.craft].pal===pal,first=!!pal&&!have.length,counts=cardCount(have),out=[];
  let pool=first?all.filter(ownCard):all; const fresh=pool.filter(q=>!no.includes(q.id)); if(fresh.length>=n)pool=fresh;
  let r=2166136261; for(const ch of String(seed))r=Math.imul(r^ch.charCodeAt(0),16777619);
  const weights=pool.map(q=>{ const F=FAMILIES[q.craft]; return (RARE[q.id]??1)*(F.hero?2.2:F.pal&&!ownCard(q)?GUEST:1)*(1+.08*Math.min(6,counts[q.craft])+.05*Math.min(6,counts[q.move])); });
  while(pool.length&&out.length<n){
    let mine=0,rest=0; pool.forEach((q,i)=>ownCard(q)?mine+=weights[i]:rest+=weights[i]); const lift=mine&&rest?rest*OWN/(1-OWN)/mine:1, W=weights.map((w,i)=>ownCard(pool[i])?w*lift:w);
    r^=r<<13; r^=r>>>17; r^=r<<5;
    let v=(r>>>0)/4294967296*W.reduce((a,b)=>a+b,0),i=0;
    while(i<W.length-1&&(v-=W[i])>=0)i++;
    out.push(pool.splice(i,1)[0].id); weights.splice(i,1);
  }
  return out;
}
// Direct hits use the normal damage calculation and appear under the run in results.
function cardDamage(pow,m,e=g.b){ if(!e.gone)onto(e,()=>{ const c=bossMid(); damage(pow,c.x,c.y,'help',null,m.id,{S:kit(m),as:'run'}); }); }
// pal: whose button it is. Without it: the partner with the most cards
function cardMods(ids,pal){
  const n=cardCount(ids),has=Object.fromEntries(ids.map(id=>[id,1]));
  return g=>{
    if(!ids.length)return;
    const now=()=>g.stage?.used??g.t,marks=cardMarks(g.sel.team),p=g.p,until={},active=k=>until[k]>now(),wait=(k,t)=>until[k]=now()+t;
    let coal=[],fuse=0,casts=0,swaps=0,match=0,water=0,wounds=0,shards=0,healed=0,allHealing=0,strides=0,strike=0,ran=0,low=0;
    // Keep rolling windows, including two effects at exactly the same instant.
    const spend=(list,span,max,value=1)=>{
      while(list.length&&list[0][0]<=now()-span+1e-8)list.shift();
      for(const q of list)max-=q[1]; const v=Math.min(value,max);
      if(v>0)list.push([now(),v]); return v;
    };
    const energy=(v,except)=>{ for(const m of g.team)if(!m.dead&&m!==except)charge1(m,spend(m.cardEn??=[],10,40,Math.min(v,ENERGY-m.en))); };
    const on=(k,f)=>when(k,(...a)=>{ if(g.cardBusy)return; g.cardBusy=1; try{ f(...a); }finally{ g.cardBusy=0; } });
    const refill=m=>{ m.ammo=magOf(m); m.load=m.rest=0; };
    const near=(a,b,r)=>dist(a.x,a.y,b.x,b.y)<=r*50;
    const around=(a,r,f)=>{ for(const e of g.mobs)if(e!==a&&!e.gone&&!shut(e)&&near(a,e,r))onto(e,()=>f(e)); };
    const mark=(k,v=1,by=me().id)=>{ if(someone()){ const c=bossMid(); addMark(k,by,c.x,c.y,v); } };
    const overflow=[];
    change('skipburst',(v,e)=>v||!spend(e.cardBursts??=[],1,2));
    const crew=Object.keys(PARTNERS).filter(k=>n[PARTNERS[k].family]),main=pal!==undefined?pal:crew.slice().sort((a,b)=>n[PARTNERS[b].family]-n[PARTNERS[a].family])[0], whole=Object.keys(FAMILIES).filter(k=>n[k]>=topOf(k)&&(!FAMILIES[k].pal||FAMILIES[k].pal===main)).length;
    if(n.tug)bringPal({act:n.tug>=6?2:n.tug>=4?1:0},main!=='mara');
    if(has.luck)change('luck',v=>v+CHANCE.more);
    if(n.crown>=2)change('pointdmg',v=>v+1.2);
    if(n.crown>=4){ g.prideall=1; change('points',v=>v+2); change('cd',(v,m)=>m&&m.id==='ilvara'?v-3:v); }
    if(has.again)change('pointagain',()=>CHANCE.again);
    if(has.gems)change('pointburst',v=>v+(lucky('gems',CHANCE.gems)?1:0));
    const Q=crew.filter(k=>k!=='mara').map(k=>palRules(k,k===main?n[PARTNERS[k].family]:Math.min(3,n[PARTNERS[k].family]),has,{now,wait,active,on,energy,around,mark,refill,marks},k!==main));
    const tugs=(k,t=.12)=>{ for(let i=0;i<k;i++)palShot(PAL().small,i*t); };
    if(n.powder>=7)change('burstneed',()=>3);
    if(n.brass>=3)change('mag',v=>v*1.3);
    if(n.salt>=3)change('max_wound',()=>8);
    if(n.wick>=7)change('max_haunt',()=>9);
    if(n.shard>=3)change('crystal',v=>v+.08);
    if(n.ult>=3)energy(40);
    if(has.slip)change('hurt',v=>g.mk.wound?.n>=4?v*.75:v);
    if(has.drum)change('noammo',v=>v||active('drum'));
    if(n.wick>=3||has.oil||has.shadow)change('burn',v=>v*(1+Math.min(1.5,(n.wick>=3?.25:0)+(active('oil')?.5:0)+(active('shadow')?.75:0))));
    if(n.skill>=3||has.dreams)change('cdrate',v=>{
      if(n.skill>=3)v+=.2;
      if(has.dreams)for(const e of g.mobs)if(!e.gone&&e.mk.haunt)return v+.2;
      return v;
    });
    g.kits.push(m=>{
      const rate=(m.cardBelt>now()?.15:0)+(active('salute')?.30:0)+(m.cardSwap>now()?.15:0)+(m.cardBarrel>now()?.25:0)+(m.cardLow>now()?.18:0)+(active('stride3')?.12:0);
      return[['rof',rate],['cr',(has.luck&&m.id==='ilvara'?.12:0)+(m.cardEdge>now()?.1:0)+(has.view&&m===me()&&!p.ground&&p.ko<=0?.12:0)],['cd',(m.cardEdge>now()?.2:0)+(m.cardMirror>now()?.2:0)]];
    });
    // Add all damage in one place so a Burst, skill or ultimate cannot exceed the cap.
    g.foes2.push((m,o)=>{
      const w=g.mk.wound?.n||0,h=g.mk.haunt?.n||0;
      let d=active('skill')?.2:0;
      if(o.burst)d+=(n.powder>=3?.2:0)+(fuse&&!g.cardBusy?.6:0)+(active('hot')?.3:0)+(active('running')?.25:0);
      if(o.skill&&has.sea)d+=.08*w;
      if(o.ult)d+=(n.ult>=5?.5:0)+(has.vigil?.07*h:0);
      if(n.tug>=2)d+=.1;
      if(n.crown>=4&&m.id!=='ilvara'&&g.pride>0)d+=N.points.dmg*(g.st.pride||1);
      if(has.coal){ while(coal.length&&coal[0]<now())coal.shift(); d+=.02*coal.length; }
      if(active('reload'))d+=.55;
      if(n.brass>=7&&o.shot&&m.ammo*3<magOf(m))d+=.6;
      if(n.hearth>=5&&m.guard>0)d+=.55;
      const meals=n.hearth>=7?Math.min(8,Math.floor(allHealing/25)):0; d+=.08*meals;
      if(m.cardSwap>now())d+=.15;
      if(m.cardEmpty>now())d+=.35;
      if(m.cardSalt>now())d+=.04*w;
      if(m.cardMoth>now()&&h>=3)d+=.2;
      if(m.cardWeak>now())d+=.4;
      if(m.cardPlate>now())d+=.015*Math.floor(m.hp/10);
      if(m.cardBowl>now())d+=.2;
      if(m.cardOpen>now()&&m.hp>.8*m.max)d+=.14;
      if(active('stride5'))d+=.2;
      let qc=0,qd=0,qv=0,ql=0,qn=0,qa=0; for(const q of Q){ d+=q.dmg(m,o); if(q.crit){ const v=q.crit(m,o); qc+=v[0]; qd+=v[1]; qv+=v[2]; } if(q.more){ const v=q.more(m,o); ql+=v[0]; qn+=v[1]; qa+=v[2]; } }
      return[['dmg',Math.min(1.5,d)+COMPLETE*whole],['long',ql],['close',qn],['atk',qa],['vul',(n.salt>=7?.03*w:0)+qv],['cr',(n.brass>=7?.15:0)+.02*meals+qc],['cd',qd+(n.brass>=7?.9:0)+.1*meals+(n.shard>=7&&g.mk.crystal?.75:0)]];
    });
    on('skill',m=>{
      if(n.skill>=5)wait('skill',6);
      if(n.skill>=7&&++casts%3===0&&!active('free')){ m.cd=0; wait('free',5); }
      if(has.whistle)tugs(2);
      if(has.horn)mark('burst',2);
      if(has.fuse)fuse=1;
      if(has.belt){ refill(m); m.cardBelt=now()+6; }
      if(has.drum)wait('drum',5);
      if(has.brine)around(p,8,()=>mark('wound',2));
      if(has.oil)wait('oil',6);
      if(has.cold&&someone())stunFoe(g.b,1);
      if(has.edge)m.cardEdge=now()+6;
      if(has.bread)heal(m,10);
      if(has.plate)m.cardPlate=now()+8;
    });
    on('ult',m=>{
      if(n.ult>=7)energy(35,m);
      if(has.grand)around(p,8,()=>setOff(m.id,4));
      if(has.salute)wait('salute',8);
      if(has.tide&&someone()){ mark('wound',maxOf('wound')); const w=g.mk.wound; if(w)w.t=w.max=tw('marktime',10,'wound'); }
      if(has.cathedral)around(p,8,()=>mark('crystal'));
      if(has.harvest)for(const q of g.team)heal(q,30);
    });
    on('swap',(old,m,forced)=>{
      if(has.gate&&old.id==='ilvara'&&!old.dead)callPoints(old,1,1);
      if(!forced)for(const q of Q)if(q.enter)q.enter(old,m); if(forced||active('swap'))return; wait('swap',4); for(const q of Q)if(q.swap)q.swap(old,m);
      if(has.rope)tugs(2);
      if(n.swap>=3)m.cardSwap=now()+5;
      if(n.swap>=5&&someone())cardDamage(1.2,old);
      if(n.swap>=7&&++swaps%3===0&&someone())setOff(m.id,4);
      if(has.match)match=3;
      if(has.hot)wait('hot',6);
      if(has.barrel)m.cardBarrel=now()+5;
      if(has.empty&&old.ammo<magOf(old)/4)m.cardEmpty=now()+6;
      if(has.salt)m.cardSalt=now()+6;
      if(has.water)water=4;
      if(has.lamp)mark('haunt',2);
      if(has.moth)m.cardMoth=now()+6;
      if(has.mirror){ for(const e of g.mobs)if(e.mk.crystal)e.mk.crystal.t=e.mk.crystal.max; m.cardMirror=now()+6; }
      if(has.weak&&g.mobs.some(e=>g.t-e.stunAt<=3))m.cardWeak=now()+6;
      if(has.table){ m.guard=Math.max(m.guard||0,tw('guard',15)); m.guardT=Math.max(m.guardT||0,6); }
      if(has.bowl&&m.hp===m.max)m.cardBowl=now()+6;
    });
    on('stride',()=>{
      const m=me(); strides++;
      if(n.dash>=3)wait('stride3',3);
      if(n.dash>=5)wait('stride5',4);
      if(n.dash>=7&&strides%2===0)strike=1;
      if(has.wake)tugs(1);
      if(has.quay&&m.id==='ilvara'&&g.spikes.filter(q=>q.extra&&q.st<2).length<3)throwPoint(m,{extra:1});
      if(has.running)wait('running',4);
      if(has.quick&&m.load>0&&!active('quick')){ refill(m); wait('quick',6); }
      if(has.shadow)wait('shadow',2);
      if(has.open)m.cardOpen=now()+4;
      if(has.cut){
        let e=null,d=200; for(const o of g.mobs)if(!o.gone&&!shut(o))for(const q of parts(o)){ const r=dist(q.x,q.y,p.x,p.y-40)-q.r; if(r<d){ d=r; e=o; } }
        if(e)onto(e,()=>{ cardDamage(.6,m); mark('wound',2); });
      }
    });
    on('land',()=>{
      const once=k=>has[k]&&!active(k)&&(wait(k,6),1);
      if(once('feet'))heal(me(),8);
      if(someone()&&once('spark'))mark('burst',2);
      if(once('wisp'))around(p,6,()=>mark('haunt',2));
    });
    on('airjump',()=>{ if(has.splinter&&someone()&&!active('splinter')){ wait('splinter',7); mark('crystal'); stunFoe(g.b,1); } });
    // Only what the player runs counts: not a push, not the way to the next room
    if(n.dash>=3||has.running||has.quick||has.shadow||has.open||has.cut||has.low||has.bowl||has.quay||has.wake||has.oiled)when('step',dt=>{
      if(g.stage&&g.stage.crossing){ ran=low=0; return; }
      if(has.bowl&&!g.cardBusy){ g.cardBusy=1; try{ for(const m of g.team)if(m!==me()&&m.hp<m.max)heal(m,2*dt); }finally{ g.cardBusy=0; } }
      low=p.low?low+dt:0; if(has.low&&low>=.4&&!active('low')){ wait('low',5); me().cardLow=now()+3; }
      if(!p.ground||p.ko>0||Math.abs(input.x)<.1||input.x*p.vx<=0)return;
      ran=Math.min(STRIDE.run,ran+Math.min(Math.abs(p.vx),332*tw('run',1))*dt);
      if(ran>=STRIDE.run&&!active('stride')){ ran=0; wait('stride',STRIDE.wait); hook('stride',me()); }
    });
    on('reload',m=>{
      if(n.brass>=5)wait('reload',6);
      if(has.counted&&!active('counted')){ energy(5); wait('counted',4); }
    });
    if(n.tug)when('palhit',e=>{ if(has.coal){ if(coal.length>=8)coal.shift(); coal.push(now()+5); } if(has.flare&&!g.cardBusy&&lucky('flare',CHANCE.flare)){ g.cardBusy=1; try{ for(const k of marks)mark(k); }finally{ g.cardBusy=0; } } });
    on('hit',(e,s,crit)=>{
      if(has.anchor&&s.own&&!e.gone&&!active('anchor')&&lucky('anchor',CHANCE.anchor)){ wait('anchor',3); cardDamage(1.5,mate(s.own),e); if(!e.gone)onto(e,()=>stunFoe(e,1)); if(!sim){ const c=bossMid(); anchorFx(c.x,c.y); } }
      if(strike&&!e.gone){ strike=0; cardDamage(1.5,mate(s.own),e); for(const k of marks)mark(k,1,s.own); }
      if(s.cry&&crit&&has.tone&&!active('tone')){ energy(1); wait('tone',1); }
      if(s.cry&&n.shard>=5&&++shards%8===0)around(e,6,q=>cardDamage(.5,mate(s.own),q));
      if(match>0){ match--; mark('burst',1,s.own); }
      if(water>0){ water--; mark('wound',1,s.own); }
    });
    on('mark',(k,by,added,extra)=>{
      if(k!=='wound')return;
      if(has.red&&(wounds+=added)>=5){ wounds%=5; if(!active('red')){ energy(1); wait('red',1); } }
      if(n.salt>=5)while(extra-->0&&spend(overflow,1,3))cardDamage(.85,mate(by));
    });
    on('burst',(e,by)=>{
      fuse=0;
      if(has.ripe)for(const q of g.spikes)if(q.st===1)q.age=N.points.ripe;
      if(has.echo&&!active('echo')){ energy(3); wait('echo',1); }
      if(n.powder>=5)around(e,4,q=>cardDamage(.6,mate(by),q));
    });
    on('fall',e=>{
      if(has.cargo&&!e.big&&lucky('cargo',CHANCE.cargo)){ const m=me(); heal(m,10); charge1(m,6); refill(m); if(!sim)crateFx(e.x,e.y); }
      const {wound:w,haunt:h}=e.mk;
      if(h&&has.smoke)energy(5);
      if(h&&n.wick>=5)around(e,6,()=>mark('haunt',Math.min(3,h.n),h.by));
      if(w&&n.salt>=7){
        let closest=null,d=400;
        for(const q of g.mobs)if(q!==e&&!q.gone&&!shut(q)){ const r=dist(e.x,e.y,q.x,q.y); if(r<=d){ closest=q; d=r; } }
        if(closest)onto(closest,()=>mark('wound',w.n,w.by));
      }
    });
    if(has.kept||n.hearth>=3)when('heal',(m,h,over)=>{
      if(!h||g.cardBusy)return;
      if(n.hearth>=3&&over>0){ m.guard=Math.min(30,(m.guard||0)+over); m.guardT=8; }
      const before=healed; healed+=h-over; allHealing+=h;
      if(has.kept&&Math.floor(healed/25)>Math.floor(before/25)&&!active('kept')){ energy(3); wait('kept',2); }
    });
  };
}
