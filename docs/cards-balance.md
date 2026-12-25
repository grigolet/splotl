# Expedition balance

Run [cards.py](../checks/cards.py) against a local server serving `prototype/`. Use the browser environment from the other checks. `PORT` defaults to 8931. The default runs one draft per column. `rules` checks the rules and offers only, `boss full` repeats the six bosses across five drafts, and `full` also repeats the opening and hard stages.

## What was measured

The stage robot shoots for 60% of the time and responds to warnings with care 0.85. It requests a dash every 2.5 seconds starting at 2 seconds. When the robot chooses a swap, it rotates to the next living hero if possible. Without these changes the robot never dashes and can spend the whole fight alternating between two heroes at full health.

All heroes use their own Legendary weapon and zero enhancements. The first, second and third slots wear Tempo + Volley, Volley + Catalyst and Catalyst + Tempo respectively. The two starter columns use Rhea, Oren and Tali. The first skips every card. The second takes the first offer each time. The other columns use these teams in order.

| Build | Team | Draft targets |
|---|---|---|
| Burst | Ilvara, Oren, Lumi | Burst 7, Skill 5 |
| Ammo | Rhea, Oren, Tali | Ammo 7, Dash 5 |
| Wound | Nyra, Tali, Rhea | Wound 7, Dash 5 |
| Haunt | Lumi, Tali, Ilvara | Haunt 7, Skill 7 |
| Crystal | Oren, Rhea, Lumi | Crystal 7, Swap 7 |
| Healing | Tali, Nyra, Rhea | Healing 7, Ultimate 7 |

Each build takes cards from real offers. Picks favour the target craft, then its move, then a short list of buffs and mark sources. The check takes the first qualifying 20-card draft from each seed sequence and uses its prefix for earlier stages. Chapter 1 gets its fourth choice after stage 6. The main sample starts at seed 10513. Crystal qualifies at 10514. The same seed also drives combat. These are repeatable examples, with no retries or manual rerolls.

In 1,000 separate starter drafts, **812** reached Ammo 7 and Dash 5. Weights start at 1 and increase by 0.08 per owned craft card and 0.05 per owned move card, counting at most six of each.

## Stage times

Seconds to clear, with × for a loss at 60 seconds. Each cell represents one run.

| Stage | No cards | First pick | Burst | Ammo | Wound | Haunt | Crystal | Healing |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1-1 | 22 | 22 | 21.4 | 22 | 17.9 | 19.2 | 19.1 | 17.2 |
| 1-6 | 17.3 | 15.2 | 14.7 | 15.5 | 19.2 | 26.8 | 13.5 | 13.9 |
| 1-10 | 40.4 | 24.9 | 20.5 | 29.2 | 16 | 14.2 | 25.4 | 24.1 |
| 2-1 | 37.7 | 37.7 | 29 | 37.7 | 32.1 | 26 | 29.9 | 28.8 |
| 2-7 | 56 | 39.9 | 36.5 | 36.6 | 45.6 | 35.8 | 43 | 49.8 |
| 2-14 | 48.5 | 27.8 | 19.1 | 25.7 | 22.3 | 26.1 | 21.5 | 32.8 |
| 2-20 | × | 35 | 25.2 | 21 | 22.8 | 27.4 | 21.6 | 24.7 |
| 3-1 | 32.4 | 30.9 | 33.9 | 30.9 | 31.4 | 29.3 | 33.2 | 29.8 |
| 3-7 | 42.5 | 28.8 | 29.2 | 44.1 | 40.2 | 35.6 | 29.3 | 42.5 |
| 3-14 | × | 38.3 | 29.3 | 38 | 34.9 | 34.3 | 35 | 34.9 |
| 3-20 | × | × | 46.8 | 33 | 41.2 | 42.4 | 41.3 | 45 |
| 4-1 | 36.9 | 35.4 | 45.4 | 35.4 | 41.4 | 39.6 | 34.8 | 41.1 |
| 4-7 | 54.8 | 34.8 | 38.7 | 40.2 | 42.4 | 43.4 | 30.7 | 49.2 |
| 4-14 | × | 39 | 37.5 | 32.5 | 29.7 | 40.3 | 35 | 42.1 |
| 4-20 | × | × | 38.9 | 41.5 | 44.8 | 51.7 | 39.9 | 51.5 |
| 5-1 | 42.1 | 44.4 | 35.7 | 44.4 | 45.1 | 37 | 40.3 | 34.9 |
| 5-7 | × | 39.8 | 43.4 | 50.2 | 57.3 | 33.7 | 40.2 | × |
| 5-14 | × | 38.9 | 28.4 | 28.5 | 34.3 | 31.8 | 32.1 | 46.3 |
| 5-20 | × | × | 53.9 | × | × | × | 57.3 | × |
| 6-1 | 31.5 | 31.1 | 49 | 31.1 | 41 | 32.9 | 36 | 36.2 |
| 6-7 | × | 45.9 | 46.2 | 55.7 | 54.9 | 40 | 40.6 | 55.5 |
| 6-14 | × | 40.8 | 37.5 | 37 | 37.8 | 33.2 | 34.8 | 43.8 |
| 6-20 | × | × | × | × | × | × | × | × |

## Gear checks

Mythic means all three signature weapons upgraded, with no enhancements. Full adds three enhancements per hero.

| Boss and gear | No cards | First pick | Burst | Ammo | Wound | Haunt | Crystal | Healing |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1, no cores | × | 35.3 | 25 | 45.4 | 33.1 | 19.2 | 23 | 38.4 |
| 4, no cores | × | × | × | × | × | × | × | × |
| 5, first two Mythic | × | × | × | 46.4 | 56.5 | 54.4 | 50.9 | × |
| 5, Mythic | × | × | 50.5 | × | 55.3 | 53.1 | 50.4 | 55 |
| 5, full | × | × | 45.9 | 49 | 40.9 | 43.6 | × | 35.7 |
| 6, first two Mythic | × | × | 58.5 | × | 59.5 | × | × | × |
| 6, Mythic | × | × | 56.9 | × | 53.8 | 58.6 | × | 59.7 |
| 6, full | × | × | 55.2 | 33.7 | 44.5 | 47.5 | 52.2 | 50.7 |

With no cores and only the first five picks, the starters beat the crab in all five drafts, taking 49.4, 48.5, 59.3, 58.1 and 55.9 seconds. Three picks were insufficient in all five runs. This deliberately tests fewer picks than a normal player will have at stage 10.

## Five drafts per boss

Each number is wins out of five with Legendary weapons, zero enhancements and the three starter core sets. The last row gives mean damage per second across the 25 boss fights per build in the full-length chapters. For a win, divide total enemy HP by clear time. For a loss, divide the robot's damage rounded to thousands by elapsed seconds. Overkill on an elite can inflate the latter slightly.

| Chapter | No cards | First pick | Burst | Ammo | Wound | Haunt | Crystal | Healing |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| 2 | 0 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| 3 | 0 | 3 | 5 | 5 | 5 | 5 | 5 | 5 |
| 4 | 0 | 2 | 4 | 5 | 5 | 5 | 5 | 5 |
| 5 | 0 | 0 | 3 | 1 | 1 | 2 | 2 | 2 |
| 6 | 0 | 0 | 0 | 0 | 2 | 3 | 0 | 3 |
| Mean DPS | | | 3217 | 3435 | 3509 | 3349 | 3093 | 3346 |

The highest mean is 13.5% above the lowest. Individual encounters have larger gaps. Crystal struggled against the final Monolith and Ammo was fastest against the chapter 2 boss. Five seeds cannot establish reliable win probabilities. Some exceptional decks clear chapter 6 even with Legendary weapons. One fully upgraded Crystal run lost chapter 5 after beating it with fewer upgrades. A different kill time changes target selection and attack patterns.

## Changes from the estimates

Boss HP is 30,000, 100,000, 106,000, 148,000, 174,000 and 218,000. The last two fights add a 4,375 HP Cantrix and a 5,000 HP Marshal respectively. Early waves scale separately because the player has fewer cards. The first crab at 60,000 HP often stopped teams without cores. At 36,000 HP the team with five picks cleared two of five drafts.

The biggest card adjustments were to the last Ammo and Healing steps. Both builds often reached the damage cap. Extra DEF Pen made little difference. Ammo now adds 15% Crit Rate and 90% Crit DMG at seven cards. Healing adds 2% Crit Rate and 10% Crit DMG per 25 HP of healing, including excess, up to eight times. The reload bonus applies to the team. Wound overflow hits for 85% of ATK, each Wound adds 3% Vulnerable at seven, and Crystal 7 grants 75% Crit DMG against a marked target. Slippery Deck checks the current target because the hurt hook has no attacker argument.

The checks cover opening, hard and boss fights. Other stages are checked structurally. Human play, touch controls and the value of saving rerolls remain unmeasured.
