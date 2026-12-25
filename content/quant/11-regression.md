---
title: Correlation, lines and their traps
goal: Fit a line, read it, and reject false relationships.
min: 35
---
@quiz In a made-up town, days with more ice cream sales have more sunburns. What's the best reading?
+ Something else, such as sunshine, probably drives both | A hidden common cause. It has a name, confounding, and it comes up below.
- Ice cream causes sunburn | The two move together, which on its own says nothing about one causing the other.
- Sunburn makes people buy ice cream | Possible to imagine, but the data can't pick a direction.
@end

You have pairs of numbers: hours practised and score, say. The **correlation**, written r, says how closely the pairs follow a straight line. It is the covariance from the spread lesson divided by both standard deviations.

```math
r = \frac{Cov(x, y)}{s_x \, s_y}
```

Here \( s_x \) and \( s_y \) are the standard deviations of x and y. The result is always between −1 and 1. At 1 the points sit on a rising line, at −1 on a falling line, and at 0 there is no straight-line trend.

@predict py Here y is completely decided by x. What is the covariance?
xs = [-2, -1, 0, 1, 2]
ys = [x * x for x in xs]
mx = sum(xs) / 5
my = sum(ys) / 5
print(sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / 4)
== options
0.0
1.0
2.5
== output
0.0
== why
The left half falls and the right half rises, and the two cancel. So r is 0, yet knowing x tells you y exactly. Correlation only sees straight lines, so plot the data.
@end

## The line of best fit

To predict y from x, draw the line \( \hat{y} = a + bx \). The hat means "predicted", a is the **intercept** (the prediction at x = 0) and b is the **slope** (the change in prediction for one more unit of x). A **residual** is the actual y minus the predicted y.

@rule Least squares
1. Choose a and b to make the sum of squared residuals as small as possible.
2. The slope is the sum of (x − mean x)(y − mean y), divided by the sum of (x − mean x)².
3. The line passes through the point of means, so a = mean y − b × mean x.
4. **R²** is 1 − (sum of squared residuals) / (sum of squared deviations of y). It is the share of the variation in y that the line accounts for. With one x, it equals r².
@end

@walk text Five points by hand
x is 1, 2, 3, 4, 5 and y is 2, 4, 5, 4, 5.
== step
| expr~: mean x = 3, mean y = 4
Rules 2 and 3 both need the means.
== step
| expr~: top = (−2)(−2) + (−1)(0) + 0(1) + 1(0) + 2(1) = 6
Each term is an x deviation times its y deviation.
== step
| expr~: bottom = 4 + 1 + 0 + 1 + 4 = 10
The squared x deviations.
== step
| ask: With slope 0.6, what is the intercept? :: 2.2 | 4 | 0.6
| expr~: a = 4 − 0.6 × 3 = 2.2
The line must pass through (3, 4).
== step
| expr~: residuals = −0.8, 0.6, 1.0, −0.6, −0.2
Each actual y minus 2.2 + 0.6x. They add to 0, as they always do with an intercept.
== step
| expr~: R² = 1 − 2.4 / 6 = 0.6
The squared residuals add to 2.4, and the squared y deviations to 6.
@end

The slope is an estimate, so it has a **standard error**, as in the estimation lesson. For these five points it is about 0.28, so a 0.6 slope is only about two standard errors from 0. Five points don't settle much.

@why Why squared residuals
Squares give one best line with a formula you can work by hand, as in the walk. They also punish a big miss far more than several small ones. That second part is a cost when your data holds a typing error or one freak day, because the line will bend towards it.
@end

@code py Fit a line
Return the intercept and slope, in that order. Don't use `statistics.linear_regression`.
== starter
def fit(xs, ys):
    return 0, 0

print(fit([1, 2, 3, 4, 5], [2, 4, 5, 4, 5]))
== solution
def fit(xs, ys):
    mx = sum(xs) / len(xs)
    my = sum(ys) / len(ys)
    b = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)
    return my - b * mx, b

print(fit([1, 2, 3, 4, 5], [2, 4, 5, 4, 5]))
== tests
check("the five points", [round(v, 6) for v in fit([1, 2, 3, 4, 5], [2, 4, 5, 4, 5])], [2.2, 0.6])
check("an exact line", [round(v, 6) for v in fit([0, 1, 2], [1, 3, 5])], [1, 2])
check("falling", [round(v, 6) for v in fit([1, 2, 3], [9, 6, 3])], [12, -3])
== wrong
def fit(xs, ys):
    b = sum(x * y for x, y in zip(xs, ys)) / sum(x * x for x in xs)
    return 0, b
== hint
Work out both means first.
== hint
Slope is rule 2 and intercept is rule 3.
== why
Leaving out the intercept forces the line through (0, 0). That is a different model, and it gets the slope wrong whenever the true intercept isn't 0.
@end

@code py One bad point
Return how much the slope changes when one extra point is added. `slope` is given.
== starter
def slope(xs, ys):
    mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
    return sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)

def slope_change(xs, ys, x_new, y_new):
    return 0

print(slope_change([1, 2, 3, 4, 5], [1, 2, 3, 4, 5], 10, 0))
== solution
def slope(xs, ys):
    mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
    return sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)

def slope_change(xs, ys, x_new, y_new):
    return slope(xs + [x_new], ys + [y_new]) - slope(xs, ys)

print(slope_change([1, 2, 3, 4, 5], [1, 2, 3, 4, 5], 10, 0))
== tests
check("a point on the line changes nothing", round(slope_change([1, 2, 3], [1, 2, 3], 10, 10), 6), 0)
check("one far point flips the sign", round(slope_change([1, 2, 3, 4, 5], [1, 2, 3, 4, 5], 10, 0), 4), -1.1475)
data = [1, 2, 3]
slope_change(data, [1, 2, 3], 4, 0)
check("your input list is left alone", data, [1, 2, 3])
== wrong
def slope(xs, ys):
    mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
    return sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs)

def slope_change(xs, ys, x_new, y_new):
    before = slope(xs, ys)
    xs.append(x_new)
    ys.append(y_new)
    return slope(xs, ys) - before
== hint
Fit once without the point and once with it.
== hint
`xs + [x_new]` makes a new list and leaves `xs` as it was.
== why
Five points lie exactly on a slope of 1. One point far to the right and low turns the slope negative. Points far from the mean x have the most pull.
@end

## Traps

A line can fit well and still mislead.

- **Confounding:** a third thing drives both, like the sunshine above.
- **Reverse cause:** y drives x.
- **Selection:** you only see cases that passed a filter. If a club admits people who are fast **or** tall, then among members the slower ones tend to be tall, even if the two are unrelated outside.
- **Trends:** two things that both grow over time correlate, whatever they are.
- **Extrapolation:** the line says nothing reliable beyond the x values you have.
- **Overfitting:** with enough inputs a model can fit noise. Fit on one part of the data and check on another.

@quiz The ten students with the lowest scores on a first quiz get extra help. On the second quiz their average rises. Why isn't that proof the help worked?
+ Extreme scores tend to be nearer the average next time anyway | This is **regression to the mean**. A very low score is partly bad luck, which doesn't repeat. Compare with similar students who got no help.
- The second quiz is always easier | It might be, but nothing here says so.
- Ten is an odd number of students to pick | The number isn't the problem. How they were picked is.
@end

A grouping can also reverse a result. These are made-up delivery riders and their on-time rates.

| trips | Asha | Bilal |
|---|---|---|
| short | 18 of 20 (90%) | 68 of 80 (85%) |
| long | 48 of 80 (60%) | 10 of 20 (50%) |
| all | 66 of 100 (66%) | 78 of 100 (78%) |

@open Asha is better on short trips and on long trips, yet worse overall. Explain how, and say who you'd call more punctual.
== model
Long trips are late more often for both riders. Asha did 80 long trips and Bilal only 20, so Asha's total is weighted towards the hard kind. Within each kind of trip Asha does better, so for comparing the riders the split figures are the fair ones. This reversal is called Simpson's paradox. It doesn't follow that splitting is always right: it depends on whether the grouping is a cause of the difficulty or a result of what you're studying.
== rubric
- Points to the unequal mix of short and long trips
- Says trip length affects lateness for both
- Prefers the within-group comparison here, with a reason
@end

@code py Two walks that never met
A **random walk** is a running total of random steps. Return the share of 500 pairs of **unrelated** walks, each 200 steps long, whose correlation is above 0.5 or below −0.5.
== starter
import random
from itertools import accumulate
from statistics import correlation

def share_strong():
    rng = random.Random(8)
    return 0

print(share_strong())
== solution
import random
from itertools import accumulate
from statistics import correlation

def share_strong():
    rng = random.Random(8)
    def walk():
        return list(accumulate(rng.choice((-1, 1)) for _ in range(200)))
    return sum(abs(correlation(walk(), walk())) > 0.5 for _ in range(500)) / 500

print(share_strong())
== tests
check("many unrelated walks look related", 0.15 < share_strong() < 0.45, True)
== wrong
import random
from statistics import correlation

def share_strong():
    rng = random.Random(8)
    def steps():
        return [rng.choice((-1, 1)) for _ in range(200)]
    return sum(abs(correlation(steps(), steps())) > 0.5 for _ in range(500)) / 500
== hint
`accumulate` turns a list of steps into running totals.
== hint
Make two walks, take `abs(correlation(a, b))`, and count how often it beats 0.5.
== why
More than a third of unrelated pairs show a strong correlation. Correlate the **steps** instead and it almost never happens. Wandering series need the care in the next lesson.
@end

@deep Alpha and beta
In finance, regress an asset's returns (percentage changes) on the market's returns. The slope is called **beta**: how much the asset has moved, on average, per 1% market move. The intercept is called **alpha**: the average return left when the market's return is 0. Both are estimates with standard errors, measured on past data, and they can change. This describes a measurement, and isn't advice to buy anything.
@end

@ask
? Does a high R² mean good predictions?
Not by itself. It describes the fit on the data used to draw the line. Trends and overfitting both give high values that fail on new data.
? Can correlation ever show cause?
Not alone. A randomised experiment can, because chance decides who gets the treatment, so no hidden cause can be deciding it.
@end

@card What does a correlation of 0 rule out? :: Only a straight-line trend. The two can still be strongly related.
@card What is regression to the mean? :: An extreme result tends to be followed by a less extreme one, because luck doesn't repeat.
@card What is a residual? :: The actual value minus the value the line predicts.
