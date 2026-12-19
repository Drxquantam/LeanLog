# Lean Log: feature details

This is the screen-by-screen reference. For the overview, see the [README](../README.md).

## Screens

- **Today** (default): the date, today's workout from the rotation (no picker), chips for planned cardio and abs, and a progress bar of logged sets. Each exercise shows its target, a "Last: … on Mon 9 Nov" hint (or "Start: 20 kg × 10" before any history), set rows with kg and reps, and a ✎ button to change the exercise, its sets and target, or remove it. **Add exercise** sits under the list. Below that: + Set / − Set / Copy last, a PR badge, Finish workout, a rest timer, the cardio card (HIIT and walk), daily numbers (steps, calories, protein, weight, notes) and an Up next card.
- **Calendar**: a Monday-first month view. Each day shows a CS / BB / LT / OFF tag styled as done, partial, planned or missed, with dots for HIIT done (coral) and steps goal hit (mint). Tap a day to open a detail sheet, then **Open day** for the full editor. Past days can be edited.
- **Progress**: Strength (top set, estimated 1RM or volume per lift, plus workouts per week against a target of 6), Body (weigh-ins, a 7-day average, change since start, weekly rate and a pace chip) and Cardio (14 days of steps and calories, HIIT per week against a target of 2).
- **Plan**: view-only. It lists the next 8 days in rotation order with each day's exercises. Exercises are changed inside a day's workout, not here.
- **Profile**: your 3D gym card, current and best streak, total workouts, this week's count, a new quote every day, and the card ladder. Tap your name to edit what's printed on the card. The gear icon opens **Settings** (daily steps/calorie/protein targets, rest timer, JSON export and import, demo mode).

## Charts

Hover with a mouse, or tap on a phone, to see the details for any point or bar. Tap outside the chart to close it. Keyboard users can focus a chart and use ← → to move between points.
- **Strength:** the date, the value with its unit, every set from that session, sets and volume, and the change since the previous session.
- **Body:** the 7-day average and that day's actual weigh-in.
- **Steps and calories:** the exact number, plus % of goal or how far over/under target.
- **Weekly bars:** the count and how far it is from the target.

## Voice logging

- **Mic button** on any workout day (bottom right), small when idle. One tap listens for one command: it grows into a black pill with a live waveform and a stop button, and shows the words as they're heard. The exercise being filled is highlighted with its target muscle, and the screen is kept awake (Wake Lock) while voice mode is on.
- **Waveform:** on desktop it follows real mic loudness. On phones it follows the speech engine hearing you, because reading the mic a second time stops Android recognition.
- **Commands** (`src/lib/voice.ts`, unit-tested): sets ("20 kg 10 reps", "bees kilo dus reps", "22.5 into 8", "flat press 20 10", "saade saat kilo barah"), "same again", "change last to 12 reps", "undo"/"galat hai", "next"/"agla", "finish workout", daily numbers ("steps 8500", "aaj ka weight 92.4", "2200 calories", "protein 150"), and questions:
  - "last weight on flat press?": the sets from last session
  - "what was the rep range last time?" / "kitne reps kiye the": last session's rep range and sets
  - "flat press PR" / "what's my best on incline" / "sabse zyada kitna": best set ever (including today) with its date and estimated 1-rep max
  - "incline press progress kya hai" / "how is my squat going": first vs latest session, spoken
  - "show lat pulldown progress" / "graph dikhao": opens Progress → Strength on that lift
  - "kitne sets baaki hai": sets left today

  PR, chart and progress questions work without a question word ("bench PR"). With no exercise named, they use the one on screen.
- **Numbers:** digits, English words, Hindi words (Roman and Devanagari, including saade/dhai/dedh/sava/paune and hazaar).
- **Exercise names:** today's workout is checked first, then every exercise in the library, with gym synonyms ("pec deck", "lat pull", "RDL") and common mishearings ("quote down" → pushdown). Words are compared by stem, so "angle"/"angled" and "crusher"/"crushers" match. If a library name is part of one of today's exercises ("leg press" vs today's "Angled leg press"), today's wins.
- **Switching exercise by voice:** naming an exercise logs to it. One that isn't in today's plan is added under **Also logged** (remove it with ×), and later sets without a name keep going to it. A name the app doesn't know asks: add it as a new exercise, or log to the one on screen.
- **Safety:** the browser's 5 best guesses are tried in order; nothing saves without a toast showing what was heard and what was filled (logged sets vibrate instead of talking; answers to questions are spoken); weights more than 50% off your history or reps over 50 are confirmed first; a weight without reps asks "How many reps?"; a lone number asks "weight or reps?"; a miss asks once to repeat, then stops. Every voice change has Undo.
- **Settings → Voice logging:** language (English/Hinglish `en-IN` or Hindi `hi-IN`) and spoken confirmations on/off.

## Muscle map

Every built-in exercise has a body part and target (`src/lib/muscles.ts`): e.g. lat pulldown → Back · lats (width), seated cable row → mid back (rhomboids & mid traps), face pull → upper back, incline DB curl → biceps long head. A day's exercises are grouped by body part in the order the workout reaches them.

- **Main and helper muscles:** each exercise lists the muscles it works hardest and the ones that help, e.g. seated cable row: mid back, helped by lats and biceps.
- **Body figure** (`src/components/BodyMap.tsx`): a small figure beside each exercise lights the main muscle solid and helpers lightly, from the side (front or back) that shows them best. Tap it for the full front and back view with names.
- **Day overview:** the top of the workout shows front and back figures with every muscle the day trains, and lists them once each.
- **Your own exercises:** a new exercise's muscle is guessed from its name (curl → biceps, "close grip bench" → triceps, "reverse pec deck" → rear delts, wrist/farmer → forearms…). The guess can be changed when creating it, or any time from its body map.

## Rotation and data rules

- **Rotation:** gym days cycle CS-A → BB-A → LT-A → CS-B → BB-B → LT-B and repeat, and the gym's off days (`Settings.offDays`, Tuesday by default) are always rest. On first open a setup screen asks which days the gym is off and what you're training today, and the rotation starts there (`Settings.rotationStart` + `Settings.startSlot`); it can be changed later in Settings → Gym schedule, and days already trained keep their workout. It is **progress-based**: a day you train keeps its workout for good; a gym day you **miss** doesn't move the rotation, so the same workout waits for you next time (the day screen says "You missed BB-A on Fri 13 Nov"); **Skip** on a day moves the rotation on without training it (undoable). **Switch** picks a different workout for today or a past day (`LogDay.pick`) and the rotation continues from it; after 2+ missed gym days the day screen offers "Restart from Chest A". Any set with a weight or reps entered counts the day as trained. Future days are projected as if you train every gym day from today, so the Calendar and Plan always match. Abs and cardio belong to the workout (abs on CS-A, LT-A, BB-B; HIIT on CS days; incline walk on BB days). Days before the start are never counted as missed. Data from older versions is re-labelled by date once on first load (`Settings.scheduleVersion`).
- `Settings` also stores `restTimer` (on/off) and `restSeconds` (default 90).
- Goal weight, start weight and height are no longer shown in the UI. "Since start" on the Body tab now measures from your first weigh-in, and the third stat shows your lowest weigh-in. The old fields stay in the data model so older backups still import.

## Logging behaviour
- A set counts as logged once reps (or seconds) are entered. If you enter reps with no weight, the weight from the placeholder is filled in, the way you would copy it on a paper log.
- Copy last replaces that exercise's rows with the last session's sets.
- The rest timer starts when a set first becomes logged. It has −15 / +15 / dismiss controls and vibrates when time is up, where the device supports it.
- **PR**: the best Epley e1RM of this session is strictly higher than every earlier session of that exercise. A first-ever session is not a PR, because there is nothing to beat yet. Timed holds don't get PR badges.
- Finish workout marks the day as done and shows sets, volume and the number of PRs. Reopen undoes it.
- Day status: **done** = finished, **partial** = sets logged but not finished, **planned** = today or a future day, **missed** = a past gym day with nothing logged.
- A workout for the weekly count is any non-rest day with logged sets or marked done.

## Weekly streak

`src/lib/weekly.ts`. Weeks run Monday to Sunday.

- **Goal:** set from Profile, 1 up to the number of gym days. Changes apply from the current week; past weeks keep their goal (`settings.weeklyGoals` keeps the history).
- **Hit:** workouts in the week ≥ the week's goal → the streak grows by one. The current week is never a miss until it ends.
- **Week Freezes:** start with 1, earn 1 for every 4 weeks hit in a row, hold at most 2. A missed week uses one automatically (shown as a snowflake); with none left the streak resets.
- **Breaks:** travel, sick, shaadi/family, exams/work or other, from up to 6 days ago, with an optional end date ("I'm back" ends an open one). Break days lower that week's goal in proportion (goal × days not on a break ÷ 7, rounded up); a whole week away is neutral. Break days don't break the daily streak either, show as "On a break" in the calendar, and Today shows a break note instead of the skip/shield choices. Workouts done on a break still count.
- **First week:** only counts the days from your first workout, so starting on a Friday doesn't cost a freeze.
- Today shows a one-line strip (streak, this week x/y, dots, freezes); Profile shows the ring, this week's days, the last 8 weeks, freezes, goal and break buttons.

## PR share cards

`src/lib/pr.ts` decides the PR: weighted sets by estimated 1RM (same as the PR badge), bodyweight sets by most reps, timed exercises by longest hold, always against every earlier session; cardio and first sessions never count. Tapping the PR badge opens `PRShare`, which draws a 1080×1920 card (`src/lib/prCanvas.ts`) in the Wrapped style: hazard tape, chalk dust, the exercise figure at the top of the rep with the working muscles in gold, the set, the gain over the old best, estimated 1RM, the previous best and date, the athlete's name and weekly streak. Share uses the phone's share sheet (WhatsApp, Instagram); without it the card is saved and the caption copied.

## Exercise demos

**3D:** `src/lib/render3d.ts` raymarches a clay mannequin (signed distance fields: tapered capsules for limbs, ellipsoids for chest, pelvis and head, blended smoothly) plus props (dumbbells, barbell and plates, cables, ropes) and scenery (benches, seats, bars, bike wheels, converted from the 2D scenery paths; seats and backrests are placed from the body's own hip position and lean, and a test checks that no body part passes through any equipment in any exercise) in one fragment shader, with soft shadows, ambient occlusion, rim light and a floor contact shadow. The 2D keyframes are mapped into 3D (real shoulder and hip width, so overhead arms go beside the head) and the camera sits at a three-quarter angle, framed to the whole movement so it never jumps. One WebGL context for the whole app. Cards, the picker and the PR share card use rendered stills (top of the rep, cached, one per frame); the exercise sheet bakes the movement into ~30 frames (coarse to fine, under 12 ms per frame) and plays them back with cross-fades. **Drag to spin:** in the sheet, drag the figure sideways to turn the camera all the way round (it zooms out a little so nothing leaves the frame), with momentum on release. While turned it renders live at lower resolution (dropping further if a frame takes over 30 ms), then eases back to the normal angle and the baked playback takes over. Vertical swipes still scroll the sheet. Without WebGL the flat SVG figure below is used.

**Flat fallback:** each exercise card has a looping figure (also in the exercise picker, and large in the body-map sheet). `src/lib/poses.ts` defines about 50 movement scenes as keyframes on a skeleton (hip, torso, head, two arms, two legs). Limbs are posed by angle or by a hand/foot target solved with 2-bone IK, so pull-ups keep hold of the bar and squats keep feet planted. Side view for most lifts, front view for lateral raises, pulldowns and pull-ups. Benches, bars, cables and dumbbells are drawn as simple scenery. Parts of the body carrying the main muscles are tinted with the accent colour. Exercises you add get a movement from their name ("Archer push-up" → push-up) or their muscle. One shared `requestAnimationFrame` clock drives every figure at about 40 fps, figures off screen don't update, and `prefers-reduced-motion` shows a still pose.

## Exercise types

- **kg × reps:** weights and machines.
- **Reps only (bodyweight):** push-ups, pull-ups, chin-ups, dips, bodyweight squats, burpees, hanging leg raise. The kg column is hidden; **+ kg** brings it back for weighted versions, and it stays if you've logged weight before.
- **Seconds:** plank, dead hang, farmer's carry.
- **Minutes (cardio):** running, cycling, rowing machine, skipping rope. Each run has minutes, optional km and a start/stop timer. The timer stores its start time, so it keeps counting with the phone locked or the app closed; Stop adds the time to the minutes field. With km filled in it shows pace (min/km). Progress charts minutes or distance. Voice: "running 30 minutes 5 km", "aadha ghanta cycling", "5 km 28 min". Wrapped counts cardio minutes and leaves runs out of top lifts.

## Wrapped

Month-end and year-end summary as three 1080×1920 cards, drawn on a canvas so they share as pictures (`src/lib/wrapped.ts` for the numbers, unit-tested; `src/lib/wrappedCanvas.ts` for drawing). The look is dark rubber floor tiles, chalk dust and hazard tape.

1. **The grind:** workouts out of gym days, a calendar of trained days (brighter means more sets) or month bars for a year, sets, tonnes lifted with a comparison ("That's 20 elephants"), best streak.
2. **Top lifts:** top 5 lifts by sets (abs and timed holds are left out, since they come with almost every workout) and your top muscle group with its share of sets, drawn on the body figure.
3. **Gym personality:** an archetype from your month (The Machine, PR Hunter, Leg Day Loyalist, Bench Baron, Back Attack, Boulder Shoulders, Arm Architect, Core Commander, The Ghost) plus records broken, heaviest lift, body-weight change and average steps.

**Share all 3** uses the phone's share sheet (Instagram, WhatsApp…) and falls back to saving the images. A banner on Today offers it in the last two days of a month and the first week of the next (the year from 30 Dec to 7 Jan). Profile → Wrapped opens any month or year with workouts.

## Streak and cards

- **Streak** = workouts in a row. Rest days (your gym's off days) never break it. Today counts as pending until midnight, so the streak only drops when a past gym day has nothing logged. A skipped day counts like a missed day for the streak. **Streak Shields:** 5 per calendar month, no carry over. Using one on an untrained gym day (today or earlier this month) keeps the streak alive without adding to it, and the workout still waits for you. Training that day gives the shield back.
- **Cards** unlock from your *best* streak, so one missed day never takes a card away:

  | Card | Workouts in a row |
  |---|---|
  | Bronze | start |
  | Silver | 6 (one clean week) |
  | Gold | 24 (four weeks) |
  | Platinum | 48 (two months) |
  | Diamond | 96 (four months) |
  | Apex, the final card | 156 (six months) |

- The card floats, tilts toward your finger or mouse and catches the light. Each tier has its own material: copper, brushed silver, gold, icy platinum with a light sweep, and diamond with prismatic foil and sparks. Apex has an animated rainbow edge, a glowing aura, holographic foil, rising sparks, a glitching color-cycling number, and a full-screen unlock with light rays, a flash and confetti. Apex stays hidden as "???" until you earn it.
- When you earn a new card, the unlock animation plays once, wherever you are in the app.
- In dev mode (`npm run dev`) you can tap any card in the list to preview it, and use the buttons under the list to replay each unlock animation. The installed app hides both.
- The quote of the day is chosen by date. It stays the same all day and doesn't repeat until all 60 quotes have been shown.
- The card is a physical object, so it's the one place that uses metallic gradients. The rest of the UI still has none. Animations stop under `prefers-reduced-motion`.

## Where workouts are stored

Everything is saved on the person's own phone, in the browser's IndexedDB storage for this app, and nothing is uploaded. Each friend who installs it has completely separate data. A typical day takes about 0.7 KB, so a whole year of training is roughly 250 to 300 KB. **Settings → Storage** shows the live numbers and has a **Protect** button that asks the browser not to evict the data when the phone runs low on space (installed apps usually get this automatically). Clearing site data or uninstalling deletes it, so export a backup now and then.

## Editing the program
- Edits are made with the ✎ button inside a day's workout and apply to that workout from then on (e.g. every Back A day). Changing an exercise moves any sets already entered that day to the new exercise. Edits are saved as overrides in `Settings.program`, keyed by workout (`CS-A` … `LT-B`, plus `ABS`), and user-made exercises go in `Settings.customExercises`. Any block you haven't edited keeps using the built-in default, and both fields are included in backups.
- Editing a workout changes it for every day that uses it. Sets already logged are never deleted. If a past day has sets for an exercise that has since been removed from the plan, they appear under "Also logged" on that day, where × removes an exercise and its sets from that day.
