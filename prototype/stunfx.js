// How stunned enemies and heroes look. For the eye only; the rules are in stun.js.
// Every enemy loses its balance in its own way. Each entry gets a copy b of the enemy (it may be changed), the clock t, how strong the wobble still is (k: 1 at the blow, 0 at the end), and draw(), which draws the copy. The origin is where the enemy stands.
const tip=(x,y,a,fn)=>{ G.translate(x,y); G.rotate(a); G.translate(-x,-y); fn(); };
const REEL={
 skid:(b,t,k,draw)=>{ b.fold=.45+.35*Math.sin(t*13); b.walk=Math.sin(t*9)*.7; b.slow=60; tip(-30*b.f,0,b.f*(-.16-.13*Math.sin(t*13))*k,draw); }, // rears up like a shying horse and drops again
 piper:(b,t,k,draw)=>{ b.walk=Math.sin(t*8)*.5; b.slow=60; tip(0,0,Math.sin(t*8)*.3*k,()=>{ G.scale(1+.09*Math.sin(t*16)*k,1-.09*Math.sin(t*16)*k); draw(); }); }, // a metronome that has lost the beat
 chime:(b,t,k,draw)=>{ b.sway=0; tip(0,-96,Math.sin(t*10)*.75*k,draw); }, // swings right round its hook
 door:(b,t,k,draw)=>{ const s=Math.sin(t*9); tip(s>0?34:-34,0,s*.17*k,draw); }, // rocks from one lower corner to the other
 censer:(b,t,k,draw)=>{ b.jolt=.7*Math.abs(Math.sin(t*9))*k; tip(0,-8,Math.sin(t*6.5)*.24*k,()=>{ G.translate(Math.sin(t*13)*7*k,0); draw(); }); },
 vane:(b,t,k,draw)=>{ b.fold=.55; G.translate(0,12*k); G.scale(Math.cos(t*15*(.4+.6*k)),1); tip(0,0,.22*Math.sin(t*7)*k,draw); }, // spins on its axis like a weathercock in a storm
 herald:(b,t,k,draw)=>{ b.limp=1; tip(0,0,(.13+.17*Math.sin(t*7.5))*k,draw); }, // hangs on to the banner
 mortar:(b,t,k,draw)=>{ const q=Math.sin(t*11); b.sq=.55*q*k; tip(0,0,.09*Math.sin(t*5.5)*k,draw); }, // hiccups: flat, tall, flat
 precentor:(b,t,k,draw)=>{ b.low=.75; b.open=.35+.2*Math.sin(t*9); tip(0,0,Math.sin(t*5.5)*.13*k,()=>{ G.translate(0,3*Math.abs(Math.sin(t*11))); draw(); }); },
 marshal:(b,t,k,draw)=>{ b.rear=.35+.3*Math.sin(t*7.5); b.ride=0; b.low=.25+.25*Math.sin(t*3.7); tip(-60*b.f,0,b.f*-.09*(1+Math.sin(t*7.5))*k,draw); }, // the horse shies, the lance swings about
 cantrix:(b,t,k,draw)=>{ b.lie=.45+.3*Math.sin(t*6); b.open=1; b.arms=.5+.5*Math.sin(t*9); tip(0,-150,Math.sin(t*5)*.3*k,draw); }, // hangs crooked from her strings
 crab:(b,t,k,draw)=>{ b.walk=t*15; b.squash=.35*k+.12*Math.sin(t*14); G.translate(Math.sin(t*7)*14*k,0); tip(0,0,Math.sin(t*7+1)*.1*k,draw); }, // ducks into the shell and staggers sideways
 gulp:(b,t,k,draw)=>{ G.translate(0,18*Math.sin(t*4)*k); tip(0,0,b.f*(1.15+.35*Math.sin(t*5))*Math.min(1,k*1.4),draw); }, // drifts belly up
 bell:(b,t,k,draw)=>{ b.rim=(b.rim??140)+10*Math.sin(t*12)*k; tip(0,0,Math.sin(t*6)*.1*k,draw); }, // hums and totters
 monolith:(b,t,k,draw)=>{ b.apart=.3*k+.12*Math.sin(t*13)*k; b.orb=(b.orb||0)*.2; tip(0,0,Math.sin(t*4.5)*.2*k,draw); } }; // the stones come loose
// What circles over the head: a sign of its own for each family and each hero
const moonAt=(x,y,r,c,a)=>at(x,y,()=>shape(c,()=>{ G.arc(0,0,r,.7,TAU-.7); G.arc(r*.55,0,r*.78,TAU-1.05,1.05,true); G.closePath(); },2.2),a);
const leafAt=(x,y,r,c,a)=>at(x,y,()=>shape(c,()=>{ G.moveTo(-r,0); G.quadraticCurveTo(0,-r*.9,r,0); G.quadraticCurveTo(0,r*.9,-r,0); G.closePath(); },2.2),a);
const cogAt=(x,y,r,c,a)=>at(x,y,()=>{ shape(c,()=>{ for(let i=0;i<12;i++){ const u=i*TAU/12,q=i%2?r:r*.68; G.lineTo(Math.cos(u)*q,Math.sin(u)*q); } G.closePath(); },2.2); paint1(INK,oval(0,0,r*.3)); },a);
const noteAt=(x,y,r,c,a)=>at(x,y,()=>{ const p=()=>{ G.ellipse(-r*.3,r*.75,r*.72,r*.54,-.3,0,TAU); G.closePath(); G.rect(r*.1,-r*1.3,r*.34,r*2); G.moveTo(r*.1,-r*1.3); G.lineTo(r*1.2,-r*.7); G.lineTo(r*1.2,-r*.1); G.lineTo(r*.1,-r*.6); G.closePath(); }; line1(p,4.4,INK); paint1(c,p); },Math.sin(a)*.35);
const bubAt=(x,y,r,c)=>{ shape(c,oval(x,y,r*.8),2.4); paint1('#ffffff',oval(x-r*.25,y-r*.28,r*.22)); }, crownAt=(x,y,r,c,a)=>at(x,y,()=>shape(c,()=>{ G.moveTo(-r,r*.6); G.lineTo(-r,-r*.5); G.lineTo(-r*.45,0); G.lineTo(0,-r*.9); G.lineTo(r*.45,0); G.lineTo(r,-r*.5); G.lineTo(r,r*.6); G.closePath(); },2.2),Math.sin(a)*.4);
const starAt=(x,y,r,c,a)=>shape(c,star4(x,y,r*1.25,a,.38),2.4), glassAt=(x,y,r,c,a)=>shape(c,gem(x,y,r,a),2.2), stoneAt=(x,y,r,c,a)=>at(x,y,()=>shape(c,()=>G.rect(-r*.7,-r*.7,r*1.4,r*1.4),2.4),a);
const DIZZY={ piper:noteAt, precentor:noteAt, cantrix:noteAt, chime:noteAt, bell:noteAt, crab:bubAt, gulp:bubAt, monolith:stoneAt, rhea:starAt, oren:glassAt, tali:leafAt, ilvara:crownAt, nyra:moonAt, lumi:moonAt };
const DIZZYC={ vesna:'#a8dcf4', casimir:'#ff8a3c', aurel:'#8fd2ff', rhea:'#ffc12e', oren:'#9ff0ff', tali:'#8dedb6', ilvara:'#ff6a5a', nyra:'#dfe8ff', lumi:'#c98bff', crab:'#8fe0ff', gulp:'#8fe0ff', monolith:'#c98bff' };
// Signs on a tilted ring, those behind the head are drawn first (front: which half)
function dizzyRing(x,y,w,r,id,t,k,front){
  const f=DIZZY[id]||cogAt,c=DIZZYC[id]||'#ffd23f',n=w>70?5:3;
  for(let i=0;i<n;i++){
    const a=t*5.2+i*TAU/n,z=Math.sin(a); if(z>0!==front)continue;
    const X=x+Math.cos(a)*w,Y=y+z*w*.24,s=r*(1+.22*z)*Math.min(1,k*5),col=i%2?'#fff0b8':c;
    fxArc(x,y,w,w*.24,a-1.1,1.1,s*.31,col);
    fxGlow(c,X,Y,s*1.8,s*1.6,.68);
    f(X,Y,s,col,a);
    paint1('#ffffff',oval(X-s*.25,Y-s*.24,s*.16));
  }
}
function drawStunned(b,t){ const B=BOSS[b.id],k=clamp(b.stun*2.2,0,1),T=still?0:t,big=!!B.big||b.hp===null,y=B.top+(big?34:26),w=big?78:isElite(b)?52:34,r=big?17:isElite(b)?14:10.5; dizzyRing(0,y,w,r,b.id,T,b.stun,false);
  const q={...b,state:b.state==='tele'||b.state==='rest'?'idle':b.state,flash:b.flash}; G.save(); (REEL[b.id]||((c,u,z,draw)=>tip(0,0,Math.sin(u*8)*.15*z,draw)))(q,T,still?.4:k,()=>B.draw(q,t)); G.restore(); dizzyRing(0,y,w,r,b.id,T,b.stun,true); }
// The moment of the blow: a yellow jag round the enemy and the sign jumping out
function stunHitFx(e){ const c=bossMid(),big=BOSS[e.id].big,R=big?150:isElite(e)?110:66; sfx('chime',4); sfx('clink'); eff(.36,k=>{
    const o=1-k,r=R*(.55+.75*eo(k));
    fxWave(c.x,c.y,r*.84,r*.76,'#ffd23f',k,10*o);
    for(let i=0;i<9;i++){
      const a=i*TAU/9+.17,x=r*Math.cos(a),y=r*.9*Math.sin(a);
      fxDash(c.x+x*.72,c.y+y*.72,c.x+x*1.14,c.y+y*1.14,16*o,'#c36e26');
      fxDash(c.x+x*.72,c.y+y*.72,c.x+x*1.08,c.y+y*1.08,11*o,'#ffe064');
      if(i%3===0)paint1('#fff9dc',star4(c.x+x,c.y+y,16*o,a,.35));
    }
  }); g.words.push({x:c.x,y:c.y+BOSS[e.id].top*.5-10,s:'Stunned',z:30,c:'#ffd23f',age:0}); }
function stunHeroFx(){ const p=g.p; sfx('clink'); sfx('chime',1); g.words.push({x:p.x,y:p.y-190,s:'Stunned',z:30,c:'#ffd23f',age:0}); for(let i=0;i<10;i++)bit(p.x,p.y-80,rnd(260,-260),-rnd(320,60),i%2?'#ffd23f':'#ffffff',rnd(9,5),.5); }
// Before a blow that stuns: small stars circle over the enemy and close in
function stunSigns(t){ for(const e of g.mobs)if(!e.gone&&e.state==='tele'&&STUNNERS[e.id]===e.next&&!(e.stun>0)){ const u=windK(e),B=BOSS[e.id],big=B.big||e.hp===null,y=e.y+B.top+(big?26:14); for(let i=0;i<4;i++){ const a=(still?0:t*7)+i*TAU/4,w=(big?84:44)*(1.25-.6*u); starAt(e.x+Math.cos(a)*w,y+Math.sin(a)*w*.26,(big?13:8)*(.5+.6*u),i%2?'#ffffff':'#ffd23f',a); } } }
/* ---------- the hero ---------- */
// Drawn animations of their own (art-source/daze.py, dazedata.js): the dizzy hero sways on the spot. First comes the picture of the blow (moves.js)
const DAZEFPS=16, dazeArt=id=>{ const n='anime-daze-'+id; if(ART[n]!==undefined||typeof DAZES==='undefined'||!DAZES[id])return; ART[n]=null; const i=new Image(); i.onload=()=>{ const c=keep(i.width,i.height); c.getContext('2d').drawImage(i,0,0); ART[n]={k:1,near:[c,half(c),half(half(c))],far:null}; dressUp(); }; i.onerror=()=>{ delete ART[n]; }; i.src='img/daze-'+id+'.webp'; };
// How each one totters: [speed, how far]
const TOTTER={ vesna:[7.4,.15], casimir:[7,.15], aurel:[8.5,.16], rhea:[9,.13], oren:[6.5,.17], tali:[8,.15], ilvara:[7,.14], nyra:[4.6,.2], lumi:[10,.13] };
function drawDaze(p,t){ const id=me().id,A=ART['anime-daze-'+id]; if(!(p.stun>0)||!A||vis().mv&&vis().mv.hit)return false; const F=DAZES[id],since=Math.max(0,(p.stunFull||STUN.hero)-p.stun),i=still?0:Math.floor(since*DAZEFPS)%F.length,f=F[i],s=1/DAZERES,k=p.stun; drawPuffs();
  const top=p.y+f[5]*s+4; dizzyRing(p.x,top,34,9,id,still?0:t,k,false); const W=TOTTER[id],a=still?0:Math.sin(since*W[0])*W[1]*Math.min(1,k*2.5); at(p.x,p.y+2,()=>{ part('daze-'+id,[f[0],f[1],f[0]+f[2],f[1]+f[3]],f[0]-f[4],f[1]-f[5],s); const v=vis(),m=G.getTransform(); v.top=m.d*(f[5]*s-10)+m.f; },a,p.face,1); dizzyRing(p.x,top,34,9,id,still?0:t,k,true); return true; }
