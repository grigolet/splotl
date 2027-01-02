# The ways through the game

This is the map of all pages, how one gets from one to the other, and the rules that keep it tidy. The check `checks/ways.py` opens every page, taps everything that can be explained and goes back again, so a new page that breaks a rule is found.

Every start begins with the first page (film, Play, Settings); Play leads to the harbour.

## The map

```
Harbour (home)
├── Expedition ──── map of a chapter ─── cards ─── fight ─── page after the fight
│     ├── All cards / Your cards            ├── team page ── hero page
│     └── Partner                           └── any family ─ sheet
├── Challenge ───── bosses, penalties, pacts ─ earlier tries ─ fight ─ result
├── Academy ─────── 8 chapters of lessons, long stages ─ fight ─ result
├── Heroes ──────── hero page: Hero │ Talents │ Weapon │ Cores │ Stats
│                   (every hero has the same five; the faces on top change the hero)
├── Shop ────────── Weapons │ Cores │ Enhancements │ Outfits
├── Versus ──────── name ─ game ─ team ─ room ─ fight ─ result
├── Practice ────── any hero, weapon, stage or boss ─ marks and Bursts
└── on top: Way of XP │ Collection │ Settings (sections: General, Controls, Keyboard, Sound, Picture, Account, Progress)
                     └── Armoury │ Cards │ Enemies │ Titles │ Marks
```

The **team page** (who fights, with which weapon) opens from every page before a run: Expedition, cards, Challenge, long stages, hero page, Versus.

## Sheets: look closer without leaving

A sheet lies on top of the page and explains one thing. Closing it leads back to exactly the same place. There is one sheet for each kind of thing (`CLOSER` in `prototype/closer.js`):

| Kind | What it says | Where a tap opens it |
|---|---|---|
| `hero` | skill and ultimate with films, talents, milestones, story, what the hero wears | i on the team page and in the shop, faces in a room and after a fight, way of XP, "Found out" |
| `gun` | numbers, shots, charged shot, passive, attributes, price | i on the team page and in the shop, armoury, way of XP, unlock page, chips inside a hero sheet |
| `core` | both bonuses, who wears it | chips inside a hero sheet, unlock page, pause of an Academy room |
| `fam` | bonuses of a card family and all its cards | name of the family on every card, chips in the deck |
| `deck` | all cards of the run | pause in the Expedition |
| `hurdles` | penalties and pacts of the run | pause in the Challenge |
| `foe` | tale, strong, weak, DEF and RES | names of the enemies on the Expedition map, i beside a Challenge boss |

Coloured words (`[ATK]`, `[Burst]`, `[Moon]` ...) are explained in a bubble when they are tapped, everywhere outside of buttons.

## Rules

1. **Two taps.** From every page that shows a hero, a weapon, a core set, a card family or an enemy, its full description is at most two taps away.
2. **A picture tells about itself.** If the tap on a picture has no other meaning, it opens the sheet (`seen(element, kind, id)`). If the tap already does something (puts a hero in the team, buys), a round **i** stands beside it (`seeDot(kind, id)`).
3. **One text, one place.** Sheets, hero page and shop take their lines from the same functions (`heroLines`, `talentLines`, `gunLines`, `twoText`). Never write a description a second time.
4. **Every page has one way back**, at the same place, and its button is in the list `WAYBACK` (`trail.js`). The Back key of the phone does the same: first it closes what lies on top (help, sheet, earlier tries), then the page, in a fight it opens the pause.
5. **Every page tells the trail that it is open** (`here(name, how to open it again)`), so going back never depends on where one came from.
6. **Nothing hides.** What belongs to a hero has a tab of its own on the hero page. The harbour shows on the sign of the Heroes what is inside.
7. **No advice.** Texts say what something does, with numbers. Which weapon suits whom is not said; it appears under "Found out" after a win with both.

## Adding a page

Give it a `section` (`SCREENS`), call `here(...)`, use `headOf(...)` for the header (arrow, sign, title, help), and add a line to `PAGES` in `checks/ways.py`.

## The tour

The first visit to the harbour starts the tour (`prototype/tour.js`): one place after the other, Next, Back, Skip or Escape. `P.tour` remembers that it was seen. The question mark of the harbour starts it again.
