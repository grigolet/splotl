# Council, round 16: more frenzy, ready stances, sixty-second stages, simple cores

You are one of three advisers (Claude, GPT Astra, Gemini Neon) for **Splotl**, a 2D phone game in landscape drawn on Canvas 2D: a team of three heroes you swap between, auto aim, marks and Bursts. Reference: Metal Slug Awakening (MSA). No paying, no gacha, no dailies, no luck in rewards. The player discovers alone: texts state quantities, never advice.
Look at the pictures first: `docs/council/round16/now.png` (rows: Rhea, Oren, Tali, Ilvara, Nyra, Lumi; columns: standing, firing, just after the ultimate), `docs/weapon-effects.png`, `docs/moves.png`, `docs/intros.png`.
Then read: `prototype/cutout.js` (`pose()` and what follows: how the cut-out body stands, runs, holds the gun), `prototype/gunfx.js`, `prototype/beamfx.js`, `prototype/shots.js` (muzzle, bullets, hits), `prototype/data.js` (weapons, heroes), `prototype/stage.js` (LEVELS, arenas, servants), `prototype/game.js` (countdown, end of a fight), `docs/council/round15/decision.md`.
Change NO file except your own answer. Start no browser, no server and no long simulation.

## What the player asks for (their words, shortened)
1. "Further improve the animations and the effects of the weapons, bullets, fires to be more **frenetic and chaotic**. Improve the character poses when standing still with the weapon, making them breathe but also look like they are **ready to fight, in an attack position**. Use the council for a round of review."
2. "A longer animation when bosses or elites are destroyed, **freezing the time**, with a few seconds pause before announcing challenge complete or stage clear."
3. "A mode where the stages are fixed and there are **60 seconds** to complete the stage by killing all the enemies. The boss is the ultimate stage. Multiple stages organized by chapters. In between, hard stages with more elites."
4. "I would like to start with a **simpler set of cores**: mainly 4-piece effects that are clearly for DPS or support. E.g. *Increase RoF by 20%. For each enemy hit increase DMG by 4%. Stacks up to 6 times.* Support: *When a member of the team uses a skill, reduce ultimate cooldown by 10% and increase DMG by 10%.* Or *For every 5 bullets fired, increase the PEN of any member of the team by 5%. Stacks up to 6 times.*"
5. Entrance films of the heroes (4 s video, made by an image-to-video model from one start picture): "much more **dynamic camera**: they appear from the top, or a fast camera move from the bottom; whole figure from head to toes; Rhea less patriotic and without the turn-around."

## Limits
- A phone must hold 60 pictures a second with 8 enemies on screen: Canvas 2D, no blur filters, few gradients, at most about 150 small bits alive. The picture is drawn in fat pixels (about 1.45 units) with a fixed palette.
- Enemy bullets must stay readable at all times. Chaos belongs to the player's side of the fight and to hits, not on top of enemy warnings.
- The body is a cut-out: head, torso, upper arm, forearm, thigh, shin, hair, tail; poses are numbers (hip height, lean, foot positions, squash).
- The game's rules must not depend on the drawing.

## Answer, numbered, at most 1,900 words, exact numbers, no filler
1. **Stances.** One fighting stance per hero with numbers in the terms of `pose()` (hip, lean, feet, gun height and angle, breathing amount and tempo, a small habit every few seconds). They must read as six different people at 60 pixels height. What changes while firing (recoil, back foot, shoulders)?
2. **Weapon by weapon** (Daybreak, Facet, Reed, Worldender, Tidepiercer, Wraith Lantern, Prism): what makes it look frenetic: muzzle, shot, trail, impact, casings, camera. Concrete: count, size, lifetime, colour order, what alternates or is random. Name the three changes with the most effect for the least drawing.
3. **General violence.** Hit reactions of enemies, hit-stop, screen shake, debris, ground sparks, numbers. Budget: where does it become unreadable, and what rule protects enemy bullets?
4. **The last blow.** A second-by-second script (freeze, slow motion, zoom, flash, explosions, silence, music, then the words) for (a) an elite in the middle of a stage, (b) a boss. Lengths in seconds.
5. **Chapters of 60-second stages.** Structure of the first two chapters: number of stages, which are hard, where the boss is, servants and elites per stage (Skid, Piper, Chime, Door, Censer, Vane, Herald, Mortar; elites Precentor, Marshal, Cantrix; bosses Bell, Gulp, Crab, Monolith), what a star is given for, what happens when time runs out, how the timer raises tension, how it lives beside today's longer four stages. One long scrolling level or one fixed screen? Say why.
6. **Cores.** Ten 4-piece sets, five DAMAGE and five SUPPORT, each effect one or two sentences in the player's own format with exact numbers and stack limits, plus a simple 2-piece attribute. Check them against runaway multiplication (a full team should gain 40 to 60%).
7. **Films.** For each of the six heroes one sentence of camera path and one of action, for an image-to-video model with a START and an optional END picture, whole body visible at the end, ending in a stance that can stand still. What does such a model do badly and how is it avoided?
8. What would you NOT do now?
