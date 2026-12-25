# Splotl roadmap

Order matters more than dates. A step is done when it has been played on a phone and the "done when" line is true.
Lanes inside a step can run at the same time, one agent per lane, because each lane owns its own files.

## Where we are (after round 25)

An introduction, chapter 1 with five stages, two chapters of six 60-second stages, six heroes, seven weapons, twelve core sets, five bosses, ten servants and elites, Versus with friends or bots: duel, brawl for up to 6, Bell Relay, all with watchers.

Next: the user decides on progress (`docs/council/round20/report.md`: three questions at the end, then the build order). Meanwhile: balance of bosses and 60-second stages with the numbers the user finds with the sliders; more curated movements from marked screenshots; a bonus skill for the free button; a fixed web address; Versus balance with real people; chapter 2.

## Step 0: make room for several agents (one agent, first)
- Save the project in git, so every agent works on its own copy.
- Split `game.js` into rules, bosses, drawing, buttons and input. Put the fight state in one object instead of a global, and use a seeded random generator. PvP needs both later.
- Turn the check scripts into one command that every agent must pass.

**Done when** the game plays exactly as before and all checks pass.

## Step 1: depth (three lanes)
| Lane | Owns | Work |
|---|---|---|
| A. Damage | `data.js`, `marks.js`, `skills.js` | Attack value and "% of attack" as in MSA, weapon levels, damage log in training, balance table made by the bot |
| B. New bosses | `bosses/`, boss art | The chosen concept: parts, attacks, two phases, weak spot. Health bar per boss |
| C. Motion and effects | `cutout.js`, effects art | Weapon handling, recoil, dash pose, skill effects, impact effects |

## Step 2: stages, the minimal game (three lanes)
| Lane | Owns | Work |
|---|---|---|
| A. Stages | `stages/` | Scrolling stage, waves of enemies, checkpoints. Chapter 1: 5 stages and a boss, difficulty rising by numbers in a table |
| B. Enemies | `mobs/`, enemy art | 4 kinds first: walker, flyer, shield carrier, shooter. Damage and health bars |
| C. Sound | `sound.js`, sound files | Shots, hits and skills per weapon and hero, music per chapter |

**Done when** a new player can go from the menu through chapter 1 without help. This is the minimal game.

## Step 3: progress and more maps
Unlock by playing (no paying, no dailies), sunset map, second chapter, fourth hero.

## Step 4: online
1. Co-op against a boss for two. Same server and messages as PvP, far more forgiving.
2. PvP 1 against 1, then 3 against 3.

### First draft of the server
- **Where:** our own VPS runs the fights: it is always on, has a fixed price and keeps connections open. A hosted service (Railway) can hold accounts and scores if they are ever needed. The game page also has to move to an own address, because the private preview page is not made for live connections.
- **Who decides:** the server. It runs the same rules as the game (they already run without drawing, that is how the bot plays). Phones only send buttons, so nobody can cheat by sending damage.
- **Steps:** rules at 60 steps per second on the server (120 today, to be tested), 20 to 30 pictures of the state per second to each phone.
- **Feel:** the own hero moves at once on the phone and is corrected if the server disagrees. Others are drawn about 100 ms in the past, so they move smoothly.
- **Messages (WebSocket, JSON first, compact later):**

| From | Message | Content |
|---|---|---|
| phone | `join` | version, room code, team, weapons |
| phone | `input` | step number, move, aim, buttons pressed |
| server | `start` | seed, side, map, start time |
| server | `state` | step, last input used, heroes, shots, marks, scores |
| server | `event` | hit, Burst, hero down, ultimate |
| both | `ping` | to measure the delay |

- **Dropping out:** 15 seconds to come back, the hero stands still meanwhile.
- **First test:** two phones, one room, moving and shooting only, with a display of the delay. Only then heroes and skills.
- **PvP needs own numbers:** sleep, slowing and Bursts are made for a boss and would be unfair against people.

## Rules for the agents
- Two agents at a time on this server (2 processor cores), three only if one of them only makes art.
- Each has its own copy of the project and its own files. One main agent joins the work and plays the check fights.
- Art always with the same style text and reference sheets. Money is agreed per step.
