---
title: Mixing assets
goal: Work out the return and risk of a mix, and say where diversification stops helping.
min: 30
---
Two made-up assets each have a yearly volatility of 10%. You put half your money in each.

@quiz The two move completely independently of each other. What's the volatility of your mix?
- 10%, the same as each of them | That's right only if the two always move together.
- 5%, half of each | Volatilities don't average or halve like that. It's the variances of independent parts that add.
+ About 7% | Each half has volatility 5%, so variance 0.0025. Two of them give 0.005, and its square root is 0.0707.
- 0%, since the moves cancel | They cancel only if one always rises exactly when the other falls.
@end

A **portfolio** is a mix of assets. Each asset's **weight** is the share of your money in it, and the weights add up to 1. With 60% in one and 40% in another, the weights are 0.6 and 0.4.

## Return averages, risk doesn't

For one period, the return of a mix is the **weighted average** of the returns. If the first asset returns 10% and the second 5%, the 60/40 mix returns 0.6 × 10 + 0.4 × 5 = 8%. Expected returns combine the same way.

Spread is different. From the variance lesson, the variance of a sum is the two variances plus twice the covariance. The covariance is the correlation times the two standard deviations. Put weights in front, and each variance picks up its weight squared.

@rule The risk of a two-asset mix
Call the weights \( w_1 \) and \( w_2 \), the volatilities \( \sigma_1 \) and \( \sigma_2 \), and the correlation \( \rho \) (rho, between −1 and 1).

```math
\text{variance} = w_1^2\sigma_1^2 + w_2^2\sigma_2^2 + 2\,w_1 w_2\,\rho\,\sigma_1\sigma_2
```

The volatility of the mix is the square root of this.
@end

@walk py Two 10% assets, half each, four correlations
== code
import math
a = 0.5 * 0.10
for rho in (1, 0.5, 0, -1):
    variance = a*a + a*a + 2*a*a*rho
    print(round(100 * math.sqrt(max(0, variance)), 2))
== step 2
| a = 0.05
Each asset brings half of its 10%: the weight times the volatility is 0.05.
== step 3 4 5
| rho = 1
| out: 10.0
At correlation 1 the variance is 0.0025 + 0.0025 + 0.005 = 0.01. The mix is as risky as each part.
== step 4 5
| rho = 0.5
| out: 8.66
The cross term is now 0.0025, so the variance is 0.0075.
== step 4 5
| rho = 0
| ask: What's printed for correlation 0? :: 7.07 | 5.0 | 0.0
| out: 7.07
No cross term, and the variance is 0.005.
== step 4 5
| rho = -1
| out: 0.0
The cross term is −0.005 and cancels the rest. The `max(0, ...)` is there because rounding in the computer can leave a tiny negative number, and `sqrt` would fail on it.
@end

The return of this mix is the same in all four cases. Only the risk changes. At ρ = 1 the formula is exactly (w₁σ₁ + w₂σ₂)², so the volatility is the weighted average. Any smaller ρ shrinks the cross term, so **for any ρ below 1 the mix is less volatile than the average of its parts** (with both weights above zero).

Don't take the formula on trust. The next program makes 100,000 pairs of made-up returns with correlation 0.5 and measures the mix directly.

@predict py What does the simulation print?
import math, random, statistics
rng = random.Random(3)
mix = []
for _ in range(100000):
    first = rng.gauss(0, 1)
    second = 0.5 * first + math.sqrt(1 - 0.5**2) * rng.gauss(0, 1)
    mix.append(0.5 * 10 * first + 0.5 * 10 * second)
print(round(statistics.stdev(mix), 1))
== options
10.0
8.7
7.1
== output
8.7
== why
It agrees with 8.66 from the formula. `second` takes part of its movement from `first` and the rest from fresh noise, in proportions that give it a spread of 1 and a correlation of 0.5.
== step 6
| first gone
`first` is one asset's noise, with spread 1.
== step 7
`second` is 0.5 of `first` plus 0.866 of new noise. The variances add to 0.25 + 0.75 = 1.
== step 8
The mix holds half of each, scaled to 10% volatility.
== step 9
| out: 8.7
The measured spread is close to the formula's 8.66.
@end

@code py The risk of any two-asset mix
Write `mix_vol(w1, s1, s2, rho)`. The second weight is `1 - w1`. Volatilities are given as decimals, so 10% is 0.10.
== starter
import math

def mix_vol(w1, s1, s2, rho):
    return 0.0
== solution
import math

def mix_vol(w1, s1, s2, rho):
    a = w1 * s1
    b = (1 - w1) * s2
    return math.sqrt(max(0.0, a * a + b * b + 2 * rho * a * b))
== tests
check("independent halves", round(mix_vol(0.5, 0.1, 0.1, 0), 4), 0.0707)
check("moving together", round(mix_vol(0.3, 0.1, 0.2, 1), 4), 0.17)
check("exact opposites", round(mix_vol(0.5, 0.1, 0.1, -1), 4), 0.0)
check("80/20", round(mix_vol(0.8, 0.1, 0.2, 0), 4), 0.0894)
check("all in one", round(mix_vol(1.0, 0.1, 0.2, 0.5), 4), 0.1)
== wrong
import math

def mix_vol(w1, s1, s2, rho):
    return w1 * s1 + (1 - w1) * s2
== hint
Work out `a = w1 * s1` and `b = (1 - w1) * s2` first. The formula uses nothing else but `rho`.
== hint
The variance is `a*a + b*b + 2*rho*a*b`. Take the square root, after making sure it isn't below 0.
== why
Averaging the volatilities is the answer for one case only, ρ = 1. It's the worst case.
@end

## Adding a riskier thing can lower risk

Take volatilities of 10% and 20% with correlation 0. All your money in the first gives 10%. Move 20% of it into the **riskier** one, and the variance is 0.8² × 0.01 + 0.2² × 0.04 = 0.008, a volatility of 8.9%.

The mix with the lowest variance is called the **minimum variance** mix. You can find it by trying many weights.

@code py Sweep for the calmest mix
Write `calmest(s1, s2, rho)`: try the weights 0.000, 0.001, up to 1.000 for the first asset and return the one whose mix has the lowest volatility.
== starter
import math

def mix_vol(w1, s1, s2, rho):
    a, b = w1 * s1, (1 - w1) * s2
    return math.sqrt(max(0.0, a * a + b * b + 2 * rho * a * b))

def calmest(s1, s2, rho):
    return 0.0
== solution
import math

def mix_vol(w1, s1, s2, rho):
    a, b = w1 * s1, (1 - w1) * s2
    return math.sqrt(max(0.0, a * a + b * b + 2 * rho * a * b))

def calmest(s1, s2, rho):
    return min((i / 1000 for i in range(1001)), key=lambda w: mix_vol(w, s1, s2, rho))
== tests
check("10% and 20%, independent", calmest(0.1, 0.2, 0), 0.8)
check("two alike", calmest(0.1, 0.1, 0.3), 0.5)
check("opposites", calmest(0.1, 0.2, -1), 0.667)
check("here the second one doesn't help", calmest(0.1, 0.2, 0.5), 1.0)
check("very close movers", calmest(0.1, 0.2, 0.9), 1.0)
== wrong
def calmest(s1, s2, rho):
    return 1.0 if s1 < s2 else 0.0
== hint
`range(1001)` divided by 1000 gives all the weights.
== hint
`min(weights, key=...)` returns the weight for which the key is smallest.
== why
At correlation 0.5 and above, the riskier asset adds nothing to calmness here. With volatilities σ₁ below σ₂, it helps only while ρ is below σ₁ / σ₂. So "it can lower risk" has a condition.
@end

## The frontier

Now give the assets returns: the calm one is expected to make 7% a year and the other 11%. Each weight gives one point, with risk to the right and return upwards.

@viz Every mix of two assets
Watch the curve bend to the left as the correlation falls.
== draw
import math
def curve(rho):
    pts = []
    for i in range(41):
        w = i / 40
        a, b = w * 10, (1 - w) * 20
        pts.append((math.sqrt(max(0, a * a + b * b + 2 * rho * a * b)), w * 7 + (1 - w) * 11))
    return pts
ends = [(10, 7), (20, 11)]
box = (0, 22, 0, 13)
for rho in (1, 0.5, 0, -1):
    c = curve(rho)
    note = {1: "Correlation 1. The mixes lie on a straight line between the two assets. Risk is averaged and nothing is gained.", 0.5: "Correlation 0.5. The line bulges left: the same return for less risk.", 0: "Correlation 0. Some mixes are calmer than **either** asset, and earn more than the calm one.", -1: "Correlation −1. One mix has no risk at all. Real assets don't stay this way."}[rho]
    show(plot(points=ends, lines=[(c, f"rho {rho}", "hi")], x="volatility %", y="return %", box=box), vars(rho=rho, lowest=round(min(p[0] for p in c), 1)), note=note)
best = max(curve(0), key=lambda p: (p[1] - 3) / p[0])
slope = (best[1] - 3) / best[0]
show(plot(points=ends + [(0, 3, "b")], lines=[(curve(0), "rho 0"), ([(0, 3), (18, 3 + 18 * slope)], "with safe deposit", "hi")], x="volatility %", y="return %", box=box), vars(risk_free=3, sharpe=round(slope, 2)), note="Add a safe deposit paying 3%. Mixing it with any risky mix gives a straight line from (0, 3). The steepest line just touches the curve.")
@end

On each curve, the part above the calmest point is the **efficient frontier**: for those mixes, no other gives more return at the same risk. Below that point, you could get more return for equal risk by moving up.

A safe deposit has no volatility. Put a share `w` in a risky mix and the rest in the deposit, and both the excess return and the volatility are multiplied by `w`. Their ratio, the Sharpe ratio, stays the same, so these choices form a straight line. The steepest line belongs to the risky mix with the best Sharpe ratio. Here that's two thirds in the calm asset, with 8.3% expected return, 9.4% volatility and a ratio of 0.57, against 0.40 for each asset alone.

## Many assets, and the floor

Now take `n` assets of equal weight, each with volatility σ, and every pair with the same correlation ρ. With n = 3, each weight is 1/3. There are 3 own terms of σ²/9 each and 6 ordered pairs of ρσ²/9 each, which gives σ²(1/3 + (2/3)ρ). The same counting for any n gives this.

@rule Equal weights, equal correlation
```math
\text{variance} = \sigma^2\left(\frac{1}{n} + \left(1 - \frac{1}{n}\right)\rho\right)
```

As \( n \) grows, \( 1/n \) goes to 0 and the variance goes to \( \rho\sigma^2 \). That's the floor. Adding names can't take you below it.
@end

With σ = 20% and ρ = 0.3, one asset has 20% volatility, 5 have 13.3%, 30 have 11.4% and 1,000 have 11.0%. The floor is √0.3 × 20 = 10.95%.

@code py Find the floor
Write `equal_vol(n, sigma, rho)` with the formula above. The last check compares it with a simulation in which every asset shares one common "market" swing.
== starter
import math

def equal_vol(n, sigma, rho):
    return sigma
== solution
import math

def equal_vol(n, sigma, rho):
    return sigma * math.sqrt(1 / n + (1 - 1 / n) * rho)
== tests
import random, statistics, math
check("one asset", round(equal_vol(1, 0.2, 0.3), 4), 0.2)
check("thirty", round(equal_vol(30, 0.2, 0.3), 4), 0.1137)
check("a huge number", round(equal_vol(10**9, 0.2, 0.3), 4), 0.1095)
rng = random.Random(8)
got = []
for _ in range(20000):
    market = rng.gauss(0, 1)
    got.append(sum(0.2 * (0.3**0.5 * market + 0.7**0.5 * rng.gauss(0, 1)) for _ in range(10)) / 10)
check("agrees with simulation", abs(statistics.stdev(got) - equal_vol(10, 0.2, 0.3)) < 0.003, True)
== wrong
import math

def equal_vol(n, sigma, rho):
    return sigma / math.sqrt(n)
== hint
Two parts inside the square root: `1 / n` and `(1 - 1 / n) * rho`.
== why
σ/√n is the formula for independent assets only. The shared market swing is the same in every asset, so averaging can't remove it.
@end

@why Why mixing helps, and who wrote it down
Independent ups and downs partly cancel, while a shared movement doesn't. Harry Markowitz turned this into a method in a 1952 paper, "Portfolio Selection", and shared the 1990 Nobel prize in economics. The idea asks you to judge an asset by what it does to the **whole mix**, through its covariances, and not only by its own risk. The price is that you need every expected return, volatility and correlation, and nobody knows them.
@end

## The inputs are guesses

A computer that searches for the best mix is often called an **optimiser**. It takes your estimated returns and risks as if they were exact. Here two made-up assets are **identical** in truth, so the best mix is half and half. Each row estimates the mix from a fresh five years of monthly data.

@viz The optimiser meets luck
The true best weight of asset A is 50% every time.
== draw
import random, statistics
rng = random.Random(1)
rows = []
for i in range(8):
    stats = []
    for asset in range(2):
        r = [rng.gauss(0.8, 5) for _ in range(60)]
        stats.append((statistics.mean(r), statistics.variance(r)))
    (ma, va), (mb, vb) = stats
    best = (ma / va) / (ma / va + mb / vb)
    calm = vb / (va + vb)
    rows.append([f"{round(100 * best)}%", f"{round(100 * calm)}%"])
    note = "The first column chases the best Sharpe ratio, so it needs estimated mean returns. The second chases the lowest variance and needs only the spreads." if i == 0 else f"Sample {i + 1}. The best-Sharpe weight says {rows[-1][0]}, the calmest-mix weight says {rows[-1][1]}."
    if i == 3:
        note = "Sample 4 says to hold nothing at all of A, an asset that's as good as B."
    if i == 7:
        note = "Sample 8 says −272%: borrow A, sell it, and put 372% into B. All of this comes from noise in the average returns."
    show(grid(rows, row_names=list(range(1, i + 2)), col_names=["best Sharpe", "calmest"], hi=[(i, 0)]), note=note)
@end

Mean returns are very noisy to estimate, and the optimiser leans hardest on whichever asset got lucky. A 2009 study by DeMiguel, Garlappi and Uppal tried 14 optimising methods on seven sets of data. None was consistently better than **equal weights** on data it hadn't seen. So equal weights are a serious baseline, and any clever method should have to beat it.

Correlations also move. In a crisis many assets fall together, so a correlation measured in calm years can be far too low for the days that matter.

@quiz Which of these mixes is likely to be the most diversified?
- 200 shares of companies that all make parts for one industry | Many names, one shared risk. Their correlation is high, so the floor is high.
+ 10 assets from unrelated businesses and kinds, with low correlation | With ρ near 0, the floor is near 0 and ten assets already cut the volatility by about two thirds.
- 50 funds that each hold much the same large companies | Fifty labels on nearly the same thing. Their correlation is close to 1.
- One asset with low volatility | It may be calm, and it's still a single source of trouble.
@end

@open A made-up saver holds 30 funds with equal weights, each with 20% volatility. In calm years the correlation between any two was 0.2. In a bad year it was 0.8. Work out the volatility of the mix in both, and explain to the saver why "30 funds" didn't protect them.
== model
Calm: 0.20 × √(1/30 + 29/30 × 0.2) = 0.20 × √0.227, about 9.5%. Bad year: 0.20 × √(1/30 + 29/30 × 0.8) = 0.20 × √0.807, about 18%, nearly what one fund alone has. The count of funds only removes the part of the risk that's special to each fund. The shared part is the floor, ρσ², and it grew because the funds started moving together. To lower it you need things that don't share the same cause, and you should size the position for the bad-year correlation, not the calm one.
== rubric
- Gets about 9.5% for calm years and about 18% for the bad year
- Says diversification removes only the unshared part of the risk
- Says the correlation itself changed, so the past figure wasn't a fixed property
- Suggests something practical, such as planning for high correlation or finding different sources of risk
@end

@ask
? Can a weight be negative?
Yes. It means borrowing the asset and selling it, hoping to buy it back cheaper, which is called selling short. It costs money to borrow, and the loss has no limit if the price keeps rising.
? Is the volatility of a mix all I need to know?
No. It's built from correlations measured on ordinary days. The drawdown and tail measures from the last lesson still matter.
? Do the weights stay put?
No. Whatever rose takes a bigger share. Trading back to the target is called rebalancing, and every trade has a cost.
@end

@card Why is a mix less volatile than the average of its parts? :: The cross term has the correlation in it. Only at correlation 1 are the volatilities simply averaged.
@card What limits diversification with many assets? :: The shared part: the variance can't fall below the correlation times σ².
@card Why are equal weights a hard baseline to beat? :: An optimiser treats noisy estimates as exact and bets on whatever got lucky.
