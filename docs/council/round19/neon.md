# Gemini Neon — Round 19 Feedback

## 1. What is right (make these rules)

1. **Buy objects, earn people.** Weapons, cores, and skins belong in a shop; heroes join through play so they feel like a crew, not shelf goods.
2. **Teach before you unlock.** Hiding cores until Chapter 1 ends keeps the opening readable instead of dumping 7 weapons and 12 core sets on minute one.
3. **Reward effort, not attendance.** Pushing harder in one session speeds progress; skipping two weeks costs nothing.
4. **Grow sideways, never upward.** New gear adds new combos, never raw numbers that retire Rhea or Daybreak.

## 2. What will go wrong (after 3 weeks)

- **Buying base ATK/DEF/HP with stage caps.** *Contradiction:* you hated Metal Slug Awakening's "total firepower" scaling, yet bought base stats are the same trap and break Splotl's rule that heroes share identical bodies. *After 3 weeks:* every hard stage feels like a tax—beat stage 3, buy the new ATK cap to survive stage 4, while stages 1–2 become mindless one-shot chores. There is no build puzzle, just maxing ATK.
- **Stages growing faster than items.** *Contradiction:* if enemy numbers outpace gear, skill stops beating equipment. *After 3 weeks:* you hit a timer wall dodging cannot solve, forcing extra upgrade materials—recreating MSA's material mess.
- **"Wait one day or play other modes."** *Contradiction:* waiting a day to pass a wall *is* a daily timer under a softer name. *After 3 weeks:* players log in for two minutes to collect relief and quit.
- **An oversized coin shop.** *After 3 weeks:* with 7 weapons and 12 core sets today, low prices empty the shop in two nights, while high prices make beginners grind Stage 1 twenty times for a second gun.

## 3. Your open questions

### (a) Fair PvP when players own different things
1. **Separate PvP locker** (*Guild Wars 2*): every hero and weapon is open and equal inside PvP.
2. **Sideways balance** (*Splatoon 3*): you bring your own unlocks, but starter gear matches late gear in strength.
3. **Stat ceiling** (*Brawl Stars* Challenges): you bring your unlocks, and the mode lifts all stats to one cap.
4. **Shared draft** (*Clash Royale* Draft): both sides pick from the same pool at match start, ignoring collections.

**Best fit:** **#1 (Separate PvP locker), no cores.** Small friend lobbies cannot matchmake by gear, and tuning stat tiers wastes months. Trying locked heroes in Versus also makes players want to earn them in PvE.

### (b) Unlocking heroes without paying or luck
1. **Stage milestones** (*Super Smash Bros. Ultimate*): clear a hero's chapter to recruit them.
2. **Skill deeds** (*Risk of Rain 2*): complete a battle feat (like a no-fall clear or 20 Double Bursts).
3. **Hero contracts** (*Valorant*): pick one locked hero; any match fills their XP bar until they join.
4. **Mastery tickets** (*Splatoon 3* Sheldon Licenses): mastering current gear earns tickets to recruit whoever you choose.

**Best fit:** **#3 (Hero contracts).** Meet Nyra, Ilvara, and Lumi in Chapter 1, then pick one active contract. Every mode fills it; harder runs fill it faster.

### (c) Rewarding hard grinding without dailies or dead stages
Pay more for **harder rules, not only newer chapters**: Hard/Brutal modes, 3-star bonuses, and raising the Enemy DEF slider you just built. Add weapon mastery milestones paying bonus Coins on *any* stage, keeping early stages useful.

### (d) What replaces "one day of waiting"
**Changing tools or modes.** When stuck, buy a core set countering the boss's resistances or run 60-second fights to finish a Hero Contract—never wait until tomorrow.

## 4. My version: one currency, flat power

- **Currency:** **1** (**Coins**), plus **Hero XP** (feeds your active Hero Contract; never spent). Zero crafting materials.
- **Earned for:** any stage, 60-second fight, or boss. Big one-time **first-clear** and **3-star** payouts; steady **repeat** payouts scaled by difficulty.
- **Bought:** 4 extra weapons (**300 Coins**; Worldender **500** after Chapter 1), then 12 complete core sets (**200** each, shop opens after Chapter 1). Later: skins.
- **Never for sale:** heroes, base ATK/DEF/HP upgrades, or PvP power.

|Chapter 1 activity|Time|First clear|3-star|Repeat|
|---|---|---|---|---|
|Stages 1–2 (Quay, Causeway)|~2 min|100|+50|35|
|Stage 3 (Iron Court, hard)|~3 min|160|+80|60|
|Stage 4 (Ramparts)|~2.5 min|130|+65|45|
|Stage 5 (Monolith boss)|~2 min|200|+100|70|
|60-second stage (Ch. 1)|1 min|70|+35|25|

One Chapter 1 clear (~12 min) pays **690 Coins** (**1,035** with stars): your first weapon arrives mid-chapter, plus another weapon or two core sets once cores open. Grinding a 300-Coin weapon takes ~5 runs of Stage 3 (**15 min**) vs ~9 runs of Stage 1 (**18 min**)—harder play pays faster.

## 5. Foundations to build first (in order)

1. **One ownership save (`owned`, `coins`, `heroXP`, `records`)** read through one helper everywhere.
2. **One payout function** taking mode, stage, difficulty, and stars so mastery or seasons plug into one place.
3. **One shop table (`id, kind, cost, req`)** for weapons and cores now, and skins later.
4. **Active Hero Contract** (one chosen hero earning XP across all modes).
5. **Mode ruleset flags (`allUnlocked`, `allowCores`, `ranked`)** so Versus or Ranked never touch combat math.

## 6. One idea nobody has mentioned: Fresh Hands Bonus

Any hero or weapon that sat out your **last two runs** earns **+25% Coins and Hero XP** on return (up to +50% for a fresh setup). No calendar or daily timer—just your play history. It keeps old stages lively, encourages experimenting across all 6 heroes and 7 weapons, and takes ~20 lines of code.

## 7. Two questions only you can answer

1. **Should raw stats ever grow through upgrades, or stay flat like Splatoon 3?**
   *Recommendation:* **Stay flat.** Raise challenge via patterns, resistances, and handicaps, not stat taxes.
2. **How many hours to unlock everything built today (3 heroes, 4 weapons, 12 core sets)?**
   *Recommendation:* **4 to 6 hours**—fast enough to enjoy mixing builds in a weekend, slow enough that every unlock feels earned.
