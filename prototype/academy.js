// The Academy (round 34): twelve rooms of one minute, three for each thing worth mastering. Every room lends its own team and has one rule that turns that thing into the whole fight.
// Nothing here tells how to play well: the rule is written with its numbers, the light under the clock shows whether hits count fully right now.
// A finished chapter opens a part of the shop before its XP. life: thousands of HP in the room, set so that somebody who follows the rule needs 35 to 45 seconds (checks/academy.py).
// picks: [icon kind, id or list] chosen before the room starts. rule(pick): runs inside newGame like every other mod. "deal" is the last factor of a hit (weapons.js); g.lit: 0 or 1 for the light.
const ACLIMIT=60, ACPAY=[40,50], since_=(k,t)=>g.t-k<t;
const ROOMS=[
 { id:'switch', name:'Switching', icon:'swap', opens:[['gun','facet'],['gun','reed']], rooms:[
  { id:'fresh', name:'Fresh Hands', place:'quay', floor:0, life:41, foes:'skid*3 piper*2 door|skid*3 vane*2 herald|door*2 piper*3 censer', team:[['rhea','day'],['ilvara','world'],['nyra','tide']], text:['Hits deal +50% [DMG] for 4 s after a swap, then −85%.'],
    rule(){ let at=-9; when('swap',(a,b,fell)=>{ if(!fell)at=g.t; }); g.lit=()=>since_(at,4); change('deal',v=>v*(since_(at,4)?1.5:.15)); } },
  { id:'relay', name:'The Handover', place:'causeway', floor:2, life:24.5, foes:'skid*4 piper*2|vane*2 door*2 skid*2|censer*2 marshal piper*2', team:[['rhea','gale'],['oren','facet'],['tali','reed']], text:['After a skill, the next hero who swaps in deals +120% [DMG] for 6 s.','All other hits deal −85% [DMG]. Skill cooldowns are 40% shorter.'],
    rule(){ let ready=0,until=0; when('skill',()=>{ ready=1; }); when('swap',(a,b,fell)=>{ until=ready&&!fell?g.t+6:0; ready=0; }); change('cd',v=>v*.6); g.lit=()=>g.t<until; change('deal',v=>v*(g.t<until?2.2:.15)); } },
  { id:'double', name:'Two Marks', place:'foundry', floor:3, life:12, foes:'door*2 herald piper*2|marshal skid*3 vane|door*2 precentor piper*2', team:[['rhea','day'],['lumi','lantern'],['oren','facet']], text:['A [Burst] deals +50% [DMG], a Double Burst +200%.','All other hits deal −70%.'],
    rule(){ g.lit=()=>PREP.filter(k=>g.mk&&g.mk[k]).length>1; change('deal',(v,q)=>v*(q.o.burst?PREP.filter(k=>g.mk[k]).length>1?3:1.5:.3)); } } ] },
 { id:'arms', name:'Weapons', icon:'gun', opens:[['gun','cinder'],['gun','world']], rooms:[
  { id:'near', name:"Arm's Length", place:'foundry', floor:1, life:12.5, foes:'skid*4 piper*2|door*2 skid*3 vane|marshal herald piper*3', team:[['ilvara','cinder'],['rhea','world'],['tali','reed']], text:['Hits on enemies within 5 m deal +40% [DMG]. Farther away −85%.'],
    rule(){ const near=()=>g.b&&g.b.id!=='none'&&Math.abs(g.b.x-g.p.x)<250; g.lit=near; change('deal',v=>v*(near()?1.4:.15)); } },
  { id:'far', name:'The Long View', place:'ramparts', floor:3, life:23, foes:'piper*3 door*2|mortar vane*2 piper*2|herald marshal piper*3', team:[['rhea','day'],['oren','facet'],['lumi','lantern']], text:['Hits on enemies beyond 10 m deal +40% [DMG]. Closer −85%.'],
    rule(){ const far=()=>g.b&&g.b.id!=='none'&&Math.abs(g.b.x-g.p.x)>500; g.lit=far; change('deal',v=>v*(far()?1.4:.15)); } },
  { id:'shells', name:'Count the Shots', place:'flood', floor:0, life:16.5, foes:'skid*4 door|piper*3 vane*2 censer|marshal door*2 skid*2', team:[['rhea','gale'],['ilvara','cinder'],['nyra','tide']], text:['Nobody can reload.','A [Burst] gives 40% of a magazine back to the active hero. A skill fills all three magazines.'],
    rule(){ change('noload',()=>1); const fill=(m,k)=>{ if(m.dead)return; m.load=m.rest=0; m.ammo=Math.min(magOf(m),m.ammo+Math.ceil(magOf(m)*k)); }; when('burst',()=>fill(me(),.4)); when('skill',()=>g.team.forEach(m=>fill(m,1))); } } ] },
 { id:'cores', name:'Cores', icon:'core', opens:[['cores']], rooms:[
  { id:'small', name:'Small Magazines', place:'causeway', floor:1, life:20.5, foes:'skid*4 piper*2|door*2 vane*2|marshal piper*3 herald', team:[['rhea','day'],['nyra','tide'],['tali','reed']], text:['Magazines hold 75% fewer rounds. Reloads are 60% shorter.'], pick:'core', picks:['rush','arsenal','siege'], wears:'rhea',
    rule(){ change('mag',v=>v*.25); change('load',v=>v*.4); } },
  { id:'busy', name:'Busy Hands', place:'quay', floor:2, life:27, foes:'skid*3 door*2|piper*4 vane*2|marshal*2 censer', team:[['ilvara','world'],['oren','facet'],['lumi','lantern']], text:['Skill cooldowns are 70% shorter.','Weapon hits deal −50% [DMG].'], pick:'core', picks:['deadeye','rush','tempo'], wears:'ilvara',
    rule(){ change('cd',v=>v*.3); change('deal',(v,q)=>v*(q.s?.5:1)); } },
  { id:'sharp', name:'Only the Sharp', place:'citadel', floor:4, life:23, foes:'piper*3 skid*3|door*2 herald vane|precentor marshal piper*2', team:[['rhea','day'],['oren','facet'],['nyra','tide']], text:['Critical hits deal +40% [DMG]. All other hits deal −85%.'], pick:'core', picks:['tempo','hunter','deadeye'], wears:'rhea',
    rule(){ change('deal',(v,q)=>v*(q.crit?1.4:.15)); } } ] },
 { id:'cards', name:'Cards', icon:'cards', opens:[['enh',1]], rooms:[
  { id:'deck', name:'The First Deck', place:'causeway', floor:5, life:25, foes:'skid*4 piper*3|door*2 vane*2 herald|marshal*2 piper*3', team:[['rhea','day'],['nyra','tide'],['lumi','lantern']], text:['Shots deal −50% [DMG]. Choose one of three decks.'], pick:'deck', picks:[['fuse','horn','grand','match','hot'],['bread','plate','harvest','table','bowl'],['oil','dreams','vigil','smoke','lamp']],
    rule(){ change('deal',(v,q)=>v*(q.s?.5:1)); } },
  { id:'crowd', name:'Full House', place:'flood', floor:6, life:18.5, foes:'skid*6 piper*3|skid*5 vane*3 censer|skid*5 piper*4 herald', team:[['ilvara','cinder'],['lumi','lantern'],['tali','reed']], text:['More enemies than anywhere else. Choose one of three decks.'], pick:'deck', picks:[['brine','sea','tide','water','cut'],['oil','smoke','lamp','moth','wisp'],['cold','edge','cathedral','tone','mirror']], rule(){} },
  { id:'deal', name:'Read the Deal', place:'citadel', floor:7, life:22, foes:'door*2 piper*3 vane|marshal herald skid*4|precentor marshal piper*3', team:[['rhea','gale'],['ilvara','world'],['oren','prism']], text:['Enemies hit 25% harder. Choose one of three pacts from the Challenge.'], pick:'pact', picks:['relaychoir','close','powder'], rule(){ change('hurt',v=>v*1.25); } } ] } ];
const ROOMLIST=ROOMS.flatMap((C,c)=>C.rooms.map((q,i)=>Object.assign(q,{c,i}))), roomOf=id=>ROOMLIST.find(q=>q.id===id);
// "skid*3 piper|..." to waves: they come from both sides, flyers from above
function roomWaves(s){ let n=0; return s.split('|').map(w=>w.split(' ').flatMap(a=>{ const[id,k=1]=a.split('*'); return Array.from({length:+k},()=>{ n++; return[id,['vane','chime','cantrix','precentor'].includes(id)?.2+.6*(n*.37%1):n%2?'R':'L']; }); })); }
for(const q of ROOMLIST){ const waves=roomWaves(q.foes),id='room-'+q.id, hp=waves.flat().reduce((s,[k])=>s+BOSS[k].hp*TOUGH*(ELITES.includes(k)?ELITE:1),0);
  LEVELS[id]={ id, name:q.name, rush:1, room:q.id, sub:'Academy', w:1760, target:40, place:q.place, music:RUSHTRACK[q.c%RUSHTRACK.length], floor:q.floor, waves, tough:q.life*1000/hp, scenes:[{name:q.name,lo:0,hi:1760,tint:['#ffb060',0],way:[],waves,layout:FLOORS[q.floor].map(l=>[...l]),props:DECO[q.place]}] }; LEVELS[id].layout=LEVELS[id].scenes[0].layout; }
// What the player takes into the room. A core set goes to the hero named in "wears"
const roomTeam=(q,pick)=>q.team.map(([id,w])=>[id,w,q.pick==='core'?(id===q.wears?[q.picks[pick],'']:[]).filter(Boolean):[],0,1]);
const roomMods=(q,pick)=>[q.rule,...q.pick==='deck'?[cardMods(q.picks[pick])]:q.pick==='pact'?[hurdleMods({[q.picks[pick]]:1})]:[]];
const roomSel=(q,pick)=>({...EVEN,team:roomTeam(q,pick),hard:0,mods:roomMods(q,pick),limit:ACLIMIT});
/* ---------- playing and paying ---------- */
if(!P.rooms)P.rooms={}; // id: {t: best time, stars: [finished, nobody fell, in time], pick}
const roomsDone=c=>ROOMS[c].rooms.filter(q=>P.rooms[q.id]).length, chapterShut=c=>ROOMS[c].opens.filter(([k,v])=>!isOpen(k,v));
function playRoom(q,pick=0){ goRun('room-'+q.id,{...roomSel(q,pick),run:'room'}); curtain(q.name,ROOMS[q.c].name); g.roomPick=pick; }
// Opens things before their XP. Returns them like earn() does, for the same page of news
function openEarly(L){ const out=[]; for(const[k,v]of L){ if(isOpen(k,v))continue; const r=RANKS.find(r=>r[1]===k&&r[2]===v); P.kept.push(k+(v??'')); if(k==='cores'){ for(const c of GIFTCORES)if(!P.cores.includes(c))P.cores.push(c); dressCores(); } out.push(r); } store(); return out; }
function roomDone(won){ const q=roomOf(g.stage.L.room),pick=g.roomPick||0,t=g.t,again=()=>playRoom(q,pick),leave=()=>storyPage('room:'+q.id); if(!won)return endPage({title:g.timeup?'Time is up':'Team down',top:q.name,line:g.timeup?`${rushLeft()} left`:mmss(t),again,change:leave},null);
  const b=P.rooms[q.id],full=roomsDone(q.c)===3,now=starsOf(g.stage.L,t,g.falls).map(Number),stars=now.map((v,i)=>+(v||b&&b.stars[i]||0)); P.rooms[q.id]={t:b?Math.min(b.t,t):t,stars,pick}; const e=b?{coins:0,xp:0,open:[]}:earn(...ACPAY); if(!b&&!full&&roomsDone(q.c)===3)e.open=[...e.open,...openEarly(ROOMS[q.c].opens)]; store();
  const nx=ROOMS[q.c].rooms[q.i+1]; endPage({title:mmss(t),top:q.name,stars:now,level:g.stage.L,change:leave,next:nx&&!P.rooms[nx.id]?()=>storyPage('room:'+nx.id):null,again,record:b&&t<b.t},b?null:e); }
// The light under the clock
function roomLight(mid){ if(!g.lit)return; const on=!!g.lit(),k=g.litK=(g.litK??0)+((on?1:0)-(g.litK??0))*.3; at(mid,96,()=>{ paint1('rgba(20,16,34,.78)',oval(0,0,20,20)); shape(k>.5?'#ffd23f':'#565079',star4(0,0,13+3*k,0,.42),2.4); if(k>.5)paint1('#ffffff',star4(0,0,6,0,.42)); }); }
/* ---------- the page ---------- */
let roomAt=null, roomPicks={};
const pickName=(q,p)=>q.pick==='core'?setOf(p).name:q.pick==='pact'?HURDLES.find(h=>h.id===p).name:FAMILIES[Object.entries(cardCount(p)).sort((a,b)=>b[1]-a[1])[0][0]].name;
function pickText(q,p){ if(q.pick==='core'){ const c=setOf(p); return[el('p','',el('small','','2: '),...rich(twoText(c))),...points(c.text)]; } if(q.pick==='pact')return[el('p','',...rich(HURDLES.find(h=>h.id===p).text(1)))]; return[...p.map(id=>el('p','',el('b','',CARD_BY_ID[id].name+'. '),...rich(CARD_BY_ID[id].text.replace(/ (Swap bonuses|A stride is).*$/,'')))),...cardSteps(p).map(s=>el('p','fam3',el('b','',`${s.step} ${FAMILIES[s.family].name}. `),...rich(s.text)))]; }
const pickIcon=(q,p)=>q.pick==='core'?pic(40,40,CORE_ART[p],'ic'):q.pick==='pact'?ico(HURDLES.find(h=>h.id===p).icon,40):ico(Object.entries(cardCount(p)).sort((a,b)=>b[1]-a[1])[0][0],40);
function roomPage(id){ const q=roomOf(id),C=ROOMS[q.c],r=P.rooms[q.id],free=x=>!x.i||P.rooms[C.rooms[x.i-1].id],pick=roomPicks[q.id]??=(r&&r.pick)||0; roomAt=q.id; loadPlace(q.place);
  const shut=chapterShut(q.c), prize=el('div','prize'+(roomsDone(q.c)===3?' got':''),el('small','',shut.length?'Opens early':'Open'),...C.opens.map(([k,v])=>el('span','',k==='gun'?armPic(v,92,38):ico(RANKICON[k],34),el('b','',rankWord([0,k,v])))));
  return[el('div','string rooms',...C.rooms.map(x=>{ const o=P.rooms[x.id],open=free(x),b=press(el('button','bead'+(open?'':' shut'),el('span','disc',placePic('room-'+x.id)),el('b','num',x.i+1+''),el('span','pname',x.name),open?o?starRow(o.stars):el('i','new','New'):ico('lock',28)),x===q); b.id='room-'+x.id; b.disabled=!open; b.onclick=()=>storyPage('room:'+x.id); return b; }),prize),
    el('div','storyinfo roominfo',el('div','',el('h2','',q.name),...q.text.map(t=>el('p','rule',...rich(t))),q.pick==='core'?el('p','',`${HEROES[q.wears].name} wears:`):'',q.pick?el('div','roompicks',...q.picks.map((p,i)=>{ const b=press(el('button','',pickIcon(q,p),pickName(q,p)),i===pick); b.id='pick-'+i; b.onclick=()=>{ roomPicks[q.id]=i; const y=$('story').scrollTop; storyPage('room:'+q.id); $('story').scrollTop=y; $('pick-'+i).focus({preventScroll:true}); }; return b; })):'',q.pick?el('div','picktext',...pickText(q,q.picks[pick])):''),
      el('div','roomside',el('div','lent',el('small','','You play with'),...q.team.map(([h,w])=>el('span','tm',faceOf(h,46),armPic(w,86,34)))),el('p','',r?`Best time ${mmss(r.t)} of ${ACLIMIT} s`:el('span','','First time: ',chip('coin',ACPAY[0]+''),' ',chip('xp',ACPAY[1]+''))),el('ol','starlist',...['Finished','No fall','0:40'].map((w,i)=>el('li',r&&r.stars[i]?'on':'',starRow([r&&r.stars[i]],1),el('span','',w)))),btn('storygo','play','Start',()=>playRoom(q,pick),'big'))),
    ''].filter(Boolean); }
const nextRoom=c=>(ROOMS[c].rooms.find(q=>!P.rooms[q.id])||ROOMS[c].rooms[0]).id;
