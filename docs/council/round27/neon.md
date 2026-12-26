# Round 27 — Composition & Motion

## Player remarks (except 5)

**1. Checkpoints & "0 left" (p1)**
Every cleared stage saves; on defeat show one crimson `Retry stage N` (top-right, 160×48px) and move `Rewind to stage 7` to Expedition. In `rushClock()`, check `nobody()` before `left<=0` and halt shots/kills when `g.timeup` fires so late hits cannot show `0 left` + `All beaten`. Stop `drawHud` on `state==='done'`. *Risk:* deep rewind strands weak builds; keep it one tap away on Expedition.

**2. Missing phone controls (p2)**
p2 has touch floor height (`71%`), yet all of `drawHud` vanished—`hud()` aborted before blitting `hudLow` or `touch.on` dropped. Detect `any-pointer:coarse || maxTouchPoints>0`, add Options `Controls: Auto/Touch/Keys`, wrap each `hud()` block in `try/catch`, and rebuild `hudLow` on context restore. *Risk:* touchscreen laptops show pads unless `Auto` yields on `keydown`.

**3. Transitions & motion**
Screens: fade out 110ms `ease-out`; slide up 12px + fade in 180ms `cubic-bezier(0.22,1,0.36,1)`.
Card pick: cards fan up (+28px, 45ms stagger, 220ms `cubic-bezier(0.2,0.9,0.3,1)`). Tap lifts picked card 14px to `scale(1.06)` (140ms `ease-out`) with a 180ms gold sheen, drops others 16px to opacity 0 (160ms), pops family pips (`scale 1.35→1`, 200ms), enters combat at 360ms.
Buttons press `scale(0.95)` (60ms/140ms); drawers scale `0.94→1` (180ms). *Risk:* slow commits drag farming; cap at 360ms, skip under reduced motion.

**4. Help signs & rewards**
Add a 44×44px circular `?` button (`info` icon) to Harbour, Expedition, Challenge, Cards, Story, Shop headers. Tapping opens a 540×300px slate drawer with full plain-English rules and exact numbers (checkpoints, redraws, 3/5/7 family steps, Challenge caps 12/24/∞, XP track)—no advice. On `earn()`, fly coin/XP chips to purse (320ms `ease-in-out`, 280ms counter roll); on `opened_()`, state where the unlock lives (*"Starter Cores were fitted to your team; swap them on any hero's page."*). *Risk:* dense walls; use 3–4 icon-headed lines.

**6. Moving Expedition stages**
Two linked arenas per normal/hard stage (below). *Risk:* sprints feel dead; keep bridges ~1.1s and pause clock.

**7. Story stars**
Show `★ Clear · ★★ No hero falls · ★★★ Under M:SS` (`L.target`) in Story's selected-stage footer and end screen; stagger earned stars 160ms (`scale 1.4→1`). *Risk:* crowded 844×390 cards; keep wording in footer, stars only on cards.

**8. Intro opening**
Before Step 1 (`move`), run a 3.2s beat: camera pans 240px right (0–1400ms `ease-in-out`), Rhea walks `x=1620→1800` (900–1900ms), raises pistol with voiced banner (*"Rhea: The quay went quiet. Let's see why."*, 1600–3100ms), then stick fades in (250ms). Tap skips. *Risk:* slows retests; keep `Skip` live from 0ms.

**9. Non-square menus**
Spatial landmarks over live parallax (below); paid art drops in later. *Risk:* unclear hits; enforce crisp labels and ≥44×44px targets.

**10. Phone freezes (p3, p4)**
Both froze the frame Rhea became `Stunned` in Challenge. Under `Long stuns` (`p.stun=1.5s`), `drawDaze()` (`stunfx.js`) computes `since=STUN.hero-p.stun` (`-0.5`), indexing `DAZES[id]` negatively → `TypeError` → `frame()` never calls `requestAnimationFrame`. Fix `since=Math.max(0,(p.stunFull||STUN.hero)-p.stun)` and schedule `requestAnimationFrame(frame)` at the top of `frame()` inside `try/catch`. *Risk:* hides dev errors; log each unique error once.

**11. PC Expedition bug (p5)**
Replace `.exppic`'s split vertical strip and `.expinfo`'s empty void with one landscape vista (`max-height:520px`), boss bust anchored bottom-right (no seam), and the stage trail across the vista. *Risk:* clipped faces; store per-boss `fx/fy` anchors.

**12. Challenge Penalties & Pacts**
Separate circular Penalties from diamond Pacts plus a live readout bar (below), stating *"Each Pact needs 4 Penalty points; max 3 Pacts."* *Risk:* compact tokens hide numbers; tapping any token shows full numbers and `−`/`+` in the readout bar.

## Priorities & NOT to do

**Top 3:** (1) Stun-freeze crash, HUD guard, `0 left`/checkpoint fix (10, 2, 1); (2) Non-square Harbour/Expedition/Challenge, PC fix, `?` drawers (9, 11, 12, 4); (3) 2-scene Expedition flow + card/screen motion (6, 3).
**Do NOT:** add play tips, coloured borders, 3-arena 60s sprints, or wait on paid paintings.

## Remark 6: 60s Expedition flow

- **Normal (2 scenes, `w=3520`):** Scene 1 (`160–1600`, front wave), 440px bridge (`1600–2040`, ~1.1s run), Scene 2 (`2040–3480`, back wave). Clearing Scene 1 dissolves right gate to gold (450ms), **pauses the 60s clock** (amber pulse + `"Go →"`), frees camera. Crossing `x=2160` shuts Scene 2's violet gates (350ms), glides camera 450ms `ease-out`, shifts tint/props, resumes clock.
- **Hard (2 scenes, 3 waves):** 1 front wave, `15% HP` light mote at `x=1820`, then 2 elite waves.
- **Boss (1 scene, `w=1760`):** 220px walk-in (0.8s, clock paused until `walkin=0.9s` lands), then straight fight.

## Remarks 9 & 12: 844×390 layouts (no grids, ≥44px hits)

- **Harbour:** Full-bleed harbour parallax. Top strip (`y=6–46`): `Splotl` (`x=14`), XP pill (`x=116–376`, `"Next: Nyra, 900/1,200 XP"`, tap for ladder), Purse+`?`+Options (`x=600–830`). Three bobbing landmarks (2.4s, ground shadows): **Expedition** left pier (`x=36–270,y=104–266`, sail pennant, compass, `"Ch. 1, Stage 9"`, `"60s · pick cards"`), **Story** center bridge (`x=316–524,y=140–252`, arched medallion, `"2 of 5"`), **Challenge** right tower (`x=564–808,y=96–266`, circular boss crest, `"Best: 9 pts"`, `"Custom rules · 3:30"`). Curved bottom dock (`y=326–384`): 4 pills (`Heroes 4/6`, `Shop` with coin glint when affordable, `Versus`, `Training`, `116×46px` each).
- **Expedition:** Full-bleed chapter vista (`30%` vignette). Top (`y=6–46`): Back, title, `?`, 6 pennant tabs `1–6` (44×44px hits), Deck `0/48`, Purse. Left-top (`x=18,y=54–110`): chapter name, summary (*"60s stages, 1 card each, checkpoint every clear"*), rule. Center (`x=24–560,y=120–304`): S-curved dotted path of circular nodes (`30px` normal, `38px` skull hard, `46px` boss; active pulses gold 1.2s). Right (`x=576–826,y=64–312`): boss bust anchored to dock line. Bottom (`y=326–384`): 3 circular portraits (44px), quiet `Rewind`/`Give up`, crimson `Start/Stage N` (`164×48px`).
- **Challenge:** Darkened boss vista (`45%`). Top (`y=6–46`): Back, title, `?`, Purse. Left rail (`x=14–184,y=54–314`): 4 pill-crests (56px tall, boss face+best; active shifts +10px right, 150ms `ease-out`). Right (`x=198–830`): **Penalties** (`y=52–152`, 15 circular `44×44px` medallions, level pips), **Pacts** (`y=160–240`, 11 diamond `44×44px` seals, dimmed/locked until open), **Readout bar** (`y=248–312,632×62px`) showing last-tapped title, numbers, lock rule, `−`/`+` (44×44px). Bottom (`y=326–384`): Point Dial (`pts/cap`), Clock (`3:30`), Coin+XP, mini team, `Clear`, `Start` (`126×46px`).

## Other picture bugs

- **p1:** Canvas HUD (`0.0 All beaten`, `TIME IS UP`, portraits, `89%/3/1.1`) bleeds behind `#done`; bar legend clips off-screen.
- **p2:** Rhea's green HP bar blends into the green-gold platform ledge.
- **p3/p4:** Violet gates cut behind Mute and portraits; `fxBar` sits in the phone gesture-bar zone; overlapping AoE rings hide Rhea; left stick overlaps quay stonework (p4).
- **proposal-harbour.png:** `900/1,200 Nyra` lacks `"Next:"`; Shop's red square is cryptic; Settings button is taller than purse pill.
