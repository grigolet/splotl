// All drawing is code, so there are no image files to load. Each function draws around its own origin.
let INK = '#2b1b3d'; const TAU = Math.PI*2;
let G; // current 2D context
function shape(fill, path, lw=4){ LK.shape(fill, path, lw); } // the current look decides how a form is rendered
const oval = (x,y,a,b=a,rot=0)=>()=>G.ellipse(x,y,a,b,rot,0,TAU);
const poly = (...p)=>()=>{G.moveTo(p[0],p[1]); for(let i=2;i<p.length;i+=2)G.lineTo(p[i],p[i+1]); G.closePath();};
const rr = (x,y,w,h,r)=>()=>G.roundRect(x,y,w,h,r);
function at(x,y,fn,rot=0,sx=1,sy=sx){ G.save(); G.translate(x,y); G.rotate(rot); G.scale(sx,sy); fn(); G.restore(); }
function shade(path, draw){ G.save(); G.beginPath(); path(); G.clip(); draw(); G.restore(); }
function eye(x,y,r,lx=0,ly=0,mood){
  if(mood==='ko'){ G.lineWidth=3.5; G.strokeStyle=INK; G.beginPath(); G.moveTo(x-r*.6,y-r*.6);G.lineTo(x+r*.6,y+r*.6);G.moveTo(x+r*.6,y-r*.6);G.lineTo(x-r*.6,y+r*.6);G.stroke(); return; }
  if(mood==='blink'){ G.lineWidth=3; G.strokeStyle=INK; G.beginPath(); G.arc(x,y-1,r*.7,.2,Math.PI-.2); G.stroke(); return; }
  shape('#fff',oval(x,y,r),3); shape(INK,oval(x+lx*r*.35,y+ly*r*.35,r*.52),0); shape('#fff',oval(x+lx*r*.35-r*.18,y+ly*r*.35-r*.2,r*.18),0);
}
function drawWeapon(id, goo){
  if(id==='popper'){ shape('#5cc8f2',rr(-10,-9,34,17,7),3.5); shape('#e9f7ff',rr(20,-6,16,11,3),3.5); shape('#7ed321',oval(2,-11,9),3.5); }
  if(id==='soda'){ shape('#ff5c5c',rr(-14,-10,36,20,5),3.5); shape('#fff',()=>G.rect(-4,-9,9,18),0); shape('#d9e2ea',poly(22,-7,34,-11,34,11,22,7),3.5); }
  if(id==='ducky'){ shape('#7b6cf0',rr(-14,-12,42,24,8),3.5); shape('#5a4bd1',rr(24,-15,10,30,4),3.5); at(8,-15,()=>drawShot('ducky',9)); }
  if(id==='banana'){ at(10,0,()=>drawShot('banana',19),-.5); }
  if(id==='bees'){ shape('#ffd23f',rr(-10,-13,28,26,7),3.5); shape('#c98a4b',rr(16,-11,8,22,3),3.5); shape(INK,()=>{G.rect(-3,-11,4,22);G.rect(6,-11,4,22)},0); }
  if(id==='pinball'){ shape('#ff9d2e',rr(-12,-10,40,20,10),3.5); shape('#cfd8e3',oval(30,0,8,12),3.5); shape('#fff',oval(-2,-4,7,2.5),0); }
}
function drawShot(id, r, goo='#ff3d9a', t=0){
  if(id==='popper'){ shape('#a5ec4d',oval(0,0,r),3); shape('#fff',oval(-r*.3,-r*.35,r*.28),0); }
  else if(id==='soda'){ shape(goo,oval(0,0,r),0); shape('rgba(255,255,255,.7)',oval(-r*.3,-r*.3,r*.3),0); }
  else if(id==='ducky'){ shape('#ffd62e',oval(-r*.1,r*.3,r,r*.68),3); shape('#ffd62e',oval(r*.35,-r*.45,r*.58),3); shape('#ff7a1a',oval(r*1,-r*.35,r*.32,r*.2),2); shape(INK,oval(r*.45,-r*.55,r*.13),0); }
  else if(id==='banana'){ shape('#ffe04a',()=>{G.arc(0,0,r,.25,Math.PI-.25);G.quadraticCurveTo(0,r*.55,r*.97,r*.25);},3); shape('#7a4a21',oval(r*.97,r*.25,r*.16),0); }
  else if(id==='bees'){ shape('rgba(255,255,255,.85)',oval(-1,-r*.9,r*.5,r*(.6+.25*Math.sin(t*60))),1.5); shape('#ffd23f',oval(0,0,r*1.15,r*.8),2.5); shape(INK,()=>{G.rect(-r*.4,-r*.7,r*.3,r*1.4);G.rect(r*.25,-r*.6,r*.3,r*1.2)},0); }
  else if(id==='pinball'){ shape('#dfe7ef',oval(0,0,r),3); shape('#97a5b5',()=>G.arc(0,0,r-1.5,.3,2.2),0); shape('#fff',oval(-r*.3,-r*.35,r*.3),0); }
}
const CORE_ART = {
  popcorn(){ shape('#fff2c9',()=>{G.arc(-8,2,9,0,TAU);G.moveTo(12,-4);G.arc(3,-6,10,0,TAU);G.moveTo(17,6);G.arc(8,6,9,0,TAU)},3); shape('#fff2c9',oval(1,1,9),0); shape('#ffb52e',oval(0,6,5,3),0); },
  echo(){ G.strokeStyle=INK; G.lineWidth=4; for(const r of[7,14])G.beginPath(),G.arc(-6,0,r+3,-.9,.9),G.stroke(); shape('#5cc8f2',oval(-8,0,6),3); },
  turf(goo){ shape(goo,()=>{G.moveTo(-17,8);G.bezierCurveTo(-18,-4,-6,-2,-4,-9);G.bezierCurveTo(0,-17,8,-9,7,-3);G.bezierCurveTo(18,-4,20,8,13,10);G.lineTo(-12,11);G.closePath()},3.5); shape('#fff',oval(-1,-4,3,2),0); },
  heavy(){ shape('#4a4560',oval(0,2,14),3.5); shape('#8d87a8',oval(-5,-3,4),0); shape('#ffb52e',poly(8,-9,18,-16,13,-5),3); },
  trick(){ G.strokeStyle=INK; G.lineWidth=4; G.lineJoin='round'; G.beginPath(); G.moveTo(-16,-10); G.lineTo(-6,10); G.lineTo(4,-8); G.lineTo(11,5); G.stroke(); shape('#ff9d2e',oval(13,8,6),3); },
  close(){ shape('#ff5c5c',poly(3,-17,-11,3,-1,3,-4,17,12,-4,2,-4),3.5); },
};
function drawBuddy(id, t, goo){
  const b=Math.sin(t*6)*1.5;
  if(id==='snail'){ shape('#ffd9a8',()=>{G.moveTo(-18,12);G.quadraticCurveTo(-10,3,4,6);G.lineTo(8,-8+b);G.quadraticCurveTo(18,-13+b,19,-2);G.quadraticCurveTo(20,13,8,13);G.closePath()},3); shape(goo,oval(-5,-2,13),3); G.beginPath(); G.arc(-5,-2,6,0,4.5); G.lineWidth=3; G.stroke(); eye(14,-6+b,4,.6); }
  if(id==='toad'){ shape('#69b84a',oval(0,3,17,12-b*.5),3); shape('#d7efb2',oval(3,8,9,5),0); eye(-4,-9+b,6,.6); eye(9,-9+b,6,.6); }
  if(id==='fly'){ G.globalAlpha=.35; shape('#fff27a',oval(-8,3,20+b*2),0); G.globalAlpha=1; shape('rgba(255,255,255,.9)',oval(-3,-10,5,9+b*2,-.5),2); shape('#ffe23f',oval(-7,3,9,8),3); shape('#5a4760',oval(4,0,8),3); eye(7,-1,4,.6); }
  if(id==='bub'){ shape('#ff8f6b',oval(0,4,16,11),3); shape('#ff8f6b',oval(-16,-3+b,6),3); shape('#ff8f6b',oval(16,-3-b,6),3); eye(-5,-7,5,.5); eye(6,-7,5,.5); }
}
function drawCrab(b,t){
  const f=b.f, st=b.state, walk=b.walk, dz=st==='dizzy', tele=st==='tele', j=tele?Math.sin(t*60)*3:0, q=b.squash;
  const red=b.flash>0?'#fff':'#f2553d', dk=b.flash>0?'#fff':'#c73528', sh=b.flash>0?'#fff':'#7a86d8';
  G.scale(f*(1+q*.35),1-q*.35); G.translate(j,0);
  for(let i=0;i<4;i++){ const x=-50+i*34, l=Math.sin(walk+i*1.8)*9; shape(dk,()=>{G.moveTo(x-8,-40);G.lineTo(x-20+l,-20);G.lineTo(x-12+l,0);G.lineTo(x-4+l,0);G.lineTo(x-5+l,-20);G.lineTo(x+10,-38);G.closePath()},5); }
  const shell=()=>{G.moveTo(-98,-48);G.bezierCurveTo(-120,-140,-60,-196,-8,-190);G.bezierCurveTo(60,-184,74,-110,62,-48);G.closePath()};
  shape(sh,shell,6); shade(shell,()=>{ shape('rgba(40,30,110,.28)',()=>{G.ellipse(-10,-30,130,44,0,0,TAU)},0); G.strokeStyle='rgba(43,27,61,.45)';G.lineWidth=6; for(const r of[34,64,96]){G.beginPath();G.arc(-14,-112,r,-2.7,.7);G.stroke();} shape('rgba(255,255,255,.4)',oval(4,-168,30,9,.25),0); });
  at(-84,-120,()=>{ const p=1+Math.sin(t*6)*.05; G.scale(p,p); shape('#ffb0c4',oval(0,0,28,32)); at(0,0,()=>{shape('#fff6d9',rr(-22,-7,44,14,6),3);shape('#fff6d9',rr(-7,-22,14,44,6),3);shape('#fff6d9',()=>G.rect(-8,-5,16,10),0)},.6); });
  shape(red,oval(52,-56,46,36),5); shape('rgba(255,255,255,.3)',oval(46,-78,22,6),0);
  for(const x of[42,72]){ shape(red,rr(x-4,-112,8,28,3),4); eye(x,-116+(dz?Math.sin(t*9+x)*4:0),12,.6,0,dz?'ko':0); if(!dz){G.lineWidth=5;G.beginPath();G.moveTo(x-11,-131+(x===42?-3:3));G.lineTo(x+11,-131+(x===42?3:-3));G.stroke();} }
  G.beginPath(); G.lineWidth=4; dz?G.arc(64,-38,8,Math.PI+.2,-.2):G.arc(64,-50,12,.2,Math.PI-.2); G.stroke();
  const up=tele&&b.next==='slam'?-46:tele?-14:Math.sin(walk*.5)*5;
  for(const [x,y,s] of[[24,-34,.7],[96,-52,1.1]]) at(x,y+up*s,()=>{ G.scale(s,s); shape(red,oval(0,0,32,27),5); shape(red,()=>{G.moveTo(8,-22);G.quadraticCurveTo(42,-46,52,-10);G.quadraticCurveTo(36,-16,24,-2);G.closePath()},5); shape(dk,()=>{G.moveTo(16,14);G.quadraticCurveTo(44,22,50,-2);G.quadraticCurveTo(34,0,24,2);G.closePath()},5); shape('rgba(255,255,255,.35)',oval(-8,-12,12,5,-.4),0); },dz?.7:tele?-.4:0);
}
function drawPuff(b,t){
  const dz=b.state==='dizzy', r=b.r, big=(r-60)/38, q=b.squash, c=b.flash>0?'#fff':'#ffc23d';
  G.scale(b.f*(1+q*.3),1-q*.3); G.rotate(b.state==='dive'?.9:Math.sin(t*2)*.06);
  at(-r+4,0,()=>{shape(b.flash>0?'#fff':'#ff7fa8',()=>{G.moveTo(6,-10);G.quadraticCurveTo(-26,-48,-46,-30);G.quadraticCurveTo(-28,0,-46,30);G.quadraticCurveTo(-26,48,6,10);G.closePath()},5); at(-22,0,()=>{shape('#fff6d9',rr(-13,-4,26,8,4),2.5);shape('#fff6d9',rr(-4,-13,8,26,4),2.5)},.6);},Math.sin(t*(dz?4:11))*.3);
  for(let i=0;i<14;i++){const a=i/14*TAU; at(Math.cos(a)*r*.93,Math.sin(a)*r*.93,()=>shape('#fff1c7',poly(0,-8,8+big*20,0,0,8),4),a);}
  const body=oval(0,0,r); shape(c,body,6); shade(body,()=>{shape('#fff4d6',oval(8,r*.75,r*1.05,r*.65),0);shape('rgba(224,110,20,.8)',()=>{for(const[x,y,s]of[[-30,-35,10],[-8,-48,8],[-42,-10,7]]){G.moveTo(x+s,y);G.arc(x,y,s,0,TAU)}},0)}); shape('rgba(255,255,255,.55)',oval(-r*.25,-r*.72,r*.3,r*.09,-.3),0);
  eye(r*.18,-r*.18,15,.6,.1,dz?'ko':0); eye(r*.68,-r*.18,13,.6,.1,dz?'ko':0);
  shape('#ff7fa8',oval(r*.52,r*.28,13,big>.4?5:10),4); shape(b.flash>0?'#fff':'#ff9d2e',()=>{G.ellipse(-r*.1,r*.25,20,12,.5+Math.sin(t*14)*.35,0,TAU)},4);
  at(r*.05,-r*1.02,()=>{shape('#ffe04a',poly(-20,4,-24,-20,-11,-9,0,-26,11,-9,24,-20,20,4),4);shape('#ff3d9a',oval(0,-6,4),0)},.05);
}
function drawBall(b,t){ const q=b.squash,r=b.r; G.scale(1+q*.4,1-q*.4); G.rotate(Math.sin(t*1.2)*.05); const o=oval(0,0,r); shape('#fff',o,6); shade(o,()=>{['#ff5c5c','#ffd23f','#5cc8f2'].forEach((c,i)=>shape(c,()=>{G.moveTo(-12,-20);G.arc(-12,-20,r*2,i*TAU/3,i*TAU/3+TAU/6);G.closePath()},4)); shape('rgba(43,27,61,.15)',oval(0,r*.95,r*1.1,r*.45),0)}); shape(b.flash>0?'#fff':'#fff6d9',oval(-12,-20,13),4); shape('rgba(255,255,255,.75)',oval(-r*.4,-r*.62,r*.22,r*.1,-.6),0); }
