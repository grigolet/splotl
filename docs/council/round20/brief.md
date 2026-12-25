# Council, round 20: the full plan for coins, XP, modes, cards and weapon tiers

You are one of three advisers (Claude, GPT Astra, Gemini Neon) for **Splotl**, a free 2D shooter for phone and PC browser (team of three, 60-second stages, bosses). The player who owns it read your last advice, agreed with much of it and wrote back. Planning only, nothing gets built from this without their yes.

## Read
In `docs/council/round20/`: `thoughts.md` (every word, twice), `msa-modes.md`, `msa-guide.md` (Part 3 and 4 fully, skim 1 and 2). Then `docs/council/round19/feedback.md`, `DESIGN.md` from "Round 13" on, and from the code what exists now: `prototype/data.js` (heroes, weapons, cores), `prototype/stage.js`, `prototype/combat.js`, `prototype/rush.js`. Numbers you give must fit the real ones there.
Change NO file except your own answer. Start no browser, server or simulation. Write arithmetic out; a short script in /tmp is fine.

## Decided by the player: do not argue against it, make it work
- Coins AND XP. Coins buy things. XP opens heroes and the right to buy. One mode gives more XP than coins.
- Start with ONE hero, the second after about 10 minutes of play, the third after about 20. Then a harbour map with the modes.
- Two single-player modes first: (A) a multi-scene timed trial where you add affixes and their points are the difficulty, more points = more coins; (B) a long run of 60-second stages, with a card after each one, cards have an own effect and belong to two families, 3/5/7 of a family switch on more.
- Two qualities of each weapon: a cheaper one with the best DMG per coin and a much dearer one with more DMG for the hardest stages. Also hero enhancements for coins.
- Versus: everything open to all, and enhancements switched off.
If you see a real danger in one of these, say it in one or two sentences TOGETHER with the smallest rule that removes it.

## Fixed
Free, open source, no paying, no gacha, no dailies, nothing you can miss, no timers that call you back. Heroes are never bought. No materials beyond coins and XP. One player and an AI build it: every new picture, boss or place costs work; rules, numbers and cards are cheap. The player discovers alone: no advice texts; descriptions say exactly what happens, with numbers and metres. The player loves working out the best combination and hates not being able to understand what has which value. No online ranking exists yet (a small own server does).
Copy no names, texts or characters of Metal Slug. Our world: a silent harbour city, bells, a Precentor, servants of a silent choir; quay, causeway, foundry, ramparts. Use its own names.

## Your answer: plain simple English, for a player who is no designer. Tables with real numbers. Take positions.
Everybody answers 1 to 4 briefly (at most 700 words together), then goes deep on their own part (at most 1800 words).
1. What in the new ideas is strong, what is the biggest risk, and the smallest rule against it.
2. What happens when somebody has bought everything? The player asks this themselves.
3. How does XP avoid being a second coin that nobody needs? What exactly gives it, what exactly needs it?
4. Two questions only the player can answer, each with your recommendation.

**Deep part**
- **Claude: the run with cards (B).** Name, length (20 stages of 60 s is 25+ minutes: is it one sitting on a phone? saving, breaks), hard stages, boss, how you pick. The two card families with names and what their 3/5/7 do. A first set of 40 to 48 cards as a table: name, exact effect with number, family 1, family 2. Built on what exists in the code (marks, Bursts, ammunition, swap, dash, skills, ultimates, stun). Which cards could break the game, and the caps. Six named builds that should work and feel different. Chapters and how difficulty rises.
- **Astra: the whole economy.** XP levels, coins, prices, the two weapon qualities (exact DMG difference, exact price), hero enhancements (what, how many, cap), first 30 minutes minute by minute, income per minute of each mode at each difficulty, a simulated timeline (hour 1, 3, 6, 10, 20) for a casual and a hard-working player. Prove that no mode is the only sensible one, that grinding an easy stage does not beat playing a harder one, and that enemy strength and bought strength fit together. Cover how the save must look so that it can grow.
- **Neon: the trial with affixes (A), the harbour map, and names.** Name, scenes, time, how the points work, a table of 24 to 30 affixes in two kinds (harder / changes how you play) with exact effect, steps and points, including a stepped HP slider. Which pairs are fun together, which break it (free points!) and the rule against that. Coins and records per points without weekly pressure. The harbour map: places, what opens when, what stands there on day one and what is visibly still closed. Names of all modes, the coin, the two weapon qualities, the hero enhancements. How all parts feed each other: one simple loop drawn as text.

Write to `docs/council/round20/<your name in small letters>.md`. Your last message: five lines at most.
