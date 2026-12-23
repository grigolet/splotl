# Round 16 Review — Gemini Neon

## 1. Five Most Valuable Changes (ranked by player impact)

1. **Fix Last Blow visuals & defer corpse destruction (`after-lastblow.jpg`):** In frames 2–7 the elite is already dismembered before `lastBlow` pops (exploding on empty air); frames 5 & 14 slap an `890px`-tall white diamond over a 90%-white screen wash (`fxAll2`); frames 9–19 freeze `"The bell falls silent"` and stack `fxDying` onto `drawLast`.
   - `prototype/bosses.js` `beaten()` (L30) & `prototype/game.js` `stepLast()` (L13–14): when `lastBlow` triggers, set `e.state='dying'` and defer `B.die(e)` (gibs, `mob_die`, `g.msg`) until `q.t >= LASTBANG[q.kind]` so the intact body shudders until the final bang and `fxDying` doesn't double up.
   - `prototype/punch.js` `drawPop()` & `fxAll2()` (L34–39): cap white-cut `star4` radius to `Math.min(140, R*.62)` (not `R*1.35`), cut `fxAll2` to `a < .05` at `.45` alpha (not `.11s` at `.9`), and drop the `return` on L35 after `33 ms` (`a < .033`) so fire opens right away. Move `drawLast()` before `g.foes` in `prototype/view.js` `draw()` (L51).
2. **Boost Reed & Facet contrast on the bright harbour (`after-weapons.jpg` Rows 2–3):** Reed's tracers, flashes, and hits nearly vanish against the pale quay; Facet's 4 frames look static with faint pale bolts, no readable string snap, and tiny `4–10px` shards lost in the sky.
   - `prototype/punch.js` `PUNCH` (L4): raise `reed` `l: 36→52, h: .62→.78, n: 4→7`; `facet` `l: 46→62, h: .7→.85, n: 8→11`.
   - `prototype/gunfx.js` `gunShot()/gunTrail()/gunHit()/gunFlash()` (L11–28) & `prototype/weapons.js` `HIT` (L51): widen Reed tracer `h: 4→5.8, l: 34/46→48/64`, ink `torn()` with `1.6px` `#17463a`, raise `gunTrail` Reed `w: 2.6→4.2, alpha: .5→.8`, and add a `30px` alternating jade jet in `gunFlash('reed')`. Raise `HIT.facet: 36→48`, Facet shards `z: R*(.13+.17)→R*(.18+.23)` with `2.4px` `#2a1150` ink, and stroke Facet's bowstring `4.5px` over `7px` `#2a1150`.
3. **Tone down Worldender opacity & Prism Halo contact flare (`after-weapons.jpg` Rows 4 & 7):** Worldender's `R=230` Supernova leaves 100%-opaque purple/ink billows over the crab's front and claws (frames 1–3); Prism Halo blasts a `~200px`-wide un-inked pastel starburst over the enemy's telegraph zone every frame (frames 3–4).
   - `prototype/shots.js` `drawImpact('world')` (L63–71): wrap billow passes (L65–67) in `alpha(k<.14 ? .95 : Math.max(0, .7*(1-(k-.14)/.6)), ...)`, reduce billow count `15/11→10/7`, and remove the redundant 12-gem loop on L71.
   - `prototype/gunfx.js` `drawBeam()` (L41–44): trim contact rays `l = w*(7.5+2.6*sin) → w*(3.8+1.4*sin)` (`~52px`), muzzle star `b = w*3 → w*2.1`, contact glow `w*5.4 → w*3.4`, and give contact rays a `1.5px` `INK` border.
4. **Sharpen Standing→Firing stances, boot tilt & light-gun recoil (`after-stances.jpg` Cols 1–2):** Standing and firing silhouettes barely differ on Oren, Ilvara, Nyra, and Lumi; Oren's crossbow actually drops (`-5.5→-4.96`) on fire; Tali/Nyra/Lumi's angled feet (`S.f[2]`, `S.b[2]`) hover flat instead of tilting; rapid weapons show almost zero recoil.
   - `prototype/cutout.js` `stand()` (L73–76): deepen fire brace `H = S.H + 3.2*F` (was `1.6`), back foot `S.b[0] - 5.5*F` (was `-3`), lean `+(S.lean>0?.10:.14)*F`, set rifle/crossbow firing grip `gy = (S.g-22)*(1-F) - 7.5*F`, and smoothly fade habit `h` by `Math.max(0, 1-F*5)` (not hard `F<.2`).
   - `prototype/cutout.js` `RECOIL`/`drawnPose()`/`leg()` (L72, L79, L88): bump `reed: .5→.75, tide: .6→.85, prism: .25→.45`; add rapid jitter `gy += (fxr(s.n*7)-.5)*2.4*(s.kick||0)` and beam tremor `lean += Math.sin(t*50)*.022`; apply `r*.55` shin/foot tilt in `leg()` when `Math.abs(r) > .05` so poised toes visibly plant.
5. **Add contact snap to Tidepiercer & Wraith Lantern (`after-weapons.jpg` Rows 5–6):** Riptide enters the crab with almost no readable splash (`HIT.tide=30`, `.24s`, un-inked cyan lines); Lantern's hits are soft rings lost inside its ribbons.
   - `prototype/weapons.js` (L41, L51) & `prototype/shots.js` `drawImpact()` (L73–76): set `HIT.tide: 30→42`, Tide hit life `.24→.32s`, add a `#0f4a78` ink under-ring + `n = big?14:8` droplets; for Lantern shorten pinch `k<.25→k<.16`, add a `#12061f` inked core pop and `n = big?12:7` outward wisps.

## 2. Readability & Phone Stutter Risks

- **Enemy bullets covered during `lastBlow` (`prototype/view.js:51`, `prototype/punch.js:29, 34, 39`):** `drawLast()` draws *after* `g.foes` and `alert`, so white-outs and `drawPop` paint right over live bullets during mid-stage elite kills.
- **2D `G.clip()` on complex curves every frame (`prototype/shots.js:30, 39`):** `plasmaOrb()` clips a 37-vertex sine `blob()` + fills 5 more 37-vertex blobs per orb; `riptide()` clips an 18-vertex cone + draws 30 bezier bands. On mobile 2D canvas, per-frame non-rectangular `clip()` causes major frame drops.
- **Prism Halo draw-call spike (`prototype/gunfx.js:40-44`, `prototype/beamfx.js:23-31`):** 3 sine polylines (`~82` pts each = ~246 `lineTo`s) + `fxBeam`'s 6 noise passes + 3 `fxStream` tiles + 2 glows + 19 stars/rays every frame (~50+ paths/frame on one weapon).
- **Boss `lastBlow` burst (~250+ draw calls/frame) (`prototype/punch.js:30-38`, `prototype/beamfx.js:68`):** 5 overlapping `drawPop`s + `bigBang` (17 billows×4 + 16 spikes + 52 inked shards) + 26 inked `fxStones` + 22 rays + `drawBell`'s `fxDying` all stack simultaneously.
- **Casing/smoke `eff()` churn (`prototype/gunfx.js:30-35`, `prototype/beamfx.js:11`, `prototype/core.js:44`):** High-RoF Reed/Daybreak allocate 16–24 closures/s into `g.rings`, hitting the 34-entry cap and evicting boss `fxCracks`/`fxImpact`/`mobDie` closures (and dropping hits at 40). Move casings to a fixed ring buffer like `SPARKS`.

## 3. Bugs in the New Code

1. **60-second timeout race steals victory (`prototype/game.js:21-23`, `prototype/stage.js:64-68`, `prototype/rush.js:23`):** Killing the last enemy at `59.99s` (or while `S.wait > 0`) happens in `updateShots()` after `updateStage()`. On the next tick `g.t` hits `60.00` and `rushClock()` (L64) fires *before* L68 switches `S.phase='calm'` → `TIME IS UP` defeat with zero enemies left.
2. **Prism Halo charged flash & kick dead (`prototype/weapons.js:32, 35`):** `beamTick()` sets `g.p.big = true` when launching Halo, then `fire()` immediately overwrites `p.big = false` on L35 → charged muzzle star (`shots.js:90`) and `1.9×` camera kick (`shots.js:92`) never run.
3. **Last Blow edge cases (`prototype/game.js:11`, `prototype/menu.js:96`, `prototype/view.js:52`):**
   - Killing two elites together (e.g. Sunstroke/Final Decree in `1-5`, `2-3`, `2-5`) overwrites `g.last` (L11 only guards `kind==='boss'`), re-freezing the screen and dropping the first elite's `bigBang`.
   - Dying during an elite `lastBlow` sets `g.outro.kind='defeated'`, skipping both `menu.js:96` (`!g.outro`) and `stepOutro` → `stepLast` stops, freezing the zoom, dark veil, and mid-blast star for 2 s.
   - `closer()` is only called inside `if(px)` (`view.js:52`), so Look `"Anime"` (`px===0`) gets zero `lastBlow` camera zoom.
4. **Worldender misses jerk the enemy (`prototype/weapons.js:49`, `prototype/punch.js:18`):** `burstOpen()` calls `hitSparks()`, setting `g.b.jar = 1` on the focused enemy even when the plasma ball hits floor/platforms far away.
5. **Leftover sparks/kick leak into retries (`prototype/punch.js:14`, `prototype/core.js:34`):** `SPARKS` and `KICK` are module globals never cleared in `newGame()`, so tapping Again after a `bigBang` carries flying sparks and camera offset into the next 3-2-1 countdown.
6. **Core stack inheritance & HUD mislabel (`prototype/skills.js:41`, `prototype/combat.js:14`, `prototype/hud.js:76`):** `swapTo()` zeroes `g.tempo/deadeye/rush` without clearing `g.st`, and `give()` sets `g[k] > 0` *before* checking `g[k]>0 && g.st[k]` → a second Tempo/Deadeye wearer (or same-tick hit) inherits old max stacks on hit 1. Tapping Catalyst/Volley/Chorus in HUD (`hud.js:76`) prints `me().id` instead of `"Team"` (`E.by` is undefined).
7. **Crosshair & Hero demo mismatches (`prototype/view.js:23`, `prototype/menu.js:69`):** Manual-aim `preview()` stops at platforms for Prism Halo and Wraith Lantern even though both pass platforms (`weapons.js:29, 54`). Hero page `demo()` omits `s.shoot` (hero runs idle habits while firing) and `n` in `drawFlash` (flame never alternates).

## 4. What Is Good and Must Stay

- **Daybreak's kinetic package (`after-weapons.jpg` Row 1, `after-sixty.jpg`):** Alternating jagged flames, torn tracer tails, hopping brass casings, and opposite-aim camera kick feel genuinely chaotic and punchy.
- **Tidepiercer Riptide & Wraith Lantern ribbons (`after-weapons.jpg` Rows 5–6):** Crisp silhouettes that read immediately across 42 ms frames.
- **Daylight between stance knees (`after-stances.jpg` Col 1):** Separating front/back boots on Rhea, Oren, Tali, Ilvara, and Nyra fixed the merged-leg silhouette; keep the distinct hip depths and forward leans.
- **60-second mode & manual-aim crosshair (`after-sixty.jpg`):** Clean chapter/stage selector with Hard tags and boss thumbs, enemy-left counter, amber/red clock urgency, and the smooth-lerping gold-on-lock crosshair (`view.js:25`).
- **Z-order discipline (`prototype/view.js:48-50`):** Drawing `SPARKS` and `g.bits` underneath `g.foes` protects hostile bullets in heavy fire; keep it (and bring `drawLast` below `g.foes` too).
- **8 fixed 4+2 cores & flat-billow direction (`data.js`, `shots.js`):** Zero RNG, readable icons, and replacing Worldender's per-billow gradients with flat discs was the right call.
