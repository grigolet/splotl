# Round 15 · Astra

## 1. The two halves

Give every hero **100 HP, 0 in every other attribute**. Require a weapon. Its shot pattern, magazine, stats and pair text travel with it. Move all six pair effects unchanged onto their weapons, conditional on the named wearer. Keep support mark lifetimes of 10/10/8 s for Wound/Haunt/Crystal versus 8/8/6 s for strikers and finishers.

Heroes decide **when a hit matters**. Rhea cashes in a line of marks immediately. Ilvara saves a full Burst for an opening. Nyra rewards blocking, Lumi accelerates setup, Oren changes the point of impact and Tali buys another rotation. Replacing every lost stat with DMG would make them interchangeable and dilute each bonus. At +50% DMG, another 15 points add just 10% output. Keep separate levers through timing, Spot, Vulnerable and extra hits.

Retire all 20 points now. Ignore saved allocations, retain them for rollback and remove EVEN from the runtime fallback. Let players freely change guns and keep today's team core choice until sets replace it. Later, seals buy chosen pieces. Never bring points back. Give the tutorial pistol Daybreak's base package with 102 ATK and no pair effect, preserving its slow, markless shot.

## 2. Weapon packages

HP is added to 100. ATK and DEF are flat. Other attributes are percentages, Crit DMG is the bonus, all RES start at zero. Close includes 10 m. DPS columns show old → new at each range.

|Weapon|ATK|Crit Rate|Crit DMG|PEN|Close/Long|RoF|HP|DEF|Close DPS|Long DPS|
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
|Worldender|116|34|100|23|24/4|9|0|150|211→216|177→181|
|Daybreak|112|42|95|16|4/24|9|5|160|236→234|281→279|
|Tidepiercer|102|28|80|17|6/4|19|30|240|223→228|223→224|
|Wraith Lantern|102|30|88|24|4/10|9|0|160|176→176|184→186|
|Prism Halo|102|42|84|14|4/10|9|10|180|175→164|183→173|
|Facet|104|29|120|18|4/10|9|15|200|168→169|176→178|
|Reed|100|32|80|14|12/4|9|25|220|148→148|138→137|

Checked both ranges with combat.js statSheet, 300 DEF, zero RES, signature wearer (Oren for Prism Halo), EVEN versus empty tuning. Includes reload, Focus and Ilvara's paired RoF. Excludes Bursts, combat triggers and skills. Largest deviation −6.13%. A single gun cannot preserve every old off-pair combination. Show sustained and opening values separately for Daybreak.

## 3. Heroes

Skill cooldowns appear in brackets. Ultimates cost 100 energy. All three talents are active for this balance pass. Self bonuses apply on field. Update forceBurst to retain overflow for Sunstroke like addMark does for Decree. Team effects, marks and placed attacks survive swaps. Repeat casts refresh durations. Healing and control deal zero damage unless specified.

### Rhea · Striker

**Sunstroke (10 s).** Launch a straight ray through walls and enemies for 34 m, dealing 210% ATK as DMG. Apply 2 Burst marks to each enemy hit and detonate immediately, consuming up to 4. **Passive:** Rhea gains 22% DMG and 15% RoF for 6 s.

**High Noon.** A sun explodes on the target for 380% ATK as DMG within 4.4 m. It follows the target for 6 s, burning enemies inside for 75% ATK as DMG each second. **Passive:** Rhea gains 30% RoF for 10 s.

1. Sunstroke applies 2 more Burst marks. Keep excess marks after detonation.
2. High Noon explodes again after 0.5 s for 190% ATK as DMG within 4.4 m.
3. Casting High Noon cuts Sunstroke's remaining cooldown to at most 0.5 s once and adds another 20% RoF for 10 s.

### Ilvara · Finisher

**Crown's Verdict (12 s).** Three blades deal 180% ATK as DMG in total and apply 2 Burst marks. **Passive:** Ilvara gains 25% DMG for 7 s.

**Final Decree.** After 0.5 s a sword deals 440% ATK as DMG within 4.8 m and applies 4 Burst marks, preserving earlier stacks. It strikes there for 65% ATK as DMG each second for 5 s. **Passive:** Ilvara's Bursts deal 35% more DMG for 8 s.

1. Verdict strikes again for 180% ATK as DMG against targets already below 40% HP, without marks.
2. Each Burst during Verdict or Decree gives Ilvara 10 energy, once per second.
3. Decree's last pulse applies 1 Burst mark per distinct support mark, up to 3.

### Nyra · Guardian

**Moon Veil (12 s).** Block 1 hit on the active hero within 4 s. The shield ends for 120% ATK as DMG within 8 m, or 200% within 14 m after a block. **Passive:** The active hero heals 1 HP/s for 9 s.

**Full Moon.** Restore 35 HP to each living hero. **Passive:** For 9 s the team gains 16% DMG and the active hero heals 2 HP/s.

1. Blocking extends Veil's healing by 2 s and grants the active hero 12 energy.
2. During either passive, a teammate's Burst calls a lance for 55% of that teammate's ATK as DMG, once per 2.5 s.
3. Full Moon revives 1 fallen hero at 50 HP once per fight. With nobody fallen it lasts 2 s longer.

### Lumi · Hexer

**Dream Hour (13 s).** Slow all enemies and their shots by 50% for 5 s. **Passive:** Double incoming Wound and Haunt stacks for 8 s, capped at 6 each.

**Endless Night.** Put all enemies to sleep for 4.5 s, even through damage. **Passive:** All enemies gain 15% Vulnerable for 9 s.

1. During either passive the team's skills recharge 25% faster and energy gains rise 10%, once even if both overlap.
2. During either passive a teammate's Burst extends Haunt by 2 s once per fresh application.
3. Swap out within 3 s of either cast to subtract 3 s from Dream Hour's cooldown and give the incoming hero 12 energy, once per 10 s.

### Oren · Spotter

**Cut Glass (10 s).** Fire 1 Crystal straight at 21 m/s for up to 34 m, dealing 130% ATK as DMG and planting it on first enemy contact. **Passive:** The team's Crystal hits gain 10% DMG for 8 s.

**Rose Window.** Fire 1 Crystal along the same path for 180% ATK as DMG and plant it on impact. **Passive:** The team gains 25% RoF for 9 s.

1. Crystals planted by either cast last 10 s instead of 8.
2. Cut Glass passes through its first target and also strikes and marks the second.
3. Rose Window also fires at the 2 nearest other enemies within 8 m of the target, once each for 90% ATK as DMG and 1 Crystal.

### Tali · Healer

**Mend (10 s).** Restore 45 HP to the living hero with the lowest HP percentage. **Passive:** The active hero heals 2 HP/s for 9 s.

**Sanctuary.** Reduce team damage taken by 60% for 10 s. **Passive:** During Sanctuary the active hero gains 14% DMG while above 50% HP.

1. At battle start, automatically cast a free Mend once that replaces healing with a 45 HP barrier per living hero until spent. It starts no cooldown or regeneration.
2. Swapping out within 3 s of Mend restores 25 HP and grants 12 energy to the incoming hero, once per 8 s.
3. Sanctuary repeats Mend's 45 HP heal once at 5 s.

## 4. Enemy defence

Subtract each RES in percentage points from the corresponding total, then clamp PEN/Rate/bonus Crit DMG to 0–60/100/300%. Damage factor = 1 − clamp((DEF − Haunt shred)/1000 − effective PEN, 0, 0.60). Expected crit factor = 1 + effective Rate × effective bonus, both as fractions. Keep Crystal's ×1.18 spot and +10 points of Rate on Crystal hits and marked Bursts. It still works against zero RES.

|Enemy|DEF|PEN RES %|Rate RES %|Crit DMG RES %|Opening|
|---|---:|---:|---:|---:|---|
|Skid|200|0|0|0|Line up the rush|
|Piper|210|0|0|18|Long DMG|
|Chime|220|0|10|0|Crystal|
|Door|310|0|0|0|Blast around shield|
|Censer|200|6|0|0|Haunt|
|Vane|190|0|12|0|Burn through dive|
|Herald|210|0|0|25|Burst drops banner|
|Mortar|290|5|0|0|Haunt at range|
|Precentor|340|0|0|12|PEN after shield|
|Marshal|380|5|0|0|Haunt before charge|
|Cantrix|270|0|12|0|Crystal after orbs|
|Bell|300|0|0|0|Any rotation|
|Monolith|420|8|0|0|Haunt bypasses PEN RES|
|Crab|450|0|0|25|Facet and PEN|
|Gulp|350|0|14|0|Crystal or burn|
|Dummy|300|0|0|0|Reference|

PEN RES subtracts a flat amount. While DEF remains, extra PEN still buys the same reduction. Vary DEF itself to change the value of investing in PEN. Even Reed retains 6% PEN against Monolith. Six paired Haunts raise its defence factor from 0.64 to 0.79. Keep enemy PEN and Crit at zero, attack power unchanged and hero RES hidden until relevant. Daybreak with Tali starts with about 179 effective HP versus 180 today. Show one dominant defence icon beside the target bar. Tap the portrait in pause or stage preview for all four numbers and the selected gun's effective values.

## 5. Tankier

Multiply **current** HP after TOUGH ×5 and stage tough. Elite factors replace servant factors. Include approach enemies and HP overrides. Leave orbs, tutorial and stage 5 HP alone.

|Stage|Existing tough|Servants|Elites|Total HP before → after|Shot workload|Good clear|
|---|---:|---:|---:|---:|---:|---:|
|Quay|1|1.35|1.20|16,050→21,105|×1.40|70 s|
|Causeway|1|1.50|1.25|13,600→19,525|×1.54|80 s|
|Iron Court|1.30|1.20|1.14|41,405→47,892|×1.30|135 s|
|Ramparts|1.15|1.35|1.20|21,793→28,730|×1.46|100 s|

Workload compares summed HP divided by expected long-range focused Daybreak body damage before and after. Ignores travel, splash, marks and openings. Times are targets. Iron Court already fields six elites with 29,900 HP combined. If good clears exceed 150 s, cut its elite factor to 1.05 first.

Keep attack cadence. Let a Burst disable Door’s frontal guard for 2 s (×0.4 becomes ×1 on ordinary shots). Its rear weak spot still pays ×1.4. Keep Herald's banner break and Vane's exposed recovery. Use an explicit elite flag for heavy landing and death effects since scaled HP crosses the current 400 threshold.

## 6. Core proposals

Six slots per hero. Four pieces include the pair bonus once. Effects belong to the wearer unless specified. No stats on individual pieces. Each row ends with its visible cue.

|Set|2 pieces|4 pieces|Cue|
|---|---|---|---|
|Echo|+5% Crit Rate|Every fourth shot copies at 120% damage without marks, energy or further copies. Gain 8% RoF for 5 s per copy, refresh up to 2 stacks.|Twin trails|
|Overload|+5% PEN|At 12.6 accumulated hit energy before team bonuses, spend 12.6 to blast that enemy for 240% ATK and gain 12% PEN for 5 s.|Coil flashes orange|
|Big Shot|+12% Crit DMG|Half firing rate, ×2.2 shot power, +15% shot DMG. Spend 2 ammo and count twice for charges and marks.|Oversized rounds|
|Close Call|+6% Close DMG|Each second within 10 m grants 7% Close DMG for 4 s, refreshing up to 5 stacks. Taking damage costs 2 stacks.|Five teeth light up|
|Relay|+6% Long DMG|Swap out within 3 s of casting a skill to refill the incoming magazine and give 10 energy, once per 12 s.|Gold baton|
|Undertow|+15 HP|On applying the sixth Wound, spread 3 Wounds to the nearest 2 other enemies within 6 m, once per 6 s. Spread cannot trigger itself.|Forked green wave|
|Vigil|+60 DEF|Healing or blocking builds 1 charge per second at most. Spend 3 on swap out to shield the incoming hero for 25 HP for 6 s.|Three moons join|
|Afterimage|+5% ATK|When an enemy carrying your Crystal dies, fire it at the nearest enemy within 10 m for 100% ATK and plant it anew, once per 3 s.|Pink ricochet|

Worldender with Close Call 4 + Echo 2 at three average stacks gains (1.51/1.24) × (1.39/1.34) − 1 = **26.3%** close DPS versus empty slots, 38.0% at five. Relay gives up to 50 extra energy per minute plus reloads. Measure support sets by team output and survival.

## 7. Biggest risk

The starter team loses several simultaneous offensive bonuses while enemies gain HP and RES. Weapon parity cannot guarantee rotation parity. Compare two complete starter rotations on the dummy before locking HP. If damage falls over 10%, restore lost output through skill coefficients first. Defer enemy outgoing Crit and PEN entirely.
