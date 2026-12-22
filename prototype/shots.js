// Everything that flies, flashes and explodes, drawn by code so it moves smoothly. Rules are in weapons.js.
// Four families: a plasma ball with a blast, a fast stream, homing flames, and a beam of light. No animals, only energy.
const PLASMA=['#6a35ff','#5a4dff','#3f6bff','#19a8ff','#19e0ff'], PCORE=['#c9a8ff','#cdbcff','#cfe0ff','#d8f6ff','#ffffff'], RIM='#1c0f52', GILT='#ffe08a', SOUL=['#2a1150','#6a1fd0','#9a3df0','#d08bff','#f7e8ff'];
const RAMP={ world:['#ffffff','#bff4ff','#19a8ff','#4a3dff','#2a1a8a'], tide:['#ffffff','#c8fbff','#3fe0ee','#1c9fb8','#0f4a78'], lantern:['#ffffff','#ecc8ff','#c060ff','#7a26d8','#2a1150'], prism:['#ffffff','#d9fbff','#7fe9ff','#ff8fe8','#b03fc0'] };
const gem=(x,y,r,a=0)=>()=>{ const c=Math.cos(a),s=Math.sin(a); G.moveTo(x+c*r*1.7,y+s*r*1.7); G.lineTo(x-s*r*.8,y+c*r*.8); G.lineTo(x-c*r*1.7,y-s*r*1.7); G.lineTo(x+s*r*.8,y-c*r*.8); G.closePath(); };
const star4=(x,y,r,a=0,k=.16)=>()=>{ for(let i=0;i<8;i++){ const z=i%2?r*k:r*(i%4?.62:1),b=a+i*TAU/8; i?G.lineTo(x+Math.cos(b)*z,y+Math.sin(b)*z):G.moveTo(x+Math.cos(b)*z,y+Math.sin(b)*z); } G.closePath(); };
function zigzag(x1,y1,x2,y2,amp,c,w,seed){ const R=seeded(1+(seed*7919|0)%99991), n=5, dx=x2-x1, dy=y2-y1, l=Math.hypot(dx,dy)||1, P=[[x1,y1]]; for(let i=1;i<n;i++){ const o=(R()-.5)*2*amp; P.push([x1+dx*i/n-dy/l*o,y1+dy*i/n+dx/l*o]); } P.push([x2,y2]); const path=()=>P.forEach((q,i)=>i?G.lineTo(...q):G.moveTo(...q)); line1(path,w*2.2,c); line1(path,w,'#ffffff'); }

/* ---------- light: a soft round glow per weapon, painted once ---------- */
const GLOWS={};
const rgba=(c,a)=>{ const[r,g,b]=hex(c); return`rgba(${r},${g},${b},${a})`; };
function glow(id,x,y,rx,ry=rx,a=1){ let c=GLOWS[id]; if(!c){ c=GLOWS[id]=document.createElement('canvas'); c.width=c.height=160; const k=c.getContext('2d'),q=RAMP[id],l=k.createRadialGradient(80,80,0,80,80,80); [[0,q[0],1],[.2,q[1],.95],[.42,q[2],.75],[.68,q[3],.38],[1,q[3],0]].forEach(([p,h,o])=>l.addColorStop(p,rgba(h,o))); k.fillStyle=l; k.fillRect(0,0,160,160); } const o=G.globalAlpha; G.globalAlpha=o*a; G.drawImage(c,x-rx,y-ry,rx*2,ry*2); G.globalAlpha=o; }
// An outline that breathes: n waves running around a circle
const blob=(x,y,r,t,n=5,k=.12)=>()=>{ for(let i=0;i<=36;i++){ const a=i*TAU/36,z=r*(1+k*Math.sin(a*n+t*7)+k*.6*Math.sin(a*(n+2)-t*11)); i?G.lineTo(x+Math.cos(a)*z,y+Math.sin(a)*z):G.moveTo(x+Math.cos(a)*z,y+Math.sin(a)*z); } G.closePath(); };
const clipTo=(path,fn)=>{ G.save(); G.beginPath(); path(); G.clip(); fn(); G.restore(); };

/* ---------- Worldender: a ball of plasma. Shells of five shades drift around inside it ---------- */
function plasmaOrb(r,t,n=0,big){ const q=RAMP.world, hot=PLASMA[Math.min(4,n)]; glow('world',0,0,r*2.1,r*2.1,.7+.12*Math.sin(t*14));
  for(let i=0;i<3;i++)paint1(i%2?PLASMA[Math.min(4,n+1)]:hot,()=>{ const a=t*(3.4+i)+i*TAU/3; G.arc(0,0,r*1.26,a,a+1.5); G.arc(Math.cos(a+.75)*r*.2,Math.sin(a+.75)*r*.2,r*1.02,a+1.6,a-.1,true); G.closePath(); });
  paint1(INK,blob(0,0,r+2.4,t,5,.06)); const ball=blob(0,0,r,t,5,.06); paint1(q[4],ball); clipTo(ball,()=>{ const s=(k,w,o,c,p=0)=>paint1(c,blob(Math.cos(t*w+p)*r*o,Math.sin(t*w*1.17+p)*r*o,r*k,t*1.3+p,4,.1)); s(.86,2.1,.2,'#4a2be0'); s(.68,-2.9,.24,'#3f6bff',1); s(.5,3.7,.22,'#19a8ff',2); s(.33,-4.6,.18,'#8fe9ff',3); s(.19,5.5,.12,'#ffffff',4);
    for(let i=0;i<2;i++)line1(()=>G.ellipse(0,0,r*.86,r*(.25+.2*i),t*(1.7-i*3.1)+i,0,2.4),r*.07,'#bff4ff'); });
  for(let i=0;i<2+n;i++){ const a=(t*9|0)*1.9+i*2.3; zigzag(Math.cos(a)*r*.9,Math.sin(a)*r*.9,Math.cos(a+.5)*r*1.55,Math.sin(a+.5)*r*1.55,r*.18,PLASMA[4],Math.max(1.3,r*.05),(t*22|0)*5+i); }
  if(big)for(const o of[0,Math.PI]){ const f=()=>G.ellipse(0,0,r*1.62,r*.46,-.4+Math.sin(t*2)*.2,t*2.6+o,t*2.6+o+2.3); line1(f,r*.2,INK); line1(f,r*.1,GILT); } }

/* ---------- Tidepiercer: needles wrapped in two turning ribbons. Charged: a drill of water ---------- */
function tideNeedle(t){ glow('tide',-14,0,48,18,.85); // a dart of water with two strands twisting round it
  for(const o of[0,Math.PI])for(const[w,c]of[[5.4,'#0f4a78'],[3,o?'#3fe0ee':'#c8fbff']])line1(()=>{ for(let i=0;i<=10;i++){ const x=16-i*6.5,y=Math.sin(t*34+i*.8+o)*(2+i*.95); i?G.lineTo(x,y):G.moveTo(x,y); } },w,c);
  const dart=(c,z)=>paint1(c,()=>{ G.moveTo(6+26*z,0); G.quadraticCurveTo(10,-8.5*z,-22*z,0); G.quadraticCurveTo(10,8.5*z,6+26*z,0); G.closePath(); }); dart('#0f4a78',1.12); dart('#3fe0ee',.9); dart('#ffffff',.55);
  for(let i=0;i<3;i++){ const q=(t*5+i/3)%1; paint1(i%2?'#c8fbff':'#3fe0ee',oval(-24-q*44,Math.sin(i*2.6+t*7)*(5+q*9),2.8*(1-q)+.6)); } }
function riptide(t){ glow('tide',-10,0,124,62,.8); // a drill: a solid cone of water with bright grooves running back along it
  const X=70,B=-72,H=42,hw=x=>H*Math.pow((X-x)/(X-B),.8), cone=z=>()=>{ G.moveTo(X+4*z,0); for(let i=1;i<=8;i++){ const x=X+(B-X)*i/8; G.lineTo(x,-hw(x)*z-Math.sin(t*30+i*1.9)*1.6); } G.quadraticCurveTo(B-14+Math.sin(t*22)*8,0,B,hw(B)*z); for(let i=8;i--;){ const x=X+(B-X)*i/8; G.lineTo(x,hw(x)*z+Math.sin(t*30+i*2.3)*1.6); } G.closePath(); };
  for(let i=0;i<7;i++){ const y=(i-3)*12,n=26+18*Math.sin(t*26+i*2.1); paint1(i%2?'#3fe0ee':'#1c9fb8',()=>{ G.moveTo(B+14,y-7); G.lineTo(B-n,y*1.12+Math.sin(t*18+i)*5); G.lineTo(B+14,y+7); G.closePath(); }); } // torn water behind
  paint1('#0f4a78',cone(1.14)); paint1('#1c9fb8',cone(1)); G.save(); G.beginPath(); cone(1)(); G.clip();
  for(let i=-1;i<9;i++){ const x=X-(i+(t*5)%1)*19, h=hw(Math.min(X-1,x))+4, k=9+h*.32, band=(c,a,b)=>paint1(c,()=>{ G.moveTo(x+a-k*1.7,-h); G.quadraticCurveTo(x+a+k*1.5,-h*.1,x+a-k*.2,h); G.lineTo(x+b-k*.2,h); G.quadraticCurveTo(x+b+k*1.5,-h*.1,x+b-k*1.7,-h); G.closePath(); }); band('#0f4a78',-3,3); band('#3fe0ee',3,11); band('#ffffff',4,7.5); }
  G.restore(); paint1('#ffffff',()=>{ G.moveTo(X+8,0); G.lineTo(X-22,-7); G.lineTo(X-15,0); G.lineTo(X-22,6); G.closePath(); });
  for(let i=0;i<8;i++){ const q=(t*2.6+i/8)%1,a=i*2.4+t*9; paint1(i%2?'#ffffff':'#3fe0ee',oval(-66-q*74,Math.sin(a)*(46-q*14),5*(1-q)+1)); } }

/* ---------- Wraith Lantern: soul flames. Charged: a vortex that swallows light ---------- */
function soulFlame(t){ glow('lantern',-4,0,30,24,.85); for(const[z,c]of[[1.25,SOUL[0]],[1,SOUL[2]],[.68,SOUL[3]],[.36,'#ffffff']]){ const w=Math.sin(t*15)*5*z; paint1(c,()=>{ const r=11*z; G.moveTo(r*1.1,0); G.quadraticCurveTo(r*.9,-r*1.15,-r*.6,-r*.75); G.quadraticCurveTo(-r*1.7,-r*.3+w*.4,-r*3.1,w); G.quadraticCurveTo(-r*1.7,r*.5+w*.4,-r*.6,r*.75); G.quadraticCurveTo(r*.9,r*1.15,r*1.1,0); G.closePath(); }); } for(let i=0;i<2;i++){ const a=t*8+i*Math.PI; paint1('#ecc8ff',gem(Math.cos(a)*17,Math.sin(a)*7,2.4,a)); } }
function soulVortex(r,t){ glow('lantern',0,0,r*2.3,r*2.3,.85); for(let i=0;i<5;i++){ const o=i*TAU/5-t*6; paint1(i%2?SOUL[2]:SOUL[3],()=>{ for(let j=0;j<=9;j++){ const a=o+j*.24,z=r*(1.75-j*.1); j?G.lineTo(Math.cos(a)*z,Math.sin(a)*z):G.moveTo(Math.cos(a)*z,Math.sin(a)*z); } for(let j=9;j>=0;j--){ const a=o+j*.24+.34*(j/9),z=r*(1.55-j*.09); G.lineTo(Math.cos(a)*z,Math.sin(a)*z); } G.closePath(); }); }
  paint1('#ffffff',blob(0,0,r*.96,t,6,.05)); paint1(SOUL[2],blob(0,0,r*.86,t,6,.05)); paint1('#12061f',blob(0,0,r*.7,-t,5,.07)); line1(()=>G.arc(0,0,r*.46,-t*9,-t*9+2),2.6,SOUL[3]); paint1('#ffffff',star4(0,0,r*.3,t*4,.2)); for(let i=0;i<7;i++){ const q=1-(t*1.9+i/7)%1,a=i*2.4+q*4; paint1(i%2?'#ecc8ff':'#c060ff',gem(Math.cos(a)*r*(.6+q*1.7),Math.sin(a)*r*(.6+q*1.7),1.5+q*2.4,a)); } }

/* ---------- Prism Halo: a beam, white in the middle and fading to its borders. Charged: a ring of crystal ---------- */
// x,y barrel; a angle; len; w half width; k strength 0..1
function drawBeam(x,y,a,len,w,k,t,hit){ if(k<.03||len<4)return; at(x,y,()=>{ const W1=w*1.3*(.55+.45*k)*(1+.06*Math.sin(t*41)), l=G.createLinearGradient(0,-W1*2.3,0,W1*2.3); [[0,'#e05fd0',0],[.17,'#ff8fe8',.3],[.32,'#ff8fe8',.75],[.39,'#7fe9ff',.95],[.45,'#d9fbff',1],[.5,'#ffffff',1],[.55,'#d9fbff',1],[.61,'#7fe9ff',.95],[.68,'#ff8fe8',.75],[.83,'#ff8fe8',.3],[1,'#e05fd0',0]].forEach(([p,c,o])=>l.addColorStop(p,rgba(c,o)));
    const edge=(s,j)=>s*W1*2.3*(1+.09*Math.sin(j*1.7-t*38)); G.globalAlpha=Math.min(1,k*1.3); paint1(l,()=>{ const n=Math.max(4,len/34|0); G.moveTo(-4,-W1*1.1); for(let j=1;j<=n;j++)G.lineTo(len*j/n,edge(-1,j)); for(let j=n;j;j--)G.lineTo(len*j/n,edge(1,j+3)); G.lineTo(-4,W1*1.1); G.closePath(); });
    for(const o of[0,Math.PI])line1(()=>{ for(let q=0;q<=len;q+=9){ const y=Math.sin(q*.045-t*24+o)*W1*1.25*Math.min(1,q/60); q?G.lineTo(q,y):G.moveTo(q,y); } },2.4,o?'#ff8fe8':'#d9fbff');
    for(let i=0;i<5;i++){ const q=(t*3.1+i/5)%1; paint1('#ffffff',oval(q*len,0,24,W1*.62)); } // light running towards the boss
    glow('prism',0,0,w*2.6,w*2.6,k); if(hit){ glow('prism',len,0,w*4.2,w*4.2,k); paint1('#ffffff',star4(len,0,w*(2.7+.6*Math.sin(t*50)),t*7,.2)); for(let i=0;i<6;i++){ const q=(t*4+i/6)%1,b=Math.PI+(i-2.5)*.5+Math.sin(i*9+(t*4|0))*.2; paint1(i%2?'#ff8fe8':'#7fe9ff',gem(len+Math.cos(b)*(12+q*64),Math.sin(b)*(12+q*64),4.6*(1-q)+1,b)); } } G.globalAlpha=1; },a); }
function haloRing(r,t){ glow('prism',0,0,r*2,r*2,.7); line1(oval(0,0,r*.95),r*.3,INK); line1(oval(0,0,r*.95),r*.18,GILT); for(let i=0;i<10;i++){ const a=i*TAU/10+t*13; at(Math.cos(a)*r*1.12,Math.sin(a)*r*1.12,()=>shape(i%2?'#ff8fe8':'#7fe9ff',()=>{G.moveTo(r*.52,r*.12);G.lineTo(0,-r*.2);G.lineTo(-r*.24,0);G.lineTo(0,r*.2);G.closePath()},1.8),a+.7); } line1(()=>G.arc(0,0,r*.6,-t*9,-t*9+3.6),r*.13,'#ffffff'); }

// One flying shot, tip to the right. nb: bounces so far
function drawShot(id,ch,t,nb=0,r){ if(id==='world')plasmaOrb((r||(ch?54:34))*(1+nb*.08),t,nb+(ch?1:0),ch); else if(id==='tide')ch?riptide(t):tideNeedle(t); else if(id==='lantern')ch?soulVortex(r||28,t):soulFlame(t); else if(id!=='prism')starterShot(id,ch,t); else haloRing(r||28,t); }

/* ---------- trails: a ribbon that narrows to nothing ---------- */
const TRAIL={tide:12,lantern:20,world:9,prism:12,day:5,facet:5,reed:3}; // how many past positions each weapon remembers
function ribbon(t,w,c,wave=0,ph=0){ const n=t.length/2; if(n<3)return; const L=[],Rr=[]; for(let i=0;i<n;i++){ const j=Math.min(n-2,i),dx=t[j*2+2]-t[j*2],dy=t[j*2+3]-t[j*2+1],l=Math.hypot(dx,dy)||1,k=i/(n-1),o=Math.sin(i*.8+ph)*wave*(1-k),z=w*k; L.push([t[i*2]-dy/l*(z+o),t[i*2+1]+dx/l*(z+o)]); Rr.push([t[i*2]+dy/l*(z-o),t[i*2+1]-dx/l*(z-o)]); } paint1(c,()=>{ L.forEach((q,i)=>i?G.lineTo(...q):G.moveTo(...q)); for(let i=Rr.length;i--;)G.lineTo(...Rr[i]); G.closePath(); }); }
function drawTrail(s){ const id=s.w.id,t=s.tr; if(!t||t.length<6)return; const a=s.age;
  if(id==='world'){ G.globalAlpha=.4; ribbon(t,s.r*.9,PLASMA[0],9,a*20); G.globalAlpha=.6; ribbon(t,s.r*.5,PLASMA[2],7,a*26+2); if(!sim&&Math.random()<.35)bit(s.x+rnd(s.r,-s.r),s.y+rnd(s.r,-s.r),-s.vx*.12,-s.vy*.12+40,PLASMA[1+(Math.random()*3|0)]||'#19e0ff',rnd(7,3),.4); }
  else if(id==='tide'){ G.globalAlpha=.55; ribbon(t,s.ch?28:10,'#1c9fb8',s.ch?14:9,a*40); G.globalAlpha=.8; ribbon(t,s.ch?12:4,'#c8fbff',s.ch?8:8,a*40+3); }
  else if(id==='lantern'){ G.globalAlpha=.5; ribbon(t,s.ch?22:9,SOUL[1],9,a*12); G.globalAlpha=.8; ribbon(t,s.ch?12:5,SOUL[2],7,a*15+1); ribbon(t,s.ch?5:2,SOUL[3],5,a*15+2); }
  else if(id!=='prism')starterTrail(s); else { G.globalAlpha=.6; ribbon(t,15,'#ff8fe8',5,a*20); ribbon(t,7,'#7fe9ff',5,a*20+2); } G.globalAlpha=1; }

/* ---------- impacts. R: the radius the player should read as "this was hit". k: 0 to 1 over its life ---------- */
function drawImpact(id,kind,R,k,seed=0){ const q=RAMP[id], e=1-(1-k)**3, out=k>.55?(1-k)/.45:1;
  if(id==='world'){ // a cloud of plasma: round billows that swell, cool from white to indigo and shrink away, inside a shock ring that shows the blast
    const rnd1=seeded(1+Math.floor(Math.abs(seed)*9973)%99991), n=kind==='big'?15:11, P=[]; for(let i=0;i<n;i++){ const a=i*2.4+seed,u=rnd1(),v=rnd1(),late=u*.25; P.push([Math.cos(a)*R*(.1+.62*u)*e,Math.sin(a)*R*(.1+.62*u)*e,R*(.27+.17*v)*Math.min(1,.45+e*.75)*Math.max(0,1-Math.max(0,k-.35-late)/(.62-late)),v]); }
    glow('world',0,0,R*(1+e*.45),R*(1+e*.45),(1-k)*.95); const pass=(c,z,add,dx)=>paint1(c,()=>{ for(const[x,y,r]of P){ const q=r*z+add; if(q>.6&&r>.5){ G.moveTo(x-r*dx+q,y-r*dx); G.arc(x-r*dx,y-r*dx,q,0,TAU); } } });
    pass(INK,1,R*.014+1,0); pass(PLASMA[0],1,0,0);
    for(const[x,y,r,v]of P)if(r>1){ const h=Math.max(0,1-k*1.5), g=G.createRadialGradient(x-r*.25,y-r*.3,0,x,y,r); g.addColorStop(0,h>.7?'#ffffff':h>.35?'#8fe9ff':'#19a8ff'); g.addColorStop(.3+.25*h,h>.5?'#19a8ff':'#3f6bff'); g.addColorStop(.75,PLASMA[0]); g.addColorStop(1,'rgba(74,38,190,0)'); paint1(g,()=>{ G.moveTo(x+r,y); G.arc(x,y,r,0,TAU); }); } // each billow is lit from its own hot centre
    if(k<.5){ const q=R*(.35+.45*e)*(1-k*1.6), g=G.createRadialGradient(0,0,0,0,0,q); g.addColorStop(0,'#ffffff'); g.addColorStop(.4,'#ffffff'); g.addColorStop(.65,'rgba(143,233,255,.9)'); g.addColorStop(1,'rgba(25,168,255,0)'); paint1(g,()=>G.arc(0,0,q,0,TAU)); }
    line1(oval(0,0,R*(.3+.7*e)),R*.1*(1-k)**1.5+.6,'#d8f6ff'); line1(()=>G.ellipse(0,0,R*(.4+.95*e),R*(.12+.2*e),-.25,0,TAU),R*.05*(1-k)+.5,GILT);
    for(let i=0;i<12;i++){ const a=i*2.4+seed,d=R*(.3+e*(.75+.35*Math.sin(i*5))); paint1(i%3?PLASMA[(i+2)%5]:GILT,gem(Math.cos(a)*d,Math.sin(a)*d,R*.045*(1-k)+.6,a)); } if(k<.45)for(let i=0;i<4;i++){ const a=i*TAU/4+seed; zigzag(Math.cos(a)*R*.25,Math.sin(a)*R*.25,Math.cos(a+.3)*R*(.55+e*.55),Math.sin(a+.3)*R*(.55+e*.55),R*.12,PLASMA[4],R*.014+.8,(k*14|0)*17+i); } return; }
  if(id==='tide'){ glow('tide',0,0,R*1.2,R*1.2,(1-k)*.8); line1(oval(0,0,R*(.25+.75*e)),R*.2*(1-k)+.6,'#c8fbff'); const n=kind==='big'?12:5; for(let i=0;i<n;i++){ const a=i*TAU/n+seed,d=R*(.2+e*1.05),l=R*.42*(1-k); line1(()=>{G.moveTo(Math.cos(a)*d,Math.sin(a)*d);G.lineTo(Math.cos(a)*(d+l),Math.sin(a)*(d+l))},R*.1*(1-k)+.8,i%2?'#ffffff':'#3fe0ee'); } if(k<.3)paint1('#ffffff',star4(0,0,R*(.8-k*2),seed,.25)); return; }
  if(id==='lantern'){ // pulled together first, then flung out
    if(k<.25){ const z=1-k*4; line1(oval(0,0,R*z+2),3,SOUL[3]); glow('lantern',0,0,R*(.6+z),R*(.6+z),.8); return; } const j=(k-.25)/.75,E=1-(1-j)**3; glow('lantern',0,0,R*1.3,R*1.3,(1-j)*.8); const n=kind==='big'?9:5; for(let i=0;i<n;i++){ const a=i*TAU/n+seed+j*1.3,d=R*(.2+E*.85); at(Math.cos(a)*d,Math.sin(a)*d,()=>{ const z=R*.2*(1-j)+.5; paint1(i%2?SOUL[2]:SOUL[3],()=>{G.moveTo(z*1.6,0);G.quadraticCurveTo(0,-z*1.4,-z*2.6,0);G.quadraticCurveTo(0,z*1.4,z*1.6,0);G.closePath()}); },a+1.1); } line1(oval(0,0,R*(.2+.8*E)),R*.1*(1-j)+.6,'#ecc8ff'); return; }
  if(id!=='prism')return starterHit(id,kind,R,k,seed); glow('prism',0,0,R*1.2,R*1.2,(1-k)*.8); for(let i=0;i<8;i++){ const a=i*TAU/8+seed,d=R*(.15+e*.9); at(Math.cos(a)*d,Math.sin(a)*d,()=>paint1(i%2?'#ff8fe8':'#7fe9ff',()=>{ const z=R*.26*(1-k)+.5; G.moveTo(z*2,0);G.lineTo(0,-z*.6);G.lineTo(-z,0);G.lineTo(0,z*.6);G.closePath(); }),a); } if(k<.4)paint1('#ffffff',star4(0,0,R*(1-k*2),seed,.2)); }
// Old name used by skills: rings around a point in plasma colours
function plasmaRing(q){ const k=1-q.life/q.max; at(q.x,q.y,()=>{ if(q.kind==='rift'){ const n=Math.min(4,q.n||0),e=1-(1-k)**3; line1(oval(0,0,q.r*(.4+e)),7*(1-k)+.6,PLASMA[4]); paint1('#ffffff',star4(0,0,q.r*(1.1-k),q.y,.18)); line1(oval(0,0,q.r*(.2+e*1.4)),3*(1-k)+.4,PLASMA[n]); } else drawImpact('world','hit',q.r,k,q.x); }); }
function drawRing(q){ if(q.n!==undefined)return plasmaRing(q); const k=1-q.life/q.max; if(q.kind==='spr'){ at(q.x,q.y,()=>drawImpact(q.w,q.k,q.s,k,q.a*9)); return; }
  const R=q.r*(.35+.65*Math.sqrt(k)); G.globalAlpha=1-k*k; if(q.kind==='blast'){ shape(q.c,()=>{for(let i=0;i<20;i++){const z=R*(i%2?.62:1+.12*Math.sin(i*5+q.x)),b=i*TAU/20;i?G.lineTo(q.x+Math.cos(b)*z,q.y+Math.sin(b)*z):G.moveTo(q.x+z,q.y)}G.closePath()},4); if(k<.5)paint1('#ffffff',oval(q.x,q.y,R*(.55-k))); } else line1(oval(q.x,q.y,R),8*(1-k)+1,q.c); G.globalAlpha=1; }

/* ---------- on the gun ---------- */
// The chamber breathes, with two gilded sparks circling it
function coreFx(x,y,r,t){ G.globalAlpha=.3+.25*Math.sin(t*5); paint1('#d8f6ff',oval(x,y,r*(.62+.1*Math.sin(t*5)))); G.globalAlpha=1; paint1('#ffffff',star4(x,y,r*(.75+.2*Math.sin(t*9)),t*1.4,.12)); for(const o of[0,Math.PI]){ const a=t*3.2+o; paint1(o?GILT:'#19e0ff',gem(x+Math.cos(a)*r*1.45,y+Math.sin(a)*r*.6,1.1,a)); } }
// Barrel end: what gathers before the shot and what flares when it leaves. load 0..1, kick 1..0
function drawFlash(id,load,kick,big,t){ const z=big?1.7:1;
  if(id==='world'){ if(kick>.12){ glow('world',8,0,60*z*kick+12,40*z*kick+8); paint1('#8fe9ff',star4(8,0,54*z*kick,0,.2)); paint1('#ffffff',star4(8,0,34*z*kick,0,.24)); for(const o of[0,16])line1(oval(4+(1-kick)*46+o,0,5+8*(1-kick),(16+30*(1-kick))*z),5*kick+.5,o?PLASMA[0]:'#d8f6ff'); }
    if(load>.05){ const r=3+(big?36:24)*load**1.5; at(r*.8,0,()=>{ plasmaOrb(r,t,big?1:0,0); for(let i=0;i<7;i++){ const q=(t*2.3+i/7)%1,b=i*2.4+t,d=(1-q)*(34+r); paint1(i%2?'#19a8ff':'#c9a8ff',gem(Math.cos(b)*d,Math.sin(b)*d,1+q*2.2,b)); } }); } return; }
  if(kick<.08)return; if(id==='tide'){ glow('tide',4,0,22*z,16*z,kick); for(let i=0;i<3;i++){ const a=(i-1)*.5+Math.sin(t*60+i)*.12; line1(()=>{G.moveTo(3,0);G.lineTo(3+Math.cos(a)*30*z*kick,Math.sin(a)*24*z*kick)},4*kick+.5,i===1?'#ffffff':'#3fe0ee'); } line1(oval(6,0,4,13*z*kick+2),2.4,'#c8fbff'); }
  else if(id==='lantern'){ glow('lantern',2,0,30*z*kick,30*z*kick); for(let i=0;i<4;i++){ const a=i*TAU/4+t*9; paint1(i%2?SOUL[2]:SOUL[3],gem(Math.cos(a)*17*z*(1.2-kick),Math.sin(a)*17*z*(1.2-kick),5*kick,a)); } }
  else if(id!=='prism')starterFlash(id,kick,big); else if(big){ glow('prism',4,0,44*kick,44*kick); paint1('#ffffff',star4(4,0,34*kick,t*4,.2)); } }
function drawMuzzle(p,t){ if(p.ko>0)return; const id=g.w.id,m=me(),M=muzzle(id),x=p.x+Math.cos(p.aim)*M,y=p.y-gunH(p)+Math.sin(p.aim)*M; if(g.beam)drawBeam(x,y,p.aim,Math.max(0,g.beam.len-M),g.beam.w,g.bw,t,g.beam.hit);
  const wait=1/(g.w.rate*(g.c==='heavy'?.5:1)), load=id==='world'&&input.fire&&state==='play'?clamp(1-p.cd/wait,0,1):0; at(x,y,()=>{ drawFlash(id,load,p.kick,p.kick>.12&&load<.5?p.big:loaded(m),t); if(loaded(m)&&p.kick<.3&&id!=='world'){ const r=15+Math.sin(t*16)*4; paint1(g.w.col,star4(0,0,r*1.7,t*3,.3)); paint1('#ffffff',star4(0,0,r,t*3,.3)); } },p.aim); }
