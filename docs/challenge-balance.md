# Challenge balance

The starters won all 12 zero-point runs. Median clear times by boss were **152–166 seconds**. At 30 points the equipped Ilvara team won **9 of 12**. The starters with their gift cores lost all 12 on that same selection.

## Timed runs

Each cell shows three runs in seconds, in seed order (1776, 1777, 1778). A number alone means a win. F means the team fell at that time. T means the clock ran out at 210 s, or 190 s at 30 points.

| Boss | 0 · gift | 10 · gift | 20 · full starters | 30 · full Ilvara | 30 · gift |
|---|---|---|---|---|---|
| Sir Pinchalot | 161.3 / 160.5 / 174.2 | 164.1 / F167.2 / 184.6 | 178.9 / 170.2 / 184.6 | F156.3 / 156.6 / 170.0 | F160.9 / F165.5 / F159.8 |
| The Ninth Bell | 154.1 / 151.6 / 147.4 | 170.2 / 169.7 / 168.2 | 150.1 / 175.1 / 165.7 | 181.5 / 187.6 / 167.2 | T / T / T |
| Baron Gulp | 164.8 / 165.6 / 178.7 | T / T / 191.5 | 143.4 / 185.5 / 185.5 | 152.4 / 178.7 / T | F140.0 / F159.1 / F190.0 |
| The Monolith | 154.2 / 149.0 / 163.9 | 174.0 / 180.0 / T | 171.6 / 183.4 / 162.1 | 177.2 / 176.8 / T | F180.0 / F164.2 / F184.9 |
| Wins | 12/12 | 8/12 | 12/12 | 9/12 | 0/12 |

Gift uses Rhea with Tempo and Volley, Oren with Volley and Catalyst, and Tali with Catalyst and Tempo. They use legendary signature weapons and no enhancements. Full teams use mythic signature weapons, three enhancements each and their WORN sets. Full starters use the same three heroes. Full Ilvara uses Ilvara, Nyra and Lumi.

The robot uses fire 0.6 and care 0.85 throughout. It carries the active hero, health, deaths, energy and skill cooldowns between stages. The first scene starts with ultimates ready. Before scene 3 everyone returns to at least 60% health, or 36% with Weak healing 1. Times count play through the last enemy of each scene, excluding countdowns and transitions.

## Selections

Numbers after a name indicate steps. Single-step rules have no number.

- **10** uses Enemy damage 2, Slow skills 1, Less energy 1, Slow swaps 1, Slow reload 1, Long stuns and Close range.
- **20** uses Enemy HP 1, Enemy damage 2, Enemy DEF 1, Slow skills 2, Less energy 1, Slow swaps 1, Falling shells 2, Burning ground, Enemy resistance 1, Slow reload 1, Long stuns, Close range and Stronger Bursts.
- **30** uses Enemy damage 4, Enemy DEF 1, Less time 1, Slow reload 2, Slow skills 2, Less energy 2, Slow swaps 2, Weak healing 1, Long stuns, Falling shells 2, Burning ground, Enemy resistance 1, immunity to Wound, Close range, Stronger Bursts and Stand still.

These are examples. Stacking Enemy HP with Less time can be much harder at the same score. The 30-point comparison changes the heroes as well as their equipment. Three seeds per boss cannot establish a minimum build for every selection.

## Health and reproduction

The first three scenes have 13,200, 22,000 and 33,000 HP before summons. Boss HP is 62,000 for Sir Pinchalot, 71,500 for The Ninth Bell, 60,000 for Baron Gulp and 66,000 for The Monolith. Totals range from 128,200 to 139,700. The crab and Gulp have lower budgets because they took longer to hit effectively in the first trials.

With prototype served on localhost, run `PORT=8931 python checks/challenge.py full` in the Playwright environment for this table. Omit `full` for one seed without the 30-point gift comparison. Both modes also check the effect and score of each step and the selection rules.

## Since round 29

The bosses open one after the other. `CHALEASE` multiplies enemy HP by 0.6, 0.8, 1 and 1.1 from the first to the fourth, so the tables above no longer describe the crab, the bell and the monolith exactly. The balance bot with three Daybreaks and no cores beat the crab without signs in 3 of 3 runs (182 to 189 s of 210). With cores it beat the bell in 3 of 3 runs (123 to 138 s).
