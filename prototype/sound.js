// Sound: recorded effects, voices and music. The files are in audio/, made by art-source/audio (see the README there).
// sfx(name,arg) plays an effect, say(word) lets the hero on the field speak, music() keeps music and beam in step with the game (every frame, harmless to call more often).
// Everything stays silent until the first tap, while a file is still loading and when a file is missing. The server loads this file too, so nothing here may need a browser at load time.
let ac=null, out=null, beat=0; // beat=0 starts the music of the next fight from the top
const AU={dir:'audio/',ix:null,shift:{},buf:{},live:[],last:{},turn:{},track:null,loading:{},want:'',words:{},sting:0};
const VOL={music:.55,fx:.8,voice:.85}, volume=k=>clamp(save.vol&&save.vol[k]!=null?save.vol[k]:VOL[k],0,1), curve=v=>v*v*1.55; // sliders: what the ear calls half is about a quarter

// Every effect in fx.mp3 can be played by its name. Here only what differs from the usual: v volume, gap shortest time between two (s), max how many at once, vary random pitch (part of 1), duck how far the music steps back, for how long
const SFX={ world:{gap:.08}, tide:{gap:.05,max:4,vary:.09}, hit:{gap:.07,max:2,vary:.12}, hit_tide:{gap:.09,max:2,vary:.12}, weak:{gap:.09,max:2,vary:.06}, clink:{gap:.09,max:2,vary:.08}, lantern:{vary:.08}, haunt:{gap:.07,max:2,vary:.1}, reed:{gap:.05,max:3,vary:.03}, day:{gap:.05,max:3,vary:.04}, facet:{vary:.03}, shard:{gap:.06,max:3,vary:.08}, stone:{gap:.1,max:2},
  boom:{gap:.06,max:3,vary:.07}, boom_big:{max:2,duck:[.6,.7]}, burst:{gap:.1,max:2,duck:[.65,.5]}, burst2:{max:1,duck:[.45,.9]}, decree:{max:2,duck:[.35,1.2],vary:0}, rage:{max:1,vary:0,duck:[.6,1.4]}, slam:{gap:.08,max:3}, fist:{gap:.08,max:3}, land:{gap:.12,max:1,vary:.1}, jump:{gap:.06,max:2,vary:.07}, spit:{gap:.2}, lamp:{gap:.08,max:3,vary:.1}, mob_die:{max:3}, mob_warn:{gap:.12,max:2}, tele:{gap:.15,max:2}, click:{vary:.02}, win:{vary:0,max:1}, lose:{vary:0,max:1}, start:{max:1}, pop:{max:2} };
const STEP=[.75,.84,1,1.122,1.26,1.5]; // chime(n): the more, the higher
for(let i=0;i<5;i++)SFX['bell'+i]={is:'bell',rate:[.75,.841,.944,1.122,1.26][i],vary:0}; // the gates of a stage: five rising notes
// The rest has no settings. They are listed because other files ask SFX whether a sound exists.
for(const n of('beam beam_off beam_on big_day big_lantern big_prism big_tide big_world boom boom_big burst burst2 chime choke click clink crack_open crumble dash day decree dodge facet fall fist gate gather haunt hit hit_tide hurt inhale jump lamp land lantern lose mob_die mob_shot mob_shove mob_slide mob_strike mob_warn pop prismbeam rage reed rush shard skill_ilvara skill_lumi skill_nyra skill_oren skill_rhea skill_tali slam spit start stone swap tele tide toll_hammer toll_high toll_low ult_ilvara ult_lumi ult_nyra ult_oren ult_rhea ult_tali veil weak win world hit chime burst prism skill ult swap fall end').split(' '))SFX[n]=SFX[n]||{};
// Names that depend on the moment. Return the name to play (nothing: silence), and the pitch if it matters.
const PICK={
  hit:()=>({tide:'hit_tide',reed:'hit_tide',lantern:''})[g.w.id]??'hit', chime:n=>['chime',STEP[clamp(n|0,0,5)]], burst:two=>two?'burst2':'burst', prism:()=>'', // the beam is one long sound, see beamSound
  skill:()=>{ say('skill'); return 'skill_'+me().id; }, ult:()=>{ say('ult'); return 'ult_'+me().id; }, swap:()=>{ say('go'); return 'swap'; },
  fall:()=>{ if(state==='done')return 'lose'; say('oops'); return 'fall'; }, end:()=>'win' };

/* ---------- start and loading ---------- */
function initAudio(){ if(ac){ wake(); return; } const A=window.AudioContext||window.webkitAudioContext; if(!A)return; try{ ac=new A({latencyHint:'interactive'}); const G=v=>{const n=ac.createGain();n.gain.value=v;return n;};
    out=G(0); const lim=ac.createDynamicsCompressor(), post=G(.72); for(const[k,v]of[['threshold',-9],['knee',6],['ratio',20],['attack',.002],['release',.18]])lim[k].value=v; // a limiter: many blasts at once get no louder than one
    AU.bus={fx:G(1),voice:G(1),music:G(1)}; AU.duck=G(1); AU.bus.music.connect(AU.duck); for(const n of[AU.bus.fx,AU.bus.voice,AU.duck])n.connect(lim); lim.connect(post); post.connect(out); out.connect(ac.destination); loudness(); wake(); setInterval(music,120); loadAudio(); }catch(e){ ac=null; } }
const wake=()=>{ if(ac&&ac.state!=='running'&&!document.hidden&&state!=='pause'){ const p=ac.resume(); p&&p.catch&&p.catch(()=>0); } };
function loudness(){ if(!ac)return; const t=ac.currentTime; out.gain.setTargetAtTime(save.mute?0:1,t,.02); for(const k in AU.bus)AU.bus[k].gain.setTargetAtTime(curve(volume(k)),t,.03); }
const grab=f=>fetch(AU.dir+f).then(r=>r.ok?r:Promise.reject(f)), decode=async f=>{ const a=await(await grab(f)).arrayBuffer(); return new Promise((ok,no)=>{ const p=ac.decodeAudioData(a,ok,no); p&&p.catch&&p.catch(no); }); };
// Browsers put a different bit of silence in front of an mp3. Both collections begin with a click at a known time, so the shift can be measured.
async function sheet(k){ const b=await decode(k+'.mp3'), d=b.getChannelData(0), n=Math.min(d.length,b.sampleRate*.28|0); let i=0; while(i<n&&Math.abs(d[i])<.25)i++; AU.shift[k]=i<n?i/b.sampleRate-AU.ix.mark:0; AU.buf[k]=b; }
async function loadAudio(){ try{ AU.ix=await(await grab('index.json')).json(); }catch(e){ return; } for(const k of['fx','voice'])try{ await sheet(k); }catch(e){} AU.ready=1; }
// Music is large once unpacked, so only the tracks for the moment stay in memory
const NEED={menu:['menu'],fight:['fight','rage'],rage:['rage'],stage:['stage']};
function needTrack(k){ if(AU.buf['m_'+k]||AU.loading[k]||!AU.ready||!AU.ix.music[k])return; AU.loading[k]=1; decode(k+'.mp3').then(b=>{ AU.buf['m_'+k]=b; AU.loading[k]=0; },()=>{}); }

/* ---------- effects ---------- */
// Online there are several fighters: what the others do sounds from where they are, and softer
const mine=()=>typeof match==='undefined'||!match||!match.views||!match.views.includes(g)||g===match.views[match.me];
function hearAt(){ if(mine())return[1,0]; const d=g.p.x-match.views[match.me].p.x; return[clamp(.75-Math.abs(d)/1900,0,.75),clamp(d/1100,-.8,.8)]; }
function playClip(kind,clip,o){ const[v=1,pan=0]=o.at||[], t=ac.currentTime+(o.wait||0), s=ac.createBufferSource(), n=ac.createGain(); s.buffer=AU.buf[kind]; s.playbackRate.value=o.rate||1; n.gain.value=v*(o.v??1); s.connect(n); let e=n; if(pan&&ac.createStereoPanner){ e=ac.createStereoPanner(); e.pan.value=pan; n.connect(e); } e.connect(AU.bus[kind]); s.start(t,Math.max(0,clip[0]+AU.shift[kind]),clip[1]);
  const q={s,n,name:o.name,end:t+clip[1]/(o.rate||1)}; AU.live.push(q); s.onended=()=>{ const i=AU.live.indexOf(q); if(i>=0)AU.live.splice(i,1); e.disconnect(); }; return q; }
const hush=(q,t=.05)=>{ if(!q)return; const now=ac.currentTime; const i=AU.live.indexOf(q); if(i>=0)AU.live.splice(i,1); q.n.gain.cancelScheduledValues(now); q.n.gain.setTargetAtTime(0,now,t/3); try{ q.s.stop(now+t*2); }catch(e){} };
function sfx(name,arg){ if(!ac||sim)return; let rate=1, o=SFX[name]||{}; if(PICK[name]){ let r=PICK[name](arg); if(Array.isArray(r))[r,rate]=r; if(!r)return; name=r; o=SFX[name]||{}; }
  if(!AU.buf.fx||ac.state!=='running')return; if(o.rate)rate=o.rate; let L=AU.ix.fx[o.is||name]; if(!L){ name=name.replace(/^(big|skill|ult)_.*/,(m,k)=>k==='big'?m.slice(4):'pop'); o=SFX[name]||{}; L=AU.ix.fx[name]; if(!L)return; }
  const now=ac.currentTime; if(now-(AU.last[name]??-9)<(o.gap||.03))return; const at=hearAt(); if(at[0]<=0)return; const same=AU.live.filter(q=>q.name===name); if(same.length>=(o.max||3))hush(same[0]); if(AU.live.length>30)hush(AU.live[0]);
  AU.last[name]=now; let i=Math.random()*L.length|0; if(L.length>1&&i===AU.turn[name])i=(i+1)%L.length; AU.turn[name]=i; const w=o.vary??.04; playClip('fx',L[i],{name,at,v:o.v,rate:rate*(1+(Math.random()*2-1)*w)});
  if(name.startsWith('ult_')&&at[0]===1)duck(.4,1.7); else if(o.duck&&at[0]===1)duck(...o.duck); if(name==='win'||name==='lose')AU.sting=now+(name==='win'?3.6:3); }
function duck(to,len){ const a=AU.duck.gain,t=ac.currentTime; a.cancelScheduledValues(t); a.setTargetAtTime(to,t,.05); a.setTargetAtTime(1,t+len,.35); }
// The Prism beam: a start, a loop that lasts as long as the beam, an end. music() switches it; other code may do so too.
let beamOn=null; function beamSound(on){ if(!ac||!AU.buf.fx||!AU.ix.beam||!!on===!!beamOn)return; if(!on){ hush(beamOn,.09); beamOn=null; if(state==='play')sfx('beam_off'); return; }
  const c=AU.ix.fx.beam[0], a=c[0]+AU.ix.beam[0]+AU.shift.fx, s=ac.createBufferSource(), n=ac.createGain(), t=ac.currentTime; s.buffer=AU.buf.fx; s.loop=true; s.loopStart=a; s.loopEnd=a+AU.ix.beam[1]; n.gain.setValueAtTime(0,t); n.gain.setTargetAtTime(1,t,.05); s.connect(n); n.connect(AU.bus.fx); s.start(t,a+Math.random()*2); beamOn={s,n}; sfx('beam_on'); }

/* ---------- voices ---------- */
// word: [line in voice.mp3, importance, seconds before the same word may come again, chance]
const TALK={ go:['enter',1,11,1], skill:['skill',2,6,1], ult:['ult',4,0,1], ouch:['hurt',1,6,.7], hah:['dodge',1,10,.6], oops:['fall',3,0,1], yay:['win',3,0,1] };
function say(word,id){ if(!g||sim)return; const T=TALK[word]; if(!T)return; const own=mine(); if(!ac||!AU.buf.voice||ac.state!=='running'){ g.p.talk=.45; return; }
  const h=id||me().id, L=AU.ix.voice[h+'.'+T[0]], now=ac.currentTime, busy=AU.voice&&AU.voice.end>now-.25?AU.voice:null, key=word+(own?'':g.i); if(!L)return; if(!own&&T[1]<4)return; if(busy&&busy.rank>=T[1]||now-(AU.words[key]??-99)<T[2]||T[1]===1&&now-(AU.spoke??-99)<4||Math.random()>T[3])return;
  const at=hearAt(); if(at[0]<=0)return; if(busy)hush(busy); AU.words[key]=AU.spoke=now; const k=h+word, i=((AU.turn[k]??(Math.random()*L.length|0))+1)%L.length; AU.turn[k]=i; const q=playClip('voice',L[i],{name:'voice',at,wait:word==='yay'?.7:word==='ult'?.12:.04,rate:1}); q.rank=T[1]; AU.voice=q; g.p.talk=L[i][1]; if(own&&T[1]>1)duck(.55,L[i][1]); }

/* ---------- music ---------- */
// Which track fits. A stage has its own until a boss stands in it. g.track ('stage', 'fight', 'rage', 'menu') overrides all of this.
function trackNow(){ if(state==='done')return ac.currentTime<AU.sting?'':'menu'; if(state!=='play'&&state!=='pause')return 'menu'; if(!g)return ''; const m=typeof match!=='undefined'&&match, k=g.track||(g.stage&&!(g.mobs||[]).some(e=>!e.gone&&BOSSES.some(q=>q.id===e.id&&q.id!=='dummy'))?'stage':'fight'); return k==='fight'&&(g.rage>1||m&&m.t>(m.relay?150:80))?'rage':k; }
function startTrack(k,when,fade){ const b=AU.buf['m_'+k], M=AU.ix.music[k], s=ac.createBufferSource(), n=ac.createGain(); s.buffer=b; s.loop=true; s.loopStart=M.pre; s.loopEnd=M.pre+M.len; n.gain.setValueAtTime(0,when); n.gain.linearRampToValueAtTime(1,when+fade); s.connect(n); n.connect(AU.bus.music); s.start(when,M.pre); return{k,s,n,t:when}; }
function endTrack(q,when,fade){ if(!q)return; q.n.gain.cancelScheduledValues(when); q.n.gain.setValueAtTime(1,when); q.n.gain.linearRampToValueAtTime(0,when+fade); q.s.stop(when+fade+.05); q.s.onended=()=>q.n.disconnect(); }
function music(){ if(!ac||sim)return; if(state==='pause'||document.hidden){ if(ac.state==='running')ac.suspend(); return; } if(ac.state!=='running')return;
  const p=g&&g.p; beamSound(state==='play'&&p&&mine()&&g.w.beam&&g.beam&&input.fire&&p.ko<=0&&g.ready<=0&&g.over===null); if(state==='play'&&g.rage>1&&AU.rage<2)sfx('rage'); AU.rage=state==='play'&&g?g.rage:0;
  if(!AU.ready)return; const k=trackNow(), now=ac.currentTime, cur=AU.track; if(state==='play'&&beat===0){ beat=1; sfx('start'); if(cur&&cur.k===k){ endTrack(cur,now,.3); AU.track=null; } }
  if(k!==AU.want){ AU.want=k; const keep=NEED[k]||[]; keep.forEach(needTrack); for(const q in NEED)if(k&&!keep.includes(q)&&q!=='menu'&&!(AU.track&&AU.track.k===q))delete AU.buf['m_'+q]; }
  if(AU.track&&AU.track.k===k)return; if(!k){ endTrack(AU.track,now,.6); AU.track=null; return; } if(!AU.buf['m_'+k]){ needTrack(k); if(AU.track&&k!=='rage'){ endTrack(AU.track,now,.8); AU.track=null; } return; }
  const old=AU.track; if(old&&old.k==='fight'&&k==='rage'){ const bar=AU.ix.music.fight.beat*4, T=old.t+Math.ceil((now+.06-old.t)/bar)*bar; endTrack(old,T,.25); AU.track=startTrack(k,T,.02); return; } // both have the same tempo: change on the bar
  endTrack(old,now,.9); AU.track=startTrack(k,now+.05,k==='menu'?1.6:.12); }

/* ---------- page: first tap, buttons, hidden page, sliders ---------- */
for(const e of['pointerdown','touchend','click','keydown'])addEventListener(e,()=>initAudio(),{passive:true});
addEventListener('click',e=>{ const t=e.target; if(t&&t.closest&&t.closest('button'))sfx('click'); });
document.addEventListener('visibilitychange',()=>{ if(!ac)return; if(document.hidden)ac.suspend(); else wake(); });
function volumeBox(){ const box=el('div','volume',el('h2','','Volume')), row=el('div','row'); for(const[k,name]of[['music','Music'],['fx','Effects'],['voice','Voices']]){ const r=el('input'); r.type='range'; r.min=0; r.max=100; r.step=5; r.value=volume(k)*100; r.id='vol-'+k; r.oninput=()=>{ save.vol={...save.vol,[k]:r.value/100}; loudness(); }; r.onchange=()=>{ store(); if(k==='fx')sfx('weak'); if(k==='voice')sample(); }; row.append(el('label','',el('span','',name),r)); } box.append(row); return box; }
function sample(){ const L=ac&&AU.ix&&AU.buf.voice&&AU.ix.voice[save.view+'.enter']; if(L&&ac.state==='running'){ if(AU.voice)hush(AU.voice); AU.voice=playClip('voice',L[0],{name:'voice'}); AU.voice.rank=1; } }
