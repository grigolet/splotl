# Expedition balance

Run [cards.py](../checks/cards.py) against a local server serving `prototype/`. Use the browser environment from the other checks. `PORT` defaults to 8931. The default runs one draft per column. `rules` checks the rules and offers only, `boss full` repeats the six bosses across five drafts, and `full` also repeats the opening and hard stages.

## What was measured

The stage robot shoots for 60% of the time and responds to warnings with care 0.85. It requests a dash every 2.5 seconds starting at 2 seconds of fighting. It runs right without shooting between arenas. The stage clock and timed card bonuses pause on the crossing. Reloads, healing and hero cooldowns continue. When the robot chooses a swap, it rotates to the next living hero if possible. Without these changes the robot never dashes and can spend the whole fight alternating between two heroes at full health.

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

## Two arenas

The same five seeded drafts per column were played before and after splitting each normal and hard stage. These are wins across the sampled stages, including bosses. Chapter 1 has three sampled stages and the other chapters have four each.

| Chapter | One arena | Two arenas |
|---|---:|---:|
| 1 | 120/120 | 120/120 |
| 2 | 155/160 | 154/160 |
| 3 | 148/160 | 148/160 |
| 4 | 146/160 | 146/160 |
| 5 | 121/160 | 120/160 |
| 6 | 115/160 | 117/160 |

Both runs cleared **805 of 920** fights. No chapter moved by more than two wins, so enemy health and wave rosters stayed the same. In the single-draft sample below, chapter 5 gained one win (stage 7 without cards). Single-draft win counts in the other chapters held steady.

## Stage times

Seconds of fighting to clear, with × for a loss at 60 seconds. Each cell represents one run.

| Stage | No cards | First pick | Burst | Ammo | Wound | Haunt | Crystal | Healing |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1-1 | 22.4 | 22.4 | 24 | 22.4 | 18.3 | 17.6 | 17.1 | 18.9 |
| 1-6 | 20.8 | 15.5 | 15.3 | 15.4 | 17.7 | 24.9 | 15.5 | 25.4 |
| 1-10 | 40.4 | 24.9 | 20.5 | 29.2 | 16 | 14.2 | 25.4 | 24.1 |
| 2-1 | 41.6 | 40.7 | 35.4 | 40.7 | 40.4 | 26.3 | 30.4 | 30.3 |
| 2-7 | 50.9 | 40.4 | 36.3 | 48.4 | 45.6 | 35.6 | 37.2 | 45.2 |
| 2-14 | 54.3 | 26.2 | 18 | 23.9 | 24.8 | 27.9 | 28.9 | 37 |
| 2-20 | × | 35 | 25.2 | 21 | 22.8 | 27.4 | 21.6 | 24.7 |
| 3-1 | 29.6 | 29.6 | 35.5 | 29.6 | 40.3 | 32.3 | 36.7 | 34.9 |
| 3-7 | 49.6 | 36.6 | 30.9 | 36.4 | 44.3 | 37.9 | 30.6 | 47.6 |
| 3-14 | × | 41.5 | 30.3 | 36 | 33.1 | 32.3 | 32.6 | 41.7 |
| 3-20 | × | × | 46.8 | 33 | 41.2 | 42.4 | 41.3 | 45 |
| 4-1 | 38 | 38 | 42.1 | 38 | 47.8 | 39.3 | 35.7 | 40.3 |
| 4-7 | 50.4 | 36.4 | 40.6 | 43 | 41.9 | 38.9 | 34.3 | 41.8 |
| 4-14 | × | 39.6 | 31.5 | 33.8 | 32 | 37.1 | 35.8 | 44.8 |
| 4-20 | × | × | 38.9 | 41.5 | 44.8 | 51.7 | 39.9 | 51.5 |
| 5-1 | 39.1 | 39.1 | 37.6 | 39.1 | 35.7 | 36.1 | 37.1 | 36.2 |
| 5-7 | 58.7 | 42 | 42.5 | 50.6 | 57.7 | 43.7 | 52 | × |
| 5-14 | × | 38 | 26.3 | 23.1 | 32.2 | 34 | 41.9 | 46.6 |
| 5-20 | × | × | 53.9 | × | × | × | 57.3 | × |
| 6-1 | 39.1 | 36.2 | 45.6 | 36.2 | 39.2 | 34.1 | 39.5 | 40.8 |
| 6-7 | × | 46.8 | 39.9 | 54.4 | 57 | 44.2 | 39.5 | 52.5 |
| 6-14 | × | 43.7 | 41 | 43.1 | 42 | 35.4 | 44.5 | 47.4 |
| 6-20 | × | × | × | × | × | × | × | × |

## Gear checks

Mythic means all three signature weapons upgraded, with no enhancements. Full adds three enhancements per hero.

| Boss and gear | No cards | First pick | Burst | Ammo | Wound | Haunt | Crystal | Healing |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1, no cores | × | 35.3 | 25 | 45.4 | 33.1 | 19.2 | 23 | 38.4 |
| 4, no cores | × | × | × | × | × | × | × | × |
| 5, first two Mythic | × | × | × | 45.3 | 56.1 | 54.4 | 50 | × |
| 5, Mythic | × | × | 50.5 | × | 53.6 | 53.1 | 48.6 | 55 |
| 5, full | × | × | 45.9 | 47.3 | 47.4 | 43.6 | 59.4 | 34.4 |
| 6, first two Mythic | × | × | 58.5 | × | × | × | × | × |
| 6, Mythic | × | × | 56.9 | × | 58.8 | 58.6 | × | 58.5 |
| 6, full | × | × | 55.2 | 32.1 | 40.2 | 47.5 | 51.4 | 50.7 |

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
| Mean DPS | | | 3189 | 3402 | 3489 | 3326 | 3077 | 3323 |

The highest mean is 13.4% above the lowest. Individual encounters have larger gaps. Crystal struggled against the final Monolith and Ammo was fastest against the chapter 2 boss. Five seeds cannot establish reliable win probabilities. Some exceptional decks clear chapter 6 even with Legendary weapons. Boss win counts stayed the same. Mean damage per second fell slightly because shots and lingering damage after the clock reaches zero no longer count.

## Changes from the estimates

Boss HP is 30,000, 100,000, 106,000, 148,000, 174,000 and 218,000. The last two fights add a 4,375 HP Cantrix and a 5,000 HP Marshal respectively. Early waves scale separately because the player has fewer cards. The first crab at 60,000 HP often stopped teams without cores. At 36,000 HP the team with five picks cleared two of five drafts.

The biggest card adjustments were to the last Ammo and Healing steps. Both builds often reached the damage cap. Extra DEF Pen made little difference. Ammo now adds 15% Crit Rate and 90% Crit DMG at seven cards. Healing adds 2% Crit Rate and 10% Crit DMG per 25 HP of healing, including excess, up to eight times. The reload bonus applies to the team. Wound overflow hits for 85% of ATK, each Wound adds 3% Vulnerable at seven, and Crystal 7 grants 75% Crit DMG against a marked target. Slippery Deck checks the current target because the hurt hook has no attacker argument.

The checks cover opening, hard and boss fights. Other stages are checked structurally. Human play, touch controls and the value of saving rerolls remain unmeasured.
