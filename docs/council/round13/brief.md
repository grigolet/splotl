# Council brief, round 13: the combat system

You are one of three members (Claude, GPT Astra, Gemini Neon). A proposal passes when two of three agree. You design rules and texts, you do NOT write game code.

## The game
Splotl: a 2D side-view shooter in the browser, phone landscape first. Boss fights of 60 s (score = damage), a stage, 1v1 and 3v3 versus. Team of three heroes, one on the field, two waiting; swap at will (0.8 s lock). Each hero carries one weapon (any hero can carry any weapon). No paying, no random loot, no dailies. The player loves theorycrafting in Metal Slug Awakening (MSA): reading long precise descriptions, working out how effects multiply together, changing one part and seeing the number move.
Read: `prototype/data.js` (ALL current weapons, heroes, skills, talents, marks, cores with numbers), `prototype/marks.js`, `prototype/skills.js`, `prototype/weapons.js` (function `damage`), and in `DESIGN.md` the parts on marks, starters and Versus.

## What the player asks for now (their words, shortened)
1. "Design skills and ultimates so that they have some kind of **effect over time**." A bottom bar shows little squares with icons for every active effect from talents, cores, hero skills and ultimates, the frame showing the time left; first in, first out; stacks as a number.
2. **Marks**: "could be a good alternative to debuffs. Make marks **characteristics of classes of weapons**, meaning also the DPS can apply some. Improve the design of marks and their buffs. The Burst could be a mark of itself, so that this mechanic applies to **some weapon classes only**."
3. "Redesign the skills, ultimates and character talent effects to be written more similarly to what MSA does: **more detailed, longer descriptions** for each part. My idea is to read through and try my best to figure out how all the effects can stack together when combining them in a battle."
4. "I played a few games with only supports and the damage was pretty similar to playing in rotation with a DPS. Review the support skills and talents so that they **better enhance the DPS**." Measured by our bot, 60 s, damage on the bell / the crab: starters (Rhea+Oren+Tali) 22,700 / 13,500; three supports (Nyra+Lumi+Oren) 27,000 / 18,500; advanced team (Ilvara+Nyra+Lumi) 25,900 / 21,200; Rhea+Nyra+Lumi 28,300 / 23,300.
5. **Attributes**: base ATK, HP, DEF; secondary Defense penetration, Critical rate, Critical damage, Close range and Long range damage, Rate of fire; perhaps Ground and Airborne damage. "Design a solid and thoughtful system around this, with the consequence of having to redesign also the weapons, skills and ultimates around the character, having them boost or profit from some of those. One fun thing would be **balancing the attributes to maximise the damage**." Cores (the four in data.js) will be reviewed later: keep them, only express them in the new system.
6. **Ultimate swap**: a small button next to a waiting hero's portrait, lit when their ultimate is ready. It brings them in and fires the ultimate at once, "minimizing the time a support stays on the field and focusing on the DPS". So supports must be worth a VERY short visit (1 to 3 s) and their effects must keep running after they leave.
7. **Dash is being removed** as a button. Everything that depends on it needs a replacement: core Close Call, Lumi's talent Sweet Escape. Dodging is now running, jumping, double jump and crouching. (Later, not now: one free slot for a bonus skill such as shield, heal, dash.)
8. Boss health is shown as **10 layers** on one bar (x10 to x0), so each shot, skill and ultimate visibly takes a piece.

## Limits
- Six heroes (Rhea, Oren, Tali, Ilvara, Nyra, Lumi) and seven weapons (Worldender, Daybreak: DPS; Tidepiercer, Wraith Lantern, Prism Halo, Facet, Reed: support) stay, with their looks and the core image of each skill and ultimate (golden sword, sun, moon, sleep, rose window, sanctuary, crystal, talismans...). What they DO may change. Drawn weapon art cannot change; the starters must stay understandable for a beginner.
- Rules must be simple to run on a server at 60 steps per second, for up to six players. No positional puzzles that need new art. At most 5 kinds of marks in total, each needs one clear icon (present: Wound, Haunt, Crystal).
- Readable on a phone: at most about 8 squares in the bar at a time.
- Fair in Versus: say which effects are capped or changed there.
- Damage formula: few buckets. Same bucket adds up, different buckets multiply. The player must be able to compute a hit by hand from the texts. Say clearly in which bucket every effect falls, with a tag word in the text (for example "ATK", "Damage", "Crit", "Vulnerable").
- Attributes must allow REAL choices: diminishing returns come from the buckets, not from hidden formulas. Say how the player changes attributes now, without loot or paying (suggestion to judge: each hero has a fixed number of tuning points to spread, freely reset, all unlocked from the start; no power growth).
- A DPS on the field about 65 to 75 % of the time, supports in short visits. Target ratios of 60 s damage: good DPS + 2 supports = 100; three supports 50 to 60; DPS alone 40 to 50; two DPS + support 75 to 90. No team below 70 among sensible 1+2 teams.

## What to deliver (write it to the file named in your task, nothing else in the repository)
A. **Formula and attributes**: list of attributes with base values per hero and weapon, formula with buckets, caps, one worked example of a hit. Decide on Ground/Airborne and Close/Long (distances in world units; the screen is about 1,800 wide) or reject them with a reason. DEF for heroes and bosses. The way to spread points, and why there is not one single best spread (show with numbers for two different builds).
B. **Weapon classes and marks**: classes, which class applies which mark, how marks stack, last and are used up, what Burst becomes, and which weapons can do it.
C. **All six heroes**: role, passive talents (2 or 3), skill, ultimate, bonus with their own weapon. For each effect: trigger, value, bucket, duration, stacks, who gets it, does it go on after a swap, internal cooldown.
D. **All seven weapons**: damage as % of ATK, rate, special behaviour, their mark, one passive.
E. **The texts themselves** for C and D in MSA style: complete, exact, several sentences or numbered clauses per effect, tag words in [brackets]. English a non-native reads easily. Also a one-line simple version of each for beginners.
F. **The effect bar**: every effect that shows a square, in a table: id, icon idea, duration, stacks, whose.
G. **Your estimate** of the damage of the four team types above over 60 s, with a small calculation (a script is fine in /tmp), so we know the target ratios are reachable.
H. Versus changes. I. The three riskiest points of your own design.

Be concrete: numbers everywhere. Aim for 1,500 to 3,500 words plus texts. Prefer few, strong, interlocking ideas over many small ones. A clear loop is worth more than completeness: supports prepare a window of 6 to 10 s, the DPS uses it.
