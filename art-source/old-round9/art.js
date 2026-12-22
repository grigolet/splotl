// Small drawing helpers. Each function draws around its own origin on G, the current 2D context.
let INK = '#2b1b3d'; const TAU = Math.PI*2;
let G; // current 2D context
function shape(fill, path, lw=4){ LK.shape(fill, path, lw); } // the current look decides how a form is rendered
const oval = (x,y,a,b=a,rot=0)=>()=>G.ellipse(x,y,a,b,rot,0,TAU);
const poly = (...p)=>()=>{G.moveTo(p[0],p[1]); for(let i=2;i<p.length;i+=2)G.lineTo(p[i],p[i+1]); G.closePath();};
const rr = (x,y,w,h,r)=>()=>G.roundRect(x,y,w,h,r);
function at(x,y,fn,rot=0,sx=1,sy=sx){ G.save(); G.translate(x,y); G.rotate(rot); G.scale(sx,sy); fn(); G.restore(); }
const joint=(ax,ay,bx,by,l1,l2,dir)=>{ let dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy)||.01; const m=l1+l2-.05; if(d>m){dx*=m/d;dy*=m/d;d=m;} const a=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),b=Math.atan2(dy,dx); return[ax+Math.cos(b+dir*a)*l1,ay+Math.sin(b+dir*a)*l1,ax+dx,ay+dy]; }; // knee or elbow between two points
const CORE_ART={
  over(){ shape('#ff9d2e',star4(0,0,19,.3,.45),3); shape('#ffe04a',oval(0,0,8),2.5); },
  echo(){ for(const[x,c]of[[-9,'#3f6bff'],[1,'#19a8ff'],[11,'#d8f6ff']])shape(c,gem(x,0,9),2.6); },
  heavy(){ shape('#6a35ff',oval(0,0,16),3); shape('#d8f6ff',oval(-3,-4,7),0); line1(oval(0,0,21,6,-.4),3,'#ffe08a'); },
  close(){ shape('#ff5c5c',poly(3,-17,-11,3,-1,3,-4,17,12,-4,2,-4),3); } };
