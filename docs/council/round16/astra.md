## 1. Stances

In the contact sheet the boots merge and firing barely changes the outline. Open daylight between the knees first. At 60 px, keep a 3 px gap and the eye above the stock.

Local units, facing right. Hip = −L + H + 0.6br + crouch. Feet are [x,y,rotation]. Grip gy = −T + G − 0.4br. Add angle A to wa only at rest. Angles in radians. Breath = amplitude × sin(2πt/period). Last column gives peak gun travel back, shoulder travel back and rear heel lift, in units.

|Hero|H, lean|Rear / front|G, A|Breath / seconds|Habit, 0.24 s|Fire|
|---|---|---|---|---|---|---|
|Rhea, leading knee|6, .23|[-15,0,.12] [14,0,0]|16, −.06|1.5 / 1.8|Cheek drops 3 every 3.6 s|7, 3, 1|
|Oren, square brace|5, .09|[-12,0,0] [17,0,−.06]|14, 0|1.2 / 2.8|Elbow lifts 4 every 5.6 s|6, 2, 0|
|Tali, poised to spring|8, .29|[-17,−3,.35] [11,0,0]|20, .09|1.8 / 1.6|Heel bobs 3 every 3.2 s|3, 2, 2|
|Ilvara, planted wide|9, .04|[-19,0,0] [20,0,0]|23, −.14|1.4 / 3.2|Chin lifts .10 every 6.4 s|10, 5, 0|
|Nyra, fencing lunge|7, .17|[-11,0,.08] [22,0,0]|15, −.03|1.6 / 2.6|Weight shifts forward 3 every 5.2 s|4, 2, 0|
|Lumi, leaning back|4, −.09|[-10,0,0] [12,−2,.24]|18, −.19|2 / 2.2|Hat dips .15 every 4.4 s|5, 3, 2|

On fire cancel habit and A immediately, quarter breath, drive shoulders forward 2 between shots. Peak recoil at 17 ms, recover by 75 ms (Worldender 180 ms). Rotate heel about toe. Solve hands after grip, clamp ankle reach. Bridge the drawn barrel to the existing shot origin with the flash. Leave gunH, aim and collisions alone.

## 2. Weapons

Units and milliseconds. Colours run hot to cold. Keep actual projectile lifetimes and hit radii. Trails taper to zero. Camera kicks in units opposite fire, decay over 80 ms. Use shot index for alternation and fxr(index) for ±12° spark scatter.

- **Daybreak** White → gold → amber. Alternate 52/30 long forked flashes for 50. 24×6 tracer, 58 tail for 65. Five 12×2 ricochets for 110. One 12×5 brass case bounces once over 700. Every tenth Sun Round doubles fork width and kicks 3.
- **Facet** White → ice → lilac. String overshoots 8 then snaps home in 65. 34×9 bolt, two 40 rails for 80. Alternate glint side. Third hit splits a 32 diamond into six 9 shards for 190, kick 2. Eject two 5 glass chips for 160 instead of brass.
- **Reed** White → mint → jade. Alternate upper/lower 21 jets for 34. 18×4 needle, broken 30 tail for 45. Two 8 slivers for 80 at each penetration, reversing fan on exit. One 8×4 green case per pair for 440. Zero kick.
- **Worldender** White → cyan → indigo. Contract a 46 ring to 12 in the final 140 of loading, invert to a 65 cone for 65. Keep radius 34/54, alternate orbit tilt ±.35. Three stepped echoes over 110. Impact pinches inward for 50 then throws eight 18 diamonds for 260. Kick 3/5 on contact.
- **Tidepiercer** White → aqua → deep teal. Opposed 16 fins for 35, 29×6 dart, twin 44 braids for 55. Flip twist each shot. Three 6 droplets for 90. Every twelfth drill sheds one 36 collar per contact for 100. Kick 2 on first contact only.
- **Wraith Lantern** White → lilac → violet. Two 20 tongues peel apart over 80. Paired 18×10 flames drag 70 tails for 140. Alternate which tail flares. Four 7 embers spiral inward over 150 on return. Vortex collapses a 56 iris in 120, kick 2.
- **Prism** White → cyan → pink. 26 ignition star for 60. Keep continuous beam, pulse width 8→12→8 every 100, race two 30 glints along it in 180. Alternate three 9 contact flakes above/below every 100, lifetime 110. Release breaks into eight 12 splinters for 200. Kick 1 on ignition.

No cases on energy weapons. **Highest return** alternate existing muzzle polygons, cut gaps into tracer tails, delay the outward impact fan by 33 ms after a white contact frame.

## 3. Impact and readability

Servant sprite recoils 5 units, compresses 9% for 50 ms, springs home by 130 ms. Elite 2 units, boss struck part only. Preserve telegraph pose and existing Burst stagger. Freeze struck sprite 33 ms on charged hits, once per 180 ms. No regular global stop. Strongest shake wins, cap 5. Kills scatter four 5-unit chips for 240 ms and two 14-unit floor skips for 110 ms. Sum numbers per target over 160 ms, show for 420 ms, maximum eight labels, reserve gold for Bursts.

At eight enemies, overlapping rings hide attack starts. Allow two large impact rings, 48 hit fragments, 32 muzzle/case bits, 32 trail accents, 32 debris maximum, including procedural sparks. Drop smoke then oldest debris first. Reuse cached bands, flat polygons, no filters. Draw warnings and hostile bullets last over numbers and player effects, with 3-unit dark keylines. Suppress decorative bits within 18 units of hostile shots. Never cull hazards.

## 4. Last blow

Use real seconds for presentation. Latch death once in simulation. Suspend fixed steps, inputs that spend resources, countdown and cooldowns together. Discard elapsed pause debt. Coalesce simultaneous kills.

**Mid-stage elite, 0.72 s.** 0–.12 freeze, local white silhouette 33 ms, cut music. .12–.42 zoom to 1.04×, corpse alone at .25 speed, two armour pops at .16/.34. .42–.60 brass crack, dust, restore framing and music. .60–.72 hold all warnings visible, then resume. No announcement. Final nonboss kill extends freeze through 2.4 s, “Stage Clear” then, results 3.3 s.

**Boss, 4.4 s.** 0–.20 freeze and silence, 50 ms local flash. .20–1.20 zoom 1→1.12×, dying pose at .2 speed, low rumble. Explosions at .55, .91, 1.15. 1.20–1.85 shell breaks, 60 ms gold flash, bass hit, zoom home. 1.85–2.70 falling fragments, music silent. 2.70 victory chord. 3.20 announce “Challenge Complete” or “Stage Clear”. 4.40 results. Replace stage calm and immediate outro cry with one timeline.

## 5. Chapters

Add **60 Seconds** beside the four long story stages, separate progress. One locked screen keeps every target visible and removes travel variance. Reuse layouts and fixed entry points. Slash separates waves, H means hard.

|Stage|Chapter 1 · Quay|Chapter 2 · Foundry|
|---|---|---|
|1|3 Skid, Piper / 2 Skid, 2 Piper|2 Door, 2 Piper / 2 Vane, Mortar|
|2|2 Chime, 2 Skid / Door, 2 Piper|Herald, 2 Skid, Censer / Marshal, 2 Chime|
|3 H|Precentor, 2 Skid / Marshal, 2 Piper|Cantrix, 2 Vane / Precentor, Marshal, Skid|
|4|Censer, 2 Chime / Precentor, Door|2 Mortar, Door / Cantrix, Herald, 2 Skid|
|5 H|Marshal, 2 Skid / Cantrix, Precentor, Piper|Marshal, Cantrix, 2 Piper / 2 Precentor, Censer|
|6|Bell alone|Gulp alone|

Crab and Monolith headline chapters 3 and 4. Finish boss walk-in before GO. Start wave one immediately, next wave after .35 s. Target starter clears 35/48/52 s normal/hard/boss. Tune HP separately. Count active fixed steps from GO. Resolve lethal hits through exactly 60 s before timeout. Require all waves spent, queue empty and zero living enemies. Timeout or wipe awards nothing, retry from start. Stars for clear, zero falls on clear, clear within 45 s. One star unlocks next. Show remaining enemies, amber clock at 15, one tick per second from 10, tenths below 5.

## 6. Cores

Six slots, 4+2. Two-piece bonuses personal. DAMAGE affects wearer. SUPPORT works from bench. Identical team effects refresh only. Timed stacks refresh together. Count one ammo spent per shot, including beam ticks.

|Set|2|4|
|---|---|---|
|DAMAGE Echo|+3% ATK|Fire Rate +9%. Each shot that hits grants +3% DMG for 6 s, up to 6 stacks.|
|Furnace|+15 HP|DMG +20%. Every fifth shot deals +40% DMG.|
|Sight|+30 DEF|DMG +20%. Against marked enemies, DMG +10% more.|
|Rush|+3% ATK|After a skill, DMG +30% for 9 s.|
|Anchor|+15 HP|DMG +15%. Each second firing grants +3% DMG for 6 s, up to 5 stacks.|
|SUPPORT Relay|+15 HP|Any team skill grants team DMG +10% for 8 s and its caster 5 energy, once per 8 s.|
|Bore|+30 DEF|Every 5 team shots grant team DEF Pen +1% for 8 s, up to 4 stacks.|
|Chorus|+15 HP|Each Burst grants team DMG +5% for 10 s, up to 2 stacks.|
|Beacon|+30 DEF|Team DMG +10% against marked enemies.|
|Passage|+15 HP|After a swap, team DMG +10% for 8 s.|

Use energy because ultimates spend energy. Add within existing brackets. Full Echo + two 10% supports + both ATK pairs gives 1.06 × 1.38 × 1.09 = 1.594 before reloads. Sight peaks at 1.59. Bore adds zero against exhausted DEF, 6.7% at .60 remaining damage factor. With Echo and Beacon that gives +47.9% to +57.8%. These are sustained carry estimates. Existing buffs, uptime, fifth-shot alignment and extra casts require measured team checks.

## 7. Films

Four seconds each. START shows intact silhouette, END leaves 10% above and below. Hold from 3.4 s. Use one continuous move, fixed grip and facing. Avoid hand exchanges, full spins, crossing cloth and offscreen limb reconstruction.

- **Rhea** Track low beside boots then whip up and pull wide. She slides to a stop, scarf trailing sideways, shoulders rifle facing forward, no salute or sunburst.
- **Oren** Rise rapidly from glass reflections and brake at chest level. He stamps forward and seats the crossbow against his shoulder.
- **Tali** Skim reeds then sweep sideways into a wide view. She takes one bounding step and settles low on her front knee.
- **Ilvara** Dive from a high angle with her descent then level out. She lands wide as the cannon settles and cape falls.
- **Nyra** Follow her down from the moon then arc 20° left. She touches down toe first and extends into a lunge.
- **Lumi** Rush upward beneath a floating lantern then retreat. She drops half a body length and braces as her hat settles.

## 8. Defer

No randomized waves, extra rarity tiers, per-hit camera jitter, second ultimate clock or new particle engine.
