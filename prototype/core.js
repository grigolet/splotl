// Afterburst (its first name was Splotl). The rules (update and everything it calls) know nothing about drawing, touch or sound hardware,
// so a script can run them at full speed to check balance, and later a server can.
const H=640, FLOOR=560, CELL=4, CH=H/CELL, DUR=60, DT=1/120, GUNY=53, CEIL=-90, DASHCD=1.1;
let W=1760, CW=W/CELL; // the width depends on the place: one screen for a boss, longer for a stage. setWorld changes it
let g=null;
// The body that can be hit: a line from the knees to the head. Crouching makes it short and low. gunH: height of the gun over the feet.
const gunH=p=>GUNY-26*(p.duck||0), touches=(x,y,r,p=g.p)=>{ const lo=p.y-22+4*(p.low||0),hi=p.y-62+28*(p.low||0); return Math.hypot(x-p.x,y-clamp(y,hi,lo))<r; };
// What cards and difficulties do to a run. They never touch the rules directly: tw asks whether a number is changed, hook tells that something happened.
// g.tw[name]: a function (value, ...more) => value. g.on[event]: functions. g.kits: (hero) => parts for that hero's hits. g.foes2: (hero, o) => parts that depend on the enemy in focus. A part is [attribute, value]. Filled by sel.mods: functions (g) that newGame calls. Never between players.
const tw=(k,v,...a)=>{ const f=g&&g.tw&&g.tw[k]; return f?f(v,...a):v; }, hook=(e,...a)=>{ const L=g&&g.on&&g.on[e]; if(L)for(const f of L)f(...a); };
const change=(k,fn)=>{ const was=g.tw[k]; g.tw[k]=was?(v,...a)=>fn(was(v,...a),...a):fn; }, when=(e,fn)=>(g.on[e]||(g.on[e]=[])).push(fn); // used inside a mod: change('heal',v=>v*.6), when('burst',(enemy,by)=>...)
const $=id=>document.getElementById(id), clamp=(v,a,b)=>v<a?a:v>b?b:v, rnd=(a=1,b=0)=>b+Math.random()*(a-b), dist=(a,b,c,d)=>Math.hypot(a-c,b-d), pick=(list,id)=>list.find(o=>o.id===id)||list[0];
const still=matchMedia('(prefers-reduced-motion: reduce)').matches, RULES=16; // RULES: runs from other rules are not comparable
let save={boss:'monolith',cores:{},team:[...STARTERS],guns:{},view:'rhea',tab:'hero',mute:false,look:'animepix',auto:0,nums:1,hard:0,lock:1,comeback:0,ctl:{},lay:0,runs:[]};
try{ const o=JSON.parse(localStorage.splotl||'{}'); if(o.round!==RULES){ const{ctl={},mute=false,auto=0,vol,look,team,guns,cores,view,name,nums=1,stages={},runs=[]}=o; save={...save,ctl,mute,auto,vol,nums,schooled:o.schooled||runs.length||Object.keys(stages).length?1:0,look:look==='anime'?'anime':'animepix',...o.round>=11?{team,guns:guns||{},cores:cores||{},view,name}:o.round?{team:[...ADVANCED],view:ADVANCED[0]}:{}}; } else save={...save,...o}; }catch(e){} // older saves keep buttons, options and the team; their records belong to other rules
save.team=[...new Set([...Array.isArray(save.team)?save.team:[],...save.realm==='plan'?[]:STARTERS])].filter(id=>HEROES[id]).slice(0,3); if(!HEROES[save.view])save.view=save.team[0];
save.round=RULES; if(save.lay!==13){ save.ctl={}; save.lay=13; } // the buttons have new places since round 13
const store=()=>{ try{ localStorage.splotl=JSON.stringify(save); }catch(e){} if(typeof acctSoon==='function')acctSoon(); };
const accent=()=>HEROES[me().id].col;

/* ---------- ground and platforms: a grid for collisions plus a painted canvas ---------- */
let solid=new Uint8Array(CW*CH); // 1 thin platform: heroes jump through it, shots pass. 2 ground. 3 thick: nobody and no shot gets through
function setWorld(w){ if(w!==W||solid.length!==w/CELL*CH){ W=w; CW=w/CELL; solid=new Uint8Array(CW*CH); } }
const at1=(arr,x,y)=>{ const i=x/CELL|0,j=y/CELL|0; return i<0||j<0||i>=CW||j>=CH?0:arr[j*CW+i]; };
// Places. A boss brings its own platforms (BOSS[id].layout, one screen); stages and online maps add themselves to LEVELS: {w, layout:[[x,y,w,h],...]}
const LEVELS={}, levelOf=id=>LEVELS[id]||{w:1760,layout:BOSS[id].layout}, placeOf=sel=>sel.level||sel.boss;
// A thick one may have slopes: [length on the left, length on the right], from its upper edge down to its lower one. rampAt: how far the top lies below the upper edge at u
const THIN=20, rampAt=([l,r],u,w,h)=>u<l?h*(1-u/l):w-u<r?h*(1-(w-u)/r):0; let thick=false; // is there anything thick in this place?
function buildTerrain(id,where){ const L=levelOf(id); if(!sim&&typeof setPlace==='function')setPlace(L.place||where||'quay'); setWorld(L.w); solid.fill(0); for(let j=FLOOR/CELL;j<CH;j++)solid.fill(2,j*CW,(j+1)*CW); for(const[x,y,w,h,kind=1,ramp]of L.layout)for(let i=Math.ceil(x/CELL);i<(x+w)/CELL;i++)for(let j=Math.ceil((y+(ramp?rampAt(ramp,i*CELL+2-x,w,h):0))/CELL);j<(y+(kind===1?Math.min(h,THIN):h))/CELL;j++)solid[j*CW+i]=kind; thick=L.layout.some(q=>q[4]===3); if(!sim)drawTerrain(id); }
// The painted ground is kept in tiles, so a place may be as wide as it likes: a phone cannot hold one canvas of 8,000 units. Only what is in view is painted, and the farthest tile is used again.
const TILE=880, LAP=3, TS=1.5, FREE=-999; let tiles=[], tileOf=null;
function drawTerrain(id){ tileOf=levelOf(id); for(const q of tiles)q.i=FREE; }
function paintTile(q,i){ if(!q.c){ q.c=document.createElement('canvas'); q.c.width=(TILE+LAP*2)*TS; q.c.height=H*TS; } q.i=i; q.art=ART.ready; const k=q.c.getContext('2d'),o=G,x0=i*TILE-LAP,x1=x0+TILE+LAP*2; G=k; k.setTransform(1,0,0,1,0,0); k.clearRect(0,0,q.c.width,q.c.height); k.setTransform(TS,0,0,TS,-x0*TS,0); if(typeof drawProps==='function')drawProps(tileOf,x0,x1); LK.ground(k,Infinity,FLOOR,H,x0,x1); for(const[x,y,w,h,kind,ramp]of tileOf.layout)if(x<x1+20&&x+w>x0-20)kind===3?drawThick(x,y,w,h,ramp):drawThin(x,y,w); G=o; }
function drawGround(c,x0,x1){ const a=Math.floor(x0/TILE),b=Math.floor(x1/TILE),mid=(a+b)/2; for(let i=a;i<=b;i++){ let q=tiles.find(q=>q.i===i); if(!q||q.art!==ART.ready){ if(!q){ if(tiles.length<b-a+2)tiles.push(q={i:FREE}); else q=tiles.reduce((m,n)=>n.i===FREE||m.i!==FREE&&Math.abs(n.i-mid)>Math.abs(m.i-mid)?n:m); } paintTile(q,i); } c.drawImage(q.c,i*TILE-LAP,0,TILE+LAP*2,H); } }

/* ---------- game state ---------- */
let state='menu', sim=false, hitstop=0, slow=0;
const input={x:0,down:false,jump:false,jumpHeld:false,dash:false,buddy:false,recall:false,pal:false,ult:false,swap:-1,combo:-1,fire:false,aim:null};
// An enemy, large or small. Without hp it cannot die (the 60 second fights). Marks stay on the enemy that got them.
const enemy=(id,o={})=>({id,x:BOSS[id].x,y:BOSS[id].y,vx:0,vy:0,f:-1,state:'idle',t:1.4,walk:0,squash:0,flash:0,next:null,k:0,eat:0,bit:0,hp:null,...o,max:o.hp||null,mk:{wound:null,haunt:null,crystal:null,burst:null}});
// Runs fn with another enemy in focus
function onto(e,fn){ const was=g.b; g.b=e; try{ return fn(); } finally{ g.b=was; } }
// Boss fights and the hard stages begin with every ultimate ready
const fullStart=sel=>{ const L=LEVELS[sel.level]; return !sel.pvp&&(L?!!(L.boss||L.hard):BOSSES.some(b=>b.id===sel.boss)); };
function newGame(sel){ const team=sel.team.map(([id,w,cs,myth,enh])=>({id,w:gunFor(w,myth),cs:cs||[],enh,cd:0,en:0,n:0,ammo:0,load:0,rest:0,hp:0,max:0,dead:false})); for(const m of team){ m.hp=m.max=maxHp(m); m.ammo=magOf(m); } buildTerrain(placeOf(sel),sel.place); const b=enemy(sel.boss);
  g={sel:{...sel},hard:sel.hard??save.hard,...tunesOf(sel),team,a:0,w:team[0].w,swapT:0,swaps:0,ults:0,t:0,ready:COUNT*3,over:null,score:0,src:{core:0,spot:0},line:Array(20).fill(0),shots:[],foes:[],bits:[],nums:[],rings:[],words:[],get mk(){return this.b.mk;},lo:0,hi:W,timed:!sel.level,bursts:0,doubles:0,rage:0,shake:0,vol:0,st:{},mx:{},...Object.fromEntries(Object.keys(EFF).map(k=>[k,0])),sleep:0,owe:0,wrote:0,beatT:0,acted:{},row:0,clouds:[],pane:null,wheel:null,paneN:0,lastCast:null,relay:0,since:0,noon:null,late:[],spikes:[],pins:[],bowl:0,wave:null,kept:0,keeping:0,phase:0,moonT:0,shieldAt:-9,hawks:null,hawkCd:0,pack:[],huntN:0,peck:0,answer:0,call:0,tossT:0,tosses:0,luck:{},pal:null,lock:sel.lock??save.lock,shield:0,saved:0,hits:0,dodges:0,msg:null,blocked:0,
    p:{x:380,y:FLOOR,vx:0,vy:0,face:1,ground:true,coyote:0,buf:0,air:1,dash:0,dcd:0,inv:0,ko:0,cd:0,n:0,aim:0,squash:0,phase:0,talk:0,kick:0,power:0,low:0,duck:0,drop:0},
    b,b0:b,mobs:[b],outro:null,count:0}; // b: the enemy in focus, the one auto aim and skills go for. mobs: all of them
  g.tw={}; g.on={}; g.kits=[]; g.foes2=[]; if(sel.mods){ for(const f of sel.mods)f(g); for(const m of team){ m.hp=m.max=Math.round(maxHp(m)*tw('maxhp',1)); m.ammo=magOf(m); } }
  if(fullStart(sel))for(const m of team)m.en=ENERGY;
  slow=hitstop=0; input.jump=input.dash=input.buddy=input.recall=input.pal=input.ult=false; input.swap=input.combo=-1; }
function bit(x,y,vx,vy,c,r,life){ if(!sim&&g.bits.length<260)g.bits.push({x,y,vx,vy,c:HUE?HUE.f(c):c,r,life,max:life}); }
const burst=(x,y,c,n,s)=>{ if(!sim)for(let i=0;i<n;i++){const a=rnd(TAU),v=rnd(s,s*.3);bit(x,y,Math.cos(a)*v,Math.sin(a)*v-60,c,rnd(9,3),rnd(.6,.3));} };
const ring=(x,y,r,c,life=.3,kind='ring')=>{ if(!sim)g.rings.push({x,y,r,c,life,max:life,kind}); };
const fx=(w,k,x,y,s,life=.3)=>{ if(!sim&&g.rings.length<40)g.rings.push({kind:'spr',w,k,x,y,s,a:rnd(.5,-.5),life,max:life,m:HUE?HUE.id:0}); };
const nova=(x,y,r,n,life,kind)=>{ if(!sim)g.rings.push({x,y,r,n,life,max:life,kind}); };
const shake=n=>{ if(!still)g.shake=Math.max(g.shake,n); };
