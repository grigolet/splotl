# Round 31: Claude's opinion (written before reading Astra and Neon)

## What I measured: can a simulated player set the difficulty?
Yes: about 200 fights a minute on this computer. Six chosen builds (Burst, Ammo, Wound, Haunt, Crystal, Healing), each with cores and its own weapons.

| Stage | Threat | Fights won |
|---|---|---|
| 6-19 | 0 | 18 of 18 |
| 6-19 | 1 / 2 / 3 / 4 / 5 | 22, 18, 13, 4, 2 of 24 |
| 6-19 | 6 and 12 | 0 of 18 each |
| 6-20 boss | 0 | 8 of 18 |
| 6-20 boss | 0, with 15% / 30% more HP | 5, 1 of 18 |
| 2-19, 3-19, 4-19, 5-19 | 0 | 12 of 12 each |

- Without threat the expedition is far too easy until 6-19. The 5% point there is about threat 5.
- The step from "always" to "never" is narrow. A 60 s clock is a wall: nobody dies, the time runs out. So the numbers must be exact, and health alone is a poor knob.
- **The bot is much weaker than the player.** The player's case (3-10, threat 6, Rhea with Daybreak and two pistols, no cores): bot 0 of 15. It needs 2.5 times the damage for 5 of 15, 3 times for 12 of 15. Cards and equipment of the player are unknown, so this is an upper estimate. A stage tuned to 5% for this bot would still be easy for the player.
- Therefore: first a better bot (keeps the DPS in front, supports come in for the skill, ultimates into full marks), then compare it with recorded runs of the player, then calibrate.

## Opinions
1. **Characters.** The drawings are good, the people are not there yet. Five of six stories say the same: loss, then duty. Nobody wants something selfish, nobody is wrong, nobody dislikes anybody. Adults like competent people with a flaw. Each hero needs: one want, one flaw, one habit visible in the movement, one opinion about another hero. Cheap carriers: idle gestures, a different way to run, reload and land, a line when A swaps in for B.
2. **Action.** Not more particles, more consequences: enemies that are thrown, break in parts, fall off platforms, hit each other. Many weak enemies next to few strong ones. Warnings keep one reserved colour.
3. **Kits.** Today a skill is "damage + a passive for some seconds". A deep kit has a resource that the player builds, a choice how to spend it, and an object in the world that reacts to others. Summons give all three.
4. **DPS and weapon.** Bind to a class (precision, blast, rapid, close), not to one weapon: the talent of the hero reads a property of the class. Own weapon: a twist, not more than 10% better.
5. **Weapons.** Each gets a talent with a condition and a result. DPS weapons speak about "the carrier", support weapons about "the team": say so in the first word, with a sign and a colour of its own.
6. **Story as school.** Agree. Short rooms, one idea each, playable in 1 to 2 minutes, with a hard version. A lesson must be a trick, not a text. It should open features, but XP must stay a second way.
7. **Expedition.** One fixed difficulty: agree. Threat hides whether one got better. Keep it as a choice after a chapter is finished, with its own rewards. 5% should be the chance of one try at the last boss, not of the whole chapter: 20 stages at 90% each are already 12%.
8. **Challenge.** Leave the clock and the four fights. Add pacts that change behaviour, not numbers.
9. **Maps.** The six places exist; each uses the same four floors. Floors per place, and three times of day per place through light, are the cheap part.
10. **Sound.** Agree on all. Voice only for Challenge; the stage end is a cut: last hit, silence for a moment, guitar chord.
11. **Focus.** Agree: Challenge and Expedition. Versus stays as it is. Depth before new places.
12. **Order.** Bot and difficulty first, because every later hero and weapon needs it for balance. Then one hero in full depth as a test. Then weapons.
