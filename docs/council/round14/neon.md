# Council, Round 14: Gemini Neon

*Scale: `100u = 1m` (`NEAR = 5m`, arena `17.6m`, Worldender `1.2m`/Supernova `2.3m`).*

## 1. Cores

**6 slots (2/4pc)?** Viable **only with zero per-piece stats**. Six sockets enable real `4+2` vs `2+2+2` mixing, **but per-piece main/secondary stats fail**: random rolls break no-luck-frustration, while selectable piece stats duplicate Tuning across 18 phone popups.

**Current math breaks if stacked:** 20 Tuning Points already add `+44–64%` DPS (`decision.md`), pushing Ilvara near `CAPS.cr` (`100%`) and over-capping `CAPS.pen` (`60%`) on 300–450 DEF bosses (with Haunt's `-120–150 DEF`).

**Structure:** Keep Tuning trimmed `20→12` (`POINTMAX=6`); **no per-piece stats** (pure set tokens); retire the single team core slot and rebuild all 4 old cores as 4pc sets below.

**7 Sets** (`4+2` vs `2+2+2` trades one 4pc vs one 2pc worth `~+8–11%` unconditional DPS; each 4pc yields `+12–16%` if its condition holds and loses when broken):
1. **Bell-Echo** *(ex-Echo)*: **2pc** `+10% Fire Rate`. **4pc** Every 4th shot fires a `110%` copy (no marks) + `+6% Fire Rate` for `5s` (max 2).
2. **Voltaic Spire** *(ex-Overload)*: **2pc** `+8% DEF Pen`. **4pc** Hits charge a bar (`6s` fire); full blasts `220% ATK` (`2.5m`) + team `+10% DEF Pen` for `5s`.
3. **Siege Crown** *(ex-Big Shot)*: **2pc** `+10% ATK`. **4pc** `-50% Fire Rate`, shots deal `210%` base damage (`+12% DMG`), counting `2x` for charged shots/marks.
4. **Vanguard Crest** *(ex-Close Call)*: **2pc** `+12% Close DMG` (`<=5m`). **4pc** Every `1s` within `5m` gives `+5% Close DMG` for `4s` (max 5; hit loses 2).
5. **Horizon Lens**: **2pc** `+12% Long DMG` (`>5m`). **4pc** Hits beyond `5m` on weak spots/Crystals gain `+10% Crit Rate`, `+20% Crit DMG`.
6. **Resonant Seal**: **2pc** `+1.5s` Mark duration (`+15% Burst DMG` on Artillery). **4pc** Burst, Crystal, or `4+` Wound/Haunt inflicts `+8% Vulnerable` for `6s` (non-stacking/enemy).
7. **Sovereign Choir**: **2pc** `+14% Energy` gain (bench included). **4pc** Skill/Ult grants next hero swapping in within `4s` `+12% ATK` and `+10% Crit DMG` for `7s` (`10s` CD).

**Real `4+2` vs `2+2+2`:** Ilvara's `4pc Vanguard+2pc Echo` beats `2+2+2` (`Vanguard/Siege/Echo`) by `~7%` on Ninth Bell if untouched, but loses on Monolith/Gulp when movement drops stacks. Rhea's `4pc Horizon` beats `2+2+2` only with a Crystal maker. Supports pick `4pc Choir+2pc Seal` for burst swap windows vs `2pc Choir+2pc Seal+2pc Echo` for nonstop Ult/mark uptime in multi-wave stages.

**Expected gain:** `+15–25%` net over Round 13 maxed teams (`169k→~200k` in 60s) after Tuning `20→12` and retiring the team core.

**Phone readability:** 6-pip hex ring around portrait; tap set to auto-fill 2/4 pips; 2–3 compact numeric bonus pills; live `statSheet()` delta; amber `Duplicate` tag on shared non-stacking 4pc.

## 2. Alternatives to Sets

1. **Weapon Barrel Mods (2/weapon: Shape+Trigger):** *Split* (`+1` shot, `-35%` hit DMG, faster marks), *Choke* (`+25% Close`, `-15% Long`), *Overclock* (charged shot `N-2`, costs `5%` Energy). *Verdict:* Most tactile fun, low UI (6/team), but heavy VFX/code across 7 weapons and weak for Supports. Add later.
2. **Team Gambit Matrix (3 trade-off rules):** *Glass Crown* (`+25% DMG` above `80% HP`, `-20% DEF`), *Relay Cadence* (swap within `1s` of Burst = `+20% ATK 5s`, swap CD `+0.4s`). *Verdict:* Highest theorycraft per coding hour (12 rules, zero inventory), too abstract for per-hero progression.
3. **3-Slot Triad Cores (Stat+Trigger+Payoff/hero):** 9 slots/team. Pair any Trigger (*On Swap*, *4th Shot*, *Hit Crystal*) with any Payoff (*+18% ATK 5s*, *Echo Bolt*, *Team +10% DEF Pen*). *Verdict:* Strongest rival to 6-slot sets—halves taps, `36` builds from `6x6` pieces, zero dead 3rd/5th slots; slightly slower to scan than `2pc/4pc`.

## 3. Earning Cores

1. **A (Stage Smart-Loot + Shards):** Stage drops 1 themed piece (no dupes until 4 owned) + 1 Shard (`+1` on 3-star/Gold); craft any piece for 3 Shards. *4pc:* `3–4` clears (`6–9min`). *Risk:* Forces replaying disliked stages; Shards turn dead after ~90min.
2. **B (Universal Seals Shop):** Stages pay `20` Seals (`+10`/new star); 60s Bosses pay `10/15/20` (Bronze/Silver/Gold; Dummy `0`). Any piece costs `25` Seals (`100`/4pc). *4pc:* `4–5` stages or `5–7` bosses (`8–12min`). *Risk:* Spamming easiest boss; less trophy feel.
3. **C (Milestone Blueprints):** Clearing a stage/boss goal permanently unlocks that set freely for all heroes. *4pc:* `1` clear (`3–10min`). *Risk:* Zero replay loop; hard milestones (Stage 3) gate needed sets.

**Ranking:** **#1 B + C first-clear grants** (first stage clear grants 2 themed pieces immediately; Seals buy any missing piece in ~10min from any mode—zero RNG, zero forced stages). **#2 C.** **#3 A.**

## 4. Onboarding (4.5–5.5 min, "Prologue: The First Toll")

*Critique:* Keep prompts to 3–5 word control/quantity cues (no strategy advice), and cap the weak pistol at **25s** so players never confuse low DPS with sluggish feel.

- **0:00–0:20 Intro (in-engine parallax, $0 video):** Harbour pan → Ninth Bell snaps chains, violet rings sweep quay → servants march → **Rhea** lands on Slipway. *"The Ninth Bell woke. Hold the quay."*
- **0:20–0:50 Move/Jump/Pistol:** Rhea with **Cadet Pistol** (`10% ATK`, `4/s`, no Burst) vs 2 slow Skids (`120 HP`, `8 DMG`). `"Move. Jump low shocks."` Plinky (~18 shots/Skid); kills crack a crate.
- **0:50–1:30 Daybreak & Burst:** Equips **Daybreak** (`21% ATK`, `6/s`)—instant punch—vs slow Door (`750 HP`). 4-pip Burst pops (`"4 hits = Burst, 260% ATK"`). Next: Skid + Piper (`12 DMG`; crouch cue only if hit twice).
- **1:30–2:10 Skill & Ult:** `Sunstroke` unlocks vs 2 Skids + Piper (`"Skill: +2 Burst, pops now"`). Next wave (3 Skids + Chime) gives `2x` Energy → `High Noon` (`"Ult: 380% ATK + burn"`).
- **2:10–3:00 Oren Joins (Swap+Crystal):** At Customs, **Oren** faces armoured Door (`1,200 HP`). *"Front plate's solid. Swap me in."* (`"Tap Oren."`) `Cut Glass` plants **Crystal** on shield; auto-aim snaps (`x1.18` Spot, bypasses armour). *"Crystal stays—back to Rhea!"* Burst triggers Crystal pulse.
- **3:00–3:50 Tali Joins (Wound+Rotation):** At Foundry Shrine (full heal), **Tali**: *"Open the Wound, then break it."* Vs slowed Precentor (`1,800 HP`), pulsing portraits guide **Tali** (`Mend`+3 Wounds) → **Oren** (`Crystal`) → **Rhea** (`Sunstroke` = **DOUBLE BURST!**).
- **3:50–5:10 Softened Boss (Ninth Bell):** Mirrors Skid/Piper/Chime dodges and rewards rotation during open clapper. **Softening:** `12,000 HP` (vs `33,000`), `200 DEF` (vs `300`), `0.65x` damage (`12/13/16`), wind-ups `+25%` slower (`1.4/1.4/1.5s`), `BELL_OPEN=4.5s`, no rage, 1 auto-save `Mend` at `0 HP`. Zero advice text (`Crouch` flashes once if hit twice). Reward: `2x Bell-Echo`.
- **Skip:** `Skip >>` top-right in intro/Pause (`Unlock Starters + 2x Bell-Echo`). Returning saves bypass automatically; replayable as Stage 0.

## 5. Chapter 1: Stages & Enemies

*Critique:* Current `quay` puts a boss on Stage 1. Move bosses to Stage 5 so Stages 1–4 end on Elites, fitting normal-normal-hard-normal-boss.

**Stages:**
- **Stage 1: The Silent Quay** *(Harbour slipway/customs; morning gold `#ffb060`, `.13`)*: Dodge fundamentals (`quay` minus Belfry). 3 arenas: Slipway (Skids, Chime), Customs (Pipers, Skids, Chime), Foundry (Doors → **Precentor**). **90–110s** (`<2:00`).
- **Stage 2: The Lantern Causeway** *(High viaduct; amber-rose `#e87d4b`, `.22`)*: **Verticality & floor denial** (multi-tier platforms). 3 arenas: Crane Walk (Skids+Censers), Toll Arch (Pipers+Vanes+Censer), Watchtower (Door+Vanes → **Moon Cantrix**+2 Skids). **100–120s** (`<2:10`).
- **Stage 3: The Foundry Gauntlet [HARD ELITE]** *(Sunken smelters; furnace crimson `#c94438`, `.28`)*: **Staggered elites & target priority** (Shrines heal `70%` before arenas 2–3). 3 arenas: Slag Pit (Mortar+Door+Herald → **Precentor**+Herald), Crucible (Censers+Vanes+Mortar → **Belfry Warden**+2 Pipers), Great Mould (**Moon Cantrix**, joined by **Precentor** at `50% HP`). **130–150s** (`<2:30`).
- **Stage 4: The Moonlit Ramparts** *(Citadel banner climb; indigo twilight `#4a4e99`, `.32`)*: **Push tempo** (`way` skirmishers between tight gates). 3 arenas: Banner Walk (way: 2 Vanes; Doors+Mortars+Pipers), Clock Terrace (way: Censer; Chimes+Vanes+Herald+Skids), Citadel Gate (2 Doors+Mortar → **Belfry Warden**+Herald+Censer). **110–130s** (`<2:20`).
- **Stage 5 (Boss): The Obsidian Choir** *(Crown Observatory; violet eclipse `#2b1e5c`, `.38`)*: **Pure Boss Arena with Platform Shade**—10s walk past Shrine into **The Monolith** (`55,000 HP`, `400 DEF`). **75–105s** (`<1:50`).
- **End Boss:** **The Monolith** fits the royal-moon-obsidian theme (Crab/Gulp fit Boss Lab/Ch.2), already exists (`boss-monolith.js`), and tests every Ch.1 skill (platform shade, core windows, wall gaps, aerial shards, `400 DEF` shred).

**4 New Servants (1 sheet) & 2 New Elites (1 sheet)** *(HP post-`TOUGH`)*:
1. **Censer** *(Stilted brass beetle, wide low; `400 HP`)*: Lobs coal patch (`3m`, `5s`, `10 DMG/s`). *Warning:* lid pops + orange arc (`1.1s`). *Beat:* focus fast or use platforms. *Forces:* verticality.
2. **Herald** *(Thin banner-automaton, spinning gong; `450 HP`)*: Tethers allies (`+40% DEF`, `+25%` speed). *Warning:* banner lifts + gold rings (`1.0s`). *Beat:* **Burst** shatters ward (`2s` stun) or kill first. *Forces:* target switching.
3. **Mortar** *(Squat cauldron-toad; `550 HP`)*: Lobs 3 shells (`1.8m` apart, safe gaps). *Warning:* 3 floor rings (`1.2s`). *Beat:* weave gaps or close `<4m` (blind spot). *Forces:* pocket weaving or Close (`<5m`) play.
4. **Vane** *(Winged iron weathercock, airborne; `380 HP`)*: Diagonal dive from `2.5m` through `1.1m` (crouch-unsafe). *Warning:* wing lock + diagonal wind (`1.0s`). *Beat:* run under start or shoot stall (`1.4x` Weak Spot). *Forces:* upper-air reads.
5. **Elite — Belfry Warden** *(Huge iron-caged bell-golem, chain-flail; `3,800 HP`, `300 DEF`)*: Low `4.5m` sweep (jump) into targeted `2.5m` slam pillar (move out), then `1.8s` exposed core. *Warning:* sparking chain (`1.1s`) → overhead ring (`1.0s`). *Forces:* chained two-step dodges + Burst timing.
6. **Elite — Moon Cantrix** *(Floating porcelain-masked banner-spirit; `3,200 HP`, `260 DEF`)*: Head-height beam (crouch) + 2 floating **Orbs** (`300 HP`, `2.5m`) detonating floor in `4s`. *Warning:* split-mask draught (`1.1s`) + shrinking rings. *Forces:* crouching mid-fight, then clearing timed aerial targets via platforms/AoE.

## 6. Biggest Risk & First Cuts

**Biggest risk: scope collapse + uncalibrated `TOUGH=5` math.** Shipping 7 sets + shop + 5-min onboarding + 4 stages + 6 enemies in one coder-artist day guarantees stiff timings, broken pacing, and stat bloat.

**Leave out first (in order):**
1. **Intro cutscene & Cadet Pistol.** Start onboarding on the quay with Rhea holding Daybreak—saves custom scenes and a 25s throwaway weapon.
2. **Stage 4, Vane, and Moon Cantrix.** Ship **3 stages + Boss** (Quay → Causeway → Hard Elite Foundry → Monolith) using **3 new servants + Belfry Warden + Precentor** (~40% less work, identical arc).
3. **3 of 7 sets.** Launch with **4 sets** (`Bell-Echo`, `Voltaic Spire`, `Vanguard Crest`, `Sovereign Choir`), zero piece stats, and Seal buyouts before expanding to 7.
