// Before and after a fight between people: the versus page, the team page, the room with its players, and watching someone else play.

/* ---------- pages ---------- */
document.body.insertBefore(Object.assign(document.createElement('div'),{innerHTML:`
<section id="duel" class="sheet" hidden><header><h1>Versus</h1><p id="dmsg" role="status"></p><label>Name <input id="dname" maxlength="12" autocomplete="off" spellcheck="false"></label><button id="duelback">Back</button></header>
 <div class="dcards" id="dmodes"><div class="step wide"><button class="teambtn" id="dteam"></button><span class="gap"></span><b>Room code</b><input id="dcode" maxlength="4" placeholder="CODE" aria-label="Room code" autocomplete="off" autocapitalize="characters" spellcheck="false"><button id="djoin" class="big">Join</button><button id="dlook">Watch</button></div>
 <div class="step"><h2>Duel</h2><p>1 against 1, three heroes each. After 80 s walls of light close in.</p><div class="djoin"><button id="dmake" class="big">Make a room</button><button id="dbot">Play alone</button></div></div>
 <div class="step"><h2>Brawl</h2><p>Up to 6 players, everyone against everyone, three heroes each. The last one standing wins.</p><div class="djoin"><button id="bmake" class="big">Make a room</button><button id="bbot">Play alone</button></div></div>
 <div class="step"><h2>Bell Relay</h2><p>3 against 3, one hero each. Bring the clapper into the red bell. Every friend who carried it adds a point.</p><div class="djoin"><button id="rmake" class="big">Make a room</button><button id="rbot">Play alone</button><button class="teambtn" id="dsolo"></button></div></div></div>
 <div id="droom" hidden><div class="step djoin"><b id="droomcode"></b><button id="dlink">Copy the link</button><button id="dwatch">Watch</button><button id="dside">Switch side</button><span id="dbots" class="djoin"><button id="dless" aria-label="One computer less">-</button><b id="dbotn"></b><button id="dmore" aria-label="One computer more">+</button></span><span class="gap"></span><button id="dstop">Leave</button><button id="dsee">Watch the round</button><button id="dgo" class="big">Ready</button></div><div class="djoin"><button class="teambtn" id="droomteam"></button><p id="dlookers"></p></div><div id="dseats"></div></div></section>
<section id="dedit" class="sheet" hidden><header><h1 id="edith">Your team</h1><span class="gap"></span><button id="editdone" class="big">Done</button></header><div id="editslots"></div><div id="editheroes"></div><div id="editguns" class="guns"></div></section>
<section id="duelend" class="sheet" hidden><header><div><h1 id="dverdict"></h1><p id="dwhy"></p></div><button id="dleave">Leave</button><button id="dtoroom">Room</button><button id="dchange">Change team</button><button id="dagain" class="big">Again</button></header><p id="dwait" role="status"></p><div id="dteams"></div></section>
<div id="watchbar" hidden></div>`}),$('paused'));
SCREENS.push('duel','dedit','duelend');
const myPick=()=>{ if(!HEROES[save.solo])save.solo=save.team[0]; return[save.solo,gunOf(save.solo)]; };
const faceOf=(id,z=40)=>{ const f=pic(z,z,()=>faceIcon(id,z),'fc'); f.style.setProperty('--c',HEROES[id].col); return f; };
const teamLabel=(b,ids,s)=>{ b.replaceChildren(...ids.map(id=>faceOf(id)),s); };
const inRoom=()=>line_&&line_.room, say_=o=>{ if(line_&&line_.ws.readyState===1)line_.ws.send(JSON.stringify(o)); };

/* ---------- the team page ---------- */
// Opened from the versus page, from the room and from the end of a fight, and leads back there
const TE={slot:0,solo:false,from:'duel'};
function openTeam(from,solo){ TE.from=from; TE.solo=!!solo; TE.slot=0; show('dedit'); teamPage(); }
function teamPage(){ const ids=TE.solo?[myPick()[0]]:save.team, cur=ids[TE.slot], done=()=>{ store(); if(inRoom())say_({t:'team',team:myTeam(),pick:myPick()}); teamPage(); }; $('edith').textContent=TE.solo?'Your hero':'Your team';
  $('editslots').replaceChildren(...ids.map((id,i)=>{ const w=weapon(gunOf(id)),b=press(el('button','tslot',el('em','',i+1+''),faceOf(id,56),el('span','',el('b','',HEROES[id].name),el('i','',ROLE[HEROES[id].role])),el('span','tgun',armPic(w.id,100,38),el('i','',w.name))),i===TE.slot); b.id='tslot-'+i; b.style.setProperty('--c',HEROES[id].col); b.onclick=()=>{ TE.slot=i; teamPage(); }; return b; }));
  $('editheroes').replaceChildren(...CREW.map(id=>{ const b=press(el('button','thero',faceOf(id,48),el('span','',el('b','',HEROES[id].name),el('i','',ROLE[HEROES[id].role]))),id===cur); b.id='thero-'+id; if(id!==cur&&ids.includes(id))b.classList.add('in'); b.onclick=()=>{ if(TE.solo)save.solo=id; else { const T=save.team,was=T.indexOf(id); if(was>=0)T[was]=T[TE.slot]; T[TE.slot]=id; } done(); }; return b; }));
  $('editguns').replaceChildren(...WEAPONS.map(o=>{ const b=press(el('button','gunbtn'),o.id===gunOf(cur)); b.id='tgun-'+o.id; b.style.setProperty('--c',o.col); b.append(armPic(o.id,150,60),el('b','',o.name),pic(34,34,MARKART[o.mark],'mi corner')); b.onclick=()=>{ save.guns[cur]=o.id; done(); }; return b; })); requestAnimationFrame(paintPics); }
$('editdone').onclick=()=>{ if(TE.from==='duelend'&&match)show('duelend'); else duelPage(); };

/* ---------- the room ---------- */
const playing=d=>d.who.filter(w=>!w.watch&&!w.away), enough=d=>d.mode==='3v3'||playing(d).length+(d.mode==='brawl'?d.bots:0)>=2;
function roomWords(d){ const w=d.who[d.you],L=playing(d).filter(o=>!o.ready&&o!==w).map(o=>o.name); if(d.live)return w.watch?'A round is running.':'A round is running. You play in the next one.'; if(!enough(d))return 'Send your friends the code or the link.'; return w.watch?`${w.away?'':'You are watching. '}${L.length?'Waiting for '+L.join(', ')+'.':''}`:w.ready?'Waiting for '+L.join(', ')+'.':'It starts when all players are ready.'; }
function room(d){ $('dmodes').hidden=!!d; $('droom').hidden=!d; $('duelback').hidden=!!d; $('dname').disabled=!!d; if(!d){ teamLabel($('dteam'),save.team,'Change team'); teamLabel($('dsolo'),[myPick()[0]],'Change'); requestAnimationFrame(paintPics); return; }
  const w=d.who[d.you],R3=d.mode==='3v3',B=d.mode==='brawl',P=playing(d); tell(roomWords(d)); $('droomcode').textContent=d.code; $('dside').hidden=!R3||!!w.watch; $('dbots').hidden=!B; $('dbotn').textContent=d.bots===1?'1 computer':d.bots+' computers'; press($('dwatch'),!!w.watch); $('dwatch').textContent=w.watch?'Play':'Watch'; $('dsee').hidden=!d.live; $('dgo').hidden=!!w.watch||!!d.live; $('dgo').textContent=w.ready?'Not ready':P.length<2&&enough(d)?'Start':'Ready'; $('dgo').disabled=!enough(d);
  teamLabel($('droomteam'),R3?[myPick()[0]]:save.team,R3?'Change hero':'Change team'); $('droomteam').hidden=!!w.watch; const L=d.who.filter(o=>o.watch); $('dlookers').textContent=L.length?'Watching: '+L.map(o=>o.name+(o===w?' (you)':'')).join(', '):'';
  const card=o=>{ const c=el('div','seat'+(o.ready?' ready':'')+(o.away?' away':''),el('b','',o.name+(o===w?' (you)':'')),el('span','faces',...o.team.map(q=>faceOf(q[0],34))),el('i','',o.away?'Line lost':o.ready?'Ready':'Not ready')); c.style.setProperty('--c',B?BRAWLC[o.c%6]:R3?TEAMC[o.side]:o===w?TEAMC[0]:TEAMC[1]); return c; }, free=s=>el('div','seat free',el('i','',s)), seats=d.who.filter(o=>!o.watch), S=$('dseats'); S.className=R3?'two':B?'three':'two';
  if(R3)S.replaceChildren(...[0,1].map(s=>{ const T=seats.filter(o=>o.side===s); return el('div','dside',el('h2','',['Left side','Right side'][s]),...T.map(card),...Array(3-T.length).fill(0).map(()=>free('Computer'))); }));
  else S.replaceChildren(...seats.map(card),...B?Array(Math.max(0,6-seats.length)).fill(0).map((_,i)=>free(i<d.bots?'Computer':'Free place')):Array(Math.max(0,2-seats.length)).fill(0).map(()=>free('Free place'))); requestAnimationFrame(paintPics); }
function duelPage(){ state='menu'; show('duel'); newGame(loadout()); $('dname').value=save.name||''; if(!inRoom())tell(''); room(inRoom()); }
const cleanCode=s=>s.toUpperCase().replace(/[^A-Z]/g,'').slice(0,4), hello=o=>({t:'join',name:save.name||'',team:myTeam(),pick:myPick(),...o}), ONLYHOME='Online play only works on the game\'s own address.';
const ring_=o=>{ if(!canOnline())return tell(ONLYHOME); tell('Calling the server...'); dial(hello(o)); }, joinRoom=o=>{ const c=cleanCode($('dcode').value); if(c.length<4)return tell('The code has four letters.'); ring_({code:c,...o}); };
$('duelback').onclick=()=>{ hangUp(); menu(); }; $('dname').oninput=e=>{ save.name=e.target.value.trim().slice(0,12); store(); };
$('dteam').onclick=()=>openTeam('duel'); $('dsolo').onclick=()=>openTeam('duel',1); $('droomteam').onclick=()=>openTeam('duel',inRoom()&&inRoom().mode==='3v3'); $('dchange').onclick=()=>openTeam('duelend',match&&match.relay);
for(const[k,m]of[['d','1v1'],['b','brawl'],['r','3v3']]){ $(k+'make').onclick=()=>ring_({mode:m}); $(k+'bot').onclick=()=>playAlone(m); }
$('djoin').onclick=()=>joinRoom(); $('dlook').onclick=()=>joinRoom({watch:1}); $('dcode').oninput=e=>{ e.target.value=cleanCode(e.target.value); }; $('dcode').onkeydown=e=>{ if(e.key==='Enter')$('djoin').click(); };
$('dside').onclick=()=>say_({t:'side'}); $('dwatch').onclick=()=>say_({t:'watch',on:inRoom().who[inRoom().you].watch?0:1}); $('dgo').onclick=()=>{ initAudio(); say_({t:'ready',on:inRoom().who[inRoom().you].ready?0:1}); }; $('dsee').onclick=()=>say_({t:'see'}); $('dless').onclick=()=>say_({t:'bots',n:inRoom().bots-1}); $('dmore').onclick=()=>say_({t:'bots',n:inRoom().bots+1}); $('dstop').onclick=()=>{ hangUp(); duelPage(); };
$('dlink').onclick=async()=>{ const url=location.origin+location.pathname+'#'+line_.code; try{ if(touch.on&&navigator.share)await navigator.share({title:'Splotl',url}); else { await navigator.clipboard.writeText(url); tell('Copied. Send it to your friends.'); } }catch{ tell(url); } };
$('dleave').onclick=()=>{ leaveMatch(); duelPage(); }; $('dtoroom').onclick=()=>{ match=null; duelPage(); };
$('dagain').onclick=()=>{ if(duelSet.bot)return playAlone(duelSet.mode); if(!inRoom()){ match=null; duelPage(); return tell('The room is gone.'); } say_({t:'ready',on:1}); };
// On the page after a fight: who is ready for the next one
function waitWords(d){ const w=d&&d.who[d.you]; $('dwait').textContent=!d?'':d.live?'':!enough(d)?'The other player has left.':w.ready||w.watch||playing(d).some(o=>o.ready)?`${playing(d).filter(o=>o.ready).length} of ${playing(d).length} ready.`:''; }
{ const b=el('button','','Versus'); b.id='duelbtn'; b.onclick=duelPage; $('guidebtn').before(b); }
addEventListener('load',()=>{ const c=cleanCode(location.hash); if(c.length===4){ duelPage(); $('dcode').value=c; tell('Press Join to play in your friend\'s room, or Watch.'); } });

/* ---------- watching ---------- */
// The picture always belongs to match.me. Whoever watches, or is out of a brawl, can turn it to any player.
const watching=()=>!!match&&match.me!==match.you, stillIn=v=>v.out===undefined;
function look(i){ const m=match; if(!m||!m.views[i])return; if(m.me!==i){ m.me=i; g=m.views[i]; touch.fire=null; } m.gone=0; m.bar=''; watchBar(); }
const nextLiving=(m,from)=>m.views.filter(v=>stillIn(v)&&v!==from).sort((a,b)=>Math.abs(a.p.x-from.p.x)-Math.abs(b.p.x-from.p.x))[0];
function watchStep(m,dt){ const s=m.views[m.me]; if(m.brawl&&!m.over&&!stillIn(s)&&(m.gone=(m.gone||0)+dt)>1.5){ const v=nextLiving(m,s); if(v)look(v.i); } for(const v of m.views)if(m.brawl&&!stillIn(v)&&!v.told){ v.told=1; if(m.t>.5)m.news={s:v.i===m.you?'You are out':(v.name||'Rival')+' is out',t:2.2}; } if(m.news)m.news.t-=dt; watchBar(); }
function watchBar(){ const b=$('watchbar'), m=match, on=state==='play'&&watching()&&!m.over; if(!on){ if(!b.hidden)b.hidden=true; return; } const key=m.me+m.views.map(v=>v.a+(stillIn(v)?'':'x')+v.name).join(); if(m.bar===key&&!b.hidden)return; m.bar=key; b.hidden=false; const leave=el('button','','Leave'); leave.id='watchleave'; leave.onclick=()=>{ if(m.net){ match=null; duelPage(); } else { leaveMatch(); duelPage(); } };
  b.replaceChildren(...m.views.map((v,i)=>{ const q=press(el('button','',faceOf(v.team[v.a].id,30),v.name||'You'),i===m.me); q.id='look-'+i; q.style.setProperty('--c',sideC(v)); q.disabled=m.brawl&&!stillIn(v); q.onclick=()=>{ look(i); q.blur(); }; return q; }),leave); requestAnimationFrame(paintPics); }
addEventListener('keydown',e=>{ if(state!=='play'||!watching()||e.repeat)return; const m=match,d=e.key==='ArrowRight'||e.key==='d'?1:e.key==='ArrowLeft'||e.key==='a'?-1:0,n=m.views.length; if(d)for(let i=1;i<n;i++){ const k=(m.me+d*i+n*i)%n; if(!m.brawl||stillIn(m.views[k]))return look(k); } const k=+e.key-1; if(m.views[k]&&(!m.brawl||stillIn(m.views[k])))look(k); });
