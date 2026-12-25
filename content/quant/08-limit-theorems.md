---
title: Why averages settle
goal: Use the law of large numbers and the central limit theorem, and know when they fail.
min: 35
checkpoint: yes
---
@predict py You're 40 heads ahead of tails after 1,000 fair flips. Suppose every later flip splits evenly. What share of heads do you have at each total?
ahead = 40
for total in (1000, 10000, 1000000):
    print(total, 0.5 + ahead / 2 / total)
== options
1000 0.52\n10000 0.502\n1000000 0.50002
1000 0.52\n10000 0.52\n1000000 0.52
1000 0.54\n10000 0.504\n1000000 0.50004
== output
1000 0.52
10000 0.502
1000000 0.50002
== why
40 ahead out of 1,000 means 520 heads and 480 tails, a share of 0.52. The later flips add as many heads as tails, so you stay 40 ahead for ever. The share still goes to 0.5, because 40 matters less and less against a growing total.

Nothing had to "pay you back". The early lead gets **diluted**.
@end

A fair coin has no memory, so after 40 extra heads the next flip is still 50 to 50. Yet the share of heads does settle near one half. Both are true, and two theorems say exactly what settles.

## The law of large numbers

Take draws X₁, X₂, X₃ and so on, one number each time. The **sample mean** of the first n is their total divided by n, written X̄ and said "X bar". For die rolls 3, 6, 1, 2 it's 12/4 = 3.

@rule The law of large numbers
If the draws are **independent**, all from the **same distribution**, and that distribution has a finite mean μ, then the sample mean X̄ gets close to μ, and stays close, as n grows.

It's a statement about averages and shares. It says nothing about totals.
@end

You've seen why it's true when the variance is finite. The mean of n independent draws has standard deviation σ/√n, where σ is the standard deviation of one draw. That shrinks towards 0, so X̄ has less and less room to be anywhere but near μ.

Totals do the opposite. The number of heads minus the number of tails is a sum of n steps of +1 or −1, so its standard deviation is √n. Over 100 flips a gap of about 10 is typical, over 10,000 about 100. The gap usually **grows**, while the gap divided by n shrinks like 1/√n.

## The shape of the average

The law says where X̄ goes. It doesn't say how far off you're likely to be at n = 30. For that you need the shape of all the values X̄ could take.

@viz Averages of a lopsided source
The source is exponential with mean 1: mostly small values, now and then a large one. Each picture shows 20,000 sample means (jagged line) and a normal curve with the same centre and spread.
== draw
import random, statistics
rng = random.Random(3)
N = statistics.NormalDist()
for n, text in [
    (1, "n = 1 is the source itself. A **wall at zero** and a long tail to the right. Nothing like a bell."),
    (2, "n = 2, the average of two draws. The wall has become a hump, still far to the left of the bell."),
    (5, "n = 5. Closer, but the peak sits left of 1 and the right tail is longer."),
    (30, "n = 30. Close to the bell in the middle. Look hard and it still leans a little."),
    (200, "n = 200. The two lines nearly coincide. Now notice the horizontal axis: it's measured in standard deviations, σ/√n, so the real spread is far narrower than at n = 1.")]:
    counts = [0] * 32
    for _ in range(20000):
        m = sum(rng.expovariate(1) for _ in range(n)) / n
        i = int((( m - 1) * n**0.5 + 4) / 0.25)
        if 0 <= i < 32:
            counts[i] += 1
    data = [(-4 + 0.25 * i + 0.125, c / 20000 / 0.25) for i, c in enumerate(counts)]
    bell = [(x / 10, N.pdf(x / 10)) for x in range(-40, 41)]
    show(plot(lines=[(bell, "normal"), (data, f"n = {n}", "hi")], box=(-4, 4, 0, 1.0), x="(mean - 1) / (σ/√n)"), note=text)
@end

That's the **central limit theorem**, the CLT. To put every n on the same scale, you subtract the mean and divide by the standard deviation of X̄. This is **standardising**, the z-score from the last lesson applied to an average.

@rule The central limit theorem
If the draws are independent, from the same distribution, with mean μ and **finite variance** σ², then

```math
Z = \frac{\bar{X} - \mu}{\sigma / \sqrt{n}}
```

becomes approximately **standard normal** (mean 0, standard deviation 1) as n grows, whatever the shape of one draw.
@end

@why Why a bell appears from anything
An average is built from many small, independent pieces. For it to land far out, most pieces have to push the same way at once, and there are very few ways for that to happen. For it to land near the middle, the pushes only have to roughly cancel, and there are a great many ways.

As you add pieces, the details of one piece, its lean and its lumps, get washed out. Only its mean and variance survive, and those are the two numbers that fix a normal curve. Turning this into a proof takes calculus, which this course leaves out.
@end

@walk py Predict the average of 30 dice, then check
== code
import math, random
sd = math.sqrt(35 / 12 / 30)
print(round(sd, 3))
rng = random.Random(5)
means = [sum(rng.randint(1, 6) for _ in range(30)) / 30 for _ in range(20000)]
inside = sum(abs(m - 3.5) <= 2 * sd for m in means) / len(means)
print(0.93 < inside < 0.97)
== step 2
| sd = 0.3118...
One die has mean 3.5 and variance 35/12. The mean of 30 has the same centre, and standard deviation √(35/12/30).
== step 3
| out: 0.312
So before rolling anything you can say: the average of 30 dice is usually 3.5 give or take 0.31.
== step 5
| ask: If the normal shape holds, what share of the 20,000 averages lands within 2 sd of 3.5? :: about 95% | about 68% | all of them
| inside = about 0.95
Now roll 30 dice, 20,000 times over, and count. The CLT says 2 standard deviations either side, 2.88 to 4.12, should hold about 95%.
== step 7
| out: True
It does.
@end

@code py Averages into standard units
Write `z_means(draw, mu, sigma, n, reps, rng)`. Repeat `reps` times: take `n` values from `draw(rng)`, average them, and standardise the average. Return the list of z-values. The program then prints a histogram of them.
== starter
import math, random

def z_means(draw, mu, sigma, n, reps, rng):
    return []

zs = z_means(lambda r: r.expovariate(1), 1, 1, 30, 4000, random.Random(1))
for low in range(-3, 3):
    print(f"{low:>2} to {low + 1:<2}", "#" * (sum(low <= z < low + 1 for z in zs) // 40))
== solution
import math, random

def z_means(draw, mu, sigma, n, reps, rng):
    zs = []
    for _ in range(reps):
        mean = sum(draw(rng) for _ in range(n)) / n
        zs.append((mean - mu) / (sigma / math.sqrt(n)))
    return zs

zs = z_means(lambda r: r.expovariate(1), 1, 1, 30, 4000, random.Random(1))
for low in range(-3, 3):
    print(f"{low:>2} to {low + 1:<2}", "#" * (sum(low <= z < low + 1 for z in zs) // 40))
== tests
import random
die = lambda r: r.randint(1, 6)
zs = z_means(die, 3.5, (35 / 12) ** 0.5, 30, 5000, random.Random(2))
check("one value per repeat", len(zs), 5000)
m = sum(zs) / 5000
check("centred on 0", abs(m) < 0.05, True)
check("standard deviation near 1", 0.95 < (sum((z - m) ** 2 for z in zs) / 5000) ** 0.5 < 1.05, True)
check("about 68% within 1", 0.65 < sum(abs(z) < 1 for z in zs) / 5000 < 0.72, True)
check("a single known value", z_means(lambda r: 12, 10, 4, 16, 1, random.Random(0)), [2.0])
== hint
Inside one repeat you need the average of `n` draws first.
== hint
The spread of an average is `sigma / math.sqrt(n)`, not `sigma`. Divide by that.
== wrong
import math, random

def z_means(draw, mu, sigma, n, reps, rng):
    zs = []
    for _ in range(reps):
        mean = sum(draw(rng) for _ in range(n)) / n
        zs.append((mean - mu) / sigma)
    return zs
== why
Dividing by σ alone is the usual slip. It asks how unusual this average would be **as a single draw**, and every z comes out √n times too small.
@end

## Where it breaks

"n = 30 is enough" is a rule of thumb, and no theorem contains it. How large n must be depends on the source. A symmetric one like a die is close by n = 10. A lopsided one needs far more.

Suppose a fault appears with chance 0.01 and you check 30 items. The expected number of faults is 0.3, and the chance of seeing none is 0.99³⁰ ≈ 0.74. When three results in four are the same value, a smooth bell can't describe them.

Far tails are the weakest part. For the lopsided source above at n = 30, the normal curve says an average 4 standard deviations high has chance 0.00003. The exact chance is about 0.0004, **twelve times** larger. Use the CLT for "within a couple of standard deviations", and distrust its one-in-a-million claims.

@quiz A colleague says: "We now have 50,000 purchase amounts, so by the central limit theorem the purchase amounts are normally distributed." What's wrong?
- 50,000 is still too few | No number of purchases changes the shape of purchases.
+ The theorem is about the **average** of the draws. The amounts themselves keep whatever shape they have | Right. Collect more and you see the lopsided source more clearly.
- Nothing, if the purchases are independent | Independence is needed, but it still says nothing about the shape of single values.

@end

Some sources have no mean at all. Point a torch at a wall from one metre away, at a random angle between straight left and straight right, and note how far along the wall the spot lands. That position has a **Cauchy** distribution. In code it's `math.tan(math.pi * (rng.random() - 0.5))`.

Most spots are near the middle, but an angle close to sideways lands hundreds of metres away. Those rare values are so large that neither a mean nor a variance exists, so neither theorem applies.

@code py The average that never settles
Write `far_share(n, reps, rng)`: take the mean of `n` Cauchy values, `reps` times, and return the share of those means that are further than 1 from 0. Run it for n = 1 and n = 1000 and compare.
== starter
import math, random

def cauchy(rng):
    return math.tan(math.pi * (rng.random() - 0.5))

def far_share(n, reps, rng):
    return 0.0

for n in (1, 10, 1000):
    print(n, far_share(n, 400, random.Random(1)))
== solution
import math, random

def cauchy(rng):
    return math.tan(math.pi * (rng.random() - 0.5))

def far_share(n, reps, rng):
    far = 0
    for _ in range(reps):
        mean = sum(cauchy(rng) for _ in range(n)) / n
        far += abs(mean) > 1
    return far / reps

for n in (1, 10, 1000):
    print(n, far_share(n, 400, random.Random(1)))
== tests
import random
check("single values: about half are far out", 0.45 < far_share(1, 4000, random.Random(2)) < 0.55, True)
check("averages of 100 are no better", 0.45 < far_share(100, 2000, random.Random(3)) < 0.55, True)
== hint
`abs(mean) > 1` is True or False, and adding True counts 1.
== why
The average of 1,000 Cauchy values scatters exactly as widely as one value. A single huge draw can outweigh the other 999. If a quantity can have enormous rare values, check that averaging helps before you rely on it.
@end

## Three problems that mix the unit

This ends the first unit. You have counting, conditional probability, expectation, variance, named distributions and now two limit theorems. Each problem below needs more than one of them.

@code py A bad hour in the week
Calls to a help line follow a Poisson model with 4 an hour. An hour is "bad" if **more than** 7 calls arrive. Hours are independent. Write `bad_hour()`, the chance that one hour is bad, and `bad_week(hours)`, the chance of **at least one** bad hour in that many hours.
== starter
import math

def bad_hour():
    return 0.0

def bad_week(hours):
    return 0.0

print(bad_hour(), bad_week(40))
== solution
import math

def bad_hour():
    return 1 - sum(4**k * math.exp(-4) / math.factorial(k) for k in range(8))

def bad_week(hours):
    return 1 - (1 - bad_hour()) ** hours

print(bad_hour(), bad_week(40))
== tests
check("one hour", round(bad_hour(), 4), 0.0511)
check("one hour as a week", round(bad_week(1), 4), 0.0511)
check("40 hours", round(bad_week(40), 3), 0.877)
== hint
"More than 7" is the complement of 0, 1, ... 7.
== hint
"At least one" is the complement of "none". What's the chance that all the hours are fine?
== wrong
import math

def bad_hour():
    return 1 - sum(4**k * math.exp(-4) / math.factorial(k) for k in range(8))

def bad_week(hours):
    return min(1.0, bad_hour() * hours)
== why
A bad hour is a 1 in 20 event, and over a 40 hour week you should expect about two. Multiplying 0.051 by 40 gives more than 1, because it counts weeks with several bad hours several times.
@end

@code py Damaged parcels
Each parcel is damaged with chance 0.03, independently. You ship 2,000. Write `approx(n, p, limit)`: the normal approximation to the chance of **more than** `limit` damaged parcels. Use `NormalDist(mean, sd)` with the count's own mean and standard deviation, and start the area at `limit + 0.5`.
== starter
import math
from statistics import NormalDist

def approx(n, p, limit):
    return 0.0

print(approx(2000, 0.03, 75))
== solution
import math
from statistics import NormalDist

def approx(n, p, limit):
    mean = n * p
    sd = math.sqrt(n * p * (1 - p))
    return 1 - NormalDist(mean, sd).cdf(limit + 0.5)

print(approx(2000, 0.03, 75))
== tests
from math import comb
exact = 1 - sum(comb(2000, k) * 0.03**k * 0.97**(2000 - k) for k in range(76))
check("more than 75 of 2000", round(approx(2000, 0.03, 75), 4), 0.0211)
check("within half a percentage point of the exact binomial", abs(approx(2000, 0.03, 75) - exact) < 0.005, True)
check("more than the average is about half", 0.45 < approx(2000, 0.03, 60) < 0.5, True)
== hint
The count is Binomial(n, p). Which mean and variance does that have?
== hint
`cdf(x)` is the area to the left of x. You want the right side.
== why
The count is a sum of 2,000 yes or no values, so the CLT applies to it. The extra 0.5 is there because the count jumps in whole numbers while the curve is smooth: "more than 75" means 76 and up, and the border between 75 and 76 is 75.5. The exact answer is about 0.024, so the approximation is good but not perfect out in the tail.
@end

@code py How long can luck last?
On a European roulette wheel, a bet of 1 on red wins 1 with chance 18/37 and loses 1 otherwise. Using the CLT, find the **smallest number of bets** n for which the chance of being ahead (total above 0) is below `risk`. Do the algebra on paper first. Ignore the 0.5 correction here.
== starter
import math
from statistics import NormalDist

def bets_needed(risk):
    return 0

print(bets_needed(0.01))
== solution
import math
from statistics import NormalDist

def bets_needed(risk):
    mean = -1 / 37
    sd = math.sqrt(1 - mean**2)
    z = NormalDist().inv_cdf(1 - risk)
    return math.ceil((z * sd / -mean) ** 2)

print(bets_needed(0.01))
== tests
check("below 1 in 100", bets_needed(0.01), 7404)
check("below 1 in 20", bets_needed(0.05), 3702)
check("below 1 in 1000", bets_needed(0.001), 13064)
== hint
One bet has mean 18/37 − 19/37. Its square is always 1, so what's its variance?
== hint
The total of n bets has mean n × μ and standard deviation σ × √n. How many standard deviations is 0 above the mean?
== hint
You need n × (−μ) / (σ√n) to be at least z, where z = `NormalDist().inv_cdf(1 - risk)`. Solve for n and round up.
== wrong
import math
from statistics import NormalDist

def bets_needed(risk):
    mean = -1 / 37
    sd = math.sqrt(1 - mean**2)
    z = NormalDist().inv_cdf(1 - risk)
    return math.ceil(z * sd / -mean)
== why
The average drifts down in proportion to n, while the scatter grows only like √n. So for a short while luck can beat the edge, and over thousands of bets it almost never does. Each bet loses about 2.7% on average, yet you need more than 7,000 of them before being ahead is a 1 in 100 event. A casino takes millions.

That's also why a small real edge is so hard to **see** in a short record.
@end

@ask
? After a long run of losses, aren't wins more likely, so that the average comes out right?
No. Independent draws don't know the past. The average comes right because new draws swamp the old ones, as in the first exercise.
? Does the CLT need the draws to have the same distribution?
The version here does. Wider versions allow different distributions, as long as no single piece dominates the total. Strong dependence between pieces is what usually ruins it.
? Is the Cauchy distribution a curiosity?
The exact shape is rare, but sources whose extremes dominate their average are not. Insurance claims and market moves can be heavy enough that averages settle far more slowly than √n suggests.
@end

@card What does the law of large numbers say? :: For independent draws with a finite mean, the sample mean approaches that mean. It says nothing about totals evening out.
@card What does the central limit theorem say? :: With independent draws and finite variance, (X̄ − μ) / (σ/√n) is approximately standard normal for large n, whatever the source shape.
@card After n fair flips, how large is the typical gap between heads and tails? :: About √n. It grows, while its share of n shrinks.
