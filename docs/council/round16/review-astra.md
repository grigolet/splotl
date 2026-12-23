# Round 16 second look

## Five changes in player priority order

1. **Reveal Worldender’s target sooner.** In weapons row 4 the crab’s attacking claw disappears for two frames and the cloud still spans its face in frame 4. In `shots.js:62–67 drawImpact`, keep the full-radius shock ring. Change billow radius from R × (.27 + .17v) to R × (.20 + .12v), start collapse at .16 + .10u and finish it over .22 of impact life. Leave damage and blast radius alone.
2. **Give Prism a beat.** Row 7 looks like one sustained white detonation across all four frames. In `gunfx.js:46–47 drawBeam`, flare the split rays for 25 ms every 100 ms. Between peaks multiply ray length by .38 and star radius by .55. Alternate the brighter side each peak. Keep the beam continuous so aim stays visible.
3. **Make firing change the silhouette.** In stances columns 1–2 Rhea and Tali barely shift, and Ilvara’s boots disappear under her armour. In `cutout.js:70,73–75 STANCE/stand`, set Ilvara’s rear/front x to −20/+21. Change firing hip drop from 1.6F to 3.5F and torso advance from 1.5F to 4F. Keep feet fixed through repetitive fire and retain quarter-amplitude breathing. Check at phone scale with a horizontal aim.
4. **Give Reed a visible firing rhythm.** Row 3’s thin green line vanishes against the railing and the white rings look suspended. In `gunfx.js:14 gunShot`, alternate 54/32 length and 5/4 thickness instead of 46/34 and 4. In `punch.js:10 shotFlare` rotate Reed’s fork by alternating ±.22 radians for kick > .55. Keep the projectile centre on aim.
5. **Keep the killing hit visible.** Elite frame 1 and boss frame 1 wash out the whole arena before a second white cut. In `punch.js:29 drawLast`, replace the opening .70 full-screen white for 50 ms with a local white star of radius 1.1 × q.r for 33 ms. Keep the later explosion. In `game.js:16 stepOutro` age damage numbers by dt so 2154 clears after .8 real seconds instead of hanging over the debris.

## Bugs and reproduction

- `game.js:11–14 lastBlow/stepLast` protects only a boss sequence. Kill two elites in one area hit and the second replaces the first before its scheduled pops, repeating the opening sound and losing the first finale. Keep one active elite sequence and use a local pop for additional kills. Allow boss priority.
- `cutout.js:74 stand` flattens Tali’s raised rear foot and Lumi’s raised front foot on fire but retains .42/−.22 radians of toe tilt. Blend those angles to zero with the same F as the height to prevent a tilted sole at ground level.
- `rush.js:28–29 rushHud` rounds a positive remainder below .05 s to 0.0 while play is live. Round remaining tenths upward and reserve zero for expiry.

## Phone and readability risks

- `shots.js:52,62–67` rebuilds ribbon arrays and 11–15 billow tuples per draw, plus 32 gem fills per cooling blast. Cache seeded billow parameters per impact and halve embers to 8 when blasts overlap. Profile simultaneous bursts on device. The sheets cannot establish frame time.
- `punch.js:15–22` caps sparks at 70 but shifts the array for each overflow. Reuse 48 slots with a circular index. In the 60 s fight the enemy count is tiny beneath 58. Increase `rush.js:29` from 14 to 18 and check the longest boss label.

## Keep

Daybreak’s broken gold trails line up with the manual reticle in both directions. Keep Facet’s diamond, Tidepiercer’s drill, Lantern’s paired tails, the different breathing periods and the staggered boss cracks. Keep 60 seconds for now. A 50-second perfect hard clear leaves only 10 seconds for human aim and movement. Test first clears without cores before tightening the clock.
