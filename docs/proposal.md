# Splotl, the proposal branch

The plan of round 20 (`docs/council/round20/report.md`) with the player's changes of round 26. Lives on the branch `proposal`; `main` stays as it was.

## What the player changed
- **Clear names.** Challenge (was: Bell Trial), Expedition (was: Long Watch), Story, Versus with Duel, Brawl and Relay, Training, Shop. Coins and XP. Stage, hard stage, boss, chapter. Weapons are Legendary or Mythic. No more bells as a theme: only the boss The Ninth Bell stays a bell.
- **The game gives the heroes**, always damage, support, support: Rhea, Oren, Tali, then Ilvara, Nyra, Lumi. Each comes with their own legendary weapon.
- **Focus.** Every hero grows with one attribute (`FOCUS` in data.js), in up to six steps; at 3 and 6 steps something new comes with it. Their own weapon is made of that attribute, the mythic one has more of it, cores and enhancements add to it.
- **Enhancements** are the former talents: three per hero, bought one after the other in the shop. Each also adds to the focus attribute.
- Menus: no coloured borders, own icons wherever possible.
- Brawl: names over the heads that can be read.

## How a run changes the rules
`newGame(sel)` takes `sel.mods`, a list of functions `(g)=>...`. Inside, `change(name,(value,...more)=>value)` changes a number and `when(event,fn)` listens (core.js). Never between players.

| change | value | more |
|---|---|---|
| hurt | damage taken, factor | |
| foehp | enemy health, factor | enemy id |
| foe | {def,rpen,rcr,rcd} of an enemy | |
| heal | HP of one healing | |
| cd / cdrate | seconds of a skill / speed of recharging | hero |
| energy | energy from hits and time | hero |
| load / mag / noammo | seconds to reload / shots / 1: free shots | hero |
| swapcd | seconds between swaps | |
| dashcd / run / fall | seconds / speed factor / fall speed factor | |
| maxhp | health factor, only at the start | |
| stuns / nostun / herostun | does a blow stun (value, damage) / 1: never / seconds | |
| max_wound, max_haunt, max_burst, max_crystal | most marks on one enemy | |
| nomark | 1: this mark cannot be left | kind |
| marktime | seconds a mark lasts | kind |
| burstneed | marks a Burst needs (counts as 4 anyway) | |
| burstdmg | extra [DMG] of Bursts | hero |
| burn | factor of Haunt's burn | |
| crystal | spot factor of the Crystal | |

| when | gets |
|---|---|
| skill, ult, reload | hero |
| swap | who left, who came, forced |
| dash | |
| dodge | damage avoided |
| hurt | hero, damage |
| hit | enemy, shot, critical?, damage (weapon shots only) |
| mark | kind, by (hero id), added, too many (enemy in focus: g.b) |
| burst | enemy, by, n, damage, kit |
| heal | hero, HP, above full health |
| fall | enemy (its marks are still there) |
| step | dt, while the fight runs |

Extra parts of a hit: `g.kits.push(m=>[['dmg',.2],['rof',.1]])` (depends on the hero) and `g.foes2.push((m,o)=>[['dmg',.1]])` (depends on the enemy g.b, o.cry, o.spot, o.burst). Attributes: atk dmg rof cr cd pen close long vul. Damage done by an effect itself: `damage(pow,x,y,'help',null,heroId,{S:kit(hero),as:'run'})`.
Everything counted under 'run' shows as its own line in the results.

## Runs (run.js)
A run is a row of one-screen stages (`rush:1` levels) played one after the other.
- **Expedition**: 6 chapters, 20 stages of 60 s each (chapter 1: 10). Everyone starts each stage alive and full. One card before stage 1 and after each stage. Saved after each stage. `cards.js`, `chapters.js`.
- **Challenge**: 4 scenes, one clock of 3:30, health carries over, half-time healing. `challenge.js`.
