# Council, round 27: the player's remarks after playing the proposal

Game: Splotl, 2D side-view shooter (plain JS, Canvas 2D for the fight, DOM for menus; phone landscape first, also PC). Read `docs/proposal.md`, the last section of `DESIGN.md`, `prototype/pages.js` (menus), `prototype/stage.js` (scenes that run on), `prototype/challenge.js`, `prototype/run.js`. Pictures the player sent are in this folder (p1..p5). Current menus: `docs/proposal-harbour.png`.

## The player's remarks (their words, shortened)
1. Failing at Expedition stage 9 sends you back to stage 7. Every completed stage should be the checkpoint: retry the same stage. (p1. Note it also says "Time is up, 0 left, All beaten".)
2. Brother's phone: no controls were shown (p2).
3. The structure is there, but all the little transitions and animations between and inside screens are missing. Example: choosing a card.
4. It is hard to know what is going on when receiving stuff, or how a mode works. More little help signs on modes; tapped, they open a small helper screen. Clear, simple English, "but not concise" (= take the room needed to explain fully).
5. (skill for sprites: not for you)
6. Stage maps should be less static: in the wave mode (Expedition, "equivalent of Endless Trial"), after the first wave one should be able to run on to the following scene.
7. Story must say how 1, 2 or 3 stars are obtained.
8. Introduction: before the instructions a short transition that introduces the scene and the character.
9. Menus should be more creative and less based on squares: e.g. a map with figures for the different parts. Same for Expedition and Challenge, with the description of the mode in it.
10. Brother: the picture froze a couple of times (p3, p4).
11. PC: visual bugs, see the picture strip left in p5.
12. Challenge: penalties and pacts need better explanation and better representation; more compact and creative, not squares.

Standing wishes: no advice texts about how to play well (the player discovers alone), descriptions with numbers, no coloured borders around boxes, own icons (80 in `art-source/ui`), no bells, no gacha / dailies. We have generated painted backgrounds (places), hero portraits, boss pictures; roughly $11 for new generated pictures, only if the player gives the key again: design so that everything works with what is there, and a painted picture can be dropped in later.

## What to deliver
At most 900 words, plain English, to your own file. No code changes, no other files. For every remark (except 5): what you would do concretely (layout, timing in ms, wording where wording matters), and one line on risk. Then:
- your three most important items, and anything you would NOT do;
- for 6: exactly how an Expedition stage of 60 s should move through scenes (how many, length of the run between, what happens with clock, camera gates, bosses, hard stages);
- for 9 and 12: describe one concrete screen composition for harbour, expedition and challenge each, at 844x390, that is not a grid of boxes, and still readable and tappable (44 px);
- anything else the pictures show that is wrong.
