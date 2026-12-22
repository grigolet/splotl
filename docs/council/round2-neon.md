# Council Round 2 — Gemini Neon

1. **No.** 16×6 (96 DPS) + 8th-shot Burst outguns Ilvara (79 DPS) and Bursts 2.4× faster, obsoleting royals. **Fix:** 13 DMG, 5.5/s, Sun Round every 10th shot.
2. **No.** 26×4 (104 DMG) kills 60–80 HP mobs before hit 4 plants Crystal; on bosses it beats Prism Halo with +30% DPS. **Fix:** 18 DMG, 2.5/s, Crystal every 3rd hit, 9s skill CD.
3. **No.** 22 HP/10s + 10 HP/8s swap + 50% DR + 64 DPS lets players face-tank Stage 1. **Fix:** Reed 6×8/s, Mend +16 HP (12s), Sanctuary 35% DR (6s).
4. **Yes.**
5. **No.** 60 HP dies before its 0.7s fold, never teaching jump. **Fix:** 110 HP.
6. **No.** 80 HP dies during 0.9s warn; `core.js` standing top is `FLOOR-62`, crouch `FLOOR-34`. **Fix:** 130 HP, dart at `FLOOR-60` (`r≤8`).
7. **No.** 60 HP dies before its 1s column lands. **Fix:** 100 HP.
8. **No.** Instant Crystal bypassing shields skips flanking; instant turns punish dash-behinds. **Fix:** 210 HP, Crystal softens shield to x0.7, 0.8s turn delay post-shove.
9. **Yes.**
10. **Yes.**
11. **No.** `core.js` `terr` (11,250px) breaks 4096/8192px phone limits; `scenery.js` (`BW=2145`) mirrors once, leaving void past 3,500px. **Fix:** Tile terrain per view; wrap scenery mod `2*BW`.
12. **Yes.**
13. **Yes.**
14. **No.** Precentor high shot + Skid slide creates unavoidable phone checkmates. **Fix:** Precentor alone, or 0.8s gap between high/low tells.
15. **Yes.**
16. **Yes.**
17. **Yes.**
18. **No.** `game.js` hardcodes 60s `DUR` and timed rage (20s/40s), breaking untimed HP bosses. **Fix:** HP-kill mode, rage at 35% HP.
19. **Yes.**
20. **No.** Crouch top is `FLOOR-34`; thick beams clip phone stick wobble. **Fix:** Beam bottom ≥ `FLOOR-48`; draw bottom edge.
21. **No.** Tracking until impact punishes early 156px dashes (`player.js`). **Fix:** Lock column X 0.55s pre-impact.
22. **No.** Jumping wave 2 leaves you airborne when High Toll fires. **Fix:** Start High Toll warn 0.5s after wave 2 spawns.
23. **No.** 4,500px `terr` breaks 4096px phones; `weapons.js` Prism beam ignores `solid`, piercing crates/bridge. **Fix:** Tiled terrain + block beams on `solid===2`.
24. **Yes.**
25. **No.** x0.25 (~18 DPS vs 330+ HP+heals) stalls to timeout; flat 25 cap guts DPS Ults vs Support Ults. **Fix:** x0.45 DMG; caps 30 hit / 35 Burst / 55 Ult.
26. **Yes.**
27. **No.** `input.js` only drags **Fire** (Skill is tap-only), leaving Fire dead; A↔B passes cheese 3 pts. **Fix:** Fire tap-passes/drags throw; bonus needs distinct teammates (A→B→C).
28. **No.** At 332/s run speed, 3,600 wide adds 5.4s jogging post-respawn. **Fix:** Reuse 3,000 width.
29. **No.** Sound first burns turns on unbuilt assets. **Fix:** Starters → enemies/stage → Ninth Bell → sound → 1v1 bot → online → 3v3 bot.

## Missing (3)
1. **Multi-enemy marks & lock-on (`marks.js`/`weapons.js`):** Refactor single `g.mk`/`g.b` for enemy arrays and sticky nearest-target aim.
2. **Phone crouch feel (`input.js`):** Down-stick (`dy>R*.45`) overlaps platform drop; add visual crouch cue + 0.15s low-hitbox grace.
3. **Team picker (`menu.js`):** `CREW` hardcodes 3 heroes; need 3-slot selector for 6 heroes/7 weapons.
