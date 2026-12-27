# Astra · Round 30

## A. Make the last six stages count

In the supplied curve, from 2-9 to 2-19, random-card DPS rises from 701 to 1,201 (+71%) while ordinary HP rises from 27,520 to 36,120 (+31%). The early wall is a separate problem. **Replace the Cantrix in 2-7 with a Precentor at the same entrance.** Keep the Piper and both waves. Each Cantrix summon adds another 17% of her max HP in orbs if shot down. Her effective cost depends on how long she survives.

Use one-based chapter and stage numbers. Let `t = min(1,(i−1)/(n−2))`. For ordinary stages use `target = 1000 B (a + b t + d t³)`. For hard stages substitute the listed fraction for the whole parenthesis. These are total budgets across both rooms. Keep `tough = target/base` including TOUGH and ELITE in base. Remove the additional ×1.1 on special formations. Keep their lineups and the full-energy starts.

| Chapter | B | a | b | d | Hard fractions in order | Boss HP in thousands | Extra DEF at t=1 |
|---|---:|---:|---:|---:|---|---:|---:|
| 1 | 36 | .17 | .11 | 0 | .32 | 18 | 0 |
| 2 | 86 | .17 | .14 | .365 | .31, .61 | 132 | 75 |
| 3 | 100 | .21 | .18 | .16 | .39, .64 | 118 | 50 |
| 4 | 117 | .21 | .18 | .15 | .39, .63 | 152 | 65 |
| 5 | 127 | .22 | .17 | .12 | .38, .60 | 174 | 55 |
| 6 | 132 | .22 | .17 | .11 | .38, .59 | 218 | 50 |

Set boss `L.hp` to listed HP divided by 5. Keep companions at current HP. In Expedition only, after chapter rules, add `round(t × extra DEF)` via `change('foe')`, ceiling 550 at default settings. Preserve higher slider values. Chapter 3 already adds 100. Multiply `hurt` by `.90 + .10t` in 1, `1 + .10t` elsewhere, retaining chapter difficulty and speed. No new resistance or enemy slots.

At 300 DEF, 18% effective penetration raises the hit multiplier from .70 to .88 (+26%). At 375 it raises .625 to .805 (+29%). Six Lumi Haunts then restore another .15. HP carries most growth so high-penetration teams still face the clock and low-penetration teams can finish. Chapters 5–6 already need upgraded gear in the recorded boss tests.

| Skilled player, chosen cards, target fighting seconds | First | Middle | Hard | Last ordinary | Boss |
|---|---:|---:|---:|---:|---:|
| 1, Daybreak and two pistols | 24–30 | 28–34 | 30–38 | 33–40 | 38–46 |
| 2–6, chapter gear | 29–36 | 34–40 | 40–46, 45–51 | 42–49 | 46–54 |

**My measurements.** Temporary rules copy, stagebot .85 care, .6 fire, rotating swaps, no dash, no cores or enhancements, approximate centre-distance fire gate and shortened projectile lives. Existing cards, including inert ones. Used one pick before each stage as in `startExpedition`. The supplied curve starts one card behind.

* Daybreak and two proposed pistols, first of seeded offers 500–503. All 32 ordinary fights cleared in 29–57.8 s. Retested hard and Crab at final budgets over seeds 500–507. Both cleared 8/8, in 24.8–44.8 and 26.8–58 s respectively.
* Daybreak, Facet, pistol, favouring Ammo then Skill, seeds 500–504. At .23 budget 2-7 timed out 5/5, with a Piper alive every time. At .31 with Precentor all five won in 43.6–55.6 s. With Reed from stage 11, .675 at 2-19 took 27.2–43.6 s and 132k Bell took 28.4–41.6 s. Strong Ammo drafts can still beat the target. Test more families before raising it again.

Other stages, new cards, exact collision changes and human times are estimates. Check all six drafts again without injected dash, reporting timeouts separately from median wins.

## B. Range belongs to the weapon

Two Long weapons. No range stat or hero extension. All modes share these numbers. Preserve signatures, mark cadence, projectile speeds and attributes except move Prism’s 12% Long to Close (20% total). Keep Refraction’s two team bonuses. Prism is the unsigned alternative for firing through platforms. Daybreak remains competitive throughout.

| Weapon · signature | Old m → new class m | Hit / special, % ATK old → new | Shots/s old → new | Magazine old → new | Reload s old → new | Blast radius m and behaviour |
|---|---|---|---|---|---|---|
| Worldender · Ilvara | 21.76 → Short 9 | 96/150 → 110/170 | 1.25 → 1.25 | 8 → 8 | 1.9 → 1.6 | 2.4/4.6 unchanged, 60% splash, explodes at limit |
| Prism Halo | 18 → Short 9.5 | 14/42 → 19/57 | 10 → 10 | 60 → 60 | 1.6 → 1.3 | 0, beam stops, ring turns at limit |
| Tidepiercer · Nyra | 37.76 → Mid 15 | 12/28 → 13/30 | 12 → 12 | 72 → 72 | 1.5 → 1.4 | 0, drill hits three times |
| Wraith Lantern · Lumi | 27.52 → Mid 15.5 | 19/105 → 20/110 | 2.5 → 2.5 pairs | 12 → 12 | 1.6 → 1.6 | 0, flames return once at 70% |
| Reed · Tali | 30 → Mid 14 | 18 → 21 | 8 → 8 | 48 → 48 | 1.4 → 1.3 | 0, pierces one enemy at full power |
| Daybreak · Rhea | 39 → Long 24 | 25/68.75 → same | 6 → 6 | 30 → 30 | 1.4 → 1.4 | 0 |
| Facet · Oren | 35.7 → Long 26 | 56/82 → same | 2.5 → 2.5 | 12 → 12 | 1.5 → 1.5 | 0 |
| Cadet pistol · all | 39 → Mid 13 | 10 → 30 | 3.2 → 4.5 | unlimited → 15 | unused → 1.15 | 0 |

Calculated single-target weapon DPS, old → new. Stationary 300 DEF dummy, level shot, all contacts, signature hero, no cores. Multiply average power by ATK, expected crit, remaining DEF multiplier, distance multiplier and shots/s × `duty`. Include Ilvara’s rate, sustained Dawn Focus and First Light, Oren’s two-hit cycle, both ring hits every 4 s and one Vortex replacing a pair every 8 s. Exclude marks and their bonuses, skills, weak spots and secondary enemies. At exactly 10 m use Close, removing damage hysteresis from `farNow`. Maximum means each version’s direct limit.

| Weapon | 5 m | 10 m | Maximum |
|---|---:|---:|---:|
| Worldender | 235 → 279 | 235 → 168 splash | 188 → 279 |
| Prism Halo | 196 → 305 | 196 → 0 | 203 → 305 |
| Tidepiercer | 244 → 267 | 244 → 267 | 235 → 257 |
| Wraith Lantern | 173 → 182 | 173 → 182 | 198 → 208 |
| Reed | 159 → 188 | 159 → 188 | 147 → 174 |
| Daybreak | 265 → 265 | 265 → 265 | 331 → 331 |
| Facet | 186 → 186 | 186 → 186 | 216 → 216 |
| Pistol | 25 → 90 | 25 → 90 | 25 → 90 |

Worldender adds projectile clearing and a Burst mark per direct hit. Its last splash reaches 11.4 m normally and 13.6 m every fourth shot (46 sustained DPS there, no mark). Prism pays for proximity with continuous high damage. Reed can double its output in a line. Lantern adds up to 132% ATK/s in burn before bonuses.

Measure radial reach from the firing position at gun height, including the 34-unit spawn offset. Sweep the final segment to the boundary before expiring. Fade ordinary shots there. Keep homing, piercing, charged and returning hits inside that original circle even if life extends. On first contact let drills and flames circle inward for repeats. Give the ring enough outbound time to reach 9.5 m, then return, clipping damage at the boundary.

Filter by reachable exposed hit part, trajectory and visibility **before** elite lock or Crystal preference. Use the same query for PvP, bots and beam drawing in place of fixed 620. Allow plasma endpoint splash if it will connect. With no valid target keep facing, allow reload and spend nothing. Manual drag can fire freely. Keep movement and skill targets independent.

At 6.6 m vertical separation even 9 m gives 6.1 m horizontal room. Give each flying enemy and boss a clear standing or jump-accessible firing lane to a vulnerable part for at least 3 s every 6 s. Test every floor and boss phase with both Short weapons, including through blocked lines and from below.

| Hero | Skill | Ultimate |
|---|---|---|
| Rhea | Ray 24 m | Target within 18 m, radius 4.4 m |
| Oren | Glass 26 m | Pane 26 m, splinters 8 m |
| Ilvara | Verdict 12 m | Sword within 12 m, radius 4.8 m |
| Nyra | Self, radius 8 m or 14 m on block | Team |
| Lumi | Enemies within 16 m at cast, including their shots | Enemies within 16 m at cast |
| Tali | Team | Team |

Keep existing allied sharing in Bases. Validate targeted casts before spending cooldown or energy. Apply Lumi’s effects per eligible enemy.

## C. Bases only

Scale final starting and respawn max HP by **1.35**, rounding once after Tali’s bonus. Signature HP become Ilvara 162, Rhea 169, Lumi 176, Oren 189, Nyra 203, Tali 243. Preserve DEF, hero multipliers, .072 damage, healing and hit caps. After shield and hit cap, before guard, divide by `1 + .30 × (distinct attackers in 1.5 s − 1)`, including this attacker. Count player seats, track shared mark ownership, clear on respawn. Two equal attackers deliver 1.54× damage, three 1.88×. Keep 5 s return, 1.2 s protection and safe spawn. Use only the strongest regeneration zone, with passive healing reset by actual fire or damage.

Target 8–11 s one-on-one from full HP under sustained contact, 5–7 s two-on-one, 6–8 falls per player in a typical match. Enough for a contested retreat or reinforcement, with coordinated attacks still faster than recovery. A close Rhea mirror gives about 20.6 direct DPS before marks, or 8.2 s.

Two paired bot matches, seeds 500–501, dash disabled, current 4,640-unit map, old weapons and healing. HP and crowd scaling moved falls from 62 and 64 to 48 and 52, or 19.0 to 23.2 player-seconds per fall. Wider-map targets remain estimates.

## D. Footwork

Keep internal family key `dash`, card order, craft pairs, art and discovery history. Show “Footwork”. A **stride** means “Run 4 m during combat. Counts once per 4 s.” Show that definition with every stride effect. Count actual grounded horizontal movement matching stick direction, capped at run speed × dt, accumulating across turns. Exclude forced motion, knockout, pauses and crossings. Hold at 4 m while cooling down and require fresh movement to trigger. Reset distance on trigger and room change.

| Count | Exact family text |
|---|---|
| 3 | Each stride gives +12% [Fire Rate] for 3 s. |
| 5 | Each stride gives the team +20% [DMG] for 4 s. |
| 7 | Every second stride makes the next weapon hit deal an extra 150% of [ATK] and apply 1 of each mark your team can apply. Stores 1 hit. |

| ID | Name | Exact text | Detection |
|---|---|---|---|
| spark | Spark Trail | Land after a jump to apply 2 [Burst] marks to the target, once per 6 s. | Landing, live target |
| running | Running Fire | Each stride gives [Burst] +25% [DMG] for 4 s. | Stride, Burst timer |
| quick | Quick Hands | A stride during a reload finishes it, once per 6 s. | Stride, active load > 0, complete reload once |
| low | Low Brass | Crouch for 0.4 s to gain +18% [Fire Rate] for 3 s, once per 5 s. | Continuous p.low, once per crouch |
| cut | Cutwater | A stride hits the nearest enemy within 4 m for 60% of [ATK] and applies 2 [Wound] marks. | Stride, nearest exposed part |
| slip | Slippery Deck | Take 25% less damage while your target has at least 4 [Wound] marks. | Existing hurt modifier |
| wisp | Will-o'-Wisp | Land after a jump to apply 2 [Haunt] marks to each enemy within 6 m, once per 6 s. | Landing, around(p,6) |
| shadow | Shadow Step | Each stride increases [Haunt] burn by 75% for 2 s. | Stride, burn timer |
| splinter | Splinter Step | Jump again in the air to apply 1 [Crystal] and stun the target for 1 s, once per 7 s. | Successful air jump, stunFoe |
| view | Clear View | While airborne, gain +12% [Crit Rate]. | Active hero, !p.ground in kit |
| feet | Sure Feet | Land after a jump to heal 8 HP, once per 6 s. | Landing, heal(me(),8) |
| open | Open Door | For 4 s after a stride, gain +14% [DMG] while above 80% HP. | Stride, wearer timer and HP check |

Emit jump events on accepted takeoff in `updatePlayer`, air jump on `p.air--`, landing once on regaining ground after voluntary takeoff. Clear pending landings on falls and crossings. Use combat time, shared cooldowns, existing caps and guarded card callbacks. Consume the stored strike on the actual enemy hit, once per projectile, before bonus damage can recurse. At best it fires every 8 s versus Swap’s full Burst every 12 s. Keep stride counting outside the empty-deck return. **Quick Feet** reads “Complete 5 strides in one Expedition stage and win it.”

## E. One copy

Pistol uses 100 ATK, 20% Crit Rate, 60% Crit DMG, 10% DEF Pen, 160 DEF and +20 HP. No mark, charge, focus, signature or upgrade. Its 90 DPS is about half the weakest purchased direct output. Give it a distinct equipment key and explicit mark lookup. Avoid the first-weapon fallback in card and Challenge pools. Oren still supplies Crystal through skills.

Grant Daybreak at the rack or skip. Start every recruit on pistol. Replace Tali’s three-Wound and Double Burst lesson gates with Mend followed by Oren’s Crystal and Rhea’s Burst. Introduce Wounds upon obtaining Reed. In single player, equipping an occupied gun returns the previous holder to pistol. Normalize old saves and imports in team order, preserving ownership and upgrades. Leave Versus loadouts independent.

Set Facet to **300 XP / 250 coins**, Reed to **650 XP / 200 coins**. Keep later ranks and costs. Starting at 200 of each, clearing 1-6 gives 328 XP and 264 coins before discoveries. Chapter 1 ends at 472 XP and 336 coins. Through 2-10 totals reach 664 XP and 456 coins, enough for both without repeat clears. This puts a second real weapon before the first boss and a third before the late rise.
