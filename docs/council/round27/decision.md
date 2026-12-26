# Round 27, what is built

Astra and Neon agree on nearly everything (astra.md, neon.md). Where they differ the choice is noted.

1. **Freeze**: stun longer than 1 s asked for a picture that is not there. Fixed; an error in one picture can no longer stop the loop, and the game reports it to our own server (oops log). `checks/monkey.py` plays at random and fails on any error.
2. **No controls**: cause not proven. The buttons no longer depend on a second small canvas, a finger always brings them back, Options has Controls: Auto / Touch / Keys.
3. **Retry**: the same stage, from the page after a loss. "Back to stage N" is gone from there. Going back on purpose stays on the page of the expedition, asked twice (Neon; Astra would remove it).
4. **Time up**: the moment the clock is at 0 nothing counts any more; the page says how many were left.
5. **Expedition moves on**: normal and hard stages have two arenas, one per wave (hard: the last two waves in the second), a run between them, the clock stands still on the way. Boss stages stay one arena.
6. **Pages**: a harbour with places instead of boxes, a chapter map with a winding way, a challenge page with round penalties and diamond pacts and one line that explains what was tapped.
7. **Motion**: pages 110 ms out, 180 ms in; cards are dealt, the chosen one is lifted, the others fall, its signs light up, 360 ms in all; coins and XP roll up; stars pop one after the other. Nothing of it with reduced motion.
8. **Help**: a round ? in every header, a full explanation in plain English with numbers, never advice. New things say what they are and where they are.
9. **Stars** are explained on the story page and ticked on the page after a stage.
10. **Opening shot** before the lesson: the quay, Rhea arrives, her name. A tap skips it.
Not done: three arenas in 60 s, tips on how to play, waiting for new paintings.
