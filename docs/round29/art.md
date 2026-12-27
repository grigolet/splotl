# Brief: a living harbour and pictures for the versus page

Read `art-source/maps/README.md`, `prompts.md`, `spots.json`, and in the game `prototype/motion.js` (painted maps) and `home()` in `prototype/pages.js`. Paint with your own image generation (no paid service, no key). Never use or copy pictures, names or characters of other games. All people are grown-ups in everyday or adventure clothes, nothing sexual, nothing bloody.

## 1. The harbour
The player likes the harbour but not the game heroes pasted on it. They want dedicated little drawings, made for this map, painted in ITS style (same line, same light, same perspective, seen slightly from above), and moving:
- **Expedition**: a flying ship that floats in the air above the quay: remove the ship from the base picture, make it its own layer that hovers slowly up and down, with sails, flags or propellers that move, small clouds or drops of water below.
- **Shop**: a small lively market or boutique: a merchant and two or three customers, goods, a swinging awning or lantern.
- **Versus**: tiny fighters, hardly recognisable as persons, two teams in two colours, jumping, shooting, falling in the arena, a small crowd at the rail.
- **Training**: a small archer who draws and shoots arrows that stick in the target.
- **Challenge**: on top of the tower a dedicated creature (big silhouette, wings or horns, moving, smoke or fire), NOT a boss of the game.
- **Heroes**: tiny people in front of the house (somebody trains with a staff, somebody sits and reads); **Story**: on the bridge a storyteller with a few listeners or passers-by.
- Life in between: gulls, a rowing boat, laundry, whatever fits, but calm: 2 to 4 moving things at each place at most.
How: a new base picture without these things (`map-harbour.webp`, 1600x800, the places must stay where `spots.json` has them, the plates with names lie there) and sprite sheets with clean transparency (WebP, all together under 900 KB). Real frame animation, 4 to 8 frames per action, no sliding cut-outs; frames of one figure must keep size, place and colours. Code in a NEW file `prototype/harbour.js` with one function `harbourFigs()` that returns figures for `mapView` ([[u,v,size,fn(t),free], ...]; extend mapView in motion.js if you need layers), and use it in `home()` in place of the old `figs`. With "reduced motion" everything stands still. The plates must not cover the scenes: propose places in spots.json if needed. Costs per picture on a phone at most 3 ms.
Not in the harbour: game heroes, game bosses.

## 2. The three pictures of the versus page
`img/vs-1v1.webp`, `img/vs-brawl.webp`, `img/vs-3v3.webp`, about 720x900 each (upright), safe when cropped to 16:9 around the middle, under 130 KB each. Static key art with the pixel finish of the cards (see `art-source/` for how the card paintings were finished), clearly more detailed than the game figures, full of movement, a clear picture idea each:
- **Duel**: two heroes crash into each other, face to face, light of both weapons meets in the middle.
- **Brawl**: five or six heroes in one swirl, everybody against everybody.
- **Bases**: a team of three storms a platform with a flag while rivals defend it, heights and tunnels visible.
The game heroes may and should be recognisable here: our own paintings `prototype/img/full-*.webp` are your reference (Rhea, Oren, Tali, Ilvara, Nyra, Lumi) with their weapons (`anime-arsenal*.webp`).

## Rules
Work only in `art-source/round29/`, `prototype/img/`, `prototype/harbour.js`, `prototype/motion.js` (map part), `art-source/maps/`, `prototype/index.html` + `prototype/sw.js` or whatever lists the files (one line), and `home()`'s `figs` in pages.js. No duplicate top-level names (`checks/loads.py`); `node --check`. Keep the prompts in `art-source/round29/prompts.md`. Look at the result in the browser at 844x390 and 1920x1080 yourself (python playwright: `~/.local/share/splotl-tools/env.sh`, see `checks/pages.py`; `art-source` fits `PORT`), several moments of the animation, and improve what looks pasted on, swims or flickers. The machine has 2 cores. Commit on your branch (no push, no deploy). Final answer: what was made, file sizes, contact sheet path, open points.
