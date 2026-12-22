// Splotl prototype. The simulation (update) knows nothing about drawing, touch or sound hardware,
// so it can also be run at full speed by a script to check balance.
const W=1760, H=640, FLOOR=560, CELL=4, CW=W/CELL, CH=H/CELL, DUR=60, DT=1/120, GUNY=53, CEIL=-90;
let g=null;
const $=id=>document.getElementById(id), clamp=(v,a,b)=>v<a?a:v>b?b:v, rnd=(a=1,b=0)=>b+Math.random()*(a-b), dist=(a,b,c,d)=>Math.hypot(a-c,b-d), pick=(list,id)=>list.find(o=>o.id===id)||list[0];
const still=matchMedia('(prefers-reduced-motion: reduce)').matches, RULES=10; // RULES: runs from other rules are not comparable
let save={boss:'crab',core:'echo',guns:{},view:'ilvara',tab:'hero',mute:false,look:'animepix',auto:0,ctl:{},runs:[]};
try{ const o=JSON.parse(localStorage.splotl||'{}'); if(o.round!==RULES){ const{ctl={},mute=false,auto=0,look}=o; save={...save,ctl,mute,auto,look:look==='anime'?'anime':'animepix'}; } else save={...save,...o}; }catch(e){} // older saves keep only buttons and options
save.round=RULES;
const store=()=>{ try{ localStorage.splotl=JSON.stringify(save); }catch(e){} };
const accent=()=>HEROES[me().id].col;

/* ---------- ground and platforms: a grid for collisions plus a painted canvas ---------- */
const solid=new Uint8Array(CW*CH); // 1 platform, 2 ground
const TS=1.5, terr=document.createElement('canvas'); terr.width=W*TS; terr.height=H*TS; const tg=terr.getContext('2d');
const at1=(arr,x,y)=>{ const i=x/CELL|0,j=y/CELL|0; return i<0||j<0||i>=CW||j>=CH?0:arr[j*CW+i]; };
const LAYOUT={crab:[[250,430,250,46],[760,330,240,46],[1260,430,250,46],[520,215,130,36],[1110,215,130,36]],gulp:[[150,430,250,46],[755,430,250,46],[1360,430,250,46],[470,290,190,42],[1100,290,190,42]],dummy:[[240,420,250,46],[1270,420,250,46],[520,250,150,40],[1090,250,150,40]]};
function buildTerrain(id){ solid.fill(0); for(let j=FLOOR/CELL;j<CH;j++)solid.fill(2,j*CW,(j+1)*CW); for(const[x,y,w,h]of LAYOUT[id])for(let i=Math.ceil(x/CELL);i<(x+w)/CELL;i++)for(let j=Math.ceil(y/CELL);j<(y+h)/CELL;j++)solid[j*CW+i]=1; if(!sim)drawTerrain(id); }
function drawTerrain(id){ tg.setTransform(TS,0,0,TS,0,0); tg.clearRect(0,0,W,H); G=tg; LK.ground(tg,W,FLOOR,H); for(const[x,y,w,h]of LAYOUT[id]){G=tg;LK.platform(x,y,w,h);} }
function normal(x,y){ let nx=0,ny=0; for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(at1(solid,x+i*5,y+j*5)){nx-=i;ny-=j;} const l=Math.hypot(nx,ny); return l?[nx/l,ny/l]:[0,-1]; }

/* ---------- game state ---------- */
let state='menu', sim=false, hitstop=0, slow=0;
const input={x:0,down:false,jump:false,jumpHeld:false,dash:false,buddy:false,ult:false,swap:-1,fire:false,aim:null};
function newGame(sel){ const team=sel.team.map(([id,w])=>({id,w:pick(WEAPONS,w),cd:0,en:0,n:0,hp:HEROES[id].hp,max:HEROES[id].hp,dead:false})), id=sel.boss; buildTerrain(id);
  g={sel:{...sel},team,a:0,w:team[0].w,c:sel.core,swapT:0,swaps:0,ults:0,t:0,ready:1,over:null,score:0,src:{core:0,spot:0},line:Array(20).fill(0),shots:[],foes:[],bits:[],nums:[],rings:[],words:[],mk:{wound:null,haunt:null,crystal:null},bursts:0,doubles:0,rage:0,shake:0,goo:0,verdict:0,nextBurst:0,moon:0,full:0,dream:0,sleep:0,shield:0,saved:0,hits:0,dodges:0,msg:null,blocked:0,
    p:{x:380,y:FLOOR,vx:0,vy:0,face:1,ground:true,coyote:0,buf:0,air:1,dash:0,dcd:0,inv:0,ko:0,cd:0,n:0,aim:0,squash:0,phase:0,talk:0,kick:0,power:0},
    b:{id,x:id==='dummy'?880:1300,y:id==='crab'?FLOOR:id==='gulp'?290:FLOOR-108,vx:0,vy:0,f:-1,state:'idle',t:1.4,walk:0,squash:0,flash:0,next:null,k:0,eat:0,bit:0}};
  slow=hitstop=0; input.jump=input.dash=input.buddy=input.ult=false; input.swap=-1; }
function bit(x,y,vx,vy,c,r,life){ if(!sim&&g.bits.length<260)g.bits.push({x,y,vx,vy,c,r,life,max:life}); }
const burst=(x,y,c,n,s)=>{ if(!sim)for(let i=0;i<n;i++){const a=rnd(TAU),v=rnd(s,s*.3);bit(x,y,Math.cos(a)*v,Math.sin(a)*v-60,c,rnd(9,3),rnd(.6,.3));} };
const ring=(x,y,r,c,life=.3,kind='ring')=>{ if(!sim)g.rings.push({x,y,r,c,life,max:life,kind}); };
const fx=(w,k,x,y,s,life=.3)=>{ if(!sim&&g.rings.length<40)g.rings.push({kind:'spr',w,k,x,y,s,a:rnd(.5,-.5),life,max:life}); };
const nova=(x,y,r,n,life,kind)=>{ if(!sim)g.rings.push({x,y,r,n,life,max:life,kind}); };
const shake=n=>{ if(!still)g.shake=Math.max(g.shake,n); };
// Where shots land. weak: extra damage. armor: half damage.
function parts(b=g.b){ const f=b.f; if(b.id==='crab')return[{x:b.x-84*f,y:b.y-120,r:38,k:'weak'},{x:b.x-10*f,y:b.y-112,r:80},{x:b.x+70*f,y:b.y-60,r:52,k:'armor'}]; if(b.id==='gulp')return[{x:b.x+GLOW[0]*f,y:b.y+GLOW[1],r:36,k:'weak'},{x:b.x+34*f,y:b.y+6,r:78},{x:b.x-46*f,y:b.y,r:76,k:'armor'}]; return[{x:b.x,y:b.y,r:74}]; }
const GLOW=[156,-104], MOUTH=[78,42]; // the lantern and the mouth of Baron Gulp, seen from his middle
function damage(base,x,y,kind,s,by){ // kind: weapon | core | help (skills, by a hero) | mark. Each extra is credited to whatever caused it.
  const own=s?s.own:by, add=(k,v)=>{g.src[k]=(g.src[k]||0)+v;}; let d=base, weak=false; add(kind==='core'?'core':(kind==='help'?'h:':kind==='mark'?'m:':'w:')+own,base); const mul=(m,k)=>{const e=d*(m-1);add(k,e);d+=e;};
  if(s){ if(s.bmul>1)mul(s.bmul,'w:'+own); if(g.c==='close'&&g.p.power>0)mul(1.8,'core'); let k=s.part; if(g.b.state==='dizzy'&&k!=='weak'){k=0;mul(1.35,'spot');} if(k==='weak'){ weak=true; mul(WEAK,s.cry?'m:'+s.cry:'spot'); } else if(k==='armor')mul(ARMOR,'spot'); }
  boosts(mul,own,weak); if(g.b.state==='gulp')g.b.eat+=d;
  g.score+=d; g.line[Math.min(19,g.t/3|0)]+=d; const large=d>90; const n=sim?0:g.nums.find(n=>n.k===kind&&n.age<.12&&!large); if(n){n.v+=d;n.age=0;} else if(!sim)g.nums.push({x:x+rnd(14,-14),y,v:d,age:0,k:kind,big:large,part:s&&s.part});
  if(large&&!still)g.b.flash=.05; g.b.squash=Math.min(.5,g.b.squash+(large?.3:.05)); return d; }
// Every weapon fills the ultimates at the same speed, however fast it shoots.
const effort=s=>2.1/(s.w.rate*s.w.n)*(s.big?2:1)*(s.w.thru||s.ch&&s.w.ch.thru?.6:1)*(s.ret?.5:1);
function gain(s){ const e=effort(s); energize(e); if(g.c==='over'&&(g.goo+=e*.55)>=10){ g.goo=0; const m=bossMid(); damage(OVER_DMG,m.x,m.y-50,'core'); burst(m.x,m.y,'#ff9d2e',34,620); burst(m.x,m.y,'#fff2c9',12,460); ring(m.x,m.y,120,'#ffb52e',.35,'blast'); sfx('pop'); shake(9); hitstop=.05; } }
// Is the next shot the charged one?
const charge=m=>m.w.every?Math.min(1,(m.n+1)/m.w.every):g.mk.haunt?g.mk.haunt.n/MARKS.haunt.max:0;
const loaded=m=>m.w.every?m.n+1>=m.w.every:!!g.mk.haunt&&g.mk.haunt.n>=MARKS.haunt.max&&!g.shots.some(s=>s.ch&&s.w===m.w);
function fire(){ const p=g.p,w=g.w,m=me(),hv=g.c==='heavy',a=p.aim; p.n++; const echo=g.c==='echo'&&p.n%4===0, C=loaded(m)?w.ch:null; m.n=C?0:m.n+1; const count=C&&C.n||w.n;
  for(let e=0;e<(echo?2:1);e++)for(let i=0;i<count;i++){ const an=a+(count>1&&w.home?(i-.5)*w.spread:rnd(w.spread,-w.spread))+(e?.05:0), sp=w.speed*(C&&C.speed||1);
    g.shots.push({x:p.x+Math.cos(a)*34,y:p.y-GUNY+Math.sin(a)*34,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,r:(C&&C.r||w.r)*(hv?1.4:1),dmg:w.dmg*(C&&C.dmg||1)*(hv?2.4:1)*(e?1.3:1),src:e?'core':'weapon',age:-e*.09,life:C&&C.life||w.life,left:w.bounce||0,nb:0,bmul:1,home:C&&C.home||w.home||0,thru:C&&C.thru!==undefined?C.thru:w.thru||0,ret:C&&C.ret||0,ch:!!C&&!e,hitT:0,big:hv,w,own:m.id,pass:0}); }
  p.kick=1; const k=w.kick*(hv?1.6:1)*(C?1.8:1); p.vx-=Math.cos(a)*k*(p.ground?.5:.8); if(!p.ground)p.vy-=Math.sin(a)*k*.8; p.big=!!C; sfx((C?'big_':'')+w.id); if(C||w.kick>100)shake(C?5:3); }
const TRAIL={tide:7,lantern:14,world:22,prism:9}; // how many past positions each weapon's trail remembers
function moveShot(s,dt,w){ s.x+=s.vx*dt; s.y+=s.vy*dt; // returns the surface normal when it touches something
  if(s.x<s.r&&s.vx<0)return[1,0]; if(s.x>W-s.r&&s.vx>0)return[-1,0]; if(s.y<CEIL+s.r&&s.vy<0&&w.bounce)return[0,1];
  if(at1(solid,s.x,s.y+s.r*.4))return normal(s.x,s.y); return null; }
function reflect(s,n){ const d=s.vx*n[0]+s.vy*n[1]; if(d<0){ s.vx-=2*d*n[0]; s.vy-=2*d*n[1]; } let i=0; while(at1(solid,s.x,s.y+s.r*.4)&&i++<12){s.x+=n[0]*4;s.y+=n[1]*4;} }
function onBounce(s,w){ s.left--; s.nb++; s.bmul=Math.min(8,s.bmul*w.bounceMul); sfx('chime',s.nb); burst(s.x,s.y,PLASMA[Math.min(4,s.nb)],5+s.nb*3,200+s.nb*70); nova(s.x,s.y,40+s.nb*13,s.nb,.3,'rift'); shake(1+s.nb); }
// What a hit looks like, and what the charged shot does
function impact(s,w){ const id=w.id,n=Math.min(4,s.nb), sets=((id==='world'&&s.ch)||(s.own==='ilvara'&&g.nextBurst))&&(g.mk.wound||g.mk.haunt||g.mk.crystal); if(!sets)fx(id,'hit',s.x,s.y,HIT[id]*(s.ch?2.1:1+n*.2),s.ch?.42:id==='tide'?.2:.28); if(sets); else if(id==='world'){ nova(s.x,s.y,48+n*25,n,.42+n*.05,'nova'); burst(s.x,s.y,PLASMA[4],6+n*4,320+n*70); shake(3+n*2.5); hitstop=Math.max(hitstop,.02+n*.014); } else burst(s.x,s.y,w.lite,s.ch?14:3,s.ch?420:200); if(id==='lantern')sfx('haunt');
  if(id==='tide'){ const m=g.team.find(q=>q.id===s.own); if(s.ch)addMark('wound',s.own,s.x,s.y,1); else if((m.drip=(m.drip||0)+1)>=5){ m.drip=0; addMark('wound',s.own,s.x,s.y); } if(s.ch&&!s.fed){ s.fed=1; if(s.own==='nyra')for(const q of g.team)heal(q,6); } }
  if(id==='lantern'&&!s.ch)addMark('haunt',s.own,s.x,s.y); if(id==='lantern'&&s.ch){ burstMarks(s.own,['haunt']); if(s.own==='lumi')for(const q of g.team)if(!q.dead)q.en=Math.min(ENERGY,q.en+8); }
  if(id==='prism'&&s.ch&&!s.fed){ s.fed=1; addMark('crystal',s.own,s.x,s.y); }
  if(sets&&burstMarks(s.own))g.nextBurst=0; }
function hitSound(part){ if(part==='armor'&&!sim&&!g.tip&&++g.blocked>12){ g.tip=1; g.msg={t:2,s:g.b.id==='crab'?'Claws block shots. Get behind him!':'His back is armoured. Face him!'}; } if(part==='weak')sfx('weak'); else sfx(part==='armor'?'clink':'hit'); }
function updateShots(dt){ const ps=parts(),mid=bossMid(); for(const s of g.shots){ const w=s.w; s.age+=dt; if(s.age<0)continue; s.hitT-=dt; if(!sim){ s.tr=s.tr||[]; s.tt=(s.tt||0)-dt; if(s.tt<=0){ s.tt=.016; s.tr.push(s.x,s.y); if(s.tr.length>TRAIL[w.id]*2)s.tr.splice(0,2); } } const cr=crystal();
    if(s.home&&!(s.pass&&s.hitT>0)){ const to=cr?{x:cr[0],y:cr[1]}:mid, a=Math.atan2(to.y-s.y,to.x-s.x), v=Math.atan2(s.vy,s.vx), sp=Math.hypot(s.vx,s.vy), d=((a-v+Math.PI*3)%TAU)-Math.PI, n=v+clamp(d,-1,1)*Math.min(1,s.home*dt*(1+s.age)); s.vx=Math.cos(n)*sp; s.vy=Math.sin(n)*sp; }
    if(s.ret){ if(s.age>s.ret){ if(!s.back){s.back=1;s.hitT=0;} const dx=g.p.x-s.x,dy=g.p.y-26-s.y,l=Math.hypot(dx,dy); if(l<34||s.age>3){s.dead=1;continue;} const sp=Math.min(1050,(s.age-s.ret)*2600); s.vx=dx/l*sp; s.vy=dy/l*sp; } else { s.vx*=1-dt*1.1; s.vy*=1-dt*1.1; } s.x+=s.vx*dt; s.y+=s.vy*dt; }
    else { const n=moveShot(s,dt,w); if(n&&!(s.home&&s.y<FLOOR-6)){ if(s.left>0&&!s.home){ reflect(s,n); onBounce(s,w); } else { fx(w.id,'hit',s.x,s.y,HIT[w.id]*.6,.18); s.dead=1; continue; } } } // ghosts and serpents squeeze past platforms
    if(s.hitT<=0){ const c=cr&&dist(cr[0],cr[1],s.x,s.y)<CR+s.r, h=c?{k:'weak'}:ps.find(q=>dist(q.x,q.y,s.x,s.y)<q.r+s.r); if(h){ s.part=h.k; s.cry=c?g.mk.crystal.by:0;
        damage(s.dmg,s.x,s.y-14,s.src,s); gain(s); hitSound(h.k); impact(s,w);
        if(s.ret)s.hitT=9; else if(s.pass<s.thru){ s.pass++; s.hitT=.36; if(!s.ch)s.dmg*=.7; s.life=Math.max(s.life,s.age+1.6); } else s.dead=1; } }
    if(s.age>s.life&&!s.ret)s.dead=1; if(s.y<-300||s.y>H+50)s.dead=1; }
  g.shots=g.shots.filter(s=>!s.dead); }
function aimAt(){ const p=g.p,b=g.b,c=crystal(); if(input.aim!==null)return input.aim; const ty=b.id==='crab'?b.y-(p.y<FLOOR-120?120:95):b.y; return c?Math.atan2(c[1]-(p.y-GUNY),c[0]-p.x):Math.atan2(ty-(p.y-GUNY),b.x-p.x); }
// Hits get 25% harder each time the boss gets angrier. Every hero has their own health. When one falls, the next one jumps in. When all three are down, the fight is over.
function hurt(d,x){ d=Math.round(d*(1+.25*g.rage)); const p=g.p,m=me(); if(p.ko>0||g.ready>0||g.over!==null)return false; if(p.dash>0||p.ghost>0){ if(!p.dodged){ p.dodged=1; g.dodges++; if(g.c==='close')p.power=4; if(m.id==='lumi')m.cd=0; slow=still?0:.22; g.msg={t:.7,s:'Close call!'}; sfx('dodge'); say('hah'); } return false; } if(p.inv>0)return false;
  if(g.shield>0){ g.saved=1; g.shield=0; bubPop(); p.inv=.6; return false; }
  m.hp-=d; g.hits++; p.inv=1; p.vx=Math.sign(p.x-x||1)*420; p.vy=-420; p.ground=false; p.squash=.5; shake(8); hitstop=.05; sfx('hurt'); burst(p.x,p.y-30,'#fff',9,300);
  if(m.hp<=0){ m.hp=0; m.dead=true; m.fell=g.t; p.ko=1.3; sfx('fall'); if(alive().length)g.msg={t:1.4,s:HEROES[m.id].name+' is down!'}; else { g.over=2; g.msg={t:2,s:'Your team has fallen'}; } } else say('ouch'); return true; }
function updatePlayer(dt){ const p=g.p; for(const k of['coyote','buf','dash','ghost','dcd','inv','power','talk'])p[k]=Math.max(0,(p[k]||0)-dt); p.squash*=1-dt*11; p.kick*=1-dt*14; 
  if(p.ko>0&&g.over===null&&(p.ko-=dt)<=0){ const i=g.team.findIndex(m=>!m.dead); swapTo(i,1); p.inv=2; p.vy=-500; say('go'); }
  const ok=p.ko<=0&&g.ready<=0, ix=ok?clamp(input.x,-1,1):0;
  const max=332;
  if(input.jump){p.buf=.13;input.jump=false;}
  if(input.dash){ input.dash=false; if(ok&&p.dcd<=0){ p.dash=.17; p.ghost=.45; p.dodged=0; p.dcd=.8; p.vx=(Math.abs(ix)>.2?Math.sign(ix):p.face)*920; p.vy=0; sfx('dash'); } }
  if(p.dash>0){ p.vy=0; if(!sim&&Math.random()<.5)bit(p.x,p.y-rnd(40),rnd(30,-30),0,accent(),rnd(10,5),.3); }
  else { const acc=p.ground?(ix?4200:3600):2600, tgt=ix*max; if(Math.abs(p.vx)>max&&Math.sign(p.vx)===Math.sign(tgt||p.vx))p.vx-=clamp(p.vx-tgt,-acc*.7*dt,acc*.7*dt); else p.vx+=clamp(tgt-p.vx,-acc*dt,acc*dt);
    p.vy+=(p.vy<0&&!input.jumpHeld?4200:p.vy>0?2700:2100)*dt; p.vy=Math.min(p.vy,1150); }
  if(ok&&p.buf>0){ if(input.down&&p.ground&&at1(solid,p.x,p.y+3)===1){ p.drop=.22; p.ground=false; p.buf=0; p.vy=120; } else if(p.coyote>0||p.air>0){ if(p.coyote<=0){p.air--;burst(p.x,p.y,accent(),6,180);} p.coyote=0; p.buf=0; p.vy=-820; p.ground=false; p.dash=0; p.squash=-.38; sfx('jump'); } }
  p.drop=Math.max(0,(p.drop||0)-dt); p.x=clamp(p.x+p.vx*dt,22,W-22);
  const foot=y=>{ for(const o of[-11,0,11]){ const v=at1(solid,p.x+o,y); if(v===2||(v===1&&p.drop<=0))return true; } return false; };
  const was=p.ground, vy=p.vy, y0=p.y; if(p.vy>=0){ let ny=y0+p.vy*dt+(was?11:0), y=y0-(was?12:0), hit=false; if(!foot(y0-(was?13:4)))for(;y<=ny;y+=1)if(foot(y)){hit=true;break;}
    if(hit){ p.y=Math.floor(y/CELL)*CELL; p.vy=0; p.ground=true; p.coyote=.1; p.air=1; if(!was){ p.squash=Math.min(.45,vy/1700); if(vy>300){sfx('land');burst(p.x,p.y,'#f7dc9a',5,140);} } } else { p.y=y0+p.vy*dt; p.ground=false; } }
  else { p.y+=p.vy*dt; p.ground=false; } if(p.y>FLOOR){p.y=FLOOR;p.vy=0;p.ground=true;p.coyote=.1;p.air=1;} if(p.y<-20){p.y=-20;p.vy=Math.max(0,p.vy);}
  p.phase+=Math.abs(p.vx)*dt*.05; 
  p.aim=aimAt(); if(input.fire||input.aim!==null)p.face=Math.cos(p.aim)<0?-1:1; else if(Math.abs(ix)>.1)p.face=Math.sign(ix);
  p.cd-=dt; if(ok&&input.fire&&p.cd<=0){ p.cd=Math.max(0,p.cd+1/(g.w.rate*(g.c==='heavy'?.5:1))); if(p.cd<=0||p.cd>2)p.cd=1/g.w.rate; fire(); } else if(p.cd<0)p.cd=0;
  if(input.swap>=0){ const i=input.swap; input.swap=-1; swapTo(i); } if(input.buddy){input.buddy=false;if(ok)useSkill();} if(input.ult){input.ult=false;if(ok)useUlt();} }

/* ---------- bosses ---------- */
const foe=o=>g.foes.push({age:0,r:14,dmg:20,...o});
function bossState(s,t){ g.b.state=s; g.b.t=t; g.b.k=0; if(s==='tele')sfx('tele'); }
const nextMove=(b,list)=>{ const o=list.filter(a=>a!==b.last); return b.next=b.last=o[Math.random()*o.length|0]; };
function updateBoss(dt){ const b=g.b,p=g.p,sp=1+g.rage*.2; b.flash-=dt; b.squash*=1-dt*9; b.t-=dt; if(b.id==='dummy')return;
  const side=Math.sign(p.x-b.x)||1;
  if(b.id==='crab'){
    if(b.state==='idle'){ b.f=side; const d=Math.abs(p.x-b.x); if(d>260){b.x+=side*110*sp*dt;b.walk+=dt*11;} if(b.t<=0){ const o=['charge','slam','bubbles'].filter(a=>a!==b.last); b.next=b.last=o[Math.random()*o.length|0]; bossState('tele',(b.next==='bubbles'?.5:.75)/sp); } }
    else if(b.state==='tele'){ if(b.t<=0){ bossState(b.next,b.next==='bubbles'?.9:3); if(b.next==='slam'){ b.vy=-1050; b.vx=clamp((p.x-b.x)/.9,-760,760); } } }
    else if(b.state==='charge'){ b.x+=b.f*760*sp*dt; b.walk+=dt*34; if(!sim&&Math.random()<.4)bit(b.x-b.f*90,FLOOR,rnd(80,-80),-rnd(160),'#f7dc9a',rnd(12,5),.5); if((b.f>0&&b.x>W-120)||(b.f<0&&b.x<120)){ b.x=clamp(b.x,120,W-120); shake(12); sfx('slam'); b.squash=-.5; bossState('dizzy',2.1/sp); } }
    else if(b.state==='slam'){ b.vy+=2350*dt; b.y+=b.vy*dt; b.x=clamp(b.x+b.vx*dt,120,W-120); if(b.y>=FLOOR&&b.vy>0){ b.y=FLOOR; b.squash=.6; shake(13); sfx('slam'); for(const d of[-1,1])foe({k:'wave',x:b.x+d*110,y:FLOOR,vx:d*540*sp,vy:0,r:24}); bossState('rest',.7/sp); } }
    else if(b.state==='bubbles'){ const n=6+g.rage*2, due=(.9-b.t)/.9*n|0; while(b.k<due){ b.k++; const T=rnd(1.35,.9), tx=p.x+rnd(300,-300); foe({k:'bubble',x:b.x+b.f*60,y:b.y-130,vx:(tx-b.x)/T,vy:-(430+rnd(150)),g:1150,r:19}); } if(b.t<=0)bossState('idle',.8/sp); }
    else if(b.t<=0){ bossState('idle',(b.state==='dizzy'?.5:1)/sp); }
  } else {
    const fly=(tx,ty,q=1)=>{ b.vx+=(clamp((tx-b.x)*1.8,-330*q,330*q)-b.vx)*dt*4; b.vy+=(clamp((ty-b.y)*2.4,-300*q,300*q)-b.vy)*dt*4; b.x+=b.vx*dt; b.y+=b.vy*dt; }, low=()=>clamp(p.y-46,190,FLOOR-98);
    if(b.state==='idle'){ b.f=side; fly(clamp(p.x-side*390,170,W-170),250+Math.sin(g.t*1.7)*40); if(b.t<=0){ nextMove(b,['gulp','lamps','swoop']); b.eat=0; bossState('tele',(b.next==='lamps'?.5:.95)/sp); } }
    else if(b.state==='tele'){ if(b.next==='swoop'){ if(b.t>.3)fly(b.f>0?150:W-150,low(),2.6); if(b.t<=.32&&!b.lock){ b.lock=1; } b.f=b.x<W/2?1:-1; } else { b.f=side; fly(clamp(p.x-side*300,170,W-170),b.next==='gulp'?low()-20:260); }
      if(b.t<=0){ b.lock=0; if(b.next==='gulp'){ bossState('gulp',2.3); sfx('inhale'); if(!sim&&!g.tip2){ g.tip2=1; g.msg={t:1.8,s:'Shoot him while he inhales!'}; } } else bossState(b.next,b.next==='lamps'?1.2:4); } }
    else if(b.state==='gulp'){ const mx=b.x+MOUTH[0]*b.f,my=b.y+MOUTH[1],d=dist(mx,my,p.x,p.y-30); b.bit-=dt; if(p.ko<=0&&p.dash<=0&&(p.x-b.x)*b.f>-20&&d<760){ p.x+=Math.sign(mx-p.x)*Math.min(Math.abs(mx-p.x),(150+g.rage*25)*dt*(1.25-d/1000)); if(!p.ground)p.vy+=(my-(p.y-30))*dt*2.2; }
      if(!sim&&Math.random()<.5){ const a=rnd(.9,-.9)+(b.f>0?0:Math.PI),q=rnd(420,200); bit(mx+Math.cos(a)*q,my+Math.sin(a)*q,-Math.cos(a)*q*2.2,-Math.sin(a)*q*2.2-200,'#dff4ff',5,.42); }
      if(d<74&&b.bit<=0&&p.ko<=0){ if(hurt(35,mx-b.f*60)){ b.bit=1; b.squash=.5; sfx('slam'); } }
      if(b.eat>=CHOKE*(1+g.rage*.25)){ b.squash=.6; sfx('choke'); shake(8); burst(mx,my,'#b05cff',18,420); g.msg={t:1,s:'He is choking!'}; bossState('dizzy',2.8/sp); } else if(b.t<=0)bossState('rest',.7/sp); }
    else if(b.state==='lamps'){ b.f=side; fly(b.x,b.y); const n=4+g.rage*2,due=(1.2-b.t)/1*n|0; while(b.k<Math.min(n,due)){ b.k++; const x=b.x+GLOW[0]*b.f,y=b.y+GLOW[1],a=Math.atan2(p.y-40-y,p.x-x)+rnd(.9,-.9); foe({k:'lamp',x,y,vx:Math.cos(a)*230*sp,vy:Math.sin(a)*230*sp,r:16,turn:1.1,life:4.6}); sfx('jump'); } if(b.t<=0)bossState('idle',.8/sp); }
    else if(b.state==='swoop'){ b.x+=b.f*860*sp*dt; b.y+=Math.sin(g.t*20)*20*dt; if(!sim&&Math.random()<.5)bit(b.x-b.f*100,b.y+rnd(50,-50),-b.f*200,0,'#dff4ff',6,.4); if((b.f>0&&b.x>W-120)||(b.f<0&&b.x<120)){ b.x=clamp(b.x,120,W-120); b.vx=b.vy=0; shake(12); sfx('slam'); b.squash=-.5; const n=5+g.rage*2; for(let i=0;i<n;i++)foe({k:'tooth',x:i?clamp(p.x+rnd(520,-520),40,W-40):p.x,y:-170-i*110,vx:0,vy:470*sp,r:17,dmg:20}); bossState('rest',1.5/sp); } }
    else { if(b.state==='dizzy')b.y+=(Math.min(b.y+40,FLOOR-110)-b.y)*dt*1.5; if(b.t<=0){ b.vx=b.vy=0; bossState('idle',(b.state==='dizzy'?.6:.5)/sp); } }
  }
  // walking or jumping through the boss is safe; only its body attacks hurt
  if(p.ko<=0&&['charge','slam','swoop'].includes(b.state)&&parts().some(q=>q.k!=='weak'&&dist(q.x,q.y,p.x,p.y-26)<q.r+10))hurt(30,b.x); }
function updateFoes(dt){ const p=g.p; for(const f of g.foes){ f.age+=dt; f.vy+=(f.g||0)*dt; if(f.turn){ const a=Math.atan2(p.y-34-f.y,p.x-f.x),v=Math.atan2(f.vy,f.vx),s=Math.hypot(f.vx,f.vy),n=v+clamp(((a-v+Math.PI*3)%TAU)-Math.PI,-f.turn*dt,f.turn*dt); f.vx=Math.cos(n)*s; f.vy=Math.sin(n)*s; } f.x+=f.vx*dt; f.y+=f.vy*dt; const cy=f.k==='wave'?f.y-22:f.y; if(p.ko<=0&&dist(f.x,cy,p.x,p.y-26)<f.r+14){ if(hurt(f.dmg,f.x))f.dead=f.k!=='wave'; }
    if(f.k!=='wave'&&(f.k!=='lamp'&&at1(solid,f.x,f.y)||f.y>FLOOR)){ burst(f.x,f.y,'#c9b8f5',4,140); f.dead=1; } if(f.x<-40||f.x>W+40||f.y<-1600||f.age>(f.life||7))f.dead=1; } g.foes=g.foes.filter(f=>!f.dead); }
function update(dt){ // one fixed step
  if(g.ready>0){ g.ready-=dt; if(g.ready<=0){ g.msg={t:.7,s:'Go!'}; say('go'); } }
  else { if(g.over===null)g.t+=dt; const r=g.t<20?0:g.t<40?1:2; if(r>g.rage){ g.rage=r; if(g.b.id!=='dummy')g.msg={t:1.2,s:r===1?'It is getting angry':'It is furious'}; sfx('tele'); } if(g.sleep<=0)updateBoss(dt*.92*(g.dream>0?.4:1)); }
  updatePlayer(dt); updateShots(dt); if(g.sleep<=0)updateFoes(dt*.88*(g.dream>0?.4:1)); updateSkills(dt); updateMarks(dt);
  g.shake*=1-dt*9; if(g.msg&&(g.msg.t-=dt)<=0)g.msg=null; for(const b of g.bits){b.life-=dt;b.vy+=900*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;} g.bits=g.bits.filter(b=>b.life>0); for(const q of g.rings)q.life-=dt; g.rings=g.rings.filter(q=>q.life>0); for(const q of g.words)q.age+=dt; g.words=g.words.filter(q=>q.age<.9); for(const n of g.nums)n.age+=dt; g.nums=g.nums.filter(n=>n.age<.8);
  if(g.over!==null&&(g.over-=dt)<=0)return true; return g.t>=DUR; }

/* ---------- drawing. World and screen buttons have their own scale: the world shows more, the buttons keep their size ---------- */
const cv=$('c'), cx=cv.getContext('2d'), VIEW=1600, VIEWH=740, SKY=140, BW=2145, BH=H+SKY; let px=0, vw=1600, scale=1, cam=0, camF=0, css=1, wcss=1, sky=100, hw=1385, hh=H, layer=null, lowest=H;
function resize(){ const d=Math.min(2,devicePixelRatio||1), w=innerWidth,h=innerHeight,tall=w/h<1.1; cv.width=w*d; cv.height=h*d; css=tall?Math.max(w/1000,h/1900):Math.min(h/H,w/1385); hw=w/css; hh=h/css; wcss=tall?css:Math.min(h/VIEWH,w/VIEW); if(LK.pixel){ const s0=wcss*d; px=Math.max(1,Math.round(LK.pixel*s0))/s0; } else px=0; scale=wcss*d; vw=w/wcss; const vh=h/wcss; sky=clamp((vh-H)*(tall?.4:1),0,SKY); lowest=vh-sky; setLook(save.look,true); }
const layerMem={}; let low=null;
function setLook(id,sized){ LK=pick(LOOKS,id); INK=LK.ink; if(!sized){resize();return;} const key=LK.id+px.toFixed(3); if(!layerMem[key]){ for(const k in layerMem)delete layerMem[k]; const c=document.createElement('canvas'),q=px||1; c.width=Math.ceil(BW/q); c.height=Math.ceil(BH/q); const k=c.getContext('2d',{willReadFrequently:!!px}); k.scale(1/q,1/q); LK.backdrop(k,BW,BH); if(px)snapCanvas(c,LK.pal); layerMem[key]=c; } layer=layerMem[key]; if(document.fonts)document.fonts.load('20px '+LK.font).catch(()=>{}); if(g)drawTerrain(g.sel.boss); }
function nextLook(id){ save.look=id||LOOKS[(LOOKS.indexOf(LK)+1)%LOOKS.length].id; store(); setLook(save.look); $('look').textContent=LK.name; }
addEventListener('resize',resize); resize();
function text(s,x,y,size,fill,align='center'){ s+=''; G.font=size+'px '+(s.includes('%')?'':LK.font+',')+'"Lilita One",sans-serif'; G.textAlign=align; G.lineJoin='round'; G.lineWidth=size*.22; G.strokeStyle=INK; G.strokeText(s,x,y); G.fillStyle=fill; G.fillText(s,x,y); }
function preview(){ const w=g.w,p=g.p; if(input.aim===null||state!=='play'||p.ko>0)return; const s={x:p.x+Math.cos(p.aim)*34,y:p.y-GUNY+Math.sin(p.aim)*34,vx:Math.cos(p.aim)*w.speed,vy:Math.sin(p.aim)*w.speed,r:w.r,left:w.bounce||0}; const ps=parts(); G.fillStyle='#fff'; G.strokeStyle=INK; G.lineWidth=2; const max=w.bounce?1.5:Math.min(.6,w.life); let n=0;
  for(let t=0;t<max;t+=DT){ const h=moveShot(s,DT,w); if(h){ if(s.left<=0)break; s.left--; reflect(s,h); } const hit=ps.find(q=>dist(q.x,q.y,s.x,s.y)<q.r+s.r); if(++n%5===0||hit){ G.beginPath(); G.arc(s.x,s.y,hit?11:4*(1-t/max*.5),0,TAU); G.fillStyle=hit?(hit.k==='weak'?'#ffd23f':hit.k==='armor'?'#97a5b5':'#fff'):'#fff'; G.stroke(); G.fill(); } if(hit)break; } }
function drawBit(q){ const k=q.r*(.4+.6*q.life/q.max); if(px){ const z=Math.max(2,k*1.6); G.fillStyle=q.c; G.fillRect(q.x-z/2,q.y-z/2,z,z); } else paint1(q.c,oval(q.x,q.y,k)); }
// Trails: plasma for the Worldender, foam for the Tidepiercer, wisps for the lantern, two coloured lines for the prism
function drawTrail(s){ const id=s.w.id,t=s.tr; if(!t||t.length<4)return; if(id==='world')return plasmaTrail(s); if(id==='lantern')return ghostTrail(s); const n=t.length/2; for(const[c,w,o]of id==='tide'?[['#1c9fb8',s.ch?20:9,0],['#ffffff',s.ch?7:3,0]]:[['#ff8fe8',s.ch?12:6,-3],['#7fe9ff',s.ch?12:6,3]]){ G.strokeStyle=c; G.lineCap='round'; for(let i=1;i<n;i++){ G.globalAlpha=.75*i/n; G.lineWidth=w*i/n; G.beginPath(); G.moveTo(t[i*2-2],t[i*2-1]+o); G.lineTo(t[i*2],t[i*2+1]+o); G.stroke(); } } G.globalAlpha=1; }
function drawRing(q){ if(q.n!==undefined)return plasmaRing(q); const k=1-q.life/q.max; if(q.kind==='spr'){ const e=1-(1-k)**3, z=q.s*(.35+.85*e)*(k>.65?1-(k-.65)*1.6:1); if(k<.22)paint1('#ffffff',oval(q.x,q.y,q.s*150*(1-k*3))); G.globalAlpha=k>.7?(1-k)*3.3:1; at(q.x,q.y,()=>fxPart(q.w,q.k,z),q.a*(1+k)); G.globalAlpha=1; return; }
  const R=q.r*(.35+.65*Math.sqrt(k)); G.globalAlpha=1-k*k; if(q.kind==='blast'){ shape(q.c,()=>{for(let i=0;i<20;i++){const z=R*(i%2?.62:1+.12*Math.sin(i*5+q.x)),b=i*TAU/20;i?G.lineTo(q.x+Math.cos(b)*z,q.y+Math.sin(b)*z):G.moveTo(q.x+z,q.y)}G.closePath()},4); if(k<.5)paint1('#ffffff',oval(q.x,q.y,R*(.55-k))); } else { G.strokeStyle=q.c; G.lineWidth=8*(1-k)+1; G.beginPath(); G.arc(q.x,q.y,R,0,TAU); G.stroke(); } G.globalAlpha=1; }
// At the barrel: the flash while firing, and a growing star when the charged shot is ready
function drawMuzzle(p,t){ if(p.ko>0)return; const id=g.w.id,M=muzzle(id),x=p.x+Math.cos(p.aim)*M,y=p.y-GUNY+Math.sin(p.aim)*M; at(x,y,()=>{ if(p.kick>.3)fxPart(id,'flash',FLASH[id]*(p.big?1.8:1)*(.55+.6*p.kick)); else if(loaded(me())){ const r=15+Math.sin(t*16)*4; paint1(g.w.col,star4(0,0,r*1.7,t*3,.3)); paint1('#ffffff',star4(0,0,r,t*3,.3)); } },p.aim,1,(p.n%2?1:-1)); }
const under=(x,y)=>{ for(let q=y-6;q<FLOOR;q+=CELL)if(at1(solid,x,q))return Math.floor(q/CELL)*CELL; return FLOOR; };
function draw(time){ const main=cx,t=time/1000,p=g.p,b=g.b; let c=cx,k=scale; cx.setTransform(1,0,0,1,0,0);
  const want=vw>=W?(W-vw)/2:clamp((p.x*.62+b.x*.38)-vw/2,Math.max(0,p.x-vw*.82),Math.min(W-vw,p.x-vw*.18)); camF+=(clamp(want,Math.min(0,W-vw),Math.max(0,W-vw))-camF)*(state==='menu'?1:.09); if(vw>=W)camF=(W-vw)/2; cam=camF; const sn=v=>px?Math.round(v/px)*px:v; cam=sn(cam);
  if(px){ if(!low)low=document.createElement('canvas'); const w=Math.ceil(vw/px),h=Math.ceil((lowest+sky)/px); if(low.width!==w||low.height!==h){low.width=w;low.height=h;} c=low.getContext('2d'); k=1/px; c.imageSmoothingEnabled=false; }
  G=c; c.setTransform(1,0,0,1,0,0); c.fillStyle=LK.sand; c.fillRect(0,0,c.canvas.width,c.canvas.height); const oy=sn(sky);
  const sx=sn(rnd(g.shake,-g.shake)),sy=sn(rnd(g.shake,-g.shake)); c.setTransform(k,0,0,k,sx*k,(sy+oy)*k); const z=px||1, lw=layer.width*z, lx=vw>=W?(vw-lw)/2:-cam*.35; if(vw>lw)c.drawImage(layer,0,0,2,layer.height,0,-SKY,vw,BH); c.drawImage(layer,sn(lx),sn(-SKY),lw,layer.height*z); c.translate(-cam,0);
  c.drawImage(terr,0,0,W,H);
  const gd=(x,r,y)=>{c.fillStyle='rgba(43,27,61,.22)';c.beginPath();c.ellipse(x,y+5,r,7,0,0,TAU);c.fill()}; gd(p.x,26,under(p.x,p.y)); gd(b.x,b.id==='crab'?110:b.id==='gulp'?clamp(120-(FLOOR-b.y)*.14,40,110):46,FLOOR); for(const f of g.foes)if(f.k==='tooth')gd(f.x,clamp(26-(FLOOR-f.y)*.02,8,24),under(f.x,Math.max(0,f.y)));
  if(b.state==='tele'&&b.id!=='dummy'){ c.globalAlpha=.3+.25*Math.sin(t*30); c.fillStyle='#ff3030'; if(b.next==='charge')c.fillRect(b.f>0?b.x:0,FLOOR-150,b.f>0?W-b.x:b.x,150); if(b.next==='swoop')c.fillRect(b.f>0?b.x:0,b.y-84,b.f>0?W-b.x:b.x,168); if(b.next==='slam'){c.beginPath();c.ellipse(clamp(p.x,120,W-120),FLOOR,130,16,0,0,TAU);c.fill()} c.globalAlpha=1; }
  if(b.state==='gulp'){ const mx=b.x+MOUTH[0]*b.f,my=b.y+MOUTH[1]; for(let i=0;i<5;i++){ const q=1-(t*1.6+i/5)%1; G.globalAlpha=.55*(1-q); line1(()=>G.ellipse(mx+b.f*q*330,my,16+q*40,34+q*120,0,0,TAU),4,'#ffffff'); } G.globalAlpha=1; }
  at(b.x,b.y,()=>drawBoss(b,t)); drawMarks(t); const top=b.id==='crab'?b.y-228:b.y-158; drawMarkRow(b.x,top,t);
  if(g.c==='over'&&g.goo>.2){ shape('#1c1b26',rr(b.x-62,top+22,124,12,6),2.5); paint1('#ff9d2e',rr(b.x-60,top+24,Math.max(8,120*g.goo/10),8,4)); }
  if(b.state==='gulp'){ const q=Math.min(1,b.eat/(CHOKE*(1+g.rage*.25))); shape('#1c1b26',rr(b.x-62,b.y+128,124,16,8),2.5); paint1('#ffd23f',rr(b.x-60,b.y+130,Math.max(12,120*q),12,6)); } if(b.state==='dizzy')text('Hit it now!',b.x,top-28,26,'#ffd23f');
  drawSkillBack(t); for(const q of g.rings)drawRing(q);
  if(p.ghost>0&&p.ko<=0)G.globalAlpha=.55; if(!(p.inv>0&&p.ko<=0&&(t*16|0)%2))at(p.x,p.y,()=>{ if(p.power>0){G.globalAlpha=.4;paint1('#ffd23f',oval(0,-40,50+Math.sin(t*20)*4));G.globalAlpha=1;} drawHero({...p,hero:me().id,look:Math.sin(p.aim),weapon:g.w.id,dash:p.dash>0,mood:p.ko>0?'ko':0},t); },0,1.12); G.globalAlpha=1; // see-through while nothing can hit you
  if(p.ko<=0&&state!=='menu'){ const q=charge(me()); shape('#1c1b26',rr(p.x-24,p.y+11,48,8,4),2); if(q>0)paint1(loaded(me())?'#ffd23f':g.w.lite,rr(p.x-23,p.y+12,Math.max(6,46*q),6,3)); }
  for(const s of g.shots)if(s.age>=0)drawTrail(s); const far=muzzle(g.w.id)-6; // a shot shows once it has left the barrel
  for(const s of g.shots)if(s.age>.12||s.age>=0&&dist(s.x,s.y,p.x,p.y-GUNY)>far){ const a=Math.atan2(s.vy,s.vx),fl=Math.cos(a)<0; at(s.x,s.y,()=>drawShot(s.w.id,s.ch,t+s.age,Math.min(4,s.nb)),a,s.big?1.35:1,(fl?-1:1)*(s.big?1.35:1)); }
  drawMuzzle(p,t); drawSkillFront(t); if(g.shield>0){ const y=p.y-54,r=74+Math.sin(t*9)*2; G.globalAlpha=.75; shape('rgba(200,190,255,.4)',oval(p.x,y,r),4); paint1('#fff',oval(p.x-r*.42,y-r*.5,9,5,-.6)); G.globalAlpha=1; }
  for(const f of g.foes)at(f.x,f.y,()=>drawFoe(f,t),0,f.k==='wave'?Math.sign(f.vx):1,1);
  for(const q of g.bits){ c.globalAlpha=clamp(q.life/q.max*1.6,0,1); drawBit(q); } c.globalAlpha=1;
  if(px){ const f=slowPix>90?null:getSnapper(),img=f?f(low,LK.pal):low; main.imageSmoothingEnabled=false; main.setTransform(1,0,0,1,0,0); main.drawImage(img,0,0,low.width*px*scale,low.height*px*scale); c=main; G=main; c.setTransform(scale,0,0,scale,(sx-cam)*scale,(sy+oy)*scale); }
  if(state==='play')preview();
  for(const w of g.words){ const k=w.age/.9,z=Math.min(1,.5+w.age*7)*(1+Math.max(0,.12-w.age)*3); at(w.x,w.y-k*26,()=>{ G.transform(1,0,-.2,1,0,0); G.globalAlpha=k>.7?(1-k)*3.3:1; text(w.s,0,14,w.z,w.c); G.globalAlpha=1; },-.05,z); }
  for(const n of g.nums){ const k=n.age/.8, s=(n.big?40:n.part==='weak'?27:n.part==='armor'?17:22)*(n.age<.08?1.4-n.age*5:1); c.globalAlpha=k>.6?(1-k)*2.5:1; text(Math.round(n.v),n.x,n.y-k*54,s,n.k==='core'?'#ffb52e':n.k==='help'?'#a5ec4d':n.k==='mark'?'#ff9df0':n.part==='armor'?'#c9ced8':n.part==='weak'?'#ffe04a':'#fff'); } c.globalAlpha=1;
  const u=css*scale/wcss; c.setTransform(u,0,0,u,0,0); if(state!=='menu'){hud(t);drawCut();} }
let btns=[];
function hud(t){ const p=g.p,cur=me(),sa=26; text(Math.max(0,Math.ceil(DUR-g.t)),hw/2,50,46,g.t>50?'#ff8a7a':'#fff'); text(Math.round(g.score).toLocaleString('en'),hw/2,84,28,'#ffd23f');
  hpBar(sa,18,220,26,cur); text(HEROES[cur.id].name+' '+Math.ceil(cur.hp),sa+10,37,17,'#fff','left');
  if(g.msg)text(g.msg.s,hw/2,170,Math.min(46,hw*.5/g.msg.s.length*2),'#fff'); if(g.ready>0)text('Ready',hw/2,190,60,'#fff');
  const ox=g.b.x-cam; if(ox<-50||ox>vw+50){ const e=ox<0?-1:1; at(e<0?34:hw-34,300,()=>shape('#ff5c5c',poly(-14,-20,20,0,-14,20),4),0,e*(1+Math.sin(t*8)*.12),1); }
  if(!touch.on&&state!=='edit'){ g.team.forEach((m,i)=>faceBtn({x:sa+34+i*80,y:94,r:33},i,t,i+1+'')); abilityBtn({x:sa+34,y:182,r:32},0,t,'E'); abilityBtn({x:sa+114,y:182,r:32},1,t,'Q'); chips(sa+186,180,t); return; } chips(sa+20,78,t);
  if(!touch.on&&state!=='edit')return; btns=layout();
  for(const q of btns){ q.dn=touch[q.k]!=null; if(q.k==='buddy'||q.k==='ult')abilityBtn(q,q.k==='ult',t); else if(q.k[0]==='h')faceBtn(q,+q.k[1],t); else { const cd=q.k==='dash'?p.dcd/.8:0; G.globalAlpha=q.dn?.9:cd>0?.35:.62; paint1(cd>0?'#cfc9da':q.k==='fire'?accent():'#fff',oval(q.x,q.y,q.r*(q.dn?.93:1))); line1(oval(q.x,q.y,q.r),4,INK); G.globalAlpha=1; if(cd>0)line1(()=>G.arc(q.x,q.y,q.r-2,-Math.PI/2,-Math.PI/2+TAU*(1-Math.min(1,cd))),6,'#ffffff'); text(q.s,q.x,q.y+q.r*.14,q.r*.45,'#fff'); } if(state==='edit'&&edit.k===q.k)line1(oval(q.x,q.y,q.r+9),5,'#ffd23f'); }
  if(touch.fire!=null&&input.aim!==null){ const q=btns[0]; shape('#fff',oval(q.x+Math.cos(input.aim)*q.r*.76,q.y+Math.sin(input.aim)*q.r*.76,16),4); }
  const h=stickHome(), s=touch.stick||{ox:h.x,oy:h.y,x:h.x,y:h.y}; G.globalAlpha=.6; paint1('rgba(255,255,255,.35)',oval(s.ox,s.oy,h.r)); line1(oval(s.ox,s.oy,h.r),4,INK); const m=h.r*.75; paint1('#fff',oval(s.ox+clamp(s.x-s.ox,-m,m),s.oy+clamp(s.y-s.oy,-m,m),h.r*.46)); G.globalAlpha=1; if(state==='edit'&&edit.k==='stick')line1(oval(h.x,h.y,h.r+9),5,'#ffd23f'); }
/* Button layout: offsets are measured from the bottom corners, so they survive a change of screen size. */
const CTL={fire:[98,102,78,'Fire'],jump:[92,278,62,'Jump'],dash:[238,204,52,'Dash'],buddy:[258,74,52,''],ult:[380,118,58,''],h0:[258,392,42,''],h1:[164,392,42,''],h2:[70,392,42,''],stick:[168,128,88,'']};
const BTNS=['fire','jump','dash','buddy','ult','h0','h1','h2'];
const ctl=k=>{ const d=CTL[k],c=save.ctl[k]||{}; return{x:c.x??d[0],y:c.y??d[1],r:d[2]*(c.s||1),s:d[3]}; };
const baseY=()=>hh>H+150?H+(hh-H)*.5+90:H;
function layout(){ return BTNS.map(k=>{ const c=ctl(k); return{k,x:clamp(hw-c.x,c.r,hw-c.r),y:clamp(baseY()-c.y,c.r,hh-c.r),r:c.r,s:c.s}; }); }
function stickHome(){ const c=ctl('stick'); return{x:clamp(c.x,c.r,hw-c.r),y:clamp(baseY()-c.y,c.r,hh-c.r),r:c.r}; }
const edit={k:'jump',id:null};
function openEdit(){ state='edit'; $('options').hidden=true; $('editbar').hidden=false; edit.k='jump'; newGame(loadout()); showSize(); }
function showSize(){ $('size').value=(save.ctl[edit.k]||{}).s||1; $('which').textContent={fire:'Fire',jump:'Jump',dash:'Dash',buddy:'Skill',ult:'Ultimate',h0:'Ilvara',h1:'Nyra',h2:'Lumi',stick:'Move'}[edit.k]; }
function setCtl(o){ save.ctl[edit.k]={...save.ctl[edit.k],...o}; store(); }

/* ---------- input ---------- */
const touch={on:matchMedia('(pointer:coarse)').matches,stick:null,sid:null,fire:null,jump:null,dash:null,buddy:null}, keys={}, mouse={x:0,y:0,down:false};
const world=e=>[e.clientX/css,e.clientY/css], aimPoint=()=>[mouse.x*css/wcss+cam,mouse.y*css/wcss-sky];
function readKeys(){ if(touch.sid===null)input.x=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0); if(touch.sid===null)input.down=!!(keys.s||keys.arrowdown); input.jumpHeld=!!(keys.w||keys[' ']||keys.arrowup)||touch.jump!=null; input.fire=!!keys.j||mouse.down||touch.fire!=null||!!save.auto; if(mouse.down&&g){ const[x,y]=aimPoint(); input.aim=Math.atan2(y-(g.p.y-GUNY),x-g.p.x); } else if(touch.fire==null)input.aim=null; }
function release(){ for(const k in keys)keys[k]=false; mouse.down=false; touch.stick=touch.sid=null; for(const k of BTNS)touch[k]=null; input.x=0; input.down=false; input.aim=null; readKeys(); }
addEventListener('keydown',e=>{ const k=e.key.toLowerCase(); if(state!=='play'){ if(k==='escape'&&state==='pause')resume(); return; } if(k==='escape'||k==='p'){pause();return;} if([' ','arrowup','arrowdown','arrowleft','arrowright','tab'].includes(k))e.preventDefault(); if(e.repeat)return; touch.on=false; keys[k]=true; if(k==='w'||k===' '||k==='arrowup')input.jump=true; if(k==='shift'||k==='k')input.dash=true; if(k==='e'||k==='l')input.buddy=true; if(k==='q'||k==='u')input.ult=true; if('123'.includes(k))input.swap=k-1; if(k==='f'){save.auto=save.auto?0:1;store();g.msg={t:.8,s:save.auto?'Always firing':'Hold to fire'};} if(k==='t')nextLook(); });
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
cv.addEventListener('pointerdown',e=>{ const[x,y]=world(e); if(state==='edit'){ const h=stickHome(),b=[...layout(),{k:'stick',...h}].map(q=>({q,d:dist(q.x,q.y,x,y)-q.r})).sort((a,b)=>a.d-b.d)[0]; if(b.d<24){ edit.k=b.q.k; edit.id=e.pointerId; edit.dx=b.q.x-x; edit.dy=b.q.y-y; showSize(); } return; } if(state!=='play')return; if(e.pointerType==='mouse'){ touch.on=false; mouse.x=x;mouse.y=y;mouse.down=true;return; } touch.on=true; try{cv.setPointerCapture(e.pointerId);}catch(_){} const b=btns.map(q=>({q,d:dist(q.x,q.y,x,y)-q.r})).sort((a,b)=>a.d-b.d)[0]; if(b&&b.d<26&&touch[b.q.k]==null){ const k=b.q.k; touch[k]=e.pointerId; if(k==='jump')input.jump=true; if(k==='dash')input.dash=true; if(k==='buddy')input.buddy=true; if(k==='ult')input.ult=true; if(k[0]==='h')input.swap=+k[1]; if(k==='fire'){touch.fx=x;touch.fy=y;} } else if(x<hw*.5&&touch.sid===null){ touch.sid=e.pointerId; touch.stick={ox:x,oy:y,x,y}; } });
cv.addEventListener('pointermove',e=>{ const[x,y]=world(e); if(state==='edit'){ if(e.pointerId===edit.id){ const X=x+edit.dx,Y=y+edit.dy; setCtl({x:edit.k==='stick'?X:hw-X,y:baseY()-Y}); } return; } if(e.pointerType==='mouse'){mouse.x=x;mouse.y=y;return;} if(e.pointerId===touch.sid){ const s=touch.stick; s.x=x;s.y=y; const dx=x-s.ox,dy=y-s.oy; const R=stickHome().r; if(Math.abs(dx)>R)s.ox=x-Math.sign(dx)*R; input.x=Math.abs(dx)<R*.14?0:clamp(dx/(R*.5),-1,1); input.down=dy>R*.45&&dy>Math.abs(dx)*.8; } if(e.pointerId===touch.fire){ const dx=x-touch.fx,dy=y-touch.fy; input.aim=Math.hypot(dx,dy)>26?Math.atan2(dy,dx):null; } });
const up=e=>{ edit.id=null; if(e.pointerType==='mouse'){mouse.down=false;return;} if(e.pointerId===touch.sid){touch.sid=null;touch.stick=null;input.x=0;input.down=false;} for(const k of BTNS)if(touch[k]===e.pointerId){touch[k]=null;if(k==='fire')input.aim=null;} };
addEventListener('pointerup',up); addEventListener('pointercancel',up); addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('blur',()=>state==='play'&&pause()); document.addEventListener('visibilitychange',()=>document.hidden&&state==='play'&&pause());
