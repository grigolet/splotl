// Movement with weight, for the eye only: a real turn, being hit, falling, dust, cloth that arrives late, and casts that also show in the air and while running.
// moveStep runs with every step of the fight (updateSkillFx) and only reads the hero. The rules never look at vis().mv. Sheet and positions: art-source/anim.py, MOVES in portraitdata.js.
// Drawings: 1 2 turning, 3 4 hit, 5 6 7 8 falling, 9 10 skill, 11 12 ultimate (wind-up, strike)
const TURN=.125, HITT=.34, MOVEP=1/3, ONGROUND={1:1,2:1,3:1,5:1,7:1,8:1};
// Rhea's ray and every throw at a steep angle belong to the puppet, whose arms can point anywhere (castAimed in casts.js).
// Casting while running or in the air: from this second on this drawing, -1 = the puppet
const LEAPS={ ilvara:{toss:[[0,9],[.08,10],[.3,-1]],skill:[[0,10],[.24,9],[.6,-1]],ult:[[0,-1],[.09,11],[.43,12],[1.02,-1]]}, nyra:{skill:[[0,9],[.12,10],[.56,-1]],ult:[[0,11],[.28,12],[1.16,-1]]}, lumi:{skill:[[0,9],[.18,10],[.44,9],[.62,-1]],ult:[[0,-1],[.08,11],[.8,12],[1.2,-1]]},
 rhea:{skill:[[0,-1]],ult:[[0,-1],[.08,11],[.46,12],[1.02,-1]]}, oren:{skill:[[0,9],[.17,10],[.5,-1]],ult:[[0,-1],[.55,11],[.69,12],[1.08,-1]]}, tali:{skill:[[0,9],[.22,10],[.6,-1]],ult:[[0,9],[.26,-1],[.54,11],[.77,12],[1.22,-1]]},
 vesna:{skill:[[0,9],[.18,10],[.5,-1]],ult:[[0,11],[.46,12],[1.1,-1]]},
 casimir:{skill:[[0,9],[.17,10],[.52,-1]],ult:[[0,11],[.43,12],[1.1,-1]]}, aurel:{skill:[[0,9],[.18,10],[.5,-1]],ult:[[0,11],[.26,12],[1,-1]]} };
const COMING={vesna:12,casimir:12,aurel:12,ilvara:9,nyra:12,lumi:11,rhea:9,oren:9,tali:10}; // how each one flies in when swapped in

function moveStep(dt){ const v=vis(),p=g.p,q=me(); let m=v.mv; if(!m)m=v.mv={face:p.face,turn:null,hit:null,fall:null,h:p.vx,hv:0,u:0,uv:0,l:0,lv:0,a:0,pvx:p.vx,pvy:0,land:0,jump:9,air:0,lead:0,skid:0,sd:1,ground:p.ground,who:q,hp:q.hp,step:0,dust:0,puffs:[]};
  // hair and cloth follow the speed like a weight on a rubber band: late, and a little too far
  m.hv+=((p.vx-m.h)*95-m.hv*8.5)*dt; m.h+=m.hv*dt; m.uv+=(((p.ground?0:p.vy)-m.u)*170-m.uv*12)*dt; m.u+=m.uv*dt;
  const a=clamp((p.vx-m.pvx)/dt,-5000,5000), up=p.ko<=0; m.a+=(a-m.a)*Math.min(1,dt*16); const to=up&&p.dash<=0?clamp(m.a*.0001,-.34,.34):0; m.lv+=((to-m.l)*300-m.lv*21)*dt; m.l+=m.lv*dt;
  if(p.face!==m.face){ m.turn=up&&p.dash<=0?{t:m.turn?Math.max(0,TURN-m.turn.t):0,from:m.face}:null; m.face=p.face; } if(m.turn&&(m.turn.t+=dt)>=TURN)m.turn=null;
  if(q===m.who&&q.hp<m.hp-.5&&p.inv>=.9&&up){ m.hit={t:0,d:Math.sign(p.vx)||-p.face}; m.turn=null; } m.who=q; m.hp=q.hp; if(m.hit&&((m.hit.t+=dt)>HITT||p.dash>0||p.ground&&m.hit.t>.2))m.hit=null;
  if(!up){ const f=m.fall||(m.fall={t:0,d:Math.sign(p.vx)||-p.face,down:-1}); f.t+=dt; if(f.down>=0)f.down+=dt; else if(p.ground&&f.t>.2){ f.down=0; puff(m,p,-60,1.2); puff(m,p,60,1.2); puff(m,p,0,1); } } else m.fall=null;
  // dust: pushing off, braking, every step, jumping and landing
  m.land=Math.max(0,m.land-dt*5.2); m.jump+=dt; const sp=Math.abs(p.vx),was=Math.abs(m.pvx),brake=p.ground&&up&&sp>60&&Math.sign(m.a)===-Math.sign(p.vx)&&Math.abs(m.a)>1300;
  if(brake){ m.skid=Math.min(1,m.skid+dt*14); m.sd=Math.sign(p.vx); if((m.dust-=dt)<0){ m.dust=.035; puff(m,p,m.sd*90,.75,m.sd*16); } } else m.skid=Math.max(0,m.skid-dt*(p.ground?6:14));
  if(p.ground&&up&&!p.low){ if(sp>70&&was<=70){ const d=Math.sign(p.vx); puff(m,p,-d*130,1,-d*8); puff(m,p,-d*70,.7,-d*4); } const s=Math.floor(p.phase/Math.PI); if(sp>250&&s!==m.step&&p.dash<=0)puff(m,p,-Math.sign(p.vx)*60,.55,-Math.sign(p.vx)*14); m.step=s; }
  if(p.ground&&!m.ground&&m.pvy>260&&up){ const k=clamp(m.pvy/1000,.3,1); m.land=k; for(const d of[-1,1]){ puff(m,p,d*(120+90*k),.7+.6*k,d*8); puff(m,p,d*60,.6+.3*k,d*4); } }
  if(p.vy<-500&&m.pvy>-300&&up){ m.air=m.ground?1:m.air+1; m.lead=1-m.lead; m.jump=0; m.land=0; if(m.ground)for(const d of[-1,1])puff(m,p,d*95-p.vx*.2,.85,d*6); }
  if(v.in&&v.in.t>=.2&&m.came!==v.in){ m.came=v.in; if(p.ground&&!still){ m.land=.8; for(const d of[-1,1])puff(m,p,d*130,1,d*8); } }
  m.pvx=p.vx; m.pvy=p.ground?0:p.vy; m.ground=p.ground; for(const o of m.puffs){ o.t+=dt; o.x+=o.vx*dt; o.vx*=1-dt*5; o.y-=dt*16; } if(m.puffs.length&&m.puffs[0].t>m.puffs[0].max)m.puffs.shift(); }
function puff(m,p,vx,z=1,dx=0){ if(still)return; if(m.puffs.length>26)m.puffs.shift(); m.puffs.push({x:p.x+dx,y:p.y-2,vx,z,t:0,max:.26+.12*z}); }
function drawPuffs(){ const m=vis().mv; if(!m)return; for(const o of m.puffs){ const k=o.t/o.max; if(k>=1)continue; const r=o.z*(4+9*eo(Math.min(1,k*2)))*(1-k*k*.85), d=Math.sign(o.vx)||1; paint1('#cdbd9e',()=>{ G.arc(o.x,o.y-r*.45,r,0,TAU); G.closePath(); G.arc(o.x-d*r*1.05,o.y-r*.2,r*.7,0,TAU); }); paint1('#fff6e2',()=>{ G.arc(o.x+d*r*.12,o.y-r*.75,r*.74,0,TAU); G.closePath(); G.arc(o.x-d*r,o.y-r*.42,r*.45,0,TAU); }); } }

/* ---------- in the air ---------- */
// The first jump is a wide leap, the second one pulls both knees up and turns over. On the way down the legs open for the landing. f, b: front and back foot [x, y, turn]. Lumi and Oren begin with the knees (tuck)
const AIR={ vesna:{f:[16,-15,-.05],b:[-20,-10,.85],lean:.18}, casimir:{f:[17,-13,-.1],b:[-19,-9,.8],lean:.12}, aurel:{f:[15,-17,.05],b:[-21,-9,.95],lean:.24}, rhea:{f:[16,-14,-.1],b:[-20,-9,.85],lean:.22}, oren:{f:[14,-15,.05],b:[-18,-8,.7],lean:.16}, tali:{f:[14,-17,.1],b:[-20,-8,.85],lean:.26}, ilvara:{f:[17,-11,-.15],b:[-18,-11,.9],lean:.1}, nyra:{f:[18,-13,-.2],b:[-20,-11,1],lean:.1}, lumi:{f:[15,-15,0],b:[-18,-10,.85],lean:.04,tuck:1} }; // within reach of the legs, so nothing is stretched
const FLIP=.36, flipNow=s=>{ const m=s.mv; if(!m||!m.puffs||s.ground||s.mood||s.cast||s.duck||still||m.air<2||m.jump>=FLIP||(s.shoot||0)>.3)return 0; const k=m.jump/FLIP; return TAU*(k<.5?2*k*k:1-2*(1-k)*(1-k)); };
function airPose(h,s){ const m=s.mv,L=h.leg,A=AIR[h.id],back=s.vx*s.face<-60?-1:1, u=ease3(clamp((s.vy+180)/760,0,1)), tuck=(m.air>1)!==!!A.tuck, k=ease3(clamp(m.jump/.1,0,1));
  const wide={hip:-L-2,lean:A.lean*back,feet:[A.b,A.f],br:0}, knees={hip:-L-5,lean:.34*back,feet:[[-7,-16,.5],[12,-19,.1]],br:0}, down={hip:-L-2,lean:.06*back,feet:[[-13,-8,.55],[11,-5,-.15]],br:0};
  let P=blend(tuck?knees:wide,down,u*.85); if(m.air>1)P=blend(tuck?wide:knees,P,k); else if(!m.air)P=down; if(back<0)P.feet=P.feet.map(([x,y,a])=>[-x,y,a>.6?-.2:a]).reverse(); return m.lead?{...P,feet:[P.feet[1],P.feet[0]]}:P; }

/* ---------- the puppet gets weight ---------- */
// Called at the end of drawnPose: the body leans into every change of speed, brakes on the front foot, and sinks in when it lands
function weigh(P,h,s){ const m=s.mv; if(!m||!m.puffs)return P; const c=s.cast?1-s.cast.k:1, f=s.face, L=h.leg; let q={...P,feet:P.feet.map(x=>x.slice()),lean:P.lean+m.l*f*c};
  if(s.ground&&m.skid>0&&c>0){ const k=ease3(m.skid)*.85*c*(1-(s.duck||0)), d=m.sd*f; q=Object.assign(q,blend(q,{hip:-L+7,lean:q.lean-.1*d,feet:d>0?[[20,0,-.28],[-8,0,.22]]:[[6,0,-.2],[-21,0,.3]],br:0},k)); }
  if(m.land>0&&s.ground&&c>0){ const k=ease3(m.land)*c*(1-(s.duck||0)*.7), run=Math.abs(s.vx)>60; q.hip+=9*k; q.lean+=.13*k; if(!run){ q.feet[0][0]+=6*k; q.feet[1][0]-=7*k; } }
  if(!s.ground&&m.jump<.2&&c>0){ const k=1-m.jump/.2; q.feet[0][0]+=2*k; q.feet[0][1]+=9*k; q.feet[1][0]-=9*k; q.feet[1][1]+=12*k; } return q; }
const stretch=s=>{ const m=s.mv; if(!m||!m.puffs||s.mood)return 0; return (m.jump<.4?.17*Math.exp(-m.jump*11):0)-.13*ease3(m.land)+(s.ground?0:clamp(Math.abs(m.u)*.00006,0,.06)); };
// How far hair (h) and cloth (s) are behind the body
const lag=s=>{ const m=s.mv; if(!m||!m.puffs)return{h:0,hv:0,s:0,sv:0}; const d=clamp((m.h-s.vx)*s.face*.0013,-.55,.6)+.5*m.land, u=clamp((m.u-(s.ground?0:s.vy))*.0005,-.4,.5); return{h:d+u,hv:0,s:(d+u)*.8,sv:0}; };

/* ---------- drawn in one piece ---------- */
let movedBy=null; const moveArt=(id,i,x,y,sx,rot=0,sy=1)=>{ const q=MOVES[id][i]; at(x,y,()=>{ part('moves',q,q[4],q[5],MOVEP); if(movedBy)headTop(movedBy,(q[0]-q[4])*MOVEP,(q[1]-q[5])*MOVEP,(q[2]-q[4])*MOVEP); },rot,sx,sy); };
const gunArt=(s,x,y,a,sx=1,z=1)=>{ const r=ARMS[s.weapon],w=r.art; at(x,y,()=>part(r.sheet||'arsenal',w[0],w[1],w[2],r.s||RS),a,sx*z,z); };
// Is there a drawing for this moment? Then it is drawn instead of the puppet, and this returns true. G is at the feet, in the size of the arena
function drawMoved(h,s,t){ const m=s.mv; if(!m||!m.puffs||!MOVES[h.id]||!ART['anime-moves'])return false; movedBy=s; const id=h.id, f=s.face, armed=(s.shoot||0)>.3;
  if(s.mood==='ko'&&m.fall){ const q=m.fall, d=q.d<0?1:-1, T=q.t; G.save(); G.scale(HZ,HZ); // she is thrown back, hits the ground, bounces once and lies still. The weapon falls beside her
    const k=clamp(T/.55,0,1); gunArt(s,d*(10+27*k),Math.min(-3,-28-58*k+92*k*k),(1-k)*-7*d,d);
    if(q.down<0)T<.13?moveArt(id,5,0,0,d,-.05*d):moveArt(id,6,0,-19,d,clamp((T-.13)*-1.1,-.4,0)*d+.12*d); else { const b=q.down, up=b<.26?Math.sin(clamp((b-.05)/.21,0,1)*Math.PI)*5:0; b<.13?moveArt(id,7,0,0,d,0,1-.14*Math.exp(-b*22)):moveArt(id,b<.2?7:8,0,-up,d,b<.26?-.05*d:0); } G.restore(); return true; }
  if(s.mood==='ko')return false;
  if(m.hit){ const q=m.hit,d=q.d<0?1:-1,T=q.t, n=T<.1?3:4; G.save(); G.scale(HZ,HZ); if(T<.07&&!s.flat){ paint1(INK,star4(d*13,-34,34*(1-T*6),.5,.3)); paint1('#ffffff',star4(d*13,-34,29*(1-T*6),.5,.32)); }
    moveArt(id,n,n===3?-d*3:0,n===3?0:-24,d,(n===3?-.1:-.16-T*.5)*d,1-.1*Math.exp(-T*20)); gunArt(s,d*8,n===3?-27:-25,(-.55-T*1.2)*d,d); G.restore(); return true; }
  const C=s.cast, pl=s.plant??1;
  if(C&&(pl<.55||!s.ground||m.leap===C.c)&&!s.duck){ const L=LEAPS[id][C.c.kind]; let i=0; while(i<L.length-1&&L[i+1][0]<=C.t)i++; const n=L[i][1]; if(n<0||C.c.steep)return false; m.leap=C.c; /* begun as a leap, it ends as one, even if she lands meanwhile */ const T=C.t-L[i][0], b=.13*Math.exp(-T*14)*Math.cos(T*27), hop=s.ground?7+3*Math.sin(Math.min(1,C.t*3)*Math.PI):0, strike=n===10||n===12, sway=Math.sin(C.t*7)*(n===11&&id==='lumi'?.16:.04);
    G.save(); G.scale(HZ,HZ); castAround(h,C,0,-h.leg,0); const Y=-27-hop; if(strike&&T<.09&&!still&&!s.flat)alpha(.45*(1-T/.09),()=>moveArt(id,n-1,-f*4,Y,f)); // the wind-up is still seen for a moment
    if(armed&&id!=='rhea')gunArt(s,-3*f,Y+4,level(s.aim)*f,f); moveArt(id,n,strike?f*2.5*(1-Math.exp(-T*20)):0,Y,f*(1+b*.8),(sway-(strike?b*.6:0))*f,1-b); if(id==='rhea'&&!C.ult)gunArt(s,f*3,Y+1,level(s.aim)*f,f); castAround(h,C,0,-h.leg,1); G.restore(); return true; }
  if(s.come<.2&&!C){ G.save(); G.scale(HZ,HZ); const k=s.come/.2; moveArt(id,COMING[id],0,-27-5*(1-k),f,(id==='lumi'?(1-k)*-1.2:-.1*(1-k))*f); if(armed)gunArt(s,-2*f,-23,level(s.aim)*f,f); G.restore(); return true; }
  if(m.turn&&!C&&!s.dash&&!(s.dk>.3)){ const k=m.turn.t/TURN, o=m.turn.from, u=Math.cos(k*Math.PI), sy=1-.3*(s.duck||0), n=k<.34||k>.68?1:2, d=k<.5?o:-o, run=s.ground?0:-2; // the head is round first, then the shoulders, the weapon swings past the viewer
    G.save(); G.scale(HZ,HZ); moveArt(id,n,0,run,d*(n===1?.94:1),m.l*.5,sy*(1-.03*Math.sin(k*Math.PI))); gunArt(s,-3*d*Math.abs(u),(-h.leg+3)*sy+run,level(s.aim)*(u*o<0?1:-1)*-o*Math.abs(u),(Math.abs(u)<.3?.3*(Math.sign(u)||1):u)*o); G.restore(); return true; }
  return false; }
