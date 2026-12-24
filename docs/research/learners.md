# What learners value, why they quit, what has evidence

Researched 2026-12-24. Every link was opened through a fetch tool that returns summaries (some from stored copies), so check quotes before publishing them. Reviews and forum posts are small, self-selected samples.

## Learning science

| Claim | Evidence | Feature implication |
|---|---|---|
| Subgoal labels help weaker students stay and pass | 265 Java students, not randomised: quizzes 48% vs 41% (d=0.44); "at risk" 25% vs 44%; average exam not significantly different ([paper](https://par.nsf.gov/servlets/purl/10171482), [abstract](https://scholarworks.gsu.edu/ltd_facpub/26)) | Label the steps in every worked solution |
| Parsons problems (reorder code lines) help practice; transfer unproven | 89 students with optional Parsons help: practice 20.98 vs 10.83; posttest gain not significant ([paper](https://par.nsf.gov/servlets/purl/10510493)) | Offer as a hint step, then ask them to write it |
| PRIMM (predict, run, investigate, modify, make) helps | 673 pupils aged 11-14, quasi-experiment: small effect, r=.13 ([paper](https://core.ac.uk/download/201007016.pdf)) | Lessons open with "predict the output" |
| Spacing and retrieval go with better grades | CS1, 47 students: grades 94.9 vs 87.4; correlational, may reflect study habits ([paper](https://par.nsf.gov/servlets/purl/10544324)) | Review queue |
| Interleaving helps later tests, feels worse | Physics (not code), 350 students: test medians +50% and +125%; homework accuracy lower and rated harder; midterms no different ([study](https://pmc.ncbi.nlm.nih.gov/articles/PMC8589969)) | Mixed-topic review; say why it feels hard |
| Trying before being taught can help | Second-hand: Sinha and Kapur meta-analysis of 53 studies, g=0.36, as cited [here](https://www.frontiersin.org/journals/education/articles/10.3389/feduc.2022.956416/pdf). Not shown for coding specifically | Optional "try first" on concept lessons |
| Instant, adaptive feedback keeps novices working | 25 high-schoolers: idle time 3.6% vs 22.6%; learning gain only marginal (p=.056) ([paper](https://isnap.csc.ncsu.edu/home/public/papers/MarwanICER2020.pdf)) | Specific messages per failing test |
| Instant feedback is not automatically felt as better | "Helpful feedback" 87.5% with deadline-batch feedback vs 71.7% with instant, different years, tasks and penalties ([paper](https://acris.aalto.fi/ws/portalfiles/portal/80653198/SIGCSE_2022_Immediate_and_Scheduled_Feedback.pdf)) | Explain the failure, not just pass/fail |
| Pair programming helps (needs a partner) | 18 papers, 3,308 students: better assignments, exams, pass rates ([abstract](https://digitalcommons.unf.edu/unf_faculty_publications/1812)) | Cannot build without a server; use "explain it in your words" prompts (weak substitute, unverified) |
| Letting AI write code can cost learning | Randomised, 52 engineers: quiz 50% vs 67%; no significant time saving. Asking conceptual questions went with high scores ([Anthropic](https://www.anthropic.com/research/AI-assistance-coding-skills)) | Hints explain ideas; solution is last resort |

## Gamification

- Company data (self-interested): learners reaching a 7-day streak are 3.6x more likely to finish (correlation); allowing two streak freezes raised daily actives 0.38% ([Duolingo](https://blog.duolingo.com/how-duolingo-streak-builds-habit)).
- Qualitative study of Duolingo forums and 15 interviews: XP farming and leagues led to less learning, stress and dropout; demotion was a main driver ([paper](https://arxiv.org/pdf/2203.16175)).
- A mapping study links badges, leaderboards, competitions and points most to harm: no effect, worse performance, demotivation, cheating ([paper](https://arxiv.org/pdf/2305.08346)).
- Implication: show progress; no leagues; streaks optional and forgiving.

## What learners say

- **LeetCode:** a self-taught poster was helped by spotting patterns and returning next day; frustrated by hour-long "Easy" problems ([post](https://leetcode.com/discuss/post/8345614/how-i-actually-started-on-leetcode-no-cs-xsk7/)). A user with 400+ solved forgets the key idea after months and wants spaced reminders ([post](https://leetcode.com/discuss/post/8313816/am-i-the-only-one-who-forgets-leetcode-s-0or4/), also pitching a tool). Feature: pattern notes plus review.
- **NeetCode:** topic-ordered list and brute-force-to-optimal videos praised; assumes basics, little on why problems group ([review by a competitor](https://www.lodely.com/blog/neetcode-review)). Feature: prerequisite map.
- **Boot.dev:** 4.8 on Trustpilot; game feel praised; more subjects wanted ([reviews](https://www.trustpilot.com/review/www.boot.dev?page=2)).
- **freeCodeCamp:** one learner found v9 too much reading, CSS too late, bland projects; a reply said v9 was added because typing without understanding was not enough ([thread](https://forum.freecodecamp.org/t/im-not-a-fan-of-the-v9-curriculum/796995)). Another nearly quit over poorly explained regex and repetitive drills ([thread](https://forum.freecodecamp.org/t/i-might-stop-studying-the-full-stack-developer-curriculum/752557)). Feature: visible results early, short theory.
- **Lost progress:** editor code lives in browser storage and clearing cache erases it ([thread](https://forum.freecodecamp.org/t/lost-progress-after-clearing-browser-cache/253392)). This is our biggest account-free risk.
- **The Odin Project:** one 468-day learner valued the debugging and Git lessons; hard spots were early docs, RSpec and tough projects ([post](https://dev.to/codebyblazej/my-468-day-experience-with-the-odin-project-part-2-pp8)).
- **Scrimba:** editing inside the lesson praised; one user cancelled over disjointed chapters and weak full-stack progress ([reviews](https://www.producthunt.com/products/scrimba/reviews)).
- **Frontend Masters:** quality praised; price, dated courses, access limits criticised ([reviews](https://www.trustpilot.com/review/frontendmasters.com?page=2)).
- **Codecademy:** step structure helps beginners; complaints on billing, text-heavy lessons, lag (2.4 rating) ([reviews](https://www.trustpilot.com/review/codecademy.com?page=6)).
- **Brilliant:** 4.2; complaints that it poses problems without teaching, feels childish, hard to cancel ([reviews](https://uk.trustpilot.com/review/brilliant.org?page=4)).
- **Exercism:** human mentoring called the killer feature; broken or thin tracks and share nags disliked ([HN copy](https://brianlovin.com/hn/35582079)).
- **Frontend Mentor:** real projects liked; only two reviews seen ([page](https://www.producthunt.com/products/frontend-mentor/reviews)).
- **GreatFrontEnd:** variety and system design liked; one happy user, thin evidence ([post](https://dev.to/devvobiero/greatfrontendcom-is-gem-h4b)).
- **CodeCrafters:** fun, build real tools, no setup pain ([reviews](https://www.producthunt.com/products/codecrafters/reviews)).
- **Advent of Code:** difficulty ramp plus December duties made keeping up stressful; some miss the removed leaderboard ([HN copy](https://hn.svelte.dev/item/45710006)).
- **Tutorial hell:** following along feels productive but learners freeze when building alone; advice is small, stepped projects and repeats ([article](https://www.freecodecamp.org/news/how-to-break-free-from-tutorial-hell/), opinion).
- **Stack Overflow 2025**, all respondents: learned via docs 67.8%, videos 50%, AI 44%, courses 32.7%, games/challenges 12.1% ([survey](https://survey.stackoverflow.co/2025/developers)).

## Gaps (unverified)

No Reddit thread was opened directly. No freeCodeCamp New Coder Survey results obtained. Stack Overflow 2026 and its learner-only split not checked. Effort guesses below are judgement, not measured.

## Ranked features

Strength is for usefulness to learners. Effort: S = days, M = 1-3 weeks, L = longer.

| # | Feature: what it is | Evidence | Effort | Pitfall to avoid |
|---|---|---|---|---|
|1| Runnable editor with instant tests and clear failure messages | medium | M | Bare pass/fail; freezing on infinite loops |
|2| Export/import progress and code as a file; backup reminder | medium | S | Silent loss; overwriting on import |
|3| Worked solutions with subgoal labels, brute force to optimal | strong | M | Revealing all at once |
|4| Hint ladder: idea, plan, Parsons, solution | medium | M | Stopping at reordering |
|5| Spaced review queue from solved problems | medium | M | A huge overdue backlog |
|6| Predict-run-modify-make lessons | medium | M | Long reading before first code |
|7| Short recall quizzes | medium | S | Trivia; blocking progress |
|8| Roadmap with prerequisites and "why this pattern" | weak | S | Hard locks |
|9| Stepped projects with tests, ending in capstones with fewer instructions | weak | L | Copy-along only |
|10| Mixed-topic practice with topic hidden | medium | S | Using it before basics |
|11| Placement check and skip ahead | weak | S | Forcing beginners to test |
|12| Live HTML/CSS preview, styled from lesson one | weak | M | Bland, unshowable output |
|13| Debugging exercises: fix broken code | medium | M | Puzzle tricks |
|14| Build-your-own-tool tracks (Redis, Git), browser simulated | weak | L | Fake feel; scope |
|15| Pattern notes written by learner | weak | S | Making it mandatory |
|16| Honest progress map: solved, recalled, due | weak | S | Vanity XP |
|17| Optional forgiving streak or weekly goal | weak | S | Loss warnings, guilt |
|18| "Explain your solution" then compare | weak | S | Fake grading |
|19| Offline use, fast, keyboard, mobile reading | weak | M | Stale cached content |
|20| "Stuck?" path: easier variant, debug checklist, come back later | weak | M | Shaming |

Also: link official docs from lessons; do not add leaderboards; keep lesson quality consistent across tracks.
