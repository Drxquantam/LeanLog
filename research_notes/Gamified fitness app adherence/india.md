# Indian fitness app and gym-goer landscape (for a free, offline-first workout tracker PWA)

Research date: 2026-12-19. India only. Data from 2022 to 2026 is preferred, and older sources are flagged as older.

## 1. How many Indians use fitness apps, what share pay, and typical price points

### Takeaway
The market is large in users but thin in payers. Only a small share of physically active Indians pay for any fitness service. Most app users stay on free tiers, and gym membership itself is still under 1% of the population. Paid apps charge roughly Rs 99 to Rs 1,700 a month, or Rs 4,000 to Rs 15,000 a year for coached tiers. A fully free app removes the main barrier.

### Cited Findings
- Deloitte India and HFA, India Fitness Market Report 2025 (published 9 Sep 2025): the fitness industry grows from an estimated INR 16,200 cr (US$1.9bn) in 2024 to INR 37,700 cr (US$4.5bn) by 2030, a 15% CAGR. India had about 12.3 million fitness-facility members in 2024, projected to reach 23.3 million by 2030 (11% CAGR). The survey covered 3,000+ consumers in 40+ cities, commercial facilities only. — [Deloitte press release](https://www.deloitte.com/in/en/about/press-room/indias-fitness-market-to-double-by-2030-per-a-deloitte-and-hfa-report); [HFA report PDF](https://www.healthandfitness.org/wp-content/uploads/India-Fitness-Market-2025_FINAL_Print.pdf)
- Coverage of the Deloitte/HFA report says only 15% of physically active individuals take part in paid fitness activities. This covers paid fitness in general, not apps. — [Lokmat Times](https://www.lokmattimes.com/health/indias-fitness-market-revenue-to-grow-by-15-pc-annually-reach-rs-37700-cr-by-2030-report/amp)
- About 0.6% of Indians go to a gym, versus 22% in the US. India has about 69,400 gyms, and only 14% are branded or organised. — [Inc42 on Curefit](https://inc42.com/startups/curefit-high-customer-retention-in-a-low-loyalty-market)
- IBEF puts India's 2024 fitness-app market at Rs 3,881.65 cr (US$436m), growing about 19.5% a year to 2033. Statista's broader "digital fitness & well-being" estimate is much higher, at US$3.5bn for 2024. The two use different definitions and are not comparable. — [IBEF](https://www.ibef.org/blogs/how-fitness-apps-are-reshaping-health-and-wellness-habits-in-india); [Statista](https://statista.com/outlook/dmo/digital-health/digital-fitness-well-being/india)
- IMARC says most active fitness-app users in India rely on free-tier features. — [IMARC](https://www.imarcgroup.com/india-fitness-app-market)
- Ken Research claims paid or transacting users of digital fitness and wellness platforms grew from about 24m to 55m (2025). This is a paywalled market report with unclear methodology. Low confidence. — [Ken Research](https://www.kenresearch.com/industry-reports/india-digital-fitness-wellness-platforms-market)
- **HealthifyMe pricing:**
  - Third-party 2026 listing: Free; Premium from about INR 4,000/yr; Smart (with coach) about INR 8,000/yr; Pro about INR 15,000/yr. — [Subger](https://subger.com/en/service/healthifyme)
  - Older figure: Rs 999 to Rs 1,699/month. — [StartupTalky](https://startuptalky.com/healthifyme/)
  - No official price page was found, and prices change often with promos.
- **Cult.fit pricing (undated, likely stale):** Cult Pass Elite Rs 898/month, Cult Pass Pro Rs 589/month, Cult Home Rs 99/month. — [Onsurity](https://www.onsurity.com/?p=2450)
- **Fittr:**
  - Freemium. Diet and training tools are free, and personalised coaching with weekly check-ins costs "a small premium". — [Entrepreneur India](https://india.entrepreneur.com/entrepreneurs/this-online-fitness-startup-is-community-first/388766)
  - FY24 revenue from operations was about Rs 85 cr (FY23: Rs 87.5 cr), and the loss was cut 73% to about Rs 11 cr. — [Indian Startup Times](https://www.indianstartuptimes.com/startup-deep-dive/fittr-deep-dive/)
  - Another headline says Rs 134 cr revenue, which conflicts with the above. — [Ascendants](https://ascendants.in/business-stories/fittr-reports-134-crore-revenue-pbt-12-crore-fy/attachment/1-4/)

### Inferences
- Indian users are highly price-sensitive, and most never pay. A free app with no paywall and no "premium" nags stands out against HealthifyMe and Cult, which upsell constantly.
- Gym penetration is tiny (about 0.6 to 1%), so many target users train at home or with bodyweight. This supports making bodyweight, reps-only and time-based exercises first-class, rather than defaulting every exercise to "weight".
- Coaching is the thing people actually pay for (Fittr, HealthifyMe Smart). A free app can't offer human coaches, so it should copy the coaching loop instead: structured plans, weekly check-in summaries and progress photos.

### Gaps
- I found no reliable primary count of Indian fitness-app MAU or paid-conversion rate. Sensor Tower and data.ai data is paywalled.
- I found no official, current Fittr coaching price or Cult pricing page.
- The Deloitte penetration figures in trade coverage look internally inconsistent (0.8% versus 1.7%). Check the PDF.

## 2. What worked for StepSetGo (coins), Cult (challenges and community) and Fittr (community and coaches)

### Takeaway
The Indian models that worked are social and community-led: Cult's Squads, Champions and referrals, and Fittr's WhatsApp-born before-and-after community with Transformation Challenges. StepSetGo's coin economy drove downloads but drew "rewards aren't real" criticism and depends on ads. Recognition and peers did more for retention than pseudo-currency.

### Cited Findings
- **StepSetGo, how coins are earned and spent:**
  - At launch: 1 coin per 1,000 steps. Up to 4 coins a day from watching ads. — [YourStory 2019](https://yourstory.com/2019/03/mumbai-fitness-startup-stepsetgo-tb06o3355b)
  - Current listing: 1.25 coins per 1,000 outdoor steps. Coins also come from challenges, matches and daily rewards. They are redeemed in an in-app marketplace or "Bazaar" for brand vouchers, can only be used on StepSetGo, and have no real-world cash value. A paid PRO tier removes ads and adds exclusive challenges. — [App Store](https://apps.apple.com/in/app/stepsetgo-step-counter/id1434541801); [Trend Hunter](https://www.trendhunter.com/trends/stepsetgo-app)
- **StepSetGo, criticism:**
  - Daily coin-use limits, and most "rewards" still need out-of-pocket payment. — [AppsHunter](https://appshunter.io/ios/app/1434541801)
  - One App Store user review said they couldn't find any actual use for the coins (anecdotal). — [App Store](https://apps.apple.com/us/app/id1434541801)
- **StepSetGo, revenue and scale:**
  - Third-party estimate: about 74% ad / 26% in-app purchase revenue, and about 411K MAU. Unverified. — [AppGoblin](https://appgoblin.info/apps/com.pepkit.ssg)
  - More than 9 million users. Raised Rs 5 cr seed in Dec 2021. Co-founded with links to cricketer Zaheer Khan. — [YourStory 2022](https://yourstory.com/2022/04/how-a-dinner-table-conversation-with-former-cricketer-stepsetgo-fitness-startup/amp)
  - The listing now says "10 Million+ Indians". All user counts are self-reported. — [App Store](https://apps.apple.com/in/app/stepsetgo-step-counter/id1434541801)
- **Cult.fit retention tactics:**
  - *cult Squads* show which people in your network are attending, so you don't work out alone.
  - *cult Ninja* is a gamified recognition programme. Members who work out 3 times a week for 4 consecutive weeks get a public shoutout.
  - Streak tracking, milestone rewards and "intelligent nudges".
  - *cult Champions*: 4,000+ highly engaged members in 3 cities who onboard newcomers, mentor and run local events.
  - Limited-edition gear celebrates member-led clubs (for example the "9 a.m. Club").
  - About 62% of acquisitions come from referrals. NPS is above 50. Retention is claimed at 34% (company claim).
  - Most users still drop off within 3 to 6 months, and January spikes fade within weeks.
  - Source for all of the above: [Inc42](https://inc42.com/startups/curefit-high-customer-retention-in-a-low-loyalty-market)
- **Fittr's community model:**
  - It grew from a WhatsApp group where members shared before-and-after progress.
  - It runs a flagship Transformation Challenge several times a year.
  - It claims 3 to 4.5 million community members. Coach counts are reported as 200 to 600+ depending on source and date.
  - Source: [Entrepreneur India](https://india.entrepreneur.com/entrepreneurs/this-online-fitness-startup-is-community-first/388766)
  - About 60% of its coaches were previously users, a user-to-coach ladder (circa 2020). — [Amplify substack](https://amplifytech.substack.com/p/08-sonal-singh-fittr)
- **HealthifyMe:**
  - Added "challenges" to gamify goals after users lost interest. — [Contra case study](https://contra.com/p/Bl3WWeLY-challenges-gamification)
  - Reportedly offers a once-a-month "streak freeze". This is a secondary blog claim, not confirmed by primary docs. — [productgrowth.in](https://productgrowth.in/insights/healthtech/fitness-app-retention/)

### Inferences
- Effort-based public recognition worked in India: Cult Ninja's simple "3x a week for 4 weeks", Fittr's transformations, and badges you can show to friends. Copy this with a 3x/week streak target, not a daily one, plus shareable milestone cards.
- Avoid coin systems that promise rewards you can't deliver. A free, offline app has no voucher budget, and users are cynical about fake currency. Use XP, levels and badges framed as achievements, not money.
- Fittr's origin shows that a WhatsApp group of friends sharing progress is the native Indian accountability unit. For a friends-and-family app, optimise for sharing into existing WhatsApp groups rather than building an in-app social network.
- A streak freeze (one per month), as reported for HealthifyMe, fits Indian life disruptions such as festivals, travel and weddings.

### Gaps
- I found no hard retention or LTV data for StepSetGo, and no primary docs on Cult's current challenge mechanics or the "energy meter".
- I found no independent evaluation of whether StepSetGo coins improved long-term activity.

## 3. Android share, low-end devices and storage, and PWA adoption in India

### Takeaway
India is about 93 to 94% Android by web traffic. Entry-level phones were 14 to 18% of shipments in 2025 but collapsed in 2026 as memory costs rose. Many users still run cheap phones with little storage. The Flipkart Lite and Twitter Lite PWA case studies show that tiny, data-light, installable web apps perform well in India.

### Cited Findings
- **Android share:** StatCounter India mobile OS was Android 93.89% and iOS 6.05% (Sep 2026 snapshot). Mobile+tablet was Android 93.09% (May 2026). — [StatCounter mobile](https://gs.statcounter.com/os-market-share/mobile/india/2025); [StatCounter mobile+tablet](https://gs.statcounter.com/os-market-share/mobile-tablet-console/india)
- **Vendors:** vivo is the top vendor at about 24% of shipments (Q3/Q4 2025), then OPPO at 15 to 16% and Samsung at 13%. — [Counterpoint](https://www.counterpointresearch.com/india-smartphone-share/)
- **2025 market:** about 152m units (+0.5%). The entry-level (sub-$100) tier grew 18%, lifting its share to 16%. Xiaomi and vivo held over 40% of that tier. — [GSMArena on IDC](https://www.gsmarena.com/indian_smartphone_market_remains_flat_in_2025_signals_structural_changes-news-71575.php)
- **5G:** 88% of 2025 shipments were 5G, and affordable 5G (Rs 6,000 to 8,000) grew more than 1,900%. — [DD News on CMR](https://ddnews.gov.in/en/affordable-5g-smartphone-shipments-surge-over-1900-in-india-in-2025/)
- **2026 slump:**
  - Sub-Rs 10,000 phones are "fast disappearing". Memory costs are now more than 45% of entry-level bill of materials. — [Business Today, Aug 2026](https://www.businesstoday.in/technology/news/story/india-smartphone-market-hits-five-year-low-phones-under-rs-10000-are-fast-disappearing-548685-2026-08-12); [Communications Today](https://www.communicationstoday.co.in/sub-₹10000-smartphone-market-collapses-as-memory-costs-soar/)
  - Sales below Rs 7,000 crashed 94%. — [Gizbot](https://www.gizbot.com/mobile/news/india-s-cheapest-smartphones-have-almost-vanished-as-sales-below-rs-7-000-crash-94-129801.html)
- **Flipkart Lite PWA (Google case study, company-reported):**
  - 3x less data than the native app for a first transaction.
  - Time on site of 3.5 minutes versus 70 seconds before.
  - 60% of visits come from the home-screen icon, and Add-to-Home-Screen users convert 70% higher.
  - 63% of users arrived on 2G at the time.
  - Offline browsing via a service worker.
  - Source: [web.dev Flipkart](https://web.dev/case-studies/flipkart)
- **Twitter Lite PWA (2017, company-reported):**
  - 600KB over the wire versus 23.5MB to install the native Android app.
  - Image optimisation cuts data by up to 70%, and there is a data-saver mode.
  - Source: [web.dev Twitter](https://web.dev/case-studies/twitter)
  - Twitter partnered with Vodafone India for the launch. — [Engadget](https://www.engadget.com/2017/04/06/twitter-unveils-faster-lite-app-for-data-deprived-users/)

### Inferences
- Test on mid and low-end Android Chrome (vivo, OPPO, Xiaomi, Samsung M/A series). Keep the JS bundle small, avoid heavy 3D or WebGL on the critical path, and make animations degrade gracefully (respect `prefers-reduced-motion`, cap frame-heavy effects). This matters if the coordinator adds 3D or animated graphics like the Reddit post's.
- Offline-first plus Add-to-Home-Screen is a proven pattern in India. Flipkart's data shows home-screen users are the most engaged, so prompt installation after the first completed workout.
- With rising phone costs in 2026, people will keep older phones longer, so storage and RAM-light design stays relevant. Keep IndexedDB data compact and offer export/backup.

### Gaps
- I found no recent data on typical RAM or storage of Indian phones in use, or on the share of users with "storage full" problems.
- I found no recent (2022 to 2026) Indian PWA case studies. Flipkart's and Twitter's are 2016 to 2017.

## 4. WhatsApp and Status as a viral channel, and Instagram Reels gym culture

### Takeaway
WhatsApp is India's default social layer, with about 535 to 850m users depending on the estimate, and Fittr itself started as a WhatsApp before-and-after group. Shareable images sent to WhatsApp chats and Status are the most natural viral loop for a friends-and-family app. I found no solid data on Status or Reels specifically.

### Cited Findings
- **WhatsApp users in India:** estimates conflict. About 535.8m MAU (Q1 2024) is the most-cited figure. A widely repeated 853.8m (2024) is an outlier. A 2026 estimate is 556.8m. — [DemandSage](https://www.demandsage.com/whatsapp-statistics/); [GrabOn](https://www.grabon.in/indulge/tech/whatsapp-statistics/); [World Population Review](https://worldpopulationreview.com/country-rankings/whatsapp-users-by-country)
- About 80 to 83% of WhatsApp users check it daily (global, aggregator). — [Backlinko](https://backlinko.com/whatsapp-users)
- Fittr's community grew from a WhatsApp group where members shared before-and-after progress. — [Entrepreneur India](https://india.entrepreneur.com/entrepreneurs/this-online-fitness-startup-is-community-first/388766)
- About 62% of Cult's user acquisition comes from referrals, which suggests word-of-mouth dominates. — [Inc42](https://inc42.com/startups/curefit-high-customer-retention-in-a-low-loyalty-market)

### Inferences
- Build one-tap sharing through the Web Share API with an image file. This brings up WhatsApp on Android. Good candidates are a weekly recap card, a PR card, a streak milestone and a "Wrapped" summary. Size cards 9:16 for Status and Reels and 1:1 for chats.
- Add a "challenge a friend" deep link that works without accounts, such as a URL with encoded challenge parameters. It has to carry no personal data.
- A shared group streak or group leaderboard among family and friends mirrors the Fittr WhatsApp-group origin.

### Gaps
- I found no reliable India-specific figures for daily WhatsApp Status usage, or for fitness content on Instagram Reels in India. Not searched in depth because of the tool budget.

## 5. Hinglish, Hindi and vernacular UX research

### Takeaway
Almost all Indian internet users (98%, about 870m) access content in Indic languages. 57% (reported for urban users) prefer Indic content. Google's India UX playbook recommends simple conversational language, visuals, voice and confidence-building. Hinglish is used in mainstream apps such as Google Pay, but some critics say it is a nice-to-have, not a substitute for good UX.

### Cited Findings
- **IAMAI–Kantar Internet in India 2024:**
  - 886m active users (+8% YoY). 488m rural, about 55%.
  - About 870m (98%) access the internet in Indic languages.
  - 57% prefer Indic content. Most coverage ties this to urban users.
  - Average daily online time is about 90 minutes.
  - About 41% of the population is offline. Barriers include lack of local-language content (13%).
  - Sources: [IAMAI PDF](https://www.iamai.in/sites/default/files/research/Kantar_%20IAMAI%20report_2024_.pdf); [Business Standard](https://www.business-standard.com/amp/industry/news/india-to-exceed-900mn-internet-users-by-2025-125011600669_1.html); [Business Today](https://www.businesstoday.in/amp/technology/news/story/indias-internet-revolution-key-insights-from-kantar-and-iamai-report-461043-2025-01-16)
- **Shared devices:** rural shared-device users grew 24%, and women are about 58% of rural shared-device users. — [Daily Pioneer](https://www.dailypioneer.com/2025/pioneer-exclusive/indic-languages-are-driving-india---s-internet-growth.html)
- **Google's Indian-language UX playbook:** five principles. Use simple conversational language, make key information easy to discover, build digital confidence, be visual-forward (support tooltips with visuals), and prioritise voice. More than 50% of Indian internet users came online in the previous five years. — [Think with Google](https://www.thinkwithgoogle.com/intl/en-apac/future-of-marketing/creativity/app-website-localization-indian-users); [PDF](https://thinkwithgoogle.com/_qs/documents/13326/App_and_website_localization_for_Indian_users.pdf)
- **Next Billion Users research:** Google bases its product approach for first-time mobile users on this research. — [Google blog](https://blog.google/technology/next-billion-users/how-insights-user-research-help-us-build-next-billion-users/); [Building for Billions PDF](https://research.google.com/pubs/archive/45940.pdf)
- **Hinglish in mainstream apps:**
  - Hinglish and Tanglish are used mainly to attract millennials and Gen Z, and Google Pay added Hinglish.
  - Investors caution it is "good to have" but doesn't replace good UX/UI.
  - Source: [Entrepreneur India](https://india.entrepreneur.com/news-and-trends/the-rise-of-hinglish-tanglish-and-other-hybrid-languages/429187)

### Inferences
- An optional Hinglish copy mode for motivational and gamified text could add warmth and personality without a full localisation effort. Examples: "Aaj ka workout done!", "Streak mat todna bhai", "Leg day skip nahi karna". Keep core labels such as sets, reps and kg in plain English, since Indian gym-goers use English gym terminology.
- Voice input fits Google's "prioritise voice" principle, and the app already has a VoiceBar. Consider Hindi or Hinglish number and exercise-name parsing ("teen sets, das reps").
- Use visual, icon-led UI and demo animations of exercises. This supports Google's visual-forward principle and helps family members with lower English fluency.
- Shared devices are common, so a simple multi-profile or "switch user" option on one phone may matter for family use.

### Gaps
- I found no published Google research specifically on Hinglish UI copy performance. The full 2021 Kantar/Google localisation study was not read.

## 6. Indian gym attendance, dropout reasons, gym buddies, and January/Diwali/wedding-season spikes, plus diet and split culture

### Takeaway
Indian gyms see sharp sign-up spikes, about +40 to 50% in January, with a second wave in September through Diwali ahead of wedding season. Most people drop off within 1 to 3 months, and only about 11% stay regular beyond 6 months in one large survey. Social accountability (Cult Squads, gym buddies) is the main counter. Diet context: about 73% of Indian diets and 84% of vegetarian diets are protein-deficient, and most Indians don't know their protein needs.

### Cited Findings
- **January spike:**
  - Bengaluru gym owners report registrations about 50% higher in January. Gold's Gym ran a 21-day challenge campaign to reward January renewals. — [Deccan Herald](https://www.deccanherald.com/india/karnataka/bengaluru/fitness-mania-peaks-in-jan-792547.html)
  - Chennai gyms report a 40 to 50% rise in business in January. — [DT Next](https://www.dtnext.in/amp/story/news/chennai/new-year-resolutions-see-boom-time-in-city-gym-memberships)
- **Wedding and festival spike:**
  - A Bengaluru manager says September sees many enrolments as people get ready for the wedding and festive season. — [Deccan Herald](https://www.deccanherald.com/india/karnataka/bengaluru/fitness-mania-peaks-in-jan-792547.html)
  - Guwahati sees a spike around Durga Puja and Diwali before wedding season. — [Guwahati Plus](https://m.guwahatiplus.com/article/guwahati-gyms-filled-by-january-resolution-makers/36638)
- **Dropout:**
  - Gympik survey of 1.06m people aged 20 to 35 in 4 cities: only 30% had a gym membership, and only 11% of those were regular for more than 6 months. On average only about 15% of enrolled members actually turn up. Older (circa 2017) and vendor-run. — [Quartz](https://qz.com/1060209)
  - Less than 10% of sign-ups convert to regular customers. — [Hans India 2017](https://www.thehansindia.com/posts/index/Amaravati-Tab/2017-01-28/Why-do-people-quit-gym-within-a-month/276395)
  - Typical decay: attendance falls to 2 or 3 times a week in month 2, then once a week or stopping by month 3. — [Deccan Herald](https://www.deccanherald.com/india/karnataka/bengaluru/fitness-mania-peaks-in-jan-792547.html)
  - Cult: most users drop off within 3 to 6 months. — [Inc42](https://inc42.com/startups/curefit-high-customer-retention-in-a-low-loyalty-market)
  - Articles on why people quit "by February end" cite boring plans, unrealistic goals and impatience. — [Daily Pioneer](https://dailypioneer.com/amp/story/health-and-fitness/why-do-people-quit-gym-by-february-end); [Millennium Post](https://www.millenniumpost.in/features/news-181019)
- **Gym buddies:** Cult Squads exist specifically to ease the discomfort of working out alone. — [Inc42](https://inc42.com/startups/curefit-high-customer-retention-in-a-low-loyalty-market)
- **Protein:**
  - IMRB 2017 study (1,800 respondents): about 73% of Indian diets are protein-deficient, 84% of vegetarian diets versus 65% of non-vegetarian diets, and 93% of Indians are unaware of their ideal protein requirement. The benchmark is ICMR's 1 g/kg. — [Business Standard](https://www.business-standard.com/amp/article/pti-stories/73-indian-diets-protein-deficient-study-117072701307_1.html); [Business Standard 2018 (IDA)](https://www.business-standard.com/amp/article/pti-stories/indian-vegetarian-diets-84-protein-deficient-ida-118072400896_1.html)
  - Industry-backed: PFNDAI supported the campaign. Older than 2022.
- **Splits:** general (non-Indian) sources say full-body or PPL training 3 days a week suits beginners. Bro splits fit people who train 5 to 6 days and stay consistent, and they are debated for beginners. — [PureGym](https://www.puregym.com/us/blog/workout-splits-explained-how-to-choose-the-right-one-for-your-goals); [Boxrox](https://www.boxrox.com/push-pull-legs-split-is-it-right-for-new-lifters/)

### Inferences
- **Seasonal challenges:**
  - A built-in January "New Year" challenge.
  - A September to November "Shaadi season / Diwali ready" countdown challenge. The user enters an event date, such as their own or a cousin's wedding, and gets a goal countdown.
  - These map to real Indian motivation spikes.
- **Weeks 3 to 12 are the danger window.** Design gamification to carry users through it:
  - A low weekly target (3x/week, as with Cult Ninja).
  - Streak freezes for festivals and travel.
  - "Comeback" XP for returning after a gap, instead of punishing a broken streak.
  - Visible progress, such as PRs, body-map coverage and a monthly recap.
- **Gym buddy mode:** pair with one friend or family member, shared weekly goal, and a nudge card shared via WhatsApp when the partner hasn't logged.
- **Templates:** offer bro split, PPL, upper/lower and full-body templates, since Indian gym-goers commonly follow these. A home or bodyweight template matters even more given about 0.6% gym penetration.
- **Protein:** a lightweight daily protein tick-box or estimate, with vegetarian options such as paneer, dal, soya chunks, curd/Greek yogurt, chana and whey. This could be a sticky, culturally relevant habit without becoming a full diet tracker. Present it as general information, not medical advice.

### Gaps
- I found no recent (2022 to 2026) independent survey of Indian gym churn. Gympik's figures are older and vendor-run.
- I couldn't retrieve Reddit r/IndianFitness threads (search didn't surface them), so community sentiment on bro splits, supplements, gym buddies and the "most apps are AI garbage" view is unsourced.
- I found no data on supplement usage rates (whey and creatine) among Indian gym-goers.
- I found no data on Fitbit or Google Fit usage in India. Google Fit's API deprecation in favour of Health Connect is relevant, but I didn't verify it here.
