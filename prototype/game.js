// The countdown before a fight, and the moment after it. COUNT: seconds per number. cry: the announcer (sound.js)
const COUNT=.62, OUTRO=2.3, cry=w=>{ if(!sim&&typeof announce==='function')announce(w); };
// kind: time (60 seconds are over), victory, clear (stage), defeated. The fight stands still, the picture goes on for a moment, then the results come.
function startOutro(kind){ g.outro={t:0,kind}; const bad=kind==='defeated'; cry(kind); sfx(bad?'lose':kind==='clear'?'sting_clear':'win'); if(bad)return; release(); const b=g.b,m=bossMid(); if(b.id!=='none'){ burst(m.x,m.y,'#ffd23f',30,700); burst(m.x,m.y,'#ffffff',16,480); ring(m.x,m.y,260,'#fff0b8',.6); shake(14); } g.foes=[]; g.shots=[]; }
// Only what flies and glows keeps moving. Returns true when it is time for the results.
function stepOutro(dt){ const q=g.outro,k=dt*(q.t<.5?.25:.8); q.t+=dt; g.shake*=1-dt*6; const p=g.p; if(!p.ground){ p.vy=Math.min(p.vy+2400*k,900); p.y=Math.min(p.y+p.vy*k,under(p.x,p.y)); if(p.y>=under(p.x,p.y-8)){ p.ground=true; p.vy=0; } } p.vx*=1-dt*8; for(const b of g.bits){b.life-=k;b.vy+=900*k;b.x+=b.vx*k;b.y+=b.vy*k;} g.bits=g.bits.filter(b=>b.life>0); for(const L of['rings'])g[L]=g[L].filter(o=>(o.life-=k)>0); for(const w of g.words)w.age+=k; g.words=g.words.filter(w=>w.age<.9); for(const n of g.nums)n.age+=k; g.nums=g.nums.filter(n=>n.age<.8); updateSkillFx(k); return q.t>OUTRO; }
// One fixed step of the fight
function update(dt){ // one fixed step
  if(g.ready>0){ const c=Math.ceil(g.ready/COUNT); g.ready-=dt; if(!sim&&!g.pvp){ if(c!==g.count&&c<=3){ g.count=c; cry(['','one','two','three'][c]); sfx('count'); } if(g.ready<=0){ g.goAt=g.t; g.cheer=.8; cry('go'); sfx('gohit'); } } }
  else { if(g.over===null)g.t+=dt; const r=!g.timed||g.t<20?0:g.t<40?1:2; if(r>g.rage){ g.rage=r; if(g.b.id!=='dummy')g.msg={t:1.2,s:r===1?'It is getting angry':'It is furious'}; sfx('tele'); } if(g.sleep<=0)updateEnemies(dt*.92*(g.dream>0?1-N.hour.slow:1)); }
  if(g.stage)updateStage(dt); focus();
  updatePlayer(dt); updateShots(dt); if(g.sleep<=0)updateFoes(dt*.88*(g.dream>0?1-N.hour.slow:1)); updateSkills(dt); updateMarks(dt);
  g.shake*=1-dt*9; if(g.msg&&(g.msg.t-=dt)<=0)g.msg=null; for(const b of g.bits){b.life-=dt;b.vy+=900*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;} g.bits=g.bits.filter(b=>b.life>0); for(const q of g.rings)q.life-=dt; g.rings=g.rings.filter(q=>q.life>0); for(const q of g.words)q.age+=dt; g.words=g.words.filter(q=>q.age<.9); for(const n of g.nums)n.age+=dt; g.nums=g.nums.filter(n=>n.age<.8);
  if(g.over!==null&&(g.over-=dt)<=0)return true; return g.timed?g.t>=DUR:!!g.done; }
