// Colour and pixel helpers. A look changes how things are drawn, never how they play.
// The pixel look draws the scene small, then snaps every pixel to a fixed palette.
const hex=c=>{ if(c.length===4)c='#'+[...c.slice(1)].map(x=>x+x).join(''); return[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)); };
const css3=a=>'rgb('+a.map(v=>v|0).join(',')+')', mix=(c,d,k)=>{ const a=hex(c),b=hex(d); return css3(a.map((v,i)=>v+(b[i]-v)*k)); };
const memo=f=>{ const m=new Map(); return c=>{ let v=m.get(c); if(v===undefined){v=f(c);m.set(c,v);} return v; }; };
const isHex=c=>typeof c==='string'&&c[0]==='#';
const paint1=(fill,path)=>{ G.beginPath(); path(); G.fillStyle=fill; G.fill(); };
const line1=(path,lw,c)=>{ G.beginPath(); path(); G.lineWidth=lw; G.strokeStyle=c; G.lineJoin=G.lineCap='round'; G.stroke(); };
// Strokes a shifted copy inside the shape. Shifting up-left leaves a band on the lower right (shadow), and the reverse gives a highlight.
function lit(path,bands){ const m=G.getTransform(),d=m.a*m.d-m.b*m.c; if(!d)return; const s=Math.sqrt(Math.abs(d)); G.save(); G.beginPath(); path(); G.clip(); G.lineJoin='round'; for(const[dx,dy,w,c]of bands){ const ox=(m.d*dx-m.c*dy)*s/d,oy=(-m.b*dx+m.a*dy)*s/d; G.save(); G.translate(ox,oy); G.beginPath(); path(); G.lineWidth=w; G.strokeStyle=c; G.stroke(); G.restore(); } G.restore(); }
const seeded=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const vgrad=(g,y0,y1,...c)=>{ const l=g.createLinearGradient(0,y0,0,y1); c.forEach((v,i)=>l.addColorStop(i/(c.length-1),v)); return l; };

let LK;
const PIX=['#1a1228','#2c2a41','#3a1f4d','#4a4668','#1f2647','#35507c','#5a6a92','#8895a6','#d5dee6','#ffffff','#fff0b8','#ffd08a','#e79a6b','#c98f58','#a9744a','#6b4a3e','#9c4a4a','#7a3f3d','#e8333c','#ff6a4a','#ff9d2e','#ffc12e','#ffe75c','#ffb3c0','#f07fa0','#ff3d9a','#a3296f','#8b45f5','#4f2f91','#7b6cf0','#5cc8f2','#2f7fb8','#9fd162','#5f9a4e','#2f5b4c','#7ed321','#7d8a78','#4b566a','#a5727a','#c78a80'];
/* Pixel looks: the scene is drawn small, then every pixel is snapped to a fixed palette through a lookup table. */
const PALS={};
const LUTS={}; function lutFor(name){ if(LUTS[name])return LUTS[name]; const P=PALS[name].map(hex),o=new Uint8Array(64*64*64*4); for(let i=0;i<262144;i++){ const r=(i>>12)*4.05,g=(i>>6&63)*4.05,b=(i&63)*4.05; let m=1e9,q; for(const p of P){const e=(r-p[0])**2+1.5*(g-p[1])**2+(b-p[2])**2;if(e<m){m=e;q=p;}} o.set(q,i*4); o[i*4+3]=255; } return LUTS[name]=o; }
function snapCanvas(c,name){ const k=c.getContext('2d',{willReadFrequently:true}),d=k.getImageData(0,0,c.width,c.height),q=d.data,T=lutFor(name),B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]; for(let i=0;i<q.length;i+=4){ if(q[i+3]<128){q[i+3]=0;continue;} q[i+3]=255; const x=(i/4)%c.width,y=(i/4/c.width)|0,o=(B[(y&3)*4+(x&3)]/16-.47)*16,j=((clamp(q[i]+o,0,255)>>2)<<12|(clamp(q[i+1]+o,0,255)>>2)<<6|clamp(q[i+2]+o,0,255)>>2)*4; q[i]=T[j];q[i+1]=T[j+1];q[i+2]=T[j+2]; } k.putImageData(d,0,0); }
let snapper;
function getSnapper(){ if(snapper!==undefined)return snapper; snapper=null; try{ const c=document.createElement('canvas'),gl=c.getContext('webgl',{alpha:false,antialias:false}); if(!gl)return null; const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o;}; const pr=gl.createProgram();
    gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;u.y=1.-u.y;gl_Position=vec4(p,0.,1.);}'));
    // table layout: 512 x 512, index = r*4096 + g*64 + b
    gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,'precision highp float;varying vec2 u;uniform sampler2D t,l;void main(){vec3 c=floor(texture2D(t,u).rgb*255./4.+.01);float g=floor(c.g/8.);gl_FragColor=vec4(texture2D(l,vec2((c.g-g*8.)*64.+c.b+.5,c.r*8.+g+.5)/512.).rgb,1.);}'));
    gl.linkProgram(pr); gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW); const lp=gl.getAttribLocation(pr,'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
    ['t','l'].forEach((n,i)=>{ gl.uniform1i(gl.getUniformLocation(pr,n),i); gl.activeTexture(gl.TEXTURE0+i); gl.bindTexture(gl.TEXTURE_2D,gl.createTexture()); for(const[a,b]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST]])gl.texParameteri(gl.TEXTURE_2D,a,b); });
    c.addEventListener('webglcontextlost',()=>{snapper=null;}); let now=''; snapper=(src,name)=>{ if(now!==name){ now=name; gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,512,512,0,gl.RGBA,gl.UNSIGNED_BYTE,lutFor(name)); gl.activeTexture(gl.TEXTURE0); } if(c.width!==src.width||c.height!==src.height){c.width=src.width;c.height=src.height;gl.viewport(0,0,c.width,c.height);} gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src); gl.drawArrays(gl.TRIANGLES,0,3); return c; }; }catch(e){ console.warn('pixel shader',e); } return snapper; }
