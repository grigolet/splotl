// Damage and the four weapons: firing, flying, hitting. Drawing is in shots.js.
function damage(base,x,y,kind,s,by){ // kind: weapon | core | help (skills, by a hero) | mark. Each extra is credited to whatever caused it.
  const own=s?s.own:by, add=(k,v)=>{g.src[k]=(g.src[k]||0)+v;}; let d=base, weak=false; add(kind==='core'?'core':(kind==='help'?'h:':kind==='mark'?'m:':'w:')+own,base); const mul=(m,k)=>{const e=d*(m-1);add(k,e);d+=e;};
  if(s){ if(s.bmul>1)mul(s.bmul,'w:'+own); if(g.c==='close'&&g.p.power>0)mul(1.8,'core'); let k=s.part; if(g.b.state==='dizzy'&&k!=='weak'){k=0;mul(DIZZY,'spot');} if(k==='weak'){ weak=true; mul(WEAK,s.cry?'m:'+s.cry:'spot'); } else if(k==='armor')mul(ARMOR,'spot'); }
  boosts(mul,own,weak); if(g.b.state==='gulp')g.b.eat+=d;
  g.score+=d; g.line[Math.min(19,g.t/3|0)]+=d; const large=d>90; const n=sim?0:g.nums.find(n=>n.k===kind&&n.age<.12&&!large); if(n){n.v+=d;n.age=0;} else if(!sim)g.nums.push({x:x+rnd(14,-14),y,v:d,age:0,k:kind,big:large,part:s&&s.part});
  if(large&&!still)g.b.flash=.05; g.b.squash=Math.min(.5,g.b.squash+(large?.3:.05)); return d; }
// Every weapon fills the ultimates at the same speed, however fast it shoots.
const effort=s=>2.1/(s.w.rate*s.w.n)*(s.big?2:1)*(s.w.thru||s.ch&&s.w.ch.thru?.6:1)*(s.ret?.5:1);
function gain(s){ const e=effort(s); energize(e); if(g.c==='over'&&(g.goo+=e*.55)>=10){ g.goo=0; const m=bossMid(); damage(OVER_DMG,m.x,m.y-50,'core'); burst(m.x,m.y,'#ff9d2e',34,620); burst(m.x,m.y,'#fff2c9',12,460); ring(m.x,m.y,120,'#ffb52e',.35,'blast'); sfx('pop'); shake(9); hitstop=.05; } }
// Is the next shot the charged one?
const charge=m=>m.w.every?Math.min(1,(m.n+1)/m.w.every):g.mk.haunt?g.mk.haunt.n/MARKS.haunt.max:0;
const loaded=m=>m.w.every?m.n+1>=m.w.every:!!g.mk.haunt&&g.mk.haunt.n>=MARKS.haunt.max&&!g.shots.some(s=>s.ch&&s.w===m.w);
function fire(){ const p=g.p,w=g.w,m=me(),hv=g.c==='heavy',a=p.aim; p.n++; const echo=g.c==='echo'&&p.n%4===0, C=loaded(m)?w.ch:null; m.n=C?0:m.n+1; const count=C&&C.n||w.n;
  for(let e=0;e<(echo?2:1);e++)for(let i=0;i<count;i++){ const an=a+(count>1&&w.home?(i-.5)*w.spread:rnd(w.spread,-w.spread))+(e?.05:0), sp=w.speed*(C&&C.speed||1);
    g.shots.push({x:p.x+Math.cos(a)*34,y:p.y-GUNY+Math.sin(a)*34,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,r:(C&&C.r||w.r)*(hv?1.4:1),dmg:w.dmg*(C&&C.dmg||1)*(hv?2.4:1)*(e?1.3:1),src:e?'core':'weapon',age:-e*.09,life:C&&C.life||w.life,left:w.bounce||0,nb:0,bmul:1,home:C&&C.home||w.home||0,thru:C&&C.thru!==undefined?C.thru:w.thru||0,ret:C&&C.ret||0,ch:!!C&&!e,hitT:0,big:hv,w,own:m.id,pass:0}); }
  p.kick=1; const k=w.kick*(hv?1.6:1)*(C?1.8:1); p.vx-=Math.cos(a)*k*(p.ground?.5:.8); if(!p.ground)p.vy-=Math.sin(a)*k*.8; p.big=!!C; sfx((C?'big_':'')+w.id); if(C||w.kick>100)shake(C?5:3); }
const TRAIL={tide:7,lantern:14,world:22,prism:9}; // how many past positions each weapon's trail remembers
function moveShot(s,dt,w){ s.x+=s.vx*dt; s.y+=s.vy*dt; // returns the surface normal when it touches something
  if(s.x<s.r&&s.vx<0)return[1,0]; if(s.x>W-s.r&&s.vx>0)return[-1,0]; if(s.y<CEIL+s.r&&s.vy<0&&w.bounce)return[0,1];
  if(at1(solid,s.x,s.y+s.r*.4))return normal(s.x,s.y); return null; }
function reflect(s,n){ const d=s.vx*n[0]+s.vy*n[1]; if(d<0){ s.vx-=2*d*n[0]; s.vy-=2*d*n[1]; } let i=0; while(at1(solid,s.x,s.y+s.r*.4)&&i++<12){s.x+=n[0]*4;s.y+=n[1]*4;} }
function onBounce(s,w){ s.left--; s.nb++; s.bmul=Math.min(8,s.bmul*w.bounceMul); sfx('chime',s.nb); burst(s.x,s.y,PLASMA[Math.min(4,s.nb)],5+s.nb*3,200+s.nb*70); nova(s.x,s.y,40+s.nb*13,s.nb,.3,'rift'); shake(1+s.nb); }
// What a hit looks like, and what the charged shot does
function impact(s,w){ const id=w.id,n=Math.min(4,s.nb), sets=((id==='world'&&s.ch)||(s.own==='ilvara'&&g.nextBurst))&&(g.mk.wound||g.mk.haunt||g.mk.crystal); if(!sets)fx(id,'hit',s.x,s.y,HIT[id]*(s.ch?2.1:1+n*.2),s.ch?.42:id==='tide'?.2:.28); if(sets); else if(id==='world'){ nova(s.x,s.y,48+n*25,n,.42+n*.05,'nova'); burst(s.x,s.y,PLASMA[4],6+n*4,320+n*70); shake(3+n*2.5); hitstop=Math.max(hitstop,.02+n*.014); } else burst(s.x,s.y,w.lite,s.ch?14:3,s.ch?420:200); if(id==='lantern')sfx('haunt');
  if(id==='tide'){ const m=g.team.find(q=>q.id===s.own); if(s.ch)addMark('wound',s.own,s.x,s.y,1); else if((m.drip=(m.drip||0)+1)>=5){ m.drip=0; addMark('wound',s.own,s.x,s.y); } if(s.ch&&!s.fed){ s.fed=1; if(s.own==='nyra')for(const q of g.team)heal(q,N.tideHeal); } }
  if(id==='lantern'&&!s.ch)addMark('haunt',s.own,s.x,s.y); if(id==='lantern'&&s.ch){ burstMarks(s.own,['haunt']); if(s.own==='lumi')for(const q of g.team)if(!q.dead)q.en=Math.min(ENERGY,q.en+N.shift); }
  if(id==='prism'&&s.ch&&!s.fed){ s.fed=1; addMark('crystal',s.own,s.x,s.y); }
  if(sets&&burstMarks(s.own))g.nextBurst=0; }
function hitSound(part){ if(part==='armor'&&!sim&&!g.tip&&++g.blocked>12){ g.tip=1; g.msg={t:2,s:BOSS[g.b.id].tip}; } if(part==='weak')sfx('weak'); else sfx(part==='armor'?'clink':'hit'); }
function updateShots(dt){ const ps=parts(),mid=bossMid(); for(const s of g.shots){ const w=s.w; s.age+=dt; if(s.age<0)continue; s.hitT-=dt; if(!sim){ s.tr=s.tr||[]; s.tt=(s.tt||0)-dt; if(s.tt<=0){ s.tt=.016; s.tr.push(s.x,s.y); if(s.tr.length>TRAIL[w.id]*2)s.tr.splice(0,2); } } const cr=crystal();
    if(s.home&&!(s.pass&&s.hitT>0)){ const to=cr?{x:cr[0],y:cr[1]}:mid, a=Math.atan2(to.y-s.y,to.x-s.x), v=Math.atan2(s.vy,s.vx), sp=Math.hypot(s.vx,s.vy), d=((a-v+Math.PI*3)%TAU)-Math.PI, n=v+clamp(d,-1,1)*Math.min(1,s.home*dt*(1+s.age)); s.vx=Math.cos(n)*sp; s.vy=Math.sin(n)*sp; }
    if(s.ret){ if(s.age>s.ret){ if(!s.back){s.back=1;s.hitT=0;} const dx=g.p.x-s.x,dy=g.p.y-26-s.y,l=Math.hypot(dx,dy); if(l<34||s.age>3){s.dead=1;continue;} const sp=Math.min(1050,(s.age-s.ret)*2600); s.vx=dx/l*sp; s.vy=dy/l*sp; } else { s.vx*=1-dt*1.1; s.vy*=1-dt*1.1; } s.x+=s.vx*dt; s.y+=s.vy*dt; }
    else { const n=moveShot(s,dt,w); if(n&&!(s.home&&s.y<FLOOR-6)){ if(s.left>0&&!s.home){ reflect(s,n); onBounce(s,w); } else { fx(w.id,'hit',s.x,s.y,HIT[w.id]*.6,.18); s.dead=1; continue; } } } // ghosts and serpents squeeze past platforms
    if(s.hitT<=0){ const c=cr&&dist(cr[0],cr[1],s.x,s.y)<CR+s.r, h=c?{k:'weak'}:ps.find(q=>dist(q.x,q.y,s.x,s.y)<q.r+s.r); if(h){ s.part=h.k; s.cry=c?g.mk.crystal.by:0;
        damage(s.dmg,s.x,s.y-14,s.src,s); gain(s); hitSound(h.k); impact(s,w);
        if(s.ret)s.hitT=9; else if(s.pass<s.thru){ s.pass++; s.hitT=.36; if(!s.ch)s.dmg*=.7; s.life=Math.max(s.life,s.age+1.6); } else s.dead=1; } }
    if(s.age>s.life&&!s.ret)s.dead=1; if(s.y<-300||s.y>H+50)s.dead=1; }
  g.shots=g.shots.filter(s=>!s.dead); }
function aimAt(){ const p=g.p,b=g.b,c=crystal(); if(input.aim!==null)return input.aim; const ty=BOSS[b.id].aim?BOSS[b.id].aim(b,p):bossMid().y; return c?Math.atan2(c[1]-(p.y-GUNY),c[0]-p.x):Math.atan2(ty-(p.y-GUNY),b.x-p.x); }
