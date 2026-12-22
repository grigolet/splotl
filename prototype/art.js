// Small drawing helpers. Each function draws around its own origin on G, the current 2D context.
let INK = '#2b1b3d'; const TAU = Math.PI*2;
let G; // current 2D context
function shape(fill, path, lw=4){ LK.shape(fill, path, lw); } // the current look decides how a form is rendered
const oval = (x,y,a,b=a,rot=0)=>()=>G.ellipse(x,y,a,b,rot,0,TAU);
const poly = (...p)=>()=>{G.moveTo(p[0],p[1]); for(let i=2;i<p.length;i+=2)G.lineTo(p[i],p[i+1]); G.closePath();};
const rr = (x,y,w,h,r)=>()=>G.roundRect(x,y,w,h,r);
function at(x,y,fn,rot=0,sx=1,sy=sx){ G.save(); G.translate(x,y); G.rotate(rot); G.scale(sx,sy); fn(); G.restore(); }
const joint=(ax,ay,bx,by,l1,l2,dir)=>{ let dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy)||.01; const m=l1+l2-.05; if(d>m){dx*=m/d;dy*=m/d;d=m;} const a=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),b=Math.atan2(dy,dx); return[ax+Math.cos(b+dir*a)*l1,ay+Math.sin(b+dir*a)*l1,ax+dx,ay+dy]; }; // knee or elbow between two points
const CORE_ART={over:()=>icon('over',44),echo:()=>icon('echo',44),heavy:()=>icon('heavy',44),close:()=>icon('close',44)};
