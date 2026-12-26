# Round 27

**Priorities** — stun crash, missing controls, then reliable retries and results. No paid art, forced tutorials or tactical tips.

## 1. Retry stage 9

“Again” already retries 9 (run.js:29). Remove the destructive rewind (run.js:17) from both pages (pages.js:48,78). Offer “Retry stage 9” and “Leave · stage 9 saved”. Save each new offer, then the chosen deck. Retry at full health.

P1 contradicts itself because shots and skills continue 1,600 ms past timeout (rush.js:27–30, game.js:20–24). Freeze outcome, count and stats after the final legal tick. Hide the fight HUD behind results. Say “Time ran out with 1 enemy left.”

Risk — Prevent double payouts on reload.

## 2. Missing controls

P2’s 71% floor (view.js:3,8) and left Pause (style.css:82) suggest touch. A key or mouse can override startup detection (input.js:2,6,8), but keyboard mode still draws the missing timer and boss bar (hud.js:6–12). After painting the world (view.js:56–60), hud.js:3–4 buffers buttons and text. A null drawing context or exception before copying leaves just the world and DOM buttons.

Log the failing draw, recreate the HUD canvas on loss and fall back to direct drawing. Detect menu touches before play, rebuild hit areas before the first tap, and offer “Show touch controls” in Pause.

Risk — Unconfirmed. Test rotation, resume and external keyboards.

## 3. Motion

Crossfade pages over 160 ms. Save once, lift the chosen card 8 px over 90 ms, then fly its icons into the deck over 220 ms. Light both family steps. Reduced motion gets instant changes.

Risk — Lock repeat taps until handoff.

## 4. Help and rewards

Each mode’s info sign opens a scrollable 460×260 sheet covering goals, clock, carryover, failure and rewards. Keep a receipt until Continue. “Stage 4 cleared. You earned 8 coins and 16 XP. You now have 304 XP. Reaching 300 unlocked cores. See your three new sets in Heroes.”

Risk — Separate permanent unlocks from cards that last one chapter.

## 6. Expedition movement

Use two 1,760-unit arenas, one per wave. Start locked. Clearing wave one clears hazards, dissolves the right gate over 300 ms and shows “Scene 2 →”. Run 350 units across the quay and 150 inside (1,500 ms from gate at base speed). Follow continuously, change props and platforms, close behind, settle camera over 350 ms, then spawn. Pause the shared 60-second clock, cooldowns and effects between fights. Carry health and ammo. Hard stages keep their second-wave elite and four choices. Boss stages stay single, including companions.

Risk — Count future enemies and finish only in the final arena (rush.js:27–28). No midstage saves.

## 7. Story

Show conditions before entry and tick them at results. “Finish for 1 star. Earn another if nobody falls and another for finishing in 1:35 or less. Either bonus gives 2 stars. Both give 3.” Use each stage’s target (stage.js:132).

Risk — Show fractions near cutoff to avoid rounding errors.

## 8. Opening

Pan across the quay for 600 ms. Rhea lands and shoulders her pistol over 700 ms. Hold “The Silent Quay · Rhea, Dawn Cadet” for 900 ms, then reveal movement. Tap skips just this shot.

Risk — Start lesson timers after the reveal.

## 9. Screens at 844×390

Reuse paintings and icons. Set 17 px labels over dark washes. All targets ≥44 px.

**Harbour.** Below a 52 px wallet strip, label the ship Expedition, tower Challenge and arch Story. On the quay, label Rhea Heroes, bag Shop, crossed swords Versus and target Training.

**Expedition.** Six chapter flags span the sky. Numbered footprints wind toward the boss within the left 490 px. Right caption reads “10 stages. Fight for up to 60 seconds each. Choose a card before each stage.” Show chapter totals. Anchor team and Start below.

**Challenge.** Arc four boss portraits over the left 260 px. “Four scenes share 3:30. Health carries over. Before scene 3, fallen heroes return and everyone has at least 60% health.” Update numbers live. Show scene number and 3:05 instead of P3’s “185” in combat. Rules occupy the right. Pin points, coins on victory, team and Start below.

Risk — Keep labels fixed when replacing paintings.

## 10. Frozen picture

P3–4 show “Stunned”. The Long stuns penalty sets 1.5 s (challenge.js:108, stun.js:16). When the hit pose ends by 340 ms (moves.js:4,16), stunfx.js:44–45 subtracts remaining time from 1 second, indexes a negative frame and throws before menu.js:123 schedules another draw. I reproduced this in isolation and verified that max(0, stunFull − stun) fixes it.

Risk — Test loaded art at both durations. player.js:7–9 disables movement normally during stun.

## 11. PC

Remove the 46% full-height overlay (style.css:146). Fit the entire boss in a round inset using the smaller scale factor (menu.js:5 currently crops). Cap content height at 560 px.

Risk — Check p5’s empty expanse and tiny trail at desktop zoom.

## 12. Rules

Switch between Penalties and Pacts. Scroll named icons along a rope. Tap to inspect, then adjust with −/+ or “Take pact”. “Penalties make fights harder. Every 4 penalty points allow 1 pact, up to 3. Pacts trade a drawback for a benefit.” Show “Enemy HP +25% · 1 point” and “Close range · 2 points. Within 6 m deal 15% more damage. Beyond 10 m deal 45% less.”

Risk — Preview dependent removals and explain locks before changing totals.
