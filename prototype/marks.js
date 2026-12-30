// Marks sit on the enemy. Wound, Haunt and Crystal prepare it and are never used up; the fourth stack of Burst goes off. Rules first, drawing below.
const CR=52, PREP=['wound','haunt','crystal'], ELEMENT={wound:'tide',haunt:'lantern',crystal:'prism',burst:'day'}; // CR: how close to the crystal counts as hitting it
const markPos=(q,c=bossMid())=>[c.x+q[0]*g.b.f,c.y+q[1]], crystal=()=>{ const m=g.mk.crystal; return m?markPos(m.pts[0]):null; };
const maxOf=k=>tw('max_'+k,MARKS[k].max); // how many of a mark an enemy can carry
// k: how many. S: the kit of whoever leaves it (for the burn of Haunt, and for the Burst it may set off)
function addMark(kind,by,x,y,k=1,S){ if(tw('nomark',0,kind))return; const M=MARKS[kind],c=bossMid(),b=g.b,owner=mate(by),top=maxOf(kind); let m=g.mk[kind]; if(!m)m=g.mk[kind]={n:0,pts:[],tick:0};
  m.by=by; m.t=Math.max(m.t||0,(HEROES[by].role==='Support'?M.sup:M.last)+(kind==='crystal'&&by==='oren'&&knows('oren',1)?N.good.t:0)); if(g.pvp)m.t=Math.min(m.t,PVP.marks); else m.t=tw('marktime',m.t+(teamWears('heirloom')?CORE.heirloom.last:0),kind); m.max=Math.max(m.t,m.max||0); const dx=clamp((x-c.x)*b.f,-78,78),dy=clamp(y-c.y,-55,55);
  if(kind==='haunt'){ m.long=0; S=S||owner&&kit(owner); if(S&&(!m.S||S.atk*(1+total(S.L,'atk'))>m.S.atk*(1+total(m.S.L,'atk'))))m.S=S; }
  if(kind==='crystal'){ m.n=1; m.born=g.t; m.pts=[[dx,dy]]; sfx('chime',4); ring(x,y,70,M.col,.3); hook('mark',kind,by,1,0); return; }
  if(kind==='burst'){ m.n+=k; const need=tw('burstneed',M.max); if(m.n>=need){ const rest=Math.min(need-1,m.n-need); setOff(by,M.max,S); const q=g.mk.burst; if(q){ q.n=rest; if(!rest)g.mk.burst=null; } } return; }
  if(g.on.mark)hook('mark',kind,by,Math.min(k,Math.max(0,top-m.n)),Math.max(0,k-(top-m.n))); for(;k>0&&m.n<top;k--){ m.n++; m.pts.push([clamp(dx+rnd(34,-34),-85,85),clamp(dy+rnd(34,-34),-60,60),rnd(TAU)]); } }
// A Burst with n stacks. The support marks add to it and stay.
function burstParts(m,n){ const by=m.id,B=MARKS.burst,L=PREP.filter(k=>g.mk[k]),dmg=[]; let pow=B.pow*n; for(const k of L){ pow+=MARKS[k].pulse*g.mk[k].n; dmg.push(['dmg',B.res,'m:'+g.mk[k].by]); }
  if(m.w.id==='world')dmg.push(['pen',m.w.pas[1].pen,'']); if(by==='ilvara'&&m.w.id==='world')dmg.push(['dmg',N.toll.burst,'']); if(by==='ilvara'&&g.reign>0)dmg.push(['dmg',N.decree.hot,'']); if(by==='ilvara')dmg.push(['dmg',focusN(m)*FOCUS.ilvara.each,'']); const more=tw('burstdmg',0,m); if(more)dmg.push(['dmg',more,'run']); const dreamt=has('lumi')&&by!=='lumi'&&(g.hour>0||g.night>0); if(dreamt)dmg.push(['dmg',N.echo.burst,'h:lumi']); return{pow,dmg,L,dreamt}; }
function setOff(by,n,S){ const m=mate(by); if(!m||g.b.gone||tw('skipburst',0,g.b))return 0; S=S||kit(m); const B=MARKS.burst,c=bossMid(),{pow,dmg,L,dreamt}=burstParts(m,n),two=L.length>1;
  const d=damage(pow,c.x,c.y-46,'mark',null,by,{S,burst:1,dmg,as:g.cardBusy?'run':undefined}); g.bursts++; if(two)g.doubles++; if(teamWears('chorus'))give('chorus'); if(!g.diced&&teamWears('dice')&&lucky('dice',CORE.dice.p)){ const e_=g.b; delayed(.22,()=>rollAgain(e_,by,n,S)); } if(by==='ilvara'&&focusN(m)>=6)m.cd=Math.max(0,m.cd-FOCUS.ilvara.cd); finePrint(N.debt.boom); hook('burst',g.b,by,n,d,S);
  if(dreamt&&g.mk.haunt&&!g.mk.haunt.long){ const h=g.mk.haunt; h.long=1; h.t+=N.echo.haunt; h.max=Math.max(h.max,h.t); }
  if((g.taxT||0)<=g.t){ const e=by==='ilvara'&&knows(by,2)?N.tax:0; if(e){ g.taxT=g.t+1; charge1(m,e); } }
  if(by!=='nyra'&&has('nyra')&&(g.moon>0||g.full>0)&&(g.lanceT||0)<=g.t&&!g.b.gone){ g.lanceT=g.t+N.lance.cd; const A=kit(me()); damage(N.lance.pow,c.x+30,c.y-80,'help',null,me().id,{S:A,as:'h:nyra'}); if(!sim)lanceFx(c.x,c.y); }
  if(!sim){ for(const k of L)for(const q of g.mk[k]?g.mk[k].pts:[]){ const[x,y]=markPos(q,c); fx(ELEMENT[k],'hit',x,y,k==='crystal'?80:34,.35); } const p=n/4+(two?.35:0); fx(L.length===1?ELEMENT[L[0]]:'day','big',c.x,c.y,120+p*90,.6); burst(c.x,c.y,B.col,14+n*3,560); g.words.push({x:c.x,y:c.y-150,s:(two?'DOUBLE BURST ':'BURST ')+Math.round(d).toLocaleString('en'),c:two?'#ffd23f':'#ffffff',z:two?58:46,age:0}); g.b.flash=.08; hitstop=Math.max(hitstop,.03+p*.03); }
  sfx('burst',two?1:0); shake(6+n*(two?2:1)); return d; }
// Sunstroke: adds stacks and sets the Burst off at once, whatever there is
function forceBurst(by,k,S){ const m=g.mk.burst,all=(m?m.n:0)+k,n=Math.min(MARKS.burst.max,all),rest=Math.min(MARKS.burst.max-1,all-n); g.mk.burst=null; const d=setOff(by,n,S); if(rest>0&&!g.b.gone){ const c=bossMid(); addMark('burst',by,c.x,c.y,rest,S); } return d; }
function updateMarks(dt){ for(const e of g.mobs)if(!e.guest&&(!e.gone||g.pvp&&g.pvp.bases))onto(e,()=>tickMarks(dt)); }
function tickMarks(dt){ for(const k in g.mk){ const m=g.mk[k]; if(!m)continue; if(k==='haunt'&&(m.tick+=dt)>=1){ m.tick-=1; const q=m.pts[Math.random()*m.pts.length|0],[x,y]=markPos(q); if(m.S)damage(MARKS.haunt.burn*m.n*tw('burn',1)*(1+(m.by==='lumi'?focusN(mate('lumi'))*FOCUS.lumi.each:0)),x,y-10,'mark',null,m.by,{S:m.S,nocrit:1,as:'m:'+m.by}); } if((m.t-=dt)<=0)g.mk[k]=null; } }

/* ---------- drawing ---------- */
const flame=(r,t)=>{ for(const[z,c]of[[1.35,'#2a1150'],[1,'#9a3df0'],[.55,'#f7e8ff']])paint1(c,()=>{ const e=r*z,w=Math.sin(t)*r*.5; G.moveTo(w,-e*2.3); G.quadraticCurveTo(e*1.5,-e*.2,0,e); G.quadraticCurveTo(-e*1.5,-e*.2,w,-e*2.3); G.closePath(); }); };
const gash=(r,c='#19c4d8')=>{ shape('#0f3a55',()=>{G.moveTo(-r*1.7,r*.5);G.quadraticCurveTo(-r*.2,-r*.75,r*1.7,-r*.5);G.quadraticCurveTo(r*.3,r*.9,-r*1.7,r*.5);G.closePath()},2.5); paint1(c,()=>{G.moveTo(-r*1.1,r*.3);G.quadraticCurveTo(-r*.1,-r*.3,r*1.1,-r*.3);G.quadraticCurveTo(r*.2,r*.5,-r*1.1,r*.3);G.closePath()}); paint1('#ffffff',oval(0,0,r*.4,r*.14,-.3)); };
const shard=(r,t)=>{ for(const[a,c]of[[0,'#ff8fe8'],[TAU/4,'#7fe9ff'],[TAU/2,'#ff8fe8'],[TAU*.75,'#7fe9ff']])at(0,0,()=>shape(c,()=>{G.moveTo(0,-r*1.5);G.lineTo(r*.38,-r*.2);G.lineTo(0,0);G.lineTo(-r*.38,-r*.2);G.closePath()},2.2),a+t); paint1('#ffffff',star4(0,0,r*.7,t,.3)); };
// The sign of a weapon: its mark, or what it does instead
const signArt=w=>w.mark?MARKART[w.mark]:()=>icon(w.id==='loom'?'seam':'smoke',32);
const MARKART={burst:()=>icon('burst',32),wound:()=>icon('wound',32),haunt:()=>icon('haunt',32),crystal:()=>icon('crystal',32)};
function drawMarks(t){
  const o=combatLight(); if(!o)return;
  alpha(o,()=>drawMarkLights(t));
}
function drawMarkLights(t){ const M=g.mk,c=bossMid(); if(M.burst)for(let i=0;i<4;i++){ const a=t*1.4+i*TAU/4,r=58+Math.sin(t*5)*2,on=i<M.burst.n; at(c.x+Math.cos(a)*r,c.y+Math.sin(a)*r*.5,()=>{ if(on){ shape('#ffc12e',star4(0,0,12+M.burst.n,t*2,.36),2.6); paint1('#ffffff',star4(0,0,5,t*2,.4)); } }); }
  if(M.wound)M.wound.pts.forEach((q,i)=>{ const[x,y]=markPos(q,c); at(x,y,()=>gash(13+Math.sin(t*6+i)*1.5),q[2]*.3-.9); if(!sim&&Math.random()<.03)bit(x,y,rnd(40,-40),rnd(60),'#7ff0ff',5,.5); });
  if(M.haunt)M.haunt.pts.forEach((q,i)=>{ const[x,y]=markPos(q,c); at(x,y,()=>flame(9+Math.sin(t*9+i*2)*1.2,t*9+i*1.7)); });
  if(M.crystal){ const m=M.crystal,[x,y]=markPos(m.pts[0],c),k=Math.min(1,(g.t-m.born)*6); at(x,y,()=>{ const r=CR*(1+.05*Math.sin(t*7)); fxRim(0,0,r,r,'#67c9ff',.86);
    for(let i=0;i<4;i++){const a=turn(t*1.6)+i*TAU/4;
      fxArc(0,1,r,r,a,1.48,6,'#442454'); fxArc(0,0,r,r,a,1.48,3.8,'#eaffff');
      fxArc(0,0,r+7,r+7,a,.85,4,'#ff7de0');
    }
    shard(20,Math.sin(t*3)*.15); },0,k*(m.t<1?.7+.3*Math.abs(Math.sin(t*14)):1)); } }
// A row of icons over the boss: which marks are on, how many, and for how long
const passiveOn=k=>g.team.some(q=>!q.dead&&q.w.mark===k&&q.w.need&&g.mk[k].n>=q.w.need); // golden rim: a weapon passive works right now
function drawMarkRow(x,y,t){ const L=Object.entries(g.mk).filter(q=>q[1]); L.forEach(([k,m],i)=>{ const X=x+(i-(L.length-1)/2)*84,on=k==='burst'?m.n>=3:passiveOn(k); paint1(INK,()=>G.rect(X-41,y-26,82,44)); paint1(on?'#6b5313':'#262433',()=>G.rect(X-38,y-23,76,38)); at(X-15,y-5,()=>icon(k,38)); if(MARKS[k].max>1)text(m.n,X+17,y+6,28,m.n>=MARKS[k].max?'#ffd23f':'#ffffff'); else paint1('#ffffff',star4(X+17,y-4,10,t*2,.35)); paint1(MARKS[k].col,()=>G.rect(X-35,y+7,70*clamp(m.t/m.max,0,1),5)); }); }
