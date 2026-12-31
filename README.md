<img src="assets/icon.svg" width="64" height="64" alt="">

# Afterburst

Created in [T3 Code](https://t3.codes).

Prototype of a 2D boss-fight shooter for phones (landscape) and PC: three heroes, swap between them, leave marks on the boss, set them off.
Plain JavaScript and Canvas 2D, no build step.

![Start page](docs/menu-pixel.png)

**Play it:** `cd prototype && python3 -m http.server 8000`, then open http://localhost:8000

| Where | What |
|---|---|
| `prototype/` | the game. `data.js` has every number, each boss is one `boss-*.js` file |
| `server/` | serves the game and runs the online fights: `cd server && npm ci && node server.js`, then http://localhost:8940 |
| `checks/run.sh` | all automatic checks (python with playwright) |
| `art-source/` | original drawings (made with an image model) and `build.py`, which turns them into game images |
| `DESIGN.md`, `ROADMAP.md` | what was tried and decided, and what comes next |

All rights reserved for now: no licence has been chosen yet.
