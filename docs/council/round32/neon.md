# Round 32 — Neon's Opinion

Tags: **[Know]** from repo/MSA guide, **[Infer]** reasoned from rules/sim data, **[Guess]** design judgment.

---

## A. Power Over Time

### Three options: case for and against
1. **All heroes strictly equal (flat balance)**
   - *For:* Every hero stays viable forever; with one maker and a small cast, obsoleting 3 old heroes shrinks the game. Every combo stays worth testing.
   - *Against:* Perfect balance across 3-hero teams, weapons, 48 cards, and 26 pacts is impossible **[Know]** (the 480-fight sim already shows `rhea nyra tali` at `31.8 s` vs `lumi oren tali` at `49.0 s`). Numerically flat new heroes also kill unlock excitement.
2. **Each new hero stronger (gacha creep)**
   - *For:* Immediate dopamine on every release; new heroes feel majestic; creates a simple ladder for harder chapters.
   - *Against:* Fatal in a free, 1-maker game. Gacha sells banners every 3 weeks and discards old units; here, creeping old heroes destroys your small roster and kills combination hunting (everyone plays only the newest three).
3. **My Choice — Equal Floor, Rising Mastery Ceiling + Contextual Crowns**
   - *For:* Played simply, every hero shares the same floor. Played *well* (timing windows, states, positioning), complex new heroes hit **+10–20% higher output** on their favoured fight type (AoE, high-DEF, close-range, summons), while old heroes keep crowns elsewhere. Players feel real power growth *earned by mastery*, without burying old heroes.
   - *Against:* Harder to design than bigger stats, and hard players will still discover +30% outliers.

### Concrete rules
- **Source of power joy:** Cracking a high-ceiling rotation, discovering cross-hero/weapon/card synergies, and in-run card/Mythic spikes—never flat ATK creep.
- **New hero band (all 4 bosses, all valid 3-hero teams):** `Bot-Floor` (simple rotation) within **−10% to +5%** of role median; `Bot-Scripted` (combo timing) **+5% to +18%** on favoured encounters, never **> +15%** ahead of the best existing team across all 4 bosses combined.
- **Broken combos & old heroes:** Leave clever PvE combos up to **+25%** ahead alone—hidden tech is why you love MSA. Above **+30% everywhere**, cap only the *loop* (e.g., refund internal CD), never hero identity. Keep old heroes fresh by updating 1 Focus step or Talent to cross-trigger with new mechanics (e.g., Nyra's Silver Conduit firing off summons).
- **Simulator search & limits:** With 8–10 heroes (`C(10,3)=120` teams), sweep all teams with `Bot-Floor` to catch raw outliers (first trim `brass` 5/7: it wins 16/20 teams at `32.5 s` **[Know]**), then run scripted macro bots on the top 15% to probe ceilings. **Limit:** bots never invent human tech (phase baiting, deliberate hits, kiting to hold buffs); human play remains the true ceiling check.
- **Versus:** Enforce strict horizontal balance via `PVP.mul` and damage caps (`duel.js` **[Know]**), holding every hero within **±8%** win rate.

---

## B. Complexity

### Operational depth vs text-bloat **[Know]** (MSA Hero Guide)
- **What changes how your hands play:**
  - **Leona:** 6 `Moonlight Saws` morph Skill into `Raid Saber`, adding **80% of her last 5 s damage**—so *when* you cast it (end of burst, never start) is huge. `Berserk` drains escalating HP (`3% + 1%/s`) to 20% HP, creating live greed-vs-survival tension.
  - **Martina:** Hit-count charges reset `Space Shuttle` CD; `Space Rift` adds **20% of last 5 s weapon damage** + 5 s guaranteed weak-point hits; Ult spawns a **mirroring Clone**.
  - **Phoenix:** Stocks 4–6 `Sword Spirits`; against `[Mark]`, Skill morphs into `Thunder Giant Sword` (spends spirits). Ult gives unlimited spirits + auto-triggers while firing (dump → Ult → dump).
  - **Freyja (objection):** Mostly fake depth—`Multi-cast` is **pure RNG** (`30%/40%/20%`) plus an auto-filling bar. Skip casino procs.
- **Skip all gacha text-bloat:** Linear stat-conversion (`"per 5% CRIT Rate, +0.5% DMG"`), RNG refund rolls, auto-stacking shoot buffs, and Lv.5/Lv.14 promotion gates.

### 4 building blocks to adopt
1. **Damage Recorder Finisher** (Leona/Martina): deals bonus `%` of last `4 s` output—turns button timing into skill.
2. **Conditional Skill Morph** (Leona/Phoenix): reaching a visible stack/mark transforms Skill into a stronger move.
3. **Risk-Paced State** (Leona): escalating power tied to HP drain or fighting near an arena object.
4. **Trigger / Mirror Summon** (Martina/Eiserner): summon reacts to *your* Charged Shots or Bursts.

### Phone text limit (no advice)
Max **28 words** Skill active, **12 words** Passive, **18 words** Talent; max **1 named state** per hero, shown *visually* on the hero/HUD (orbiting shards, morphed icon, glowing meter) so players see it work without reading essays.

---

## C. Majesty

**Art direction name:** **Regal Seinen Anime** ("Prestige Heroic Glamour"—*Arknights*, *Granblue Fantasy*, MSA's Eiserner/Phoenix). "Sensual without vulgarity" comes from **tailored silhouette, adult proportions, and unhurried composure**, never bare skin.

### 7 concrete rules (women & men)
1. **Adult proportions:** `6.5–7.5` heads on banners (`3.5–4` in combat); sharp jaws, narrower eyes.
2. **Tailored core + sweeping frame:** Fitted torso framed by ONE dramatic trailing piece (high collar, split coat, sash, cape).
3. **Composure over strain:** Men read **planted and solid** (broad chest, heavy stance, calm ease stern or smiling); women read **poised and commanding** (graceful weight shift, crisp hands, chin angled).
4. **Material glamour, zero exposure:** Contrast matte dark cloth with lacquered metal, gold piping, velvet lining, and rim light—no fanservice cutouts.
5. **60 / 30 / 10 noble palette:** 60% deep base (obsidian, oxblood, navy), 30% crisp neutral (ivory, silver), 10% luminous accent (gold, gem).
6. **Face-framing crest/collar:** High collars, crowns, pauldrons, or bold hats pull the eye to the face at phone size.
7. **One subtle motion motif:** One breathing particle/aura per hero (gold embers, silver mist, glass glint).

### What our six lack **[Know]** (`full-*.webp`, `anime-ilvara.webp`)
- **Ilvara & Nyra:** ~80% there. Ilvara's sprite (`anime-ilvara.webp`) loses her sweeping coat and her banner uses harsh comic hatching; Nyra feels slightly stiff.
- **Lumi:** Great poise, but striped tights + lime boots lean "Halloween playful" over regal.
- **Rhea, Oren, Tali:** Furthest off—Rhea reads shonen-teen in rags; Oren's kitchen apron undercuts strength (needs a tailored leather coat + brass shard-rack); Tali's round eyes and plain robe lack framing and metal trim.

---

## D. Ilvara as Mascot

**Verdict: YES—with one condition.** Rhea is generic; Lumi is a trickster sidekick. Ilvara embodies Splotl's hook: **regal majesty carrying heavy artillery**. **Condition:** `[Know]` She is locked at `2,350 XP` (`progress.js`). Like Marco Rossi, a mascot must be **Starter Hero #1** (swap with Rhea; keep Ilvara's floor easy and ceiling high).

**Why Marco Rossi sticks **[Guess]**:** Instant `60 px` silhouette (bandana + vest + gun), minute-1 presence, and **one human quirk** under competence (a soldier who panics or eats a sandwich mid-fight).

### Redesign proposal
- **Name (3 candidates):** (1) **`Valka` (Recommended):** crisp 2 syllables, martial and memorable on an icon; (2) **`Soraia`:** regal, warm, maritime; (3) **Keep `Ilvara` (`Vara` in banter):** zero save/audio rework, instant squad warmth.
- **60 px silhouette:** Asymmetric **broken 3-spike gold half-crown** + high crimson collar + split longcoat.
- **Prop / Gesture / Flaw / Line:** **Cracked imperial seal/half-crown** (missing shards orbit as blades) · flicks spent plasma cell without looking + coat-snap · **stubborn pride** (refuses cover, flustered when healed) · *"Stand aside. An empress settles her own debts."*
- **Backstory (59 words):**
  > Crowned at sixteen after the harbour lords shattered her father's seal, Valka refused to rule from behind marble walls. She forged the broken crown's shards into a furnace-core cannon and marched onto the docks herself. Too proud to retreat and too stubborn to die, she fights at the front line—quietly grateful for the misfits who keep her standing.

### Full kit (`data.js` style)
**Resource:** `Seal` (0–3 orbiting gold shards, `10 s`, `+1` per Burst or Charged Shot, max 1/s). **Arena Object:** `Sovereign Blade` (`7 s`, `4.5 m` / `225 u`). **Choices:** hold 3 Seals to load the 4 s damage recorder vs spend early; keep Blade pulsing vs shatter it inside a buff window.

| Part | Numbers & behaviour |
|---|---|
| **Skill: `Verdict`** (`cd: 9`) | 0–2 Seals: 3 blades (`1.6` ATK, `+2` `[Burst]`), `+1` Seal, self `+18%` `[DMG]` (`7 s`). **At 3 Seals (morphs to `Royal Debt`):** spends 3 Seals for `2.6` ATK **+ `30%` of her own damage in last `4 s`** (cap `4.5` ATK), instant Burst (`+35%` `[DMG]`), `-4 s` CD. |
| **Ult: `Final Decree`** | Plants **Sovereign Blade** (`3.8` ATK, `4` `[Burst]`, pulses `0.6` ATK/s for `7 s` in `4.5 m`). Within `8 m` (`400 u`), hits grant `+1` Seal every `1.5 s` and Blade echoes Bursts (`0.9` ATK). Passive: Bursts `+25%` `[DMG]` (`8 s`). Casting `Royal Debt` while Blade stands **shatters** it (`+2.2` ATK + full Burst). |
| **Talents (1–3)** | 1. *No Mercy*: `Royal Debt` `<45%` HP refunds `1` Seal. 2. *Blood Tax*: Spending 3 Seals grants `16` energy. 3. *Iron Mandate*: Within `8 m` of Blade, `+15%` `[Fire Rate]`; unshattered Blade triggers a free Burst on expiry. |
| **Focus (`Royal Verdict`)** | `stat:'cd', from:1, step:.1, max:6, gift:.08`. Per step: Burst `+4%` `[DMG]`. Step 3: `Verdict` `+1` `[Burst]`. Step 6: `Royal Debt` records `42%` (cap `6.0` ATK). |

- **Master sequence:** Support Wound+Crystal → 2 Seals → `Final Decree` → stay inside `8 m` (`+15%` RoF + 3rd Seal) → unload Charged Shots & Double Bursts for `4 s` → press `Royal Debt` at `6 s` to cash out 42% recorded damage AND shatter Blade before buffs fade.
- **Where she appears:** App icon (`60 px` half-crown), title screen centrepiece, Starter Hero #1, Harbour banner, pause/loading cracked-crown watermark.

---

## E. Changes from Round 31

1. **Art direction (R31 #1 → R32 C):** Reversed my push for scruffiness over elegance—**Regal Majesty** is the primary visual pillar, with human flaws/banter underneath it.
2. **Power over time (R31 #7/#12 → R32 A):** Dropped strictly flat balance after seeing the `31.8 s` vs `35.2 s` sim gap and your dopamine point; now favour **Equal Floor, +10–20% Mastery Ceiling + Contextual Crowns**.
3. **Ilvara's kit & slot (R31 #3 → R32 B/D):** Upgraded my linear 3-stack rework to a **4 s damage recorder + pulse-or-shatter Blade choice**, and moved her to **Starter Hero #1**.
4. **Sim fix `[Know]`:** Trim `brass` 5/7 (`cards.js`, wins 16/20 teams) before calibrating hero power.
