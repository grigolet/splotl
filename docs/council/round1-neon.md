# Splotl — Next Chapter (Gemini Neon)

## A. Three Beginner Heroes
Simpler cadet look, geometric code FX, 2 talents each, **Wound only** (~85–95 solo / ~290 team DPS; starters stay competitive).

1. **Kael, Harbour Rifleman (DPS, 105 HP)** — *Shoots straight; every 6th shot pops Wound.*
Look: Navy cadet coat, brass visor, short dark hair, heavy boots.
Weapon: **Brass Repeater** (Rifle, 14 DMG, 6/s, 1150px/s); 6th shot **Pierce Round** (32 DMG, pierces, 70px ring blast, **pops Wound**).
Skill: **Overclock** (10s CD, +35% RoF 4s, primes Pierce). Ult: **Rail Line** (full-screen gold beam, 380 DMG, pierces, pops Wound).
Talents: **Steady Aim** (+20% DMG still/crouched 0.6s); **Quick Pop** (Burst -2s CD).

2. **Mina, Signal Scout (Support, 110 HP)** — *Stacks Wound fast and passes a damage boost on swap.*
Look: Teal-cream courier poncho, short bob, brass armband, light boots.
Weapon: **Pulse Carbine** (3-Burst, 7×3 DMG, 2.5/s, 1000px/s); all 3 hits add **1 Wound** (max 6).
Skill: **Target Flare** (10s CD, cyan diamond on nearest foe: +2 Wounds, +20% team DMG 6s, persists on swap). Ult: **Starfall Grid** (5 cyan pillars, 60 DMG each, +3 Wounds, +25% team RoF 6s).
Talents: **Pass the Baton** (swap-out gives incoming +15% DMG 4s); **Open Cut** (Wounds last 9s).

3. **Bram, Pier Warden (Support, 130 HP)** — *Drops a cover shield and heals whoever swaps in.*
Look: Slate dock coat, bronze pauldron, short beard, heavy gauntlets.
Weapon: **Buckler Shot** (Scatter, 13×3 DMG, 1.4/s, 460px); 4th shot erases enemy bullets in 110px arc.
Skill: **Aegis Post** (12s CD, 90 HP hex-pillar 5s blocking shots, +8 HP/s nearby). Ult: **Bastion Ring** (+35 team HP, 1-hit barrier 6s; barrier end +15 team energy).
Talents: **Fresh Shift** (swap-out heals incoming 15 HP, 10s CD); **Iron Stance** (-35% DMG crouching).

*Teaching:* Drops Haunt, Crystal, Double Burst. *Target Flare* + *Pass the Baton* teach **mark→swap→Kael Burst**; *Fresh Shift* teaches defensive swaps.

## B. Four Mobs and One Elite
Obsidian/bronze constructs matching Monolith (18 parts ≈ 2–3 sheets, ~$0.21).
1. **Spindle Walker:** Low tripod hound (70px), runs 240/s, lunges 220px at 150px. Warn 0.45s coil + arrow. **70 HP / 16 DMG.** Beat: **Jump**. **3 parts** (body, 2 legs).
2. **Prism Wisp:** Floating octahedron (65px, Y=340–420), head-high needle (520/s) every 2.4s. Warn 0.6s flare + sightline. **55 HP / 15 DMG.** Beat: **Crouch** level / **dash** angled. **3 parts** (core, fin, ring).
3. **Aegis Sentinel:** Tall bronze guard (105px), front shield (-80% DMG; back 1.7×), walks 110/s, chest bolt (Y=floor-62, 600/s) every 2.2s. Warn 0.55s glint + red line. **130 HP / 18 DMG.** Beat: **Crouch** bolt to hit feet, or **dash** behind. **4 parts** (torso, shield, leg, gun).
4. **Censer Lobber:** Squat cauldron (80px), stops 500–750px, arcs orb (75px blast) every 2.6s. Warn 0.7s glow + landing ring. **90 HP / 20 DMG.** Beat: **Dash** ring or platforms. **3 parts** (bowl, leg, lid).
5. **Chime Warden (Elite):** 155px polearm golem (50% front armor; 2s 1.35× stagger via flank/Burst), walks 150/s, alternates **High Sweep** (head wave, 620/s) and **Ground Slam** (low dual wave, 420/s). Warn 0.7s arc / 0.75s lift + floor strip. **520 HP / 28 DMG.** Beat: **Crouch** High, **jump** Low, **dash** behind. **5 parts** (torso, helm, leg, polearm, gong).

## C. Stage 1 — Imperial Quay (2.5–3.0 min)
**Camera:** Four 1560px arenas + 420px walkways (~7500px). At `arenaStart+260`, camera eases over **1.2s** (max 280px/s, gentle on eyes) while bollards lock edges. Last kill: 0.6s pause, bollards drop, "ADVANCE →" fades in, 1.0s ease unlock.
1. **Outer Docks (0–1560, 25s) — Wound Burst & jump.** Run-in: 2 Walkers. Lock: W1 (3 Walkers, 1 Wisp); W2 at 1 left (2 Walkers, 2 Wisps).
2. **Crane Yard (1980–3540, 35s, 2 platforms) — Crouch & dash-flank.** Run-in: 1 Wisp. Lock: W1 (2 Sentinels, 1 Lobber); W2 on 1st Sentinel KO (2 Sentinels, 2 Wisps, 1 Lobber).
3. **Bell Gate (3960–5520, 40s, 3 platforms) — Swaps & high/low.** Run-in: 3.5s bridge + bell toll + 15 HP drop. Lock: W1 (1 Warden, 2 Walkers); W2 at 50% Elite HP (2 Wisps, 1 Lobber).
4. **Grand Pier (5940–7500, 55–65s, 3 platforms) — Boss.** 3s walk, 1.5s lock, Boss enters.

## D. First Boss — The Bronze Toll (Concept #5)
**Concept:** Grounded 250px four-legged bronze bell walker (`boss-concepts.png` #5). Armored dome (0.5×), two strikers, violet crystal clapper (1.7× weak) underneath. Walks 140/s; never flies. **6 parts** (1 sheet, $0.07).
**Attacks:**
1. **Low Shock-Chime (0.9s warn):** Front legs rise + floor strip; slams 2 low rings (50px, 380/s, 26 DMG). Beat: **Jump**.
2. **Pendulum Arc (0.85s warn):** Striker draws back + head band; 440px sweep (30 DMG) + chest wave (520/s, 24 DMG). Beat: **Crouch**/dash.
3. **Resonance Ring (1.0s warn):** Inward lines + gong; 2 expanding rings (440/s, 0.9s apart, 32 DMG). Beat: **Dash** (Close Call).
**Weak moment:** Post-Resonance (~13s), bell tilts open **3.2s**, exposing unarmored clapper (1.35× dizzy + 1.7× weak; auto-aim locks it).
**HP/Time:** **7,500 HP** in Stage 1 (35–45s; enrages 90s). Boss Lab: 60s score (10k/15k/21k medals).
**Last phase (<35% HP / last 20s):** Crimson clapper, walk +25%, warns -15% (0.75–0.85s), **3 Resonance rings**, Shock-Chime chains into Pendulum Arc (Jump→Crouch).

## E. 1v1 — Harbour Duel
**Map:** **2800×640** symmetrical aqueduct: two 65px floor crouch-blocks, 4 mid platforms (`y=430`), 2 high ledges (`y=290`), center **Energy Pad** (+25 Ult/20s), edge rival arrow.
**Win:** KO all 3 heroes. **120s** cap; at 90s storm closes (120px/s, 15 DMG/s). Tiebreaker: heroes alive, then HP%.
**Swapping:** HP ×2.2 (200–285), swap CD **1.5s**, invuln **0.15s**. Bench: 50% energy, no regen (Nyra 30%). KO drop: 1.0s, 1.2s invuln.
**PvP overrides:** Weapon DMG ×**0.55** (~4s TTK/hero). **Sleep**→*Drowsy* (1.2s root/silence, dash breaks, +25% DMG taken 4s). **Slow** max **30%** 2.5s (shots 35%). **Bursts** ×0.55, Double **1.25×**, dash cleanses 2 stacks. **Heals** ×0.5; *Second Dawn* revives **25% HP** (1s beacon). **Auto-aim:** 550px, ±35°, 0.18s lag; manual gets full range + **10% shot speed**.
**Length:** 90–120s.

## F. 3v3 — Crown Charge
**Twist:** Reverse-CTF where the Crown must hit **100% charge** via holding, ally skills, or Worms-style **passes** to dunk.
**Rules (57w):** One Crown spawns mid-map; carry it into the enemy gate to score (first to 3, or most points at 3:00). **Twist:** the Crown must reach 100% charge to dunk (+12%/s held, +15% nearby ally skills, +25% when **passed**—Fire lobs it in an arc). Dying drops it at half charge; untouched 8s, it resets.
**Map:** **3200×640** 2-lane bridge (floor + sky-walk, end jump pads, spawns, gates x=360/2840).
**Respawn:** **6s/8s/10s** in min 1/2/3 (full HP + 2s shield).
**Dummies:** Fill roles (1 DPS, 2 Support), **pass Crown to nearby humans**, escort carriers with shields/skills, focus enemy carrier.

## G. Three Biggest Risks & First Cuts
1. **Scope explosion:** Five systems tonight with 2 agents yields rough drafts.
2. **Engine refactor (`g.b`→multi-enemy + crouch):** `game.js`/`marks.js` assume one boss and standing hitboxes; multi-target marks, camera locks, and crouch vs. `down+jump` drop are top bug risks.
3. **PvP netcode & bots:** No server yet; lag or stuck bots spoil friend tests.

**Cut first:** Cut **3v3** (Step 4b) and **online 1v1** (at most local vs-bot PvP sandbox). Ship **Stage 1 with 3 scenes (2 mobs + Elite + Bronze Toll)** and code-drawn starter weapon FX first; add remaining mobs/scenes once camera lock, crouch, and boss feel great on phone.
