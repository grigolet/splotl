# Council, round 15: decision

Sources: the user's proposal in `brief.md`, `astra.md`, `neon.md`, Claude. Two of three decide; what the user wrote is not up for a vote.

## 1. The two halves (all three agree)
- **Equipment gives attributes, heroes give actions.** Every hero has the same body: 100 HP, 0 of everything else. ATK, DEF Pen, Crit Rate, Crit DMG, Close/Long DMG, HP, DEF and the three resistances come only from what is equipped. Today that is the weapon; cores, clothes, gems and accessories add to the same list later.
- Skills, ultimates and talents give: damage as % of ATK, DMG, Fire Rate, marks, healing, barriers, shields, control, energy, durations.
- What would break (all three saw it): with every support giving [DMG], one bracket fills up and the supports feel alike. **Fix (Neon):** skills may lower the resistances of the *enemy*, even below zero. That touches no hero's attributes, stays a bracket of its own and gives the new numbers a purpose. Oren lowers CRIT RES, Lumi CRIT DMG RES and (Haunt) DEF.
- **Tuning points are gone** (Astra, Claude; Neon wanted ten as a stand-in). They are exactly what the user does not want: attributes without equipment.
- Bonuses of a hero with "their" weapon belong to the weapon now.

## 2. Enemies (all agree on the idea)
- Four numbers each: DEF, PEN RES, CRIT RES, CRIT DMG RES. One dominant trait per enemy, never zero use for a build. They are shown on the stage page, on the boss page and with a tap on the boss bar.
- Enemies get no Crit and no PEN against heroes for now (all three): what they deal is "about right". A hero's own RES counts already, but nothing gives it yet except against other players.

## 3. Tankier
- Astra x1.3 to 1.5, Neon x2.2 to 2.6. The user asked for it twice, so nearer to Neon: see `tough` and `ELITE` in stage.js. To keep it from being boring: a Burst makes a servant stagger for .8 s and breaks the guard of a Door for 3 s.

## 4. Cores (designed, NOT built)
Six slots per hero, 2 and 4 pieces, no numbers on single pieces. The list for the user:

| Set | 2 pieces | 4 pieces |
|---|---|---|
| Echo | +7% ATK | Every 4th shot fires a copy for 100% damage and gives +8% Fire Rate for 5 s, up to 2 times |
| Overload | +7% DEF Pen | 6 s of hits charge the enemy: a blast for 240% ATK, and it loses 12% PEN RES for 5 s |
| Big Shot | +16% Crit DMG | Half as many shots, each 220% damage, +15% DMG, counts twice for marks |
| Close Call | +8% Close DMG | Every second within 10 m: +6% DMG, up to 5 times. A hit costs 2, a dash through an attack gives 2 |
| Relay | +15 HP, +40 DEF | Swap out within 3 s of a skill: the next hero gets +16% DMG for 8 s, a full magazine and 10 energy. Every 12 s |
| Deep Brand | +6% Crit Rate | The wearer's marks last 3 s longer. A teammate's Burst on them sends out a wave for 110% ATK. Every 4 s |
| Vigil | +60 DEF | Healing and blocked hits store charges. With 3, the next hero who comes in gets a barrier of 25 HP |
| Splinter | +8% Long DMG | When an enemy with a Crystal dies, the Crystal flies to the next one for 100% ATK and stays there |

Expected: 4+2 pieces give a damage hero about +30%, a full team about +45%.

## 5. Left out
Enemy Crit and PEN; choosing between talents (all three are active); cores, clothes, gems.
