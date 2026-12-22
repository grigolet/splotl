// Splotl. The rules (update and everything it calls) know nothing about drawing, touch or sound hardware,
// so a script can run them at full speed to check balance, and later a server can.
const W=1760, H=640, FLOOR=560, CELL=4, CW=W/CELL, CH=H/CELL, DUR=60, DT=1/120, GUNY=53, CEIL=-90, DASHCD=1.1;
let g=null;
// The body that can be hit: a line from the knees to the head. Crouching makes it short and low. gunH: height of the gun over the feet.
const gunH=p=>GUNY-26*(p.duck||0), touches=(x,y,r,p=g.p)=>{ const lo=p.y-22+4*(p.low||0),hi=p.y-62+28*(p.low||0); return Math.hypot(x-p.x,y-clamp(y,hi,lo))<r; };
const $=id=>document.getElementById(id), clamp=(v,a,b)=>v<a?a:v>b?b:v, rnd=(a=1,b=0)=>b+Math.random()*(a-b), dist=(a,b,c,d)=>Math.hypot(a-c,b-d), pick=(list,id)=>list.find(o=>o.id===id)||list[0];
const still=matchMedia('(prefers-reduced-motion: reduce)').matches, RULES=11; // RULES: runs from other rules are not comparable
let save={boss:'monolith',core:'echo',guns:{},view:'ilvara',tab:'hero',mute:false,look:'animepix',auto:0,nums:1,hard:0,ctl:{},runs:[]};
try{ const o=JSON.parse(localStorage.splotl||'{}'); if(o.round!==RULES){ const{ctl={},mute=false,auto=0,look}=o; save={...save,ctl,mute,auto,look:look==='anime'?'anime':'animepix'}; } else save={...save,...o}; }catch(e){} // older saves keep only buttons and options
save.round=RULES;
const store=()=>{ try{ localStorage.splotl=JSON.stringify(save); }catch(e){} };
const accent=()=>HEROES[me().id].col;

/* ---------- ground and platforms: a grid for collisions plus a painted canvas ---------- */
const solid=new Uint8Array(CW*CH); // 1 platform, 2 ground
const TS=1.5, terr=document.createElement('canvas'); terr.width=W*TS; terr.height=H*TS; const tg=terr.getContext('2d');
const at1=(arr,x,y)=>{ const i=x/CELL|0,j=y/CELL|0; return i<0||j<0||i>=CW||j>=CH?0:arr[j*CW+i]; };
// Each boss brings its own platforms: BOSS[id].layout
function buildTerrain(id){ solid.fill(0); for(let j=FLOOR/CELL;j<CH;j++)solid.fill(2,j*CW,(j+1)*CW); for(const[x,y,w,h]of BOSS[id].layout)for(let i=Math.ceil(x/CELL);i<(x+w)/CELL;i++)for(let j=Math.ceil(y/CELL);j<(y+h)/CELL;j++)solid[j*CW+i]=1; if(!sim)drawTerrain(id); }
function drawTerrain(id){ tg.setTransform(TS,0,0,TS,0,0); tg.clearRect(0,0,W,H); G=tg; LK.ground(tg,W,FLOOR,H); for(const[x,y,w,h]of BOSS[id].layout){G=tg;LK.platform(x,y,w,h);} }

/* ---------- game state ---------- */
let state='menu', sim=false, hitstop=0, slow=0;
const input={x:0,down:false,jump:false,jumpHeld:false,dash:false,buddy:false,ult:false,swap:-1,fire:false,aim:null};
function newGame(sel){ const team=sel.team.map(([id,w])=>({id,w:pick(WEAPONS,w),cd:0,en:0,n:0,hp:HEROES[id].hp,max:HEROES[id].hp,dead:false})), id=sel.boss; buildTerrain(id);
  g={sel:{...sel},hard:sel.hard??save.hard,team,a:0,w:team[0].w,c:sel.core,swapT:0,swaps:0,ults:0,t:0,ready:1,over:null,score:0,src:{core:0,spot:0},line:Array(20).fill(0),shots:[],foes:[],bits:[],nums:[],rings:[],words:[],mk:{wound:null,haunt:null,crystal:null},bursts:0,doubles:0,rage:0,shake:0,goo:0,verdict:0,nextBurst:0,moon:0,full:0,dream:0,sleep:0,shield:0,saved:0,hits:0,dodges:0,msg:null,blocked:0,
    p:{x:380,y:FLOOR,vx:0,vy:0,face:1,ground:true,coyote:0,buf:0,air:1,dash:0,dcd:0,inv:0,ko:0,cd:0,n:0,aim:0,squash:0,phase:0,talk:0,kick:0,power:0,low:0,duck:0,drop:0},
    b:{id,x:BOSS[id].x,y:BOSS[id].y,vx:0,vy:0,f:-1,state:'idle',t:1.4,walk:0,squash:0,flash:0,next:null,k:0,eat:0,bit:0}};
  slow=hitstop=0; input.jump=input.dash=input.buddy=input.ult=false; input.swap=-1; }
function bit(x,y,vx,vy,c,r,life){ if(!sim&&g.bits.length<260)g.bits.push({x,y,vx,vy,c,r,life,max:life}); }
const burst=(x,y,c,n,s)=>{ if(!sim)for(let i=0;i<n;i++){const a=rnd(TAU),v=rnd(s,s*.3);bit(x,y,Math.cos(a)*v,Math.sin(a)*v-60,c,rnd(9,3),rnd(.6,.3));} };
const ring=(x,y,r,c,life=.3,kind='ring')=>{ if(!sim)g.rings.push({x,y,r,c,life,max:life,kind}); };
const fx=(w,k,x,y,s,life=.3)=>{ if(!sim&&g.rings.length<40)g.rings.push({kind:'spr',w,k,x,y,s,a:rnd(.5,-.5),life,max:life}); };
const nova=(x,y,r,n,life,kind)=>{ if(!sim)g.rings.push({x,y,r,n,life,max:life,kind}); };
const shake=n=>{ if(!still)g.shake=Math.max(g.shake,n); };
