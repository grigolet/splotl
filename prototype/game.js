// The countdown before a fight, and the moment after it. COUNT: seconds per number. cry: the announcer (sound.js)
const COUNT=.82, cry=w=>{ if(!sim&&typeof announce==='function')announce(w); };
// kind: time (60 seconds are over), victory, clear (stage), defeated. The fight stands still, the picture goes on for a moment, then the results come.
// pose: when the heroes strike their pose (triumph.js). word: when the first letter flies in and the field is dark (endword.js). rock: the guitar, together with the pose. say: the voice. end: the results. A boss without health falls here, the others already did (lastBlow)
function startOutro(kind){ const bad=kind==='defeated'; g.outro={t:0,kind,word:kind==='clear'?.32:kind==='victory'?LASTLEN.boss:kind==='time'?1.1:.35,pose:kind==='clear'?.1:kind==='victory'?LASTLEN.boss-.25:null,n:0}; const q=g.outro; q.say=q.word+(sim?0:endLetters()*LETTERT)+.3; q.rock=q.pose??q.word; q.end=q.rock+ROCKLEN[bad||g.timeup?'rock_lose':endRock()]; if(bad){ g.over=Math.max(g.over,q.end); return; } release(); g.foes=[]; g.shots=[]; if(kind==='victory')lastBlow(g.b,'boss'); else if(kind==='time'){ hitstop=.35; duck(.05,1.6); sfx('toll'); shake(10); const m=bossMid(); if(g.b.id!=='none')ring(m.x,m.y,260,'#fff0b8',.6); } }
// The guitar starts with the pose and the first letter and may ring out: ROCKLEN, seconds until the results (round 53). The voice speaks above it. The Challenge has its own finale and its own caller
const ROCKLEN={rock_clear:4.7,rock_win:3.9,rock_chal:4.8,rock_lose:2.9};
const chalWon=()=>g.run==='chal'&&g.over===null, endRock=()=>chalWon()?'rock_chal':g.outro&&g.outro.kind==='clear'&&!(g.stage&&g.stage.L.boss)?'rock_clear':'rock_win';
function sayEnd(){ const q=g.outro; q.said=1; if(!sim)underVoice('rock_',1.5); cry(g.timeup?'time':chalWon()?'challenge':q.kind); if(!endBad())shake(6); }
function endCues(q){ while(q.n<endLetters()&&q.t>=q.word+q.n*LETTERT+LETTERFLY){ q.n++; sfx('letter'); shake(endBad()?4:2.5); } if(!q.said&&q.t>=q.say)sayEnd(); if(!q.rocked&&q.t>=q.rock)rockEnd(); }
function rockEnd(){ g.outro.rocked=1; sfx(endBad()?'rock_lose':endRock()); }
/* ---------- the last blow ---------- */
// An elite or a boss dies: time stands still, then crawls, while it breaks apart; then it blows up and time comes back. Only the speed of the picture changes (lastPace), so the clock of a stage waits too.
// Seconds of the player's time. Decided in docs/council/round16/
const LASTLEN={elite:1.6,boss:3.3}, LASTPOP={elite:[.26,.46],boss:[.4,.68,.94,1.2,1.42]}, LASTBANG={elite:.72,boss:1.75};
function lastBlow(e,kind){ if(sim||g.pvp||g.last&&g.last.kind==='boss')return; const c=onto(e,bossMid); if(g.last&&kind!=='boss'){ popAt(c.x,c.y,110,9); return; } g.last={t:0,kind,e,x:c.x,y:c.y,n:0,bang:0,r:BOSS[e.id].big?120:70}; hitstop=0; duck(.04,LASTBANG[kind]+(kind==='boss'?1.4:.3)); sfx('burst2'); shake(kind==='boss'?14:8); }
function lastPace(){ const q=g.last; if(!q)return 1; const t=q.t; if(q.kind==='elite')return t<.16?0:t<.72?.14:t<1.1?.45:.45+.55*(t-1.1)/.5; return t<.32?0:t<1.6?.1:t<1.75?.04:t<2.5?.35:.35+.65*(t-2.5)/.8; }
function stepLast(dt){ const q=g.last; if(!q)return; q.t+=dt; g.shake*=1-dt*7; for(const n of g.nums)n.age+=dt; g.nums=g.nums.filter(n=>n.age<.8); const big=q.kind==='boss',R=q.r; while(q.n<LASTPOP[q.kind].length&&q.t>=LASTPOP[q.kind][q.n]){ const i=q.n++,x=q.x+rnd(R,-R),y=q.y+rnd(R*.8,-R*.8); popAt(x,y,big?58+i*8:46,i); shake(big?7+i*1.5:7); sfx(big&&i%2?'boom':'crack_open'); }
  if(!q.bang&&q.t>=LASTBANG[q.kind]){ q.bang=1; bigBang(q.x,q.y,big?330:170); shake(big?20:13); sfx('boom_big'); if(big)sfx('toll'); if(big)g.mobs=g.mobs.filter(e=>e!==q.e); } if(q.t>=LASTLEN[q.kind])g.last=null; }
// Only what flies and glows keeps moving. Returns true when it is time for the results.
function stepOutro(dt){ const q=g.outro,k=dt*(g.win?1:g.last?Math.max(.12,lastPace()):q.t<.5?.25:.8); if(q.pose!=null&&q.t>=q.pose){ q.pose=null; triumph(g); } stepLast(dt); q.t+=dt; endCues(q); g.shake*=1-dt*6; const p=g.p; if(!p.ground){ p.vy=Math.min(p.vy+2400*k,900); p.y=Math.min(p.y+p.vy*k,under(p.x,p.y)); if(p.y>=under(p.x,p.y-8)){ p.ground=true; p.vy=0; } } p.vx*=1-dt*8; for(const b of g.bits){b.life-=k;b.vy+=900*k;b.x+=b.vx*k;b.y+=b.vy*k;} g.bits=g.bits.filter(b=>b.life>0); for(const L of['rings'])g[L]=g[L].filter(o=>(o.life-=k)>0); for(const w of g.words)w.age+=k; g.words=g.words.filter(w=>w.age<.9); for(const n of g.nums)n.age+=k; g.nums=g.nums.filter(n=>n.age<.8); updateSkillFx(k); return q.t>q.end; }
// One fixed step of the fight
function updateFight(dt){
  if(g.stage&&g.stage.next)return walkScene(dt);
  if(g.ready>0){ const c=Math.ceil(g.ready/COUNT); g.ready-=dt; if(!sim&&!g.pvp){ if(c!==g.count&&c<=3){ g.count=c; cry(['','one','two','three'][c]); sfx('count'); } if(g.ready<=0){ g.goAt=g.t; g.cheer=.8; cry('go'); sfx('gohit'); } } }
  else { if(g.over===null)g.t+=dt; const r=!g.timed||g.t<20?0:g.t<40?1:2; if(r>g.rage){ g.rage=r; if(g.b.id!=='dummy')g.msg={t:1.2,s:r===1?'It is getting angry':'It is furious'}; sfx('tele'); } if(!asleep())updateEnemies(dt*.92); }
  if(g.stage)updateStage(dt); if(g.prac)pracStep(dt); focus();
  if(g.on.step&&g.ready<=0)hook('step',dt); updatePlayer(dt); updateShots(dt); mythStep(dt); if(!asleep())updateFoes(dt*.88); updateSkills(dt); updateMarks(dt);
  // A last hit, even a burn, counts on the step that runs out of time.
  if(g.stage&&g.stage.L.rush&&g.ready<=0&&g.over===null)rushClock(); }
// Time is up (round 54): nobody can do anything more and nothing does damage (damage, hurt), but the hero lands, the throw ends, and what flies arrives. Without a picture it stops at once
function runOut(dt){ const held={...input}; Object.assign(input,freshInput(),{pal:false}); g.p.inv=0; input.jumpHeld=held.jumpHeld; g.p.buf=0; updateFight(dt); Object.assign(input,held,{jump:false,dash:false,buddy:false,recall:false,ult:false,pal:false,swap:-1,combo:-1}); }
function update(dt){ if(!g.timeup)updateFight(dt); else if(!sim)runOut(dt);
  g.shake*=1-dt*9; if(g.msg&&(g.msg.t-=dt)<=0)g.msg=null; for(const b of g.bits){b.life-=dt;b.vy+=900*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;} g.bits=g.bits.filter(b=>b.life>0); for(const q of g.rings)q.life-=dt; g.rings=g.rings.filter(q=>q.life>0); for(const q of g.words)q.age+=dt; g.words=g.words.filter(q=>q.age<.9); for(const n of g.nums)n.age+=dt; g.nums=g.nums.filter(n=>n.age<.8);
  if(g.over!==null&&(g.over-=dt)<=0)return true; return g.timed?g.t>=DUR:!!g.done; }
