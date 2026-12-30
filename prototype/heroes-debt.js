// Casimir, Duke of Debts (round 35). On credit nothing hurts him: it becomes Debt, and what he deals pays it back.
// g.credit: the time that is left. g.owe: what he still owes. g.wrote: everything that was written down. m.interest: debts paid in full since he last fell
const debtDmg=m=>N.debt.base+focusN(m)*FOCUS.casimir.each, interestMax=m=>N.debt.intMax+(focusN(m)>=6?FOCUS.casimir.int:0);
const debtKit=m=>[g.credit>0?['dmg',Math.min(N.debt.max,debtDmg(m)+N.debt.each*g.wrote),'']:0,m.interest?['dmg',N.debt.int*m.interest,'']:0].filter(Boolean);
function onCredit(m){ g.owe=g.wrote=0; give('credit',N.debt.dur+(focusN(m)>=3?FOCUS.casimir.dur:0)); if(!sim)noteFx(6); }
function writeDebt(d,paid){ g.wrote+=d; if(!paid)g.owe+=d; const p=g.p; if(!sim){ sfx(paid?'coin':'debt'); g.words.push({x:p.x,y:p.y-150,s:(paid?'PAID ':'+')+Math.round(d),c:paid?'#ffe9a0':'#ff8a4a',z:30,age:0}); burst(p.x,p.y-60,'#ff9a2c',7,260); } }
// Fine Print: other people's misfortune counts for him
function finePrint(n){ if(g.credit>0&&knows('casimir',1)){ const m=mate('casimir'); if(m&&!m.dead)writeDebt(n,1); } }
// part: the damage as a share of his ATK
function payDebt(part,m){ if(!(g.owe>0))return; g.owe=Math.max(0,g.owe-part*N.debt.pay*(m.w.id==='cinder'?N.iron.pay:1)); if(g.owe<=0&&!sim){ sfx('coin_win'); const p=g.p; ring(p.x,p.y-50,90,'#ffd23f',.35); } }
// The bill. early: he pressed the button
function closeDebt(early){ const m=mate('casimir'),wrote=g.wrote,rest=Math.ceil(g.owe),p=g.p; g.credit=0; g.owe=g.wrote=0; if(!m||m.dead)return; if(rest>0){ m.hp=Math.max(1,m.hp-rest); if(!sim){ sfx('hurt'); say('ouch'); if(m===me())burst(p.x,p.y-50,'#ff5a3c',14,360); } hook('bill',m,rest); return; }
  if(wrote>0){ m.interest=Math.min(interestMax(m),(m.interest||0)+1); if(knows('casimir',2))heal(m,N.debt.heal); hook('paid',m,wrote); } if(!early||m!==me())return;
  const pow=Math.min(N.debt.top,N.debt.settle+N.debt.per*wrote),S=kit(m); blastRound(p.x,p.y-50,N.debt.r,pow,'casimir',S); if(!sim){ sfx('settle'); shake(13); noteFx(26,1); hitstop=.06; } }
// Hits every enemy within r of a point
function blastRound(x,y,r,pow,by,S,ult,col='#ff9a2c'){ for(const e of g.mobs.slice())if(!e.gone&&!shut(e)&&parts(e).some(q=>dist(q.x,q.y,x,y)<q.r+r))onto(e,()=>{ const c=bossMid(); damage(pow,c.x,c.y-40,'help',null,by,{S,ult}); burst(c.x,c.y,col,14,520); }); }
function bankruptcy(m){ const p=g.p,miss=g.team.reduce((s,q)=>s+(q.max-Math.max(0,q.hp)),0),pow=Math.min(N.ruin.top,N.ruin.pow+N.ruin.per*miss); give('ruin'); const S=kit(m); delayed(.45,()=>{ blastRound(g.p.x,g.p.y-50,N.ruin.r,pow,'casimir',S,1); if(!sim){ sfx('boom_big'); shake(18); noteFx(40,1); hitstop=.09; } }); if(knows('casimir',3)){ g.owe=g.wrote=0; onCredit(m); } }
function stepDebt(){ const m=mate('casimir'); if(!m)return; if(m.dead)m.interest=0; if(g.owing&&g.credit<=0&&!g.p.ko)closeDebt(0); g.owing=g.credit>0; if(m.dead){ g.credit=g.owe=g.wrote=0; g.owing=false; } }

/* ---------- drawing: burning papers round him, and what he owes over his head ---------- */
const PAPER=['#fff0cf','#e8c98c','#ff7a22','#ffd23f'];
function paper(r,k,seed){ shape(PAPER[0],poly(-r,-r*.7,r*.9,-r*.8,r,r*.62,-r*.85,r*.75),2.4); line1(()=>{ for(let i=0;i<3;i++){ G.moveTo(-r*.55,-r*.35+i*r*.36); G.lineTo(r*(.5-.2*(i%2)),-r*.38+i*r*.36); } },1.6,PAPER[1]); paint1('#c0202c',oval(r*.45,r*.4,r*.24)); paint1(PAPER[2],()=>{ G.moveTo(-r,-r*.7); for(let i=0;i<=5;i++)G.lineTo(-r+i*r*.4,-r*(.7+.5*fxr(seed+i+(k*20|0)))*(i%2?1.35:.95)); G.lineTo(r*.9,-r*.55); G.closePath(); }); }
function noteFx(n,out){ const p=g.p,X=p.x,Y=p.y-56; for(let i=0;i<n;i++){ const s=fxr(i*7+n),s2=fxr(i*3+1),a=i*TAU/n; eff(out?.55+.3*s:.9,(k)=>{ const r=out?(60+N.debt.r*(.35+.6*s2))*eo(k):90*(1-.4*k),x=X+Math.cos(a+k*(out?.5:3))*r,y=Y+Math.sin(a+k*(out?.5:3))*r*.8-20*k; alpha(Math.min(1,(1-k)*3),()=>at(x,y,()=>paper(9+6*s,k,i*5),k*(6+5*s)*(i%2?1:-1))); }); } if(out)ring(X,Y,N.debt.r,'#ff7a22',.4,'blast'); }
function drawDebt(t){ const m=me(),p=g.p; if(m.id!=='casimir'||p.ko>0||winNow())return; if(m.interest)for(let i=0;i<m.interest;i++){ const k=i-(m.interest-1)/2; at(p.x+k*13,p.y-150+Math.abs(k)*2,()=>shape('#ffc12e',oval(0,0,5),2.6)); }
  if(!(g.credit>0))return; const paid=g.owe<=0,q=g.credit/(g.mx.credit||N.debt.dur); for(let i=0;i<5;i++){ const a=turn(t*2.2)+i*TAU/5; at(p.x+Math.cos(a)*54,p.y-58+Math.sin(a)*20,()=>paper(8,t+i,i*3),Math.sin(t*3+i)*.5); }
  at(p.x,p.y-178,()=>{ fxGlow(paid?'#ffd23f':'#ff5a1e',0,0,44,34,.5+.15*Math.sin(t*9)); line1(oval(0,0,27),8,INK); line1(()=>G.arc(0,0,27,-TAU/4,-TAU/4+TAU*q),4.6,paid?'#ffd23f':'#ff8a3c'); if(paid){ if(g.wrote>0)icon('m_check',30); else at(0,0,()=>paper(12,t,3)); } else text(Math.ceil(g.owe),0,10,28,'#ffd9b0'); }); }
