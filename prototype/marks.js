// Marks: supports leave them on the boss, a Burst sets them off. Rules first, drawing below.
const CR=52; // how close to the crystal counts as hitting it
const markPos=(q,c=bossMid())=>[c.x+q[0]*g.b.f,c.y+q[1]], crystal=()=>{ const m=g.mk.crystal; return m?markPos(m.pts[0]):null; };
function addMark(kind,by,x,y,k=1){ const M=MARKS[kind],c=bossMid(),b=g.b; if(kind!=='crystal'&&(g.dream>0||g.sleep>0)&&has('lumi'))k*=N.night; let m=g.mk[kind]; if(!m)m=g.mk[kind]={n:0,pts:[],tick:0};
  m.by=by; m.t=m.max=M.last*(HEROES[by].role==='Support'?SUPPORT_LAST:1)+(kind==='crystal'&&by==='oren'?N.longer:0); const dx=clamp((x-c.x)*b.f,-78,78),dy=clamp(y-c.y,-55,55);
  if(kind==='crystal'){ m.n=1; m.born=g.t; m.pts=[[dx,dy]]; sfx('chime',4); ring(x,y,70,M.col,.3); return; }
  for(;k>0&&m.n<M.max;k--){ m.n++; m.pts.push([clamp(dx+rnd(34,-34),-85,85),clamp(dy+rnd(34,-34),-60,60),rnd(TAU)]); } }
// Sets marks off. kinds: which ones (all by default). Credit goes to whoever left the mark.
function burstMarks(by,kinds=['wound','haunt','crystal'],skill){ const L=kinds.filter(k=>g.mk[k]).map(k=>[k,g.mk[k]]); if(!L.length)return 0; const two=L.length>1, mul=(two?DOUBLE:1)*(by==='ilvara'&&gunNow('ilvara')==='world'?1+N.toll:by==='rhea'?1+N.dawnBurst:1), c=bossMid(); let n=0,sum=0;
  for(const[k]of L)g.mk[k]=null; L.forEach(([k,m],i)=>{ n+=m.n; sum+=damage(MARKS[k].burst*m.n*mul,c.x+(i*2-L.length+1)*46,c.y-46-i*24,'mark',null,m.by); for(const q of m.pts){ const[x,y]=markPos(q,c); fx({wound:'tide',haunt:'lantern',crystal:'prism'}[k],'hit',x,y,k==='crystal'?90:34+m.n*4,.4); } burst(c.x,c.y,MARKS[k].col,14+m.n*2,560); });
  g.bursts++; if(two)g.doubles++; if(by==='ilvara'){ const m=g.team.find(q=>q.id==='ilvara'); if(m)m.en=Math.min(ENERGY,m.en+N.tax); }
  const p=Math.min(1,n/9)+(two?.35:0); if(!sim){ fx(L.length===1?{wound:'tide',haunt:'lantern',crystal:'prism'}[L[0][0]]:'world','big',c.x,c.y,140+p*90,.65); g.words.push({x:c.x,y:c.y-150,s:(two?'DOUBLE BURST ':'BURST ')+Math.round(sum),c:two?'#ffd23f':'#ffffff',z:two?62:50,age:0}); g.b.flash=.08; if(!skill)hitstop=Math.max(hitstop,.05+p*.05); } sfx('burst',two?1:0); shake(7+p*9); return n; }
function updateMarks(dt){ for(const e of g.mobs)if(!e.gone&&!e.guest)onto(e,()=>tickMarks(dt)); }
function tickMarks(dt){ for(const k in g.mk){ const m=g.mk[k]; if(!m)continue; if(k==='haunt'&&(m.tick+=dt)>=.5){ m.tick-=.5; const q=m.pts[Math.random()*m.pts.length|0],[x,y]=markPos(q); damage(MARKS.haunt.burn*m.n*.5,x,y-10,'mark',null,m.by); } if((m.t-=dt)<=0)g.mk[k]=null; } }

/* ---------- drawing ---------- */
const flame=(r,t)=>{ for(const[z,c]of[[1.35,'#2a1150'],[1,'#9a3df0'],[.55,'#f7e8ff']])paint1(c,()=>{ const e=r*z,w=Math.sin(t)*r*.5; G.moveTo(w,-e*2.3); G.quadraticCurveTo(e*1.5,-e*.2,0,e); G.quadraticCurveTo(-e*1.5,-e*.2,w,-e*2.3); G.closePath(); }); };
const gash=(r,c='#19c4d8')=>{ shape('#0f3a55',()=>{G.moveTo(-r*1.7,r*.5);G.quadraticCurveTo(-r*.2,-r*.75,r*1.7,-r*.5);G.quadraticCurveTo(r*.3,r*.9,-r*1.7,r*.5);G.closePath()},2.5); paint1(c,()=>{G.moveTo(-r*1.1,r*.3);G.quadraticCurveTo(-r*.1,-r*.3,r*1.1,-r*.3);G.quadraticCurveTo(r*.2,r*.5,-r*1.1,r*.3);G.closePath()}); paint1('#ffffff',oval(0,0,r*.4,r*.14,-.3)); };
const shard=(r,t)=>{ for(const[a,c]of[[0,'#ff8fe8'],[TAU/4,'#7fe9ff'],[TAU/2,'#ff8fe8'],[TAU*.75,'#7fe9ff']])at(0,0,()=>shape(c,()=>{G.moveTo(0,-r*1.5);G.lineTo(r*.38,-r*.2);G.lineTo(0,0);G.lineTo(-r*.38,-r*.2);G.closePath()},2.2),a+t); paint1('#ffffff',star4(0,0,r*.7,t,.3)); };
const MARKART={wound:()=>icon('wound',32),haunt:()=>icon('haunt',32),crystal:()=>icon('crystal',32)};
function drawMarks(t){ const M=g.mk,c=bossMid(); if(M.wound)M.wound.pts.forEach((q,i)=>{ const[x,y]=markPos(q,c); at(x,y,()=>gash(13+Math.sin(t*6+i)*1.5),q[2]*.3-.9); if(!sim&&Math.random()<.03)bit(x,y,rnd(40,-40),rnd(60),'#7ff0ff',5,.5); });
  if(M.haunt)M.haunt.pts.forEach((q,i)=>{ const[x,y]=markPos(q,c); at(x,y,()=>flame(9+Math.sin(t*9+i*2)*1.2,t*9+i*1.7)); });
  if(M.crystal){ const m=M.crystal,[x,y]=markPos(m.pts[0],c),k=Math.min(1,(g.t-m.born)*6); at(x,y,()=>{ const r=CR*(1+.05*Math.sin(t*7)); line1(oval(0,0,r),6,INK); line1(oval(0,0,r),3,'#ffffff'); for(let i=0;i<4;i++){const a=t*1.6+i*TAU/4;line1(()=>G.arc(0,0,r+7,a,a+.7),3.5,'#ff7de0');} shard(20,Math.sin(t*3)*.15); },0,k*(m.t<1?.7+.3*Math.abs(Math.sin(t*14)):1)); } }
// A row of icons over the boss: which marks are on, how many, and for how long
function drawMarkRow(x,y,t){ const L=Object.entries(g.mk).filter(q=>q[1]); L.forEach(([k,m],i)=>{ const X=x+(i-(L.length-1)/2)*96; paint1(INK,()=>G.rect(X-46,y-28,92,48)); paint1(m.n>=MARKS[k].max&&k!=='crystal'?'#ffd23f':'#8d93b8',()=>G.rect(X-43,y-25,86,42)); paint1('#1c1b26',()=>G.rect(X-40,y-22,80,36)); at(X-19,y-5,()=>icon(k,42)); if(MARKS[k].max>1)text(m.n,X+18,y+8,32,m.n>=MARKS[k].max?'#ffd23f':'#ffffff'); else paint1('#ffffff',star4(X+18,y-4,11,t*2,.35)); paint1(MARKS[k].col,()=>G.rect(X-40,y+9,80*m.t/m.max,5)); }); }
