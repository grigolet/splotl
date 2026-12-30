// Casting as real animation: every skill and ultimate is a short list of key poses. The puppet itself is in cutout.js.
// A key is [seconds, {what changes}, how it gets there]. A key names only what it changes: everything else keeps moving between the keys that do name it, so arms, hips and head overlap.
//  n, f   near and far hand as [direction, reach]: 0 ahead, 90 up, 180 behind, -90 down. Reach 1 is a straight arm, more stretches it. 0 = back on the weapon.  fl: the far arm this much longer, so that its elbow stands out
//  F      feet [[far x,y],[near x,y]] on the ground, 0 = back to standing.  hip lower (+) or higher (-), x hips forward, fly = the whole figure off the ground
//  lean, head, rot (whole figure) in degrees, + is forward and down.  turn: degrees round the vertical axis.  sq: + tall and thin, - low and wide
//  g      weapon [x,y of its middle seen from the standing hips, direction, size], 0 = in the hands.  gb 1: behind the body, 2: between the legs.  prop: 0 to 1, what the cast itself brings along (castAround)  fb 1: far arm behind the body.  face 1: shouts.  glow: light in the casting hand.  art 1, 2: the pose drawn in one piece (POSES in cutout.js) instead of the puppet, 0 back to the puppet
// How: flow (default: no stop at the key), io (stops), in (strikes), out, snap (arrives at once), back (goes past and returns), lin.
const CAST0={x:0,hip:0,fly:0,lean:0,head:0,rot:0,turn:0,sq:0,na:0,nr:.9,nw:0,fa:0,fr:.9,fl:1,fw:0,ax:9,ay:0,bx:-2,by:0,lw:0,cx:0,cy:0,ca:0,cz:1,cw:0,glow:0,prop:0,gb:0,fb:0,face:0,art:0}, CSTEP={gb:1,fb:1,face:1,art:1}, CDEG={lean:1,head:1,rot:1,turn:1};
const CEASE={io:k=>k*k*(3-2*k),in:k=>k*k*k,out:k=>1-(1-k)**3,snap:k=>1-(1-k)**5,back:k=>1+2.7*(k-1)**3+1.7*(k-1)**2,lin:k=>k};
function castTracks(keys){ const T={}, D=Math.PI/180, put=(k,t,v,e)=>(T[k]||(T[k]=[{t:0,v:CAST0[k],e:'flow'}])).push({t,v,e});
  const last=keys[keys.length-1], hold=Math.max(...keys.filter(q=>q!==last&&!('gb'in q[1]||'face'in q[1]||'art'in q[1])).map(q=>q[0]));
  for(const[t,q,e='flow']of keys)for(const k in q){ const v=q[k];
    if(k==='n'||k==='f'){ if(v){ put(k+'a',t,v[0]*D,e); put(k+'r',t,v[1],e); } put(k+'w',t,v?1:0,e); }
    else if(k==='F'){ if(v)['ax','ay','bx','by'].forEach((n,i)=>put(n,t,v[i>>1][i&1],e)); put('lw',t,v?1:0,e); }
    else if(k==='g'){ if(v){ put('cx',t,v[0],e); put('cy',t,v[1],e); put('ca',t,v[2]*D,e); put('cz',t,v[3]||1,e); } put('cw',t,v?1:0,e); }
    else put(k,t,CDEG[k]?v*D:v,e); }
  for(const k in T){ const l=T[k],z=l[l.length-1],y=l[l.length-2]; if(z.t===last[0]&&y.t<hold)l.splice(l.length-1,0,{t:hold,v:y.v,e:'flow'}); // nothing drifts home before the last key
    if('na nr fa fr cx cy ca cz'.includes(k)&&l[1])l[0].v=l[1].v; // these only count once their weight is up
    l.forEach((p,i)=>{ const a=l[i-1],b=l[i+1]; p.m=0; if(!a||!b||p.e!=='flow'||b.e!=='flow')return; const s=(p.v-a.v)/(p.t-a.t||1),r=(b.v-p.v)/(b.t-p.t||1); if(s*r>0)p.m=Math.sign(s)*Math.min(Math.abs(s+r)/2,3*Math.abs(s),3*Math.abs(r)); }); }
  return T; }
function castSample(A,t){ const o={...CAST0}; for(const k in A.T){ const l=A.T[k]; let i=0; while(i<l.length-1&&l[i+1].t<=t)i++; const a=l[i],b=l[i+1]; if(!b||CSTEP[k]){ o[k]=a.v; continue; } const d=b.t-a.t,q=(t-a.t)/d;
    if(b.e==='flow'){ const q2=q*q,q3=q2*q; o[k]=(2*q3-3*q2+1)*a.v+(q3-2*q2+q)*d*a.m+(3*q2-2*q3)*b.v+(q3-q2)*d*b.m; } else o[k]=a.v+(b.v-a.v)*CEASE[b.e](q); } return o; }
const HOME={n:0,f:0,F:0,g:0,hip:0,x:0,fly:0,lean:0,head:0,rot:0,sq:0,glow:0,prop:0};
// d: length. smear: [from, to, hand]: a trail follows this hand (n, f) and pale copies of the body stay behind for a moment.
const CASTS={
 // The empress raises her hand from low behind her to the sky, waits one beat, and brings it down with the whole body. The great point lands at .5
 ilvara:{ ult:{d:1.35,hand:'n',smear:[[.43,.58,'n']],keys:[
    [.12,{n:[214,1.2],f:[36,1],F:[[14,0],[-11,0]],g:[-10,6,-150,.05],hip:7,lean:22,head:0,x:-4,sq:-.07,glow:.6},'out'],[.03,{gb:1}],
    [.31,{n:[138,1.45],f:[8,1.35],F:[[3,0],[-3,0]],hip:-2.5,lean:-14,head:-8,x:-2,sq:.12,glow:1},'io'],
    [.43,{n:[126,1.55],f:[14,1.35],hip:-3.5,lean:-22,head:-14,x:-5,sq:.19},'out'],[.44,{face:1}],
    [.5,{n:[2,1.55],f:[172,1.1],F:[[27,0],[-24,0]],hip:9,lean:26,head:-6,x:8,sq:-.1},'in'],
    [.57,{n:[-27,1.5],f:[192,1.3],F:[[28,0],[-26,0]],hip:13,lean:32,head:-8,x:10,sq:-.16},'out'],
    [.72,{n:[-20,1.42],hip:12,lean:28,head:-14,sq:-.05},'io'],[.98,{n:[-19,1.4],f:[198,1.25],F:[[27,0],[-25,0]],hip:11.5,lean:26,head:-18,x:9,glow:0},'io'],[1.02,{face:0}],[.5,{art:1}],[1.04,{art:0}],[1.2,{gb:0}],[1.35,HOME,'io'] ]},
  // A point of her crown is flicked away like a dart
  toss:{d:.34,hand:'f',smear:[[.07,.15,'f']],keys:[
    [.06,{f:[150,1.15],g:[-15,5,-140,.85],lean:-10,head:-4,x:-2,sq:.05,glow:.5},'out'],[.02,{gb:1}],[.13,{f:[6,1.55],lean:13,head:-8,x:5,sq:-.04,glow:.8},'in'],[.2,{f:[0,1.5],lean:11},'io'],[.28,{gb:0}],[.34,HOME,'io'] ]},
  // She calls them back: the open hand goes out and draws everything to her, chin up
  skill:{d:.72,hand:'f',smear:[[.2,.34,'f']],keys:[
    [.12,{f:[8,1.55],F:[[18,0],[-14,0]],g:[-15,5,-140,.85],hip:4,lean:14,head:-8,x:5,sq:-.05,glow:1},'out'],[.03,{gb:1}],[.32,{f:[62,.85],F:[[8,0],[-10,0]],hip:-1,lean:-16,head:-10,x:-4,sq:.08,glow:.8},'in'],
    [.52,{f:[70,.8],hip:-1,lean:-13,head:-14},'io'],[.63,{gb:0}],[.72,HOME,'io'] ]} },
 // Her hands draw the moon: down, out, round, and it lifts her. At the top she hangs with open arms, then lands softly on her toes. The weapon is light meanwhile
 nyra:{ ult:{d:1.5,hand:'f',smear:[[.2,.6,'n'],[.2,.6,'f']],keys:[
    [.13,{n:[-84,1],f:[-52,1.05],F:[[8,0],[-7,0]],g:[0,4,-70,.05],hip:9,lean:24,head:22,sq:-.12},'out'],[.03,{gb:1}],
    [.38,{n:[-172,1.45],f:[-2,1.5],F:[[1,2],[-8,-3]],fly:20,hip:-2,lean:-6,head:-6,sq:.12,glow:.7}],
    [.64,{n:[-222,1.55],f:[52,1.55],F:[[-3,0],[-15,-8]],fly:36,lean:-16,head:-22,rot:-9,sq:.07,glow:1}],
    [.98,{n:[-192,1.5],f:[14,1.55],F:[[0,1],[-17,-12]],fly:33,lean:-6,head:-14,rot:-2,sq:.03}],
    [1.22,{n:[-158,1.3],f:[-20,1.3],F:[[3,1],[-9,-4]],fly:0,hip:-3,lean:4,head:8,rot:0,glow:.2},'io'],[1.31,{hip:6,F:[[8,0],[-7,0]],sq:-.09,lean:13,head:12},'out'],[1.4,{gb:0}],[.6,{art:1}],[1.08,{art:0}],[1.5,HOME,'io'] ]},
  // The veil: one leg back, one arm up, still for a breath like a dancer
  skill:{d:.7,hand:'f',smear:[[.1,.26,'f']],keys:[
    [.1,{f:[-64,1.05],F:[[8,0],[-7,0]],g:[0,4,-70,.05],hip:6,lean:16,head:12,sq:-.09,glow:.4},'out'],[.03,{gb:1}],[.26,{f:[50,1.55],F:[[3,0],[-36,-24]],hip:-3,lean:26,head:-30,x:6,sq:.08,glow:1},'io'],
    [.5,{f:[60,1.58],F:[[3,0],[-38,-28]],hip:-3.6,lean:29,head:-34},'io'],[.62,{gb:0}],[.7,HOME,'io'] ]} },
 // A twirl, and she sits down side-saddle on her own weapon like on a broom. She conducts the dream with both hands, then closes her fist: the eyelid falls shut at .84
 lumi:{ ult:{d:1.45,hand:'f',smear:[[.13,.36,0],[.76,.88,'f']],keys:[
    [.1,{n:[-120,.9],f:[-20,.7],F:[[9,0],[-8,0]],hip:9,lean:24,head:14,sq:-.17,turn:-16},'out'],[.12,{gb:2}],
    [.24,{n:[165,1.3],f:[15,1.3],g:[3,6,0,1],fly:24,hip:-1,lean:-4,F:[[4,-1],[-4,-5]],sq:.13}],[.39,{turn:360},'out'],
    [.4,{n:[182,1.3],f:[30,1.4],g:[7,4,5,1],F:[[21,-17],[17,-8]],fly:28,hip:0,lean:-20,head:-6,sq:-.04,glow:.6}],
    [.52,{n:[128,1.45],f:[-6,1.45],lean:-8,head:10,fly:24,rot:6},'io'],[.64,{n:[190,1.3],f:[66,1.55],lean:-24,head:-12,fly:31,rot:-7},'io'],
    [.76,{n:[142,1.5],f:[40,1.6],F:[[24,-21],[18,-7]],lean:-30,head:-14,fly:34,rot:-12,glow:1.1},'io'],
    [.84,{n:[212,.9],f:[4,.8],F:[[15,-9],[14,-16]],g:[7,4,-3,1],lean:22,head:12,fly:26,rot:12,sq:-.12,glow:.4},'in'],[.9,{lean:28,head:16,rot:14},'out'],
    [1.08,{f:[0,.75],n:[205,1],lean:16,head:4,rot:4,fly:26,sq:0,glow:.8},'io'],[1.3,{F:[[8,0],[-7,0]],fly:0,hip:6,lean:12,head:0,rot:0,sq:-.08},'in'],[.62,{art:1}],[.82,{art:0}],[1.33,{gb:0}],[1.45,HOME,'io'] ]},
  // She throws her shadow out like a net: one arm back and low, then all of her behind the reaching hand, and she pulls it in
  skill:{d:.72,hand:'f',smear:[[.14,.3,'f']],keys:[
    [.12,{f:[208,1.2],n:[150,1],F:[[4,0],[-14,-6]],g:[-15,4,-145,.8],hip:4,lean:-16,head:-6,x:-5,sq:-.06,glow:.7},'out'],[.03,{gb:1}],[.24,{f:[4,1.62],n:[188,1.3],F:[[24,0],[-26,-12]],hip:7,lean:28,head:-16,x:9,sq:.06,glow:1.1},'in'],
    [.36,{f:[10,1.6],lean:24,hip:6},'io'],[.5,{f:[64,.8],F:[[10,0],[-10,0]],hip:2,lean:-6,head:4,x:0,glow:.8},'in'],[.6,{f:[70,.8]},'io'],[.64,{gb:0}],[.72,HOME,'io'] ]} },
 // The weapon goes up spinning, her fist grabs the sun out of the sky and pulls it down with the whole body. It stands open at .55
 rhea:{ ult:{d:1.3,hand:'f',smear:[[.09,.19,0],[.45,.6,'n']],keys:[
    [.09,{F:[[15,0],[-12,0]],g:[13,8,-28,1],hip:8,lean:18,head:8,sq:-.13},'out'],[.15,{n:[64,1.5],f:[50,1.5],g:[16,-34,40,1],hip:-4,lean:-12,head:-18,sq:.12},'in'],
    [.23,{n:[86,1.6],f:[118,1.2],F:[[6,0],[-9,0]],hip:-3.5,lean:-10,head:-22,sq:.12,glow:.9},'snap'],[.3,{g:[4,-88,395,1]},'out'],
    [.41,{n:[92,1.55],f:[120,1.15],F:[[6,0],[-9,0]],lean:-14},'io'],[.47,{n:[112,1.5],f:[-20,1.1],g:[-8,-50,690,1],F:[[12,0],[-9,0]],hip:2,lean:-20,head:-14},'in'],[.46,{face:1}],
    [.55,{n:0,f:0,g:[17,-3,718,1],F:[[25,0],[-23,0]],hip:12,lean:18,head:0,x:6,sq:-.1,glow:1.2},'in'],[.6,{g:[8,-5,728,1],lean:-10,x:-4,hip:9},'out'],
    [.73,{g:[15,-3,720,1],lean:11,x:3,hip:11,sq:0},'io'],[1,{lean:9,hip:10,F:[[24,0],[-22,0]],glow:.3},'io'],[.95,{face:0}],[.58,{gb:1}],[.58,{art:1}],[1.08,{art:0}],[1.12,{gb:0}],[1.3,HOME,'io'] ]},
  // The ray leaves at once, so the recoil is the pose: she slides back behind the rifle and holds against it
  skill:{d:.64,hand:0,smear:[[0,.1,0]],keys:[
    [.05,{F:[[25,0],[-21,0]],hip:10,lean:-24,head:-4,x:-10,sq:-.1},'out'],[.13,{F:[[22,0],[-28,0]],hip:11.5,lean:-16,x:-13},'out'],[.36,{F:[[21,0],[-29,0]],hip:11,lean:9,head:4,x:-4,sq:-.02},'io'],[.64,HOME,'io'] ]} },
 // One great circle with the whole arm, a step back to look at it, and the palm in its middle at .72: the window springs open
 oren:{ ult:{d:1.4,hand:'n',smear:[[.14,.52,'f'],[.65,.76,'n']],keys:[
    [.12,{f:[-95,1.15],n:[205,.7],F:[[12,0],[-10,0]],g:[-12,20,4,.8],hip:7,lean:18,head:8,glow:.4},'out'],[.03,{gb:1}],
    [.23,{f:[0,1.55],hip:3,lean:14,head:-4,x:6}],[.33,{f:[84,1.6],hip:-5,lean:-9,head:-16,x:0,sq:.09,F:[[8,0],[-6,0]]}],[.42,{f:[176,1.5],hip:0,lean:-20,head:-2,x:-5,sq:0}],[.52,{f:[262,1.2],hip:6,lean:4,head:0}],
    [.63,{n:[202,1],f:[372,1.4],F:[[13,-13],[-13,0]],hip:4,lean:-27,head:0,x:-10,sq:.04,glow:.7},'io'],
    [.72,{n:[361,1.6],f:[196,1.2],F:[[31,0],[-23,0]],hip:11,lean:26,head:-8,x:13,sq:-.1,glow:1.2},'in'],[.78,{n:[359,1.65],lean:32,x:15},'out'],
    [1.02,{n:[364,1.55],f:[192,1.2],F:[[30,0],[-22,0]],hip:10.5,lean:22,head:-14,x:12,sq:0,glow:.7},'io'],[.72,{art:1}],[1.08,{art:0}],[1.26,{gb:0}],[1.4,HOME,'io'] ]},
  // Both hands lift the pane out of the ground and set it in front of him
  skill:{d:.66,hand:'f',smear:[[.1,.24,'f'],[.1,.24,'n']],keys:[
    [.11,{f:[-70,1.15],n:[-80,1.1],F:[[14,0],[-12,0]],g:[-15,-6,72,.72],hip:12,lean:30,head:8,x:4,glow:.5},'out'],[.03,{gb:1}],[.23,{f:[34,1.55],n:[14,1.5],F:[[20,0],[-24,0]],hip:4,lean:4,head:-12,x:5,sq:.08,glow:1.2},'in'],
    [.3,{f:[14,1.6],n:[0,1.55],hip:8,lean:16,x:9},'out'],[.46,{f:[14,1.5],n:[2,1.45],lean:12,glow:.4},'io'],[.58,{gb:0}],[.66,HOME,'io'] ]} },
 // Palms together and a bow; one full turn with open arms; hands to the sky; down on one knee, both palms on the ground at .82: the light rises from there
 tali:{ ult:{d:1.5,hand:'f',smear:[[.2,.5,0],[.74,.86,'f']],keys:[
    [.12,{n:[4,1.15],f:[10,.7],F:[[6,0],[-4,0]],g:[-10,21,4,.8],hip:4,lean:28,head:20,glow:.5},'out'],[.03,{gb:1}],[.2,{turn:-14},'io'],
    [.34,{n:[170,1.5],f:[12,1.55],F:[[2,0],[-18,-14]],hip:-3,fly:9,lean:-6,head:-6,sq:.09,prop:1}],[.52,{turn:360},'out'],[.53,{n:[158,1.4],f:[24,1.45],F:[[10,0],[-8,0]],hip:3,fly:0,lean:-4}],
    [.67,{n:[126,1.5],f:[58,1.6],F:[[4,0],[-4,0]],hip:-3,lean:-15,head:-22,sq:.18,glow:1,prop:.6},'io'],[.73,{n:[122,1.55],f:[62,1.6]},'out'],
    [.82,{n:[-38,1.5],f:[-34,1.5],F:[[18,0],[-24,-3]],hip:14,lean:44,head:10,x:3,sq:-.12,glow:1.3,prop:0},'in'],[.88,{hip:15,lean:48},'out'],
    [1.14,{n:[-40,1.5],f:[-36,1.5],F:[[18,0],[-24,-3]],hip:14,lean:42,head:22,x:3,sq:-.02,glow:.8},'io'],[.82,{art:1}],[1.2,{art:0}],[1.32,{gb:0}],[1.5,HOME,'io'] ]},
  // She gathers something to her heart, goes down on one knee and gives it away with open hands
  skill:{d:.72,hand:'f',smear:[],keys:[
    [.12,{n:[0,.8],f:[4,.6],F:[[6,0],[-4,0]],g:[-15,-6,74,.7],hip:4,lean:22,head:28,sq:-.05,glow:.5},'out'],[.03,{gb:1}],[.3,{n:[20,1.5],f:[42,1.58],F:[[19,0],[-22,-3]],hip:13,lean:-10,head:-20,x:0,sq:.03,glow:1.1},'io'],
    [.52,{n:[28,1.5],f:[50,1.58],hip:12,lean:-14,head:-24},'io'],[.64,{gb:0}],[.72,HOME,'io'] ]} },
 // The bill is due: he folds his arms like a banker who has heard enough, and throws them open at .45. Everything goes up in flames
 casimir:{ ult:{d:1.4,hand:'n',smear:[[.4,.54,'n'],[.4,.54,'f']],keys:[
    [.12,{n:[30,.75],f:[150,.55],F:[[8,0],[-8,0]],g:[-10,16,4,.8],hip:5,lean:16,head:18,sq:-.08,glow:.5},'out'],[.03,{gb:1}],[.36,{n:[40,.7],f:[140,.5],lean:20,head:24,hip:7,sq:-.12,glow:1},'io'],
    [.46,{n:[196,1.5],f:[8,1.55],F:[[26,0],[-26,0]],hip:9,lean:-14,head:-20,x:-2,sq:.04,glow:1.3},'in'],[.45,{face:1}],[.95,{n:[192,1.45],f:[12,1.5],lean:-12,head:-18,glow:.5},'io'],[.45,{art:1}],[1.06,{art:0}],[1.08,{face:0}],[1.26,{gb:0}],[1.4,HOME,'io'] ]},
  // He signs with one flick of the wrist and throws the note away
  skill:{d:.62,hand:'f',smear:[[.13,.24,'f']],keys:[
    [.12,{f:[118,.9],n:[196,.9],F:[[8,0],[-10,0]],g:[-15,-4,70,.75],hip:1,lean:-12,head:-8,x:-4,glow:.8},'out'],[.03,{gb:1}],[.22,{f:[14,1.55],n:[204,1.1],F:[[19,0],[-16,0]],hip:5,lean:14,head:-6,x:6,sq:.03,glow:1.1},'in'],
    [.42,{f:[20,1.5],lean:9,head:-12},'io'],[.54,{gb:0}],[.62,HOME,'io'] ]} },
 // Two stamps, both arms wind the lightning up, and he leaps with it into the sky: the first bolt falls at .3
 aurel:{ ult:{d:1.4,hand:'n',smear:[[.18,.32,'n'],[.6,.7,'n']],keys:[
    [.08,{n:[-60,1],f:[-40,1],F:[[10,0],[-8,-10]],g:[-12,10,20,.8],hip:4,lean:16,head:10,sq:-.08,glow:.5},'out'],[.03,{gb:1}],[.16,{F:[[10,0],[-8,0]],hip:10,lean:24,n:[160,.9],f:[150,.8],sq:-.14},'in'],
    [.3,{n:[82,1.6],f:[196,1.3],F:[[22,-10],[-22,-6]],fly:26,hip:-3,lean:-8,head:-20,sq:.14,glow:1.3},'in'],[.3,{face:1}],[.7,{n:[78,1.55],fly:22,lean:-6,head:-18,glow:.9},'io'],
    [.86,{F:[[14,0],[-14,0]],fly:0,hip:9,n:[-20,1.4],f:[200,1.2],lean:24,head:4,sq:-.12},'in'],[1.05,{n:[30,1.5],f:[150,1.4],hip:2,lean:-6,head:-14,sq:.04,glow:.4},'io'],[1.04,{face:0}],[.3,{art:1}],[.74,{art:0}],[1.24,{gb:0}],[1.4,HOME,'io'] ]},
  // He counts in: the stick goes up, and down on the beat with the foot
  skill:{d:.6,hand:'f',smear:[[.14,.26,'f']],keys:[
    [.12,{f:[96,1.45],n:[190,1],F:[[8,-12],[-7,0]],g:[-15,-4,70,.75],hip:-1,lean:-14,head:-10,sq:.08,glow:.8},'out'],[.03,{gb:1}],[.24,{f:[-26,1.5],n:[214,1.2],F:[[17,0],[-13,0]],hip:9,lean:22,head:4,x:5,sq:-.1,glow:1.3},'in'],
    [.34,{f:[8,1.4],hip:3,lean:4,head:-6,sq:.03},'out'],[.46,{f:[2,1.4],hip:4},'io'],[.52,{gb:0}],[.6,HOME,'io'] ]} },
 // Two fingers to the mouth for the whistle, then the fist goes up as a perch and both arms open: the whole pack is in the air at .5
 vesna:{ ult:{d:1.4,hand:'f',smear:[[.38,.54,'f'],[.38,.54,'n']],keys:[
    [.12,{f:[62,.62],n:[205,.9],F:[[10,0],[-10,0]],g:[-14,10,40,.8],hip:4,lean:14,head:6,sq:-.06,glow:.4},'out'],[.03,{gb:1}],[.34,{f:[66,.6],n:[210,.95],lean:18,head:10,hip:7,sq:-.12,glow:.8},'io'],
    [.5,{f:[84,1.6],n:[196,1.45],F:[[22,0],[-22,0]],hip:5,lean:-14,head:-20,x:-3,sq:.12,glow:1.3},'in'],[.46,{face:1}],[.58,{f:[80,1.62],lean:-17,head:-24},'out'],[.98,{f:[78,1.55],n:[192,1.4],F:[[21,0],[-21,0]],lean:-12,head:-18,hip:6,glow:.5},'io'],
    [.5,{art:1}],[1.06,{art:0}],[1.08,{face:0}],[1.26,{gb:0}],[1.4,HOME,'io'] ]},
  // The falcon leaves her fist: the arm swings back and throws the bird forward
  skill:{d:.62,hand:'f',smear:[[.13,.24,'f']],keys:[
    [.12,{f:[128,1.1],n:[190,1],F:[[8,0],[-14,0]],g:[-15,-2,70,.75],hip:4,lean:-14,head:-6,x:-5,sq:-.05,glow:.7},'out'],[.03,{gb:1}],[.23,{f:[24,1.6],n:[208,1.2],F:[[21,0],[-20,-3]],hip:5,lean:17,head:-10,x:7,sq:.05,glow:1.1},'in'],
    [.42,{f:[30,1.52],lean:11,head:-14},'io'],[.54,{gb:0}],[.62,HOME,'io'] ]} } };
// What goes round the whole figure and does not turn with her: Tali's sash as a whirling ribbon, the circle that Oren draws and opens with his palm
function castAround(h,C,X,Y,front){ const c=C.p,k=c.prop;
  if(h.id==='tali'&&k>.05){ const n=20,a0=-c.turn*1.15-1.2,P=i=>{ const q=i/n,a=a0+q*4.6,r=(15+27*q)*Math.min(1,k*1.2); return[X+Math.cos(a)*r,Y-4+q*9*Math.sin(C.t*16+q*5)-q*7+Math.sin(a)*r*.3,Math.sin(a)>0,3.4*(1-q*.45)*k]; };
    for(const[w,col]of[[1.15,INK],[0,'#fff0d8']])for(let i=0;i<n;i++){ const a=P(i),b=P(i+1); if(a[2]!==!!front)continue; line1(()=>{G.moveTo(a[0],a[1]);G.lineTo(b[0],b[1])},a[3]*1.7+w*2,col); } }
  if(h.id==='oren'&&C.ult&&!front&&C.t>.12&&C.t<.98){ const hit=eo(ramp(C.t,.72,.98)), a0=95*Math.PI/180, a1=Math.min(a0,-c.fa), done=C.t>=.52, r=35+16*hit; at(8+30*hit,Y-13-6*hit,()=>alpha(1-hit*hit,()=>{ if(done)fxWave(0,0,r,r,'#ff9df0',hit,4);
    else { const l=(a0-a1)/3; for(let i=0;i<3;i++)fxArc(0,0,r,r,a1+i*l,l,4,i===1?'#ffb02e':'#ff9df0'); } if(hit>0)for(let i=0;i<6;i++)at(0,0,()=>shape(i%2?'#b04cff':'#ff7de0',poly(r*.3,-r*.13,r*.92*hit,0,r*.3,r*.13),1.6),i*TAU/6+hit); })); } }
for(const h in CASTS)for(const k in CASTS[h]){ const A=CASTS[h][k]; A.keys.sort((a,b)=>a[0]-b[0]); A.T=castTracks(A.keys); }
const CASTC={ilvara:'#ffe08a',nyra:'#cfd8ff',lumi:'#c9a8ff',rhea:'#ffc12e',oren:'#ff9df0',tali:'#7fe0b0',casimir:'#ff8a3c',aurel:'#8fd2ff',vesna:'#a8dcf4'};
const castMix=(a,b,k)=>{ const o={}; for(const n in b)o[n]=CSTEP[n]?(k<.5?a[n]:b[n]):a[n]+(b[n]-a[n])*k; return o; };

/* ---------- running it ---------- */
const castAnim=c=>CASTS[c.id][c.kind];
const toNoon=()=>g.b.id==='none'?0:Math.atan2(bossMid().y-g.p.y+gunH(g.p),bossMid().x-g.p.x);
function castBegin(kind,id){ const v=vis(),A=CASTS[id][kind],old=castNow(); v.cast={t:0,kind,max:A.d,id,from:old&&old.p,x:g.p.x,y:g.p.y,face:g.p.face,aim:g.p.aim,la:TOWARD[id]&&TOWARD[id][kind]?level(kind==='ult'&&id==='rhea'?toNoon():g.p.aim):0}; v.cast.steep=Math.abs(v.cast.la)>.4; v.ghosts=[]; if(!old)v.sway={h:0,hv:0,s:0,sv:0,last:null}; } // a second cast in the middle of the first flows out of its pose
// Who throws, points or shoots in a cast does it where it goes: [from this second on, until, what turns: n or f a hand, g the weapon]. The keys above are drawn for a target straight ahead
const TOWARD={ ilvara:{toss:[.09,.26,'f'],skill:[.08,.2,'f']}, oren:{skill:[.15,.55,'f'],ult:[.6,1.15,'n']}, rhea:{skill:[0,.5,''],ult:[.44,1.12,'g']} };
function castAimed(c,t,p){ const A=TOWARD[c.id]&&TOWARD[c.id][c.kind]; if(!A||!c.la)return p; const k=ease3(clamp((t-A[0])/.07,0,1))*(1-ease3(clamp((t-A[1])/.16,0,1))),a=c.la*k; if(!k)return p; if(A[2]==='n'||A[2]==='f'){ p[A[2]+'a']-=a; p[A[2]==='n'?'fa':'na']-=a*.5; } if(A[2]==='g'){ p.ca-=a; p.cx-=6*Math.abs(Math.sin(a)); p.cy+=(a>0?6:-14)*Math.abs(Math.sin(a)); }
  if(A[2]){ p.lean+=a*(a>0?.34:.3); p.head+=a*.3; } if(c.steep)p.art=0; return p; }
const castPose=(c,t)=>{ const p=castAimed(c,t,castSample(castAnim(c),t)); return c.from&&t<.12?castMix(c.from,p,CEASE.io(clamp(t/.12,0,1))):p; };
// The cast as the puppet needs it. k: 0 to 1, how much it is a cast at all
function castNow(){ const c=vis().cast; if(!c||c.t>=c.max)return null; const k=Math.min(1,c.t/.09,(c.max-c.t)/.2); return{k:k*k*(3-2*k),q:c.t/c.max,t:c.t,ult:c.kind==='ult',id:c.id,p:castPose(c,c.t),c}; }
// Each step: do the legs belong to the cast or to the movement, is she shooting, and where do hair and cloth swing
function castStep(dt){ const v=vis(),p=g.p,c=v.cast, to=(k,on,r)=>v[k]=clamp((v[k]||0)+(on?r:-r)*dt,0,1);
  to('plant',p.ground&&Math.abs(p.vx)<45&&p.dash<=0&&!p.low,p.ground?9:14); to('shoot',p.kick>.12||input.fire&&g.over===null,8);
  if(!c){ v.sway=null; return; } if(p.ko>0||c.id!==me().id){ v.cast=null; return; } if(!c.t){ v.plant=p.ground&&Math.abs(p.vx)<45&&!p.low?1:0; v.shoot=0; }
  const w=v.sway,q=castPose(c,Math.min(c.t,c.max)),now=[q.x*v.plant+34*Math.sin(q.lean+q.rot),q.fly*v.plant-q.hip,q.turn],b=w.last||now; w.last=now; const vx=(now[0]-b[0])/dt,vy=(now[1]-b[1])/dt,vt=Math.abs(now[2]-b[2])/dt, aim=clamp(vx*.0045+Math.max(0,-vy)*.006+vt*.07+(q.fly>4?.16+Math.sin(c.t*7)*.12:0),-1,1.5);
  for(const[a,b,k,d,m]of[['h','hv',150,11,1],['s','sv',230,13,.8]]){ w[b]+=((aim*m-w[a])*k-w[b]*d)*dt; w[a]+=w[b]*dt; } }
const castLift=()=>{ const c=castNow(); return c?c.p.fly*(vis().plant||0)*HZ*1.12:0; };
// Where a casting hand is, seen from the figure's feet
function castHand(h,q,pl,far){ const[,nx,ny,,ts]=h.torso,p=far?h.far:h.near,x=(p[0]-nx)*ts,y=-h.T+(p[1]-ny)*ts,a=q.lean*(.7+.3*pl),A=far?q.fa:q.na,R=(far?q.fr:q.nr)*h.arm.R; return[q.x*pl+Math.cos(a)*x-Math.sin(a)*y+Math.cos(A)*R,-h.leg+q.hip*pl+Math.sin(a)*x+Math.cos(a)*y-Math.sin(A)*R]; }
const castSince=C=>{ const l=castAnim(C.c).T.art||[]; let t=0; for(const p of l)if(p.t<=C.t)t=p.t; return t; }; // when the drawn pose began
const castSmear=C=>castAnim(C.c).smear.filter(s=>C.t>=s[0]&&C.t<s[1]+.09);
// The trail of a fast hand: a crescent along the way it came
function castTrails(h,C,pl){ for(const[a,b,w]of castSmear(C)){ if(!w)continue; const far=w==='f',t1=Math.min(C.t,b),t0=Math.max(a,C.t-.1); if(t1-t0<.008)continue; const P=[],n=9; for(let i=0;i<=n;i++)P.push(castHand(h,castPose(C.c,t0+(t1-t0)*i/n),pl,far)); let len=0; for(let i=1;i<=n;i++)len+=dist(P[i][0],P[i][1],P[i-1][0],P[i-1][1]); if(len<9)continue;
    const W=Math.min(6.5,len*.16), band=z=>()=>{ const S=[1,-1].map(d=>P.map((p,i)=>{ const u=P[Math.min(n,i+1)],o=P[Math.max(0,i-1)],l=dist(u[0],u[1],o[0],o[1])||1,k=W*z*(i/n)**1.2*d; return[p[0]-(u[1]-o[1])/l*k,p[1]+(u[0]-o[0])/l*k]; })); S[0].concat(S[1].reverse()).forEach((p,i)=>i?G.lineTo(p[0],p[1]):G.moveTo(p[0],p[1])); G.closePath(); };
    paint1(CASTC[h.id],band(1)); paint1('#ffffff',band(.45)); } }
// Pale copies of the whole body, taken at most every 32 ms and used again until they are gone
function castGhosts(s,t,C){ const v=vis(),l=v.ghosts; if(!l||still)return; const fast=castAnim(C.c).smear.some(q=>C.t>=q[0]&&C.t<=q[1]);
  for(const q of l)if(q.t<=C.t)alpha((1-(C.t-q.t)/.13)*.5,()=>G.drawImage(q.im,q.x-130,q.y-190,260,230));
  if(fast&&ART.ready&&!(l.length&&C.t-l[l.length-1].t<.032)){ const old=l.length>3?l.shift():{}; l.push({t:C.t,x:s.x,y:s.y,im:silhouette(s,t,PALE[C.id],old.im)}); } }

/* ---------- what she carries ---------- */
// Active effects as calm rings on the ground, at most three. col: colour, k: part of the time that is left. A gem runs back along the ring as it runs out; it blinks at the end.
function heroAura(list,t){
  const o=combatLight(); if(!o)return;
  for(let i=0,n=0;i<list.length&&n<3;i++){
    const q=list[i]; if(q.t<=0)continue;
    const r=41+n*9,h=r*.22,k=q.max?clamp(q.t/q.max,0,1):1,
      a=-Math.PI/2,b=a+TAU*k,x=Math.cos(b)*r,y=4+Math.sin(b)*h,
      low=k<.18&&!still?.66+.34*Math.sin(t*12):1;
    if(!n)fxPool(0,4,r+12,q.col,o*.75);
    n++;
    const old=G.globalAlpha; G.globalAlpha=old*low*o;
    // The bright tip still reads out the remaining duration. Split long
    // arcs into quarters to keep the curve smooth even on the short axis.
    for(let u=a;u<b;u+=TAU/4){
      const l=Math.min(b-u,TAU/4);
      fxArc(0,5,r,h,u,l,3.7,'#2818399c');
      fxArc(0,4,r,h,u,l,3.1,q.col);
    }
    fxGlow(q.col,x,y,10,7,.9); paint1('#fffbe5',star4(x,y,4.7,0,.42));
    G.globalAlpha=old;
  }
}
