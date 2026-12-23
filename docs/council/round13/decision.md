# Round 13: what was decided and built

Claude, Astra and Neon voted on `round2-plan.md`. All 14 points passed; the changes both others asked for are built in. The numbers live in `prototype/data.js`, the formula in `prototype/combat.js`.

- One hit = share of ATK x [ATK] x [DMG] x [Close or Long] x [critical] x [DEF] x [Vulnerable] x [Spot]. Same bracket: added. Different brackets: multiplied.
- 20 free tuning points per hero, up to 10 on one attribute.
- Wound, Haunt and Crystal prepare the enemy and stay. Burst is a mark of its own, left only by Artillery (Worldender, Daybreak). Four stacks go off, surplus is kept.
- Support skills, ultimates and weapon passives work for the whole team and go on after a swap. A damage hero's own effects work only for them, on the field.
- Sunstroke (Rhea's skill) may set off a Burst with any weapon: written that way in the plan, Neon agreed, Astra would have limited it.

Measured with the bot (6 fights of 60 s against the Ninth Bell, core Echo, balanced tuning):

| Team | Damage | Share |
|---|---|---|
| Ilvara, Nyra, Lumi | 169,000 | 100 |
| Rhea, Nyra, Lumi | 165,000 | 98 |
| Rhea, Oren, Tali | 141,000 | 83 |
| Rhea, Nyra, Tali | 131,000 | 77 |
| Rhea, Ilvara, Nyra or Oren | 118,000 | 70 |
| Ilvara alone | 81,000 | 48 |
| three supports | 77,000 to 81,000 | 46 to 48 |

Ilvara's tuning alone (3 fights each): no points 116,000; balanced 167,000; critical 190,000; close 183,000; fast 179,000; piercing 142,000 (more than the bell has).

Below the plan: three supports (50 to 60 were planned) and two damage heroes with one support (75 to 90; the bot does not use the second one well).
Versus: DMG x0.072, no tuning, no cores, and a factor per hero (`PVP.mul`) found with bots only. Advanced against starters: 6 of 12.
