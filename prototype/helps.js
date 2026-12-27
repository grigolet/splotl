// The round question marks: what a mode is and what everything you get is good for. Full sentences in simple English, with the numbers of the game. Never advice on how to play well: that is for the player to find out.
const star3=n=>'★'.repeat(n);
const HELPS={
 harbour:()=>['Splotl',[
  ['expedition','Expedition','A long journey through 6 chapters. You fight many short stages of 60 seconds, and before every stage you choose a card that makes your team stronger. The cards stay with you until the end of the chapter.'],
  ['challenge','Challenge','Four fights in a row with one clock. The last fight is a boss. Before you start you choose yourself how hard it will be. The harder it is, the more coins you win.'],
  ['story','Story','Five longer stages without a limit of time. You run through a place, fight, and run on. You can win up to 3 stars in each stage.'],
  ['coin','Coins','You win coins in every mode. You spend them in the shop on weapons, cores and enhancements. Coins cannot be bought with real money.'],
  ['xp','XP','You win XP together with the coins. You never spend XP. When you have enough of it, something new opens by itself: a new hero, or a new part of the shop. The blue bar at the top shows what comes next.'],
  ['versus','Versus and Training','Here you play with friends, or you try everything out. All heroes, weapons and cores are open in these two places, also those you do not own yet. Nothing you do there changes your coins or your XP.']]],
 expedition:()=>['How an expedition works',[
  ['flag','A chapter','A chapter is a road with 10 stages in chapter 1 and 20 stages in the later chapters. The last stage is a boss. Stages with a skull are hard stages: a stronger enemy waits there.'],
  ['clock','A stage','You have 60 seconds to beat all enemies. A stage has two scenes. When all enemies of the first scene are beaten, the clock stops and you can run on to the right, into the second scene. There the clock goes on. A boss stage has one scene.'],
  ['cards','Cards','Before every stage you choose 1 of 3 cards. After a hard stage you choose 1 of 4. Every card has its own effect and belongs to two families. When you have 3, 5 or 7 cards of the same family, that family gives you an extra effect. All your cards work at the same time, for the whole chapter.'],
  ['again','New cards','If you do not like the cards, the button with the round arrow gives you other ones. You can do this 3 times in a chapter.'],
  ['heal','When you lose','You lose nothing. You stay at the same stage, you keep all your cards, and you can try again as often as you want. Every new try starts with full health.'],
  ['check','Saving','The game is saved after every stage you win. You can leave at any time and continue later at the same place. Your team stays the same for the whole chapter, but you can change weapons and cores between two stages.'],
  ['gift','What you win',`In chapter 1 a stage gives ${PART[0]} coins and 16 XP. Later chapters give more coins, up to ${PART[5]} for a stage in chapter 6. A hard stage gives 3 times as much, a boss 6 times as much. When you finish a chapter, the next one opens and you put your cards back.`]]],
 cards:()=>['How the cards work',[
  ['cards','Choose one','Tap a card to take it. It works at once and stays with you until the end of the chapter. Then the next stage begins.'],
  ['rank','The two families','The two signs at the bottom of a card are its families. The small squares beside them count how many cards of that family you have. The green square is the one you would add with this card.'],
  ['gift','3, 5 and 7','The squares number 3, 5 and 7 are taller. When you reach one of them, the family gives you an extra effect. The effects add up: with 5 cards you have the effect of 3 and the effect of 5.'],
  ['deck','Your cards','The button with the pile of cards shows every card you have taken in this chapter. There you can also open each of the 10 families and see all its cards and its effects.'],
  ['again','Other cards','The button with the round arrow changes the cards you see for new ones. The number shows how many times you can still do it in this chapter.'],
  ['heroes','Your team','The faces open the page of your heroes, where you can change their weapons and cores before the stage starts.']]],
 challenge:()=>['How a challenge works',[
  ['clock','Four fights, one clock','You have 3 minutes and 30 seconds for four scenes. The first three are fights against groups of enemies, the fourth is the boss you chose. After each fight you run on to the next scene. The clock stops while you run, but it never starts again from the beginning.'],
  ['hp','Health carries over','What your team has left at the end of a scene is what it has in the next one: health, energy and the waiting time of the skills. Before scene 3 everybody is healed to at least 60% health, and fallen heroes stand up again.'],
  ['atk','Penalties','The round signs are penalties. A penalty makes the fight harder: enemies with more health, a shorter clock, weaker healing, and so on. Every penalty gives points. Many have several levels, and each level gives more points.'],
  ['glass','Pacts','The diamonds are pacts. A pact changes a rule of the game: something becomes better for you, and something else becomes worse. A pact gives points too. You need 4 points of penalties for one pact, 8 for two and 12 for three. The three small diamonds show how many you can take.'],
  ['coin','Points and coins',`More points mean more coins when you win: ${coinsFor(0)} coins with 0 points, ${coinsFor(10)} with 10, ${coinsFor(20)} with 20, ${coinsFor(30)} with 30. You also get 25 XP. The first time you beat a boss with 10, 20 or 30 points, you get ${SEALS.map(q=>q[1]).join(', ').replace(/, (\d+)$/,' or $1')} coins more.`],
  ['lock','The limit','At the beginning you can use up to 12 points of penalties. After a win with 10 points it is 24, and new signs open. After a win with 20 points there is no limit any more. Pacts do not use up this limit, but a run never counts for more points than the limit.'],
  ['again','When you lose','You lose nothing, but you start again at scene 1. The penalties and pacts you chose stay chosen.']]],
 story:()=>['How the story works',[
  ['story','A stage','A story stage has three parts. In each part the picture stops and enemies come. When all are beaten, the way to the right is free and you run on. There is no limit of time.'],
  ['flag','If your team falls','You go on from the beginning of the part where you fell. Your time goes on too.'],
  ['heal','The circle of light','When you walk through the light, everybody gets back to at least 60% health, and fallen heroes stand up again.'],
  ['trophy','The three stars','You get one star when you finish the stage. You get one star more if no hero falls on the way. And you get one star more if you finish within the time that is written there. You can get them in any order and in different tries: the game keeps your best try.'],
  ['coin','What you win','The first time you finish a stage you get 100 coins and 100 XP. Every other time you get 20 coins and 25 XP. Stars are for your own pride: they give no coins.']]],
 shop:()=>['What the shop sells',[
  ['coin','Three groups','At the top is what you can buy now. Below is what costs more coins than you have, and at the bottom what needs more XP before it opens. What you own is not in the shop any more: you find it in the armory.'],
  ['gun','Weapons',`A weapon costs ${COST.gun} coins. Every weapon leaves its own mark on enemies and can be used by every hero. It fits one hero best, because it makes the main attribute of that hero stronger.`],
  ['mythic','Mythic weapons',`When you own a weapon, you can buy its mythic version for ${num(COST.myth)} coins. It shoots in the same way, but its attributes are higher. This opens at ${num(RANKS.find(r=>r[1]==='mythic')[0])} XP.`],
  ['core','Cores',`A set of cores costs ${COST.core} coins. Every hero wears two sets. The first set gives its full effect, the second one gives its small effect. You change them on the page of the hero. Cores open at ${RANKS[3][0]} XP.`],
  ['upgrade','Enhancements',`Every hero has three enhancements. They cost ${COST.enh.join(', ').replace(/, (\d+)$/,' and $1')} coins and must be bought in this order. Each one gives the hero a new ability and more of the main attribute. They work for ever.`],
  ['coin','Where coins come from','You win coins in the expedition, in the challenge and in the story. They cannot be bought with real money.']]],
 versus:()=>['How versus works',[
  ['heroes','Your name','The other players see your name above your hero. You type it once, and the game remembers it.'],
  ['duel','Three games','Duel is 1 against 1. Brawl is for 2 to 6 players, everybody against everybody. Bases is 3 against 3.'],
  ['room','With friends','You make a room and get a code of four letters. Your friends type the code, or they open the link you send them. When all players have pressed Ready, the fight starts.'],
  ['training','Against the computer','You play alone, and the computer plays all the others.'],
  ['eye','Watching','Whoever does not want to play can only watch, and can follow any player.'],
  ['gift','What is open','All heroes and weapons are open here, also those you do not own yet. Cores, enhancements and cards do not count, so everybody has the same chances. You win no coins and no XP.']]],
};
const helpBtn=k=>{ const b=el('button','round helpbtn','?'); b.id='help-'+k; b.setAttribute('aria-label','How this works'); b.onclick=()=>helpSheet(...HELPS[k]()); return b; };
let helpBack=null;
function helpSheet(title,rows){ closeHelp(); helpBack=document.activeElement; const x=btn('helpclose','check','Got it',closeHelp,'big'), box=el('div','helpbox',el('header','',el('h1','',title),el('span','gap'),x),el('div','helprows',...rows.map(([i,h,t])=>el('div','helprow',ico(i,44),el('div','',el('h2','',h),el('p','',...[].concat(typeof t==='string'?rich(t):t))))))), d=el('div','helper',box); d.id='helper'; d.setAttribute('role','dialog'); d.setAttribute('aria-label',title); d.onclick=e=>{ if(e.target===d)closeHelp(); }; document.body.append(d); requestAnimationFrame(paintPics); x.focus({preventScroll:true}); }
function closeHelp(){ const d=$('helper'); if(!d)return; d.remove(); if(helpBack&&helpBack.isConnected)helpBack.focus({preventScroll:true}); }
addEventListener('keydown',e=>{ if(e.key==='Escape'&&$('helper')){ closeHelp(); e.stopPropagation(); } },true);
// The way of XP: everything that opens, and what it is
const RANKTEXT={hero:v=>[HEROES[v].name+' joins you',`${HEROES[v].job}. Brings the weapon ${weapon(HEROES[v].sig).name}.`],cores:()=>['Cores open','You get three sets of cores as a present. The shop sells the others.'],enh:v=>[`Enhancement ${v} opens`,'You can buy it in the shop for every hero you have.'],mythic:()=>['Mythic weapons open','The shop sells stronger versions of the weapons you own. Enhancement 2 opens too.']};
const aboutPurse=()=>helpSheet('Coins and XP',HELPS.harbour()[1].filter(q=>q[0]==='coin'||q[0]==='xp'));
