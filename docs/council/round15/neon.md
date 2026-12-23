# Council, round 15 — Gemini Neon

## 1. The two halves

Claude's split—**Gear owns static sheet stats; Heroes own `% ATK` hits, marks, durations, triggers, `[DMG]`, `[Fire Rate]`, heals, shields, CC, and energy**—is right, but breaks in three places if applied naively:

1. **Additive `[DMG]` pile-up.** Moving all support buffs into `[DMG]` cuts a second support's `+20% [DMG]` to `~+11%`, while `[Fire Rate]` hits `CAPS.rof = 1.0` (Rhea alone reaches `+65%`).
2. **Hero fragility spike.** Today heroes carry `150–240 DEF` (`15–24%` cut in `hurt()`). Zeroing hero `DEF` without starter `DEF` on weapons makes enemies hit `18–31%` harder.
3. **Support sameness.** Without separate multiplicative levers, all four supports blur into `[DMG]` + sustain.

**Fix:**
- **Zero hero-stat buffs on hero kits.** No skill, ult, or talent adds `ATK%`, `CR`, `CD`, `Pen`, `Close/Long`, `HP%`, or `DEF`.
- **Supports own enemy-side debuffs and action economy.** Cutting enemy `DEF`, `PEN RES`, `CRIT RES`, or `CRIT DMG RES` (plus `[Vulnerable]` and `[Spot] ×1.18`) targets enemies, not hero sheets, and multiplies with `[DMG]`: Lumi shreds `DEF`/`PEN RES`/`CRIT RES` + `[Vul]` + CC; Oren plants Crystals + shreds `CRIT RES`/`CD RES` + team RoF; Nyra shields + Moon Lances + revives; Tali heals + overheal barriers + `60%` DR + energy.
- **Weapon passives stay in the Gear half** and may still grant team `ATK%`, `Pen`, `Crit`, or `Range` while their mark holds.

**Shared body (all six):** `100 HP`, `0` of every other stat (`ATK`, `DEF`, `CR`, `CD`, `Pen`, `Close`, `Long`, `RoF`, `PEN/CRIT/CD RES`).

**Tuning points:** **Now:** Cut `20`→**10 Gear Stand-in points** (max `5`/stat, **default `0`** so bare weapons are baseline). Drop `Fire Rate`; add `RES`. Per point: `ATK +3%`, `Pen +3%`, `CR +3%`, `CD +6%`, `Close/Long +3.5%`, `HP +6% & +15 DEF`, `All RES +3%` (`~+18%` max offense). **Cores:** Cut to **6**. **Clothes+Gems:** Delete.

## 2. Weapons

With the `100 HP / 0` body, no weapon `add.rof`, and signature `pair` bonuses moved into weapon text, all seven sit within **±7%** of today's `EVEN`-tuned DPS vs `DEF = 300` (`statSheet()` + `duty()`):

|Weapon|Kind|ATK|CR|CD|Pen|Close|Long|HP|DEF|RES (P/CR/CD)|vs today (N/F)|Identity & signature line|
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---|---|
|**Worldender**|DPS|122|36%|95%|25%|25%|0%|+0|150|5/0/0%|-2.8%/-7.4% *(+4.5%/-0.4% Ilvara)*|Close armor-cracker. *Ilvara:* `+10%` RoF, Bursts `+20%` DMG.|
|**Daybreak**|DPS|120|42%|100%|18%|0%|25%|+0|140|0/5/0%|-0.5%/+4.4% *(cold -8.2% F)*|Long crit sniper. *Rhea:* Sun Round `+25%` DMG, Focus `+10% CR/+18% CD`.|
|**Tidepiercer**|Sup|114|28%|80%|16%|10%|6%|+30|240|10/10/10%|+2.1%/-1.6%|Tankiest frontline gun. *Nyra:* Riptide `+4 HP`/hit team, Wound `+2.5%` Vul.|
|**Wraith Lantern**|Sup|106|30%|85%|26%|0%|14%|+0|160|5/5/15%|-4.9%/+3.4%|Highest Pen (`26%`), light hexer. *Lumi:* Vortex `+11` en, Haunt `-25` DEF.|
|**Prism Halo**|Sup|106|44%|85%|18%|8%|12%|+15|190|5/10/5%|+0.8%/-0.3%|Highest base CR (`44%`), steady beam. Universal spotter.|
|**Facet**|Sup|106|32%|110%|22%|0%|16%|+15|200|10/5/5%|-3.4%/+7.0%|Highest base CD (`110%`), heavy bolts. *Oren:* Prismatic every 2nd hit, `+9%` Pen.|
|**Reed**|Sup|110|26%|80%|14%|14%|5%|+30|220|5/15/10%|+0.1%/-0.7%|Sturdy medic gun. *Tali:* Wound every 2nd hit, Jade Current `+9%` DMG.|

DPS guns bring higher `ATK`, `+25%` range, strong Crit/Pen, and `100 HP / 140–150 DEF`; Support guns bring `+15–30 HP`, `190–240 DEF`, RES, or one specialist stat. `DEF`/`RES` move onto Clothes later.

## 3. Heroes

Existing skill/ult names and `skills.js`/`marks.js` hooks kept where they fit.

### Rhea — Striker (CD 10 s)
- **Sunstroke:** Launch a straight ray, piercing through walls and enemies, dealing 210% ATK as DMG. The ray applies 2 Burst marks on the enemies in contact with it and makes the Burst explode. **Passive:** Rhea gains 22% DMG and 15% Fire Rate for 6 s.
- **High Noon:** A sun explosion opens on the target, dealing 380% ATK as DMG to every enemy nearby (4.4 m). The sun follows the targeted enemies for 6 s, burning them for **75% ATK as DMG** per second. **Passive:** Fire Rate +30% for 10 s.
- **Talents:** (1) *Double Flare:* Sunstroke applies 2 more Burst marks (4 total). (2) *Twin Sun:* Summoning High Noon triggers a second 380% ATK explosion 0.4 s later. (3) *Zero Dawn:* Summoning High Noon sets Sunstroke's remaining cooldown to 0.5 s once and adds +20% Fire Rate for 10 s.

### Ilvara — Finisher (CD 12 s)
- **Crown's Verdict:** Three blades strike for 180% ATK as DMG and apply 2 Burst marks. **Passive:** Ilvara gains +25% DMG for 7 s, or +40% DMG vs enemies below 50% HP or dizzy.
- **Final Decree:** After 0.5 s, a sword falls in a 4.8 m circle for 440% ATK as DMG and 4 Burst marks, then pulses 65% ATK as DMG/s for 5 s. **Passive:** Ilvara's Bursts deal +30% DMG for 8 s.
- **Talents:** (1) *Executioner's Edge:* Against Wound, Haunt, or Crystal targets, Crown's Verdict strikes again for 120% ATK as DMG and 1 Burst mark. (2) *Lingering Sentence:* Final Decree lasts 8 s and its final pulse detonates a 4-stack Burst on every enemy inside. (3) *Blood Tax:* Each Burst Ilvara detonates grants 12 energy (1 s CD) and cuts Crown's Verdict CD by 1.5 s. *(Reuses `g.taxT`.)*

### Nyra — Guardian (CD 12 s)
- **Moon Veil:** A 4 s shield blocks 1 hit for the active hero, then bursts for 120% ATK as DMG within 8 m (200% ATK within 14 m if blocked) and applies 2 Wounds. **Passive:** Team gains +12% DMG for 9 s (11 s if blocked) and active hero heals 2 HP/s.
- **Full Moon:** Restores 35 HP to all living heroes. **Passive:** For 9 s, team gains +15% DMG, takes 20% less damage, and active hero heals 3 HP/s.
- **Talents:** (1) *Aegis Shell:* Moon Veil blocks 2 hits, healing the active hero 15 HP per block. (2) *Silver Conduit:* During Moon Veil or Full Moon, teammate Bursts fire a moon lance for 65% of that teammate's ATK as DMG (2.5 s CD). *(Coded.)* (3) *Second Dawn:* Once per fight, Full Moon revives 1 fallen hero at 50 HP; if none fell, +3 s duration. *(Coded.)*

### Lumi — Hexer (CD 13 s)
- **Dream Hour:** Slows all enemies and shots 50% for 5 s. **Passive:** For 8 s, Wound and Haunt stacks count ×2 and enemies lose 8% PEN RES.
- **Endless Night:** Puts all enemies to sleep for 4.5 s; damage does not wake them. **Passive:** For 9 s, enemies take +18% Vulnerable, and sleeping enemies lose 15% CRIT RES.
- **Talents:** (1) *Nightmare Echo:* During Dream Hour or Endless Night, teammate Bursts deal +15% DMG and extend Haunt 2 s (once per fresh Haunt). *(Coded.)* (2) *Sweet Escape:* Swapping Lumi out within 3 s of skill/ult cuts Dream Hour CD 3 s and gives incoming hero 12 energy (10 s CD). *(Coded.)* (3) *Spreading Gloom:* Endless Night applies 2 Haunt stacks to every enemy on screen and speeds team skill CDs 25% while active.

### Oren — Spotter (CD 10 s)
- **Cut Glass:** Fires a straight-line shard piercing enemies for 130% ATK as DMG and planting 1 Crystal on the first hit. **Passive:** For 8 s, Crystal targets lose 12% CRIT RES and 20% CRIT DMG RES.
- **Rose Window:** Fires a wide straight-line prism shard for 180% ATK as DMG through all enemies, planting 1 Crystal on the primary target. **Passive:** Team gains +25% Fire Rate and +10% DMG for 9 s.
- **Talents:** (1) *Twin Pane:* Cut Glass fires 2 shards in a narrow spread and Oren's Crystals last 11 s. *(Reuses `N.longer.t`.)* (2) *Shatter Line:* Rose Window plants a Crystal on every enemy pierced (up to 3). (3) *Clear View:* Hits on Oren's Crystals deal +12% DMG; Bursts on a Crystal deal +15% DMG and cut Cut Glass CD 2 s. *(Extends `N.clear`.)*

### Tali — Healer (CD 10 s)
- **Mend:** Restores 45 HP to the living hero with the lowest HP share. **Passive:** For 9 s, active hero heals 3 HP/s; team gains +12% DMG and +20% energy gain.
- **Sanctuary:** Raises a 10 s river ward around the team. **Passive:** Team takes 60% less damage for 10 s; above 50% HP, active hero gains +22% DMG.
- **Talents:** (1) *Overflowing Cup:* Mend also heals the other two living heroes 20 HP; overhealing becomes a 4 s barrier up to 25 HP. (2) *Warm Welcome:* Swapping a hero in for Tali (after 1 s) heals 25 HP, grants 12 energy, and cuts Mend CD 2 s (8 s CD). *(Extends `N.warm`.)* (3) *Still Water:* Sanctuary heals all living heroes 25 HP and pulses 160% ATK as DMG within 6 m, clearing nearby shots.

## 4. Enemy defence

**Formulas:** `effPen = clamp(Pen - PEN_RES, 0, 0.6)`, `defLeft = max(0, min(0.6, max(0, DEF - shred)/1000) - effPen)`, `effCR = clamp(CR - CRIT_RES, 0, 1)`, `effCD = max(0, CD - CRIT_DMG_RES)`. Haunt's flat `DEF` shred bypasses `PEN RES`.

|Enemy|Tier|DEF|PEN RES|CRIT RES|CD RES|Character & counter|
|---|---|---:|---:|---:|---:|---|
|**Skid**|Servant|180|0%|5%|0%|Light wedge; raw DPS/AoE.|
|**Piper**|Servant|160|0%|0%|15%|Hollow brass; steady fire.|
|**Chime**|Servant|140|0%|15%|0%|Swaying aerial; high CR / Oren.|
|**Door**|Servant|320|12%|5%|25%|Iron shield; Haunt (`+23%`) or flank.|
|**Censer**|Servant|150|5%|5%|10%|Frail brazier; sniper priority.|
|**Vane**|Servant|120|0%|18%|0%|Nimble diver; Crystal or weak hang.|
|**Herald**|Servant|240|10%|10%|15%|Warded banner; Burst breaks ward.|
|**Mortar**|Servant|280|8%|5%|25%|Cast-iron toad; Pen/Haunt.|
|**Precentor**|Elite|320|10%|5%|25%|Armored choir; Haunt (`+20%`) + dizzy.|
|**Marshal**|Elite|280|5%|18%|10%|Fast lancer; Oren (`+21%`) + Daybreak.|
|**Cantrix**|Elite|220|15%|12%|30%|Warded singer; Oren (`+23%`), Wound, Bursts.|
|**Ninth Bell**|Boss|300|5%|5%|15%|Balanced starter; all builds work.|
|**Monolith**|Boss|400|12%|5%|20%|Stone slab; Worldender + Lumi (`+27%`).|
|**Sir Pinchalot**|Boss|450|18%|10%|35%|Fortress shell; Haunt (`+32%`) + Bursts (`≥60%` dummy floor).|
|**Baron Gulp**|Boss|340|5%|22%|30%|Rubbery hide; Oren (`+24%`) + Daybreak.|
|**Dummy**|Boss|300|0%|0%|0%|Neutral benchmark.|

**Enemy PEN & Crit:** Servants `0% PEN / 0% CR`. Elites `15% PEN / 15% CR / 40% CD`. Bosses `15% PEN` (Bell/Gulp) or `25% PEN` (Monolith/Crab), `20% CR` (`+10%`/Rage), `50% CD`. PvP uses equipped stats. Low `40–50%` `CD` adds `~6–8` dmg on crits (no one-shots) while making hero `DEF`/`RES` count.

**Phone UI:** No numbers on servants in combat. Targeted elite/boss bar shows at most **2 icon pills** for notable stats (`DEF≥300`, `PEN RES≥10%`, `CRIT RES≥15%`, `CD RES≥25%`), dimmed/green when shredded. Tapping a stage-preview portrait shows all 4 stats.

## 5. Tankier

Q4 resistances add `~15–30%` effective HP (`EHP`) on armored/evasive foes. Keep `TOUGH = 5`, set `L.tough`, and apply **`×1.40` Elite HP** (`Precentor`, `Marshal`, `Cantrix`):

|Stage|Old `tough`|New `tough`|Raw HP (old→new)|EHP|Good player (bare / 4+2)|3-star|
|---|---:|---:|---|---:|---:|---:|
|**1. Silent Quay**|1.00|**1.75**|16,050→30,713|×2.24|61–70 s / 54–62 s|**85 s**|
|**2. Lantern Causeway**|1.00|**2.00**|13,600→30,000|×2.62|68–80 s / 58–68 s|**95 s**|
|**3. Iron Court (Hard)**|1.30|**2.10**|41,405→86,205|×2.58|125–138 s / 105–116 s|**145 s**|
|**4. Moonlit Ramparts**|1.15|**2.10**|21,793→43,155|×2.37|82–95 s / 72–82 s|**110 s**|

*(Sample HP S1/S3: Skid `788/945`, Door `1,750/2,100`, Vane `525/630`, Precentor `9,188/11,025`, Marshal `9,800/11,760`, Cantrix `8,575/10,290`. Stage 5 Monolith stays `75,000 HP`, already `+25%` EHP from new defence.)*

**Why tanky servants stay fun:** (1) At `800–950 HP`, light servants survive `2–3 s` and complete 1–2 overlapping attacks. (2) **Burst stagger:** Bursts flinch servants `0.8 s` and break Door's shield `3 s` (like Herald's banner). (3) **Weak windows** (Door's back, Vane's hang, elite `dizzy`) nearly halve kill time. (4) Sniping Herald and lining up piercing skills (`Sunstroke`, `Cut Glass`, `Worldender`) pay off clearly.

## 6. Cores

Eight sets for 6 slots (`4+2` or `2+2+2`); zero single-piece stats; `2-pc` = Equipment stat; `4-pc` = MSA mechanic.

|Set|Role|2-piece|4-piece mechanic|In the fight|
|---|---|---|---|---|
|**1. Echo** *(old)*|DPS|`+7% ATK`|Every 4th shot fires an `80%` copy (no marks) and grants `+6%` RoF `5 s` (max `2`).|Ghostly twin shots trail every 4th bullet with a rising hum.|
|**2. Overload** *(old)*|DPS|`+7% DEF Pen`|Hits fill a target bar (`~6 s`); full, blasts `180% ATK` and cuts target `PEN RES` `10%` `5 s`.|Orange bar fills over the target, then snaps in an arc flash.|
|**3. Big Shot** *(old)*|DPS *(playstyle)*|`+18% Crit DMG`|`×0.5` RoF; shots deal `2.25×` dmg, count `2×` for marks/charge, and gain `+25%` weapon `[DMG]`.|Slow, oversized slugs kick the hero back with heavy hitstop.|
|**4. Close Call** *(old)*|DPS *(playstyle)*|`+8% Close DMG`|Every `1 s` within `10 m` adds `1` stack (`4 s`, max `5`): `+5% [DMG]` each. Hit `-2`; dash-dodge `+2`.|Five orbiting gold ticks tighten around the hero up close.|
|**5. Relay Bell** *(new)*|Support|`+15% HP, +40 DEF`|Swapping out within `3 s` of skill/ult gives incoming hero `+16% [DMG]` `8 s` and `10` en (`12 s` CD).|Golden chime ring ripples onto the incoming hero on swap.|
|**6. Deep Brand** *(new)*|Support|`+8% Crit Rate`|Marks last `+3 s`; teammate Burst on wearer's Wound/Haunt/Crystal blasts `110%` of triggerer's ATK and shreds `60 DEF` `6 s` (`4 s` CD).|Coloured runes flare and crack downward when a Burst pops.|
|**7. Harbour Ward** *(new)*|Support|`+10% P/CR RES, +15% CD RES`|Heal or shield gives active hero a `6 s` halo: `-15%` dmg taken, and above `70%` HP `+14% [DMG]`, `+10%` RoF.|Steady sea-gold ring orbits the active hero while healthy.|
|**8. Glass Prism** *(new)*|DPS/Spotter|`+8% Long DMG`|Every `5` hits on weak spot/Crystal/dizzy shatters `140% ATK`, extends Crystal `2 s`, cuts target `CRIT RES` `10%` `6 s` (`4 s` CD).|Pink-cyan glass splinters burst off the weak spot every 5th hit.|

**Expected `4+2` gain over nothing (full rotation):** `2+2+2` gives **`+21–23%`**. **DPS `4+2`** gives **`+29–34%`** neutral (`Echo +30%`, `Overload +33%`, `Big Shot +29%`, `Close Call +32%`/`+37%`, `Glass Prism +32%`) and **`+36–45%`** on counter-bosses. **Support `4+2`** adds **`+10–16%`** team DPS each (`~+45–52%` full squad).

## 7. Biggest risk and what to leave out first

**Biggest risk:** Landing **five coupled shifts at once** (zero-stat bodies, weapon stats, 18 talents, 4 enemy defence stats, `×2.2–2.6` stage EHP) risks widening the gap between Lumi/Oren shred squads and starter teams until **Stage 3 (Hard)** hits like a brick wall.

**Leave out first:** (1) **Enemy Crit (`CR`/`CD`)**—keep at `0` in PvE until Clothes/Gems exist; ship enemy `DEF`/`RES` + elite `PEN` first. (2) **Talent 3 for non-Rhea heroes** if coding time is tight—ship Rhea's 3 + Talents 1–2 for the rest first. (3) **Sets 5–8** next round—migrate the 4 classics first to prove the 6-slot UI.
