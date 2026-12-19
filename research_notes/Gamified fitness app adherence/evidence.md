# Evidence on gamification and behaviour-change techniques for exercise adherence

## 1. Effect sizes and durability: meta-analyses and landmark RCTs

### Takeaway
Gamification gives a real but modest boost to physical activity: pooled g ≈ 0.42 across RCTs, roughly a few hundred to about 900 extra steps a day. The boost mostly fades once the game or incentive stops. Only a minority of designs keep working afterwards, usually ones built on competition, commitment or habit-building. Experts cannot reliably predict which designs will work, so the developer should A/B test.

### Cited Findings
- **Mazeas et al. 2022 (JMIR), a meta-analysis of RCTs.** Covers 16 studies and 2,407 participants. Gamified interventions gave a small-to-medium increase in physical activity (Hedges g = 0.42, 95% CI 0.14–0.69, random effects). The protocol was preregistered (PROSPERO CRD42020186882). — [JMIR](https://www.jmir.org/2022/1/E26779/); [preprint abstract](https://preprints.jmir.org/preprint/26779)
- Mazeas 2022: the effect persisted after interventions ended, but long-term effects were small and variable. — [JMIR accepted preprint](https://preprints.jmir.org/preprint/26779/accepted)
- A critique letter of Mazeas pointed to heterogeneity in the "dose" of gamification and questioned whether the results apply to older adults. — [PMC letter](https://pmc.ncbi.nlm.nih.gov/articles/PMC9115653)
- **Patel et al. 2019, STEP UP RCT (JAMA Internal Medicine).**
  - Sample: N = 602 adults with BMI ≥25 from 40 US states, over 24 weeks.
  - Arms: control vs. three gamified arms (support, collaboration, competition). All gamified arms used points and levels, with 70 points granted weekly and 10 lost per missed day (loss framing), plus pre-commitment, a gradual goal ramp-up and a "fresh start" each week.
  - During the intervention, compared with control: competition +920 steps a day (95% CI 513–1,328), support +689, collaboration +637. The gamified arms did not differ significantly from each other.
  - During follow-up, only competition still beat control (+569 steps a day, 95% CI 142–996). Support and collaboration were not significant.
  - Funded by Deloitte and the Penn Nudge Unit.
  - Sources: [PMC full text](https://pmc.ncbi.nlm.nih.gov/articles/PMC6735420); [Penn Medicine release](https://pennmedicine.org/news/news-releases/2019/september/using-a-wearable-device-to-exercise-more-add-competition-to-improve-your-results); [ACC summary](https://www.acc.org/latest-in-cardiology/articles/2019/11/26/08/23/key-takeaways-regarding-gamification-to-increase-physical-activity)
- **Milkman et al. 2021 "Megastudy" (Nature 600:478–483).**
  - Sample: 61,293 members of 24 Hour Fitness. 30 scientists from 15 universities designed 54 four-week digital programmes.
  - About 45% of programmes significantly increased weekly gym visits, by 9% to 27%.
  - Persistence: a preprint version reports that only about 8% of interventions produced behaviour change that lasted beyond the 4-week programme. This comes from the preprint, not the final Nature paper, so it needs checking.
  - Expert panels could not predict which designs would work best.
  - Sources: [Caltech record](https://authors.library.caltech.edu/records/mys88-cc756); [WEF summary](https://www.weforum.org/stories/health-and-healthcare-systems/science-fitness-goal-motivation/); [preprint PDF](https://Www.Gwern.net/doc/statistics/prediction/2021-milkman.pdf)
- **Best megastudy arm:** a small bonus (about 9 extra cents' worth of points) for returning after a missed workout gave +27% attendance. The base programme of planning prompts, reminders and about 20 cents of points per visit gave +9%. Milkman says the bonus worked by stressing "don't miss twice in a row", not through the money itself. — [Knowledge at Wharton](https://knowledge.wharton.upenn.edu/?p=19390)
- **Patel et al. 2016 (Annals of Internal Medicine), loss vs. gain framing.**
  - Sample: N = 281 adults with overweight or obesity; goal of 7,000 steps a day; 13-week intervention plus follow-up.
  - Arms: gain (earn $1.40 per day goal met), lottery, and loss ($42 given upfront each month, with $1.40 removed per missed day).
  - Only the loss arm increased the share of days the goal was met: 45% vs. 30% for control (adjusted difference 0.16, 95% CI 0.06–0.26).
  - The difference in mean daily steps (5,880 vs. 5,031) was not significant.
  - All effects disappeared during follow-up.
  - Sources: [CHIBE](https://chibe.upenn.edu/blog/move-it-or-lose-it/); [Drexel record](https://researchdiscovery.drexel.edu/esploro/outputs/journalArticle/Framing-Financial-Incentives-to-Increase-Physical/991019299111904721)
- **Mitchell et al. 2020 (BJSM), a meta-analysis of financial incentives.**
  - Covers 23 RCTs with 6,074 participants.
  - After incentives were withdrawn, the pooled effect was about +514 steps a day (95% CI 313–715; 9 studies).
  - Only 4 of 18 studies individually reported benefits after the incentive ended, and the authors note that this vote count and the pooled estimate do not agree.
  - Source: [BJSM PDF](https://bjsm.bmj.com/content/bjsports/54/21/1259.full.pdf)
- A separate 2020 meta-analysis in the American Journal of Health Promotion (51 trials) found a smaller effect on walking after incentives ended (0.11, CI 0.00–0.22, touching zero). — [AJHP](https://pubmed.ncbi.nlm.nih.gov/32672050/)
- **Michie et al. 2009 (Health Psychology), a meta-regression of behaviour-change techniques (older but foundational).**
  - Covers 122 evaluations with N = 44,747; overall effect d = 0.31 (95% CI 0.26–0.36).
  - Self-monitoring explained the most heterogeneity (13%).
  - Self-monitoring combined with at least one other self-regulation technique (goal-setting, feedback, review of goals) worked better than other interventions: d = 0.42 vs. 0.26.
  - Source: [PubMed](https://pubmed.ncbi.nlm.nih.gov/19916637/)
- A 2020 meta-review found that no single behaviour-change technique was consistently linked to better outcomes. — [PMC7429262](https://pmc.ncbi.nlm.nih.gov/articles/PMC7429262)

### Inferences
- Expect any gamification layer to add roughly 0.3–0.4 SD, or about 500–900 steps a day, while it is active, and to lose much of that when it ends. Durable benefit has to come from habit formation, not from the game itself.
- Because experts cannot predict which designs win (Milkman 2021), a solo developer should ship small variants and measure retention rather than trust intuition.

### Gaps
- I could not access the full text of Mazeas 2022, so its moderator analyses (which game elements matter) and its exact I² are not recorded here.
- I could not verify the per-week visit figures or the persistence results in the published version of the Milkman megastudy (PMC and the PDF were inaccessible).

## 2. Which mechanics work, and which backfire

### Takeaway
The strongest evidence supports these mechanics:
- self-monitoring combined with goals and feedback
- loss-framed points
- competition or social comparison in small groups
- rewards for coming back after a miss
- commitment contracts, for the minority who opt in
- if-then implementation intentions
- temptation bundling
- fresh-start framing

Pure social "support" arms can do worse than nothing. Evidence for badges, avatars and narrative on their own is thin.

### Cited Findings
- **Competition vs. support (Zhang, Centola et al. 2016, Preventive Medicine Reports).**
  - RCT with N = 790, over 11 weeks, using 6-person anonymous online groups.
  - Mean class attendance: social comparison 35.7; comparison plus support 38.5; control 20.3; support only 16.8, which was lower than control.
  - Comparison worked whether incentives were individual or team-based.
  - Sources: [PMC5008041](https://pmc.ncbi.nlm.nih.gov/articles/PMC5008041/); [Penn Today](https://penntoday.upenn.edu/research/online-competition-not-online-social-support-motivates-people-to-exercise)
- **STEP UP** also found competition was the only arm still effective after the game ended (+569 steps). — [PMC6735420](https://pmc.ncbi.nlm.nih.gov/articles/PMC6735420)
- **Loss aversion / loss-framed points:**
  - Loss framing beat gain framing and a lottery for goal attainment (Patel 2016). — [CHIBE](https://chibe.upenn.edu/blog/move-it-or-lose-it/)
  - STEP UP used "start with 70 points, lose 10 per miss". — [PMC6735420](https://pmc.ncbi.nlm.nih.gov/articles/PMC6735420)
  - No study found here isolates the contribution of loss framing within gamification.
- **Rewards for returning after a miss** were the best of the 54 megastudy arms (+27%). — [Wharton](https://knowledge.wharton.upenn.edu/?p=19390)
- **Commitment contracts (Royer, Stehr & Sydnor, AEJ Applied 2015).**
  - About 1,000 employees. A temporary gym incentive roughly doubled use during the incentive period, but long-run effects were modest.
  - Offering a self-funded commitment contract afterwards produced lasting gains, still visible 12–18 months later, even though very few people took it up.
  - Sources: [NBER w18580](https://www.nber.org/papers/w18580); [AEA summary](https://benny.aeaweb.org/research/how-can-financial-incentives-healthy-habits)
- **Commitment contracts, welfare caveat (Carrera et al.).** In about 1,248 gym members, take-up was higher and exercise increased, but commitment contracts lowered consumer surplus compared with simple subsidies. — [NBER w26161](https://www.nber.org/papers/w26161.pdf)
- **Temptation bundling:**
  - Milkman, Minson & Volpp 2014 (N = 226): restricting tempting audiobooks to the gym raised visits by 51% (full treatment) and 29% (intermediate) at first, but the effect decayed, especially after Thanksgiving. — [PMC4381662](https://pmc.ncbi.nlm.nih.gov/articles/PMC4381662/)
  - Kirgios et al. 2020 (OBHDP; N = 6,792, four-week programme): free audiobooks plus encouragement to bundle raised the chance of a weekly workout by 10–14%, with effects lasting up to 17 weeks after the programme. Encouragement alone had only a small effect, and only on whether people worked out at all, not on how often. — [Upenn repository](https://repository.upenn.edu/handle/20.500.14332/37902)
- **Implementation intentions ("if-then" plans):**
  - Bélanger-Gravel et al. 2013 (Health Psychology Review) found a small-to-medium effect, cited secondarily as d ≈ 0.31, sustained at no-contact follow-up.
  - Plans that include barrier management ("if X gets in the way, then I'll do Y") were stronger.
  - Sources: [McMaster summary](https://www.mcmasteroptimalaging.org/full-article/HE/meta-analytic-review-effect-implementation-intentions-physical-activity-25322); [PMC5110541](https://pmc.ncbi.nlm.nih.gov/articles/PMC5110541)
  - Treat d = 0.31 as a secondary citation.
- **Fresh-start effect (Dai, Milkman & Riis 2014, Management Science).**
  - Gym visits, "diet" searches and goal commitments all rise after temporal landmarks: start of a week, month, semester or year, a birthday, or a holiday.
  - In Penn students, the birthday bump in gym attendance was equivalent to keeping the gym open two extra hours.
  - Sources: [Paper PDF](https://faculty.wharton.upenn.edu/wp-content/uploads/2014/06/Dai_Fresh_Start_2014_Mgmt_Sci.pdf); [Wharton](https://knowledge.wharton.upenn.edu/article/need-fresh-start-heres-begin/)
- **Self-monitoring with goals and feedback** is the most robust behaviour-change technique combination: d = 0.42 vs. 0.26 (Michie 2009). — [PubMed](https://pubmed.ncbi.nlm.nih.gov/19916637/)
- **Streaks (Silverman & Barasch 2023, Journal of Consumer Research 49(6):1095–1117; 7 studies).**
  - Highlighting an intact streak in a behaviour log increases later engagement compared with highlighting a broken one.
  - After a break, people show a small but reliable drift away from the behaviour, and some switch to a different activity rather than restart.
  - The effect is stronger when people blame themselves for the break.
  - It is weaker when the streak can be "repaired" (i.e., the motivating pull of the streak falls when repair is available).
  - Sources: [CU Boulder](https://www.colorado.edu/business/faculty-research/2023/04/19/or-track-how-broken-streaks-affect-consumer-decisions); [UDel repository](https://udspace.udel.edu/items/42ce576b-8e1f-429a-8541-e29e48dbcfbb); [Psychology Today](https://www.psychologytoday.com/us/blog/ulterior-motives/202306/how-broken-streaks-sap-motivation)
- **Industry streak data (Duolingo):** streak widgets reportedly gave +60% "commitment", and a redesign gave +40% more users on 7-day-plus streaks. These are company-reported figures from a practitioner article, not controlled research. — [Smashing Magazine](https://smashingmagazine.com/2026/02/designing-streak-system-ux-psychology/)

### Inferences
- Competition works better when it is framed as comparison against a small group of similar peers (about 6) than as a global leaderboard. This is extrapolated from Zhang 2016 and STEP UP, which used small groups; no global leaderboard was tested.
- "Support" or chat features without comparison or accountability can lower engagement, so don't assume a social feed helps.
- In the megastudy the "missed-workout bonus" matters more than the size of the reward, so a "comeback XP" mechanic is cheap to build and well supported.
- Streak repair or freeze lowers the motivating pull of an intact streak, but should limit drop-out after a break. This is a real trade-off with no proven answer; framing a missed day as external or forgivable ("life happens") may reduce the self-blame that drives drop-out.

### Gaps
- I found no high-quality RCT that isolates badges, avatars, narrative/quests or variable rewards for physical activity. Mazeas's moderator analyses may cover this, but I could not access them.
- I found no peer-reviewed data on global leaderboards vs. small-group comparison.
- I did not find published peer-reviewed tests of BJ Fogg's Tiny Habits method in this search, so its evidence base is unverified.

## 3. Over-justification, streak anxiety and burnout, and novelty decay

### Takeaway
Tracking and external rewards can raise how much people do in the short term while lowering intrinsic enjoyment and later activity. Effects of incentives and gamification usually decay within weeks of the intervention ending. Broken streaks cause measurable disengagement.

### Cited Findings
- **Etkin 2016 (Journal of Consumer Research 42:967–984; 6 experiments on walking, reading and colouring).** Measuring an activity increased how much people did but reduced enjoyment, and could reduce later activity, because it turned the activity into "work". In a reading study (N = 310), framing the activity around learning rather than fun removed the drop in enjoyment. — [Duke Scholars](https://scholars.duke.edu/publication/1134328); [Fuqua](https://www.fuqua.duke.edu/duke-fuqua-insights/etkin-counting-steps)
- **Patel 2016:** steps fell in all incentive arms once incentives stopped. — [Drexel](https://researchdiscovery.drexel.edu/esploro/outputs/journalArticle/Framing-Financial-Incentives-to-Increase-Physical/991019299111904721)
- **Temptation bundling decay:** the 2014 effects faded over weeks, especially after holidays. — [PMC4381662](https://pmc.ncbi.nlm.nih.gov/articles/PMC4381662/)
- **Megastudy:** only about 8% of arms produced lasting change (preprint figure). — [preprint](https://Www.Gwern.net/doc/statistics/prediction/2021-milkman.pdf)
- **Koivisto & Hamari 2019 systematic review (16 comparison studies on gamified physical activity):** most studies relied on self-report and short evaluation periods that are probably inflated by novelty effects. — [UTU record](https://research.utu.fi/converis/portal/detail/Publication/41242370?lang=en_US)
- **Plateau effects** appeared in a gamified step-count intervention, and responses depended on baseline steps. — [PMC11347891](https://pmc.ncbi.nlm.nih.gov/articles/PMC11347891)
- **Long-term gamified gym-course study** (arXiv 2107.12597; personalised vs. generic gamification) is relevant to decay but was not read in detail. — [arXiv](https://arxiv.org/pdf/2107.12597)
- **Broken streaks** lead to small, reliable disengagement (Silverman & Barasch 2023). — [CU Boulder](https://www.colorado.edu/business/faculty-research/2023/04/19/or-track-how-broken-streaks-affect-consumer-decisions)
- **Controlled forms of motivation** (pressure, guilt, external contingencies) are linked to boredom, disinterest and drop-out in the exercise literature reviewed by Rodrigues et al. 2018 (35 studies). — [Frontiers PDF](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2018.02141/pdf)

### Inferences
- Rewards should be informational, telling the user "you're getting stronger" (competence feedback), rather than controlling, as in "do this to earn points". This lowers the risk of over-justification.
- Plan for novelty decay from the start. Rotate challenges and seasons, and shift the user's reliance from game mechanics to cues and routine by around weeks 6–12.

### Gaps
- Deci, Koestner & Ryan 1999 (Psychological Bulletin) is the foundational over-justification meta-analysis: expected tangible rewards undermine intrinsic motivation, while verbal or informational feedback does not. I did not verify it in this session, so cite it only after checking.
- I found no peer-reviewed study that directly measures "streak anxiety" (an emotional outcome) in fitness apps; claims on this come from blogs and consultants such as Yu-kai Chou.

## 4. Self-Determination Theory applied to fitness design, and habit timing

### Takeaway
Autonomous motivation, and especially intrinsic enjoyment, predicts long-term exercise adherence. Competence satisfaction also predicts participation. Habits take weeks to months to form: about 66 days median for simple daily behaviours, about 4 sessions a week for 6 weeks as a minimum gym "dose", and about 6 months for gym habits in large data. Once formed, habits run on context and timing cues and become less sensitive to rewards.

### Cited Findings
- **Teixeira et al. 2012 (IJBNPA systematic review):**
  - Consistent positive link between autonomous motivation and exercise.
  - Identified regulation (valuing the outcome) predicts early adoption; intrinsic motivation predicts long-term adherence.
  - Competence satisfaction predicts participation.
  - Evidence on some specific SDT constructs is mixed.
  - Source: [PubMed](https://pubmed.ncbi.nlm.nih.gov/22726453/); [PMC3441783](https://pmc.ncbi.nlm.nih.gov/articles/PMC3441783)
- **Lally et al. 2010 (European Journal of Social Psychology; older but foundational).**
  - Sample: 96 participants, 82 analysed, over 84 days.
  - Median time to reach 95% of peak automaticity was 66 days, with a range of 18 to a predicted 254 days.
  - Missing a single day did not significantly harm habit formation, but highly inconsistent performance did.
  - More complex behaviours (exercise) took longer than simple ones.
  - Sources: [UCL](https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit); [UCL BSH blog](https://blogs.ucl.ac.uk/bsh/2012/06/29/busting-the-21-days-habit-formation-myth/.)
- **Kaushal & Rhodes 2015 (Journal of Behavioral Medicine):** a longitudinal (non-randomised) study of 111 new gym members found at least 4 sessions a week for 6 weeks was the minimum to establish an exercise habit. The authors recommend keeping workouts simple and enjoyable and prioritising consistency. — [PubMed](https://pubmed.ncbi.nlm.nih.gov/25851609/)
- **Buyalskaya et al. 2023 (PNAS), using more than 12 million gym check-ins from 24 Hour Fitness:**
  - Gym habits take months to form (about 6 months on average, per the press release); handwashing habits take weeks.
  - For 76% of gym-goers, time since the last visit was a key predictor of the next one. Time of day mattered little.
  - More habitual gym-goers responded less to a reward intervention.
  - Sources: [PMC10151500](https://pmc.ncbi.nlm.nih.gov/articles/PMC10151500); [Caltech](https://neuroscience.caltech.edu/news/no-magic-number-for-time-it-takes-to-form-habits)

### Inferences
Mapping SDT onto app features:
- **Autonomy:** let users choose their goals, exercise types and workout mode (bodyweight, timed, weights). Avoid forced, controlling notifications.
- **Competence:** show progress-of-mastery feedback, such as personal records, volume trends and level-ups tied to real progress, and set goals that ramp up gradually (as STEP UP did).
- **Relatedness:** small-group comparison or teams. The evidence favours a comparative element over pure support.

"Time since last visit" being the top predictor (Buyalskaya) supports the "don't miss twice" design (Milkman megastudy) and justifies gap-based nudges. Lally's finding that a single miss doesn't hurt supports forgiving streak design.

### Gaps
- I found no RCT that directly manipulates the three SDT needs inside a fitness app's game mechanics.
- Wood & Neal's habit work (e.g., the 2007 Psychological Review paper and 2016 reviews) was not retrieved in this session, so its specific claims are unverified here.

## 5. Concrete design implications

### Takeaway
Reward showing up and coming back, not raw performance. Make a single miss forgivable and make two misses in a row the thing to avoid. Use small-group comparison, loss-framed weekly point budgets, if-then planning and fresh-start resets. Hand off from game to habit over about 2–6 months.

### Cited Findings
- **Weekly point budgets with a fresh start:** STEP UP's structure (70 points a week, minus 10 per miss, reset every week, with goals ramping up) produced +637 to +920 steps a day. — [PMC6735420](https://pmc.ncbi.nlm.nih.gov/articles/PMC6735420)
- **Comeback bonus:** a bonus for returning after a missed workout gave +27% visits, the best of 54 arms. — [Wharton](https://knowledge.wharton.upenn.edu/?p=19390)
- **Opt-in commitment contracts or "pledges":** low take-up, but lasting effects among those who signed. — [NBER w18580](https://www.nber.org/papers/w18580)
- **If-then planning prompts with barrier plans:** effect d ≈ 0.31, sustained. — [McMaster](https://www.mcmasteroptimalaging.org/full-article/HE/meta-analytic-review-effect-implementation-intentions-physical-activity-25322)
- **Fresh-start prompts** on Mondays, the 1st of the month and birthdays. — [Dai et al. 2014](https://faculty.wharton.upenn.edu/wp-content/uploads/2014/06/Dai_Fresh_Start_2014_Mgmt_Sci.pdf)
- **Temptation bundling:** pair workouts with a podcast or audiobook the user only allows themselves while exercising. — [Kirgios et al.](https://repository.upenn.edu/handle/20.500.14332/37902)
- **Frame tracking around mastery or learning** rather than "fun", to avoid the measurement drop in enjoyment. — [Fuqua / Etkin](https://www.fuqua.duke.edu/duke-fuqua-insights/etkin-counting-steps)

### Inferences (design recommendations for HealthX, derived from the findings above)
1. **Streak design:**
   - Count streaks in weeks, e.g., "3 workouts this week", rather than days. This fits the habit dose of about 4 sessions a week and avoids daily-streak anxiety.
   - Allow one forgiven miss, since Lally found a single miss doesn't hurt.
   - Put the emphasis on "never miss twice".
   - Avoid unlimited paid streak repair, because repair weakens the streak's pull (Silverman & Barasch).
2. **XP from attendance and effort, with PRs as competence feedback:**
   - Base XP on showing up and effort.
   - Show personal records as competence feedback rather than as the main currency, so beginners and bodyweight users aren't penalised.
   - Support timed (minutes) and bodyweight exercise types so every exercise earns progress fairly, which supports autonomy and competence.
3. **Small "squads" of about 4–8 people** with weekly comparison, plus an optional team goal. Don't rely on a cheer/support feed alone (Zhang 2016).
4. **Weekly reset with a loss-framed budget,** e.g., start the week at full "energy" and protect it.
5. **Comeback quest:** extra XP for the first workout after a miss.
6. **Onboarding if-then plan:** "When [cue/time], I will [workout] at [place]; if [barrier], then [backup, such as a 10-minute bodyweight session]". Include a micro-commitment fallback.
7. **Plan for decay:**
   - Seasonal or 4-week challenges, the megastudy programme length.
   - Over 6–24 weeks, gradually shift messaging from points to identity and habit ("you're a 3x-a-week person").
   - Expect habitual users to care less about rewards (Buyalskaya).
8. **A/B test mechanics** instead of trusting intuition, since experts failed to predict the megastudy winners.

### Gaps
- No direct trial evidence covers week-based vs. day-based streaks in fitness apps; recommendation 1 is an inference.
- No trial evidence was found on mechanics for strength or gym-logging apps specifically (most RCTs use step counts or gym check-ins).
