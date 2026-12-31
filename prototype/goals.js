// Lessons of the Academy (round 35): a chain of actions in the right order, done several times against training figures. The first time every step is explained and its button pulses; the second time only the signs are left, after that nothing but the number of steps.
// A room with "goal": {n: how often, steps:[...], tick(G): every step of the simulation}. One step:
//   on: event of hook() that finishes it, if: a condition on what the event brings; or when(): true as soon as it is reached. times: so often. icon, text, key: button that pulses. go(): where to stand (an arrow points there)
//   in: seconds that this step may take, counted from the one before. start(): already done when the step begins. late: what is said when the time is over. early: what is said when somebody presses another skill first
// g.goal={R: the room's goal, i: step, n: finished rounds, t: seconds in this step, rest: pause between rounds, d0: score at the start of the round, last, best: damage of the rounds, idle, no: [words, seconds] after a mistake}
const TO=(id,o={})=>({on:'swap',if:(a,b)=>b.id===id,start:()=>me().id===id,icon:id,who:id,text:`Switch to ${HEROES[id].name}`,...o}), SK=(id,text,o={})=>({on:'skill',if:m=>m.id===id,icon:'s_'+id,key:'buddy',text,...o}), UL=(id,text,o={})=>({on:'ult',if:m=>m.id===id,icon:'u_'+id,key:'ult',text,...o});
const marksOn=(k,n,e=g.b)=>!!(e.mk&&e.mk[k]&&e.mk[k].n>=n);
function beginGoal(R){ const G=g.goal={R,i:-1,n:0,t:0,rest:0,d0:0,last:0,best:0,idle:0,no:null,c:0}; g.lesson={no:{},pulse:''}; const events=new Set(R.steps.map(s=>s.on).filter(Boolean)); for(const e of['skill','ult'])events.add(e); if(R.fail)events.add(R.fail[0]);
  for(const e of events)when(e,(...a)=>goalEvent(G,e,a)); when('step',dt=>stepGoal(G,dt)); }
function goalRound(G){ G.i=-1; G.t=0; G.rest=0; G.d0=g.score; G.c=0; for(const m of g.team){ m.cd=0; m.en=G.R.full?ENERGY:0; m.ammo=magOf(m); m.load=0; m.hp=m.max; m.dead=false; m.interest=0; } for(const e of g.mobs){ e.mk={}; e.seam=null; } for(const k in EFF)g[k]=0; g.pane=g.wheel=null; g.paneN=0; g.lastCast=null; g.owe=g.wrote=0; g.spikes=[]; g.pins=[]; g.bowl=0; g.wave=null; g.keeping=0; g.phase=0; g.hawks=null; g.shield=0; g.row=0; g.encored=0; g.fled=0; G.R.begin&&G.R.begin(G); goalNext(G); }
function goalNext(G){ G.i++; G.t=0; G.c=0; G.idle=0; if(G.i>=G.R.steps.length)return goalWon(G); const s=G.R.steps[G.i]; if(s.start&&s.start())goalNext(G); }
function goalWon(G){ G.n++; G.last=Math.round(g.score-G.d0); G.best=Math.max(G.best,G.last); G.rest=1.3; sfx('learn'); if(!sim){ ring(g.p.x,g.p.y-50,150,'#ffe08a',.5); burst(g.p.x,g.p.y-50,'#ffe08a',22,460); } if(G.n>=G.R.n){ G.over=1; g.lesson=null; } }
// A mistake costs nothing but the round
function goalFail(G,why){ if(G.rest>0||G.over)return; G.no=[why,2.2]; G.rest=.9; G.bad=1; sfx('clink'); }
function goalEvent(G,e,a){ if(G.rest>0||G.over||G.i<0)return; const s=G.R.steps[G.i],F=G.R.fail; if(F&&e===F[0]&&s.on!==e)return goalFail(G,F[1]);
  if(s.on===e&&(!s.if||s.if(...a))){ if(++G.c>=(s.times||1))goalNext(G); else G.idle=0; return; }
  if((e==='skill'||e==='ult')&&!s.free&&G.R.steps.some((q,j)=>j>=G.i&&q.on===e&&(!q.if||q.if(...a))))goalFail(G,s.early||'Too early'); }
function stepGoal(G,dt){ if(G.rest>0&&!G.bad&&G.n){ G.last=Math.round(g.score-G.d0); G.best=Math.max(G.best,G.last); } if(G.no&&(G.no[1]-=dt)<=0)G.no=null; if(G.over){ if((G.rest-=dt)<=0&&!G.out){ G.out=1; g.falls=0; clearMobs(); } return; }
  for(const m of g.team)if(m.hp<m.max*.3)m.hp=m.max*.6; // nobody falls while learning
  if(G.i<0&&!(G.rest>0))return goalRound(G); if(G.rest>0){ if((G.rest-=dt)<=0){ G.bad=0; goalRound(G); } g.lesson.pulse=''; return; }
  const s=G.R.steps[G.i]; G.t+=dt; G.idle+=dt; G.R.tick&&G.R.tick(G,dt,s); if(G.rest>0)return; if(s.when&&s.when(G))return goalNext(G); if(s.in&&G.t>s.in)return goalFail(G,s.late||'Too slow');
  if(!g.lesson)return; const tell=goalTells(G); g.lesson.pulse=!tell?'':s.who?'h'+seat3(s.who):s.key||''; }
// The words come in the first round, and again when somebody does not get on
const goalTells=G=>G.n===0||G.idle>7;

/* ---------- drawing ---------- */
function goalHud(t){ const G=g.goal,L=G.R.steps,n=L.length,mid=hw/2,z=46,w=n*z+(n-1)*8+76,x0=mid-w/2,y=82,done=G.over||G.rest>0&&!G.bad; plate(x0,y,w,54); text(`${Math.min(G.R.n,G.n+(done?0:1))}/${G.R.n}`,x0+31,y+35,23,done?'#ffd23f':'#fff');
  L.forEach((s,i)=>{ const x=x0+62+i*(z+8)+z/2,Y=y+27,on=done||i<G.i,now=!done&&i===G.i,show=on||now&&goalTells(G)||G.n<2; paint1(on?'#3f7a4a':now?'#5b5291':'#2c2842',()=>G_box(x-20,Y-20,40,40)); if(now){ const k=still?.5:.5+.5*Math.sin(t*6); alpha(.5+.5*k,()=>line1(()=>G_box(x-20,Y-20,40,40),3,'#ffd23f')); }
    if(show)alpha(on?.55:1,()=>at(x,Y,()=>s.icon in HEROES?faceIcon(s.icon,36):icon(ICONS['m_'+s.icon]?'m_'+s.icon:s.icon,36))); else text('?',x,Y+9,26,now?'#ffd23f':'#8d87ad'); if(on)line1(()=>{ G_line(x-9,Y+1,x-2,Y+8); G_line(x-2,Y+8,x+11,Y-9); },5,'#d8ffd0'); if(now&&s.times>1)text(`${G.c}/${s.times}`,x+13,Y+19,15,'#fff');
    if(now&&s.in){ const k=clamp(1-G.t/s.in,0,1); paint1('#15131f',()=>G_box(x-20,Y+22,40,4)); paint1(k<.3?'#ff5c5c':'#ffd23f',()=>G_box(x-20,Y+22,40*k,4)); } });
  const s=L[G.i], say_=G.no?[G.no[0],'#ff9a8a']:done&&G.last?[`${G.last.toLocaleString('en')} damage`,'#ffd23f']:!done&&s&&goalTells(G)?[typeof s.text==='function'?s.text():s.text,'#ffffff']:null; if(say_){ const Q=wrap(say_[0],54),W_=Math.max(...Q.map(q=>q.length*10.6))+40,h=16+Q.length*25; plate(mid-W_/2,y+60,W_,h); Q.forEach((q,i)=>text(q,mid,y+60+25+i*25,22,say_[1])); } }
const G_box=(x,y,w,h)=>G.rect(x,y,w,h), G_line=(a,b,c,d)=>{ G.moveTo(a,b); G.lineTo(c,d); };
// Where to stand
function goalArrow(t){ const G_=g.goal,s=G_&&!G_.rest&&!G_.over&&G_.R.steps[G_.i]; if(!s||!s.go||!goalTells(G_))return; const x=s.go(),y=FLOOR-150-(still?0:Math.abs(Math.sin(t*4))*14); if(Math.abs(x-g.p.x)<60)return; line1(()=>G.ellipse(x,FLOOR+2,46,9,0,0,TAU),6,INK); line1(()=>G.ellipse(x,FLOOR+2,46,9,0,0,TAU),3,'#ffd23f'); at(x,y,()=>shape('#ffc12e',poly(-13,-34,13,-34,13,-8,28,-8,0,22,-28,-8,-13,-8),5)); }
