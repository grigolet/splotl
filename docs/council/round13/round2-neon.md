# Council Round 2 — Vote & Self-Audit (Gemini Neon)

## Part 1: Vote on the 14-Point Merged Plan (`round2-plan.md`)

1. **Formula — YES.** Adopting `Power%` and snapshotting attacker stats at launch while evaluating target marks/DEF at impact keeps mental math exact and prevents swap-timing exploits on slow projectiles.
2. **Attributes — YES.** Linear DEF (`10 DEF = 1% DR`), the 500-unit Close/Long split with 480/520 hysteresis (a 1-bit `isClose` flag per view), and rejecting Ground/Airborne fit dashless phone play cleanly.
3. **Free tuning — YES.** 20 free points (0–10 per line) paired with Astra's target-boss damage preview (including wasted Pen/Crit warnings and 2–3 saved spreads per hero) makes theorycrafting immediate.
4. **Four marks — CHANGE.** Collapsing Artillery and Rifle into one 4-class/4-mark table is cleaner, but our Burst reset silently deletes overflow stacks. **Replacement:** When Burst reaches `≥ 4` stacks (from Big Shot or skills), spend `4` and **carry surplus** (`stacks -= 4`, cap remainder at 3), as in Astra's design.
5. **Marks belong to weapons, not heroes — YES.** Allowing any hero to apply their equipped weapon's mark while preserving Oren's Crystal casts and DPS Burst skills respects existing visual art and enables flexible loadouts.
6. **Team vs. personal buffs — CHANGE.** Leaving personal buff timing unspecified risks ambiguity on whether benched timers pause. **Replacement:** Personal DPS buffs **keep counting down on the bench** (inactive for teammates, never paused); off-field cast effects (Final Decree sword, High Noon sun) keep the stats snapshotted at cast.
7. **Heroes — YES.** Neon's six hero cards deliver 1–2 s support visits and dashless play (`Sweet Escape` needs no 15-frame hurtbox replay), subject to the exact card fixes in Part 2 below.
8. **Weapons — CHANGE.** Condition-bound weapon passives lack rules for dead owners, duplicates, and multi-target fights. **Replacement:** Support weapon passives apply only against enemies carrying the required mark, require a **living** owner (active or benched), and never stack with duplicate weapons; DPS weapon passives apply to the active wielder only.
9. **Cores — CHANGE.** On Worldender (`1.25/s`, 3.2 s per 4 shots), Echo Rhythm's 4 s timer leaves only 0.8 s grace during dodges or swaps. **Replacement:** Increase Echo Rhythm duration from `4 s` to **`5 s`**, have Close Call reuse the `480/520` hysteresis, and clarify Big Shot's counter rule (Part 2, #2).
10. **Energy — YES.** Starting at `0` with effort-normalized hit gain and 70% bench share creates a clear build-up to the first Ultimate Swap window around seconds 15–20 instead of a `t = 0` ultimate dump.
11. **Ultimate swap — CHANGE.** Auto-returning 1.2 s after a DPS ultimate would yank the player off Ilvara/Rhea mid-window or fight manual Skill casts. **Replacement:** Restrict optional auto-return (`1.2 s`, off by default) to **Support ultimates only**, and cancel it immediately if the player presses Skill, manual Swap, or if the prior hero fell.
12. **Effect bar — CHANGE.** Dual-timer effects (`Moon Veil` 4 s shield / 9 s buff, `Dream Hour` 5 s slow / 8 s buff, `Endless Night` 4.5 s Sleep / 9 s debuff) need readable sub-timers. **Replacement:** Keep the ≤ 8 timed-effect bar and golden mark rims, and add Astra's **inner rim** for shorter shield/control sub-timers (clearing when broken).
13. **Boss health — YES.** 150,000 HP across 10 layers (`x10` → `x0`) with golden overkill in 60 s Boss Lab matches our simulation range (~139k–163k), while Stage bosses still die at `x0`.
14. **Versus — CHANGE.** `1.2 s` swap lock and tuning off online are right, but Neon's Part H missed three PvP balance holes Astra caught. **Replacement:** In Versus, **(a)** reduce Tali's `Sturdy` to `+15% Max [HP]` and `+20 [DEF]`, **(b)** disable Worldender's projectile deletion against rival shots, and **(c)** cap all Mark durations at `5 s`.

---

## Part 2: Five Concrete Card Bugs, Contradictions & Exploits to Fix Before Coding

### 1. Daybreak's `Dawn Focus` Has No Reset Condition & Support Weapon Passives Leak on Death/Multi-Mob
- **Problem:** In `round1-neon.md`, Daybreak's `Dawn Focus` ("After 6 hits, `+8% [Crit Rate]`, `+12% [Crit DMG]` while on the field") never expires once reached, even after swapping away and back. Meanwhile, `Tidepiercer`, `Wraith Lantern`, `Prism Halo`, `Facet`, and `Reed` do not forbid dead owners, duplicate-weapon stacking, or hitting an unmarked mob while a different mob holds the mark.
- **Exact fix:**
  - Make **`Dawn Focus`** a timed self-buff (`dawn_focus` square on the bar — total peak stays `≤ 8`, still only 7–8 max): landing 6 hits grants `+8% [Crit Rate]` and `+12% [Crit DMG]` (`+10% / +18%` with Rhea) for **`5 s`**, refreshing on every hit and clearing immediately on swap-out.
  - All 5 support weapon passives check **per target struck**, require the weapon's owner to be **alive** (active or benched), and apply **at most once per weapon ID** per team.

### 2. Daybreak Double-Burst Contradiction & `Big Shot` Breaking Prism Weapons
- **Problem:** Daybreak says both "every 5th hit applies 1 Burst" and "`Sun Round` (every 10th shot) applies 1 Burst" — shot 10 is also hit 10 (a multiple of 5), making it ambiguous whether shot 10 adds 1 or 2 Burst stacks. Separately, `Big Shot` halves fire rate and "doubles Mark stacks applied per shot," which gives zero benefit to 1-stack `Crystal` weapons (`Facet`, `Prism Halo`), halving their Crystal application speed.
- **Exact fix:**
  - **Daybreak:** Applies **1 [Burst] on every 5th landed hit** only; `Sun Round` (every 10th shot) deals `55% [ATK]` (`+25% [DMG]` with Rhea) without a second Burst clause.
  - **Big Shot:** Halves effective fire rate (`×0.50`), multiplies shot `Power%` by `×2.20`, adds `+15% [DMG]` to weapon shots, and **advances weapon hit/shot counters by 2 per landed hit/shot** (replacing "doubles Mark stacks applied"), preserving Burst/Wound/Haunt pace and keeping Facet/Prism Halo Crystal cadence intact.

### 3. AoE Multi-Burst Energy Exploit (`Blood Tax` / `Sunburst`) & `Final Decree` Deleting Existing Burst Stacks
- **Problem:** Neither Ilvara's `Blood Tax` (`+10` Energy per Burst) nor Rhea's `Sunburst` (`+8` Energy per Burst) has an ICD. In Stage 1 or 3v3, hitting 4–5 enemies with `Sunstroke` (1,700-unit piercing ray) or `Final Decree` (240-radius AoE) detonates 4–5 Bursts at once for `+32` to `+50` instant Ultimate Energy on one cast. Additionally, `Final Decree` "forces a full 4-stack Burst" regardless of current stacks, deleting 1–3 existing Burst stacks for nothing.
- **Exact fix:**
  - Add a **`1.0 s` ICD** to both **Ilvara's `Blood Tax`** and **Rhea's `Sunburst`** (zero change on single bosses; caps AoE casts at one Energy grant).
  - Change **Final Decree** from "forces a full 4-stack Burst" to **"applies 4 stacks of [Burst] to each enemy hit"** — combined with Burst surplus carry-over (Point 4), existing 1–3 stacks are preserved after detonation instead of deleted.

### 4. Unspecified Stat Owner on Off-Field Damage (`Moon Veil` Pop, `Haunt` Burn, `Final Decree` / `High Noon` Pulses)
- **Problem:** If Nyra casts `Moon Veil` and swaps to Ilvara before the shield breaks, it is unclear whose `[ATK]`/`[Crit]` the `120% / 200%` blast uses. `Haunt` burn lacks a clear rule when two heroes refresh it or when team `[ATK]` buffs are active. And `Final Decree`'s 5 s sword pulses / `High Noon`'s 6 s burn pulses conflict with Point 6 if their self-buffs aren't explicitly applied *before* launch snapshot.
- **Exact fix:**
  - **Moon Veil blast** snapshots **Nyra's** stats at cast (evaluating distance from the active hero's position at pop). **Nyra's `Silver Conduit`** explicitly remains the sole exception using the **active hero's** live attack stats.
  - **Final Decree** applies `Crimson Reign` *before* the sword strike and **High Noon** applies its self-buff *before* the sun spawns, so both the impact and all off-field pulses snapshot those stats cleanly.
  - **Haunt burn** snapshots the applier's full `[ATK]` (including active `[ATK]` buffs) at application, only overwriting the stored `[ATK]` if a refresher's `[ATK]` is higher, and retains Lumi's `−25 DEF/stack` flag until Haunt expires.

### 5. `Tali`'s `Warm Welcome` Frame-1 Swap-Spam Exploit & Missing Off-Field Hazard Indicators on the Effect Bar
- **Problem:** Swapping off Tali on frame 1 of a fight (even at 100% HP, having done nothing) immediately triggers `Warm Welcome` for `+12` free Ultimate Energy, encouraging degenerate `t = 0` swap-spam. Separately, if personal DPS buff squares (`reign`, `noon`) hide when Ilvara/Rhea swaps out, players cannot see the remaining duration of the 5 s embedded sword or 6 s burning sun.
- **Exact fix:**
  - **Warm Welcome** triggers only if Tali has been **active for at least 1.0 s** OR cast `Mend`/`Sanctuary` during that visit (still keeps the 8 s ICD and 1–2 s support rhythm, kills frame-1 swap-spam).
  - Keep `reign` (5 s sword pulse inner rim) and `noon` (6 s sun burn inner rim) visible on the bottom bar in dimmed owner color while pulsing off-field, and add `dawn_focus` (`5 s`, Daybreak wielder only) to the Section F effect-bar table (peak remains `≤ 8`).
