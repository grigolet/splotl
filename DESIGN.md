# Game ideas

Working notes from our interview. Nothing here is final.

## What you enjoy

- **Experimenting with setups**: changing one part, retrying, and seeing the damage change (theorycrafting).
- **Short stages you replay for hours**: 60-second attempts, matches of a few minutes.
- **Skill that beats equipment**: the Extreme Championship idea, clever shots, close dodges.
- **Several ways to help**: painting ground counts, not only good aim.
- **Cute and readable 2D**: flat, large maps like Worms, with the polish and depth of Metal Slug Awakening.
- **Playing with friends**: team fights and club identity.

## Rules the game must keep

1. Weapons are unlocked by playing. They are never sold and never random.
2. No dailies, energy or streaks. Taking a month off costs you nothing.
3. New weapons add options, not raw power. A starter weapon can still set a record.
4. Little story, no long cutscenes, quick restart.
5. It plays well sideways on a phone, with auto-aim by default and drag to aim by choice.

## Three concepts, one shared core

All three use the same movement, weapons, and buddies, so work on one is never wasted.

| | Boss Lab | Trick Shot Raiders | Splat Squad |
|---|---|---|---|
| In one line | 60 seconds to find the best setup against a boss | Large maps and clever long-range shots | 3v3 goo battles for control of the ground |
| Main feeling | "I found a better combination" | "Did you see that shot?" | "We held it with two seconds left" |
| Closest to | Abyssal Cruise | Worms, in real time | Splatoon, from the side |
| Alone | Yes | Yes | Against bots |
| With friends | Shared weekly boss and score table | 2 to 4 player co-op | Teams |
| Hardest part | Keeping many setups worthwhile | Aiming over long distances on a phone | Good bots, then online play |
| Build order | First | Second | Third |

**Recommendation:** start with Boss Lab. It needs no online play, it tests the part you liked most, and it proves movement and shooting before anything is built on top.

## What the prototype tests

One arena, six weapons, six cores, four buddies, two bosses and a target that does not fight back: 144 setups.

- **Goo**: only from the Home Turf core and Dribble the snail. It is a trait of a setup, not a rule of the world.
- **Trick shots**: Pinball Cannon gains damage per bounce, and dragging to aim shows the path.
- **Close calls**: dashing through an attack briefly slows time.
- **Results**: where the damage came from, the change since your last run, and a board of your best scores per setup.

Not included yet: online play, unlocking, several stages, minions, final art and music.

## Feedback, round 1 (10 rounds, phone and PC)

- Remove breakable terrain. Keep goo only as a trait of some cores or characters. *Done.*
- Bosses and bullets a touch slower. *Done: bosses 8%, bullets 12%, hero 4%.*
- Phone buttons must be movable and resizable, with jump and buddy swapped. *Done.*
- Keyboard drops keys pressed together. *Done: automatic firing.*
- Buddy effect not clear while active. *Done: timer and label.*
- Weapons feel alike and are hard to remember. *First pass done: trails, flashes and impacts. Needs a proper pass once the look is chosen.*
- Effects need better explanations. *Open. Idea: a short looping demo of each one instead of text.*
- The look is too simple. *See round 2.*

## Feedback, round 2

- Clay and comic are out. Undecided between pixels (coherent scene) and flat, bold characters that stand out from the map. *One harbour scene now combines both, shown smooth, with fine pixels and with chunky pixels, so pixel size is the only difference.*
- Backgrounds were not convincing. *Rule from now on: background cool, soft and low-contrast. Characters warm and saturated, with one hard shadow and a light edge.*
- Phone showed more of the arena than PC. *Was true. Both now show the same width.*
- Not convinced by axolotls. *Twelve samples in four directions: little people, animals, goofy monsters, helmet crew.*
- Taste in words: **stylised, exaggerated, goofy, ugly-funny, low menace**. Not sweet or babyish, and not scary.

## Feedback, round 3

- **Rendering: smooth, with glow.** Parts can rotate freely and one skeleton can wear many outfits. Speed does not decide it: at phone resolution both take about the same time per frame (19 to 25 ms on a server without a graphics card). Fine pixels stay available for comparison.
- **Heroes:** goofy monsters or helmet crew are favourites. Also exploring adult chibi people, 2.5 to 3.5 heads tall as in MSA. *Six samples, three heads tall, plus two odd heads on the same bodies.*
- **Enemies:** between ugly-funny and menacing. A threat, but never scary.
- **Scenery:** later.

### How characters are animated

One skeleton (hips, back, two-part arms and legs). Code places the hips and feet, then works out knees and elbows. Hands always follow the weapon, so any hero can hold any weapon. Hair and capes trail behind the movement. A new hero is widths, colours and clothes, not new animations.

If we later use generated art, keep this skeleton and replace the drawn parts with images of the same parts. Avoid generating whole animation frames, because details drift from frame to frame.

## Feedback, round 4

- Flat heroes are too simple and too short compared with MSA. What makes the difference there: 4 to 5 heads tall, painted light and shadow, thin outlines, small eyes, oversized boots, gloves and weapons.
- Tried: hand-painted heroes about four heads tall. **Rejected in round 5** (too much shadow and detail). Kept in `art-source/painted-round4/`, not in the game.

## Feedback, round 5

- Colours should be flatter, more like cartoon or manga, without generated-looking painted shadow.
- Bodies should be thicker, more compact and a little shorter.
- Heroes: real people. Fictional characters (odd heads, helmets, monsters) become mobs and enemies later.
- Dash looks a bit unnatural. Fix with the later rigging pass.
- Not decided yet: slight preference for fine pixels so far. Goofy monsters rank above the painted heroes. Keep exploring clearly different styles.

Built: three looks from one skeleton, about three heads tall. **Anime** (one hard shadow per colour), **Cartoon** (almost no shadow), **Anime pixels** (the anime art shown as pixels). New faces for shouting and being knocked out. Four people: Vera, Dozer, Nico, Odette. A brush-ink manga version exists only as a sample (`manga-ink-sample.png`).

### How a drawn hero is made

1. Draw a full-body line-up to settle design and proportions.
2. Draw a sheet of ten separate parts: three faces, torso, upper arm, forearm with hand, thigh, lower leg, two extras.
3. Mark two joints on every limb in `prototype/cutout.js`. The skeleton does the rest.
4. For another style, redraw the same sheet in place. The joints stay valid.

Model used: GPT Image 2.6 Sunburst through fal, about $0.06 to $0.08 per sheet, $3.92 in total so far (the player allowed up to $10). Originals are in `art-source/`; `build.py` there thickens the outline and makes the small game images. MSA screenshots were never sent to the image model.

## Feedback, round 6

- Much closer. Crab design liked. Proportions about right.
- **Look: Anime pixels by default**, with a switch to plain Anime. Slight preference for pixels, not final. Other looks are out of the menu; their code and sheets stay (`art-source/cartoon/`).
- Heroes should be less casual: mystics, emperors, empresses, fairy-tale knights. Serious, elegant, good-looking.
- Weapons should be serious, huge and beautiful, with rare, epic, legendary and mythic identities.
- Manga ink is for the serious hero banners, not for gameplay.
- Later: day and sunset versions of maps.

Built: Ilvara (Crimson Empress), Auren (Sun King), Nyra (Moon Oracle), Rowan (Thorn Knight), each with an ink portrait. Weapons: Tidepiercer (rare), Wraith Lantern (epic), Sunlion (legendary), Worldender (mythic). They reuse the toy weapons' numbers and sounds, with simple energy shots as placeholders. Options has a switch back to the toys.

To design next: each royal weapon's own bullets, impact, sound and special behaviour, one at a time.

## Feedback, round 7

- Likes Ilvara and Nyra most, Auren and Rowan less. Wants more manga feeling: creative colours, armour and dresses.
- Anime pixels works well on the phone. Weapon size is about right, the designs are not convincing yet; perhaps because they resemble animals.
- Worldender first: blue and purple plasma with mythic details.
- Dash should protect a little after it ends. Crossing the enemy should not hurt.
- Proposed replacing buddies with a skill that belongs to each hero.

Built: Saya (storm shrine), Vesper (star sorcerer), Cassia (prism duchess) and Lumi (dream witch), with ink portraits. Auren and Rowan moved to "Earlier heroes". Not built: Juno, Akari, Ren, Cael (`manga-candidates.png`).
New weapon set without animals, four Worldender designs, and plasma that grows from violet to white with each bounce.
Dash moves for 0.17 s and protects for 0.45 s in total (0.36 s on goo). Only the charge, slam, dive, waves and shots hurt.

| Hero | Skill | Effect | Recharge |
|---|---|---|---|
| Ilvara | Crown's Verdict | Boss takes 40% more damage for 4 s | 12 s |
| Nyra | Moon Veil | Blocks one hit, then bursts | 10 s |
| Saya | Thunder Talismans | Six lightning strikes on the boss | 9 s |
| Vesper | Fixed Stars | Shots home in and count as weak-spot hits for 4 s | 15 s |
| Cassia | Prism Bloom | Crystal splits shots in two for 6 s | 12 s |
| Lumi | Dream Hour | Boss and its shots slowed for 3.5 s | 13 s |

**Hero banners** (`banners-full.png`): whole body, no weapon, plain dark neutral background, one characteristic pose per hero. Used on the Heroes page. The older close-ups are kept only for the skill flash in a fight.

Open: skills or buddies (switch in Options), which Worldender design, which heroes stay.

## Feedback, round 8

- No favourite hero yet, still exploring. Keep the Eclipse design for Worldender; the others are inspiration for later weapons.
- No-animal weapons are the right direction, 2 or 3 more iterations. Wants much bolder, more sophisticated mythic weapons.
- **Skills are in, buddies are out.** Add ultimates; the big cut-in animation belongs to them. Show the seconds left on the skill button and make it see-through while unusable.
- Wraith Lantern gets its own shots next.
- **Teams of three**, one hero in play, DPS and support roles, active and passive skills, quick swap with 1/2/3 or face icons.

Built:

- Team: shared health, each hero has a weapon, recharge and ultimate energy of their own, also on the bench (energy at 70%). Swap at most every 0.8 s.
- Every weapon charges ultimates at the same speed, about 20 s in play. Supports' own shots are 25% weaker.
- Weapons: `weapons-bold.png`, eight designs. Six are playable, including Prism Halo in place of Bananarang. Storm gate and dream clock are pictures only. The previous set is in Options.
- Ghost flames chase, fly through and strike a second time.
- The result page shows for each hero what their shots did and what their skills and boosts added.

| Hero | Role | Skill | Always on | Ultimate |
|---|---|---|---|---|
| Ilvara | DPS | +50% own damage, 5 s | +30% on her weak-spot hits | Golden sword, 620 |
| Vesper | DPS | Homing weak-spot shots, 4 s | Hits call small stars | 20 stars |
| Saya | DPS | Six lightning strikes | +25% for 3 s after a dash | 16 bolts |
| Nyra | Support | Shield, team +20% for 7 s | Team +5%, slow healing | Heal 50, team +40% for 8 s |
| Cassia | Support | Crystal splits shots, 8 s | Team weak-spot hits +20% | Two extra copies of each shot, 7 s |
| Lumi | Support | Boss slowed, 4 s | Skills recharge 25% faster | Boss sleeps 4.5 s and takes +60% |

Bot scores against the crab, Vesper and Saya alone about 8,100, Ilvara 7,500, supports 3,500 to 5,300, DPS with two supports 10,000 to 17,800, three supports 8,100, three DPS 12,200. Vesper is probably too strong.

## Feedback round 9: marks, Bursts and a trio

What you said: swapping feels right. Focus on 3 heroes (1 damage, 2 supports) and 4 weapons (1 damage, 3 support). Own health per hero, all three down is game over. Menu in the style of the characters, another boss, better descriptions, better bullets, a wider view, remove what is unused. Button icon colours later.

What was built:
- Heroes: Ilvara (damage), Nyra and Lumi (support). Each has a job, a skill, an ultimate, three talents and a bonus with one weapon.
- Weapons: Worldender (damage), Tidepiercer, Wraith Lantern, Prism Halo (support). Each has a charged shot.
- Marks: supports leave Wound (boss takes more damage), Haunt (burns) or Crystal (a weak point you place). Ilvara's 4th Worldender shot, her skill and her ultimate set them off: a Burst. Two kinds at once: Double Burst.
- Own health, no reviving except once through Nyra's Full Moon. Hits get 25% harder each time the boss gets angrier.
- Baron Gulp replaces Duchess Puff. He inhales, spits lights and swoops. Enough damage while he inhales chokes him.
- View 16% wider. Screen buttons keep their size and saved places.
- Removed: Saya, Vesper, Cassia, older heroes, old looks, toy weapons, Puff, goo colours, voices, two cores. The old code is in `art-source/old-round8-code`, the drawings in `art-source`.

Open: whether marks are readable in the rush, difficulty for a real player (the bot never lost the full team), medals, HUD icons.

Image cost in total after round 9: $4.29 of $10.

## Round 10: one look for menu and game
- **Feedback:** marks not clear; wants numbers like MSA; never lost three heroes; ultimate hid the screen; bosses goofier than heroes; icons, font and menu should match the pixel game; background with depth; roadmap with parallel agents.
- **Texts:** every skill and weapon has simple words and exact numbers (`save.nums`). Numbers come from `N`, `MARKS` and `WEAPONS` in `data.js`, the rules read the same values.
- **Marks:** page "How it works", step-by-step help in front of the Training Dummy until the first Double Burst, total damage written on every Burst.
- **Harder:** bosses aim where you run to, repeat moves when angry, hit 26/40/45 instead of 20/30/35, rage +40%, dash every 1.1 s (was .8), less healing. Boss strength Normal, Hard, Brutal in the options, scores kept apart.
- **Ultimate:** small card at the top left, no freeze, no dark screen, safe for 1 s.
- **Look:** imperial harbour city in 4 layers (sky, far, middle, near), new platforms and quay, font Jersey 25, one drawn icon sheet, menus over the live scenery. Menu pictures get the same pixel size and a fixed palette (`PALS.ui`).
- **Bosses:** 6 serious concepts in `boss-concepts.png`, none built yet.
- Old version in `art-source/old-round9/`. Palettes: `art-source/palette.py`. Plan: `ROADMAP.md`.

## Round 11: weapons of energy, a boss that is not human
- **Feedback:** weapon effects not smooth, no animals coming out of guns; a plasma ball should be giant with a real blast, a beam bright in the middle and fading outwards, a fast weapon all flight and no blast; hero on the field greyed out; better skill effects (the crown over the boss is ugly); animations for entering, skill and ultimate; boss 3 "like a mecha entity"; Hard is hard enough.
- **Weapons** differ by the shape of their energy and by their blast. All effects are drawn by code (`shots.js`), so they move at full frame rate:

| Weapon | Type | Blast radius | Charged shot |
|---|---|---|---|
| Worldender | slow plasma ball, bounces, wipes out enemy shots | 120 | Supernova, 230. The only thing that breaks stone |
| Tidepiercer | 12 water needles per second | none | Riptide, a drill through the boss, 3 hits |
| Wraith Lantern | flames that find their target | none | Soul Vortex, pulls in and sets off the haunts |
| Prism Halo | beam of light, 10 hits per second, through platforms | none | crystal ring that places the crystal |

- **The Monolith** (`boss-monolith.js`): floating obsidian blocks round a core. The fists are its guard. Fists fall one after the other, a beam sweeps the floor (platforms give shade), walls of blocks with one gap, homing shards. After the walls it lies open. Last 20 seconds: magenta, more of everything.
- **Entrances** (.26 s, she can act at once): Ilvara steps out of a rift between two banners, Nyra drops from a silver crescent, Lumi unfolds out of violet smoke. The leaving hero stays as a coloured afterimage. Skills and ultimates have a cast pose.
- **Skill effects** (`skillfx.js`): turning gold and crimson arcs and three blades aim at the boss (Crown's Verdict), crystal shield, star clock. Ultimates: sword out of a gate in the sky, rising moon with a shaft of light, darkness that closes like an eyelid.
- **Hero buttons:** the hero on the field is small and grey, the two you can call are bright.
- Project on GitHub, checks in `checks/run.sh`.

## Round 12: dodging low, a server of our own, playing against people
- **Feedback:** sound like an old arcade machine; cast animations longer and more visible, effects geometric; no crouching; rocks of the Monolith hard to see; bullets must not bounce; full screen on the phone; beginner heroes, stages, an easier boss that stands on the ground; 1v1 and 3v3.
- **Council:** two other models (GPT Astra and Gemini Neon) and Claude agreed on 29 points: `docs/council/decision.md`.
- **Crouch** (stick down or S): the body is half as high, she walks at 150 instead of 332. **Plasma** explodes at the end of its range. **Casts** take .62 s (skill) and 1.15 s (ultimate) with wind-up and strike.
- **Versus** (`duel.js` rules, `bases.js` rules, `duelview.js` screens, `server/rooms.js` rooms). Every player has a complete fight of their own, in which the others are the enemies. So all marks, skills and weapons work without special cases, only the damage is scaled.
  - *Duel 1v1:* map Breakwater, 3,000 wide, 120 s, walls of light from second 80. Weapon damage x.17 (the council said x.35; two computers then finished in 30 s, now about 48), at most 28 per hit and 45 from an ultimate, healing half.
  - *Bases 3v3* (`bases.js`, drawn in `duelview.js`). One hero each. Breakwater has three flat, 260-wide bases at 520, 1,500 and 2,480. Stand on a neutral base for 3 seconds to take it, 2 with a friend or 1.5 with both. The ring stops when both teams are present. On an empty base it drains at 35% of solo speed. A rival base takes one ring to turn neutral and a second to take. Ownership persists when empty or contested. Every held base adds 0.51 points per second. First to 100 wins, or the higher score after 180 seconds. Equal scores draw.
    - Friends share marks. A fallen hero returns on their own side after 5 seconds at full health with 1.2 seconds of protection. The server counts rivals beaten, falls, captures and seconds standing on any base. Bots split up and reinforce contested bases. Future gadgets can use the input and state hook in `stepBases`.
  - *Online:* four letter codes. The server plays the fight and sends 30 states per second (about 40 KB/s in 3v3), the phone moves its own hero at once and is corrected softly. Who loses the line is replaced by the computer and can come back.
## Stage 1: The Silent Quay
Run, get locked into an arena by gates of light, beat the waves, run on. Four arenas, then the boss. Decided by the council (`docs/council/decision.md`, points 5 to 17). Pictures: `docs/stage-1.png`, `docs/servants.png`, `docs/precentor.png`, `docs/stage-1-moments.png`.

- **Servants of the bell** (`mobs.js`, one drawn sheet): Skid slides (jump), Piper shoots at head height (crouch), Chime strikes a column (dash), Door shoves and is weak from behind, the elite Precentor does all three and then lies open for 2 s.
- **Three warnings**, drawn over everything: low line = jump, high line = crouch, column = dash away. The first three of each kind also say it in a word. `mayStrike` allows two wind-ups at a time and keeps high and low hits 1.2 s apart.
- **A stage is a table** in `stage.js` (`LEVELSRC`): scenes with arena, waves, platforms, props and light. The rules below the table do not know the stage.
- Shots do not pass a closed gate, so enemies outside cannot be hit before they are in.
- Every gate is a checkpoint: trying again keeps the time and falls of that moment, and everyone stands with at least 60% health. The light before the boss does the same, and brings fallen heroes back.
- Stars: finished, nobody fell, under 2:30. Best run in `save.stages`.
- The ground is painted in tiles (`drawGround` in `core.js`), so a place may be any width.
- Until `BOSS.bell` exists, Sir Pinchalot with 6,600 health waits in the Belfry.
- Checks: `checks/stage.py <out> bot | mobs | arenas`; the bot is in `checks/stagebot.js` and is not part of the game.

## Starters: Rhea, Oren and Tali

Three simple heroes for the first evening (`docs/council/decision.md`). New players start with them; saves from before keep Ilvara, Nyra and Lumi.

| | Rhea, damage, 105 HP | Oren, support, 110 HP | Tali, support, 120 HP |
|---|---|---|---|
| Weapon | Daybreak: 17 DMG, 6/s. Every 10th shot 80 DMG and a Burst | Facet: 42 DMG, 2.3/s. Every 3rd hit plants a Crystal | Reed: 12 DMG, 8/s, goes through one enemy |
| Skill | Sunstroke: ray, 200 DMG, Burst, 8 s | Cut Glass: plants a Crystal, 8 s | Mend: +50 HP for the most hurt hero, 8 s. That portrait glows beforehand |
| Ultimate | High Noon: 500 DMG within 220 | Rose Window: team fires 40% faster for 8 s | Sanctuary: team takes 70% less DMG for 10 s |
| Talents | +15% DMG while the enemy is below half health; Bursts +20% | Crystals +2 s; team DMG on Crystals +25% | Hero swapping in for her +30 HP every 6 s; all heroes +50% health |

**Changed from the council's numbers**, because with them the starters reached only 28 to 31% of the advanced team on the three bosses and fell more often:

| | Council | Now | | Council | Now |
|---|---|---|---|---|---|
| Daybreak / 10th shot | 13 / 40 | 17 / 80 | Mend | 18 HP, 11 s | 50 HP, 8 s |
| Sunstroke | 140 | 200 | Warm Welcome | 8 HP, 8 s | 30 HP, 6 s |
| High Noon | 480 | 500 | Sturdy | +10% | +50% |
| Facet | 22 | 42 | Sanctuary | -40%, 7 s | -70%, 10 s |
| Reed | 7 | 12 | Clear View | +15% | +25% |

Bot, Normal, 60 s (`checks/balance.py`, 30 runs starters, 20 runs advanced):

| | Starters | Advanced | Share | Fallen heroes per fight |
|---|---|---|---|---|
| Crab | 13,817 | 20,881 | 66% | .1 against .2 |
| Baron Gulp | 11,053 | 16,158 | 68% | 0 against .3 |
| Monolith | 16,039 | 19,616 | 82% | .4 against .2 |

- **Team picker:** a hero's page has "Put in team", then tap one of three places. Any mix of the six works, and any hero can carry any weapon. The gold diamond marks the weapon made for a hero.
- **Coach:** the Training Dummy names the heroes of the team in play. With one kind of mark it teaches a Burst, with two a Double Burst.
- **Code:** `starterfx.js` draws all their effects. Rules are in `weapons.js`, `marks.js` and `skills.js`, numbers in `data.js`. New sounds `day`, `facet`, `reed`, `big_day` borrow an older sound until they exist.
- **Drawings:** 8 pictures, about $0.55. Contact sheets: `docs/starters-ultimates.png`, `docs/starters-skills.png`, `docs/starters-menu.png`.

## Round 12, sound: recorded instead of synthesised
- **Feedback:** the sound was too much like a retro game; wants better music, voices for the heroes and better weapon sounds.
- **Music:** four orchestral hybrid loops: menu, boss fight, last 20 seconds (same speed, changes on the bar), stage.
- **Effects:** 76 names, the frequent ones with 2 to 4 variations and a little random pitch. The Prism beam is one long sound. Blasts of Worldender have their own sound.
- **Voices:** six heroes, nine short lines each. Only one voice at a time, an ultimate goes first, entering lines at most every 11 s, hurt every 6 s.
- **Options:** sliders for music, effects and voices.
- Made and measured by `art-source/audio` and `checks/audio.py`, played by `sound.js`, tested by `checks/sound.py`. Cost $1.24. Nobody has listened to it yet: loudness and choice of takes need an ear.

## Round 13: a real combat system, and a fight you can read

You asked to improve what exists before adding more.

- **View.** The arena stands higher, more of it is visible, the buttons lie below the ground line. The camera has weight: running moves the hero ahead, stopping brings them back to the middle.
- **Buttons.** No dash; its place is kept for a bonus skill. Small buttons next to the portraits call a waiting hero and start the ultimate at once.
- **Attributes.** ATK, DEF, HP, DEF Pen, Crit Rate, Crit DMG, Close and Long DMG, Fire Rate; twenty free points per hero on the Tuning page. See `docs/council/round13/decision.md`.
- **Marks.** Wound, Haunt and Crystal strengthen everyone and stay. Burst became a mark of the damage weapons.
- **Effects over time.** Every skill and ultimate leaves an effect of 5 to 11 s. All of them are squares at the bottom (`EFF` in data.js): gold frame = time left, blue line = a shorter part of it, pale = its hero is away.
- **Texts** in numbered points with coloured attributes. Same colour adds, different colours multiply.
- **Boss health** in ten layers. A 60 second boss cannot die: after the last layer golden ones follow.
- **No words for dodging.** The wind-up is visible in the scene. Options can switch the words back on.
- **Animations.** Six ultimates and six skills, each with its own key poses (`casts.js`); boss beams, craters and guns drawn anew (`beamfx.js`, `gunfx.js`).
- **Sound.** New in this round, replacing the takes described under round 12: drum and bass with metal guitars (fight and rage 172 BPM, stage 145, menu 105), rifle shots for Daybreak and Reed, new shouted voices, an announcer. Details: `art-source/audio/README.md`. Nobody has listened to it yet.
- **Count in and out.** Three, two, one, go; at the end a word, bars and a short piece of music.

## Round 14: an introduction, a chapter, and no more advice

- **Nobody is told how to play any more.** All advice left the texts (heroes, weapons, bosses, guide, tuning, training dummy). Texts state quantities, distances are in metres (50 units = 1 m, a hero is about 1.75 m tall). The one place that explains is the introduction.
- **Boss bar** 30% narrower and half as high; the marks of the boss stand below it instead of on the boss. A tap on a mark or on one of the squares at the bottom says what it is (`explain` in hud.js). Jump, faces, sound and pause are smaller. Measured against the reference game: its heroes are about 15% of the screen high, ours 13%.
- **Introduction "The Ninth Toll"** (`school.js`): 13 s of scene, then a row of steps in a table `STEPS`, one new thing each, until the Ninth Bell. Every step has words, a pulsing button and a condition for "learned". `checks/school.py` plays it with a pupil who only follows the pulse.
- **Chapter 1** (`LEVELSRC` in stage.js): five stages, own places (`places.js`), own music, four new servants and two new elites (`mobs2.js`). The third is the hard one, the fifth is the Monolith.
- **Council:** `docs/council/round14/`. The new cores are only a proposal.

## Ammunition, buttons, workshop

- **Every weapon has a magazine** (`mag`, `load` in data.js). Empty: it reloads by itself, 1.3 to 1.9 s. A second without a shot tops it up, a new shot stops that. Heroes on the bench reload too, so a swap at the right moment costs nothing. Big Shot uses two rounds a shot; copies of Echo use none. Daybreak and Worldender hit 19% and 7% harder in exchange, so a fight ends with about the same damage as before.
- **The fire button shows the weapon in hand**, the ring is the magazine, the number the rounds left. While reloading, the ring fills up again and the barrel sinks. On a computer the same disc stands next to E and Q.
- **Buttons** have their own transparency next to their size (`save.ctl[k].o`). The stick appears under the thumb and stays there until it is let go.
- **Marks** stand in the corner of every weapon in the choice, and in the little demo.
- **Workshop** (`lab.html`): the rule files of the game run in a closed box (`lab-box.js`) with some numbers changed, so every formula is the one of the game. Named versions, a damage estimate for a chosen situation, what 10% more of each attribute would add, a bonus that does not exist yet, and whole fights played by the computer in the background (`lab-work.js`). It changes nothing in the game: "Copy changes" gives the text to hand over.

## Living heroes: selection screen, introductions, weight in the fight

- **The painted heroes breathe** on the start page and on the hero page (`portraits.js`): shoulders rise, the head follows late, hair and cloth sway, they blink, light and specks in their colour drift behind them. A small shader moves only what may move (`img/live-weights.png`: red lifts, green is the head, blue sways); faces and weapons keep their shape.
- **A film brings them in** on the hero page (round 15, see below). The start page only breathes. With reduced motion the pictures stand still; without WebGL as well.
- **Weight in the fight** (`moves.js`): a real turn over a front view, leaning into a run and braking, crouch and dust on landing, hair and cloth on springs, drawn frames for hit and fall, casts begun while running or in the air are leaps, a swap ends in a landing. Only the eye: the rules (`sim`) never read it.
- Made by `art-source/anim.py` from `art-source/anim/`, checked by `checks/intros.py` and `checks/moves.py`. Pictures: `docs/intros.png`, `docs/moves.png`. Cost $1.57.


## Round 15: attributes from equipment, films, tougher enemies

- **Equipment gives attributes, heroes give actions** (`docs/council/round15/decision.md`). Every hero is the same `BODY`: 100 HP, 0 of everything. The weapon (`add`) brings ATK, DEF Pen, Crit Rate, Crit DMG, Close and Long DMG, HP, DEF; later cores, clothes and gems add to the same list (`gear()` in combat.js is the one place). The tuning points are gone. What a hero did with "their" weapon belongs to the weapon now (`sign`).
- **Heroes** have a story, a skill, an ultimate (each with a "Passive") and three talents, all active (`knows(id,n)` is where a choice would go). They deal a share of ATK and give DMG, Fire Rate, marks, healing, barriers, time. They never change an attribute of a hero; Oren and Lumi lower a resistance of the enemy instead.
- **Resistances:** DEF against ATK, PEN RES against DEF Pen, CRIT RES against Crit Rate, CRIT DMG RES against Crit DMG. `FOES` holds the four of every enemy. Shown on the boss page, in the guide, on the Attributes page, and with a tap on the boss bar.
- **Tougher enemies:** `tough` of each stage and `ELITE` in stage.js; damage of the enemies is unchanged. A Burst makes a servant stagger for .8 s, at most every 4 s, and opens the shield of a Door for 3 s (`stagger` in bosses.js).
- **Automatic aim** can put elites and bosses first (Options, `save.lock`, `focus` in bosses.js).
- **Films:** `art-source/films/` (Kling 3 pro, first picture made for it, last picture is the painting), 4 s each, `prototype/film/<id>.webm` and `.mp4`. One hidden player, the file is fetched whole, drawn into the same canvas and look as the painting, faded into the breathing figure. `checks/intros.py` watches all six in real time. Picture: `docs/intros.png`.
- **Oren throws his glass**: `throwGlass`, `flyGlass` in skills.js. It flies in a straight line and can miss.
- **The introduction is slower:** 23 steps, new enemies come alone first and then in groups (`waves`), a rest after each step, about six minutes. No titles over the fight any more.

## Round 16: sixty seconds, cores, last blow

- **Sixty seconds** (`rush.js`): 2 chapters of 6 stages, all open for now. Everything must fall within `LIMIT`; stages 3 and 5 have more elites, 6 is the boss. Stars: cleared, nobody fell, under 45 s. Music `blitz` (180 beats per minute) and `blitz2`.
- **Cores** (`CORE`, `CORES` in data.js): 4 of one set and 2 of another. Four sets for damage, four for support; the 4-piece effect is the reason to wear them. Not in online play.
- **Last blow** (`lastBlow`, `stepLast` in game.js, `punch.js`): the world stops for elites, bosses and the last enemy, the announcer waits.
- **Black pictures:** all drawings lived only in the memory of the graphics chip, and a browser may empty it (little memory, sleep, another app). They are kept in normal memory now and put back (`keep` in cutout.js, `graphicsLost` in view.js, `checks/lost.py`).
- **Stances, flames, sparks, kick:** `STANCE`, `RECOIL`, `stand` in cutout.js, `PUNCH` in punch.js. Council: `docs/council/round16/`.
- **Hanging in the air:** Rhea and Oren stop falling while they throw (`HANG` in player.js, `p.hang`). A dash or a hit ends it.
- **Films:** the camera flies now. Rhea has a new painting: fists up, torn cape, no salute, no badge. The hero page shows the whole figure.
- **Voices:** hero page calm and never louder than the music (`CALM`); at an ultimate two times out of three a cry of rage without words from the model for sound effects (`CRY`), else a sentence. (Replaced in round 17.)

## Round 17: names shouted, leaps, a victory pose, weapons on show

- **Ultimates:** the hero shouts the name of the ultimate (`NAMES` in `orders.py`, `NAMED` in `build.py`). The cries without words of round 16 sounded like fear and are gone.
- **Films** run 1.45 to 3 times as fast where little happens (`build.py` in `art-source/films/`), about 2.3 s instead of 4. On a tall panel (PC) the film was not high enough and its top rows were stretched upward: those were the stripes. It fills the panel now, then the camera pulls back to the whole figure (`PULL` in portraits.js).
- **Jump** (`AIR`, `airPose` in moves.js): first jump a wide leap, second jump knees up and a somersault when nobody shoots.
- **Victory** (`triumph.js`): the hero takes a pose and the living team lands beside them, before the big word. Used by stages, 60-second stages, bosses and Versus.
- **Cores:** Siege (ATK), Arsenal (Ammo), Banner (Team ATK), Supply (Ammo for the team). New attributes `tatk` and `mag`; twelve sets now.
- **Weapons on show** (`showcase.js`): small ones hover and shine, the chosen one floats over a stand among its own shots.
- **60 seconds:** stages 1-3, 1-5 and 2-3 have 8 to 17 % tougher enemies. Bosses unchanged.
- **Progress:** only planned. Council and proposal: `docs/council/round17/proposal.md`.

## Round 18: bodies follow the aim, drawn victories, enemy DEF

- **Aim** (`gunOff`, `gunOut`, `aimed` in cutout.js): at steep angles the whole body bends, the head looks along the barrel and the barrel lies on the line of the shot. Shots and rays start at the drawn barrel. The rules are unchanged.
- **Casts that point somewhere** (Rhea, Oren, Ilvara's skill; `TOWARD` in casts.js) turn toward the target, also in the air.
- **Health bar** (`headTop`, `barY`): sits above the highest drawn point of the head. `checks/bar.py` compares about 290 pictures of each hero.
- **Victory** (`triumph.js`, `windata.js`, `img/win-*.webp`): one drawn animation for each hero, facing the player, 3.4 s, on the game scene, only the active hero. Made by `art-source/wins.py` from films; prompts and stills in `art-source/wins/`.
- **Enemy DEF** (`defTimes`, `foeLine` in combat.js): two sliders, enemies and bosses, 50 to 400 % of their DEF, at most 900. In Options and in the pause window, effective at once. Not in Versus, not on the dummy.

## Round 19: same pixels everywhere, stun, ultimates ready

- **Pixels** (`resize` in view.js): one pixel covers 1.45 units of the world on every screen. The picture is drawn that small, enlarged by a whole number, and the browser fits the canvas. Before, it was 1.09 on a phone and 1.79 on a 1080p PC. Coming closer (victory, last blow) no longer enlarges the pixels. Menu pictures use the same size (`menuPix`, `crisp`).
- **Stun** (rules `stun.js`, drawing `stunfx.js`): Oren's Cut Glass and Nyra's Moon Veil stun for 1 s, then the enemy is safe for 6 s. A wind-up is cancelled; a boss, or an enemy in the air, ends its attack first. Door, Herald, Marshal's lance, the crab's landing, the bell's hammer and the Monolith's fists stun the hero for 1 s, at most every 5 s; nothing else hits meanwhile and swapping sets free. Stars circle over an enemy before such a blow. Every enemy reels in its own way (`REEL`), every hero has a drawn animation (`art-source/daze.py`, `img/daze-*.webp`). Not in Versus.
- **Ultimates** are ready at the start of bosses and hard stages (`fullStart` in core.js). After an ultimate or a swap nobody can swap for 1.15 s (`ULTT`), shown on the faces.
- **Daybreak:** the five painted rays are gone; the muzzle glows (`emberFx` in cutout.js).
- **Progress:** the player's thoughts and the council's answers in `docs/council/round19/` (start with `feedback.md`).

## Round 20: feet and hands, pixel size, finer tuning

- **Heroes** (`BOOT`, `HAND`, `split` in `art-source/build.py`; `ENDS`, `ankle`, `stride`, `STANCE`, `HOLDX`, `FISTS` in cutout.js): boots and hands are parts of their own, so every arm and leg has three joints (shoulder, elbow, wrist; hip, knee, ankle). A sole on the ground lies flat; in a run it lands on the heel and leaves over the toe. The weapon sits below the shoulder, both fists stay on it at every angle.
- **Pixel size** (`pixNow` in view.js): one number for the whole game, 69 to 345 % of 1.45 units, in Options and in the pause window, kept on each device. A phone starts at 145 %, a PC at 100 %. The weapon demo is drawn like the fight.
- **Tuning** (`TUNES`, `foeLine`, `tune` in combat.js): boss HP, DEF, RES and enemy HP, DEF in steps of 1 %, also in a running fight. A run with changed numbers (`tuned`) is only compared with other changed runs. A hit loses DEF / 1000 of its damage, so halving the DEF changes much less than halving HP (Ninth Bell: 70 % of a hit becomes 85 %).
- **Dodges** are counted once per dash (they were always 0).
- **Progress:** only planned. The whole plan with prices, times and links between the parts: `docs/council/round20/report.md`.

## Round 21: compact arms, weapons held in front, attributes as a table

- **No stretched limbs:** arms and legs keep their length (at most 6 % more, 10 % in a cast). What was too far away came closer instead: feet in the air (`AIR` in moves.js), fists on the weapon, hands of a cast.
- **Weapons** (`STOCK`, `HANDLE` in `art-source/build.py`, `ARMS` in cutout.js): the shoulder stocks are gone (starters) or half as long (great weapons), and the great weapons have their front handle closer. So a weapon begins at the hip, points forward and slightly down, and never shows above the shoulder. `gunOff` is smaller, the shoulders bend less far back.
- **Crouching** is a kneel: one foot flat, one knee on the ground. **Pistol** (prologue): held out in both hands.
- **Attributes:** one plain table. The buttons for the distance are gone; the damage numbers count the larger of Close and Long DMG and say so.

## Round 22: one elbow, a hand on the handle, a shorter introduction

- **Arms** (`WRIST`, `reach`, `tilt` in cutout.js): forearm and hand are one stiff piece, the elbow is the only joint. The weapon is held further back, so its rear lies under and behind the near arm (`HOLDX`, `LIFT`). Nyra's tall weapon is carried lower (`LOWER`).
- **The far hand** (`fingers`, `GLOVE`): the palm lies behind the front handle, four fingers close round it and turn with it.
- **Reloading** no longer lowers the barrel; it keeps pointing at the target.
- **Introduction** (`STEPS` in school.js): 17 steps. Only Skids, all of one fight at once, on one fixed picture (`arena`, `ARENA`), and no fight without something new. Crouching is learned with a low flag instead of a second enemy. The cadet pistol never runs out (`free`). The test player needs 80 s to the boss instead of about 310 s. Flags stand in a shaft of light on a bright disc with an arrow (`drawFlag`).

## Round 23: an arm is one drawing

- **Arms** (`ENDS.arm`, `h.arm`, `bendArm` in cutout.js; `SMOOTH`, `CAP` in `art-source/build.py`): the bent arm of the hero sheet is the whole arm, from the shoulder to the fist, at the scale of the body. The player saw this; before, it was used as a forearm below another arm. It turns at the shoulder and bends only at its drawn elbow, without a seam. Stretched out it is also the arm for skills and ultimates. The other arm piece is no longer drawn, only Ilvara's and Nyra's shoulder plates and Lumi's puffed sleeve are cut from it.
- **Weapons** are held lower, at the belt, where the fist of the drawn arm is. Of the far hand only the fingertips show in front of the handle.
- The numbers `WRIST`, `reach` and `tilt` of round 22 are gone.

## Round 24: one stance

- **Standing** (`STANCE`, `stand` in cutout.js): the pose of an attack is the only one, also while running and without shooting. The barrel is always on the line of the shot. Standing still the hero breathes. The normal stance and its small habits are gone.
- **Fairness:** a stun only forgets the attack it cancels (`stun.js`). Before, a shot already in the air was forgotten too, and an attack of the other height could follow too early (about 1 run in 100).

## Round 25: the brawl, watching, and a room that stays

- **Brawl** (`BRAWL`, `LEVELS.ring` in duel.js): up to 6 players, each a side of their own, three heroes each, arena 3,600 wide, 150 s, walls of light from second 85. The last one with a hero standing wins; when time is up, more heroes standing, then more health. The start places are drawn by lot. Bots showed that the two players at the edges won nearly always, because the others are shot from both sides. Giving health back for beating a hero did not help. Now several rivals hitting you within 2.5 s together do as much damage as one (`crowd` 1), and all damage is higher the more players there are (`dmg` 12% each): the edges win about 37% instead of 33%.
- **Room** (`server/rooms.js`, `room.js`): it lives on between the rounds. Everyone sets up the team (heroes, order, weapons), can switch between playing and watching, and presses Ready; the round starts when all players are ready. 12 people per room, so at least 6 can watch a brawl. Computers can be added to a brawl. Who comes during a round plays in the next one and may watch this one. A lost line keeps the seat for two minutes, also in the room.
- **Watching** (`watching`, `look`, `match.me` is the shown view, `match.you` the played one, -1 for watchers): the picture belongs to one player, with their health, skills and ammo. Names at the bottom (or arrow keys, 1 to 6) switch. Works in all three modes. Who is out of a brawl watches automatically.
- **Server:** the ground belongs to the match (`m.world`), because rooms with different arenas run side by side. Six players cost about 4% of one core and 63 KB/s for each phone.

## Round 26: the first proposal, on its own branch
The council's plan (`docs/council/round20/report.md`) with the player's changes, playable on the branch `proposal` at its own address. `main` is untouched. The contract between the files is in [docs/proposal.md](docs/proposal.md).
- **Harbour**: the start page. Expedition, Challenge, Heroes, Shop, Academy (it was Story until round 34), Versus, Practice. Practice and Versus use a second set of equipment in which everything is open, so nobody loses or wins a match by progress.
- **Heroes come from the game**, always damage, support, support. Oren and Tali join in the introduction, which now has three parts with a story stage between them. Ilvara, Nyra and Lumi come with XP. Each brings the own legendary weapon.
- **Focus**: one attribute per hero, up to six steps, something new at steps 3 and 6. Rhea Crit Rate, Ilvara Crit DMG, Oren DEF Pen, Tali HP, Nyra DEF, Lumi Crit DMG. Own weapon, mythic weapon, enhancements and cores all lead there.
- **Shop**: weapons 250, mythic 1,000, cores 150, enhancements 150, 300, 500 coins. Nothing costs money, nothing is drawn by chance.
- **Expedition**: 6 chapters, 110 stages, 48 cards in ten families with steps at 3, 5 and 7. Measured by a robot in [docs/cards-balance.md](docs/cards-balance.md).
- **Challenge**: four scenes on one clock, 26 difficulties chosen freely, their points set the coins. Measured in [docs/challenge-balance.md](docs/challenge-balance.md).
- **Menus**: no coloured borders; what is chosen is brighter. 80 own icons as vector art (`art-source/ui`, `build.py`).
- **Bells** are gone as a theme. The boss The Ninth Bell stays. The painted background of the third place still shows one.
- **Brawl**: the name stands over every head in letters twice as large, and a ring in the player's colour lies under the feet.

## Round 27: maps instead of boxes, pages that move, a journey of two scenes

- **Freeze found and fixed**: the penalty for longer stuns asked for a picture before the first one; the game stopped drawing for good. Now one bad picture never stops the loop, and the page reports the error to our own server (`oops-<port>.log`). `checks/monkey.py` plays at random and fails on any error.
- **Buttons always there**: a finger brings them back, the screen no longer needs a second small canvas for them, Options has Controls (Automatic, Touch buttons, Keys). Why they were missing once is not proven.
- **Retry the same stage** after a loss, with all cards. Going back on purpose is on the map and asks twice.
- **An expedition stage has two scenes** with a run between them; the clock stands still on the way (`S.used`, `S.walked`, `rushTime()`). When time is up nothing counts any more. 805 of 920 simulated fights won, as before (docs/cards-balance.md).
- **Painted maps** (`img/map-*.webp`, places and paths in `art-source/maps/spots.json`, written into `maps.js` by `to_game.py`): the harbour with a place for each mode, one map per chapter with its own way, a hall for the challenge. Small living figures stand on them (`motion.js`: `mapView`).
- **Challenge**: round signs are penalties, diamonds are pacts; a tap explains a sign in the line below, where it is made stronger or taken off.
- **Movement** (`motion.js`): pages rise in and fade out, cards are dealt and fly to the pile, numbers count up, stars pop, a curtain with the name opens a fight. Off with "reduced motion".
- **Help** (`helps.js`): a round ? on every page of a mode, full sentences in simple English with the numbers of the game, never advice. New things say what they are and where they are.
- **Stars** are explained on the story page and ticked after a stage (`P.story[id].won`). **The introduction** opens with a view of the quay and the name of Rhea.

## Round 28: bases, a collection, versus in steps

- **How one hit is counted** (`HITSTEPS` in menu.js): five steps with one worked example. The rule itself is unchanged: same kind adds, different kinds multiply. Both council members advised against a real subtraction (docs/council/round28).
- **Focus** (`focusBox`): a way with six stones, third and sixth large, and where the points come from: weapon, cores, enhancements.
- **Pause**: the settings fill the window, Leave and Resume stand below in the middle. Online it says that the fight goes on.
- **Versus in steps** (`VS`, `versusSteps` in room.js): name (once), game, team and start. A code or a link has its own way. The room shows its three steps too.
- **Bases** (`bases.js`) replaces the relay: three bases, 3 s to take one, the bar fills up to 100.
- **After a fight** (`versus.js`): both teams face each other, winners in their pose, with rivals beaten, falls, bases taken and time on a base. The brawl has a row by rank.
- **What XP opens** (`wayPage` in collection.js): pictures on a line, swiped sideways. A hero stands there with the weapon that comes along.
- **Shop** in three groups: can be bought now, not enough coins, not open yet. What is owned stands in the **armory**.
- **Collection** (`collectionPage`): armory, all 48 cards by family with the effects at 3, 5 and 7 cards, and the enemies one has met (`P.met`), with a story and strong and weak sides in words.
- **Challenge**: only penalties use up the limit of points, pacts need 4, 8 and 12 points; a run never scores above the limit (`hurdleScore`).
- **Enemies in the collection** are met by fighting them; before that only the outline shows.

## Round 29: a slower way, one boss after the other, titles

- **The way of XP is longer** (`RANKS` in progress.js): from 0 (Rhea) to 7,000 (Enhancement 3), about one new thing every 25 minutes by estimate, not measured with people. **Heroes join with Daybreak**; their own weapon is bought in the shop later. Old saves keep everything they had, open shop parts too (`P.kept`).
- **The challenge has its four bosses one after the other** (`chalTier`, `chalOpen`). Each boss that is beaten opens the next one, more signs and one more pact. The points go up to 12, 18, 24 and then without limit. The enemies of the first boss have 60% HP, the second 80%, the last 110% (`CHALEASE`), so that the first can be won with starting weapons.
- **Titles** (`titles.js`): 36 in five levels of prestige. What each one asks for is shown from the start. One is worn and seen by others in the room and on the end page.
- **Collection**: armory, enemies, titles. The cards are in the expedition now.
- **Back goes where one came from** (`PAGES` in trail.js), for the button on the page and for the Back key of phone and browser.
- **Weapons that are not owned can be looked at** on the page of a hero, with a way to the shop.
- **Descriptions are bubbles** (`tipOn`, `tipDot`): mouse over, long press or the small i.
- **Harbour** (`harbour.js`): its own painted people, ship, dragon and archer, no heroes of the game. **Versus** has three paintings (`img/vs-*.webp`).
- **Bases**: a wider map with tunnels, a small map in the corner, faster to take with more people on it, more points in the middle.
- **Twisted heroes in the menus** came from textures that belonged to a graphics context the browser had thrown away. `texOf` in portraits.js makes them again.

## Round 30: reach, pistols, an expedition that keeps up

- **Every weapon has a reach** (`range` in data.js, `spent` and `inReach` in weapons.js; council: `docs/council/round30`). Short: Worldender 9 m, Prism Halo 9.5 m. Medium: Reed 14, Tidepiercer 15, Wraith Lantern 15.5, Cadet pistol 13. Long: Daybreak 24, Facet 26. One sees 34 m at once. Short and medium weapons hit harder or load faster in return. With automatic fire nobody shoots at what is out of reach. A target in reach is preferred.
- **One weapon, one hero** in single player (`armUp`, `giveGun` in progress.js). Everybody else carries the Cadet pistol. Choosing the weapon of somebody else swaps the two. Versus and training are as before. Facet and Reed come sooner (300 and 650 XP, 250 and 200 coins).
- (Replaced in round 34.) **The expedition grows with the cards** (`CURVE` in chapters.js). Health rises fastest in the last third, DEF and enemy damage rise a little too. Measured with the bot: before, chapter 2 got easier towards its end (46 s down to 32 s for a stage); now 38 s, 38 s, 41 s, and without cards the late stages are lost.
- **Footwork instead of Dash**: there has been no dash button for many rounds, so 11 cards and one family did nothing. They now react to running (a stride: 4 m, once per 4 s), jumping, landing and crouching. The internal key is still `dash`.
- **Bases**: 40% wider, overlooks above every base, longer tunnels, a grey field while fallen, 20% HP per second at the start, 5% after 3 s of calm. Heroes have 20% more HP, and several attackers at once count a little less each (`PVP.bases`, `PVP.gang`).
- **Sir Pinchalot lands where the mark is.** 3, 2, 1 is counted in full. The buttons can be moved from the pause. The Challenge page no longer blinks and says where a team grows until the boss is beaten. An iron gargoyle guards the tower.
- **After the first play test**: one team for everything (`save.team`), a chapter no longer keeps its own copy, so a change on any page reaches the next fight. The team page of Versus (`openTeam` in room.js) is used in all modes: tap a place, then a hero. After a loss the button says which stage is retried; any stage that was won can be tapped to go back to it (`backTo`). `checks/team.py`.
- (Replaced in round 34.) **Threat: the expedition answers to the time left** (`THREAT`, `moreFoes` in chapters.js, `P.threat`). The first play test won every stage of chapters 1 and 2 with 30 to 40 s left, a brother lost at stage 9, so one fixed curve cannot fit both. More than 15 s left: +1, more than 25: +2, every loss: -1, a new chapter: half. Each level: 1 more enemy (at most 5 at once), +20 DEF, 3% harder hits, 10% more coins; bosses +7% HP. The level is shown on the map and the card page. Two bots (strong and weak) both end up at 40 to 55 s a stage. `checks/threat.py`.

## Round 33: Sia, crown points, a partner, outfits

- **Ilvara is called Sia now** (the id in code and saves stays `ilvara`). New painting, film, part sheet, drawn movement, victory, icon. Ink outlines, flat colours, hard shadows; the other heroes keep their old style until they are redrawn. The app icon is her broken crown.
- **Crown Points** (`crown.js`, `N.points`): the skill button throws one of five points of her crown; it stays in the enemy or in the ground and grows hotter for 5 s. With none left, or when the button is held for .28 s (`input.recall`), all fly back through everything. Each point on her crown lowers the damage she takes, each one that comes back raises her DMG. Final Decree: a giant point falls, and what is left of her crown rains down with it, fully hot. State `g.spikes`; online it travels in the snapshot (`takePoints` in duel.js).
- **Cards for one hero, cards of a partner** (`BONDS` in cards.js): Crown (6 cards, steps 2/4, only with Sia in the team), Tugboat (7 cards, steps 2/4/6, only with Mara). `stepsOf(k)` gives the steps of a family, never write 3/5/7 again.
- **The partner** (`pal.js`, `P.pal` for the next chapter, `P.run.pal` for the running one): Mara, harbour pilot. One card of every offer is hers. With 4 there is a third skill button (key R, `input.pal`, `CTL.pal`).
- **Chances** (`CHANCE`, `lucky`): every chance is written on the card, the card Lucky Point raises them all, and after 1.5 times the usual wait it comes for sure.
- **Outfits** (`skins.js`, `P.skins`, `P.worn`): bought with coins, only for the eye. Own painting and film, the small figure is dyed at run time (`dressUp`). `lookId(id)` names the pictures. Online the others see the normal outfit.
- Measured with the bot (6-19, Sia's ten teams, seconds): Ammo 33, Tugboat 33, Haunt and Wound 36, Burst 37, Crown 36 to 38. Before this round the same teams: Ammo 34.5, Burst 37, Healing 40.

## Round 34: one difficulty, wrecks, weapon classes, the Academy, light

- **One difficulty for everybody.** `LIFE` in chapters.js holds the health of all 110 stages. Nobody guessed them: `checks/tuneexp.py solve` lets a robot that plans its swaps (`proBot` in stagebot.js, tuned by `tunebot.py`) play each stage with the heroes, gear and cards a player has at that point, until it wins as often at the first try as `GOAL` says. Measured afterwards, first try: bosses 88, 80, 63, 52, 27 and 6%. Before, it won everything with 30 to 40 s left, like the player. Solve again after every change of heroes, weapons or cards.
- **Threat** (`THREAT`) is a free choice of 1 to 10 for finished chapters and stays fixed for the run.
- **Academy** (academy.js, `storyPage`): twelve rooms of one minute with lent gear. Each has one rule that makes one skill the whole fight; `deal` is the last factor of every hit, `g.lit` the star under the clock. The third star (40 s) needs the rule: `checks/academy.py` compares a robot that follows it with one that plays as always. A finished chapter opens shop things before their XP through `P.kept` (`openEarly`). The old story stages are the tab "Long stages".
- **Weapon classes** (`CLASSES`, `trained` in data.js): every hero deals 8% more DMG with two classes. New: Cinderjaw (Scatter, close, strong against groups) and Gale (Rapid, spins up). Daybreak, Facet and Reed redrawn. Shots and hits of the five in arms2.js. `checks/guns.py` compares the damage weapons.
- **Wrecks** (wreck.js): enemies break into pieces that stay for a while. **Splits** (splits.js): each Challenge scene is compared with the best try.
- **Light** (`DAYS` in chapters.js): the day goes on from stage to stage, over the background only, so the fighters stay readable.
- **Hero proposals**: docs/round34/heroes.md and art-source/heroes34. Not in the game; waiting for the player.

## Round 35: four heroes built, the Academy teaches, nothing says who suits what

- **Lumi, Casimir, Aurel, Oren** are built (heroes-pane.js, heroes-dream.js, heroes-debt.js, heroes-beat.js; rules in `checks/heroes.py`). Named effects stand in square brackets and are explained on the hero page (`termLines`): [Theft], [Encore], [Coin], [Debt], [Beat], [Pane]. New weapons for supports: Loom (sews a seam that collects damage) and Smoulder (incense clouds). Texts for the other four: docs/round35/heroes.json.
- **Discovery.** No page says which weapon suits whom. When a win used a hidden pair, the end page and the hero page show it (`heroes-found.js`, `findPairs`). Damage heroes still have a small bonus with a weapon class, supports have none.
- **Luck.** Chances thrown hit after hit come at the latest with the try 1/p (`LUCKY`), single events such as Lumi's coin are true chance.
- **Academy** (academy.js, goals.js): six chapters, 19 rooms. "goal": a chain of actions, first with words and a pulsing button, then with signs, then alone. "pick": one of three weapons, or a core set for each hero, and only the right one is enough. `checks/academy.py goals` lets a pupil press what pulses; `checks/academy.py <fights>` plays every choice, also all 24 ways to give out four sets.
- **Demo films** of every skill and ultimate against the training figure: `art-source/demos/record.py`, shown on the hero page.
- The sound at the end of a stage had been cut to 0.7 s; it now plays for 3 s and the music waits.

## Round 36: all nine heroes drawn anew, cores for the team, a map of all ways, play without internet

- **Rhea, Tali, Nyra** have new paintings, films, small figures and new rules; **Vesna** is new (9,800 XP). Pins that shoot when the ray fires (heroes-chart.js), a moon that hangs over the team and grows with its marks (heroes-moon.js), a bowl that keeps healing nobody needs and pours it out as a flood (heroes-river.js), two falcons that hold and dive (heroes-falcon.js). Rules in `checks/heroes36.py`.
- **Six core sets for the team** (heroes-cores.js): Carousel, Duet, Hourglass, Heirloom, Loaded Dice, Yoke. The two pieces are a plain number, the four pieces a mechanic that needs the others. All 18 sets have new painted signs.
- **Aim from far**: `levelY` in weapons.js. The automatic aim looked at the middle of the enemy, which stands higher than the hand, so from 16 m the shot rose and hit the side platforms. It now stays level when the enemy can be hit on the level, also through a pane of Oren.
- **The ways through the game** are written down in `docs/navigation.md` and checked by `checks/ways.py`. New: one sheet that explains any hero, weapon, core set, card family, enemy, the deck or the penalties on top of any page (closer.js); a tab Talents on the hero page; Cards and Marks in the collection; coloured words can be tapped.
- **Play without internet** (offline.js, sw.js): Options stores the whole game; with a line it always fetches the newest version, without one it plays from the device. Versus with others is closed then. `checks/offline.py`.
- **Dead rules found while reading everything**: an enhancement of Casimir and one of Aurel still spoke of the dash that no longer exists; both are new. Rhea's third milestone no longer names weapon classes.

## Round 37: Afterburst, painted frames, a tour of the harbour, lessons in plain words

- **Name and address**: the game is called Afterburst and lives at https://afterburst.cloud. Inside the code the old name stays where a change would cost progress (`localStorage.splotl`, headers, cache names). An old address offers to move: the progress travels behind the # of the link (tour.js, `moveBox`, `arriveBox`), which browsers never send to a server.
- **Frames**: every button, panel, card and sign has a painted brass frame (`art-source/ui37`, cut into `prototype/img/ui-*.png`, used by `border-image` in the block "Frames" of style.css). Red: the way on. Green: buying. Bright blue: chosen. Grey: not possible. The places of the harbour have a painted sign each (`sign-*.webp`). Plates and buttons over the fight are drawn to match (`plate`, `disc` in hud.js).
- **Tour** (tour.js): the first time in the harbour the picture opens from the ship, and Mara shows every place with one or two sentences and its numbers. Again from the question mark. During the opening nothing new is announced any more. `checks/tour.py`.
- **Academy**: every lesson has a name that says what it is about, a goal, numbered steps and its numbers (`LESSON` in academy.js). "Swap" is called "switch" everywhere. In the lessons about cores the sets show the numbers that count there. New chapter **Stats**: reach a milestone, build the strongest average hit, use a talent (`pick:'build'`, `buildBox`).
- **Whole figures** on the unlock page, the title and the Practice page.
- **End of a stage**: a new ending of 5 s that fades for 2 s; the words come 1.4 s later (`WINLONG`). A tap still brings them at once.
- **Crash found**: the news page after a chapter drew a weapon into a picture that grew with every frame, until the graphics memory was gone and the browser gave up. Pictures now have a limit (`fitW`, `fitH`), and `checks/still.py` opens every page and looks for pictures that grow. The dark copies of the drawings are made only when a place needs them, which saves memory from the start.
- **Rhea** in the fight has the toned arms and legs of her victory animation.
- **Accounts** are on (docs/accounts.md): progress on the server and records of the Challenge, without a Google login so far.

## Round 38: a film on the first page, toned limbs for all

- **First page** (opener.js): behind the name of the game runs a film of about 10 s without sound, 1280×548, about 3 MB, H.264 (it plays everywhere and the phone decodes it in hardware). It is shown at every start: Play leads to the harbour, for a new player into the introduction. A link into a room, or progress from the old address, skips it. With "save data" or "less motion" there is only the first picture. When the page is left the film is thrown away.
- **The first five films** (`art-source/title38`, replaced in round 39): Storm, Giant, Harbour, Run, Ink. Each has 8 shots: a still made from the paintings of the heroes and bosses (gpt-image), 4 s of motion from each still (Seedance 1.5 Pro), cut by `cut.py`. The row of numbers on the page is only there until one is chosen.
- **Server**: sends parts of a file (`Range`). Safari asks for it before it plays a film.
- **Limbs**: the four limb parts of the other eight heroes are redrawn a little leaner, each with their own build (`art-source/toned38`).
- **Signs of the harbour**: every name sits in the middle of its painted field (`--y`).

## Round 39: Mara without her picture, always the newest version, one fight against the Monolith

- **Tour**: Mara is a cut-out figure (`art-source/mara39`, `mara-stand.webp`) in front of the paper; `maraFits` gives her the height at which her hand is above the edge, and starts the words beside her. The sign that is explained stays clear of the paper.
- **Films** (`art-source/title39`): four new ones, Sea, Sunset, Storm and Ink. In each the heroes strike the Monolith one after another in fast cuts. One request makes a whole film of 15 s: pictures of the Monolith and seven heroes, one still for style and place, and a numbered list of shots (Seedance 2.0 fast, reference to video, $3.66 each; Kling O3 mixed the heroes up). `cut.py` leaves out weak parts, plays slow shots faster and avoids hard flashes.
- **Newest version** (end of offline.js): a phone keeps an app open for days, so an old version could stay on the screen. The game now compares the version when it is looked at again and loads itself anew on the first page or in the harbour, never in a fight. `checks/fresh.py`.

## Next, depending on your feedback

See `ROADMAP.md`.

## Files

- `prototype/`: the game. `data.js` holds all numbers and texts, `marks.js` marks and Bursts, `skills.js` skills and swapping, `game.js` the update step, `weapons.js` and `shots.js` firing and its effects, `starterfx.js` effects of the starters, `boss-*.js` one file per boss, `view.js` and `hud.js` drawing, `menu.js` pages and the balance bot, `cutout.js` heroes and weapons, `moves.js` weight, turning, hits and falls, `portraits.js` the living heroes of the menus, `sound.js`, `looks.js`, `art.js` helpers.
- `art-source/`: original drawings, `build.py` that prepares them, and the code from before round 9.

## Round 40: one film for the first page

- The first page shows one film, `title/dawn.mp4` (about 29 s, 1280×548, no sound); the numbers to choose a film and the four films of round 39 are gone (they are in the git history).
- Story: Tali runs over the sea and strikes with a wave, Vesna freezes a fist, Casimir cuts it, the Monolith fires its beam, Oren's glass takes the beam in the middle, cracks, holds and throws it back. Sia rises, forms the winged royal sword and drops it; the Monolith cracks, loses its fists and explodes. Sia comes down from the sky and the other four fly in round her.
- How it is made (`art-source/title40`): `stills.py` draws the key moments first (sword, shield, fall, hit, team). `film.py` gives them to the film model as storyboard pictures together with the figures and a timed list of shots, in two halves. `end.py` makes the last shot between a first and a last picture. `cut.py` takes the best parts.
- Models: Seedance 2.6 keeps faces and places best ($0.51 a second), its Flash version is cheaper but freezes on the storyboard pictures ($0.20). Kling 4.5 has the liveliest hits (draft $0.07 a second, full quality $0.25) but drew the whole team wrong. The film uses all three.

## Round 41: sound for the film

- **Sound** is a track inside `title/dawn.mp4`, so picture and sound cannot drift apart. Browsers allow no sound before the first tap: the film starts silent, the loudspeaker button beside the gear plays it from the beginning with sound. The choice is kept (`save.reelsound`); next time the first tap beside the buttons brings the sound back. The loudness follows the music slider.
- The menu music is silent while the first page is open (`trackNow`), and the film fades out when the page is left.
- **Made with** `art-source/title40/sound.py` (music with a plan of five parts in the lengths of the film, single effects) and `mix.py` (moment of every hit, loudness, the music steps back under big hits). Run `mix.py` again after `cut.py`, which writes the film without sound. Sounds bought are in `art-source/title40/sound`.
- Check: `checks/film.py`.

## Round 42: film music in the style of the game

- The first music (choir, orchestra) did not fit the game. The new one is drums, rolls and some electric guitar at 172 beats a minute, the speed of `fight`; the game's own `fight` was given to the music model as the style example (`music2.py`). `fit.py` moves it to the film: the beat drops in when the wings of the sword open (14.5 s), a drum roll leads there, the last hit falls on the whole team.
- `gamecut.py` makes a second version out of the game's tracks `fight` and `rage`; `mix.py <folder> gamecut.wav` puts it under the film.

## Round 43: preview for shared links

- `index.html` has Open Graph tags (title, description, picture), so chats show a preview of https://afterburst.cloud. The picture is `img/share.jpg`, 1200 × 630, made by `art-source/title40/share.py`; it is not part of the offline copy.

## Round 44: retry, the chest, calm Challenge page

- **Retry** stands between Leave and Resume in the pause (`retryNow` in `menu.js`): the same stage from its beginning, same team, cards and choices. Expedition counts it as a retry. A Challenge goes back to scene 1; from scene 2 on the button asks once more. In matches it is hidden.
- **New things come out of a chest** (`chest.js`): it lands, trembles three times, chains and lock break, the lid opens, the thing rises in its own light, after 4 s the words and buttons come. A tap or a key goes to the end; with reduced motion everything is there at once. For weapons, cores, Mythic and enhancements; heroes keep their portrait. Everything is drawn as a function of time. Pictures: `art-source/chest44` (`make.py`, `cut.py`), sounds are the game's own.
- **Challenge page**: the parts exchanged at a press ran the opening animation of the page again; the class `enter` is now taken off first. The golden rings of signs and bosses have their own room.
- Check: `checks/retry.py`.

## Round 45: a new hero comes to town, Oren's glass in the right line

- **New hero** (`paintHero` in `chest.js`): the harbour at dusk, a star falls, a figure of light stands up in its beam, the light bursts, the hero is there (the cut-out of the living portrait) and says the line of the hero page. "A new hero is available in town!". Same rules as the chest: tap to skip, reduced motion shows the end.
- **Film**: in the two side views Oren's glass faced the viewer instead of the beam. `fix44.py` draws the moment again (core, beam, glass and palms on one line), with a picture just before and just after; `film45.py` lets Seedance film between them; `cut.py` uses `rise` and `throw` in the same lengths, so the sound stays as it is.

## Round 46: core frames, cores on the team page, a real Practice

- **Core frames** (`img/coreframe.webp`, made by `art-source/cores46`): one ornate frame per kind of set, ruby and flames for damage, turquoise and leaves for support, plain iron for an empty place. `coreSet(id,size)` draws icon and frame, `coreIc` only the icon. The squeezed icons of the 2 cores came from a class name (`two`) that a page grid also used.
- **Team page**: three tabs, Hero, Weapon, Cores. The Cores tab has the two places (4 cores, 2 cores), what the chosen one does, and the owned sets.
- **Practice** (`practice.js`): the own team with own weapons and cores, never anything locked. The target has no health and does not attack; "Take a hit" (H) lets it shoot once for 26 damage; heroes stay at 1 health. A boss opens as a target together with its Challenge. "Start 60 s" (T) starts a recorded run.
- **Runs**: `P.runs`, at most 100; when full the oldest goes, except the best one against each target. Each keeps date, target, team with weapons, cores and shop levels, damage per 3 s, damage per hero and source, counts. The result is one 1360×640 picture to share. Records: list of runs, and averages by team, hero, weapon and core set. The copy text of the progress leaves the runs out.
- The old practice page with everything open remains for the checks only (`?menu`) and as the way back from Versus in the free realm.
- `checks/practice.py`.
- Academy, "Two Skills in a Row": the arrow points at the nearest place that is far enough from every Pin (`pinFree`). Before, from the second time on, it could point too close to an old Pin.

## Round 47: the turret, pictures of a chapter and a Challenge

- **Practice**: only the training target, no bosses (they belong to Expedition and Challenge). "Take a hit" is gone. A fixed turret (`TURRET`, `img/turret.webp`, `art-source/turret47`) stands on the left, can be switched on and off (H), and fires along the floor every 1.2 s for 14 damage. Six platforms in three distances on both sides: on them its shots pass below. During the 60 seconds it stays as chosen. Runs with the turret (`tu`) are compared only with each other; the best with and without always stays. Boss runs of round 46 stay readable.
- **Pictures** (`runcard.js`): a finished chapter and a won Challenge end on a picture like the one of Practice, then come the rewards. Chapter: all cards in the order they were taken, number per family. Challenge: the difficulties, with their effect if there are at most 6, and the time of every scene. Both: team, gear, share of the damage, counts over all stages or scenes (`tallyOf`, `featOf`; a stage that is lost does not count). The picture of the best result is kept (`P.done[c].feat`, `P.best[boss].feat`) and opens with "Picture".
- `checks/feats.py`, `checks/practice.py`.

## Round 48: two glasses at once, the practice hall

- **Oren**: his pane (`g.pane`) and the Rose Window (`g.wheel`) stand together, in either order, 52 units apart with the window on the side of the enemies. A shot through both has +50% DMG instead of +25% and splits into three. Each ends, breaks and shatters by itself.
- **Practice** has its own hall (`LEVELS.hall`): the target stands on a thin platform in the middle. In Practice only, shots of heroes pass thin platforms (`thin` in weapons.js), so the target can be hit from below. It is a first try of the rule planned for all maps: thin platforms let shots of both sides pass, thick ones stop them.

## Round 49: thin and thick, a hill in Versus, a flat Expedition, versions

- **Two kinds of ground, everywhere the same** (`core.js`, `player.js`, `weapons.js`, `bosses.js`). Thin (1, `drawThin`, a light grating): heroes jump and drop through it, shots of both sides pass. Thick (3, `drawThick`, stone blocks and crates): nobody gets through from any side and it stops every shot and beam. A thick one may have slopes: `[x,y,w,h,3,[left,right]]`, the lengths of the slopes. Heroes walk up slopes and steps of up to 12 units; a foot that meets an edge up to 14 units above it steps up.
- **Aim** (`hidden`): free line, at the target. Something thick between, straight ahead, for both players and against bosses. Not in the Academy, where the wall lesson needs the old aim.
- **Monolith**: its middle platform is thick, so its beam still leaves shade there. Two or three thick ones made it far too hard: heroes hit their heads and shots stopped (the robot won 1 of 29 instead of 24 of 30).
- **Versus map** (`LEVELS.breakwater`): hill in the middle with a stone bridge above, a crate on each side, terraces with a slope at both ends, gratings between. Mirrored cell by cell. **Bases**: the bridge B is a hill that can be walked up; a crate on each side of A and C. The small map stands beside the faces. Computer players jump when a block stops them and walk on when the rival is behind something thick.
- **Expedition**: `CALM` in `rush.js`, at most two small thin platforms, all between 440 and 1320 of 1760; bosses use `CALMBOSS`. Challenge and Boss mode keep their platforms.
  The health of all stages was solved again (`tuneexp.py solve`): 5 to 20% more in the middle, because shots no longer end at platforms. Chapter 1 got only half of what the robot asked for, for new players. Challenge measured the same as before.
- **Stick**: its middle stays within 0.55 of its radius around its own place (`STICKROOM`, `stickAt`).
- **Versions** (`version.js`): add a row to `CHANGES` with every release; `deploy.sh` writes the commit as build. Options shows it on top, with the way to the start screen; the start screen shows the number too.
- **No pixels** in the banner of skills and ultimates (drawn after the pixel copy in `drawHud`) and in the living portraits and entrance films of the hero pages.
- Check: `checks/ground.py`.

## Round 50: four more partners, a locked team

- **Partners** (`PARTNERS` in `pal.js`, rules in `pals.js`, art in `art-source/partners50`): Mara, Anselm (Lighthouse), Odile (Pawnshop), Tobias (Clockwork), Wren (Air Mail). Each has 7 cards with steps 2/4/6 and a third skill button from 4 cards on. All start open.
- **What they do**: Anselm's light lies on the floor and moves. Odile collects Tokens by time and by hits, and sells them. Tobias works with skills and stops the time (`g.halt`). Wren drops a parcel after a switch.
- **Hidden matches**: every partner has one or two cards that fit the way one hero works much better than the others. The game says this nowhere, on purpose, and `checks/pals.py` looks for hero names in the texts. The matches are measured, not guessed: `checks/partners.py` lets the robot fight with and without the cards.
- **Lock**: `P.run.team` and `P.run.pal` are set at the start (`startExpedition`, `runTeam`). Only a finished or reset chapter frees them. Weapons and cores can change between stages. Runs that were open before this version take the team of that moment.
- **Harbour**: the Boss tower draws the Monolith of the game in small. **Tour**: `maraFits` moves the paper down when it is at the top.
- `checks/pals.py`, `checks/partners.py` (by hand), `checks/team.py`, `checks/tour.py` (also 800x360).

## Round 51: cards that decide, a steeper Expedition, a way in without waiting

- **Offers** (`drawCards` in `cards.js`): the first offer of a chapter is three cards of the chosen partner. After that every place belongs to the partner with the chance `OWN` (27%); the cards of the other partners come half as often as common ones (`GUEST`). Cards that do nothing alone wait for a card that makes them work (`ALONE`). `RARE` makes the strongest cards come less often. The numbers come from `checks/cardpower.py`: a regression over 7300 fights with random decks. The game does not say this.
- **Several partners** (`pal.js`): the chosen one has the button and all bonuses, the others fly along smaller (`g.guests`) and give only their first bonus.
- **Complete families**: the last bonus of a family also gives the whole team +30% DMG (`COMPLETE`). Before, well chosen cards won 2 to 4 seconds over cards taken at random, so the choice hardly mattered.
- **Lock**: weapons and cores stay until the chapter ends too (`P.run.gear`). A pistol may still give way to a weapon, an empty place to cores. Mythic and enhancements count from the next stage.
- **New cards** (`DRAWS`): 3 per chapter 1, 5 per other chapter. One is spent for a new offer, or for giving the last card back after a defeat (`swapLast`).
- **Difficulty**: `checks/tuneexp.py` now plays with a partner and real offers, and picks like somebody with a plan. Before, it had no partner cards at all. The goals fall faster inside a chapter and between chapters. `checks/measure.py` compares chosen with random cards.
- **Way in** (`school.js`, `glideCam`): no invisible walls. Where the scene ends, the picture stops and the edge of the screen is the wall. The next part is free 0.12 s after the flag. The rooms of the lessons are as wide as the screen.
- **Harbour** (`motion.js`): boards and frames are drawn in the pixels and the tone of the map (`signBoard`, `townTone`), new things carry a red seal (`newBadge`).
- **Arrival of a hero** (`chest.js`, `HERO_T`): star, beam, figure of light, white, then the entrance film, whose last picture is the painting that breathes.
- **Winning pose**: `WINSIZE` in `triumph.js` makes the heads of both pictures equally large.
- **Recordings** (`server/inbox.js`, `server/send.html`): a private page that takes big files in parts of 4 MB. It is only there when the server has `INBOX` and `INBOX_KEY`. Nothing can be read through it. Check: `checks/inbox.js`.

## Round 52: Mythic weapons, the word at the end, a borrowed computer

- **Mythic weapons** (`mythic.js`, pictures from `art-source/mythic52` in `img/anime-mythic.webp`): each weapon has a second form with its own picture, glow and other colours. `asMyth` turns the hue of everything a weapon draws, so shots, muzzle and hits change together. Rules: +30% on every shot (`MYTHSHOT`), higher stats, and after a number of hits an effect of its own (`MYTH`, `mythHit`, `mythStep`): Sunfall, Collapse, Great Wave, Procession, Full Spectrum, Rose Splinters, River Dragon, Blue Eruption, Thunderstorm, Golden Knot, Lotus. Together 1.5 to 1.9 times the damage of the Legendary (`checks/mythic.py`).
- **In matches** Mythic is a look: `gunFor(id, 2)` has the picture and the colours with the numbers of the Legendary. Others see it, nobody wins by it.
- **Evolution** (`evolve.js`): a page with all numbers before and after, then a film of about four seconds. Reached from the shop, the hero page and the armoury.
- **The end of a stage** (`endword.js`, `startOutro`): gold letters fly in one by one (red after a defeat), the background and everything except the hero go dark, the hero takes the winning pose. Order: letters, voice, guitar, never at the same time. A win takes 4.9 s, a defeat 3.4 s; a tap skips once the voice is over. Check: `checks/ending.py`.
- **Dots** (`newBadge`, `shopFresh`): a flat red dot for something that can be bought and was never seen. It stands on the harbour sign, on the tab and on the goods. Visiting the tab puts it out (`P.shopseen`).
- **Borrowed computer** (`server/farm.js`, `server/work.html`, `checks/simrun.js`, `checks/simbox.js`): test fights run without a page. Whoever opens the private helper page lends the cores of their computer; without one the fights run on two cores of the server. Only there with `FARM_KEY` and `FARM_ADMIN`. Check: `checks/farm.py`.
- **The robot** was set against a recording of a real player. It now keeps the main hero in front and changes support after 1.5 s: 41.5 s for a stage where the player needed 41.
- **Difficulty**: `checks/tune.js` replaces `tuneexp.py`. A half hour of fights now takes about three minutes. Assumed gear: chapter 4 one enhancement, chapter 5 one Mythic weapon and two enhancements, chapter 6 everything. Chapters 1 and 2 are unchanged.

## Round 53: chapters for a strong player

- **What the recording showed**: chapter 4, stage 14 in 37 s with Mythic weapons, enhancements and two complete families. The robot with the same gear and cards needs 35 s, so it plays as well as this player. Only its gear and its cards were too weak in the tuning.
- **Tuning** (`checks/tune.js`): chapter 3 expects one Mythic weapon, chapter 4 one and all enhancements, chapters 5 and 6 everything. The robot now goes for whole families and spends the New cards (`runDeck`, pick 2), and the goals are lower: 62% at the start of chapter 4, 15% at its boss, 5% at the last boss. Enemies hit harder (`HURT`). Chapter 3 then got 10% less, as a step between newcomers and owners of Mythic weapons. Stages 11 to 19 of chapter 4 got 8% more, because the cards of the recording still won almost always. Chapters 1 and 2 are unchanged.
- **Economy**: `PART` is about four times as high, because three chapters paid less than one Mythic weapon. Mythic opens at 2000 XP (was 4750), enhancements at 1700, 3050 and 3900 (were 3350, 6500, 7000).
- **Ending**: the guitar starts with the pose and the word, the voice speaks above it (`underVoice`), and the results wait until it has rung out (`ROCKLEN`).

## Round 54: a new deck, the way to a Mythic weapon, the end of a move

- **New deck** (`newDeck`, `NEWDECKS` in `run.js`): all cards go back; `r.redeal` stays on until there are `i + 1` cards again, so `takeCard` makes the next offer at once. The offers are new each time (new `seed`), the redraws are full again, an offer after a hard stage still has 4 cards. Ten times per chapter. Buttons: on the map and after a defeat.
- **Mythic in the shop** (`mythWare`, `CLOSER.myth`, `evoRows`, `evoStrike`): gain and strike stand on the goods; the picture, the small i and "What changes" open a sheet with everything before and after. Before, they showed the Legendary weapon only.
- **Weapon pictures** (`armFit` in `showcase.js`): every weapon is fitted into its box together with its light. `armPic(..., 2)` is the stand without the dark box.
- **Time is up** (`runOut` in `game.js`): the fight goes on without input and without damage until the results, so the hero lands and throws end. Not in the robot's fights (`sim`).

## Round 55: one clean start, own keys, settings in sections

- **Start**: the recording showed the old training page with the keys until all scripts were there, then the start page twice, first without icons. Now a cover (`#load`, in `index.html`, needs no other file) lies over everything. Its bar counts scripts (30%), pictures (45%) and the rest (25%: frames, signs, harbour, font, first picture of the film). `LOAD.done` takes it away when the page below is painted; only then the film starts. A file that does not come, or 25 s without progress, shows a button to load again. `LOAD.all` is the number of scripts, `checks/loads.py` compares it.
- **Keys** (`keys.js`): one table of actions with up to three keys each, kept by the place on the keyboard (`e.code`) in `save.keys`, only on this device. One key does one thing: a new owner takes it from the old one, and the page says so. Mouse buttons 2 to 5 can be used too, so every mouse button counts for itself now. Escape always pauses, the left click always fires. Signs in the fight and the texts of lessons ask `keyTag` and `keyFor`. The hidden T for the look is gone, it also hit T for the 60 s in Practice.
- **Settings** (`SETTINGS` in `menu.js`): seven sections at the side, above on upright phones. Keyboard only where there is a mouse or keyboard.
