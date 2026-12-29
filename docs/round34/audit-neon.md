# Round 33 Code Audit (`f6685a7..1b22e1d`)

Reviewed commit `1b22e1d` against `f6685a7` across `prototype/` and `server/`, checking Sia's Crown Points, partner Mara, outfits, cards/chances/bonds, the third skill button, save migration, and online Versus snapshots.

---

## Bugs

### 1. [HIGH] `P.worn` collides between Titles (string) and Outfits (object)
- **Where:** `prototype/progress.js:6,8,11`, `prototype/skins.js:5,7`, `prototype/titles.js:20,22-24`, `prototype/room.js:61`, `prototype/versus.js:7`
- **Scenario -> Wrong result:**
  1. An existing player wearing any Title (`P.worn === 'pier'`, or any player who equips a title via `titles.js:20,24`) loads Round 33. `progress.js:11` runs `P.worn = P.worn || {}`, which leaves the truthy string `'pier'` intact. When the player buys Sia's Emerald outfit for 800 coins (`progress.js:25`), `wearSkin('ilvara', 'emerald')` (`skins.js:7`) executes `P.worn['ilvara'] = 'emerald'` on a string primitive, which silently fails in sloppy mode. `wornSkin('ilvara')` returns `''`. The shop deducts 800 coins and displays `"Sia wears Emerald now."` (`pages.js:40`), yet the outfit cannot be equipped while any title is worn.
  2. Conversely, a fresh player (`freshPlan()` sets `worn: ''`) has `P.worn` coerced to `{}` by `progress.js:11`. On the Titles page (`titles.js:24`), `P.worn ? titleBar(P.worn) : el('i','','No title')` treats `{}` as truthy and renders blank instead of `"No title"`, and `room.js:61` sends `title: {}` when joining Versus.
  3. Equipping or removing any title (`titles.js:20,24`) overwrites `P.worn` with a string, wiping all equipped outfits.
- **Smallest fix:** Give outfits their own field `P.dress` (`dress: {}`, `skins: []`, `pal: 'mara'` in `freshPlan()`). In `progress.js:11`, migrate any Round 33 object save with `if (P.worn && typeof P.worn === 'object') { P.dress = P.worn; P.worn = ''; } P.dress = P.dress || {};`, and switch `skins.js:5,7` to read/write `P.dress`.

### 2. [HIGH] `Quay Walk` (`quay`) and `Low Pass` (`wake`) never trigger on their own
- **Where:** `prototype/cards.js:248` (handlers at `prototype/cards.js:229-230`)
- **Scenario -> Wrong result:** Start an Expedition and pick `Quay Walk` (`crown`/`dash`) or `Low Pass` (`tug`/`dash`) while holding `< 3` Footwork (`dash`) cards and none of the older `step`-hook cards (`running`, `quick`, `shadow`, `open`, `cut`, `low`, `bowl`). `cards.js:248` only registers `when('step', ...)` when `n.dash>=3||has.running||has.quick||has.shadow||has.open||has.cut||has.low||has.bowl`. Because `has.quay` and `has.wake` are missing from that guard, `hook('stride', me())` is never called — running 4 m throws 0 extra crown points and fires 0 tugboat shots (verified via Node: `quayAlone: {hasStep: false, spikes: 0}`, `wakeAlone: {hasStep: false, palShots: 0}`).
- **Smallest fix:** Add `||has.quay||has.wake` to the `if (...)` guard in `prototype/cards.js:248` (or guard on `g.on.stride||has.low||has.bowl`).

### 3. [HIGH] Sia's Crown Points stop dead in mid-air inside 3v3 Bases underground tunnels
- **Where:** `prototype/crown.js:23-24` (compare `prototype/skills.js:33`)
- **Scenario -> Wrong result:** In 3v3 Bases, Sia drops into an underground sluice tunnel (`p.y = BASES.depth = 800`, so a thrown point spawns at `y ≈ 747 > FLOOR - 4 = 556`) and presses Skill to throw a point at a rival 300 units away. `crown.js:23` uses `||` instead of a Bases ternary: `q.y>FLOOR-4 || ... || (g.pvp&&g.pvp.bases&&baseWall(q.x,q.y))`. On the very first 120 Hz tick (`go = 12.5`), `q.y > FLOOR - 4` is immediately true, forcing `q.st = 1` and halting the point in mid-air 36 units from Sia (verified via Node: `{x: 1336, y: 748, st: 1, go: 13}` when rival is at `x = 1600`). In addition, `crown.js:24` checks `if (q.y >= FLOOR - 6) { q.y = FLOOR - 6; q.fall = 0; }`, so any point that detaches from a killed rival inside a tunnel snaps upward through the ceiling to `y = 554`.
- **Smallest fix:** Match `flyGlass` (`skills.js:33`) in `crown.js:23`: replace `q.y>FLOOR-4||...||(g.pvp&&g.pvp.bases&&baseWall(q.x,q.y))` with `(g.pvp&&g.pvp.bases?baseWall(q.x,q.y):q.y>FLOOR-4)||q.go>N.points.reach*1.25||q.y<-300`, and use `const floor=(g.pvp&&g.pvp.bases&&q.y>FLOOR?BASES.depth:FLOOR)-6;` for both `q.fall = q.y < floor` and line 24's landing clamp.

### 4. [MEDIUM] Sia's Crown-Point damage reduction (3% per point) never applies in PvP
- **Where:** `prototype/duel.js:47` (compare `prototype/player.js:3`, `prototype/data.js:88`)
- **Scenario -> Wrong result:** In 1v1, Brawl, or 3v3 Bases, Sia stands with all 5 points on her crown (`crownLeft() === 5`, which should reduce incoming damage by 15% per `data.js:88`). Incoming PvP hits go through `pvpDamage` -> `softer(d)` (`duel.js:40-47`), never `hurt()` (`player.js:3`). Because `softer(d)` only applies Tali's `g.haven`, Sia takes identical damage with 5 points on her crown as with 0 points (verified via Node: `4.3776` HP lost in both cases).
- **Smallest fix:** Update `duel.js:47` to `const softer=d=>d*(g.haven>0?1-PVP.haven:1)*(me().id==='ilvara'?1-N.points.guard*crownLeft():1);`.

### 5. [MEDIUM] Hold-to-recall is silently dropped when hitstop/slowdown overlaps the 0.28 s hold window
- **Where:** `prototype/input.js:7`, `prototype/crown.js:10`, `prototype/player.js:33`
- **Scenario -> Wrong result:** Sia has 2 points stuck in a boss (`crownLeft() === 3`) and the player presses and holds Skill (`E` or touch `buddy`) to recall early. Frame 0 fires `input.buddy = true`, throwing a 3rd point and setting `g.tossT = g.t + 0.26` (game time). `skillHold()` (`input.js:7`) counts `N.points.hold * 1000` (280 ms) on wall-clock `performance.now()` and emits a single-shot `input.recall = true` with `heldAt = -1`. If even one Worldender hitstop (`0.03 s`), Burst hitstop (`0.03–0.06 s`), or elite `lastBlow` slowdown occurs during those 280 ms, `g.t` is still `< g.tossT` when `input.recall` fires; `crownSkill(m, 1)` (`crown.js:10`) returns early on `g.t < g.tossT`, consuming and discarding the one-shot recall so continuing to hold the button does nothing.
- **Smallest fix:** In `prototype/crown.js:10`, only gate throws on `g.tossT`: `if (m.cd > 0 || !call && g.t < g.tossT) return;`.

### 6. [MEDIUM] Online snapshots never reconcile local crown-point positions/state and omit `g.st` stack counts
- **Where:** `prototype/duel.js:88-93,111-113`
- **Scenario -> Wrong result:**
  1. In online Versus, `takePoints(L=[], all)` (`duel.js:91`) checks `same = my.length === L.length && my.every((q, i) => (q.st === 2) === (L[i][3] === 2))` for the local player (`!all`). If a thrown point sticks in a moving rival on the server (`st: 1` at `x = 600`) while missing and landing on the floor on the client (`st: 1` at `x = 1600`), `same` is still `true`, so `takePoints` returns early forever and never corrects the point's position, `st` (`0` vs `1`), or `age` until recall.
  2. `snapMatch` (`duel.js:88-89`) sends `v.pride` (duration via `GKEYS`) but never sends `v.st` (stack count). If `takePoints` replaces `g.spikes` after a 0.5 s desync once the server already absorbed returning points, `v.pride` turns on via `GKEYS` while `v.st.pride` remains `0`, causing the local HUD to display 1 stack instead of the actual 2–5 stacks.
- **Smallest fix:** In `duel.js:91`, include state and distance checks when `!all` (or gently blend `x, y, age` for matching indices even when `same` is true), and include `st` (or `st.pride`) in `snapMatch`/`applySnap`.

### 7. [MEDIUM] In 3v3 Bases, Sia's points survive death/respawn and throwing points does not break quiet healing
- **Where:** `prototype/bases.js:55,74`, `prototype/crown.js:10`
- **Scenario -> Wrong result:**
  1. In 3v3 Bases, Sia throws 5 points at Base B (`x ≈ 3248`) and dies (`p.ko = 5`). Because crown points never expire on their own and `bases.js:74` does not clear `v.spikes` on respawn, Sia respawns at home (`x = 104` or `6392`) with 0 points on her crown (missing her passive DR) and can press Skill at spawn to whip all 5 fully ripe points 3,144 units across the map at > 6,000 u/s.
  2. `bases.js:55` checks `actions = p.n + v.hits + (v.casts || 0) + v.ults` to reset the 3 s quiet-healing timer (`5% HP/s`). Throwing crown points (`crown.js:10`) never increments `g.casts` (only recall calls `skillUsed`), so Sia can stand off-cooldown throwing all 5 points at rivals without ever interrupting quiet healing.
- **Smallest fix:** Clear `v.spikes = []` on respawn in `prototype/bases.js:74`, increment `g.tosses = (g.tosses || 0) + 1` in `crown.js:10` (reset to `0` in `newGame`), and add `+(v.tosses || 0)` to `actions` in `prototype/bases.js:55`.

### 8. [LOW] Emerald Sia's portrait framing (`q.low`) is skipped on the Hero page
- **Where:** `prototype/menu.js:30` (compare `prototype/portraits.js:46`, `prototype/menu.js:39`)
- **Scenario -> Wrong result:** When Sia wears Emerald, `portrait('ilvara', 'po')` stores her canvas record under `POR.all['poilvara-emerald']` (`where + lookId(id)`). `teamBar()` (`menu.js:30`) still looks up `POR.all['po' + save.view]` (`'poilvara'`), leaving `POR.all['poilvara-emerald'].low` unset. `paintPortrait` (`portraits.js:65`) then computes `room = H * (1 - 0)` instead of stopping above the name/Team footer, so Emerald Sia's portrait drops behind the Hero page text block.
- **Smallest fix:** Change `POR.all['po'+save.view]` to `POR.all['po'+lookId(save.view)]` in `prototype/menu.js:30`.

### 9. [LOW] Crown 4's team-wide `pride` buff stays dimmed on the HUD and labeled as Sia-only
- **Where:** `prototype/hud.js:93,106`, `prototype/cards.js:131,149`
- **Scenario -> Wrong result:** With 4 Crown cards (`cards.js:149`), Sia's `pride` DMG bonus applies to the whole team, but `EFF.pride.self` is `1`. When Sia recalls and swaps to a teammate, `FXOF()` (`hud.js:106`) dims the `pride` buff icon (`dim: true`) and tapping it (`hud.js:93`) reads `"Sia: DMG +35%."` instead of `"Team: ..."`.
- **Smallest fix:** Add `change('prideall', () => 1)` under `n.crown >= 4` (`cards.js:131`) and treat `E.self && !(id === 'pride' && tw('prideall', 0))` in `hud.js:93,106`.

### 10. [LOW] Bot AI early-recall branch in 1v1/Brawl sends `q.buddy` instead of `q.recall`
- **Where:** `prototype/duel.js:82`
- **Scenario -> Wrong result:** `if (d < 760 && m.cd <= 0 && (crownBot() || pointsOut().length && crownLeft() <= 2 && Math.random() < .15)) q.buddy = true;`. When `crownLeft()` is `1` or `2`, setting `q.buddy = true` only throws another point (it never recalls; recall requires `q.recall = true`), making that branch either redundant with `crownBot()` (when in reach) or a wasted `"Too far away"` message (when out of reach).
- **Smallest fix:** Set `q.recall = true` for the early-recall branch (`else if (d < 760 && m.cd <= 0 && pointsOut().length && crownLeft() <= 2 && Math.random() < .15) q.recall = true;`).

---

## Improvements (max 8)

### 1. [MEDIUM] Avoid throwing an unwanted unripe point when holding Skill to recall
- **Where:** `prototype/input.js:7,10,12`, `prototype/crown.js:10-12`
- **Scenario -> Result:** Sia has 3 ripe points in a boss and 2 left on her crown; the player holds `E` (or touch Skill) to recall immediately before the boss moves. Because `input.buddy = true` fires on press before the 0.28 s hold threshold, Sia always throws a 4th unripe point first and waits 0.28 s before recalling.
- **Smallest fix:** When `me().id === 'ilvara'` and `crownLeft() > 0 && pointsOut().length > 0`, fire `input.buddy` on release (if held `< N.points.hold`) and `input.recall` at `N.points.hold`, keeping instant press-to-throw when `pointsOut().length === 0` or `crownLeft() === 0`.

### 2. [LOW] Give visual/text feedback when pressing Mara's Partner button with no enemy present
- **Where:** `prototype/pal.js:8-9`, `prototype/hud.js:51-52`
- **Scenario -> Result:** With 4+ Tugboat cards, pressing `R` or tapping the Partner button while crossing between scenes or right as a wave clears silently does nothing while the button still looks fully lit and ready.
- **Smallest fix:** In `usePal()` (`pal.js:9`), if `!someone()` (when `g.pal && g.pal.act && g.pal.cd <= 0 && g.pal.on <= 0`), show `g.msg = {t: .9, s: 'No enemy here'}` like `useSkill()` does for Sia/Oren.

### 3. [LOW] Clarify Sia's skill text on point ripening (`"on the ground"`)
- **Where:** `prototype/data.js:88`
- **Scenario -> Result:** Sia's skill text says `"up to 75% after 5 s on the ground"`, which can mislead players into thinking points stuck inside an enemy do not grow hotter, whereas `crown.js:24` ripens all `st === 1` points (both stuck in enemies and on the ground).
- **Smallest fix:** Change `"after 5 s on the ground"` to `"after 5 s"` (matching `DESIGN.md`).

### 4. [LOW] Clarify Tugboat 4 cooldown wording
- **Where:** `prototype/cards.js:21`
- **Scenario -> Result:** `"the tugboat shoots for 8 s ... Ready again after 22 s."` reads like 22 s *after* the 8 s ends (30 s cycle), while `pal.js:9,13` starts the 22 s cooldown at activation (14 s wait after 8 s, 10 s after 12 s).
- **Smallest fix:** Change `"Ready again after 22 s."` to `"Cooldown 22 s."` (or `"Ready every 22 s."`).

### 5. [LOW] Play rival Sia's recall cast pose and sound online
- **Where:** `prototype/duel.js:91-92,111`
- **Scenario -> Result:** Online, `duel.js:111` skips `useSkill()` for Sia (`h.id !== 'ilvara'`), and `takePoints` only plays `castFx('toss'); sfx('shard')` on throw — so rival Sia's recall has no animation or audio cue.
- **Smallest fix:** In `takePoints(L, all)` (`duel.js:92`), when `all && me().id === 'ilvara' && L.some(s => s[3] === 2) && !my.some(q => q.st === 2)`, call `castFx('skill'); sfx('skill');`.

### 6. [LOW] Step tugboat shot visuals with `dt` instead of hardcoded `1/60` inside `drawPal`
- **Where:** `prototype/pal.js:21`
- **Scenario -> Result:** `drawPal` increments `q.t += 1/60` per render frame, so on 120 Hz/144 Hz screens the tugboat tracers hit twice as fast as the actual `0.22 s` damage delay, and they keep flying while the game is paused.
- **Smallest fix:** Advance `vis().tug` using `dt` in `updateSkillFx(dt)` (`skillfx.js:40`) instead of `1/60` inside `drawPal`.

### 7. [LOW] Tint Emerald Sia's portrait glow and floating motes to match her outfit
- **Where:** `prototype/portraits.js:6,69,91`
- **Scenario -> Result:** After buying Emerald for 800 coins, Sia's living portrait still glows crimson (`#8a1f2c`) and floats red gems (`#e8333c`) around her emerald dress.
- **Smallest fix:** Pass `q.look` into `motes` and use an emerald glow/gem tint (e.g. `#106640` / `#22b878`) when `q.look === 'ilvara-emerald'`.

### 8. [LOW] Future-proof `dressUp()` for multiple heroes sharing `anime-moves` / `anime-casts`
- **Where:** `prototype/skins.js:10-13`
- **Scenario -> Result:** `dressed[n]` is keyed only by sheet name `n`, and `dip()` always starts from `PLAIN[n]`. As soon as a second hero gets an outfit in `SKINS`, dyeing the second hero on `anime-moves` or `anime-casts` will overwrite and erase the first hero's dye.
- **Smallest fix:** Dye shared sheets (`anime-moves`, `anime-casts`) in a single loop over all worn skins keyed by the combined outfit signature of all heroes in `SKINS`.

---

## Checked and Found Fine

- **Crown point conservation & loops (`crown.js`, `skills.js`, `cards.js`, `run.js`):**
  - `newGame` resets `spikes`, `tossT`, `luck`, and `pal` between fights, stages, and Challenge scenes (`nextScene`).
  - `crownRain` (Final Decree) spawns exactly `crownLeft()` points, never duplicating beyond `crownAll()`.
  - `Once More` (`again`) sets `extra: 1, boom: 1` and checks `!q.boom` on arrival, so it cannot loop infinitely and never corrupts `crownLeft()` or `pride` stacks.
  - All 5 `lucky()` cards (`again`, `gems`, `cargo`, `anchor`, `flare`) have bounded pity (`Math.ceil(1.5 / p)`), reset their counter on both random and pity triggers, and cannot self-loop (`cardBusy` guards `flare`; `cardDamage` passes `s = null` so `anchor` cannot re-trigger `hit`).
  - `Last Look` (`gate`) checks `!old.dead` and calls `callPoints(old, 1, 1)` (`away = 1`), so it does not double-trigger `skill` cards or fire on Sia's death.
- **Card numbers & family rules (`cards.js`, `collection.js`, `pages.js`, `titles.js`):**
  - All 13 new cards and both bond families (`crown` 2/4, `tug` 2/4/6) interpolate their text from `CHANCE` and `PAL()` and match their rule implementations (aside from the missing `quay`/`wake` step guard in Bug #2).
  - `stepsOf(k)` / `upTo(k)` replaced hardcoded 3/5/7 across `cards.js`, `pages.js`, `collection.js`, and `pal.js`; `drawCards` guarantees 1 Mara card per offer while unowned Mara cards remain, and gracefully stops forcing once all 7 are owned.
  - Old `P.run` saves without `.pal` cleanly treat the running chapter as having no partner (`cardPool` excludes Mara cards; `palStrip` and `partnerPage` display the appropriate message).
  - `Card Shark` (`titles.js:8`) dynamically uses `CARDS.length` (61), and `Family Business` / `Lucky Seven` remain valid.
- **Shop & coins (`progress.js`, `skins.js`, `pages.js`):**
  - `buy()` enforces `mayBuy()` (prevents double-buy, enforces 800-coin cost and Sia's 2350 XP unlock gate); Harbour's shop highlight (`pages.js:23`) sensibly excludes cosmetics so players are not nagged.
- **Touch layout on small phones (`hud.js`, `input.js`, `view.js`, `style.css`):**
  - Verified button coordinates across 9 viewports down to `320×568` portrait and `568×320` landscape: `CTL.pal` (`[224, 172, 40]`) clears `buddy` by `24.2` units (`8.2` units even including Sia's floating crown pips), `fire` by `39.9`, `ult` by `55.4`, and `jump` by `64.1`, with zero overlap against `fxBar` on landscape or portrait touch layouts.
  - Existing players with customized `save.ctl` cleanly inherit default `CTL.pal` and can move/resize it in Edit mode.
  - `style.css` hides `.palstrip span` on narrow landscape phones (`<= 1000px`) and stacks `.famview.withpal` to 1 column on portrait phones (`<= 760px`).
- **Server & Workshop integration (`server/rules.js`, `server/rooms.js`, `prototype/lab-box.js`, `prototype/lab.js`):**
  - `server/rules.js` loads `crown` and `pal` in correct global order and runs Sia's throws, recalls, and snapshots cleanly in Node; `server/rooms.js:29` forwards `recall`; `lab-box.js` and `lab.js` updated cleanly from `verdict` to `points`; no user-facing `"Ilvara"` strings remain.
  - `anime-moves`, `anime-casts`, `win-ilvara`, `daze-ilvara`, `live-ilvara-emerald`, and `live-weights.png` (`630×150` = 7×90) match all coordinates in `portraitdata.js`, `cutout.js`, `skins.js`, and `portraits.js`.
