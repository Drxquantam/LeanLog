# Lean Log

**An offline-first gym tracker (PWA) that my friends and I use every day at the gym.** You log sets one-handed between reps, and it tracks your strength, body weight and cardio. A streak system with collectible cards keeps you showing up. Everything is stored on your own phone, with no account, no server and no tracking.

**Live app:** https://healthx-fy99.netlify.app/ (open in Chrome on your phone → ⋮ → **Install app**)

![Lean Log: Today, Progress and Profile screens](docs/screenshots/hero.png)

> Screenshots use the built-in demo mode (Settings → Demo), which fills a separate database with 10 weeks of sample training.

---

## Why I built it

Every gym app I tried either needed an account, showed ads, or took too many taps to log one set. I wanted something that opens instantly, works with no signal in the gym basement, and remembers what I lifted last time so I know what to beat. My friends started using it once they saw it, so every install keeps its own data on its own device.

## Features

- **Voice logging (Hindi, English, Hinglish):** tap the mic and say "bees kilo dus reps", "20 kg 10 reps", "same again", "next" or "undo", or ask "last weight on flat press?" / "progress kya hai?". While it listens, a small pill shows a live waveform and the words as they're heard. It fills the next empty set, buzzes to confirm (answers to questions are spoken, through earbuds if connected) and starts the rest timer.
  - **Say an exercise name to switch to it:** "leg curl 30 kg 12" logs to Leg curl even on a day that doesn't plan it, adding it under **Also logged**. You can remove it there with ×. A name it doesn't know asks before creating a new exercise. Common mishearings are handled: "quote down" counts as pushdown, and "angle"/"angled" or plurals still match.
  - **Ask about your lifts:** "flat press PR" / "sabse zyada kitna?" gives your best set ever, "what was the rep range last time?" reads back last session's reps, and "show lat pulldown progress" / "graph dikhao" opens that lift's chart in Progress. Say "this exercise" (or no name) and it uses the one on screen.
  - **Safety:** numbers that don't fit your history ("120 kg?") are confirmed before saving, every voice entry has Undo, and the screen stays awake while you train.
- **Weekly streak with your own goal:** pick how many workouts a week you can keep up (say 4). Hit it and the streak grows by a week; rest days and one bad day never matter. You start with a **Week Freeze** and earn another every 4 weeks hit (hold 2); a missed week uses one automatically. Going away? **Take a break** (travel, sick, shaadi, exams): the week's goal shrinks to match, a full week away doesn't count, and break days also protect the daily streak. The week you start in only counts from your first workout.
- **PR share cards:** beat your best and the PR badge on the exercise turns into a share button. You get a 1080×1920 card with the lifter figure at the top of the rep, the set, how much you beat your old best by, the muscles it hit and your streak, ready for WhatsApp status or Instagram stories. Works for weighted lifts (estimated 1RM), bodyweight moves (most reps) and holds (longest time).
- **Animated exercise demos:** every exercise has a small looping figure showing the movement (press, row, pulldown, curl, squat, lunge, run…), with the working body parts glowing. It's drawn by a tiny 2D figure engine (`src/lib/poses.ts`): a jointed skeleton posed by keyframes, with 2-bone IK so hands stay on the bar and feet stay on the floor. Pure SVG, one shared animation clock, only figures on screen move, and it stays still if the phone asks for reduced motion.
- **Bodyweight and cardio done properly:** push-ups, pull-ups, dips and leg raises log reps only (tap **+ kg** for a belt or vest). Running, cycling, rowing and skipping log **minutes and km**, with a start/stop timer that keeps counting with the screen off, and show your pace. Say "running 30 minutes 5 km" by voice. New exercises can be kg × reps, reps only, seconds or minutes.
- **Muscle map with a body diagram:** every exercise has a small front/back body figure with its main muscle lit up and the helper muscles lit lightly. Tap it for the full front-and-back view. The top of each workout shows one figure with everything that day trains. Exercises you add get a muscle too: it's guessed from the name ("Curl (EZ grip)" → biceps) and you can change it when you create the exercise or later from the body map.
- **Wrapped (month and year):** three story-sized cards you can share to Instagram or WhatsApp: **The grind** (workouts, a calendar of the days you trained, sets, tonnes lifted, best streak), **Top lifts** (your top 5 lifts and top muscle, with the body figure) and **Gym personality** (PR Hunter, Leg Day Loyalist, Back Attack… with records broken, heaviest lift, weight change and steps). It shows up on Today at month end and the start of the next month, and any month or year can be opened from Profile.
- **Fast logging:** today's workout comes up automatically from the rotation. Each exercise shows what you lifted last time, so a set takes two taps. **Copy last** refills a whole exercise.
- **Rotation that adapts:** a 6-day split (CS-A → BB-A → LT-A → CS-B → BB-B → LT-B). If you miss a day, the same workout waits for you instead of being skipped. On first open it asks which days your gym is off and what you're training today, so friends join mid-cycle. **Switch** lets you do a different workout and the rotation follows, and after a break you can restart from Chest.
- **Progress charts:** estimated 1RM and volume per lift, a 7-day weight average with weekly rate of change, steps, calories and HIIT, all as hand-drawn SVG charts.
- **PR detection:** you get a badge when a session's best estimated 1RM beats every earlier session.
- **Streaks and cards:** Bronze → Silver → Gold → Platinum → Diamond → Apex, unlocked by your best streak, so one missed day never takes a card away. **Streak Shields** (5 a month, no carry over) save the streak on days you can't make it.
- **Works offline and installs like an app,** with JSON backup/restore and a demo mode.

Full screen-by-screen details: [docs/FEATURES.md](docs/FEATURES.md)

| Today | Calendar | Progress | Plan | Profile |
|---|---|---|---|---|
| ![Today](docs/screenshots/today.png) | ![Calendar](docs/screenshots/calendar.png) | ![Progress](docs/screenshots/progress.png) | ![Plan](docs/screenshots/plan.png) | ![Profile](docs/screenshots/profile.png) |

<p align="center"><img src="docs/screenshots/unlock.png" width="260" alt="Gold card unlock animation"></p>

---

## Tech stack

| Area | Choice |
|---|---|
| UI | React 18, TypeScript (strict, `noUncheckedIndexedAccess`, no `any`), Tailwind CSS 3 |
| Build | Vite 5, `vite-plugin-pwa` (Workbox) |
| Storage | IndexedDB via Dexie 4 |
| Charts | Custom SVG, no chart library |
| Voice | Web Speech API (speech-to-text), speechSynthesis (spoken answers), Wake Lock; a pure, unit-tested command parser |
| Tests | Vitest + `fake-indexeddb`: 134 tests across 11 suites |
| Hosting | Netlify (static) |

## Key engineering decisions

**On-device storage instead of a backend.** A day of training is about 0.7 KB, so a full year comes to roughly 250–300 KB. That fits easily in IndexedDB. The whole log loads into memory at startup, and every edit is written to IndexedDB immediately, so screens never wait on storage. The downside is no cross-device sync, so I added JSON export/import and a **Protect** button that asks the browser not to evict the data.

**Hand-drawn SVG charts instead of Recharts.** This keeps the bundle small (the full precache is about 500 KB including self-hosted fonts). It also lets the charts use the same design tokens as the rest of the UI. Every chart works with keyboard and touch and includes a screen-reader-only data table.

**Hash routing** (`#/day/2026-11-09`) means deep links work on any static host without server rewrite rules.

**Progress-based rotation.** The workout for a day isn't fixed to a date. A gym day you train keeps its workout permanently, a missed day doesn't advance the rotation, and **Skip** advances it on purpose (and can be undone). Future days are projected from today, so the Calendar and Plan screens always agree.

**Sparse storage.** A day record only exists once something is entered, and it is deleted if you clear the day back to its defaults. Set rows you never touched aren't stored.

**Voice parsing is a pure function.** The speech engine only turns audio into text; `parseCommand` turns that text into a command (set, undo, question…) and is covered by unit tests for Hindi numbers, mishearings and exercise names. Exercise names are matched against today's workout first, then the full library, and a lone word only as a last resort, so "leg curl" can't land on "Hanging leg raise". On phones the waveform follows the speech engine instead of reading the mic itself, because a second mic reader stops Android from hearing words.

**Demo mode is fully isolated.** It uses a separate IndexedDB database (`lean-log-demo`), so real data is never read or written while demo mode is on.

### The math (`src/lib/calc.ts`, unit-tested)

- **Estimated 1RM (Epley):** `w × (1 + r/30)`, where `r = 1` returns `w`
- **Volume:** `Σ kg × reps` over logged, weighted sets
- **Weight trend:** the 7-day moving average of weigh-ins (gaps aren't filled in)
- **Weekly rate:** the least-squares slope over the last 21 days × 7. It needs at least 3 weigh-ins spread over 5+ days.
- **Pace:** < 0.3 kg/week = slow, 0.3–1 = on pace, > 1 = fast (with a warning to watch your lifts)

---

## Run locally

```bash
git clone https://github.com/Drxquantam/LeanLog.git
cd LeanLog
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests
npm run build      # production build + service worker
```

Or with Docker (no `.env` or API keys needed):

```bash
docker compose up --build   # http://localhost:8080
```

Voice uses the browser's built-in Web Speech API (Chrome on Android/desktop, Safari). In Chrome, speech is processed by Google's speech service, so voice needs a connection; everything else works offline.

## Project layout

```
src/lib/          types, date helpers, program (exercises, templates, rotation),
                  calc (pure math + tests), db (Dexie), backup, sample data, store, router,
                  voice (command parser + tests), speech (browser speech APIs), muscles, poses (exercise animation engine), weekly (weekly streak), pr,
                  wrapped (month/year stats + tests), wrappedCanvas (share cards)
src/screens/      Today, Calendar, Progress, Plan, Profile, Settings
src/components/   icons, UI primitives, SVG charts, rest timer, voice bar + waveform, first-run setup,
                  body map + muscle sheet, Wrapped viewer
scripts/          make-icons.mjs: generates PWA icons with no dependencies
docs/             feature details and screenshots
```

## Roadmap

- Optional sync between devices (backup to your own Google Drive)
- Friend leaderboard for streaks
- Custom split builder (the workouts in the rotation are currently fixed to my 6-day split)

---

Built by **Dhruv Rai** · [GitHub](https://github.com/Drxquantam)
