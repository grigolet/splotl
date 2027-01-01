// Light in the world. The gradients live on small pictures in beamfx's cache. Only
// colours go in the keys, never a radius, an angle, the time or a screen position.
// Leave the middle empty so a face or a projectile can still be read through it.
function fxRim(x,y,w,h,c,a=.62){
  if(w<1||h<1||a<=0)return;
  const key='rim'+c, s=!HUE&&FXS[key]||fxPic(key,192,192,k=>{
    const d=k.createRadialGradient(96,96,0,96,96,96);
    for(const [p,o] of [[0,0],[.5,0],[.72,.14],[.81,.42],[.85,.78],[.89,.32],[1,0]])d.addColorStop(p,rgba(c,o));
    k.fillStyle=d; k.fillRect(0,0,192,192);
  });
  const o=G.globalAlpha; G.globalAlpha=o*Math.min(1,a);
  const smooth=G.imageSmoothingEnabled;
  if(w>178||h>178)G.imageSmoothingEnabled=true;
  w/=.85; h/=.85; G.drawImage(s,x-w,y-h,w*2,h*2);
  G.imageSmoothingEnabled=smooth; G.globalAlpha=o;
}
// A curved brush stroke, widest near its middle. Two cubics share the
// same endpoints. Keep thickness in world units even on a very flat ellipse.
function fxArc(x,y,w,h,a,len,size,c){
  if(size<=0||len<=0||w<1||h<1)return;
  const b=a+len,m=a+len*.5,u=Math.cos(a),v=Math.sin(a),s=Math.cos(b),t=Math.sin(b),
    k=4/3*Math.tan(len*.25),X=x+w*u,Y=y+h*v,A=x+w*s,B=y+h*t,
    x0=X-w*v*k,y0=Y+h*u*k,x1=A+w*t*k,y1=B-h*s*k,
    nx=h*Math.cos(m),ny=w*Math.sin(m),r=size*1.333/Math.sqrt(nx*nx+ny*ny);
  G.beginPath(); G.moveTo(X,Y); G.bezierCurveTo(x0,y0,x1,y1,A,B);
  G.bezierCurveTo(x1-nx*r,y1-ny*r,x0-nx*r*.72,y0-ny*r*.72,X,Y);
  G.fillStyle=c; G.fill();
}
// A streak with a broad head and pointed tail. No rotate/save or path closure allocation per spark.
function fxDash(x,y,X,Y,w,c){
  const u=X-x,v=Y-y,d=w*.6/(Math.sqrt(u*u+v*v)||1),a=x+u*.2,b=y+v*.2;
  G.beginPath(); G.moveTo(x,y); G.lineTo(a-v*d,b+u*d); G.lineTo(X,Y); G.lineTo(a+v*d,b-u*d);
  G.closePath(); G.fillStyle=c; G.fill();
}
// A travelling front with a cool underside and broken reflections. The
// underlying rim joins the strokes. A danger boundary is drawn separately.
function fxWave(x,y,w,h,c,a,size=4,light='#ffffff'){
  if(w<1||h<1||size<.1)return;
  const o=G.globalAlpha; G.globalAlpha=o*Math.min(1,size*.5);
  fxRim(x,y,w,h,c,.8);
  for(let i=0;i<3;i++){
    const b=a+i*TAU/3,l=i===1?1.52:1.9;
    G.globalAlpha=o*Math.min(.54,size*.22); fxArc(x,y+size*.38,w,h,b,l,size*1.45,INK);
    G.globalAlpha=o*Math.min(1,size*.6); fxArc(x,y,w,h,b,l,size,c);
    fxArc(x,y,w,h,b+.08,l*.65,size*.55,light);
  }
  G.globalAlpha=o;
}
function fxPool(x,y,r,c,a=1){
  fxGlow('#241638',x,y+4,r*1.25,r*.29,.65*a);
  fxGlow(c,x,y,r*1.1,r*.26,.78*a);
  fxGlow('#ffffff',x,y-1,r*.74,r*.095,.55*a);
}
// A sheaf of light pointing along +x. One hot crest, softer colour on
// its shadow side. Its ends are the ends of the ray.
function fxRay(l,w,c,light,t){
  if(l<1||w<.2)return;
  const o=G.globalAlpha; G.globalAlpha=o*.9;
  G.drawImage(fxBand(c),0,-w*2.15,l,w*4.3);
  G.globalAlpha=o*.46; fxDash(0,w*.5,l,w*.28,w*1.3,INK);
  G.globalAlpha=o; fxDash(0,w*.15,l,w*.12,w*1.64,c);
  fxDash(l,0,0,0,w*1.27,light);
  fxDash(0,-w*.16,l,0,w*.92,'#ffffff');
  if(w>4)fxStream(fxFlow(light,12),l,w*.94,fxT(t)*1250);
}

// A pair of leaves seen edge on. The curved panes fade towards the face.
// Moonlight breaks into facets, water curls back under itself. Painted once.
function fxShell(moonlit){
  const key=moonlit?'moonShell':'jadeShell';
  return !HUE&&FXS[key]||fxPic(key,148,192,k=>{
    k.translate(74,96);
    for(const d of [-1,1]){
      k.save(); k.scale(d,1);
      const dark=moonlit?'#302164':'#104554',mid=moonlit?'#90baff':'#45e2af',ice=moonlit?'#f7faff':'#e2fff0';
      const path=(c,p)=>{ k.beginPath(); p(); k.fillStyle=c; k.fill(); };
      const l=k.createLinearGradient(22,0,57,0);
      l.addColorStop(0,rgba(mid,0)); l.addColorStop(.55,rgba(mid,.26)); l.addColorStop(.88,rgba(mid,.85)); l.addColorStop(1,rgba(dark,.64));
      path(l,()=>{ k.moveTo(0,-75); k.bezierCurveTo(57,-52,87,27,0,73); k.quadraticCurveTo(35,0,0,-75); });
      const shade=k.createLinearGradient(20,-58,54,24);
      shade.addColorStop(0,rgba(dark,0)); shade.addColorStop(.8,rgba(dark,.7)); shade.addColorStop(1,rgba(dark,0));
      path(shade,()=>{ k.moveTo(3,-76); k.bezierCurveTo(70,-40,72,30,7,70); k.bezierCurveTo(62,25,66,-33,3,-76); });
      if(moonlit){
        path('#eefaffb0',()=>{ k.moveTo(13,-66); k.lineTo(52,-24); k.lineTo(55,4); k.lineTo(43,-26); });
        path('#9788e7ae',()=>{ k.moveTo(51,-19); k.lineTo(55,6); k.lineTo(36,45); k.lineTo(43,14); });
        path('#d2eeffbf',()=>{ k.moveTo(55,6); k.lineTo(44,37); k.lineTo(9,65); k.lineTo(36,35); });
      }else{
        path('#23c7a2c2',()=>{ k.moveTo(0,73); k.quadraticCurveTo(49,39,51,-11); k.bezierCurveTo(62,23,36,64,0,73); });
        path('#96ffcea0',()=>{ k.moveTo(20,54); k.quadraticCurveTo(38,25,36,14); k.quadraticCurveTo(44,34,20,54); });
      }
      path(d<0?ice:mid,()=>{ k.moveTo(4,-73); k.quadraticCurveTo(52,-47,53,-5); k.quadraticCurveTo(45,-42,4,-73); });
      path(d>0?ice:mid,()=>{ k.moveTo(50,-4); k.quadraticCurveTo(54,44,0,71); k.quadraticCurveTo(48,39,50,-4); });
      path(ice,()=>{ k.moveTo(53,0); k.quadraticCurveTo(61,14,42,38); k.quadraticCurveTo(54,18,53,0); });
      k.restore();
    }
  });
}
function fxShellLight(x,y,k,t,moonlit){
  if(k<.02)return;
  const T=fxT(t),c=moonlit?'#aabaff':'#5affce';
  G.save(); G.translate(x,y); G.scale(k,k);
  G.drawImage(fxShell(moonlit),-74,-96);
  for(let i=0;i<4;i++){
    const d=i%2?1:-1,q=(T*.46+i*.25)%1,Y=63-q*124,X=d*(53-Y*Y*.009+(i<2?0:6)),
      z=Math.sin(q*Math.PI)*(i<2?9:5);
    fxGlow(c,X,Y,15,23,z*.08);
    if(moonlit||i===0)paint1('#ffffff',star4(X,Y,z,0,.32));
    else paint1('#ebfff5',oval(X,Y,z*.45,z*.7,.3*d));
  }
  G.restore();
}

// Shared renderer for the queue's plain rings, blasts and plasma rifts.
// drawRing calls q.fn(k,age) with the ring itself as the receiver.
function fxRipple(k){
  const q=this,x=q.x,y=q.y,o=1-k,r=q.r*(.35+.65*Math.sqrt(k));
  G.globalAlpha*=1-k*k;
  if(q.n!==undefined){
    const e=eo(k),R=q.r*(.4+e),S=q.r*(.2+e*1.4);
    fxWave(x,y,R,R,PLASMA[4],k,7*o);
    fxRim(x,y,S,S,PLASMA[Math.min(4,q.n)],o);
    paint1('#ffffff',star4(x,y,q.r*(1.1-k),y,.18));
    return;
  }
  fxWave(x,y,r,r,q.c,k+x,8*o+.5);
  if(q.kind==='blast'){
    fxGlow(q.c,x,y,r*1.2,r*1.2,o);
    for(let i=0;i<10;i++){
      const a=i*TAU/10,u=r*Math.cos(a),v=r*Math.sin(a),l=1+.12*Math.sin(i*5+x);
      fxDash(x+u*.48,y+v*.48,x+u*l,y+v*l,r*.29*o,q.c);
    }
    fxGlow('#ffffff',x,y,r*.65,r*.65,o);
  }
}

// Warnings retain a continuous high-contrast boundary. The travelling
// glints are decoration inside that boundary, never the indication of range.
function fxWarningOval(x,y,w,h,c,t,lw=4){
  if(w<=0||h<=0)return;
  fxRim(x,y,w,h,c,.78);
  G.beginPath(); G.ellipse(x,y,w,h,0,0,TAU);
  G.lineWidth=lw+3.6; G.strokeStyle=INK; G.stroke();
  G.lineWidth=lw; G.strokeStyle=c; G.stroke();
  for(let i=0;i<3;i++)fxArc(x,y,w,h,fxT(t)*1.6+i*TAU/3,1.26,lw*.95,'#ffffff');
}
// The original danger rectangle and its pulsing fill, with a bright lip on
// the attack side and a darker inset edge. Also works on vertical columns.
function fxWarningArea(x,y,w,h){
  if(w<=0||h<=0)return;
  const s=FXS.warning||fxPic('warning',2,96,k=>{
    const d=k.createLinearGradient(0,0,0,96);
    for(const [p,col] of [[0,'#ffb35e'],[.08,'#ff712e9c'],[.5,'#ff303000'],[.94,'#78072390'],[1,'#4a0a18']])d.addColorStop(p,col);
    k.fillStyle=d; k.fillRect(0,0,2,96);
  });
  G.fillStyle='#ff3030'; G.fillRect(x,y,w,h); G.drawImage(s,x,y,w,h);
}
