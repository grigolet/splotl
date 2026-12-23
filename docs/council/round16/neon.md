# Council, round 16 — Gemini Neon

## 1. Stances

Replace `drawnPose()`'s uniform idle (`hip:-L+.1, lean:.02, feet:[[9,0,0],[-2,0,0]]`) with six visual-only profiles (`gunH()` unchanged). Format: `hip(-L+), lean(rad), feet([front]/[back] as [x,y,rot]), gx/gy(-T+), idle ga, breath(amp/freq), habit`:

- **Rhea** (high-cheek rifle crouch): `+4.8, +.18, [12,0,-.08]/[-11,0,.14], -1/+15.5, -.06, .75/3.8`. Every `4.5s/.55s`: sight-check (`lean+.05, head+.06, gx+1.5`).
- **Oren** (widest glazier brace): `+5.6, +.12, [13,0,-.10]/[-12,0,.12], +1/+18.5, +.04, 1.0/2.1`. Every `5.5s/.65s`: string-tug (`gx-2.2, hip+.8`, snaps `.12s`).
- **Tali** (heel-up martial poise, `X±1.8` @ `1.2rad/s`): `+4.0, -.05, [11,-1.2,-.25]/[-9,0,.08], 0/+16.5, -.18, .90/2.4`. Every `5.0s/.7s`: toe-shift (`X+3.5, feet[0][1]→0, ga-.08`).
- **Ilvara** (tall hip-slung swagger): `+2.4, -.08, [12,0,-.12]/[-8,0,.22], -4.5/+23.5, -.22, .85/2.3`. Every `4.8s/.6s`: cannon-heft (`gy-2.5, ga-.10`, drops `hip+1.2`).
- **Nyra** (floating toes, `hip+=sin(t*2.2)*2.2`): `-1.5, +.06, [8,-2.5,.35]/[-7,-1,.28], +2/+17.5, +.02, 1.15/2.2`. Every `6.0s/.8s`: lunar-crest (`hip-3.0, head-.10, hair/tail+.18`).
- **Lumi** (crooked-knee hunch): `+6.4, +.26, [10,0,-.18]/[-11,-1.5,.32], +3.5/+21.0, +.16, .95/4.6`. Every `3.6s/.5s`: hop (`hip-2.2, head+.14, ga-.20`, lands `squash+.08`).

**Firing (`fireHold 0→1` in `.08s`, decay `.25s`; weight `W`: `.4` Reed/Prism, `.65` Tide/Lantern, `1.0` Day/Facet, `1.5` World):** Snap `ga→wa`; back foot braces (`feet[1][0]-=3.5*fireHold`), `hip+=1.8*fireHold`, `lean+=.08*fireHold` (Ilvara `-.04`). On `s.kick`: shoulders pitch (`lean-=.14*W*kick, X-=2.8*W*kick, hip+=1.6*W*kick`), `head+=.08*W*kick`, climb (`ga-=(.14*W+(s.big?.12:0))*kick, gx-=(5+4*W)*kick`). Rapid guns jitter `gy+=(fxr(p.n*7)-.5)*2.2*kick`; continuous guns add `lean+=sin(t*55)*.02`.

## 2. Weapon by Weapon

Colour order: **ink→deep→mid→`#fff`** (frame-1 muzzle/hit = pure `#fff`).

- **Daybreak:** *Muzzle:* 3 alternating jagged polygons (`p.n%3`, `48–74×22–34, .09s`, `#5a3a10→#e79a2b→#ffc12e→#fff`) + jittering brake-vents (`18–26`); Sun `1.6×`+2 rings. *Shot/Trail:* `64–86×6` needle (every 3rd `#fff`), 6-pt ribbon+2 sparks (`.18s`). *Impact:* `R36` star+`7–10` back-cone streaks (`16–32px,.22s,±1.1rad`); Sun +14 blades+`R90` double ring. *Ejecta/Cam:* spinning brass (`6.4×2.5,1.0s`, 2 bounces)+2 sparks; kick `2.2px` (Sun `6px/shake5`).
- **Facet:** *Muzzle:* 3-cycle string snap (`.14s,12px`)+diamond (`34px,.08s,#2a1150→#7fe9ff→#fff`)+4 flecks. *Shot/Trail:* `36×10` bolt+glint; Prismatic +2 chevrons+7-pt `#ff8fe8→#7fe9ff→#fff` ribbon. *Impact:* `X`-crack (`R44,.09s`)+`9–12` tumbling inked shards (`5–9px,.38s`); Prismatic 16 shards+`R78` ring. *Ejecta/Cam:* 3 rail flecks (`.28s`); kick `3.8px` (Prismatic `7px/shake6`).
- **Reed:** *Muzzle:* alternating top/bottom jade spike (`p.n%2,28–40px,.07s,#17463a→#2f9e78→#d2ffe6→#fff`)+`R18` crescent. *Shot/Trail:* `38×4` darts alternating `±2.5px` Y, 4-pt ribbon+`R10` ring. *Impact:* chime-pop (`R26,.20s`)+5 emerald streaks+pierce exit-spurt. *Ejecta/Cam:* jade-brass casing (`4.6×1.9,.75s`); kick `1.2px±.5px` Y.
- **Worldender:** *Perf:* replace `drawImpact`'s per-billow gradients with 3-pass flat inked discs+1 cached `fxGlow`. *Muzzle:* blast-cone (`70×44,.13s,#1c0f52→#6a35ff→#19e0ff→#fff`)+2 rings+4 breech arcs. *Shot/Trail:* `R34/54` orb shedding 2 embers/`.08s`, 9-pt double ribbon, 3 zigzags. *Impact:* `.06s` star (`1.3×R`)→`11/15` flat cooling billows→2 rings+12 embers+6 floor chips. *Ejecta/Cam:* 3 vent sparks (`.35s`); kick `6.5px` (Supernova `11px/shake11`).
- **Tidepiercer:** *Muzzle:* foam cone (`36–50px,.06s,#0f4a78→#1c9fb8→#3fe0ee→#fff`)+4 spray drops (`±.45rad`) every 2nd shot; Riptide `64px` ring. *Shot/Trail:* alternating helix (`p.n%2`), 10-pt aqua/white ribbon; Riptide +8 beads+`R120` wake. *Impact:* `6–8` droplets+`R32` foam ring (`.22s`); Riptide +3 `R58` cross-slashes. *Ejecta/Cam:* 2 mist puffs/4th shot; kick `1.5px` (Riptide `7px/shake6`).
- **Wraith Lantern:** *Muzzle:* violet flare (`R36,.12s,#2a1150→#7a26d8→#d08bff→#fff`)+4 gems+2 soot embers. *Shot/Trail:* twin flames (`±.15rad` jitter), 18-pt triple ribbon; Vortex 5 ink arms+7 inward sparks. *Impact:* `.06s` pinch→`6–9` soul-wisps (`14–22px,.35s`)+`#12061f` pop. *Ejecta/Cam:* 2 ash-diamonds (`.45s`); kick `2.5px` (Vortex `6px/shake5`).
- **Prism Halo:** *Muzzle:* pulsing star (`R26–34,37rad/s`)+5 `PSPLIT` gems+spark/`.10s`. *Shot/Trail:* beam gains 2 jagged threads (`12Hz`)+`900u/s` chevrons; Halo trails 12-pt pink/cyan ribbon. *Impact:* 5 backward spectral rays+6 bouncing `PSPLIT` sparks (`.24s`)+jittering `R34` star. *Ejecta/Cam:* 1 mote/`.12s`; tremor `.9px` (Halo `5px/shake4`).

**Top 3 impact-per-draw changes:** (1) 3-frame alternating asymmetric muzzle polygon + frame-1 `#fff` core (`p.n%3`, ~4 fills, 0 gradients); (2) directional backward `lineTo` spark-streaks + 1-frame white cross per hit (6–8 lines); (3) opposite-aim camera kick (`1.2–6.5px,.06s` decay) separate from `shake`.

## 3. General Violence & Readability Budget

- **Enemy reactions:** Per-hit jitter (`jX=cos(hitA)*(crit?5:2.5)`, decays `.06s`, clamped `±8px`) + `squash+=.04`. Crits/weak/Crystal: `.045s` white flash (`alpha.45`) + `24px/.12s` gold/white slash. Armor: 3 steel ricochets (`#c9ced8,±75°`) + `.025s` dim flash. Bursts: `.08s` flash + `.35` squash.
- **Hit-stop/Shake/Debris/Numbers:** Normal `0ms`; charged/heavy `25ms` (`180ms` CD); Burst `50ms`; Double Burst `75ms`; servant kill `30ms`. Caps: kick `8px`, `shake 16px`, numbers `14` (normal `18px/.55s`, crit `26px/.7s` pop `1.65→1.05` arc `vx±35,vy-140`, Burst `42px/.95s`). Hits `<70u` from `FLOOR` throw 3 sparks (`.24s`); blasts eject `4–6` inked chips (`3–5px,.45s`).
- **Budget (60fps, 8 foes):** `g.bits≤140` (evict casings/smoke first), `g.rings/eff≤30`, casings `≤18`, numbers `≤14`, **0** per-frame gradients. Unreadable above ~150 bits or opaque blasts in `FLOOR-180..FLOOR`.
- **Enemy Bullet Protection Rule:** (1) **Z-order (`view.js:48`):** Draw `g.bits` **below** `g.foes` (`Enemies→PlayerRings→Hero→Shots/Muzzle→Bits→ENEMY BULLETS→Alerts→PixelSnap→Numbers→HUD`). (2) **Reserved palette:** Scarlet `#ff2a3a`+`#fff` core+`3.5px` `#1a0818` rim belong only to enemy hazards. (3) Player blasts `>80px` cap at `alpha≤.75` after `.08s`. (4) Every `drawFoe` keeps `≥3px` ink rim + `≥4px` white core.

## 4. The Last Blow

Stage clock (`g.t`) freezes immediately at `0.00s`; `ts` = world time-scale.

**(a) Mid-stage Elite (`1.65s`):**
- `0.00–0.14s` (`ts=0`): Clock & elite bullets freeze; `1.10×` zoom (`35%` toward elite); `.04s` white-gold flash (`alpha.65`)+radial lines; music ducks `-14dB` (`400Hz` LPF); crack SFX.
- `0.14–0.65s` (`ts=.12`): Elite shudders (`±6px`), `fxDying` fissures; 2 blasts at `.24s,.44s` (`R75,shake7`).
- `0.65–1.05s` (`ts=.35→.70`): `.06s` pinch→blast (`R160`, 28 shards, 2 rings, `shake13`, `.06s` flash); elite bullets evaporate; gong-boom.
- `1.05–1.65s` (`ts=.70→1`): Zoom `1.10×→1×`; music restores `.45s`; `"ELITE DOWN"` fades `1.45s`; clock resumes `1.65s`. *(Final enemy: hold `ts=.35` + `1.4s` breath, banner `2.45s`.)*

**(b) Boss (`4.60s` to banner, `6.20s` to results):**
- `0.00–0.28s` (`ts=0`): Clock locks permanently; `g.foes` freeze; music cuts to **silence** (`.05s`); `.06s` white flash (`alpha.85`)+speed-lines; `1.18×` zoom; shatter+sub-bass.
- `0.28–1.60s` (`ts=.10`): Boss convulses (`±4→±12px`), `fxDying` blades; 5 blasts (`.38,.62,.85,1.08,1.32s`, `R70–110`, rising pitch, `shake6→11`, 10 sparks each); bullets bleach/dissolve. Silence holds.
- `1.60–1.85s` (`ts=.05`): `fxGather` sucks 18 streaks inward; zoom `1.18×→1.24×`; rising whine.
- `1.85–2.65s` (`ts=.20→.55`): `.10s` white-out (`alpha.92`), boss vanishes; triple ring (`R380`), 45 shards+12 stones (`fxImpact`), `shake18`; boom+bell toll.
- `2.65–4.20s` (`ts=.85→1`, **`1.55s` pause**): Zoom `1.24×→1×`; embers cool; hero settles; wind tail until `3.60s`, then victory chords rise. No text yet.
- `4.20–4.60s`: Hero cheer; `sting_clear`+`cry('clear'/'victory')`; `"STAGE CLEAR"`/`"CHALLENGE COMPLETE"` slams in.
- `4.60–6.20s`: Stars stamp (`4.75,5.05,5.35s`); results at `6.20s`.

## 5. Chapters of 60-Second Stages

**One fixed screen (`w=1760`), not scrolling.** Walking 10–14s wastes 20% of a 60s clock, expires 8–10s buffs/marks, and weakens pacing. Fixed arenas keep 100% density, vary 3–4 platforms/props per stage, and stay distinct from today's scrolling stages.

**7 stages/chapter:** `x-1,2` normal, `x-3` **Hard**, `x-4` normal, `x-5,6` **Hard**, `x-7` **Boss** (Ch.3 **Baron Gulp**, Ch.4 **Monolith**). Next wave spawns `.5s` after clear (or `≤1` servant left after `14s`).

**Ch.1 — Veridia Harbour** (`quay`/`causeway`, `tough 1.0–1.7`):
- `1-1` (N): `2Skid,1Piper` → `2Skid,1Piper,1Chime`.
- `1-2` (N): `1Door,2Skid` → `1Door,2Piper,1Chime`.
- `1-3` (**H**): `2Skid,1Door` → `2Piper,1Chime` → **`1Precentor`**,`2Skid`.
- `1-4` (N): `2Vane,1Censer` → `2Vane,1Censer,2Piper`.
- `1-5` (**H**): `1Door,2Censer` → **`1Cantrix`**,`2Vane` → **`1Precentor`**,`2Piper`.
- `1-6` (**H**): `1Door,2Censer,1Chime` → **`1Precentor`**,**`1Cantrix`**,`2Skid`.
- `1-7` (**Boss**): **The Ninth Bell** (`14,000` effective HP).

**Ch.2 — Iron Court & Ramparts** (`foundry`/`ramparts`, `tough 1.4–2.1`):
- `2-1` (N): `1Mortar,2Skid,1Door` → `1Mortar,2Piper,1Herald`.
- `2-2` (N): `1Herald,2Censer,2Vane` → `1Herald,1Mortar,2Door`.
- `2-3` (**H**): `2Mortar,1Herald` → **`1Marshal`**,`2Skid,1Piper` → **`1Marshal`**,`1Herald`.
- `2-4` (N): `2Chime,2Vane,1Mortar` → `2Door,1Herald,2Censer`.
- `2-5` (**H**): `1Herald,2Mortar` → **`1Cantrix`**,**`1Marshal`**,`2Vane` → `1Door,2Censer,1Chime`.
- `2-6` (**H**): **`1Precentor`**,`1Herald,2Mortar` → **`1Marshal`**,**`1Cantrix`**,`1Door,1Herald`.
- `2-7` (**Boss**): **Sir Pinchalot (Crab)** (`19,000` effective HP).

**Stars:** ★1 Clear in `60s`; ★2 `0` falls; ★3 `≥15s` left (`≤0:45`). **Timeout:** Instant `TIME UP` defeat + 1-tap `Retry`. **Tension:** `60–21s` white+wave pips; `20–11s` amber `#ffc12e` pulse; `10–0s` crimson `#ff5c5c`, `1.22×` pop+tick SFX+red edge vignette; freezes gold on kills. **Coexistence:** Keep today's 4 scrolling stages (`Quay..Ramparts`+`Gate`) as **Expeditions** beside **Chapters (60s)** and **Boss Trial**.

## 6. Cores

6 slots/hero (`4-pc+2-pc`), fixed stats, zero RNG. **Identical Support 4-pieces refresh without stacking.**

**5 DAMAGE sets** (`+18–23%` personal DPS):
1. **Tempo** (`+7% ATK`): `Increase Fire Rate by 12%. Each hit increases DMG by 3% for 5s. Stacks up to 6 times.`
2. **Deadeye** (`+6% Crit Rate`): `Critical hits increase Crit DMG by 8% for 6s. Stacks up to 5 times. At 5 stacks, gain +6% Crit Rate.`
3. **Breach** (`+7% DEF Pen`): `Every 4th hit deals 40% ATK bonus damage and lowers enemy PEN RES by 3% for 6s. Stacks up to 5 times.`
4. **Point Blank** (`+8% Close DMG`): `Each second within 10m increases Close DMG by 5% for 5s. Stacks up to 5 times. Taking a hit removes 2 stacks.`
5. **Detonator** (`+14% Crit DMG`): `Skills and ultimates deal +15% DMG. Triggering a Burst gives +12% DMG and +15% Burst DMG for 6s. Stacks up to 2 times.`

**5 SUPPORT sets** (`+10–13%` team DPS):
6. **Catalyst** (`+20 HP,+40 DEF`): `When any teammate uses a skill, the team gains 8 energy and +10% DMG for 8s. Once every 10s.`
7. **Volley** (`+7% DEF Pen`): `Every 5 shots the wearer fires give the team +3% DEF Pen for 8s. Stacks up to 5 times.`
8. **Brand** (`+6% Crit Rate`): `Wearer's marks last 2s longer. Enemies with 2+ mark types lose 8% CRIT RES and 12% CRIT DMG RES.`
9. **Baton** (`+7% ATK`): `Swapping out within 3s of a skill or ultimate gives the next hero +12% ATK and +12% Fire Rate for 8s. Once every 12s.`
10. **Aegis** (`+30 HP`): `Healing or shielding a hero gives +8% team DMG and +6% enemy Vulnerable for 8s. Once every 8s.`

**Runaway check (`combat.js`, `[DMG]≈1.35`, `350–400 DEF`):** Top combo `Tempo 4-pc (+23%)+Deadeye 2-pc (+4.2%)=1.28×` × `Baton (1.13×)` × `Volley (1.12×)` = **`1.62×` peak (`+48–56%` typical)**; `Deadeye+2pc (1.26×)×Catalyst (1.11×)×Brand (1.115×)=1.56×`; 75% uptime = **`+41–46%`**. Existing `CAPS` (`pen≤60%,rof≤+100%,vul≤+120%`) + non-stacking Supports prevent runaway scaling.

## 7. Entrance Films (4s I2V)

START + head-to-toes END (`10%` headroom, `10%` under boots), facing `±35°`, camera locked `3.2–4.0s`.

- **Rhea:** *Cam:* High `60°` plunge to floor, pulling back to a locked full-body wide shot (`3.2s`). *Action:* Facing three-quarter front (no turn, no salute), she lands crouched in dust, rises into a ready stance as her gold cape whips behind, gaze fixed forward.
- **Oren:** *Cam:* Tight boot-level `-35°` up-angle craning rapidly up his height while leveling and pulling back to full head-to-toes (`3.0s`). *Action:* Facing three-quarter front, he catches a falling stained-glass shard amid prism glints, plants wide boots, holding it steady at chest height.
- **Tali:** *Cam:* Low skim over dark water sweeping fast up a vertical arc, tracking back to a centered full-body frame (`3.2s`). *Action:* Facing forward, she glides from a rising jade water ribbon, parts mist with both sleeves, settling on light poised feet.
- **Ilvara:** *Cam:* Worm's-eye floor angle rocketing back and up into a centered full-body shot settling at `3.2s`. *Action:* Dropping straight down three-quarter front, she slams armored boots into gold sparks, rises tall with crimson coat billowing, holding a wide stance.
- **Nyra:** *Cam:* High `45°` beside a crescent, diving vertically with her fall before leveling into a still full-body shot with floor clearance (`3.2s`). *Action:* Facing camera with silver braid trailing up, she glides from moonlight, opens palms to scatter motes, hovering inches off floor.
- **Lumi:** *Cam:* Overhead on her hat brim, spiraling fast to `-20°` low angle and snapping level to head-to-toes (`3.2s`). *Action:* Plunging feet-first holding her brim, she bounces into a crooked-knee crouch, flicks violet sparks, holding a grinning stance.

**I2V pitfalls & fixes:** *180° turns mutate faces*→never show backs (`±35°`). *Cropped/melted boots*→explicit head-to-toes END (`10%` floor margin). *Rubber guns*→omit rifles (energy/glass props only). *End drift*→lock camera `3.2–4.0s` + cloth-only breath matching END. *Warped walls*→dark studio gradient + rim-light + sparse sparks.

## 8. What I Would NOT Do Now

1. **No core substats, upgrades, or RNG:** Fixed 2-pc/4-pc sets only.
2. **No clothes, gems, accessories, or talent picks:** Prove the 10-core `40–60%` curve first.
3. **No Ch.3–4 or new foes yet:** Ch.1–2 (14 stages) cover all 8 servants, 3 elites, 2 bosses.
4. **No blur filters or per-billow gradients:** Protect 60fps and the 1.45-unit palette.
5. **No new hero sprites or rifles in I2V clips:** Stances live in `pose()`; weaponless intros stay crisp.
6. **No 60s timers on the 4 scrolling stages:** Keep them as Expeditions; build Chapters as fixed arenas.
