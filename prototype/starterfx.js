// Everything the eye sees of the three starters: their shots, entrances, skills and ultimates. Rules are in weapons.js and skills.js.
// Plain geometry only. Rhea: a sun disc with rays. Oren: diamonds and a rose window of triangles. Tali: rings and a leaf.
const DAWN={ink:'#5a3a10',deep:'#e79a2b',mid:'#ffc12e',pale:'#fff0b8'}, GLASS={ink:'#3a1f4d',deep:'#8a4f96',mid:'#c9a0e8',pale:'#dff4ff',blue:'#7cc8f2'}, JADE={ink:'#17463a',deep:'#2f9e78',mid:'#7fe0b0',pale:'#eafff2'};
Object.assign(RAMP,{day:['#ffffff','#fff0b8','#ffc12e','#e79a2b','#8a5a10'],facet:['#ffffff','#dff4ff','#7cc8f2','#a878d8','#5a2f70'],reed:['#ffffff','#eafff2','#7fe0b0','#2f9e78','#17463a']});

/* ---------- the shapes ---------- */
// n rays around a circle of radius r. open: how far they reach out
function sunRays(r,a,n,open,c=DAWN.mid,lw=3){ for(let i=0;i<n;i++)at(0,0,()=>shape(c,poly(r*1.14,-r*.15,r*(1.2+(i%2?.42:.72)*open),0,r*1.14,r*.15),lw),a+i*TAU/n); }
function sunDisc(r,a=0,open=1,n=12){ if(r<1)return; sunRays(r,a,n,open); shape(DAWN.mid,oval(0,0,r),3.4); paint1(DAWN.pale,oval(0,0,r*.72)); }
const lozenge=(w,h,x=0,y=0)=>poly(x,y-h,x+w,y,x,y+h,x-w,y);
// One pane of glass: a diamond in two tones
function pane(w,h,c=GLASS.mid,d=GLASS.deep,lw=3){ shape(c,lozenge(w,h),lw); paint1(d,poly(0,-h*.86,w*.84,0,0,h*.86)); }
const leaf=(w,h)=>()=>{G.moveTo(0,-h);G.quadraticCurveTo(w*2,0,0,h);G.quadraticCurveTo(-w*2,0,0,-h);G.closePath();};
const hoop=(r,w,c,sq=1)=>{ if(r<1)return; line1(oval(0,0,r,r*sq),w+3.4,JADE.ink); line1(oval(0,0,r,r*sq),w,c); };
// Rings of triangles round a middle. k: 0 to 1, the panes arrive one ring after the other
function roseWindow(R,a,k){ const ring=(n,r0,r1,w,cs,from,turn1)=>{ const e=eo(ramp(k,from,from+.5)); if(e<=0)return; for(let i=0;i<n;i++)at(0,0,()=>shape(cs[i%cs.length],poly(r0*e,-w*e,r1*e,0,r0*e,w*e),3),turn1+i*TAU/n); };
  ring(12,R*.66,R,R*.165,[GLASS.deep,'#c65f9a'],.4,a); ring(12,R*.62,R*.36,R*.15,[GLASS.pale,GLASS.blue],.2,a); ring(6,R*.1,R*.33,R*.12,[DAWN.pale,GLASS.mid],0,-a*2);
  const e=eo(ramp(k,.5,1)); if(e>0){ line1(oval(0,0,R*1.05*e),9,INK); line1(oval(0,0,R*1.05*e),4.4,'#fff7e9'); } }

/* ---------- shots ---------- */
function starterShot(id,ch,t){
  if(id==='day'){ if(!ch){ paint1(DAWN.ink,poly(24,0,4,-5.4,-30,0,4,5.4)); paint1(DAWN.mid,poly(22,0,4,-3.8,-26,0,4,3.8)); paint1('#ffffff',poly(20,0,6,-1.8,-8,0,6,1.8)); return; } glow('day',0,0,40,40,.7); sunDisc(14,t*5,1,8); return; }
  if(id==='facet'){ paint1(GLASS.ink,poly(26,0,2,-10,-20,0,2,10)); paint1(GLASS.pale,poly(23,0,2,-7.6,-16.5,0)); paint1(GLASS.blue,poly(23,0,2,7.6,-16.5,0)); paint1('#ffffff',poly(16,-1,3,-4.6,-3,-1)); return; }
  const q=(t*3)%1; hoop(7+q*6,3,JADE.mid); paint1('#ffffff',oval(0,0,2.8)); } // reed: a ring that keeps opening
function starterTrail(s){ const id=s.w.id; if(id==='reed')return; G.globalAlpha=.7; ribbon(s.tr,s.ch?9:id==='day'?3.4:3,id==='day'?DAWN.mid:GLASS.blue); G.globalAlpha=1; }
function starterHit(id,kind,R,k,a){ const e=eo(k), o=1-k;
  if(id==='day'){ for(let i=0,n=kind==='big'?10:5;i<n;i++)at(0,0,()=>paint1(i%2?DAWN.pale:DAWN.mid,poly(R*(.2+.5*e),-R*.12*o,R*(.4+.75*e),0,R*(.2+.5*e),R*.12*o)),a+i*TAU/n); if(k<.4)paint1('#ffffff',oval(0,0,R*(.42-k))); if(kind==='big')line1(oval(0,0,R*(.3+.8*e)),R*.09*o+.5,DAWN.mid); return; }
  if(id==='facet'){ for(let i=0;i<4;i++){ const b=a+i*TAU/4,d=R*(.15+e*.8); at(Math.cos(b)*d,Math.sin(b)*d,()=>paint1(i%2?GLASS.pale:GLASS.blue,poly(R*.3*o,0,-R*.16*o,-R*.17*o,-R*.16*o,R*.17*o)),b+k*3); } if(k<.55)paint1('#ffffff',star4(0,0,R*(.9-k*1.5),0,.14)); return; }
  line1(oval(0,0,R*(.25+.85*e)),R*.16*o+.5,JADE.mid); if(k<.5)paint1('#ffffff',leaf(R*.16*(1-k),R*.5*(1-k))); }
function starterFlash(id,kick,big){ const z=(big?1.7:1)*kick; if(id==='day'){ for(const b of[-.7,0,.7])at(0,0,()=>paint1(b?DAWN.mid:DAWN.pale,poly(4,-4*z,(b?20:30)*z+4,0,4,4*z)),b); } else if(id==='facet')at(8,0,()=>paint1(GLASS.pale,lozenge(6*z,15*z))); else line1(oval(5,0,4+6*(1-kick),4+9*(1-kick)),3*kick+.4,JADE.mid); }

/* ---------- coming in ---------- */
function starterInBack(q,k){ const o=Math.min(1,k/.2,(1-k)/.45), e=eo(Math.min(1,k*2.6)), x=q.x, y=q.y;
  if(q.id==='rhea')at(x,y-28-46*e,()=>sunDisc(46*e,k*1.2,e),0,o,o);
  if(q.id==='oren'){ at(x,y-62,()=>alpha(.75,()=>pane(48,68)),0,o*e,1); }
  if(q.id==='tali'){ at(x,y-60,()=>alpha(.8,()=>{ shape(JADE.mid,leaf(30,68),3.4); paint1(JADE.pale,leaf(17,50)); }),0,o*e,1); } }
function starterInFront(q,k){ const x=q.x,y=q.y; if(q.id==='rhea'&&k<.6){ const e=eo(k/.6); for(const d of[-1,1])paint1(DAWN.mid,poly(x+d*20,y+3,x+d*(30+90*e),y,x+d*20,y-8*(1-e))); }
  if(q.id==='oren'&&k<.7){ const j=k/.7,e=eo(j); for(let i=0;i<4;i++){ const a=i*TAU/4+TAU/8; at(x+Math.cos(a)*(104-52*e),y-62+Math.sin(a)*(104-52*e),()=>pane(9,15,GLASS.pale,GLASS.blue,2.4),0,Math.min(1,(1-j)*3)); } } // four small panes snap into place
  if(q.id==='tali')for(const d of[0,.18]){ const j=ramp(k,d,d+.7); if(j>0&&j<1)at(x,y+2,()=>hoop(20+74*eo(j),5*(1-j)+.5,JADE.mid,.27)); } }

/* ---------- casting: the sign behind the hero ---------- */
function starterCast(c,o,e,big,t){ const p=g.p; if(c.id==='rhea')at(p.x,p.y-56,()=>sunDisc(36*e*big,turn(t*.8),e),0,o,o);
  if(c.id==='oren')for(let i=0;i<(c.kind==='ult'?6:4);i++){ const n=c.kind==='ult'?6:4,a=i*TAU/n+turn(t*1.2)+TAU/8; at(p.x+Math.cos(a)*62*e*big,p.y-52+Math.sin(a)*62*e*big,()=>pane(9,16,GLASS.pale,GLASS.blue,2.6),a+TAU/4,o,o); }
  if(c.id==='tali')at(p.x,p.y-50,()=>hoop(66*e*big,3,JADE.mid),0,o,o); }

/* ---------- skills: called by the rules when something happens ---------- */
function rayFx(x,y,a){ const M=muzzle(lookOf(g.w))-30,o=gunOut(a); vis().ray={t:0,x:x+Math.cos(a)*M+o[0],y:y+Math.sin(a)*M+o[1],a}; } // out of the barrel
function glassFx(x,y){ vis().glass={t:0,x,y}; }
function mendFx(i,small){ vis().mend={t:0,i,small}; if(!small){ sfx('chime',3); } }
// Sunstroke: one clean line that thins out, a half sun at the gun
function drawRay(t){ const q=vis().ray; if(!q)return; const k=q.t/RAYT, w=N.ray.w*(k<.12?k/.12:(1-(k-.12)/.88)**1.6), L=N.ray.l; at(q.x,q.y,()=>{ const bar=(z,c)=>paint1(c,poly(30,-w*z,L,-w*z*.7,L,w*z*.7,30,w*z)); bar(1.22,DAWN.ink); bar(1,DAWN.mid); bar(.62,DAWN.pale); bar(.3,'#ffffff');
    if(!still)for(let i=0;i<7;i++){ const x=60+((i*263+k*1500)%(L-100)); paint1(i%2?DAWN.pale:DAWN.mid,lozenge(16*(1-k),4*(1-k),x,(i%2?1:-1)*(w*1.3+10+k*26))); } at(34,0,()=>sunDisc(24*(1-k),0,1,10)); },q.a); }
function drawGlassIn(t){ const q=vis().glass; if(!q)return; const k=q.t/GLASST,e=eo(Math.min(1,k*1.8)); if(k<.6)for(let i=0;i<4;i++){ const a=i*TAU/4,d=130*(1-e)+20; at(q.x+Math.cos(a)*d,q.y+Math.sin(a)*d,()=>shape(i%2?GLASS.pale:GLASS.blue,poly(-22,0,14,-15,14,15),2.8),a); } else at(q.x,q.y,()=>paint1('#ffffff',star4(0,0,90*(1-k)*2.2,0,.12))); }
function drawMend(t){ const q=vis().mend,p=g.p; if(!q||p.ko>0)return; const k=q.t/MENDT, s=q.small?.7:1; for(const d of[0,.2]){ const j=ramp(k,d,d+.6); if(j>0&&j<1)at(p.x,p.y-46,()=>hoop((18+58*eo(j))*s,5*(1-j)+.5,d?JADE.pale:JADE.mid)); } if(q.i===g.a||!q.small)alpha((1-k)*2.4,()=>at(p.x,p.y-104-34*eo(k),()=>{ shape(JADE.mid,leaf(9*s,19*s),2.8); paint1(JADE.pale,leaf(4.6*s,11*s)); })); }

/* ---------- ultimates ---------- */
// High Noon: the ring shows exactly how far it reaches; the rays close in, then the disc opens
function drawNoon(t){ const q=g.noon; if(!q)return; const T=q.t,R=N.noon.r,A=N.noon.at; at(q.x,q.y,()=>{ if(T<A){ const k=T/A,e=eo(k); line1(oval(0,0,R),8,DAWN.ink); line1(oval(0,0,R),4,DAWN.mid); for(let i=0;i<12;i++)at(0,0,()=>shape(i%2?DAWN.pale:DAWN.mid,poly(R-6,-15*e,R-6-96*e,0,R-6,15*e),2.8),i*TAU/12+turn(k*.5)); at(0,0,()=>sunDisc(16+34*e,-turn(k),.6)); }
    else { const k=ramp(T,A,1.25),e=eo(Math.min(1,k*3)); if(k<.55)alpha(1-k*1.8,()=>paint1(DAWN.pale,oval(0,0,R*(.4+.6*e)))); line1(oval(0,0,R*(.8+.22*e)),16*(1-k)+.5,DAWN.mid); if(k<1)sunDisc(R*.46*e*(1-k*k),turn(.5+k*.6),1+e*.9*(1-k),16);
      // the sun stays over the enemy and burns once per second
      if(T>.95){ const end=A+.1+N.noon.ticks,o=Math.min(ramp(T,.95,1.35),(end-T)*4),z=q.beat||0; if(o>0)alpha(o,()=>{ line1(oval(0,0,R),2.4,DAWN.mid); at(0,-R*.82,()=>sunDisc(24+9*z,turn(t*.8),.7+z*.9,12)); if(z>0){ alpha(z*.32*o,()=>paint1(DAWN.mid,oval(0,0,R*(1-z*.25)))); line1(oval(0,0,R*(1-z*.6)),9*z+.5,DAWN.pale); } }); } } }); }
// Rose Window: it hangs in the sky while the team fires faster
function drawRose(t){ const f=g.rose; if(f<=0)return; const T=since('rose'), k=still?1:T<.7?.4*T/.7:Math.min(1,.4+.6*(T-.7)/.36), x=cam+vw*.56, y=190; alpha(Math.min(1,f*2)*(T<1.6?1:Math.max(.5,1-(T-1.6))),()=>at(x,y,()=>roseWindow(128,turn(t*.25),k))); }
function drawRoseFoot(t){ const p=g.p,f=g.rose; if(f<=0||p.ko>0)return; const o=Math.min(1,f*2,(since('rose'))*4); for(let i=0;i<6;i++){ const a=turn(t*3)+i*TAU/6; at(p.x+Math.cos(a)*50,p.y+4+Math.sin(a)*14,()=>shape(i%2?GLASS.blue:GLASS.mid,poly(0,-8,7,5,-7,5),2),0,o,o); } }
// Sanctuary: a leaf of light round whoever fights, with two calm rings
function drawHaven(t,front){ const p=g.p,f=g.haven; if(f<=0||p.ko>0)return; const T=since('haven'), k=still||T>1.3?1:.3*eo(Math.min(1,T*4))+.7*pop(ramp(T,.8,1.15)), o=Math.min(1,f*2)*(f<1&&!still&&Math.sin(t*22)>0?.6:1), y=p.y-62; if(!front)alpha(.34*o,()=>at(p.x,y,()=>paint1(JADE.mid,leaf(46,72)),0,k));
  else { alpha(o,()=>at(p.x,y,()=>{ line1(leaf(46,72),6,JADE.ink); line1(leaf(46,72),3,JADE.pale); },0,k)); for(const d of[0,.5]){ const q=still?.5:(t*.5+d)%1; alpha(o*(1-q),()=>at(p.x,p.y+3,()=>hoop((30+56*q)*k,3,JADE.mid,.27))); } if(T>.8&&T<1.35){ const j=(T-.8)/.55; at(p.x,p.y+4,()=>hoop(30+230*eo(j),8*(1-j)+.5,JADE.mid,.27)); for(let i=0;i<5;i++)alpha((1-j)*2,()=>at(p.x+(i-2)*24,p.y-130*eo(j)*(1-Math.abs(i-2)*.16),()=>paint1(i%2?JADE.pale:JADE.mid,leaf(3.4,17*(1-j*.6))))); }; } }
const RAYT=.42, GLASST=.4, MENDT=.8;
// Glass on its way: a long shard that turns round its own axis, or a small rose window. A straight trail shows the line it was thrown along
function drawGlassy(t){ for(const q of g.glassy){ const R=q.rose===1, z=R?1:q.rose?.8:1, L=Math.min(q.go,R?210:170); at(q.x,q.y,()=>{ for(const[w,c,o]of[[R?26:13,GLASS.blue,.35],[R?13:6,'#ffffff',.6]])alpha(o,()=>paint1(c,poly(-L,0,0,-w*z,0,w*z))); if(!still)for(let i=0;i<4;i++){ const k=(q.go/170+i/4)%1; alpha(1-k,()=>paint1(i%2?GLASS.mid:'#ffffff',lozenge(9*(1-k)+2,4*(1-k)+1,-L*k-10,(i%2?1:-1)*(8+16*k)*z))); }
      if(R)at(0,0,()=>roseWindow(46,q.go*.012,1)); else { const h=(.55+.45*Math.abs(Math.cos(q.go*.03)))*17*z; shape(GLASS.pale,poly(46*z,0,4*z,-h,-30*z,0,4*z,h),3.4); paint1(GLASS.mid,poly(46*z,0,4*z,h,-30*z,0)); paint1(GLASS.blue,poly(46*z,0,4*z,-h*.45,-30*z,0,4*z,0)); paint1('#ffffff',star4(30*z,-3,9*z,0,.2)); } },q.a); } }
function starterFront(t){ drawGlassy(t); drawRay(t); drawGlassIn(t); drawMend(t); drawHaven(t,1); drawNoon(t); }
