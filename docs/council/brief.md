# Council brief: Splotl, the next chapter

You are one of three designers (Claude Opus = chair, GPT Astra, Gemini Neon). The owner of the game is asleep and trusts us to decide. A feature goes in when 2 of 3 accept it.

## Read first
- `DESIGN.md` (history and rules), `ROADMAP.md`, `prototype/data.js` (all heroes, weapons, numbers), `prototype/marks.js`, `prototype/skills.js`, `prototype/boss-monolith.js`, `prototype/player.js`.
- Pictures: `docs/monolith.png`, `docs/hero-entrances.png`, `docs/ultimates.png`, `docs/menu-pixel.png`.
- Reference guides of Metal Slug Awakening (MSA), given by the owner, for structure and depth, never to copy names, characters or texts:
  - heroes: `/home/grigolet/.t3/userdata/attachments/1926b43f-6571-4eb8-bc09-8618b0b82bc1-206fda3b-bc63-4ddc-a199-345fe91c4394-md.md`
  - weapons: `/home/grigolet/.t3/userdata/attachments/1926b43f-6571-4eb8-bc09-8618b0b82bc1-33245a3f-cf2e-4798-8538-fb192ad00fc8-md.md`

## What the owner likes
Metal Slug Awakening, Splatoon 3, Worms. Testing combinations of heroes, supports and weapons. 60-second fights. Phone in landscape, also PC. Auto aim with optional manual aim. Everything unlocked by playing: no paying, no gacha, no dailies. Pure 2D anime pixel look, mystic imperial heroes, fictional monsters. Effects should be **abstract and geometric** (stylised moons, rings, simple shapes), never animals. The Monolith is "very dangerous and hard to dodge but worth keeping".

## What the owner asked for now (their words, shortened)
1. "Create simpler characters with simpler and easier skills and talents. Like beginning characters of the game. 1 DPS and 2 supports. Also the look should be rather simpler compared to the current ones. Same goes for the weapon: simple animation, mechanics and effects."
2. "Start designing mobs and elites and stages. Like MSA, where the character runs towards a scene, facing enemies, until the scene slowly gets fixed and mobs and elites spawn. After killing all of them, the run to the next phase is unlocked, until the boss appears. I would make the transitions between scenes rather slow for the eyes."
3. "Another boss that doesn't float or fly and that is relatively easier than the Monolith, so it can be tested as a first boss." (Existing: Sir Pinchalot, a goofy hermit crab; Baron Gulp, a flying anglerfish; both felt too goofy. Six serious concepts are in `docs/boss-concepts.png`.)
4. "A 1v1 mode with a rather big map. Each player brings his own team" (three heroes, swapping).
5. "Brainstorm a 3v3 mode. Base or capture the flag, with some original touch. Each player brings only one character. If it dies, there is a penalty cooldown and the player respawns at base." Dummy computer players fill the empty places. It will only be played by the owner and close friends.

## Limits
- Plain JavaScript and Canvas 2D, no engine. World 640 high, floor at 560, heroes about 100 high, one screen shows about 1385 x 640. Run speed about 420/s, jump height about 163, dash with a moment of safety, crouching is being added now.
- Heroes are drawn as one sheet of 10 body parts (cut-out puppet). Enemies the same with 3 to 6 parts. Every picture costs about $0.07 and money is tight, so few and reusable parts matter. Effects are drawn by code for free.
- Built this same night by a few agents, two at a time. Prefer few things that feel good over many.
- Damage numbers today: heroes do about 100 DMG per second alone, 330 to 350 as a team with marks. A hero has 90 to 130 HP, a boss hit takes 26 to 45.

## Answer in this shape (max 1100 words, concrete numbers, no filler)
A. **Three beginner heroes** (1 damage, 2 supports): name, title, look in one sentence, weapon (type, damage, rate, one simple special), skill, ultimate, two talents. One idea each, explainable in under 12 words. How they teach marks or swapping without the full system.
B. **Four mobs and one elite**: silhouette, behaviour, warning, HP, damage, how crouch, jump or dash beats them, parts needed.
C. **Stage 1**: 3 to 4 scenes with lengths and waves in numbers, how the camera locks and releases, how it teaches one thing per scene, length in minutes.
D. **First boss** (on the ground, serious, readable): concept, 3 attacks with warning times, weak moment, HP or time rule, last phase.
E. **1v1**: map size and layout, how to win, swapping rules, what must change for PvP (sleep, slow, Bursts, healing, auto aim), length of a match.
F. **3v3**: your best idea with one original twist, rules in under 80 words, map, respawn time, role of the dummies.
G. **The three biggest risks** and what you would cut first.
