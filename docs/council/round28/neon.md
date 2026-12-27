# Round 28 — Neon

## 1. Damage formula
**Reasoning:** Right. Every bracket multiplies (`combat.js`), so order changes nothing and `+15% ATK` alone equals `+15% DMG` alone (with stacked `DMG`, `+15% ATK` is worth *more*). Flat `ATK−DEF` would also favour `+15% ATK` (`115−40=75` vs `60×1.15=69`) and zero out hits on 120–450 DEF foes. **Keep the rule**; show five steps (same colour adds first; steps multiply):

1. **Attack:** Shot share of **ATK** times **ATK** bonuses. *(100 ATK, 200% skill, +25% ATK: 250.)*
2. **Defence:** 10 **DEF** cuts 1% off the hit (cap 90% foes, 60% heroes). **Haunt** lowers **DEF**; **DEF Pen** less **PEN RES** ignores part of that cut, never below 0%. *(300 DEF=30%; 15% Pen less 5% PEN RES=10% ignored, 20% left: 200.)*
3. **Range & Critical:** Add **Close DMG** (≤10 m) or **Long DMG** (>10 m). On a crit (**Crit Rate** less **CRIT RES**, cap 100%), add **Crit DMG** less **CRIT DMG RES**. *(+25% Long: 250; crit 120%−20%=+100%: 500.)*
4. **Spot:** Weak spot ×1.4, **Crystal** ×1.18, open ×1.3, armour ×0.5. *(Weak spot: 700.)*
5. **DMG & Vulnerable:** Multiply by **DMG**, then **Vulnerable**. *(+20% DMG: 840; +10% Vulnerable: 924.)*

## 3. 3 against 3: Bases
- **Map (3000 wide, ~300 u/s, 6 s fall):** Spawns `180`/`2820` (1.5 s shield). Bases **A** `750` (floor), **B** `1500` (mid deck `y=404`), **C** `2250` (floor); zone `±110`. Home ~2 s, mid ~4.5 s from spawn.
- **Capture:** 3.0 s solo (×1.4 two, ×1.7 three). Enemy bases neutralise at 1.5 s, flip at 3.0 s; contested stops capture and scoring; empty decay after 2 s.
- **Score:** First to **100** (180 s; tie: bases held, then KOs). **1/2/3 bases: +0.5/+1.3/+2.5 per s** (3-base win: 40 s).
- **Comebacks:** **99% lock** (need ≥2 bases to hit 100); contested bases stop ticking at once; flipping an enemy base gives capturers +15 energy and +20 HP.
- **844×390 HUD:** Top strip: blue bar, `A·B·C` badges (owner colour, take ring, white contest pulse), clock, red bar. Off-screen edge arrows; team-coloured names over heads.
- **Two gadgets later:** **Shockwave** (280-unit knockback, 18 s CD, shoves rivals off bases/mid deck) and **Recall Pad** (drop at a base, warp back within 15 s, 25 s CD).

## 6. Hero and weapon
**Keep the present.** Focus and signature passives rely on each hero's weapon. Confusion came from the shop: owned legendaries become locked 1,800 XP mythics without saying "Legendary owned", while Lumi's Wraith Lantern sells for 250 coins before 2,700 XP. Pair hero+weapon icons on the XP timeline, label owned guns `"Mythic upgrade (Legendary owned)"`, and note `"Or free with Lumi at 2,700 XP"`.

## 8. Challenge pacts
**Yes, serious problem.** Three pacts add 6–8 points. Bypassing the 12/24 cap while still counting in `pts`, `COINS`, and `SEALS` lets cap-12 hit **20 pts** on run 1 (skipping Tier 1, claiming the 200-coin seal, removing caps), lets cap-24 hit **32 pts** (350-coin seal, 110 coins), and shows `30 of 24`. **Fix:** make pacts **0 points** and give **+10% coins per pact** on win (max +30%).

## 13. Focus box (560×150)
**Improve the plan:** a linear 0–70% bar crams all six marks into the right third (0–45% is 64% of width, making 42% look full at 0/6). Give `0→first mark` 25% width, space the six marks evenly across 75%, and list sources below (dimmed at `+0%`). No coloured border.

```
+--------------------------------------------------------------------+
| [*] Steady Hand   Crit Rate: 54%         Now: +8% Crit DMG (2/6)   |
| Rhea grows with Crit Rate. Every mark adds +4% Crit DMG.           |
|                  45%      50%     [3★]     60%      65%     [6★]   |
| |████████████████▓|▓▓▓▓▓▓▓▓|▒▒▒▒▒▒··|········|········|········|   |
|  █ Weapon 42%   ▓ Cores +8%   ▒ Enhancements +4%                   |
| [3★] 55%  A critical Sun Round applies 1 Burst.                    |
| [6★] 70%  Each critical hit makes Sunstroke ready 0.1 s sooner.    |
+--------------------------------------------------------------------+
```

## Other points (changes only)
- **2. Pause:** `Leave` left, big `Resume` right; online Versus warns `"Fight keeps running"`.
- **4. Versus:** Ask Name once (editable chip after); code Join/Watch skips mode.
- **5. XP:** Open scrolled to next locked point; pair hero+weapon icons.
- **7. Shop:** Sort Buyable, Need coins (shortfall), XP-locked, Owned.
- **9. Cards:** Keep unseen cards readable (dimmed); pin chosen family's 3/5/7 strip on top.
- **10. Effects:** Keep crisp outlines/cores on enemy attacks so glows preserve hitboxes.
- **11. Scenes:** Flash a `Go→` arrow and cue when the last foe falls.
- **12. Enemies:** Observable traits only (`Heavy armour`, `Opens after Burst`), never advice.

## What I would NOT do
- Do not switch to `ATK−DEF` or remove the hero's weapon present.
- Do not make Versus a 4-screen wizard for returning players.
- Do not ship Bases gadgets before Bases is proven, or let pacts breach the 12/24 cap.
- Do not duplicate Hero gear inside Collection (keep Collection to Cards and Enemies).
