# Reward the comeback, not the perfect streak

The best-evidenced way to make Lean Log something people love is to reward the behaviours that predict long-term training: showing up, coming back after a miss, and visible progress. Strict perfection is the wrong target. Gamification adds a real but modest boost to physical activity (**Hedges g = 0.42** across 16 RCTs), and most of that boost fades once novelty or incentives end. The few designs that kept working relied on **small-group comparison**, **rewards for returning after a missed workout**, commitment, and habit formation. Badges, points and avatars on their own have little evidence behind them. Lean Log's biggest risk is its current mechanic. A streak of consecutive scheduled workouts on a 6-day split, where one unshielded miss resets the run, is the kind of rigid target that research links to avoidance and quitting. Five manually placed shields a month soften it, but they are not built around the evidence. The fix is cheap and fully offline. Count consistency weekly, make "never miss twice" the core rule, give a visible comeback bonus, make every exercise type earn progress fairly (minutes, reps, distance and weight), and turn the free, private, no-AI, WhatsApp-shareable nature of the app into its identity. That identity is a real advantage in a price-sensitive, Android-heavy Indian market that distrusts AI fitness apps. Fitness apps lose roughly **92–97% of installers within a month**. A friends-and-family app wins by getting a small group through weeks 3–12, not by maximising installs.

## Gamification lifts activity by about 0.4 SD, then most of it fades

The pooled evidence is consistent. A 2022 meta-analysis of 16 RCTs and 2,407 participants found gamified interventions produced a small-to-medium increase in physical activity, and **long-term effects were small and variable** ([JMIR](https://www.jmir.org/2022/1/E26779/); [preprint](https://preprints.jmir.org/preprint/26779/accepted)). The STEP UP trial (N = 602, 24 weeks) is the most useful single study for app design. Every gamified arm combined points, levels, a gradual goal ramp-up, a weekly fresh start and loss framing (start each week with 70 points, lose 10 per missed day). The arms added **637–920 steps a day**, but only the competition arm still beat control after the game ended (+569 steps) ([PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6735420)). Narrative hooks fade the same way: Pokémon GO's roughly 955-step boost was gone by six weeks ([Live Science](https://www.livescience.com/57198-pokemon-go-walking-fizzled.html)).

The 61,293-person gym megastudy is the most important result for a solo developer. Of 54 four-week programmes designed by 30 scientists, about 45% raised gym visits by 9–27%, and **expert panels could not predict which would win** ([Caltech](https://authors.library.caltech.edu/records/mys88-cc756)). The best arm gave a tiny bonus for **returning after a missed workout**, worth about 9 cents in points, and it raised attendance by 27%. The base programme of planning prompts and per-visit points managed +9%. Milkman credits the "don't miss twice in a row" framing, not the money ([Knowledge at Wharton](https://knowledge.wharton.upenn.edu/?p=19390)).

The other mechanics with support are listed below.

| Mechanic | Evidence |
|---|---|
| Self-monitoring plus a goal and feedback | Strongest combination in a 122-study meta-regression: d = 0.42 vs. 0.26 ([PubMed](https://pubmed.ncbi.nlm.nih.gov/19916637/)) |
| If-then planning, especially with a barrier plan | About d ≈ 0.31, sustained at follow-up ([McMaster](https://www.mcmasteroptimalaging.org/full-article/HE/meta-analytic-review-effect-implementation-intentions-physical-activity-25322)) |
| Fresh-start prompts at Mondays, month starts and birthdays | People are more likely to start or restart at these landmarks ([Dai et al.](https://faculty.wharton.upenn.edu/wp-content/uploads/2014/06/Dai_Fresh_Start_2014_Mgmt_Sci.pdf)) |
| Temptation bundling (a favourite podcast or audiobook only during workouts) | +10–14% weekly workout likelihood, lasting up to 17 weeks ([Penn](https://repository.upenn.edu/handle/20.500.14332/37902)) |
| Opt-in commitment pledges | Low take-up, but gains lasting 12–18 months among those who opted in ([NBER](https://www.nber.org/papers/w18580)) |

Some mechanics backfire. In a randomised study of 790 people in six-person groups, social comparison nearly doubled class attendance over control. A **support-only group did worse than having no group at all** (16.8 vs. 20.3 classes) ([PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5008041/)). A cheer feed is not accountability.

Measuring an activity can also lower enjoyment and later activity, because it turns the activity into "work". Framing the tracking around learning removed that drop in enjoyment ([Fuqua](https://www.fuqua.duke.edu/duke-fuqua-insights/etkin-counting-steps)).

Pressure- and guilt-based motivation predicts boredom and drop-out ([Frontiers](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2018.02141/pdf)). Autonomous motivation and a sense of competence predict long-term adherence ([PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC3441783)). In design terms, rewards should tell people they are getting stronger. They should not be bribes. Badges, avatars, quests and variable rewards have **no isolating RCT evidence** either way, so treat them as flavour rather than the engine.

## Streaks motivate until they break, so build the break in

The streak research cuts both ways. Across seven studies, highlighting an intact streak raised later engagement. After a break, people reliably drifted away, sometimes to a different activity, and this was worse when they blamed themselves. A streak that **can be repaired motivates somewhat less** ([CU Boulder](https://www.colorado.edu/business/faculty-research/2023/04/19/or-track-how-broken-streaks-affect-consumer-decisions)).

Habit science says a single miss is not the real danger. In Lally's habit study, missing one day did not significantly harm habit formation, but **highly inconsistent performance did**. Median time to automaticity was 66 days, longer for complex behaviours like exercise ([UCL](https://blogs.ucl.ac.uk/bsh/2012/06/29/busting-the-21-days-habit-formation-myth/.)).

The habit data points the same way. New gym members needed **at least 4 sessions a week for 6 weeks** to establish the habit ([PubMed](https://pubmed.ncbi.nlm.nih.gov/25851609/)). Across 12 million gym check-ins, gym habits took months to form, and **time since the last visit predicted the next visit for 76% of people** ([PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC10151500)). The gap is what matters, not a perfect record.

Industry has moved toward forgiveness. Duolingo's clearest published A/B win came from **making the streak easier to keep**: one lesson keeps it alive, separate from the daily goal. That change gave +3.3% D14 retention and +19% new learners on a streak ([Duolingo](https://blog.duolingo.com/improving-the-streak)). Its one-time Streak Revival event let **15.4M lapsed learners restore their longest streak** ([Duolingo Q2 2024](https://investors.duolingo.com/static-files/0b55110c-2eb9-466d-8549-5459e0851290)).

Apple spent nine years hearing that rings punished rest and illness. watchOS 11 added pauses of up to 90 days and per-weekday goals ([iMore](https://www.imore.com/health-fitness/apple-watch/after-9-years-apple-has-finally-added-the-apple-watch-feature-weve-been-begging-for-rest-days-are-here-and-they-wont-break-your-award-streaks)). The backlash continued anyway, with people describing feeling "bullied" into late-night walks ([Fortune](https://fortune.com/well/2025/01/24/apple-watch-bullied-burn-calories-close-rings-obsession-fitness-trackers-notifications/)). A UCL analysis of 58,881 posts found that **losing a streak or missing a daily goal fed avoidant behaviour** ([UCL](https://www.ucl.ac.uk/news/2025/oct/emotional-strain-fitness-and-calorie-counting-apps-revealed)). Duolingo's guilt-trip notifications are its most criticised feature ([The Decision Lab](https://thedecisionlab.com/fr-CA/insights/consumer-insights/streak-creep-the-perils-of-too-much-gamification)).

Here is how that applies to Lean Log's current design, which counts scheduled workouts in a row. Rest days never break the streak, a shielded day preserves it, and tiers come from the best-ever streak, so a card is never taken away. Two choices are already right. Rest days that don't break the streak match Apple's fix. Tiers based on the best-ever streak avoid the loss spiral. Three things fight the evidence:

- **The target is six days a week.** That is well above the 4-sessions habit dose, and Indian gym attendance typically decays to 2–3 times a week by month two ([Deccan Herald](https://www.deccanherald.com/india/karnataka/bengaluru/fitness-mania-peaks-in-jan-792547.html)). Most users will break a 6-day streak in weeks 3–8, the exact dropout window.
- **Shields must be placed by hand,** after the miss. That frames the miss as the user's fault and makes them do the bookkeeping, which is the self-blame condition that worsens drift.
- **Five shields a month is generous enough to dull the streak** without being designed around a rule users can feel.

The recommended change is a **weekly consistency streak** ("weeks in a row hitting your target"). Users pick their own target, from 3 to 6 days. This is the Cult Ninja rule of 3 times a week for 4 weeks, discussed below. Keep the day-chain as a secondary "on-fire" counter.

Replace the 5 manual shields with **automatic, earned freezes**:

- Each completed target week banks one freeze, capped at 2.
- A freeze applies itself to a week that falls short, and the app says so warmly.
- A separate **Travel/Shaadi/Sick pause** freezes everything for up to a few weeks. This covers Indian life disruptions without the user spending shields.
- Add a **48-hour repair**: if you miss, train in the next two days and the run survives. That operationalises "never miss twice".
- Once a year, perhaps on New Year's Day, offer a **Revival** that restores your longest streak if you complete three workouts.

The trade-off is real. Repair weakens the streak's pull, and there is no trial on weekly versus daily streaks in fitness apps. This design is an inference, so ship it behind a local flag and compare your own friends' retention.

## Most installers are gone in a month, and the survivors want speed, not AI

Health and fitness apps keep about **25–28% of users on day 1, around 10% on day 7, and 3–8% on day 30**, depending on the vendor ([OneSignal](https://onesignal.com/mobile-app-benchmarks-2024); [UXCam](https://uxcam.com/blog/mobile-app-retention-benchmarks/); [Business of Apps](https://businessofapps.com/data/health-fitness-app-benchmarks)). A scoping review puts fitness-app abandonment at **69% within 90 days** ([JMIR](https://www.jmir.org/2024/1/e56897)). Fitness also has the largest seasonal swing of any category, with a January spike that fades by spring ([UXCam](https://uxcam.com/blog/mobile-app-retention-benchmarks/)). For a small app, D30 above about 10% counts as strong.

People quit for a few recurring reasons: lost motivation, logging effort, technical problems, cost, privacy, and needs that change ([JMIR](https://www.jmir.org/2024/1/e56897)). Nagging reminders are named explicitly as irritating ([UCL](https://www.ucl.ac.uk/news/2025/oct/emotional-strain-fitness-and-calorie-counting-apps-revealed)).

The loggers people stick with win on boring things. Hevy is praised for one- or two-tap set entry, with "no paywall upfront, no mandatory fitness assessment, no algorithm asking you to pick your goals" ([RepReturn](https://repreturn.com/hevy-app-review/)). Strong is valued for minimalism, offline reliability and pay-once pricing ([Setgraph](https://setgraph.app/ai-blog/hevy-vs-strong)). Users resent paywalled basics such as Strong's 3-custom-exercise limit and Fitbod's billing ([RepReturn](https://repreturn.com/strong-app-vs-hevy/); [Indie Hackers](https://www.indiehackers.com/post/fitbod-app-review-2026-honest-take-after-real-testing-45d5f07a1b)).

Lean Log's free price, lack of accounts and voice logging already sit on the right side of every one of these complaints. That includes privacy: **75% of top fitness apps share data with third parties** ([Surfshark](https://surfshark.com/research/chart/fitness-apps-privacy)).

The "AI garbage" instinct has data behind it. In a 10,000-person survey, **only 10% preferred AI workout guidance over a human coach**, and under-40s were the most resistant, at 9–11% ([Athletech News](https://athletechnews.com/gym-is-one-place-ai-hasnt-won-over-les-mills-report/)). **Nearly half of AI-fitness users report irrelevant or inaccurate suggestions** ([Fitt Insider](https://insider.fitt.co/younger-generations-turn-to-ai-fitness-apps/)). Reported complaints cluster around:

- questionnaire plans that could fit anyone
- random workouts with no clear progression
- overconfident advice with no sources
- "a chatbot with fitness vocabulary" sold as a weekly subscription ([Cora](https://www.corahealth.app/blog/best-fitness-app-reddit); [Dr. Muscle](https://dr-muscle.com/evolve-ai-app-review/))

These sources are mostly vendors and competitors, so treat the specifics as directional. The headline survey numbers are sturdier.

The other side of the argument is that people do want guidance. Fitbod's founder says users now want to know *why* a workout is prescribed ([TechRadar](https://techradar.com/health-fitness/fitness-apps/its-no-longer-enough-for-an-app-to-tell-you-what-to-do-people-want-to-know-why-fitness-app-fitbods-founder-on-the-reason-behind-the-ai-fitness-boom)). Lean Log can give that without AI: deterministic, explainable rules such as "+2.5 kg because you hit every rep last week", and proven split templates.

## India rewards free, light, shareable and forgiving

India's market is large in users and thin in payers. Only **about 15% of physically active people pay for any fitness activity** ([Lokmat Times](https://www.lokmattimes.com/health/indias-fitness-market-revenue-to-grow-by-15-pc-annually-reach-rs-37700-cr-by-2030-report/amp)). Most fitness-app users stay on free tiers ([IMARC](https://www.imarcgroup.com/india-fitness-app-market)). Only about **0.6% of Indians go to a gym** ([Inc42](https://inc42.com/startups/curefit-high-customer-retention-in-a-low-loyalty-market)), so many potential users train at home. That makes bodyweight, reps-only and timed exercises first-class requirements, not edge cases. This directly supports the complaint that every exercise currently defaults to weight. Make the tracking type a property of each exercise (weight × reps, reps only, minutes, minutes + km), and make PRs and XP aware of that type.

Devices matter. Android is about **94% of Indian mobile traffic** ([StatCounter](https://gs.statcounter.com/os-market-share/mobile/india/2025)), and vivo, OPPO and Samsung lead shipments ([Counterpoint](https://www.counterpointresearch.com/india-smartphone-share/)). With sub-₹10,000 phones disappearing in 2026 as memory costs rose ([Business Today](https://www.businesstoday.in/technology/news/story/india-smartphone-market-hits-five-year-low-phones-under-rs-10000-are-fast-disappearing-548685-2026-08-12)), people will keep older handsets longer.

Flipkart's PWA showed that home-screen installs are where engagement lives: **60% of visits came from the icon** and those users converted 70% higher ([web.dev](https://web.dev/case-studies/flipkart)). Prompt installation after the first completed workout. Any 3D or particle animations, like those in the Reddit graphics-engine post, need to be lazy-loaded, capped in frame budget, and skipped under `prefers-reduced-motion`. Keep them off the logging path.

The Indian programmes that worked were social and based on recognition, not currency. Cult's **Ninja programme publicly recognises anyone who trains 3 times a week for 4 straight weeks**. Its Squads show which friends are attending. About 62% of acquisition comes from referrals, yet most users still drop off within 3–6 months ([Inc42](https://inc42.com/startups/curefit-high-customer-retention-in-a-low-loyalty-market)). Fittr grew out of **a WhatsApp group sharing before-and-after progress** ([Entrepreneur India](https://india.entrepreneur.com/entrepreneurs/this-online-fitness-startup-is-community-first/388766)). StepSetGo's coin economy drove downloads but drew "the rewards aren't real" criticism ([AppsHunter](https://appshunter.io/ios/app/1434541801)). Lean Log has no voucher budget, so it should use achievements, not pseudo-money. With roughly 536M Indian WhatsApp users ([DemandSage](https://www.demandsage.com/whatsapp-statistics/)), the native accountability unit is an existing family or friends group. One-tap Web Share of a card into that group is the whole social layer.

Indian motivation is seasonal and predictable:

- Gym sign-ups jump **40–50% in January** ([DT Next](https://www.dtnext.in/amp/story/news/chennai/new-year-resolutions-see-boom-time-in-city-gym-memberships)).
- A second wave runs from September through Durga Puja and Diwali into wedding season ([Guwahati Plus](https://m.guwahatiplus.com/article/guwahati-gyms-filled-by-january-resolution-makers/36638)).
- Attendance then slides to 2–3 times a week in month two and stops by month three ([Deccan Herald](https://www.deccanherald.com/india/karnataka/bengaluru/fitness-mania-peaks-in-jan-792547.html)).
- An older vendor survey found only **11% of members stayed regular past six months** ([Quartz](https://qz.com/1060209)).

These are ready-made fresh-start moments: a January challenge, and a "Shaadi-ready" countdown to a date the user enters.

On language, **98% of Indian internet users access content in Indic languages** ([IAMAI–Kantar](https://www.iamai.in/sites/default/files/research/Kantar_%20IAMAI%20report_2024_.pdf)). Google's India playbook stresses conversational language, visuals and voice ([Think with Google](https://www.thinkwithgoogle.com/intl/en-apac/future-of-marketing/creativity/app-website-localization-indian-users)). Lean Log's Hinglish voice logging fits this well. Extending Hinglish to celebratory copy ("Aaj ka kaam ho gaya", "Do din skip mat karna") adds warmth. Investors call Hinglish nice to have rather than a substitute for good UX ([Entrepreneur India](https://india.entrepreneur.com/news-and-trends/the-rise-of-hinglish-tanglish-and-other-hybrid-languages/429187)), so keep gym terms in English.

Protein is a culturally sticky add-on. About **84% of vegetarian Indian diets are protein-deficient**, and 93% of people don't know their requirement, although that study is from 2017 and industry-backed ([Business Standard](https://www.business-standard.com/amp/article/pti-stories/73-indian-diets-protein-deficient-study-117072701307_1.html)). A simple daily protein tick is enough; a full diet tracker is not needed.

## Ranked feature roadmap for an offline PWA with no backend

The table ranks changes by evidence-weighted impact against solo-developer effort. Every item runs on local data, canvas images, the Web Share API and local notifications. Lean Log already has voice logging, the body map, tier cards, Wrapped and rest-aware streaks, so most of the work is changing existing mechanics rather than building new ones.

| Rank | Change or feature | Status in Lean Log | Why (evidence) | Impact | Effort |
|---|---|---|---|---|---|
| 1 | **Per-exercise tracking type**: weight×reps, bodyweight reps, minutes (runs, planks, yoga), minutes+km; PRs and XP aware of the type | Missing; everything defaults to weight | Competence feedback must be fair to home and bodyweight trainers in a market with 0.6% gym penetration ([Inc42](https://inc42.com/startups/curefit-high-customer-retention-in-a-low-loyalty-market); [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC3441783)) | High | Low–Med |
| 2 | **Weekly consistency streak** with a user-chosen target (default 4 per week); keep the day-chain secondary | Change: today it is 6 workouts in a row | Habit dose of 4 per week ([PubMed](https://pubmed.ncbi.nlm.nih.gov/25851609/)); the Cult Ninja 3x/4-week rule; easier-to-keep streaks win ([Duolingo](https://blog.duolingo.com/improving-the-streak)) | High | Low |
| 3 | **"Never miss twice" comeback bonus and 48-hour repair**, with a warm "welcome back" screen | Missing | Best of 54 megastudy arms, +27% ([Wharton](https://knowledge.wharton.upenn.edu/?p=19390)); a single miss doesn't hurt habit formation ([UCL](https://blogs.ucl.ac.uk/bsh/2012/06/29/busting-the-21-days-habit-formation-myth/.)) | High | Low |
| 4 | **Replace 5 manual shields with earned automatic freezes (cap 2) plus a Travel/Sick/Shaadi pause** | Change | Self-blame worsens post-break drift and unlimited repair dulls the streak ([CU Boulder](https://www.colorado.edu/business/faculty-research/2023/04/19/or-track-how-broken-streaks-affect-consumer-decisions)); Apple's pause fix ([iMore](https://www.imore.com/health-fitness/apple-watch/after-9-years-apple-has-finally-added-the-apple-watch-feature-weve-been-begging-for-rest-days-are-here-and-they-wont-break-your-award-streaks)) | High | Low |
| 5 | **Automatic PR detection and celebration** (e1RM, rep, volume, longest run or plank) with a shareable PR card | Partial (Wrapped and cards exist) | Mastery feedback beats controlling rewards ([Fuqua](https://www.fuqua.duke.edu/duke-fuqua-insights/etkin-counting-steps)); core to retained lifters ([RepReturn](https://repreturn.com/hevy-app-review/)) | High | Low–Med |
| 6 | **Timed run/cardio mode** in minutes, with offline voice cues at intervals and optional "missions" | Missing (requested) | Time-based goals suit cardio; speech cues can reuse existing voice code; narrative is flavour that fades in 3–6 weeks ([Live Science](https://www.livescience.com/57198-pokemon-go-walking-fizzled.html)) | Med–High | Med |
| 7 | **WhatsApp-first weekly recap card** (9:16 and 1:1), plus "challenge a friend" links carrying no personal data | Partial (Wrapped is monthly/yearly) | WhatsApp origin of Fittr ([Entrepreneur India](https://india.entrepreneur.com/entrepreneurs/this-online-fitness-startup-is-community-first/388766)); comparison beats support ([PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC5008041/)) | High | Low–Med |
| 8 | **Ghost competition**: beat last week's or last month's self, a small "rival" bar on Today | Missing | Competition was the only mechanic still effective after STEP UP ended ([PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC6735420)); offline stand-in for leagues | Med–High | Low |
| 9 | **Onboarding if-then plan with a 10-minute bodyweight fallback** ("If I can't reach the gym, I'll do Home Quick") | Missing | Barrier-managed implementation intentions, d ≈ 0.31 ([McMaster](https://www.mcmasteroptimalaging.org/full-article/HE/meta-analytic-review-effect-implementation-intentions-physical-activity-25322)) | Med–High | Low |
| 10 | **Seasonal fresh-start challenges**: January "New Year", September–November "Shaadi/Diwali-ready" countdown, Monday and 1st-of-month resets | Missing | Fresh-start effect ([Dai et al.](https://faculty.wharton.upenn.edu/wp-content/uploads/2014/06/Dai_Fresh_Start_2014_Mgmt_Sci.pdf)); Indian sign-up spikes ([Deccan Herald](https://www.deccanherald.com/india/karnataka/bengaluru/fitness-mania-peaks-in-jan-792547.html)) | Med | Low–Med |
| 11 | **Explainable progression hints** ("all reps hit, try +2.5 kg"), plus home/bodyweight and PPL templates alongside the 6-day split | Partial (6-day split exists) | Users distrust AI plans and want the *why* ([Athletech](https://athletechnews.com/gym-is-one-place-ai-hasnt-won-over-les-mills-report/); [TechRadar](https://techradar.com/health-fitness/fitness-apps/its-no-longer-enough-for-an-app-to-tell-you-what-to-do-people-want-to-know-why-fitness-app-fitbods-founder-on-the-reason-behind-the-ai-fitness-boom)) | Med | Med |
| 12 | **Collectible Wrapped cards with personal rarity tiers** (free, unlike Strava) | Partial (Wrapped exists) | Strava's 2026 cards and the backlash against its paywall ([9to5Mac](https://9to5mac.com/2026/12/11/strava-revamps-its-annual-fitness-recap-with-new-insights-collectible-cards-more/); [T3](https://www.t3.com/tech/dear-strava-we-have-a-paywall-problem-thats-gone-a-step-too-far)) | Med | Low |
| 13 | **Body-map weekly coverage goal** ("hit every muscle group this week") | Partial (BodyMap exists) | Hevy-style distribution chart ([Hevy](https://www.hevyapp.com/features/muscle-group-workout-chart/)); avoid an unexplained recovery heatmap ([JEFIT forum](https://www.jefit.com/post/81841371/does-anyone-know-what-the-body-heat-map-means-or-how-to-use-it)) | Med | Low |
| 14 | **Hinglish celebration copy and a daily protein tick** with vegetarian options | Partial (Hinglish voice exists) | Indic preference ([IAMAI](https://www.iamai.in/sites/default/files/research/Kantar_%20IAMAI%20report_2024_.pdf)); protein gap ([Business Standard](https://www.business-standard.com/amp/article/pti-stories/73-indian-diets-protein-deficient-study-117072701307_1.html)) | Med | Low |
| 15 | **Install prompt after the first workout**, plus a lightweight animation budget (lazy 3D, reduced motion) | Check | Flipkart home-screen data ([web.dev](https://web.dev/case-studies/flipkart)); low-end Android majority ([StatCounter](https://gs.statcounter.com/os-market-share/mobile/india/2025)) | Med | Low |
| 16 | **Growing companion or weekly "boss"** damaged by any logged set, including bodyweight and cardio | Missing | Finch and Ring Fit have commercial traction, but there is no adherence evidence; Habitica-style HP punishment is called harmful ([JMIR Serious Games](https://games.jmir.org/2024/1/e43078/PDF)) | Low–Med | Med–High |

A few things are better avoided:

- guilt-trip notifications
- daily-only streaks on lifting
- coin currencies with nothing to buy
- global leaderboards of strangers
- support-only social feeds
- anything that adds taps to set logging

Gamification has to sit on top of fast logging, never slow it down.

## Conclusion

The research reframes Lean Log's problem. The challenge isn't adding more game. The current mechanics reward perfection on a 6-day schedule, and the evidence says to reward recovery on a schedule people can actually sustain. Lean Log has already solved the parts competitors charge for or get wrong: it is free, private, needs no account, has no AI plans, takes voice in Hinglish, and gives away the shareable recap. The highest-leverage work is about a week of local logic: tracking types, a weekly streak, comeback and repair, and automatic freezes. That work puts the app on the right side of the strongest findings in the literature.

The deeper implication is that gamification is scaffolding with a shelf life. Its effect fades within weeks, while gym habits take months, so the game's job is to carry a person through weeks 3–12 and then hand over to routine and identity ("you're a 4x-a-week person"). Because experts could not predict which designs win, the developer's real advantage is the friends-and-family user base. Ship variants behind local flags, ask testers to share their export, and let D30 among people you know decide, rather than intuition or any single study.
