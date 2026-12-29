# Round 32 — Neon's Opinion

Tags: **[Know]** from repo/MSA guide, **[Infer]** reasoned from rules/sim data, **[Guess]** design judgment.

---

## A. Power Over Time

### Three options: best case for, and against

1. **All heroes strictly equal (flat balance)**
   - *For:* Every hero stays useful forever. With one maker and a small cast, obsoleting 3 old heroes shrinks the game. Every team stays worth exploring.
   - *Against:* Perfect equality across 3-hero teams, weapons, 48 cards, and 26 pacts is impossible **[Know]** (the 480-fight sim already shows `rhea nyra tali` at `31.8 s` vs `lumi oren tali` at `49.0 s`). Worse, a new hero that feels numerically identical gives no thrill on unlock.

2. **Each new hero stronger (gacha creep)**
   - *For:* Huge dopamine hit on every release; new heroes feel immediately majestic; gives an automatic ladder for harder chapters.
   - *Against:* Poison for a free, 1-maker game. Gacha creep sells banners every 3 weeks and throws old units away. Here, you ship maybe 1 hero a month—creeping old heroes kills your small roster and destroys your goal of trying all combinations (everyone just runs the newest three).

3. **Third way (My Choice): Equal Floor, Rising Mastery Ceiling + Contextual Crowns**
   - *For:* Played simply, every hero sits in the same band. Played *well* (timing states, windows, positioning), new complex heroes reach **+10–20% higher output** on their favoured fight type (AoE, high-DEF, close-range, summons), while older heroes still hold crowns on other encounters. You get the joy of unlocking stronger power *earned by mastery*, without deleting old heroes.
   - *Against:* Harder to design than raw stat bumps, and sharp players will still discover unintended +30% combos.

### Concrete rules for Splotl
- **Where power joy comes from:** (1) cracking a high-ceiling kit's rotation, (2) discovering cross-hero/weapon/card synergies, (3) in-run card spikes and Mythic weapon talents—never raw ATK inflation.
- **New hero band (measured on sim across all 4 bosses, all valid 3-hero teams):**
  - `Bot-Floor` (simple rotation): **−10% to +5%** of current role median.
  - `Bot-Scripted` (basic combo timing): **+5% to +18%** on favoured bosses/pacts, and **never > +15%** faster than the best existing team across all 4 bosses combined.
- **Broken combinations & old heroes:** If players find a clever combo up to **+25%** ahead, **celebrate it and leave it alone**—finding hidden damage is why you love MSA. Only step in above **+30% everywhere** (or trivializing Challenge 30+) by capping the *loop* (e.g., internal CD on refunds), never gutting identity. Keep old heroes alive by tuning 1 Focus step or Talent to cross-trigger with new mechanics (e.g., Nyra's Silver Conduit firing off summons).
- **Simulator search & its limits:** With 8–10 heroes (`C(10,3)=120` teams), sweep all teams first with `Bot-Floor` to catch raw outliers (right now `brass` wins 16/20 teams at `32.5 s` **[Know]**—trim `brass` before trusting hero data!), then run **scripted macro bots** on the top 15% teams to probe ceilings. **Limit:** bots cannot discover human tech (baiting boss openings, intentional damage-taking, kiting to hold a window). You and friends remain the true ceiling check.
- **Versus:** Keep strict horizontal balance via `PVP.mul` and `PVP` damage caps (`duel.js` **[Know]**), holding every hero within **±8%** win rate—PvP cannot excuse a stronger kit.

---

## B. Complexity

### Real operational depth vs gacha text-bloat **[Know]** (from MSA Hero Guide)
- **What truly changes how your hands play:**
  - **Leona:** Builds 6 `Moonlight Saws` to unlock `Raid Saber`, which adds **80% of her last 5 s damage**—so *when* you press it (end of a burst window, not start) is huge. `Berserk` drains escalating HP (`3% + 1%/s`) until 20% HP, creating a live greed-vs-survival tension.
  - **Martina:** Hit-count charges reset `Space Shuttle` CD; `Space Rift` records **20% of the last 5 s weapon damage** and forces 5 s of weak-point hits; her Ult spawns a **Clone mirroring her shots**.
  - **Phoenix:** Auto-stocks 4–6 `Sword Spirits`; if target has `[Mark]`, Skill morphs into `Thunder Giant Sword` (consuming spirits). Ult grants unlimited spirits + auto-triggers while firing, creating a dump → Ult → dump rhythm.
  - **Freyja (objection):** Mostly fake complexity! Her `Multi-cast` is **pure RNG** (`30%/40%/20%`) plus an auto-filling bar. Do not copy casino procs.
- **What is only text and percentages (skip all of it):** `"For every 5% CRIT Rate, gain +0.5% DMG"` filler, RNG refund rolls, passive stacks that fill automatically while holding Fire, and paywall Lv.5/Lv.14 promotion multipliers.

### 4 building blocks to adopt
1. **Damage Recorder Finisher** (Leona/Martina): deals bonus `%` of your last `4 s` output—turns timing into skill.
2. **Conditional Skill Morph** (Leona/Phoenix): hitting a visible stack/mark transforms Skill into an upgraded button.
3. **Risk-Paced State** (Leona): escalating power tied to HP drain or close proximity to an arena object.
4. **Mirror / Trigger Summon** (Martina/Eiserner): summon fires when *you* fire Charged Shots or trigger Bursts.

### Phone text limit (no advice rule)
- Max **28 words** for Skill active, **12 words** for Passive, **18 words** per Talent.
- Max **1 custom named state** per hero, shown *physically* on the hero/HUD (orbiting icons, morphed button, glowing meter) so players learn by seeing, never by reading a 200-word block.

---

## C. Majesty

**The name for this direction:** **Regal Seinen Anime** (also **"Prestige Heroic Glamour"**—seen in *Arknights*, *Granblue Fantasy*, and TiMi's MSA prestige skins like Eiserner/Phoenix). What reads as "sensual without vulgarity" is **tailored silhouette, adult proportions, and unhurried composure**—never bare skin.

### 7 concrete rules for our 2D manga style (women & men)
1. **Adult proportions:** `6.5–7.5` heads tall on banners (`3.5–4` in combat); sharp jawlines and narrower eyes, never big round shonen eyes.
2. **Tailored core + sweeping frame:** Clean, fitted torso/waist framed by ONE grand flowing piece (high collar, split longcoat, sash, or cape).
3. **Composure over strain:** Chin angled, relaxed asymmetric hands, controlled gaze. Men read **planted and solid** (broad chest, heavy stance, calm ease whether stern or smiling); women read **poised and commanding** (graceful weight shift, crisp wrist/finger silhouettes).
4. **Material glamour, zero exposure:** Contrast matte dark fabrics against lacquered metal, gold piping, velvet lining, and clean rim light—no cutouts or fanservice.
5. **60 / 30 / 10 noble palette:** 60% deep base (obsidian, oxblood, navy, forest), 30% crisp neutral (ivory, silver), 10% luminous accent (burnished gold, gem glow).
6. **Face-framing collar or crest:** Upturned collars, crowns, pauldrons, or dramatic hats pull the eye to the face at phone size.
7. **One subtle motion motif:** Each hero owns one breathing particle/aura (gold embers, silver mist, glass glint).

### What our six lack **[Know]** (`full-*.webp`, `anime-ilvara.webp`)
- **Ilvara & Nyra:** ~80% there. Ilvara's banner nails composure, though her sprite (`anime-ilvara.webp`) loses the sweeping coat silhouette and her face uses heavy comic hatching; Nyra looks regal but slightly stiff.
- **Lumi:** Strong adult poise, but striped tights + lime boots lean "playful Halloween" over prestige.
- **Rhea, Oren, Tali:** Furthest off. Rhea reads shonen-teen in torn rags; Oren's kitchen-style apron undercuts strength/authority (needs a tailored leather coat + strapped brass shard-rack); Tali's soft round eyes and plain green robe lack framing silhouette and metallic trim.

---

## D. Ilvara as Mascot

**Verdict: YES—she is the right mascot, with one bold condition.** Rhea is too generic; Lumi is a fan-favourite trickster, not the face of an iron-harbour action game. Ilvara embodies Splotl's exact hook: **regal majesty carrying heavy artillery**. **Condition:** `[Know]` She is currently locked at `2,350 XP` (`progress.js`). A mascot cannot hide for two hours! Like Marco Rossi, she must be **Starter Hero #1** (swap her with Rhea, giving Ilvara a clean beginner floor + high mastery ceiling).

**What makes Marco Rossi memorable **[Guess]**:** An instant `60 px` silhouette (bandana + vest + big gun), immediate minute-1 presence, and **one human quirk** that softens authority (a cool soldier who panics or eats a sandwich mid-fight).

### Redesign proposal
- **Name (change recommended—3 candidates):**
  1. **`Valka` (Recommended):** Two crisp syllables, martial and imperial, memorable on an icon (unlike softer, fantasy-generic "Ilvara").
  2. **`Soraia`:** Regal, warm, maritime—fits Veridia's harbour identity.
  3. **Keep `Ilvara` (nicknamed `Vara` in banter):** Zero save/audio rework; squadmates shortening her name adds instant warmth.
- **60 px silhouette:** Asymmetric **broken three-spike gold half-crown** + high flared crimson collar + sweeping split longcoat.
- **One prop:** The **cracked imperial seal / half-crown**—her missing gold shards orbit her as weaponized blades.
- **One gesture:** Flicking a spent plasma cell aside without looking, followed by a sharp coat-snap.
- **One flaw:** **Stubborn pride**—refuses cover, hates being rescued, gets flustered when Tali or Oren patches her up.
- **One line:** *"Stand aside. An empress settles her own debts."*
- **Backstory (59 words):**
  > Crowned at sixteen after the harbour lords shattered her father's seal, Valka refused to rule from behind marble walls. She forged the broken crown's shards into a furnace-core cannon and marched onto the docks herself. Too proud to retreat and too stubborn to die, she fights at the front line—quietly grateful for the misfits who keep her standing.

### Full reworked kit (`data.js` style)
- **Resource:** **`Seal` (0–3 orbiting gold shards, `10 s`)** — `+1` per **Burst** or **Charged Shot** (max 1/s).
- **Arena Object:** **`Sovereign Blade`** (planted `7 s` by Ult, `4.5 m` / `225 u` aura).
- **Choice #1 (Hold vs Spend `Royal Debt`):** Spend early on waves, or hold 3 Seals to record a massive 4 s Burst window.
- **Choice #2 (Pulse vs Shatter Blade):** Keep the Blade pulsing/generating Seals, or shatter it inside a Crystal/Sleep window.

| Part | Numbers & behaviour |
|---|---|
| **Skill: `Verdict`** (`cd: 9`) | At 0–2 Seals: 3 blades (`1.6` ATK, `+2` `[Burst]`), `+1` Seal, self `+18%` `[DMG]` (`7 s`). **At 3 Seals (morphs to `Royal Debt`):** consumes 3 Seals for `2.6` ATK **+ `30%` of her own damage in the last `4 s`** (cap `4.5` ATK), instant Burst (`+35%` `[DMG]`), refunds `4 s` CD. |
| **Ult: `Final Decree`** | Plants **Sovereign Blade** (`3.8` ATK, `4` `[Burst]`, pulses `0.6` ATK/s for `7 s` in `4.5 m`). Within `8 m` (`400 u`), weapon hits grant `+1` Seal every `1.5 s` and the Blade echoes Bursts (`0.9` ATK). Passive: Bursts `+25%` `[DMG]` (`8 s`). Casting `Royal Debt` while Blade stands **shatters** it for `+2.2` ATK + full Burst. |
| **Talents (1–3)** | 1. *No Mercy*: `Royal Debt` below 45% HP refunds `1` Seal. 2. *Blood Tax*: Spending 3 Seals grants `16` energy. 3. *Iron Mandate*: Within `8 m` of Blade, `+15%` `[Fire Rate]`; unshattered Blade triggers a free Burst on expiry. |
| **Focus (`Royal Verdict`)** | `stat:'cd', from:1, step:.1, max:6, gift:.08`. Per step: Burst `+4%` `[DMG]`. Step 3: `Verdict` `+1` `[Burst]`. Step 6: `Royal Debt` records `42%` (cap `6.0` ATK). |

- **Sequence to master:** Support Wound+Crystal → build 2 Seals → `Final Decree` → fight inside `8 m` for `+15%` RoF + 3rd Seal → fire Charged Shots & Double Bursts for `4 s` into the recorder → press `Royal Debt` at `6 s` to cash out the 42% recorder AND shatter the Blade before buffs expire.
- **Where she appears:** App icon (60 px half-crown profile), title screen centrepiece, Starter Hero #1, Harbour banner, and pause/loading cracked-crown watermark.

---

## E. What I Change from Round 31

1. **Art direction (R31 #1 → R32 C):** In Round 31 I pushed gritty flaws over royal elegance. I reverse that: **make Regal Majesty & Poised Glamour the primary visual pillar**, and keep human flaws/banter *underneath* elegance so heroes stay aspirational.
2. **Power over time (R31 #7/#12 → R32 A):** In Round 31 I argued for flat hero power. The player's dopamine argument plus the `31.8 s` vs `35.2 s` sim data changed my mind: adopt **Equal Floor, +10–20% Rising Mastery Ceiling + Contextual Crowns** so mastering new heroes truly feels stronger without obsoleting old ones.
3. **Ilvara's kit & timing (R31 #3 → R32 B/D):** My Round 31 Ilvara rework was a linear 3-stack spender. Reading Leona/Martina/Phoenix convinced me to add a **4 s damage recorder + hold-or-shatter Blade choice**, and move Ilvara/Valka to **Starter Hero #1**.
4. **Immediate balance fix from new sim `[Know]`:** Trim `brass` 5/7 (`cards.js`)—it wins 16/20 teams right now and distorts hero comparisons.
