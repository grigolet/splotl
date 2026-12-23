// Living portraits: the painted heroes of the menus breathe, blink and enter with a drawn move of their own.
// One small WebGL canvas bends the painting (weights: art-source/anim.py) and snaps the result to the palette of the menus. Everything round the figure is drawn in 2D.
// All positions are on the sheet of the figure, 600 wide and 1000 high.
//  breath: [seconds per breath, how far the shoulders rise, where the chest is x,y,radius]. sway: how far hair and cloth swing. float: hangs in the air and drifts
const LIVELY={
 ilvara:{breath:[3.9,6.5,335,270,120],sway:15,float:0,glow:'#8a1f2c'}, nyra:{breath:[4.8,5,345,290,110],sway:19,float:9,glow:'#4f6fa8'}, lumi:{breath:[4.2,5,340,350,110],sway:14,float:7,glow:'#6b35a0'},
 rhea:{breath:[3.4,6.5,350,260,110],sway:20,float:0,glow:'#a06a1c'}, oren:{breath:[3.9,7,305,270,130],sway:9,float:0,glow:'#6a3f86'}, tali:{breath:[4.4,5,300,260,100],sway:14,float:0,glow:'#2a7a5c'} };
// The introductions. f: [second, drawing] (drawings 0 to 9 on the intro sheet). hit: the moment of the strike. end: from here the last drawing turns into the painting. voice: when the hero speaks. zoom: the view goes from here to its place
const ENTER={
 ilvara:{f:[[0,0],[.16,1],[.42,2],[.47,3],[.62,4],[.95,5],[1.02,6],[1.14,7],[1.26,8],[1.38,9]],hit:.47,end:1.46,voice:.2,zoom:.8},
 nyra:{f:[[0,0],[.26,1],[.42,2],[.54,3],[.66,4],[.84,5],[1.14,6],[1.28,7],[1.4,8],[1.52,9]],hit:.68,end:1.6,voice:.3,zoom:.82},
 lumi:{f:[[0,0],[.24,1],[.31,2],[.38,3],[.47,4],[.8,5],[.94,6],[1.08,7],[1.24,8],[1.36,9]],hit:.47,end:1.44,voice:.36,zoom:.82},
 rhea:{f:[[0,0],[.2,1],[.36,2],[.44,3],[.62,4],[.7,5],[.98,6],[1.14,7],[1.24,8],[1.34,9]],hit:.7,end:1.42,voice:.4,zoom:.84},
 oren:{f:[[0,0],[.18,1],[.25,2],[.32,3],[.41,4],[.5,5],[.68,6],[1.06,7],[1.2,8],[1.32,9]],hit:.68,end:1.4,voice:.5,zoom:.82},
 tali:{f:[[0,0],[.3,1],[.42,2],[.52,3],[.6,4],[.69,5],[1.04,6],[1.16,7],[1.28,8],[1.4,9]],hit:.69,end:1.48,voice:.42,zoom:.84} };
const EYE0=[0,0,0,0,1,1];

/* ---------- the shader ---------- */
let bender; // {fig, snap, c} or null when the phone cannot do it: then the pictures stand still as before
function getBender(){ if(bender!==undefined)return bender; bender=null; try{ const c=document.createElement('canvas'),gl=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false}); if(!gl)return null;
  const make=(t,s)=>{ const o=gl.createShader(t); gl.shaderSource(o,s); gl.compileShader(o); if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o)); return o; };
  const prog=f=>{ const p=gl.createProgram(); gl.attachShader(p,make(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}')); gl.attachShader(p,make(gl.FRAGMENT_SHADER,'precision highp float;varying vec2 u;'+f)); gl.bindAttribLocation(p,0,'p'); gl.linkProgram(p); if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)); const L={}; return{p,at:n=>L[n]??(L[n]=gl.getUniformLocation(p,n))}; };
  // Where does the colour of this pixel come from? The weights say how far this place has moved. d: breath, extra lift and drift of the head, sway, phase of the sway
  const F=prog(`uniform sampler2D t,w;uniform vec4 v,d,chest,eye,lid;uniform vec3 who,wipe;uniform vec2 up;uniform vec3 tint;
   float s(float x){return clamp(x,0.,1.);}
   void main(){vec2 p=v.xy+u*v.zw; vec3 m=texture2D(w,vec2((who.x+clamp(p.x/600.,.006,.994))/6.,clamp(p.y/1000.,.004,.996))).rgb;
    float sw=m.b*m.b*(.35+.65*m.b); vec2 o=vec2(d.z*m.g,-d.x*m.r-d.y*m.g);
    float a=d.w-p.y*.0085-p.x*.004; o+=sw*who.y*vec2(sin(a)+.35*sin(a*2.3+1.),.45*sin(a*1.7+.6)); o.x+=sw*who.z;
    vec2 q=p-chest.xy; float r=dot(q,q)/(chest.z*chest.z); o.x+=q.x*chest.w*exp(-r)*(1.-m.g); o+=up; p-=o;
    if(p.x<0.||p.y<0.||p.x>600.||p.y>1000.){gl_FragColor=vec4(0.);return;}
    vec4 c=texture2D(t,vec2(p.x/600.,p.y/1000.*(1200./1312.)));
    if(lid.w>0.){vec2 e=(p-eye.xy)/eye.zw; if(e.x>0.&&e.y>0.&&e.x<1.&&e.y<1.){vec4 l=texture2D(t,vec2((2.+(lid.w>1.5?360.:0.)+e.x*lid.x)/720.,(1202.+e.y*lid.y)/1312.)); c.rgb=mix(c.rgb,l.rgb,l.a);}}
    float y=wipe.x-(p.x*wipe.y+p.y*wipe.z); float k=step(0.,y); float g=(1.-s(y/70.))*k; c.rgb=mix(c.rgb,tint,g*g*.95); gl_FragColor=vec4(c.rgb*c.a,c.a)*k; }`);
  // The palette: same table and the same fine pattern as snapCanvas in looks.js
  const S=prog(`uniform sampler2D t,w;uniform vec2 z; float b2(vec2 a){a=floor(mod(a,2.));return a.x*2.+a.y*3.-a.x*a.y*4.;}
   void main(){vec2 g=floor(u*z); float o=(b2(g)*4.+b2(floor(g/2.)))/16.-.47; vec3 c=floor(clamp(texture2D(t,u).rgb*255.+o*7.,0.,255.)/4.+.01); float h=floor(c.g/8.); gl_FragColor=vec4(texture2D(w,vec2((c.g-h*8.)*64.+c.b+.5,c.r*8.+h+.5)/512.).rgb,1.);}`);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const tex=(src,near)=>{ const o=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,o); for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,near?gl.NEAREST:gl.LINEAR],[gl.TEXTURE_MAG_FILTER,near?gl.NEAREST:gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,a,b); if(src)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src); return o; };
  const lut=tex(null,1); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,512,512,0,gl.RGBA,gl.UNSIGNED_BYTE,lutFor('ui')); const scene=tex(null,1);
  const go=(P,W,H,a,b)=>{ if(c.width!==W||c.height!==H){ c.width=W; c.height=H; } gl.viewport(0,0,W,H); gl.useProgram(P.p); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,b); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,a); gl.uniform1i(P.at('t'),0); gl.uniform1i(P.at('w'),1); };
  c.addEventListener('webglcontextlost',()=>{ bender=null; });
  bender={c,tex,fig(W,H,T,M,U){ go(F,W,H,T,M); for(const n in U)gl['uniform'+U[n].length+'fv'](F.at(n),U[n]); gl.drawArrays(gl.TRIANGLES,0,3); return c; },
   snap(src){ go(S,src.width,src.height,scene,lut); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src); gl.uniform2f(S.at('z'),src.width,src.height); gl.drawArrays(gl.TRIANGLES,0,3); return c; } }; }catch(e){ console.warn('portraits stand still',e); bender=null; } return bender; }

/* ---------- pictures ---------- */
const POR={live:{},intro:{},all:{},comp:null,turn:0,cost:2,warm:0};
const loadPic=(box,id,src,ready)=>{ if(box[id])return box[id]; const i=new Image(); box[id]={i,ok:false}; i.onload=()=>{ box[id].ok=true; ready&&ready(box[id]); }; i.onerror=()=>{ box[id].bad=true; }; i.src=src; return box[id]; };
const liveOf=id=>loadPic(POR.live,id,'img/live-'+id+'.webp',q=>{ const B=getBender(); if(B)q.t=B.tex(q.i); }), introOf=id=>loadPic(POR.intro,id,'img/intro-'+id+'.webp'), bendMap=()=>loadPic(POR.live,'map','img/live-weights.png',q=>{ const B=getBender(); if(B)q.t=B.tex(q.i); });
// A portrait is one canvas that is used again and again, so nothing jumps when a page is built anew. frame: [left to right, top to bottom, zoom], like photo() in menu.js
function portrait(id,where,...frame){ if(!getBender())return photo('img/full-'+id+'.webp',...frame); const key=where+id; let q=POR.all[key]; if(!q){ const c=el('canvas','photo live'); q=POR.all[key]={id,where,c,t:Math.random()*9,in:null,seen:-9,shown:0,gust:0,gustT:0,blink:2+Math.random()*3}; if(where==='po')c.onclick=()=>enterNow(q,1); } q.frame=frame; q.done=''; liveOf(id); bendMap(); if(!still)introOf(id); requestAnimationFrame(()=>livePortraits(performance.now(),1)); return q.c; }
function enterNow(q,loud,wait=0){ if(still)return; q.in={t:-wait,loud,said:false}; }
function heroSpeaks(id){ if(!ac||ac.state!=='running'||!AU.ix||!AU.buf.voice)return; const i=voicePick(id+'.enter'); if(i<0)return; quietHeroes(); const q=playClip('voice',AU.ix.voice[id+'.enter'][i],{name:'voice'}); q.rank=1; q.who=id; AU.voice=q; }

/* ---------- every frame of the menus ---------- */
// At most two portraits are drawn per frame of the screen: introductions first and at full speed, breathing figures take turns, each about 30 times a second.
function livePortraits(now,first){ const D=cv.width/innerWidth, n=px?Math.max(1,Math.round(px*scale)):1, L=[]; let fresh=0; const map=bendMap();
  for(const k in POR.all){ const q=POR.all[k],c=q.c; if(!c.isConnected||!c.clientWidth)continue; const pic=liveOf(q.id), dt=clamp((now-q.shown)/1000,0,.15);
    if(now-q.seen>250&&!still){ if(q.where==='po')enterNow(q,1); else if(!q.met){ q.met=true; enterNow(q,0,fresh++*.32); } } q.seen=now; q.pic=pic; const w=Math.round(c.clientWidth*D/n),h=Math.round(c.clientHeight*D/n); q.w=w; q.h=h;
    if(still){ const key=w+'x'+h+LK.id+pic.ok+map.ok; if(q.done!==key){ q.done=key; q.t=0; paintPortrait(q,map); } continue; }
    L.push(q); q.dt=dt; }
  if(!L.length||first&&still)return; const busy=L.filter(q=>q.in), rest=clamp(POR.cost*5,28,120), calm=L.filter(q=>!q.in&&(first||now-q.shown>rest)).sort((a,b)=>a.shown-b.shown); // a slow phone draws the breathing less often: about a fifth of its time at most
  const todo=busy.length>2?busy.filter((q,i)=>i!==POR.turn%busy.length):[...busy]; if(todo.length<2&&calm.length)todo.push(calm[0]); POR.turn++;
  for(const q of todo){ const a=performance.now(); q.shown=now; stepPortrait(q,q.dt); paintPortrait(q,map); if(!q.in)POR.cost+=(performance.now()-a-POR.cost)*.1; }
  // while somebody looks at the hero page, the other heroes are fetched one after the other
  if(L[0].where==='po'&&!L[0].in&&now>POR.warm){ POR.warm=now+900; const id=CREW.find(h=>!POR.live[h]||!POR.live[h].ok&&!POR.live[h].bad); if(id)liveOf(id); else { const e=CREW.find(h=>!POR.intro[h]); if(e)introOf(e); } } }
function stepPortrait(q,dt){ q.t+=dt; q.gust*=Math.exp(-dt*1.9); q.gustT=(q.gustT||0)+dt; if((q.blink-=dt)<-.17)q.blink=Math.random()<.16?.12:2.4+Math.random()*3.6; const e=q.in; if(!e)return; const E=ENTER[q.id],s=introOf(q.id); if(e.t<=0&&(!s.ok||!q.pic.ok)&&!s.bad){ e.wait=(e.wait||0)+dt; if(e.wait>2.5&&q.pic.ok)q.in=null; return; } if(s.bad){ q.in=null; return; }
  const was=e.t; e.t+=dt; if(e.loud&&!e.said&&e.t>=E.voice){ e.said=true; heroSpeaks(q.id); } if(was<E.end&&e.t>=E.end){ q.gust=1; q.gustT=0; q.t=0; } if(e.t>E.end+.95){ q.in=null; q.blink=.5; } }
const ease3=k=>k*k*(3-2*k);
function paintPortrait(q,map){ const B=getBender(),{id,w:W,h:H,c}=q; if(!B||!W||!H)return; if(c.width!==W||c.height!==H){ c.width=W; c.height=H; c.style.imageRendering=px?'pixelated':'auto'; } const k0=POR.comp||(POR.comp=document.createElement('canvas')); if(k0.width!==W||k0.height!==H){ k0.width=W; k0.height=H; } const k=k0.getContext('2d'), o=G, V=LIVELY[id], col=HEROES[id].col, E=ENTER[id], e=q.in, t=e?e.t:9;
  const[fx=.5,fy=.1,zoom=1]=q.frame, s0=Math.max(W/840,H/1400)*zoom*1.4, X0=(W-600*s0)*fx, Y0=fy<0?-fy*H:(H-1000*s0)*fy; // the place of the figure, as photo() would put it
  let z=1; if(e){ const a=ease3(clamp((t-E.hit+.06)/(E.end-E.hit+.3),0,1)); z=E.zoom+(1-E.zoom)*a; z*=1+.05*Math.exp(-Math.max(0,t-E.hit)*9)*(t>E.hit?1:0); } const s=s0*z, ax=W*.5, ay=H*.2, x0=ax+(X0-ax)*z, y0=ay+(Y0-ay)*z;
  G=k; k.setTransform(1,0,0,1,0,0); k.globalAlpha=1; k.imageSmoothingEnabled=true; k.imageSmoothingQuality='high';
  // behind: the old dark ground, and a slow light in the colour of the hero
  k.fillStyle='#20202a'; k.fillRect(0,0,W,H); const pulse=.5+.5*Math.sin(q.t*TAU/V.breath[0]*.5), gl=k.createRadialGradient(x0+310*s,y0+330*s,0,x0+310*s,y0+330*s,470*s); gl.addColorStop(0,V.glow); gl.addColorStop(.45,V.glow+'88'); gl.addColorStop(1,V.glow+'00'); k.globalAlpha=.34+.12*pulse+(e?.3*Math.exp(-Math.abs(t-E.hit)*3):0); k.fillStyle=gl; k.fillRect(0,0,W,H); k.globalAlpha=1;
  const place=()=>k.setTransform(s,0,0,s,x0,y0); place(); motes(id,q.t,0); if(e&&t>0)INTROFX[id](t,0,E); place();
  if(e&&t<E.end+.36&&t>=0&&introOf(id).ok)introFrame(q,t,E,k,s,x0,y0); if(e?t>=E.end:1)if(q.pic.ok&&map.ok&&q.pic.t&&map.t){ // the painting, bent by breath and wind
    const b=V.breath, T=still?0:q.t, ph=T*TAU/b[0], up=.5-.5*Math.cos(ph-.35*Math.sin(ph)), late=.5-.5*Math.cos(ph-.75), g=q.gust, wind=V.sway*(.72+.28*Math.sin(T*.43))*(1+g*1.1), sh=still||q.blink>0||!LIVE[id].eye?0:q.blink>-.045||q.blink<-.125?1:2, wp=e?clamp((t-E.end)/.34,0,1):1, M=still?0:1;
    const fig=B.fig(W,H,q.pic.t,map.t,{v:[-x0/s,-y0/s,W/s,H/s],d:[up*b[1]*M,(late*.45+.1*Math.sin(T*.6))*b[1]*M,(Math.sin(T*.52)*1.6+g*3*Math.sin(q.gustT*5))*M,T*1.75],who:[IDX[id],wind*M,(Math.sin(T*.8)*V.sway*.25+g*V.sway*1.5*Math.cos((q.gustT||0)*5.2))*M],chest:[b[2],b[3],b[4],up*.02*M],up:[V.float*.35*Math.sin(T*.7)*M,V.float*Math.sin(T*1.05)*M],eye:LIVE[id].eye?LIVE[id].eye.slice(0,4):EYE0.slice(0,4),lid:LIVE[id].eye?[LIVE[id].eye[4],LIVE[id].eye[5],0,sh]:[1,1,0,0],wipe:e?[wipeAt(wp),WIPE[0],WIPE[1]]:[9999,0,0],tint:LIGHT3[id]});
    k.setTransform(1,0,0,1,0,0); k.drawImage(fig,0,0); place(); }
  if(e&&t>0)INTROFX[id](t,1,E); place(); motes(id,q.t,1); k.setTransform(1,0,0,1,0,0); G=o; k.globalAlpha=1; const v=c.getContext('2d'); v.imageSmoothingEnabled=false; v.drawImage(px?B.snap(k0):k0,0,0); }
// The light that turns the last drawing into the painting runs over the figure from the lower left to the upper right
const WIPE=[.45,-1], wipeAt=k=>-1040+1400*k, IDX=Object.fromEntries('ilvara nyra lumi rhea oren tali'.split(' ').map((h,i)=>[h,i])), LIGHT3={ilvara:[1,.93,.66],nyra:[.93,.97,1],lumi:[.93,.8,1],rhea:[1,.95,.7],oren:[.87,.96,1],tali:[.86,1,.92]};
function introFrame(q,t,E,k,s,x0,y0){ const d=LIVE[q.id],im=introOf(q.id).i,F=E.f; let i=0; while(i<F.length-1&&F[i+1][0]<=t)i++; const age=t-F[i][0], next=F[i+1]?F[i+1][0]:E.end, draw=(j,dx=0,dy=0,sx=1,sy=1,sk=0)=>{ const[x,y,w,h,ox,oy]=d.f[j], fy=970; k.setTransform(s*sx,0,s*sk,s*sy,x0+(300*(1-sx)-fy*sk+dx)*s,y0+(fy*(1-sy)+dy)*s); k.drawImage(im,x,y,w,h,ox,oy,w*d.k,h*d.k); };
  k.save(); if(t>=E.end){ const c=wipeAt(clamp((t-E.end)/.34,0,1)); k.setTransform(s,0,0,s,x0,y0); k.beginPath(); const y=x=>x*WIPE[0]-c; k.moveTo(-900,-900); k.lineTo(1500,-900); k.lineTo(1500,y(1500)); k.lineTo(-900,y(-900)); k.closePath(); k.clip(); }
  // the first drawing grows out of the dark; between fast drawings the old one stays as a pale shadow for a moment
  const inn=clamp(t/.12,0,1), fast=next-F[i][0]<.13||F[i][0]===E.hit; if(i&&age<.075&&fast){ k.globalAlpha=.42*(1-age/.075); draw(F[i-1][1]); k.globalAlpha=1; }
  const hold=clamp(age/(next-F[i][0]),0,1), kick=F[i][0]===E.hit?1:.32, b=kick*.055*Math.exp(-age*15)*Math.cos(age*36), slow=(next-F[i][0]>.2?1:.35), push=hold*slow; // lands like rubber, then keeps moving a little
  k.globalAlpha=inn; draw(F[i][1],0,LIVELY[q.id].float?-push*7:0,1-b*.6,1+b+(t<E.hit?-push*.012:push*.006),(t<E.hit?1:-1)*push*.008); k.restore(); k.globalAlpha=1; }

/* ---------- what floats round a figure, always ---------- */
// No memory: the place of every speck follows from the time alone
function motes(id,t,front){ if(still)return; const n=9; for(let i=0;i<n;i++){ if((i%3===0)!==!!front)continue; const r=((i*.6180339+.13)%1), v=.05+.035*((i*.37)%1), u=(t*v+i*.279)%1, o=Math.min(1,u*5,(1-u)*4), up=id!=='tali'&&id!=='nyra', y=up?1000-u*1000:u*1000-40, x=20+r*560+Math.sin(t*.7+i*2)*26; alpha(o*(front?.95:.7),()=>{ const z=(front?1.25:.9)*(1+.25*Math.sin(t*3+i));
   if(id==='ilvara')paint1(i%2?'#ffc12e':'#e8333c',gem(x,y,5*z,Math.PI/2+Math.sin(t+i)*.4)); if(id==='nyra')paint1(i%2?'#cfe0ff':'#ffffff',star4(x,y,11*z,0,.22)); if(id==='rhea')paint1(i%2?DAWN.mid:DAWN.pale,oval(x,y,4.2*z)); if(id==='oren')paint1(i%2?GLASS.pale:GLASS.mid,()=>lozengeAt(x,y,5*z*Math.abs(Math.cos(t*1.4+i)),9*z));
   if(id==='lumi'){ paint1('#8d4dbf',oval(x,y,7*z)); paint1('#ecc8ff',oval(x-1,y-1,3.6*z)); } if(id==='tali')at(x,y,()=>paint1(i%2?'#7fe0b0':'#eafff2',leaf(3.6*z,9*z)),t*1.3+i,Math.cos(t*1.7+i)); }); } }
const lozengeAt=(x,y,w,h)=>{G.moveTo(x,y-h);G.lineTo(x+w,y);G.lineTo(x,y+h);G.lineTo(x-w,y);G.closePath();};

/* ---------- what belongs to each introduction. front: over the figure or behind it ---------- */
const arcBand=(x,y,r,a0,a1,w,c)=>paint1(c,()=>{ const n=14; for(let i=0;i<=n;i++){ const q=i/n,a=a0+(a1-a0)*q; G.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r); } for(let i=n;i>=0;i--){ const q=i/n,a=a0+(a1-a0)*q,z=r-w*Math.sin(q*Math.PI)*(.35+.65*q); G.lineTo(x+Math.cos(a)*z,y+Math.sin(a)*z); } G.closePath(); }); // a crescent, thick in the middle
const sparks=(x,y,t,n,r,c,d=.5,sq=1)=>{ if(t<0||t>d)return; const e=eo(t/d); for(let i=0;i<n;i++){ const a=i*2.399+.4,l=r*(.45+.55*((i*.618)%1))*e; paint1(c[i%c.length],star4(x+Math.cos(a)*l,y+Math.sin(a)*l*sq+90*(t/d)**2,15*(1-t/d)+1,a,.3)); } };
const INTROFX={
 // three blades fan out behind her, and the cut of her arm stays in the air
 ilvara(t,front,E){ const h=t-E.hit; if(!front){ if(h>-.05){ const e=pop(clamp((h+.05)/.3,0,1)), out=clamp((t-E.end-.1)/.5,0,1); for(let i=0;i<5;i++){ const a=(i-2)*.47, r=(i===2?345:i%2?375:350)*e+240*out; alpha(1-out,()=>at(325+Math.sin(a)*r,345-Math.cos(a)*r,()=>sx('blade',i===2?.8:.68),a+Math.PI)); } for(const[r,w,c]of[[232,9,'#ffc12e'],[214,4,'#d8323c']])alpha(1-out,()=>line1(()=>G.arc(325,345,r*e,Math.PI*(1.5-.62*e),Math.PI*(1.5+.62*e)),w,c)); } }
  else { if(h>-.05&&h<.3){ const k=clamp((h+.05)/.13,0,1),o=1-clamp((h-.06)/.22,0,1); const a1=.55-k*2.75, a0=a1+1.9*k*o+.05; alpha(o*1.4,()=>{ arcBand(300,330,400,a0,a1,120*o,'#d8323c'); arcBand(300,330,396,a0,a1,72*o,'#ffc12e'); arcBand(300,330,392,a0,a1,30*o,'#fff6d0'); }); } sparks(120,30,h,12,300,['#ffc12e','#fff0b8','#e8333c'],.7); } },
 // the moon climbs between her hands to its place over her head
 nyra(t,front,E){ const u=ease3(clamp((t-.2)/(E.hit-.1),0,1)), out=clamp((t-E.end)/.7,0,1); if(!front){ const y=720-u*630, r=.35+.75*u; if(t>.12)alpha((1-out)*clamp((t-.12)*6,0,1),()=>{ alpha(.35,()=>paint1('#aecfe0',oval(320,y,210*r*1.25))); at(320,y,()=>sx('moon',.92*r)); }); const h=t-E.hit; if(h>0&&h<.7){ const e=eo(h/.7); line1(oval(320,90,230+330*e),14*(1-e)+.5,'#cfe0ff'); } }
  else { for(let i=0;i<6;i++){ const d=i%2?1:-1, j=i>>1, k=eo(clamp((t-E.hit+.1-j*.07)/.6,0,1)), o=k*(1-clamp((t-1.05-j*.08)/.55,0,1)); if(o<=0)continue; // silver ribbons fall from her hands and swing outwards
     const at0=q=>[320+d*(105+(80+62*j)*Math.sin(Math.min(1,q*1.25)*Math.PI*.5)*k)+Math.sin(q*5.2-t*5+j)*24*q, 50+(560+90*j)*q*k], w=q=>(6+30*Math.sin(Math.min(1,q*1.15)*Math.PI*.86))*(1-.2*j), n=16; const band=(m,x)=>()=>{ for(let u=0;u<=n;u++){ const p=at0(u/n); G.lineTo(p[0]-w(u/n)*m+x,p[1]); } for(let u=n;u>=0;u--){ const p=at0(u/n); G.lineTo(p[0]+w(u/n)*m+x,p[1]+10); } G.closePath(); }; alpha(o*.5,()=>paint1('#9fb2e8',band(1,0))); alpha(o*.75,()=>paint1('#ffffff',band(.3,d*9))); }
   sparks(320,90,t-E.hit,14,380,['#ffffff','#cfe0ff'],.8); } },
 // a clock turns behind her, and wisps run round her as she spins
 lumi(t,front,E){ const u=pop(clamp((t-.24)/.35,0,1)), out=clamp((t-E.end)/.6,0,1), h=t-E.hit; if(!front){ if(t>.24)alpha(1-out,()=>at(330,330,()=>{ alpha(.5,()=>paint1('#4f2f91',oval(0,0,290))); G.scale(1.75,1.75); sx('clock',.92); at(0,0,()=>sx('hand',.62),t*9*(1-clamp(h/.9,0,1))+t); at(0,0,()=>sx('hand',.46),t*1.2+2); },(1-u)*-2,.3+.7*u)); }
  for(let i=0;i<5;i++){ const a=t*(3.4-1.6*clamp(h/.8,0,1))+i*TAU/5, o=Math.min(1,clamp((t-.1)*5,0,1),1-out), g=eo(clamp(t/.6,0,1)); if((Math.sin(a)>0)!==!!front||o<=0)continue; // little flames with a tail, each on a path of its own
   const at0=b=>[325+Math.cos(b)*(300+i*14)*g,250+i*105+Math.sin(b)*44-Math.sin(b*2+i)*26]; for(const[w,c]of[[21,'#4f2f91'],[16,'#c25ee2'],[8.5,'#ffe9ff']])alpha(o,()=>paint1(c,()=>{ const m=9,P=[]; for(let j=0;j<=m;j++)P.push(at0(a-j*.026)); P.forEach((p,j)=>G.lineTo(p[0],p[1]-w*(1-j/m))); for(let j=m;j>=0;j--)G.lineTo(P[j][0],P[j][1]+w*(1-j/m)); G.closePath(); G.moveTo(P[0][0]+w,P[0][1]); G.arc(P[0][0],P[0][1],w,0,TAU); })); }
  if(front)sparks(205,20,h,12,260,['#ffe75c','#ecc8ff','#9fd162'],.7); },
 // the sun comes up behind her salute and sends one ray across
 rhea(t,front,E){ const u=eo(clamp((t-.3)/(E.hit-.2),0,1)), h=t-E.hit, out=clamp((t-E.end-.1)/.6,0,1); if(!front){ if(t>.3)alpha(1-out,()=>{ const y=900-610*u; at(320,y,()=>{ sunRays(205,t*.35,16,.35+1.1*clamp(h/.2+.4,0,1),DAWN.mid,5); shape(DAWN.mid,oval(0,0,205),6); paint1(DAWN.pale,oval(0,0,160)); }); }); }
  else if(h>.02&&h<.5){ const k=eo(clamp((h-.02)/.16,0,1)), o=1-clamp((h-.16)/.32,0,1); const X=250,Y=95; for(const[w,c]of[[46,DAWN.mid],[24,DAWN.pale],[9,'#ffffff']])alpha(o,()=>paint1(c,()=>{ G.moveTo(X,Y); G.lineTo(X+780*k,Y-150*k-w*k); G.lineTo(X+780*k,Y-150*k+w*k); G.closePath(); G.moveTo(X,Y); G.lineTo(X-520*k,Y+60*k-w*k*.6); G.lineTo(X-520*k,Y+60*k+w*k*.6); G.closePath(); })); paint1('#ffffff',star4(X,Y,150*(1-clamp(h/.45,0,1)),t*2,.14)); } },
 // his finger draws the ring, his palm opens the window in it
 oren(t,front,E){ const h=t-E.hit, X=300,Y=400,R=300, a0=Math.PI*.78, k=clamp(t/.5,0,1), out=clamp((t-E.end-.05)/.55,0,1); if(!front){ if(h<0)for(const[w,c]of[[26,GLASS.ink],[15,GLASS.mid],[7,'#ffffff']])line1(()=>G.arc(X,Y,R,a0,a0+TAU*1.02*k),w,c); else alpha(1-out,()=>at(X,Y,()=>roseWindow(R*(1+.06*Math.exp(-h*12)),.25*t,.35+.65*clamp(h/.32,0,1)),0,1+out*.35)); }
  else { if(h<0&&k<1){ const a=a0+TAU*1.02*k; at(X+Math.cos(a)*R,Y+Math.sin(a)*R,()=>{ paint1(GLASS.blue,star4(0,0,64,t*7,.2)); paint1('#ffffff',star4(0,0,40,t*7,.24)); }); } if(h>=0&&h<.4){ const e=eo(h/.4); line1(oval(150,330,60+470*e),18*(1-e)+.5,'#dff4ff'); } if(h>0&&h<.75)for(let i=0;i<12;i++){ const e=eo(h/.75),a=i*2.4,l=(170+260*((i*.618)%1))*e; at(170+Math.cos(a)*l,330+Math.sin(a)*l+160*(h/.75)**2,()=>paint1([GLASS.pale,GLASS.blue,GLASS.mid][i%3],lozenge(9,17)),a+h*7,1-h/.75); } } },
 // rings of a bell go out from her hands, and petals follow her turn
 tali(t,front,E){ const h=t-E.hit, out=clamp((t-E.end-.1)/.7,0,1); if(!front)for(const b of[.02,.42,E.hit]){ const q=(t-b)/.75; if(q>0&&q<1){ const e=eo(q); alpha(1-q,()=>{ line1(oval(300,b===E.hit?300:330,40+420*e),15*(1-q)+2,JADE.deep); line1(oval(300,b===E.hit?300:330,40+420*e),7*(1-q)+1,JADE.pale); }); } }
  const n=22; for(let i=0;i<n;i++){ const v=(i*.618)%1, a=i*TAU/n+t*(4.4-1.6*clamp(h,0,1)), s=Math.sin(a), g=eo(clamp((t-.25-v*.2)/.5,0,1)); if((s>0)!==!!front||g<=0)continue; const r=(170+150*v)*g+h*(h>0?120:0), x=300+Math.cos(a)*r, y=860-760*g*(.25+.75*v)+s*52+(h>0?h*h*140:0); alpha(1-out,()=>at(x,y,()=>{ paint1(JADE.ink,leaf(8.5,20)); paint1(i%3?'#f6c9d6':'#eafff2',leaf(6,16)); },a+i,.6+.6*Math.abs(Math.cos(t*4+i)))); } if(front)sparks(120,20,h,9,260,['#ffd9e4','#eafff2','#7fe0b0'],.7); } };
