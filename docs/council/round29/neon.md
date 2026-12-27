# Round 29 — Neon

---

## A. The words

### Word choices and rules
- **Focus steps (`stone` → `milestone`):** Use **milestone** everywhere in `focusBox`. A milestone is reached by raising a stat, never confused with a shop item, and clear to non-native speakers.
- **Harbour & Versus subtitles → tooltips:** Strip sub-labels under Harbour place names and Versus mode cards so the map and mode tiles breathe; keep a crisp phrase on `title` / hover tooltip (or a small `?` / info tap on touch). Only keep live dynamic counters where they carry state (e.g. an active Expedition chapter/stage, or a small dot on Shop when something is affordable).
- **XP progress links:** On the XP page (`wayPage`), turn `Expedition`, `Challenge`, and `Story` into clickable links that jump straight to those modes.
- **Tone:** Direct, gamer-friendly, simple English for non-native readers. Zero strategy advice, exact ability names and numbers untouched. Help rows cut to **1–2 short sentences**.

### Text changes (110 rows, most important first)

| File | Now | New |
|---|---|---|
| `collection.js` | `What XP opens` | `Experience progress` |
| `collection.js` | ``You have ${num(P.xp)} XP. You win XP in the expedition, in the challenge and in the story, and you never spend it. When you reach the next picture, it is yours at once.`` | ``You have ${num(P.xp)} XP. Go on an [Expedition], try a [Challenge], or play [Story] to increase your XP — you never spend it, and rewards unlock right away.`` *(mode names link to their pages)* |
| `pages.js` | `. Every stone on the way makes the hero stronger.` | `. Reach milestones to power up.` |
| `pages.js` | ``${n} of ${F.max} stones. The next one is at ${say(next)}: ${say(next-v)} more.`` | ``${n}/${F.max} milestones. Next at ${say(next)} (${say(next-v)} to go).`` |
| `pages.js` | `All 6 stones reached.` | `All 6 milestones reached.` |
| `pages.js` | `Each stone` | `Every milestone` |
| `pages.js` | `Stone 3` | `Milestone 3` |
| `pages.js` | `Stone 6` | `Milestone 6` |
| `pages.js` | `Four fights, one clock` | *(remove under Harbour name; tooltip: `4 fights, 1 timer`)* |
| `pages.js` | `You can buy something` | *(remove under Harbour name; keep badge; tooltip: `New gear affordable`)* |
| `pages.js` | `With friends` | *(remove under Harbour name; tooltip: `Fight friends or bots`)* |
| `pages.js` | `Try everything` | *(remove under Harbour name; tooltip: `Free sandbox & boss tests`)* |
| `pages.js` | ``${P.heroes.length} of ${CREW.length}`` | *(remove under Harbour name; tooltip: ``${P.heroes.length}/${CREW.length} heroes``)* |
| `pages.js` | ``${CHAPTER.slice(1).filter(s=>P.story[s]).length} of ${CHAPTER.length-1} stages`` | *(remove under Harbour name; tooltip: ``${CHAPTER.slice(1).filter(s=>P.story[s]).length}/${CHAPTER.length-1} stages cleared``)* |
| `room.js` | `1 against 1, three heroes each.` | *(remove under Versus card; tooltip: `1v1 · 3 heroes each`)* |
| `room.js` | `2 to 6 players, everybody for themselves, three heroes each.` | *(remove under Versus card; tooltip: `2–6 players · free-for-all · 3 heroes each`)* |
| `room.js` | `3 against 3, one hero each. Take the bases and hold them.` | *(remove under Versus card; tooltip: `3v3 · 1 hero each · capture bases`)* |
| `pages.js` | `You can buy these now` | `Ready to buy` |
| `pages.js` | `Not enough coins yet` | `Need more coins` |
| `pages.js` | `Not open yet: these need more XP` | `Locked (earn more XP)` |
| `pages.js` | `You own everything here.` | `Sold out — you own it all.` |
| `pages.js` | ``You own ${have} of ${of}`` | ``Owned: ${have}/${of}`` |
| `pages.js` | `Mythic, you own the Legendary one` | `Mythic upgrade` |
| `pages.js` | `` · best for ${HEROES[w.best].name}`` | `` · ${HEROES[w.best].name}'s match`` |
| `pages.js` | `num(it[2]-P.coins)+' coins missing'` | `'Need '+num(it[2]-P.coins)+' more coins'` |
| `pages.js` | `num(RANKS[it[3]-1][0]-P.xp)+' XP missing'` | `'Need '+num(RANKS[it[3]-1][0]-P.xp)+' more XP'` |
| `pages.js` | ``${HEROES[it[1]].name} has enhancement ${P.enh[it[1]]} now.`` | ``${HEROES[it[1]].name} unlocked Enhancement ${P.enh[it[1]]}!`` |
| `pages.js` | ``${it[0]==='core'?setOf(it[1]).name:(it[0]==='myth'?'The mythic ':'')+weapon(it[1]).name} is yours now.`` | ``Bought ${it[0]==='core'?setOf(it[1]).name:(it[0]==='myth'?'Mythic ':'')+weapon(it[1]).name}.`` |
| `pages.js` | `Skip the introduction` | `Skip tutorial` |
| `pages.js` | ``${H.title}, ${H.job.toLowerCase()}. ${H.name} joins you.`` | ``${H.name} joined your squad! (${H.title} · ${H.job})`` |
| `pages.js` | ``You find ${H.name} on the page Heroes, where you can put three heroes in your team. The weapon ${weapon(H.sig).name} is yours too, and every hero may carry it.`` | ``Add ${H.name} to your squad on the Heroes page. ${weapon(H.sig).name} is now in the Shop.`` |
| `pages.js` | ``Cores change how a hero fights. These three sets are a present, and your heroes already wear them. You can change them on the page of each hero. The shop has ${CORES.length-GIFTCORES.length} more sets, for ${COST.core} coins each.`` | ``Cores unlocked! You got 3 starter sets, already equipped. Swap them on any Hero page, or buy ${CORES.length-GIFTCORES.length} more in the Shop.`` |
| `pages.js` | ``The shop now sells a mythic version of every weapon you own, for ${num(COST.myth)} coins. It shoots in the same way, but its attributes are higher. The second enhancement of every hero is for sale too, for ${COST.enh[1]} coins.`` | ``Mythic weapons unlocked! Upgrade any weapon you own in the Shop for higher stats.`` |
| `pages.js` | ``Every hero has three enhancements. Number ${v} is now for sale in the shop, for ${COST.enh[v-1]} coins. It gives the hero a new ability and more of the main attribute, for ever.`` | ``Enhancement ${v} is now in the Shop for all heroes. Each adds a permanent talent and boosts their focus stat.`` |
| `collection.js` | `Three sets as a present` | `3 free starter sets` |
| `collection.js` | `In the shop, with enhancement 2` | `Now in the Shop` |
| `collection.js` | `In the shop, for every hero` | `Shop: all heroes` |
| `school.js` | `The harbour is open` | `Welcome to the Harbour!` |
| `collection.js` | `Not yours yet` | `Locked` |
| `collection.js` | `Has not joined you yet` | `Not unlocked yet` |
| `collection.js` | `Nobody carries it now.` | `Not equipped.` |
| `collection.js` | `Nobody wears it now` | `Not equipped` |
| `collection.js` | `Give it to a hero` | `Equip` |
| `collection.js` | `Change cores` | `Equip cores` |
| `collection.js` | `To the shop` | `Go to Shop` |
| `collection.js` | `You have no cards yet.` | `No cards in this run yet.` |
| `collection.js` | `Cards add up during a chapter` | `Cards stack for the whole chapter` |
| `collection.js` | `Not met yet` | `Unknown enemy` |
| `collection.js` | `Its story opens when you meet it in the expedition, in the challenge or in the story.` | `Face this enemy in Expedition, Challenge, or Story to reveal it.` |
| `collection.js` | ``Met ${L.filter(k=>M[k]).length} of ${L.length}`` | ``Discovered ${L.filter(k=>M[k]).length}/${L.length}`` |
| `pages.js` | `All chapters done` | `All chapters cleared` |
| `pages.js` | `Give up` | `Abandon run` |
| `pages.js` | `Lose all cards?` | `Abandon & lose cards?` |
| `pages.js` | `End the other one?` | `Replace current run?` |
| `pages.js` | ``Go back to stage ${+bk+1}`` | ``Rewind to stage ${+bk+1}`` |
| `pages.js` | ``Choose a card for this chapter. You have ${r.cards.length}.`` | ``Pick a card (${r.cards.length} in deck)`` |
| `pages.js` | `Works from now on, until the end of the chapter` | `Active for the rest of this chapter` |
| `pages.js` | `Not beaten yet` | `Not cleared` |
| `pages.js` | `A pact that had too few penalty points was taken off.` | `Removed a pact (not enough penalty points).` |
| `pages.js` | `Take this pact` | `Activate pact` |
| `pages.js` | `Take off` | `Remove` |
| `pages.js` | `when you win` | `on clear` |
| `pages.js` | ``${first} of them once`` | ``includes +${first} first-clear bonus`` |
| `challenge.js` | `'Win with '+tier*10+' points first.'` | `'Clear a '+tier*10+'-point run to unlock.'` |
| `challenge.js` | `'Choose a mark your team leaves.'` | `'Pick a mark your team can apply.'` |
| `challenge.js` | `'You have 3 pacts. Take one off first.'` | `'Max 3 pacts active. Remove one first.'` |
| `challenge.js` | `'All '+hurdleCap(best)+' penalty points are used. Take another penalty off first.'` | `'Penalty cap ('+hurdleCap(best)+') reached. Remove another penalty first.'` |
| `pages.js` | `Finish the stage` | `Clear the stage` |
| `pages.js` | `No hero falls on the way` | `No KOs` |
| `pages.js` | `'Finish in '+mmss(L.target)+' or less'` | `'Clear under '+mmss(L.target)` |
| `run.js` | `Your team fell` | `Defeated` |
| `run.js` | `Time is up` | `Time up` |
| `run.js` | `You stay at this stage and keep all your cards.` | `Retry here — you keep all your cards.` |
| `pages.js` | ``Hit ${g.hits} times, dodged ${g.dodges}. ${g.kills||0} enemies beaten, ${g.bursts} Burst${g.bursts===1?'':'s'}.`` | ``${g.kills||0} KOs · ${g.bursts} Burst${g.bursts===1?'':'s'} · ${g.dodges} dodges · ${g.hits} hits taken`` |
| `index.html` | `Where the damage came from` | `Damage breakdown` |
| `index.html` | `Damage every 3 seconds` | `Damage over time` |
| `index.html` | `Change setup` | `Change squad` |
| `index.html` | `How it works` | `Combat Guide` |
| `index.html` | `Move and resize buttons` | `Edit touch layout` |
| `menu.js` | `How one hit is counted` | `How damage is calculated` |
| `menu.js` | `The fight goes on.` | `Live match — fight keeps running.` |
| `pages.js` | `Copy progress` | `Export save` |
| `pages.js` | `Paste progress` | `Import save` |
| `pages.js` | `That is not a saved progress.` | `Invalid save code.` |
| `room.js` | `What is your name?` | `Pick a player name` |
| `room.js` | `Which room?` | `Join a room` |
| `room.js` | `Your friend sees four letters at the top of the room. Type them here.` | `Enter your friend's 4-letter room code.` |
| `room.js` | `I have a code` | `Join with code` |
| `room.js` | `Only watch` | `Spectate` |
| `room.js` | `Copy the link` | `Copy invite link` |
| `room.js` | `Against the computer` | `Play vs Bots` |
| `room.js` | `Line lost` | `Disconnected` |
| `versus.js` | `The bar is full` | `Score reached 100` |
| `versus.js` | `Rivals beaten` | `KOs` |
| `versus.js` | `Bases taken` | `Captures` |
| `server/rooms.js` | `There is no room with this code.` | `Room not found. Check the code.` |
| `helps.js` | `A long journey through 6 chapters. You fight many short stages of 60 seconds, and before every stage you choose a card that makes your team stronger. The cards stay with you until the end of the chapter.` | `6 chapters of 60-second stages. Pick a card before each stage — your deck lasts until the chapter ends.` |
| `helps.js` | `Four fights in a row with one clock. The last fight is a boss. Before you start you choose yourself how hard it will be. The harder it is, the more coins you win.` | `4 fights on one timer, ending with a boss. Add penalties and pacts to raise difficulty and coin payout.` |
| `helps.js` | `Five longer stages without a limit of time. You run through a place, fight, and run on. You can win up to 3 stars in each stage.` | `5 untimed stages across the harbour. Earn up to 3 stars in each stage.` |
| `helps.js` | `You win XP together with the coins. You never spend XP. When you have enough of it, something new opens by itself: a new hero, or a new part of the shop. The blue bar at the top shows what comes next.` | `Earned alongside coins and never spent. Reaching XP goals unlocks heroes and shop tiers automatically.` |
| `helps.js` | `Here you play with friends, or you try everything out. All heroes, weapons and cores are open in these two places, also those you do not own yet. Nothing you do there changes your coins or your XP.` | `Every hero, weapon, and core is unlocked here for fair matches and testing. Nothing here changes your coins or XP.` |
| `helps.js` | `You have 60 seconds to beat all enemies. A stage has two scenes. When all enemies of the first scene are beaten, the clock stops and you can run on to the right, into the second scene. There the clock goes on. A boss stage has one scene.` | `Clear 2 arenas (1 for bosses) within 60 seconds. The timer pauses while running between arenas.` |
| `helps.js` | `Before every stage you choose 1 of 3 cards. After a hard stage you choose 1 of 4. Every card has its own effect and belongs to two families. When you have 3, 5 or 7 cards of the same family, that family gives you an extra effect. All your cards work at the same time, for the whole chapter.` | `Pick 1 of 3 cards before each stage (1 of 4 after hard stages). Reaching 3, 5, or 7 cards in a family adds bonus effects for the whole chapter.` |
| `helps.js` | `You have 3 minutes and 30 seconds for four scenes. The first three are fights against groups of enemies, the fourth is the boss you chose. After each fight you run on to the next scene. The clock stops while you run, but it never starts again from the beginning.` | `Clear 3 waves and your chosen boss on a shared 3:30 timer. The timer pauses only while running between scenes.` |
| `helps.js` | `What your team has left at the end of a scene is what it has in the next one: health, energy and the waiting time of the skills. Before scene 3 everybody is healed to at least 60% health, and fallen heroes stand up again.` | `HP, energy, and cooldowns carry between scenes. Before scene 3, fallen heroes revive and everyone heals to at least 60% HP.` |
| `helps.js` | `The diamonds are pacts. A pact changes a rule of the game: something becomes better for you, and something else becomes worse. A pact gives points too. You need 4 points of penalties for one pact, 8 for two and 12 for three. The three small diamonds show how many you can take.` | `Diamonds are pacts — double-edged rules that add points. Unlock 1 pact per 4 penalty points (max 3).` |
| `helps.js` | `At the beginning you can use up to 12 points of penalties. After a win with 10 points it is 24, and new signs open. After a win with 20 points there is no limit any more. Pacts do not use up this limit, but a run never counts for more points than the limit.` | `Penalty cap starts at 12, rises to 24 after a 10-point clear, and unlocks fully after 20 points. Pacts ignore the cap, but total score never exceeds it.` |
| `helps.js` | `You get one star when you finish the stage. You get one star more if no hero falls on the way. And you get one star more if you finish within the time that is written there. You can get them in any order and in different tries: the game keeps your best try.` | `Earn stars for clearing, zero KOs, and beating the target time. Each star is saved independently across runs.` |
| `helps.js` | `At the top is what you can buy now. Below is what costs more coins than you have, and at the bottom what needs more XP before it opens. What you own is not in the shop any more: you find it in the armory.` | `Sorted by Ready to buy, Need more coins, and Locked by XP. Everything you own moves to the Armory.` |
| `helps.js` | `All heroes and weapons are open here, also those you do not own yet. Cores, enhancements and cards do not count, so everybody has the same chances. You win no coins and no XP.` | `All heroes and Legendary weapons are open; cores, enhancements, and cards are off for fair play. No coins or XP are earned here.` |

*(Apply the same 1–2 sentence compression to the remaining shorter rows in `helps.js`.)*

---

## B. Titles

### Page design & visibility
- **Placement:** Replaces **Cards** in Collection (`COLTABS`: `Armory | Titles | Enemies`). Expedition still opens the card deck viewer via its own `allcards` / `mycards` buttons, so nothing is lost.
- **Layout:** Top strip shows a **live Versus nameplate preview** (`save.name` + equipped title in its prestige colour + `Unequip` button) and overall count (`12 / 32`). Below, 5 horizontal prestige bands (`I` to `V`, styled from slate → teal → violet → crimson → gold) holding compact title plaques. Clicking an unlocked plaque equips it immediately; clicking any plaque shows its condition and progress bar (`14 / 25`).
- **Recommendation for unearned titles — show name AND condition (dimmed/locked):** Splotl never hides rules behind wikis. Showing the name and exact condition turns the page into an inviting checklist of fun self-challenges (e.g., a 3-pact run or a no-hit clear) while keeping the plaque visibly locked until earned.
- **Versus display:** Send `title` (validated against the title ID table on the server so nobody spoofs text) in `hello`, `room.who[]`, and `start.views[]`. Show it under the player's name on **Room seat cards** and **Versus end screens** (keep mid-fight HUD uncluttered).
- **New data needed (minimal):**
  - In `P`: `P.titles = {}` (unlocked IDs), `P.title = ''` (worn ID), and **4 counters** in `P.cnt = { dodges: 0, hWins: 0, hDuel: 0, hStreak: 0 }`.
  - Transient (not saved): sum `RUN.hits` across `nextScene()` in `run.js` so 4-scene Challenge hits are known at `chalDone`; check `hasHumanFoe = !!m.net && m.views.some(v => v.side !== you.side && !v.cpu)` in `duelEnd`.
  - **Bot rule:** Only `bot_spar` (P1) allows bot wins. Every P2+ Versus title requires `hasHumanFoe`. No coins, XP, or stat bonuses are ever attached.

### 32 Titles across 5 Prestige levels

| ID | Name | P | Condition | How it is counted & data used |
|---|---|---:|---|---|
| `first_quay` | Harbour Hand | 1 | Finish the tutorial and reach the Harbour. | `P.step >= OPENING.length` (checked at `schoolDone` / `home`). |
| `first_story` | Three-Star Sailor | 1 | Earn 3 stars on any Story stage. | `Object.values(P.story).some(r => r.stars >= 3)` (`storyDone`). |
| `first_chap` | Chapter Closer | 1 | Clear Expedition Chapter 1. | `!!P.done[0]` (`expDone`). |
| `first_chal` | Trial Ready | 1 | Clear any Challenge at 0 or more points. | `Object.values(P.best).some(b => b.pts >= 0)` (`chalDone`). |
| `first_double` | Double Spark | 1 | Trigger a Double Burst in any won fight. | `g.doubles >= 1` on win (`storyDone`/`expDone`/`chalDone`). |
| `bot_spar` | Sparring Partner | 1 | Win any Versus match (bots or players). | `win` in `duelEnd` (P1; bot-eligible). |
| `all_story` | Harbour Legend | 2 | Earn all 15 stars across the 5 Story stages. | `CHAPTER.slice(1).every(id => (P.story[id]?.stars || 0) === 3)`. |
| `fam_seven` | Full House | 2 | Reach a 7-card family bonus in an Expedition. | `Object.keys(P.fams).some(k => k.endsWith('7'))` (`takeCard`). |
| `full_crew` | Full Squad | 2 | Unlock all 6 heroes. | `P.heroes.length >= CREW.length` (`earn`). |
| `bestiary_all` | Field Guide | 2 | Discover every enemy in the Collection. | `FOELIST().every(k => P.met?.[k])` (`meetFoes`). |
| `chal_ten` | Ten-Point Club | 2 | Clear any Challenge with 10 or more points. | `Object.values(P.best).some(b => b.pts >= 10)` (`chalDone`). |
| `dodge_25` | Light Footed | 2 | Dodge 25 attacks across won fights. | Add `g.dodges` to `P.cnt.dodges` on win; `>= 25`. |
| `first_human` | Live Opponent | 2 | Win an online Versus match against another player. | Increment `P.cnt.hWins` when `win && hasHumanFoe`; `>= 1`. |
| `chap4_clear` | Deep Diver | 3 | Clear Expedition Chapter 4. | `!!P.done[3]` (`expDone`). |
| `no_retry_chap` | One Take | 3 | Clear any 20-stage Expedition chapter with 0 retries. | `expDone`: `r.c >= 1 && last && r.tries === 0`. |
| `chal_all_10` | Boss Tamer | 3 | Clear all 4 Challenges with at least 10 points each. | `CHALLENGES.every(c => bestOf(c.id).pts >= 10)`. |
| `chal_twenty` | Heavy Crown | 3 | Clear any Challenge with 20 or more points. | `Object.values(P.best).some(b => b.pts >= 20)` (`chalDone`). |
| `three_pacts` | Deal Maker | 3 | Clear a Challenge with 3 active Pacts. | `chalDone`: `won && HURDLES.filter(h => h.twist && r.picks[h.id]).length >= 3`. |
| `clean_story` | Untouched | 3 | Clear any Story stage without taking a hit. | `storyDone`: `won && g.hits === 0`. |
| `human_duel_5` | Breakwater Duelist | 3 | Win 5 online Duels against other players. | Increment `P.cnt.hDuel` when `win && hasHumanFoe && !m.brawl && !m.bases`; `>= 5`. |
| `chap6_clear` | Citadel Breaker | 4 | Clear Expedition Chapter 6. | `!!P.done[5]` (`expDone`). |
| `all_cards` | Card Shark | 4 | Draft all 48 Expedition cards at least once. | `Object.keys(P.cards).length >= CARDS.length` (`takeCard`). |
| `full_focus` | Peak Form | 4 | Reach all 6 Focus milestones on any hero. | Checked on gear/shop update: `focusN(heroState) >= 6` (reachable on all 6 heroes). |
| `chal_thirty` | Thirty Above | 4 | Clear any Challenge with 30 or more points. | `Object.values(P.best).some(b => b.pts >= 30)` (`chalDone`). |
| `chal_fast` | Speed Demon | 4 | Clear a 15+ point Challenge in under 2:15. | `chalDone`: `won && r.pts >= 15 && t < 135`. |
| `human_bases_ace` | Base Captain | 4 | Win an online Bases match against players with 3+ captures and 0 falls. | `duelEnd`: `win && hasHumanFoe && m.bases && you.takes >= 3 && you.falls === 0`. |
| `human_brawl_clean` | Last Standing | 4 | Win an online Brawl against 2+ other players with at least 2 heroes alive. | `duelEnd`: `win && m.net && m.brawl && humanPlayers >= 3 && up(you) >= 2`. |
| `chal_all_30` | Grand Arbiter | 5 | Clear all 4 Challenges with at least 30 points each. | `CHALLENGES.every(c => bestOf(c.id).pts >= 30)`. |
| `chal_40` | Beyond Reason | 5 | Clear any Challenge with 40 or more points. | `Object.values(P.best).some(b => b.pts >= 40)` (`chalDone`). |
| `chap6_iron` | Flawless Citadel | 5 | Clear Expedition Chapter 6 with 0 retries and no KO on the boss. | `expDone`: `r.c === 5 && last && r.tries === 0 && g.falls === 0`. |
| `chal_nohit` | Not a Scratch | 5 | Clear a 20+ point Challenge without taking a single hit. | `chalDone`: `won && r.pts >= 20 && (RUN.hits + g.hits) === 0`. |
| `human_streak_5` | Unbroken | 5 | Win 5 online Versus matches in a row against other players. | On `hasHumanFoe`: `win ? ++P.cnt.hStreak : P.cnt.hStreak = 0`; `>= 5`. |

---

## C. Slower progress

### 1. Should Oren and Tali also come without a weapon, and what do they hold?
**Yes — Oren and Tali should join without Facet and Reed**, leaving **Daybreak** (picked up by Rhea in the tutorial) as your sole opening Legendary weapon.
- **What they hold:** The **Cadet Pistol** (`PISTOL`), which already has art (`ARMS.pistol`), rigging (`HOLDX.pistol`), recoil, and audio (`SFX.pistol`) in the codebase. Promote it from a `school.js` local constant to a permanent built-in baseline sidearm (never sold, no Mythic, no mark, no charged shot) and tune it up from `0.1 × 3.2/s` to **`0.35 × 3.2/s` (112% ATK/s, 110 ATK)** so Oren and Tali are serviceable until you buy their real weapons—and buying Facet or Reed immediately feels like a real power and synergy leap. Any hero can also borrow Daybreak if the player chooses, since owned weapons are shared across slots.
- **Tutorial adjustment (`school.js`):** Step `heal` currently waits for 3 Wounds from Reed (`g.b.mk.wound.n >= 3`) and step `all` teaches Double Burst. Change `heal` to complete on casting `Mend`, and change `all` to teach **Crystal + Burst** (Oren's `Cut Glass` + Rhea's `Sunstroke`). Discovering **Wound** and **Double Burst** then becomes the player's own "aha!" moment when they buy Reed ~15 minutes later.

### 2. New XP ladder, staggered weapon shop, and prices (real income math)
With today's real income in `run.js` / `progress.js`, a normal player earns roughly **~1,550 XP / ~925 coins in Hour 1**, then **~700–850 XP and ~950–1,200 coins per hour** across Hours 2–5 (mixing Expedition chapters, Story first-clears, and Challenge runs + first-clear Seals). Under the current thresholds (1,800 XP for Mythic!), almost the entire game dumps in the first 65 minutes.

**New XP ladder (`RANKS`) and Shop stagger:**

| Rank | XP | Unlocks | Shop additions |
|---:|---:|---|---|
| 1–2 | 0 / 100 | Rhea (+ Daybreak in intro), then Oren | — |
| 3 | 200 | Tali, Harbour opens | **Facet**, **Reed** |
| 4 | 600 | **Cores** (3 starter sets gifted) | 9 Core sets |
| 5 | 1,100 | **Ilvara** joins (no weapon) | **Worldender**, **Prism Halo** |
| 6 | 1,700 | **Enhancement 1** | Enh 1 for all heroes |
| 7 | 2,300 | **Nyra** joins (no weapon) | **Tidepiercer** |
| 8 | 3,000 | **Enhancement 2** | Enh 2 for all heroes |
| 9 | 3,700 | **Lumi** joins (no weapon) | **Wraith Lantern** |
| 10 | 4,500 | **Mythic weapons** | Mythic upgrades for owned weapons |
| 11 | 5,800 | **Enhancement 3** *(~6.5 h)* | Enh 3 for all heroes |

**New Shop prices (`COST`):**
- **Legendary weapon:** **400 coins** (was 250; uniform across all 6 buyable weapons to reinforce equal endgame value; 2,400 total)
- **Core set:** **250 coins** (was 150; 9 to buy = 2,250 total)
- **Enhancements 1 / 2 / 3:** **250 / 500 / 850 coins** (was 150 / 300 / 500; 9,600 total)
- **Mythic upgrade:** **1,500 coins** (was 1,000; 7 to buy = 10,500 total)
- **Full shop:** **24,750 coins** (~22–26 hours to 100% clear).

**5-hour pacing table (calculated from exact `run.js` / `progress.js` income):**
*(Assumes realistic human play with menus, card reading, and occasional retries: Story first-clear 100c/100 XP; Exp Ch 1 = 136c / ~402 XP incl. new cards; Ch 2–6 = 290/348/406/464/522c & ~525–645 XP; Challenge = 20–90c + 100/200c Seals & 25 XP/win.)*

| Time | Activity completed | Total XP | Total Coins | New arrival (1 every ~20–30 min) | Coins left |
|---|---|---:|---:|---|---:|
| 0:12 | Intro + Story 1–2 | 200 | 200 | Harbour opens; **Facet & Reed** enter Shop | 200 |
| 0:25 | Expedition Ch 1 | 602 | 336 | **Cores** unlock (3 starter sets equipped) | 336 |
| 0:30 | Story 3 (`foundry`) | 702 | 436 | Buy **Reed** or **Facet** (400c) | 36 |
| 0:55 | Story 4–5 + ½ Exp Ch 2 | 1,220 | 780 | **Ilvara** joins; **Worldender & Prism Halo** in Shop | 380 |
| 1:05 | Finish Exp Ch 2 | 1,546 | 926 | Buy **Facet** or **Worldender** (400c) | 126 |
| 1:25 | 4 Challenges (0–10 pts, 2 Seals) | 1,646 | 1,246 | Buy **Worldender** (400c) | 46 |
| 1:35 | Early Exp Ch 3 | 1,800 | 1,360 | **Enhancement 1** unlocks in Shop | 160 |
| 1:50 | Finish Exp Ch 3 | 2,250 | 1,594 | Buy **Enhancement 1** on DPS (250c) | 144 |
| 2:05 | 3 Challenges (remaining 10-pt Seals) | 2,325 | 1,924 | **Nyra** joins; **Tidepiercer** in Shop → buy it (400c) | 74 |
| 2:35 | Expedition Ch 4 | 2,934 | 2,380 | Buy **Enhancement 1** + **Core set** (500c) | 30 |
| 2:55 | 4 Challenges (15–20 pts, 1 Seal) | 3,034 | 2,800 | **Enhancement 2** unlocks in Shop | 450 |
| 3:15 | ½ Expedition Ch 5 | 3,320 | 3,030 | Buy **Enhancement 2** on DPS (500c) | 180 |
| 3:35 | Finish Exp Ch 5 | 3,608 | 3,264 | Buy **Prism Halo** (400c) | 14 |
| 3:55 | 4 Challenges (20-pt Seals) | 3,708 | 3,944 | **Lumi** joins; **Wraith Lantern** in Shop → buy it (400c) | 294 |
| 4:25 | Exp Ch 4/5 replay (deck hunting) | 4,257 | 4,408 | Buy **Enhancement 2** + **Core set** (750c) | 8 |
| 4:50 | 4 Challenges (last 20-pt Seal + 25 pts) | 4,357 | 4,948 | Saving for Mythic (548c banked) | 548 |
| 5:05 | Early Expedition Ch 6 | 4,550 | 5,150 | **Mythic weapons** unlock (first 1,500c buy at ~5:40) | 750 |

### 3. Existing saves keep what they own — traps to avoid
1. **`gunOf(id)` silently equips unowned signature weapons (`skills.js:4`):** Currently `save.guns[id] || HEROES[id].sig`. A new hero without their weapon would equip an unowned gun for free in `planTeam()`. **Fix:** In plan mode, check `mayGun(save.guns[id])`, then `mayGun(HEROES[id].sig)` (preserving existing players' loadouts), else fall back to `PISTOL`.
2. **XP rank mismatch on migrated saves (`progress.js`, `collection.js`):** A player currently at 1,300 XP already owns Ilvara, Nyra, Cores, and Enhancement 1, which sit at 600–2,300 XP on the new ladder. Without migration, `rankBar` and `wayPage` will show Nyra as "Locked", `earn()` will fire duplicate "Nyra joins you!" popups, and Enhancement 1 will re-lock in the Shop. **Fix:** On save migration (`v:1 → v:2`), bump `P.xp` once to the new threshold of the player's highest already-unlocked milestone (e.g. `>= 2300` if they own Nyra, `>= 4500` if they own any Mythic). Zero lost gear, zero re-locks, zero duplicate popups.
3. **`joinPlan()` and `starter()` still grant signature weapons (`progress.js:18, 21`):** Remove auto-adding `HEROES[id].sig` in `joinPlan()`. Make `starter()` ("Skip tutorial") grant only `P.guns = ['day']` (matching a real tutorial clear), never touching existing `P.guns` on old saves.
4. **Shop "free weapon" note becomes false (`pages.js:43`):** Remove the `free` line (`"${HEROES[free[2]].name} brings it at ... XP"`), since heroes no longer bring weapons.
5. **Challenge `nomark` empty state (`challenge.js:69`, `pages.js:111`):** If a new player enters Challenge with Daybreak + two Pistols, `hurdleMarks(team)` returns `[]` and the `Immune to a mark` readout renders no buttons. Guard `!kinds.length` with `"Your weapons apply no Wound, Haunt, or Crystal marks."`
6. **Saves paused mid-tutorial (`P.step` 1–4):** Keep any weapon already in `P.guns`, and ensure the simplified `school.js` steps (`heal` / `all`) never block on missing Reed.
