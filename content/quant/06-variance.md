---
title: Spread
goal: Measure how far results scatter and add spreads correctly.
min: 30
---
@quiz Game A pays +₹1 or −₹1 on a coin flip. Game B pays +₹100 or −₹100 on a coin flip. Both have expected value 0. What tells them apart?
+ How far the results land from the average | The average is the same. The distance from it is 1 in one game and 100 in the other, and that is what this lesson measures.
- Game B has a higher expected value | 100 × 1/2 + (−100) × 1/2 is 0, the same as game A.
- Nothing that matters, since both are fair | Losing ₹100 and losing ₹1 are very different evenings, even if both games break even over time.
@end

The expected value says where results centre. It says nothing about how far they scatter. For that, look at each result's **deviation**: the result minus the expected value.

In game B the deviations are +100 and −100. Their average is 0, because pluses and minuses cancel. So square them first: 10,000 both times, with average 10,000. Then take the square root to get back to rupees, which gives 100.

@rule Variance and standard deviation
Write \( \mu \) (read "mu") for \( E[X] \), the expected value of X.

1. The **variance** is the expected squared deviation.
2. The **standard deviation** (SD), written \( \sigma \) ("sigma"), is the square root of the variance. It has the same units as X.
3. A shortcut gives the same variance: the average of the squares minus the square of the average.

```math
Var(X) = E[(X - \mu)^2] = E[X^2] - \mu^2 \qquad \sigma = \sqrt{Var(X)}
```
@end

@walk text The variance of one die
== step
| expr~: μ = (1+2+3+4+5+6) / 6 = 7/2
First the expected value, because every deviation is measured from it.
== step
| expr~: E[X²] = (1+4+9+16+25+36) / 6 = 91/6
Square each face, then average. This is rule 3's first part.
== step
| ask: What do we subtract from 91/6? :: 49/4 | 7/2 | 91/36
| expr~: Var = 91/6 − 49/4 = 35/12
The square of the average, (7/2)² = 49/4. The result is about 2.92, in "squared pips".
== step
| expr~: σ = √(35/12) ≈ 1.71
The square root brings it back to pips. A typical roll lands somewhat under 2 away from 3.5.
@end

The SD is not the average distance from the mean. For a die the distances are 2.5, 1.5, 0.5, 0.5, 1.5 and 2.5, which average 1.5. Squaring gives far results more weight, so the SD, 1.71, is larger.

@why Why square the deviations
Something has to stop pluses and minuses cancelling. Dropping the signs would also work, and gives the average distance. Squares are used because they make spreads **add**: for independent quantities the variance of a sum is the sum of the variances, and average distances have no such rule. The price is that the variance has squared units, and that one very far value can dominate it.
@end

@code py Variance from a table
A PMF is given as a dict from value to probability. Return a pair: the mean and the variance.
== starter
def mean_var(pmf):
    return 0, 0

print(mean_var({1: 0.5, 3: 0.5}))
== solution
def mean_var(pmf):
    mu = sum(x * p for x, p in pmf.items())
    var = sum((x - mu) ** 2 * p for x, p in pmf.items())
    return mu, var

print(mean_var({1: 0.5, 3: 0.5}))
== tests
check("two values", [round(v, 6) for v in mean_var({1: 0.5, 3: 0.5})], [2, 1])
check("a sure thing has no spread", [round(v, 6) for v in mean_var({7: 1.0})], [7, 0])
check("a die", [round(v, 4) for v in mean_var({f: 1 / 6 for f in range(1, 7)})], [3.5, 2.9167])
check("unequal chances", [round(v, 6) for v in mean_var({0: 0.9, 10: 0.1})], [1, 9])
== wrong
def mean_var(pmf):
    mu = sum(x * p for x, p in pmf.items())
    var = sum(abs(x - mu) * p for x, p in pmf.items())
    return mu, var
== hint
Find the mean first. You need it inside the second sum.
== hint
The variance adds up `(x - mu) ** 2 * p` over every value.
== why
Using `abs` instead of squaring gives the average distance. For 0 or 10 with chances 0.9 and 0.1 that is 1.8, while the variance is 9 and the SD is 3.
@end

## Changing the scale

Add ₹50 to every payout and every result moves, along with the mean. The deviations don't change, so the spread doesn't either. Double every payout and each deviation doubles, so each square is four times as big.

```math
Var(aX + b) = a^2 \, Var(X) \qquad SD(aX + b) = |a| \, SD(X)
```

Here \( a \) and \( b \) are fixed numbers, and \( |a| \) is a without its sign.

@quiz X has variance 9. What is the variance of 10 − 2X?
+ 36 | The 10 shifts everything and has no effect. The factor −2 is squared: 4 × 9.
- −18 | A variance is an average of squares, so it can't be negative.
- 46 | Adding a constant moves the centre and leaves the spread alone.
@end

## Adding two random things

Roll two dice, X and Y. Compare X + Y with X + X, which is one die counted twice.

@predict py Both have average 7. What does this print?
pairs = [(x, y) for x in range(1, 7) for y in range(1, 7)]
def var(values):
    m = sum(values) / len(values)
    return sum((v - m) ** 2 for v in values) / len(values)
print(round(var([x + y for x, y in pairs]), 2))
print(round(var([x + x for x, y in pairs]), 2))
== options
5.83\n11.67
5.83\n5.83
11.67\n11.67
== output
5.83
11.67
== why
With two dice a high roll is often offset by a low one. With one die counted twice nothing offsets anything: it is 2X, with variance 4 × 35/12. Two separate dice give 35/12 + 35/12.
@end

The difference is whether the two move together. The **covariance** measures that: the expected product of the two deviations. It is positive when they tend to be high together, and negative when one is high as the other is low.

@rule Variance of a sum
```math
Var(X + Y) = Var(X) + Var(Y) + 2 \, Cov(X, Y)
```

1. \( Cov(X, Y) = E[(X - \mu_X)(Y - \mu_Y)] \), where \( \mu_X \) and \( \mu_Y \) are the two means.
2. If X and Y are independent, the covariance is 0 and the variances add.
3. Variances add. Standard deviations don't.
4. For n independent copies with SD \( \sigma \): the sum has SD \( \sigma\sqrt{n} \), and their average has SD \( \sigma / \sqrt{n} \).
@end

Rule 2 works one way only. Let X be −1, 0 or 1 with equal chance, and Y = X². Y is fixed once you know X, yet the covariance is (−1 + 0 + 1) / 3 = 0. Zero covariance doesn't prove independence.

@code py Watch the average settle
Return the SD of the **average** of `n` die rolls, using rule 4. One die has variance 35/12.
== starter
def sd_of_average(n):
    return 0

print(sd_of_average(1))
== solution
import math

def sd_of_average(n):
    return math.sqrt(35 / 12) / math.sqrt(n)

print(sd_of_average(1))
== tests
check("one roll", round(sd_of_average(1), 3), 1.708)
check("four rolls halve it", round(sd_of_average(4), 3), 0.854)
check("a hundred rolls", round(sd_of_average(100), 4), 0.1708)
import random, statistics
r = random.Random(4)
means = [statistics.fmean(r.randint(1, 6) for _ in range(25)) for _ in range(8000)]
check("agrees with simulation for 25 rolls", abs(statistics.pstdev(means) - sd_of_average(25)) < 0.01, True)
== wrong
import math

def sd_of_average(n):
    return math.sqrt(35 / 12) / n
== hint
The SD of one roll is the square root of 35/12.
== hint
Divide that by the square root of `n`, not by `n`.
== why
To halve the wobble of an average you need four times as much data. To cut it to a tenth you need a hundred times as much.
@end

## Spread in data you collected

Usually you don't have the PMF, only some results, such as delivery times of 4, 7, 9, 4 and 6 minutes. Their mean is 6 and the squared deviations add to 18.

Dividing 18 by 5 gives 3.6. That tends to be too small, because the mean, 6, was calculated from these same points, so they sit closer to it than to the true mean. Dividing by n − 1, here 4, corrects the average shortfall and gives 4.5. This is the **sample variance**.

@code py Sample variance
Return the sample variance of a list with at least two numbers. Don't use the `statistics` module.
== starter
def sample_var(xs):
    return 0

print(sample_var([4, 7, 9, 4, 6]))
== solution
def sample_var(xs):
    m = sum(xs) / len(xs)
    return sum((x - m) ** 2 for x in xs) / (len(xs) - 1)

print(sample_var([4, 7, 9, 4, 6]))
== tests
check("delivery times", sample_var([4, 7, 9, 4, 6]), 4.5)
check("no spread", sample_var([3, 3, 3]), 0)
check("two points", sample_var([1, 5]), 8)
== wrong
def sample_var(xs):
    m = sum(xs) / len(xs)
    return sum((x - m) ** 2 for x in xs) / len(xs)
== hint
Three steps: the mean, the sum of squared deviations, one division.
== hint
Divide by `len(xs) - 1`.
== why
`statistics.variance` divides by n − 1 and `statistics.pvariance` divides by n. Use the second when your list is the whole group you care about.
@end

## A promise that holds for any shape

**Chebyshev's inequality** says that at most \( 1/k^2 \) of the probability lies k or more SDs from the mean, for any random variable with a variance. At most 1/4 lies 2 SDs or more out, and at most 1/9 lies 3 or more out. It is a ceiling, so real shares are often far smaller.

@open Ten small stalls each earn a variable amount a day, all with the same mean and SD. Why is the average of the ten steadier than one stall, and when would that stop working?
== model
If the stalls' earnings are independent, variances add, so the sum of ten has SD σ√10 and the average has SD σ/√10, about a third of one stall's. The mean is unchanged. It stops working when they move together: if rain hits all ten at once, the covariances are positive and add to the variance. If they moved in perfect step, the average would be as variable as one stall.
== rubric
- Says the average keeps the same mean with a smaller SD
- Uses the square root of 10, not 10
- Names independence as the condition
- Gives a shared cause that makes them move together
@end

@ask
? Is a bigger SD always bad?
No. It measures scatter in both directions. Whether scatter hurts depends on what a very low result would cost you.
? Can the SD be larger than the mean?
Yes. A payout of 0 or 10 with chances 0.9 and 0.1 has mean 1 and SD 3.
@end

@card What is the variance of a random variable? :: The expected squared distance from its expected value.
@card When do variances add? :: When the covariance is 0, for example when the variables are independent.
@card How does the SD of an average of n independent results shrink? :: It is σ divided by the square root of n.
