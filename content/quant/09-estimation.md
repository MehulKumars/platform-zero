---
title: Estimates and their error bars
goal: Estimate a number from data and say how far off you might be.
min: 32
---
@quiz You want to know the average commute in a city. Which survey would you trust more?
- 100,000 answers from people who filled in a form on a car club's website | A huge number of answers from the wrong people. Their average is pinned down very precisely, and it's the average for car club visitors.
+ 500 answers from people picked at random from the whole city | Right. A small random sample misses by a little in an unknown direction. That miss can be measured, and more data shrinks it.
- Both, since 100,000 answers cancel any problem | Errors that all point the same way don't cancel, however many there are.

@end

The **population** is everything you want to know about, here every commute in the city. The **sample** is the part you measured. A number computed from the sample, used to guess a number about the population, is an **estimate**.

It can be wrong in two ways. **Noise** is the luck of which people you happened to draw, and it shrinks as the sample grows. **Bias** is a tilt in how you collect or compute, such as asking only drivers, and more data leaves it exactly where it was.

The standard defence against bias is **random sampling**: every member of the population has the same chance of being picked, and the picks don't depend on each other.

## One number to describe the middle

Ten delivery times in minutes: 12, 14, 15, 15, 16, 18, 19, 22, 25, 64.

The **mean** is the total over the count, 220/10 = 22. The **median** is the middle of the sorted list. With ten values it's halfway between the 5th and 6th, (16 + 18)/2 = 17.

The one slow delivery drags the mean up by several minutes and barely moves the median. A **quantile** generalises the median: the 0.9 quantile is a value with about 90% of the data at or below it. Libraries interpolate between values in slightly different ways, so small samples can give slightly different quantiles.

## How much would the estimate move?

Your sample is one of many you might have drawn. If you drew again, you'd get another mean. The typical size of that movement is the **standard error**, SE.

You already know that the mean of n independent values has standard deviation σ/√n. You don't know σ, so you use the sample's own standard deviation s, the one that divides by n − 1:

```math
SE = \frac{s}{\sqrt{n}}
```

For the delivery times, s is about 15.2 and n is 10, so SE ≈ 4.8 minutes.

@quiz With 4 times as many deliveries from the same process, what happens to the standard deviation s and to the standard error?
- Both halve | s describes how much single deliveries differ. Measuring more of them doesn't make drivers more alike.
+ s stays about the same and the standard error roughly halves | Right. SD is the spread of the data. SE is the spread of the **estimate**, and √4 = 2.
- s stays the same and the standard error falls to a quarter | The n is under a square root.

@end

## A range instead of a point

By the central limit theorem, the sample mean is roughly normal around the true mean. A normal value lands within 1.96 standard deviations of its centre 95% of the time. So for large n you report **estimate ± 1.96 × SE**, a **95% confidence interval**.

@walk py 60 heads in 100 flips
== code
import math
heads, n = 60, 100
p = heads / n
se = math.sqrt(p * (1 - p) / n)
print(round(p, 2), "+/-", round(1.96 * se, 3))
== step 3
| p = 0.6
The estimate of the coin's chance of heads is the share of heads.
== step 4
| se = 0.049
A flip is 1 or 0, a Bernoulli value with variance p(1 − p). The share is a mean, so its standard error is √(p(1 − p)/n), with your estimate standing in for the unknown p.
== step 5
| ask: Does the interval 0.6 ± 1.96 × 0.049 include 0.5? :: yes, barely | no, far from it | it's exactly at the edge
| out: 0.6 +/- 0.096
The range runs from 0.504 to 0.696. It stops just above 0.5.
@end

Here 0.504 to 0.696 does **not** include 0.5, although only barely. This formula is an approximation, and in the next lesson an exact calculation will call this same result borderline.

@viz What the 95% refers to
The true chance is 0.5. Each horizontal line is the interval from one new experiment of 100 flips. The vertical line is the truth.
== draw
import random, math
rng = random.Random(11)
lines, missed, total = [], 0, 0
for k in range(1, 41):
    p = sum(rng.random() < 0.5 for _ in range(100)) / 100
    half = 1.96 * math.sqrt(p * (1 - p) / 100)
    miss = not (p - half <= 0.5 <= p + half)
    missed += miss
    lines.append(([(p - half, k), (p + half, k)], "", "bad" if miss else "ok"))
    if k in (1, 2, 5, 10, 20, 40):
        note = {1: "One experiment gives one interval. In real life you'd see only this, and you wouldn't see the vertical line.",
                2: "Do it again and the interval is somewhere else. The **truth stays put**, and the interval is what moves.",
                5: f"Five experiments, {missed} missed so far.",
                10: f"Ten experiments, {missed} missed so far.",
                20: f"Twenty experiments, {missed} missed so far.",
                40: f"Forty experiments, and **{missed}** intervals miss the truth. In the long run about 1 in 20 does."}[k]
        show(plot(lines=[([(0.5, 0), (0.5, 41)], "truth")] + lines, box=(0.3, 0.7, 0, 42), x="chance of heads", y="experiment"), note=note)
@end

@rule What a 95% confidence interval means
The **95% belongs to the procedure**. If you repeat the whole sampling many times and build an interval each time, about 95% of those intervals contain the true value.

It does not say there is a 95% chance that the true value is inside the one interval you have. The truth is a fixed number: your interval either has it or doesn't, and you don't know which.
@end

@why Why such a roundabout meaning
The natural wish is "there's a 95% chance the truth is in here". To say that, you'd need a probability for the truth before seeing data, a prior, as in the Bayes lesson. Two people with different priors would report different intervals.

The confidence interval avoids the prior. It promises less: a method that's right most of the time, whatever the truth is. The price is a sentence that almost everyone first reads wrongly.
@end

@code py An interval from data
Write `interval(data)`, returning `(low, high)` for the 95% interval of the mean: mean ± 1.96 × s/√n. `statistics.stdev` divides by n − 1.
== starter
import math, statistics

def interval(data):
    return 0.0, 0.0

print(interval([12, 14, 15, 15, 16, 18, 19, 22, 25, 64]))
== solution
import math, statistics

def interval(data):
    mean = statistics.mean(data)
    half = 1.96 * statistics.stdev(data) / math.sqrt(len(data))
    return mean - half, mean + half

print(interval([12, 14, 15, 15, 16, 18, 19, 22, 25, 64]))
== tests
low, high = interval([12, 14, 15, 15, 16, 18, 19, 22, 25, 64])
check("low end", round(low, 2), 12.54)
check("high end", round(high, 2), 31.46)
a, b = interval([1, 3] * 200)
check("400 values give a narrow range", round(b - a, 3), 0.196)
== hint
Three numbers: the mean, the sample standard deviation, and `len(data)`.
== wrong
import math, statistics

def interval(data):
    mean = statistics.mean(data)
    half = 1.96 * statistics.stdev(data)
    return mean - half, mean + half
== why
Without the √n you get a range for where single values fall, not for where the mean is. That mistake is the SD and SE mix-up from the question above.
@end

With small samples the recipe is overconfident, because s is itself a shaky guess. The fix for roughly normal data is to replace 1.96 with a larger number from the **t distribution**, which depends on n: about 2.78 for n = 5 and 2.26 for n = 10.

@code py Does the recipe keep its promise?
Write `coverage(n, mult, reps, rng)`. Repeat `reps` times: draw `n` values with `rng.gauss(0, 1)`, build mean ± `mult` × s/√n, and check whether it contains the true mean, 0. Return the share that do.
== starter
import math, random, statistics

def coverage(n, mult, reps, rng):
    return 0.0

print(coverage(5, 1.96, 4000, random.Random(1)))
print(coverage(5, 2.78, 4000, random.Random(1)))
== solution
import math, random, statistics

def coverage(n, mult, reps, rng):
    hits = 0
    for _ in range(reps):
        data = [rng.gauss(0, 1) for _ in range(n)]
        half = mult * statistics.stdev(data) / math.sqrt(n)
        hits += abs(statistics.fmean(data)) <= half
    return hits / reps

print(coverage(5, 1.96, 4000, random.Random(1)))
print(coverage(5, 2.78, 4000, random.Random(1)))
== tests
import random
check("n = 5 with 1.96 falls well short", 0.85 < coverage(5, 1.96, 6000, random.Random(2)) < 0.91, True)
check("n = 5 with 2.78 keeps the promise", 0.935 < coverage(5, 2.78, 6000, random.Random(3)) < 0.965, True)
check("n = 100 with 1.96 is fine", 0.93 < coverage(100, 1.96, 2000, random.Random(4)) < 0.965, True)
== hint
The true mean is 0, so the interval contains it when the sample mean is at most `half` away from 0.
== why
With 5 values the "95%" interval is right only about 88% of the time. You can check any interval method this way: invent a world where you know the truth and count how often the method catches it.
@end

## When there's no formula: the bootstrap

What's the standard error of a median? There's no short formula. The **bootstrap** gets around this by using your sample as a stand-in for the population.

Draw n values from your sample **with replacement**, so one value can be picked twice and another not at all. Compute the median of that new set. Do it thousands of times, and the spread of those medians shows how much a median moves from sample to sample.

@code py Bootstrap a median
Write `boot(data, reps, rng)`: collect `reps` medians of resamples, sort them, and return `(low, high)` as the values at positions `int(0.025 * reps)` and `int(0.975 * reps)`. `rng.choices(data, k=len(data))` draws with replacement.
== starter
import random, statistics

def boot(data, reps, rng):
    return 0, 0

times = [12, 14, 15, 15, 16, 18, 19, 22, 25, 64]
print(boot(times, 4000, random.Random(1)))
== solution
import random, statistics

def boot(data, reps, rng):
    medians = sorted(statistics.median(rng.choices(data, k=len(data))) for _ in range(reps))
    return medians[int(0.025 * reps)], medians[int(0.975 * reps)]

times = [12, 14, 15, 15, 16, 18, 19, 22, 25, 64]
print(boot(times, 4000, random.Random(1)))
== tests
import random
low, high = boot([12, 14, 15, 15, 16, 18, 19, 22, 25, 64], 4000, random.Random(2))
check("low end", 14 <= low <= 15, True)
check("high end", 22 <= high <= 23.5, True)
check("identical values leave no doubt", boot([7] * 20, 500, random.Random(0)), (7, 7))
r = random.Random(6); big = [r.gauss(50, 10) for _ in range(400)]
a, b = boot(big, 1000, random.Random(7))
check("more data, narrower range", b - a < 5, True)
== hint
One resample is `rng.choices(data, k=len(data))`. Take its median, many times.
== hint
Sort the medians. Cutting off 2.5% at each end leaves the middle 95%.
== wrong
import random, statistics

def boot(data, reps, rng):
    medians = sorted(statistics.median(rng.sample(data, len(data))) for _ in range(reps))
    return medians[int(0.025 * reps)], medians[int(0.975 * reps)]
== why
`rng.sample` draws without replacement, so every "resample" is your data shuffled, with the same median every time. The bootstrap can't repair a biased or tiny sample: it only knows what's in the data.
@end

## Choosing the value that explains the data

A coin gave 7 heads in 10. For each possible chance p, you can ask how probable exactly this sequence would have been: p⁷(1 − p)³. That's the **likelihood** of p. At p = 0.5 it's 0.00098, at p = 0.7 it's 0.00222, and at p = 0.9 it's 0.00048.

The **maximum likelihood estimate** is the p with the largest likelihood. For a coin it's heads/n. The idea matters because it works for models where there's no obvious average to take.

@code py Find the best p on a grid
Write `mle(heads, n)`: try p = 0.001, 0.002, … 0.999 and return the one with the highest likelihood. Use logs, `heads * math.log(p) + (n - heads) * math.log(1 - p)`: the log is largest where the likelihood is, and it doesn't shrink to 0 for big n.
== starter
import math

def mle(heads, n):
    return 0.5

print(mle(7, 10))
== solution
import math

def mle(heads, n):
    def score(p):
        return heads * math.log(p) + (n - heads) * math.log(1 - p)
    return max((i / 1000 for i in range(1, 1000)), key=score)

print(mle(7, 10))
== tests
check("7 of 10", mle(7, 10), 0.7)
check("1 of 4", mle(1, 4), 0.25)
check("large counts don't underflow", mle(3000, 5000), 0.6)
== hint
`max(values, key=score)` returns the value with the largest score.
== why
The grid finds heads/n every time. Calculus proves it, and the grid shows it. The same search works for a Poisson rate or two parameters at once.
@end

With little data the best-fitting value can be silly. A new seller with 3 good reviews out of 3 gets an estimate of 100% good. **Shrinkage** pulls small-sample estimates towards a cautious middle, and **Laplace's rule** does it by pretending you also saw one success and one failure: (s + 1)/(n + 2).

@predict py Which seller ranks higher now?
for s, n in ((3, 3), (95, 100)):
    print(round((s + 1) / (n + 2), 3))
== options
1.0\n0.95
0.8\n0.941
0.8\n0.95
== output
0.8
0.941
== why
(3 + 1)/(3 + 2) = 0.8 and (95 + 1)/(100 + 2) ≈ 0.941. Three perfect reviews move you a long way from no information. A hundred reviews hardly notice the two pretend ones. You've accepted a little bias to get much less noise.
@end

@open A music app emails its current subscribers: "How happy are you?" The average is 8.9 out of 10, from 40,000 replies, with a tiny standard error. The product team concludes the app is well liked. What's wrong, and what would you do?
== model
Only people who stayed were asked. Anyone unhappy enough to cancel is missing, so the sample is tilted towards the happy. This is survivorship bias, and the 40,000 replies don't help: the small standard error only says the average for this filtered group is well pinned down. Among subscribers, those who bother to reply may differ too. I'd survey a random sample of everyone who signed up in a given month, including those who left, chase the non-replies, and look at how many cancel as its own number.
== rubric
- Says people who left are not in the sample
- Says more replies or a small standard error don't remove the bias
- Notices that choosing to reply can tilt the answers as well
- Proposes sampling from everyone who joined, including leavers
@end

@deep Why n − 1 and t belong together
The t distribution was worked out for normal data when σ is unknown and replaced by s. Its "degrees of freedom" are n − 1, the same number you divide by in the sample variance. As n grows, s becomes a reliable stand-in for σ and t turns into the normal curve. For data far from normal and n small, neither is safe, and the bootstrap doesn't rescue you either.
@end

@ask
? Can the true value be outside the interval?
Yes, and for about 1 interval in 20 it is, even when you do everything right. With bias it can be outside nearly every time.
? How many bootstrap repeats do I need?
A few thousand is usual for a 95% range. More repeats make the answer steadier but can't add information that isn't in the sample.
? Is Laplace's "plus one, plus two" a law?
No. It's what Bayes' rule gives for the average of p if every p was equally likely beforehand. With other prior knowledge, shrink towards something else, by a different amount.
@end

@card What's the difference between standard deviation and standard error? :: SD is the spread of the data. SE, about s/√n, is the spread of the estimate from sample to sample.
@card What does "95% confidence" refer to? :: The method: in repeated sampling, about 95% of the intervals it builds contain the true value.
@card Does more data fix bias? :: No. It shrinks noise only.
@card How does the bootstrap estimate uncertainty? :: It resamples your data with replacement many times and looks at how the statistic varies.
