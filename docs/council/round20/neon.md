# Council Round 20 — Gemini Neon

## Part 1: Four Short Answers

### 1. What is strong, the biggest risk, and the smallest rule against it
**Strongest:**
- **Affix points as difficulty (Mode A)** turns easy/medium/hard into a real build puzzle: you choose downsides your team can solve instead of fighting one HP sponge.
- **One hero, then two at 10 min, then three at 20 min** lets players absorb marks and swapping before opening the harbour map.
- **Two weapon qualities** give an early value goal and a late coin sink, while turning enhancements off in Versus keeps PvP fair.

**Biggest risk:**
Stacking **two bought power layers** (top-tier weapons + coin hero enhancements) risks a **shopping wall**. If hard stages or top coin rewards require both, skill stops beating gear and players must grind coins before playing the best fights.

**Smallest rule against it:**
**Cap total bought power at +35% effective DPS over starter gear** (+15% from top weapon tier, +20% max from hero enhancements) and **cap Mode A coin payouts at 30 points** (beatable with base-tier weapons and zero enhancements). Bought power widens your safety margin and helps chase prestige scores above 30 points; it never gates full coins.

### 2. What happens when somebody has bought everything?
Be honest: a free shop with no random drops empties after 15–25 hours. Do not inflate prices to hide it. Keep four permanent goals after the last Crown is spent:
1. **Bell Trial prestige (31–45+ pts):** Repeat Crowns stop rising at 30 pts, but each of the 4 Trials keeps permanent records for highest points, fastest time, and a shareable **Trial Code** to dare friends.
2. **Lantern Voyage seals:** Clearing top chapters stamps each hero and card family on your Watch Roster.
3. **Versus (Duel & Bell Relay):** Everything open, enhancements off—pure skill forever.
4. **Zero-power Crown sinks:** Harbour banner trims, bell-tower trophies, and future free chapters.

### 3. How XP avoids being a second coin
XP is **Watch Rank**—never spent, only climbs—measuring **breadth of play**, not repeat grinding. Coins buy gear; XP unlocks **heroes** and **harbour tiers**.

| What gives XP | Rate | What needs XP (Watch Rank) |
|---|---|---|
| **Harbour Watch (XP mode):** story stages | **~60 XP/min** (~12 Crowns/min) | **Rank 2 (10 min):** Oren joins |
| **First clear** of any stage/boss | **+150–300 XP** once | **Rank 3 (20 min):** Tali joins, Harbour Map opens |
| **Fresh Squad** (first clear with a hero) | **+50% XP** per new hero | **Rank 4 (30 min):** Foundry (Cores, Forged guns) & Mode B |
| **Bell Trial (A)** & **Lantern Voyage (B)** | **~20–24 XP/min** (18–31 Crowns/min) | **Rank 5 / 7 / 9:** Ilvara / Nyra / Lumi join (never bought) |
| **Versus** | **~20 XP/min** (~15 Crowns/min) | **Rank 6:** Watch Drills; **Rank 10:** Sovereign guns & Tier-3 Trial |

After Rank 10, XP only raises your Watch Rank badge (no stats).

### 4. Two questions only you can answer
1. **Trial high score:** Rank Mode A by **highest points cleared (fastest time breaks ties)**, or **fastest time at a fixed point score**?
   *Recommendation:* **Highest points cleared, time as tie-breaker**, saved locally per boss now and ready for a permanent board on our server later (no weekly wipe).
2. **First 20 minutes:** Stretch the 6-minute Prologue (`school.js`) to 20 minutes, or keep it short (5 min, Rhea solo) and unlock Oren after Stage 1 (~10 min) and Tali after Stage 2 (~20 min)?
   *Recommendation:* **Split across Prologue + Stage 1 + Stage 2.** Real stages start faster, supports arrive one by one, and the Harbour Map opens at minute 20 with a full trio.

---

## Part 2: Deep Dive — The Bell Trial (Mode A), Harbour Map & Names

### 1. The Bell Trial (Mode A): Structure, Scenes & Timer
**The Bell Trial** is a timed 4-scene gauntlet using only existing places, servants, elites, and bosses (zero new art):
- **4 permanent Trials** (never rotate away):
  1. **Trial of the Crab:** Quay → Causeway → Foundry → *Sir Pinchalot* (450 DEF, 30% CRIT DMG RES).
  2. **Trial of the Bell:** Quay → Foundry → Ramparts → *The Ninth Bell* (300 DEF).
  3. **Trial of the Deep:** Causeway → Ramparts → Foundry → *Baron Gulp* (340 DEF, 20% CRIT RES).
  4. **Trial of the Stone:** Foundry → Ramparts → Sea Gate → *The Monolith* (400 DEF, 8% PEN RES).
- **4 scenes, one 3:30 (210 s) timer:** Scene 1 (2 servant waves, ~14k HP), Scene 2 (ranged/flying + 1 elite, ~22k HP), a **Quiet Light** restoring living heroes to 60% HP (`mendAll(.6)`), Scene 3 (2 elites + support, ~34k HP), and Scene 4 Boss (`hp: 14000 * TOUGH` = ~70k HP). Total base HP is **~140,000** (`tough: 2.5`; Foundry is 109k, Stage 5 Monolith is 130k). A starter team (~1,000 effective DPS) clears 0 pts in ~2:40; a strong Forged team (~1,800 DPS) clears in ~1:40, leaving room to add HP, DEF, and timer cuts.
- **No mid-trial checkpoints:** Unlimited free one-tap retries from Scene 1. Falling or hitting 0:00 ends the run.

### 2. How the Point Ladder Works
You toggle **Iron Tolls** (harder) and **Choir Pacts** (playstyle twists); their sum is your **Trial Score**.
- **Tier 1 (Rank 3):** Cap **12 pts** — first 10 Iron Tolls (HP up to +100%) and 4 Choir Pacts.
- **Tier 2 (Clear 10+ pts):** Cap **24 pts** — all 15 Iron Tolls (HP up to +150%) and 8 Choir Pacts.
- **Tier 3 (Clear 20+ pts & Rank 10):** **Uncapped** — all 26 affixes (HP up to +200%).

### 3. The 26 Affixes (15 Iron Tolls + 11 Choir Pacts)
Built on `data.js`, `combat.js`, `player.js`, and `stun.js` (`50 units = 1 m`, Close/Long = `10 m`, base swap CD = `1.15 s`, enemy DEF cap = `900`).

#### A. Iron Tolls (Harder — 15 Affixes)
|#|Name|Tag|Exact Effect|Steps|Pts|
|---|---|---|---|---|---|
|1|**Heavy Brass** *(HP Slider)*|hp|All enemies **+25% HP** per step (up to +200% / 420k total).|1–8|1/step (8)|
|2|**Sharp Clappers**|atk|All enemy hits **+25% DMG** per step (up to +100%).|1–4|1/step (4)|
|3|**Thick Casting**|def|All enemies **+80 DEF** per step (max 900 DEF).|1–3|1/2/3|
|4|**Hurry the Bell**|time|Timer **-20 s** per step (3:30 → 3:10 / 2:50 / 2:30).|1–3|1/2/4|
|5|**Short Breath**|reload|Reload time **+30% / +60%** (bench reload too).|1–2|1/2|
|6|**Stiff Wrists**|cd|Skill cooldowns **+25% / +50%**.|1–2|1/2|
|7|**Muted Choir**|ult|Ultimate energy from hits/time **-35% / -70%**.|1–2|1/2|
|8|**Slow Relief**|swap|Swap cooldown **+1.0 s / +2.0 s** (to 2.15 s / 3.15 s).|1–2|1/2|
|9|**Dry Shrine**|heal|All healing, barriers, and Quiet Light cut **40% / 75%**.|1–2|1/2|
|10|**Ringing Blows**|stun|Hero stun **1.5 s** (was 1 s); servant hits >15 DMG stun.|1|2|
|11|**Extra Guard**|elite|Adds 1 Precentor (S1), 1 Herald (S2), 1 elite (S3).|1|3|
|12|**Falling Shells**|bomb|Every **9 s / 6 s**, a Mortar shell targets you (16 DMG).|1–2|1/2|
|13|**Parting Ember**|ember|Defeated elites drop Censer coal (3 m fire, 5 s, 10 DMG).|1|1|
|14|**Hardened Shell**|res|Foes gain **+15% CRIT/+20% CD RES** (Step 2: **+25%/+35%, +10% PEN RES**).|1–2|2/4|
|15|**Silenced Mark**|mark|Pick 1 mark your team applies (Wound/Haunt/Crystal): foes immune.|1|2|

#### B. Choir Pacts (Changes How You Play — 11 Affixes)
|#|Name|Tag|Exact Effect|Steps|Pts|
|---|---|---|---|---|---|
|16|**Belfry Perch**|move|Ground shots **-30% DMG**; mid-air shots **+20% DMG**, fall **35% slower** firing.|1|2|
|17|**Planted Feet**|move|Run speed **-30%** (4.6 m/s); still **1.5 s** gives **+20% DMG** + stun immunity.|1|2|
|18|**Close Quarters**|range|Beyond **10 m**: **-45% DMG**; within **6 m**: **+15% DMG**.|1|2|
|19|**Long Watch**|range|Within **8 m**: **-45% DMG**; beyond **12 m**: **+15% DMG**.|1|2|
|20|**Bleeding Brass**|drain|Active hero loses **3% Max HP/s** (stops at 15%); under **50% HP**: **+25% Fire Rate**.|1|2|
|21|**Heavy Magazine**|reload|Magazines **+50% rounds**, reload time **+120%** (bench too).|1|2|
|22|**Single Bell**|swap|Swap CD becomes **8 s**; after **5 s** active, hero gains **+15% ATK**.|1|3|
|23|**Relay Choir**|swap|After **6 s** active: **-30% DMG** until swapped; swap-in gives **+20% DMG** (3 s).|1|2|
|24|**Silent Ultimates**|ult|Hits/time give **0 energy**; skill casts give team **+15 energy**, ults **+25% DMG**.|1|2|
|25|**Glass Cannon**|hp-cut|All heroes **-35% Max HP**; weak-spot & Crystal hits **+20% DMG**.|1|3|
|26|**Burst Hunger**|burst|Weapon shots **-25% DMG**; Bursts **+35% DMG**, Double Bursts refill **15% mag**.|1|2|

### 4. Fun Pairs, Broken Pairs & Anti-Exploit Rules
**Fun pairs:**
- **Belfry Perch + Parting Ember:** Rhea/Oren hang in mid-air during casts (`HANG`), dodging floor fire while getting +20% air DMG.
- **Burst Hunger + Relay Choir:** Forced 6 s swaps drive a tight Wound → Haunt → Ilvara Burst loop with Baton core and mag refills.
- **Silent Ultimates + Catalyst + Lumi:** 10 s skills + Sweet Escape feed +21 team energy per cast into +25% stronger ults.
- **Bleeding Brass + Sharp Clappers + Nyra:** Sit under 50% HP for +25% Fire Rate, catching lethal hits with Moon Veil.

**Broken pairs ("free points!") and the four rules against them:**
1. *Stacking overrides* (**Single Bell + Slow Relief**, **Silent Ultimates + Muted Choir**): free points from dead penalties. **Rule: One affix per Tag** (`swap`, `ult`, `reload`, `range`, `move`).
2. *Silencing an unused mark* (**Silenced Mark: Haunt** on Rhea/Oren/Tali): +2 free points. **Rule: Active-Squad Lock**—only marks carried by your current team's weapons can be silenced.
3. *Pact Buffet* (stacking 5 Pacts at 0 enemy HP/ATK so foes die instantly). **Rule: 4-to-1 Iron Gate**—at most **1 Choir Pact per 4 Iron Toll pts** (max 3 Pacts at 12+ Iron pts).
4. *Risk-free HP drain* (**Bleeding Brass** with +0% enemy ATK). **Rule: Minimum Threat**—Bleeding Brass requires **Sharp Clappers Step 1 (+25% enemy ATK)**.

### 5. Crowns & Records (No Weekly Pressure)
Formula: **20 Crowns** (0 pts), **+2/pt** (1–15), **+4/pt** (16–30), **capped at 110 Crowns** at 30+ pts. XP: `45 + min(pts, 30)`.

|Pts|Repeat Crowns|Run (+15 s)|Crowns/min|XP/min|One-Time Seal (per Trial boss)|
|---|---|---|---|---|---|
|0|20|1:50|**10.9**|24.5|—|
|5|30|2:05|**14.4**|24.0|+60 Crowns|
|10|40|2:25|**16.6**|22.8|**Bronze Seal** (+100 Crowns)|
|15|50|2:45|**18.2**|21.8|+140 Crowns|
|20|70|3:05|**22.7**|21.1|**Silver Seal** (+200 Crowns)|
|25|90|3:20|**27.0**|21.0|+250 Crowns|
|30|110|3:35|**30.7**|20.9|**Gold Seal** (+350 Crowns)|
|35/40+|110 (cap)|3:40|**30.0**|20.5|**Violet (35) / Obsidian (40)** (prestige)|

Pushing to 30 pts nearly **triples** Crowns/min—grinding 0 pts never wins—and records never wipe weekly.

### 6. The Harbour Map (Veridia)
Minutes 0–20 stay linear: **The Ninth Toll** (0–6 min, Rhea) → **Silent Quay** (6–10 min, Rank 2: **Oren**) → **Lantern Causeway** (10–20 min, Rank 3: **Tali**). Then one illustrated **Veridia Harbour** map opens with clickable pins:

|Place|Opens|What Stands There on Day One|
|---|---|---|
|**Quay & Causeway**|Min 20 (Rank 3)|**Harbour Watch** (story stages, top XP/min + Fresh Squad bonus).|
|**The Belfry**|Min 20 (Rank 3)|**The Bell Trial** (Mode A: Crab & Bell open; Deep at 1-4, Stone at 1-5).|
|**Proving Pier**|Min 20 (Rank 3)|**Training Dummy & 60 s Boss Lab**; test unowned gear free.|
|**The Breakwater**|Min 20 (Rank 3)|**Versus** (1v1 Duel & 3v3 Bell Relay; all open, Drills & Cores off).|
|**The Watch Yard**|Min 20 / Rank 6|Team roster at Min 20; **Watch Drills** (enhancements) at Rank 6.|
|**Great Foundry**|Min 30 (Rank 4)|Shop: **Core Sets** & **Forged** guns (Rank 4), **Sovereign** guns (Rank 10).|
|**The Outer Pier**|Min 30 (Rank 4)|**The Lantern Voyage** (Mode B: 20-stage 60 s card runs).|

**Visibly closed on Day One (greyed pins, zero build cost now):** **The Sunken Lock** (future Co-op Bosses), **Palace Glassworks** (future Crown cosmetics), **The High Spire** (future Chapter 2 & new Bells).

### 7. Names Across Veridia
|Thing|Name|Role|
|---|---|---|
|Coin|**Crowns**|Buys weapons, cores, and Watch Drills.|
|XP / Level|**Watch XP / Watch Rank**|Never spent; unlocks heroes, shop tiers, and places.|
|Prologue|**The Ninth Toll**|5-minute solo Rhea opening.|
|XP Mode|**Harbour Watch**|Story chapters; highest XP/min.|
|Mode A|**The Bell Trial**|4-scene timed affix trial; top Crowns/min & records.|
|Mode B|**The Lantern Voyage**|60 s stage runs with 2-family blessing cards.|
|Practice|**The Proving Pier**|Training Dummy, free tests, 60 s bosses.|
|PvP|**The Breakwater**|1v1 **Duel** & 3v3 **Bell Relay** (Drills & Cores off).|
|Weapon Tier 1|**Forged**|Best DMG per Crown; clears all normal fights.|
|Weapon Tier 2|**Sovereign**|Dearer, +15% DMG for hardest stages & prestige.|
|Hero Enhancements|**Watch Drills**|PvE-only Crown upgrades (off in Versus).|

### 8. How Every Part Feeds the Others
```text
[Min 0-20: Ninth Toll -> Quay -> Causeway] (Rhea -> Oren -> Tali, Rank 3)
        |
        v
+================== VERIDIA HARBOUR ==================+
| HARBOUR WATCH (High XP, Fresh Squad)                |
|   -> Watch Rank UP -> Unlocks Heroes & Shop Tiers   |
|         |                                           |
|         v                                           |
| THE BELL TRIAL (A) <--Crowns--> LANTERN VOYAGE (B)  |
| (3m affix puzzle)               (60s card synergy)  |
|         |                             ^             |
|         v                             |             |
| GREAT FOUNDRY & WATCH YARD -----------+             |
| (Cores, Forged -> Sovereign guns, Watch Drills)     |
|         |                                           |
|         +-> Push 30-45+ Trial Pts & Top Chapters    |
|                                                     |
| PROVING PIER (test gear) & BREAKWATER (fair PvP)    |
+=====================================================+
```
