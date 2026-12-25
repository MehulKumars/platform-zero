# Quant

**For:** people who know Python basics (functions, loops, lists, dicts) and school maths (fractions, powers, algebra). `matching-engine` also needs heaps (`dsa/heaps`). No probability, statistics or finance assumed.
**By the end:**
- Solve probability puzzles from first principles and check them by simulation.
- Say how uncertain an estimate is, and spot luck, p-hacking and fake correlations.
- Measure return and risk, size a bet and combine assets.
- Explain how an order book and a market maker work, and build a matching engine.
- Run a backtest honestly, price a simple option, and reason aloud through interview problems.

This is education about how markets and models work. It never says what to buy. Say so in the first money lesson and keep examples about mechanisms. Where trading is mentioned as a career or pastime, note that SEBI found 88.1% of sampled individual equity-derivative traders lost money in FY26.

**What was wrong:**
- `simulation` opens the course with no definition of probability; counting, conditional probability and independence are never taught, yet `bayes` uses them.
- Variance, distributions, law of large numbers and central limit theorem are missing; `risk` uses standard deviation undefined.
- No estimation, hypothesis tests, p-values, regression or time series, so `backtests` can't say how to tell skill from luck.
- No portfolios; correlation is one `@ask`.
- About 116 words a lesson: results are stated (Kelly formula, Black-Scholes) with no derivation a learner can redo.
- No lesson on solving interview problems.

**Compared with:**
- Harvard Stat 110 (34 lectures): counting, story proofs, inclusion-exclusion, gambler's ruin, first-step analysis, indicators, the named distributions, conditional expectation, inequalities, Markov chains. https://stat110.hsites.harvard.edu/youtube
- MIT 18.05: likelihood and MLE, Bayesian updating, significance testing, confidence intervals, bootstrap, regression. https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/pages/calendar/
- MIT 18.S096: regression, time series, volatility, value at risk, portfolio and factor theory, risk-neutral pricing. https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/pages/calendar/
- OpenStax Introductory Statistics 2e: data description, sampling, intervals, two-sample and chi-square tests. https://openstax.org/books/introductory-statistics-2e/pages/preface

Markov chains are taught only as first-step analysis; calculus-based derivations are left out on purpose. Say so in the course text.

## Units
1. Chance | from counting to the normal curve | simulation, counting, conditional, bayes, expectation, variance, distributions, limit-theorems
2. Evidence | what data can and can't show | estimation, hypothesis-tests, regression, time-series
3. Money and risk | returns, mixing, sizing, testing ideas | risk, portfolios, kelly, backtests
4. Markets | books, quotes, options, problems, an exchange | orderbook, market-making, options, interview-problems, matching-engine

Checkpoints: end unit 1 (`limit-theorems`) with a mixed problem set, unit 2 (`time-series`) with "is this signal real?", unit 3 is `backtests`, unit 4 is the capstone.

Engine notes for writers: Python here is the standard library only (no numpy, pandas or scipy); use `random`, `math`, `statistics` (`NormalDist`, `linear_regression`, `correlation`). No maths typesetting: write formulas in code fences. Seed every random check and compare with tolerances.

## Lessons

### 01 simulation (deepen) Probability by experiment
- **Goal:** Define an outcome, an event and a probability, and estimate one by repetition.
- **Needs:** Python functions.
- **Teach:** Sample space, event, probability 0 to 1, complement 1 − P. With equally likely outcomes P = favourable/total, and only then (two dice: 36 ordered pairs, not 11 sums). Probability as long-run share, and as degree of belief (used in `bayes`). Estimate = hits/n; typical error √(p(1−p)/n), at most 0.5/√n; 100× more trials, 10× more accurate. Seeds. A simulation answers the model you coded.
- **Why it's like this:** intuition fails on repeated chance; simulation is an independent check.
- **Walk through:** Count 7 among 36 pairs; code it; compare.
- **People get wrong:** unequal outcomes counted as equal; a streak makes the opposite "due"; small samples.
- **Practise:** keep `quiz`, `sim montecarlo`, `code`, `quiz`; add `predict py` on the complement; `code` at least one six in 4 rolls (0.518) vs a double six in 24 throws of two (0.491).
- **Sources:** https://stat110.hsites.harvard.edu/youtube

### 02 counting (new) Counting without listing
- **Goal:** Count outcomes with the product rule, permutations and combinations.
- **Needs:** sample space.
- **Teach:** Product rule. Orderings n!. Ordered choice without replacement n!/(n−k)!; unordered C(n,k) = n!/(k!(n−k)!), because each group was counted k! times. With replacement n^k. Stars and bars C(n+k−1,k) (its outcomes are not equally likely under random draws). Over-counting: divide by symmetries. "At least one" via complement. Inclusion-exclusion for 2 and 3 sets. Pigeonhole.
- **Why it's like this:** listing explodes.
- **Walk through:** Birthday: 1 − (365·364·…)/365^n, 50.7% at n = 23, because there are 253 pairs. Flush: 4·C(13,5)/C(52,5) ≈ 0.20% (includes straight flushes).
- **People get wrong:** order mixed between top and bottom; adding overlapping events; "23 is close to half of 365".
- **Practise:** `quiz`; `predict py` `math.comb`; `code` birthday threshold; `fill` poker pair; `code` brute force with `itertools` to check a formula; `open` anagrams of a word with repeats, explained.
- **Sources:** https://stat110.hsites.harvard.edu/youtube

### 03 conditional (new) Given that
- **Goal:** Compute probabilities after learning something, and test independence.
- **Needs:** counting.
- **Teach:** P(A|B) = P(A and B)/P(B), P(B)>0: shrink the space to B. Chain rule. Independence: P(A and B) = P(A)P(B); not the same as mutually exclusive (exclusive events with positive chance are dependent). With vs without replacement. Trees. Law of total probability. Conditional independence. How you learned the fact matters (two children: "the elder is a girl" gives 1/2, "at least one is" gives 1/3, under equal independent births).
- **Why it's like this:** information removes outcomes.
- **Walk through:** Two aces from a deck: 4/52 · 3/51. Gambler's ruin by first step: fair coin, start 3, stop at 0 or 10, P(reach 10) = 0.3.
- **People get wrong:** P(A|B) = P(B|A); independent = exclusive; multiplying dependent events.
- **Practise:** `quiz`; `predict`; `code` two children both ways; `code` law of total probability; `code` ruin by simulation and recursion (at p = 0.49 it's about 0.259); `open` the courtroom swap of P(evidence|innocent).
- **Sources:** https://stat110.hsites.harvard.edu/youtube

### 04 bayes (deepen) Changing your mind correctly
- **Goal:** Update belief with evidence, in probabilities, counts and odds.
- **Needs:** conditional, total probability.
- **Teach:** Derive Bayes from the two ways to write P(A and B). Prior, likelihood, evidence, posterior. Natural counts. Odds form and likelihood ratio; several pieces multiply only if independent given the truth. A prior of 0 or 1 never moves. Monty Hall with the host's rule spelled out (knows, always opens a losing door); with a random host who happens to miss, it's 1/2.
- **Why it's like this:** evidence should be weighed by how much more expected it is under one story.
- **Walk through:** 1 in 1,000, 5% false alarms: 1.96%; a second independent positive: 28.6%.
- **People get wrong:** ignoring the base rate; counting the same evidence twice; Monty by door count alone.
- **Practise:** keep current; add `code` random-host Monty; `code` which of three coins, updating flip by flip.
- **Sources:** https://stat110.hsites.harvard.edu/youtube

### 05 expectation (deepen) Random variables and expected value
- **Goal:** Turn outcomes into numbers and price a game.
- **Needs:** conditional.
- **Teach:** Random variable = number attached to each outcome; probability table (PMF), sums to 1. E = Σ x·p. E[aX+b]. Linearity even with dependence; indicator variables. E[g(X)] ≠ g(E[X]) in general. Conditioning on the first step: E = Σ P(case)·E(given case). Optional stopping by working backwards. St Petersburg: infinite mean, so money's value and limits matter.
- **Why it's like this:** the long-run average is what a repeated price must beat.
- **Walk through:** Hats: each 1/n, total 1. Re-roll game: 3.5, 4.25, 4.67. Flips to first head: E = 1 + E/2, so 2.
- **People get wrong:** expected = most likely; positive EV means take it at any size; needing independence for sums.
- **Practise:** keep current; add `code` coupon collector (six faces 14.7); `open` expected flips to HH (6) vs HT (4) and why they differ.
- **Sources:** https://stat110.hsites.harvard.edu/youtube

### 06 variance (new) Spread
- **Goal:** Measure how far results scatter and add spreads correctly.
- **Needs:** expectation.
- **Teach:** Var = E[(X−μ)²] = E[X²]−μ²; standard deviation in the same units. Var(aX+b) = a²Var. Sum: Var X + Var Y + 2Cov; independent drops Cov; so SD of a sum of n independent is σ√n and of the mean σ/√n. Zero covariance isn't independence. Sample variance divides by n−1 because the mean was fitted to the same data. Chebyshev: at most 1/k² lies k SDs or more out.
- **Why it's like this:** squaring stops pluses and minuses cancelling and makes independent parts add.
- **Walk through:** One die: E[X²]=91/6, Var=35/12. Two games with equal mean, different spread.
- **People get wrong:** adding SDs; X+X same as two dice; SD as "average distance".
- **Practise:** `predict` X+X vs X+Y; `code` mean and variance from a PMF; `code` sample variance; `quiz` scaling; `code` show SD of mean shrinks; `open` why diversification follows.
- **Sources:** https://stat110.hsites.harvard.edu/youtube

### 07 distributions (new) The shapes that keep turning up
- **Goal:** Pick the right distribution from the story and use its mean and variance.
- **Needs:** variance.
- **Teach:** For each: story, formula, mean, variance, condition. Bernoulli p, p(1−p). Binomial C(n,k)p^k(1−p)^(n−k); np, np(1−p). Geometric (trials to first success) 1/p, (1−p)/p², memoryless. Poisson λ^k e^−λ/k!; λ, λ; rare events at a steady rate. Uniform(a,b) (a+b)/2, (b−a)²/12. Exponential rate λ: 1/λ, 1/λ², memoryless, gaps between Poisson events. Normal: 68, 95, 99.7% within 1, 2, 3 SD; z = (x−μ)/σ. Density is not probability; area is. Fat tails: daily market returns have far more extreme days than a normal predicts.
- **Why it's like this:** the same mechanisms recur.
- **Walk through:** Orders arriving 3 a second: P(none) = e^−3 ≈ 0.050. A z-score.
- **People get wrong:** binomial without independence; memoryless as "due"; everything is normal.
- **Practise:** `sort` story to distribution; `code` binomial PMF; `predict` Poisson; `code` simulate exponential gaps and count per second; `quiz` 68-95; `open` why a model misfits.
- **Sources:** https://stat110.hsites.harvard.edu/youtube

### 08 limit-theorems (new) Why averages settle
- **Goal:** Use the law of large numbers and central limit theorem, and know when they fail.
- **Needs:** variance, distributions.
- **Teach:** LLN: the sample mean approaches μ for independent draws with finite mean; it says nothing about totals "evening out" (the gap in counts typically grows like √n while the share converges). CLT: with finite variance, (mean−μ)/(σ/√n) becomes approximately standard normal whatever the source shape; slow for skewed sources; fails with infinite variance (Cauchy). Tail claims from CLT are weakest.
- **Why it's like this:** independent small pieces mostly cancel.
- **Walk through:** Means of 30 dice: predict centre 3.5, SD √(35/12/30) ≈ 0.31.
- **People get wrong:** gambler's fallacy; "data becomes normal"; n = 30 as a magic number.
- **Practise:** `sim` sample means; `predict` heads minus tails; `code` histogram of means; `code` Cauchy average not settling; checkpoint `code` three mixed problems.
- **Sources:** https://stat110.hsites.harvard.edu/youtube

### 09 estimation (new) Estimates and their error bars
- **Goal:** Estimate from data and state how wrong you might be.
- **Needs:** CLT.
- **Teach:** Population vs sample; random sampling; bias vs noise (more data fixes only noise). Mean, median, quantiles. Standard error s/√n. 95% interval mean ± 1.96 SE for large n (use t for small samples): the procedure covers the truth 95% of the time, not "95% chance this one does". Bootstrap: resample with replacement. Likelihood and maximum likelihood (coin: heads/n). Shrinkage and Laplace's rule (s+1)/(n+2).
- **Why it's like this:** one sample is one of many you might have drawn.
- **Walk through:** 60 heads in 100: 0.60 ± 0.096.
- **People get wrong:** interval meaning; SD vs SE; survivorship.
- **Practise:** `quiz`; `code` interval; `code` coverage simulation; `code` bootstrap median; `code` MLE by grid; `open` a survey of only current customers.
- **Sources:** https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/pages/calendar/ ; https://openstax.org/books/introductory-statistics-2e/pages/preface

### 10 hypothesis-tests (new) Luck or not, and p-hacking
- **Goal:** Run a test, read a p-value correctly and correct for many tries.
- **Needs:** estimation.
- **Teach:** Null hypothesis, statistic, p-value = chance, if the null and model hold, of something at least this extreme. Chosen level, one vs two sided in advance. False positive, false negative, power, effect size. Permutation test. ASA's principles: a p-value isn't P(null is true), doesn't measure size, shouldn't alone drive decisions, needs full reporting. 20 true nulls at 5%: P(at least one "hit") = 64%. Bonferroni α/m. Peeking and picking the best subgroup are p-hacking.
- **Why it's like this:** to ask whether chance alone would often do this.
- **Walk through:** 60 of 100: exact two-sided p ≈ 0.057.
- **People get wrong:** p as probability of luck; not significant = no effect; 0.049 vs 0.051.
- **Practise:** `quiz` meaning; `code` exact binomial p; `code` permutation test; `code` 1,000 useless strategies; `spot` peeking loop; `open` rewrite an overclaimed result.
- **Sources:** https://www.stat.berkeley.edu/%7Ealdous/Real_World/ASA_statement.pdf

### 11 regression (new) Correlation, lines and their traps
- **Goal:** Fit a line, read it, and reject false relationships.
- **Needs:** covariance, tests.
- **Teach:** Correlation = cov/(sx·sy), −1 to 1, straight-line only, moved by outliers. Least squares: slope = cov/var x, through the means; residuals; R² as share of variance explained. Slope in units, with its standard error. Traps: confounding, reverse cause, selection (conditioning on a common effect), Simpson's paradox, regression to the mean, trends correlating with trends, extrapolation, many predictors overfitting; fit on one part, check on another. Beta of an asset = slope of its returns on the market's; alpha = intercept.
- **Why it's like this:** squared errors give a neat, unique answer and punish big misses.
- **Walk through:** Five points by hand. A Simpson table.
- **People get wrong:** cause from correlation; high R² = good forecast; zero correlation = unrelated (y = x²).
- **Practise:** `predict` y = x²; `code` slope and intercept; `code` outlier effect; `quiz` regression to mean; `code` two independent random walks correlate; `open` explain a Simpson reversal.
- **Sources:** https://stat110.hsites.harvard.edu/youtube ; https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/pages/calendar/

### 12 time-series (new) Data with an order
- **Goal:** Tell noise, random walks and mean reversion apart without using the future.
- **Needs:** regression.
- **Teach:** Returns r = p_t/p_(t−1) − 1; log returns add over time. White noise; random walk (spread grows like √t); trend; seasonality. Stationary: mean, variance and autocorrelation don't change with time; prices usually aren't, returns are nearer. Autocorrelation at lag k. AR(1) x_t = c + φx_(t−1) + e, |φ|<1 reverts to c/(1−φ). Moving and exponential averages. Volatility clusters. Split by time, walk forward; compare with "tomorrow = today".
- **Why it's like this:** neighbours depend, so shuffling breaks it.
- **Walk through:** A chart of a random walk that looks like a trend. Lag-1 by hand.
- **People get wrong:** predicting price level and admiring the fit; seeing patterns in walks; random train/test split.
- **Practise:** `quiz` which is noise; `code` log returns; `code` autocorrelation; `code` simulate AR(1); `spot` future leak in a rolling mean; checkpoint `code` test a claimed lag signal against shuffles.
- **Sources:** https://otexts.com/fpp3/

### 13 risk (deepen) Returns and risk
- **Goal:** Compare strategies by growth, spread and worst fall.
- **Needs:** variance, time series.
- **Teach:** Compounding; arithmetic vs geometric mean; growth ≈ μ − σ²/2 for small moves. Log returns. Volatility annualised ×√252 assumes independent days. Sharpe uses excess over the risk-free rate (say when it's set to 0); its estimate is noisy: standard error of an annual Sharpe near 1 over T years ≈ 1/√T. Drawdown. Value at risk and expected shortfall, and what VaR hides. Skew, fat tails, liquidity. Leverage multiplies return and volatility and can force selling.
- **Why it's like this:** money multiplies.
- **Walk through:** +50 then −50. VaR vs shortfall on 20 numbers.
- **People get wrong:** average return = growth; low volatility = safe; VaR as maximum loss.
- **Practise:** keep current; add `code` VaR and shortfall; `quiz` how long to trust a Sharpe.
- **Sources:** https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/pages/calendar/

### 14 portfolios (new) Mixing assets
- **Goal:** Compute a mix's return and risk and explain diversification's limit.
- **Needs:** variance, correlation, risk.
- **Teach:** Weights sum to 1. Return = weighted average. Var = w1²σ1² + w2²σ2² + 2w1w2ρσ1σ2. Volatility is below the average unless ρ = 1. n equal assets with common ρ: σ²(1/n + (1−1/n)ρ), floor ρσ². Minimum variance weights; efficient frontier; adding a risk-free asset gives a line of mixes with the best Sharpe one. Inputs are estimated, so optimisers chase errors; equal weights are a tough baseline. Correlations rise in crises.
- **Why it's like this:** independent ups and downs partly cancel (Markowitz's idea).
- **Walk through:** Two 10% assets: ρ = 1, 0.5, 0, −1 give 10, 8.66, 7.07, 0%. Volatilities 10% and 20%, ρ = 0: 80/20 gives 8.9%.
- **People get wrong:** many names = diversified; past correlation is fixed; optimiser output is exact.
- **Practise:** `quiz`; `code` two-asset variance; `code` sweep for minimum; `sim` frontier; `code` n assets floor; `open` why a "diversified" set fell together.
- **Sources:** https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/pages/calendar/

### 15 kelly (deepen) How much to bet
- **Goal:** Derive a bet size that grows wealth and explain why to bet less.
- **Needs:** expectation, logs, variance.
- **Teach:** Explain logarithms first. Growth g(f) = p ln(1+fb) + (1−p) ln(1−f); best where slope is zero: f = p − (1−p)/b (show the two lines of algebra, state the derivative rule used). Negative edge: don't bet. About 2f* gives zero growth (exact only in a small-edge limit). Half Kelly keeps about three quarters of growth. Continuous version μ/σ². Assumes known odds, repeatability and no minimum stake. Ruin and drawdowns.
- **Why it's like this:** wealth multiplies, so maximise the average of its log.
- **Walk through:** p=0.6, b=1: f=0.2, g ≈ 0.0201 per bet.
- **People get wrong:** maximise expected wealth; Kelly is safe; edge is known.
- **Practise:** keep current; add `code` wrong-edge penalty. In Haghani and Dewey's experiment (61 people, 60% coin) 28% went bust.
- **Sources:** https://arxiv.org/pdf/1701.01427

### 16 backtests (deepen) Backtests that lie
- **Goal:** Run a backtest that wouldn't fool you.
- **Needs:** tests, time series, risk.
- **Teach:** Look-ahead (signal at close can't trade at that close), survivorship, revised data, adjustments for splits and dividends, costs (fees, taxes, spread, slippage, borrow), capacity, data snooping, too few independent trades. Train, validate, one final test; walk-forward. Count every variant; best of k useless strategies looks good; the deflated Sharpe ratio adjusts for trials and non-normal returns. Test the code on random data. Set a stop rule in advance. Paper trade.
- **Why it's like this:** history is one sample that you can search until it agrees.
- **Walk through:** One strategy's Sharpe after removing each fault in turn.
- **People get wrong:** out-of-sample reused; costs later; a smooth curve is good news.
- **Practise:** keep current; add `code` apply costs from turnover; `code` walk-forward split.
- **Sources:** https://papers.ssrn.com/abstract=2460551

### 17 orderbook (deepen) How a price comes about
- **Goal:** Read a book, apply priority and compute a trade's cost.
- **Needs:** dicts.
- **Teach:** Bid, ask, spread, mid, depth, tick, lot. Limit, market, marketable limit, immediate-or-cancel, fill-or-kill, stop, iceberg. Price-time priority (FIFO). Some futures use pro rata by size with rounding leftovers allocated by later steps (CME). On CME FIFO an order loses its place if price or quantity goes up. Trade prints at the resting price. Auctions at open and close. Average fill, slippage, impact, fees. Liquidity can vanish. Rules differ by exchange: name whose.
- **Why it's like this:** price priority rewards better offers; time rewards committing first.
- **Walk through:** A market buy sweeping two levels.
- **People get wrong:** one "price"; mid is tradable; limit orders are free.
- **Practise:** keep current; add `code` pro rata allocation; `quiz` which change loses priority.
- **Sources:** https://cmegroupclientsite.atlassian.net/wiki/spaces/EPICSANDBOX/pages/457218521

### 18 market-making (deepen) Make a market
- **Goal:** Quote two prices, update on trades and control inventory.
- **Needs:** order book, Bayes, expectation.
- **Teach:** Quote = fair value ± half width. Edge per fill vs inventory risk vs adverse selection. Glosten-Milgrom: ask = E[value | a buy], bid = E[value | a sell], so a spread exists with no costs. Skew against inventory. Avellaneda-Stoikov's reservation price s − qγσ²(T−t), terms explained in words. Width grows with uncertainty. Interview etiquette: state fair value, confidence, position; update after each trade.
- **Why it's like this:** whoever takes your price may know more.
- **Walk through:** Value 80 or 120, p = 0.5, 20% informed: ask 104, bid 96 (show the Bayes step).
- **People get wrong:** wider is safer forever; ignoring position; not moving after a hit.
- **Practise:** keep `sim market`, two `code`; add `code` reservation price; `chat` live quoting.
- **Sources:** https://math.nyu.edu/%7Eavellane/HighFrequencyTrading.pdf ; https://www.janestreet.com/probability-markets/

### 19 options (deepen) Options and Black-Scholes intuition
- **Goal:** Price a small option by copying it and explain the formula's inputs.
- **Needs:** expectation, distributions.
- **Teach:** Call and put, strike, expiry, premium, payoff vs profit, buyer and seller risk, European vs American. Put-call parity C − P = S − K (zero rates, no dividends). No arbitrage, replication, delta, risk-neutral probability q = (S−down)/(up−down). Two-step tree. Black-Scholes inputs S, K, T, r, σ and assumptions (constant volatility, lognormal prices, continuous costless trading). At the money, short time, ≈ 0.4·S·σ·√T. Greeks in words. Implied volatility and the smile.
- **Why it's like this:** two things with identical payoffs must cost the same.
- **Walk through:** 100 to 120 or 90, strike 105: δ = 0.5, price 5. S=100, σ=0.2, T=1: 7.97 vs rule 8.
- **People get wrong:** real probability sets the price; N(d2) is a real-world forecast; selling is free money.
- **Practise:** keep current; add `code` put-call parity check; `code` two-step tree; `quiz` what volatility does.
- **Sources:** https://ocw.mit.edu/courses/18-s096-topics-in-mathematics-with-applications-in-finance-fall-2013/pages/calendar/

### 20 interview-problems (new) Brain teasers from first principles
- **Goal:** Attack an unseen puzzle with a method and say your reasoning.
- **Needs:** units 1, 4.
- **Teach:** Moves: small cases, symmetry, complement, indicators, first-step equations, backwards induction, states, invariants and parity, bounds and sanity checks. Fermi estimates with ranges. Mental arithmetic tricks. Say assumptions; change them when asked.
- **Why it's like this:** interviewers watch the method.
- **Walk through (original framings of classics):** passengers and a lost seat (1/2); ants on a stick (they pass through, so longest distance); broken stick triangle (1/4).
- **People get wrong:** memorised answers; guessing before small cases; silence.
- **Practise:** `quiz` pick the move; `code` brute force n = 2..8 to find the pattern; `code` states for a pattern-wait game; `chat` with hints; `open` an estimate; `open` full solution aloud.
- **Sources:** https://www.janestreet.com/probability-markets/ ; https://math.ou.edu/~kcheng/old_web_20150504/A_Practical_Guide_To_Quantitative_Finance_Interviews.pdf (partial excerpt; don't copy its problems' wording)

### 21 matching-engine (deepen, capstone) Terminus: build a matching engine
- **Goal:** Build a correct, fast order book and prove it against a slow one.
- **Needs:** order book, heaps.
- **Teach:** Invariants: book never crossed after matching; quantity conserved; best price then oldest; trade at resting price; integer ticks. Price levels as queues, id lookup, lazy cancel, complexity of each operation and what "amortised" means. Differential and property testing. Latency percentiles.
- **Why it's like this:** exchanges must be deterministic.
- **Walk through:** Trace five orders through levels and heap.
- **People get wrong:** trading at the incoming price; stale heap entries; measuring averages.
- **Practise:** keep the three; add `code` immediate-or-cancel and fill-or-kill; `code` check invariants over random orders.
- **Sources:** https://cmegroupclientsite.atlassian.net/wiki/spaces/EPICSANDBOX/pages/457218521

## Pictures needed
Exist: `montecarlo`, `bayes`, `kelly`, `book`, `market`. New, in order of value:
- `samplemeans`: pick a source shape and n, histogram of means with normal curve (limit-theorems; also estimation).
- `distribution`: sliders for binomial, Poisson, exponential, normal (distributions).
- `walk`: many random walks and AR(1) paths, φ slider (time-series).
- `scatter`: drag points, live correlation and fitted line (regression).
- `frontier`: two or three assets, correlation slider, risk-return curve (portfolios).
- `payoff`: option payoff and value with volatility and time sliders (options).
- `bestofk`: best of k random equity curves, in and out of sample (hypothesis-tests, backtests).
