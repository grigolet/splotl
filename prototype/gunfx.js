// The guns up close: Daybreak, Reed and Facet as real weapons (flash, tracer, casings, smoke, sparks, splinters) and the beam of the Prism Halo.
// shots.js asks for everything here by weapon. The rules never look at this file.
const BRASS=['#5a3a10','#d8932b','#ffe08a'], PRISMC={i:'#5a2f70',d:'#cf63b4',m:'#ff8fe8',l:'#7fe9ff'}, PSPLIT=['#ff5fae','#ffc12e','#eafff2','#35d6e8','#8a7bff'];

/* ---------- shots ---------- */
// Three flat tones, each inside the last: ink, colour, light. A needle with its weight in front
const tracer=(l,h,n,cs)=>cs.forEach((c,i)=>{ const z=1-i*.27; paint1(c,poly(n-i*2,0,n-14,-h*z,-l*(1-i*.24),0,n-14,h*z)); });
function gunShot(id,ch,t){ if(ARMS2[id])return ARMS2[id].shot(ch,t);
  if(id==='day'){ if(ch){ glow('day',-6,0,74,46,.9); for(let i=0;i<7;i++){ const q=(t*3.4+i/7)%1; paint1(i%2?DAWN.pale:DAWN.mid,gem(-14-q*64,Math.sin(i*2.6+t*9)*(12-q*4),6*(1-q)+1)); } for(const[z,c]of[[1,DAWN.ink],[.82,DAWN.deep],[.6,DAWN.mid]])paint1(c,poly(8,-19*z,-66*z-Math.sin(t*44)*8,0,8,19*z)); sunDisc(15,t*7,1,8); fxArc(0,0,21,21,-1.1+Math.sin(t*30)*.1,2.1,4,'#ffffff'); return; }
    glow('day',-4,0,40,13,.8); tracer(shotNo%2?86:66,6.4,28,shotNo%3?[DAWN.ink,DAWN.mid,DAWN.pale,'#ffffff']:[DAWN.ink,DAWN.pale,'#ffffff','#ffffff']); torn(shotNo%2?96:76,4.6,DAWN.mid,DAWN.deep); return; }
  if(id==='facet'){ glow('facet',0,0,44,18,.7); const g1=(t*2.4)%1; fxDash(-20,0,-58,0,3.8,GLASS.blue); paint1(GLASS.ink,poly(34,0,12,-9.5,-26,-3,-20,0,-26,3,12,9.5)); paint1(GLASS.pale,poly(30,0,12,-6.8,-21,-1.6,-17,0)); paint1(GLASS.blue,poly(30,0,12,6.8,-21,1.6,-17,0)); paint1(GLASS.mid,poly(12,6.8,-21,1.6,-17,0,0,1)); paint1('#ffffff',poly(24,-1.4,12,-4.8,-6,-1.4));
    for(const d of[-1,1])paint1(GLASS.deep,poly(-18,d*2,-34,d*9,-28,d*2)); const X=28-g1*46; if(g1<.6)paint1('#ffffff',star4(X,-3,13*Math.sin(g1/.6*3.1),.4,.14)); return; } // a glint runs over the glass
  // Reed: a small green tracer inside its ring
  G.translate(0,shotNo%2?3:-3); tracer(shotNo%2?62:42,shotNo%2?5.8:4.8,21,[JADE.ink,JADE.mid,'#ffffff']); torn(shotNo%2?70:50,4.4,JADE.ink,JADE.mid); const q=(t*4)%1; for(const o of[0,.5]){ const k=(q+o)%1; line1(()=>G.ellipse(4-k*26,0,(4+k*5)*.5,4+k*7,0,0,TAU),3.2*(1-k)+.5,k<.4?'#ffffff':JADE.mid); } }
function gunTrail(s){ const id=s.w.id; if(ARMS2[id])return ARMS2[id].trail(s); if(id==='reed'){ G.globalAlpha=.75; ribbon(s.tr,4,JADE.ink); ribbon(s.tr,2.4,JADE.mid); G.globalAlpha=1; return; } G.globalAlpha=.55; ribbon(s.tr,s.ch?12:id==='day'?4.4:3.6,id==='day'?DAWN.deep:GLASS.blue); G.globalAlpha=.9; ribbon(s.tr,s.ch?5:1.8,id==='day'?DAWN.pale:'#ffffff'); G.globalAlpha=1; }

// What hangs behind a tracer: two pieces of light that have come loose
const torn=(x,h,c,d)=>{ const j=fxr(shotNo*5); paint1(c,poly(-x-2,0,-x-13-8*j,-h*.7,-x-26-10*j,0,-x-13-8*j,h*.7)); paint1(d,poly(-x-36-10*j,0,-x-44-14*j,-h*.45,-x-56-18*j,0,-x-44-14*j,h*.45)); };

/* ---------- hits. The seed a is different for every hit ---------- */
function gunHit(id,kind,R,k,a){ if(ARMS2[id])return ARMS2[id].hit(kind,R,k,a); const e=eo(k),o=1-k,big=kind==='big',S=Math.abs(a*97|0);
  if(id==='facet'){ if(k<.4){ glow('facet',0,0,R*1.3*(1-k*2),R*1.3*(1-k*2),.9); paint1(GLASS.mid,star4(0,0,R*1.5*(1-k*2.3),a,.13)); paint1('#ffffff',star4(0,0,R*1.15*(1-k*2.3),a,.16)); } if(k<.6)fxWave(0,0,R*(.2+1.1*e),R*(.2+1.1*e),GLASS.blue,a+k,4*(1-k/.6));
    for(let i=0,n=big?16:9;i<n;i++){ const b=fxr(S+i)*TAU,d=R*(.3+1.7*e*(.4+.6*fxr(S+i*3))),z=R*(.18+.22*fxr(S+i*7))*(1-k*k); at(Math.cos(b)*d,Math.sin(b)*d+R*1.7*k*k,()=>{ const f=.35+.65*Math.abs(Math.sin(k*9+i)); paint1(GLASS.ink,poly(z+1.6,0,-z*.5,(-z*.6-1.8)*f,-z*.7-1.4,(z*.5+1.6)*f)); paint1(i%3?GLASS.pale:i%2?GLASS.blue:GLASS.mid,poly(z,0,-z*.45,-z*.55*f,-z*.6,z*.45*f)); },b+k*(8+i%5)*(i%2?1:-1)); } return; } // splinters turn over, catch the light and fall
  const day=id==='day',P=day?DAWN:JADE; if(k<.35){ const z=1-k/.35; glow(id,0,0,R*(big?2:1.2)*z,R*(big?2:1.2)*z,.9); paint1(P.mid,star4(0,0,R*(big?1.6:1.15)*z,a,.2)); paint1('#ffffff',star4(0,0,R*(big?1.25:.85)*z,a,.26)); }
  for(let i=0,n=big?20:day?9:6;i<n;i++){ const b=fxr(S+i)*TAU,v=.45+.55*fxr(S+i*3),d=R*(.25+(big?1.5:1.5)*e*v),l=R*(.7*o*v+.04),X=Math.cos(b),Y=Math.sin(b),g1=R*.7*k*k; fxDash(X*d,Y*d+g1,X*(d+l),Y*(d+l)+g1,(big?7:5)*o+.5,i%3===0?'#ffffff':i%2?P.pale:P.mid); }
  if(!day)fxWave(0,0,R*(.25+.95*e),R*(.25+.95*e),JADE.mid,a+k,R*.16*o);
  if(big){ const r=R*(.2+1.25*e); fxWave(0,0,r,r,DAWN.mid,a+k,R*.11*o); for(let i=0;i<12;i++)at(0,0,()=>paint1(i%2?DAWN.pale:DAWN.mid,poly(R*(.3+.5*e),-R*.11*o,R*(.5+1.1*e),0,R*(.3+.5*e),R*.11*o)),a+i*TAU/12); } }

/* ---------- the muzzle. kick runs from 1 to 0 in about .15 s ---------- */
function gunFlash(id,kick,big,t){ if(ARMS2[id])return ARMS2[id].flash(kick,big,t); const j=t*31|0,z=(big?1.55:1)*Math.min(1,kick*1.25);
  if(id==='facet'){ for(const d of[-1,1])line1(()=>{G.moveTo(-6,d*24*(.7+.3*kick));G.quadraticCurveTo(-14+Math.sin(t*120)*9*kick,d*10,-12+16*kick,0);},2.4,GLASS.pale); glow('facet',8,0,40*z,24*z,kick); paint1(GLASS.mid,star4(10,0,34*z,0,.14)); paint1('#ffffff',star4(10,0,26*z,0,.18)); line1(()=>G.ellipse(14+(1-kick)*18,0,4,(12+16*(1-kick)),0,0,TAU),3*kick+.4,GLASS.blue); return; } // the string snaps forward and hums
  const day=id==='day',P=day?DAWN:JADE,s=day?1:.66; G.save(); G.translate(day?-9:-7,0); glow(id,12*s,0,62*z*s,40*z*s,kick); if(day)for(const d of[-1,1])paint1(d*(j%2?1:-1)>0?'#ffffff':P.mid,poly(-9,d*4,-7+d*(j%3)*3,d*(10+(j%2?26:15)*z),2,d*4)); G.restore(); } // two short jets out of the muzzle brake
// What a shot leaves behind: a casing that hops over the ground, and a little smoke
function gunFired(p,id,x,y){ if(ARMS2[id])return ARMS2[id].fired(p,x,y); if(id!=='day'&&id!=='reed'&&id!=='facet')return; const f=p.face<0?-1:1,day=id==='day',s=fxr(p.n*7),s2=fxr(p.n*3+5),a0=p.aim;
  if(id==='facet'){ for(let i=0;i<3;i++){ const vx=Math.cos(a0+(i-1)*.8)*(120+90*fxr(p.n+i)),vy=Math.sin(a0+(i-1)*.8)*150-90; eff(.4,(k,a)=>at(x+vx*a,y+vy*a+600*a*a,()=>paint1(i%2?GLASS.blue:GLASS.pale,poly(6*(1-k),0,-4*(1-k),-3,-3*(1-k),3.4)),a*14+i)); } return; }
  if(day||p.n%2)eff(.5,(k,a)=>{ const X=x+Math.cos(a0)*(14+40*eo(k)),Y=y+Math.sin(a0)*(14+40*eo(k))-34*k; alpha(.55*(1-k),()=>{ for(let i=0;i<3;i++)paint1(i?'#d5dee6':'#8895a6',oval(X+(i-1)*9*(.5+k),Y-i*4*k+Math.sin(i*4+s*9)*4,(day?8:5.4)*(.45+k*.8)*(1-i*.15))); }); });
  const X0=p.x+Math.cos(a0)*13,Y0=p.y-gunH(p)+Math.sin(a0)*13-5,vx=-f*(70+90*s),vy=-230-120*s2,G1=1150,gy=under(p.x,p.y)-2.5,T1=(-vy+Math.sqrt(vy*vy+2*G1*Math.max(1,gy-Y0)))/G1,v2=-(vy+G1*T1)*.36,T2=-2*v2/G1,L=day?6.4:4.6,H=day?2.5:1.9,C=day?BRASS:['#17463a','#5f9a4e','#d2ffe6'];
  eff(day?1.15:.8,(k,a)=>{ let X=X0+vx*Math.min(a,T1),Y,an; if(a<T1){ Y=Y0+vy*a+G1*a*a/2; an=a*(17+9*s)*-f; } else { const b=a-T1,c=Math.min(b,T2); X+=vx*.5*c; Y=gy+(b<T2?v2*b+G1*b*b/2:0); an=T1*(17+9*s)*-f+c*20*-f; if(b>=T2)an=0; } alpha(Math.min(1,(1-k)*5),()=>at(X,Y,()=>{ paint1(INK,()=>G.rect(-L-1.6,-H-1.6,L*2+3.2,H*2+3.2)); paint1(C[1],()=>G.rect(-L,-H,L*2,H*2)); paint1(C[2],()=>G.rect(-L,-H,L*2,H*.9)); paint1(C[0],()=>G.rect(-L,-H,L*.45,H*2)); if(a<T1)paint1('#ffffff',star4(L*.5,-H,5*Math.abs(Math.sin(a*30)),0,.2)); },an)); }); }

/* ---------- Prism Halo ---------- */
// x,y barrel; a angle; len; w half width; k strength 0..1; hit: it touches something
function drawBeam(x,y,a,len,w,k,t,hit){ if(g&&state!=='menu')k*=combatLight(); if(k<.03||len<4)return; at(x,y,()=>{ const T=fxT(t),W1=w*1.35*(.4+.6*k)*(1+.05*Math.sin(T*41)),k1=Math.min(1,k*1.4); fxGlow('#ff8fe8',len*.5,0,len*.56,W1*3.2,.42*k); // a veil of rose around it, then the hard stream
    for(let i=0;i<3;i++)line1(()=>{ for(let q=0,n=Math.ceil(len/11);q<=n;q++){ const X=len*q/n,Y=Math.sin(X*(.03+.006*i)-T*(21+i*5)+i*2.1)*W1*(1.25+.12*i)*Math.min(1,X/70); q?G.lineTo(X,Y):G.moveTo(X,Y); } },i===1?2.8:2.2,[PRISMC.m,'#7fe9ff','#ffe08a'][i]); // white light has come apart into strands that wind about it
    fxBeam(len,W1,PRISMC,t,{k:1,hull:0}); for(let i=0;i<4;i++){ const q=(T*2.9+i/4)%1; paint1('#ffffff',poly(q*len+30,0,q*len,-W1*.9,q*len-46,0,q*len,W1*.9)); }
    const b=w*(2.3+.4*Math.sin(T*37))*k1, beat=Math.exp(-((T*10)%1)*5), side=(T*10|0)%2?1:-1; glow('prism',2,0,b*1.7,b*1.7,.8); paint1(PRISMC.m,star4(2,0,b*1.25,T*3,.24)); paint1('#ffffff',star4(2,0,b,-T*2.2,.3)); for(let i=0;i<5;i++){ const an=T*4+i*TAU/5; paint1(PSPLIT[i],gem(2+Math.cos(an)*b*.55,Math.sin(an)*b*1.15,3.2*k1,an)); }
    if(hit){ glow('prism',len,0,w*(3+2.2*beat)*k1,w*(3+2.2*beat)*k1,.9); // the target splits it: five colours, splinters, a hot star
      for(let i=0;i<5;i++){ const an=(i-2)*.34+Math.sin(T*9+i)*.05,l=w*(7.5+2.6*Math.sin(T*31+i*2))*k1*(.36+.64*beat*((i-2)*side>=0?1:.45)),z=w*.42; for(const s of[0,Math.PI])if(!s||i%2)paint1(PSPLIT[i],poly(len+Math.cos(an+s-.12)*z,Math.sin(an+s-.12)*z*2,len+Math.cos(an+s)*l*(s?.7:1),Math.sin(an+s)*l,len+Math.cos(an+s+.12)*z,Math.sin(an+s+.12)*z*2)); }
      paint1('#ffffff',star4(len,0,w*(1.7+1.9*beat)*k1,T*7,.24)); fxArc(len,0,w*2.5*k1,w*2.5*k1,T*11,2.4,3.6,PRISMC.l); for(let i=0;i<9;i++){ const f=T*3.4+fxr(i*3),q=f%1,an=Math.PI+(fxr(i*5+(f|0))-.5)*2.6,d=w*(1.4+7.5*eo(q)); paint1(PSPLIT[i%5],gem(len+Math.cos(an)*d,Math.sin(an)*d+q*q*18,5*(1-q)+.6,an+f*5)); } } },a); }
function beamOff(x,y,a,len,w){ eff(.42,(k,s)=>at(x,y,()=>{ fxBeamEnd(len,w*1.35,PRISMC,k,21); for(let i=0;i<9;i++){ const q=clamp(k*1.3-fxr(i)*.3,0,1); if(q>0&&q<1)paint1(PSPLIT[i%5],gem(len*(i+.5)/9+30*q,(fxr(i*3)-.5)*40*q,6*(1-q),q*5+i)); } },a)); }
