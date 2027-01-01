// Four more partners (round 50). Anselm sets a light on the floor, Odile collects Tokens, Tobias winds a clock and stops the time, Wren drops parcels after a switch.
// What they are, with all numbers: PARTNERS in pal.js. Which hero gets the most out of which card is written nowhere, and stays so.
// g.pal has besides x, y, cd, on, act: beacon: lights [{x,at,id}], turn, spot, inside, was | pawn: tokens, wait | cogs: wound [times], sum (enemy -> damage) | post: parcels [{x,y,vy,t,mark}]
const SPOTS=[.3,.7,.4,.62], PALRULE=['anselm','odile','tobias','wren'];
const PALFAMS=()=>{ const A=PARTNERS.anselm.num,O=PARTNERS.odile.num,T=PARTNERS.tobias.num,W=PARTNERS.wren.num; return{
  beacon:{name:'Lighthouse',craft:1,pal:'anselm',intro:`A light of ${mt(A.r*2)} lies on the floor. It moves to another place every ${A.every} s.`,steps:{2:`In the light, the team gains +${pc(A.dmg)} [DMG].`,4:`A third skill button: a light twice as wide follows you for ${A.time} s. Each second it hits enemies in it for ${pc(A.burn)} of [ATK]. Cooldown ${A.cd} s.`,6:`Two lights at a time. Enemies in a light have +${pc(A.vul)} [Vulnerable].`}},
  pawn:{name:'Pawnshop',craft:1,pal:'odile',intro:`You get 1 Token every ${O.every} s, and 1 for each hit that reaches you, also when it is blocked. Up to ${O.max}.`,steps:{2:`Each Token gives weapon hits +${pc(O.dmg)} [ATK].`,4:`A third skill button sells all Tokens: each one hits all enemies within ${mt(O.r)} for ${pc(O.sell)} of [ATK]. Cooldown ${O.cd} s.`,6:`Up to ${O.more} Tokens. Each one also gives +${pc(O.cr)} [Crit Rate].`}},
  cogs:{name:'Clockwork',craft:1,pal:'tobias',intro:'His cards work with the skills of your team.',steps:{2:`Each skill gives the team +${pc(T.dmg)} [DMG] for ${T.dur} s, up to ${T.max} times.`,4:`A third skill button stops the time for ${T.stop} s: enemies do nothing, and your skills recharge ${T.fast} times as fast. Cooldown ${T.cd} s.`,6:`When the time goes on, ${pc(T.again)} of the damage you dealt meanwhile hits again.`}},
  post:{name:'Air Mail',craft:1,pal:'wren',intro:`A switch drops a parcel in front of you, once per 4 s. Walk over it within ${W.life} s to open it.`,steps:{2:`Whoever opens a parcel gains +${pc(W.dmg)} [DMG] for ${W.dur} s and ${W.en} energy.`,4:`A third skill button drops ${W.n} parcels around you. Cooldown ${W.cd} s.`,6:`An opened parcel hits enemies within ${mt(W.r)} for ${pc(W.blow)} of [ATK], and its [DMG] counts for the whole team.`}} }; };
const PALCARDS=()=>{ const A=PARTNERS.anselm.num,O=PARTNERS.odile.num,T=PARTNERS.tobias.num,W=PARTNERS.wren.num; return[
  ['restless','beacon','dash','Restless Light',`The light moves every ${A.fast} s. Each new light you enter gives the team +${pc(A.step)} [DMG] for ${A.stepT} s, up to ${A.steps} times.`],
  ['stepin','beacon','dash','Into the Light',`Enter a new light: each hero gains ${A.en} energy, and the skill of the active hero recharges by ${A.cut} s.`],
  ['warm','beacon','skill','Warm Glass',`In the light, the active hero heals ${A.heal} HP per second.`],
  ['signals','beacon','ult','Signal Colours','Enter a new light: the target gets 1 [Wound], 1 [Haunt] and 1 [Crystal].'],
  ['lens','beacon','ult','Great Lens',`In the light, gain +${pc(A.cr)} [Crit Rate] and +${pc(A.cdmg)} [Crit DMG].`],
  ['farlight','beacon','skill','Long Beam',`In the light, gain +${pc(A.fdmg)} [Long DMG], which counts beyond ${mt(A.far)}.`],
  ['watch','beacon','swap','Night Watch',`Switch in the light: the incoming hero gains +${pc(A.guard)} [DMG] for 6 s. Switch bonuses trigger once per 4 s.`],
  ['pledge','pawn','skill','Fair Pledge',`A skill costs the active hero ${O.hp} HP and gives ${O.give} Tokens, once per ${O.gap} s.`],
  ['stamp','pawn','ult','Double Stamp',`A new Token has a ${oddsOf(O.twice)} to be two.`],
  ['umbrella','pawn','swap','Insurance',`With at least ${O.need} Tokens, a hit takes ${O.cost} Tokens and no HP.`],
  ['interest','pawn','dash','Interest',`Every ${O.pay} HP the active hero pays, now or later, give them +${pc(O.pdmg)} [Close DMG] for ${O.payT} s, up to ${O.pays} times.`],
  ['half','pawn','swap','Half Full',`A hero below ${pc(O.half)} HP gains +${pc(O.hdmg)} [DMG].`],
  ['toss','pawn','skill','Loaded Coin',`After a skill, once per ${O.gap} s, there is a ${oddsOf(O.toss)} that the team gains +${pc(O.tdmg)} [DMG] for 6 s. Otherwise you get ${O.give} Tokens.`],
  ['auction','pawn','ult','Last Offer',`Ultimates gain +${pc(O.ult)} [DMG] per Token.`],
  ['spring','cogs','skill','Wound Spring',`Every ${T.each}nd skill of the same hero also hits the target for ${pc(T.spring)} of [ATK].`],
  ['overtime','cogs','ult','Overtime',`The effects of skills and ultimates last ${pc(T.more)} longer.`],
  ['oiled','cogs','dash','Oiled Wheels',`Each stride takes ${T.oil} s off the recharge of all skills. `+STRIDETEXT],
  ['spare','cogs','skill','Spare Cog',`A skill has a ${oddsOf(T.spare)} to start with half of its recharge done.`],
  ['instep','cogs','swap','In Step',`Switch within ${T.in} s after a skill: the skill of the incoming hero recharges by ${T.step} s, and they gain +${pc(T.sdmg)} [DMG] for 5 s. Switch bonuses trigger once per 4 s.`],
  ['patience','cogs','ult','Patience',`The skill of a hero who has not used it for ${T.wait} s gains +${pc(T.pat)} [DMG].`],
  ['minute','cogs','swap','Last Minute',`In the last ${T.last} s of a stage, the team gains +${pc(T.ldmg)} [DMG].`],
  ['express','post','swap','Express',`A hero who waited for ${W.bench} s or more comes in with +${pc(W.ex)} [DMG] for ${W.exT} s.`],
  ['sender','post','dash','Return to Sender',`A parcel that nobody opens flies at the target: ${pc(W.back)} of [ATK].`],
  ['heavy','post','skill','Heavy Parcel',`An opened parcel gives a ${W.guard} HP barrier for 6 s and a full magazine.`],
  ['stamps','post','ult','Foreign Stamps',`An opened parcel puts ${W.marks} mark on the target: that of the weapon of the hero who left last.`],
  ['letters','post','skill','Good News',`An opened parcel takes ${W.cut} s off the recharge of the skills of waiting heroes.`],
  ['tail','post','ult','Tailwind',`For ${W.tailT} s after you open a parcel, each [Burst] explodes again for ${pc(W.tail)} of its damage.`],
  ['round','post','swap','Round Trip',`When all 3 heroes have fought within ${W.round} s, the team gains +${pc(W.rdmg)} [DMG] for ${W.rT} s.`] ]; };

/* ---------- the rules ---------- */
// Called by cardMods once a stage begins. n: cards of this partner. Returns what the hits of the team gain: dmg and [Crit Rate, Crit DMG, Vulnerable]
function palRules(id,n,has,o,guest){ const{now,wait,active,on,energy,mark,refill,marks}=o,D=PARTNERS[id].num, step=n>=6?2:n>=4?1:0; const b=bringPal({id,act:step},guest), off=(m,s)=>{ m.cd=Math.max(0,m.cd-s); if(m.id==='vesna')for(const q of hawkers())if(q.st==='back')q.t-=s; };
  if(id==='anselm'){ Object.assign(b,{lights:[],turn:0,spot:-1,inside:0,was:0,every:has.restless?D.fast:D.every,two:n>=6,far:!!has.farlight}); let steps=[];
    b.enter=()=>{ if(has.restless){ steps=steps.filter(t=>t>now()); if(steps.length>=D.steps)steps.shift(); steps.push(now()+D.stepT); } if(has.stepin){ energy(D.en); off(me(),D.cut); } if(has.signals&&someone())for(const k of['wound','haunt','crystal'])mark(k); };
    b.tick=dt=>{ if(has.warm&&b.inside&&(b.heal=(b.heal||0)+dt)>=.5){ b.heal-=.5; heal(me(),D.heal/2); } };
    return{ swap(old,m){ if(has.watch&&b.inside)m.cardWatch=now()+6; },
      dmg:m=>(n>=2&&b.inside?D.dmg:0)+D.step*steps.filter(t=>t>now()).length+(m.cardWatch>now()?D.guard:0),
      crit:()=>[has.lens&&b.inside?D.cr:0,has.lens&&b.inside?D.cdmg:0,b.two&&lightAt(g.b.x,b)?D.vul:0], more:()=>[has.farlight&&b.inside?D.fdmg:0,0,0] }; }
  if(id==='odile'){ const max=n>=6?D.more:D.max; Object.assign(b,{tokens:0,wait:D.every,max,get(k=1){ for(let i=0;i<k;i++)b.tokens=Math.min(max,b.tokens+(has.stamp&&lucky('stamp',D.twice)?2:1)); if(!sim){ sfx('clink'); b.pop=g.t; } }});
    b.tick=dt=>{ if((b.wait-=dt)<=0){ b.wait+=D.every; b.get(); } if(has.interest){ const m=me(),w=g.wrote||0,q=b.saw; if(q&&q[0]===m){ let k=Math.max(0,q[1]-m.hp)+(g.wrote>q[2]?g.wrote-q[2]:0); if(q[2]>0&&!w)k=0; m.cardPay=(m.cardPay||0)+k; while(m.cardPay>=D.pay){ m.cardPay-=D.pay; (m.cardPaid??=[]).push(now()+D.payT); if(m.cardPaid.length>D.pays)m.cardPaid.shift(); } } b.saw=[m,m.hp,w]; } };
    if(has.umbrella)change('insured',v=>v||b.tokens>=D.need&&(b.tokens-=D.cost,g.words.push({x:g.p.x,y:g.p.y-150,s:'INSURED',c:'#ffd23f',z:32,age:0}),1));
    when('struck',()=>b.get());
    on('skill',m=>{ if(has.pledge&&!active('pledged')){ wait('pledged',D.gap); delayed(.05,()=>{ if(m.dead)return; if(m.id==='casimir'&&g.credit>0)writeDebt(D.hp); else m.hp=Math.max(1,m.hp-D.hp); }); b.get(D.give); } if(has.toss&&!active('tossed')){ wait('tossed',D.gap); if(Math.random()<chanceOf(D.toss))wait('toss',6); else b.get(D.give); } });
    return{ dmg:(m,o)=>(has.half&&m.hp<m.max*D.half?D.hdmg:0)+(active('toss')?D.tdmg:0)+(has.auction&&o.ult?D.ult*b.tokens:0), crit:()=>[n>=6?D.cr*b.tokens:0,0,0], more:(m,o)=>[0,m.cardPaid?D.pdmg*m.cardPaid.filter(t=>t>now()).length:0,n>=2&&o.shot?D.dmg*b.tokens:0] }; }
  if(id==='tobias'){ let wound=[]; Object.assign(b,{sum:new Map(),again:n>=6}); for(const m of g.team)m.cardCast=m.cardTurn=0;
    const longer=m=>{ if(!has.overtime)return; const K=Object.keys(EFF).filter(k=>EFF[k].by===m.id).concat(m.id==='lumi'?['sleep']:[]),was=K.map(k=>g[k]||0); delayed(.02,()=>K.forEach((k,i)=>{ if((g[k]||0)>was[i]+.1){ g[k]*=1+D.more; if(g.mx[k])g.mx[k]=Math.max(g.mx[k],g[k]); } })); if(m.id==='vesna')delayed(.02,()=>{ for(const q of hawkers())if(q.st==='hold'&&g.t-q.at<.06){ q.t*=1+D.more; q.all=q.t; } }); };
    on('skill',m=>{ if(n>=2){ wound=wound.filter(t=>t>now()); if(wound.length>=D.max)wound.shift(); wound.push(now()+D.dur); } if(!sim)b.pop=g.t;
      if(has.patience&&now()-m.cardCast>=D.wait)m.cardPatience=now()+3; m.cardCast=now(); longer(m);
      if(has.spring&&(m.cardTurn=(m.cardTurn+1)%D.each)===0&&someone()){ const e=g.b; delayed(.2,()=>{ if(!e.gone)cardDamage(D.spring,m,e); if(!sim)onto(e,()=>cogFx(bossMid())); }); }
      if(has.spare&&lucky('spare',D.spare))delayed(.05,()=>{ m.cd*=.5; if(m.id==='vesna')for(const q of hawkers())if(q.st==='back')q.t*=.5; }); });
    on('ult',longer);
    if(has.oiled)on('stride',()=>{ for(const m of g.team)off(m,D.oil); });
    const late=()=>has.minute&&g.stage&&g.stage.L.rush&&(g.limit||LIMIT)-rushTime()<=D.last;
    if(n>=4)change('cdrate',v=>v*(g.halt>0?D.fast:1));
    return{ swap(old,m){ if(has.instep&&now()-old.cardCast<=D.in&&old.cardCast){ off(m,D.step); m.cardStep=now()+5; } },
      dmg:(m,o)=>(n>=2?D.dmg*wound.filter(t=>t>now()).length:0)+(o.skill&&m.cardPatience>now()?D.pat:0)+(m.cardStep>now()?D.sdmg:0)+(late()?D.ldmg:0) }; }
  Object.assign(b,{parcels:[]}); const seen=new Map([[me().id,0]]); let all=0; for(const m of g.team)m.cardLeft=-99;
  b.drop=(x,from)=>{ x=clamp(x,g.lo+60,g.hi-60); if(b.parcels.length>=6)b.parcels.shift(); b.parcels.push({x,y:g.p.y-430,vy:0,t:D.life,born:g.t,mark:from&&from.w.mark}); if(!sim)sfx('whistle'); };
  b.open=q=>{ const m=me(); if(n>=2){ if(n>=6)all=now()+D.dur; else m.cardMail=now()+D.dur; charge1(m,D.en); } if(has.tail)b.tail=now()+D.tailT; if(has.heavy){ m.guard=Math.max(m.guard||0,D.guard); m.guardT=6; refill(m); } if(has.letters)for(const z of g.team)if(z!==m)off(z,D.cut);
    if(!g.cardBusy){ g.cardBusy=1; try{ if(has.stamps&&q.mark&&someone())mark(q.mark,D.marks); if(n>=6)for(const e of g.mobs.slice())if(!e.gone&&!shut(e)&&dist(e.x,e.y,q.x,q.y-40)<D.r+60)cardDamage(D.blow,m,e); }finally{ g.cardBusy=0; } } if(!sim){ sfx('pickup'); parcelFx(q,n>=6); } };
  if(has.tail)when('burst',(e,by,n_,d)=>{ if(!b.tailing&&b.tail>now()&&!e.gone&&d>0)delayed(.25,()=>{ if(e.gone||!g.mobs.includes(e))return; b.tailing=1; onto(e,()=>{ const c=bossMid(); damage(0,c.x,c.y,'help',null,by,{flat:d*D.tail,S:kit(mate(by)||me()),as:'run'}); if(!sim)parcelFx({x:c.x,y:c.y},0); }); b.tailing=0; }); });
  b.lost=q=>{ if(!has.sender||!someone())return; const e=g.b,m=me(); if(!sim)senderFx(q,e); delayed(.25,()=>{ if(!e.gone&&g.mobs.includes(e))cardDamage(D.back,m,e); }); };
  return{ enter(old,m){ old.cardLeft=now(); if(has.express&&now()-m.cardLeft>=D.bench)m.cardExpress=now()+D.exT; seen.set(old.id,now()); seen.set(m.id,now()); if(has.round&&g.team.length>2&&g.team.every(z=>seen.has(z.id)&&now()-seen.get(z.id)<=D.round))wait('round',D.rT); },
    swap(old){ b.drop(g.p.x+g.p.face*180,old); },
    dmg:(m,o)=>(m.cardMail>now()||all>now()?D.dmg:0)+(m.cardExpress>now()?D.ex:0)+(active('round')?D.rdmg:0) }; }
// The third button
function usePal2(b){ const D=palNum(b),p=g.p;
  if(b.id==='anselm'){ b.on=D.time; b.next=.5; sfx('whistle'); }
  else if(b.id==='odile'){ const k=b.tokens; b.tokens=0; b.kick=1; for(const e of g.mobs.slice())if(!e.gone&&!shut(e)&&parts(e).some(z=>dist(z.x,z.y,p.x,p.y-50)<z.r+D.r))cardDamage(D.sell*k,me(),e); if(!sim){ sfx('settle'); shake(5+k); coinRain(p.x,p.y-50,D.r,k); } }
  else if(b.id==='tobias'){ b.on=g.halt=D.stop; b.sum=new Map(); if(!sim){ sfx('slam'); ring(p.x,p.y-50,900,'#ffd9b0',.6); } }
  else { for(const d of[-330,-170,170,330])b.drop(p.x+d,g.team[g.prev]||me()); } }
const haltTakes=(e,d)=>{ const b=g.pal; if(b&&b.sum)b.sum.set(e,(b.sum.get(e)||0)+d); };
function timeGoesOn(b){ const L=[...b.sum]; b.sum=new Map(); if(!b.again)return; let any=0; for(const[e,d]of L)if(!e.gone&&g.mobs.includes(e)){ any=1; onto(e,()=>{ const c=bossMid(); damage(0,c.x,c.y-40,'help',null,me().id,{flat:d*palNum(b).again,S:kit(me()),as:'run'}); if(!sim)cogFx(c); }); } if(any&&!sim){ sfx('boom'); shake(9); } }
// Would a sensible player press now? And where would they like to stand? For the players of the computer
const palWise=()=>g.pal.id==='odile'?g.pal.tokens>=g.pal.max-1:g.pal.id==='tobias'?g.team.some(m=>m.cd>4):true;
function palGoal(){ if(!someone())return null; const b=crewOf().find(q=>q.lights||q.parcels); if(!b)return null; const p=g.p,X=g.b.x,D=palNum(b),reach=(g.w.range||900)-80,fine=x=>Math.abs(x-X)<reach&&Math.abs(x-X)>110&&Math.abs(x-p.x)<560,best=L=>{ const Q=L.filter(fine); return Q.length?Q.reduce((a,x)=>Math.abs(x-p.x)<Math.abs(a-p.x)?x:a):null; };
  if(b.lights){ const far=b.far&&reach>D.far+60, ok=x=>!far||Math.abs(x-X)>D.far+15; if(b.on>0||b.inside&&ok(p.x))return null; const S=b.lights.flatMap(q=>[-.75,-.4,0,.4,.75].map(k=>q.x+k*D.r)); return best(S.filter(ok))??(b.inside?null:best(S)); }
  return b.parcels&&b.parcels.length?best(b.parcels.map(q=>q.x)):null; }
const lightAt=(x,b)=>{ const R=palNum(b).r; return b.on>0&&Math.abs(x-g.p.x)<R*palNum(b).wide||b.lights.some(q=>Math.abs(x-q.x)<R); };
function stepPal2(b,dt){ const p=g.p,D=palNum(b),walk=!!(g.stage&&g.stage.crossing),fly=(x,y,k=3.2)=>{ b.x+=(x-b.x)*Math.min(1,dt*k); b.y+=(y-b.y)*Math.min(1,dt*k); }; b.kick=Math.max(0,b.kick-dt*3); b.cd=Math.max(0,b.cd-dt); let tx=p.x-p.face*(120+70*b.guest),ty=p.y-235-26*b.guest+Math.sin(g.t*2+b.guest)*8; b.f=p.face;
  if(b.id==='anselm'){ const spots=SPOTS;
    if(walk){ b.lights=[]; b.turn=0; b.inside=0; } else if(g.ready<=0){ b.turn-=dt; if(b.turn<=0){ b.turn+=b.every; b.spot++; b.lights.push({x:g.lo+(g.hi-g.lo)*spots[b.spot%spots.length],at:g.t,id:b.spot}); while(b.lights.length>(b.two?2:1))b.lights.shift(); if(!sim)sfx('shard'); }
      if(b.on>0){ b.on-=dt; if((b.next-=dt)<=0){ b.next+=1; for(const e of g.mobs.slice())if(!e.gone&&!shut(e)&&Math.abs(e.x-p.x)<D.r*D.wide)cardDamage(D.burn,me(),e); } }
      const q=b.lights.find(q=>Math.abs(p.x-q.x)<D.r); b.inside=p.ko<=0&&(q||b.on>0)?1:0; const own=b.on>0&&!q?'own'+g.casts:q&&q.id; if(q&&!q.met&&p.ko<=0){ q.met=1; b.enter(); if(!sim){ sfx('chime'); fxWave&&eff(.5,k=>fxWave(q.x,FLOOR+3,60+130*k,16,'#ffe08a',k,6*(1-k)+.5)); } } b.tick(dt); }
    const L=b.lights[b.lights.length-1]; if(L&&b.on<=0){ tx=L.x-90; ty=FLOOR-385+Math.sin(g.t*2)*8; b.f=1; } else ty-=60; }
  else if(b.id==='odile'){ if(!walk&&g.ready<=0)b.tick(dt); }
  else if(b.id==='tobias'){ if(!b.guest&&g.halt>0){ g.halt-=dt; b.on=Math.max(0,g.halt); if(g.halt<=0){ g.halt=0; timeGoesOn(b); } } }
  else { if(walk)b.parcels=[]; for(const q of b.parcels){ const y=under(q.x,q.y); if(q.y<y){ q.vy=Math.min(620,q.vy+1500*dt); q.y=Math.min(y,q.y+q.vy*dt); } q.t-=dt; if(p.ko<=0&&Math.abs(p.x-q.x)<48&&Math.abs(p.y-q.y)<96){ q.gone=1; b.open(q); } else if(q.t<=0){ q.gone=1; b.lost(q); } } b.parcels=b.parcels.filter(q=>!q.gone); }
  fly(tx,ty); }

/* ---------- drawing ---------- */
function drawPal2(b,t){ const v=vis(),im=palImg(b.id),z=b.on>0?1.1:b.guest?.6:.8,D=palNum(b);
  if(b.lights){ const F=FLOOR,P=(x,r,a,own)=>{ alpha(a*.5,()=>paint1('#ffe27a',()=>{ G.moveTo(b.x-12,b.y-4); G.lineTo(x-r,F); G.lineTo(x+r,F); G.lineTo(b.x+12,b.y-4); G.closePath(); })); fxPool(x,F+4,r*1.05,'#ffd95a',a*1.6); alpha(Math.min(1,a*4),()=>line1(()=>G.ellipse(x,F+5,r,15,0,0,TAU),own?5:4,'#fff3c0')); };
    for(const q of b.lights){ const k=still?1:Math.min(1,(g.t-q.at)*3),old=q!==b.lights[b.lights.length-1]; P(q.x,D.r*k,(b.inside&&Math.abs(g.p.x-q.x)<D.r?.34:.24)*(old?.8:1)); }
    if(!b.two&&b.lights.length&&b.turn<1.5&&!(g.stage&&g.stage.crossing)){ const x=g.lo+(g.hi-g.lo)*SPOTS[(b.spot+1)%SPOTS.length]; alpha(.35+.3*Math.sin(t*9),()=>{ G.save(); G.setLineDash([14,10]); line1(()=>G.ellipse(x,FLOOR+5,D.r,15,0,0,TAU),4,'#fff3c0'); G.restore(); }); }
    if(b.on>0)P(g.p.x,D.r*D.wide,.24*Math.min(1,b.on*2),1); }
  if(b.parcels)for(const q of b.parcels){ const blink=q.t<2?.55+.45*Math.sin(t*12):1; alpha(blink,()=>{ if(q.y<under(q.x,q.y)-2)alpha(.8,()=>paint1('#ffffff',()=>{ G.arc(q.x,q.y-64,28,Math.PI,TAU); G.closePath(); })); fxGlow('#8fd0ff',q.x,q.y-18,34,30,.5+.2*Math.sin(t*4)); at(q.x,q.y-20+(still?0:Math.sin(t*4+q.x)*2),()=>parcel(1.25,q.mark)); }); }
  if(b.id==='tobias'&&g.halt>0){ const k=Math.min(1,g.halt*3,(D.stop-g.halt)*4); alpha(.2*k,()=>paint1('#ffb878',()=>G.rect(cam-60,-SKY-60,vw+120,H+SKY+400))); for(const e of g.mobs)if(!e.gone){ const c=onto(e,bossMid); at(c.x,c.y-96,()=>clockFace(20,1-g.halt/D.stop)); } }
  at(b.x,b.y-b.kick*10,()=>{ if(!im)return; const pop=b.pop!==undefined?Math.max(0,1-(g.t-b.pop)*3):0,w=112*z*(1+.12*pop),h=w*im.naturalHeight/im.naturalWidth; if(b.lights)fxGlow('#ffe27a',0,0,46,46,.5+.15*Math.sin(t*5)); G.save(); G.scale(b.f*(b.id==='anselm'?-1:1),1); G.imageSmoothingQuality='high'; G.drawImage(im,-w/2,-h/2,w,h); G.restore(); },Math.sin(t*2.3)*.05);
  if(b.id==='odile'){ const n=b.tokens; for(let i=0;i<n;i++){ const k=i-(n-1)/2; at(b.x+k*13,b.y+44+Math.abs(k)*1.5,()=>{ shape('#ffc12e',oval(0,0,7),3); paint1('#fff0b8',oval(-1.5,-1.5,2.6)); }); } } }
function parcel(z=1,mark_){ at(0,0,()=>{ shape('#b98a4a',()=>G.rect(-19,-15,38,30),4.4); paint1('#8f6630',()=>G.rect(-17,7,34,6)); line1(()=>{ G.moveTo(0,-14); G.lineTo(0,14); G.moveTo(-18,-2); G.lineTo(18,-2); },4,'#fff1cf'); shape('#fff1cf',()=>{ G.ellipse(-7,-19,7,4,.5,0,TAU); },2.4); shape('#fff1cf',()=>{ G.ellipse(7,-19,7,4,-.5,0,TAU); },2.4); if(mark_)at(11,7,()=>icon(mark_,17)); },0,z,z); }
function clockFace(r,k){ shape('#fff8e8',oval(0,0,r),5); line1(()=>{ G.moveTo(0,0); G.lineTo(0,-r*.7); G.moveTo(0,0); G.lineTo(Math.sin(k*TAU)*r*.6,-Math.cos(k*TAU)*r*.6); },4,INK); }
function cogFx(c){ const X=c.x,Y=c.y-20; eff(.5,k=>{ const r=(30+50*eo(k)); alpha(1-k,()=>at(X,Y,()=>{ line1(oval(0,0,r),11,INK); line1(oval(0,0,r),6,'#e08a4a'); for(let i=0;i<8;i++)at(Math.cos(i*TAU/8)*(r+9),Math.sin(i*TAU/8)*(r+9),()=>shape('#e08a4a',()=>G.rect(-6,-6,12,12),3),i*TAU/8); },k*3)); }); }
function parcelFx(q,big){ const X=q.x,Y=q.y-20; if(big){ ring(X,Y,PARTNERS.wren.num.r,'#8fd0ff',.35,'blast'); shake(5); } for(let i=0;i<9;i++)eff(.55+.03*i,k=>{ const a=-Math.PI/2+(i-4)*.32,d=130*eo(k); alpha(1-k*k,()=>at(X+Math.cos(a)*d,Y+Math.sin(a)*d+60*k*k,()=>{ shape('#fffaf0',()=>G.rect(-10,-7,20,14),2.6); line1(()=>{ G.moveTo(-9,-6); G.lineTo(0,2); G.lineTo(9,-6); },2,'#c0303c'); },k*5*(i%2?1:-1))); }); }
function senderFx(q,e){ const X=q.x,Y=q.y-20; eff(.25,k=>{ const c=e.gone?{x:X,y:Y}:onto(e,bossMid),x=X+(c.x-X)*k*k,y=Y+(c.y-Y)*k*k; fxDash(x,y,X+(c.x-X)*k*k*.7,Y+(c.y-Y)*k*k*.7,14,'#8fd0ff'); at(x,y,()=>parcel(1),k*9); }); }
function coinRain(X,Y,R,n){ ring(X,Y,R,'#ffd23f',.4,'blast'); for(let i=0;i<Math.min(26,8+n*3);i++){ const a=i*2.4,s=fxr(i*7+3); eff(.45+.3*s,k=>{ const d=R*(.3+.7*s)*eo(k); alpha(Math.min(1,(1-k)*3),()=>at(X+Math.cos(a)*d,Y+Math.sin(a)*d*.8+40*k*k,()=>{ G.scale(Math.max(.2,Math.abs(Math.cos(k*14+i))),1); shape('#ffc12e',oval(0,0,9),3); paint1('#fff0b8',oval(-2,-2,3)); })); }); } }
