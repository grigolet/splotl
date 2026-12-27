# Round 30: Bases, second pass

You work in your own checkout. Commit on your branch, do not push, do not deploy, start no other agents. Read `DESIGN.md` (rounds 28 and 29), `prototype/bases.js`, `duel.js`, `duelview.js`, `scenery.js`, `player.js`, `checks/bases.py`, `checks/duel.js`.

What the player said after playing the round 29 map (they like it, and the tunnels are what they had in mind):
1. "I would still try to increase the map size. I would add slightly longer platforms and some above the main one that would help to strategically position one before getting hit."
2. "When dying and writing 'back in ...', I think it would help to grey out the screen."
3. "If one comes back to the area of the spawn point it gains some HP per second. Let's say 20% HP/s. If one stops to shoot and doesn't get hit, it gains 5% HP/s."

## Build
- **Map**: about 35 to 45% wider than now (4,640 units). Main and side platforms 20 to 40% longer. At least one more level of platforms ABOVE the middle base and above A and C, reachable by jump and double jump, from which one can look down on the base (a place to prepare an attack, not a place that wins alone: standing there must not take the base). Mirrored left/right. Keep the two tunnels; make them fit the new width. Walking time from the start to the first own base should stay about as now, the extra room goes between the bases.
- **Healing**: inside the own start area 20% of max HP per second. Anywhere else: whoever has neither fired nor been hit (nor cast a skill or an ultimate) for 3 s heals 5% of max HP per second until one of these happens. The green tunnel light stays (12%/s). They do not add up: the largest counts. Rules run on the server and in the offline game alike; clients only show it. Constants in `BASES`. Quiet feedback: small rising plus signs or a soft glow in the colour of health, no new text on screen.
- **Fallen**: the whole field loses its colour (cheap: a grey wash over the finished field works on weak phones; do not use a `filter` on the full canvas every frame), the HUD, the mini map and "Back in N" stay in colour. Colour comes back when the hero returns. Watchers do not get it. Also for the online game.
- **Bots must not dash**: no person can dash in this game (there is no button), but `thinkBases` sets `q.dash=true` in two places. Remove that, and make bots use the new high platforms, go home to heal when below about 30% HP and not close to winning a base, and use the quiet healing sensibly. Ignore any dash input from clients on the server too.
- **Mini map** follows the new size and levels.
- Balance: weapon ranges and HP in Bases will be changed by somebody else in `data.js` and `duel.js` right after you. So do not tune HP or weapons. Keep both sides even: 40 bot matches, left/right within chance; report wins, duration, lead changes, stalls.
- Give me the exact sentences for the rules (`VRULES['3v3']` in room.js) in your report; do not edit `room.js`, `data.js`, `weapons.js`, `pages.js`, `versus.js`, `style.css`.

## Check
`checks/loads.py`, `checks/bases.py` (extend it: healing at home, quiet healing starts after 3 s and stops on a hit or shot, grey while fallen and only then), `checks/online.py`, `checks/brawl.py`, `node checks/duel.js 4 bases`, `node --check` for all scripts. The computer has two cores and others work on it: at most one heavy check at a time, with `nice`. Look at pictures at 844x390 and 1920x1080 yourself. Report: commit, numbers, what is open.
