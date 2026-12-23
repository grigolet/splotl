# Council, round 14: brief

You are one of three advisers (Claude, GPT Astra, Gemini Neon) for **Splotl**, a 2D phone game in landscape: fights of 60 to 150 seconds, a team of three heroes you swap between, auto aim, marks and Bursts. Reference: Metal Slug Awakening. No paying, no gacha, no dailies, ever.
Read first: `DESIGN.md` (round 13 section), `docs/council/round13/decision.md`, `prototype/data.js` (all numbers), `prototype/combat.js` (formula), `prototype/stage.js` (stage table), `prototype/mobs.js` (enemies). Change no file except your answer.

Damage = Power x ATK x DMG x Range x Crit x DEF x Vulnerable x Spot. Same bracket adds, brackets multiply. 20 free tuning points per hero. Today ONE core per team, four of them (Echo, Overload, Big Shot, Close Call).

What the user wants now (short quotes):
- "I like to learn the boss attacks by trying"; no texts in the game that advise what to use. Texts give quantities ("team Fire Rate +30%"), distances in metres.
- **Cores**: "a set of elements that can be equipped that provide different secondary attributes based on how many items are equipped. Each core type has a 2 and 4 piece effect, 6 slots per character. 4 pieces activate both. I would like the thought of the council and if there are alternative solutions to make the mechanics of DMG more intriguing and complicated." How to earn cores is open: "by farming stages or some currency exchange within the game. I'd be interested in hearing a few proposals before continuing."
- **Onboarding**: "an introductory animation, then a supportive session to learn how to play, shoot, use skills and ultis. Start as simple as possible, maybe with a pistol dealing little damage, then a stage where weapons appear, the skill and the ulti are learned and the game suggests how to use them. At the end one of the bosses. Also explain the marks. The initial character meets 2 characters along the stage and the rotation is explained."
- **Stages**: common medieval-royal theme (as now: harbour town, bells, moons, banners). "After the onboarding, new mobs, new elites and 3 or 4 more stages. A boss after 4 stages, and a hard stage with strong/many elites after 2 normal stages."

Technical limits: one coder-artist (Claude) builds this in a day; enemies are drawn as 4 to 8 cut-out parts on one generated sheet and animated by code; backgrounds are 4 painted layers; budget for pictures, voices and music about $20. Existing servants: Skid (slides), Piper (shoots at head height), Chime (column from above), Door (shield, shoves), elite Precentor. Bosses that exist: The Ninth Bell (easiest, stage 1 today), The Monolith (fast), Sir Pinchalot, Baron Gulp.

## Answer these, numbered, at most 1,600 words, concrete numbers, no filler
1. **Cores.** Is 6 slots with 2/4-piece sets the right choice here? Propose 6 to 8 sets with exact 2- and 4-piece effects that use our attributes and marks (and that make 4+2 against 2+2+2 a real choice for damage heroes AND supports). Should each piece also carry its own attribute (main/secondary)? What replaces the 20 tuning points, or do both stay? What happens to the four old cores? Expected total damage gain. How is the complexity kept readable on a phone?
2. **Alternatives** to sets that make damage more intriguing (two or three, with an honest verdict each).
3. **Earning cores.** Three different proposals without gacha, paying, dailies or luck-frustration; for each: the loop, how long until one full 4-piece set, what can go wrong. Your ranking.
4. **Onboarding.** A beat-by-beat script, 4 to 6 minutes: intro scene (what is seen, 15 to 25 s), who the first hero is, the pistol, each lesson (one at a time, learned by doing), where the two others join, how rotation and marks are shown, which boss at the end and how it is softened. Lines to be spoken or shown (short). How to skip.
5. **Chapter 1**: stages 1 to 4 and the boss stage. For each: name, place, light, one own idea of play, arenas and waves, length. Stage 3 is the hard one with elites. Four to five new servants and two or three new elites: silhouette, one attack each, its warning, how it is beaten, what it forces the player to do differently. Which boss ends the chapter.
6. The biggest risk in this plan and what you would leave out first.
