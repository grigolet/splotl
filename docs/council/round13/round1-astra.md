# Round 13 · Give the shooter seven seconds

**The first lesson** — Oren cuts a Crystal. Tali fires until the Wound slash lights up and casts Mend, even at full health. Rhea casts Sunstroke and holds Fire. Watch the little gold star fill, empty and fill again under the same two marks. The second Double Burst is the lesson.

**The rhythm** — Repeat every 10 s. Oren gets 0–1.5 s, Tali 1.5–3 s and Rhea 3–10 s. For each support, tap the lit ultimate button when available, then use the skill. For a DPS, swap normally and use skill before ultimate to power up the whole cast. The first support's blessing has exactly seven seconds left when Rhea arrives. Against a moving boss, switch as soon as the mark is ready or stay for a missed shot.

## A · A hit the player can check

| Hero | Base ATK | HP | DEF |
|---|---:|---:|---:|
| Rhea | 90 | 105 | 10 |
| Oren | 90 | 110 | 15 |
| Tali | 90 | 120 | 15 |
| Ilvara | 90 | 100 | 10 |
| Nyra | 90 | 130 | 15 |
| Lumi | 90 | 90 | 10 |

Daybreak, Worldender, Facet, Reed, Tidepiercer, Wraith Lantern and Prism Halo each add 10 flat ATK, zero HP, DEF or secondaries. Heroes start with 20% [Crit], +100% [Crit DMG] and zero other bonuses. All have the same attack budget so a weapon swap has a clear price in shots and marks. Boss DEF is 20 on Bell and Dummy, 25 on Gulp, 30 on Monolith and Crab. Stage foes have 10, elites 20. Enemy attacks use their printed damage as base, zero Pen and no crits.

`Hit = (hero + weapon ATK) × coefficient × (1 + ATK%) × (1 + Damage) × (1 + Vulnerable) × Crit factor × (100 − max(0, DEF − Pen))/100`

- Percentages use fractions. Add all contributions to a named bracket before multiplying. [Crit] is a chance per packet. Factor is 1 normally, 1 + [Crit DMG] on a crit, or 1 + chance × [Crit DMG] in the preview. Keep fractions for HP and score. Round displayed totals to nearest integer, halves up.
- Clamp final [ATK] bonus to 0–100%, [Damage] to −50…+200%, [Vulnerable] to 0–50%, [Crit] to 0–100%, [Crit DMG] to 0–200%, [Pen] to 0–50 and [DEF] to 0–70. Flat [HP] changes precede percentage bonuses (cap +50%). Healing cannot exceed max HP. Shields prevent the whole hit before damage.
- [Rate] adds up to +80%. Shots/s = printed rate × (1 + Rate), then apply Big Shot. Keep fractional shot progress per wielder, paused away. Start ready, no free shot on return. A volley counts once. Resolve at 60 Hz in player and then projectile creation order.
- [Close] at horizontal separation ≤500 world units, [Long] above 500. For aimed projectiles check shooter and intended target centres at release, using the struck target at impact for unaimed shots. The matching bonus adds to [Damage] on all packets from that action. Skip Ground/Airborne. Jumping to dodge should cost aim time only.
- Direct weapon contacts add one [Damage] adjustment. Natural weak +30%, exposed non-weak while dizzy +20%, armour −30%, body 0%. A Crystal hit turns armour into body. Closed gates, invulnerability and fully blocked hits stop damage and marks. Other packets use body. Replace old weak, guard, buff and mark multipliers. Keep boss state transitions.
- Record attack stats and owner at launch, including for delayed pulses. Evaluate marks, target DEF, part and target conditions at impact. Spells and area attacks use the original caster position and each victim's position when first hit to determine range. A Burst inherits its shot's stats, rolls separately and uses live marks. [Power] means the printed coefficient, never another bonus bucket. [Heal], [Time], [Energy], [Guard] and [Control] are utility labels.

**Free tuning.** Ten points per hero from the start, max five per line, free reset and two saved spreads per loadout. One point buys +2% ATK, +4 HP, +2 DEF, +2 Pen, +3 points Crit, +6 points Crit DMG, +3% Close or Long, or +2% Rate. Show wasted points and expected normal, critical and Burst numbers on a chosen target. Default five Pen, five Long.

Compare five Pen and five Crit against five Long and five Rate. For continuous unbuffed fire at range, per 100 base per second, the first gives 108 against 30 DEF (100 × .80 × 1.35), the second 106.26 (100 × .70 × 1.15 × 1.10 × 1.20). Against 10 DEF they give 135 and 136.62. At close range the latter falls to 118.8 against 10 DEF. Rate also misses spell damage. Take the same five Pen and compare five Crit with five Crit DMG. Before DEF, normal expected multipliers are 1.35 and 1.26. Under Dream Hour and three Haunts they flip to 1.96 and 1.975. This is a reason to save a second spread for a different trio.

**Worked hit.** First half, Bell, starter defaults, Mend, Cut Glass, Sunstroke, Crystal and full Wound, no ultimates. A critical Daybreak Double Burst deals 100 × 1.20 × 1.30 × (1 + .15 Long + .12 Crystal + .20 Sunstroke + .20 Sunburst) × 1.12 × 2 × .90 = **525.21**. Its crit chance is 30% with Rhea's pair. The bullet that filled the star is separate.

**Ten layers.** In score fights give the bar a visible par of 40,000 Bell, 36,000 Gulp, 32,000 Monolith or Crab, 50,000 Dummy. Each layer is a tenth. At 4,100 damage on Bell show ×9 and 97.5% fill. Carry overflow through layers and animate a trailing chip. At ×0 keep scoring excess to 60 s with a gold +score counter. Put “60 s score” beside the bar. Real HP fights use actual maximum and die at zero. Version records and recalibrate medals after bot runs.

## B · Four marks, one spender

| Weapon class | Mark and icon | Live rule on this enemy |
|---|---|---|
| Needle · Tidepiercer, Reed | Wound, teal slash | 2 stacks, each +6% [Vulnerable] for all friendly attacks |
| Spirit · Wraith Lantern | Haunt, violet flame | 3 stacks, each +5 points [Crit] for friendly attacks |
| Glass · Facet, Prism Halo | Crystal, pink shard | 1, all friendly attacks +12% [Damage]. Auto-aim for its 52-unit circle to bypass armour |
| Artillery · Daybreak, Worldender | Burst, gold star | 12 charges. At 12 spend 12 and fire a Burst. Carry surplus |

Each side keeps one set per target. Refresh that kind to 10 s on every application, including at cap. All stacks expire together. New Crystal replaces position, anchored to the struck part. Count Wound, Haunt and Crystal as preparation, even at one stack. Treat an application as lasting until just before the expiry step. For each contact first resolve the weapon hit, then apply its mark, then test Burst. A Burst deals [Power] 80% ATK to that target plus 20% ATK per distinct preparation kind, counting at most two. Show **Double Burst** at two or more. Only the star empties. Display the Burst total separately. Among damage packets, only the original weapon contacts listed on a card can mark or advance weapon counters. Cut Glass places marks directly. Burst, splash, spell and core damage cannot trigger another hit.

Any wielder can do this. Only direct Artillery weapon hits can detonate. Heroes can speed up their equipped class, never substitute another mark. In the coach, try swapping Rhea to Facet and Oren to Daybreak. The star moves to Oren. The DPS bonuses stay with Rhea.

## C, D and E · Player cards

Italic is the simple line. The rest is the expanded text. Print the following common rules in the detail view and substitute values from the same data used by combat.

**Every card.** Each point listed for Crit, Crit DMG, DEF or Pen adds directly to that stat. Skills recharge in 10 s from cast. Each living hero starts with 100 [Energy], gains 5/s even while waiting, caps at 100 and spends 100 per ultimate. Casts allow shooting and movement. A lit button beside a waiting portrait swaps and casts atomically. Check life, control, readiness, target and the usual 0.8 s swap lock first. Resolve swap, skill if pressed on the same step, ultimate, then fire. A later skill cannot improve an ultimate already cast. On failure spend nothing and stay put. Normal swap protects for 0.3 s, ultimate for 1 s, take the longer remaining time. Animation never delays a second input. Targeted casts require a target. Untargeted buffs and Mend always work.

**Who keeps it.** “Gift” means both other heroes in your own trio. DPS heroes receive the printed offensive bonus. Support heroes receive half, including talent additions. The giver gets none. Healing, protection and enemy effects use full values. Show the actual recipient numbers on tap. All durations keep running after a swap, including placed attacks. One copy per named effect, recast refreshes, different names add by tag. No internal cooldown unless printed. Permanent talents and pairs apply to their owner while equipped, never stack and use no timer. Counters survive swaps. A fall ends personal buffs. Already cast gifts and attacks finish. Revive with zero Energy.

### Rhea · DPS · Dawn Cadet

- **Sunstroke · skill.** *Fire a ray and keep shooting harder.* Gain +20% [Damage] for 7 s before the ray hits. Deal [Power] 140% ATK once to each enemy along a 1,700-unit ray, half-width 30. It crosses platforms and stops at closed gates.
- **High Noon · ultimate.** *Leave a burning sun over the enemy.* The sun follows your target for 4 s. At seconds 1, 2, 3 and 4, deal [Power] 80% ATK to each enemy within 220. If the target falls, the sun stays where it last burned.
- **Long Shadow · talent.** *Finish stronger.* Gain +10% [Damage] from second 30 of a score fight. In health fights use the target's HP before each hit instead. The bonus starts at half HP or less.
- **Sunburst · talent.** *Make the gold star hit harder.* Your Burst packet gains +20% [Damage]. The shot filling the star keeps its usual damage.
- **First Light · Daybreak.** *Your Bursts crit more often.* With Daybreak gain +10 points [Crit] on your own Bursts. This works even on an enemy with no preparation.

### Oren · Support · Palace Glazier

- **Cut Glass · skill.** *Put your weapon's mark on the enemy and help the next hero shoot faster.* Place one Crystal on the near side with Glass. With Needle place two Wounds, with Spirit three Haunts. With Artillery prime the star by four, stopping at 11. Give +20% [Rate] for 10 s.
- **Rose Window · ultimate.** *See a chance for a critical hit in every pane.* Give +20 points [Crit] for 10 s. Every pellet, spell pulse and Burst rolls its own chance.
- **Clear View · talent.** *Shoot faster against a marked enemy.* Cut Glass gives another +10% [Rate] while the aimed enemy has any preparation. Check before advancing shot progress. Lose only this extra part when the mark fades.
- **Good Glass · talent.** *Your marks last through a late swap.* Your preparation applications set [Time] to 12 s. A shorter refresh keeps the longer remaining time.
- **Fine Cut · Facet.** *Make the target easier to hit.* Crystals placed by you with Facet have radius 72 instead of 52. This includes Cut Glass and lasts until the Crystal expires or moves.

### Tali · Support · Shrine Keeper

- **Mend · skill.** *Heal the weakest hero and bless the others' attacks.* Restore 32 [HP] to the living hero with the lowest HP fraction, first team slot on ties. Their portrait glows. The talisman gives +30% [ATK] for 10 s even when no healing is needed.
- **Sanctuary · ultimate.** *Protect everyone while the others hit harder.* All three gain 25 [DEF] for 10 s. Give +20% [Damage] during the same 10 s. Both follow the team anywhere.
- **Warm Welcome · talent.** *Heal the hero who replaces you.* On a voluntary swap from Tali restore 12 [HP] to the incoming hero. Once per 6 s, spent only on actual healing.
- **Sturdy · talent.** *Start with more health.* Your trio gains +15% maximum [HP] at entry. Apply after tuning and keep through falls and revives.
- **Paper Chain · Reed.** *Your rings carry a little healing.* With Reed, completing the eighth hit restores 5 [HP] to the weakest living hero, using Mend's tie rule. Once per 3 s, including while a ring is still flying after a swap.

### Ilvara · DPS · Crimson Empress

- **Crown's Verdict · skill.** *Raise your attack and strike the target.* Gain +20% [ATK] for 7 s. Immediately strike one enemy with the crown for [Power] 140% ATK. The increase applies to the strike and any sword summoned during it.
- **Final Decree · ultimate.** *Drop a golden sword that keeps striking the ground.* Follow the target for 0.5 s. Deal [Power] 240% ATK in radius 240, then 20% ATK in the same fixed circle 1, 2, 3 and 4 s after impact. Each enemy can take each hit once.
- **No Mercy · talent.** *Hunt prepared enemies.* Gain +6% [Damage] on all your hits against a target with Wound, Haunt or Crystal. One stack of any is enough. More kinds do not increase this bonus.
- **Blood Tax · talent.** *Different marks raise the value of a critical Burst.* Your Bursts gain +10 points [Crit DMG] per distinct preparation on the target, up to +20. This raises the size of critical hits only.
- **Empress's Toll · Worldender.** *Plasma Bursts hit harder.* With Worldender your Burst gains +10% [Damage]. Add it to No Mercy when both apply. Nearby splash is unchanged.

### Nyra · Support · Moon Oracle

- **Moon Veil · skill.** *Block a hit and help the others hit harder.* For 3 s the crescent blocks the next damaging hit to your active hero [Guard]. Give +20% [Damage] for 10 s. Breaking the crescent leaves this gift intact.
- **Full Moon · ultimate.** *Heal the trio and raise the others' attack.* Restore 24 [HP] to each living hero now. Give +20% [ATK] for 10 s. This multiplies with Moon Veil's [Damage].
- **Moonlight · talent.** *Make the veil stronger against prepared enemies.* Moon Veil gives another +10% [Damage] against targets with at least one preparation. Check on each hit for the rest of the original 10 s.
- **Second Dawn · talent.** *Bring one hero back.* The first Full Moon cast with a fallen ally revives the first fallen portrait in team order at 35 [HP] after healing. Once per fight. The revived hero receives the gift.
- **High Tide · Tidepiercer.** *The water drill heals your trio.* The first damaging hit of each Riptide restores 4 [HP] to each living hero. The two remaining drill hits cannot heal again.

### Lumi · Support · Dream Witch

- **Dream Hour · skill.** *Slow danger and help the others land critical hits.* Slow the targeted enemy's motion, attack clock and its airborne projectiles by 35% [Control] for 3 s. Give +30 points [Crit] for 10 s. Real time governs all effect timers.
- **Endless Night · ultimate.** *Put one enemy to sleep and speed up allied fire.* Pause that enemy's motion and attack clock for 2 s [Control]. Damage does not wake it. Existing projectiles continue. Give +20% [Rate] for 10 s. Sleep takes priority over slow while both run.
- **Nightmare · talent.** *Critical hits during Dream Hour deal more damage.* Add +20 points [Crit DMG] to the 10 s gift. This lasts beyond the slow and affects every enemy.
- **Sweet Escape · talent.** *Dodge with Lumi to help the whole trio recharge.* When Lumi earns a clean dodge, give every living hero 8 [Energy] immediately, once per 8 s. Excess is lost. No dash required.
- **Night Shift · Wraith Lantern.** *Build Haunt faster.* With the Lantern each outward flame adds two Haunts instead of one. The cap stays three and the return still adds none.

### Weapon cards

Rates count volleys. Unless stated, hit the first enemy once. Count shots at release and hits on damaging contact. “Passive” below uses the same counter as the named special when applicable. Read the linked mark rule in B as part of each card.

- **Daybreak · Artillery.** *Hold Fire and every twelve hits make a small sun.* Fire 6 straight rounds/s for [Power] 20% ATK each. Each hit adds one [Burst]. **Sun Round** turns the next round launched at 11 charges on the aimed enemy into a small sun that crosses platforms. It still needs to hit to fill the star. Closed gates stop it.
- **Worldender · Artillery.** *Three slow plasma hits fill the star.* Fire 1.5 balls/s for [Power] 80% ATK each. Direct hits add four [Burst]. **Supernova** is the passive. At impact or after 1.7 s explode in radius 120, or 230 on a detonation. Other enemies take 60% of the ball's coefficient once. Clear ordinary airborne enemy shots inside. Splash cannot fill a star.
- **Facet · Glass.** *Every third hit makes a weak point.* Fire 2.5 glass bolts/s for [Power] 50% ATK each. **Set Stone** counts landed bolts across targets. Hit three places one [Crystal] at contact and resets the count. Misses leave the count intact.
- **Reed · Needle.** *Hold Fire to wound two enemies in a line.* Fire 8 rings/s for [Power] 16% ATK per enemy. Each passes through one enemy and can hit a second once. **Steady** counts rings hitting at least one enemy. Every eighth successful ring applies two [Wound] to each enemy it hits. Reset on its first contact.
- **Tidepiercer · Needle.** *Every twelfth shot is a drill that opens wounds.* Fire 12 needles/s for [Power] 9% ATK each. **Riptide** replaces shot twelve with a drill. On contact deal three hits of 9% ATK at 0, 0.1 and 0.2 s to that enemy. Each adds one [Wound]. A missed drill still resets the counter.
- **Wraith Lantern · Spirit.** *Twin flames seek the enemy and leave a better chance to crit.* Send 2.5 pairs/s. Each flame deals [Power] 15% ATK and adds one [Haunt] on first contact. **Soul Vortex** turns it back once after 0.36 s. A second contact deals 10% ATK with no mark. Flames expire at 3.2 s.
- **Prism Halo · Glass.** *Keep the beam on target to send out a crystal ring.* The beam reaches 900 through platforms and deals [Power] 10% ATK up to 10 times/s. **Halo** adds a ring every tenth beam hit. Deal 12.5% ATK once outward and once returning after 0.5 s. Place one [Crystal] on its first contact only.

### The four existing cores

Choose one per trio. Core copies never advance counters or duplicate effects. All use their attacker's formula.

- **Echo.** *Every fourth volley fires again.* Count separately per hero. Copy its direct attack at 130% of the original [Power] immediately, including extra projectile hits and splash, with independent crit rolls. No mark, heal, shot clearing or Burst from the copy.
- **Overload.** *Land enough shots for an extra hit.* The first damaging contact per volley adds 1 / printed volleys per second to a shared gauge. At 8 spend 8 and deal [Power] 110% ATK to that enemy using that volley. Keep overflow across swaps.
- **Big Shot.** *Half the shots, heavier hits.* Halve effective fire rate. Multiply weapon [Power] by 2.4, including secondary contacts. Mark counts and Burst coefficients stay fixed.
- **Close Call.** *Dodge just in time and fire back.* A clean dodge gives the active slot +80% weapon [Damage] for 4 s, including through swaps. Excludes Bursts and spells. Once per 8 s per trio.

**Clean dodge.** On each hostile attack's first active step, or a projectile's nearest pass, test its danger shape against the player's hurtbox from 15 steps ago and the current one. Require old overlap, current miss, same hero, voluntary movement or stance change, no invulnerability or shield, and no contact with that attack so far. For moving shots use the first step relative distance stops shrinking and the preceding closest sample. Count each attack ID once. Running, either jump and crouching all qualify. Replace “dash” warnings with “run” and give columns at least (half-width + hero radius + 40) / 332 seconds of warning.

## F · Phone layout

Oldest at left. Drain each outline clockwise, put a stack number inside, refresh in place, remove on expiry and close gaps. Tap a square in training for the contributing talent, recipient and exact arithmetic. A single cast has one square. Show linked talents as small corner symbols and a shorter shield or control timer as an inner rim. Dim a conditional bonus when unavailable. Clockwise sub-rims stop when spent. Permanent stats and instantaneous events have no countdown. Personal effects stay visible with the owner's colour while waiting.

| ID | Icon | Seconds | Max | Owner or recipient |
|---|---|---:|---:|---|
| ray | ray | 7 | 1 | Rhea |
| noon | sun | 4 | 1 | Rhea's area |
| cut | cut shard + eye | 10 | 1 | Oren gift, Clear View |
| rose | rose window | 10 | 1 | Oren gift |
| mend | paper charm | 10 | 1 | Tali gift |
| haven | shrine roof | 10 | 1 | trio + gift |
| verdict | crown | 7 | 1 | Ilvara |
| decree | sword | 4.5 | 1 | Ilvara's area |
| veil | crescent + drop | 10, inner 3 | 1 block | Nyra gift, Moonlight + active slot |
| full | full moon | 10 | 1 | Nyra gift |
| dream | eyelid + star | 10, inner 3 | 1 | Lumi gift, Nightmare + enemy |
| night | sleeping moon | 10, inner 2 | 1 | Lumi gift + enemy |
| close | bent arrow | 4 | 1 | active slot |
| echo | double bullet | until volley 4 | 3 | current wielder |
| over | coil | until discharge | 8 gauge | trio |
| heavy | cannonball | equipped | 1 | trio |
| safe | shield outline | 0.3 or 1 | 1 | active slot |

Hard maximum six casts, one core, one safety square. Display Overload's integer floor and a fractional rim. Use the existing enemy row for the four timed marks, including stacks, and the fire button for shot counters. Long Shadow, No Mercy, Blood Tax and pair conditions light the existing hero or weapon emblem when applicable. The damage breakdown lists every active modifier. No timed effect waits in a hidden queue.

## G · Can it hit the ratios?

A continuous-fire estimate, **not a bot run**. Use Bell body, no dodges or travel loss, 5 Pen and 5 Long each, signature weapons, Echo, full maintained preparation and every return connecting. Approximate away the opening setup, short gaps, integer shot boundaries and end truncation. Give every hero six skill casts, three ultimates. Average the first and last half for Long Shadow. Use 30 s with ult gifts and 30 s without. During each half allocate 4.5, 4.5 and 21 s to the listed heroes, or all 30 solo. Average a solo shooter's 7 s skill over 10 s. Treat other DPS visits as fully buffed. This slightly understates solo spell damage.

For each hero in each half, take expected damage K per 100% ATK from A. Multiply by field seconds × Rate factor × weapon coefficient per second including Echo (Daybreak and Worldender 1.59, Facet and Lantern 1.65625, Reed 1.696, Tidepiercer 1.845 since Echo catches every drill). For Artillery add field seconds × Rate factor / 2 × Burst coefficient × K recalculated with Burst bonuses. Each DPS adds 3 × 1.4 × K, plus 3 × 3.2 × K in the ultimate half. For example, starter Rhea without ult gifts has K = 100 × 1.30 × 1.52 × 1.12 × 1.20 × .90, including an averaged +5% from Long Shadow. Her 21 s of shots yield 10,375, Bursts 4,799 and rays 1,004. Her other half adds 24,234. Oren and Tali add roughly 5,546.

| Team in rotation order | 60 s estimate | Starter index |
|---|---:|---:|
| Oren, Tali, Rhea | 45,957 | 100 |
| Nyra, Lumi, Ilvara | 49,803 | 108 |
| Nyra, Lumi, Rhea | 48,272 | 105 |
| Nyra, Lumi, Oren | 24,767 | 54 |
| Same, Oren borrows Daybreak | 27,664–28,176 | 60–61 |
| Rhea alone | 20,736 | 45 |
| Tali, Ilvara, Rhea | 37,377 | 81 |
| Tali, Nyra, Ilvara | 39,276 | 85 |

The borrowed rifle row allows zero to two extra Bursts from Cut Glass (6 × 4 charges / 12, worth about 256 each averaged across both halves). The upper end narrowly misses the target. Across all six support pairs and both signature DPS, 39,276–49,853, so the weakest reaches 79% of the strongest. The duplicate Needle pair can switch one to Prism. With Ilvara then Rhea, changing the single support spans 34,907–38,056. The third support brings half-strength gifts to other supports and no offensive spell, even with a borrowed rifle. These are sample rotations, not bounds on optimized play.

## H · Versus

Keep Duel's 120 s, walls at 80, and Relay's scoring, throwing and 6 s respawn. Each player's own roster receives gifts. In single-hero Relay, redirect a support's gifts to self at the support rate. Friends share target marks only. Keep the existing nearby Relay heal at 70% of the reduced amount, once per cast per ally within 420, no forwarding. Clear marks on KO, retain on swap. Respawn clears timed effects and starts at zero Energy.

- Start at zero Energy, +5/s. Apply ×0.17 after formula to all damage. Cap each attacking player's whole volley including Echo, splash and Burst at 28 per victim, skill at 28, entire ultimate at 45. Keep a remaining budget per cast and victim. No weak or armour zones on people. Crystal retains its bonus.
- Preparation and star last at most 5 s. Cap Wound at +6% total, Haunt +10 points, Crystal +6%. Cap Crit at 65%, Crit DMG at +120%, DEF at 35, Close Call at +25%. No projectile deletion against players.
- Half all heals, Sturdy +8% HP, no revival. Sanctuary +10 DEF. Veil absorbs up to 12 final damage once. Swap protection 0.2 s, ultimate protection 0.35 s. Keep the 0.8 s lock.
- Dream slows motion only by 15% for 1 s. Sleep becomes a 25% movement slow for 1 s. Strongest wins, no stacking. Keep firing, swapping and throwing. Enemy control cannot interrupt a catch.

## I · Three ways this can fail

1. **A fast swap beats the intended rhythm.** Stored counters and instant Cut Glass may make two 0.8 s visits optimal. Compare the fastest legal rotation, 1.5 s visits and human play on Bell. If the fastest wins by over 5%, move Clear View's extra Rate to the first landed weapon hit after casting.
2. **Armour makes Glass mandatory.** Test all twelve signature trios on Crab and Monolith with auto-aim and the same dodge script. If any fall below 70% of the best there, reduce the armour penalty first. Keep the Crystal easy to see.
3. **Ideal scores hide survival and gear extremes.** Sweep the four cores, off-class weapons, missed returns and death rates before setting medals. In particular test Tidepiercer's drill with Echo and three supports carrying Artillery. Compare against the same tuned starter team. If three supports exceed 60% consistently, lower their gift share first and leave their healing alone.
