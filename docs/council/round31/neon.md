# Round 31 — Neon's Opinion

Tags used throughout: **[Know]** verified from files/images in this repo, **[Infer]** reasoned from the code/mechanics, **[Guess]** design judgment or player-psychology estimate.

---

## 1. Characters

**Stance:** Agree something is missing even though the paintings look sharp. **Objection:** Do not chase "gacha attractiveness" through fancier royal outfits or grander titles—Ilvara and Nyra already max out serious elegance. What our cast lacks for 30–50s Metal Slug veterans is **edge, visible flaws, physical quirks in combat, and friction between heroes**.

**[Know]** Looking at `full-*.webp`, `moves.png`, `data.js`, and `DESIGN.md`:
- Every hero holds their weapon in the exact same posture (`STANCE`, round 24 removed idle habits).
- Zero hero mentions another hero in `story` or `voice` (`data.js`, `sound.js`). They live in sealed boxes.
- The three advanced heroes have strong portraits; the three starters read as safe, generic good guys.

| Hero | What works today [Know] | What is missing [Infer/Guess] | Low-cost fix |
|---|---|---|---|
| **Rhea** | Energetic torn-cape fighter pose (`full-rhea.webp`). | Classic earnest orphan; zero edge, thin silhouette in fight. | Add brass navigator goggles on forehead + compass at belt; impatient foot-tap idle; stubborn, blunt swap quips ("Move, I have the angle"). |
| **Oren** | Older bearded craftsman stands out nicely among young heroes (`full-oren.webp`). | Maroon apron reads "friendly baker" in combat; too placid. | Strap glazier's shard-rack on back + heavy tinted goggles; heavy boot-plant on stops; dry perfectionist voice ("Crooked shot. Watch me"). |
| **Tali** | Clean jade palette and gentle silhouette (`full-tali.webp`). | Pure "nice healer" trope; soft outline vanishes in chaos. | Add wide woven river-hat or slung bamboo pipe quiver; light tiptoe run; quiet steel under kindness ("Stay behind me—or I stop patching you"). |
| **Ilvara** | Commanding silhouette, chin-up imperial poise (`full-ilvara.webp`). | Backstory is pure competence ("outlasted every noble by 20") with no crack or flaw. | Give her prideful impatience as a flaw; upright zero-hunch run with cape snap; bossy banter with Lumi/Oren ("Do not touch the crown, thief"). |
| **Nyra** | Striking floating pose, closed eyes, silver crescent (`full-nyra.webp`). | Emotionally distant and static; reads like a statue. | Hover 4 px above ground instead of jogging; calm, fatalistic dry wit ("The tide does not negotiate"). |
| **Lumi** | Best adult appeal already: sly grin, huge witch hat, playful poise (`full-lumi.webp`). | Backstory softens her into a sad orphan instead of keeping her mischievous. | Let her stay an unreliable troublemaker; lean back while running with hat bobbing; teasing swap lines ("Borrowing your spotlight!"). |

**Proposal (highest effect per hour):**
1. **Movement personality without changing hitboxes:** Restore per-hero micro-stances in `cutout.js` (Nyra hovers, Ilvara stands tall, Lumi leans playfully, Oren plants wide, Rhea leans forward).
2. **Pair banter (18 short lines in `voice.mp3`):** When Hero A swaps into Hero B, trigger a 2–4 word line 30% of the time (Ilvara↔Lumi rivalry, Oren mentoring Rhea, Tali scolding reckless DPS). **[Guess]** Relations turn six solo portraits into a memorable squad.
3. **One flaw per hero:** Competent adults with a crack (pride, stubbornness, mischief, exhaustion) beat flawless nobles every time—zero sexual content needed.

---

## 2. Animation, Action, Chaos

**Stance:** Agree strongly that more kinetic weight, debris, and speed will bring the Splatoon 3 / Metal Slug rush. **Objection:** Never add visual clutter on the same visual layer as lethal telegraphs (`over`/`alert` in `mobs.js`), and never weaken `mayStrike` (max 2 wind-ups, 1.3 s high/low gap). Chaos must come from **reactive debris, recoil, and fragile fodder**, not unreadable bullet soup.

**[Know]** `mobs.js` already scales X on turn (`b.turn`) and bursts 4–5 pieces on death (`e.gib`); `gunfx.js` ejects casings only for `day` and `reed` (fading in 0.8–1.15 s); `moves.js` already computes spring lag (`m.hv`, `m.uv`) for hair/cloth; `SPARKS` caps at 48. All ten items below keep phone 60 FPS by using fixed ring buffers, no `shadowBlur`, and cached stamps.

| Rank | Change | Why it hits hard for low work | Phone FPS & readability guard |
|---:|---|---|---|
| **1** | **Directional enemy destruction + scorch marks** | `[Know]` `mobDie` throws random-velocity pieces. Inherit the killing shot's direction, launch parts backward with spin, add 2–3 tiny bolts/gears, and stamp a 2.5 s dark scorch decal on `FLOOR`. | Shared 32-slot debris ring buffer; decals sit on ground layer below all attacks. |
| **2** | **Snappy enemy turnaround with dust & squash** | `[Know]` `mobAt` flips flat like cardboard. Compress X to 0.25 then overshoot to 1.08× over 0.16 s, tilt torso `-0.14 rad`, and kick 3 foot-dust puffs. | Pure transform math on existing sprites; zero new art. |
| **3** | **Casings & ejected cells for ALL weapons** | Extend `gunfx.js` into a 40-slot pool: brass shells (`day`/`gale`), jade splinters (`reed`), steaming plasma cells (`world`), water jets (`tide`), ash sparks (`lantern`). Let spent casings sit on `FLOOR` for 3 s before fading. | Hard cap 40 casings; simple 2-rect draw, no alpha blur. |
| **4** | **Spring-physics caps, hats, crowns, and straps** | Drive a 1-spring angle on headgear/cape tips in `cutout.js` using `m.hv`/`m.uv` already in `moves.js`. Lumi's hat dips on landing, Ilvara's crown/cape whips on recoil, Rhea's scarf snaps on turn. | Math-only secondary motion on existing cutout parts. |
| **5** | **Breakable arena props** | Flag 2–3 `DECO`/`STANDS` props per arena (stalls, crates, lantern poles, pots) with 1 HP. Shots/blasts shatter them into 5 tumbling splinters + sparks with zero hitstop. | Drawn behind fighters; never blocks shots or telegraphs. |
| **6** | **Acceleration & swap/ult speed streaks** | Add 3-frame coloured afterimages on swaps/air-jumps and 8 radial edge speed-lines for 0.22 s on Double Burst or Ult. | Simple stroked lines at screen edges; off in reduced motion. |
| **7** | **Fragile "Popcorn" swarm fodder** | Add 1–2 HP tiny clockwork mites/sparks (3–5 at once) outside `MOSTMOBS=5` and `mayStrike`. They rush or pop harmlessly on death, giving AoE/pierce weapons Metal Slug crowd carnage without unfair dodge overlap. | Simple 1-part sprite; max 6 alive; zero red warning lines. |
| **8** | **Weapon heat glow & spent clip drop** | After 2 s of sustained fire, warm barrel tint + 3 rising smoke wisps on pause; empty magazine ejects a visible tumbling clip. | Reuses existing `eff`/casing ring buffer. |
| **9** | **Multi-kill chain micro-hitstop** | Killing 2+ enemies within 0.4 s triggers 35 ms hitstop, tiny 1.04× camera pop, and rising chime pitch (`STEP` in `sound.js`). | Zero draw cost; huge kinetic payoff. |
| **10** | **Blast-reactive scenery** | Nearby Supernovas/Ults add an impulse to hanging lanterns (`bits` in `places.js`) and kick up biome spray (water in Flood, embers in Foundry). | Adds one scalar impulse to existing `P.bit` sway. |

---

## 3. Skills, Ultimates, Talents, Summons

**Stance:** Strongly agree. `[Know]` Current kits (especially Rhea and Ilvara) are mostly "press button -> damage + flat buff." Summons do not exist yet, and no hero has a real state machine to master.

**Principles for "1 minute to learn, weeks to master":**
1. **One visible state in the arena** (orbiting drones, crowns, a planted buoy)—never invisible internal timers.
2. **Active summon interaction:** Borrow the *structure* of MSA's best kits (`msa-guide.md`: Eva's chaining orbs, Leona's stack refunds, Ophelia's pickups)—summons should **react** to your charged shots, Bursts, or swaps rather than ticking as passive turrets.
3. **Floor vs ceiling gap:** Pressing buttons on cooldown gives ~65% output. Sequencing state buildup, swap timing, and cash-out inside support windows unlocks the remaining 35%.
4. **Stay inside round 15 rules `[Know]`:** Skills/talents never alter base hero stats; they deal `% ATK`, apply/consume marks, grant `[DMG]`/`[Fire Rate]`/healing/barriers/energy, or shred enemy resistances.

### New Hero 1 (DPS, Summon + Overclock): **Kael — Iron Sapper**
45-year-old naval ordnance chief with a brass prosthetic forearm; respects rivets over nobles. **Class:** `Scatter` / `Artillery`, signature `cinder`. **State:** 0–3 **Clockwork Drones** (`14 s`, `12 m` range) + `8 s` **Overclock**.

| Field | `data.js` values & behaviour |
|---|---|
| `cd` | `9` s |
| **Skill: `Deploy Skimmer`** | Spawns 1 Drone (max 3). On active hero **Charged Shot** or **Burst**, each Drone fires a volley (`0.45` ATK Summon DMG) adding `1` `[Burst]` total (CD `1.2 s`). **Passive:** Kael `+10%` `[DMG]` per active Drone (max `+30%`). |
| **Ult: `Detonation Protocol`** | Spawns 1 Drone (max 3) and starts `8 s` **Overclock**: Drones fire `2/s` (`0.35` ATK each, ignores armor). Pressing **Skill** during Overclock (or on expiry) **detonates** all Drones on target (`2.4` ATK each in `4.5 m` / `225 u`; 2+ Drones trigger a full `[Burst]`). **Passive:** Team `[Burst]` `+25%` `[DMG]` for `8 s`. |
| **Talents (1–3)** | 1. *Spare Parts*: Every 2nd on-field reload spawns 1 Drone (CD `10 s`). 2. *Crossfire*: Drones target `[Crystal]` and gain `+15%` `[DMG]` per mark type (max 3). 3. *Chain Fuse*: Detonating 3 Drones refunds `30` energy and leaves 1 fresh Drone. |
| **Focus (`Overhaul`)** | `stat:'close', from:.25, step:.05, max:6, gift:.04`. Per step: Drone DMG `+6%`. Step 3: Drone life `+4 s`. Step 6: Overclock `3/s`. |
| **Rotations** | **Beginner:** Drop Drones on CD, shoot, Ult when full. **Master:** Stack Wound + Crystal -> swap to Kael, reload for 3rd Drone -> Ult into fresh Crystal -> ride `3/s` Overclock for `6.5 s` -> manually press Skill before support buffs expire to detonate all 3, refunding `30` energy + 1 Drone. |
| **Synergy & Versus** | Loves **Oren** (Crystal focus), **Lumi** (CDR), **Tali** (close-range sustain), **Nyra** (Silver Conduit). **Versus:** Drones have `35` HP (`PVP.summon`) and can be shot down; Detonation has a `0.55 s` lock-on players can jump or block with cover. |

### New Hero 2 (Support, Summon + Pickup/Zone): **Maren — Dredge Quartermaster**
Sharp-tongued harbour salvage boss in a waxed coat with brass buoys and hooks. **Class:** `Lobber` / `Piercer`, signature `brine`. **State:** 1 **Salvage Buoy** (`12 s`) + floor **Scrap Cores** (stacking team buff, max 4).

| Field | `data.js` values & behaviour |
|---|---|
| `cd` | `11` s |
| **Skill: `Drop Buoy`** | Plants Buoy at target (or `6 m` ahead): `1.1` ATK in `3.5 m` (`175 u`), pulsing every `2 s` for `0.45` ATK + `1` mark of Maren's equipped weapon. Any hero **Reload** or **Burst** within `8 m` drops 1 **Scrap Core** (CD `2 s`, auto-picked within `2.5 m`). **Passive:** Enemies within `6 m` of Buoy lose `12%` `[PEN RES]` and take `+12%` Summon/AoE `[DMG]` (`10 s`). |
| **Ult: `Dredge Hook`** | Sky-chain slams target (`2.6` ATK in `5 m`), **pulling** non-bosses inward, and Overdrives Buoy for `10 s`: tethers active hero (`12` HP heal every `2.5 s`); each Scrap Core picked grants team `+8%` `[DMG]` & `+5%` `[Fire Rate]` (`10 s`, max 4×). **Passive:** Team `+12%` `[DMG]` (`10 s`). |
| **Talents (1–3)** | 1. *Magnetic Salvage*: Swapping vacuums all floor Cores to incoming hero (`+6` energy/Core). 2. *Heavy Anchor*: Within `5 m` of Buoy, first hit every `8 s` deals `-35%` DMG. 3. *Double Haul*: Ult drops `2` Cores and resets Buoy to `12 s`. |
| **Focus (`Full Hold`)** | `stat:'pen', from:.26, step:.03, max:6, gift:.02`. Per step: Buoy pulse `+10%` DMG, Core `+1%` team `[DMG]`. Step 3: 1 Core on deploy. Step 6: max Core stacks `6`. |
| **Rotations** | **Beginner:** Drop Buoy, stack Wounds, Ult when full, walk over Cores. **Master:** Place Buoy under boss -> fast-reloading DPS spawns 3–4 Cores on floor -> Ult -> swap to DPS to vacuum 4–6 Cores at once (`+24–36` energy + `+48%` DMG + `+20%` RoF right before DPS Ult). |
| **Synergy & Versus** | Core partner for **Kael** (summon aura + pull), **Ilvara** (pull into sword + PEN RES shred), **Rhea** (fast reloads). **Versus:** Buoy has `45` HP (destructible); fighting outside `6 m` denies shred; hook pull halved on players, no stun. |

### Rework of Existing Hero: **Ilvara — Crimson Empress**
`[Know]` Today Ilvara has zero state—just flat Skill/Ult damage. Add **Imperial Edict** (0–3 orbiting crimson crowns, `10 s`): `+1` Edict per **Burst** or **Charged Shot** (max 1/s).

| Field | Reworked `data.js` values & behaviour |
|---|---|
| **Skill: `Crown's Verdict` (`cd: 10`)** | 3 blades (`1.6` ATK, `+2` Burst). **At 3 Edicts**, consumes all 3 for **Imperial Execution**: `3.2` ATK, instant Burst at `+40%` `[DMG]`, halves Skill CD (`5 s`). **Passive:** `+20%` `[DMG]` (`7 s`). |
| **Ult: `Final Decree`** | Golden sword (`4.0` ATK, `4` Burst; `0.65` ATK/s for `5 s`). **Each pulse grants `1` Edict if Ilvara stands within `9 m` (`450 u`) of the sword.** **Passive:** Bursts `+30%` `[DMG]` (`8 s`). |
| **Talents (1–3)** | 1. *No Mercy*: Execution below 45% HP refunds `1` Edict. 2. *Blood Tax*: Consuming 3 Edicts grants `18` energy. 3. *Last Word*: Final sword pulse triggers a full Burst + `1` Edict. |
| **Rotations & Versus** | **Beginner:** Skill on CD, occasional Executions. **Master:** Enter Ult at 2 Edicts -> 1 charged shot -> Execution #1 -> fight inside `9 m` of sword for 3 pulses -> Execution #2 inside the same `Final Decree` window. **Versus:** 3 visible crowns telegraph Execution; zoning Ilvara off her sword denies free Edicts. |

---

## 4. DPS Bound to a Weapon or Class

**Stance:** Agree with binding a DPS to a **weapon class**; **strongly disagree** with tightening the lock to a single weapon.

**[Know]** `data.js` already locks each hero to one weapon via `sign` (`w.id==='world'`, `w.id==='day'`) and via `FOCUS` matching that weapon's stat. **[Infer]** Tightening 1-to-1 locks kills buildcraft—if Ilvara only makes sense with Worldender, adding 6 new DPS weapons creates dead items.

**Proposal — Class Affinity + Mechanical Fit (not ID lock):**
1. **Replace `sign` ID checks with `classAffinity` (2 classes per DPS, ~+10% value):**
   - **Rhea:** `Rapid` + `Precision` (rewards high hit-rate / Crits for `Steady Hand`).
   - **Ilvara:** `Artillery` + `Scatter` (rewards heavy Charged Shots / fast Bursts for `Edict`).
   - **Kael:** `Scatter` + `Artillery` (rewards frequent reloads / Charged Shots for Drones).
2. **Give each class 2–3 distinct DPS weapons** that solve different problems: single-target boss melt vs AoE crowds vs Challenge Pacts (`Close range`, `Long range`, `Big magazine`).
3. Keep `FOCUS` stats reachable through **cores + weapon class stats**, so any weapon in a hero's preferred classes can reach Focus step 6 with smart core pairing.

---

## 5. Weapons

**Stance:** Agree completely on classes, weapon talents, instant DPS-vs-Support readability, and bolder bullet shapes/ranges. **Objection:** Do **not** add a new upgrade tree or currency for weapon talents—make each weapon's talent **built-in at Legendary and enhanced at Mythic**.

**How to read DPS vs Support at a glance (no advice text):**
1. **Badge & colour bar:** DPS weapons wear a **Crimson/Gold** diamond (`[DPS]`) and carry `Self:` talents + `[Burst]`. Support weapons wear a **Teal/Violet** ring (`[SUP]`) and carry `Team (off-field):` talents + `[Wound]/[Haunt]/[Crystal]`.
2. **Stat profile:** DPS = high `ATK` (128–138), high `CR/CD/Range`, lower `HP/DEF` (20–30 / 150–170). Support = `ATK` 112–122, higher `HP/DEF` (40–60 / 190–250).
3. **Bullet identity:** DPS shots are hot/heavy/explosive; Support shots carry their mark colour clearly.

**Five Weapon Classes:** `Artillery` (explosive AoE), `Rapid` (high RoF stream), `Scatter` (close multi-pellet cone), `Precision` (long/piercing high-crit), `Lobber/Hex` (arcing or homing zones).

| Weapon (ID) | Role / Class | Bullet shape, speed, range | Base numbers (`data.js` style) | Weapon Talent (Legendary → Mythic) | Best for |
|---|---|---|---|---|---|
| **Cinderbore** (`cinder`) | DPS / `Scatter` | 5 flaming pellets in a `0.28` cone; `speed 1150`, **Short `8 m` (`400 u`)**. Every 3rd: molten slug (`aoe 110`). | `dmg .22×5`, `rate 1.6`, `mag 6`, `load 1.35`, `add:{atk:134, cr:.38, cd:.95, close:.32, hp:30, def:170}` | *Hot Chamber*: Self — hits within `7 m` grant `+4%` `[DMG]` for `4 s` (5×). **Mythic:** Reload triggers a `1.0` ATK `4 m` blast + `1` `[Burst]`. | **Kael**, close-range **Ilvara** |
| **Gale Gatling** (`gale`) | DPS / `Rapid` | Tight tracer hail + heavy brass rain; `speed 1400`, **Mid `17 m` (`850 u`)**. Spools `10/s → 16/s` over `2 s`; every 8th hit adds `1` `[Burst]`. | `dmg .11`, `rate 10→16`, `mag 80`, `load 1.7`, `add:{atk:128, cr:.36, cd:.9, pen:.16, long:.18, hp:20, def:150}` | *Spin-Up*: Self — after `25` hits, `+20%` `[Crit DMG]` until reload/swap. **Mythic:** Last `20` rounds gain `+15%` `[DEF Pen]`. | **Rhea**, sustained **Kael** |
| **Pyre Howitzer** (`pyre`) | DPS / `Artillery` | Heavy **arcing** iron shell (`grav 700`); `speed 820`, **Mid-Long `21 m` (`1050 u`)**. `aoe 150`, `splash .75`; every 3rd splits into 3 bomblets. | `dmg 1.35`, `rate .95`, `mag 5`, `load 1.8`, `add:{atk:138, cr:.3, cd:1.05, pen:.26, long:.22, hp:25, def:160}` | *Crater*: Self — direct hits apply `2` `[Burst]` and burn ground `3 s` (`0.3` ATK/s). **Mythic:** Crater reduces enemy `[DEF]` by `60`. | **Ilvara**, **Kael** |
| **Aegis Rail** (`rail`) | DPS / `Precision` | Instant needle beam-spike piercing `3` enemies; `speed 2400`, **Long `29 m` (`1450 u`)**. Every 4th: Overcharge (`dmg 1.6`, `2` `[Burst]`). | `dmg .78`, `rate 1.6`, `mag 8`, `load 1.5`, `add:{atk:132, cr:.44, cd:1.1, pen:.22, long:.28, hp:20, def:150}` | *Line of Fire*: Self — beyond `12 m`, `+15%` `[Crit Rate]` and `+0.15` `[Spot]` on weakspots/Crystals. **Mythic:** Piercing 2+ enemies refunds `1` round. | Long-range **Rhea**, **Ilvara** |
| **Brine Mortar** (`brine`) | SUP / `Lobber` | Arcing salt-glass canister; `speed 720`, **Mid `18 m` (`900 u`)**, `aoe 130`, applies `1` `[Wound]` in area; every 4th leaves `5 s` brine pool. | `dmg .45`, `rate 1.8`, `mag 10`, `load 1.5`, `add:{atk:116, cr:.26, cd:.8, pen:.24, close:.12, hp:55, def:220}` | *Corrosive Tide*: **Team (off-field)** — against `4+` `[Wound]` or enemies in brine, team gains `+10%` `[ATK]` and `+10%` Summon/AoE `[DMG]`. **Mythic:** `+14%` each. | **Maren**, AoE **Nyra/Tali** |
| **Rime Chime** (`rime`) | SUP / `Scatter` | 3-wave crescent frost-sonic arc piercing `1` foe; `speed 760`, **Short-Mid `11 m` (`550 u`)**, applies `1` `[Haunt]`; every 4th pulses `4 m`. | `dmg .24×3`, `rate 2.2`, `mag 12`, `load 1.4`, `add:{atk:118, cr:.3, cd:.9, pen:.2, close:.18, hp:45, def:230}` | *Echo Shield*: **Team (off-field)** — against `4+` `[Haunt]`, team gains `+8%` `[Fire Rate]` and `+12%` `[DEF Pen]`. **Mythic:** Pulse grants `12` HP barrier (`4 s`). | **Lumi**, close-range **Nyra/Tali** |

---

## 6. Story as School

**Stance:** Strongly agree. `[Know]` The current 5 Story stages (`LEVELSRC` in `stage.js`) are 6,160-unit walks with easy waves—they teach almost nothing about Splotl's real depth and bore the player who never wanted a narrative mode.

**Proposal — Replace Story with "Academy" (4 short chapters × 3 micro-lessons = 12 stages, 45–75 s each):**
Like Splatoon 3's Alterna, every lesson uses a **strict mechanical twist** so it is a fun, replayable puzzle by itself—zero tutorial walls of text, just a 1-line rule tag and instant retry.

| Chapter | 3 Micro-Lessons (what each teaches + why it is fun) | Early-Unlock Reward |
|---|---|---|
| **1. Footwork & Sight** | 1-1 *High & Low*: dodge Piper/Skid/Chime waves with 1-hit glass HP. 1-2 *Behind the Door*: break shielded Doors using flanking + range. 1-3 *Crab Test*: beat a brisk 45 s Crab. | Unlocks **Oren + Tali** immediately + 150 coins. |
| **2. Marks & Swaps** | 2-1 *Relay Rhythm*: forced 4 s swap rule (`Relay Choir`) teaches bench reload. 2-2 *Double Burst*: guns deal `-70%`, Bursts `+200%`—must layer 2 marks to win! 2-3 *Interrupt*: stun Precentor/Marshal mid-wind-up. | Unlocks **Cores** immediately (skipping 1,350 XP wait) + 3 gift sets + 250 coins. |
| **3. Weapons & Classes** | 3-1 *Close Blast*: loan `Cinderbore` vs rushing fodder. 3-2 *Long Sight*: loan `Aegis Rail` vs high-perch Mortars/Vanes. 3-3 *Support Swap*: clear mixed arena pairing a Support weapon passive with a DPS. | Opens **Weapons shop tier** early + 300 coins. |
| **4. Builds & Summons** | 4-1 *Core Match*: fight the same elite with two preset core builds to feel the spike. 4-2 *Mini-Draft*: 3-stage speed Expedition hitting a 5-card family. 4-3 *Pact Trial*: 2-scene Challenge with 2 locked Pacts. | Opens **Enhancement 1** early + 400 coins + Academy Title. |

**What happens to the 5 present Story stages:** Keep every painted place, prop, and music track—they already power Expedition, Challenge, and the 12 Academy arenas. Remove "Story" from the main Harbour dock (either fold the 5 long stages into an optional "Classic Patrol" button inside Training, or retire them completely).

---

## 7. Expedition Difficulty

**Stance:** **Half agree, half strongly disagree.**
- **Agree:** Replace auto-rubber-banding Threat with a **universal fixed difficulty** for clearing Chapters 1–6; the current Threat drops on loss (bad incentive) and `[Know]` let the player reach Ch3-10 with bare supports because `CURVE` was calibrated to a weak bot (`cards-balance.md`: shoots only 60% of the time).
- **Objection 1 — Bot calibration at 5% is a trap unless the bot plays like a strong human:** `[Infer]` If the current 60%-fire bot wins 5% of Ch6, a sharp human will still crush it; conversely, if a frame-perfect bot wins 5%, humans may face 0%. Worse, in a 20-stage card draft, a 5% win rate measures **card-draft RNG**, not skill—spending 18 minutes only to lose to bad offers feels awful.
- **Objection 2 — Do NOT make Chapter 6 unbeatable until a future hero exists:** `[Infer]` That is MSA's gacha-sales wall. With one creator and no monthly banners, an unwinnable final chapter feels like a broken game, not motivation. Chapter 6 should be brutally hard yet **provably beatable with today's roster at full gear**.
- **Objection 3 — Protect weaker friends:** `[Know]` In round 30, a weaker player lost at Ch1 Stage 9 while you had 35 s left. If Ch1–2 punish casual players, your friends will quit before reaching buildcraft.

**Proposal:**
1. **Define success cleanly:** Measure **single-stage boss/hard win rate** on a **median (50th-percentile) sensible draft**, NOT whole-chapter zero-retry (20 stages at 85% each is already $0.85^{20} = 3.8\%$!).
2. **Build `Bot-Expert` (85% fire, optimal mark→Burst swap timing, timely Ults)** alongside `Bot-Casual` (current 60% fire) so bot results track real skilled humans closely.
3. **Universal Fixed Curve (Chapters 1–6):**

| Chapter | `Bot-Expert` Boss Win Rate | `Bot-Casual` Boss Win Rate | Expected Minimum Build |
|---|---:|---:|---|
| **1. Harbour** | ~95% | ~80% | Starters + pistols/Daybreak, no cores (friend-friendly onboarding). |
| **2. Lantern Road** | ~85% | ~55% | 3 equipped weapons + gift cores (naked supports fail by Stage 10). |
| **3. Foundry** | ~65% | ~25% | Full Legendary weapons + cores + real 5-card family. |
| **4. Ramparts** | ~45% | <10% | Coordinated 2-mark + Burst team + Enh 1–2 + 7-card synergy. |
| **5. Flood Tide** | ~25% | 0% | Mythic DPS weapon + Enh 2 + strong 7+5 card deck. |
| **6. Citadel** | **~10% (5–15% band)** | 0% | Full Mythic + Enh 3 + sharp deck & execution. Hard, fair, beatable *now*. |

4. **Reinvent Threat as Opt-In Post-Clear "Overdrive" (Threat 1–10):**
   - Beating Chapter $N$ at Threat 0 unlocks Chapter $N+1$ **and** lets you manually choose **Threat 1–10** on Chapter $N$ (like Slay the Spire Ascension).
   - Threat **never drops on loss**, adds real scaling (`+10%` HP, `+25` DEF, `+5%` enemy DMG, extra elite at Threat 5/10), and pays **+15% coins per Threat level + Threat medals + Shareable Dare Codes**.
   - Result: universal benchmark for Chapters 1–6, welcoming start for friends, infinite hardcore wall on Threat 1–10, zero incentive to tank losses.

---

## 8. Challenge Mode

**Stance:** Agree completely—Challenge is the sharpest mode in Splotl (`docs/round27/chalset.png` already looks tight and compelling). Deepen its **tactical decisions**, never add daily/weekly chores.

**Proposal (4 high-depth, zero-chore additions):**
1. **Boss-Specific Penalties (2 per boss, 3–4 pts each):** `[Know]` Right now all 4 bosses share the exact same 26 signs. Add unique mutators—e.g. *Crab: Iron Shell* (armor blocks 80% unless Crystal/Burst cracks it), *Bell: Double Toll* (faster hammer + shockwave), *Gulp: Ravenous* (+40% choke threshold, heals if unchoked), *Monolith: Twin Sweep* (two beams). Each boss now demands a tailored squad.
2. **Synergistic Pacts + Visual Combo Sparks:** Add 4 bold Pacts (*Lone Wolf*: no swaps, `+35%` ATK & `+25%` RoF; *Overheat*: firing drains 2% HP/s, `+35%` Crit DMG; *Swarm Command*: Summons `+50%` DMG, heroes take `+30%` DMG; *Empty Clip*: last 25% mag `+50%` DMG, reload `+40%`). Highlight paired Pacts (e.g. *Overheat* + *Losing health*) with a golden link spark—like MSA's best Endless Trial combos.
3. **3 Saved Presets + Handcrafted "Dares" + Friend Codes:** Tapping 14 signs on a phone gets tedious. Add 3 saved presets, 3 named Dares per boss (e.g. *Sky Dance* at 18 pts), and 1-tap Share Codes so friends race the exact same rules.
4. **Scene-Split Timer & DPS Breakdown:** Show per-scene split deltas against your PB (`Scene 1: -2.4 s`, `Boss: +3.1 s`) and damage attribution (Weapon / Burst / Summons / Marks / Cores). Theorycrafters live for this screen.

---

## 9. Maps

**Stance:** Agree. `[Know]` Looking at `docs/places.png` and `rush.js`, the 6 painted backdrops are already strong and distinct—the real monotony comes from **every fight sharing one flat `FLOOR` and only 4 symmetrical platform templates (`FLOORS[0..3]`)**, plus one fixed time of day per place.

**Proposal (high variety, minimal new art):**
1. **Expand `FLOORS` from 4 to 12 asymmetric layouts (data only in `rush.js`):** Add *Terraced Steps* (rising left-to-right), *High Bridge* (long central deck to fight over/under), *Twin Towers* (high side perches, open pit center), *Sniper Loft* (high left, low right), and *Cover Blocks* (1–2 waist-high solid stones reusing `wall=3` from `duel.js`).
2. **2–3 Daylight / Weather Moods per Place (zero new paintings):** `[Know]` `places.js` already supports palette tables and `tint`. Add 3 lighting overlays + ambient particles (*Crisp Morning*, *Storm Rain*, *Amber Dusk*) so 6 places become 12–15 distinct scenes while keeping the exact Veridia skyline.
3. **Ground Surface Details & 1 Biome Micro-Feature:** Give each place subtle floor reactions (shallow puddles splashing in Flood, glowing grates in Foundry, cobble dust in Quay) and optionally 1 predictable hazard in later chapters (e.g. a 6 s telegraphed steam vent in Foundry).
4. **Consistency Rule:** Keep cool/soft/low-contrast backgrounds, warm/saturated fighters, `1.45 u` pixel scale, and Veridia stone/brass architecture everywhere.

---

## 10. Sound

**Stance:** Agree 100% on all three points. `[Know]` `triumph.js` line 10 fires `say('yay')` at the end of the victory pose, and `sound.js` plays `sting_clear`/`win` + `announce`.

**Proposal:**
1. **Remove hero voice at win:** Delete `say('yay')` from `triumph.js`. Keep the leap, `gohit` impact, and visual star ring—cleaner and much cooler.
2. **Hard-rock / adrenaline stage-end stingers:** Replace `sting_clear` with a punchy **1.2 s metal power-chord stab + snare hit** for single Expedition stages (fast, never slows the loop), and replace `win` with a **2.4 s heavy guitar riff + double-kick crash** (matching the 172–180 BPM DnB-metal soundtrack) for Chapter/Challenge wins.
3. **Bolder Challenge announcer:** Re-record `call.clear`, `call.victory`, and `call.record` with a deeper, grittier arcade-cabinet voice + subtle metallic room punch, plus a dedicated `CHALLENGE COMPLETE!` / `NEW RECORD!` delivery.
4. **Two cheap bonuses:** Add soft, high-passed metallic casing clinks (max 2 voices) for Point 2's chaos, and layer a faster snare/hi-hat urgency pulse under the last 10 seconds of a 60 s clock instead of only a dry beep.

---

## 11. Focus and Interface

**Stance:** Agree on **focusing dev work on Expedition + Challenge** (plus the heroes/weapons/cores that power them). Keep Versus working passively (new heroes/weapons scaled via `PVP`), and hold Academy until core combat upgrades land.

**[Know]** Looking at `docs/round27/harbour.png`, `chalset.png`, and `expmid.png`:
- `chalset.png` already nails icon-first phone density (round penalties, diamond pacts).
- `harbour.png` and `expmid.png` still use uniform dark rectangular text boxes (`Expedition`, `Shop`, `Give up`, `Stage 5`) that feel like web buttons rather than bespoke game UI.

**Proposal — 6-Frame Bespoke UI System (MSA density, sustainable for 1 creator):**
1. **Six reusable art frames** (9-slice SVG/pixel frames) paired with the 80 existing icons in `anime-ui.webp`: **Crest** (primary `Start`/`Buy`), **Landmark Badge** (Harbour modes), **Medal** (icon-only circular utility buttons), **Plaque** (info/stats), **Socket** (weapon/core slots), **Danger** (Give up/Reset).
2. **Harbour cleanup:** Give **Expedition** (brass compass-banner) and **Challenge** (flaming iron shield-goblet) large, unmistakable Landmark Badges. Tuck **Heroes**, **Shop**, **Collection**, **Versus**, and **Training** into a crisp bottom-edge icon dock (1 word or icon-only)—Story removed until Academy is ready.
3. **Eliminate text on secondary buttons:** `Back`, `Help`, `Options`, `Clear`, `Redraw`, `Deck`, and `Team` become icon-only Medals with tiny numeric badges (`3`, `12`).
4. **Thumb-zone layout on landscape phone (844×390):** Top 44 px = slim info bar (XP, Coins, Settings). Bottom 72 px & right 140 px = all primary tap targets (`Start`, `Stage N`, team strip).

---

## 12. Order

**Build Order:**
1. **First — Combat Depth, Summons, Weapons & Feel:** Build the summon entity (PvE + Versus HP), Weapon Classes/Talents/badges, class affinity, 4 new weapons (`Cinderbore`, `Gale Gatling`, `Brine Mortar`, `Aegis Rail`), Ilvara's rework, Animation Top 5, and Sound quick wins (drop `say('yay')`, rock stingers, bolder Challenge voice). *Upgrades every fight before any balance tuning.*
2. **Second — Summon Heroes, Calibration, Challenge & Maps:** Add **Kael**, **Maren**, `Pyre Howitzer`, and `Rime Chime`; build `Bot-Expert`, lock the Universal Ch 1–6 curve, convert Threat to opt-in Overdrive (1–10), add 12 `FLOORS` + 2 lighting moods/place, and deepen Challenge (boss signs, Pact combos, presets, splits).
3. **Third — Character Polish, Phone UI & Academy:** Add hero movement quirks, 18 pair banter lines, starter silhouette tweaks, the 6-frame bespoke UI + streamlined Harbour, and replace Story with the 12-stage Academy.

**What NOT to do:**
- No new currency, weapon-talent RNG, or summon-leveling grind.
- Do not make Chapter 6 unbeatable with today's roster; put endless walls in opt-in Threat 1–10 and Challenge 30+ pts.
- Do not build long narrative Story maps right now.
- Never sacrifice dodge telegraph clarity for visual chaos.
- Never hard-lock each DPS to one single weapon ID.

**Three Questions for the Player:**
1. **Friends vs Pain:** Should Chapters 1–2 stay clearable by weaker friends (~80–95%) while Chapters 4–6 turn brutal, or should Chapter 1–2 also punish unfinished teams?
2. **Chapter 6 Today:** Should Chapter 6 be *provably beatable now* (~10% `Bot-Expert`, max gear) with opt-in Threat 1–10 holding the "future heroes" wall—or truly unbeatable until new heroes ship?
3. **Weapon Freedom:** Switch hero bonuses (`sign`) from 1 exact gun to a **weapon class** (2–3 viable guns per DPS), or keep one canonical best-in-slot gun per hero?
