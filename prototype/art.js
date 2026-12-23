// Small drawing helpers. Each function draws around its own origin on G, the current 2D context.
let INK = '#2b1b3d'; const TAU = Math.PI*2;
let G; // current 2D context
function shape(fill, path, lw=4){ LK.shape(fill, path, lw); } // the current look decides how a form is rendered
const oval = (x,y,a,b=a,rot=0)=>()=>G.ellipse(x,y,a,b,rot,0,TAU);
const poly = (...p)=>()=>{G.moveTo(p[0],p[1]); for(let i=2;i<p.length;i+=2)G.lineTo(p[i],p[i+1]); G.closePath();};
const rr = (x,y,w,h,r)=>()=>G.roundRect(x,y,w,h,r);
function at(x,y,fn,rot=0,sx=1,sy=sx){ G.save(); G.translate(x,y); G.rotate(rot); G.scale(sx,sy); fn(); G.restore(); }
const joint=(ax,ay,bx,by,l1,l2,dir)=>{ let dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy)||.01; const m=l1+l2-.05; if(d>m){dx*=m/d;dy*=m/d;d=m;} const a=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),b=Math.atan2(dy,dx); return[ax+Math.cos(b+dir*a)*l1,ay+Math.sin(b+dir*a)*l1,ax+dx,ay+dy]; }; // knee or elbow between two points
// The signs of the cores, drawn in plain shapes: 44 wide. Warm ones do damage, cool ones support
const sign=(c,...L)=>()=>{ for(const[p,k]of L)shape(k||c,p,3); };
const CORE_ART={ tempo:()=>{ for(const[x,c]of[[-11,'#d8602a'],[0,'#ff9d2e'],[11,'#ffe08a']])shape(c,poly(x-8,-15,x,-15,x+9,0,x,15,x-8,15,x,0),3); }, deadeye:()=>{ line1(()=>G.arc(0,0,13,0,TAU),9,INK); line1(()=>G.arc(0,0,13,0,TAU),4,'#ffd23f'); for(let i=0;i<4;i++)at(0,0,()=>shape('#ffd23f',poly(-3,-21,3,-21,2,-9,-2,-9),2.4),i*TAU/4); paint1('#ff5c5c',oval(0,0,4)); },
  hunter:()=>[['#ffc12e',0,-12],['#4fe0e8',12,0],['#c25ee2',0,12],['#ff8fe8',-12,0]].forEach(([c,x,y])=>shape(c,poly(x,y-9,x+9,y,x,y+9,x-9,y),2.6)), rush:()=>shape('#ff6b4a',poly(4,-21,-14,4,-3,4,-6,21,14,-6,3,-6),3),
  siege:()=>{ shape('#c9702e',poly(-19,2,-5,-12,9,2,-5,16),3); shape('#ffe08a',poly(0,-14,14,-20,20,-14,14,0,8,-4,-6,10,-10,6,4,-8),3); }, arsenal:()=>{ for(const[x,y]of[[-12,2],[0,-3],[12,2]]){ shape('#d8602a',()=>G.rect(x-5,y-1,10,17),2.8); shape('#ffd23f',poly(x-5,y-1,x-4,y-10,x,y-16,x+4,y-10,x+5,y-1),2.8); } },
  banner:()=>{ shape('#b8c4dc',()=>G.rect(-15,-20,4,40),2.6); shape('#5f8bff',poly(-11,-18,18,-18,10,-6,18,6,-11,6),3); paint1('#dff4ff',star4(-1,-6,7,0,.36)); }, supply:()=>{ shape('#3f8f9f',()=>G.rect(-18,-8,36,24),3); shape('#7fe0e8',poly(-18,-8,-12,-17,12,-17,18,-8),3); paint1('#ffffff',()=>{ G.rect(-2.5,-3,5,15); G.rect(-7.5,2,15,5); }); },
  catalyst:()=>{ shape('#2f9e78',poly(0,-20,17,-10,17,10,0,20,-17,10,-17,-10),3); shape('#d2ffe6',star4(0,0,13,0,.34),2.4); }, volley:()=>{ for(const[x,y]of[[-11,6],[0,-2],[11,6]]){ shape('#7fd6ff',()=>{G.moveTo(x-5,y+12);G.lineTo(x-5,y-7);G.quadraticCurveTo(x,y-20,x+5,y-7);G.lineTo(x+5,y+12);G.closePath();},2.8); paint1('#ffffff',()=>G.rect(x-3,y-4,2,12)); } },
  chorus:()=>{ shape('#9fb4ff',poly(-8,-6,-2,-6,7,-14,7,14,-2,6,-8,6),2.8); for(const r of[12,19]){ line1(()=>G.arc(4,0,r,-.8,.8),7,INK); line1(()=>G.arc(4,0,r,-.8,.8),3.2,'#dff4ff'); } }, baton:()=>{ shape('#a5ec4d',poly(-19,-9,4,-9,4,-17,19,-5,4,1,4,-3,-19,-3),2.8); at(0,0,()=>shape('#dffff0',poly(-19,-9,4,-9,4,-17,19,-5,4,1,4,-3,-19,-3),2.8),Math.PI); } };
