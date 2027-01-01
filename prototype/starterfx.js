// Everything the eye sees of the three starters: their shots, entrances, skills and ultimates. Rules are in weapons.js and skills.js.
// Rhea: a sun disc with rays. Oren: diamonds and a rose window of triangles. Tali: rings and a leaf.
const DAWN={ink:'#5a3a10',deep:'#e79a2b',mid:'#ffc12e',pale:'#fff0b8'}, GLASS={ink:'#3a1f4d',deep:'#8a4f96',mid:'#c9a0e8',pale:'#dff4ff',blue:'#7cc8f2'}, JADE={ink:'#17463a',deep:'#2f9e78',mid:'#7fe0b0',pale:'#eafff2'};
Object.assign(RAMP,{day:['#ffffff','#fff0b8','#ffc12e','#e79a2b','#8a5a10'],facet:['#ffffff','#dff4ff','#7cc8f2','#a878d8','#5a2f70'],reed:['#ffffff','#eafff2','#7fe0b0','#2f9e78','#17463a'],cinder:['#ffffff','#ffe9a0','#ff9a2c','#d8541c','#4a1408'],loom:['#ffffff','#e4ecff','#9fc0ff','#4a6fd8','#1c2548'],smoke:['#ffffff','#ffe2b8','#ff9a3c','#b8542c','#3a1a24'],gale:['#ffffff','#d8fffa','#6ff0e0','#1fa8a0','#0c4a4a']});

/* ---------- the shapes ---------- */
// The corona turns around a stationary hot centre.
function sunDisc(r,a=0,open=1,n=12){
  if(r<1)return;
  const disc=!HUE&&FXS.sun||fxPic('sun',128,128,k=>{
    const d=k.createRadialGradient(57,55,7,64,64,64);
    for(const [p,c] of [[0,'#ffffff'],[.46,'#fff5b0'],[.62,'#ffc12e'],[.69,'#e57524'],[.76,'#ffc12e9c'],[1,'#ffc12e00']])d.addColorStop(p,c);
    k.fillStyle=d; k.fillRect(0,0,128,128);
  });
  fxGlow(DAWN.mid,0,0,r*2.35,r*2.35,.72);
  for(let i=0;i<n;i++){
    const b=a+i*TAU/n,x=Math.cos(b),y=Math.sin(b),l=r*(1.12+(i%2?.34:.78)*open);
    fxDash(x*r*.89,y*r*.89,x*l,y*l,r*.29,DAWN.deep);
    fxDash(x*r*.9,y*r*.9,x*l-y*r*.07,y*l+x*r*.07,r*.16,DAWN.pale);
  }
  G.drawImage(disc,-1.45*r,-1.45*r,2.9*r,2.9*r);
  fxArc(0,0,r,r,a,1.9,r*.095,'#fffcea');
}
const lozenge=(w,h,x=0,y=0)=>poly(x,y-h,x+w,y,x,y+h,x-w,y);
// One pane of glass: a diamond in two tones
function pane(w,h,c=GLASS.mid,d=GLASS.deep,lw=3){
  shape(c,lozenge(w,h),lw*.66); paint1(d,poly(0,-h*.86,w*.84,0,0,h*.86));
  paint1('#ffffff',poly(-w*.8,0,0,-h*.91,0,-h*.31));
}
const leaf=(w,h)=>()=>{G.moveTo(0,-h);G.quadraticCurveTo(w*2,0,0,h);G.quadraticCurveTo(-w*2,0,0,-h);G.closePath();};
const hoop=(r,w,c,sq=1)=>fxWave(0,0,r,r*sq,c,r*.014,w);
// Rose Window. Light from above catches one edge of each cut pane.
function roseWindow(R,a,k){
  const facet=(c,x0,y0,x1,y1,x2,y2)=>{
    G.beginPath(); G.moveTo(x0,y0); G.lineTo(x1,y1); G.lineTo(x2,y2); G.closePath(); G.fillStyle=c; G.fill();
  };
  const ring=(n,r0,r1,w,c,d,from,phase)=>{
    const e=eo(ramp(k,from,from+.5)); if(e<=0)return;
    G.save(); G.rotate(phase); G.scale(e,e);
    for(let i=0;i<n;i++){
      const m=(r0+r1)*.5;
      facet(GLASS.ink,r0,-w,r1,0,r0,w);
      facet(i%2?c:d,r0,-w*.82,r1*.96,0,r0,w*.82);
      facet('#ffffff8c',r0,-w*.82,r1*.96,0,m,0);
      facet('#3118576b',r0,w*.82,m,0,r1*.96,0);
      G.rotate(TAU/n);
    }
    G.restore();
  };
  fxGlow('#572d91',0,0,R*1.35,R*1.35,.7*k);
  ring(12,R*.66,R,R*.165,GLASS.deep,'#d7689e',.4,a);
  ring(12,R*.62,R*.36,R*.15,GLASS.pale,GLASS.blue,.2,a);
  ring(6,R*.1,R*.33,R*.12,DAWN.pale,GLASS.mid,0,-a*2);
  const e=eo(ramp(k,.5,1));
  if(e>0){
    fxWave(0,0,R*1.04*e,R*1.04*e,GLASS.blue,a,5*e);
    fxGlow('#d4edff',0,0,R*.47,R*.47,.65*e);
    paint1('#ffffff',star4(0,0,R*.2*e,a,.3));
  }
}

/* ---------- shots ---------- */
function starterShot(id,ch,t){
  if(id==='day'){ if(!ch){ paint1(DAWN.ink,poly(24,0,4,-5.4,-30,0,4,5.4)); paint1(DAWN.mid,poly(22,0,4,-3.8,-26,0,4,3.8)); paint1('#ffffff',poly(20,0,6,-1.8,-8,0,6,1.8)); return; } glow('day',0,0,40,40,.7); sunDisc(14,t*5,1,8); return; }
  if(id==='facet'){ paint1(GLASS.ink,poly(26,0,2,-10,-20,0,2,10)); paint1(GLASS.pale,poly(23,0,2,-7.6,-16.5,0)); paint1(GLASS.blue,poly(23,0,2,7.6,-16.5,0)); paint1('#ffffff',poly(16,-1,3,-4.6,-3,-1)); return; }
  const q=(t*3)%1; hoop(7+q*6,3,JADE.mid); paint1('#ffffff',oval(0,0,2.8)); } // reed: a ring that keeps opening
function starterTrail(s){ const id=s.w.id; if(id==='reed')return; G.globalAlpha=.7; ribbon(s.tr,s.ch?9:id==='day'?3.4:3,id==='day'?DAWN.mid:GLASS.blue); G.globalAlpha=1; }
function starterHit(id,kind,R,k,a){ const e=eo(k), o=1-k;
  if(id==='day'){ for(let i=0,n=kind==='big'?10:5;i<n;i++)at(0,0,()=>paint1(i%2?DAWN.pale:DAWN.mid,poly(R*(.2+.5*e),-R*.12*o,R*(.4+.75*e),0,R*(.2+.5*e),R*.12*o)),a+i*TAU/n); if(k<.4)paint1('#ffffff',oval(0,0,R*(.42-k))); if(kind==='big')fxWave(0,0,R*(.3+.8*e),R*(.3+.8*e),DAWN.mid,a,R*.09*o+.5); return; }
  if(id==='facet'){ for(let i=0;i<4;i++){ const b=a+i*TAU/4,d=R*(.15+e*.8); at(Math.cos(b)*d,Math.sin(b)*d,()=>paint1(i%2?GLASS.pale:GLASS.blue,poly(R*.3*o,0,-R*.16*o,-R*.17*o,-R*.16*o,R*.17*o)),b+k*3); } if(k<.55)paint1('#ffffff',star4(0,0,R*(.9-k*1.5),0,.14)); return; }
  fxWave(0,0,R*(.25+.85*e),R*(.25+.85*e),JADE.mid,a,R*.16*o+.5); if(k<.5)paint1('#ffffff',leaf(R*.16*(1-k),R*.5*(1-k))); }
function starterFlash(id,kick,big){ const z=(big?1.7:1)*kick; if(id==='day'){ for(const b of[-.7,0,.7])at(0,0,()=>paint1(b?DAWN.mid:DAWN.pale,poly(4,-4*z,(b?20:30)*z+4,0,4,4*z)),b); } else if(id==='facet')at(8,0,()=>paint1(GLASS.pale,lozenge(6*z,15*z))); else fxArc(5,0,4+6*(1-kick),4+9*(1-kick),-1.4,2.8,4*kick+.4,JADE.mid); }

/* ---------- coming in ---------- */
function starterInBack(q,k){ const o=Math.min(1,k/.2,(1-k)/.45), e=eo(Math.min(1,k*2.6)), x=q.x, y=q.y;
  if(q.id==='rhea')at(x,y-28-46*e,()=>sunDisc(46*e,k*1.2,e),0,o,o);
  if(q.id==='oren')at(x,y+4,()=>alpha(.8,()=>stained(44,132)),0,Math.max(.02,o*e),1);
  if(q.id==='vesna'){ fxGlow('#8fd2ec',x,y-60,96*e,96*e,.6*o); for(const d of[-1,1])for(let i=0;i<5;i++){ const a=-Math.PI/2+d*(.35+i*.33)*e; at(x+Math.cos(a)*(44+46*e),y-66+Math.sin(a)*(44+46*e),()=>{ shape(i%2?'#cfeefa':'#ffffff',leaf(9,30-i*2),2.6); },a+Math.PI/2,o,o); } }
  if(q.id==='nyra')at(x,y-70,()=>{ paint1('#1c2150',oval(0,0,66*e)); line1(()=>G.arc(0,0,66*e,0,TAU),3*o,'#dfe8ff'); paint1('#eef3ff',()=>{ G.arc(0,0,50*e,-1.9,1.9); G.arc(-20*e,0,46*e,1.6,-1.6,true); }); },0,o,o);
  if(q.id==='casimir'){ fxGlow('#ff7a22',x,y-60,90*e,90*e,.6*o); for(let i=0;i<9;i++){ const a=i*TAU/9+k*5,r=(1-e)*150+48; at(x+Math.cos(a)*r,y-58+Math.sin(a)*r*.8,()=>paper(11,k,i*3),a+k*6,o,o); } }
  if(q.id==='aurel'){ fxGlow('#4aa8ff',x,y-60,96*e,96*e,.6*o); for(const d of[-1,0,1]){ const n=6,z=fxr(d+7+(k*22|0)); line1(()=>{ G.moveTo(x+d*70,y-230); for(let i=1;i<=n;i++)G.lineTo(x+d*70*(1-i/n)+(fxr(i+z*50)-.5)*(i<n?34:0),y-230+230*i/n); },(9-3*Math.abs(d))*o+.5,d?'#2f8fff':'#dff0ff'); } }
  if(q.id==='tali'){ at(x,y-60,()=>alpha(.8,()=>{ shape(JADE.mid,leaf(30,68),3.4); paint1(JADE.pale,leaf(17,50)); }),0,o*e,1); } }
function starterInFront(q,k){ const x=q.x,y=q.y; if(q.id==='rhea'&&k<.6){ const e=eo(k/.6); for(const d of[-1,1])paint1(DAWN.mid,poly(x+d*20,y+3,x+d*(30+90*e),y,x+d*20,y-8*(1-e))); }
  if((q.id==='vesna'||q.id==='nyra')&&k<.6){ const e=eo(k/.6); fxWave(x,y+2,28+90*e,8+15*e,q.id==='vesna'?'#a8dcf4':'#dfe8ff',k,6*(1-e)+.5); }
  if(q.id==='casimir'&&k<.6){ const e=eo(k/.6); fxWave(x,y+2,30+90*e,8+16*e,'#ff9a2c',k,7*(1-e)+.5); }
  if(q.id==='aurel'&&k<.75){ const e=eo(k/.75); fxWave(x,y+2,24+110*e,7+19*e,'#8fd2ff',k*3,7*(1-e)+.5); for(let i=0;i<3;i++)at(x+(i-1)*50,y-90-60*e,()=>alpha(1-e,()=>note1(i===1)),(i-1)*.2); }
  if(q.id==='oren'&&k<.7){ const j=k/.7,e=eo(j); for(let i=0;i<4;i++){ const a=i*TAU/4+TAU/8; at(x+Math.cos(a)*(104-52*e),y-62+Math.sin(a)*(104-52*e),()=>pane(9,15,'#ffc8f4',i%2?'#ffb02e':'#b04cff',2.4),0,Math.min(1,(1-j)*3)); } } // four small panes snap into place
  if(q.id==='tali')for(const d of[0,.18]){ const j=ramp(k,d,d+.7); if(j>0&&j<1)at(x,y+2,()=>hoop(20+74*eo(j),5*(1-j)+.5,JADE.mid,.27)); } }

/* ---------- casting: the sign behind the hero ---------- */
function starterCast(c,o,e,big,t){ const p=g.p; if(c.id==='rhea')at(p.x,p.y-56,()=>sunDisc(36*e*big,turn(t*.8),e),0,o,o);
  if(c.id==='oren')for(let i=0;i<(c.kind==='ult'?6:4);i++){ const n=c.kind==='ult'?6:4,a=i*TAU/n+turn(t*1.2)+TAU/8; at(p.x+Math.cos(a)*62*e*big,p.y-52+Math.sin(a)*62*e*big,()=>pane(9,16,'#ffc8f4',i%2?'#ffb02e':'#b04cff',2.6),a+TAU/4,o,o); }
  if(c.id==='vesna'){ fxPool(p.x,p.y+3,70*e*big,'#8fd2ec',o); for(const d of[-1,1])for(let i=0;i<4;i++){ const a=-Math.PI/2+d*(.4+i*.36+.05*Math.sin(c.t*18)); at(p.x+Math.cos(a)*66*e*big,p.y-56+Math.sin(a)*66*e*big,()=>shape(i%2?'#cfeefa':'#ffffff',leaf(7*big,24*big),2.4),a+Math.PI/2,o,o); } }
  if(c.id==='casimir'){ fxPool(p.x,p.y+3,70*e*big,'#ff7a22',o); if(c.kind==='ult')for(let i=0;i<6;i++){ const a=i*TAU/6+turn(c.t*4),r=64*e*big; at(p.x+Math.cos(a)*r,p.y-54+Math.sin(a)*r*.8,()=>paper(9*big,c.t,i*3),a,o,o); } }
  if(c.id==='aurel'){ fxPool(p.x,p.y+3,74*e*big,'#4aa8ff',o); for(let i=0;i<5;i++){ const y=p.y-34-i*9*big; line1(()=>{ for(let j=0;j<=12;j++){ const u=j/12*TAU+turn(c.t*3),X=p.x+Math.cos(u)*72*e*big,Y=y+Math.sin(u)*18*big; j?G.lineTo(X,Y):G.moveTo(X,Y); } },2*o+.2,i%2?'#8fd2ff':'#2f8fff'); } for(let i=0;i<3;i++){ const u=i*TAU/3+turn(c.t*3); at(p.x+Math.cos(u)*72*e*big,p.y-52+Math.sin(u)*18*big,()=>note1(i===1),Math.sin(u)*.3,o*.8,o*.8); } }
  if(c.id==='tali')at(p.x,p.y-50,()=>hoop(66*e*big,3,JADE.mid),0,o,o); }

/* ---------- skills: called by the rules when something happens ---------- */
function rayFx(x,y,a){ const M=muzzle(lookOf(g.w))-30,o=gunOut(a); vis().ray={t:0,x:x+Math.cos(a)*M+o[0],y:y+Math.sin(a)*M+o[1],a}; } // out of the barrel
function glassFx(x,y){ vis().glass={t:0,x,y}; }
function mendFx(i,small){ vis().mend={t:0,i,small}; if(!small){ sfx('chime',3); } }
// Sunstroke: a hot white centre, light shedding from the edges.
function drawRay(t){ const q=vis().ray; if(!q)return; const k=q.t/RAYT, w=N.ray.w*(k<.12?k/.12:(1-(k-.12)/.88)**1.6), L=N.ray.l; at(q.x,q.y,()=>{
    at(30,0,()=>fxRay(L-30,w,DAWN.mid,DAWN.pale,t));
    fxGlow(DAWN.mid,34,0,w*3.5,w*2.7,.8);
    if(!still)for(let i=0;i<7;i++){ const x=60+((i*263+k*1500)%(L-100)); paint1(i%2?DAWN.pale:DAWN.mid,lozenge(16*(1-k),4*(1-k),x,(i%2?1:-1)*(w*1.3+10+k*26))); } at(34,0,()=>sunDisc(24*(1-k),0,1,10)); },q.a); }
function drawGlassIn(t){
  const q=vis().glass; if(!q)return;
  const k=q.t/GLASST,e=eo(Math.min(1,k*1.8));
  fxGlow(GLASS.blue,q.x,q.y,100,100,.8*(1-k));
  if(k<.6)for(let i=0;i<4;i++){
    const a=i*TAU/4,d=130*(1-e)+20;
    at(q.x+Math.cos(a)*d,q.y+Math.sin(a)*d,()=>pane(11,24,GLASS.pale,i%2?GLASS.mid:GLASS.blue,1.6),a+Math.PI/2);
  } else paint1('#ffffff',star4(q.x,q.y,90*(1-k)*2.2,0,.12));
}
function drawMend(t){
  const q=vis().mend,p=g.p; if(!q||p.ko>0)return;
  const k=q.t/MENDT,s=q.small?.7:1;
  for(let i=0;i<2;i++){
    const j=ramp(k,i*.2,i*.2+.6); if(j<=0||j>=1)continue;
    const r=(18+58*eo(j))*s;
    alpha(1-j*j,()=>fxWave(p.x,p.y-46,r,r*.95,i?JADE.pale:JADE.mid,turn(2*j)+i,6-4*j));
  }
  if(q.i===g.a||!q.small)alpha((1-k)*2.4,()=>at(p.x-p.face*49,p.y-78-35*eo(k),()=>{
    fxGlow(JADE.mid,0,0,26,34,.72); shape(JADE.mid,leaf(9*s,19*s),2);
    paint1(JADE.pale,leaf(4.6*s,11*s)); fxDash(0,10,0,-16,2.4,'#ffffff');
  },-.3,s));
}

/* ---------- ultimates ---------- */
// High Noon: the ring shows exactly how far it reaches; the rays close in, then the disc opens
function drawNoon(t){
  const q=g.noon; if(!q)return;
  const T=q.t,R=N.noon.r,A=N.noon.at;
  at(q.x,q.y,()=>{
    if(T<A){
      const k=T/A,e=eo(k);
      fxRim(0,0,R,R,DAWN.mid,.88);
      line1(oval(0,0,R),3,DAWN.ink);
      for(let i=0;i<12;i++){
        const a=i*TAU/12+turn(k*.5),x=Math.cos(a),y=Math.sin(a),l=R-6-(i%2?61:96)*e;
        fxArc(0,0,R,R,a-.24,.51,5,DAWN.pale);
        fxDash(x*(R-4),y*(R-4),x*l,y*l,21*e,DAWN.deep);
        fxDash(x*(R-4),y*(R-4),x*l-y*6*e,y*l+x*6*e,13*e,i%2?DAWN.pale:DAWN.mid);
      }
      sunDisc(16+34*e,-turn(k),.6);
      return;
    }
    const k=ramp(T,A,1.25),e=eo(Math.min(1,k*3));
    if(k<.55)fxGlow(DAWN.pale,0,0,R*(.6+.7*e),R*(.6+.7*e),1-k*1.8);
    if(k<1){
      fxWave(0,0,R*(.8+.22*e),R*(.8+.22*e),DAWN.mid,turn(k),15*(1-k));
      sunDisc(R*.46*e*(1-k*k),turn(.5+k*.6),1+e*.9*(1-k),16);
    }
    if(T>.95){
      const end=A+.1+N.noon.ticks,o=Math.min(ramp(T,.95,1.35),(end-T)*4),z=q.beat||0;
      if(o>0)alpha(o,()=>{
        fxRim(0,0,R,R,DAWN.mid,.54); line1(oval(0,0,R),2.4,DAWN.mid);
        at(0,-R*.82,()=>sunDisc(24+9*z,turn(t*.8),.7+z*.9,12));
        if(z>0)alpha(z,()=>fxWave(0,0,R*(1-z*.6),R*(1-z*.6),DAWN.pale,turn(t),8*z+.5));
      });
    }
  });
}
// Sanctuary rises like water around a leaf. A smaller pair of curling
// leaves near the feet shows a remaining Mend barrier without a second shell.
function drawHaven(t,front){
  const p=g.p,f=g.haven,m=me(),x=p.x,y=p.y-61;
  if(p.ko>0)return;
  if(f<=0){
    if(front&&m.guard>0)alpha(Math.min(1,m.guardT*2),()=>{
      fxPool(x,p.y+2,46,JADE.mid);
      for(let d=-1;d<=1;d+=2){
        const X=x+d*40,Y=p.y-24+3*Math.sin(turn(t*3));
        fxGlow(JADE.mid,X,Y,19,32,.58);
        fxArc(x,p.y-52,48,55,d>0?.05:1.75,1.32,6,JADE.deep);
        fxArc(x,p.y-52,48,55,d>0?.15:1.86,1.13,3,JADE.pale);
        at(X,Y,()=>{ paint1(JADE.deep,leaf(6,12)); paint1(JADE.pale,leaf(3,10)); },d*.5);
      }
    });
    return;
  }
  const T=since('haven'), k=still||T>1.3?1:.3*eo(Math.min(1,T*4))+.7*pop(ramp(T,.8,1.15)),
    o=Math.min(1,f*2)*(f<1&&!still?.8+.2*Math.cos(t*22):1);
  if(!front){
    fxGlow(JADE.ink,x,y,76*k,93*k,.54*o); fxRim(x,y,49*k,65*k,JADE.mid,o*.76);
    fxPool(x,p.y+3,61*k,JADE.mid,o);
    const q=still?.45:t*.52%1;
    alpha(o*Math.sin(q*Math.PI)*.74,()=>fxWave(x,p.y+4,(42+38*q)*k,8+5*q,JADE.mid,q,3));
  }else{
    alpha(o,()=>fxShellLight(x,y,k,t,false));
    if(T>.8&&T<1.35){
      const j=(T-.8)/.55;
      fxWave(x,p.y+4,30+230*eo(j),8+43*eo(j),JADE.mid,j,8*(1-j));
      for(let i=0;i<5;i++)alpha((1-j)*2,()=>at(x+(i-2)*24,p.y-130*eo(j)*(1-Math.abs(i-2)*.16),()=>paint1(i%2?JADE.pale:JADE.mid,leaf(3.4,17*(1-j*.6)))));
    }
  }
}
const RAYT=.42, GLASST=.4, MENDT=.8;
function starterFront(t){ drawRay(t); drawGlassIn(t); drawMend(t); drawHaven(t,1); drawNoon(t); }
