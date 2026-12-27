# Round 28: the player's remarks, and the plan

Game: Splotl, 2D side-view shooter (plain JS, one shared global scope, Canvas 2D for the fight, DOM for menus; phone landscape 844x390 first, also PC). Branch `proposal`. Read the last sections of `DESIGN.md`, and `prototype/pages.js`, `menu.js`, `combat.js`, `helps.js`, `challenge.js`, `cards.js`, `room.js`.

Standing wishes: plain short English, texts with numbers, no advice about how to play well (the player finds out alone), no coloured borders round boxes, own icons, no bells as a theme, no gacha / dailies / payment, nothing copied from Metal Slug Awakening (pictures, names, texts).

## The remarks, and what is planned
1. **Marks and Bursts page.** Do not list the weapons of each mark. The damage formula is unclear ("10 DEF take 1% off": of what?). The player's own idea: ATK is the primary attribute, DEF is taken from it first; then DEF Pen, critical hits, close/long range work on what is left; DMG bonuses are applied to the final number, ATK bonuses at the beginning; "so 15% ATK is somewhat less than 15% DMG. Is that right? If not, would my way make sense?"
   Today everything is multiplied (`brackets` in combat.js), so the order does not matter, and 15% ATK alone = 15% DMG alone. A real subtraction (ATK - DEF) would make +15% ATK worth MORE than +15% DMG, not less.
   Plan: keep the rule, tell it in the player's order as five steps with one worked example whose number changes from step to step.
2. **Pause.** Resume and Leave centred at the bottom; options (sound, aim, fire, controls, pixel size) fill the space above.
3. **3 against 3.** The ball was hard to follow and names were missing. New mode "Bases": stand on a base for some seconds to take it, held bases fill your team's bar, a full bar wins. Three bases, 3 s to take, contested = stops. Later: gadgets (dash, shield, health). End page: both teams face each other in poses, with names, heroes beaten, falls, base time.
4. **Versus page.** The brother did not understand that a name was needed. Step by step: name, mode, who with (make a room / join with a code / computer / watch), team.
5. **What XP opens.** Must scroll; becomes a timeline with pictures on the points.
6. **Hero and weapon.** The player thought XP opens only the hero and the weapon is bought. Today a hero brings the own legendary weapon as a present (approved in docs/proposal.md); the shop sells the others and the mythic ones.
7. **Shop.** Not clear what is owned, too expensive, or not open yet. Plus a place for what one owns: page "Collection" with Armory, Cards, Enemies.
8. **Challenge.** With 24 of 24 points used no pact could be added although it said 1/3. Plan: only penalties count towards the limit, pacts always have room (1 per 4 penalty points, up to 3).
9. **Cards.** Painted, epic pictures with a figure that returns for each family (in work). The cards page shows all cards, one can choose one family and see its effects at 3, 5, 7.
10. **Effects made of bare lines** look cheap or like a fault: softer, with light and shadow (in work).
11. **Scenes.** No barriers of light: when the enemies are beaten only the camera is set free, and one runs on. Also in the challenge (in work).
12. **Enemies** collection: picture and a short story, strong and weak points in words, no numbers.
13. **Focus box** on the hero page (`focusBox` in pages.js: "Steady Hand, Crit Rate 42%, 45 50 55 60 65 70%, Step: +4% Crit DMG each, 3: ..., 6: ..."): the player does not understand it. It must be visual and understandable.
   Plan: one gauge filled by pieces in the size of what each thing gives (weapon, cores, enhancements), with six marks on it; at mark 3 and 6 a big sign for the new ability; one sentence above: "Rhea grows with Crit Rate. Every mark she reaches gives +4% Crit DMG."
14. New enemies and new places (in work).

## What to deliver
At most 800 words, plain English, into your own file only (`astra.md` or `neon.md` in this folder). No code, no other files. Look at the player's screenshots named in your task.
- **1:** Is the reasoning above right? The five steps with exact wording and a worked example (check the arithmetic). Keep the rule or change it?
- **3:** exact rules and numbers for Bases (map 3000 wide, heroes run about 300 units per second, a fall costs 6 s), how to show who holds what at 844x390, what keeps a losing team in it. Two gadgets that would fit later.
- **6:** keep the present or make the weapon a purchase? One recommendation with reason.
- **8:** is there a problem with the plan (coins grow with points, see `COINS`, `SEALS` in run.js)?
- **13:** your best layout, drawn in ASCII at about 560x150, with exact words. Improve or replace the plan.
- For the other points: only what you would change, one line each.
- What would you NOT do?
