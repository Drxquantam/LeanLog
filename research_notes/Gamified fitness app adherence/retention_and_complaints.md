# Fitness App Retention Data and User Complaints (incl. AI-heavy fitness apps)

Research notes, compiled 2026-12-19. Note on method: reddit.com was not reachable by the research tools (blocked for the crawler), and several primary pages (PMC/NCBI, Business of Apps, Adjust, inkl, the5krunner) returned 403/429/captcha. Where a figure comes only from a search snippet or a secondary summary, that is flagged. No direct Reddit quotes could be verified; Reddit sentiment below is second-hand.

## 1. Typical D1/D7/D30/D90 retention for health & fitness apps, and comparison with other categories

### Takeaway
Health & fitness apps keep roughly 25-28% of installers on day 1, about 10% on day 7, and 3-8% on day 30 depending on vendor; around two-thirds to 70% are gone within ~90-100 days. That is roughly average among app categories (not worse), but it means about 92-97% of installers are gone within a month. Fitness monetizes unusually well among those who stay (highest 14-day ARPU and 1-month LTV in RevenueCat data), so the business case rests on the small group of people who stick.

### Cited Findings
- OneSignal 2024 benchmarks: Health & Fitness averaged ~28% Day 1 and ~8.5% Day 30 retention; the all-app Day 1 average was 17.86% (search-result summary of the page) — [OneSignal 2024](https://onesignal.com/mobile-app-benchmarks-2024)
- Adjust (2024): health & fitness Day 1 median ~27%, Day 30 ~8%; all-category 2024 medians ~26% D1 and ~7% D30. Adjust cross-vertical curve: D7 ~13%, D14 ~10%, D30 ~7% (search snippets; the page returned HTTP 429 when fetched) — [Adjust: What makes a good retention rate](https://www.adjust.com/blog/what-makes-a-good-retention-rate/)
- Adjust (2022 data): fintech and lifestyle led with 9% D30; health & fitness and social were both 7% D30 — [Adjust, via search summary](https://www.adjust.com/blog/what-makes-a-good-retention-rate/)
- AppsFlyer data (2023), as reported by Business of Apps: health & fitness apps had **3%** retention by day 30, much lower than Adjust's ~8% — [Business of Apps: Health & Fitness App Benchmarks](https://businessofapps.com/data/health-fitness-app-benchmarks) (page returned 403; figure from search snippet)
- UXCam 2026 benchmarks: health & fitness median ~25% D1, ~10% D7, ~5% D30; "strong performer" band ~15-22% D7 and 8-12% D30. UXCam also says fitness has the largest seasonal swing of any category (January spike, summer bump, fall decline) — [UXCam mobile app retention benchmarks](https://uxcam.com/blog/mobile-app-retention-benchmarks/) (search-snippet level; table labels not fully verified)
- Industry figure cited in a 2024 JMIR scoping review: 66% of health apps and 69% of fitness apps are abandoned within 90 days; across studies reviewed, a median of 70% of users stopped within the first 100 days (search-result summary; the full text could not be fetched) — [JMIR 2024, "When and Why Adults Abandon Lifestyle Behavior and Mental Health Mobile Apps: Scoping Review"](https://www.jmir.org/2024/1/e56897)
- RevenueCat State of Subscription Apps 2025, Health & Fitness:
  - Trial to paid conversion median **39.9%**, top 10% convert at **68.3%** (one of the highest of any category) — [RevenueCat SOSA 2025](https://www.revenuecat.com/state-of-subscription-apps-2025/)
  - Yearly subscriptions dominate H&F (**67%** of plans); 56% of H&F apps use a mixed trial strategy; over 80% of H&F/Education trials last 5-9+ days — [RevenueCat SOSA 2025](https://www.revenuecat.com/state-of-subscription-apps-2025/)
  - H&F leads all categories on 14-day ARPU (median $0.44, upper quartile $1.31); 60-day ARPU median $0.63, P90 $4.19; realized LTV after 1 month median $16.44, upper quartile $31.12, the highest of any category — [RevenueCat SOSA 2025](https://www.revenuecat.com/state-of-subscription-apps-2025/)
  - H&F has among the highest refund rates: **4.71%** (Education 4.86%) — [RevenueCat SOSA 2025](https://www.revenuecat.com/state-of-subscription-apps-2025/)
  - Across all categories, nearly 30% of annual subscriptions are cancelled in the first month; Google cancellation surveys put "not enough usage" at 32-47% of reasons — [RevenueCat SOSA 2025](https://www.revenuecat.com/state-of-subscription-apps-2025/), [RevenueCat 2025 launch post](https://www.revenuecat.com/blog/company/the-state-of-subscription-apps-2025-launch)
  - Cheap annual plans keep up to 36% of subscribers after a year; high-priced monthly plans keep 6.7% (all categories) — [RevenueCat SOSA 2025](https://www.revenuecat.com/state-of-subscription-apps-2025/)
- RevenueCat 2026 report (115,000+ apps, $16B+ revenue) predicts more competition, higher acquisition costs and higher churn as app supply grows. I found no H&F-specific 2026 retention numbers in accessible text — [RevenueCat SOSA 2026](https://www.revenuecat.com/state-of-subscription-apps-2026/)

### Inferences
- A realistic target for a small fitness app is D1 ~25-30%, D7 ~10-15%, D30 ~5-10%. Hitting D30 above ~10% would put an app among the strong performers.
- Vendors disagree (3% vs 8% D30) because they measure differently (classic vs rolling retention, paid vs organic installs, different samples). Compare against one vendor's method only.
- High refund rates plus "not enough usage" as the top cancellation reason suggest people pay on New-Year-style motivation, then do not form a habit. The product problem is habit formation in weeks 1-4, not features.
- Strong seasonality (January) means an app can look healthy in January cohorts and fade by spring.

### Gaps
- No verified D90 figure specific to fitness apps from Adjust/AppsFlyer/Sensor Tower; only the "66-69% abandoned within 90 days" industry figure quoted in the JMIR review.
- Sensor Tower fitness retention data not found in accessible sources.
- RevenueCat H&F renewal-rate percentages are only in charts and the PDF, not in page text.

## 2. Why people abandon workout trackers

### Takeaway
People stop because motivation fades and the app adds work (logging effort, technical problems, cost) without showing enough value. Rigid goals, streaks and nagging notifications create guilt that leads people to avoid the app instead of returning to it. Peer-reviewed work groups the reasons into technical problems, privacy, poor UX, content, time and money costs, and changing needs.

### Cited Findings
- 2024 JMIR scoping review (physical activity, diet, alcohol, smoking and mental health apps): 22 distinct abandonment reasons in six categories: technical/functional issues, privacy concerns, poor user experience, content and features, time and financial costs, and changing user needs. Median 70% stop within 100 days (search-result summary) — [JMIR 2024 scoping review](https://www.jmir.org/2024/1/e56897)
- 2022 cross-sectional survey of 209 mHealth users: the main drivers of abandonment were amotivation, loss of interest, and trying different apps to find the best one (search-result summary; PMC page blocked by captcha) — [User Engagement and Abandonment of mHealth: A Cross-Sectional Survey (Healthcare, 2022)](https://www.mdpi.com/2227-9032/10/2/221)
- 2015 US national survey (1,604 phone users; older data): fitness and nutrition were the most common health-app categories, and many users stopped using them. Reasons included hidden fees, privacy concerns and waning interest — [CBS News](https://www.cbsnews.com/news/many-americans-download-health-apps-then-ignore-them)
- UCL study, British Journal of Health Psychology, Oct 2025: analysis of 58,881 posts about five popular fitness/calorie apps. Users described shame at logging "unhealthy" foods, irritation at reminders to log, and disappointment at slow progress. Missing a target, such as **losing a streak or a daily goal, seemed to feed avoidant behaviour**, and rigid goals led to loss of motivation. The authors called for moving away from "rigid" calorie counting and exercise quantification toward a wellbeing focus. (Limit: the sample was selected for negative posts.) — [UCL News, Oct 2025](https://www.ucl.ac.uk/news/2025/oct/emotional-strain-fitness-and-calorie-counting-apps-revealed); [EurekAlert release](https://www.eurekalert.org/news-releases/1102616)
- Fortune, Jan 2025: people are dropping Apple Watches after feeling "bullied" to close rings. Examples include walking at 11:30 p.m. to finish a ring and frustration at "Close your rings" nudges. The article cites a 2023 study in which watches that showed falsely low step counts lowered participants' self-esteem and raised their blood pressure and heart rate. Apple responded with pausable rings and per-weekday goals — [Fortune](https://fortune.com/well/2025/01/24/apple-watch-bullied-burn-calories-close-rings-obsession-fitness-trackers-notifications/)
- University of Washington, 2016 (older data): nearly half of people who had stopped self-tracking felt guilt or frustration about stopping. A few felt they had already learned enough — [UW News 2016](https://www.washington.edu/news/2016/09/08/life-after-fitbit-appealing-to-those-who-feel-guilty-vs-free/)
- Levity survey (900 fitness enthusiasts, 100 trainers; vendor-produced): 46% of trainers see more clients skipping meals, overtraining or anxious about digital tracking; ~30% of users say they follow app goals even when those goals conflict with what their body needs — [ConsumerAffairs](https://www.consumeraffairs.com/news/are-fitness-apps-using-ai-harmful-to-your-health-100225.html)
- Paywalls: Strong's free tier allows only 3 custom exercises, and charts/export are paywalled. Reviewers call it "overpriced", and users push back on apps that lock basic logging behind a subscription (review/competitor blogs, weak evidence) — [RepReturn Strong vs Hevy](https://repreturn.com/strong-app-vs-hevy/); [Setgraph: Best workout planner Reddit recommends](https://setgraph.app/ai-blog/best-workout-planner-reddit-recommends)
- Subscription billing is the most common complaint about Fitbod (review site) — [Indie Hackers Fitbod review 2026](https://www.indiehackers.com/post/fitbod-app-review-2026-honest-take-after-real-testing-45d5f07a1b)

### Inferences
- Harsh streaks ("you lost your 47-day streak") are a documented churn trigger. Gentler designs should work better: streak freezes, weekly rather than daily targets, "welcome back" with no penalty, rest days that count.
- Logging effort and paywalled basics are the main controllable causes. Progress has to be visible early, in week 1-2, before motivation fades.
- Notifications should be opt-in, few, and positive. Nagging reminders are explicitly named as irritating.

### Gaps
- No quantitative ranking (percentages per reason) could be extracted from the JMIR review or the 2022 survey because the full text was blocked.
- Direct Reddit threads on quitting trackers could not be accessed.

## 3. What users dislike about AI features in fitness apps (2024-2026)

### Takeaway
Most people distrust AI coaching. Only about 10% prefer AI workout guidance over a human coach, and Gen Z/Millennials are among the most resistant. The common complaints are generic, questionnaire-based plans dressed up as personal ones, random or repetitive workouts with no clear progression, overconfident advice with no sources, chatbots used to justify expensive subscriptions, and privacy worries. Nearly half of AI-fitness users report irrelevant or inaccurate suggestions.

### Cited Findings
- Les Mills 2026 Global Fitness Report (10,000+ consumers, five continents): only **10%** prefer AI workout guidance over a human coach; **52%** lean toward human coaches (31% strongly); 37% undecided. Gen Z (16-27) **11%** and 28-40-year-olds **9%** prefer AI, below over-55s at 13% — [Athletech News](https://athletechnews.com/gym-is-one-place-ai-hasnt-won-over-les-mills-report/)
- ABC Fitness data (June 2025): 33% of Gen Z and 43% of Millennials fully trust AI fitness apps. **Nearly half of users report irrelevant or inaccurate suggestions**. Reasons for skepticism include privacy concerns, lack of personalization and poor usability (sample size not stated) — [Fitt Insider, June 24, 2025](https://insider.fitt.co/younger-generations-turn-to-ai-fitness-apps/)
- "Illusion of customization": AI plans can be fairly generic programming dressed up with personal data points — [Rolling Out, June 2025](https://rollingout.com/2025/06/20/ai-workout-plans-risks)
- A review of the Evolve AI app says Redditors question the "randomness" of AI workouts, prefer structured programming, and doubt long-term benefit without a clear plan — [Dr. Muscle review of Evolve AI](https://dr-muscle.com/evolve-ai-app-review/) (note: written by a competing app)
- Fitbod: the algorithm feels generic at first before it learns. Complaints include repetitive workouts and an unreliable app experience — [Indie Hackers 2026](https://www.indiehackers.com/post/fitbod-app-review-2026-honest-take-after-real-testing-45d5f07a1b); [Sikayetvar complaint](https://www.sikayetvar.com/en/fitbod-us/fitbod-gave-me-repetitive-workouts-and-an-unreliable-app-experience)
- Reddit criticisms as summarized by Cora, an AI-coach vendor (secondary, no threads linked): recommendations from questionnaires that could fit anyone; ignoring injuries, mobility limits and equipment; expensive subscriptions for something that feels like "a chatbot with fitness vocabulary"; overconfident advice with no sources or stated uncertainty. AI apps without real data are seen as "just expensive program templates" — [Cora blog, Apr 2026](https://www.corahealth.app/blog/best-fitness-app-reddit)
- Press tests of ChatGPT as a coach: a TIME writer who coaches marathons found the ChatGPT plan was not a solid schedule and stopped trusting it after two weeks — [TIME](https://time.com/6958557/chatgpt-workout-plan/). A trainer told NBC News that a Reddit-shared ChatGPT plan had many gaps and "lacks specificity" — [NBC News](https://www.nbcnews.com/tech/tech-news/chatgpt-used-personal-trainer-creating-workouts-rcna87970). An AOL writer found the AI plan fit her parameters but was not necessarily the best plan — [AOL](https://www.aol.com/chatgpt-created-3-week-booty-140000780.html)
- Harm concerns: ConsumerAffairs/Levity survey linking app tracking to overtraining, meal-skipping and anxiety (vendor data) — [ConsumerAffairs](https://www.consumeraffairs.com/news/are-fitness-apps-using-ai-harmful-to-your-health-100225.html)
- Upsell pattern: AI planner apps commonly sell weekly auto-renewing subscriptions (e.g. Gym Bot "Standard Weekly Subscription $4.99") — [App Store: Gym Bot](https://apps.apple.com/us/app/gym-bot-workout-planner/id6474512372)
- Counterpoint: people value AI's 24/7 availability, its use of wearable data, its low cost compared with a trainer, and that beginners feel less embarrassed asking basic questions — [Cora blog](https://www.corahealth.app/blog/best-fitness-app-reddit). Fitbod's founder says users now want to know *why* a workout is prescribed, not just what to do — [TechRadar](https://techradar.com/health-fitness/fitness-apps/its-no-longer-enough-for-an-app-to-tell-you-what-to-do-people-want-to-know-why-fitness-app-fitbods-founder-on-the-reason-behind-the-ai-fitness-boom)

### Inferences
- "No AI slop" positioning is a real differentiator, especially for under-40s: proven programs, transparent progression rules, no chatbot upsell.
- If smart features are used at all, they should be deterministic and explainable ("+2.5 kg because you hit all reps last week") rather than generated prose.
- Weekly-subscription AI apps are a known source of distrust. One-time purchase or a generous free tier stands out.

### Gaps
- Could not verify any direct Reddit quotes from r/fitness, r/weightroom, r/Hevy or r/xxfitness because reddit.com is blocked to the research tools. App Store review text on AI features was not systematically sampled.
- No hard data on "hallucinated form advice" incidents; only qualitative press tests.

## 4. What lifters praise in apps they stick with (Hevy, Strong)

### Takeaway
Retained users praise speed and low friction above everything else: one or two taps to log a set, no forced onboarding quiz or algorithm, a generous free tier or pay-once pricing, reliable offline and watch logging, and clear progress charts and exports. Hevy adds a social feed. Strong is valued for minimalism and offline reliability.

### Cited Findings
- Hevy rated 9.5/10 for logging speed, "designed from the ground up around the logging experience". It does not write programs or auto-adjust loads; there is "no paywall upfront, no mandatory fitness assessment, no algorithm asking you to pick your goals" (review site) — [RepReturn Hevy review](https://repreturn.com/hevy-app-review/)
- Hevy free tier: unlimited workout logging, full exercise library, rest timer, social feed. Pro ~$4.99/mo adds unlimited routines and full graph history (pricing differs by source: $23.99 vs $44.99/yr) — [RepReturn](https://repreturn.com/hevy-app-review/); [Android Authority/WhistleOut Hevy review](https://www.whistleout.com/CellPhones/Apps/hevy-app-review)
- Product Hunt users call Hevy "the best UX of all workout loggers" and praise quick logging of exercises, weights, sets and reps — [Product Hunt Hevy reviews](https://www.producthunt.com/products/hevy/reviews)
- Hevy: menus simplified, common actions in one or two taps. Strong: minimal, with an offline-first watch workflow that avoids dropped recordings, and syncs cleanly when back online — [Setgraph Hevy vs Strong](https://setgraph.app/ai-blog/hevy-vs-strong); [RepReturn Strong vs Hevy](https://repreturn.com/strong-app-vs-hevy/)
- Strong praised for a fast, simple interface, progressive overload tracking, strength trend charts, CSV export, and one-time-purchase pricing ("Pay once, own it forever", secondary paraphrase) — [Cora blog](https://www.corahealth.app/blog/best-fitness-app-reddit)
- Boostcamp is favored on Reddit for its library of proven programs from respected coaches (main complaint: limited customization) — [Setgraph](https://setgraph.app/ai-blog/best-workout-planner-reddit-recommends)

### Inferences
- Winning features are boring ones: fast set entry, previous-session values pre-filled, rest timer, PR detection, charts, export, offline. Gamification should sit on top of fast logging, never slow it down.
- The coach-free, quiz-free start is itself praised. Asking for an account or long onboarding up front likely hurts D1.

### Gaps
- Most comparison sources are affiliate or competitor blogs. No independent retention numbers for Hevy or Strong were found.
- No verified Reddit quotes (access blocked).

## 5. Privacy concerns with health/fitness data apps

### Takeaway
Most popular fitness apps share data with third parties. Precise location (Strava, Runna) and heavy data collection (Fitbit) are the main concerns. Privacy is a named reason for abandonment and for distrust of AI apps. Local-only, no-account apps stand out as the least invasive.

### Cited Findings
- Surfshark (Jan 13, 2026; App Store labels for 16 top fitness apps, collected Jan 7, 2026): **75%** share user data with third parties; >90% use data beyond core functionality (personalization, analytics, marketing). Apps collect ~12 of Apple's 35 data types on average; Fitbit collects up to 24. Strava uses 21 types beyond functionality. Runna and Strava collect precise location. Nike Training Club shares the most data types (4). PUSH was least invasive (data not linked to the user, used only for app functionality) — [Surfshark research](https://surfshark.com/research/chart/fitness-apps-privacy)
- Mozilla *Privacy Not Included* (2021): smart exercise equipment, e.g. the NordicTrack treadmill, was among the worst offenders; Garmin watches were praised for protecting data — [Mozilla Foundation 2021 guide](https://www.mozillafoundation.org/en/blog/46-gadgets-slapped-with-privacy-not-included-warning-labels-in-mozillas-annual-holiday-shopping-guide/)
- Mozilla (2022): in its reproductive-health review, Garmin, Fitbit, Apple Watch, Oura and Whoop did *not* get the warning label — [Mozilla 2022](https://www.mozillafoundation.org/nl/privacynotincluded/articles/in-post-roe-v-wade-era-mozilla-labels-18-of-25-popular-period-and-pregnancy-tracking-tech-with-privacy-not-included-warning/). This conflicts with Mozilla's own Fitbit product pages (Inspire 3, Versa 4 "Very creepy", Luxe), which carry the warning and note the data ends up with Google — [Mozilla Fitbit Versa 4](https://www.mozillafoundation.org/ca/privacynotincluded/fitbit-versa-4/); [Fitbit Luxe](https://www.mozillafoundation.org/en/privacynotincluded/fitbit-luxe/)
- Privacy is one of the six abandonment categories in the 2024 JMIR review, and it was cited in the 2015 US survey and the 2025 ABC Fitness AI-skepticism data — [JMIR 2024](https://www.jmir.org/2024/1/e56897); [CBS News](https://www.cbsnews.com/news/many-americans-download-health-apps-then-ignore-them); [Fitt Insider](https://insider.fitt.co/younger-generations-turn-to-ai-fitness-apps/)

### Inferences
- Offline-first, local storage, no account and no third-party trackers can be marketed as a feature ("your data never leaves your phone"), which matches what reviewers praise in PUSH and Strong's offline behaviour.
- Sending workout data to an LLM API for "AI coaching" would undercut that privacy position.

### Gaps
- Mozilla pages found are 2021-2023. I found no 2024-2026 Mozilla review specific to workout-logging apps (Hevy, Strong, Fitbod).
