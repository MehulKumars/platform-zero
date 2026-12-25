---
title: Luck or not, and p-hacking
goal: Run a test, read a p-value correctly and correct for many tries.
min: 35
---
@quiz A coin gives 60 heads in 100 flips. A fair coin averages 50. Is the coin unfair?
+ Can't say yet, we need to know how often a fair coin does this | Exactly the question. The rest of the lesson answers it.
- Yes, 60 is not 50 | A fair coin rarely gives exactly 50. Some distance from 50 is normal.
- No, 60 is close enough to 50 | "Close enough" needs a measure. Without one it is a feeling.
@end

A **hypothesis test** starts by assuming the dull explanation and asking whether it could easily produce what you saw. The dull explanation is the **null hypothesis**: here, "the coin is fair". The number you summarise the data with is the **statistic**: here, the number of heads.

@rule The p-value and how to use it
1. State the null hypothesis and the statistic.
2. Before seeing the data, choose what counts as extreme. **Two-sided** counts surprises in both directions. **One-sided** counts one direction, and you must name it in advance.
3. Before seeing the data, choose a **level**, often 5%.
4. The **p-value** is the chance, if the null and the model's assumptions are true, of a statistic at least as extreme as yours.
5. If the p-value is at or below the level, you **reject** the null. Otherwise you don't reject it, which is not the same as showing it true.
@end

@walk text 60 heads in 100 flips, two-sided
== step
| expr~: null: P(heads) = 0.5, flips independent
The model. Under it, every one of the 2¹⁰⁰ sequences is equally likely.
== step
| expr~: distance from 50 = |60 − 50| = 10
Two-sided, so 40 heads is as extreme as 60.
== step
| ask: Which counts go into the p-value? :: 0 to 40 and 60 to 100 | exactly 60 | 60 to 100 only
| expr~: p = P(heads ≤ 40) + P(heads ≥ 60)
"At least as extreme" includes your own result and everything further out, on both sides.
== step
| expr~: P(heads = k) = C(100, k) / 2¹⁰⁰
C(100, k) counts the sequences with k heads, from the counting lesson. Add it up over the chosen k.
== step
| expr~: p ≈ 0.057
A fair coin lands this far from 50 about 1 time in 18. At a 5% level we don't reject.
@end

@code py An exact coin test
Return the two-sided p-value for `heads` out of `n` flips of a fair coin. `math.comb(n, k)` counts the sequences with k heads.
== starter
import math

def p_value(heads, n):
    return 1.0

print(p_value(60, 100))
== solution
import math

def p_value(heads, n):
    gap = abs(heads - n / 2)
    ways = sum(math.comb(n, k) for k in range(n + 1) if abs(k - n / 2) >= gap)
    return ways / 2 ** n

print(p_value(60, 100))
== tests
check("60 of 100", round(p_value(60, 100), 4), 0.0569)
check("40 of 100 is as extreme", round(p_value(40, 100), 4), 0.0569)
check("9 of 10", round(p_value(9, 10), 4), 0.0215)
check("dead centre", p_value(5, 10), 1.0)
== wrong
import math

def p_value(heads, n):
    return sum(math.comb(n, k) for k in range(heads, n + 1)) / 2 ** n
== hint
How far is `heads` from `n / 2`? Keep every count at least that far.
== hint
Add `math.comb(n, k)` over those counts and divide by `2 ** n`.
== why
Counting only the heads counts at or above yours is one-sided. It gives half the right answer for 60 and nonsense for 40.
@end

@quiz A test gives p = 0.03. Which statement is right?
- There is a 3% chance the null hypothesis is true | The p-value is worked out by assuming the null is true. It can't also be the chance of that.
- There is a 97% chance the effect is real | Same mistake from the other side. That would need to know how plausible the effect was beforehand, as in Bayes' rule.
+ If the null and the model hold, results this extreme happen 3% of the time | This is the definition.
- The effect is large | A tiny effect measured on enormous data can give a tiny p-value.
@end

## Two ways to be wrong

A **false positive** is rejecting a true null. At a 5% level, when the null is true, that happens at most 5% of the time. A **false negative** is failing to reject a false null.

**Power** is the chance of rejecting when there is an effect. A coin that lands heads 60% of the time, tested with 100 flips at 5%, is caught less than half the time. So "not significant" often means "not enough data".

The **effect size** is how big the difference is, such as 60% against 50%. Report it with a confidence interval, as in the last lesson.

## When there's no formula

Ten orders were packed with the old box and ten with the new one. Is the difference in average packing time real? If the box makes no difference, the labels "old" and "new" are arbitrary. So shuffle the labels many times and see how often chance makes a gap as big as yours. This is a **permutation test**.

@code py Shuffle the labels
Return the two-sided p-value for the difference between the averages of `a` and `b`. Use the `rng` passed in for shuffling, and `trials` shuffles.
== starter
def perm_test(a, b, rng, trials=5000):
    return 1.0
== solution
def perm_test(a, b, rng, trials=5000):
    def gap(x, y):
        return abs(sum(x) / len(x) - sum(y) / len(y))
    seen = gap(a, b)
    pool = list(a) + list(b)
    hits = 0
    for _ in range(trials):
        rng.shuffle(pool)
        if gap(pool[:len(a)], pool[len(a):]) >= seen - 1e-9:
            hits += 1
    return hits / trials
== tests
import random
old = [52, 48, 55, 60, 50, 58, 54, 57, 51, 59]
new = [45, 47, 52, 44, 50, 46, 49, 43, 51, 48]
check("a clear difference", perm_test(old, new, random.Random(1)) < 0.01, True)
check("the order of groups doesn't matter", perm_test(new, old, random.Random(1)) < 0.01, True)
check("same data twice", perm_test(old, old, random.Random(1)), 1.0)
mild = perm_test([5, 7, 9, 11], [4, 6, 8, 10], random.Random(1))
check("an unclear difference", 0.4 < mild < 0.7, True)
== wrong
def perm_test(a, b, rng, trials=5000):
    seen = sum(a) / len(a) - sum(b) / len(b)
    pool = list(a) + list(b)
    hits = 0
    for _ in range(trials):
        rng.shuffle(pool)
        x, y = pool[:len(a)], pool[len(a):]
        hits += sum(x) / len(x) - sum(y) / len(y) >= seen - 1e-9
    return hits / trials
== hint
Put both lists in one pool. After each shuffle the first `len(a)` items play the part of `a`.
== hint
Compare **absolute** gaps, and count shuffles with a gap at least as big as the real one.
== why
Dropping the `abs` makes the test one-sided, so swapping the two groups changes its answer completely.
@end

## Trying many times

Test 20 things that have no effect, each at 5%. If the tests are independent, the chance that none comes up "significant" is 0.95 to the power 20, about 0.36. So the chance of at least one false hit is about 64%.

@rule Testing many things
1. Count every test you ran, including the ones you dropped.
2. **Bonferroni correction**: with m tests, use the level 5% / m for each. The chance of any false hit then stays at or below 5%.
3. The cost is power: real effects get harder to detect.
4. Stopping when the p-value first dips below the level, or reporting only the best subgroup, is **p-hacking**.
@end

@code py A thousand useless strategies
Each of 1,000 made-up strategies is 100 coin flips, so none has any skill. Return how many have at least `wins` heads.
== starter
import random

def lucky(wins):
    rng = random.Random(7)
    return 0

print(lucky(60))
== solution
import random

def lucky(wins):
    rng = random.Random(7)
    count = 0
    for _ in range(1000):
        heads = sum(rng.random() < 0.5 for _ in range(100))
        if heads >= wins:
            count += 1
    return count

print(lucky(60))
== tests
check("all have at least 0", lucky(0), 1000)
check("none has more than 100", lucky(101), 0)
check("some look skilled at 60", 10 <= lucky(60) <= 50, True)
check("about half reach 50", 480 <= lucky(50) <= 600, True)
== wrong
import random

def lucky(wins):
    rng = random.Random(7)
    heads = sum(rng.random() < 0.5 for _ in range(100))
    return 1000 if heads >= wins else 0
== hint
You need a loop over strategies, and inside it 100 flips.
== hint
`sum(rng.random() < 0.5 for _ in range(100))` counts one strategy's heads.
== why
Around 28 of 1,000 are expected to reach 60 by luck alone. If someone shows you only the best one, its record tells you very little.
@end

@spot py The coin is fair, so this should report a "discovery" about 5% of the time. It reports far more. Which line is wrong?
== code
import random
rng = random.Random(3)
found = 0
for experiment in range(1000):  ~~ repeating the experiment is how to measure the false positive rate
    heads = 0
    for n in range(1, 501):
        heads += rng.random() < 0.5  ~~ a fair flip, added to the count
        if n >= 20 and abs(heads - n / 2) > 1.96 * (n / 4) ** 0.5:  #!!
            found += 1
            break
print(found / 1000)
== why
It looks at the result after every flip from 20 on and stops at the first "significant" moment. Each look is another chance to be fooled. Fix the number of flips first and test once, at the end. The 1.96 is the two-sided 5% cut-off from the normal curve, correct for one look.
@end

@open A post says: "We tried 12 page colours. Green beat the old page, p = 0.04. Proven: green makes people buy." Rewrite it honestly.
== model
We tried 12 colours against the old page. The best was green, with p = 0.04 before any correction. With 12 tries the Bonferroni level is 0.05 / 12, about 0.004, so this result is well within what luck produces. We also haven't reported how large the difference was. We'll run one new test of green alone, with the sample size fixed beforehand, and report the difference with a confidence interval.
== rubric
- Says 12 colours were tried
- Applies a correction or explains why one is needed
- Drops "proven"
- Asks for the size of the difference
- Proposes a fresh test fixed in advance
@end

@why Why test this way
The test answers a narrow question: would chance alone often do this? It needs no opinion about how likely the effect was, which is its appeal. The cost is that it doesn't tell you what you most want to know, the chance that the effect is real. The American Statistical Association warned in 2016 that a decision shouldn't rest only on whether a p-value passes a threshold, and that reporting must be complete.
@end

@ask
? Is p = 0.049 really different from p = 0.051?
Hardly. The evidence is nearly the same. The level is a rule you set in advance for acting, not a line where truth changes.
? Does a large p-value show there is no effect?
No. With little data a real effect often gives a large p-value. Look at the confidence interval to see which effect sizes remain possible.
@end

@card What is a p-value? :: The chance, if the null and model are true, of a result at least as extreme as the one seen.
@card What is power? :: The chance that a test rejects the null when there is an effect of a given size.
@card With m tests, what level does Bonferroni use for each? :: The overall level divided by m.
