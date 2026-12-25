---
title: Data with an order
goal: Tell noise, random walks and mean reversion apart without using the future.
min: 35
checkpoint: yes
---
@quiz Which of these can you shuffle without losing anything important?
+ 200 separate rolls of one die | Each roll ignores the others, so the order carries no information.
- A city's temperature each day for a year | Today is close to yesterday, and the seasons run in order. Shuffling destroys both.
- Your height measured each month | It only makes sense in order.
@end

A **time series** is a list of values in time order. Neighbours often depend on each other, so the methods that treat rows as independent can mislead.

Three patterns to name first. A **trend** is a long rise or fall. **Seasonality** is a pattern that repeats on a fixed cycle, such as busier weekends. **White noise** is a run of independent values with the same mean and spread: nothing to predict beyond the mean.

A **random walk** is a running total of white noise steps. With steps of +1 or −1, the variances of independent steps add, so after t steps the SD is the square root of t: 10 after 100 steps, 20 after 400. A walk can climb for a long stretch and look exactly like a trend, with nothing pushing it.

## Change, not level

For a price p at time t, the **simple return** is the fraction it changed. The **log return** is the natural logarithm of the ratio.

```math
r_t = \frac{p_t}{p_{t-1}} - 1 \qquad \ell_t = \ln \frac{p_t}{p_{t-1}}
```

Go from 100 to 110 to 99. The simple returns are +10% and −10%, which add to 0, yet you're down 1%. The log returns are about 0.0953 and −0.1054, and their sum, −0.0101, is the logarithm of 99/100. Log returns add over time.

A series is **stationary** when its mean, variance and the links between neighbours stay the same over time. A random walk isn't, since its variance grows. Price levels usually aren't either, and returns are nearer to it.

@code py Log returns
Return the list of log returns of a list of prices.
== starter
import math

def log_returns(prices):
    return []

print(log_returns([100, 110, 99]))
== solution
import math

def log_returns(prices):
    return [math.log(b / a) for a, b in zip(prices, prices[1:])]

print(log_returns([100, 110, 99]))
== tests
import math
check("two changes", [round(v, 4) for v in log_returns([100, 110, 99])], [0.0953, -0.1054])
check("one price has no return", log_returns([50]), [])
check("they add up to the whole change", round(sum(log_returns([8, 9, 7, 12])), 6), round(math.log(12 / 8), 6))
== wrong
def log_returns(prices):
    return [b / a - 1 for a, b in zip(prices, prices[1:])]
== hint
`zip(prices, prices[1:])` gives each price with the next one.
== hint
Each entry is `math.log(later / earlier)`.
== why
The wrong version gives simple returns. They're close for small moves, and they don't add.
@end

## Do neighbours resemble each other?

**Autocorrelation** at lag k measures how a value relates to the value k steps earlier.

@rule Autocorrelation at lag k
1. Take each value's deviation from the mean of the whole series.
2. Multiply each deviation by the one k places before it, and add the products.
3. Divide by the sum of all squared deviations.

Positive means highs tend to follow highs. Negative means highs tend to follow lows. For white noise it is near 0, within about 2 divided by the square root of the length.
@end

@walk text Lag 1 by hand for 2, 3, 5, 6, 4
== step
| expr~: mean = 20 / 5 = 4
One mean for the whole series.
== step
| expr~: deviations = −2, −1, 1, 2, 0
Rule 1.
== step
| ask: What are the neighbour products? :: 2, −1, 2, 0 | 4, 1, 1, 4, 0 | −2, 1, −2, 0
| expr~: 2 + (−1) + 2 + 0 = 3
Rule 2. Five values give four neighbouring pairs.
== step
| expr~: r₁ = 3 / 10 = 0.3
Rule 3. The squared deviations add to 10.
@end

@code py Autocorrelation
Return the autocorrelation at lag `k`.
== starter
def autocorr(xs, k):
    return 0

print(autocorr([2, 3, 5, 6, 4], 1))
== solution
def autocorr(xs, k):
    m = sum(xs) / len(xs)
    d = [x - m for x in xs]
    return sum(a * b for a, b in zip(d, d[k:])) / sum(a * a for a in d)

print(autocorr([2, 3, 5, 6, 4], 1))
== tests
check("by hand", round(autocorr([2, 3, 5, 6, 4], 1), 6), 0.3)
check("lag 0 is itself", round(autocorr([2, 3, 5, 6, 4], 0), 6), 1)
check("zigzag", round(autocorr([1, -1, 1, -1], 1), 6), -0.75)
== wrong
def autocorr(xs, k):
    return sum(a * b for a, b in zip(xs, xs[k:])) / sum(a * a for a in xs)
== hint
Subtract the mean before multiplying anything.
== hint
`zip(d, d[k:])` pairs each deviation with the one `k` later.
== why
Without subtracting the mean, any series of large positive numbers looks strongly linked.
@end

## A series that pulls back

The **AR(1)** model ("autoregressive, one step back") says the next value is a constant, plus a fraction of the last value, plus noise.

```math
x_t = c + \varphi x_{t-1} + e_t
```

Here \( \varphi \) is "phi" and \( e_t \) is the noise at time t. If \( \varphi \) is between −1 and 1, the series is pulled towards the level \( c / (1 - \varphi) \). With c = 5 and φ = 0.8 that is 25: from 35, ignoring noise, it goes to 33 and then 31.4. With φ = 1 and c = 0 it is a random walk, with no level to return to.

@code py Simulate the pull
Return a list of `n` values that starts at `start`. Add `rng.gauss(0, noise)` to each new value.
== starter
def ar1(c, phi, start, n, rng, noise):
    return [start]
== solution
def ar1(c, phi, start, n, rng, noise):
    xs = [start]
    for _ in range(n - 1):
        xs.append(c + phi * xs[-1] + rng.gauss(0, noise))
    return xs
== tests
import random
check("no noise", [round(v, 6) for v in ar1(5, 0.8, 35, 3, random.Random(1), 0)], [35, 33, 31.4])
long = ar1(5, 0.8, 0, 5000, random.Random(1), 1)
check("the length", len(long), 5000)
check("settles around 25", abs(sum(long[100:]) / 4900 - 25) < 0.3, True)
== wrong
def ar1(c, phi, start, n, rng, noise):
    return [start] + [c + phi * start + rng.gauss(0, noise) for _ in range(n - 1)]
== hint
Each new value uses the **last** one, `xs[-1]`.
== hint
Loop `n - 1` times, appending `c + phi * xs[-1]` plus the noise.
== why
The wrong version always looks back at the start, so it is noise around one number with no memory.
@end

Two more tools. A **moving average** averages the last few values to smooth noise, and an **exponential average** gives recent values more weight. Returns also show **volatility clustering** in many markets: large moves tend to come near other large moves, even when their direction is hard to predict.

## Never use the future

To judge a forecast, fit it on the earlier part and test it on the later part. **Walk forward**: at each time, use only what was known then. A random train and test split lets the model peek at both neighbours of a test point. Compare with the plain forecast "tomorrow equals today". On price levels that forecast already looks superb, so a model that merely matches it has found nothing.

@spot py This forecasts each day from a three-day average. Its error looks far too good. Which line is wrong?
== code
import random
rng = random.Random(2)
prices = [100]
for _ in range(300):
    prices.append(prices[-1] + rng.gauss(0, 1))  ~~ this builds the made-up random walk
errors = []
for t in range(3, len(prices)):  ~~ starting at 3 leaves three earlier days to average
    forecast = sum(prices[t - 2:t + 1]) / 3  #!!
    errors.append(abs(prices[t] - forecast))  ~~ comparing forecast with the real value is right
print(sum(errors) / len(errors))
== why
The slice `t - 2:t + 1` includes `prices[t]`, the value being forecast. It should be `prices[t - 3:t]`. Ask of every input: would I have had this at the time?
@end

@code py Is this signal real?
Someone claims that in `steps`, today's value tells you about tomorrow's. Return the share of `trials` shuffles whose lag-1 autocorrelation is at least as far from 0 as the real one. Shuffle a copy with `rng`.
== starter
def autocorr(xs):
    m = sum(xs) / len(xs)
    d = [x - m for x in xs]
    return sum(a * b for a, b in zip(d, d[1:])) / sum(a * a for a in d)

def signal_p(steps, rng, trials=1000):
    return 1.0
== solution
def autocorr(xs):
    m = sum(xs) / len(xs)
    d = [x - m for x in xs]
    return sum(a * b for a, b in zip(d, d[1:])) / sum(a * a for a in d)

def signal_p(steps, rng, trials=1000):
    seen = abs(autocorr(steps))
    pool = list(steps)
    hits = 0
    for _ in range(trials):
        rng.shuffle(pool)
        hits += abs(autocorr(pool)) >= seen
    return hits / trials
== tests
import random
r = random.Random(6)
linked = [0.0]
for _ in range(299):
    linked.append(0.5 * linked[-1] + r.gauss(0, 1))
noise = [r.gauss(0, 1) for _ in range(300)]
kept = list(linked)
check("a real link survives", signal_p(linked, random.Random(1)) < 0.01, True)
check("noise usually doesn't", signal_p(noise, random.Random(1)) > 0.05, True)
check("your input list is left alone", linked == kept, True)
== wrong
def autocorr(xs):
    m = sum(xs) / len(xs)
    d = [x - m for x in xs]
    return sum(a * b for a, b in zip(d, d[1:])) / sum(a * a for a in d)

def signal_p(steps, rng, trials=1000):
    seen = abs(autocorr(steps))
    hits = 0
    for _ in range(trials):
        rng.shuffle(steps)
        hits += abs(autocorr(steps)) >= seen
    return hits / trials
== hint
This is the permutation test again. What should be shuffled if order didn't matter?
== hint
Copy with `list(steps)`, then shuffle the copy and recompute the autocorrelation each time.
== why
Shuffling keeps the values and destroys their order, which is exactly the null "order carries nothing". A small share means the link is hard to get by chance. If you tried 40 lags first, correct for 40 tests. It still doesn't show the link will last, or that it covers any costs of acting on it.
@end

@why Why order gets its own methods
With independent data, more rows mean proportionally more information. Neighbouring values in a series repeat much of each other, so 1,000 linked points can carry far less than 1,000 independent ones, and ordinary standard errors come out too small. Models such as AR(1) describe the dependence so it can be allowed for. They assume the future behaves like the past, which can stop being true.
@end

@ask
? Can a random walk be forecast at all?
The best forecast of its next value is the current value, when steps average 0. The range of where it may be widens with the square root of time.
? How do I know whether φ is 1 or slightly below?
With short data you often can't. The two look alike for a long time, which is a reason not to trust a reversion seen in a small sample.
@end

@card Why do log returns help? :: They add over time.
@card What does stationary mean? :: The mean, variance and autocorrelation don't change with time.
@card How should you split a time series to test a forecast? :: By time, using only the past at each point.
