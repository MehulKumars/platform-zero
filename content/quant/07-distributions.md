---
title: The shapes that keep turning up
goal: Pick the right distribution from the story, and use its mean and spread.
min: 30
---
@quiz A help desk gets 3 messages a minute on average. What's the chance that a whole minute passes with none at all?
- 0%, since the average is 3 | An average of 3 allows minutes with 7 and minutes with none.
- About 33% | That treats "0, 1, 2 or 3 messages" as equally likely, and nothing says they are.
+ About 5%, if messages arrive independently and at a steady rate | You couldn't know the number yet. By the middle of this lesson you'll work it out, and you'll see why the "if" matters.

@end

A random variable is a number that chance decides, and its **distribution** is the full list of what it can be, with a probability for each. You built such tables by hand in the last two lessons.

A few tables come up again and again, because a few kinds of story come up again and again. Each has a name, a formula, a mean and a variance. If you recognise the story, you get all four without listing a single outcome.

## One trial, then many

Start with one yes or no event. A visitor buys with probability 0.3. Write X = 1 if they buy and 0 if they don't. The mean is 0.3 × 1 + 0.7 × 0 = **0.3**. For the variance, X² is also 0 or 1, so E[X²] is 0.3 too, and the variance is 0.3 − 0.3² = **0.21**.

This is a **Bernoulli** variable. With p for the chance of a yes, its mean is p and its variance is p(1 − p).

Now let 3 visitors arrive, each buying with probability 0.2, independently. What's the chance that exactly one buys? One order of events is yes, no, no, with chance 0.2 × 0.8 × 0.8 = 0.128. The yes could be first, second or third, so there are 3 such orders, and the answer is 3 × 0.128 = **0.384**.

The same two moves work for any count: the chance of one particular order, times the number of orders. The number of orders is C(n, k) from the counting lesson: the ways to choose which k of the n trials succeed.

```math
P(X = k) = \binom{n}{k} p^k (1-p)^{n-k}
```

Here X is the number of successes, n is the number of trials (3 above), k is the number you're asking about (1 above) and p is the chance for each trial (0.2). This is the **binomial** distribution. It's a sum of n Bernoulli variables, so the means add to np. The variances add too, to np(1 − p), **because the trials are independent**.

@viz Ten trials, different chances
Each bar is the chance of that many successes out of 10. Watch where the bars sit and how wide the pile is.
== code
from math import comb

def pmf(k, n, p):
    return comb(n, k) * p**k * (1 - p)**(n - k)
== draw
from math import comb
for p in (0.5, 0.2, 0.05):
    bars = [(str(k), round(comb(10, k) * p**k * (1 - p)**(10 - k), 3)) for k in range(11)]
    note = {0.5: "p = 0.5. The pile is centred on np = **5** and is the same on both sides.",
            0.2: "p = 0.2. The centre moves to np = **2**, and the pile leans: it has more room to the right than to the left.",
            0.05: "p = 0.05. The mean is 0.5 successes, and the likeliest count is **0**. The variance, np(1 − p) = 0.475, is close to the mean. Remember that for later."}[p]
    show(4, plot(bars=bars, box=(0, 11, 0, 0.65), x="successes", y="chance"), note=note)
@end

@code py Build the binomial
Write `pmf(k, n, p)`, the chance of exactly `k` successes in `n` independent trials, and `at_least(k, n, p)`, the chance of `k` or more.
== starter
from math import comb

def pmf(k, n, p):
    return 0.0

def at_least(k, n, p):
    return 0.0

print(pmf(1, 3, 0.2))
== solution
from math import comb

def pmf(k, n, p):
    return comb(n, k) * p**k * (1 - p)**(n - k)

def at_least(k, n, p):
    return sum(pmf(i, n, p) for i in range(k, n + 1))

print(pmf(1, 3, 0.2))
== tests
check("one of three", round(pmf(1, 3, 0.2), 6), 0.384)
check("none of three", round(pmf(0, 3, 0.2), 6), 0.512)
check("all the chances add to 1", round(sum(pmf(k, 12, 0.3) for k in range(13)), 6), 1.0)
check("at least 1 of 3", round(at_least(1, 3, 0.2), 6), 0.488)
check("at least 8 of 10 fair flips", round(at_least(8, 10, 0.5), 6), 0.054688)
== hint
Chance of one particular order: `p**k * (1 - p)**(n - k)`. How many orders are there?
== hint
"k or more" means k, k + 1, and so on up to n. Add their chances. `range` stops before its end, so it needs `n + 1`.
== wrong
from math import comb

def pmf(k, n, p):
    return p**k * (1 - p)**(n - k)

def at_least(k, n, p):
    return sum(pmf(i, n, p) for i in range(k, n + 1))
== wrong
from math import comb

def pmf(k, n, p):
    return comb(n, k) * p**k * (1 - p)**(n - k)

def at_least(k, n, p):
    return sum(pmf(i, n, p) for i in range(k, n))
== why
Without `comb` you get the chance of one order only. The binomial needs the same p in every trial and independent trials. Drawing 5 cards without putting them back breaks both: each card you see changes the chance for the next.
@end

## Waiting for the first success

Now turn the question round. Keep trying until the first success, and let X be the number of tries. With p = 0.2, a first success on try 3 means fail, fail, succeed: 0.8 × 0.8 × 0.2 = 0.128.

In general P(X = k) = (1 − p)^(k − 1) × p. This is the **geometric** distribution. Its mean is 1/p, so 5 tries when p = 0.2. Its variance is (1 − p)/p², here 0.8/0.04 = 20, a standard deviation of about 4.5. Waiting times scatter a lot.

To need **more than** k tries you must fail k times in a row: (1 − p)^k.

@predict py You've already failed 3 times in a row. What do these two lines print?
q = 0.8  # chance that a try fails
print(round(q**8 / q**3, 3))  # more than 5 further tries, given 3 failures
print(round(q**5, 3))         # more than 5 tries, from the start
== options
0.168\n0.328
0.328\n0.328
0.512\n0.328
== output
0.328
0.328
== why
The first line is a conditional probability: P(more than 8 tries) divided by P(more than 3 tries). The three failures cancel, and what's left is the chance for someone starting fresh.

This is called being **memoryless**. It cuts both ways. A success isn't "due" after a bad run, because the next try still has a 0.2 chance, and a bad run doesn't make you unlucky for the next one either.
@end

## Events at a steady rate

Back to the help desk: 3 messages a minute on average. There's no n and no p here, only a rate. But you can make them. Cut the minute into many tiny slices, and say each slice gets a message with chance 3/slices, independently. That's a binomial with mean 3, and you can watch what "no message" tends to.

@walk py Zero messages, with finer and finer slices
== code
import math
for slices in (10, 100, 1000):
    p = 3 / slices
    print(slices, round((1 - p) ** slices, 4))
print("limit", round(math.exp(-3), 4))
== step 3
| slices = 10
| p = 0.3
Ten slices of 6 seconds. Each has a 0.3 chance of a message.
== step 4
| out: 10 0.0282
No message in the whole minute means every slice stays empty: 0.7 multiplied by itself 10 times.
== step 4
| slices = 100
| p = 0.03
| out: 100 0.0476
A slice of 6 seconds can only hold one message in this model, which isn't true to life. With 100 slices that matters much less.
== step 4
| slices = 1000
| p = 0.003
| ask: Where is this heading as the slices get finer? :: a little under 0.05 | down to 0 | up to 1
| out: 1000 0.0496
Each slice is emptier, but there are more of them. The two effects balance.
== step 5
| out: limit 0.0498
The limit is e^−3. Here e is a fixed number, about 2.718, that appears whenever something is cut into ever finer steps, and `math.exp(-3)` is e to the power −3.
@end

So the answer to the first question was about 5%. The same limit for any count k gives the **Poisson** distribution:

```math
P(X = k) = \frac{\lambda^k e^{-\lambda}}{k!}
```

The Greek letter λ (lambda) is the average number of events in the window, 3 here. k! is k × (k − 1) × … × 1, and 0! is 1. For exactly 2 messages: 3² × 0.0498 / 2 = 0.224.

The mean is λ, and so is the variance. You saw it coming with p = 0.05: when p is tiny, np(1 − p) is almost np.

It fits counts of rare events from many chances: typos on a page, calls in an hour. It needs events that don't set each other off, and a rate that holds steady over the window.

@code py How much room do you need?
A server gets requests at `per_minute` on average, and they follow a Poisson model. It can handle `c` requests in any window of `seconds` seconds. Write `capacity(per_minute, seconds, risk)`: the **smallest** `c` for which the chance of more than `c` requests in a window is below `risk`.
== starter
import math

def capacity(per_minute, seconds, risk):
    return 0

print(capacity(180, 1, 0.001))
== solution
import math

def capacity(per_minute, seconds, risk):
    lam = per_minute * seconds / 60
    term = math.exp(-lam)
    total = term
    c = 0
    while 1 - total >= risk:
        c += 1
        term *= lam / c
        total += term
    return c

print(capacity(180, 1, 0.001))
== tests
check("3 a second, 1 in 1000", capacity(180, 1, 0.001), 10)
check("3 a second, 1 in 100", capacity(180, 1, 0.01), 8)
check("a 10 second window", capacity(180, 10, 0.001), 48)
check("almost no traffic", capacity(1, 1, 0.05), 0)
check("a big rate still works", capacity(6000, 1, 0.001), 132)
== hint
λ belongs to a window. What's the average number of requests in `seconds` seconds?
== hint
Add up P(0), P(1), P(2) and so on. What's left over, 1 − total, is the chance of more than c.
== hint
Get each term from the one before: `term = term * lam / k`. That avoids huge factorials.
== wrong
import math

def capacity(per_minute, seconds, risk):
    return math.ceil(per_minute * seconds / 60)
== wrong
import math

def capacity(per_minute, seconds, risk):
    lam = per_minute / 60
    term = total = math.exp(-lam)
    c = 0
    while 1 - total >= risk:
        c += 1
        term *= lam / c
        total += term
    return c
== why
The average is 3 a second, and you need room for 10. Sizing for the average would fail about a third of the time. Notice the 10 second window too: it needs 48, far less than ten times 10, because busy and quiet seconds even out.
@end

## When the value can be anything

A bus comes at a random moment in the next 10 minutes, every moment as likely as any other. The chance it takes exactly 3.000000… minutes is 0, since there are endlessly many moments. Chances belong to **ranges**: between 3 and 5 minutes is 2/10.

A **density** is a curve where the area over a range is the chance of landing in it. Here it's flat at height 0.1 per minute, and 0.1 × 2 = 0.2. The height itself is not a probability: a flat density over 0 to 0.5 has height 2.

This flat shape is the **uniform** distribution on a to b, with mean (a + b)/2 and variance (b − a)²/12. For the bus: 5 minutes, and 100/12 ≈ 8.3.

The other side of the Poisson story is the **gap** between events. A gap is longer than t seconds exactly when a window of t seconds is empty. The window's average is λt, so P(gap > t) = e^(−λt), with λ now the rate per second. This is the **exponential** distribution. Its mean is 1/λ and its variance 1/λ². Like the geometric, it's memoryless: after 2 quiet seconds, the wait ahead looks the same as at the start.

@code py Gaps make the counts
Events arrive at `rate` per second with exponential gaps: `rng.expovariate(rate)` gives one gap. Write `counts(rate, seconds, rng)`, a list with the number of events in each whole second.
== starter
import random

def counts(rate, seconds, rng):
    result = [0] * seconds
    return result

c = counts(3, 10, random.Random(1))
print(c)
== solution
import random

def counts(rate, seconds, rng):
    result = [0] * seconds
    t = rng.expovariate(rate)
    while t < seconds:
        result[int(t)] += 1
        t += rng.expovariate(rate)
    return result

c = counts(3, 10, random.Random(1))
print(c)
== tests
import random
c = counts(3, 20000, random.Random(4))
mean = sum(c) / len(c)
var = sum((x - mean) ** 2 for x in c) / len(c)
check("one number for every second", len(c), 20000)
check("about 3 events a second", 2.9 < mean < 3.1, True)
check("variance about 3, like the mean", 2.8 < var < 3.2, True)
check("about 5% of seconds are empty", 0.044 < c.count(0) / len(c) < 0.056, True)
== hint
Keep a clock `t`. Each new gap moves the clock forward, and the event happens at the new time.
== hint
An event at time 4.7 belongs to second number `int(4.7)`, which is 4. Stop when the clock passes `seconds`.
== wrong
import random

def counts(rate, seconds, rng):
    result = [0] * seconds
    t = rng.uniform(0, 2 / rate)
    while t < seconds:
        result[int(t)] += 1
        t += rng.uniform(0, 2 / rate)
    return result
== why
You never told the code anything about Poisson, and the counts came out Poisson anyway: mean 3, variance 3, about 5% empty. The wrong version with uniform gaps has the right mean and far too little scatter, so getting the average right doesn't show that a model is right.
@end

## The normal curve, and where it fails

The **normal** distribution is the bell-shaped density. Two numbers fix it: the mean μ (mu), where the peak is, and the standard deviation σ (sigma), how wide it is. About **68%** of the area lies within 1 σ of μ, **95%** within 2 σ and **99.7%** within 3 σ.

To compare a value with its distribution, count how many standard deviations it is from the mean. With μ = 170 and σ = 8, a value of 186 is (186 − 170)/8 = 2 above. That count is the **z-score**, z = (x − μ)/σ. Python's `statistics.NormalDist(170, 8).cdf(186)` gives the area to the left of 186, about 0.977.

@quiz Parcel delivery times are close to normal, with mean 40 hours and standard deviation 5. Roughly what share takes longer than 50 hours?
- 5% | 95% lies within 2 σ, so 5% is outside on **both** sides together.
+ 2.5% | Right: 50 is 2 σ above the mean, and half of the 5% outside is on the high side. (The exact value is 2.3%, since "95" is rounded.)
- 32% | That's the share more than 1 σ away, on either side.

@end

Lots of things look roughly normal, and the next lesson says why. Daily market returns are a famous case that doesn't fit: they have far more extreme days than a normal curve allows. This is called having **fat tails**.

Say a usual day moves a market about 1%. Under a normal model, a day beyond 5% comes once in about 1.7 million days, several thousand years of trading. Yet on 19 October 1987 the Dow Jones index fell 22.6% in one day.

@rule Which distribution
| Story | Name | Mean | Variance | Needs |
|---|---|---|---|---|
| one yes or no | Bernoulli(p) | p | p(1 − p) | |
| successes in n tries | Binomial(n, p) | np | np(1 − p) | fixed n, same p, independent |
| tries up to the first success | Geometric(p) | 1/p | (1 − p)/p² | same p, independent |
| events in a window | Poisson(λ) | λ | λ | independent events, steady rate |
| anywhere from a to b, evenly | Uniform(a, b) | (a + b)/2 | (b − a)²/12 | no spot favoured |
| gap between those events | Exponential(λ) | 1/λ | 1/λ² | as for Poisson |
| many small independent pushes | Normal(μ, σ) | μ | σ² | no single push dominates |
@end

@why Why there are so few names to learn
Very different situations share a mechanism. Coin flips, faulty bulbs and click-throughs are all "count the yeses in n independent tries", so one piece of maths serves them all.

The price is the conditions. A named distribution is a promise about how the data was made, and the formula can't tell you when the promise is broken. Check the story first, then compare a simulation or real data with the model, especially far from the middle.
@end

@sort Which distribution fits each story best?
== buckets
Binomial
Geometric
Poisson
Exponential
== items
1 Of 50 seeds, each sprouting on its own with chance 0.9, how many sprout | A fixed number of independent tries, and you count the successes.
2 How many times you dial a busy line until you get through | You count tries up to the first success.
3 How many meteors you see in an hour on a steady, clear night | Events in a window, at a rate, with no fixed number of tries.
4 The time until the next meteor | The gap between events of a steady stream.
1 How many of 20 guesses on a four-choice test are right | n = 20 and p = 0.25.
3 The number of typos on one page of a long, carefully checked book | Many letters, each with a tiny chance of being wrong.
== why
Ask two things: am I counting or timing, and is there a fixed number of tries?
@end

@open A café owner models customers per 10 minutes as Poisson, using the daily average rate. The model keeps being surprised: far more empty spells and far more rushes than it predicts. Name two reasons the story may not fit, and how you'd check.
== model
The rate isn't steady: lunch is busier than mid-afternoon, so one λ mixes very different periods, which spreads the counts more than a Poisson allows. Customers also aren't independent: friends arrive in groups, so one arrival brings others. To check, I'd compare the mean and variance of the counts (Poisson says they're equal), first for the whole day and then hour by hour, and I'd count groups instead of people.
== rubric
- Says the rate changes through the day
- Says arrivals can depend on each other, such as groups
- Proposes comparing data with the model, for instance variance against mean
- Suggests a fix, such as one rate per hour or counting groups
@end

@deep A Poisson process
"Events at a steady rate, independent of each other" has a name, the Poisson process. Both facts about it hold at once: counts in windows that don't overlap are independent Poisson variables, and the gaps are independent exponential variables. When two such streams with rates 2 and 3 are merged, the result is again a Poisson process, with rate 5.
@end

@ask
? Is real data ever exactly one of these?
No. They're models. A good one is close enough for the question you're asking, and "close enough in the middle" can be badly wrong in the far tails.
? Why does my textbook say the geometric mean is (1 − p)/p?
Some books count the failures before the first success, and this lesson counts tries, including the successful one. The two differ by exactly 1. Always check which one a formula or a library uses.
? Do I need to memorise the formulas?
Learn the stories, the means and the conditions. You can rebuild the binomial and geometric formulas from the stories in a few seconds.
@end

@card What story gives a binomial distribution, and what are its mean and variance? :: Successes in a fixed number n of independent tries with the same chance p. Mean np, variance np(1 − p).
@card What does "memoryless" mean for a geometric or exponential wait? :: Time already waited doesn't change the distribution of the time still to wait.
@card What are the mean and variance of a Poisson(λ) count? :: Both are λ.
@card What shares of a normal distribution lie within 1, 2 and 3 standard deviations? :: About 68%, 95% and 99.7%.
