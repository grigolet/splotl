# Council, round 15: attributes from equipment, skills from heroes, enemies with defence

You are one of three advisers (Claude, GPT Astra, Gemini Neon) for **Splotl**, a 2D phone game in landscape: fights of 60 to 150 seconds, a team of three heroes you swap between, auto aim, marks and Bursts. Reference: Metal Slug Awakening (MSA). No paying, no gacha, no dailies, no luck in rewards, ever.
Read first: `prototype/data.js` (ALL numbers, heroes, weapons, marks, effects), `prototype/combat.js` (formula), `docs/council/round14/decision.md`, enemies in `prototype/mobs.js`/`mobs2.js` (tables near the top) and `prototype/stage.js` (LEVELS: hp, tough). Change NO file except your own answer. Start no browser and no long simulation.

## What the user proposes (their words, shortened)
- "Base attributes would make more sense as a consequence of equipping something to a hero. Each hero starts with the same base attributes (ideally zero). Over time a weapon, cores, gems, clothes shape the attributes. I believe the DMG of own hero should only come from skill and talents."
- Example they wrote for how a hero should be designed (Rhea):
  - *Sunstroke*: Launch a straight ray, piercing through walls and enemies, dealing 210% ATK as DMG. The ray applies 2 Burst marks on the enemies in contact with it and makes the Burst explode. **Passive**: Rhea gains 22% DMG and 15% RoF for 6 seconds.
  - *High Noon*: A sun explosion opens on the target, dealing 380% ATK as DMG to every enemy nearby. The sun follows the targeted enemies for 6 seconds, burning them for x% ATK per second. **Passive**: RoF +30% for 10 seconds.
  - *Talent 1*: Sunstroke applies 2 more Burst marks. *Talent 2*: an additional explosion when summoning High Noon. *Talent 3*: when summoning High Noon, Rhea's skill cooldown drops to 0.5 s [reading: the running cooldown becomes 0.5 s once] and her RoF is further increased by 20%.
  - "So neither the skills nor the ulti affect the base attributes (except ATK as DMG, or RoF), but they shape the duration or effects or add bonuses. Talents may later be selected or unlocked."
- "Introduce defensive stats and design the enemies around those. Opposed to ATK: DEF. Opposed to PEN: PEN RES. Opposed to CRIT Rate: CRIT Rate RES. Opposed to CRIT DMG: CRIT DMG RES. These will eventually be part of the attributes a hero can equip."
- "The chapters, especially the hard one, are still too easy. The DMG dealt by enemies is about right, but they should be tankier."
- Cores approved: 6 slots per hero, 2- and 4-piece set effects, no numbers on single pieces, earned by a guaranteed exchange (seals). They are NOT built this round; the user wants to see good core effects "in the style of MSA" first. Accessories, clothes and gems come later.

## Claude's first reading (attack it if it is wrong)
- **Rule of two halves.** Equipment gives ATK, DEF Pen, Crit Rate, Crit DMG, Close/Long DMG, HP, DEF and the resistances. Heroes give, through skill, ultimate and talents: damage as % of ATK, [DMG], [Fire Rate], marks, Vulnerable, healing, shields, control, energy, cooldowns, durations. No skill gives ATK%, Pen, Crit or range DMG any more.
- Every hero has the same body: 100 HP, 0 of everything else. HP is the one thing that cannot be zero. The weapon alone brings the first ATK, Crit and Pen, so with only a weapon the game must already work.
- Weapon passives and marks may still touch enemy defence (Haunt lowers DEF, Crystal could lower Crit Rate RES), so supports have work that is not one more "+DMG" in the same bracket.
- Hero+signature weapon bonuses ("pair") move to the weapon's text.
- Effective values: Pen - PEN RES, Crit Rate - CRIT RES, Crit DMG - CRIT DMG RES, none below zero.
- The 20 tuning points contradict the proposal. Until cores, clothes and gems exist something must stand in for them, otherwise there is nothing to choose.

## Answer these, numbered, at most 2,200 words, exact numbers, no filler
1. **The two halves.** Is the rule right? What breaks (roles, buffs all falling into one additive [DMG] bracket, six heroes feeling the same)? How do you fix it while keeping the user's intent? What does the shared body look like in numbers? What happens to the tuning points now and later?
2. **Weapons.** Seven weapons in data.js. Give each its attribute package (ATK, Crit Rate, Crit DMG, Pen, Close/Long, HP, DEF...) so that a hero with nothing but a weapon has about today's damage with even tuning (within 10%), damage weapons and support weapons differ, and each has a personality. A table.
3. **Heroes.** Rewrite skill, ultimate and THREE talents for all six (Rhea: keep the user's text and numbers, fill x). Use the user's format: one or two plain sentences with "% ATK as DMG", then "Passive:". Texts state quantities, never advice. Talents change the shape of the skill or ultimate (more marks, a second explosion, reset, follow, spread, revive), as in the example. Identities today: Rhea striker, Ilvara finisher, Nyra guardian, Lumi hexer, Oren spotter (his Crystals will fly to the enemy in a straight line), Tali healer. Keep the names of skills and ultimates. Keep what exists where it already fits; coding effort counts.
4. **Enemy defence.** Exact DEF, PEN RES, CRIT RES, CRIT DMG RES for each kind of servant (Skid, Piper, Chime, Door, Censer, Vane, Herald, Mortar), the elites (Precentor, Marshal, Cantrix) and the bosses (Bell, Monolith, Crab, Gulp, dummy). Each should have a readable character and make another build or support better, without making any build useless. Do enemies also get PEN and Crit against heroes (then hero DEF and RES matter)? How are these numbers shown on a phone?
5. **Tankier.** HP multipliers per stage 1 to 4 and for elites, with target clear times for a good player, given that a stage has about 3 arenas and today takes a bot 50-110 s in all. What keeps a tanky servant from being boring?
6. **Cores.** Eight sets with exact 2-piece and 4-piece effects under the new rule (2-piece = attribute, 4-piece = a mechanic, MSA style: triggers, stacks, transformations). At least three that a support wants, at least one that changes how you play. The four old cores (Echo, Overload, Big Shot, Close Call) become 4-piece effects. Expected gain of 4+2 over nothing. Name of each set, one line of what it looks like in the fight.
7. The biggest risk and what you would leave out first.
