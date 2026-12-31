// "60 seconds": one arena, no way to walk, every enemy must be gone before the clock is. Two chapters of six, a boss at the end of each. The rules of a run are those of stage.js.
// Decided in docs/council/round16/. how, extra and tough as in LEVELSRC (stage.js). hard: more elites. New waves come as soon as the last one is beaten.
const limitOf=()=>g.limit??LIMIT; // a challenge has one clock for all its scenes
const RUSHTRACK=['blitz','blitz2'], LIMIT=60, GOLDT=45, AMBER=15, REDT=10;
const FLOORS=[ [[190,416,220,46],[990,416,220,46],[1420,330,200,40]], [[130,420,260,46],[750,350,260,46],[1370,420,260,46]], [[320,420,240,46],[760,290,240,46],[1200,420,240,46]], [[80,340,200,40],[520,430,240,46],[1010,430,240,46],[1490,340,200,40]],
  [[180,450,260,46],[620,370,240,46],[1060,290,240,40],[1430,400,220,46]], [[150,450,190,46],[420,330,900,40],[1420,450,200,46]], [[110,440,200,46],[150,300,210,40],[1440,440,210,46],[1400,300,210,40]], [[140,290,300,40],[500,420,200,46],[1120,440,330,46]],
  [[360,440,220,46],[640,330,480,40],[1180,440,220,46]], [[150,330,220,40],[520,430,220,46],[900,320,200,40],[1300,430,300,46]], [[220,450,480,46],[760,300,200,40],[1000,450,520,46]], [[120,430,200,46],[420,310,200,40],[760,430,200,46],[1080,310,200,40],[1400,430,200,46]] ]; // the Challenges use the first four
// The Expedition is flat (round 49): thumbs lie over both sides, so nothing stands there. At most two small, low and thin ones in the middle
const CALM=[ [], [[770,440,220,20]], [], [[560,440,190,20],[1010,440,190,20]], [[640,436,200,20]], [], [[920,436,200,20]] ], CALMBOSS={crab:[[770,430,220,20]],bell:[],gulp:[[770,430,220,20]],monolith:[[780,416,200,46,3]]};
const DECO={ quay:[['post',120,1],['pipes',430,1],['arch',900,1],['post',1650,1]], causeway:[['lanternpole',150,1],['stall',520,1],['festarch',960,1],['lanternpole',1600,1]], foundry:[['anvil',240,1],['ladle',700,1],['mould',1150,1],['anvil',1560,1]], flood:[['stormlamp',160,1],['rowboat',560,1],['anchor',980,1],['stormlamp',1600,1]], citadel:[['candles',160,1],['throne',560,1],['orrery',1000,1.05],['candles',1600,1]], ramparts:[['brazier',180,1],['standard',560,1],['standard',930,1],['brazier',1580,1]] };
const RUSH=[ { name:'Chapter 1', place:'quay', stages:[
  { name:'Quay Patrol', tough:4, floor:0, waves:[[['skid','R'],['skid','L'],['piper','R']],[['skid','R'],['skid','L'],['piper','R'],['chime',.5]]] },
  { name:'Shut Doors', tough:4.2, floor:1, waves:[[['door','R'],['skid','L'],['skid','R']],[['door','L'],['piper','R'],['piper','L'],['chime',.6]]] },
  { name:'The Choir Master', hard:1, tough:3.0, floor:2, waves:[[['skid','R'],['skid','L'],['door','R']],[['precentor',.7],['skid','R'],['skid','L']],[['precentor',.3],['piper','R'],['piper','L']]] },
  { name:'Paper Wings', tough:3.9, floor:3, place:'causeway', waves:[[['vane',.3],['vane',.7],['censer','R']],[['vane',.5],['censer','L'],['piper','R'],['piper','L']]] },
  { name:'Two Voices', hard:1, tough:2.8, floor:1, place:'causeway', waves:[[['door','R'],['censer','L'],['skid','R']],[['cantrix',.72],['vane',.4]],[['precentor',.3],['cantrix',.75],['piper','R']]] },
  { name:'The Harbour Crab', boss:'crab', hp:7200, waves:[[['boss']]] } ] },
 { name:'Chapter 2', place:'foundry', stages:[
  { name:'Hot Iron', tough:5, floor:0, waves:[[['mortar','R'],['skid','L'],['door','R']],[['mortar','L'],['piper','R'],['piper','L'],['herald','R']]] },
  { name:'Raised Banners', tough:5, floor:1, waves:[[['herald','R'],['censer','L'],['vane',.5]],[['herald','L'],['mortar','R'],['door','R'],['vane',.4]]] },
  { name:'The Lancers', hard:1, tough:2.6, floor:2, waves:[[['mortar','R'],['herald','L'],['skid','R']],[['marshal','R'],['skid','L'],['piper','R']],[['marshal','L'],['marshal','R']]] },
  { name:'Night Watch', tough:4.4, floor:3, place:'ramparts', waves:[[['chime',.3],['chime',.7],['vane',.5],['mortar','R']],[['door','R'],['herald','L'],['censer','R'],['vane',.4]]] },
  { name:'The Full Choir', hard:1, tough:1.75, floor:1, place:'ramparts', waves:[[['herald','R'],['mortar','L'],['vane',.5]],[['cantrix',.75],['marshal','L']],[['precentor',.3],['cantrix',.7],['marshal','R']]] },
  { name:'The Ninth Bell', boss:'bell', hp:8600, waves:[[['boss']]] } ] } ];
const rushId=(c,i)=>`r${c+1}${i+1}`, rushAt=id=>[id[1]-1,id[2]-1];
RUSH.forEach((C,c)=>C.stages.forEach((q,i)=>{ const id=rushId(c,i),place=q.place||C.place,B=q.boss&&BOSS[q.boss],L={...q,id,rush:1,chapter:c,sub:`${c+1}-${i+1}${q.boss?', boss':q.hard?', hard':''}`,w:1760,target:GOLDT,place:q.boss||place,music:RUSHTRACK[c%RUSHTRACK.length],scenes:[{name:q.name,lo:0,hi:1760,tint:['#ffb060',0],way:[],waves:q.waves,layout:(B?B.layout:FLOORS[q.floor]).map(l=>[...l]),props:B?[]:DECO[place]}]}; LEVELS[id]=L; L.layout=L.scenes[0].layout; }));
if(!LEVELS[save.rush]||!LEVELS[save.rush].rush)save.rush='r11';
const levelNow=()=>save.mode==='rush'?save.rush:save.level, rushNext=id=>{ const[c,i]=rushAt(id); return i<5?rushId(c,i+1):c<RUSH.length-1?rushId(c+1,0):null; };
// Start with the camera on the arena. The boss already stands there.
const rushStart=L=>L.boss?460:760;
function rushReady(){ const S=g.stage,L=S.L,p=g.p; S.phase='fight'; S.locked=S.cam.frame=1; S.t=0; S.wait=0; S.way=99; g.lo=0; g.hi=L.scenes[0].hi; if(L.scenes.length>1)S.used=0; p.x=rushStart(L); S.cam.x=clamp(p.x-vw/2,...arenaBox(0,g.hi)); for(const x of L.figures||[])dummyAt(x); if(L.boss){ const b=callBoss(); b.walkin=0; b.x=b.home; b.f=-1; b.state='idle'; b.t=.9; S.wave=0; S.wait=.4; if(L.with)S.queue.push(L.with); } seat(); }
// Keep world time for movement and effects. Only fighting spends the stage's allowance.
const rushTime=()=>g.timeup?limitOf():g.stage.at??g.stage.used??g.t;
function rushClock(){ const S=g.stage,L=S.L; if(S.crossing||S.at!==undefined)return;
  const left=limitOf()-rushTime(),more=L.next&&g.run==='chal';
  if(S.phase==='calm'&&S.t>0&&S.i===L.scenes.length-1&&(!more||left>1e-8)){ S.at=Math.min(limitOf(),rushTime()); if(more)crossScene(); return; }
  const n=Math.ceil(left); if(left<=REDT&&n!==S.tick&&n>0){ S.tick=n; sfx('count'); }
  if(left<=1e-8){ const count=rushLeft()||(more?LEVELS[L.next].scenes[0].waves.flat().length:0); if(count){ S.leftAt=count; g.timeup=1; g.over=1.6; g.foes=[]; g.shots=[]; stageHealth(); } else { S.at=limitOf(); g.foes=[]; } return; }
  if(S.i<L.scenes.length-1&&S.wave>=L.scenes[S.i].waves.length-1&&!S.queue.length&&nobody()){ g.foes=[]; openGate(); seat(); } }
function rushLeft(){ const S=g.stage; if(S.leftAt!==undefined)return S.leftAt;
  let n=g.mobs.filter(e=>!e.gone&&e.id!=='orb').length+S.queue.length;
  for(let i=S.i;i<S.L.scenes.length;i++){ const waves=S.L.scenes[i].waves; for(let j=i===S.i?S.wave+1:0;j<waves.length;j++)n+=waves[j].length; } return n; }
function rushHud(t){ const S=g.stage,paused=S.crossing,left=Math.max(0,limitOf()-rushTime()),red=left<=REDT&&!S.at&&!paused,c=paused?'#ffda88':S.at?'#ffd23f':red?'#ff5c5c':left<=AMBER?'#ffc12e':'#ffffff',k=red&&!still?1+.24*Math.max(0,1-(Math.ceil(left)-left)*3.5):1; if(red&&!still)alpha(.16+.12*Math.sin(t*9),()=>{ for(const x of[0,hw-16])paint1('#ff2a3a',()=>G.rect(x,0,16,hh)); });
  const mid=hw/2,two=S.L.scenes.length>1,w=two?208:168; plate(mid-w/2,8,w,68); at(mid,30,()=>text(left<REDT?(Math.ceil(left*10)/10).toFixed(1):limitOf()>90?mmss(Math.ceil(left)):Math.ceil(left)+'',0,14,38,c),0,k,k);
  if(g.run==='chal')drawSplit(mid,84); if(g.run==='room'&&!g.goal)roomLight(mid); if(two)stageDiamonds(mid+78,30); if(paused){ for(const x of[-w/2+12,-w/2+22])paint1(c,()=>G.rect(mid+x,20,6,20)); wayOn(t); }
  if(g.goal){ text(g.goal.over?'Done':'Lesson',mid,66,17,'#e6dff4'); return goalHud(t); } const n=rushLeft(); text(S.next?S.next.sub:S.L.boss&&!g.timeup?S.L.sub.split(',')[0]:n?n+(n===1?' enemy left':' enemies left'):'All beaten',mid,66,17,'#e6dff4'); bossBar(t); }
