# Round 30: a serious monster for the Challenge

You work in your own checkout. Commit on your branch, do not push, do not deploy, start no other agents. Read `docs/round29/art.md`, `art-source/round29/prompts.md`, `art-source/round29/pack.py`, `prototype/harbour.js`.

The player loves the new harbour, with one exception: "I would just like to make a change on the little dragon on the Challenge as it looks too cute and like a pokemon. I would like some more serious monsters."

Replace the small orange dragon in the arena tower of the Challenge with one imposing, serious, menacing creature. Not cute: no big eyes, no round baby shapes, no toy colours. It should be an original design that belongs to this world (a seaside city attacked by clockwork machines; the four bosses are an armoured hermit crab, a walking bell tower, a huge deep-sea baron and a stone monolith). Suggestion: a tall armoured war beast or a horned gargoyle of dark iron and stone with cold glowing slits, broad shoulders, chained to the tower, breathing slowly; now and then it spreads its wings or strikes the parapet and embers rise. Choose what reads best at phone size (the figure is about 60 px high on an 844x390 screen): strong dark silhouette against the light sky, two or three values, one accent light. It may be somewhat larger than the dragon and may lean over the rim, but must not hide behind the header or the name plate. No existing game's creature, no reference pictures from other games.

Same technique as round 29: painted cels in the atlas `img/harbour.webp`, 6 to 10 frames, feet anchored so that nothing slides or swims, size and light matching the painted map, still picture for reduced motion. Remove the old dragon frames. Atlas below about 380 KB. Optionally one or two circling dark birds near the tower if it helps the mood.

Edit only: `prototype/harbour.js`, `prototype/img/harbour.webp`, `art-source/round30/`. Check: `node --check`, `checks/loads.py`, pictures at 844x390 and 1920x1080 at three moments, put in `art-source/round30/contact.webp`. Look at the result critically at real phone size before you finish. Report: commit, sizes, link to the contact sheet.
