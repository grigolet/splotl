// The round question marks: what a mode is and what everything you get is good for. Full sentences in simple English, with the numbers of the game. Never advice on how to play well: that is for the player to find out.
const star3=n=>'★'.repeat(n);
const andList=L=>L.join(', ').replace(/, ([^,]+)$/,' and $1');
const HELPS={
 harbour:()=>['The harbour',[
  ['expedition','Expedition','6 chapters of 60-second stages. Pick a card before each stage and build a deck.'],
  ['challenge','Challenge','Four fights share one clock, with a boss at the end. You choose how hard it gets.'],
  ['story','Academy','Lessons of about 1 minute with clear steps, and 5 longer stages.'],
   ['heroes','Heroes','Every hero has a page here: skills, talents, weapon, cores and attributes. On every page of the game a tap on a picture or on a round i explains it.'],
   ['bag','Collection','Everything you own, all cards, the enemies you have met, your titles, and what the marks do.'],
  ['coin','Coins','Every win in Expedition, Challenge and Academy pays coins. Spend them in the shop. They are never for sale.'],
  ['xp','XP','XP brings new heroes and new things to the shop. You never spend it.'],
  ['versus','Versus','Play against friends or bots. Every hero and weapon is open here.'],
  ['training','Practice','Your own heroes, weapons and cores against a target that never falls. Runs of 60 seconds are recorded.']]],
 training:()=>['Practice',[
  ['training','Target','The training target never falls and never attacks. It stands on a thin platform: shots pass through it, so you can fire from below or from the platform itself.'],
  ['play','Free practice','No clock, nothing is recorded. The line at the top shows all damage and the damage per second.'],
  ['clock','60 seconds',`Every run is recorded with heroes, weapons and cores. The newest ${RUNMAX} runs stay, and always your best one with the turret and without.`],
  ['focus','Turret',`On or off. It fires along the floor every ${TURRET.every} s: ${TURRET.dmg} damage before DEF. On the platforms you are above its shots. Nobody falls here.`],
  ['trophy','Records','All runs, and the average of every hero, weapon and core set.']]],
 expedition:()=>['Expedition',[
  ['flag','A chapter','10 stages in chapter 1, 20 in the others. Skulls mark hard stages, and a boss waits at the end.'],
  ['clock','A stage','Beat everybody in 60 seconds. The clock stops while you run to the second fight.'],
  ['cards','Cards','Pick 1 of 3 cards before each stage, 1 of 4 after a hard one. They all work together until the chapter ends, and they decide how strong you are at the end.'],
  ['elite','Threat',`A chapter you have finished can be played again with Threat 1 to ${THREAT.max}. Each level: 1 more enemy, +${THREAT.def} DEF, ${pc(THREAT.hurt)} harder hits and ${pc(THREAT.coins)} more coins. Bosses get ${pc(THREAT.boss)} more HP instead of more enemies. It stays the same for the whole chapter.`],
  ['again','Redraw',`"New cards" gives you another choice, ${DRAWS(0)} times in chapter 1 and ${DRAWS(1)} times in the others. After a defeat you can also give your last card back and choose again. That uses up one, too.`],
  ['heal','Team down?','Try again with full health and the same deck, as often as you like. Or tap a stage you have won to go back to it; the cards you took since then are gone, and redraws you have used stay used.'],
  ['deck','New deck',`Gives all your cards back. You choose again, one card for each stage up to where you are, and get all your redraws back. ${NEWDECKS} times per chapter. Stage, team and partner stay.`],
  ['heroes','Team','You choose 3 heroes and a partner before a chapter. They stay until the chapter ends. Reset gives the chapter up, with all its cards, and lets you choose again. Weapons and cores stay the same, too. Only an empty place can still be filled: a pistol, or no cores. Enhancements and Mythic weapons count from the next stage on.'],
  ['tug','Partner',`One of ${Object.keys(PARTNERS).length} partners comes along and brings 7 cards of their own. With 4 of them you get a third skill button${touch.on?'':` (${keyFor('pal')})`}.`],
  ['gift','Pay',`A stage pays 16 XP and ${PART[0]} to ${PART[5]} coins. Hard stages pay 3 times as much, bosses 6 times.`]]],
 cards:()=>['Cards',[
  ['cards','Pick one','It works at once and stays until the chapter ends.'],
  ['rank','Families','Every card counts for two families. Green shows what this card adds.'],
  ['gift','3, 5 and 7','With 3, 5 and 7 cards a family gives a bonus. The bonuses add up. Smaller families need 2, 4 or 6. The last bonus completes the family: the whole team gains +30% DMG.'],
  ['crown','Cards for one hero','Crown cards only come while Sia is in your team.'],
  ['tug','Partner','All cards of your first choice belong to your partner. Later they come more often than others. Cards of the other partners come, too: they work, but with them you only get the first bonus of that family.'],
  ['coin','Chances','A chance that is thrown hit after hit has a limit to bad luck: 10% comes at the latest with the 10th hit.'],
  ['deck','Your deck','The pile shows your cards, and all families. A tap on the name of a family explains it.'],
  ['again','Redraw','"New cards" gives you another choice. The number shows how often you still can in this chapter.'],
  ['heroes','Your team','Tap the faces to see weapons and cores. They stay the same for the whole chapter.']]],
 challenge:()=>['Challenge',[
  ['clock','One clock','You have 3 min 30 s for four fights. The clock stops while you run between them.'],
  ['boss','Four bosses','Beat a boss to meet the next one. Each one you beat also opens new penalties and one more pact, up to three.'],
  ['hp','No fresh start','Health, energy and cooldowns stay as they are. Before fight 3 everybody gets back to at least 60% health.'],
  ['atk','Penalties','They make the fight harder and give points.'],
  ['glass','Pacts','Diamonds give you something and take something. One pact needs 4 penalty points, two need 8, three need 12.'],
  ['coin','Pay',`A win pays 25 XP and ${coinsFor(0)} to ${coinsFor(30)} coins, more with more points. The first time you beat a boss with 10, 20 or 30 points you get ${SEALS.map(q=>q[1]).join(', ').replace(/, (\d+)$/,' or $1')} extra.`],
  ['lock','The limit',`You can use ${hurdleCap(0)} penalty points at first, ${hurdleCap(1)} after one boss, ${hurdleCap(2)} after two. After three there is no limit.`],
  ['again','Team down?','Start again at fight 1. Your penalties stay chosen.']]],
 story:()=>['Academy',[
  ['story','What it is','8 chapters of lessons, about 1 minute each. Every lesson has a goal and a list of steps.'],
  ['flag','Follow the signs','In lessons with steps, signs at the top of the screen show what to press next, and the right button lights up. The first round shows everything, later rounds show less.'],
  ['gun','Choose first','In other lessons you choose a weapon, cores or cards before the start. Some choices are too weak to finish in 60 s. You can try as often as you like.'],
  ['gift','A chapter','Finish all its lessons to open something in the shop before you have the XP for it.'],
  ['coin','Pay',`The first win of a lesson pays ${ACPAY[0]} coins and ${ACPAY[1]} XP.`],
  ['flag','Long stages','No time limit, with your own team. After a fall you go on from the last checkpoint, and your time runs on. The first win pays 100 coins and 100 XP, every other one 20 coins and 25 XP.'],
  ['trophy','Three stars','One for finishing, one if no hero falls, one for beating the time. They can come from different tries.']]],
 shop:()=>['Shop',[
  ['gun','Weapons',`Any hero can use any weapon. Most leave a mark of their own. One weapon belongs to one hero at a time. Some heroes can do more with certain weapons: win with the two together, and it is written on the page of the hero.`],
  ['mythic','Mythic weapons',`Turn a weapon you own Mythic for ${num(COST.myth)} coins: higher stats, +${pc(MYTHSHOT)} [DMG] on every shot, and a strike of its own. Between players it only looks different.`],
  ['core','Cores',`${COST.core} coins a set. Every hero wears two: the first gives both bonuses, the second only the small one.`],
  ['upgrade','Enhancements',`Three for every hero, ${andList(COST.enh)} coins, one after the other. They stay for ever.`],
  ['dress','Outfits','They change how a hero looks, nothing else.'],
   ['bag','Yours','What you own is in the armoury of your collection.']]],
 versus:()=>['Versus',[
  ['heroes','Your name','Other players see it above your hero, with your title in the room and on the end page.'],
  ['duel','Three games','Duel is 1v1. Brawl is everybody against everybody, 2 to 6 players. Bases is 3v3.'],
  ['room','With friends','Send them the link or the four letters. The round starts when everybody is ready.'],
  ['flag','Platforms','Thin ones: you jump through them and shots pass. Thick ones and crates stop you and every shot. When something thick is between you and a rival, you both shoot straight ahead.'],
  ['training','Bots','They fill every free place.'],
  ['eye','Watching','Follow any player, and switch whenever you like.'],
  ['gift','Fair fights','Every hero, weapon and talent is open. Cores, focus, stat boosts and cards do not count.']]],
};
const helpBtn=k=>{ const b=el('button','round helpbtn','?'); b.id='help-'+k; b.setAttribute('aria-label','How this works'); b.onclick=()=>{ helpSheet(...HELPS[k]()); if(k==='harbour'&&inPlan()){ const t=btn('helptour','flag','Show me around',()=>tourStart()); $('helpclose').before(t); } }; return b; };
let helpBack=null;
function helpSheet(title,rows){ closeHelp(); helpBack=document.activeElement; const x=btn('helpclose','check','Got it',closeHelp,'big'), box=el('div','helpbox',el('header','',el('h1','',title),el('span','gap'),x),el('div','helprows',...rows.map(([i,h,t])=>el('div','helprow',ico(i,44),el('div','',el('h2','',h),el('p','',...[].concat(typeof t==='string'?rich(t):t))))))), d=el('div','helper',box); d.id='helper'; d.setAttribute('role','dialog'); d.setAttribute('aria-label',title); d.onclick=e=>{ if(e.target===d)closeHelp(); }; document.body.append(d); requestAnimationFrame(paintPics); x.focus({preventScroll:true}); }
function closeHelp(){ const d=$('helper'); if(!d)return; d.remove(); if(helpBack&&helpBack.isConnected)helpBack.focus({preventScroll:true}); }
addEventListener('keydown',e=>{ if(e.key==='Escape'&&$('helper')){ closeHelp(); e.stopPropagation(); } },true);
// One line for everything on the way of XP, shown in a bubble
const RANKTEXT={hero:v=>`${HEROES[v].job}. Joins you with ${gunOf(v)==='pistol'?'a pistol':weapon(gunOf(v)).name}.`,gun:v=>`In the shop for ${gunCost(v)} coins. ${weapon(v).cls}, ${weapon(v).kind==='DPS'?'for damage':'for the team'}.`,cores:()=>'3 free sets. More of them in the shop.',enh:v=>`In the shop, ${COST.enh[v-1]} coins for each hero.`,mythic:()=>`Upgrade a weapon you own for ${num(COST.myth)} coins.`};
const aboutPurse=()=>helpSheet('Coins and XP',HELPS.harbour()[1].filter(q=>q[0]==='coin'||q[0]==='xp'));
