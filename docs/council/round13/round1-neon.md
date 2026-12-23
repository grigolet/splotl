# Council Proposal — Round 13: The Combat System (Gemini Neon)

> **Core loop:** Supports enter for **1–2 s** (or via **Ultimate Swap**), apply 8–10 s marks and team buffs across separate buckets, and hand off to a DPS who stays on field **68–74%** of the fight detonating **Resonant Bursts**.

---

## A. Formula and Attributes

### 1. Attributes & Positional Decisions

| Attribute | Tag | Rule & Cap |
|---|---|---|
| **HP** | `[HP]` | Hero health (95–130 scale, matching existing boss hits, heals, and Versus caps). |
| **ATK** | `[ATK]` | `Base ATK = Hero Base ATK + Weapon Base ATK`. Scales shots, skills, ults, Bursts. No cap. |
| **DEF** | `[DEF]` | **10 DEF = 1% damage reduction** (`DR = DEF / 1000`). **Cap: 600 DEF (60% DR)** for heroes and bosses. |
| **DEF Pen** | `[DEF Pen]` | Subtracts directly from target Effective DEF% (`1%` ignores `10 DEF`). Effective DEF floors at **0%**. **Cap: 60%**. |
| **Crit Rate** | `[Crit Rate]` | Critical hit chance. **Cap: 100%**. |
| **Crit DMG** | `[Crit DMG]` | Extra multiplier on crit (`1 + Crit DMG%`). Base `+50%`–`+60%`. **Cap: +300%** (`+100%` in Versus). |
| **Close DMG** | `[Close DMG]` | Applies when hero-to-target center distance is **≤ 500 world units**. No cap. |
| **Long DMG** | `[Long DMG]` | Applies when hero-to-target center distance is **> 500 world units**. No cap. |
| **Fire Rate** | `[Fire Rate]` | Multiplies weapon shot speed & Burst buildup (not skill CDs or DoTs). **Cap: +100%** (≤ 24 shots/s on 60 Hz server). |

*Buff-only combat tags (not tunable):* **`[DMG]`** (general/weapon/skill/Burst % additive), **`[Vulnerable]`** (target takes extra damage, **cap +120%**), **`[Spot]`** (`1.00` body, `1.40` weak spot, `1.18` Crystal, `0.50` armor, `1.30` dizzy), and **DR** (damage taken reduction like Sanctuary, multiplicative with DEF, **cap 75%**).

- **Close / Long — KEEP (boundary at 500 units, zero dead zone):** Arena width is ~1,760–1,800 (Versus 3,000). `≤ 500` (~28% of screen) rewards risky close play (Worldender blasts, Tidepiercer); `> 500` rewards safe kiting (Daybreak, Prism Halo up to 900). Zero dead zone avoids invisible wasted bands on a phone; a tiny reticle chevron shows active Close (`><`) or Long (`<>`).
- **Ground / Airborne — REJECT:** With **Dash removed**, jump and double-jump are core dodge tools. Rewarding Airborne DMG encourages jump-spamming against boss tells on a touchscreen; rewarding Ground DMG punishes dodging. Close/Long already covers positioning cleanly.

### 2. Base Attributes (Heroes, Weapons, Bosses)

| Hero | Role / Job | HP | ATK | DEF | Crit Rate | Crit DMG | DEF Pen | Close / Long | CD |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **Ilvara** | DPS / Finisher | 100 | **70** | 150 | 20% | +60% | 5% | 10% / 0% | 12 s |
| **Rhea** *(Starter)* | DPS / Striker | 105 | **68** | 160 | 20% | +60% | 5% | 0% / 10% | 10 s |
| **Nyra** | Support / Guardian | 130 | **64** | 240 | 12% | +50% | 0% | 0% / 0% | 12 s |
| **Lumi** | Support / Hexer | 95 | **64** | 160 | 15% | +50% | 0% | 0% / 5% | 13 s |
| **Oren** *(Starter)* | Support / Spotter | 115 | **64** | 200 | 15% | +50% | 5% | 0% / 5% | 10 s |
| **Tali** *(Starter)* | Support / Healer | 125 | **62** | 220 | 12% | +50% | 0% | 0% / 0% | 10 s |

*Weapons:* **Worldender** `+30 ATK, +10% Close` | **Daybreak** `+28 ATK, +10% Long` | **Tidepiercer** `+24 ATK, +10% Fire Rate` | **Wraith Lantern** `+24 ATK, +8% DEF Pen` | **Prism Halo** `+24 ATK, +8% Crit Rate` | **Facet** `+26 ATK, +10% Crit DMG` | **Reed** `+24 ATK, +8% Close`.

*Boss DEF & 10-Layer Health Bar:* Bosses show **10 layers (`x10` → `x0`)** (~15,000 HP/layer in Boss Lab Normal = 150,000 HP across 10 layers). Boss DEF: **Ninth Bell / Dummy `300`** (30% DR), **Baron Gulp `380`** (38%), **Monolith / Benchmark `400`** (40%), **Sir Pinchalot `450`** (45%). Stage mobs `200`, Precentor `300`.

### 3. Damage Formula (7 Buckets, Hand-Computable)

Same `[Tag]` adds; different `[Tags]` multiply. Zero hidden curves:

$$\text{Hit} = \text{Motion\%} \times \mathbf{[ATK]} \times \mathbf{[DMG]} \times \mathbf{[Range]} \times \mathbf{[Crit]} \times \mathbf{[DEF]} \times \mathbf{[Vulnerable]} \times \mathbf{[Spot]}$$

- `[ATK]` = `(Hero ATK + Weapon ATK) × (1 + ∑[ATK]%)`
- `[DMG]` = `1 + ∑[DMG]%`
- `[Range]` = `1 + ∑[Close DMG]%` (dist ≤ 500) or `1 + ∑[Long DMG]%` (dist > 500)
- `[Crit]` = `1 + ∑[Crit DMG]%` on crit (`min(100%, ∑[Crit Rate]%)`), else `1.00` (avg: `1 + CR × CD`)
- `[DEF]` = `1 − max(0%, min(60%, (Target DEF − Shred)/1000) − min(60%, ∑[DEF Pen]%))`
- `[Vulnerable]` = `1 + min(120%, ∑[Vulnerable]%)`
- `[Spot]` = `1.00` body, `1.18` Crystal, `1.40` weak spot, `0.50` armor, `1.30` dizzy (`1.00` on Burst).

### 4. Worked Example (Supernova Crit + Resonant Burst)

**Ilvara (`70`) + Worldender (`30`) = `100` Base ATK**, tuned `0 ATK / 0 Pen / 7 CR (+31.5%) / 5 CD (+45%) / 5 Close (+22.5%) / 3 RoF (+13.5%)`, vs. **`400 DEF` boss at 350 units (Close)**. Active: Nyra `Moon Veil` (`+14% [ATK]`), `Moonlight` (`+5% [ATK]`), `Tidepiercer` (`+7% [ATK]`), **6 Wounds** w/ sig (`+15% [Vulnerable]`); Lumi `Dream Hour` (`+12% [Crit DMG]`), `Wraith Lantern` (`+10% [Crit DMG]`), **6 Haunts** w/ sig (`−150 DEF`); Ilvara `Crown's Verdict` (`+25% [DMG]`, `+12% [Crit Rate]`), `Crown's Demand` (`+10% [DMG]` for 2 marks).

1. **Supernova 4th Shot (`140%` Motion, Crit; CR = `63.5%`):**
   - `[ATK]` = `100 × 1.26 = 126.0` | `[DMG]` = `1.35` | `[Range]` = `1 + 0.10 + 0.10 + 0.225 = 1.425`
   - `[Crit]` = `1 + 0.60 + 0.45 + 0.12 + 0.10 = 2.27` | `[DEF]` = `1 − ((400−150)/1000 − 0.05) = 0.80` | `[Vulnerable]` = `1.15`
   - **Damage** = `1.40 × 126.0 × 1.35 × 1.425 × 2.27 × 0.80 × 1.15 × 1.00` = **`709`**
2. **Immediate 4-Stack Resonant Burst (Crit):**
   - `Motion` = `4×65%` (Burst) `+ 6×6%` (Wound Pulse) `+ 6×6%` (Haunt Pulse) = **`332%`**
   - `[DMG]` adds `+24%` (Resonance) `+ 20%` (sig) `+ 12%` (Nightmare Echo) → **`1.91`**; `[DEF]` adds `+8% Pen` (Gravity Well) → **`0.88`**
   - **Damage** = `3.32 × 126.0 × 1.91 × 1.425 × 2.27 × 0.88 × 1.15` = **`2,616`** (**`3,325` combined pop** — >20% of one boss layer).

### 5. Attribute Tuning (20 Free Points, Zero Power Growth)

Every hero starts with **20 Tuning Points** (freely resettable, 3 presets/hero, **0–10 points per stat**):
- **`[ATK]`** `+4.0%/pt` | **`[DEF Pen]`** `+3.5%/pt` (35 DEF) | **`[Crit Rate]`** `+4.5%/pt` | **`[Crit DMG]`** `+9.0%/pt` | **`[Close DMG]`** `+4.5%/pt` | **`[Long DMG]`** `+4.5%/pt` | **`[Fire Rate]`** `+4.5%/pt` | **Vitality** `+8% [HP] & +20 [DEF]/pt`.

**Proof of no single best spread** (60 s simulation, `/tmp/sim_verify.py`, Echo core):

| Build & Boss | Spread 1 (`0 ATK / 0 Pen / 7 CR / 5 CD / 5 Close / 3 RoF`) | Spread 2 (`5 ATK / 7 Pen / 1 CR / 2 CD / 3 Long / 2 RoF`) | Gain |
|---|---:|---:|---:|
| **Build 1:** Ilvara+Nyra+Lumi vs. **Bell (`300 DEF`, Close)** | **189,759** | 155,585 | **+22.0%** |
| **Build 2:** Rhea+Oren+Tali vs. **Crab (`450 DEF`, Long)** | 123,376 | **134,202** | **+8.8%** |

In Build 1, Lumi's Haunts (`−150 DEF`) + Nyra's Full Moon (`+8% Pen`) + Ilvara's Pen already zero out Bell's `300 DEF` and Nyra floods `[ATK]`, so ATK/Pen drop to `0`. In Build 2, Crab's `450 DEF` has no Haunt shred while Crystal + Daybreak + High Noon supply Crit Rate and Rose Window supplies Fire Rate, so Pen (`7`) and ATK (`5`) dominate.

### 6. The Four Cores (Dashless)
- **Echo:** Every 4th shot fires an extra copy at `120%` base Motion% (no extra Marks) and grants **Echo Rhythm** (`+8% [Fire Rate]` for 4 s, max 2 stacks).
- **Overload:** Hits fill Charge (~6 s across all weapons); at 100, blasts target for `240% [ATK]` (all buckets) and grants **Overcharged** (`+12% [DEF Pen]`, 5 s).
- **Big Shot:** Firing speed `×0.50`, shot Motion% `×2.20`, Mark stacks/shot `×2`, weapon shots `+15% [DMG]`.
- **Close Call *(Dashless Replacement)*:** Every `1.0 s` within Close Range (`≤ 500`) grants 1 stack of **Close Call** (`+7% [Close DMG]`, max 5 = `+35%`, lasts 4 s). Direct hits remove 2 stacks.

---

## B. Weapon Classes and Marks

**5 Weapon Classes** map cleanly to **4 Marks** (under the 5-mark cap, leaving 1 slot for expansion). Marks sit on the **Boss Mark Row**, separate from the player's bottom buff bar.

| Class | Weapons | Mark | Icon | Max | Duration (DPS / Sup) | Passive Effect & Burst Interaction |
|---|---|---|---|---:|---|---|
| **Artillery** | Worldender | **Burst** | Gold-crimson 4-point seal | **4** | 8 s / 8 s | Volatile charge (no debuff at 1–3). At **4 stacks** (or forced Detonation), consumes **only Burst** for `65% [ATK]/stack` (`260%` at 4; `[Spot]=1.00`). **Resonance:** `+12% [DMG]` per *other* active Mark type + triggers each active mark's Pulse **without removing them**. |
| **Rifle** | Daybreak | **Burst** | *(same)* | **4** | 8 s / 8 s | *(same)* |
| **Piercer** | Tidepiercer, Reed | **Wound** | Cyan gash | **6** | 8 s / 10 s | `+2% [Vulnerable]/stack` (max `+12%`; `+2.5%/stack` w/ Nyra sig). **Pulse:** `+6%` detonator `[ATK]/stack` (`+36%`) on Burst. |
| **Hexer** | Wraith Lantern | **Haunt** | Violet ghost flame | **6** | 8 s / 10 s | `−20 [DEF]/stack` (max `−120`; `−25/stack` w/ Lumi sig) + `22%` applier `[ATK]/stack` burn every `1.0 s` (no crit). **Pulse:** `+6%` detonator `[ATK]/stack` (`+36%`) on Burst. |
| **Prism** | Prism Halo, Facet | **Crystal** | Pink-cyan facet | **1** | 6 s / 8 s | Weak spot (`×1.18 [Spot]`, overrides Armor, attracts auto-aim) + `+10% [Crit Rate]` on hits. **Pulse:** `+36%` detonator `[ATK]` and `+10% [Crit Rate]` on Burst. |

*Why Burst resonates instead of consuming support marks:* Supports visit for 1–2 s and leave 8–10 s marks so the DPS stays on field **68–74%** of the fight and pops 2–3 Resonant Bursts per window. Because only Artillery & Rifle build Burst, support-only teams never access Burst or Resonance Pulses.

---

## C. All Six Heroes (Rules Specification)

*Ultimate Swap:* Pressing a waiting hero's lit Ultimate Swap button swaps them in (respecting the `0.8 s` swap lock), casts their Ultimate immediately, and grants `1.0 s` invulnerability (`0.4 s` in Versus). All skills grant `+8` Energy on cast.

### 1. Ilvara — Crimson Empress (`DPS / Finisher`, Sig: *Worldender*)
| Part | Trigger / Cost | Effect & Values | Bucket(s) | Dur / Stacks | Target / Swap | ICD |
|---|---|---|---|---|---|---|
| **Skill: Crown's Verdict** | Active (CD 12 s) | `180% [ATK]` + **2 [Burst]**; self `+25% [DMG]`, `+12% [Crit Rate]` | `[ATK]`, `[DMG]`, `[Crit Rate]` | 7 s / — | Self / Inactive off-field | — |
| **Ult: Final Decree** | 100 Energy | `440% [ATK]` (r=240) + forces **4-stack Burst**; sword pulses `65% [ATK]/s` (5 s); self `+20% [ATK]`, `+12% [DEF Pen]` | `[ATK]`, `[DEF Pen]` | 5 s pulse / 8 s buff | Pulse persists; buff Self only | — |
| **T1: No Mercy** | Hit Weak/Crystal/Dizzy | `+12% [DMG]` | `[DMG]` | Always | Self | — |
| **T2: Blood Tax** | Triggers Burst | `+10` Ultimate Energy | Energy | Instant | Self | — |
| **T3: Crown's Demand** | Always-on | `+5% [DMG]` per distinct support Mark on target (max `+15%`); `+15% [ATK]` per fallen ally (max `+30%`) | `[DMG]`, `[ATK]` | Always | Self | — |
| **Sig: Empress's Toll** | Wielding Worldender | `+10% [Fire Rate]`; Burst Detonations `+20% [DMG]` | `[Fire Rate]`, `[DMG]` | Always | Self | — |

### 2. Rhea — Dawn Cadet (`DPS / Striker`, *Starter*, Sig: *Daybreak*)
| Part | Trigger / Cost | Effect & Values | Bucket(s) | Dur / Stacks | Target / Swap | ICD |
|---|---|---|---|---|---|---|
| **Skill: Sunstroke** | Active (CD 10 s) | Piercing ray (30×1700) `210% [ATK]` + **2 [Burst]** + forces **Burst**; self `+22% [DMG]`, `+15% [Fire Rate]` | `[DMG]`, `[Fire Rate]` | 6 s / — | Self / Inactive off-field | — |
| **Ult: High Noon** | 100 Energy | `380% [ATK]` (r=220) + sun burns `75% [ATK]/s` (6 s, can crit); self `+18% [Close/Long]`, `+12% [Crit Rate]` | `[Range]`, `[Crit Rate]` | 6 s burn / 8 s buff | Burn persists; buff Self only | — |
| **T1: Long Shadow** | Enemy <50% HP (or t≥30 s) | `+18% [DMG]` | `[DMG]` | Condition | Self | — |
| **T2: Sunburst** | Triggers Burst | Burst `+20% [DMG]` and `+8` Ultimate Energy | `[DMG]`, Energy | Always | Self | — |
| **Sig: First Light** | Wielding Daybreak | Sun Round `+25% [DMG]`; Dawn Focus upgraded to `+10% [Crit Rate]`, `+18% [Crit DMG]` | `[DMG]`, `[Crit]` | Always | Self | — |

### 3. Nyra — Moon Oracle (`Support / Guardian`, Sig: *Tidepiercer*)
| Part | Trigger / Cost | Effect & Values | Bucket(s) | Dur / Stacks | Target / Swap | ICD |
|---|---|---|---|---|---|---|
| **Skill: Moon Veil** | Active (CD 12 s) | 4 s Shield blocks 1 hit (pops `120% [ATK]` r=400, or `200%` r=700 if hit); team `+14% [ATK]` (`+2 s` once if hit) | `[ATK]` | 9 s (+2 s) / — | Team / **Persists** | — |
| **Ult: Full Moon** | 100 Energy | Team heals `35 [HP]`; active regens `2 HP/s`, team `+16% [DMG]`, `+8% [DEF Pen]` | `[DMG]`, `[DEF Pen]` | 9 s (11 s) / — | Team / **Persists** | — |
| **T1: Moonlight** | While Nyra lives | Active regens `1.0 HP/s`; above 70% HP gains `+5% [ATK]` | `[ATK]` | Always | Active / **Persists** | — |
| **T2: Silver Conduit** | Ally Bursts during Veil/Moon | Off-field Lunar Lance deals `55%` of active hero's `[ATK]` (uses active hero's buckets) | Active's buckets | Instant | Off-field assist | 2.5 s |
| **T3: Second Dawn** | Full Moon cast | Revives 1 fallen ally at `50 HP` (1/fight, off in PvP); if all 3 alive, Full Moon lasts `+2 s` (11 s) | Duration | Passive | Team | — |
| **Sig: High Tide** | Wielding Tidepiercer | Riptide heals team `4 HP/hit`; Nyra's Wounds give `+2.5% [Vulnerable]/stack` (max `+15%`) | `[Vulnerable]` | Always | Team | — |

### 4. Lumi — Dream Witch (`Support / Hexer`, Sig: *Wraith Lantern*)
| Part | Trigger / Cost | Effect & Values | Bucket(s) | Dur / Stacks | Target / Swap | ICD |
|---|---|---|---|---|---|---|
| **Skill: Dream Hour** | Active (CD 13 s) | Slows enemy & shots `50%` (5 s); `×2` Wound/Haunt stacks gained; team `+12% [Crit DMG]` | `[Crit DMG]` | 8 s / — | Team & Boss / **Persists** | — |
| **Ult: Endless Night** | 100 Energy | Boss **Sleeps** 4.5 s (no wake on hit); `+15% [Vulnerable]` (9 s); Sleep grants hits `+8% [Crit Rate]` (4.5 s) | `[Vulnerable]`, `[Crit Rate]` | 9 s (4.5 s Sleep) | Boss / **Persists** | — |
| **T1: Lullaby** | While Lumi lives | Team Skill CDs run `25%` faster (`1.25×`); team gains `+15%` Ultimate Energy from all sources | CD / Energy | Always | Team | — |
| **T2: Nightmare Echo** | Ally Bursts during Skill/Ult | Ally's Burst `+12% [DMG]` and extends Haunt by `+2 s` (once per Haunt application) | `[DMG]` | Condition | Teammates | — |
| **T3: Sweet Escape** *(Dashless)* | Swaps out ≤ 3 s after Skill/Ult | Reduces Lumi's Skill CD by `3.0 s` and grants incoming hero `+12` Ultimate Energy | CD / Energy | Instant | Lumi + Incoming | 10 s |
| **Sig: Night Shift** | Wielding Wraith Lantern | Soul Vortex Energy rises `10 → 16`; Lumi's Haunt shreds `25 [DEF]/stack` (`−150 DEF`) | `[DEF]` | Always | Team | — |

### 5. Oren — Palace Glazier (`Support / Spotter`, *Starter*, Sig: *Facet*)
| Part | Trigger / Cost | Effect & Values | Bucket(s) | Dur / Stacks | Target / Swap | ICD |
|---|---|---|---|---|---|---|
| **Skill: Cut Glass** | Active (CD 10 s) | `130% [ATK]` + plants **1 [Crystal]** facing Oren; team `+12% [Crit DMG]` | `[Crit DMG]` | 8 s / — | Team / **Persists** | — |
| **Ult: Rose Window** | 100 Energy | `180% [ATK]` + plants/refreshes **1 [Crystal]**; team `+25% [Fire Rate]`, `+10% [DMG]` | `[Fire Rate]`, `[DMG]` | 9 s / — | Team / **Persists** | — |
| **T1: Good Glass** | Always-on | Oren's Crystals last `+2 s` (`10 s` total); teammates' hits on a Crystal gain `+6% [DEF Pen]` | `[DEF Pen]` | Always | Teammates | — |
| **T2: Clear View** | While Oren lives | Team `+10% [DMG]` on Crystals/Weak Spots; Burst on a Crystal-marked target `+10% [DMG]` | `[DMG]` | Always | Team | — |
| **Sig: Diamond Edge** | Wielding Facet | Facet plants Crystal every 2nd hit (was 3rd); Sharp Edge rises `+6% → +9% [DEF Pen]` | `[DEF Pen]` | Always | Team | — |

### 6. Tali — Shrine Keeper (`Support / Healer`, *Starter*, Sig: *Reed*)
| Part | Trigger / Cost | Effect & Values | Bucket(s) | Dur / Stacks | Target / Swap | ICD |
|---|---|---|---|---|---|---|
| **Skill: Mend** | Active (CD 10 s; always castable) | Heals lowest-HP% ally `45 [HP]`; team **Shrine Ward**: `+15% [ATK]` + active regens `2 HP/s` | `[ATK]` | 9 s / — | Team / **Persists** | — |
| **Ult: Sanctuary** | 100 Energy | Team takes `60%` less DMG (`35%` PvP); while active >50% HP, `+14% [DMG]` and `+8% [Close/Long]` | DR, `[DMG]`, `[Range]` | 10 s / — | Team / **Persists** | — |
| **T1: Warm Welcome** | Ally swaps in for Tali | Incoming hero heals `25 [HP]` and gains `+12` Ultimate Energy | HP / Energy | Instant | Incoming | 8 s |
| **T2: Sturdy** | Team passive | All heroes gain `+35% Max [HP]` and `+50 [DEF]` | `[HP]`, `[DEF]` | Always | Team | — |
| **Sig: Sacred Reed** | Wielding Reed | Reed applies Wound every 2nd hit (was 3rd); Jade Current rises `+6% → +9% [DMG]` | `[DMG]` | Always | Team | — |

---

## D. All Seven Weapons (Rules Specification)

*Condition-bound passives* keep the bottom bar ≤ 7 icons while giving each weapon a distinct bucket.

| Weapon | Class / Mark | Base Stats | Rate | Shot % | Special Shot & Mark Application | Condition Passive |
|---|---|---|---:|---:|---|---|
| **Worldender** | Artillery / **Burst** | `+30 ATK`, `+10% Close` | 1.25/s | 90% | Blast r=120 (60% splash clears enemy shots); 1 **Burst**/hit. **Supernova** (4th): `140%`, r=230, breaks stone. | **Gravity Well:** Wielder's Burst Detonations `+8% [DEF Pen]`. |
| **Daybreak** *(Starter)* | Rifle / **Burst** | `+28 ATK`, `+10% Long` | 6.0/s | 20% | Straight bolt; 1 **Burst** every 5th hit (`1.2/s`). **Sun Round** (10th): `55%` + 1 **Burst**. | **Dawn Focus:** After 6 hits, `+8% [Crit Rate]`, `+12% [Crit DMG]`. |
| **Tidepiercer** | Piercer / **Wound** | `+24 ATK`, `+10% RoF` | 12.0/s | 12% | Water needles; 1 **Wound** every 4th hit. **Riptide** (12th, 1 s): drill hits 3×`28%`, 1 **Wound**/hit (6 Wounds in 1.2 s). | **Undertow:** At **6 Wounds**, team `+7% [ATK]`. |
| **Wraith Lantern** | Hexer / **Haunt** | `+24 ATK`, `+8% Pen` | 2.5/s (×2) | 19% (×1.7) | 2 homing flames pass through & return (70%); 1 **Haunt**/initial hit. **Soul Vortex** (at 6 Haunt, 8 s ICD): `105%`, refreshes Haunt (no consume), team `+10` Energy. | **Lingering Dread:** At **≥4 Haunts**, team `+10% [Crit DMG]`. |
| **Prism Halo** | Prism / **Crystal** | `+24 ATK`, `+8% CR` | 10.0/s | 14% | Beam (reach 900, through platforms). **Halo** (10th hit, 4 s ICD): returning ring 2×`42%`, plants **1 Crystal**. | **Refraction:** While **Crystal** active, team `+8% [Close/Long]`. |
| **Facet** *(Starter)* | Prism / **Crystal** | `+26 ATK`, `+10% CD` | 2.5/s | 56% | Glass bolt. **Prismatic Bolt** (3rd hit, 1.2 s): `82%`, ignores armor, plants **1 Crystal**. | **Sharp Edge:** While **Crystal** active, team `+6% [DEF Pen]`. |
| **Reed** *(Starter)* | Piercer / **Wound** | `+24 ATK`, `+8% Close` | 8.0/s | 18% | Pierces 1 enemy for 100% DMG behind; no charged shot to count. 1 **Wound** every 3rd hit. | **Jade Current:** At **≥3 Wounds**, team `+6% [DMG]`. |

---

## E. Complete In-Game Texts (MSA-Style Exact + Beginner One-Liners)

### Marks & Cores

- **Burst** *(Artillery & Rifle Mark)*
  - *Simple:* Stacks to 4, then explodes and triggers bonus strikes from every other mark on the boss.
  - *Exact:* **(1)** Stacks up to 4 times and lasts 8 s (refreshes on new stack). **(2)** Reaching 4 stacks — or being forced by a Detonation skill — consumes all **Burst** stacks to deal `65% [ATK]` per stack (`260% [ATK]` at 4 stacks; `[Spot] = 1.00`). **(3) Resonance:** Gains `+12% [DMG]` for each other active Mark type (`Wound`, `Haunt`, `Crystal`) and triggers each mark's Pulse without removing those marks.
- **Wound** *(Piercer Mark)*
  - *Simple:* Makes the enemy take more damage from every hit.
  - *Exact:* **(1)** Stacks up to 6 times and lasts 8 s (`10 s` if applied by a Support; refreshes on new stack). **(2)** Each stack inflicts `+2% [Vulnerable]` on the target (up to `+12% [Vulnerable]`). **(3) Wound Pulse:** When **Burst** detonates, adds `+6%` of the detonator's `[ATK]` per Wound stack (up to `+36%`).
- **Haunt** *(Hexer Mark)*
  - *Simple:* Ghost flames burn the enemy and lower its defense.
  - *Exact:* **(1)** Stacks up to 6 times and lasts 8 s (`10 s` if applied by a Support; refreshes on new stack). **(2)** Each stack reduces target `[DEF]` by `20` (up to `−120 [DEF]`) and burns every 1.0 s for `22%` of the applier's `[ATK]` per stack (cannot crit). **(3) Haunt Pulse:** When **Burst** detonates, adds `+6%` of the detonator's `[ATK]` per Haunt stack (up to `+36%`).
- **Crystal** *(Prism Mark)*
  - *Simple:* Plants a glowing weak spot anywhere, even on armor.
  - *Exact:* **(1)** Max 1 stack; lasts 6 s (`8 s` if applied by a Support). **(2)** Creates a weak spot (`×1.18 [Spot]`, overrides Armor, attracts auto-aim). Direct hits on the Crystal gain `+10% [Crit Rate]`. **(3) Crystal Pulse:** When **Burst** detonates, adds `+36%` of the detonator's `[ATK]` and grants the Burst `+10% [Crit Rate]`.

- **Echo**
  - *Simple:* Every 4th shot fires an extra stronger copy and speeds up your fire rate.
  - *Exact:* **(1)** Every 4th weapon shot fires a copy dealing `120%` of the shot's base Motion% (inherits all buckets; does not add extra Mark stacks). **(2)** Grants **Echo Rhythm** for 4 s: `+8% [Fire Rate]` per stack, max 2 stacks (`+16% [Fire Rate]`).
- **Overload**
  - *Simple:* Hits fill a bar; when full, it blasts the boss and pierces defense.
  - *Exact:* **(1)** Weapon hits build Charge (normalized to fill in ~6 s of steady fire). **(2)** At 100 Charge, blasts the target for `240% [ATK]` (uses all buckets) and grants **Overcharged** for 5 s: `+12% [DEF Pen]`.
- **Big Shot**
  - *Simple:* Shoot half as fast, but each shot hits more than twice as hard.
  - *Exact:* **(1)** Multiplies weapon firing speed by `×0.50` and shot Motion% by `×2.20`. **(2)** Doubles Mark stacks applied per shot and grants `+15% [DMG]` to all weapon shots.
- **Close Call**
  - *Simple:* Stay close to the boss without getting hit to build strong close-range damage.
  - *Exact:* **(1)** Every 1.0 s the active hero stays within Close Range (`≤ 500` units) of an enemy, gain 1 stack of **Close Call** (max 5 stacks, lasts 4 s, refreshes on stack). **(2)** Each stack grants `+7% [Close DMG]` (up to `+35% [Close DMG]`). **(3)** Taking a direct hit removes 2 stacks.

### Heroes

#### Ilvara — Crimson Empress
- **Crown's Verdict** *(Skill, CD 12 s)*
  - *Simple:* Strikes with crimson blades, adds Burst stacks, and powers up Ilvara for 7 seconds.
  - *Exact:* **(1)** Sweeps crimson arcs and 3 blades dealing `180% [ATK]` and applying 2 stacks of **Burst** (detonating if target reaches 4). **(2)** Grants Ilvara **Crown's Verdict** for 7 s: `+25% [DMG]` and `+12% [Crit Rate]`. Self only.
- **Final Decree** *(Ultimate, 100 Energy)*
  - *Simple:* Drops a giant golden sword that detonates Burst, keeps pulsing, and strengthens Ilvara.
  - *Exact:* **(1)** After 0.5 s, a giant golden sword strikes a 240-radius area for `440% [ATK]` and forces a full 4-stack **Burst Detonation** on every enemy hit. **(2)** The sword stays embedded for 5 s, pulsing `65% [ATK]` every 1.0 s (persists after swap). **(3)** Grants Ilvara **Crimson Reign** for 8 s: `+20% [ATK]` and `+12% [DEF Pen]`. Self only.
- **No Mercy** *(Talent 1)* — *Simple:* Hits weak spots, Crystals, and dizzy enemies harder. | *Exact:* Ilvara gains `+12% [DMG]` when hitting a natural Weak Spot, a **Crystal**, or a Dizzy target.
- **Blood Tax** *(Talent 2)* — *Simple:* Every Burst charges her ultimate faster. | *Exact:* Each time Ilvara triggers a **Burst Detonation**, she recovers `10` Ultimate Energy.
- **Crown's Demand** *(Talent 3)* — *Simple:* Hits harder for each support mark on the boss, and if teammates fall. | *Exact:* **(1)** Ilvara gains `+5% [DMG]` per distinct support Mark type on the target (`Wound`, `Haunt`, `Crystal`, up to `+15% [DMG]`). **(2)** Each fallen teammate grants Ilvara `+15% [ATK]` (up to `+30% [ATK]`).
- **Empress's Toll** *(Signature: Worldender)* — *Simple:* Worldender fires faster and her Bursts hit harder. | *Exact:* With **Worldender**, Ilvara gains `+10% [Fire Rate]` and her **Burst Detonations** gain `+20% [DMG]`.

#### Rhea — Dawn Cadet *(Starter)*
- **Sunstroke** *(Skill, CD 10 s)*
  - *Simple:* Fires a piercing ray of light that detonates Burst and speeds Rhea up.
  - *Exact:* **(1)** Fires a piercing ray (width 30, length 1,700) through enemies and cover for `210% [ATK]`, adding 2 stacks of **Burst** and immediately forcing a **Burst Detonation** on each enemy hit. **(2)** Grants Rhea **Solar Flare** for 6 s: `+22% [DMG]` and `+15% [Fire Rate]`. Self only.
- **High Noon** *(Ultimate, 100 Energy)*
  - *Simple:* Opens a burning sun on the boss for 6 seconds and boosts Rhea's shots.
  - *Exact:* **(1)** Opens a sun on the target (220 radius) dealing `380% [ATK]`. **(2)** The sun burns for 6 s, dealing `75% [ATK]` every 1.0 s (can crit; persists after swap). **(3)** Grants Rhea **High Noon** for 8 s: `+18% [Close DMG]`, `+18% [Long DMG]`, and `+12% [Crit Rate]`. Self only.
- **Long Shadow** *(Talent 1)* — *Simple:* Hits harder when the enemy is below half health (or in the last 30 s). | *Exact:* Rhea gains `+18% [DMG]` against enemies below 50% HP (in 60 s Boss Lab: during the final 30 s).
- **Sunburst** *(Talent 2)* — *Simple:* Her Bursts deal extra damage and charge her ultimate. | *Exact:* Rhea's **Burst Detonations** gain `+20% [DMG]` and restore `8` Ultimate Energy to Rhea.
- **First Light** *(Signature: Daybreak)* — *Simple:* Sun Round hits harder and Dawn Focus is stronger. | *Exact:* With **Daybreak**, Sun Round deals `+25% [DMG]`, and **Dawn Focus** increases to `+10% [Crit Rate]` and `+18% [Crit DMG]`.

#### Nyra — Moon Oracle
- **Moon Veil** *(Skill, CD 12 s)*
  - *Simple:* Blocks one hit with a shield and boosts the team's ATK even after swapping.
  - *Exact:* **(1)** Grants a **Moon Shield** for 4 s that blocks 1 direct hit (persists after swap); when it expires or breaks, it bursts for `120% [ATK]` within 400 units (`200% [ATK]` within 700 units if it blocked a hit). **(2)** Grants the whole team **Moon Veil** for 9 s: `+14% [ATK]` (persists after swap; extends `+2 s` once if the shield blocks a hit).
- **Full Moon** *(Ultimate, 100 Energy)*
  - *Simple:* Heals everyone and boosts team damage and defense penetration.
  - *Exact:* **(1)** Instantly heals all living heroes for `35 [HP]`. **(2)** Grants the whole team **Full Moon** for 9 s (persists after swap): `+16% [DMG]`, `+8% [DEF Pen]`, and `2 [HP]/s` regeneration for the active hero.
- **Moonlight** *(Talent 1)* — *Simple:* Slowly heals the active hero and boosts ATK while healthy. | *Exact:* While Nyra lives, the active hero regenerates `1.0 [HP]/s` and gains `+5% [ATK]` while above 70% HP.
- **Silver Conduit** *(Talent 2)* — *Simple:* Fires a moon lance from off-field whenever a teammate triggers a Burst. | *Exact:* While **Moon Veil** or **Full Moon** is active, whenever a teammate triggers a **Burst Detonation**, Nyra strikes the target from off-field for `55%` of the active hero's `[ATK]` (uses the active hero's buckets; 2.5 s ICD).
- **Second Dawn** *(Talent 3)* — *Simple:* Full Moon revives a fallen ally once, or lasts longer if everyone lives. | *Exact:* **(1)** Once per fight (disabled in Versus), **Full Moon** revives 1 fallen hero at `50 [HP]`. **(2)** While all 3 heroes are alive, **Full Moon** lasts `+2 s` longer (`11 s` total).
- **High Tide** *(Signature: Tidepiercer)* — *Simple:* Riptide heals the team and her Wounds amplify more damage. | *Exact:* With **Tidepiercer**, each Riptide hit heals all living heroes for `4 [HP]`, and **Wound** stacks applied by Nyra inflict `+2.5% [Vulnerable]` each (up to `+15% [Vulnerable]`).

#### Lumi — Dream Witch
- **Dream Hour** *(Skill, CD 13 s)*
  - *Simple:* Slows the boss, doubles Wound and Haunt stacks, and raises team Crit DMG.
  - *Exact:* **(1)** Slows enemies and projectiles by `50%` for 5 s (persists after swap). **(2)** Grants **Dream Hour** for 8 s (persists after swap): **Wound** and **Haunt** marks applied gain double stacks (`×2`), and the whole team gains `+12% [Crit DMG]`.
- **Endless Night** *(Ultimate, 100 Energy)*
  - *Simple:* Puts the boss to sleep and makes it take extra damage and crits.
  - *Exact:* **(1)** Puts enemies to **Sleep** for 4.5 s (cannot act; does not wake on hit; persists after swap). **(2)** Inflicts **Endless Night** for 9 s (persists after swap): target suffers `+15% [Vulnerable]`, and during the 4.5 s Sleep all hits against it gain `+8% [Crit Rate]`.
- **Lullaby** *(Talent 1)* — *Simple:* Skills recharge faster and ultimates fill faster while Lumi lives. | *Exact:* While Lumi lives, all teammates' Skill cooldowns run `25%` faster (`1.25×`) and all heroes gain `+15%` Ultimate Energy from all sources.
- **Nightmare Echo** *(Talent 2)* — *Simple:* Teammates' Bursts hit harder and extend Haunt during her skill or ultimate. | *Exact:* While **Dream Hour** or **Endless Night** is active, teammates' **Burst Detonations** gain `+12% [DMG]` and extend **Haunt** by `+2 s` (once per Haunt application).
- **Sweet Escape** *(Talent 3)* — *Simple:* Swapping out right after her skill or ultimate cools her skill down and energizes the next hero. | *Exact:* Swapping out within 3.0 s of casting **Dream Hour** or **Endless Night** cuts Lumi's Skill cooldown by `3.0 s` and grants the incoming hero `12` Ultimate Energy (10 s ICD).
- **Night Shift** *(Signature: Wraith Lantern)* — *Simple:* Soul Vortex gives more team energy and her Haunts strip more DEF. | *Exact:* With **Wraith Lantern**, Soul Vortex team Energy rises from `10` to `16`, and **Haunt** stacks applied by Lumi reduce target `[DEF]` by `25` per stack (up to `−150 [DEF]`).

#### Oren — Palace Glazier *(Starter)*
- **Cut Glass** *(Skill, CD 10 s)*
  - *Simple:* Plants a Crystal right away and boosts the team's Crit DMG.
  - *Exact:* **(1)** Deals `130% [ATK]` and immediately plants 1 **Crystal** facing Oren. **(2)** Grants the whole team **Cut Glass** for 8 s: `+12% [Crit DMG]` (persists after swap).
- **Rose Window** *(Ultimate, 100 Energy)*
  - *Simple:* Plants a Crystal and makes the whole team shoot faster and hit harder.
  - *Exact:* **(1)** Deals `180% [ATK]` overhead and plants/refreshes 1 **Crystal**. **(2)** Grants the whole team **Rose Window** for 9 s: `+25% [Fire Rate]` and `+10% [DMG]` (persists after swap).
- **Good Glass** *(Talent 1)* — *Simple:* His Crystals last longer and teammates pierce extra DEF on them. | *Exact:* **(1)** Oren's **Crystals** last `+2 s` longer (`10 s` total). **(2)** Teammates' hits on a **Crystal** gain `+6% [DEF Pen]`.
- **Clear View** *(Talent 2)* — *Simple:* Everyone hits Crystals, weak spots, and Crystal Bursts harder. | *Exact:* While Oren lives, the team gains `+10% [DMG]` on **Crystals** or natural Weak Spots, and **Burst Detonations** on a Crystal-marked target gain `+10% [DMG]`.
- **Diamond Edge** *(Signature: Facet)* — *Simple:* Facet plants Crystals every 2nd shot and boosts team DEF Pen. | *Exact:* With **Facet**, Prismatic Bolt triggers every 2nd hit (was 3rd), and **Sharp Edge** increases to `+9% [DEF Pen]`.

#### Tali — Shrine Keeper *(Starter)*
- **Mend** *(Skill, CD 10 s)*
  - *Simple:* Heals the most hurt hero and boosts the whole team's ATK for 9 seconds.
  - *Exact:* **(1)** Heals the living hero with the lowest HP share for `45 [HP]` (always castable even at full HP). **(2)** Grants the whole team **Shrine Ward** for 9 s: `+15% [ATK]` and `2 [HP]/s` regeneration for the active hero (persists after swap).
- **Sanctuary** *(Ultimate, 100 Energy)*
  - *Simple:* Protects the team from damage and boosts damage while healthy.
  - *Exact:* Grants the team **Sanctuary** for 10 s (persists after swap): **(1)** Reduces incoming damage by `60%` (`35%` in Versus). **(2)** While active hero is above 50% HP, grants `+14% [DMG]`, `+8% [Close DMG]`, and `+8% [Long DMG]`.
- **Warm Welcome** *(Talent 1)* — *Simple:* Whoever swaps in for Tali is healed and gains ultimate energy. | *Exact:* When another hero swaps in for Tali, that hero heals `25 [HP]` and gains `12` Ultimate Energy (8 s ICD).
- **Sturdy** *(Talent 2)* — *Simple:* Everyone starts with much more HP and extra DEF. | *Exact:* While Tali is on the team, every hero gains `+35% Max [HP]` and `+50 [DEF]`.
- **Sacred Reed** *(Signature: Reed)* — *Simple:* Reed stacks Wounds faster and gives a bigger team damage boost. | *Exact:* With **Reed**, every 2nd hit applies 1 **Wound** (was 3rd), and **Jade Current** increases to `+9% [DMG]`.

### Weapons

1. **Worldender** *(Artillery — Burst)* — *Simple:* Giant plasma balls that clear enemy shots and detonate Burst every 4th shot. | *Exact:* `+30 [ATK]`, `+10% [Close DMG]`. Fires `1.25/s` for `90% [ATK]`, blast radius 120 (`60%` splash clears enemy shots); direct hits apply 1 **Burst**. **Supernova** (4th shot): `140% [ATK]`, radius 230, breaks stone, applies 1 **Burst**. **Gravity Well:** Wielder's **Burst Detonations** gain `+8% [DEF Pen]`.
2. **Daybreak** *(Rifle — Burst, Starter)* — *Simple:* Fast golden rifle that builds Burst steadily and gains Crit as you hit. | *Exact:* `+28 [ATK]`, `+10% [Long DMG]`. Fires `6.0/s` for `20% [ATK]`; every 5th hit applies 1 **Burst**. **Sun Round** (10th shot): `55% [ATK]` + 1 **Burst**. **Dawn Focus:** After 6 hits, grants `+8% [Crit Rate]` and `+12% [Crit DMG]`.
3. **Tidepiercer** *(Piercer — Wound)* — *Simple:* Rapid water needles and a drill that maxes Wounds in ~1 second. | *Exact:* `+24 [ATK]`, `+10% [Fire Rate]`. Fires `12.0/s` for `12% [ATK]`; every 4th hit applies 1 **Wound**. **Riptide** (12th shot): piercing drill deals 3 hits of `28% [ATK]`, each applying 1 **Wound**. **Undertow:** While target has 6 **Wounds**, team gains `+7% [ATK]`.
4. **Wraith Lantern** *(Hexer — Haunt)* — *Simple:* Homing flames that stack Haunt fast and summon a vortex for team energy. | *Exact:* `+24 [ATK]`, `+8% [DEF Pen]`. Fires 2 homing flames at `2.5/s` (`19% [ATK]`, `70%` return); initial hits apply 1 **Haunt**. **Soul Vortex** (at 6 **Haunt**, 8 s ICD): `105% [ATK]` (does not consume Haunt), refreshes all 6 **Haunts**, grants team `+10` Energy. **Lingering Dread:** At ≥4 **Haunts**, team gains `+10% [Crit DMG]`.
5. **Prism Halo** *(Prism — Crystal)* — *Simple:* Steady beam through platforms; every 10th hit plants a Crystal. | *Exact:* `+24 [ATK]`, `+8% [Crit Rate]`. Beam (`10.0/s`, reach 900, pierces platforms) dealing `14% [ATK]`. **Halo** (10th hit, 4 s ICD): returning ring deals 2 hits of `42% [ATK]` and plants 1 **Crystal**. **Refraction:** While **Crystal** is active, team gains `+8% [Close DMG]` and `+8% [Long DMG]`.
6. **Facet** *(Prism — Crystal, Starter)* — *Simple:* Glass crossbow that plants a Crystal every 3rd hit and boosts team DEF Pen. | *Exact:* `+26 [ATK]`, `+10% [Crit DMG]`. Fires `2.5/s` for `56% [ATK]`. **Prismatic Bolt** (3rd hit): `82% [ATK]`, ignores armor, plants 1 **Crystal**. **Sharp Edge:** While **Crystal** is active, team gains `+6% [DEF Pen]`.
7. **Reed** *(Piercer — Wound, Starter)* — *Simple:* Quick rings that pierce two enemies and stack Wounds without counting shots. | *Exact:* `+24 [ATK]`, `+8% [Close DMG]`. Fires `8.0/s` for `18% [ATK]`, piercing 1 enemy for 100% damage behind. Every 3rd hit applies 1 **Wound**. **Jade Current:** At ≥3 **Wounds**, team gains `+6% [DMG]`.

---

## F. The Bottom Effect Bar (≤ 7 Squares Max)

Only **timed active buffs** appear on the bottom FIFO bar (frame drains clockwise; stacks in corner). Marks live on the Boss Mark Row; condition/always-on passives have no square. Max possible overlap in any 3-hero team: `2` (Sup 1) + `2` (Sup 2) + `2` (DPS) + `1` (Core) = **7 squares**.

| ID | Icon Idea | Duration | Stacks | Whose |
|---|---|---:|---:|---|
| `verdict` | Crimson crown w/ 3 blades | 7 s | — | Self (Ilvara) |
| `reign` | Embedded golden sword | 8 s | — | Self (Ilvara) |
| `solar` | Golden sun-ray chevron | 6 s | — | Self (Rhea) |
| `noon` | Blazing miniature sun | 8 s | — | Self (Rhea) |
| `moon_veil` | Silver crescent shield | 9 s (+2 s) | — | Team |
| `full_moon` | Full moon w/ rising shaft | 9 s (11 s) | — | Team |
| `dream` | Violet star-clock | 8 s | — | Team / Boss |
| `night` | Closed dark eyelid | 9 s | — | Boss / Team |
| `cut_glass` | Crossed glass shard | 8 s | — | Team |
| `rose` | Stained-glass rose | 9 s | — | Team |
| `shrine_ward` | Emerald talisman leaf | 9 s | — | Team |
| `sanctuary` | Glowing shrine arch | 10 s | — | Team |
| `core_echo` | Twin blue chevrons | 4 s | 1–2 | Active |
| `core_over` | Orange lightning crack | 5 s | — | Active |
| `core_close` | Red close-range reticle | 4 s | 1–5 | Active |

---

## G. 60-Second Damage Estimates (Verified Simulation)

Tick-by-tick simulation (`dt = 0.05 s`, `/tmp/sim_verify.py`) vs. **`400 DEF` boss**, Echo Core, balanced `3/5/3/3/3/3` baseline tuning, 1.2–2.0 s support visits + **Ultimate Swap**, `0.8 s` swap lock:

| Archetype | Composition | 60 s Score | Ratio | Target | DPS Field % | Bursts | Peak Bar |
|---|---|---:|---:|---|---:|---:|---:|
| **1 DPS + 2 Sup (Benchmark)** | **Ilvara + Nyra + Lumi** | **163,359** | **100.0%** | **100** | **68.1%** | 26 | 7 |
| 1 DPS + 2 Sup | Rhea + Nyra + Lumi | 163,443 | **100.1%** | ≥ 70 | **68.1%** | 22 | 7 |
| 1 DPS + 2 Sup | Ilvara + Nyra + Oren | 159,826 | **97.8%** | ≥ 70 | **72.1%** | 26 | 7 |
| 1 DPS + 2 Sup | Ilvara + Lumi + Tali | 155,257 | **95.0%** | ≥ 70 | **68.1%** | 25 | 7 |
| 1 DPS + 2 Sup | Rhea + Nyra + Oren (Prism) | 154,657 | **94.7%** | ≥ 70 | **74.1%** | 23 | 7 |
| 1 DPS + 2 Sup | Ilvara + Oren + Tali | 142,187 | **87.0%** | ≥ 70 | **68.3%** | 24 | 7 |
| **1 DPS + 2 Sup (Starters)** | **Rhea + Oren + Tali** | **139,106** | **85.2%** | **≥ 70** | **68.1%** | 22 | 7 |
| **2 DPS + 1 Sup** | **Ilvara (World) + Rhea (Lantern) + Nyra** | **134,604** | **82.4%** | **75–90** | 88.1% | 29 | 5 |
| 2 DPS + 1 Sup | Rhea (Day) + Ilvara (Lantern) + Nyra | 132,846 | **81.3%** | 75–90 | 88.1% | 26 | 5 |
| **3 Supports (Sup wpns)** | **Nyra + Lumi + Oren** | **86,457** | **52.9%** | **50–60** | 0.0% | 0 | 7 |
| **3 Supports (Worldender)** | **Nyra (Worldender) + Lumi + Oren** | **84,109** | **51.5%** | **50–60** | 0.0% | 18 | 7 |
| **1 DPS Alone** | **Ilvara alone** | **66,621** | **40.8%** | **40–50** | 100.0% | 31 | 3 |
| 1 DPS Alone | Rhea alone | 69,988 | **42.8%** | 40–50 | 100.0% | 31 | 3 |

*Cores on benchmark (`400 DEF`, Close):* Echo `100.0%`, Big Shot `93.2%`, Overload `87.6%`, Close Call `82.8%` (higher once Tuning shifts out of Close DMG). Even putting Worldender on Nyra in a 3-support team stays at `51.5%` because supports lack DPS Base ATK, self-steroid skills/ults, and Burst signatures.

---

## H. Versus Changes (1v1 Duel & 3v3 Bell Relay)

Keeping `duel.js`'s per-player view architecture, apply these Versus overrides:
1. **Damage Scale & Caps:** Global PvP damage multiplier **`×0.045`** (recalibrated from `×0.17` for the new ATK/Crit/Bucket scale). Keep existing **`28 HP` per-hit cap** (including any Burst triggered by that hit) and **`45 HP` ultimate cap**.
2. **DEF, Pen & Crit Caps:** Hero `[DEF]` caps at **`450`** (45% DR); combined **`[DEF Pen]` + Haunt Shred** reduces rival `[DEF]` by at most **`250`** (25% DR) so tanks remain viable. **`[Crit DMG]`** caps at **`+100%`** (`×2.0`).
3. **Control, Survival & Healing:** **Dream Hour** slows movement `25%` for `3.0 s` (projectiles unchanged for lag fairness). **Endless Night** slows movement `25%` for `2.5 s` (no stun/Sleep), caps `[Vulnerable]` at `+10%`, disables Sleep Crit Rate. **Sanctuary** DR is **`35%`** (matches `PVP.haven`). All healing **`×0.50`**; Nyra's **Second Dawn** revive **disabled**.
4. **Swaps & Loadout:** Normal swap lock **`2.0 s`**; **Ultimate Swap** obeys the `2.0 s` lock and grants **`0.4 s`** invulnerability (was `1.0 s`). Marks clear on KO and are shared by allies in 3v3; `Crystal` is `×1.15 [Spot]` within `620` auto-aim range. **Cores disabled** in standard Versus; **20 Tuning Points stay active** so Vitality vs. Offense is a real PvP choice.

---

## I. The Three Riskiest Points of This Design

1. **500-unit Close/Long cliff on mobile bosses that drift:** Stepping 10 pixels across 500 units can drop a full `+22.5% [Range]` bucket while dodging on a phone stick. *Mitigation:* Add a `±40` unit hysteresis band (`≤ 520` holds Close; `> 480` holds Long) plus a clear reticle icon and ground-arc cue.
2. **Condition-bound weapon passives aren't on the bottom bar:** Keeping the bar ≤ 7 squares hides `Undertow` / `Lingering Dread` / `Sharp Edge` / `Jade Current` from the bottom row, so players may miss when Tidepiercer's `+7% [ATK]` drops off. *Mitigation:* Give the Boss Mark Row a gold border glow whenever a mark's weapon-passive threshold is met (reusing `drawMarkRow`'s existing gold highlight) and show every source in the Results breakdown.
3. **Naive `2 DPS + 1 Support` (both DPS on Burst weapons) scores `69.2%`, just below the `75–90%` band unless the second DPS takes a mark weapon (`82.4%`):** Players intuitively pair Ilvara+Worldender with Rhea+Daybreak. *Mitigation:* If the council wants double-Burst `2+1` to hit `75%+` without swapping weapons, add a **Cross-Burst** rule: casting a Burst Skill/Ult within `2 s` of swapping from another Burst hero grants `+20% [DMG]` to that Detonation.
