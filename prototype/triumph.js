// Victory: the hero on the field leaps, turns to us and strikes a pose, right there in the place of the fight; then comes the big word. For the eye only.
// The pictures are a drawn animation of their own (art-source/wins.py, windata.js), not the puppet. triumph(g) starts it: startOutro in game.js, and the winner of a duel in duelview.js.
const WINFPS=21, WINT=3.4, WINZOOM=.32; // pictures per second, seconds from the leap to the page of results after a match, how much closer the picture goes
// The fighter stands 1.12 times as big in the arena as its parts (drawFighter). The films were made for a smaller figure: these factors make the heads of both equally big (round 51)
const WINSIZE={rhea:1.22,nyra:1.09,vesna:1.09}, winSize=id=>WINSIZE[id]||1.13;
const winArt=id=>{ const n='anime-win-'+id; if(ART[n]!==undefined||!WINS[id])return; ART[n]=null; const i=new Image(); i.onload=()=>{ const c=keep(i.width,i.height); c.getContext('2d').drawImage(i,0,0); ART[n]={k:1,near:[c,half(c),half(half(c))],far:null}; dressUp(); }; i.onerror=()=>{ delete ART[n]; }; i.src='img/win-'+id+'.webp'; };
function triumph(v){ if(sim||!v||v.win)return; const p=v.p; inView(v,()=>{ if(p.ko>0||me().dead)return; winArt(me().id); g.win={t:0,wait:0,star:!winNow()}; if(vis().out)vis().out=null; vis().cast=null; p.vx=0; p.dash=0; p.inv=0; p.kick=0; vis().safe=9; }); }
const winPose=id=>WINS[id].n/WINFPS; // when the pose is reached
function winStep(dt){ const q=g.win; if(!q)return; const p=g.p,id=me().id; if(!p.ground&&q.wait<.7){ q.wait+=dt; return; } if(!q.t){ burst(p.x,p.y-45,HEROES[id].col,12,320); sfx('swap'); } q.t+=dt; // the weapon goes in a shower of sparks
  const f=WINS[id].f,n=Math.min(WINS[id].n-1,q.t*WINFPS|0),air=f[n][5]+f[n][3]<-9*WINRES; if(q.air&&!air){ sfx('land'); shake(2); burst(p.x,p.y,'#fff6e2',10,230); } q.air=air;
  if(!q.lit&&q.t>=winPose(id)-.08){ q.lit=1; if(!g.outro)sfx(endRock()); shake(7); ring(p.x,p.y-60,120,'#fff0b8',.45); } }
// Instead of the fighter. False while there is no picture (yet): then the hero just stands there
function drawWin(p,t){ const q=g.win,id=q&&me().id,A=q&&ART['anime-win-'+id]; if(!A||!q.t)return false; const W=WINS[id],hold=W.f.length-W.n, i=Math.floor(q.t*WINFPS); let n=i; if(i>=W.n){ const k=Math.floor((q.t-winPose(id))*8)%(2*hold-2); n=W.n+(k<hold?k:2*hold-2-k); }
  const f=W.f[n],s=winSize(id)/WINRES,late=q.t-winPose(id),z=late>0&&!still?.05*Math.exp(-late*9)*Math.cos(late*24):0; at(p.x,p.y+2,()=>part('win-'+id,[f[0],f[1],f[0]+f[2],f[1]+f[3]],f[0]-f[4],f[1]-f[5],s),0,p.face*(1+z),1-z);
  if(late>0&&late<.7&&!still)for(let j=0;j<5;j++){ const a=-2.6+j*.52,d=74+50*eo(late/.7); shape(j%2?'#fff0b8':HEROES[id].col,star4(p.x+Math.cos(a)*d,p.y-72+Math.sin(a)*d,11*(1-late/.7),a,.36),2); } return true; }
// How close the picture is, and round which point (closer in punch.js)
const winNow=()=>g.pvp?g.pvp.views.find(v=>v.win&&v.win.star)||null:g.win?g:null; // three winners of a relay: the picture goes to one (yourself, if you stand)
function winCloser(){ const v=winNow(); if(!v||still)return null; const q=v.win,e=ease3(clamp(q.t/.9,0,1)),z=1+WINZOOM*e+.001, to=(h,c,a,b)=>clamp((h*z-(h+(c-h)*e))/(z-1),a,b), top=-sky-camY; // the point that stays where it is, so that the hero ends in the middle, a little low, and nothing beyond the edge of the picture shows
  return{z,x:to(v.p.x,cam+vw/2,cam,cam+vw),y:to(v.p.y-50,top+(lowest+sky)*.62,top,lowest-camY)}; }
// A tap or a key after the word goes on to the results
for(const e of['pointerdown','keydown'])addEventListener(e,e_=>{ const q=g&&g.outro; if(q&&!sim&&!g.pvp&&!e_.repeat&&q.said&&q.t>q.say+.5){ q.end=Math.min(q.end,q.t); if(g.over!==null)g.over=Math.min(g.over,.02); } });
// Skill timers freeze when play ends. Dim every combat layer by the
// presentation clock instead, leaving the victory animation and its own sparks.
function combatLight(){
  const t=g.outro?g.outro.t:g.pvp&&g.pvp.over?g.pvp.done:g.win?g.win.t:0;
  return t?1-ease3(clamp(t/.46,0,1)):1;
}
