# Round 16, second look: what was built from your advice

Read `docs/council/round16/astra.md` and `neon.md` (your own proposals), then look at the pictures and the code. The user asked for "more frenetic and chaotic" weapons and "breathing but ready to fight" stances, and for this review.

- `after-weapons.jpg`: every weapon, four moments 5 steps (42 ms) apart. Rows: Daybreak, Facet, Reed, Worldender, Tidepiercer, Wraith Lantern, Prism Halo.
- `after-stances.jpg`: the six heroes standing, firing, and in the ultimate.
- `after-lastblow.jpg`: last blow on an elite (first 8) and on a boss (next 12), as the player sees it.
- `after-sixty.jpg`: menu and fight of the 60-second mode with the crosshair for manual aim.
- Code: `prototype/punch.js` (flames, sparks, camera kick, last blow), `STANCE`, `stand`, `RECOIL` in `prototype/cutout.js`, `prototype/gunfx.js`, `prototype/shots.js`, `lastBlow` in `prototype/game.js`, `prototype/rush.js` (60 seconds), `CORE`, `CORES` in `prototype/data.js`.

Bots (which aim perfectly and never hesitate) need 20 to 35 s for normal 60-second stages, 40 to 50 s for hard ones, 33 to 39 s for bosses. One damage core set adds 13 to 33%.

Do not change any file except your own answer. At most 60 lines. Rank by what the player will notice most:
1. The five most valuable changes still to make to weapons, hits and stances: file, function, exact numbers. Say what is wrong in the picture.
2. Anything that hurts readability or could make a phone stutter (name the lines).
3. Bugs in the new code (rules or drawing), with the case in which they show.
4. What is good and must stay.
