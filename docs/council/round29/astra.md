# Round 29 · Astra

## A. Words players see

Use **milestone**. A hero reaches it while the shown stat is high enough. Changing gear can move the hero back. Keep the six values, the two larger marks and every effect exactly as written. Use “level” for a setting the player changes.

The middle column gives literal search strings in `prototype/` at `888ab06`, sometimes just the distinctive start of a longer line. Replace the whole message. Braces in new copy stand for live values. Use singulars for one. Keep names, ability text and numbers from the game.

| File | Now | New |
|---|---|---|
| collection.js, pages.js | `What XP opens` | Experience progress |
| collection.js | `You have ${num(P.xp)} XP. You win XP in the expedition, in the challenge and in the story, and you never spend it. When you reach the next picture, it is yours at once.` | Go on an **Expedition** to earn XP! **Challenge** and **Story** count too. You keep all your XP. |
| pages.js | `${H.name} grows with ` | {Hero} reaches milestones as {stat} rises. |
| pages.js | `${n} of ${F.max} stones. The next one is at ${say(next)}: ${say(next-v)} more.` | {n}/{max} milestones · {gap} more to reach {next} |
| pages.js | `All 6 stones reached.` | All 6 milestones reached |
| pages.js | `Each stone` | Each milestone |
| pages.js | `Stone 3` | Milestone 3 |
| pages.js | `Stone 6` | Milestone 6 |
| pages.js | `${H.title}, ${H.job.toLowerCase()}. ${H.name} joins you.` | {Title} · {Job} |
| pages.js | `You find ${H.name} on the page Heroes, where you can put three heroes in your team. The weapon ${weapon(H.sig).name} is yours too, and every hero may carry it.` | {Hero} starts with Daybreak. {Weapon} is sold separately in the Shop. |
| pages.js | `${HEROES[free[2]].name} brings it at ${num(free[0])} XP` | In the Shop at {weapon XP} XP |
| pages.js | ` · best for ${HEROES[w.best].name}` | · Made for {hero} |
| helps.js | `${HEROES[v].job}. Brings the weapon ${weapon(HEROES[v].sig).name}.` | {Job}. Weapons sold separately. |
| collection.js | `Three sets as a present` | 3 free core sets |
| collection.js | `In the shop, with enhancement 2` | Upgrade a weapon you own |
| collection.js | `In the shop, for every hero` | Shop · Sold per hero |
| collection.js | `['cards','cards','Cards']` | Titles |
| pages.js | `Four fights, one clock` | *Tip* · Four fights against the clock. |
| pages.js | `You can buy something` | *Tip* · You have enough coins for new gear. |
| pages.js | `With friends` | *Tip* · Play friends or bots. |
| pages.js | `Try everything` | *Tip* · Try all heroes and gear. |
| room.js | `1 against 1, three heroes each.` | *Tip* · 1v1 · Three heroes each. |
| room.js | `2 to 6 players, everybody for themselves, three heroes each.` | *Tip* · 2–6 players · Three heroes each. Last player standing wins. |
| room.js | `3 against 3, one hero each. Take the bases and hold them.` | *Tip* · 3v3 · One hero each. Your team scores by holding bases. |
| progress.js | `First steps` | Meet Rhea |
| pages.js | `Skip the introduction` | Skip intro |
| school.js | `The harbour is open` | Welcome to the harbour |
| pages.js | `Cores change how a hero fights. These three sets are a present,` | Your heroes now wear 3 free core sets. Change them in Heroes. |
| pages.js | `The shop now sells a mythic version of every weapon you own,` | Mythic upgrades are here. Same shots, higher stats for {price} coins. |
| pages.js | `Every hero has three enhancements. Number ${v} is now for sale` | Enhancement {v} costs {price} coins per hero. Each hero gains a permanent ability and a stat boost. |
| pages.js | `Mythic weapons, enhancement 2` | Mythic upgrades |
| helps.js | `The shop sells stronger versions of the weapons you own. Enhancement 2 opens too.` | The Shop can now upgrade your weapons to Mythic. |
| pages.js | `You can buy these now` | Ready to buy |
| pages.js | `Not enough coins yet` | Need more coins |
| pages.js | `Not open yet: these need more XP` | Need more XP |
| pages.js | ` coins missing` | {n} more coins |
| pages.js | ` XP missing` | {n} more XP |
| pages.js | `Mythic, you own the Legendary one` | Legendary → Mythic |
| collection.js | `Nobody carries it now.` | No hero has it equipped. |
| collection.js | `Give it to a hero` | Choose hero |
| collection.js | `Its story opens when you meet it in the expedition, in the challenge or in the story.` | Meet this enemy in Expedition, Challenge or Story to read its tale. |
| collection.js | `You have no cards yet.` | Your deck is empty. |
| menu.js | `Change place in the team` | Move hero |
| pages.js | `No hero falls on the way` | No fallen heroes |
| pages.js | `Not finished yet` | Stage unfinished |
| pages.js | `Choose a card for this chapter. You have ${r.cards.length}.` | Pick a card · {n} in your deck |
| pages.js | `Works from now on, until the end of the chapter` | Active until this chapter ends |
| pages.js | `Lose all cards?` | End run and lose this deck? |
| pages.js | `End the other one?` | Replace your saved run? |
| pages.js | `A pact that had too few penalty points was taken off.` | Pact removed. Too few penalty points. |
| pages.js | `the next one needs ${4*(np+1)} penalty points` | Next pact at {n} penalty points |
| pages.js | `${first} of them once` | Includes {n} one-time bonus coins |
| pages.js | `Take this pact` | Add pact |
| challenge.js | `You have 3 pacts. Take one off first.` | All 3 pact slots are full. |
| run.js | `You stay at this stage and keep all your cards.` | Same stage. Same deck. |
| run.js | `Your team fell` | Team down |
| pages.js | `Hit ${g.hits} times, dodged ${g.dodges}.` | Hits taken {hits} · Dodges {dodges} · Enemies beaten {kills} · Bursts {bursts} |
| pages.js | `That is not a saved progress.` | Couldn’t read this save. |
| room.js | `The other players see it above your hero.` | Players see your name and title. |
| room.js | `You make a room and send them the code.` | *Tip* · Share a room code or link. |
| room.js | `I have a code` | Enter code |
| room.js | `Copy the link` | Share link (native sharing) or Copy link (clipboard) |
| room.js | `Press Ready when your team is right` | Press Ready to join the fight |
| room.js | `Wait for them. Free places are played by the computer` | Bots fill empty spots |
| room.js | `Line lost` | Disconnected |
| room.js | `A round is running. You play in the next one.` | Round in progress. You’ll play next round. |
| versus.js | `Time is up. More heroes standing wins, then more health.` | Time’s up. Surviving heroes decide the winner, then HP. |
| helps.js | `A long journey through 6 chapters.` | 6 chapters of 60-second stages. Pick a card before each stage. |
| helps.js | `Four fights in a row with one clock.` | Four fights share one clock. Choose the difficulty and face a boss at the end. |
| helps.js | `Five longer stages without a limit of time.` | 5 stages, up to 3 stars each. There’s no time limit. |
| helps.js | `You win coins in every mode.` | Wins in Expedition, Challenge and Story earn coins. Spend them in the Shop. |
| helps.js | `You win XP together with the coins.` | XP unlocks heroes and new shop items. You keep every point. |
| helps.js | `Here you play with friends, or you try everything out.` | Try every hero and weapon here. Neither mode pays coins or XP. |
| helps.js | `A chapter is a road with 10 stages in chapter 1 and 20 stages in the later chapters.` | Chapter 1 has 10 stages and the rest have 20 each. Skulls mark hard stages, and a boss ends each chapter. |
| helps.js | `You have 60 seconds to beat all enemies.` | Beat all enemies in 60 seconds. The clock stops between fights. |
| helps.js | `Before every stage you choose 1 of 3 cards.` | Pick 1 of 3 cards, or 1 of 4 after a hard stage. Cards last all chapter. |
| helps.js | `If you do not like the cards, the button with the round arrow gives you other ones.` | The arrow deals a new hand. You get 3 redraws per chapter. |
| helps.js | `You lose nothing.` | Retry with full HP and the same cards. There’s no retry limit. |
| helps.js | `The game is saved after every stage you win.` | Wins save automatically. Your team stays together, but you can change gear between stages. |
| helps.js | `In chapter 1 a stage gives ${PART[0]} coins and 16 XP.` | A stage pays 16 XP and 8–18 coins by chapter. Hard stages pay triple and bosses pay six times as much. |
| helps.js | `Tap a card to take it.` | Pick a card to start the stage. It lasts until the chapter ends. |
| helps.js | `The two signs at the bottom of a card are its families.` | Each card counts toward two families. Green shows what this pick adds. |
| helps.js | `The squares number 3, 5 and 7 are taller.` | Family bonuses stack at 3, 5 and 7 cards. |
| helps.js | `The button with the pile of cards shows every card you have taken in this chapter.` | Your deck shows this chapter’s picks. Browse all 10 families here. |
| helps.js | `The button with the round arrow changes the cards you see for new ones.` | The arrow deals a new hand. The number shows redraws left. |
| helps.js | `The faces open the page of your heroes, where you can change their weapons and cores before the stage starts.` | Tap a portrait to change gear before the fight. |
| helps.js | `You have 3 minutes and 30 seconds for four scenes.` | The clock starts at 3 min 30 s before penalties. It pauses between fights, with the boss last. |
| helps.js | `What your team has left at the end of a scene is what it has in the next one: health, energy and the waiting time of the skills.` | HP, energy and cooldowns carry over. Fight 3 revives the fallen and restores everyone to at least 60% HP (36% or 15% with Weak healing). |
| helps.js | `The round signs are penalties.` | Circles make fights harder. Each level adds points. |
| helps.js | `The diamonds are pacts.` | Diamonds give you an advantage and a drawback. Pact slots open at 4, 8 and 12 penalty points. |
| helps.js | `More points mean more coins when you win: ${coinsFor(0)} coins with 0 points, ${coinsFor(10)} with 10, ${coinsFor(20)} with 20, ${coinsFor(30)} with 30.` | Wins pay 25 XP and 20–110 coins. First bonuses per boss are 10 pts +100, 20 pts +200, 30 pts +350. |
| helps.js | `At the beginning you can use up to 12 points of penalties.` | Win with 10 points to raise the cap from 12 to 24, or 20 to remove it. The cap applies to penalties and to the final score including pacts. |
| helps.js | `You lose nothing, but you start again at scene 1.` | Retry from fight 1. Your choices stay selected. |
| helps.js | `A story stage has three parts.` | Defeat the enemies to open the way ahead. There’s no time limit. |
| helps.js | `You go on from the beginning of the part where you fell.` | Retry from the last checkpoint. The saved time carries over. |
| helps.js | `When you walk through the light, everybody gets back to at least 60% health, and fallen heroes stand up again.` | Light revives fallen heroes. Everyone gets at least 60% HP. |
| helps.js | `You get one star when you finish the stage.` | Earn stars for finishing, keeping everyone standing and beating or matching the target time. Stars carry over between runs. |
| helps.js | `The first time you finish a stage you get 100 coins and 100 XP.` | First win per stage pays 100 coins and 100 XP. Replays pay 20 coins and 25 XP per win. |
| helps.js | `At the top is what you can buy now.` | Affordable gear comes first, then gear needing coins or XP. Your gear is in the Armory. |
| helps.js | `A weapon costs ${COST.gun} coins.` | Any hero can use any weapon. Each weapon leaves a mark. |
| helps.js | `When you own a weapon, you can buy its mythic version for ${num(COST.myth)} coins.` | Upgrade a weapon you own for 900 coins. Mythic weapons have higher stats and fire the same way. |
| helps.js | `A set of cores costs ${COST.core} coins.` | A set costs 400 coins. The first set gives both bonuses and the second gives only the 2-piece bonus. |
| helps.js | `Every hero has three enhancements.` | Each hero has 3 permanent upgrades. They cost 400, 600 and 800 coins in order. |
| helps.js | `You win coins in the expedition, in the challenge and in the story.` | Expedition, Challenge and Story pay coins. Coins are never for sale. |
| helps.js | `The other players see your name above your hero.` | Your name and chosen title appear above your hero. |
| helps.js | `Duel is 1 against 1.` | Duel is 1v1 and Bases is 3v3. Brawl is a free-for-all for 2–6 players. |
| helps.js | `You make a room and get a code of four letters.` | Friends join with a link or four letters. The round starts when everyone is ready. |
| helps.js | `You play alone, and the computer plays all the others.` | Bots fill every other spot. |
| helps.js | `Whoever does not want to play can only watch, and can follow any player.` | Watch any player. Switch views during the round. |
| helps.js | `All heroes and weapons are open here, also those you do not own yet.` | All heroes and weapons are open. Cores, enhancements and cards have no effect. |

**Navigation.** Make the three bold mode names real buttons to `expeditionPage()`, `challengePage()` and `storyPage()`. Resume the saved chapter if one exists. Give each screen a return path to XP. Keep the XP button after the last unlock. Show only names on all seven harbour plates, the three Versus mode tiles and both start choices. Move descriptions, live counts and records to small tips shown on focus, hover or hold, with `aria-describedby`. A hold consumes the tap. A quick tap still opens the destination. Keep the rules on the team screen. Use “bot” consistently, including seat counts.

Drop the weapon picture from hero stops and hero welcomes. Give each shop unlock its own price and XP marker. Keep Rhea’s pickup in the lesson. Use “Try {weapon} · Lesson only” for loan gear and “Go to harbour” on the final screen. Give a rewind confirmation the actual stage and number of cards lost. On Challenge results label combat stats “Last fight” until all four scenes are summed. Keep prices and thresholds in help bound to live values.

## B. A title worth wearing

**Show the name and condition even when locked.** In Collection, use Armory / Titles / Enemies. Keep the deck and family browser on Expedition and the card picker, with their own Back action. Remove `allCards`’s assignment to `colTab` so it cannot reopen a retired tab.

Show a preview of the saved Versus name above the worn title. Below, show Earned {n}/32, filters All / Earned, then compact rows grouped by prestige with a numeral and crest. Tap a row for its condition, progress where known, and Wear or Remove. On a phone expand in place. Mark new titles once in results, without pausing the run. No automatic equip, stat changes, currency or claims.

| ID | Name | Prestige | Condition shown | Check and source |
|---|---|---:|---|---|
| pier | Pier Regular | 1 | Finish any Story stage. | Any `P.story` entry for the five stages |
| star | Rising Star | 1 | Earn 3 Story stars. | Sum `starsHave` flags across stages ≥3 |
| hand | First Pick | 1 | Take your first Expedition card. | Any known `P.cards` ID |
| family | Family Business | 1 | Reach 3 cards in one family. | Any `P.fams` key ending in 3 |
| spark | Spark Maker | 1 | Trigger 3 Bursts in a winning Expedition stage. | `expDone` win, `g.bursts ≥ 3` |
| boots | Quick Feet | 1 | Dodge 2 attacks in a winning Expedition stage. | `expDone` win, `g.dodges ≥ 2` |
| crab | Shell Breaker | 1 | Finish Expedition chapter 1. | `P.done[0]` exists |
| tale | Story Keeper | 2 | Finish all 5 Story stages. | All `CHAPTER.slice(1)` IDs in `P.story` |
| book | Field Reporter | 2 | Meet 12 different enemies. | Count `FOELIST()` IDs in `metFoes()` ≥12 |
| gear | Armed Collector | 2 | Own 3 different weapons. | Distinct base IDs in `P.guns` ≥3 |
| pair | Double Trouble | 2 | Trigger a Double Burst in a winning Expedition stage. | `expDone` win, `g.doubles ≥ 1` |
| seven | Lucky Seven | 2 | Reach 7 cards in one family. | Any `P.fams` key ending in 7 |
| timer | Clock Watcher | 2 | Win a Challenge. | Any `bestOf(id).pts ≥ 0` |
| flag | Flag Bearer | 2 | Win Bases with 2 captures, against bots or people. | `duelEnd` Bases win, `you.takes ≥ 2` |
| comet | Star Catcher | 3 | Earn all 15 Story stars. | Sum five `starsHave` triples =15 |
| foundry | Iron Will | 3 | Finish Expedition chapter 3 with zero recorded retries. | `P.done[2]?.tries === 0` |
| ghosts | Ghost Steps | 3 | Beat an Expedition boss without taking a hit. | `expDone` win, `q.boss` and `g.hits === 0` |
| baron | Dinner Guest | 3 | Beat Baron Gulp at 10 or more Challenge points. | `bestOf('gulp').pts ≥ 10` |
| pact | Deal Maker | 3 | Win a Challenge with 3 pacts. | `chalDone` win, count active `twist` entries in `RUN.picks` =3 |
| crew | Full House | 3 | Recruit all 6 heroes. | Every `CREW` ID in `P.heroes` |
| duel | Second Wind | 3 | Win a human Duel with one hero left. | Human Duel win, 1 living hero in `you.team` |
| fort | Castle Keeper | 4 | Finish Expedition chapter 6. | `P.done[5]` exists |
| hush | Bell Silencer | 4 | Beat The Ninth Bell at 20 or more Challenge points without a pact. | Bell win, `RUN.pts ≥ 20`, zero active twists |
| four | Four Crowns | 4 | Beat all 4 Challenge bosses at 20 or more points each. | Minimum of four `bestOf(id).pts ≥ 20` |
| silver | Silver Tongue | 4 | Finish a chapter with 7 cards in each of 2 families. | Final `cardCount(r.cards)` has ≥2 values ≥7 |
| storm | Storm Rider | 4 | Win a 30-point or higher Challenge. | Maximum of four best scores ≥30 |
| last | Last Laugh | 4 | Win a six-player Brawl with only human players. | Human Brawl win, `m.views.length === 6` |
| master | Harbour Master | 4 | Finish every Expedition chapter with zero recorded retries in each. | Each of six `P.done[c]?.tries === 0` |
| crown | Crown Collector | 5 | Beat all 4 Challenge bosses at 30 or more points each. | Minimum of four best scores ≥30 |
| shade | Citadel Ghost | 5 | Clear chapter 6 without taking a hit, retrying or rewinding. | Chapter 6 win, `r.clean` true through boss |
| lightning | Lightning Rod | 5 | Win a Challenge worth at least 30 points in 155 seconds or less. | Same win, `RUN.pts ≥ 30` and `RUN.used + g.t ≤ 155` |
| legend | Living Legend | 5 | Win a Challenge worth at least 30 points without a hero falling in any fight. | Same win, `RUN.pts ≥ 30` and `RUN.upright` through fight 4 |

Store only earned IDs in `P.titles` and one nullable `P.wornTitle`. No lifetime counters. Recompute provable awards on load, import, purchases, discoveries and rewards. Include saved final decks and best picks when they prove a feat. Record live feats before `P.run` or an older best is replaced, even on a win that sets no record. Never combine points and time from separate wins. Skip Training, school, simulations and previews.

Two new run flags start true. Clear `P.run.clean` on a hit, failed attempt, restart or rewind. Mark an attempt pending before launch and invalidate clean on interrupted reload. Old in-progress chapters lack proof. Clear `RUN.upright` on any `g.falls` before each `nextScene` reset and on the last fight, including deaths later healed. “Recorded retries” uses the existing failure count, which excludes voluntary rewinds.

Use `m.you`, never the camera’s `m.me`. Require a player seat and winning side. For human awards the server latches `humanOnly` false on any bot seat or takeover, even after reconnect. Send the worn ID through join, room, match and results, display the local catalog name below the player name and ignore unknown IDs. Imported saves make these honours self-reported. Check level 5 rarity in playtests. The 155-second cut admits just one of 12 recorded 30-point attempts in `docs/challenge-balance.md`.

## C. Slower progress

**Yes, including Oren and Tali.** Daybreak belongs to the player from the start. All three can hold it at once. Oren still has Cut Glass and Tali still has Mend. Loan Facet and Reed only inside `newSchool` and `joinIn`, including boss retries. Without Wounds the heal and Double Burst lessons can stall. In The Lantern Causeway Oren uses Daybreak. Afterward show the actual equipped weapon on the team strip. Check that stage and chapters 1–2 with Daybreak duplicates on phone before tuning enemies. Existing combat benchmarks used signature weapons.

Keep the first two joins at 100 and 200 XP as part of learning controls. Thereafter target **one new permanent choice every 25 minutes**. Count core sets as one system and each shop debut as a choice. Show all weapons and both requirements from the first Shop visit. The table gives the earliest sale XP. Preview gear freely in Training. Buying never spends XP.

| Minutes | Play in this block | New choice | XP gate | Total XP | Cards / family bonuses ever | Coins earned total | Spend | Left |
|---:|---|---|---:|---:|---:|---:|---:|---:|
| 0 | Start | Daybreak, Rhea | 0 | 0 | 0 / 0 | 0 | 0 | 0 |
| 12 | Intro and first two Story wins | Oren, Tali | 100, 200 | 200 | 0 / 0 | 200 | 0 | 200 |
| 25 | Chapter 1 | Facet | 600 | 632 | 10 / 4 | 336 | 300 | 36 |
| 50 | Chapter 2 | 3 free core sets, others 400 each | 1,350 | 1,431 | 27 / 15 | 626 | 0 | 326 |
| 75 | Remaining Story first wins, Challenge at 0, 0, 10 | Reed | 1,800 | 1,806 | 27 / 15 | 1,106 | 500 | 306 |
| 100 | Chapter 3 | Ilvara | 2,350 | 2,400 | 34 / 19 | 1,454 | 0 | 654 |
| 125 | Chapter 3 | Worldender | 2,850 | 2,899 | 36 / 20 | 1,802 | 600 | 402 |
| 150 | Chapter 4 | Enhancement 1 | 3,350 | 3,398 | 38 / 21 | 2,208 | 400 | 408 |
| 175 | Chapter 3 | Nyra | 3,850 | 3,872 | 39 / 21 | 2,556 | 0 | 756 |
| 200 | Chapter 4 | Tidepiercer | 4,300 | 4,351 | 39 / 22 | 2,962 | 600 | 562 |
| 225 | Chapter 4 | Mythic upgrade per owned weapon | 4,750 | 4,815 | 39 / 22 | 3,368 | 900 | 68 |
| 250 | Chapter 1, first 10 points on each other boss | Lumi | 5,150 | 5,162 | 39 / 22 | 3,924 | 0 | 624 |
| 275 | Chapter 4 | Wraith Lantern | 5,600 | 5,651 | 40 / 23 | 4,330 | 600 | 430 |
| 300 | Chapter 5 | Prism Halo | 6,050 | 6,115 | 40 / 23 | 4,794 | 600 | 294 |

After five hours, Enhancement 2 at 6,500 XP for 600 and Enhancement 3 at 7,000 for 800, in order per hero. A Mythic purchase requires both the base weapon and the Mythic gate. Keep the 3 core gifts. The sample buys one enhancement and one Mythic. Other purchases move the next purchase back.

**What I calculated.** At `888ab06`, `partsOf` weights normal, hard and boss wins 1, 3 and 6. Chapter 1 pays 17 units, others 29. Each unit gives 16 XP and 8/10/12/14/16/18 coins by chapter. Failures pay zero. I ran `drawCards` and `cardSteps` taking the first offer with no redraws, seed 10513 plus the zero-based 25-minute block index, using `offerNow`’s stage and redraw offsets. The starter trio uses Daybreak until each support gets their own weapon. Each new card adds 10 XP, each first family threshold 15. Totals include 745 discovery XP.

Story pays 100 coins and 100 XP per first win, then 20 and 25. Each Challenge win pays 25 XP. `coinsFor` pays 20/40/70/110 at 0/10/20/30 points, interpolating between score steps and stopping at 110. First crossings add 100/200/350 once per boss, cumulative. Thus minute 75 adds 480 coins and 375 XP. Minute 250 adds 556 and 347.

**Times are estimates.** Allow 75 seconds per cleared stage including crossings, reading, menus and retries, about four minutes per Story or Challenge win. Compare `docs/cards-balance.md` and `docs/challenge-balance.md`. The mixed route assumes these wins and needs testing with players. A repeat chapter 4 yields 464 base XP in 25 minutes. Six repeat 10-point wins yield only 150 XP and 240 coins. Challenge regulars will wait much longer. Test 75 XP per repeat Challenge win separately if equal pace matters. Check chapter 5 especially, where the gear tests often needed multiple Mythics. Keep the route optional and measure actual purchase gaps and failed boss attempts.

**Keep old saves intact.** Remove the signature grant from `joinPlan`. In plan mode make `gunOf` prefer a valid owned selection, then an owned signature for legacy users, then Daybreak. Record Daybreak explicitly on new joins so purchases never silently switch gear. Preserve free mode. Keep v1 readable because a version mismatch resets the plan. On load and paste, retain inventories, teams in both realms, XP, coins, records and active runs. Restore any missing base under a Mythic. Never infer ownership from XP alone. Preserve already-open shop tiers using a one-time snapshot of the old gates, including all base weapons at 200 XP and the shared Mythic and Enhancement 2 gate. Tag new saves immediately so this exception cannot leak into them. Use named XP gates instead of rank indices for shop, help and rewards. Never replay gifts or `earn` during migration.

Fix `starter()` on partial skips. Pay only the missing share of the two introductory wins and mark skipped first payouts as settled separately from earned stars. Otherwise a mid-intro skip adds 200 more coins and fresh skips can collect both first payouts again. Test fresh, partial and finished intros, old imports twice, suspended expeditions, and a switch to Versus and back.
