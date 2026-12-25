// Stun: whoever is stunned can do nothing for a second. Some skills stun enemies, some blows of enemies stun the hero. How it looks: stunfx.js. Not between players.
// t: seconds an enemy stands still. wait: how long after that it cannot be stunned again. late: a boss, or an enemy in the air, finishes its attack first; the stun waits for it that long.
// hero: seconds for the hero, safe: then no second one for so long. Swapping sets the hero free: the next one comes in fresh.
const STUN={t:1,wait:6,late:2.5,hero:1,safe:5};
// The blows that stun: [enemy, its attack]. They are all slow and close, and stars circle over the enemy while it winds up
const STUNNERS={ door:'shove', herald:'gong', marshal:'charge', crab:'slam', bell:'hammer', monolith:'slam' }, STUNNAMES={ door:'shove', herald:'staff', marshal:'lance', crab:'landing', bell:'hammer', monolith:'fists' };
const INAIR={ chime:['drop'], vane:['dive','climb'], mortar:['hop'], cantrix:['beam'] }; // these end their attack first, otherwise they would hang in the air
const noStun=e=>!e||e.gone||e.state==='enter'||e.state==='gone'||['dummy','orb','none','rival'].includes(e.id)||e.walkin>0;
function stunFoe(e,t=STUN.t){ if(g.pvp||noStun(e)||e.stunSafe>0||e.stunDue>0)return false; const big=BOSSES.some(b=>b.id===e.id), busy=big?!['idle','tele','rest','dizzy'].includes(e.state):(INAIR[e.id]||[]).includes(e.state);
  if(busy){ e.stunDue=STUN.late; e.stunFor=t; return true; } e.stunDue=0; e.stun=Math.max(e.stun||0,t); e.stunSafe=t+STUN.wait; e.stunAt=g.t; const off=!['idle','rest','after','dizzy','stand'].includes(e.state); /* is an attack cancelled? A shot that already flies still counts for mayStrike */ e.vx=0; if(e.vy)e.vy=0; g.stuns=(g.stuns||0)+1;
  if(!big&&!['idle','rest','dizzy','stand','raise','choir'].includes(e.state)){ e.state='idle'; e.t=e.full=.4; e.rang=0; } // what it was about to do is off. A boss goes on afterwards where it stopped
  if(!big&&e.ask)e.ask=null; if(off&&g.plan){ const i=g.plan.map(q=>q.e).lastIndexOf(e); if(i>=0)g.plan.splice(i,1); } if(!sim)onto(e,()=>stunHitFx(e)); return true; }
// Runs before everything else an enemy does
function stunStep(b,dt){ if(b.stunSafe>0)b.stunSafe-=dt; if(b.stunDue>0&&(b.stunDue-=dt)>=0){ const w=b.stunDue; b.stunDue=0; if(!stunFoe(b,b.stunFor))b.stunDue=0; else if(b.stunDue)b.stunDue=w; } }
// Called by hurt() when a blow that stuns has landed
function stunHero(){ const p=g.p; if(g.pvp||p.stunSafe>0)return; if(tw('nostun',0))return; const T=tw('herostun',STUN.hero); p.stun=p.stunFull=T; p.stunSafe=T+STUN.safe; p.inv=Math.max(p.inv,T+.3); p.dash=0; if(!sim)stunHeroFx(); }
const stunned=p=>p.stun>0;
