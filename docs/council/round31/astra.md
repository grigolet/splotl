# Astra · Round 31

**My vote is to make the second attempt irresistible.** After a close loss I want to know whether I lost five seconds to a reload, a missed Crystal or the wrong pact. Then I want one tap to try my theory. That connects the two things you love, building a team and playing it well.

**Known** means I read the rules or saw the art. Your playthrough is one report. **My read** is an inference. All designs, numbers and targets below are **proposals and guesses**. I ran no simulations and did no listening test.

## 1. People worth coming back to

I agree something is missing. In the six cutout sheets even the glazier, witch and empress share the same sequence of serious face, shout, eyes squeezed shut. Their biographies give them trades, losses and duties. The single firing stance hides most of that.

My read is that adults will recognise a colleague faster than a tragic biography. Give each person a habit that reveals what they are good at and what makes them difficult to work with. Spend the first art budget on handovers. A player sees those dozens of times.

| Hero | What I miss and what I would change |
|---|---|
| Rhea | The mapmaker disappears behind the rifle. She sights along a crease in her yellow cape, then rushes ahead before Oren finishes measuring. A sharp forward lean, even on arrival. |
| Oren | His apron reads well. Give him a broad, planted stance and an obsession with straight edges. He squares a floating pane twice. On Rhea's return he leaves it crooked for once. |
| Tali | The smile and sash give no hint of nine sleepless days. Her shoulders drop as soon as the heal lands. She straightens up if Nyra looks back. |
| Nyra | The white braid and crescent already work. Let her turn toward danger before her feet land. She compulsively checks behind her even after a successful block. |
| Ilvara | The crown tells us rank, little about pride. She refuses to duck on entry, takes a heavy heel landing and quietly steadies the crown when Lumi departs. Same hitbox. |
| Lumi | The broad hat should do comedy. Tip it in a perfect imitation of Ilvara's salute, then peek out to see if she noticed. She cares far too much about seeming indifferent. |

Use the outgoing afterimage and incoming pose, no input delay. Try two paired voice takes per duo, one exchange per fight at most. Oren's dry “Nearly straight.” Rhea's breathless “Nearly counts.” Keep combat warnings clear. No pairing bonuses.

## 2. Faster action, in order of value per day of work

Yes to more commotion. I disagree with adding simultaneous attacks. In the Flood Tide picture the thread between the Mender and its patient already crosses the fight. A player must still see a low attack beneath it. Keep five live enemies, two servant wind-ups and the existing 1.3 s spacing check for opposing heights.

| Order | Change | Payoff and limit |
|---|---|---|
| 1 | In the older enemy death effect replace the over-400-HP test with actual elite status, as the newer machines do. | Scaling HP can give ordinary troops the big shake and 120 ms stop. Use 0–25 ms for small kills, one stop per volley. Keep the final blow. |
| 2 | Dim friendly rings, damage numbers and trails to 35% where a wind-up starts. | Draw the warning and live hostile shot above the clutter. Preserve that contrast with hints off. |
| 3 | Exaggerate the first two running steps and last braking step. | Hips lead, boot catches up, cloth overshoots. Drive it from acceleration. Keep movement and aim exact. |
| 4 | Give heavy rounds a short bright nose and a tail that snaps shut on impact. | A miss ends in a falling spark. Hits stay distinct even with sound off. |
| 5 | Replace the narrowest part of the enemy flip with one front pose. | Start with Door and Piper. Feet plant, head leads, weapon follows in 90 ms. Finish before the warning. |
| 6 | Stage the breakup. | Reel's wheel runs on while its drum folds. The Mender's thread snaps before the spool drops. Reuse two existing pieces each. |
| 7 | Give caps, plumes and hat brims one delayed bounce. | Chevalier's hat lags a turn and lands last. Lumi's brim dips on landing. A single spring per sprite. |
| 8 | Accent the casings already bouncing from Daybreak and Reed. | A larger dark final casing and one metallic tick signal an empty magazine. Pool 12 visible cases. |
| 9 | Show reinforcements sprinting behind arches during the crossing. | Two muted silhouettes vanish behind cover before entry. No false targets or early damage. |
| 10 | Break scenery on nearby heavy kills. | A stall awning collapses or a pipe vents sideways. Two prop states, once per room, no change to terrain. |

Budget on a modest phone with five enemies and two ultimates overlapping. If the slowest 5% of frames exceed 16.7 ms at 60 Hz, drop background runners, smoke and extra fragments first. Reduced motion keeps the warning and muzzle timing.

## 3. Kits with a second decision

I agree on summons. What interests me in the supplied Leona notes is the chance of getting a spent resource back. I would make the refund depend on a visible feat. A beginner gets a good cast immediately. An expert knows when to delay it, where to stand and who should take the next shot.

All three use the current body, 100 energy, normal swap lock and existing buttons. Powers below multiply the caster's ATK. T1–3 follow the current enhancement order. Focus has six steps. New counters start at zero, persist through swaps with timers running and clear between arenas. No cast consumes a charge if it requires a target and none is in reach.

### Venn · salvage diver · DPS · Close or Artillery

Broad brass diving collar, one enormous pressure gauge. **Get close to load it, retreat to fire it.**

| Part | Proposed rule |
|---|---|
| Pressure | Direct weapon hit within 6 m adds 1, once per 0.6 s, max 3. All expire 6 s after the last gain. Three visible bolts rise on the collar. |
| Skill · Rivet Line | CD 9 s. Piercing line 14 m, width 1 m, 1.8 ATK and 2 Burst marks per foe. Spend all bolts for +0.55 ATK each. At 3, add 2 more Burst marks. Self +15% DMG for 5 s. |
| Ultimate · Dry Dock | After 0.55 s, hit a fixed 4 m radius at the target, reach 14 m, for 4.2 ATK and 2 Burst marks. Fill pressure, cut remaining skill CD by 4 s. For 7 s, hits can load bolts out to 10 m. |
| Talents | T1 a full line hitting two foes refunds 1 bolt once per cast. T2 a full line hitting beyond 8 m refunds 1 even against one foe, max 1 refund total. T3 first full line during Dry Dock costs just 1 bolt and cannot refund. |
| Focus | DEF Pen from .22, step .03, gift .02. +.04 ATK per step to line. At 3 pressure lasts 8 s. At 6 a refund also cuts skill CD by 1.5 s. |
| Play | Beginner fires close, casts at three lights, uses ultimate on an empty gauge. Expert lines up a retreating shot through two foes, waits until the skill has 4 s left, then calls Dry Dock and immediately fires a second full line. At T3, two bolts remain for the next engagement. |
| Versus | Show the line for .35 s with direction locked, jump over it or kite beyond loading range. Dry Dock shows its circle immediately. One hit per rival per cast, normal caps. |

### Mara · retired harbour pilot · support · Rapid or Hexer

Square oilskin shoulders and a clockwork tug on a hook. **Leave the tug where the fight will be.**

| Part | Proposed rule |
|---|---|
| Skill · Mooring | CD 12 s. One stationary flying tug at the target's current centre within 16 m, lasts 8 s through swaps. At seconds 0, 2, 4, 6 it strikes the nearest foe within 5 m for .45 ATK and 1 Wound. Each successful pulse lights 1 lamp, max 3. Team +10% DMG against foes inside. |
| Ultimate · All Aboard | Recall the tug, spending its lamps. After .6 s a wave at its old position hits within 6 m for 2.6 + .8 ATK per lamp. With no tug, centre on the current target within 16 m. Give the active hero a 15 HP barrier for 6 s and the team +15% Fire Rate for 7 s. |
| Talents | T1 first voluntary swap while moored lights 1 lamp. T2 a Double Burst inside adds 2 s and one pulse at second 8, once per tug. T3 recalling at 3 lamps makes Mooring ready in at most 2 s. |
| Focus | HP from 150, step 10, gift 10. Barrier +2 HP per step. At 3 reach of pulses becomes 6 m. At 6 the third lamp gives the team 5 energy once per tug. |
| Limits | New tug replaces old. Expiry or Mara falling loses lamps. Use Mara's cast stats and current enemy defences. Pulses count as summon damage, never shots, skills, energy hits or Burst triggers. Real Wounds still interact with cards and Lumi. No body blocking or pathfinding. |
| Play | Beginner drops the tug, swaps, recalls when lit. Expert places it at the next choke, earns a fast third lamp by swapping and chooses between another pulse with the aura or recalling before the target moves. |
| Versus | Visible buoy radius, pulses every 2 s with .4 s targeting line, recall warns for .8 s. Leave its radius. No capture weight, vision through walls or stacked allied auras. In Bases only the pilot's hits benefit from the aura. |

### Oren · rework · support · Prism

Keep the glazier accessible. **Shoot the pane from two heights.** This makes the platforms part of the damage puzzle.

| Part | Proposed rule |
|---|---|
| Skill · Cut Glass | Keep CD 10 s, straight bolt speed 1,200, reach 26 m, 1.3 ATK, Crystal, 1 s stun and −10 percentage points enemy Crit RES for 8 s. |
| State | For Oren's Crystal, record the muzzle height of the first direct Crystal hit. A second hit from at least 2 m higher or lower within 4 s fires a splinter worth .9 of Oren's ATK into that foe and gives the second shooter 6 energy. Reset, 3 s cooldown per team. A small half-pane shows the first hit. Same-owner refresh keeps the sample. |
| Ultimate · Rose Window | Keep 1.8 ATK pane, Crystal, +25% team Fire Rate and +10% team DMG for 9 s. First height change during those 9 s sends a second .9 ATK splinter into the same foe. |
| Talents and Focus | Keep Good Glass (+2 s, +10% Crystal hit DMG) and Clean Cut (pierce one). Replace automatic splash with T3 sending each successful height change to two other foes within 8 m for .9 ATK and a Crystal each. Keep Fine Edge (.28 Pen, .03 step, .02 gift, +.012 Spot per step, +.5 s stun at 3, +3 s ultimate buff at 6). |
| Play | Beginner plants glass and switches. Expert shoots once, swaps on the ascent, lands the high shot with the incoming hero for energy, then lines up the next pane. Splinters cannot sample height or start a chain. |
| Versus | No stun. Break sight for 4 s, swap position under the platform or dodge the straight pane. Show a .35 s glint before the splinter strikes the recorded location. No secondary spread. |

Keep Versus gear equal, Focus off and talents on. In Bases all three can complete their own loops solo. Add Burst for Venn and Wound for Mara to the hero list used for card offers, even if they carry pistols.

| Existing teammate | Venn | Mara | Reworked Oren |
|---|---|---|---|
| Rhea | Alternate lines during cooldowns | Ray detonates over Wounds | Airborne rifle completes pane |
| Oren | Stun buys close time | Crystal enables Double Burst with Wound | Same hero, no duplicate |
| Tali | Barrier covers approach | Reed reaches Wound cap early | Piercing Reed can work two panes |
| Ilvara | Spend Venn's leftover Burst marks | Drop sword over mooring | Jump with plasma before Verdict |
| Nyra | Veil covers retreat | Tidepiercer strengthens Wounds | Block while lining up a second height |
| Lumi | Slow keeps a line together | Dream Hour doubles pulse marks | Sleep buys a safe high shot |

## 4. Weapon affinity

I disagree with tighter named pairings. Rhea already gets Daybreak's signature, its favourable Crit Rate and a Focus 3 trigger that explicitly checks for Daybreak. That third gate can make an apparent choice hollow.

Give her Focus 3 trigger to any critical charged shot, with every tenth direct hit as fallback on guns without charges. Once per second. Venn likes Close for loading and Artillery for retreat shots. Ilvara likes explosions for groups and rapid Burst delivery for Blood Tax. Make her signature's Burst bonus apply to any explosion weapon, keeping Worldender's fire rate perk. Give Venn and Mara default guns (Breakjaw and Bobbin) without exclusive bonuses. Test equal-cost sets against a lone boss and a crowd. Require two competitive guns per DPS within about 10% overall, each winning somewhere.

## 5. Weapons

Yes to classes and talents. Split delivery from role. Daybreak and Worldender currently both say Artillery. Call the former Rifle. Use a single striking point for DPS and linked rings for Support, alongside the existing mark and reach. A DPS talent pays the shooter. A support talent names the team and survives a swap. Use the existing passive slot, free with the gun.

Numbers are starting values. Copy only the listed donor's equipment attributes and mythic increases. Speed and range use world units, 50 per metre. Count direct hits once per trigger, excluding splash and secondary hits.

| Gun · role · donor | Projectile · speed · range | ATK × shots/s · magazine / load | Mark and talent | Fits |
|---|---|---|---|---|
| Breakjaw · Close DPS · Worldender | Wide brass wedge · 960 · 400 | .92 × 2 · 8 / 1.5 s | 1 Burst per hit. After an empty reload, next wedge pierces two extra foes at full damage. | Venn, Ilvara |
| Spindle · Rapid DPS · Daybreak | Paired streak drawn as one dart · 1,460 · 700 | .14 × 12 · 48 / 1.4 s | 1 Burst every 8 hits. Every 12th shot charged for .32 ATK if moving, .22 otherwise. | Rhea, Venn |
| Kiln · Artillery DPS · Worldender | Slow split shell · 540 · 800 | 1.35 × 1 · 5 / 1.7 s | 1 Burst per direct hit. 3 m splash at 55%, no shot removal. Beyond 10 m, splash radius doubles. | Ilvara, Venn |
| Bobbin · Rapid Support · Reed | Threaded needle · 1,100 · 650 | .16 × 9 · 45 / 1.2 s | 1 Wound per 3 hits. At 4 Wounds, team reloads 15% faster against current target. | Mara, Tali |
| Sidelight · Prism Support · Facet | Flat diamond · 1,350 · 1,100 | .47 × 3 · 15 / 1.4 s | Crystal every 3 hits. First team Crystal hit after a swap gives shooter 6 energy, CD 5 s. | Oren, Nyra |
| Ash Sail · Hexer Support · Lantern | Dark hooked crescent · 760 · 900 | .48 × 3 · 15 / 1.5 s | 1 Haunt per hit. At 4 Haunts, team skill hits add .35 ATK once per 2 s. | Lumi, Mara |

## 6. Story as school

Agreed. Long easy rooms let the player ignore the idea. Cut one 30–60 s challenge from each stage. Loan fixed gear and show the result through the room itself. Keep the five full originals under Training with stars and records intact.

| Room | Pleasure and lesson | One-time shortcut |
|---|---|---|
| Silent Quay | Race a closing gate over Skids and under Piper shots. | Existing 100 XP and 100 coins, Oren joins |
| Lantern Causeway | Oren puts a Crystal on the lead shield, Rhea sends a ray through the row. Race the pane timer. | Same reward again, Tali and harbour |
| Iron Court | Two lanes, distant Vane and crowded floor. Swap weapons while the first reloads. | Open Facet and Reed sales early, keep prices 250 and 200 |
| Moonlit Ramparts | Run the same short ambush twice with Tempo then Catalyst. Beat either time on a third optional lap. | Open cores and issue the three normal gifts early |
| Old Stone | Survive one wall and beam cycle, then spend saved ultimates on the open Monolith. | Open enhancement I sales early, still 400 coins |

Preserve skip, XP alternatives at 300/650/1,350/3,350 and paid flags. Award the usual first-clear coins once across both versions. Never require a lesson for progress.

## 7. Expedition difficulty

**Yes to a common first climb. No to waiting for a future hero to make the finale possible.** That would tell your friends their best idea today is to stop playing.

Known from the rules, Threat already adds 10% coins per level. A normal chapter 3 stage at level 6 pays 19 instead of 12. Losing lowers it by one. Show the difference in coins on the map. A subtler issue is the card pool. With Rhea on Daybreak and Oren and Tali on pistols, Burst and Crystal still come from heroes. The pool has 32 cards. Reed opens Wound, taking it to 40. My guess is that leaving a gun off can make a desired family easier to finish. Compare identical draft priorities with and without Reed before raising all HP.

Make the 5% goal a **whole chapter cleared on first attempts**, from a fresh draft, no rewind, no restart, normal three redraws allowed. A save break is fine. Keep unlimited same-stage retries for actual progress. Even 86% per stage gives about 5% across 20 independent fights. One shared draft makes real outcomes correlated, so measure the whole journey directly.

| Chapter | Clean run target for a strong bot | First boss attempt among arrivals | Pressure to tune first |
|---|---:|---:|---|
| 1 | 85% | 95% | Basic warning recognition |
| 2 | 65% | 85% | Swap through reloads |
| 3 | 45% | 75% | DEF and flanking Reel |
| 4 | 25% | 65% | Reduced healing, Mender priority |
| 5 | 12% | 55% | Close distance under fire |
| 6 | 5% | 45% | Short marks, Marshal beside Monolith |

Use the current curved HP budgets as a starting point. Tune the hard stages (6 in chapter 1, then 7 and 14) and bosses separately. At 3–10, the Reel already flanks the Auger in wave two. Try replacing the Skid with a Herald so players must choose between breaking protection and dodging the wheel. Hold total HP constant for that test. If one draft repeatedly cannot win after a rewind, inspect offers and resistances.

The old balance report selected qualifying decks and sampled stages. That cannot estimate these odds. Later, run at least 400 unseen seeds per preset for the finale, including failed drafts. Compare starter Ammo, Crystal/Swap and Haunt/Skill at equal attainable budgets, plus your pistol setup as a control. Record deaths, timeouts, seconds left and reach by stage. Keep separate combat and offer seeds. Bots can react too precisely, rotate badly or miss tricks. Replay the same near misses yourself and with your brother on touch. Require two current teams to clear in human hands.

After clearing a chapter, offer fixed Threat 0–15 on replay. Lock it for the run, never drop it on loss. Keep +10% coins per level and a highest-clear record. Check coins per minute including losses. For friends offer an explicit 75 s assisted run, same unlocks and base pay, separate record. No automatic difficulty changes.

## 8. Challenge

I agree this deserves first place. Keep four scenes, one clock, four penalty points per pact and the 30-point coin ceiling. Add two saved setups per boss and compare scene times, falls and Double Bursts with your last attempt. Show the exact gear too. Try one new two-point pact in the swap group. **Passing Freight** makes active reloads 60% longer. Leaving an empty magazine gives the incoming hero +30% shot DMG for 4 s, once per 7 s. That makes swapping early a real sacrifice. No weekly reset or extra reward track.

## 9. Maps

Yes. The green wrecks and violet clock towers look distinct, yet the same platform shapes recur. Replace the four-floor rotation with three reusable pairs. Low split piers lead to a high crossing, staggered stairs lead to an open drop, twin perches lead to a long middle shelf. Keep a continuous floor and boss layouts. Change ground faces from wet timber to riveted iron to glazed stone, with one consistent bright walkable lip. Shift daylight on crossings through sky and distant layers only. Keep the foreground warning palette fixed.

## 10. Sound

Agreed. Remove the hero win call from the pose, fallback and delayed announcer queue. Keep the pose and backing track. On an ordinary clear try 80 ms of space, then a short original guitar and drum hit ending within .8 s. Save the longer double-kick finish and one low, forceful “Challenge complete!” for scene four. Duck the guitar under the consonants. Compare takes at equal volume on a phone speaker.

## 11. Focus and phone interface

Focus production on Challenge and Expedition. Keep Versus and Training accessible. I disagree with a different interaction style for every button. The 844 × 390 Challenge picture already teaches circles for penalties and diamonds for pacts. Keep that. Give Expedition a sail-shaped launch tab and Challenge a raised iron shield. Same bottom-right position, pressed depth and short labels. Make the whole harbour landmark tappable. Aim for 44 CSS px touch areas, paging the sign grid if needed. Keep points, payout and Start fixed while inspecting effects.

## 12. Build order

1. Challenge rematch, saved setups, scene comparisons, lighter small kills and the new clear sound. Watch whether friends voluntarily retry.
2. One fixed Expedition chapter 3 test, one paired floor layout and the two weapon loadouts above. Settle the draft effect before changing the other chapters.
3. Prototype Oren and Spindle in one short school room. Then test Mara with temporary art. Defer Venn and the remaining guns until players can explain a better second attempt.

Do not add another permanent currency, six simultaneous weapon releases, mandatory story clears or a boss balanced around an unreleased hero.

**Three questions for you**

1. Would a 5% clean chapter still feel prestigious if most friends could finish with retries?
2. When you beat a record, which would you send a friend first, the exact setup or a replay of the decisive ten seconds?
3. Should choosing fewer mark families deliberately improve your card odds, even if leaving Reed at home becomes a serious strategy?
