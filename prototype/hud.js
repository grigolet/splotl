// Buttons, bars and portraits over the fight.
// Buttons, bars and the ultimate card use the same pixel size as the world
function drawHud(t){ const u=css*scale/wcss, main=cx; G=main; main.setTransform(u,0,0,u,0,0); if(!px){ hud(t); drawCut(t); return; } const n=px*scale; if(!hudLow)hudLow=document.createElement('canvas'); const w=Math.ceil(cv.width/n),h=Math.ceil(cv.height/n); if(hudLow.width!==w||hudLow.height!==h){hudLow.width=w;hudLow.height=h;} const c=hudLow.getContext('2d'); c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,w,h); c.setTransform(u/n,0,0,u/n,0,0); G=c; later=[]; hud(t); drawCut(t); const L=later; later=null; G=main; main.setTransform(1,0,0,1,0,0); main.imageSmoothingEnabled=false; main.drawImage(hudLow,0,0,w*n,h*n);
  for(const[a,m,o]of L){ main.setTransform(m.a*n,m.b*n,m.c*n,m.d*n,m.e*n,m.f*n); main.globalAlpha=o; text(...a); } main.globalAlpha=1; }
let btns=[];
function hud(t){ const p=g.p,cur=me(),sa=26; if(g.pvp)duelHud(t); else if(g.stage)stageHud(t); else { plate(hw/2-66,10,132,82); text(Math.max(0,Math.ceil(DUR-g.t)),hw/2,52,46,g.t>50?'#ff8a7a':'#fff'); text(Math.round(g.score).toLocaleString('en'),hw/2,82,28,'#ffd23f'); }
  hpBar(sa,18,230,28,cur); text(HEROES[cur.id].name,sa+12,39,20,'#fff','left'); text(Math.ceil(cur.hp)+'/'+cur.max,sa+218,39,20,'#fff','right'); coach();
  if(g.msg)text(g.msg.s,hw/2,g.cut?296:(g.b.id==='dummy'&&!save.coached)?210:170,Math.min(46,hw*.6/g.msg.s.length*2),'#fff'); if(g.ready>0)text('Ready',hw/2,190,60,'#fff');
  const ox=g.b.x-cam; if(g.b.id!=='none'&&!(g.pvp&&g.pvp.relay)&&(ox<-50||ox>vw+50)){ const e=ox<0?-1:1; at(e<0?34:hw-34,300,()=>shape('#ff5c5c',poly(-14,-20,20,0,-14,20),4),0,e*(1+Math.sin(t*8)*.12),1); }
  if(!touch.on&&state!=='edit'){ if(g.team.length>1)g.team.forEach((m,i)=>faceBtn({x:sa+36+i*84,y:98,r:36},i,t,i+1+'')); abilityBtn({x:sa+36,y:196,r:36},0,t,'E'); abilityBtn({x:sa+124,y:196,r:36},1,t,'Q'); chips(sa+204,194,t); return; } chips(sa+20,82,t);
  if(!touch.on&&state!=='edit')return; btns=layout();
  for(const q of btns){ q.dn=touch[q.k]!=null; if(q.k==='buddy'||q.k==='ult')abilityBtn(q,q.k==='ult',t); else if(q.k[0]==='h')faceBtn(q,+q.k[1],t); else { const cd=q.k==='dash'?p.dcd/DASHCD:0; G.globalAlpha=q.dn?1:cd>0?.4:.82; disc(q.x,q.y,q.r*(q.dn?.93:1),q.k==='fire'?'#7a1f2c':'#2b2f4a',q.k==='fire'?'#ffc12e':'#8d93b8'); at(q.x,q.y,()=>icon(q.k,q.r*(q.k==='fire'?1.5:1.45))); G.globalAlpha=1; if(cd>0)line1(()=>G.arc(q.x,q.y,q.r-3,-Math.PI/2,-Math.PI/2+TAU*(1-Math.min(1,cd))),6,'#ffffff'); } if(state==='edit'&&edit.k===q.k)line1(oval(q.x,q.y,q.r+9),5,'#ffd23f'); }
  if(touch.fire!=null&&input.aim!==null){ const q=btns[0]; shape('#fff',oval(q.x+Math.cos(input.aim)*q.r*.76,q.y+Math.sin(input.aim)*q.r*.76,16),4); }
  const h=stickHome(), s=touch.stick||{ox:h.x,oy:h.y,x:h.x,y:h.y}; G.globalAlpha=.6; paint1('rgba(255,255,255,.35)',oval(s.ox,s.oy,h.r)); line1(oval(s.ox,s.oy,h.r),4,INK); const m=h.r*.75; paint1('#fff',oval(s.ox+clamp(s.x-s.ox,-m,m),s.oy+clamp(s.y-s.oy,-m,m),h.r*.46)); G.globalAlpha=1; if(state==='edit'&&edit.k==='stick')line1(oval(h.x,h.y,h.r+9),5,'#ffd23f'); }
/* Button layout: offsets are measured from the bottom corners, so they survive a change of screen size. */
const CTL={fire:[98,102,78,'Fire'],jump:[92,278,62,'Jump'],dash:[238,204,52,'Dash'],buddy:[258,74,52,''],ult:[380,118,58,''],h0:[258,392,42,''],h1:[164,392,42,''],h2:[70,392,42,''],stick:[168,128,88,'']};
const BTNS=['fire','jump','dash','buddy','ult','h0','h1','h2'];
const ctl=k=>{ const d=CTL[k],c=save.ctl[k]||{}; return{x:c.x??d[0],y:c.y??d[1],r:d[2]*(c.s||1),s:d[3]}; };
const baseY=()=>hh>H+150?H+(hh-H)*.5+90:H;
function layout(){ return BTNS.filter(k=>k[0]!=='h'||state==='edit'||g.team.length>1).map(k=>{ const c=ctl(k); return{k,x:clamp(hw-c.x,c.r,hw-c.r),y:clamp(baseY()-c.y,c.r,hh-c.r),r:c.r,s:c.s}; }); }
function stickHome(){ const c=ctl('stick'); return{x:clamp(c.x,c.r,hw-c.r),y:clamp(baseY()-c.y,c.r,hh-c.r),r:c.r}; }
const edit={k:'jump',id:null};
function openEdit(){ state='edit'; $('options').hidden=true; $('editbar').hidden=false; edit.k='jump'; newGame(loadout()); showSize(); }
function showSize(){ $('size').value=(save.ctl[edit.k]||{}).s||1; $('which').textContent={fire:'Fire',jump:'Jump',dash:'Dash',buddy:'Skill',ult:'Ultimate',h0:nameAt(0),h1:nameAt(1),h2:nameAt(2),stick:'Move'}[edit.k]; }
const nameAt=i=>save.team[i]?HEROES[save.team[i]].name:'Hero '+(i+1);
function setCtl(o){ save.ctl[edit.k]={...save.ctl[edit.k],...o}; store(); }
const faceIcon=(id,z=64)=>icon(id,z);

/* ---------- on-screen buttons for team, skill and ultimate ---------- */
const big=(s,x,y,z,c)=>text(s,x,y+z*.35,z,c);
const cut8=(x,y,r,k=.42)=>()=>{ const q=r*k; G.moveTo(x-r+q,y-r);G.lineTo(x+r-q,y-r);G.lineTo(x+r,y-r+q);G.lineTo(x+r,y+r-q);G.lineTo(x+r-q,y+r);G.lineTo(x-r+q,y+r);G.lineTo(x-r,y+r-q);G.lineTo(x-r,y-r+q);G.closePath(); };
// Round button for actions, eight-cornered frame for heroes: ink outside, a metal rim, a darker lower half
function disc(x,y,r,fill,rim){ paint1(INK,oval(x,y,r+2)); paint1(rim,oval(x,y,r-2)); paint1(fill,oval(x,y,r-6)); }
function plate(x,y,w,h){ const k=G.globalAlpha; G.globalAlpha=.62; paint1('#15131f',()=>{G.moveTo(x+12,y);G.lineTo(x+w-12,y);G.lineTo(x+w,y+12);G.lineTo(x+w,y+h-12);G.lineTo(x+w-12,y+h);G.lineTo(x+12,y+h);G.lineTo(x,y+h-12);G.lineTo(x,y+12);G.closePath()}); G.globalAlpha=k; }
// Not usable: the button turns see-through and the seconds are written on it at full strength.
function abilityBtn(q,ult,t,label){ const m=me(),cd=HEROES[m.id].cd,off=ult?m.en<ENERGY:m.cd>0,k=ult?m.en/ENERGY:1-m.cd/cd,r=q.r*(q.dn?.93:1); G.globalAlpha=off?.34:1; disc(q.x,q.y,r,mix(HEROES[m.id].col,'#15131f',ult?.45:.62),ult&&!off?'#ffd23f':'#e6dfd2'); at(q.x,q.y,()=>(ult?ULTART:SKILLART)[m.id](r*1.5)); G.globalAlpha=1;
  if(off){ line1(()=>G.arc(q.x,q.y,q.r-4,-Math.PI/2,-Math.PI/2+TAU*k),7,ult?'#ffd23f':'#ffffff'); big(ult?Math.floor(k*100)+'%':Math.ceil(m.cd)+'',q.x,q.y,q.r*(ult?.66:.95),'#fff'); }
  else if(ult){ const z=q.r+8+Math.sin(t*7)*3; line1(oval(q.x,q.y,z),4,'#fff2a8'); for(let i=0;i<3;i++){ const a=t*2.4+i*TAU/3; shape('#fff',star4(q.x+Math.cos(a)*z,q.y+Math.sin(a)*z,10,a,.3),2); } }
  if(label)text(label,q.x+q.r*.8,q.y+q.r*.98,22,'#fff'); }
// A portrait with its own health bar. The hero on the field is greyed out, bright portraits can be called in, fallen heroes get a cross.
function faceBtn(q,i,t,label){ const m=g.team[i],on=i===g.a&&!m.dead,K=HEROES[m.id],wait=!on&&!m.dead&&(g.swapT>0||g.p.ko>0),r=q.r*(on?.84:q.dn?.95:1); G.globalAlpha=m.dead?.55:on?.68:wait?.7:1; paint1(INK,cut8(q.x,q.y,r+3)); paint1(on||m.dead?'#6d6878':m.en>=ENERGY?'#ffd23f':'#e6dfd2',cut8(q.x,q.y,r)); G.save(); G.beginPath(); cut8(q.x,q.y,r-5)(); G.clip(); paint1(on||m.dead?'#8a8694':mix(K.col,'#ffffff',.18),()=>G.rect(q.x-r,q.y-r,r*2,r*2)); at(q.x,q.y+r*.06,()=>faceIcon(m.id,r*2.02)); if(on||m.dead){ G.globalAlpha=m.dead?.62:.55; paint1(m.dead?'#4a4654':'#6d6878',()=>G.rect(q.x-r,q.y-r,r*2,r*2)); }
  else if(wait||m.cd>0){ G.globalAlpha=.5; paint1('#15131f',()=>G.rect(q.x-r,q.y-r,r*2,r*2*(wait?1:m.cd/K.cd))); } G.restore(); G.globalAlpha=1;
  const mv=g.vis&&g.vis.mend; if(!m.dead&&(m===mendGlow()||mv&&mv.i===i)){ const z=mv&&mv.i===i?9*(1-mv.t/MENDT):0; for(const[w,c]of[[9,INK],[5,mv&&mv.i===i?'#ffffff':'#7fe0b0']])line1(cut8(q.x,q.y,r+6+z+(still?0:Math.sin(t*6)*1.6)),w,c); } // who will be healed, or just was
  if(m.dead){ const z=r*.5; for(const[w,c]of[[13,INK],[7,'#ff5c5c']])line1(()=>{G.moveTo(q.x-z,q.y-z);G.lineTo(q.x+z,q.y+z);G.moveTo(q.x+z,q.y-z);G.lineTo(q.x-z,q.y+z)},w,c); }
  else if(m.en>=ENERGY)shape('#ffd23f',star4(q.x+r*.82,q.y-r*.8,15+Math.sin(t*7)*2,t,.36),2.6);
  hpBar(q.x-r,q.y+r*.84,r*2,15,m); if(label)text(label,q.x-r*.78,q.y-r*.42,23,'#fff'); }
// Health in notches of 10
function hpBar(x,y,w,h,m){ const k=m.hp/m.max,n=Math.round(m.max/10); paint1(INK,()=>G.rect(x-3,y-3,w+6,h+6)); paint1('#3a3550',()=>G.rect(x,y,w,h)); if(k>0){ const c=k>.6?'#7ed321':k>.3?'#ffc12e':'#ff5c5c'; paint1(c,()=>G.rect(x,y,w*k,h)); G.globalAlpha*=.35; paint1('#ffffff',()=>G.rect(x,y,w*k,h*.36)); G.globalAlpha/=.35; } if(w/n>9)for(let i=1;i<n;i++)paint1(INK,()=>G.rect(x+w*i/n-1,y,2,h)); }
// The portrait Mend would heal right now: only while Tali fights and her skill is ready
const mendGlow=()=>me().id==='tali'&&me().cd<=0&&g.p.ko<=0?mendFor():null;
// Who can leave which mark, and who can set all of them off (skill or weapon)
const markOf=m=>m.w.mark||(m.id==='oren'?'crystal':null), pops=m=>m.id==='rhea'||m.id==='ilvara'||m.w.id==='day'||m.w.id==='world';
const kindsIn=team=>new Set(team.filter(m=>!m.dead).map(markOf).filter(Boolean));
// In front of the Training Dummy: says what to do next, until the first Burst (or Double Burst, if the team can do one). Returns [words, icon]
function coachSay(){ const live=g.team.filter(m=>!m.dead), two=kindsIn(live).size>1, name=m=>HEROES[m.id].name, it=me();
  if(two?g.doubles:g.bursts){ g.coachT=g.coachT||g.t; if(g.t-g.coachT>5){ save.coached=1; store(); } return[two?'That was a Double Burst. Two kinds of marks, one big hit!':'That was a Burst! Mark first, then set it off.','burst']; }
  const full=m=>{ const k=markOf(m),M=g.mk[k]; return M&&M.n>=Math.min(3,MARKS[k].max); }, d=live.find(pops), need=live.find(m=>m!==d&&markOf(m)&&!full(m));
  if(need){ const k=markOf(need), glass=need.id==='oren'; if(it!==need)return[`Swap to ${name(need)}${glass&&need.cd<=0?' and use the skill':' and shoot'}`,k];
    if(glass&&need.cd<=0)return['Use Cut Glass: it plants a Crystal',k]; return[k==='crystal'?'Shoot! Enough hits plant a Crystal':`Shoot! ${MARKS[k].name} ${g.mk[k]?g.mk[k].n:0} of ${Math.min(3,MARKS[k].max)}`,k]; }
  if(!d||!kindsIn(live).size)return null; if(it!==d)return[`Now swap to ${name(d)}`,'burst']; if(d.id==='rhea'&&d.cd<=0)return['Use Sunstroke: it sets off the Crystal','s_rhea'];
  return[d.w.every&&(d.w.id==='day'||d.w.id==='world')?`Keep shooting. Shot number ${d.w.every} sets off all marks!`:'Use the skill, then hit the enemy','burst']; }
function coach(){ if(g.b.id!=='dummy'||save.coached||state!=='play'||g.ready>0)return; const q=coachSay(); if(!q)return; const[s,k]=q;
  const w=Math.min(hw*.62,s.length*13.5+90); plate(hw/2-w/2,104,w,54); at(hw/2-w/2+32,131,()=>icon(k,40)); text(s,hw/2+22,140,27,'#fff'); }
// Boosts that are active right now, as small icons with a bar each
const UP=()=>shape('#8be04e',()=>{G.moveTo(0,-16);G.lineTo(15,1);G.lineTo(6,1);G.lineTo(6,15);G.lineTo(-6,15);G.lineTo(-6,1);G.lineTo(-15,1);G.closePath()},2.6);
function chips(x,y,t){ const L=[[g.verdict,5,SKILLART.ilvara],[g.shield,3,SKILLART.nyra],[g.moon,N.moon,UP],[g.full,8,ULTART.nyra],[g.dream,4,SKILLART.lumi],[g.sleep,4.5,ULTART.lumi],[g.rose,N.rose,ULTART.oren],[g.haven,N.haven,ULTART.tali],[g.p.power,4,z=>icon('close',z)]].filter(a=>a[0]>0); L.slice(0,6).forEach(([v,m,f],i)=>{ const X=x+i*46; paint1('rgba(28,27,38,.7)',rr(X-20,y-19,40,46,9)); at(X,y-1,()=>f(36),0,1); paint1('#fff',()=>G.rect(X-16,y+19,Math.max(4,32*v/m),5)); }); }
