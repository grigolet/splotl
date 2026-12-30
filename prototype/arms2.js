// How the weapons of round 34 look when they shoot: Cinderjaw (burning splinters, a lump of molten iron) and Gale (storm darts, a wind blade).
// gunfx.js asks here first. One entry: shot(ch,t) tip to the right, trail(s), hit(kind,R,k,seed), flash(kick,big,t), fired(p,x,y). The rules never look at this file.
const FIRE=['#4a1408','#d8541c','#ff9a2c','#ffe9a0','#ffffff'], WIND=['#0c4a4a','#1fa8a0','#6ff0e0','#d8fffa','#ffffff'];
// A crescent, open to the left
const crescent=(r,w)=>()=>{ G.moveTo(-r*.5,-r*1.25); G.quadraticCurveTo(r*1.15,0,-r*.5,r*1.25); G.quadraticCurveTo(r*1.15-w*2,0,-r*.5,-r*1.25); G.closePath(); };
const THREAD=['#1c2548','#4a6fd8','#9fc0ff','#e4ecff'];
const ARMS2={
  cinder:{
    shot(ch,t){ if(ch){ glow('cinder',-6,0,86,56,.95); for(let i=0;i<8;i++){ const q=(t*3.6+i/8)%1; paint1(FIRE[1+i%3],gem(-16-q*74,Math.sin(i*2.6+t*11)*(17-q*8),9*(1-q)+1.5)); }
        const lump=(z,c)=>paint1(c,()=>{ for(let i=0;i<9;i++){ const a=i*TAU/9+t*7,r=26*z*(.82+.26*fxr(i*5)); i?G.lineTo(Math.cos(a)*r,Math.sin(a)*r):G.moveTo(Math.cos(a)*r,Math.sin(a)*r); } G.closePath(); }); lump(1.14,INK); lump(1,FIRE[1]); lump(.74,FIRE[2]); lump(.5,FIRE[3]); lump(.26,FIRE[4]); return; }
      const s=fxr(shotNo*7),l=38+22*s; glow('cinder',-6,0,30,13,.8); tracer(l,6.4+2*s,19,[FIRE[0],FIRE[1],FIRE[2],FIRE[4]]); for(let i=0;i<2;i++){ const q=(t*6+i*.5+s)%1; paint1(FIRE[2+i],gem(-l*.6-q*30,(i?5:-5)*q,3.6*(1-q)+.6)); } },
    trail(s){ G.globalAlpha=.55; ribbon(s.tr,s.ch?20:5,FIRE[1]); G.globalAlpha=.9; ribbon(s.tr,s.ch?9:2,FIRE[3]); G.globalAlpha=1; },
    hit(kind,R,k,a){ const e=eo(k),o=1-k,big=kind==='big',S=Math.abs(a*97|0); if(k<.4){ const z=1-k/.4; glow('cinder',0,0,R*(big?2.4:1.3)*z,R*(big?2.4:1.3)*z,.95); paint1(FIRE[2],star4(0,0,R*(big?1.8:1.2)*z,a,.24)); paint1('#ffffff',star4(0,0,R*(big?1.3:.8)*z,a,.3)); }
      for(let i=0,n=big?18:6;i<n;i++){ const b=fxr(S+i)*TAU,v=.4+.6*fxr(S+i*3),d=R*(.2+1.8*e*v),X=Math.cos(b)*d,Y=Math.sin(b)*d-R*.5*e+R*2.4*k*k,z=R*(big?.2:.15)*(.5+v)*o; paint1(INK,gem(X,Y,z+1.5,b+k*9)); paint1(FIRE[1+i%3],gem(X,Y,z,b+k*9)); } // drops of iron that fall
      if(big){ fxWave(0,0,R*(.3+1.4*e),R*(.3+1.4*e),FIRE[2],a+k,R*.14*o); alpha(.5*o,()=>{ for(let i=0;i<5;i++)paint1(i%2?'#3b3548':'#5d566c',oval(Math.cos(i*2.4+a)*R*.7*e,-R*.8*e+Math.sin(i*1.7)*R*.3,R*(.3+.3*e)*o)); }); } },
    flash(kick,big,t){ const z=(big?1.5:1)*Math.min(1,kick*1.2),j=t*31|0; glow('cinder',26*z,0,110*z,74*z,kick); for(let i=0;i<(big?3:5);i++){ const a=(i/(big?2:4)-.5)*(big?.5:.95),l=(big?96:74)*z*(.7+.4*fxr(j+i)); at(-8,0,()=>{ paint1(FIRE[1],poly(0,-11*z,l,0,0,11*z)); paint1(FIRE[3],poly(0,-6*z,l*.7,0,0,6*z)); },a); } paint1('#ffffff',oval(4,0,13*z)); },
    fired(p,x,y){ const a0=p.aim,f=p.face<0?-1:1,n=p.n; for(let i=0;i<4;i++){ const s=fxr(n*7+i),vx=Math.cos(a0)*(60+120*s)-f*40*i,vy=Math.sin(a0)*70-60-90*s; eff(.75+.3*s,(k,a)=>{ const X=x-f*18*i+vx*a*(1-k*.5),Y=y-18+vy*a; alpha(.7*(1-k),()=>{ paint1('#2b2636',oval(X,Y,(9+8*i)*(.5+k)+2)); paint1(i%2?'#6a6078':'#8d849c',oval(X,Y,(9+8*i)*(.5+k))); }); }); }
      // slag drips out of the jaw, bounces once and cools down
      const gy=under(p.x,p.y)-3; for(let i=0;i<2;i++){ const s=fxr(n*5+i*3),X0=x-f*12,Y0=y+8,vx=f*(30+120*s),vy=-150-120*s,T=(-vy+Math.sqrt(vy*vy+2300*Math.max(1,gy-Y0)))/1150; eff(1.3,(k,a)=>{ const b=Math.max(0,a-T),h=b?Math.max(0,150*b-575*b*b):0,X=X0+vx*(Math.min(a,T)+Math.min(b,.26)*.5),Y=b?gy-h:Y0+vy*a+575*a*a; alpha(Math.min(1,(1-k)*4),()=>{ paint1(INK,oval(X,Y,5.4)); paint1(k>.6?'#5a3a34':FIRE[1],oval(X,Y,3.9)); if(k<.6)paint1(FIRE[3],oval(X-1,Y-1,1.9)); }); }); } } },
  gale:{
    shot(ch,t){ if(ch){ glow('gale',-4,0,70,74,.85); G.save(); G.scale(1+.06*Math.sin(t*40),1); paint1(INK,crescent(35,21)); paint1(WIND[1],crescent(32,17)); paint1(WIND[2],crescent(31,11)); paint1('#ffffff',crescent(30,5)); G.restore(); for(let i=0;i<6;i++){ const q=(t*3+i/6)%1,y=(i-2.5)*13; fxDash(-14-q*34,y*(1-q*.3),-34-q*60,y*(1-q*.5),3.4*(1-q)+.4,i%2?WIND[2]:'#ffffff'); } return; }
      const odd=shotNo%2; glow('gale',-6,0,26,9,.65); tracer(odd?54:40,4.6,20,[WIND[0],WIND[2],'#ffffff']); const w=t*38+shotNo; line1(()=>{ for(let i=0;i<=7;i++){ const x=8-i*7,y=Math.sin(w+i*1.1)*(1.5+i*.75); i?G.lineTo(x,y):G.moveTo(x,y); } },1.8,WIND[3]); },
    trail(s){ G.globalAlpha=.5; ribbon(s.tr,s.ch?26:3,WIND[1]); G.globalAlpha=.8; ribbon(s.tr,s.ch?8:1.2,WIND[3]); G.globalAlpha=1; },
    hit(kind,R,k,a){ const e=eo(k),o=1-k,big=kind==='big',S=Math.abs(a*97|0); if(k<.3){ const z=1-k/.3; glow('gale',0,0,R*1.4*z,R*1.4*z,.8); paint1('#ffffff',star4(0,0,R*(big?1.5:.9)*z,a,.2)); }
      for(let i=0,n=big?5:2;i<n;i++){ const r=R*(.3+(big?1.4:.9)*e)*(1-i*.13); line1(()=>G.arc(0,0,r,a+i*TAU/n+k*5,a+i*TAU/n+k*5+1.5*o+.2),(big?6:3.4)*o+.4,i%2?WIND[2]:'#ffffff'); } // gusts that wind off the armour
      for(let i=0,n=big?12:3;i<n;i++){ const b=fxr(S+i)*TAU,d=R*(.3+1.4*e*fxr(S+i*3)); fxDash(Math.cos(b)*d,Math.sin(b)*d,Math.cos(b)*(d+R*.5*o),Math.sin(b)*(d+R*.5*o),4*o+.4,i%2?WIND[2]:WIND[3]); } },
    flash(kick,big,t){ const z=(big?1.7:1)*Math.min(1,kick*1.2),s=me()?me().spin||0:1; glow('gale',8*z,0,(30+22*s)*z,(18+14*s)*z,kick); for(let i=0;i<2;i++)line1(()=>G.ellipse(6+i*12*(1-kick),0,3.5,(9+6*i)*z,0,0,TAU),2.6*kick+.4,i?WIND[2]:'#ffffff'); paint1(shotNo%2?'#ffffff':WIND[2],poly(-4,-5*z,(30+16*s)*z,(shotNo%3-1)*4,-4,5*z)); },
    fired(p,x,y){ if(p.n%4)return; const f=p.face<0?-1:1,s=fxr(p.n*3),s2=fxr(p.n*5); eff(.45,(k,a)=>{ const X=x-f*(34+150*a+30*s),Y=y-20-60*a*s2+14*Math.sin(a*14+s*6); alpha((1-k)*.8,()=>line1(()=>G.arc(X,Y,5+15*k,f>0?-1.2:2,f>0?2.6:5.6),2.6*(1-k)+.5,p.n%8?WIND[2]:'#ffffff')); }); } },
  loom:{
    shot(ch,t){ glow('loom',-6,0,ch?40:24,ch?18:9,.7); const n=ch?2:1; for(let j=0;j<n;j++){ const y=n>1?(j-.5)*9:0; paint1(THREAD[0],poly(26,y,2,y-5.4,-22,y,2,y+5.4)); paint1(THREAD[2],poly(23,y,2,y-3.6,-18,y,2,y+3.6)); paint1('#ffffff',poly(20,y,6,y-1.7,-8,y,6,y+1.7)); }
      const w=t*30+shotNo; for(const[z,c]of[[3.6,THREAD[0]],[1.8,THREAD[3]]])line1(()=>{ for(let i=0;i<=9;i++){ const x=-16-i*8,y=Math.sin(w+i*.9)*(1+i*.8); i?G.lineTo(x,y):G.moveTo(x,y); } },z,c); },
    trail(s){ G.globalAlpha=.6; ribbon(s.tr,s.ch?6:2.6,THREAD[2]); G.globalAlpha=1; },
    hit(kind,R,k,a){ const e=eo(k),o=1-k,big=kind==='big'; for(const d of[-.7,.7])at(0,0,()=>{ const l=R*(big?1.3:.85)*Math.min(1,k*4); for(const[z,c]of[[6*o+1,THREAD[0]],[3*o+.5,'#ffffff']])line1(()=>{ G.moveTo(-l,0); G.lineTo(l,0); },z,c); },a+d); if(k<.35)paint1('#ffffff',star4(0,0,R*(1-k*2.6),a,.2)); if(big)fxWave(0,0,R*(.3+e),R*(.3+e),THREAD[2],a,R*.1*o+.4); }, // a cross stitch
    flash(kick,big,t){ const z=(big?1.5:1)*Math.min(1,kick*1.2); glow('loom',10*z,0,40*z,20*z,kick); paint1('#ffffff',star4(8,0,24*z,shotNo,.16)); paint1(THREAD[2],poly(0,-3.4*z,44*z,0,0,3.4*z)); },
    fired(){} },
  smoke:{
    shot(ch,t){ const spin=t*13+shotNo; glow('smoke',-4,0,54,48,.7); at(0,0,()=>{ shape(ch?'#e0703a':'#b8542c',oval(0,2,15,13),4); paint1('#e79a5a',oval(-4,-2,5,4)); shape('#ffc12e',()=>G.roundRect(-7,-14,14,6,2),3); paint1('#ffe2b8',star4(1,3,6,0,.4)); },spin); for(let i=0;i<5;i++){ const q=(t*2.6+i/5)%1; alpha(.75*(1-q),()=>paint1(i%2?'#ff9a3c':'#8a5a4a',oval(-14-q*52,Math.sin(i*2.1+t*9)*9*q,8*(1-q*.4)))); } },
    trail(s){ G.globalAlpha=.35; ribbon(s.tr,13,'#8a5a4a'); G.globalAlpha=.8; ribbon(s.tr,5,'#ff9a3c'); G.globalAlpha=1; },
    hit(kind,R,k,a){ const e=eo(k),o=1-k,S=Math.abs(a*97|0); if(k<.4){ const z=1-k/.4; glow('smoke',0,0,R*2*z,R*2*z,.95); paint1('#ff9a3c',star4(0,0,R*1.5*z,a,.3)); paint1('#ffffff',star4(0,0,R*z,a,.32)); }
      for(let i=0;i<9;i++){ const b=i*TAU/9+a,d=R*(.3+1.1*e),z=R*(.42+.2*fxr(S+i))*o; paint1(i%3?'#8a5a4a':'#c98a5a',oval(Math.cos(b)*d,Math.sin(b)*d*.8-R*.4*e,z)); } for(let i=0;i<8;i++){ const b=fxr(S+i)*TAU,d=R*(.2+1.8*e*fxr(S+i*3)),X=Math.cos(b)*d,Y=Math.sin(b)*d-R*.5*e+R*2*k*k; paint1(i%2?'#b8542c':'#ffe2b8',poly(X-6*o,Y,X,Y-7*o,X+6*o,Y+3*o)); } fxWave(0,0,R*(.4+1.2*e),R*(.4+1.2*e),'#ff9a3c',a+k,R*.12*o+.4); },
    flash(kick,big,t){ const z=1.2*Math.min(1,kick*1.2); glow('smoke',14*z,0,70*z,54*z,kick); for(let i=0;i<5;i++){ const b=(i-2)*.36; at(6,0,()=>paint1(i%2?'#ff9a3c':'#8a5a4a',oval(26*z,0,14*z,9*z)),b); } paint1('#ffffff',oval(6,0,11*z)); },
    fired(p,x,y){ const f=p.face<0?-1:1,n=p.n; for(let i=0;i<4;i++){ const s=fxr(n*7+i); eff(.7+.3*s,(k,a)=>{ const X=x-f*(16*i-40*a),Y=y-10-70*a*s; alpha(.6*(1-k),()=>{ paint1('#3a1a24',oval(X,Y,(8+7*i)*(.5+k)+2)); paint1(i%2?'#a8785a':'#c98a5a',oval(X,Y,(8+7*i)*(.5+k))); }); }); } } } };

