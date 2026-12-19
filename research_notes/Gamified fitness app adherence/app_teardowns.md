# Gamified fitness & habit apps — product teardowns (what works, what's copyable offline)

Context: HealthX is an offline-first workout tracker PWA with no backend, built by a solo developer. "Copyable" below means it can be built with local data only (IndexedDB/localStorage, canvas share images, local notifications), and doesn't need servers, matchmaking or other users.

## Duolingo: streaks, freezes, repair, leagues, XP, friend streaks, quests

### Takeaway
Duolingo has the best public evidence of any app here. Its gains came from many small A/B-tested tweaks to streaks and leaderboards, aimed at retaining *current* users (the CURR metric). Its key finding is that making the streak *easier to keep* helped retention more than making it stricter. Separating the streak from the daily goal, freezes and repair all did this. Single-player streak mechanics are fully copyable offline. Leagues and friend streaks need a backend.

### Cited Findings
- Mazal (former CPO) says DAU growth had slowed to single digits by mid-2018. Leaderboards, push notifications and streak work, together with other efforts, grew DAU 4.5x over four years — [Lenny's Newsletter, "How Duolingo reignited user growth"](https://lennysnewsletter.com/p/how-duolingo-reignited-user-growth)
- **Leaderboards (Leagues) launch:** overall learning time rose 17%, and the number of highly engaged learners (1+ hr/day, 5 days/week) tripled. D1 and D7 retention improved significantly, but no figures were given — [Lenny's Newsletter](https://lennysnewsletter.com/p/how-duolingo-reignited-user-growth)
- **CURR (current-user retention rate):** became the North Star metric. In simulation, CURR's effect on DAU was about 5x that of the next-best lever. CURR rose 21% over four years, cutting daily churn of the best users by over 40% — [Lenny's Newsletter](https://lennysnewsletter.com/p/how-duolingo-reignited-user-growth)
- **Streak work:** the first big streak win was the "streak saver" notification. Changes to streak freezes "generated substantial improvements to retention" (no numbers given). The share of DAU with a 7+ day streak nearly tripled, to more than half of DAU — [Lenny's Newsletter](https://lennysnewsletter.com/p/how-duolingo-reignited-user-growth)
- **What failed:** a Gardenscapes-style "moves counter" had no effect on retention or DAU, and the team was disbanded. A referral program raised new users by only 3% — [Lenny's Newsletter](https://lennysnewsletter.com/p/how-duolingo-reignited-user-growth)
- **Separating the daily goal from the streak** (one lesson keeps the streak alive): A/B test results were +3.3% relative D14 retention, +1% daily active learners, +10.5% daily learners on a streak after 20 days, and +19% new learners on a streak. Learners on a 7-day streak are 2.4x more likely to return the next day (correlational) — [Duolingo blog, "Improving the streak"](https://blog.duolingo.com/improving-the-streak)
- **Two streak freezes at once:** a secondary source reports +0.38% daily active learners. I couldn't verify this in a primary source — [search summary citing LinkedIn/Lenny's](https://www.lennysnewsletter.com/p/duolingo-streaks)
- **Streak Wager:** reported D7 retention +14% (secondary summary). **Streak-milestone animation:** +1.7% new-learner 7-day retention (secondary summary). Both are via [Lenny's Newsletter, Behind the product: Duolingo streaks](https://www.lennysnewsletter.com/p/behind-the-product-duolingo-streaks). I couldn't fetch and verify the exact figures.
- **Streak Revival event (June 2024):** a one-time event let lapsed learners restore their longest-ever streak by opting in and completing 3 lessons. 15.4M learners revived their streaks. Duolingo credited it with part of that quarter's user growth, and CURR hit an all-time high of 84% — [Duolingo Q2 2024 shareholder letter](https://investors.duolingo.com/static-files/0b55110c-2eb9-466d-8549-5459e0851290)
- **Energy (replacing Hearts, 2025):** Duolingo said it increased DAUs, time spent learning and subscriber conversion in its iOS rollout. Q2 2025 DAU was 47.7M, +40% YoY — [Duolingo Q2 2025 shareholder letter](https://investors.duolingo.com/static-files/0b55110c-2eb9-466d-8549-5459e0851290). DAU growth then slowed through 2025, and Q2 2026 was +23% YoY — [Webull Q2 2026 call transcript](https://www.webull.com/news/15392596720296960)
- **Friend Streak:** learners with at least one Friend Streak are 22% more likely to complete their daily lesson, rising with each extra Friend Streak. The cap is 5 friends. Sending the first invite was the biggest bottleneck in the funnel. The first prototype was non-social and stored everything locally — [Duolingo blog, product lessons from Friend Streak](https://blog.duolingo.com/product-lessons-friend-streak/)
- **Friends Quests:** these are cooperative team challenges with mutual followers, and they count toward the Monthly Goal — [Duolingo blog, Friends Quests](https://blog.duolingo.com/friends-quests/). A November 2025 report describes widespread bugs: users paired with strangers and friend streaks lost — [PiunikaWeb](https://piunikaweb.com/2025/11/05/duolingo-friend-quest-bugged/)
- **Criticism:** guilt-based notifications ("You made Duo sad") are described as weaponising guilt once the streak stops motivating on its own — [The Decision Lab, "Streak Creep"](https://thedecisionlab.com/fr-CA/insights/consumer-insights/streak-creep-the-perils-of-too-much-gamification). Users report streak anxiety; one broke a 650-day streak on purpose because the fear of losing it was too stressful — [The Independent via AOL](https://www.aol.com/m-duolingo-addict-language-app-063000890.html). Leagues are criticised for pitting kids against strangers in an XP grind — [ScreenWise parent guide](https://screenwiseapp.com/guides/duolingo-streaks-and-anxiety-in-kids). There is also an academic qualitative study of gamification misuse in Duolingo — [arXiv 2203.16175](https://arxiv.org/pdf/2203.16175.pdf)

### Inferences
- **Copyable offline:** a "1 qualifying action keeps the streak" rule, earned or banked streak freezes (cap at 2), streak repair within N days, milestone animations at 7/30/100 days, local reminder notifications, and a one-time "revive your longest streak" event. All of these are pure client-side logic.
- A workout streak should be **weekly** (e.g. "train X days/week") or allow rest days. Daily lifting is unhealthy, and Apple's rest-day change (below) supports this. The goal/streak decoupling result suggests keeping the threshold minimal, e.g. any logged session including a 10-min walk or mobility counts.
- Leagues work but need other users. An offline substitute is "ghost" competition against your own past weeks: beat last week's XP or volume.
- Avoid guilt-tripping copy. It is the most criticised part of Duolingo.

### Gaps
- I couldn't verify the primary-source numbers for Streak Freeze, Streak Repair, Streak Wager, Perfect Streak and Streak Society. The figures above come from secondary summaries.
- I found no published Leagues A/B numbers beyond Mazal's launch figures.

## Strava: kudos, segments, Local Legends, Year in Sport, clubs, challenges

### Takeaway
Strava's gamification is social and geographic: kudos, segment leaderboards, and Local Legends, which rewards *frequency* rather than speed. Its yearly recap (Year in Sport) is a major shareable moment. It was moved behind the subscription, which drew a strong backlash. Most of Strava's mechanics need a backend, but the recap and "frequency over speed" ideas port well offline.

### Cited Findings
- **Local Legends:** awarded to whoever completes a segment the most times in a rolling 90 days, shown with a laurel crown. It was designed so you can top a leaderboard without being fastest — [Cycling Weekly](https://cyclingweekly.com/news/latest-news/strava-unveil-new-segment-feature-that-lets-you-a-top-leaderboards-without-being-fastest-457564); [BikeRadar](https://www.bikeradar.com/news/strava-local-legend/). Non-subscribers can see who is Legend and the top 10, but not the progress graphs — [BikeRadar](https://www.bikeradar.com/news/strava-local-legend/). Users can opt out of Local Legends in privacy settings — [Strava support](https://support.strava.com/en-us/articles/15401751-local-legends)
- Strava's May 2020 change moved several free features, including full segment leaderboards, behind the subscription — [the5krunner Strava hub](https://the5krunner.com/strava/)
- **Year in Sport paywall:** the recap was put behind the roughly $80/yr subscription, which upset users — [Ars Technica via Harvard tagteam](https://tagteam.harvard.edu/hub_feeds/3415/feed_items/17132945/content); [T3, "we have a paywall problem"](https://www.t3.com/tech/dear-strava-we-have-a-paywall-problem-thats-gone-a-step-too-far); [road.cc](https://road.cc/content/news/strava-year-sport-now-only-subscribers-317425). Strava's help page confirms a subscription is required — [Strava support](https://support.strava.com/hc/en-us/articles/22067973274509-Your-Year-in-Sport)
- The 2025 report counted 14 billion kudos given across about 180M users — [BikeRadar, Year in Sport 2025](https://www.bikeradar.com/news/strava-year-in-sport-2025)
- **Year in Sport 2026 (Dec 2026):** added collectible cards per metric (distance, longest streak, days active). Top 10% results earn "Rare" cards and top 2% earn "Legendary". It also compares users with friends whose metrics are within 30%, highlights who gave the most kudos, and includes athlete personas, year-over-year comparisons, places visited, a goal card for 2027, and cards that can be overlaid on photos. It needs a subscription or trial and at least 3 activities — [9to5Mac](https://9to5mac.com/2026/12/11/strava-revamps-its-annual-fitness-recap-with-new-insights-collectible-cards-more/); [Tom's Guide](https://www.tomsguide.com/wellness/fitness/you-collected-6-legendary-cards-whats-new-with-stravas-personalized-year-in-sport-stats-for-2026)

### Inferences
- **Copyable offline:** a Wrapped-style recap with collectible "cards" and rarity tiers. Rarity can't be computed against the global population offline, so base it on personal thresholds or fixed standards. HealthX already has an untracked `Wrapped.tsx` / `wrappedCanvas.ts`. Making it free is itself a differentiator, given the backlash to Strava's paywall.
- **Copyable offline:** "Local Legend for yourself": reward consistency, e.g. "most sessions of a movement in 90 days" or a per-exercise "regular" badge.
- Kudos, clubs and segments need a backend. The closest offline option is a share image to Instagram or WhatsApp.

### Gaps
- I found no published retention or engagement data for kudos, segments, or the effect of challenges on adherence.
- I didn't research Strava clubs or monthly challenges in depth.

## Zombies, Run! and Pokémon GO: narrative and exploration-driven exercise

### Takeaway
Narrative and exploration hooks reliably increase activity at first, but the published evidence shows the effect *fades*. Pokémon GO's step boost disappeared by about 6 weeks. The Zombies, Run! studies are small and focus on feasibility or experience rather than long-term adherence. Story-driven sessions could be copied in a limited way, as audio or text "missions", but content production is the cost.

### Cited Findings
- **Pokémon GO (BMJ Christmas issue 2016, Harvard):** players took about 955 more steps per day in week 1. The effect faded gradually and was gone after 6 weeks. The sample was about 1,182 iPhone 6 users aged 18–35; outlets report sample sizes inconsistently — [Live Science](https://www.livescience.com/57198-pokemon-go-walking-fizzled.html); [STAT](https://www.statnews.com/2016/12/13/pokemon-go/); [TechCrunch](https://techcrunch.com/2016/12/13/pokemon-go-fitness-gains-were-short-lived/?ncid=rss)
- **Pokémon GO (Microsoft Band data):** a smaller effect of +192 steps per day, declining after about 3–4 weeks — [arXiv 1610.02085](https://arxiv.org/pdf/1610.02085)
- **Zombies, Run! AIMFIT RCT (JMIR 2015):** adolescents aged 14–17 were randomised to the immersive Zombies, Run!, a non-immersive running app, or a control group. The primary outcome was 8-week cardiorespiratory fitness — [JMIR](https://www.jmir.org/2015/8/e210/). I didn't retrieve the results.
- **Zombies, Run! feasibility pilot:** 10 sedentary overweight adults over 12 weeks, 9 completed, and most found the app acceptable — [UTMB case study](https://researchexperts.utmb.edu/en/publications/zombies-run-a-case-study/)
- **Treadmill lab study:** runners being chased by zombies reached a more "dissociative" state, i.e. more distracted from effort — [CU Boulder](https://www.colorado.edu/asmagazine/2015/12/02/they-run-not-health-it)
- A UCL qualitative interview study (Farič et al.) explored users' experience of the narrative app — [UCL Discovery PDF](https://discovery-pp.ucl.ac.uk/10139156/3/Potts_ZR_users_interviews_paper_Games%20for%20Health_Last%20version_NF.pdf)

### Inferences
- Novelty decays within 3–6 weeks, so a gamified app needs *progression systems* that last longer than novelty, such as levels, ranks and long-horizon goals, not just a fun hook.
- For the user's planned timed running feature: a simple offline version would be timed "missions" (e.g. "Run 20 min: survive the horde") with text-to-speech prompts at interval marks. The browser `speechSynthesis` API works offline in most browsers, and HealthX already has voice code.

### Gaps
- I couldn't retrieve AIMFIT's actual results or any long-term Zombies, Run! retention data. The company hasn't published adherence metrics that I could find.

## Habitica, Finch (self-care pet), Ring Fit Adventure: RPG, avatar and pet mechanics

### Takeaway
Avatar and pet mechanics have commercial traction: Finch reportedly earns about $1M/month (third-party estimate) and Ring Fit has sold 15M+ copies. The research on RPG point systems is mixed to negative. Habitica's points have been called counterproductive, because rewards detach from real effort and get gamed. A gentle pet or avatar that grows with real activity, and isn't punished, is copyable offline.

### Cited Findings
- **Habitica:** a gamified task manager where bad habits deal damage to your avatar's health — [Wikipedia](https://www.wikipedia.org/wiki/Habitica). Diefenbach (2019, *IJHCS*) analysed "counterproductive effects of gamification" using Habitica as the example — cited on [Wikipedia](https://www.wikipedia.org/wiki/Habitica). A 2024 JMIR Serious Games paper says a recent study found Habitica's point system "actively harmful" — [JMIR Serious Games 2024](https://games.jmir.org/2024/1/e43078/PDF). A practitioner analysis argues the loop can be gamed when rewards detach from real effort — [Yu-kai Chou](https://yukaichou.com/gamification-study/simon-duques-habitica-design-challenge/). A thesis says its social (party) aspect is a key success factor — [U Twente thesis](https://essay.utwente.nl/68527/1/Kalde_BA_MB.pdf)
- **Finch:** you adopt a bird that grows as you complete real self-care tasks (journaling, mood check-ins, breathing) — [App Store](https://apps.apple.com/app/id1528595748). Third-party estimates put revenue at about $1M/month and downloads at 250k–600k/month; these are estimates that conflict, not company data — [Adapty](https://adapty.io/paywall-library/finch/); [ScreensDesign](https://screensdesign.com/showcase/finch-self-care-pet). It received App Store Editors' Choice — [FoxData](https://foxdata.com/en/blogs/finch-as-app-store-editors-choice-a-self-care-companion/)
- **Ring Fit Adventure:** 15.38M copies sold by 31 March 2023 — [Wikipedia](https://en.wikipedia.org/wiki/Ring_Fit_Adventure). A small 2023 study of 6 older adults found the MODERATE and HIGH settings reached moderate-or-greater intensity (%HRR 40.0% and 52.3%) — [Journal of Digital Life](https://www.jstage.jst.go.jp/article/jdl/3/0/3_2023.3.12/_article)

### Inferences
- **Copyable offline:** a companion creature or avatar whose growth comes from real logged training. This is a good fit for bodyweight and timed exercises, which don't fit weight-based ranks. Avoid Habitica-style HP loss, because punishment drives anxiety and quitting, as the Duolingo criticism shows.
- Ring Fit's "exercise = attack" turn-based combat could be copied lightly: each logged set deals "damage" to a weekly boss. This also gives bodyweight and cardio sets a clear game value.

### Gaps
- I found no published adherence data from Habitica, Finch or Nintendo. Finch revenue comes from third-party estimators only.

## Lifting apps: Hevy, Strong, Fitbod, Liftoff, Gymshark, Alpha Progression, JEFIT

### Takeaway
Gamification in lifting apps centres on PR detection and celebration, muscle-group diagrams and recovery heatmaps, share images, and (in Liftoff) rank tiers and XP. All of these except social feeds are local computations and fully copyable offline.

### Cited Findings
- **Hevy:** weekly "body distribution" muscle diagram showing sets per muscle group, shareable — [Hevy muscle chart](https://www.hevyapp.com/features/muscle-group-workout-chart/). Shareable images cover PRs, workouts and monthly stats, with light, dark or transparent backgrounds — [Hevy shareables](https://www.hevyapp.com/features/shareable/). Users describe small trophies for each PR, though this is a user review, not documentation — [Lemon8 review](https://lemon8-app.com/mariessajeffrey/7240651475985187329?region=sg)
- **Fitbod:** per-muscle recovery from 0–100%, estimated from sets, reps and load and shown as a heat map. Below 50% means "mostly fatigued", and full recovery takes up to about 7 days. Cardio and imported workouts count, users can override values, and fresher muscles are prioritised when generating workouts — [Fitbod help: Muscle Recovery](https://help.fitbod.me/hc/en-us/articles/360006269014-Muscle-Recovery); [Fitbod blog](https://fitbod.me/blog/muscle-recovery/). The exact formula is unpublished.
- **JEFIT:** also has a muscle recovery "body heat map" — [JEFIT muscle recovery](https://www.jefit.com/features/muscle-recovery). A forum thread shows users confused about what it means — [JEFIT forum](https://www.jefit.com/post/81841371/does-anyone-know-what-the-body-heat-map-means-or-how-to-use-it)
- **Liftoff ("Ranked Gym Workouts"):** ranks your gym performance with feedback on 400+ exercises — [App Store](https://apps.apple.com/us/app/liftoff-ranked-gym-workouts/id6448081563). It uses exercise ranks, workout streaks, XP and levels — [ScreensDesign](https://screensdesign.com/showcase/liftoff-ranked-gym-workouts). A third-party breakdown says volume feeds an overall rank and per-muscle ranks, with named tiers ahead of you visible — [mechanics-playbook](https://mechanics-playbook-next.pages.dev/systems/liftoff/)
- Competing apps such as TierLift use a 6-tier strength scale (Beginner → World Class) calibrated to strength standards — [App Store TierLift](https://apps.apple.com/app/id6774388441)

### Inferences
- **Copyable offline:** automatic PR detection for e1RM, rep PRs, volume PRs and *duration or rep PRs for bodyweight and timed work*, with confetti and a trophy; per-muscle and overall ranks; a muscle heatmap (HealthX already has `BodyMap.tsx`); and share images via canvas.
- Ranks based on volume (Liftoff) work for bodyweight exercises too, because reps × sets × (bodyweight factor) still counts. Ranks based on strength standards need bodyweight and sex inputs and a published standards table. That is doable offline, but requires care with the source data.
- This connects to the user's complaint that "everything has weight": PR and rank systems should be metric-aware (weight×reps, reps-only, duration, distance), and tracking type should be set per exercise.

### Gaps
- I didn't research Strong, Gymshark Training or Alpha Progression specifically for lack of search budget. None publish adherence data as far as I found.
- I found no published retention impact from any lifting app's PR or rank feature.

## Apple Fitness rings / awards, Google Fit Heart Points, WHOOP strain

### Takeaway
Apple's biggest recent change was a concession to streak criticism. watchOS 11 (2024) added pausing rings for up to 90 days and different goals per weekday, without breaking award streaks. Google folded Google Fit and Fitbit into "Google Health" in 2026 and dropped badges and some social features.

### Cited Findings
- **watchOS 11:** rings can be paused for a day, a week, a month or a custom span, up to 90 days, without ending streaks — [heise](https://heise.de/-9769173); [Beebom](https://beebom.com/how-pause-activity-rings-apple-watch/amp/). Activity goals can now differ by day of the week — [MacRumors](https://www.macrumors.com/2024/06/18/watchos-11-custom-activity-goals-different-days). Press framed it as a fix for a years-long user complaint about streaks punishing rest, injury and illness — [iMore](https://www.imore.com/health-fitness/apple-watch/after-9-years-apple-has-finally-added-the-apple-watch-feature-weve-been-begging-for-rest-days-are-here-and-they-wont-break-your-award-streaks); [BGR](https://bgr.com/tech/with-watchos-11-pausing-my-activity-rings-wont-make-me-feel-bad-about-myself-anymore/). 9to5Mac notes that a broken streak often leads people to drop the habit altogether — [9to5Mac](https://9to5mac.com/2024/07/16/close-your-ringsbut-in-watchos-11-its-okay-if-you-dont/)
- **Google:** on 19 May 2026 the Fitbit app became the Google Health app, which also replaces Google Fit — [Google support](https://support.google.com/googlehealth/answer/17068213); [9to5Google](https://9to5google.com/2026/05/10/google-health-kills-the-fitbit-we-knew-but-maybe-thats-not-a-bad-thing/). Google Health dropped badges, several social options and sleep animals — [Android Authority](https://androidauthority.com/google-health-kill-fitbit-app-features-3664983)

### Inferences
- **Copyable offline:** three daily or weekly "rings", e.g. Move (minutes), Strength (sets), Consistency (sessions/week), with per-weekday goals and a pause or vacation mode. Building pause into the streak from day one avoids the backlash Apple faced.
- Time-based rings (minutes) suit running, yoga and bodyweight work better than weight-based metrics.

### Gaps
- I didn't confirm what happened to Heart Points specifically in Google Health.
- I didn't research WHOOP strain or Apple monthly challenges for lack of search budget, and I found no public adherence data for rings or awards.

## Which mechanics have been criticised or removed, and why?

### Takeaway
The most criticised mechanics are punishing streaks, guilt notifications, leagues that pit you against strangers, punitive HP systems and paywalled recaps. The industry trend from 2024 to 2026 has been toward *forgiveness*: freezes, repair, revival, pause and rest days.

### Cited Findings
- Duolingo's guilt-based notifications and streak anxiety — [The Decision Lab](https://thedecisionlab.com/fr-CA/insights/consumer-insights/streak-creep-the-perils-of-too-much-gamification); [AOL/Independent](https://www.aol.com/m-duolingo-addict-language-app-063000890.html)
- Duolingo replaced Hearts with Energy in 2025 — [Q2 2025 letter](https://investors.duolingo.com/static-files/0b55110c-2eb9-466d-8549-5459e0851290)
- Apple added rest days and pause because streaks punished rest — [iMore](https://www.imore.com/health-fitness/apple-watch/after-9-years-apple-has-finally-added-the-apple-watch-feature-weve-been-begging-for-rest-days-are-here-and-they-wont-break-your-award-streaks)
- Strava paywalled Year in Sport and drew a backlash — [T3](https://www.t3.com/tech/dear-strava-we-have-a-paywall-problem-thats-gone-a-step-too-far)
- Google Health removed badges and social features — [Android Authority](https://androidauthority.com/google-health-kill-fitbit-app-features-3664983)
- Habitica's point system has been called counterproductive or harmful — [JMIR Serious Games 2024](https://games.jmir.org/2024/1/e43078/PDF)
- Duolingo's "moves counter" game mechanic was tested and dropped with no effect — [Lenny's Newsletter](https://lennysnewsletter.com/p/how-duolingo-reignited-user-growth)
- Pokémon GO's activity gains vanished within about 6 weeks — [Live Science](https://www.livescience.com/57198-pokemon-go-walking-fizzled.html)

### Inferences
- For HealthX, forgiving consistency (a weekly streak, freezes earned by training, rest days that don't break it) plus progression that lasts beyond novelty (levels, ranks, collectible cards, a growing companion) is the best-supported combination that works fully offline.

### Gaps
- There are no peer-reviewed causal studies on streak-freeze or rest-day effects in fitness apps specifically. The evidence is mostly Duolingo's language-learning data plus press reports.
