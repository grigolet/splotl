// Keys, mouse and touch.
const touch={on:matchMedia('(pointer:coarse)').matches,stick:null,sid:null,fire:null,jump:null,buddy:null}, keys={}, mouse={x:0,y:0,down:false};
// Who decides whether there are buttons on the screen: the option Controls, else the last thing that was used
function padNow(v){ touch.on=save.pad===1?true:save.pad===2?false:v??matchMedia('(any-pointer:coarse)').matches; } padNow(touch.on);
// Which keys do what is in keys.js. keys holds the places of the keys that are down right now
const keyOn=a=>keysOf(a).some(c=>keys[c]);
const world=e=>[e.clientX/css,e.clientY/css], aimPoint=()=>[mouse.x*css/wcss+cam,mouse.y*css/wcss-sky-camY];
// Holding the button of the skill calls Sia's points back at once
let heldAt=0; function skillHold(){ const on=keyOn('skill')||touch.buddy!=null,now=performance.now(); if(!on){ if(heldAt>0&&tapLate){ input.buddy=true; } heldAt=0; tapLate=false; } else if(!heldAt)heldAt=now; else if(heldAt>0&&now-heldAt>N.points.hold*1000){ heldAt=-1; tapLate=false; input.recall=true; } }
// With Vesna and Tali a tap and a held button are two different things, so the tap counts when the finger leaves. Everybody else starts at once
let tapLate=false; const HOLDERS=['vesna','tali'], pressSkill=()=>{ if(g&&!g.over&&HOLDERS.includes(me().id)){ tapLate=true; if(!heldAt)heldAt=performance.now(); } else input.buddy=true; };
function readKeys(){ skillHold(); if(touch.sid===null)input.x=(keyOn('right')?1:0)-(keyOn('left')?1:0); if(touch.sid===null)input.down=keyOn('down'); input.jumpHeld=keyOn('jump')||touch.jump!=null; input.fire=keyOn('fire')||mouse.down||touch.fire!=null||!!save.auto&&!!g&&state==='play'&&anyReach(); if(mouse.down&&g){ const[x,y]=aimPoint(); input.aim=Math.atan2(y-(g.p.y-gunH(g.p)),x-g.p.x); } else if(touch.fire==null)input.aim=null; }
function release(){ for(const k in keys)keys[k]=false; mouse.down=false; touch.stick=touch.sid=null; for(const k of BTNS)touch[k]=null; input.x=0; input.down=false; input.aim=null; readKeys(); }
const KEYDO={pause:()=>pause(),jump:()=>input.jump=true,skill:()=>pressSkill(),pal:()=>input.pal=true,ult:()=>input.ult=true,auto:()=>{ save.auto=save.auto?0:1; store(); g.msg={t:.8,s:save.auto?'Always firing':'Hold to fire'}; },turret:()=>{ if(g.prac)turretFlip(); },run60:()=>{ if(g.prac&&!g.prac.timed)practiceGo(1); }};
for(const i of[0,1,2]){ KEYDO['h'+i]=()=>input.swap=i; KEYDO['v'+i]=()=>input.combo=i; }
function keyDown(c){ const a=actOf(c); if(!a)return; if(a!=='pause')padNow(false); keys[c]=true; if(KEYDO[a])KEYDO[a](); }
addEventListener('keydown',e=>{ const c=codeOf(e); if(state!=='play'){ if(c==='Escape'&&state==='pause')resume(); return; } if(c==='Escape')return pause(); if(e.ctrlKey||e.metaKey)return; if(actOf(c)||['Space','Tab'].includes(c)||c.startsWith('Arrow'))e.preventDefault(); if(!e.repeat)keyDown(c); });
addEventListener('keyup',e=>{ keys[codeOf(e)]=false; });
// The middle of the stick follows the thumb only a little: it stays within STICKROOM of its place in the corner. Set down further away, the stick is simply pushed in that direction
const STICKROOM=.55, stickAt=(x,y)=>{ const h=stickHome(),d=dist(x,y,h.x,h.y),k=Math.min(1,h.r*STICKROOM/Math.max(1,d)); return{ox:h.x+(x-h.x)*k,oy:h.y+(y-h.y)*k}; };
function stickMove(){ const s=touch.stick,dx=s.x-s.ox,dy=s.y-s.oy,R=stickHome().r; input.x=Math.abs(dx)<R*.14?0:clamp(dx/(R*.5),-1,1); input.down=dy>R*.45&&dy>Math.abs(dx)*.5; }
cv.addEventListener('pointerdown',e=>{ const[x,y]=world(e); if(state==='edit'){ const h=stickHome(),b=[...layout(),{k:'stick',...h}].map(q=>({q,d:dist(q.x,q.y,x,y)-q.r})).sort((a,b)=>a.d-b.d)[0]; if(b.d<24){ edit.k=b.q.k; edit.id=e.pointerId; edit.dx=b.q.x-x; edit.dy=b.q.y-y; showSize(); } return; } if(state!=='play'||e.pointerType==='mouse'||tapInfo(x,y))return; padNow(true); try{cv.setPointerCapture(e.pointerId);}catch(_){} const b=btns.map(q=>({q,d:dist(q.x,q.y,x,y)-q.r})).sort((a,b)=>a.d-b.d)[0]; if(b&&b.d<26&&touch[b.q.k]==null){ const k=b.q.k; touch[k]=e.pointerId; if(k==='jump')input.jump=true; if(k==='buddy')pressSkill(); if(k==='pal')input.pal=true; if(k==='ult')input.ult=true; if(k[0]==='h')input.swap=+k[1]; if(k[0]==='v')input.combo=+k[1]; if(k==='fire'){touch.fx=x;touch.fy=y;} } else if(x<hw*.5&&touch.sid===null){ touch.sid=e.pointerId; touch.stick={...stickAt(x,y),x,y}; stickMove(); } });
cv.addEventListener('pointermove',e=>{ const[x,y]=world(e); if(state==='edit'){ if(e.pointerId===edit.id){ const X=x+edit.dx,Y=y+edit.dy; setCtl({x:edit.k==='stick'?X:hw-X,y:baseY()-Y}); } return; } if(e.pointerType==='mouse'){mouse.x=x;mouse.y=y;return;} if(e.pointerId===touch.sid){ touch.stick.x=x; touch.stick.y=y; stickMove(); } if(e.pointerId===touch.fire){ const dx=x-touch.fx,dy=y-touch.fy; input.aim=Math.hypot(dx,dy)>26?Math.atan2(dy,dx):null; } });
const up=e=>{ edit.id=null; if(e.pointerType==='mouse'){mouse.down=false;return;} if(e.pointerId===touch.sid){touch.sid=null;touch.stick=null;input.x=0;input.down=false;} for(const k of BTNS)if(touch[k]===e.pointerId){touch[k]=null;if(k==='fire')input.aim=null;} };
let hand=''; addEventListener('pointerdown',e=>{ hand=e.pointerType; if(hand==='touch')padNow(true); },true);
// The mouse: every button for itself, also while another one is held. A finger sends such events too, they do not count
cv.addEventListener('mousedown',e=>{ if(state!=='play'||hand!=='mouse')return; const[x,y]=world(e); if(!e.button&&tapInfo(x,y))return; padNow(false); mouse.x=x; mouse.y=y; if(e.button)keyDown('Mouse'+e.button); else mouse.down=true; });
addEventListener('mouseup',e=>{ if(e.button)keys['Mouse'+e.button]=false; else mouse.down=false; });
addEventListener('pointerup',up); addEventListener('pointercancel',up); addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('blur',()=>state==='play'&&pause()); document.addEventListener('visibilitychange',()=>document.hidden&&state==='play'&&pause());

// Phones: any tap on a button of the menu fills the whole screen and turns it sideways. Where the browser refuses (iPhone), "Add to Home Screen" does the same.
addEventListener('click',e=>{ if(!touch.on||document.fullscreenElement||!e.target.closest('button'))return; const d=document.documentElement; try{ d.requestFullscreen&&d.requestFullscreen({navigationUI:'hide'}).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>0)).catch(()=>0); }catch{} });
