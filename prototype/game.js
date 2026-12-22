// One fixed step of the fight
function update(dt){ // one fixed step
  if(g.ready>0){ g.ready-=dt; if(g.ready<=0){ g.msg={t:.7,s:'Go!'}; say('go'); } }
  else { if(g.over===null)g.t+=dt; const r=!g.timed||g.t<20?0:g.t<40?1:2; if(r>g.rage){ g.rage=r; if(g.b.id!=='dummy')g.msg={t:1.2,s:r===1?'It is getting angry':'It is furious'}; sfx('tele'); } if(g.sleep<=0)updateEnemies(dt*.92*(g.dream>0?1-N.slow:1)); }
  if(g.stage)updateStage(dt); focus();
  updatePlayer(dt); updateShots(dt); if(g.sleep<=0)updateFoes(dt*.88*(g.dream>0?1-N.slow:1)); updateSkills(dt); updateMarks(dt);
  g.shake*=1-dt*9; if(g.msg&&(g.msg.t-=dt)<=0)g.msg=null; for(const b of g.bits){b.life-=dt;b.vy+=900*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;} g.bits=g.bits.filter(b=>b.life>0); for(const q of g.rings)q.life-=dt; g.rings=g.rings.filter(q=>q.life>0); for(const q of g.words)q.age+=dt; g.words=g.words.filter(q=>q.age<.9); for(const n of g.nums)n.age+=dt; g.nums=g.nums.filter(n=>n.age<.8);
  if(g.over!==null&&(g.over-=dt)<=0)return true; return g.timed?g.t>=DUR:!!g.done; }
