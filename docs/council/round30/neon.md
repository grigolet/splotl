# Round 30 — Neon

All measurements ran headlessly against `prototype/` rules in Node (`nice`, `/tmp`). Because parallel workspace edits landed mid-session, all "Old" baselines match `docs/council/round30/brief.md` and the initial read of `data.js`/`duel.js`/`chapters.js`.

---

## A. Difficulty of the Expedition

### Diagnosis (measured)
In `chapters.js`, non-boss HP (`target`) grows only `0.24 → 0.42` (`1.75×`) from stage 1 to 19, while enemy DEF and damage stay flat. Headless runs (`stagebot.js`, `care 0.85`, `fire 0.6`, **no dash**) with chosen decks (`Burst/Skill`, `Haunt/Skill`, `Crystal/Swap`) confirm the inversion:
- **Ch 2:** `2-1` `24.9–28.5 s` (`772–889 DPS`), `2-14` `21.4–31.2 s` (`1,752–2,409 DPS`), `2-19` `23.8–28.2 s`, `2-20` boss `23.6–26.3 s` (`3,842–4,279 DPS`).
- **Ch 3:** `3-1` `30.7–41.3 s` → `3-19` `22.5–31.6 s`. **Ch 4:** `4-1` `42.1–45.6 s` → `4-19` `24.9–27.6 s`.
- **Ch 1 (Daybreak + 2 new Pistols, random cards, no cores, no dash):** `1-1` `4/4` (`36.4–39.8 s`), `1-9` `3/4` (`34.4–55.7 s`), **`1-10` Crab `0/4` (all 60 s timeouts)**—two markless pistols lack Double Bursts and get walled by Crab's `30,000 HP` / `450 DEF`.

### Scaling formulas
For chapter `c ∈ {0..5}`, stage count `n = c ? 20 : 10`, stage index `i ∈ {0..n-1}`, let `u = i === n - 1 ? 1 : i / (n - 2)`.

- **Chapter base HP (`BASE_C`):** `[30, 86, 100, 117, 127, 132] × 1,000` (Ch 1 lowered `36k → 30k` for 2-pistol starters).
- **Non-boss HP (`target`, giving `tough = target / base`):**
  - **Ch 1 (`c = 0`):** normal `BASE_C[0] × (0.21 + 0.16 × u^1.25)`; hard (`i = 5`, full ults) `BASE_C[0] × 0.40`.
  - **Ch 2–6 (`c ≥ 1`):** normal `BASE_C[c] × (0.20 + 0.70 × u^1.45)` (`0.20 → 0.90`, `4.5×` growth matching card DPS scaling); hard 1 (`i = 6`) `BASE_C[c] × 0.42`; hard 2 (`i = 13`) `BASE_C[c] × 0.82`.
- **Boss HP (`health × 1,000`):** **`[19, 165, 110, 155, 155, 185]`** (old: `[30, 100, 106, 148, 174, 218]`). Ch 1 Crab drops to `19k` for random-card pistol clears; Ch 2 Bell rises to `165k`; Ch 5–6 trim raw HP to offset added DEF.
- **Enemy DEF (`change('foe', ...)`):** `e.def = Math.min(750, e.def + Math.round((c === 0 ? 60 : 140 + 20 * c) * u))` (`+0→+60` Ch 1, `+0→+160` Ch 2, up to `+0→+240` Ch 6; hard cap `750` including Ch 3's `+100` rule).
- **Enemy damage (`change('hurt', ...)`):** `v × (1 + (c === 0 ? 0.15 : 0.35) × u)`.
- **Late elites:** In Ch 2–6, replace one regular mob in **scene 2** of stages **16, 18, 19** (`i = 15, 17, 18`) with 1 rotating elite (`['precentor','cantrix','marshal'][(c + i) % 3]`).

### Where HP beats DEF
`combat.js` uses linear DEF (`1 - left`, cap `0.90`). Today's mobs (`120–260 DEF`) are zeroed out by weapon `[DEF Pen]` (`0.14–0.26`), wasting `[DEF Pen]` and `[Haunt]` shred. Adding `+160..+240 DEF` lifts late mobs to `360–500` and bosses to `460–660`, creating a real **20–32% EHP tax** that `[DEF Pen]` and `[Haunt]` counter. Still, **HP must carry ~70–75% of the ramp and DEF must cap at `750`**:
1. Near `900`, linear DEF spikes hyperbolically for low-Pen teams while Haunt/Volley teams stay near `left = 0`, breaking craft parity.
2. Pistols only have `5% DEF Pen`, so Ch 1 needs low DEF (`+60` max).
3. HP scales all six crafts evenly, while moderate DEF adds a meaningful second-half lever.

### Target clear times & verification

| Stage (Ch 2–6 / Ch 1) | Current bot (measured, Ch 2–4) | Proposed bot (measured† / est.) | Target skilled human (chosen deck) |
|---|---|---|---|
| First (`1`) | 25–46 s | 25–42 s (measured) | **20–27 s** |
| Hard 1 (`7` / `1-6`) | 32–53 s | 28–50 s (measured) | **30–38 s** |
| Middle (`10` / `1-5`) | 21–45 s | 23–43 s (measured) | **28–36 s** |
| Hard 2 (`14`) | 21–38 s | 36–55 s (measured at `0.78`) | **38–46 s** |
| Last non-boss (`19` / `1-9`) | 23–32 s | 42–52 s (est. at `0.90` + elite; `0.68` measured `28–36 s`) | **38–46 s** |
| Boss (`20` / `1-10`) | 24–55 s (Ch 1: `0/4`) | 36–54 s (est.; Ch 1 `20k` measured `3/4` `49–56 s`, `19k` est. `4/4`) | **42–52 s** |

*†No-dash bot (`fire 0.6`, `care 0.85`). Skilled humans fire ~80–85% and time swaps/bursts (~1.25× bot DPS).*

---

## B. Weapon Range

### Classes (at most two Long)
Visible field is `34.4 m` (`1,720 u`); half-screen is `17.2 m`; `[Close DMG]` / `[Long DMG]` split at `10 m` (`NEAR = 500 u`).
- **Short (`8.0–9.0 m`):** `Tidepiercer`, `Prism Halo`, `Worldender`. Always `< 10 m`: remove `[Long DMG]`, fold into `[Close DMG]`, and pay clearly with top DPS in each role.
- **Mid (`11.0–13.0 m`):** `Cadet Pistol`, `Reed`, `Wraith Lantern`. Well below half-screen (`17 m`), so standing on the other half avoids all Mid bullets. `Wraith Lantern` keeps `+14% [Long DMG]` to reward holding its `10–13 m` sweet spot; `Reed` uses both (`+14% Close / +8% Long`).
- **Long (`20.0–22.0 m`, max 2):** `Daybreak`, `Facet`. Covers past half-screen without off-screen sniping, trading close DPS for reach.

### Old vs New weapons & measured DPS (`combat.js`, standalone w/ signature hero, vs Dummy DEF 300, no cores)
*Burst weapons show Shot + Burst total. `10 m` uses `Close` (`≤ 500 u`); Max range uses `Long` when `> 10 m`.*

| Weapon (`sig`) | Class | Range Old → New | Shot end at max range | New `dmg` / `rate` / `mag` / `load` / blast | Attribute change (`add`) | Old DPS (Close/Long) | New Close (`6 m`) | New `10 m` | New Max range |
|---|---|---|---|---|---|---:|---:|---:|---:|
| **Worldender** (Ilvara) | **Short** | 21.8 → **9.0 m** (`450 u`) | Explodes for full blast AoE | `1.24` / `1.3` / `8` / `1.8 s` / aoe `2.6 m` (`4.8 m` ch, `65%` splash, ch `1.95`) | `close .25→.28`, `long 0` | 411 / 329 | **514** *(325+188)* | 0 direct *(211 splash)* | **514** (`9 m`) |
| **Tidepiercer** (Nyra) | **Short** | 37.8 → **8.0 m** (`400 u`, drill `10 m`) | Evaporates into mist (last `1.5 m`) | `0.12` / `13` / `78` / `1.4 s` / ch `0.30×3` (`speed 1000`) | `close .10→.20`, `long .06→0` | 244 / 235 | **301** | 0 *(drill hits)* | **301** (`8 m`) |
| **Prism Halo** (any) | **Short** | 18.0 → **8.5 m** (`425 u`) | Beam ends in flare; ring returns at `8.5 m` | `0.17` / `10` / `65` / `1.5 s` / ch `3.0×2` (`beam 425`) | `close .08→.22`, `long .12→0` *(passive stays +8%/+8%)* | 189 / 196 | **267** | 0 | **267** (`8.5 m`) |
| **Reed** (Tali) | **Mid** | 30.0 → **12.5 m** (`625 u`) | Dissolves into jade sparks (last `1.5 m`) | `0.22` / `8.5` / `51` / `1.4 s` / pierces 1 enemy (`speed 1000`) | `close .14`, `long .05→.08` | 159 / 147 | **207** | **207** | **196** (`12.5 m`) |
| **Wraith Lantern** (Lumi) | **Mid** | 27.5 → **13.0 m** (`650 u` path) | Fades to smoke (`+4 m` return after pass-through) | `0.21×2` / `2.6` / `14` / `1.5 s` / Vortex `1.15` (`speed 430`) | `long .14` kept (`10–13 m` sweet spot) | 180 / 205 | **215** | **215** | **245** (`13 m`) |
| **Cadet Pistol** (starter) | **Mid** | 39.0 → **11.0 m** (`550 u`) | Drops slightly & fades (last `1.5 m`) | `0.42` / `4.2` / `16` / `1.2 s` / no mark, no charged (`speed 950`) | `atk 105, cr .20, cd .60, pen .05, hp 20, def 160` | 19 / 19 | **118** | **118** | **118** (`11 m`) |
| **Daybreak** (Rhea) | **Long** | 39.0 → **20.0 m** (`1000 u`) | Fades into embers (last `2 m`) | `0.23` / `5.8` / `30` / `1.5 s` / Sun Round `2.65×` (`speed 1300`) | `long .25` kept, `close 0` | 389 / 486 | **352** *(219+133)* | **352** | **440** (`20 m`) |
| **Facet** (Oren) | **Long** | 35.7 → **22.0 m** (`1100 u`) | Shatters into harmless glass glints | `0.55` / `2.4` / `12` / `1.6 s` / Prismatic `0.86` (`speed 1100`) | `long .16→.20`, `close 0` | 175 / 203 | **168** | **168** | **202** (`22 m`) |

Every mark pair splits cleanly by range: Burst = Short `Worldender` (`514` + AoE) vs Long `Daybreak` (`440`); Wound = Short `Tidepiercer` (`301`) vs Mid `Reed` (`207` piercing); Crystal = Short `Prism Halo` (`267` beam) vs Long `Facet` (`202` sniper).

### Auto-aim, fliers/bosses, skills, and range attribute
- **Auto-aim out of reach:** Give every weapon `w.range` (`life = w.range / w.speed` for straight shots). `focus()` and `pvpAim()` (replacing fixed `PVP.range = 620`) pick the best enemy within `w.range + targetRadius + (w.aoe || 0)`. With no enemy in reach, the barrel still points toward the nearest visible foe, **but auto-aim firing (`save.auto` or `input.aim === null`) holds fire** and dims the fire ring—no wasted ammo or broken Bases regen. Manual drag-aim (`input.aim !== null`) always fires freely.
- **Flying enemies & bosses (every boss beatable at `8.0 m` Short range):** Standing gun is `y = 507`; platforms (`y = 416–430`) add `130–144 u`; single jump adds `160 u`.
  - **Cantrix:** Cap hover at `SONGY = FLOOR - 180` (`cast` `FLOOR - 205`), orbs at `FLOOR - 190`, and shorten horizontal kite standoff in `mobs2.js` from `400–430 u` to **`260–310 u`**.
  - **Chime & Vane:** Lower hover to **`FLOOR - 250`** (`4.0 m` above standing gun → `6.9 m` horizontal ground reach at `8.0 m`).
  - **Baron Gulp:** Clamp hover `y ≥ 260` (was `190`); `y = 430 / 290` platforms give full Short reach.
  - **The Monolith:** Keep `beam` wind-up `y ≥ 240` (was `215`); `y = 416` platforms sit `1.5 m` below core. **Crab** and **Bell** are grounded and already reachable.
- **Skill & ultimate ranges (`N`):**

| Hero | Skill range | Ultimate range |
|---|---|---|
| **Rhea** | `Sunstroke`: **`20.0 m`** (`1,000 u`, was `1,700`) | `High Noon`: target within **`20.0 m`** (`r = 4.4 m`) |
| **Oren** | `Cut Glass`: **`22.0 m`** (`1,100 u`, was `1,700`) | `Rose Window`: **`22.0 m`** (splinters `8.0 m`) |
| **Ilvara** | `Crown's Verdict`: **`11.0 m`** (`550 u`, was unlimited) | `Final Decree`: target within **`11.0 m`** (`r = 4.8 m`) |
| **Nyra** | `Moon Veil`: **`8.0 m`** / blocked **`12.0 m`** (was `14 m`) | `Full Moon`: team (`8.4 m` ally heal in Bases) |
| **Lumi** | `Dream Hour`: **`15.0 m`** aura (`750 u`, was global) | `Endless Night`: **`15.0 m`** aura (`750 u`, was global) |
| **Tali** | `Mend`: team (`8.4 m` ally heal in Bases) | `Sanctuary`: team |

- **Range-adding attribute or hero ability? No.** Fixed weapon ranges preserve instant PvP threat readability by weapon silhouette and stop Short-range DPS weapons from erasing their tradeoff. Long-range heroes (`Rhea`, `Oren`) express range via their `20–22 m` weapons and skills.

---

## C. Bases: Too Easy to Die

### Measurements
- **Old Bases (`checks/duel.js 4 bases`):** `302` falls in `893 s` = **`12.6` falls/player/match** (1 every **`17.7 s`**). Standing-fire TTK at `1.0×` HP: **`3.4–6.1 s`** (1v1) and **`2.8–2.9 s`** (2v1 vs DPS/Nyra).
- **Wider map (`6,496 u`) + `20%/s` home heal + `5%/s` out-of-combat heal alone (2 matches):** Drops falls to **`3.1`/player** (1 every `60 s`) via travel/disengage, **but** in-fight TTK stays lethal (**`2.5–3.3 s`** 1v1, **`1.6–2.4 s`** 2v1).
- **Over-tuned test (`1.75–2.15×` HP + `0.45` crowd + `0.65` heal, 2 matches):** Standing TTK hit `6.1–11.0 s` (1v1) / `5.2–9.5 s` (2v1), but 3v3 falls collapsed to **`0.8`/player** (1 every `245 s`) and captures stalled (`11–25/match`).

### Recommended Bases-only tuning (on top of wider map + regen)
1. **Role-tiered Bases HP multipliers** (replacing flat `PVP.hp` in Bases; weapon HP differences stay):
   - **DPS (`Ilvara`, `Rhea`):** **`×1.35`** → `162` / `169 HP` (fragile burst threats).
   - **Control/Spotter (`Lumi`, `Oren`):** **`×1.50`** → `195` / `210 HP` (lane skirmishers).
   - **Anchor/Healer (`Nyra`, `Tali`):** **`×1.65`** → `248` / `248 HP` (`1.53×` Ilvara vs `1.25×` before; true point-holders for `2.4 s` rings).
2. **Bases crowd damping (`BASES.crowd = 0.40`, `crowdT = 2.0 s`):** Incoming damage × `1 / (1 + 0.40 × (n - 1))` when `n` rivals hit within `2.0 s`. Two attackers deal `0.71×` each (**`1.43×`** total); three deal `0.56×` each (**`1.67×`** total).
3. **Keep `PVP.heal = 0.50`:** Raising skill healing alongside `5%/s` OOC + `12%/s` sluice + `20%/s` home regen causes zero-death stalemates.
4. **Spawn-exit protection:** Replace `PVP.safe = 1.2 s` (wasted inside spawn) with **`-35%` incoming damage for `2.0 s`** upon leaving `baseSafe`, ending immediately on firing or casting. Stops spawn-camping without invincible trading.

### Target pacing (estimated from the `1.0×` and `1.75–2.15×` brackets)
- **1v1 TTK (moving play):** **`7–10 s`** (`6–8 s` DPS vs DPS; `9–11 s` DPS vs Anchor; standing floor `4.5–8.0 s`)—roughly one `10–13 s` skill cycle, giving time to read marks, use platforms, or disengage to `3 s` OOC regen.
- **2v1 TTK (moving play):** **`4.5–6.5 s`** (`~0.68×` of 1v1)—flanks reliably flip bases while leaving an escape or stall window past a `2.4 s` capture tick.
- **Falls per player per 4-min match:** **`2.5–4.5`** in human play (~1 every `50–80 s`; bots ~`2–3`), keeping ~`85%` of the match in active combat rather than walking from spawn.

---

## D. Replacing the Dead Dash / Dodge Family

### Family: **Footwork** (key `dash` preserved for icons/saves; display name `'Footwork'`)
Built on real player movement (`run`, `jump`, `double jump`, `land`, `crouch`, `platforms`, `unhit`), with `4 s` ICDs balanced against `Skill`, `Ultimate`, and `Swap`:
- **Step 3:** `Run speed +15%. After a jump or crouch, gain +15% [DMG] for 4 s, once per 4 s.` (`change('run', v => v * 1.15)`.)
- **Step 5:** `After 5 s without taking a hit, gain +25% [DMG] and +15% [Fire Rate] until hit.` (Resets on `hurt`.)
- **Step 7:** `Every 2nd double jump fires a shockwave within 6 m for 140% of [ATK] and applies 1 of each mark your team can apply, once per 4 s.`

### Code hooks (2 lines in `player.js`)
Emit `hook('jump', p.coyote <= 0)` on jump (`air = true` on double jump) and `hook('land', vy)` on landing (`!was && p.ground && vy > 180`). All other cards use existing `step`, `hurt`, `reload`, `p.vx`, `p.low`, `p.ground`, `p.y`, and `p.drop`.

### All 12 Footwork cards (`prototype/img/card-<id>.webp` inspected; all names match existing art)

| id | Name | Craft | Exact card text | Art fit | Code detection |
|---|---|---|---|---|---|
| `spark` | Spark Trail | Burst | Double jump to apply 2 [Burst] marks to the nearest enemy within 8 m, once per 4 s. | Mid-air vault, sparks off boots | `on('jump', air)`: `air && !active('spark')` → nearest foe `≤ 400 u` gets 2 Burst, `wait('spark', 4)`. |
| `running` | Running Fire | Burst | While moving, [Burst] gains +25% [DMG]. Persists for 2 s after stopping. | Sprinting along the harbour | `step`: `Math.abs(p.vx) > 80` → `wait('running', 2)`. `foes2`: `o.burst && active('running') → +.25`. |
| `quick` | Quick Hands | Ammo | Reload 35% faster while moving. After a moving reload, gain +20% [DMG] for 5 s. | Running while snapping mag in | `step`: `me().load > 0 && Math.abs(p.vx) > 80` → `me().load -= .35 * dt`. `on('reload')`: if moving, `m.cardQuick = now() + 5`. |
| `low` | Low Brass | Ammo | Crouch for +25% [Fire Rate], lasting 3 s after standing up. | Crouching under beam firing rifle | `step`: `p.low` → `me().cardLow = now() + 3`. `kits`: `+.25 rof`. |
| `cut` | Cutwater | Wound | Land from a jump within 5 m of an enemy to strike it for 90% of [ATK] and apply 2 [Wound] marks, once per 3 s. | Leaping close to slash automaton | `on('land')`: `!active('cut')` → nearest foe `≤ 250 u` takes `cardDamage(.9, me())` + 2 Wound, `wait('cut', 3)`. |
| `slip` | Slippery Deck | Wound | *(Unchanged)* Take 25% less damage while your target has at least 4 [Wound] marks. | Crouching under harpoon on deck | Existing `change('hurt', ...)`; counts for Footwork. |
| `wisp` | Will-o'-Wisp | Haunt | Crouch to apply 2 [Haunt] marks to each enemy within 8 m, once per 4 s. | Crouching under beam, 3 wisps | `step`: rising `p.low && !wasLow && !active('wisp')` → `around(p, 8, () => mark('haunt', 2))`, `wait('wisp', 4)`. |
| `shadow` | Shadow Step | Haunt | While on a platform or in the air, [Haunt] burn increases by 60%. Persists for 3 s after touching the ground. | Running up stone stairs | `step`: `!p.ground || p.y < FLOOR - 4` → `wait('shadow', 3)`. `change('burn')`: `active('shadow') ? +.6 : 0`. |
| `splinter` | Splinter Step | Crystal | Double jump to apply 1 [Crystal] to the nearest enemy within 8 m and stun it for 1 s, once per 6 s. | High leap showering crystal shards | `on('jump', air)`: `air && !active('splinter')` → nearest foe `≤ 400 u` gets Crystal + `stunFoe(e, 1)`, `wait('splinter', 6)`. |
| `view` | Clear View | Crystal | While moving or on a platform, gain +14% [Crit Rate]. Persists for 2 s. | Sprinting with gleaming monocle | `step`: `Math.abs(p.vx) > 80 || (p.ground && p.y < FLOOR - 4)` → `me().cardView = now() + 2`. `kits`: `+.14 cr`. |
| `feet` | Sure Feet | Healing | Every 5 s without taking a hit, heal the active hero for 10 HP. | Leaping across stepping stones | `step`: `unhit += dt` (zero on `hurt`); `unhit >= 5` → `unhit -= 5; heal(me(), 10)`. |
| `open` | Open Door | Healing | After landing from a jump or dropping through a platform, gain +18% [DMG] for 4 s while above 75% [HP]. | Bustling through open doorway | `on('land')` or rising `p.drop > 0` → `me().cardOpen = now() + 4`. `foes2`: `m.hp > .75 * m.max → +.18`. |

### Title "Quick Feet" (`boots`, Prestige II)
Change condition to **`'Finish an Expedition stage without taking a hit.'`** (`!g.hits` in `titlesOfRun()`). Completes the no-hit ladder cleanly: Prestige II (`Quick Feet`, 2-wave Expedition stage) → Prestige III (`Untouched`, 3-arena Story; `Ghost Steps`, Expedition boss) → Prestige V (`Not a Scratch`, 20-pt Challenge). Remove dead `Dodges ${g.dodges}` from `pages.js`.

---

## E. Starting with a Pistol & One Weapon per Hero

### Cadet Pistol (`id: 'pistol'`, moved to `data.js`)
- **Stats:** **Mid — `11.0 m`** (`550 u`, `speed 950`, `life 0.58 s`), `dmg: 0.42`, `rate: 4.2/s`, `mag: 16`, `load: 1.2 s`, **no mark**, no charged shot, no passive, no Mythic. Remove `free: 1` outside the prologue.
- **Attributes (`add`):** `{atk: 105, cr: .20, cd: .60, pen: .05, hp: 20, def: 160}`.
- **Measured DPS:** **`118 DPS`** vs Dummy (DEF 300)—**50–58%** of bought support weapons (`202–245`) and **23–27%** of DPS weapons (`440–514`), clearing Ch 1 with random cards.
- **Single-copy rule (`inPlan()`):** Each owned weapon in `P.guns` equips to one hero at a time; unlimited heroes can hold `pistol`. Equipping a held weapon moves it off the prior holder onto `pistol` (`"Moved from <Hero>"`). In `school.js`, Oren and Tali join with `PISTOL`; step `heal` clears on `Mend` + 4 hits and step `all` teaches Crystal + Burst instead of requiring Reed's Wounds.

### Shop `RANKS` and `COST`
**Yes—pull `facet` and `reed` earlier and cheaper.** Previously Oren and Tali borrowed Daybreak; with single-copy weapons, `reed` at `1,800 XP` traps Tali on a markless pistol across Story 3–5, all 20 stages of Ch 2, and early Challenges (~75–90 min), locking out Wounds and Double Bursts.

**Recommended update (keep `cores` at `1,350` and `2,350–7,000` unchanged):**
- **`facet`:** `600 → 400 XP`, `300 → 250 coins`.
- **`reed`:** `1,800 → 950 XP`, `500 → 350 coins`.

| Play milestone (real `run.js` / `progress.js` income) | Cum. XP | Cum. Coins | Shop unlock & purchase |
|---|---:|---:|---|
| Intro + Story 1–2 (`~12 min`) | 200 | 200 | Harbour opens; Daybreak + 2 Pistols |
| Story 3 + ½ Exp Ch 1 (`~25 min`) | ~480 | ~360 | **`facet` opens (400 XP)** → buy (`250 c`), `110 c` left |
| Finish Exp Ch 1 + Story 4–5 (`~42 min`) | ~950 | ~640 | **`reed` opens (950 XP)** → buy (`350 c`), full Double-Burst trio ready for Ch 2 |
| Mid Exp Ch 2 (`~58 min`) | ~1,350 | ~800 | **`cores` open (1,350 XP)**, 3 starter sets gifted |
| Ch 2–6 + Challenges (`1–5 h`) | 2,350–7,000 | — | Rest of `RANKS` and `COST` unchanged |
