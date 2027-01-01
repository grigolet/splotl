// Sound: recorded effects, voices and music. The files are in audio/, made by art-source/audio (see the README there).
// sfx(name,arg) plays an effect, say(word) lets the hero on the field speak, music() keeps music and beam in step with the game (every frame, harmless to call more often).
// announce(word) lets the announcer speak: three two one go victory time defeated clear challenge record.
// sayLine(id) speaks a line of the prologue (rhea_1 ... tali_2) and returns its seconds, or 0 when it cannot; preloadLines() loads them beforehand.
// A place brings its own music with LEVELS[id].music: stage (the usual), causeway, foundry, ramparts, gate, prologue, blitz and blitz2 (the 60-second stages). Each file is loaded when it is needed.
// Everything stays silent until the first tap, while a file is still loading and when a file is missing. The server loads this file too, so nothing here may need a browser at load time.
let ac=null, out=null, beat=0; // beat=0 starts the music of the next fight from the top
const AU={dir:'audio/',ix:null,shift:{},buf:{},live:[],last:{},turn:{},track:null,loading:{},want:'',words:{},sting:0,wantLines:0};
const VOL={music:.55,fx:.8,voice:.85}, volume=k=>clamp(save.vol&&save.vol[k]!=null?save.vol[k]:VOL[k],0,1), curve=v=>v*v*1.55; // sliders: what the ear calls half is about a quarter

// Every effect in fx.mp3 can be played by its name. Here only what differs from the usual: v volume, gap shortest time between two (s), max how many at once, vary random pitch (part of 1), duck how far the music steps back, for how long
const SFX={ world:{gap:.08}, tide:{gap:.05,max:4,vary:.09}, hit:{gap:.07,max:2,vary:.12}, hit_tide:{gap:.09,max:2,vary:.12}, weak:{gap:.09,max:2,vary:.06}, clink:{gap:.09,max:2,vary:.08}, lantern:{vary:.08}, haunt:{gap:.07,max:2,vary:.1}, reed:{gap:.05,max:3,vary:.05}, cinder:{vary:.05}, big_cinder:{max:2,vary:.04}, gale:{gap:.045,max:3,vary:.08}, big_gale:{gap:.2,max:2,vary:.06}, day:{gap:.05,max:3,vary:.035}, facet:{vary:.04}, shard:{gap:.06,max:3,vary:.08}, stone:{gap:.1,max:2},
  boom:{gap:.06,max:3,vary:.07}, boom_big:{max:2,duck:[.6,.7]}, burst:{gap:.1,max:2,duck:[.65,.5]}, burst2:{max:1,duck:[.45,.9]}, decree:{max:2,duck:[.35,1.2],vary:0}, rage:{max:1,vary:0,duck:[.6,1.4]}, slam:{gap:.08,max:3}, fist:{gap:.08,max:3}, land:{gap:.12,max:1,vary:.1}, jump:{gap:.06,max:2,vary:.07}, spit:{gap:.2}, lamp:{gap:.08,max:3,vary:.1}, mob_die:{max:3}, mob_warn:{gap:.12,max:2}, tele:{gap:.15,max:2}, click:{vary:.02}, mob_song:{vary:.02,max:2}, mob_shell:{gap:.08,max:3,vary:.07}, mob_mortar:{gap:.1,vary:.05}, mob_orb:{max:3,vary:.07}, mob_burn:{gap:.1,max:2}, mob_gallop:{vary:0,max:2}, // mob_gallop: call it every frame while the horse runs, one stride follows the other without a gap
  pistol:{gap:.05,max:3,vary:.05}, pickup:{max:1}, learn:{vary:0,max:1}, toll:{vary:0,max:2,duck:[.45,2.2]}, chain_snap:{vary:0,max:1,duck:[.45,1.3]}, win:{vary:0,max:1}, rock_lose:{vary:0,max:1}, rock_clear:{vary:0,max:1,duck:[.1,4.3]}, rock_win:{vary:0,max:1,duck:[.05,3.6]}, rock_chal:{vary:0,max:1,duck:[.05,4.6]}, count:{vary:0,max:1}, gohit:{vary:0,max:1,duck:[.6,.5]}, start:{max:1}, pop:{max:2}, whistle:{max:1,vary:.02},
  loom:{gap:.06,max:3,vary:.05}, smoke:{gap:.06,max:3,vary:.06}, big_smoke:{gap:.2,max:2}, beat:{vary:0,max:2}, beat_hit:{vary:.03,max:2}, debt:{gap:.09,max:3,vary:.07}, coin:{vary:.03,max:2}, coin_win:{vary:0,max:1}, bolt:{gap:.08,max:3,vary:.06}, thunder:{max:1,duck:[.45,1.2]}, settle:{max:2,duck:[.5,.9]}, pane:{max:2}, pane_break:{max:2,duck:[.65,.5]}, ult_oren_up:{vary:0,max:1}, sew:{gap:.12,max:2,vary:.06}, rip:{gap:.12,max:2}, incense:{max:1}, shade:{gap:.1,max:2,vary:.05},
  myth:{gap:.12,max:2,vary:.05,duck:[.75,.4]}, mythup:{vary:0,max:1,duck:[.25,3.6]}, letter:{gap:.03,max:4,vary:0}, mythshot:{is:'chime',v:.3,rate:1.6,gap:.16,max:1,vary:.08},
  pin:{gap:.06,max:3,vary:.06}, sunray:{max:2,duck:[.6,.6]}, moonbeam:{gap:.09,max:3,vary:.06}, moongrow:{vary:.03,max:1}, bowlfull:{vary:0,max:1}, flood:{max:1,duck:[.6,1]}, riverbreak:{max:2}, hawkgrip:{gap:.08,max:3,vary:.05}, hawkdive:{gap:.08,max:3,vary:.06}, peck:{gap:.07,max:3,vary:.08}, hawkcall:{vary:.04,max:1}, duet:{gap:.15,max:2,vary:.04}, sand:{max:1} };
const STEP=[.75,.84,1,1.122,1.26,1.5]; // chime(n): the more, the higher
for(let i=0;i<5;i++)SFX['bell'+i]={is:'bell',rate:[.75,.841,.944,1.122,1.26][i],vary:0}; // the gates of a stage: five rising notes
// The rest has no settings. They are listed because other files ask SFX whether a sound exists.
for(const n of('beam beam_off beam_on big_day big_lantern big_prism big_tide big_world boom boom_big burst burst2 chain_snap chime choke click clink count crack_open crumble dash day decree dodge facet fall fist gate gather gohit haunt hit hit_tide hurt inhale jump lamp land lantern learn mob_banner mob_burn mob_die mob_dive mob_gallop mob_lance mob_lid mob_mortar mob_orb mob_shell mob_shot mob_shove mob_slide mob_song mob_strike mob_warn pickup pistol reload unload pop prismbeam rage reed rush shard skill_aurel skill_casimir skill_ilvara skill_lumi skill_nyra skill_oren skill_rhea skill_tali skill_vesna slam spit start rock_lose rock_clear rock_win rock_chal stone swap tele tide toll toll_hammer toll_high toll_low ult_aurel ult_casimir ult_ilvara ult_lumi ult_nyra ult_oren ult_rhea ult_tali ult_vesna veil weak win world hit chime burst prism skill ult swap fall end').split(' '))SFX[n]=SFX[n]||{};
// Names that depend on the moment. Return the name to play (nothing: silence), and the pitch if it matters.
const PICK={
  hit:()=>({tide:'hit_tide',gale:'hit_tide',lantern:''})[g.w.id]??'hit', chime:n=>['chime',STEP[clamp(n|0,0,5)]], burst:two=>two?'burst2':'burst', prism:()=>'', // the beam is one long sound, see beamSound
  skill:()=>{ say('skill'); return 'skill_'+me().id; }, ult:()=>{ say('ult'); return 'ult_'+me().id; }, swap:()=>{ say('go'); return 'swap'; },
  fall:()=>{ if(state==='done')return 'rock_lose'; say('oops'); return 'fall'; },
  end:()=>g&&g.stage?'rock_clear':'rock_win' };

/* ---------- start and loading ---------- */
function initAudio(){ if(ac){ wake(); return; } const A=window.AudioContext||window.webkitAudioContext; if(!A)return; try{ ac=new A({latencyHint:'interactive'}); const G=v=>{const n=ac.createGain();n.gain.value=v;return n;};
    out=G(0); const lim=ac.createDynamicsCompressor(), post=G(.72); for(const[k,v]of[['threshold',-9],['knee',6],['ratio',20],['attack',.002],['release',.18]])lim[k].value=v; // a limiter: many blasts at once get no louder than one
    AU.bus={fx:G(1),voice:G(1),music:G(1)}; AU.duck=G(1); AU.bus.music.connect(AU.duck); for(const n of[AU.bus.fx,AU.bus.voice,AU.duck])n.connect(lim); lim.connect(post); post.connect(out); out.connect(ac.destination); loudness(); wake(); setInterval(music,120); loadAudio(); }catch(e){ ac=null; } }
const wake=()=>{ if(ac&&ac.state!=='running'&&!document.hidden&&state!=='pause'){ const p=ac.resume(); p&&p.catch&&p.catch(()=>0); } };
function loudness(){ if(!ac)return; const t=ac.currentTime; out.gain.setTargetAtTime(save.mute?0:1,t,.02); for(const k in AU.bus)AU.bus[k].gain.setTargetAtTime(curve(volume(k)),t,.03); }
const grab=f=>fetch(AU.dir+f).then(r=>r.ok?r:Promise.reject(f)), decode=async f=>{ const a=await(await grab(f)).arrayBuffer(); return new Promise((ok,no)=>{ const p=ac.decodeAudioData(a,ok,no); p&&p.catch&&p.catch(no); }); };
// Browsers put a different bit of silence in front of an mp3. Both collections begin with a click at a known time, so the shift can be measured.
async function sheet(k){ const b=await decode(k+'.mp3'), d=b.getChannelData(0), n=Math.min(d.length,b.sampleRate*.28|0); let i=0; while(i<n&&Math.abs(d[i])<.25)i++; AU.shift[k]=i<n?i/b.sampleRate-AU.ix.mark:0; AU.buf[k]=b; }
async function loadAudio(){ try{ AU.ix=await(await grab('index.json')).json(); }catch(e){ return; } for(const k of['fx','voice'])try{ await sheet(k); }catch(e){} for(const n in AU.ix.loops||{})if(SFX[n])SFX[n].gap=AU.ix.loops[n]-.012; AU.ready=1; if(AU.wantLines)preloadLines(); }
// The lines of the prologue are a file of their own, fetched when somebody wants them. Calling it before the first tap is fine.
function preloadLines(){ AU.wantLines=1; if(!ac||!AU.ready||!AU.ix.lines||AU.buf.lines||AU.loading.lines)return; AU.loading.lines=1; sheet('lines').catch(()=>{}).then(()=>{ AU.loading.lines=0; }); }
// Music is large once unpacked, so only the tracks for the moment stay in memory
const NEED={fight:['fight','rage'],blitz:['blitz','rage'],blitz2:['blitz2','rage'],gate:['gate','rage']}, needNow=k=>NEED[k]||(k?[k]:[]);
function needTrack(k){ if(AU.buf['m_'+k]||AU.loading[k]||!AU.ready||!AU.ix.music[k])return; AU.loading[k]=1; decode(k+'.mp3').then(b=>{ AU.loading[k]=0; if(k==='menu'||needNow(AU.want).includes(k))AU.buf['m_'+k]=b; },()=>{}); }

/* ---------- effects ---------- */
// Online there are several fighters: what the others do sounds from where they are, and softer
const mine=()=>typeof match==='undefined'||!match||!match.views||!match.views.includes(g)||g===match.views[match.me];
function hearAt(){ if(mine())return[1,0]; const d=g.p.x-match.views[match.me].p.x; return[clamp(.75-Math.abs(d)/1900,0,.75),clamp(d/1100,-.8,.8)]; }
function playClip(kind,clip,o){ const[v=1,pan=0]=o.at||[], t=ac.currentTime+(o.wait||0), s=ac.createBufferSource(), n=ac.createGain(); s.buffer=AU.buf[kind]; s.playbackRate.value=o.rate||1; n.gain.value=v*(o.v??1); s.connect(n); let e=n; if(pan&&ac.createStereoPanner){ e=ac.createStereoPanner(); e.pan.value=pan; n.connect(e); } e.connect(AU.bus[kind]||AU.bus.voice); s.start(t,Math.max(0,clip[0]+AU.shift[kind]),clip[1]);
  const q={s,n,name:o.name,end:t+clip[1]/(o.rate||1)}; AU.live.push(q); s.onended=()=>{ const i=AU.live.indexOf(q); if(i>=0)AU.live.splice(i,1); e.disconnect(); }; return q; }
const hush=(q,t=.05)=>{ if(!q)return; const now=ac.currentTime; const i=AU.live.indexOf(q); if(i>=0)AU.live.splice(i,1); q.n.gain.cancelScheduledValues(now); q.n.gain.setTargetAtTime(0,now,t/3); try{ q.s.stop(now+t*2); }catch(e){} };
function sfx(name,arg){ if(!ac||sim)return; let rate=1, o=SFX[name]||{}; if(PICK[name]){ let r=PICK[name](arg); if(Array.isArray(r))[r,rate]=r; if(!r)return; name=r; o=SFX[name]||{}; }
  if(!AU.buf.fx||ac.state!=='running')return; if(o.rate)rate=o.rate; let L=AU.ix.fx[o.is||name]; if(!L){ name=name.replace(/^(big|skill|ult)_.*/,(m,k)=>k==='big'?m.slice(4):'pop'); o=SFX[name]||{}; L=AU.ix.fx[name]; if(!L)return; }
  const now=ac.currentTime; if(now-(AU.last[name]??-9)<(o.gap||.03))return; const at=hearAt(); if(at[0]<=0)return; const same=AU.live.filter(q=>q.name===name); if(same.length>=(o.max||3))hush(same[0]); if(AU.live.length>30)hush(AU.live[0]);
  AU.last[name]=now; let i=Math.random()*L.length|0; if(L.length>1&&i===AU.turn[name])i=(i+1)%L.length; AU.turn[name]=i; const w=o.vary??.04; playClip('fx',L[i],{name,at,v:o.v,rate:rate*(1+(Math.random()*2-1)*w)});
  if(name.startsWith('ult_')&&at[0]===1)duck(.4,1.7); else if(o.duck&&at[0]===1)duck(...o.duck); if(name==='win'||name.startsWith('rock_'))AU.sting=now+L[i][1]-.4; } // the menu music waits for the end of it
// A long sound steps back for a word that is spoken over it
function underVoice(name,len){ if(!ac)return; const t=ac.currentTime; for(const q of AU.live)if(q.name.startsWith(name)){ const a=q.n.gain,v=a.value; a.setTargetAtTime(v*.5,t,.06); a.setTargetAtTime(v,t+len,.25); } }
function duck(to,len){ const a=AU.duck.gain,t=ac.currentTime; a.cancelScheduledValues(t); a.setTargetAtTime(to,t,.05); a.setTargetAtTime(1,t+len,.35); }
// The Prism beam: a start, a loop that lasts as long as the beam, an end. music() switches it; other code may do so too.
let beamOn=null; function beamSound(on){ if(!ac||!AU.buf.fx||!AU.ix.beam||!!on===!!beamOn)return; if(!on){ hush(beamOn,.09); beamOn=null; if(state==='play')sfx('beam_off'); return; }
  const c=AU.ix.fx.beam[0], a=c[0]+AU.ix.beam[0]+AU.shift.fx, s=ac.createBufferSource(), n=ac.createGain(), t=ac.currentTime; s.buffer=AU.buf.fx; s.loop=true; s.loopStart=a; s.loopEnd=a+AU.ix.beam[1]; n.gain.setValueAtTime(0,t); n.gain.setTargetAtTime(1,t,.05); s.connect(n); n.connect(AU.bus.fx); s.start(t,a+Math.random()*2); beamOn={s,n}; sfx('beam_on'); }

/* ---------- voices ---------- */
// An ultimate: the hero shouts its name.
// word: [line in voice.mp3, rank, seconds before the same word may come again, chance]. A higher rank interrupts a lower one. A swap always speaks, only a fall, an ultimate and the announcer are above it.
const TALK={ go:['enter',2.5,0,1], skill:['skill',2,2,1], ult:['ult',4,0,1], ouch:['hurt',1,3,.85], hah:['dodge',1,10,.6], oops:['fall',4,0,1], yay:['win',3,0,1] };
const SKIPLINE=[]; // lines never to play, such as 'skill0' (for every hero, the line with the name of the skill) or 'rhea.skill0'
const CALLER=9, COUNTING=['three','two','one','go']; // the announcer's rank
const voiceLines=k=>(AU.ix.voice[k]||[]).map((c,i)=>i).filter(i=>!SKIPLINE.includes(k+i)&&!SKIPLINE.includes(k.split('.')[1]+i));
function voicePick(k){ const I=voiceLines(k); if(!I.length)return-1; const J=I.length>1?I.filter(i=>i!==AU.turn[k]):I; return AU.turn[k]=J[Math.random()*J.length|0]; } // never the same line twice in a row
const quietHeroes=()=>AU.live.filter(q=>q.rank&&q.rank<CALLER).forEach(q=>hush(q,.03)); // also a line that still waits for its turn
const voiceNow=()=>AU.voice&&AU.voice.end>ac.currentTime+.05?AU.voice:null;
function say(word,id){ if(!g||sim)return; const T=TALK[word]; if(!T)return; const own=mine(); if(!ac||!AU.buf.voice||ac.state!=='running'){ g.p.talk=.45; return; }
  const h=id||me().id, now=ac.currentTime, busy=voiceNow(), key=word+(own?'':g.i); let wait=word==='yay'?.7:word==='ult'?.08:.02; if(!own&&T[1]<4)return;
  const call=(AU.callEnd||0)-now; if(call>.05){ if(word!=='yay')return; wait=call+.1; } // nobody talks over the announcer
  if(busy){ const left=busy.end-now; if(word==='go'&&busy.word==='go'&&busy.who===h&&now-busy.from<.5)return; // the same arrival reported twice
    if(busy.rank===CALLER); else if(word==='skill'&&busy.word==='go'&&left<.85)wait=left+.02; // these wait for their turn
    else if(busy.rank>T[1]||busy.rank===T[1]&&T[1]!==2.5&&T[1]!==4)return; }
  if(now-(AU.words[key]??-99)<T[2]||T[1]===1&&now-(AU.spoke??-99)<1.2||Math.random()>T[3])return;
  const at=hearAt(), k=h+'.'+T[0]; if(at[0]<=0)return; const i=voicePick(k); if(i<0)return; const c=AU.ix.voice[k][i]; if(busy&&wait<.71&&!(word==='skill'&&busy.word==='go'))quietHeroes(); AU.words[key]=AU.spoke=now;
  const q=playClip('voice',c,{name:'voice',at,wait,rate:1}); q.rank=T[1]; q.word=word; q.who=h; q.from=now; AU.voice=q; g.p.talk=c[1]; if(own&&T[1]>1&&word!=='go')duck(word==='ult'||word==='oops'?.4:.55,c[1]+wait); }
// The announcer stands above everybody. The count cuts itself short, the words at the end wait for each other ('victory', then 'record'). Returns the seconds until the word is over.
function announce(word){ if(!ac||sim||!AU.buf.voice||ac.state!=='running')return 0; const L=AU.ix.voice['call.'+word]; if(!L)return 0; const now=ac.currentTime, busy=voiceNow(), late=busy&&busy.word==='yay'?busy.who:null, before=(AU.callEnd||0)>now?AU.caller:null, queue=before&&!COUNTING.includes(word)&&!COUNTING.includes(before.word), wait=queue?AU.callEnd-now+.12:.02;
  quietHeroes(); if(before&&!queue)hush(before,.03); const c=L[voicePick('call.'+word)], q=playClip('voice',c,{name:'voice',wait,rate:1}); q.rank=CALLER; q.word=word; q.from=now; AU.voice=AU.caller=q; AU.callEnd=now+wait+c[1]; duck(.35,wait+c[1]); if(late)say('yay',late); return wait+c[1]; } // the hero's own word of victory comes after it

// A line of the prologue. It stands above the heroes' own words and below the announcer, whom it lets finish. rhea_4 is the cry of her skill.
const LINERANK=5, LINECRY={rhea_4:'rhea.skill'};
function sayLine(id){ if(!ac||sim||!AU.ready||ac.state!=='running')return 0; const cry=LINECRY[id], kind=cry?'voice':'lines', c=cry?(AU.ix.voice[cry]||[])[0]:(AU.ix.lines||{})[id]; if(!c)return 0; if(!AU.buf[kind]){ if(!cry)preloadLines(); return 0; }
  const now=ac.currentTime, wait=Math.max(.02,(AU.callEnd||0)-now+.1), who=id.split('_')[0]; quietHeroes(); const q=playClip(kind,c,{name:'voice',wait,rate:1}); q.rank=LINERANK; q.word='line'; q.who=who; q.from=now; AU.voice=q; AU.spoke=now; if(g&&g.p&&me().id===who)g.p.talk=wait+c[1]; duck(.5,wait+c[1]); return wait+c[1]; }

/* ---------- music ---------- */
// Which track fits. A place has its own (LEVELS[id].music, a stage without one plays 'stage') until a boss stands in it. g.track (the name of any track) overrides all of this.
function placeTrack(){ const L=g.stage?g.stage.L:g.sel&&LEVELS[g.sel.level], k=L&&L.music; return k&&AU.ix&&AU.ix.music[k]?k:g.stage?'stage':''; }
const bossHere=()=>(g.mobs||[]).some(e=>!e.gone&&BOSSES.some(q=>q.id===e.id&&q.id!=='dummy'));
function trackNow(){ if(state==='menu'&&!$('title').hidden)return ''; if(state==='done')return ac.currentTime<AU.sting?'':'menu'; if(state!=='play'&&state!=='pause')return ac.currentTime<AU.sting?'':'menu'; if(!g||g.outro)return ''; const m=typeof match!=='undefined'&&match, own=g.stage&&g.stage.L.boss, k=g.track||((!bossHere()||own)&&placeTrack()||'fight'); return (k==='fight'||own&&bossHere())&&(g.rage>1||m&&m.t>(m.bases?150:80))?'rage':k; }
function startTrack(k,when,fade){ const b=AU.buf['m_'+k], M=AU.ix.music[k], s=ac.createBufferSource(), n=ac.createGain(); s.buffer=b; s.loop=true; s.loopStart=M.pre+(M.intro||0); s.loopEnd=s.loopStart+M.len; n.gain.setValueAtTime(0,when); n.gain.linearRampToValueAtTime(1,when+fade); s.connect(n); n.connect(AU.bus.music); s.start(when,M.pre); return{k,s,n,t:when}; }
function endTrack(q,when,fade){ if(!q)return; q.n.gain.cancelScheduledValues(when); q.n.gain.setValueAtTime(1,when); q.n.gain.linearRampToValueAtTime(0,when+fade); q.s.stop(when+fade+.05); q.s.onended=()=>q.n.disconnect(); }
const dropTrack=q=>{ if(q&&q.k!=='menu'&&!needNow(AU.want).includes(q.k))delete AU.buf['m_'+q.k]; }; // out of memory; what still fades out holds on to its own sound
function music(){ if(!ac||sim)return; if(state==='pause'||document.hidden){ if(ac.state==='running')ac.suspend(); return; } if(ac.state!=='running')return;
  const p=g&&g.p; beamSound(state==='play'&&p&&mine()&&g.w.beam&&g.beam&&input.fire&&!reloading(me())&&p.ko<=0&&g.ready<=0&&g.over===null); if(state==='play'&&g.rage>1&&AU.rage<2)sfx('rage'); AU.rage=state==='play'&&g?g.rage:0;
  if(!AU.ready)return; const k=trackNow(), now=ac.currentTime, cur=AU.track; if(state==='play'&&beat===0){ beat=1; sfx('start'); if(cur&&cur.k===k){ endTrack(cur,now,.3); AU.track=null; } }
  if(k!==AU.want){ AU.want=k; const keep=needNow(k); keep.forEach(needTrack); for(const m of Object.keys(AU.buf))if(k&&m.startsWith('m_')){ const q=m.slice(2); if(!keep.includes(q)&&q!=='menu'&&!(AU.track&&AU.track.k===q))delete AU.buf[m]; } }
  if(AU.track&&AU.track.k===k)return; if(!k){ endTrack(AU.track,now,.6); AU.track=null; return; } if(!AU.buf['m_'+k]){ needTrack(k); if(AU.track&&k!=='rage'){ endTrack(AU.track,now,.8); dropTrack(AU.track); AU.track=null; } return; }
  const old=AU.track; if(old&&old.k==='fight'&&k==='rage'){ const bar=AU.ix.music.fight.beat*4, T=old.t+Math.ceil((now+.06-old.t)/bar)*bar; endTrack(old,T,.25); AU.track=startTrack(k,T,.02); return; } // both have the same tempo: change on the bar
  endTrack(old,now,.9); AU.track=startTrack(k,now+.05,k==='menu'?1.6:.12); dropTrack(old); }

/* ---------- page: first tap, buttons, hidden page, sliders ---------- */
for(const e of['pointerdown','touchend','click','keydown'])addEventListener(e,()=>initAudio(),{passive:true});
addEventListener('click',e=>{ const t=e.target; if(t&&t.closest&&t.closest('button'))sfx('click'); });
document.addEventListener('visibilitychange',()=>{ if(!ac)return; if(document.hidden)ac.suspend(); else wake(); });
function volumeBox(){ const box=el('div','volume',el('h2','','Volume')), row=el('div','row'); for(const[k,name]of[['music','Music'],['fx','Effects'],['voice','Voices']]){ const r=el('input'); r.type='range'; r.min=0; r.max=100; r.step=5; r.value=volume(k)*100; r.id='vol-'+k; r.oninput=()=>{ save.vol={...save.vol,[k]:r.value/100}; loudness(); }; r.onchange=()=>{ store(); if(k==='fx')sfx('weak'); if(k==='voice')sample(); }; row.append(el('label','',el('span','',name),r)); } box.append(row); return box; }
function sample(){ const L=ac&&AU.ix&&AU.buf.voice&&AU.ix.voice[save.view+'.pick']; if(L&&ac.state==='running'){ if(AU.voice)hush(AU.voice); AU.voice=playClip('voice',L[0],{name:'voice'}); AU.voice.rank=1; } }
