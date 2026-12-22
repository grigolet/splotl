// Adult chibi heroes, about 3 heads tall, all animated by ONE skeleton.
// pose() decides where the hips and feet are. joint() works out knees and elbows. Each hero only supplies widths, colours and clothes.
// Units: feet at y=0, facing right. Upper-body coordinates start at the hips.
const GOLD='#f2c14e', far=memo(c=>{ const a=hex(c),b=hex('#1d1248'); return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*.3).toString(16).padStart(2,'0')).join(''); });
function joint(ax,ay,bx,by,l1,l2,dir){ let dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy)||.01; const m=l1+l2-.05; if(d>m){dx*=m/d;dy*=m/d;d=m;} const a=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),b=Math.atan2(dy,dx); return[ax+Math.cos(b+dir*a)*l1,ay+Math.sin(b+dir*a)*l1,ax+dx,ay+dy]; }
function taper(x1,y1,x2,y2,r1,r2){ const a=Math.atan2(y2-y1,x2-x1); G.moveTo(x1+Math.cos(a+Math.PI/2)*r1,y1+Math.sin(a+Math.PI/2)*r1); G.arc(x1,y1,r1,a+Math.PI/2,a+Math.PI*1.5); G.arc(x2,y2,r2,a-Math.PI/2,a+Math.PI/2); G.closePath(); }
function form(c,path,lw=4.6){ line1(path,lw,INK); paint1(c,path); lit(path,[[-1,-2,4,mix(c,'#3b1f78',.4)],[.6,1.3,2,mix(c,'#fff3cf',.55)]]); } // outline first, so overlapping parts join cleanly
const between=(a,b,k)=>a+(b-a)*k;

function pose(h,s,t){ const L=h.leg, dir=Math.sign(s.vx*s.face)||1, ph=s.phase*dir, run=s.ground&&Math.abs(s.vx)>30, br=Math.sin(t*2.6);
  if(s.mood==='ko')return{hip:-8,lean:-.3,feet:[[21,-1,-.9],[27,0,-1.1]],br:br*1.6};
  if(s.dash)return{hip:-L+9,lean:.5,feet:[[-23,-5,.9],[21,-1,-.15]],br:0};
  if(!s.ground)return s.vy<0?{hip:-L-1,lean:.1,feet:[[-11,-3,.8],[9,-15,.25]],br:0}:{hip:-L-1,lean:-.04,feet:[[-12,-9,.5],[10,-4,-.2]],br:0};
  const crouch=Math.max(0,s.squash)*24;
  if(run){ const f=o=>{ const a=ph+o,q=Math.sin(a); return[-Math.cos(a)*17,-Math.max(0,q)*13,q>0?.7*Math.max(0,Math.cos(a)):-.12]; }; return{hip:-L+3+Math.cos(ph*2)*1.6+crouch,lean:.17*dir,feet:[f(Math.PI),f(0)],br:0}; }
  return{hip:-L+1+br*.5+crouch,lean:.02,feet:[[-7,0,0],[7,0,0]],br}; }

function shoe(h,x,y,r,c){ at(x,y,()=>{ h.heel?form(c,()=>{G.moveTo(-4,-9);G.lineTo(3,-9);G.quadraticCurveTo(6,-5,12,-1.5);G.quadraticCurveTo(12,.5,9,.5);G.lineTo(4,.5);G.quadraticCurveTo(0,-3,-1.5,-4);G.lineTo(-2.5,.5);G.lineTo(-5,.5);G.closePath()},4):form(c,()=>{G.moveTo(-5,-9);G.lineTo(3.5,-9);G.quadraticCurveTo(5,-6,10,-5);G.quadraticCurveTo(13,-3,12,.5);G.lineTo(-6,.5);G.closePath()},4); if(h.sole)paint1(h.sole,()=>G.rect(-6,-1.8,18,2.6)); },r); }
function leg(h,hx,hy,[fx,fy,r],c){ const A=(h.leg-5)*.525,ank=fy-6, [kx,ky,ax,ay]=joint(hx,hy,fx-Math.sin(r)*4,ank,A,A,-1), P=c(h.pants), S=c(h.skin);
  shoe(h,ax,ay+6,r,c(h.shoe)); const [w1,w2,w3]=h.legs;
  if(h.shorts){ form(S,()=>{taper(hx,hy,kx,ky,w1-1,w2);taper(kx,ky,ax,ay,w2,w3)}); form(P,()=>taper(hx,hy,between(hx,kx,.62),between(hy,ky,.62),w1+.6,w2+2.4),4); if(h.sock)form(c(h.sock),()=>taper(between(kx,ax,.8),between(ky,ay,.8),ax,ay,w3+.5,w3+.5),3.4); }
  else { form(P,()=>{taper(hx,hy,kx,ky,w1,w2);taper(kx,ky,ax,ay,w2,w3)}); }
  if(h.boot){ const k=h.boot; form(c(h.shoe),()=>taper(between(kx,ax,k),between(ky,ay,k),ax,ay,between(w2,w3,k)+1.2,w3+.7),4); if(h.trim)line1(()=>{const q=k+.02,x=between(kx,ax,q),y=between(ky,ay,q),a=Math.atan2(ay-ky,ax-kx)+Math.PI/2,w=between(w2,w3,k)+.6;G.moveTo(x-Math.cos(a)*w,y-Math.sin(a)*w);G.lineTo(x+Math.cos(a)*w,y+Math.sin(a)*w)},2.2,c(h.trim)); }
  if(h.plate){ form(c(h.plate),()=>taper(between(kx,ax,.25),between(ky,ay,.25),ax,ay,w2+1.4,w3+1.2),4); form(c(h.plate),oval(kx+1,ky,w2+1.6),4); }
  if(h.pocket)form(P,()=>{const x=between(hx,kx,.62),y=between(hy,ky,.62);G.rect(x-4,y-3,7,7)},2.6);
  return[hx,hy,kx,ky,ax,ay]; }
function arm(h,sx,sy,hx,hy,c){ const A=h.arm||11.5,[ex,ey,wx,wy]=joint(sx,sy,hx,hy,A,A,1), [u,f,w]=h.arms, U=c(h.sleeve||h.skin), F=c(h.cuff||h.sleeve||h.skin);
  if(U===F)form(U,()=>{taper(sx,sy,ex,ey,u,f);taper(ex,ey,wx,wy,f,w)}); else { form(F,()=>taper(ex,ey,wx,wy,f,w)); form(U,()=>taper(sx,sy,ex,ey,u,f+.4)); }
  if(h.glove)form(c(h.glove),()=>taper(between(ex,wx,.55),between(ey,wy,.55),wx,wy,w+1.2,w+.6),3.6); form(c(h.glove||h.skin),oval(wx,wy,3.9),4); return[sx,sy,ex,ey,wx,wy]; }

function drawAdult(h,s,t,bones){ const z=h.s||1, P=pose(h,s,t), T=h.torso, trail=clamp(s.vx*s.face*.045,-10,20)+(s.dash?10:0), d={trail,lift:clamp((s.ground?0:s.vy)*.018,-10,15),sway:Math.sin(t*2.2)*1.5+Math.sin(t*13)*Math.min(1.5,Math.abs(trail)*.12),t,br:P.br}; if(s.ground)s={...s,vy:0};
  const la=Math.atan2(Math.sin(s.aim),Math.abs(Math.cos(s.aim))), B=[]; G.save(); G.scale(s.face*z,z);
  const upper=fn=>at(0,P.hip,fn,P.lean), k=(s.kick||0)*7, wa=la-P.lean, sy=-T+4-P.br*.5, wx=7+Math.cos(wa)*7-Math.cos(wa)*k, wy=-T+15+Math.sin(wa)*9-Math.sin(wa)*k-P.br*.4, R=(x,y)=>[wx+Math.cos(wa)*x-Math.sin(wa)*y,wy+Math.sin(wa)*x+Math.cos(wa)*y], ko=s.mood==='ko', id=c=>c;
  upper(()=>{ if(h.back)h.back(d,s); if(h.hairBack)at(1,-T-14,()=>h.hairBack(d)); });
  const g2=ko?[13,-3]:R(15,6), g1=ko?[-3,-1]:R(-2,7);
  upper(()=>B.push(['u',arm(h,h.sh-4,sy,...g2,far)]));
  B.push(['w',leg(h,2.5,P.hip,P.feet[0],far)]); B.push(['w',leg(h,-2.5,P.hip,P.feet[1],id)]);
  upper(()=>{ const S=h.sh,W=h.waist,H=h.hips,b=h.bust||0,r=P.br*.5; G.save(); G.scale(1,1);
    form(h.skin,()=>taper(1,-T-4,1,-T+2,h.neck||3.4,h.neck||3.4),4);
    form(h.top,()=>{G.moveTo(-S,-T+4-r);G.quadraticCurveTo(-S*.9,-T-1.5-r,-3,-T-1.5-r);G.lineTo(4,-T-1.5-r);G.quadraticCurveTo(S*.95,-T-1-r,S,-T+4-r);G.quadraticCurveTo(S+b+r*.6,-T+9,W,-T*.4);G.quadraticCurveTo(H,-5,H,2);G.lineTo(-H,2);G.quadraticCurveTo(-H,-5,-W,-T*.4);G.quadraticCurveTo(-S-r*.4,-T*.68,-S,-T+4-r);G.closePath()},5);
    h.wear&&h.wear(d,-T-r); G.restore();
    at(1,-T-14-r*1.4,()=>{ h.head(s,d); },clamp(la*.35,-.3,.3)-P.lean*.7+(ko?.35:0)); });
  if(!ko)upper(()=>at(wx,wy,()=>drawWeapon(s.weapon,s.goo),wa,.84));
  upper(()=>{ if(!ko)form(far(h.glove||h.skin),oval(...g2,3.4),3.6); B.push(['u',arm(h,-h.sh+4,sy,...g1,id)]); h.shoulder&&at(-h.sh+3,sy,()=>h.shoulder(d)); });
  if(bones){ const dot=(x,y)=>{paint1('#fff',oval(x,y,2.6));line1(oval(x,y,2.6),1.4,'#140f2e')}, seg=p=>{line1(()=>{G.moveTo(p[0],p[1]);G.lineTo(p[2],p[3]);G.lineTo(p[4],p[5])},2.4,'#5affd6');dot(p[0],p[1]);dot(p[2],p[3]);dot(p[4],p[5]);}; for(const[k,p]of B)k==='u'?upper(()=>seg(p)):seg(p); upper(()=>{line1(()=>{G.moveTo(0,0);G.lineTo(1,-T);G.lineTo(1,-T-14)},2.4,'#5affd6');dot(0,0);dot(1,-T);dot(1,-T-14)}); }
  G.restore(); }

/* ---------- heads ---------- */
const skull=(j=0)=>()=>{G.moveTo(-11.5,-3);G.bezierCurveTo(-12,-17,13,-17,12.5,-2);G.lineTo(12.3,4);G.quadraticCurveTo(11.5+j*.4,9+j*.3,6+j,12.6);G.quadraticCurveTo(3,14,-1-j*.6,12.4);G.quadraticCurveTo(-9-j*.5,9,-10.5,3);G.closePath()};
function face(s,o){ form(o.skin,oval(-9.5,2.5,2.8,3.6),3.4); form(o.skin,skull(o.jaw||0),4.6); const y=1.2,l=(s.look||0)*1.1,m=s.mood; if(o.blush)paint1('rgba(240,90,100,.3)',oval(-3,6.5,3,1.6));
  if(m==='ko'){ for(const x of[1.5,9.3])line1(()=>{G.moveTo(x-2,y-2);G.lineTo(x+2,y+2);G.moveTo(x+2,y-2);G.lineTo(x-2,y+2)},1.9,INK); }
  else if(m==='blink')for(const x of[1.5,9.3])line1(()=>{G.moveTo(x-2.4,y+1);G.lineTo(x+2.2,y+1)},2,INK);
  else for(const[x,w]of[[1.5,3.1],[9.3,2.5]]){ const q=o.eye||3.3; paint1('#ffffff',oval(x,y,w,q)); paint1(o.iris||'#3a2350',oval(x+.7,y+l+.2,w*.62,q*.74)); paint1(INK,oval(x+.8,y+l+.3,w*.32,q*.42)); paint1('#ffffff',oval(x+.1,y+l-1.1,.8)); line1(()=>{G.moveTo(x-w-.2,y-1);G.quadraticCurveTo(x,y-q-1.4,x+w,y-1.4);if(o.lash)G.lineTo(x+(x<5?-w-1.8:w+1),y-2.6);},1.9,INK); }
  if(m!=='ko')line1(()=>{const a=o.angry??.8;G.moveTo(-1.8,-4.6-a*.3);G.lineTo(3.8,-4.6+a);G.moveTo(7.6,-4.6+a);G.lineTo(11.6,-4.8-a*.2)},o.browW||2,o.brow||INK);
  line1(()=>{G.moveTo(6.6,4);G.lineTo(7.6,5.8);G.lineTo(6.2,6)},1.3,mix(o.skin,'#5a1f3a',.5)); if(o.beard)o.beard();
  if(s.talk>0)form('#8f2350',oval(5.5,9,2.8,1.2+1.4*Math.abs(Math.sin(s.talk*40))),2); else line1(()=>{G.moveTo(3,8.8);G.quadraticCurveTo(5.6,(o.smile??10),8.4,8.4)},o.lips?2.4:1.6,o.lips||INK); }
// a lock of hair or cloth that lags behind the movement
const lock=(x,y,len,w,d,c,out=0)=>{ const ex=x-out-d.trail*1.1+d.sway,ey=y+len-d.lift*1.6-Math.abs(d.trail)*.45; form(c,()=>{G.moveTo(x-w*.5,y);G.quadraticCurveTo(x-w-d.trail*.35,y+len*.5-d.lift*.4,ex-w*.25,ey);G.quadraticCurveTo(x+w*.6-d.trail*.5,y+len*.62-d.lift*.4,x+w*.6,y);G.closePath()},4.4); };
const cloth=(d,y,w,len,c,lining)=>{ const p=()=>{G.moveTo(w*.5,y);G.lineTo(-w*.6,y);G.quadraticCurveTo(-w*.9-d.trail*.7,y+len*.5-d.lift,-w-d.trail*1.8+d.sway,y+len-d.lift*1.8-Math.abs(d.trail)*.5);G.quadraticCurveTo(-w*.4-d.trail*1.3,y+len*1.03-d.lift*1.5,w*.4-d.trail*.9+d.sway,y+len-d.lift*1.2-Math.abs(d.trail)*.3);G.closePath()}; form(c,p,5); if(lining)shade(p,()=>paint1(lining,()=>{G.moveTo(w*.5,y);G.lineTo(w*.05-d.trail*.4,y+len*1.2);G.lineTo(w*2,y+len*1.2);G.lineTo(w*2,y);G.closePath()})); };

/* ---------- outfits ---------- */
const F={leg:29,torso:20,sh:9.5,waist:6.2,hips:8.6,bust:2.2,neck:2.9,legs:[6,4.4,3],arms:[3.9,3.3,2.6]}, M={leg:28,torso:22,sh:12.5,waist:8.6,hips:8.2,neck:4,legs:[6.4,5,3.8],arms:[5,4.2,3.2]};
const ADULTS=[
{ ...F,id:'vera',group:'adults',name:'Vera, captain',skin:'#f2bd94',top:'#2f4a8a',sleeve:'#2f4a8a',pants:'#e9e2d2',shoe:'#4a3c66',boot:.2,trim:GOLD,heel:1,glove:'#f7f3ea',
  hairBack(d){ lock(-9,-3,34,10,d,'#b8352f',6); form('#7c1f2b',oval(-10,-2,3.4),3.4); },
  back(d){ cloth(d,-9,9,20,'#253b72'); },
  wear(d,T){ form('#f7f3ea',()=>{G.moveTo(0,T-1);G.lineTo(8,T-1);G.lineTo(5,T+7);G.closePath()},2.4); for(const y of[9,13])for(const x of[1,7])paint1(GOLD,oval(x,T+y,1.3)); form('#6b3a2a',()=>G.rect(-6.8,-8,14.4,3.6),2.6); paint1(GOLD,()=>G.rect(2,-8.4,4.4,4.4)); form('#2f4a8a',()=>{G.moveTo(-7.5,-4.6);G.lineTo(8,-4.6);G.lineTo(11,6);G.lineTo(3.5,4);G.lineTo(-11,7);G.closePath()},4); line1(()=>{G.moveTo(-11,6);G.lineTo(3.5,3.2);G.lineTo(11,5.2)},1.5,GOLD); },
  shoulder(){ form(GOLD,()=>{G.ellipse(0,-2,6,3,0,Math.PI,0);G.closePath()},3); for(const x of[-4,-1,2])line1(()=>{G.moveTo(x,-1);G.lineTo(x-.5,2.5)},1.6,GOLD); },
  head(s,d){ face(s,{skin:'#f2bd94',lash:1,iris:'#2f7f86',lips:'#c8323f',brow:'#7c1f2b',smile:10.4}); form('#b8352f',()=>{G.moveTo(-12,4);G.quadraticCurveTo(-14,-10,-3,-11);G.lineTo(4,-9);G.quadraticCurveTo(-4,-7,-6,0);G.lineTo(-8,8);G.closePath()},3.6); form('#2f4a8a',()=>{G.moveTo(-14,-9);G.quadraticCurveTo(-18,-20,-2,-22);G.quadraticCurveTo(16,-23,17,-14);G.lineTo(12,-8);G.closePath()},4.4); form('#f7f3ea',()=>{G.moveTo(-13,-10);G.lineTo(12,-10.5);G.lineTo(12.5,-6.6);G.lineTo(-12.5,-6);G.closePath()},3); form('#1c1730',()=>{G.moveTo(3,-7);G.lineTo(13,-7.4);G.quadraticCurveTo(19,-5,18,-2.8);G.quadraticCurveTo(11,-5,3,-4);G.closePath()},3); form(GOLD,poly(5,-19,8,-15,5,-11,2,-15),2.6); } },
{ ...M,id:'dozer',group:'adults',name:'Dozer, demolition',s:1.06,sh:17,waist:11,hips:9.6,neck:6,legs:[8.2,6.6,5.2],arms:[7.4,6.2,4.2],arm:12.5,skin:'#a4643c',top:'#d8433c',pants:'#6f7a45',shoe:'#4a3128',boot:.5,pocket:1,glove:'#3a3040',
  wear(d,T){ paint1('#a4643c',()=>{G.moveTo(-7,T-1.6);G.lineTo(11,T-1.6);G.quadraticCurveTo(8,T+6,3,T+6.5);G.quadraticCurveTo(-4,T+5,-7,T-1.6);G.closePath()}); line1(()=>{G.moveTo(3,T+8);G.lineTo(3.4,T+13);G.moveTo(-6,T+13);G.quadraticCurveTo(2,T+17,12,T+12)},1.7,'#8f2436'); line1(()=>{G.moveTo(-4,T);G.quadraticCurveTo(3,T+13,9,T)},1.3,'#d5dcea'); form('#d5dcea',rr(2,T+7.5,4,5,1.4),2); form('#4a3128',()=>G.rect(-10.6,-3.6,21,4.4),2.8); paint1(GOLD,()=>G.rect(0,-3.2,5,3.8)); },
  shoulder(){ line1(()=>{G.moveTo(-4,5);G.quadraticCurveTo(0,8,4.5,5)},1.5,'#6d3a2a'); },
  head(s,d){ face(s,{skin:'#a4643c',jaw:3,eye:2.7,browW:3,angry:1.4,beard(){ form('#2a1c28',()=>{G.moveTo(-10,3);G.lineTo(-6.5,6);G.quadraticCurveTo(0,6.4,5.6,6.8);G.quadraticCurveTo(10,6.4,12.4,4);G.quadraticCurveTo(13,12,8,15.5);G.quadraticCurveTo(2,17,-3,14.5);G.quadraticCurveTo(-9.5,11,-10,3);G.closePath()},3); paint1('#f4e4d2',()=>G.roundRect(3.4,8.4,5.4,2.2,1)); }}); form('#2a1c28',()=>{G.moveTo(-12.5,-1);G.lineTo(-12.5,-17);G.lineTo(12.5,-19);G.lineTo(13,-7);G.lineTo(-6,-7.5);G.lineTo(-8,0);G.closePath()},4.2); line1(()=>{G.moveTo(8,-6);G.lineTo(12,1)},1.4,'#e0a080'); } },
{ ...M,id:'lux',group:'adults',name:'Lux, agent',leg:30,skin:'#e8b48c',top:'#474b70',sleeve:'#474b70',pants:'#474b70',shoe:'#1c1626',sh:12.2,waist:7.8,legs:[5.6,4.4,3.7],arms:[4.4,3.8,3.2],
  back(d){ cloth({...d,trail:d.trail*.4,sway:d.sway*.4},-7,8,11,'#353859'); },
  wear(d,T){ paint1('#f7f3ea',()=>{G.moveTo(-1,T-1.4);G.lineTo(8.5,T-1.4);G.lineTo(4.4,T+13);G.closePath()}); form('#c8323f',poly(2.6,T,5.6,T,6.2,T+9,4.4,T+12.6,2.8,T+9),1.8); line1(()=>{G.moveTo(-2,T-1);G.lineTo(-3,T+4);G.lineTo(4.4,T+14);G.lineTo(4.6,1);G.moveTo(9.5,T-1);G.lineTo(10,T+4);G.lineTo(4.4,T+14)},1.7,INK); paint1('#f7f3ea',()=>G.rect(-7.4,T+7,4,1.8)); paint1(GOLD,oval(3,T+17,1)); },
  head(s,d){ face(s,{skin:'#e8b48c',jaw:1,brow:'#241a2c',smile:9.4}); if(s.mood!=='ko'){ form('#1c1730',()=>{G.roundRect(-2.4,-2.2,7.4,5.8,2);G.roundRect(6.6,-2.2,6,5.8,2)},2.4); line1(()=>{G.moveTo(-9,-1);G.lineTo(-2,-1);G.moveTo(4.5,-1);G.lineTo(7,-1)},1.8,INK); line1(()=>{G.moveTo(-.6,1.6);G.lineTo(1.6,-1);G.moveTo(8,1.6);G.lineTo(10,-1)},1.4,'#8ad8ff'); } form('#241a2c',()=>{G.moveTo(-12,3);G.quadraticCurveTo(-17,-8,-10,-14);G.quadraticCurveTo(0,-22,12,-15);G.quadraticCurveTo(16,-12,14,-5);G.quadraticCurveTo(10,-11,2,-10);G.quadraticCurveTo(-6,-8,-8,2);G.closePath()},4.2); line1(()=>{G.moveTo(-9,-9);G.quadraticCurveTo(0,-17,10,-13)},1.6,'#7b6c9c'); } },
{ ...F,id:'odile',group:'adults',name:'Odile, queen',s:1.02,leg:31,skin:'#8a5640',top:'#7a4fb5',sleeve:'#8a5640',cuff:GOLD,pants:'#ece6f5',shoe:GOLD,boot:.3,heel:1,
  hairBack(d){ lock(-6,-6,46,15,d,'#dfe4f2',5); lock(-9,-2,32,9,d,'#c3cbe2',8); },
  back(d){ cloth(d,-19,12,43,'#c22f63','#7d1e4c'); },
  wear(d,T){ line1(()=>{G.moveTo(-8,T+3);G.quadraticCurveTo(3,T+6,10,T+2);G.moveTo(3,T+5);G.lineTo(3.6,-4)},1.7,GOLD); form('#5affd6',poly(3.2,T+4,5.6,T+7,3.2,T+10,.8,T+7),2); form(GOLD,()=>{G.moveTo(-8,-6);G.lineTo(8,-6);G.lineTo(3,-1);G.closePath()},2.6); form('#7a4fb5',()=>{G.moveTo(-8,-4);G.lineTo(1,-1.5);G.lineTo(-3-d.trail*.3,14-d.lift*.4);G.quadraticCurveTo(-10-d.trail*.5,13,-13-d.trail*.6,9-d.lift*.5);G.closePath()},4); form('#7a4fb5',()=>{G.moveTo(8.5,-4);G.lineTo(4,-1.5);G.lineTo(8,11-d.lift*.4);G.lineTo(12.5,8-d.lift*.4);G.closePath()},4); },
  shoulder(){ form(GOLD,()=>{G.moveTo(-8,3);G.quadraticCurveTo(-9,-7,1,-7);G.quadraticCurveTo(7,-6,7,1);G.quadraticCurveTo(0,-1,-8,3);G.closePath()},3.6); },
  head(s,d){ face(s,{skin:'#8a5640',lash:1,iris:'#e0a63a',lips:'#c22f63',brow:'#b9bfd6',angry:.3,smile:10.2}); form('#dfe4f2',()=>{G.moveTo(-12,8);G.quadraticCurveTo(-16,-14,2,-14);G.quadraticCurveTo(15,-14,13.4,-2);G.quadraticCurveTo(10,-9,3,-9);G.quadraticCurveTo(-6,-6,-7,4);G.lineTo(-9,12);G.closePath()},3.8); form(GOLD,()=>{G.moveTo(-10,-11);G.lineTo(-13,-24);G.lineTo(-5.5,-18);G.lineTo(0,-28);G.lineTo(5.5,-18.6);G.lineTo(13,-24.5);G.lineTo(11,-11);G.quadraticCurveTo(0,-14.5,-10,-11);G.closePath()},4); paint1('#ff4f8b',oval(.5,-16.5,2)); for(const[x,y]of[[-13,-24],[0,-28],[13,-24.5]])form('#fff6d9',oval(x,y,1.6),2); } },
{ ...F,id:'juno',group:'adults',name:'Juno, courier',skin:'#f5cba4',top:'#f7f3ea',sleeve:'#f0a92e',pants:'#3a3f66',shorts:1,shoe:'#f7f3ea',sole:'#ff5c7a',sock:'#ff5c7a',arms:[4.8,4.3,3.4],legs:[6.2,4.4,3.2],
  back(d){ form('#3a3f66',rr(-19,-21,11,18,4),4); form('#ff5c7a',rr(-18,-12,8,6,2),2.4); },
  wear(d,T){ paint1('#f5cba4',()=>G.rect(-5.6,-8.4,12,3.2)); form('#3a3f66',()=>{G.moveTo(-7.6,-5);G.lineTo(7.8,-5);G.lineTo(9,2);G.lineTo(-9,2);G.closePath()},3); form('#f0a92e',()=>{G.moveTo(-9.5,T+3);G.quadraticCurveTo(-7,T-2.4,0,T-2);G.lineTo(-.5,T+13);G.lineTo(-8.4,T+13);G.closePath()},3.4); form('#f0a92e',()=>{G.moveTo(6.5,T-1.6);G.quadraticCurveTo(12,T,11.4,T+6);G.lineTo(9,T+13);G.lineTo(6.6,T+12);G.closePath()},3); },
  head(s,d){ const c='#23a6a0'; form(c,()=>{G.moveTo(-4,-13);G.quadraticCurveTo(-17,-10,-14.5-d.trail*.25,9-d.lift*.4);G.lineTo(-5,12);G.closePath()},4); face(s,{skin:'#f5cba4',lash:1,iris:'#6a3fb0',brow:'#15736f',angry:.2,blush:1,eye:3.6,smile:10.8}); form(c,()=>{G.moveTo(-12.5,8);G.quadraticCurveTo(-18,-16,2,-17);G.quadraticCurveTo(17,-17,13.8,1);G.quadraticCurveTo(12.5,-5,9,-7);G.lineTo(7,-4.6);G.lineTo(3,-7.6);G.lineTo(-2,-3.6);G.lineTo(-5,-6);G.quadraticCurveTo(-6,2,-6.4,9);G.closePath()},4.2); line1(()=>G.arc(0,-1,15.6,Math.PI*1.08,-.55),5,INK); line1(()=>G.arc(0,-1,15.6,Math.PI*1.08,-.55),2.6,'#f7f3ea'); form('#ff5c7a',oval(-10,1.5,4.4,5.4),3.4); } },
{ ...M,id:'rook',group:'adults',name:'Rook, knight',s:1.05,sh:15.5,waist:10.6,hips:9.6,legs:[7,5.4,4.2],arms:[5.6,5,4],skin:'#c98257',top:'#aab6cc',sleeve:'#8d9ab5',cuff:'#aab6cc',pants:'#4d5676',shoe:'#8d9ab5',plate:'#aab6cc',glove:'#6d7894',
  back(d){ cloth(d,-19,10,36,'#2f6fb0','#1f4a80'); },
  wear(d,T){ line1(()=>{G.moveTo(-11,T+13);G.quadraticCurveTo(2,T+17,12,T+12);G.moveTo(3,T);G.lineTo(3.4,T+14)},1.7,'#5d6786'); form('#2f6fb0',()=>{G.moveTo(-5,-6);G.lineTo(8,-6);G.lineTo(9-d.trail*.2,13-d.lift*.4);G.lineTo(2-d.trail*.3,9-d.lift*.4);G.lineTo(-5.5-d.trail*.4,13-d.lift*.4);G.closePath()},3.8); form(GOLD,poly(2,-2,4.6,1.6,2,5.4,-.6,1.6),2); form('#6b3a2a',()=>G.rect(-10.6,-7.4,21.4,3.6),2.6); },
  shoulder(){ form('#c9d3e4',()=>{G.moveTo(-10,5);G.quadraticCurveTo(-12,-9,1,-9);G.quadraticCurveTo(10,-8,9,3);G.quadraticCurveTo(0,0,-10,5);G.closePath()},4); line1(()=>{G.moveTo(-9.5,2.4);G.quadraticCurveTo(0,-2.6,8.6,.6)},1.6,GOLD); },
  hairBack(d){ lock(-2,-17,24,11,{...d,trail:d.trail+7},'#d8433c',9); },
  head(s,d){ form('#d8433c',()=>{G.moveTo(-3,-14);G.quadraticCurveTo(-8,-26,-18-d.trail*.4,-24+d.sway);G.quadraticCurveTo(-4,-32,5,-15);G.closePath()},4); form('#aab6cc',()=>{G.moveTo(-13,2);G.bezierCurveTo(-14,-19,14,-20,14,-3);G.lineTo(15.5,4);G.lineTo(8,14);G.lineTo(-7,14);G.quadraticCurveTo(-12,10,-13,2);G.closePath()},4.8); paint1('#181230',()=>{G.moveTo(-3,-3);G.lineTo(14,-3);G.lineTo(14.6,2.4);G.lineTo(-2,3.4);G.closePath()}); if(s.mood==='ko')line1(()=>{for(const x of[2,9.5]){G.moveTo(x-1.7,-1.6);G.lineTo(x+1.7,1.8);G.moveTo(x+1.7,-1.6);G.lineTo(x-1.7,1.8)}},1.7,'#ffe58a'); else for(const x of[2.4,9.6])paint1('#ffe58a',oval(x,.1+(s.look||0),2.1,s.mood==='blink'?.4:1.9)); line1(()=>{G.moveTo(-12,-5);G.quadraticCurveTo(0,-9,14,-5)},2.2,GOLD); for(const x of[3,6.5,10])line1(()=>{G.moveTo(x,6.4);G.lineTo(x-.4,10.4)},1.6,'#3f486a'); } },
];
// The same skeleton and the same suit with a different head: how cheaply the two ideas combine.
const lux=ADULTS.find(a=>a.id==='lux'), odd=id=>s=>{ const h=HEROES.find(q=>q.id===id); at(1,-3,()=>h.head({...s,gill:clamp(-s.vx*s.face*.0016,-.7,.7)},s.time||0),0,.78); };
ADULTS.push({ ...lux,id:'tellysuit',group:'mixed',name:'Telly in a suit',skin:'#f7f3ea',top:'#5a3f86',sleeve:'#5a3f86',pants:'#5a3f86',back(d){ cloth({...d,trail:d.trail*.4,sway:d.sway*.4},-7,8,11,'#46306c'); },head:odd('telly') },
{ ...M,id:'diveradult',group:'mixed',name:'Diver, grown up',s:1.04,sh:15,waist:10.4,hips:9.6,neck:6,legs:[7.4,6,4.8],arms:[6,5.2,4],skin:'#d9b04a',top:'#e8743b',sleeve:'#e8743b',pants:'#e8743b',shoe:'#4a4660',boot:.55,trim:GOLD,glove:'#4a4660',
  back(){ for(const x of[-23,-16])form('#d9b04a',rr(x,-24,8,20,4),4); line1(()=>{G.moveTo(-14,-24);G.quadraticCurveTo(-18,-36,-8,-36)},5.5,INK); line1(()=>{G.moveTo(-14,-24);G.quadraticCurveTo(-18,-36,-8,-36)},2.6,'#8a8fb0'); },
  wear(d,T){ form('#4a4660',()=>G.rect(-10.4,-7,20.8,4.4),2.8); form(GOLD,rr(0,-8,6,6.4,1.6),2.4); form('#d9b04a',()=>{G.ellipse(1.5,T+1.5,13,4.6,0,0,TAU)},3.6); },
  shoulder(){ form(GOLD,oval(0,6,3,2),2); }, head:odd('diver') });
HEROES.unshift(...ADULTS);
