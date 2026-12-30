# Splotl Menu & Navigation Review (Round 36)

Scope: every menu screen, overlay, and `lab.html` in `/home/grigolet/.t3/projects/game-ideas/prototype/`. Verified in Chromium via Playwright at **844×390** (phone landscape, primary) and **1366×768** (desktop). Screenshots saved in `~/.local/share/splotl-tools/scratch/neon36/`.

Legend:
- `[PIC]` — verified visually by inspecting a rendered screenshot.
- `[CODE]` — verified from source code only (no screenshot needed or runtime-only path).

---

## 0. Findings Ranked by Value for a Phone Player

| Rank | ID | Proof | Summary |
|---:|---|---|---|
| 1 | **A1** | `[PIC]` | **Dead/impossible talents sold for 400 coins:** Aurel's `Footwork` ("A dash on the Beat counts as well") and Casimir's `Fine Print` ("A hit he dodges while on credit...") rely on `input.dash`, which was removed in round 30; Chevalier's Bestiary entry also mentions answering a dash (`b7_1.png`, `b7_2.png`, `b3_6.png`). |
| 2 | **B1** | `[PIC]` | **No way to inspect hero or weapon descriptions from Team (`#dedit`)** when coming from Expedition, Challenge, Cards, or Long stages: tapping a weapon equips it immediately with no text, and `Skills and cores` only opens the Hero tab and resets slot selection to slot 1 on Back (`b1_7.png`, `b2_0.png`, `b2_2.png`). |
| 3 | **A2** | `[PIC]` | **Blank art on Results (`#done`) and Unlock (`opened_`) screens:** `liveArms()` and `livePortraits()` only run when `state === 'menu'`, leaving the `Found out` weapon art, `rankBar` next-weapon art, and unlocked Hero/Weapon art invisible after fights (`b5_1.png`, `b5_2.png`, `b5_3.png`). |
| 4 | **B3** | `[PIC]` | **Shop sells weapons (450–600 coins) with only a 2-word label** (e.g. "Plasma ball") and no tap to read range, shots, charged shot, passive, or demo; Enhancements cannot open the hero's Skills/Focus (`b3_0.png`, `b3_2.png`). |
| 5 | **B10** | `[PIC]` | **Hero page hides its own contents on phone (`844×390`):** the 12-weapon grid pushes the weapon showcase, demo, and description below the fold; the Hero tab buries Focus and all 3 Talents (with no heading) below a long story and two videos; `#nums` is hidden on phones (`b1_3.png`, `b1_4.png`, `b7_0.png`). |
| 6 | **A5** | `[CODE]` | **Runtime crash when pausing in Academy `wear` rooms** ("Three Coats", "For Whom?"): `runInfo()` passes an array `g.roomPick` as an index into `q.picks`, crashing `setOf(undefined).name`. |
| 7 | **B4** | `[PIC]` | **Academy rooms show lent heroes, lent weapons, and early-unlock prize weapons that cannot be tapped**, even when lending heroes/weapons the player does not own yet (`b2_6.png`, `d6_6.png`). |
| 8 | **B5** | `[PIC]` | **`Marks and Bursts` (`#guide`) is unreachable from Harbour or any Plan screen** — only reachable by entering Practice (`#menu`); enemy DEF/RES numbers are likewise invisible everywhere in Plan menus (`b1_1.png`, `b4_4.png`, `b4_5.png`). |
| 9 | **B2** | `[PIC]` | **Versus Team (`#dedit`) hides `Skills and cores` completely**, giving zero way to read any of the 8 free heroes or 11 free weapons while building a Versus team (`b4_2.png`). |
| 10 | **A3** | `[PIC]` | **Rhea's Focus Milestone 3 violates the discovery rule:** explicitly states `"A critical charged shot of a Rifle or Rapid weapon applies 1 Burst"` on the Hero page before the player has found it out (`b7_0.png`). |
| 11 | **A4** | `[PIC]` | **Challenge locked-hurdle count double-counts pacts as penalties:** prints `"Beat Sir Pinchalot for 8 more penalties and your first pact"` (actually 4 penalties + 4 pacts), `"Beat The Ninth Bell for 6 more penalties"` (3 + 3), `"Beat Baron Gulp for 7 more penalties"` (3 + 4) (`b2_4.png`, `d6_5.png`). |
| 12 | **A7** | `[PIC]` | **Options shows two misleading controls in Plan mode:** `Boss strength` only affects Practice Boss mode (ignored by Expedition, Challenge, Academy, Versus); `Skill texts` (`Short`/`Exact`) never changes any skill text (only Weapon tab stats & Mark text) (`b4_6.png`). |
| 13 | **B8** | `[PIC]` | **Phone/browser Back (`popstate`) fails or misfires on 5 screens:** does nothing on Practice, Versus Lobby, Versus End, and Unlock (`#training`); exits Challenge instead of closing the Earlier Tries overlay (`b2_5.png`, `b4_4.png`, `b5_4.png`, `b5_5.png`). |
| 14 | **B6** | `[PIC]` | **Cards pick (`#cards`) forces a 3–4 tap detour to check family 3/5/7 bonuses**, opens to a blank `"Your deck is empty"` page on Stage 1, and Collection has no `Cards` tab (`b2_2.png`, `b2_3.png`). |
| 15 | **A9** | `[PIC]` | **Challenge Earlier Tries overlay hides all saved weapon icons on phone** because `#challenge .tm :is(.armpic,.ic)` matches inside `#tries` (`b2_5.png`). |
| 16 | **A6** | `[PIC]` | **Cadet pistol displays Smoulder's incense-pot icon on the Weapon demo canvas** because `PISTOL.id` is `'day'`, not `'pistol'` (`b1_4.png`). |
| 17 | **B7** | `[PIC]` | **Pause (`#paused`) card family chips and penalty/pact icons are not tappable**, so players cannot read what their cards or active hurdles do mid-run (`b7_3.png`). |
| 18 | **A10** | `[PIC]` | **Academy Long stages clips the bottom dock (`teamStrip` + `Start`) halfway off-screen** at `844×390` (`b2_7.png`). |
| 19 | **A8** | `[PIC]` | **Practice (`#menu`) still labels the Long stages tab `Story`** (and keeps an old 12-stage `60 s` Rush mode unrelated to Expedition); `schoolDone` still says `"To chapter 1"` (`b4_4.png`). |
| 20 | **B11** | `[PIC]` | **Enemies, bosses, Way milestones, and Armory items are dead ends:** enemy names in Expedition, boss crests in Challenge, discs in Way, and weapons/heroes in Armory cannot open their full description (`b2_0.png`, `b2_4.png`, `b3_4.png`, `b3_5.png`). |
| 21 | **A11** | `[CODE]` | **Versus Help contradicts actual rules:** says `"Cores, enhancements and cards do not count"`, whereas all 3 hero enhancement abilities are active for everyone in Versus (`combat.js:20`). |
| 22 | **B9** | `[CODE]` | **Long stage `Leave` button kicks player to Harbour** instead of back to Academy -> Long stages; `opened_` for weapons/cores/mythic/enh has no `"Go to shop"` button (`b5_3.png`). |
| 23 | **A12** | `[PIC]` | **Shop says `"You own X of 22"` weapons while Armory says `"X of 11"`**, without explaining that 22 counts Legendary + Mythic (`b3_0.png`, `b3_5.png`). |
| 24 | **A13** | `[CODE]` | **Wound 7-card bonus wording is ambiguous/understated:** says `"Each Wound adds 3% Vulnerable"` when code adds `+3%` on top of base `+2%` (`+5%` per Wound total). |
| 25 | **A14** | `[PIC]` | **Harbour shows XP twice at max rank** (`rankBar` left and `purse` right both show `20,000`) (`b1_1.png`). |
| 26 | **A15** | `[PIC]` | **Academy duration copy says `"one minute"`** even though the 8 lesson rooms have a `1:30` (90 s) clock, and Harbour tooltip omits the 5 Long stages (`b1_2.png`). |
| 27 | **A16** | `[PIC]` | **Help sheets omit key rules:** Harbour help omits Heroes, Shop, Collection; Shop help omits Outfits and the 1-hero-per-weapon rule; Cards help claims tapping faces edits cores directly (`b1_2.png`). |
| 28 | **A17** | `[CODE]` | **Versus Brawl rules omit exact numbers** (`"Later in the fight"` instead of `85 s` / `150 s` limit); Duel rules omit the `120 s` limit. |
| 29 | **A18** | `[CODE]` | **Smoulder's 3rd pot `+20%` damage (`114%` ATK)** is missing from its `Incense` text and `powerPerSecond()`, understating ATK/s (`142.5%` shown vs `152%` actual). |
| 30 | **A19** | `[CODE]` | **Loom's `[Seam]` tag is missing from `TAGS`**, rendering unstyled white with no term definition. |
| 31 | **A20** | `[CODE]` | **`index.html` meta description is outdated:** says `"Six manga heroes"` and `"a story"`. |
| 32 | **A21** | `[PIC]` | **Workshop (`lab.html`) bugs & spoiler leaks:** leaks hero signature weapons/bonuses, displays `range` as `Close and Long DMG: 45000%` and `more.atk` as `1000%`, exposes unused `N.pane.cr: 12%`, double-labels `"Passive: Pressed again"` (`lab1.png`, `lab2.png`). |
| 33 | **A22–A25** | `[PIC]` | **Smaller text/CSS inconsistencies:** `MARKS.*.by` omits hero sources; `RANKTEXT.hero` always says `"with a pistol"`; `FOCUS.oren` phrasing `"x1.18 + 0.012. Now 2 times."`; Catalyst `"6%"` vs `"6 energy"`; US `Armory` vs UK `Harbour`/`Armour`; gendered `"she"` in Outfits; Expedition-less title text `"Finish chapter 1/6"`; portrait `.fate` coloured top border. |

---

## (a) Inventory of Every Screen and Overlay

| Screen / Overlay (DOM ID) | How Opened (function + from where) | What Is On It | Tappable Elements & Destinations |
|---|---|---|---|
| **Opening Road (`#title`)** | `road()` — auto from `home()` while `P.step < 5` | Rhea full painting, title, current step name (`OPENING[P.step].name`) | `Start`/`Continue` (`openingGo()` -> school or long stage); Options gear (`options()`); `Skip intro` (`starter(); menu()` -> Harbour) |
| **Harbour (`#map`)** | `home()` / `goHome()` — default root in Plan; `Harbour` btn from Practice; `goBack()` root | Painted harbour map with 7 animated spots; header with `Splotl`, `?`, XP `rankBar`, `Collection`, `purse`, Options | `?` -> Harbour help (`#helper`); `rankBar` -> `wayPage()`; `Collection` -> `collectionPage()`; `purse` -> `aboutPurse()`; gear -> `options()`; 7 spots -> `expeditionPage()`, `challengePage()`, `storyPage()`, `hero()`, `shopPage()`, `duelPage(true)`, Practice (`menu()`) |
| **Help / Purse Overlay (`#helper`)** | `helpSheet()` / `aboutPurse()` — `?` button on Harbour, Expedition, Cards, All Cards, Challenge, Academy, Shop, Versus; or tapping `purse` | Modal dialog with icon+title+paragraph rows | `Got it` or backdrop click or `Esc` -> `closeHelp()` |
| **Hero Page (`#hero`, 4 tabs)** | `hero()` — Harbour `Heroes`; Team `Skills and cores`; Shop `Equip it`; Armory `Choose a hero`/`Change cores`; Unlock `See the hero`; Practice hero panels | Left poster (live portrait, `Back`, name, title, `Team` btn); right header (8 hero faces, 4 tabs: `Hero`, `Weapon`, `Cores`, `Attributes`, `#nums` on desktop gun tab, `Fight` in free realm); scrollable `#herotext` | `Back` -> `goBack()`; `Team` -> `openTeam('plan')`; 8 faces -> switch `save.view`; 4 tabs -> switch `save.tab`; `#nums` -> toggle Short/Exact; `Fight` (free only) -> `play()`. **Hero tab:** Outfit cloth -> wear or `shopPage('skin')`; Skill/Ult videos -> replay; locked Enh shop icon -> `shopPage('enh')`. **Weapon tab:** `Mythic`/`Focus` (free only); 12 weapon tiles -> equip or peek locked; locked offer `Shop` -> `shopPage('gun')`. **Cores tab:** `4`/`2` buttons on 12 core cards -> equip or `shopPage('core')`. **Attributes tab:** read-only tables. |
| **Team Page (`#dedit`)** | `openTeam(from, solo)` — `teamStrip` (Expedition, Challenge, Long stages), `teamMini` (Cards), `Team` (Hero), `Change team` (Versus step 3, Lobby, Duel End) | Header (`Your team`/`Your hero`, `Skills and cores` if `from==='plan'`, `Done`); left 3 slots (or 1 in 3v3) with animated hero+weapon; right Hero grid (8) + owned Weapon grid | Slot 1–3 -> select active slot; Hero tile -> assign/swap into slot; Weapon tile -> equip immediately; `Skills and cores` -> `hero()` (Hero tab); `Done` -> `goBack()` (`plan`), `show('duelend')` (`duelend`), or `duelPage()` (`duel`) |
| **Expedition (`#expedition`)** | `expeditionPage(c)` — Harbour `Expedition`; Way `Go on an expedition!`; Challenge `growHint`; `goBack()` from Cards/All Cards/Partner | Painted chapter map with 10/20 stage nodes, animated boss & lead hero; header (`Back`, chapter name, `?`, Cards count, `purse`); chapter pennants 1–6; Threat `−`/`+` (when done & no active run); chapter rule; bottom dock (`teamStrip`, `palStrip`, `stageinfo`, `Give up`/`Go back`, `Start`/`Stage N`) | `Back` -> `goBack()`; `?` -> Expedition help; Cards count -> `allCards('expedition')`; `purse` -> `aboutPurse()`; pennants 1–6 -> switch chapter; Threat `−`/`+` -> adjust Threat; stage nodes -> preview stage (or select earlier stage to rewind); `teamStrip` -> `openTeam('plan')`; `palStrip` -> `partnerPage()`; `Give up` -> confirm & clear run; `Go back to stage N` -> confirm, `backTo()`, `cardPage()`; `Start`/`Stage N` -> `cardPage()` or `playStage()` |
| **Partner Page (`#collection`)** | `partnerPage()` — `palStrip` on Expedition | Header (`Back`, `Partner`, `Comes along`/`Take along`); left Mara portrait+bio+active-run note; right Tugboat 2/4/6 ladder + 7 Tugboat cards | `Back` -> `goBack()`; `Comes along`/`Take along` -> toggle `P.pal` (`'mara'`/`''`) |
| **Cards Pick (`#cards`)** | `cardPage(got)` — Expedition `Start`/`Stage N`; automatically after winning an Expedition stage | Header (`Back`, `Stage N` + road bar, boss/skull icon, `?`, deck count `#mycards`, `teamMini`, `#redraw`); prompt + win chips + Threat + `newFoes` + `titleRibbons`; 3 or 4 deal-animated cards | `Back` -> `goBack()` (Expedition); `?` -> Cards help; `#mycards` -> `allCards('cards')`; `teamMini` -> `openTeam('plan')`; `#redraw` -> `redraw()`; `newFoes` -> Bestiary; `titleRibbons` -> wear + Titles; Card -> pick card (triggers `famNews` / `opened_` / `playStage(1)`) |
| **Family Milestone Overlay (`#famnews`)** | `famNews(L, then)` — inside `#cards` after picking a card that hits a family step | Centered toast with family icon, step title, bonus text, `"Active until the chapter ends"` | Tap anywhere on toast (or auto after 3.6 s) -> next milestone or `playStage(1)` |
| **All Cards / Deck (`#collection`)** | `allCards(from)` — Expedition `#allcards`; Cards pick `#mycards` | Header (`Back`, `Cards`, `?`, discovered `X / 61`); left sidebar (`Your cards` if in run, `All cards`, 12 families); right interactive 1–7 step ladder + card grid | `Back` -> `goBack()`; `?` -> Cards help; family tabs -> filter; ladder buttons `1..7` -> preview active rungs |
| **Challenge (`#challenge`)** | `challengePage(id)` — Harbour `Challenge`; Way `Challenge`; Challenge end `Leave` | Trial background; header (`Back`, `Challenge`, `?`, `purse`); left 4 boss crests; right `growHint` (if unbeaten), Penalties sigils, Pacts diamonds, locked hint line, Readout bar; dock (points, clock, coin payout, `Clear`, `Tries`, `teamStrip`, `Start`) | `Back` -> `goBack()`; `?` -> Challenge help; `purse` -> `aboutPurse()`; boss crests -> switch boss (locked ones show tooltip); `growHint` buttons -> `expeditionPage()` / `shopPage('gun')`; sigils -> select for readout; readout `−`/`+`/Add/Take off/mark icons -> toggle hurdle; `Clear` -> reset picks; `Tries` -> `triesPage()`; `teamStrip` -> `openTeam('plan')`; `Start` -> `startChallenge()` |
| **Earlier Tries Overlay (`#tries`)** | `triesPage(id)` — `Tries` button on Challenge | Fullscreen overlay inside `#challenge`: header (`Earlier tries`, `Close`), helper line, up to 7 saved runs (record + last 6) with points, time, team faces+weapons, hurdle icons | `Close` -> remove overlay; any try row -> `useTry(q)` (applies picks + team + weapons) and closes overlay |
| **Academy (`#story`)** | `storyPage(at)` — Harbour `Academy`; Way `Academy`; Academy room end `Leave`/`Next` | Header (`Back`, `Academy`, `?`, `purse`); 7 tabs (6 room chapters + `Long stages`). **Room view:** 3–4 room beads + `Opens early` prize box; room rule + optional choice (`gun`/`core`/`wear`/`deck`/`pact`); right side lent team, best time/pay, 3 stars, `Start`. **Long stages view:** 5 beads, stage info, 3 stars, `teamStrip` + `Start`. | `Back` -> `goBack()`; `?` -> Academy help; `purse` -> `aboutPurse()`; 7 tabs -> switch chapter/long; unlocked beads -> select room/stage; choice buttons (`pick-*`, `wearer-*`, `set-*`) -> select loadout; `teamStrip` (Long stages) -> `openTeam('plan')`; `Start` -> `playRoom()` or `playStory()` |
| **Shop (`#shop`, 4 tabs)** | `shopPage(tab)` — Harbour `Shop`; Hero locked gun/enh/core/skin; Armory unowned item; Challenge `growHint` | Header (`Back`, `Shop`, `?`, `purse`); 4 tabs (`Weapons`, `Cores`, `Enhancements`, `Outfits`) + `You own X of Y`; bought banner (+ `Equip it` for guns); 3 groups (`Ready to buy`, `Need more coins`, `Need more XP`) | `Back` -> `goBack()`; `?` -> Shop help; `purse` -> `aboutPurse()`; 4 tabs -> switch tab; `You own X of Y` -> `collectionPage('armory')`; `Buy` -> purchase; `Equip it` -> `hero()` (Weapon tab); `Wear`/`Worn` (owned outfits) -> toggle skin |
| **Experience Progress (`#way`)** | `wayPage()` — Harbour `rankBar`; Results `rankBar` | Header (`Back`, `Experience progress`, `purse`); `Earn more XP:` row (`Go on an expedition!`, `Challenge`, `Academy`); horizontal scrollable timeline of 23 `RANKS` discs | `Back` -> `goBack()`; `purse` -> `aboutPurse()`; 3 quick-launch buttons -> Expedition / Challenge / Academy; tapping any disc -> 1-line tooltip (`RANKTEXT`) |
| **Collection (`#collection`, 3 tabs)** | `collectionPage(tab)` — Harbour `Collection`; Shop `You own X of Y`; `newFoes` button; `titleRibbons` | Header (`Back`, `Armory`, `Enemies`, `Titles`, `purse`). **Armory:** 3 racks (11 Weapons, 12 Cores, 8 Heroes enh) + right detail pane. **Enemies:** 19-tile grid + live animated enemy card (story, Strong, Weak). **Titles:** 5 prestige bands (36 titles) + right card (preview, condition, progress bar). | `Back` -> `goBack()`; 3 tabs -> switch tab; `purse` -> `aboutPurse()`. **Armory:** select tile; action btn -> `hero()` (Weapon/Core tab) or `shopPage()`. **Enemies:** select enemy tile. **Titles:** select title tile; `Wear it`/`Take it off` -> set `P.worn`. |
| **Unlock Celebration (`#training`)** | `opened_(e, then)` — after `earn()` or `openEarly()` unlocks a hero/weapon/cores/mythic/enh | Hero: full live portrait + role + name + title + job + join weapon text. Other: weapon art or icon + name + `OPENTEXT` | `Continue` -> next unlock or return callback; `See the hero` (hero unlock only) -> `hero()` (Hero tab) |
| **Versus (`#duel`, 4 steps + `#droom`)** | `duelPage(fresh)` — Harbour `Versus`; Practice `Versus`; URL `#CODE` hash | Header (`Back`, `Versus`, `?`, status msg, step breadcrumbs `#vdots`, name btn `#vname`). **Name:** input + Continue. **Mode:** 3 paintings (`Duel`, `Brawl`, `Bases` each with `i`) + `Enter code`. **Code:** 4-letter input + `Join`/`Only watch`. **Team:** mode summary + rules `i`, team box, `With friends`/`Against bots`. **Room (`#droom`):** 3 steps, code, `Share link`, `Watch`/`Play`, `Switch side` (3v3), bots `−`/`+` (Brawl), `Leave`, `Watch the round`, `Ready`, `Change team`, seats. | `Back` -> previous step or `goBack()`; `?` -> Versus help; `#vname` -> Name step; breadcrumbs -> jump back; `i` dots -> rule tooltip; mode cards -> Team step; `Enter code` -> Code step; team box / `Change team` -> `openTeam('duel', solo)`; `With friends` -> create room; `Against bots` -> `playAlone()`; room buttons -> room WebSocket actions / `hangUp()` |
| **Versus End (`#duelend`)** | `duelEnd()` — automatically when a Versus match finishes | Verdict, reason + `titleRibbons`, `Leave`, `Room` (online), `Change team`, `Again`; clash view (1v1/3v3) or podium (Brawl) with animated winners/losers and stats | `Leave` -> `leaveMatch(); duelPage()`; `Room` -> `duelPage()`; `Change team` -> `openTeam('duelend', bases)`; `Again` -> rematch/ready; `titleRibbons` -> wear + Titles |
| **Practice (`#menu`)** | `menu()` in `free` realm — Harbour `Practice`; `?menu` URL | Header (`Practice`/`Splotl`, `Versus`, `Harbour`, `How it works`, `Options`); 3 hero cards; right side mode tabs (`Story`, `60 s`, `Boss`) + stage/boss tiles + summary + `Start`/`Fight` | `Versus` -> `duelPage(true)`; `Harbour` -> `goHome()`; `How it works` -> `guide()`; `Options` -> `options()`; 3 hero cards -> `hero()`; mode/chapter/stage/boss tiles -> select; `Start`/`Fight` -> `play()` |
| **Marks and Bursts (`#guide`)** | `guide()` — Practice `How it works` only | Header (`Marks and Bursts`, `Back`, `Practice`); 4 Mark cards; 5-step `"How one hit is counted"` flow + formula notes; `Enemies` DEF/RES table (free realm only) | `Back` -> `goBack()`; `Practice` -> starts Dummy fight (`save.boss='dummy'; start()`) |
| **Options (`#options`)** | `options()` — Harbour gear; Practice `Options`; Opening Road gear | Sticky header (`Options`, `Workshop` in free only, `Move and resize buttons`, `Done`); Controls, Firing, Automatic aim, Boss strength, Look, Skill texts, Pixel size (+ preview), Enemy/Boss HP/DEF/RES tuners (free only), Volume, Progress (Copy/Paste/Start over) | `Workshop` -> `lab.html`; `Move and resize buttons` -> `openEdit()`; `Done` -> `goBack()`; option buttons & sliders -> update `save`; Progress buttons -> export/import/reset |
| **Button Editor (`#editbar`)** | `openEdit(back)` — Options `Move and resize buttons`; Pause `Move and resize` | Live game canvas with touch controls; floating bar (`which`, `Size`, `Transparency`, `Same for all`, `Reset all`, `Done`) | Drag any button on canvas; sliders & reset; `Done` -> `closeEdit()` (returns to Options or Pause) |
| **Pause (`#paused`)** | `pause()` — in-fight `#pause` icon, `Esc`/`P`, tab blur, or phone Back | Header (`Paused`/`Menu`, stage name); active run summary (`runInfo`: card family chips / hurdle icons / room rule); Volume, Firing, Automatic aim, Controls, `Move and resize`, Pixel size, tuners (free only); `Leave`, `Resume` | Option buttons & sliders; `Move and resize` -> `openEdit(1)`; `Leave` -> `leaveFight()`; `Resume` -> `resume()` |
| **Results (`#done`)** | `endPage()` / `stageDone()` / `finish()` / `schoolDone()` — after any non-Versus fight | Verdict, score + stars, record; `Leave`, `Again`, `Next`; `#payrow` (coins, XP, `rankBar`, `newFoes`, `titleRibbons`, Challenge `splits`, `growHint`, `starlist`); `Found out` box; 3 hero `fates`; damage bars; run facts; (Boss mode: 3-second chart + best runs) | `Leave` -> `endAct.change` or `menu()`; `Again`/`Next` -> retry/next; `rankBar` -> `wayPage()`; `newFoes` -> Bestiary; `titleRibbons` -> wear + Titles; `growHint` -> Expedition / Shop |
| **In-fight Overlays (`#corner`, `#watchbar`, HUD info)** | Active during `state==='play'` | `#corner`: `Skip` (prologue), `Mute`, `Pause`. `#watchbar` (spectating/eliminated): player buttons + `Leave`. Canvas `tapInfo`: tapping boss bar, mark icon, or bottom buff icon shows 4.5 s popup | `#skip` -> `skipIntro()`; `#mute` -> toggle mute; `#pause` -> `pause()`; `#watchbar` players -> `look(i)`, `Leave` -> `duelPage()` |
| **Workshop (`lab.html`)** | `location.href='lab.html'` — Options `Workshop` (free realm only) | Separate balance sandbox: header (Version select, New/Rename/Delete/Undo/Copy/Paste, `Back to the game`); left searchable item list; middle editable numbers/compare tables; right live DPS estimator + 8-fight simulator | `Back to the game` -> `./`; search, item rows, compare links, +/- number fields, team/enemy/buff selectors, `Play 8 fights`; phone bottom tabs (`List`, `Numbers`, `Estimate`) |

---

## (b) Findings A — Outdated, Wrong, Contradictory, Broken, or Duplicated Information

### A1 `[PIC]` — Two buyable Enhancements and one Bestiary entry refer to the removed `dash` / `dodge` mechanic
- **Where:**
  - `prototype/data.js:149` (Casimir Enhancement 1, verified in `b7_1.png`)
  - `prototype/data.js:155` (Aurel Enhancement 1, verified in `b7_2.png`)
  - `prototype/collection.js:59` (Chevalier Bestiary, verified in `b3_6.png`)
- **Current text:**
  - `data.js:149`: `['Fine Print', 'A hit he dodges while on credit counts as 10 points of [Debt] taken on and already paid.']`
  - `data.js:155`: `['Footwork', 'A dash on the [Beat] counts as well.']`
  - `collection.js:59`: `'It thrusts at the height of a head, and it answers a dash with a low cut.'`
- **Why it is wrong:** `input.dash` is never set anywhere in `input.js` (the dash button was removed in round 30; see `cards.js:15`). `player.js:3` only triggers `writeDebt(N.debt.dodge, 1)` inside `if (p.dash > 0 || p.ghost > 0)`, `player.js:14` only calls `onBeat('dash')` inside `if (input.dash)`, and `mobs3.js:279` only sets `b.reply = true` when `p.dash > 0`. Players pay 400 coins in the Shop for `Fine Print` and `Footwork`, and neither ability can ever trigger.
- **Proposed replacement:**
  - `data.js:149`: Replace mechanic & text with a trigger that exists (e.g., jumping over an attack or crouching/swapping/stride — e.g. `"Each stride while on credit counts as 10 points of [Debt] taken on and already paid. A stride is 4 m of running, once per 4 s."`), or remove and replace the talent.
  - `data.js:155`: Replace with an existing action (e.g., `"A jump or crouch on the [Beat] counts as well."` or `"Starting a reload on the [Beat] counts as well."`) and wire `onBeat` to it.
  - `collection.js:59`: `"It thrusts at the height of a head, followed by a low cut."` (or remove `"and it answers a dash with a low cut"` -> `"It thrusts at the height of a head."` to match actual runtime behaviour unless Chevalier's trigger is updated).

### A2 `[PIC]` — Blank weapon & hero art on Results (`#done`) and Unlock (`#training`) screens
- **Where:** `prototype/menu.js:141`, `prototype/pages.js:142`, `prototype/pages.js:148` (verified in `b5_1.png`, `b5_2.png`, `b5_3.png`)
- **Current behaviour:** `endPage()` sets `state = 'done'`, and `opened_()` does not change `state` back to `'menu'`. Meanwhile `oneFrame()` (`menu.js:141`) only calls `livePortraits(now)` and `liveArms(now)` in the `else` branch of `if (state !== 'menu')`. Result: `Found out` weapon art (`b5_1.png`), `rankBar` next-weapon art (`b5_1.png`), unlocked hero portrait (`b5_2.png`), and unlocked weapon showcase (`b5_3.png`) all stay blank.
- **Proposed fix:** Tick `livePortraits(now)` and `liveArms(now)` whenever `state === 'menu' || state === 'done'` (or set `state = 'menu'` in `opened_()` and call `liveArms(now)` in `state === 'done'`).

### A3 `[PIC]` — Rhea's Focus Milestone 3 violates the house rule against revealing preferred weapon classes
- **Where:** `prototype/data.js:160` (verified in `b7_0.png`)
- **Current text:** `'A critical charged shot of a Rifle or Rapid weapon applies 1 [Burst].'`
- **Why it is wrong:** House rule: `"the game must not say which weapon suits which hero (players find that out; the 'Found out' box shows it afterwards)"`. `FOCUS.rhea.text[1]` explicitly names `Rifle` and `Rapid` right on the Hero page before the player has ever won with one.
- **Proposed replacement:** Either make Milestone 3 work with any weapon (`"A critical charged shot applies 1 [Burst]."` and drop the `HEROES.rhea.trained.includes(s.w.cls)` check in `weapons.js:8`), or phrase it without naming classes (`"A critical charged shot of a weapon she is trained with applies 1 [Burst]."`, matching the discovery pattern).

### A4 `[PIC]` — Challenge locked-hurdle count counts both penalties and pacts as "penalties"
- **Where:** `prototype/pages.js:129` and `prototype/pages.js:134` (verified in `b2_4.png` and `d6_5.png`)
- **Current text:**
  - Tier 0 (`d6_5.png`): `"Beat Sir Pinchalot for 8 more penalties and your first pact."`
  - Tier 1 (`b2_4.png`): `"Beat The Ninth Bell for 6 more penalties."`
  - Tier 2: `"Beat Baron Gulp for 7 more penalties."`
- **Why it is wrong:** `pages.js:129` computes `later = HURDLES.filter(q => q.need === top + 1).length`, which includes both penalties (`!q.twist`) and pacts (`q.twist`). Actual counts in `challenge.js:76`:
  - Tier 1 (Sir Pinchalot): **4** penalties + **4** pacts (and pact slot 1)
  - Tier 2 (The Ninth Bell): **3** penalties + **3** pacts (and pact slot 2)
  - Tier 3 (Baron Gulp): **3** penalties + **4** pacts (and pact slot 3)
  (Note: `run.js:42` `chalDone` computes these two counts separately and gets them right!)
- **Proposed replacement:** Split `laterPen` (`!q.twist`) and `laterPact` (`q.twist`):
  `"Beat ${CHALLENGES[top].name} for ${laterPen} more penalties, ${laterPact} new pacts, and ${top ? `pact slot ${top + 1}` : 'your first pact'}."`

### A5 `[CODE]` — Runtime crash when opening Pause in Academy `wear` rooms
- **Where:** `prototype/pages.js:170` (`runInfo()`)
- **Current code/text:** `q.pick ? el('p', '', pickName(q, q.picks[g.roomPick || 0])) : ''`
- **Why it is wrong:** In `coats` ("Three Coats") and `choir` ("For Whom?"), `q.pick === 'wear'` and `g.roomPick` is an array of 3 core IDs (e.g. `['banner','siege','catalyst']`), not an integer index. `q.picks[g.roomPick]` evaluates to `undefined`, and `pickName(q, undefined)` calls `setOf(undefined).name`, crashing Pause.
- **Proposed replacement:** If `q.pick === 'wear'`, render each hero + chosen set: `q.team.map(([h], i) => `${HEROES[h].name}: ${setOf(g.roomPick[i]).name}`).join(' · ')`.

### A6 `[PIC]` — Cadet pistol displays Smoulder's incense-pot icon on the Weapon demo canvas
- **Where:** `prototype/menu.js:80` + `prototype/data.js:102` + `prototype/marks.js:32` (verified in `b1_4.png`)
- **Current behaviour:** `PISTOL` copies `WEAPONS.find(w => w.id === 'day')` and sets `key: 'pistol', mark: null`, leaving `PISTOL.id === 'day'`. `menu.js:80` checks `if (w.id !== 'pistol')` (always `true`!) and draws `signArt(w)`. Since `w.mark` is `null` and `w.id !== 'loom'`, `signArt(PISTOL)` returns `icon('smoke', 32)` — Smoulder's incense pot!
- **Proposed replacement:** Change `menu.js:80` from `if (w.id !== 'pistol')` to `if (!w.key)`.

### A7 `[PIC]` — Options shows two outdated/misnamed settings in Plan mode
- **Where:** `prototype/menu.js:96`, `prototype/style.css:151` (verified in `b4_6.png`, `b4_7.png`, `b1_4.png`)
- **Current text:**
  - `Boss strength`: `Normal | Hard | Brutal` (shown in Plan mode!)
  - `Skill texts`: `Short | Exact`
- **Why it is wrong:**
  1. `save.hard` is overridden in every Plan mode (`run.js:15` sets `hard: C.hard` in Expedition; `run.js:21` sets `hard: 0` in Challenge; `run.js:49` sets `hard: 0` in Long stages; `academy.js:58` sets `hard: 0` in Academy; `duel.js:34` sets `hard: 0` in Versus). `Boss strength` ONLY affects **Practice -> Boss**.
  2. `save.nums` is NEVER read by any skill, ultimate, or talent text (`menu.js:38,56`). It ONLY toggles the 5-line weapon stats table and the short/exact Mark text on the **Weapon tab** — and on phones (`max-height: 480px`), `#nums` is hidden by `style.css:151`.
- **Proposed replacement:**
  - Hide `Boss strength` when `inPlan()` (just like `defBox` and `Workshop` are hidden when `inPlan()`), or rename it `"Practice boss strength"`.
  - Remove `Skill texts` from Options (and `save.nums` toggling) so weapon stats and exact mark numbers are always shown (matching house rule: `"texts give exact numbers"`), or rename it `"Weapon numbers"` and unhide `#nums` on phone.

### A8 `[PIC]` — Practice (`#menu`) still calls Long stages `"Story"` and keeps old `"60 s"` Rush
- **Where:** `prototype/menu.js:18`, `prototype/school.js:85` (verified in `b4_4.png`)
- **Current text:**
  - `menu.js:18`: `[['stage','Story'],['rush','60 s'],['boss','Boss']]`
  - `school.js:85`: `$('again').textContent = 'To chapter 1';`
- **Why it is wrong:** The Academy replaced the Story, and those five stages are now called `Long stages` (`pages.js:57`). Meanwhile `60 s` is an old 12-stage Rush (`rush.js`) with its own `Chapter 1` and `Chapter 2` that conflict with Expedition's 6 chapters.
- **Proposed replacement:**
  - `menu.js:18`: Rename `'Story'` to `'Long stages'` (and either remove `'60 s'` Rush or rename it `'Quick stages'` / point it to Expedition stages so `"Chapter 1"` doesn't mean two different things).
  - `school.js:85`: Replace `'To chapter 1'` with `'To stage 1'`.

### A9 `[PIC]` — Challenge Earlier Tries overlay hides weapon pictures on phones
- **Where:** `prototype/style.css:207` (verified in `b2_5.png`)
- **Current code:** `#challenge .tm :is(.armpic,.ic), #challenge .teamstrip>span:last-child { display: none !important }`
- **Why it is wrong:** Because `#tries` is appended inside `#challenge` (`splits.js:14`), the selector `#challenge .tm .armpic` also hides every weapon picture inside `.tryrow`, making it impossible on phones to see which weapons a saved try used before overwriting your team.
- **Proposed replacement:** Scope the rule to `.dock`: `#challenge .dock .tm :is(.armpic,.ic), #challenge .dock .teamstrip>span:last-child { display: none !important }`.

### A10 `[PIC]` — Academy Long stages clips `teamStrip` and `Start` halfway off-screen on phone
- **Where:** `prototype/style.css:372` (verified in `b2_7.png`)
- **Current layout:** At `844×390`, header (44px) + tabs (40px) + `.string:not(.rooms)` (140px + 6px) + `.storyinfo` (~96px) + gaps = ~375px, pushing `.startrow` off the bottom edge so the `Start` button is half-clipped.
- **Proposed replacement:** Tighten `.string:not(.rooms)` height to `112px` (`.disc { width: 68px }`, `::before { top: 34px }`) and compact `.storyinfo` at `max-height: 480px` so the entire Long stages screen including `Start` fits above the fold with zero scroll.

### A11 `[CODE]` — Versus Help contradicts actual Versus rules on Enhancements
- **Where:** `prototype/helps.js:61` vs `prototype/combat.js:20` & `prototype/combat.js:9`
- **Current text (`helps.js:61`):** `'Every hero and weapon is open. Cores, enhancements and cards do not count.'`
- **Why it is wrong:** In Versus (`duel.js:34`), `m.enh` is `undefined`. `knows(id, n)` (`combat.js:20`) returns `true` whenever `m.enh === undefined`, so **all 3 enhancement abilities (talents) ARE active for every hero in Versus**, while Focus milestones, enhancement stat gifts, cores, and cards are disabled.
- **Proposed replacement:** `'Every hero, weapon and talent is open for all players. Cores, Focus, bought stat boosts and cards do not count.'`

### A12 `[PIC]` — Shop weapon ownership count (`X of 22`) contradicts Armory (`X of 11`)
- **Where:** `prototype/pages.js:46` vs `prototype/collection.js:26` (verified in `b3_0.png` vs `b3_5.png`)
- **Current text:** Shop Weapons tab button: `"You own 3 of 22"` (`WEAPONS.length * 2`). Armory heading: `"Weapons 3 of 11"`.
- **Why it is wrong:** Players know there are 11 weapons; showing `of 22` without explanation looks like a bug (it silently adds 11 Legendary + 11 Mythic upgrades).
- **Proposed replacement:** Show `"You own ${P.guns.length} of ${WEAPONS.length} (${P.myth.length} mythic)"` or simply `"Armory"` / `"You own ${P.guns.length} of ${WEAPONS.length}"` on the Weapons tab.

### A13 `[CODE]` — Wound 7-card family bonus wording is ambiguous against actual math
- **Where:** `prototype/cards.js:8` vs `prototype/cards.js:179` and `prototype/combat.js:35`
- **Current text (`cards.js:8`):** `'Each [Wound] adds 3% [Vulnerable]. On defeat, all pass to the nearest enemy within 8 m.'`
- **Why it is wrong:** Base Wound already gives `+2% [Vulnerable]` per stack (`data.js:37`). `cards.js:179` adds `+3%` on top of the base `+2%` (making `+5%` per stack, up to `+40%` at 8 stacks), whereas `"adds 3%"` reads as replacing 2% with 3%. Compare with `shard` step 3 (`cards.js:10`), which writes `'+0.08 [Spot] (base ×1.26)'`.
- **Proposed replacement:** `'Each [Wound] gives +3% more [Vulnerable] (+5% per stack). On defeat, all pass to the nearest enemy within 8 m.'`

### A14 `[PIC]` — Harbour displays XP twice at max XP
- **Where:** `prototype/pages.js:14` and `prototype/pages.js:28` (verified in `b1_1.png`)
- **Current display:** When `nextRank()` is falsy (`P.xp >= 9200`), `rankBar()` renders a button `★ 20,000` on the left AND `purse()` renders `🪙 9,999  ★ 20,000` on the right.
- **Proposed replacement:** When `nextRank()` is falsy, label the left `waydone` button `"All unlocked"` (icon `xp`) instead of repeating the XP number already in `purse()`.

### A15 `[PIC]` — Academy descriptions say `"one minute"` when lesson rooms are 90 seconds, and Harbour tip omits Long stages
- **Where:** `prototype/helps.js:8`, `prototype/pages.js:17`, `prototype/academy.js:58` (verified in `b1_2.png`)
- **Current text:**
  - `helps.js:8`: `'Rooms of one minute with one rule each, and five longer stages.'`
  - `pages.js:17`: `'Rooms of one minute, each with its own rule. Finished chapters open parts of the shop early.'`
- **Why it is wrong:** `roomLimit(q)` (`academy.js:58`) gives the 8 `goal` rooms **90 seconds (`1:30`)**, not 60 seconds, and `HARBOURTIP.story` omits the 5 Long stages.
- **Proposed replacement:**
  - `helps.js:8`: `'6 chapters of short rooms (60 s or 90 s) that teach one rule each, plus 5 long stages.'`
  - `pages.js:17`: `'19 short rooms (60 s or 90 s) and 5 long stages. Finished chapters open parts of the shop early.'`

### A16 `[PIC]` — Incomplete / inaccurate Help sheets (`helps.js`)
- **Where:** `prototype/helps.js:5-11`, `prototype/helps.js:31`, `prototype/helps.js:50-54`, `prototype/pages.js:17` (verified in `b1_2.png`)
- **Current text & gaps:**
  1. `HELPS.harbour` (`helps.js:5-11`): omits **Heroes** (where weapons/cores/talents live), **Shop**, and **Collection**.
  2. `HARBOURTIP.heroes` (`pages.js:17`): `'Your team, their weapons and cores.'` — omits **talents, Focus, and outfits**.
  3. `HARBOURTIP.shop` (`pages.js:17`): `'Weapons, cores and enhancements for your coins.'` — omits **Mythic upgrades and outfits**.
  4. `HELPS.shop` (`helps.js:50-54`): omits **Outfits** (`skin`) AND never states the rule that **only one hero can carry each weapon at a time**.
  5. `HELPS.cards` (`helps.js:31`): `'Tap the faces to change weapons and cores before the fight.'` — tapping faces opens Team (`#dedit`), which only changes heroes and weapons directly; changing cores requires tapping `Skills and cores` -> `Cores`.
  6. `HELPS.expedition` (`helps.js:21-22`): does not mention that rewinding to an earlier stage (`backTo()`, `run.js:18`) sets remaining redraws to `0`.
- **Proposed replacements:**
  - Add a `Heroes & Gear` row and a `Collection` row to `HELPS.harbour`.
  - `HARBOURTIP.heroes`: `'Your heroes, their skills, talents, weapons and cores.'`
  - `HARBOURTIP.shop`: `'Weapons, mythic upgrades, cores, enhancements and outfits for your coins.'`
  - `HELPS.shop` `Weapons`: append `'Only one hero can hold each weapon at a time.'`; add `['dress', 'Outfits', 'Change how a hero looks. No effect in battle.']`.
  - `HELPS.cards` `Your team`: `'Tap the faces to change your team, weapons and cores before the fight.'` (once B1 adds direct weapon/core access from Team) or `'Tap the faces to change heroes and weapons, then Skills and cores for cores.'`
  - `HELPS.expedition` `Team down?`: append `'Remaining redraws are lost.'`

### A17 `[CODE]` — Versus Brawl & Duel rules omit exact numbers
- **Where:** `prototype/room.js:18-19` vs `prototype/duel.js:5,17`
- **Current text:**
  - `room.js:18` (`1v1`): `'After 80 seconds walls of light close in from both sides.'` (omits `120 s` match time limit)
  - `room.js:19` (`brawl`): `'Later in the fight walls of light close in from both sides.'` (no number at all — violates `"texts give exact numbers"`)
- **Proposed replacement:**
  - `room.js:18`: `'A fight lasts 2 minutes. After 80 s walls of light close in from both sides.'`
  - `room.js:19`: `'A fight lasts 2 min 30 s. After 85 s walls of light close in from both sides.'`

### A18 `[CODE]` — Smoulder's 3rd pot bonus damage missing from text and ATK/s calculation
- **Where:** `prototype/data.js:94-96` and `prototype/combat.js:65`
- **Current text (`data.js:96`):** `['Incense', 'Every 3rd pot leaves a cloud of 6 m for 6 s, up to 2 at a time. The whole team has +14% [Crit Rate] and +20% [Crit DMG] against enemies in it.']`
- **Why it is wrong:** `WEAPONS.smoke` has `dmg: .95, every: 3, ch: {dmg: 1.2, r: 20}`, so every 3rd pot deals `114%` of ATK (`0.95 * 1.2`), not `95%`. `powerPerSecond()` (`combat.js:65`) also returns `w.dmg * w.rate` (`142.5%`) for `w.lob`, ignoring `ch.dmg` (actual is `152%`, and `110.5%` with reload instead of `103.6%`).
- **Proposed replacement:**
  - `data.js:96`: `'Every 3rd pot deals ${pc(this.dmg*this.ch.dmg)} of [ATK] and leaves a cloud of ${mt(this.cloud.r*2)} for ${this.cloud.dur} s, up to ${this.cloud.n} at a time. The whole team has +${pc(this.cloud.cr)} [Crit Rate] and +${pc(this.cloud.cd)} [Crit DMG] against enemies in it.'`
  - `combat.js:65`: remove the early `if (w.lob) return w.dmg * w.rate;` return so Smoulder uses the standard `every`/`ch.dmg` formula.

### A19 `[CODE]` — Loom's `[Seam]` tag is missing from `TAGS`
- **Where:** `prototype/data.js:92` and `prototype/menu.js:32`
- **Current text:** `'Every 9th hit sews a [Seam] on the enemy for 5 s...'` — renders `[Seam]` in plain `#fff` fallback colour because `'Seam'` is not in `TAGS`.
- **Proposed replacement:** Add `'Seam': '#8faeff'` (Loom's colour) to `TAGS` in `menu.js:32`.

### A20 `[CODE]` — Outdated `<meta>` search description in `index.html`
- **Where:** `prototype/index.html:4`
- **Current text:** `'A 2D shooter for phone and computer. Six manga heroes, fantasy weapons that leave marks on enemies, 60 second stages and bosses. Expeditions with a card after every stage, challenges with chosen difficulties, a story, a shop paid with coins from playing, and duels, brawls and a fight for three bases online.'`
- **Why it is wrong:** Now **8** heroes (not 6), **11** weapons (including Loom and Smoulder which leave no mark), and an **Academy** (replaced the story).
- **Proposed replacement:** `'A 2D shooter for phone and computer. Eight manga heroes, eleven fantasy weapons, 60-second stages and bosses. Expeditions with cards, challenges with chosen difficulties, an Academy of short rooms and long stages, a coin shop, and online duels, brawls and bases.'`

### A21 `[PIC]` — Workshop (`lab.html`) has spoiler leaks, broken units, dead field, and double `"Passive:"`
- **Where:** `prototype/lab.js:11,29,43,64,76,80` and `prototype/data.js:26` (verified in `lab1.png`, `lab2.png`)
- **Issues:**
  1. **Broken units (`lab1.png`):** `only(w, p, ['add','ch','vortex','pas'])` fails to exclude `more` and `range`. Result: `WEAPONS.world.more.atk = 10` renders as `ATK: 1000%`, and `WEAPONS.world.range = 450` matches `LABEL.range = ['Close and Long DMG', 'p']` and renders as `Close and Long DMG: 45000%`!
  2. **House-rule leak (`lab1.png`, `lab2.png`):** Shows `"Bonus with Sia: Empress's Toll"` / `"Bonus with Rhea: First Light"` / `"Bonus with Casimir: Old Account"` and hero↔weapon `H.sig` cross-links (`Oren -> Facet`, `Worldender -> Sia`) and `"Each with their own weapon"` (`lab.js:64`).
  3. **Dead field (`lab2.png`):** `data.js:26` has unused `N.pane.cr: .12`, shown in Workshop as an editable `Crit Rate: 12%` on Oren's Standing Pane even though `heroes-pane.js` never reads it.
  4. **Double label (`lab2.png`):** `lab.js:29` unconditionally adds `' Passive: '`, producing `'Passive: Pressed again he shatters the pane...'` on Oren and Casimir.
- **Proposed replacements:**
  - `data.js:26`: remove unused `cr:.12` from `N.pane`.
  - `lab.js:11,15,43`: exclude `'more'` from `Shots` (give Mythic bonus its own group with `atk` as `'n'`), and map `/^WEAPONS\.\w+\.range$/` to `['Range', 'm']`.
  - `lab.js:29`: match `menu.js:36` (`!/^(Pressed again|They also)/.test(a[2])`).
  - `lab.js:43,64,76,80`: gate `w.sign` display on `knowsPair` (or hide in public Workshop), remove `H.sig` links for Supports and un-discovered DPS pairs, and reword `lab.js:64` to `"Each with the current weapon"`.

### A22 `[CODE]` — `MARKS.*.by` omits heroes who apply marks
- **Where:** `prototype/data.js:37-40` (rendered in `lab.js:65,77`)
- **Current text:**
  - `haunt.by`: `'Wraith Lantern'` (omits **Lumi**)
  - `crystal.by`: `'Facet, Prism Halo'` (omits **Oren**)
  - `burst.by`: `'Worldender, Daybreak, Cinderjaw, Gale'` (omits **Sia, Rhea**)
- **Proposed replacement:** Add hero names to each `by` string: `haunt.by: 'Wraith Lantern, Lumi'`, `crystal.by: 'Facet, Prism Halo, Oren'`, `burst.by: 'Worldender, Daybreak, Cinderjaw, Gale, Sia, Rhea'`.

### A23 `[CODE]` — `RANKTEXT.hero` always claims new heroes join with a pistol
- **Where:** `prototype/helps.js:69` vs `prototype/progress.js:25-27` and `prototype/pages.js:148`
- **Current text:** `hero: v => '${HEROES[v].job}. Joins you with a pistol.'`
- **Why it is wrong:** `armUp()` (`progress.js:25`) equips a new hero with the first unheld owned weapon; they only get a pistol if every owned weapon is already carried.
- **Proposed replacement:** `hero: v => '${HEROES[v].job}. Joins your roster.'`

### A24 `[CODE]` — Minor wording/unit mismatches in Focus & Catalyst
- **Where:** `prototype/data.js:162` (`FOCUS.oren`), `prototype/data.js:184` (`CORES` Catalyst), `prototype/pages.js:158`
- **Current text:**
  - `FOCUS.oren.text[0]` renders as `"[Crystal] counts x1.18 + 0.012. Now 2 times."`
  - `CORES` Catalyst: `"When anyone in the team uses a skill, all ultimates fill by 6%."` (every other card/talent/weapon says `"energy"`, e.g., `"6 energy"`).
- **Proposed replacement:**
  - `data.js:162`: `'+${this.each} [Spot] on [Crystal] (base x${r2_(SPOT.crystal)})'` -> renders cleanly with `Now 2 times` (or show computed total: `x${r2_(SPOT.crystal + n * this.each)}`).
  - `data.js:184`: `"When anyone in the team uses a skill, every hero gains 6 energy."`

### A25 `[PIC]` — Minor spelling, gender, clarity, and border-rule inconsistencies
- **Where:**
  - `prototype/collection.js:13`, `prototype/helps.js:54` (`b3_5.png`): US spelling **`Armory`** vs UK **`Harbour`**, **`Armour`**, **`Metre`** everywhere else -> replace with **`Armoury`** (or standardize).
  - `prototype/pages.js:41` (`b3_3.png`): `'Changes how she looks, nothing else.'` -> `'Changes how the hero looks, nothing else.'`
  - `prototype/titles.js:5,8,9`: `'Finish chapter 1.'` / `'Finish chapter 6.'` / `'Finish all 6 chapters without a single retry.'` (ambiguous now that Academy also has 6 chapters!) -> `'Finish Expedition chapter 1.'` / `'Finish Expedition chapter 6.'` / `'Finish all 6 Expedition chapters without a single retry.'`
  - `prototype/menu.js:117` (`b5_1.png`): `${Math.ceil(m.hp)} of ${m.max} health` vs `versus.js:13` (`b5_5.png`): `${Math.ceil(q.hp)} of ${q.max} HP` -> use `HP` in both.
  - `prototype/style.css:93` (portrait phone): `.fate { border-top: 5px solid var(--c); }` -> violates house rule `"no coloured borders round boxes"` -> remove `border-top` (`.fate` already tints its background via `color-mix`).

---

## (c) Findings B — Dead Ends, Detours, and Tappability Matrix

### Tappability Matrix (Every Interesting Thing)

| Thing | Visible (picture or name) but NOT tappable to its description | Current taps to reach description | Proposed tap (≤ 2 taps) | Where Back returns to |
|---|---|---|---|---|
| **Hero** | Expedition dock `teamStrip` (`b2_0.png`), Challenge dock `teamStrip` (`b2_4.png`), Challenge `Tries` (`b2_5.png`), Cards `teamMini` (`b2_2.png`), Academy `.lent` (`b2_6.png`), Academy Long `teamStrip` (`b2_7.png`), Shop Enhancements (`b3_2.png`), Way discs (`b3_4.png`), Armory Enhancements (`collection.js:23`), Versus Step 3 (`b4_2.png`), Versus Lobby seats (`b5_4.png`), Versus End (`b5_5.png`), Results `fates` & `Found out` (`b5_1.png`) | **2–6 taps** (unreachable in Versus; 5+ from Academy lent/Shop) | **1 tap** on hero face/card (or `i` icon on interactive tiles) -> opens **Inspect Drawer / Hero page** (peekable even if unowned!) | Exact calling screen (preserving scroll, `TE.slot`, room pick, and realm) |
| **Hero's Skill & Ult** | Team `#dedit` (hidden in Versus; 1 tap via `Skills and cores` only in Plan), Academy `.lent`, Shop Enhancements, Expedition/Challenge/Cards/Versus rosters | **2–5 taps** (unreachable in Versus) | Same as Hero: **1 tap** -> Hero Skills view (or `i` on Team slot -> Hero tab) | Exact calling screen (`TE.slot` preserved) |
| **Talents / Enhancements / Focus** | Hero page (buried below fold on `844×390` with no heading!), Team `#dedit`, Expedition/Challenge/Cards, Shop Weapons (can't check Focus stat), Armory (no link to Focus) | **3–4 taps + deep scroll** | Dedicated **`Talents`** tab on Hero page (**1 tap** from Hero, **2 taps** from any Team/Mode); tapping hero face on Shop Enhancements opens Hero -> Talents (**1 tap**) | Exact calling screen |
| **Weapon** | **Team `#dedit`** (`b1_7.png` — tap equips, no description!), **Shop Weapons** (`b3_0.png` — only 2 words!), **Academy `.lent` & `.prize`** (`b2_6.png`, `d6_6.png`), **Armory** (`b3_5.png` — stats only, no shots/charged/passive/demo), **Way discs** (`b3_4.png`), Expedition/Challenge/Long `teamStrip` (desktop `d6_4.png`), Challenge `Tries`, Results `Found out`, Versus Step 3 & End | **2–6 taps** (unreachable in Versus; 5–6 taps from Shop!) | **1 tap** on `i` icon (or weapon card in Shop/Armory/Academy/Way) -> **Weapon Inspect Sheet** (or Hero -> Weapon tab in peek mode, with live demo + shots/charged/passive) | Exact calling screen |
| **Core set** | Expedition/Challenge/Long `teamStrip` (desktop 4-core icon, `d6_4.png`), Academy `.prize` (`b2_6.png`), Way `Cores` disc, Team `#dedit` (not even shown on slots!) | **3–4 taps** | Show 4+2 core icons on Team `#dedit` slots; **1 tap** on any core icon -> **Core Inspect Sheet** or Hero -> Cores tab | Exact calling screen |
| **Mark / Term / Attribute (`[Burst]`, `[Seam]`, `[Debt]`, `[DEF]`, etc.)** | **Everywhere** coloured `[tag]` spans appear (`rich()` in `menu.js:33`): Hero skills/talents, Weapon texts, Core texts, Card texts, Expedition rules, Challenge hurdles, Academy rooms, Partner cards | **Impossible in Plan** (`#guide` is only in Practice!) | Make every `.tag` (`[Burst]`, `[Wound]`, `[Debt]`, `[Seam]`, `[DEF Pen]`, etc.) a **1-tap tooltip / inspect popup** (same `showTip()` already in `trail.js`!) + link `"All rules"` -> `#guide` | Closes popup in place (0 navigation cost); `#guide` Back returns to caller |
| **Card & Card Family** | **Cards pick (`#cards`)** family rows (`b2_2.png` — tapping picks the card!), **Pause (`#paused`)** family chips (`b7_3.png`), **Academy Cards** room choices | **3–4 taps** (from `#cards`); **impossible** from Pause | **1 tap** on a card's family row (stopPropagation, or small `i` on the family pill) -> **Family Ladder popup**; **1 tap** on Pause `runinfo` -> read-only **Your Deck overlay** | Closes popup/overlay in place |
| **Enemy** | **Expedition `stageinfo`** enemy list (`"Herald, Skid, Door..."`, `b2_0.png`), **Results `newFoes`** works (good!), **Collection Bestiary** has no DEF/RES numbers (`b3_6.png`) | **4+ taps** from Expedition; DEF/RES **impossible** in Plan | Make enemy names in `stageinfo` **1-tap chips** -> **Enemy Inspect Sheet** (Bestiary entry + DEF/RES numbers); add DEF/RES row directly to Bestiary (`foesPage`) | Back/close returns to Expedition |
| **Boss** | **Expedition map** boss figure (`b2_0.png`), **Challenge boss crests** (`b2_4.png`), **Practice Boss** selector (`menu.js:19`), **Hero Attributes** `"Against The Monolith"` (`menu.js:62`) | **4+ taps** | Add `i` button on Challenge crests & Expedition boss node -> **Boss Inspect Sheet** (Bestiary + DEF/RES + stun attack); make `"Against <Boss>"` on Hero Attributes a tappable boss switcher | Back/close returns to Expedition / Challenge |
| **Penalty / Pact** | **Pause (`#paused`)** hurdle icons (`pages.js:170`), **Challenge `Tries`** hurdle icons (`b2_5.png`), **Challenge** locked hurdles (`laterline`) | **Impossible** from Pause or Tries | **1 tap** on Pause hurdle strip -> **Active Hurdles popup**; **1 tap** on Tries row's hurdle icons -> tooltip list | Closes popup in place |
| **Stage / Room** | **Expedition** non-current stages show name+enemies+pay (good); **Academy** locked beads are disabled (`disabled=true`) so you can't preview upcoming room rules | **Blocked** for locked rooms | Allow tapping locked Academy beads in **preview mode** (with disabled `Start` + `"Finish room N first"`) | Stays on Academy |

### Detailed Navigation Detours & Bugs (Findings B1–B11)

- **B1 `[PIC]` Team (`#dedit`) is a blind picker (`room.js:41-48`, `b1_7.png`):**
  1. Tapping a weapon immediately equips it with zero stats/description shown.
  2. `#editinfo` (`"Skills and cores"`) ignores the selected weapon (always sets `save.tab = 'hero'`) and never mentions weapons or talents.
  3. Pressing `Back` from Hero -> `#dedit` re-runs `openTeam('plan')`, which hard-resets `TE.slot = 0` (`room.js:43`), losing whichever hero slot (2 or 3) the player was editing.
  4. Slots on `#dedit` do not show each hero's equipped core sets at all.
- **B2 `[PIC]` Versus Team (`#dedit`) blocks all inspection (`room.js:44`, `b4_2.png`):** `$('editinfo').hidden = TE.from !== 'plan'` hides the only link to Hero/Weapon info in Versus — the exact mode where all 8 heroes and 11 weapons are open for players who may not own them yet.
- **B3 `[PIC]` Shop has no item inspection (`pages.js:35-48`, `b3_0.png`, `b3_2.png`):** Buying a 600-coin weapon shows only `"Legendary · Explosive, for damage · Plasma ball"`. Reading its actual shots, range, charged shot, passive, and demo requires 5–6 taps (`Back -> Harbour -> Heroes -> Weapon -> peek -> Back -> Harbour -> Shop`). Enhancements cannot jump to the hero's Skills/Focus.
- **B4 `[PIC]` Academy lent teams & prizes are dead ends (`academy.js:79-81`, `b2_6.png`, `d6_6.png`):** Rooms lend heroes and weapons the player doesn't own (e.g. Sia/Nyra/Lumi in "For Whom?", Smoulder/Gale in "Weapons"), and chapters display weapon/core prizes, yet none of those pictures can be tapped to read what they do.
- **B5 `[PIC]` `Marks and Bursts` (`#guide`) is trapped inside Practice (`menu.js:130`, `b4_4.png`, `b4_5.png`):** No button in Harbour, Hero, Expedition, Challenge, Academy, or Collection opens `#guide`. Furthermore, `guide()` hides `foeTable()` whenever `inPlan()`, so Plan players have zero way to check enemy DEF/RES outside combat.
- **B6 `[PIC]` Cards & Collection split (`pages.js:112`, `collection.js:13,38`, `b2_2.png`, `b2_3.png`):**
  1. On `#cards`, tapping a family row selects the card instead of showing the 3/5/7 ladder.
  2. Tapping `#mycards` on Stage 1 opens `allCards('cards')` on the empty `Your cards` tab (`"Your deck is empty."`) instead of the first offered family.
  3. `allCards` lives in `#collection`, yet `Collection` (`COLTABS`) only has `Armory`, `Enemies`, `Titles` — no `Cards` tab!
  4. `allCards` `?` button shows `HELPS.cards` (which describes picking cards and the redraw arrow, neither of which exist on `allCards`).
- **B7 `[PIC]` Pause (`#paused`) run info is non-interactive (`pages.js:170`, `b7_3.png`):** Shows only tiny icons + numbers for card families (Expedition) or penalties/pacts (Challenge) with no way to tap and read them mid-fight.
- **B8 `[PIC]` Hardware/browser Back (`popstate`) broken on 5 screens (`trail.js:10`):**
  - `popstate` searches `#backbtn,#heroback,#optback,#guideback,#duelback,#editdone,#change`.
  - Missing: `#homebtn` (Practice — trapped!), `#dstop` (Versus Lobby — `#duelback` is hidden!), `#dleave` (Versus End), `#triesx` (Challenge Earlier Tries — clicks `#backbtn` underneath and leaves Challenge!), and `#opengo` (`opened_` celebration).
  - Also `#editdone` on `#dedit` calls `show('duelend')` (`room.js:48`) without popping `dedit` from `PAGES`.
- **B9 `[CODE]` Post-run detours (`run.js:49`, `pages.js:149`):**
  - Finishing a Long stage and tapping `Leave` calls `menu()` -> Harbour instead of `storyPage('long')` (Academy).
  - `opened_()` for newly unlocked Weapons, Cores, Mythic, or Enhancements shows only `Continue` (no `"Go to shop"` button, unlike hero unlocks which have `"See the hero"`).
- **B10 `[PIC]` Phone Hero page layout buries Weapons, Talents, and Practice toggles (`b1_3.png`, `b1_4.png`, `b7_0.png`):**
  - Weapon tab (`b1_4.png`): 3-row 12-weapon grid pushes showcase, demo, and all text below the fold at `844×390`.
  - Hero tab (`b1_3.png`, `b7_0.png`): 6-line story + 2 video rows bury Focus and all 3 Talents off-screen with no `Talents` heading.
  - Practice `freeBox()` (`Mythic`/`Focus` toggle) only renders on the Weapon tab (`menu.js:42`), not on Hero or Attributes where `Focus` is displayed!
  - Hero Attributes tab (`menu.js:62`) shows `"Against The Monolith"` with no boss selector on that screen.
- **B11 `[PIC]` Read-only dead ends in Way, Armory, and Results (`b3_4.png`, `b3_5.png`, `b5_1.png`):**
  - `wayPage()` discs only pop a 1-line tooltip instead of opening the Hero/Weapon/Core/Shop item.
  - `armoryPage()` shows no weapon shots/charged/passive/demo, and for owned heroes with 3 enhancements renders no button to open the Hero page.
  - `#done` `Found out` box and `fates` cards are non-tappable.

---

## (d) Target Navigation Map & Rules to Keep It Tidy

### Target Navigation Graph (≤ 2 Taps to Any Description)

```mermaid
flowchart TD
    H["Harbour (#map) — Root"]
    H --> EXP["Expedition (#expedition)"]
    H --> CHAL["Challenge (#challenge)"]
    H --> ACAD["Academy (#story: 6 chapters + Long stages)"]
    H --> ROSTER["Heroes & Gear (#hero: Skills | Talents | Weapon | Cores | Stats)"]
    H --> SHOP["Shop (#shop: Weapons | Cores | Enhancements | Outfits)"]
    H --> COL["Collection (#collection: Armoury | Cards | Enemies | Titles | Rules)"]
    H --> WAY["XP Progress (#way)"]
    H --> VS["Versus (#duel: Name -> Mode -> Team -> Lobby)"]
    H --> PRAC["Practice (#menu: Long stages | Boss)"]
    H --> OPT["Options (#options)"]

    EXP --> CARDS["Cards Pick (#cards)"]
    EXP --> PARTNER["Partner (#partner)"]
    EXP --> TEAM["Team (#dedit)"]
    CARDS --> TEAM
    CHAL --> TEAM
    CHAL --> TRIES["Earlier Tries (#tries)"]
    ACAD --> TEAM
    VS --> TEAM
    ROSTER <--> TEAM

    TEAM -. "1 tap (i)" .-> INSP["Universal Inspect Overlay (#inspect)"]
    SHOP -. "1 tap (card/i)" .-> INSP
    ACAD -. "1 tap (lent/prize)" .-> INSP
    EXP -. "1 tap (enemy/boss/team)" .-> INSP
    CHAL -. "1 tap (boss/tries)" .-> INSP
    CARDS -. "1 tap (family pill)" .-> INSP
    WAY -. "1 tap (disc)" .-> INSP
    PAU["Pause (#paused)"] -. "1 tap (cards/hurdles)" .-> INSP
    ANY["Any [Tag] on any screen"] -. "1 tap" .-> TIP["Term/Mark Bubble (#bubble)"]
```

### How the ≤ 2 Tap Guarantee Works

1. **One Universal Inspect Overlay (`inspect(kind, id, opts)`)** instead of duplicating half-descriptions across Shop, Armory, Academy, Way, and Team:
   - `inspect('hero', id)` -> Hero Skills, Ult, Talents & Focus (with button `"Open in Heroes & Gear"` if owned).
   - `inspect('weapon', id)` -> Weapon showcase + range + ammo + Shots / Charged / Passive / Mark + `"Equip"` (from Team) or `"Buy"` (from Shop) or `"Shop"` (if locked).
   - `inspect('core', id)` -> 2-piece & 4-piece bonuses + `"Equip"` / `"Shop"`.
   - `inspect('family', id)` -> Interactive 1–7 family ladder + cards in that family.
   - `inspect('foe', id)` -> Bestiary art, story, Strong, Weak, **and exact DEF / PEN RES / CRIT RES / CRIT DMG RES**.
   - `inspect('deck')` / `inspect('hurdles')` -> Read-only list of current run's cards or active penalties/pacts (usable from Pause).
   - Closing `#inspect` (Close button, backdrop tap, or phone Back) **never mutates `PAGES`**, so you return instantly to the exact scroll position and `TE.slot`.
2. **Tappable `[Tag]` bubbles everywhere (`rich()`):** Every `[Burst]`, `[Wound]`, `[Haunt]`, `[Crystal]`, `[Seam]`, `[Debt]`, `[Beat]`, `[Pane]`, `[DEF Pen]`, `[Vulnerable]`, etc. opens a 1-tap `showTip()` definition with a `"Full rules"` link to `#guide`.
3. **Collection absorbs `Cards` and `Rules` (`#guide`):**
   - `Collection` tabs: **`Armoury` | `Cards` | `Enemies` | `Titles` | `Rules`** (`Marks and Bursts` + damage formula, always accessible in Plan mode, with the `Practice` button only shown or switching realm cleanly).
   - Opening `All Cards` from Expedition/Cards opens `Collection -> Cards` directly (and if `mine.length === 0`, opens the first offered family instead of an empty page).

### 7 Rules for Keeping the Navigation Map Tidy

1. **Single Route Table (`ROUTES` in `trail.js`):** Every screen and overlay registers `{ id, open, backBtn, parent, realm, modal }` in one central table. No ad-hoc `#backbtn` selector list in `popstate`; `popstate` closes the top `modal` (`#helper`, `#inspect`, `#tries`, `#paused`) first, otherwise triggers the active route's `backBtn` or `goBack()`.
2. **Tap-to-Inspect Invariant (≤ 2 taps):** Any picture of a Hero, Weapon, Core, Card/Family, Enemy, Boss, or Hurdle shown outside its home page MUST either open `#inspect` in 1 tap or sit inside a container whose child items open `#inspect` in 1 tap (max 2 taps total).
3. **Never Confuse Equip with Inspect:** On pickers (`#dedit`, Shop, Academy), tapping an item's `i` badge (or tapping once to select + separate `Equip`/`Buy` button) inspects it without committing a purchase or changing your loadout.
4. **Preserve Context Across Back:** Returning from a child screen or overlay must preserve `TE.slot`, scroll offset, active tab, and `save.realm`. Never reset `TE.slot = 0` on `goBack()`.
5. **One Source of Truth per Entity:** Full descriptions for Weapons, Heroes, Cores, Enemies, and Marks live in one renderer each (reused by Hero page, `#inspect`, Shop, Armory, and Academy) so no screen ever shows a stale 2-word summary.
6. **Same Mode, Same Return:** Every mode's End Page `Leave` button returns to the exact tab/screen that launched it (`storyPage('long')` for Long stages, `storyPage('room:...')` for Academy rooms, `expeditionPage()` for Expedition, `challengePage(id)` for Challenge).
7. **Automated Map Check:** Keep a tiny check script (like existing `checks/`) that verifies every `SCREENS` ID is in `ROUTES`, every screen has a working Back/Close path (including `popstate`), and no button in `ROUTES` leads to an unregistered screen.

---

## (e) Making Clear in the Harbour and on the Hero Page That Weapons, Cores, and Talents Live There

### 1. In the Harbour (`#map`, `pages.js:26`, `b1_1.png`)
Currently the blue guild-hall banner only says **`Heroes`**. Nothing on screen hints that Weapons, Cores, Focus, and Talents live behind it (and on touch screens hover tooltips are invisible).

Concrete changes (calm, plain English, no coloured borders):
- **Rename the Harbour plate** from `Heroes` to **`Heroes & Gear`** (short, 13 chars, fits the existing `.plate` clip-path cleanly at `844×390`).
- **Add a compact icon sub-strip on the plate** (or directly under the title inside `.plate`): three 18px own icons (`gun`, `core`, `upgrade`) or a quiet 1-line subtitle `Weapons · Cores · Talents` on desktop/tablet (`1366×768`) and the 3 tiny icons on phone (`844×390`).
- **Update `HARBOURTIP.heroes` and `HELPS.harbour`** (`pages.js:17`, `helps.js:5`): add a dedicated `Heroes & Gear` row to `HELPS.harbour`: `"Your heroes, their skills, talents, weapons and cores."`

### 2. On the Hero Page (`#hero`, `menu.js:38-63`, `b1_3.png`, `b1_4.png`, `b7_0.png`)
Currently `Hero` hides **Talents** and **Focus** far below the fold with no heading, and `Weapon` buries the selected weapon beneath a 3-row 12-weapon wall on phones.

Concrete changes:
1. **Make Talents & Focus their own visible tab** in `#hero` header:
   - Change the 4 tabs (`Hero`, `Weapon`, `Cores`, `Attributes`) to **5 clear, short tabs**:
     **`Skills`** | **`Talents`** | **`Weapon`** | **`Cores`** | **`Stats`**
   - On `844×390` phones, hide tab icons (`display:none` is already used below 800px) or keep the 8 hero faces in a horizontally scrollable strip (`max-width: 44%`) so all 5 tabs always fit comfortably with legible tap targets.
   - Add a tiny numeric pill on **`Talents`** (e.g. `2/3` enhancements or Focus dot) and on **`Cores`** (`4+2` or lock if `<1350 XP`) so players immediately see progression lives there.
2. **Keep `Skills` above the fold on phone (`844×390`):**
   - Move the 6-line hero biography (`K.story`) out of the top of the `Skills` tab (either below Skill/Ult/Effects/Found out, or behind an `i` Story button on the left poster beside the hero's name/title). That puts **Skill + Ultimate + live films** immediately visible at the top of `#herotext`!
   - Put **Outfit** selector (`skinRow`) on the left poster (a tiny cloth swatch button beside `Team`) so it doesn't push Skill text down.
3. **Move `Focus` + 3 `Enhancements` (Talents) to the new `Talents` tab** with clear headings (`Focus: Steady Hand` and `Enhancements (X of 3)`), and place Practice's `Focus` toggle (`freeBox`) on both `Talents` and `Stats`, and `Mythic` toggle on `Weapon` and `Stats`.
4. **Fix the `Weapon` tab above-the-fold layout on phone (`844×390`):**
   - Turn `.guns` at `max-height: 480px` from a 3-row 5-column grid (which eats 260px of a 390px screen!) into a **single horizontal scrollable row** (`display: flex; overflow-x: auto; height: 74px`) right above the showcase + demo + description. Now the selected weapon's showcase, live dummy demo, and shots text are immediately visible without scrolling!
   - Keep `Exact` stats always visible (or restore `#nums` inside the showcase header) so phone players aren't locked out of weapon DPS & exact mark numbers.
5. **Label the bridge from Team (`#dedit`) accurately:**
   - Rename `#editinfo` from `"Skills and cores"` to **`"Hero & Gear"`** (and unhide it in Versus!), AND put a direct **`i` inspect button** on the active hero slot (opens Hero `Skills`) and on the active weapon/weapon tiles (opens Weapon `#inspect`) so players reach either description in **1 tap** from Expedition, Challenge, Cards, Academy, or Versus.
