# Round 27 — Composition & Motion

## Player remarks (except 5)

**1. Checkpoints & "0 left" (p1)**
Every cleared stage saves; defeat shows one crimson `Retry stage N` (top-right, 160×48px), moving `Rewind to stage 7` to Expedition. In `rushClock()`, check `nobody()` before `left<=0` and freeze shots/kills on `g.timeup` so late hits never show `0 left`+`All beaten`. Stop `drawHud` on `state==='done'`. *Risk:* buried rewind strands weak builds.

**2. Missing controls (p2)**
p2 has touch ground height (`71%`), yet `drawHud` vanished—`hud()` aborted before blitting `hudLow` or `touch.on` dropped. Detect `any-pointer:coarse || maxTouchPoints>0`, add Options `Controls: Auto/Touch/Keys`, wrap each `hud()` group in `try/catch`, rebuild `hudLow` on context restore. *Risk:* touch laptops show pads unless `Auto` yields on keys.

**3. Transitions & motion**
Screens fade out 110ms `ease-out`; incoming rises 12px + fades in 180ms `cubic-bezier(0.22,1,0.36,1)`. Card pick fans up +28px (45ms stagger, 220ms `cubic-bezier(0.2,0.9,0.3,1)`); tap lifts picked card 14px to `scale(1.06)` (140ms `ease-out`) with 180ms gold sheen, drops others 16px (160ms), pops family pips (`1.35→1`, 200ms), starts at 360ms. Buttons press `scale(0.95)` (60ms/140ms); drawers scale `0.94→1` (180ms). *Risk:* slow commits drag farming; cap 360ms, skip on reduced motion.

**4. Help signs & rewards**
Add a 44×44px circular `?` (`info`) to Harbour, Expedition, Challenge, Cards, Story, Shop headers; tap opens a 540×300px slate drawer with full plain-English rules and numbers (checkpoints, redraws, 3/5/7 steps, Challenge caps 12/24/∞, XP track)—no advice. On `earn()`, fly coin/XP chips to purse (320ms `ease-in-out`, 280ms roll); on `opened_()`, tell where it lives (*"Starter Cores fitted to your team; swap on any hero's page."*). *Risk:* dense walls; use 3–4 icon lines.

**6. Dynamic Expedition stages**
Two linked arenas per normal/hard stage (below). *Risk:* dead sprints; keep bridge ~1.1s, pause clock.

**7. Story stars**
Show `★ Clear, ★★ No hero falls, ★★★ Under M:SS` (`L.target`) in Story's footer and end screen; stagger stars 160ms (`1.4→1`). *Risk:* tight cards; wording in footer, stars on cards.

**8. Intro opening**
Before Step 1 (`move`), play 3.2s: camera pans 240px right (0–1400ms `ease-in-out`), Rhea walks `1620→1800` (900–1900ms), raises pistol with voiced banner (*"Rhea: The quay went quiet. Let's see why."*, 1600–3100ms), stick fades in (250ms); tap skips. *Risk:* slows retests; keep `Skip` from 0ms.

**9. Non-square menus**
Spatial landmarks over parallax (below); paid art drops in later. *Risk:* unclear hits; keep crisp labels and ≥44×44px hits.

**10. Phone freezes (p3, p4)**
Both froze the frame Rhea got `Stunned` in Challenge: under `Long stuns` (`p.stun=1.5s`), `drawDaze()` (`stunfx.js`) computes `since=STUN.hero-p.stun` (`-0.5`), indexing `DAZES[id]` negatively→`TypeError`→`frame()` stops calling `requestAnimationFrame`. Fix `since=Math.max(0,(p.stunFull||STUN.hero)-p.stun)` and schedule `requestAnimationFrame(frame)` first inside `try/catch`. *Risk:* hides dev errors; log once each.

**11. PC Expedition bug (p5)**
Replace `.exppic`'s split strip and `.expinfo`'s void with one landscape vista (`max-height:520px`), boss bust bottom-right (no seam), stage path across scene. *Risk:* clipped faces; store per-boss `fx/fy` anchors.

**12. Challenge Penalties & Pacts**
Separate circular Penalties from diamond Pacts plus readout bar (below), stating *"Each Pact needs 4 Penalty points; max 3 Pacts."* *Risk:* hidden numbers; tap any token for numbers and `−`/`+`.

## Priorities & NOT to do
**Top 3:** (1) Stun-freeze, HUD guard, `0 left`/checkpoint (10,2,1); (2) Non-square Harbour/Expedition/Challenge, PC fix, `?` drawers (9,11,12,4); (3) 2-scene Expedition, card/screen motion (6,3).
**Do NOT:** play advice, coloured borders, 3-arena 60s sprints, waiting on paid art.

## Remark 6: 60s Expedition flow
- **Normal (`w=3520`, 2 scenes):** Scene 1 (`160–1600`, front wave), 440px bridge (`1600–2040`, ~1.1s), Scene 2 (`2040–3480`, back wave). Clearing Scene 1 dissolves its right gate to gold (450ms), **pauses 60s clock** (amber pulse, `"Go→"`), frees camera. Crossing `2160` shuts Scene 2's violet gates (350ms), glides camera 450ms `ease-out`, shifts tint/props, resumes clock.
- **Hard (2 scenes, 3 waves):** 1 front wave, `15% HP` light mote (`x=1820`), 2 elite waves.
- **Boss (`w=1760`, 1 scene):** 220px walk-in (0.8s, clock paused until `walkin=0.9s` lands), straight fight.

## Remarks 9 & 12: 844×390 layouts (no grids, ≥44px hits)
- **Harbour:** Full-bleed parallax. Top (`y=6–46`): `Splotl`, XP pill (`x=116–376`, `"Next: Nyra, 900/1,200 XP"`, tap for ladder), Purse+`?`+Options (`x=600–830`). Three bobbing landmarks (2.4s, shadows): **Expedition** pier (`36–270,104–266`, sail pennant, compass, `"Ch.1 Stage 9, 60s, cards"`), **Story** bridge (`316–524,140–252`, arch medallion, `"2/5"`), **Challenge** tower (`564–808,96–266`, boss crest, `"Best: 9 pts, 3:30"`). Curved dock (`y=326–384`): 4 pills (`Heroes 4/6`, `Shop` glint, `Versus`, `Training`, `116×46px`).
- **Expedition:** Full-bleed vista (`30%` vignette). Top (`y=6–46`): Back, title, `?`, 6 pennant tabs `1–6` (44×44px), Deck `0/48`, Purse. Left-top (`18,54–110`): chapter name, *"60s stages, 1 card each, checkpoint every clear"*, rule. Center (`24–560,120–304`): S-curved dotted path of circular nodes (`30px` normal, `38px` skull, `46px` boss; current pulses gold 1.2s). Right (`576–826,64–312`): boss bust anchored to dock. Bottom (`326–384`): 3 portraits (44px), `Rewind`/`Give up`, crimson `Start/Stage N` (`164×48px`).
- **Challenge:** Darkened boss vista (`45%`). Top (`y=6–46`): Back, title, `?`, Purse. Left (`14–184,54–314`): 4 pill-crests (56px tall, boss face+best; active shifts +10px, 150ms `ease-out`). Right (`198–830`): **Penalties** (`y=52–152`, 15 circular `44×44px` medallions, pips), **Pacts** (`y=160–240`, 11 diamond `44×44px` seals, locked dimmed), **Readout** (`y=248–312,632×62px`, title, numbers, lock rule, `−`/`+` 44×44px). Bottom (`326–384`): Point Dial (`pts/cap`), Clock (`3:30`), Coin+XP, team, `Clear`, `Start` (`126×46px`).

## Other picture bugs
- **p1:** Canvas HUD (`0.0 All beaten`, `TIME IS UP`, portraits, `89%/3/1.1`) bleeds behind `#done`; bar legend clips off-screen.
- **p2:** Rhea's HP bar blends into platform ledge.
- **p3/p4:** Violet gates cut Mute/portraits; `fxBar` hits gesture-bar zone; AoE rings hide Rhea; stick overlaps quay stonework (p4).
- **proposal-harbour.png:** `900/1,200 Nyra` lacks `"Next:"`; Shop's red square is cryptic; Settings taller than purse.
