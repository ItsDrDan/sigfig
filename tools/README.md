# Sig Fig Sleuth checks

`NODE_PATH=/path/to/node_modules node tools/check-deeplink.js` (needs Playwright): deep links at phone and desktop sizes.

`node tools/check-mathfmt.js [n]` (default n = 300 per topic): runs the page's script in Node (no browser), generates questions in every topic for CHEM 3A and CHEM 1A, and puts each solution through the page's `mD()` (shared `games/brand/mathfmt.v1.js`), alone and in the Skill Check Prep form. Fails if `ddMath.verify()` says the wording changed, if a centered equation is empty or holds block content, if anything is italic (no algebra variables in this game), or if a worked subtraction (volume delivered, displacement, mass by difference) is not centered. Needs the `games` clone next to this repo.

Changelog: 2026-12-08 OpenStax-style worked lines: in solutions, "26.46 − 8.53 = 17.93 mL" and "70.2728 g − 59.7820 g = 10.4908 g" sit on their own centered line. Display only.

2026-12-09 "📋 How we solve it in class" cards (shared `games/brand/methods.v1.js`, `meas.*`): each worked answer ends with a closed card of Dr. Dan's class steps, picked by `methodId(q)` from the topic and tag. It sits outside `mD()`, so the equation check sees the same wording.

2026-12-09 Multi-step worked answers follow the YouTube "Order of Operations and Rounding" method: PEMDAS (top and bottom of a fraction as if in parentheses), write each step's calculator number and underline its last significant digit, keep going, and wait until the end to round. Same wording in steps, hint, early-round note, rules sheet and the Exp 1a density-by-displacement answer. Answers unchanged.

2026-12-09 Underline fix: when the last significant digit is a trailing zero the calculator drops (37.373 + 4.207 = 41.58 good to 3 decimal places; 59.6 + 27.4 = 87 good to 1), `ulDigit()` now writes the zero back in and underlines it (41.58<u>0</u>, 87.<u>0</u>) and adds "(the calculator drops that zero; write it in)". Answers unchanged.

2026-12-10 Underline count fix: multi-step draws where the digits up to the underline do not equal the stated sig figs (a carry like 9.997 good to 1 decimal place, a leading-zero underline like 0.087, or 9.99 → 10) are skipped (`ulCount()`); 0 of 6,000 now vs 12 before. The Exp 1a density answer underlines the last digit of V. Answers unchanged.

2026-12-18 v2.0 🔁 Replay (shared `games/brand/replay.v1.js`, `ddReplay`; first pilot with Holy Moley!). A missed first try is saved as its question kind (`topic|tag`) and comes back as a new question of that kind in 🔁 Review after 18 hours, then 3 days; 2 right answers fix it, then one 7-day check-up. Practice mixes in a due one from the chosen topics every 4th question. New "🎯 Your skills & mistakes" panel (day streak, Review button, skill bars from the last 10 first tries per topic), "✅ You can now" summary after Skill Check Prep and Review, no-repeat picks for equipment names and exact/measured numbers, a tour step for the panel. Saved per class in `localStorage` `ddReplay.sigfig.3A` / `.1A`; Reset my progress clears it too. The game works the same if the file does not load (it tries `../games/brand/replay.v1.js` if the live URL fails).
