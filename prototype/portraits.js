// Living portraits: the painted heroes of the menus breathe and blink, and on the hero page a short film brings them in.
// One small WebGL canvas bends the painting (weights: art-source/anim.py) and snaps the result to the palette of the menus. Everything round the figure is drawn in 2D.
// All positions are on the sheet of the figure, 600 wide and 1000 high.
//  breath: [seconds per breath, how far the shoulders rise, where the chest is x,y,radius]. sway: how far hair and cloth swing. float: hangs in the air and drifts
const LIVELY={
 ilvara:{breath:[3.9,6.5,335,270,120],sway:15,float:0,glow:'#8a1f2c'}, nyra:{breath:[4.8,5,345,290,110],sway:19,float:9,glow:'#4f6fa8'}, lumi:{breath:[4.2,5,300,430,110],sway:14,float:7,glow:'#6b35a0'},
 rhea:{breath:[3.0,7,320,390,110],sway:24,float:0,glow:'#a06a1c'}, oren:{breath:[3.9,7,310,330,130],sway:10,float:0,glow:'#8a4a1e'}, tali:{breath:[4.4,5,300,260,100],sway:14,float:0,glow:'#2a7a5c'},
 vesna:{breath:[4,5,310,330,120],sway:14,float:0,glow:'#2f6f94'}, casimir:{breath:[4.1,6,330,290,120],sway:20,float:0,glow:'#a03a1c'}, aurel:{breath:[3.2,6,285,300,120],sway:17,float:5,glow:'#2a5fae'} };
// The films of the entrances (art-source/films/): made for the hero page, their last picture is the painting, so the breathing figure takes over without a jump.
// voice: when the hero speaks. sfx: [second, sound] of the fight that fits
const FILM={ ilvara:{voice:.9},nyra:{voice:.9},lumi:{voice:.9},rhea:{voice:.9},oren:{voice:.9},tali:{voice:.9},vesna:{voice:.9},casimir:{voice:.9},aurel:{voice:.9} }, FILMFADE=.22, FILMWAIT=2.5, PULL=.55; // seconds: the film melts into the painting, waiting for a slow line, the camera pulls back
const EYE0=[0,0,0,0,1,1];

/* ---------- the shader ---------- */
let bender; // {fig, snap, c} or null when the phone cannot do it: then the pictures stand still as before
function getBender(){ if(bender!==undefined)return bender; bender=null; try{ const c=document.createElement('canvas'),gl=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false}); if(!gl)return null;
  const make=(t,s)=>{ const o=gl.createShader(t); gl.shaderSource(o,s); gl.compileShader(o); if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o)); return o; };
  const prog=f=>{ const p=gl.createProgram(); gl.attachShader(p,make(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}')); gl.attachShader(p,make(gl.FRAGMENT_SHADER,'precision highp float;varying vec2 u;'+f)); gl.bindAttribLocation(p,0,'p'); gl.linkProgram(p); if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p)); const L={}; return{p,at:n=>L[n]??(L[n]=gl.getUniformLocation(p,n))}; };
  // Where does the colour of this pixel come from? The weights say how far this place has moved. d: breath, extra lift and drift of the head, sway, phase of the sway
  const F=prog(`uniform sampler2D t,w;uniform vec4 v,d,chest,eye,lid;uniform vec3 who,wipe;uniform vec2 up;uniform vec3 tint;
   float s(float x){return clamp(x,0.,1.);}
   void main(){vec2 p=v.xy+u*v.zw; vec3 m=texture2D(w,vec2((who.x+clamp(p.x/600.,.006,.994))/10.,clamp(p.y/1000.,.004,.996))).rgb;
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
  c.addEventListener('webglcontextlost',()=>{ bender=null; graphicsLost(); });
  bender={c,tex,fig(W,H,T,M,U){ go(F,W,H,T,M); for(const n in U)gl['uniform'+U[n].length+'fv'](F.at(n),U[n]); gl.drawArrays(gl.TRIANGLES,0,3); return c; },
   snap(src){ go(S,src.width,src.height,scene,lut); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src); gl.uniform2f(S.at('z'),src.width,src.height); gl.drawArrays(gl.TRIANGLES,0,3); return c; } }; }catch(e){ console.warn('portraits stand still',e); bender=null; } return bender; }

/* ---------- pictures ---------- */
const POR={live:{},film:{},all:{},comp:null,turn:0,cost:2,warm:0};
const loadPic=(box,id,src,ready)=>{ if(box[id])return box[id]; const i=new Image(); box[id]={i,ok:false}; i.onload=()=>{ box[id].ok=true; ready&&ready(box[id]); }; let n=0; i.onerror=()=>{ if(n++<6)setTimeout(()=>i.src=src+'?'+n,700*n); else box[id].bad=true; }; i.src=src; return box[id]; };
const liveOf=id=>loadPic(POR.live,id,'img/live-'+id+'.webp'), bendMap=()=>loadPic(POR.live,'map','img/live-weights.png');
// A texture belongs to the chip that made it. After the browser has reset the graphics there is a new bender, and it needs its own: with the old ones it would bend whatever picture came last
const texOf=(B,q)=>{ if(q.by!==B){ q.by=B; q.t=B.tex(q.i); } return q.t; };
// One hidden player for all films. The files are fetched whole, so a film never stops half way. A phone that refuses to play (battery saver) shows the painting at once.
const filmTag=()=>POR.tag||(POR.tag=Object.assign(document.createElement('video'),{muted:true,playsInline:true,preload:'auto'}));
function filmOf(id){ let q=POR.film[id]; if(q)return q; q=POR.film[id]={}; const t=filmTag().canPlayType('video/webm; codecs="vp9"')?'webm':'mp4'; fetch('film/'+id+'.'+t).then(r=>r.ok?r.blob():Promise.reject()).then(b=>{ q.src=URL.createObjectURL(b); q.ok=true; }).catch(()=>{ q.bad=true; }); return q; }
const filmEnd=q=>{ if(q.in&&q.in.on)filmTag().pause(); q.in=null; };
// A portrait is one canvas that is used again and again, so nothing jumps when a page is built anew. frame: [left to right, top to bottom, zoom], like photo() in menu.js
function portrait(id,where,...frame){ if(!getBender())return photo('img/full-'+lookId(id)+'.webp',...frame); const pic=lookId(id),key=where+pic; let q=POR.all[key]; if(!q){ const c=el('canvas','photo live'); q=POR.all[key]={id,look:pic,where,c,t:Math.random()*9,in:null,away:true,shown:0,gust:0,gustT:0,blink:2+Math.random()*3}; if(where==='po')c.onclick=()=>enterNow(q,1); } q.frame=frame; q.done=''; liveOf(pic); bendMap(); if(!still&&where==='po')filmOf(pic); requestAnimationFrame(()=>livePortraits(performance.now(),1)); return q.c; }
function enterNow(q){ if(still||q.where!=='po')return; for(const k in POR.all)if(POR.all[k].in)filmEnd(POR.all[k]); q.in={t:0,wait:0,on:false}; if(AU.voice&&AU.voice.pick){ hush(AU.voice,.1); AU.voice=null; } }
function heroSpeaks(id){ if(!ac||ac.state!=='running'||!AU.ix||!AU.buf.voice)return; const k=id+'.pick',i=voicePick(k); if(i<0)return; quietHeroes(); const c=AU.ix.voice[k][i],mu=curve(volume('music')), vo=curve(volume('voice')), v=mu>0&&vo>0?Math.min(1,mu/vo*curve(VOL.voice)/curve(VOL.music)):1, q=playClip('voice',c,{name:'voice',rate:1,v}); q.rank=3; q.who=id; q.pick=1; AU.voice=q; } // never louder than the music, wherever the two sliders stand

/* ---------- every frame of the menus ---------- */
// At most two portraits are drawn per frame of the screen: introductions first and at full speed, breathing figures take turns, each about 30 times a second.
function livePortraits(now,first){ const D=Math.min(2,cv.width/innerWidth), n=1, L=[]; /* never pixelated (round 49) */ const map=bendMap();
  for(const k in POR.all){ const q=POR.all[k],c=q.c; if(!c.isConnected||!c.clientWidth){ q.away=true; continue; } const pic=liveOf(q.look), dt=clamp((now-q.shown)/1000,0,.15);
    if(q.away){ q.away=false; if(!still)enterNow(q); } q.pic=pic; const w=Math.round(fitW(c.clientWidth)*D/n),h=Math.round(fitH(c.clientHeight)*D/n); q.w=w; q.h=h;
    if(still){ const key=w+'x'+h+LK.id+pic.ok+map.ok; if(q.done!==key){ q.done=key; q.t=0; paintPortrait(q,map); } continue; }
    L.push(q); q.dt=dt; }
  if(!L.length||first&&still)return; const busy=L.filter(q=>q.in), rest=clamp(POR.cost*5,28,120), calm=L.filter(q=>!q.in&&(first||now-q.shown>rest)).sort((a,b)=>a.shown-b.shown); // a slow phone draws the breathing less often: about a fifth of its time at most
  const todo=busy.length>2?busy.filter((q,i)=>i!==POR.turn%busy.length):[...busy]; if(todo.length<2&&calm.length)todo.push(calm[0]); POR.turn++;
  for(const q of todo){ const a=performance.now(); q.shown=now; stepPortrait(q,q.dt); paintPortrait(q,map); if(!q.in)POR.cost+=(performance.now()-a-POR.cost)*.1; }
  // while somebody looks at the hero page, the other heroes are fetched one after the other
  if(L[0].where==='po'&&!L[0].in&&now>POR.warm){ POR.warm=now+900; const id=CREW.map(lookId).find(h=>!POR.live[h]||!POR.live[h].ok&&!POR.live[h].bad); if(id)liveOf(id); else if(!CREW.map(lookId).some(h=>POR.film[h]&&!POR.film[h].ok&&!POR.film[h].bad)){ const e=CREW.map(lookId).find(h=>!POR.film[h]); if(e)filmOf(e); } } }
function stepPortrait(q,dt){ q.t+=dt; q.gust*=Math.exp(-dt*1.9); q.gustT=(q.gustT||0)+dt; if((q.blink-=dt)<-.17)q.blink=Math.random()<.16?.12:2.4+Math.random()*3.6; const e=q.in; if(!e)return; const F=filmOf(q.look),v=filmTag();
  if(!e.on){ e.wait+=dt; if(F.bad||e.wait>FILMWAIT){ q.in=null; return; } if(!F.ok)return; e.on=true; if(v.src!==F.src)v.src=F.src; v.currentTime=0; v.play().catch(()=>{ if(q.in===e)q.in=null; }); return; }
  if(v.readyState<2){ e.wait+=dt; if(e.wait>FILMWAIT+3)filmEnd(q); return; } e.t=v.currentTime; e.end=v.duration-FILMFADE; if(!e.said&&e.t>=FILM[q.id].voice){ e.said=true; heroSpeaks(q.id); }
  if(e.t<e.end){ q.t=0; q.blink=1.6; } else if(v.ended||e.t>=v.duration-.02){ e.out=(e.out||0)+dt; if(e.out>.1)filmEnd(q); } }
const ease3=k=>k*k*(3-2*k);
// The painting of q.look, bent by breath and wind, on a clear canvas W x H: the sheet of 600 x 1000 lies at x0,y0, s times as big. Also for the arrival of a new hero (chest.js)
function bentFig(q,map,W,H,s,x0,y0){
  const B=getBender(),{id}=q,V=LIVELY[id],b=V.breath, T=still?0:q.t, ph=T*TAU/b[0], up=.5-.5*Math.cos(ph-.35*Math.sin(ph)), late=.5-.5*Math.cos(ph-.75), g=q.gust, wind=V.sway*(.72+.28*Math.sin(T*.43))*(1+g*1.1), sh=still||q.blink>0||!LIVE[q.look].eye?0:q.blink>-.045||q.blink<-.125?1:2, M=still?0:1;
  return B.fig(W,H,texOf(B,q.pic),texOf(B,map),{v:[-x0/s,-y0/s,W/s,H/s],d:[up*b[1]*M,(late*.45+.1*Math.sin(T*.6))*b[1]*M,(Math.sin(T*.52)*1.6+g*3*Math.sin(q.gustT*5))*M,T*1.75],who:[IDX[q.look],wind*M,(Math.sin(T*.8)*V.sway*.25+g*V.sway*1.5*Math.cos((q.gustT||0)*5.2))*M],chest:[b[2],b[3],b[4],up*.02*M],up:[V.float*.35*Math.sin(T*.7)*M,V.float*Math.sin(T*1.05)*M],eye:LIVE[q.look].eye?LIVE[q.look].eye.slice(0,4):EYE0.slice(0,4),lid:LIVE[q.look].eye?[LIVE[q.look].eye[4],LIVE[q.look].eye[5],0,sh]:[1,1,0,0],wipe:[9999,0,0],tint:[1,1,1]}); }
function paintPortrait(q,map){ const B=getBender(),{id,w:W,h:H,c}=q; if(!B||!W||!H)return; const k0=POR.comp||(POR.comp=document.createElement('canvas')); if(k0.width!==W||k0.height!==H){ k0.width=W; k0.height=H; } const k=k0.getContext('2d'), o=G, V=LIVELY[id], col=HEROES[id].col, e=q.in, v=filmTag(), film=e&&e.on&&v.readyState>=2, fade=!e?1:film&&e.end>0?clamp((e.t-e.end)/(FILMFADE-.05),0,1):0;
  const[fx=.5,fy=.1,zoom=1]=q.frame, whole=q.where!=='', room=H*(1-(q.where==='pa'?.2:q.low||0)), s0=whole?Math.min(W/600,room/1000):Math.max(W/840,H/1400)*zoom*1.4, X0=(W-600*s0)*(whole?.5:fx), Y0=whole?Math.max(0,room-1010*s0):fy<0?-fy*H:(H-1000*s0)*fy; // the hero page shows the whole figure from head to feet above the name; the panels of the menu show a part of it, as photo() would
  // A film fills the panel, whatever its shape; what does not fit is cut off at the sides. Under the last picture the painting stands in the same place, then the camera pulls back until the whole figure is seen.
  const pull=whole?film?0:q.pull=Math.min(1,(q.pull??1)+(q.dt||0)/PULL):1; if(film)q.pull=0; const near=Math.max(W/600,H/1000)*1.004, u=1-(1-pull)**3, s=near+(s0-near)*u, x0=(W-600*near)*.5*(1-u)+X0*u, y0=(H-1000*near)*.3*(1-u)+Y0*u;
  G=k; k.setTransform(1,0,0,1,0,0); k.globalAlpha=1; k.imageSmoothingEnabled=true; k.imageSmoothingQuality='high';
  // behind: the old dark ground, and a slow light in the colour of the hero
  k.fillStyle='#20202a'; k.fillRect(0,0,W,H); const glow=q.look==='ilvara-emerald'?'#106640':V.glow, pulse=.5+.5*Math.sin(q.t*TAU/V.breath[0]*.5), gl=k.createRadialGradient(x0+310*s,y0+330*s,0,x0+310*s,y0+330*s,470*s); gl.addColorStop(0,glow); gl.addColorStop(.45,glow+'88'); gl.addColorStop(1,glow+'00'); k.globalAlpha=.34+.12*pulse; k.fillStyle=gl; k.fillRect(0,0,W,H); k.globalAlpha=1;
  const place=()=>k.setTransform(s,0,0,s,x0,y0); place(); motes(q.look||id,q.t,0); place();
  if(fade>0&&q.pic.ok&&map.ok){ // the painting, bent by breath and wind
    const fig=bentFig(q,map,W,H,s,x0,y0);
    k.setTransform(1,0,0,1,0,0); k.drawImage(fig,0,0); place(); }
  else if(fade>0&&!film){ const b=bannerOf(id); if(b){ place(); k.drawImage(b,0,0,600,1000); } }
  place(); motes(q.look||id,q.t,1); if(film&&fade<1){ k.globalAlpha=1-fade; k.drawImage(v,0,0,600,1000); k.globalAlpha=1; } k.setTransform(1,0,0,1,0,0); G=o; k.globalAlpha=1; crisp(c,k0,1); }
const IDX=Object.fromEntries('ilvara nyra lumi rhea oren tali casimir aurel vesna ilvara-emerald'.split(' ').map((h,i)=>[h,i]));

/* ---------- what floats round a figure, always ---------- */
// No memory: the place of every speck follows from the time alone
function motes(look,t,front){ if(still)return; const id=baseId(look),green=look==='ilvara-emerald'; const n=9; for(let i=0;i<n;i++){ if((i%3===0)!==!!front)continue; const r=((i*.6180339+.13)%1), v=.05+.035*((i*.37)%1), u=(t*v+i*.279)%1, o=Math.min(1,u*5,(1-u)*4), up=id!=='tali'&&id!=='nyra'&&id!=='vesna', y=up?1000-u*1000:u*1000-40, x=20+r*560+Math.sin(t*.7+i*2)*26; alpha(o*(front?.95:.7),()=>{ const z=(front?1.25:.9)*(1+.25*Math.sin(t*3+i));
   if(id==='ilvara')paint1(i%2?'#ffc12e':green?'#2fd08a':'#e8333c',gem(x,y,5*z,Math.PI/2+Math.sin(t+i)*.4)); if(id==='nyra')paint1(i%2?'#cfe0ff':'#ffffff',star4(x,y,11*z,0,.22)); if(id==='rhea')paint1(i%2?DAWN.mid:DAWN.pale,oval(x,y,4.2*z)); if(id==='oren')paint1(i%2?GLASS.pale:GLASS.mid,()=>lozengeAt(x,y,5*z*Math.abs(Math.cos(t*1.4+i)),9*z));
   if(id==='casimir')at(x,y,()=>{ paint1(i%2?'#ff7a22':'#ffd23f',poly(-5*z,-3.4*z,4.6*z,-4*z,5*z,3.4*z,-4.4*z,4*z)); if(i%2)paint1('#fff0cf',poly(-3.4*z,-2*z,3*z,-2.4*z,2.6*z,1.4*z,-3*z,2*z)); },t*1.1+i,Math.cos(t*1.5+i)); if(id==='aurel'){ if(i%2)paint1('#8fd2ff',star4(x,y,9*z,t+i,.24)); else at(x,y,()=>{ G.scale(.62*z,.62*z); note1(i%4===0); },Math.sin(t+i)*.3); }
   if(id==='vesna')at(x,y,()=>{ if(i%2)paint1('#eaf8ff',star4(0,0,8*z,0,.18)); else { paint1('#ffffff',leaf(3.4*z,10*z)); paint1('#8fc4dc',leaf(1.4*z,7*z)); } },t*.9+i,Math.cos(t*1.3+i));
   if(id==='lumi'){ paint1('#8d4dbf',oval(x,y,7*z)); paint1('#ecc8ff',oval(x-1,y-1,3.6*z)); } if(id==='tali')at(x,y,()=>paint1(i%2?'#7fe0b0':'#eafff2',leaf(3.6*z,9*z)),t*1.3+i,Math.cos(t*1.7+i)); }); } }
const lozengeAt=(x,y,w,h)=>{G.moveTo(x,y-h);G.lineTo(x+w,y);G.lineTo(x,y+h);G.lineTo(x-w,y);G.closePath();};
