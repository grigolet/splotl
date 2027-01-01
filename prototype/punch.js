// The violence of a shot, for the eye only: torn muzzle flames that change with every shot, sparks that fly back from a hit, a kick of the camera, enemies that jerk, and the last blow of an elite or a boss.
// Rules may call hitSparks, popAt and bigBang only behind "sim||". Numbers from docs/council/round16/
// c: ink, deep, middle, light. l,h: size of the flame. k: how far the camera is pushed. n: sparks of a hit
const PUNCH={ loom:{c:['#1c2548','#4a6fd8','#9fc0ff','#ffffff'],l:44,h:.7,k:1.6,n:4}, smoke:{c:['#3a1a24','#b8542c','#ff9a3c','#ffe2b8'],l:78,h:1.1,k:6,n:10}, day:{c:['#5a3a10','#e7702b','#ffc12e','#fff0b8'],l:60,h:.86,k:2.6,n:6}, facet:{c:['#2a1150','#7f6bff','#7fe9ff','#eaffff'],l:62,h:.85,k:4,n:10}, reed:{c:['#17463a','#2f9e78','#8dedb6','#d2ffe6'],l:52,h:.78,k:1.6,n:6}, cinder:{c:['#4a1408','#d8541c','#ff9a2c','#fff0b0'],l:96,h:1.15,k:8,n:16}, gale:{c:['#0c4a4a','#1fa8a0','#6ff0e0','#eafffb'],l:46,h:.7,k:1.6,n:4},
  world:{c:['#1c0f52','#5a4dff','#19a8ff','#bff4ff'],l:92,h:1,k:7,n:14}, tide:{c:['#0f4a78','#1c9fb8','#3fe0ee','#c8fbff'],l:44,h:.7,k:1.7,n:5}, lantern:{c:['#2a1150','#7a26d8','#d08bff','#f7e8ff'],l:40,h:.95,k:2.4,n:6}, prism:{c:['#5a2f70','#cf63b4','#ff8fe8','#ffffff'],l:30,h:.8,k:.7,n:3} };
// Three torn flames, no two alike: [angle, length] of every tongue
const FORKS=[[[-.95,.4],[-.42,.62],[.03,1.06],[.46,.5],[1,.34]],[[-1.1,.3],[-.55,.8],[-.1,.66],[.2,1],[.78,.42]],[[-.7,.34],[-.16,1.1],[.24,.52],[.66,.78],[1.15,.3]]];
const fork=(v,L,w)=>()=>{ const F=FORKS[v]; G.moveTo(-4,-6*w); F.forEach(([a,l],i)=>{ G.lineTo(Math.cos(a)*L*l,Math.sin(a)*L*l*w); if(i<4){ const b=(a+F[i+1][0])/2,r=L*.3; G.lineTo(Math.cos(b)*r,Math.sin(b)*r*w); } }); G.lineTo(-4,6*w); G.closePath(); };
let shotNo=0; // counts the shots as they are drawn, so that neighbours look different
function shotFlare(id,n,kick,big){ const P=PUNCH[id],c=P.c,s=fxr(n*7),z=(big?1.6:1)*(.86+.34*s),v=n%3,m=n%2?1:-1; if(kick<.12)return; const L=P.l*z*(.35+.65*Math.min(1,kick*1.2)); G.save(); G.rotate(id==='reed'?(n%2?-.22:.22):(fxr(n*3)-.5)*.3); G.scale(1,m);
  if(kick>.84){ paint1(INK,fork(v,L*1.28,P.h*1.2)); paint1('#ffffff',fork(v,L*1.16,P.h)); } else { paint1(c[0],fork(v,L*1.14,P.h*1.14)); paint1(c[1],fork(v,L,P.h)); paint1(c[2],fork(v,L*.8,P.h*.84)); paint1(kick>.45?'#ffffff':c[3],fork(v,L*.5,P.h*.7)); }
  const o=1-kick; for(let i=0,k=big?7:4;i<k;i++){ const a=(fxr(n*5+i)-.5)*1.5,d=L*(.5+1.1*o),l=L*.4*kick*(.5+fxr(n+i*3)); line1(()=>{G.moveTo(Math.cos(a)*d,Math.sin(a)*d);G.lineTo(Math.cos(a)*(d+l),Math.sin(a)*(d+l));},3.4*kick+.6,i%2?'#ffffff':c[2]); } G.restore(); }

/* ---------- sparks ---------- */
const SPARKS=[], KICK={x:0,y:0}, SPARKMAX=48; let sparksOf=null;
const fleck=(x,y,a,v,c,w=3,max=.22)=>{ if(SPARKS.length>=SPARKMAX)SPARKS.shift(); SPARKS.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c:HUE?HUE.f(c):c,w,t:0,max}); };
// Something was hit by a shot that flew in the direction a: sparks fly back the way it came, the ground throws chips
function hitSparks(x,y,a,id,big,miss){ const P=PUNCH[id]; if(!P)return; for(let i=0,n=P.n*(big?2:1);i<n;i++)fleck(x,y,a+Math.PI+(Math.random()-.5)*(big?3.4:2.1),rnd(big?900:640,230),i%3?P.c[2+i%2]:'#ffffff',big?4.4:3,rnd(big?.36:.26,.12));
  if(y>FLOOR-64)for(let i=0;i<(big?7:3);i++)fleck(x+rnd(14,-14),FLOOR-4,-Math.PI/2+rnd(.7,-.7),rnd(big?620:400,180),i%2?'#c4ab71':'#fff0d2',big?5:3.6,rnd(.42,.2)); const b=g.b; if(b&&!miss&&!g.pvp){ b.jar=1; b.jarA=a; } }
function camKick(a,k){ if(still)return; KICK.x-=Math.cos(a)*k; KICK.y-=Math.sin(a)*k; const l=Math.hypot(KICK.x,KICK.y); if(l>11){ KICK.x*=11/l; KICK.y*=11/l; } }
function punchStep(dt){ if(sparksOf!==g&&!g.pvp){ sparksOf=g; SPARKS.length=0; KICK.x=KICK.y=0; } for(const q of SPARKS){ q.t+=dt; q.x+=q.vx*dt; q.y+=q.vy*dt; q.vx*=1-dt*3.4; q.vy+=(900-q.vy*3)*dt; } for(let i=SPARKS.length;i--;)if(SPARKS[i].t>=SPARKS[i].max)SPARKS.splice(i,1); for(const e of g.mobs)if(e.jar>.02)e.jar*=1-Math.min(1,dt*17); }
function drawSparks(){ for(const q of SPARKS){ const o=1-q.t/q.max,l=.034*o+.008; fxDash(q.x,q.y,q.x-q.vx*l,q.y-q.vy*l,q.w*(.7+.75*o),q.c); } }
const jarred=e=>{ if(!(e.jar>.05)||still)return[0,0]; const k=e.jar*(BOSS[e.id].big?2.4:6.5)*(BOSS[e.id].big?1:Math.min(1,500/(e.max||500))+.25); return[Math.cos(e.jarA)*k,Math.sin(e.jarA)*k*.5]; };

// Until the great blast an elite stays whole and trembles; its pieces fly only then
function holding(e){ const q=g.last; if(!q||q.e!==e||q.kind!=='elite'||q.bang||!e.gone)return null; return fn=>{ const o=[e.gone,e.state,e.flash,e.t]; Object.assign(e,{gone:0,state:'idle',flash:q.t*30%2<1?.05:0,t:1}); G.save(); G.translate(still?0:Math.sin(q.t*120)*4*(1+q.t*2),0); try{ fn(); } finally{ G.restore(); [e.gone,e.state,e.flash,e.t]=o; e.t=0; } }; }

/* ---------- the last blow (rules and times: lastBlow in game.js) ---------- */
const popAt=(x,y,r,i)=>(g.last.pops=g.last.pops||[]).push({x,y,r,i,t:g.last.t}), bigBang=(x,y,r)=>{ popAt(x,y,r,-1); for(let i=0;i<34;i++)fleck(x,y,rnd(TAU),rnd(1500,400),['#ffffff','#ffc12e','#ff7a2e','#ecc8ff'][i%4],6,rnd(.7,.3)); burst(x,y,'#ffd23f',26,820); burst(x,y,'#ffffff',12,560); };
const lastC=q=>{ const B=BOSS[q.e.id]; return B.angry?B.angry(q.e):FXP.violet; };
function drawLastFar(){ const q=g.last; if(!q)return; const T=LASTBANG[q.kind],k=q.t<T?Math.min(1,q.t/.08):Math.max(0,1-(q.t-T)/.5); fxAll('#0d0618',(q.kind==='boss'?.62:.42)*k); }
function drawLast(){ const q=g.last; if(!q)return; const C=lastC(q),t=q.t,big=q.kind==='boss',T=LASTBANG[q.kind],hold=big?.32:.16; if(t<.034){ fxAll('#ffffff',.3); paint1(INK,star4(q.x,q.y,q.r*1.5,.4,.26)); paint1('#ffffff',star4(q.x,q.y,q.r*1.35,.4,.28)); return; }
  if(t<hold+.12){ const o=1-Math.max(0,t-hold)/.12,D=vw*.75; for(let i=0;i<22;i++){ const a=i*TAU/22+fxr(i*3)*.2,r=(big?250:160)*(1+.5*fxr(i*5)),w=.012+.022*fxr(i*7); paint1(i%3?'#ffffff':C.l,()=>{ G.moveTo(q.x+Math.cos(a)*r,q.y+Math.sin(a)*r); G.lineTo(q.x+Math.cos(a-w*o)*D,q.y+Math.sin(a-w*o)*D); G.lineTo(q.x+Math.cos(a+w*o)*D,q.y+Math.sin(a+w*o)*D); G.closePath(); }); } fxWave(q.x,q.y,q.r*(1+.5*t/hold),q.r*(1+.5*t/hold),'#fff0b8',t,7*o+.5); }
  if(t<T){ const u=t/T,n=3+u*(big?9:4)|0; for(let i=0;i<n;i++){ const a=fxr(i*7)*TAU+t*(i%2?.5:-.4),l=q.r*(1.2+2*u*fxr(i*3+3)),w=.05+.07*u; for(const[z,c]of[[1,i%2?C.d:C.m],[.5,'#ffffff']])paint1(c,poly(q.x,q.y,q.x+Math.cos(a-w*z)*l*.5,q.y+Math.sin(a-w*z)*l*.5,q.x+Math.cos(a)*l,q.y+Math.sin(a)*l,q.x+Math.cos(a+w*z)*l*.5,q.y+Math.sin(a+w*z)*l*.5)); } if(big&&u>.8)fxGather(q.x,q.y,230,C,(u-.8)/.2,t,18); }
  for(const o of q.pops||[])drawPop(o,t-o.t,C); if(big&&t>T)fxStones(q.x,q.y,26,760,t-T,q.x|0,C,1.5); }
// One explosion: a white cut, then flat fire that cools and is torn apart. i -1: the great one at the end
function drawPop(o,a,C){ const big=o.i<0,k=a/(big?1.05:.46); if(k>=1||a<0)return; const e=eo(k),s=Math.abs(o.x*7|0)+o.i*31,R=o.r; at(o.x,o.y,()=>{ if(big&&a<.08)fxAll2(.75-a/.11);
    if(a<.034){ const z=Math.min(160,R); paint1(INK,star4(0,0,z*1.3,s,.3)); paint1('#ffffff',star4(0,0,z*1.18,s,.32)); return; } fxGlow(big?C.m:'#ff8a1e',0,0,R*(1+e*.6),R*(1+e*.6),.9*(1-k)); const n=big?17:9,P=[]; for(let i=0;i<n;i++){ const an=i*2.4+s,u=fxr(s+i),z=Math.max(0,1-Math.max(0,k-.2-u*.2)/.45); P.push([Math.cos(an)*R*(.12+.75*u)*e,Math.sin(an)*R*(.12+.75*u)*e-R*.25*k*k,R*(.24+.16*fxr(s+i*3))*Math.min(1,.5+e)*z]); }
    const pass=(c,z,add,dx)=>paint1(c,()=>{ for(const[x,y,r]of P){ const w=r*z+add; if(r>1&&w>.6){ G.moveTo(x-r*dx+w,y-r*dx); G.arc(x-r*dx,y-r*dx,w,0,TAU); } } }); pass(INK,1,3.4,0); pass(k<.4?'#ff7a2e':'#8a3a4a',1,0,0); if(k<.62)pass(k<.3?'#ffc12e':'#ff7a2e',.74,0,.14); if(k<.4)pass(k<.2?'#ffffff':'#fff0b8',.46,0,.24);
    const front=R*(.4+(big?2:1)*e);
    fxWave(0,0,front,front,big?C.m:'#fff0b8',s+k,(big?12:7)*(1-k)**1.4);
    if(big&&k>.16){ const j=(k-.16)/.84,r=R*(.4+2*eo(j)); fxWave(0,0,r,r,C.l,s-j,6*(1-j)); }
    if(k<.5)for(let i=0,m=big?16:7;i<m;i++){ const an=i*TAU/m+fxr(s+i)*.4,l=R*(1.1+1.1*fxr(s+i*5))*Math.min(1,k*7),w=R*.1*(1-k*2); paint1(i%2?'#ffffff':'#ffc12e',poly(Math.cos(an+1.57)*w+Math.cos(an)*R*.4,Math.sin(an+1.57)*w+Math.sin(an)*R*.4,Math.cos(an)*l,Math.sin(an)*l,Math.cos(an-1.57)*w+Math.cos(an)*R*.4,Math.sin(an-1.57)*w+Math.sin(an)*R*.4)); }
    for(let i=0,m=big?26:7;i<m;i++){ const an=fxr(s+i*5)*TAU,d=R*(.3+1.9*e*(.35+.65*fxr(s+i))),z=(big?9:6)*(1-k)*(.5+fxr(i)); at(Math.cos(an)*d,Math.sin(an)*d*.85+R*.7*k*k,()=>{ paint1(INK,poly(z*1.9,0,-z*1.2,-z*1.1,-z*1.2,z*1.1)); paint1(i%3?C.m:'#fff0b8',poly(z*1.4,0,-z*.9,-z*.7,-z*.9,z*.7)); },an+a*9); } }); }
const fxAll2=a=>alpha(clamp(a,0,1)*.9,()=>paint1('#ffffff',()=>G.rect(-3000,-2000,6000,4000)));
// How much closer the picture is while this happens, and around which point
function closer(){ const q=g.last; if(!q||g.win)return winCloser(); if(still)return null; const T=LASTBANG[q.kind],p=q.kind==='boss'?.24:.12,t=q.t,z=t<T?p*(.55*eo(Math.min(1,t/.16))+.45*(t/T)):p*(1-eo(Math.min(1,(t-T)/.9))); return z>.002?{z:1+z,x:q.x,y:q.y}:null; }
