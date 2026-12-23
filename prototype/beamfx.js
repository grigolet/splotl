// The toolbox for energy: beams, wind-ups, marks on the ground, shock fronts, cracks, stones, dust and the big moments of a boss.
// Only drawing. The server does not load this file, so the rules may call eff() only behind "sim||".
// Almost everything here is worked out from the time, so there is nothing to keep: a spark is a number that runs round in a circle.
// Colours: i ink, d deep, m middle, l light. The core of every energy is white.
const FXP={ violet:{i:'#2a1150',d:'#7a26d8',m:'#b04cff',l:'#ecc8ff'}, red:{i:'#4a0a18',d:'#b12126',m:'#ff512a',l:'#ffd0b0'}, cyan:{i:'#0b3a4a',d:'#1ab0a8',m:'#35e0cf',l:'#d4fff8'}, pink:{i:'#42062d',d:'#c2085d',m:'#ff4fb8',l:'#ffc4e6'}, gold:{i:'#5a3a10',d:'#e79a2b',m:'#ffc12e',l:'#fff0b8'}, sea:{i:'#1f2647',d:'#2e59b0',m:'#1c97f4',l:'#dff4ff'}, amber:{i:'#4a1d10',d:'#b73025',m:'#ff8a1e',l:'#fff0b8'} };
const FXR=(()=>{ const r=seeded(77113),a=new Float32Array(512); for(let i=0;i<512;i++)a[i]=r(); return a; })(), fxr=i=>FXR[i&511]; // the same 512 random numbers for ever
const fxn=x=>{ const i=Math.floor(x),k=x-i,q=k*k*(3-2*k); return FXR[i&511]*(1-q)+FXR[i+1&511]*q; }; // soft noise, 0 to 1
const fxT=t=>still?0:t;
// Something short that looks after itself. fn(k 0..1, age in seconds). It lies behind the heroes, with the rings (drawRing).
const eff=(life,fn)=>{ if(sim)return; const L=g.rings; if(L.length>=34){ const i=L.findIndex(q=>q.fn); if(i<0)return; L.splice(i,1); } L.push({fn,x:0,y:0,r:0,life,max:life}); }; // at 40 the hits of the guns would stay away (fx in core.js), so the oldest makes room

/* ---------- small pictures, painted once ---------- */
const FXS={}, fxPic=(id,w,h,fn)=>{ let c=FXS[id]; if(!c){ c=FXS[id]=document.createElement('canvas'); c.width=w; c.height=h; fn(c.getContext('2d'),w,h); } return c; };
function fxGlow(c,x,y,rx,ry=rx,a=1){ if(a<=.02||rx<1)return; const s=fxPic('g'+c,128,128,k=>{ const l=k.createRadialGradient(64,64,0,64,64,64); [[0,1],[.25,.8],[.55,.34],[1,0]].forEach(([p,o])=>l.addColorStop(p,rgba(c,o))); k.fillStyle=l; k.fillRect(0,0,128,128); }); const o=G.globalAlpha; G.globalAlpha=o*Math.min(1,a); G.drawImage(s,x-rx,y-ry,rx*2,ry*2); G.globalAlpha=o; }
// A soft band along x, and the stream inside a beam: long flakes of light that repeat after 256
const fxBand=c=>fxPic('b'+c,2,64,k=>{ const l=k.createLinearGradient(0,0,0,64); [[0,0],[.22,.22],[.38,.6],[.62,.6],[.78,.22],[1,0]].forEach(([p,o])=>l.addColorStop(p,rgba(c,o))); k.fillStyle=l; k.fillRect(0,0,2,64); });
const fxFlow=(c,n)=>fxPic('f'+c+n,256,48,k=>{ k.fillStyle=c; for(let i=0;i<n;i++){ const x=fxr(i*3)*256,y=4+fxr(i*3+1)*40,l=16+fxr(i*3+2)*56,h=1+fxr(i*5)*2.4; for(const o of[0,-256]){ k.beginPath(); k.moveTo(x+o,y); k.lineTo(x+o+l*.7,y-h); k.lineTo(x+o+l,y); k.lineTo(x+o+l*.7,y+h); k.fill(); } } });
function fxStream(s,L,h,off){ const o=((off%256)+256)%256; for(let x=-o;x<L;x+=256){ const a=Math.max(0,x),b=Math.min(L,x+256); if(b>a)G.drawImage(s,a-x,0,b-a,48,a,-h,b-a,h*2); } }

/* ---------- the beam. Runs along +x from 0 to L; its hard edge is exactly w away from the middle ---------- */
// ign: 1 at the moment it lights up, then down to 0. k: strength 0..1, thinner while it dies
function fxBeam(L,w,C,t,{ign=0,k=1,hull=1}={}){ if(L<4||k<.03)return; const T=fxT(t),W1=w*k, N=Math.max(3,Math.ceil(L/34)), S=L/N;
  const o=G.globalAlpha; G.globalAlpha=o*.75; G.drawImage(fxBand(C.m),0,0,2,64,-6,-W1*2.3,L+12,W1*4.6); G.globalAlpha=o;
  const body=(z,wob,sp,c,q)=>paint1(c,()=>{ G.moveTo(0,-W1*z); for(let i=0;i<=N;i++)G.lineTo(i*S,-W1*z*(1-wob*fxn(i*1.7-T*sp+q))); for(let i=N;i>=0;i--)G.lineTo(i*S,W1*z*(1-wob*fxn(i*1.7-T*sp+q+90))); G.closePath(); });
  if(hull)paint1(INK,()=>G.rect(0,-W1-2.6,L,W1*2+5.2)); paint1(C.d,()=>G.rect(0,-W1,L,W1*2)); body(.88,.2,26,C.m,20); 
  if(W1>7){ G.globalAlpha=o*.9; fxStream(fxFlow(C.l,22),L,W1*.92,-T*1500); G.globalAlpha=o; }
  body(.66,.5,22,C.l,50); body(.5+.24*ign,.72*(1-ign),30,'#ffffff',130);
  if(W1>7){ fxStream(fxFlow(C.m,9),L,W1*.6,-T*1900); fxStream(fxFlow('#ffffff',13),L,W1*.98,-T*2300);
    // ripples that run outwards, and threads of lightning that jump along the edge
    for(let i=0,n=Math.ceil(L/210);i<n;i++){ const x=(i*210+T*820)%Math.max(210,n*210); if(x<L-8&&x>10)line1(()=>G.ellipse(x,0,W1*.34,W1*1.12,0,-1.35,1.35),2.6,C.l); }
    const j=T*20|0; for(let i=0,n=Math.ceil(L/150);i<n;i++)if(fxr(j*7+i*13)>.5){ const x=fxr(j+i*29)*L, d=fxr(j*3+i)>.5?1:-1, l=60+fxr(j+i*5)*90; line1(()=>{ G.moveTo(x,d*W1*.7); for(let q=1;q<=5;q++)G.lineTo(Math.min(L,x+l*q/5),d*W1*(q===5?.8:.95+.5*fxr(j+i*17+q))); },1.8,i%2?'#ffffff':C.l); } } }
// A star of light: where a beam comes out, or where it meets something
function fxFlare(x,y,r,C,t){ if(r<2)return; const T=fxT(t); fxGlow(C.m,x,y,r*1.7,r*1.7,.8); paint1(C.m,star4(x,y,r*(1.05+.12*Math.sin(T*43)),T*5,.3)); paint1('#ffffff',star4(x,y,r*(.72+.1*Math.sin(T*51)),-T*4,.34)); line1(()=>G.arc(x,y,r*.82,T*9,T*9+2.2),2.4,C.l); line1(()=>G.arc(x,y,r*.82,T*9+3.1,T*9+5.3),2.4,C.l); }
// Sparks that fly off a point in the direction a, spread s, and fall
function fxSparks(x,y,a,s,R,n,C,t,sp=2.6){ const T=fxT(t); for(let i=0;i<n;i++){ const f=T*sp+fxr(i*7),c=f|0,q=f-c,b=a+(fxr(i*11+c*3)-.5)*s,d=R*(.35+.65*fxr(i+c*5))*(1-(1-q)**2),X=x+Math.cos(b)*d,Y=y+Math.sin(b)*d+R*.55*q*q,z=(1-q); line1(()=>{G.moveTo(X,Y);G.lineTo(X-Math.cos(b)*R*.16*z,Y-Math.sin(b)*R*.16*z);},3*z+.6,i%3?C.l:C.m); } }
// The end of a beam: it is harmless now, thin, and breaks into flakes that drift off
function fxBeamEnd(L,w,C,k,seed=3){ const n=Math.max(2,Math.ceil(L/30)); if(k<.34)for(let i=0;i<n;i+=1)if(fxr(seed+i*3)>k*2.6-.1){ const x=i*L/n; paint1('#ffffff',()=>G.rect(x,-w*.1*(1-k*2.4)-1,L/n+1,w*.2*(1-k*2.4)+2)); }
  for(let i=0;i<n;i++){ const q=clamp((k-fxr(seed+i)*.35)/.65,0,1); if(q<=0||q>=1)continue; const x=(i+.5)*L/n+(fxr(i*3+seed)-.5)*40*q, y=(fxr(i*7+seed)-.5)*w*(1.1+2.6*q), l=(16+fxr(i*5)*18)*(1-q), h=w*.24*(1-q)+.6; paint1(i%3?C.m:C.l,()=>{G.moveTo(x-l,y);G.lineTo(x,y-h);G.lineTo(x+l,y);G.lineTo(x,y+h);G.closePath();}); } }

/* ---------- wind-ups ---------- */
// Everything flows into one point. u: how far the wind-up is. sq: how flat the cloud is
function fxGather(x,y,R,C,u,t,n=14,sq=1){ const T=fxT(t); fxGlow(C.m,x,y,R*(.25+.35*u),R*(.25+.35*u)*Math.max(.6,sq),.35+.5*u);
  for(let i=0;i<n;i++){ const f=T*(1.1+.9*u)+fxr(i*3),q=f%1,a=fxr(i*5+(f|0))*TAU,d=R*(1-q*q),X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d*sq,z=Math.min(1,q*4)*(1.2+2.6*u), L=(10+18*q)*(.6+.6*u); line1(()=>{G.moveTo(X,Y);G.lineTo(X+Math.cos(a)*L,Y+Math.sin(a)*L*sq);},z,i%3?C.m:'#ffffff'); }
  for(const o of[0,.5]){ const q=(T*1.5+o)%1; line1(()=>G.ellipse(x,y,R*.62*(1-q)+4,(R*.62*(1-q)+4)*Math.max(.45,sq),0,0,TAU),1+2.4*q,C.l); } }
// A stream of light that is sucked back along a height: here the shot will pass. x: where it goes, e: the far end
function fxDraught(x,e,y,h,C,u,t){ const L=Math.abs(e-x),d=Math.sign(e-x)||1,T=fxT(t),n=Math.min(26,4+L/46|0); if(L<30)return;
  for(let i=0;i<n;i++){ const f=T*(.5+.8*u)+fxr(i*9),q=f%1,k=(1-q)*L,l=(20+60*u)*(.5+fxr(i)),Y=y+(fxr(i*3+(f|0))-.5)*2*h; if(k>L*(.45+u))continue; line1(()=>{G.moveTo(x+d*k,Y);G.lineTo(x+d*Math.min(L,k+l),Y);},2.2+1.4*u,i%3?C.m:C.l); }
  if(u>.66){ const z=(u-.66)/.34,on=still||fxr((T*30|0)*3)>.25*(1-z); if(on){ line1(()=>{G.moveTo(x,y);G.lineTo(x+d*L*Math.min(1,z*2.2),y);},2.6+3.6*z,C.m); line1(()=>{G.moveTo(x,y);G.lineTo(x+d*L*Math.min(1,z*2.2),y);},1+1.4*z,'#ffffff'); } } }
// The ground shivers: small stones hop, light leaks out of the joints. From x towards e, reaching further the later it is
function fxTremble(x,e,C,u,t,amp=1){ const L=Math.abs(e-x),d=Math.sign(e-x)||1,T=fxT(t),R=L*Math.min(1,.2+u*1.15); if(L<10)return; const n=Math.ceil(R/24); fxGlow(C.m,x+d*R/2,FLOOR,R*.62,14+16*u,.3+.45*u);
  for(const[w,c]of[[8,C.i],[4.6,u>.86?'#ffffff':C.m]])line1(()=>{ for(let i=0;i<=n;i++){ const X=x+d*Math.min(R,i*24),Y=FLOOR+3+(i%2?2.4:-1); i&&fxr(i+(T*14|0)*(w>3?0:1))>.2?G.lineTo(X,Y):G.moveTo(X,Y); } },w,c);
  for(let i=0;i<n;i++){ const X=x+d*(i*24+fxr(i*3)*20); if(Math.abs(X-x)>R)continue; const near1=1-Math.abs(X-x)/L*.4, h=Math.abs(Math.sin(T*(12+fxr(i)*9)+i*2.4))*(5+20*u)*amp*near1*(.45+fxr(i*7)), s=3+(3+1.6*u)*fxr(i*5); at(X,FLOOR-s*.6-h,()=>{ paint1(INK,()=>G.rect(-s-1.6,-s-1.6,s*2+3.2,s*2+3.2)); paint1(i%4?'#c4ab71':C.m,()=>G.rect(-s,-s,s*2,s*2)); },T*4+i); } }
// Where something will come down: its shadow grows, a ring of hooks closes round it, dust trickles from above. w is half the width that will be hit
function fxTarget(x,w,C,u,t,top=-120,kind=0){ const T=fxT(t),e=eo(Math.min(1,u*4)),late=u>.86; for(let i=0;i<5;i++){ const X=x+(i-2)*w*.36+Math.sin(T*(16+i)+i*2)*3*u,z=w*.17*(.7+.3*Math.sin(T*3+i*2)); alpha((.07+.17*u)*e,()=>paint1(i%2?C.m:C.l,poly(X-z*.7,top,X+z*.7,top,X+z,FLOOR,X-z,FLOOR))); } // light that shakes in the air above it
  fxGlow(C.m,x,FLOOR,w*1.3,26+18*u,.45+.45*u); alpha(.35+.3*u,()=>paint1(INK,oval(x,FLOOR+3,w*(.3+.66*u),w*.1*(.4+.6*u))));
  // dust and light that falls inside the column, thicker the later it is
  for(let i=0,n=14+u*14|0;i<n;i++){ const f=T*(.7+u*.8)+fxr(i*3),q=f%1,X=x+(fxr(i*5+(f|0))-.5)*1.9*w,Y=top+(FLOOR-top)*q*q; line1(()=>{G.moveTo(X,Y);G.lineTo(X,Y-10-40*q*u);},2+2.4*fxr(i),i%3?i%2?'#8b6a4e':'#fff0d2':C.m); }
  for(const d of[-1,1]){ const X=x+d*w; for(const[z,c]of[[7,INK],[3.4,late?'#ffffff':C.m]])line1(()=>{G.moveTo(X-d*24,FLOOR+7);G.lineTo(X,FLOOR+2);G.lineTo(X,FLOOR-20-34*u*e);G.lineTo(X-d*9,FLOOR-30-34*u*e);},z,c); }
  const seg=(r,a,n,l,z,c)=>{ for(let i=0;i<n;i++)line1(()=>G.ellipse(x,FLOOR+2,r,r*.13,0,a+i*TAU/n,a+i*TAU/n+l),z,c); }; seg(w*e,T*1.6,4,1.05,7,INK); seg(w*e,T*1.6,4,1.05,3.6,C.m); const r=w*(1-u*.86); seg(r,-T*2.4,kind?3:2,kind?1.5:2.4,3,late?'#ffffff':C.l);
  for(let i=0;i<4;i++){ const a=T*1.6+i*TAU/4-.26; paint1(C.l,lozenge(6,4.5,x+Math.cos(a)*w*e,FLOOR+2+Math.sin(a)*w*e*.11)); } }
// Something is about to be pushed from x to e: its whole front presses the air ahead. h: how high it reaches
function fxShove(x,e,h,C,u,t){ const T=fxT(t),L=Math.abs(e-x),d=Math.sign(e-x)||1,late=u>.86; fxGlow(C.m,(x+e)/2,FLOOR,L*.62,16+12*u,.35+.4*u); alpha(.25+.25*u,()=>paint1(INK,oval((x+e)/2,FLOOR+3,L*.5,7)));
  for(let i=0;i<5;i++){ const q=(T*(.7+u)+i/5)%1,X=x+d*L*q*Math.min(1,.4+u*.8),z=Math.min(1,(1-q)*2.4,q*7),H=h*(.7+.26*q),w=(9+9*u)*z; for(const[o,c]of[[3,INK],[0,i%2?C.l:C.m]])paint1(c,()=>{G.moveTo(X-d*20,FLOOR-3+o);G.quadraticCurveTo(X+d*(18+w)+d*o,FLOOR-H*.5,X-d*20,FLOOR-H-o);G.quadraticCurveTo(X+d*18-d*w-d*o,FLOOR-H*.5,X-d*20,FLOOR-3+o);G.closePath();}); }
  for(let i=0,n=8+u*10|0;i<n;i++){ const f=T*(1.3+u)+fxr(i*3),q=f%1,X=x+d*L*q,Y=FLOOR-4-h*.9*fxr(i*5+(f|0)),l=14+34*u; line1(()=>{G.moveTo(X,Y);G.lineTo(X+d*l*(1-q),Y);},2.4*(1-q)+.6,i%3?'#dcc79a':C.l); }
  for(const[z,c]of[[8,INK],[4,late?'#ffffff':C.m]])line1(()=>{G.moveTo(e-d*26,FLOOR+6);G.lineTo(e,FLOOR+2);G.lineTo(e,FLOOR-18-30*u);G.lineTo(e-d*9,FLOOR-28-30*u);},z,c); }
// The last moment before a strike: one hard flash, the same for every enemy
const FLASHT=.15, aboutTo=b=>b.state==='tele'&&b.t<FLASHT;
function fxGlint(x,y,r,b,C){ if(!aboutTo(b))return; const k=1-b.t/FLASHT,z=Math.sin(Math.min(1,k*1.25)*Math.PI*.8+.4); fxGlow('#ffffff',x,y,r*1.1,r*1.1,z*.8); paint1(C.m,star4(x,y,r*1.5*z,k*.8,.13)); paint1('#ffffff',star4(x,y,r*1.2*z,k*.8,.17)); line1(oval(x,y,r*(.3+k*.9)),3*(1-k)+.8,'#ffffff'); }

/* ---------- ground, stones and dust ---------- */
// Cracks in the quay: they glow white, then in the colour of the boss, and go dark. heat 1..0
function fxCracks(x,R,heat,C,seed,o=1){ const c=heat>.72?'#ffffff':heat>.42?C.l:heat>.16?C.m:heat>.04?C.d:C.i, P=[]; for(let i=0;i<9;i++){ const d=i%2?1:-1,l=R*(.45+.6*fxr(seed+i)),down=i>5,L=[[x+d*fxr(seed+i*3)*R*(down?.7:.12),FLOOR+3]]; for(let j=1;j<=5;j++)L.push(down?[L[0][0]+(fxr(seed+i*7+j)-.5)*26,FLOOR+3+j*7]:[x+d*l*j/5,FLOOR+3+(fxr(seed+i*5+j)-.35)*13]); P.push(L); } const path=()=>{ for(const L of P)L.forEach((q,j)=>j?G.lineTo(...q):G.moveTo(...q)); }; alpha(o,()=>{ if(heat>.1)fxGlow(C.m,x,FLOOR+6,R*1.15,26,heat*.8); line1(path,6,INK); line1(path,1.4+2.6*heat,c); }); }
// Stones thrown up at a: seconds since. They fall back and lie still
function fxStones(x,y,n,v,a,seed,C,wide=1){ for(let i=0;i<n;i++){ const vx=(fxr(seed+i)-.5)*v*1.5*wide,vy=-v*(.35+.75*fxr(seed+i*3)),s=3+7*fxr(seed+i*5),land=-vy/700+Math.sqrt(vy*vy+1400*(FLOOR-y))/700*.5,A=a; let Y=y+vy*A+700*A*A,X=x+vx*A; if(Y>FLOOR-s*.6){ const T0=(-vy+Math.sqrt(vy*vy+2800*Math.max(0,FLOOR-s*.6-y)))/1400; X=x+vx*(T0+(A-T0)*.25*Math.exp(-(A-T0)*3)); Y=FLOOR-s*.6; } at(X,Y,()=>{ const p=z=>poly(-s-z,-s*.5-z,s*.4,-s-z,s+z,s*.3,-s*.2,s+z); paint1(INK,p(1.8)); paint1(i%4===3?C.m:i%2?'#c4ab71':'#8b6a4e',p(0)); },(Y<FLOOR-s?a*(6+i):i)); } }
// Dust in two flat tones that rolls away from x on both sides and dissolves. k 0..1
function fxDust(x,y,R,k,seed,n=7,both=1){ const e=eo(k); n*=2; const fade=Math.sin(Math.PI*Math.min(1,.3+k*.75)); for(const[c,z,q]of[['#a98a5f',0,0],['#e6d3a8',2.6,1]])paint1(c,()=>{ for(let i=0;i<n;i++){ const d=both?(i%2?1:-1):1,X=x+d*R*(.1+e*(.25+.95*fxr(seed+i))),r=Math.min(17,R*(.05+.1*fxr(seed+i*3)))*fade-z, Y=y-R*.05-R*.36*k*fxr(seed+i*7)-R*.1*fxr(seed+i*9)*e-q*1.6; if(r>.8){ G.moveTo(X+r,Y); G.arc(X,Y,r,0,TAU); } } }); }
// A shock front that rolls over the ground, drawn facing +x, origin on the floor. h: how high
function fxFront(t,age,C,h=50){ const T=fxT(t),x0=-Math.min(170,age*420); const w=(i,j)=>Math.sin(T*24+i*1.7+j)*h*.06;
  for(const[z,c]of[[6,INK],[2.8,C.m]])line1(()=>{ for(let i=0;i<=9;i++){ const X=x0*(i/9); i?G.lineTo(X,3+(i%2?4:-2)*(1-i/12)):G.moveTo(X,3); } },z,c); line1(()=>{ for(let i=0;i<=3;i++){ const X=x0*i/12; i?G.lineTo(X,3+(i%2?4:-2)):G.moveTo(X,3); } },2,'#ffffff');
  for(const[c,s]of[['#8b6a4e',1],['#dcc79a',.8]])paint1(c,()=>{ for(let i=0;i<7;i++){ const f=T*3+fxr(i*3),q=f%1,r=(4+h*.24*(1-q))*s*Math.min(1,q*5),X=-10-q*Math.min(110,-x0),Y=-r*.7-q*h*.35*fxr(i*7+(f|0)); G.moveTo(X+r,Y); G.arc(X,Y,r,0,TAU); } });
  const crest=(dx,z,p,c)=>paint1(c,()=>{ const H=h*z; G.moveTo(dx-34*z,p*.4); G.quadraticCurveTo(dx-20*z,-H*.35,dx-15*z,-H*.72+w(0,dx)); G.lineTo(dx-3*z,-H*.98+w(1,dx)-p); G.quadraticCurveTo(dx+15*z+p,-H*1.02+w(2,dx)-p,dx+25*z+p,-H*.7+w(3,dx)); G.quadraticCurveTo(dx+9*z+p*.6,-H*.72,dx+11*z+p*.6,-H*.42); G.lineTo(dx+22*z+p,p*.4); G.closePath(); });
  crest(-24,.68,3,INK); crest(-24,.68,0,C.d); crest(-24,.44,0,C.m); crest(2,1,3.4,INK); crest(2,1,0,C.m); crest(0,.8,0,C.l); crest(-1,.52,0,'#ffffff');
  for(let i=0;i<5;i++){ const f=T*3.4+fxr(i*5),q=f%1,X=20+q*26*(fxr(i+(f|0))*1.6-.5),Y=-4-Math.sin(q*3.1)*h*(.5+.8*fxr(i*3+(f|0))),s=2+3*fxr(i*7); at(X,Y,()=>{ paint1(INK,()=>G.rect(-s-1.4,-s-1.4,s*2+2.8,s*2+2.8)); paint1(i%2?'#c4ab71':C.l,()=>G.rect(-s,-s,s*2,s*2)); },f*6); } }

/* ---------- big moments ---------- */
const fxAll=(c,a)=>alpha(a,()=>paint1(c,()=>G.rect(cam-40,-SKY-60,vw+80,lowest+SKY+260))); // the whole picture, behind the heroes
// Something heavy hits the ground at x: flash, a flat ring, dust, stones and cracks that cool down
function fxImpact(x,R,C,cool=2.2){ if(sim)return; const s=Math.random()*400|0; eff(cool,(k,a)=>fxCracks(x,R,1-Math.min(1,a/(cool*.8)),C,s,Math.min(1,(1-k)*4)));
  eff(.75,(k,a)=>{ const f=Math.min(1,a/.42),e=eo(f); if(a<.09){ fxGlow('#ffffff',x,FLOOR-20,R*1.6,R*.9,1); paint1('#ffffff',star4(x,FLOOR-14,R*1.35*(1-a*4),0,.2)); } if(f<1)for(const[w,c]of[[15,INK],[9,C.m],[4,'#ffffff']])line1(()=>G.ellipse(x,FLOOR+1,R*(.35+1.5*e),R*(.05+.17*e),0,0,TAU),w*(1-f)**.8+.4,c); if(f<.8){ const h=R*1.5*Math.sin(Math.PI*Math.min(1,f*1.3+.15)); for(let i=0;i<7;i++){ const X=x+(i-3)*R*.27*(1+.5*e),z=(9+fxr(s+i)*8)*(1-f*1.25),H=h*(.55+.6*fxr(s+i*3))*(1-Math.abs(i-3)*.15); if(z>0){ paint1(i%2?C.m:C.l,poly(X-z,FLOOR,X+(i-3)*8,FLOOR-H,X+z,FLOOR)); } } } fxDust(x,FLOOR,R*1.5,k,s,9); fxStones(x,FLOOR-4,9,460+R*1.6,a,s,C); }); }
// A boss changes: darkness for a breath, then its new light breaks out of every seam
function fxPhase(b,C){ if(sim)return; const s=Math.random()*300|0, dy=BOSS[b.id].mid||0; eff(1.15,(k,a)=>{ const x=b.x,y=b.y+dy; if(b.gone)return; if(a<.2)fxAll('#12061f',.62*Math.min(1,a/.05)); else fxAll(C.d,.38*Math.max(0,1-(a-.2)/.75)); if(a<.22){ const z=a/.22; fxGather(x,y,260,C,z,a+3,18); line1(oval(x,y,250*(1-z)+8),5,'#ffffff'); return; }
    const q=(a-.2)/.95,e=eo(q); for(const[o,w]of[[0,1],[.12,.6]]){ const j=clamp((q-o)/.75,0,1); if(j>0&&j<1)for(const[z,c]of[[20,INK],[13,C.m],[5,'#ffffff']])line1(oval(x,y,40+620*eo(j)*w),z*(1-j)+.3,c); }
    if(q<.6)for(let i=0;i<14;i++){ const an=i*TAU/14+fxr(s+i)*.3,l=(180+260*fxr(s+i*3))*Math.min(1,q*7),z=15*(1-q/.6); paint1(i%2?C.m:'#ffffff',poly(x+Math.cos(an+.1)*50,y+Math.sin(an+.1)*50,x+Math.cos(an)*l,y+Math.sin(an)*l,x+Math.cos(an-.1)*50,y+Math.sin(an-.1)*50)); if(i%3===0)zigzag(x+Math.cos(an)*40,y+Math.sin(an)*40,x+Math.cos(an+.2)*l*1.15,y+Math.sin(an+.2)*l*1.15,26,C.m,z*.2+.6,(a*24|0)*9+i); }
    if(q<.3)fxFlare(x,y,190*(1-q*3),C,a); for(let i=0;i<22;i++){ const an=fxr(s+i*5)*TAU,d=60+440*e*(.4+.6*fxr(s+i)); paint1(i%3?C.m:C.l,gem(x+Math.cos(an)*d,y+Math.sin(an)*d*.8-60*q,7*(1-q)+.4,an+a*4)); } }); }
// Afterwards it keeps burning: embers and small bolts rise off its body
function fxRage(x,y,w,h,C,t){ const T=fxT(t); for(let i=0;i<9;i++){ const f=T*.9+fxr(i*3),q=f%1,X=x+(fxr(i*5+(f|0))-.5)*2*w+Math.sin(T*5+i)*6,Y=y+h*(.6-1.7*q),z=(1-q)*5+1; paint1(i%3?C.m:C.l,gem(X,Y,z*.8,1.57)); } const j=T*9|0; if(fxr(j)>.55){ const a=fxr(j*3)*TAU; zigzag(x+Math.cos(a)*w*.7,y+Math.sin(a)*h*.6,x+Math.cos(a+.5)*w*1.15,y+Math.sin(a+.5)*h,14,C.m,1.5,j); } }
// It falls: light breaks out of the body, faster and faster, until a: seconds reaches T1. Then the blast
function fxDying(x,y,R,C,a,T1){ if(a<T1){ const u=a/T1,n=2+u*9|0; for(let i=0;i<n;i++){ const an=fxr(i*7)*TAU+a*(i%2?.5:-.4),l=R*(.9+1.5*u*fxr(i*3+3)),w=.07+.09*u,m=l*.42; for(const[z,c]of[[1,i%2?C.d:C.m],[.5,'#ffffff']])paint1(c,poly(x,y,x+Math.cos(an-w*z)*m,y+Math.sin(an-w*z)*m,x+Math.cos(an)*l*(.6+.4*z),y+Math.sin(an)*l*(.6+.4*z),x+Math.cos(an+w*z)*m,y+Math.sin(an+w*z)*m)); } fxFlare(x,y,R*(.2+.35*u),C,a); for(let i=0;i<3;i++)if(fxr((a*16|0)+i*40)>.4-u*.3){ const an=fxr((a*16|0)*3+i*9)*TAU,d=R*.8*fxr((a*16|0)+i*3),X=x+Math.cos(an)*d,Y=y+Math.sin(an)*d; paint1(C.m,star4(X,Y,34,i,.3)); paint1('#ffffff',star4(X,Y,22,i,.34)); } return; }
  const q=(a-T1)/.9; if(q>=1)return; const e=eo(q); if(q<.14)alpha(.75*(1-q/.14),()=>paint1('#ffffff',()=>G.rect(-3000,-1500,6000,3000))); if(q<.45)fxGlow(C.m,x,y,R*(1+2.2*e),R*(1+2.2*e),1-q*2.2); for(const[o,w]of[[0,1],[.14,.62]]){ const j=clamp((q-o)/.8,0,1); if(j>0&&j<1)for(const[z,c]of[[24,INK],[15,C.m],[6,'#ffffff']])line1(oval(x,y,30+R*3.6*eo(j)*w),z*(1-j)+.3,c); } if(q<.3)paint1('#ffffff',star4(x,y,R*2.4*(1-q*3),.3,.2));
  for(let i=0;i<34;i++){ const an=fxr(i*5)*TAU,d=R*(.3+2.5*e*(.3+.7*fxr(i))); paint1(i%4===0?'#ffffff':i%2?C.m:C.l,gem(x+Math.cos(an)*d,y+Math.sin(an)*d*.8-130*q*q*fxr(i*3),(9*(1-q)+.5)*(.5+fxr(i*9)),an+a*5)); } }
