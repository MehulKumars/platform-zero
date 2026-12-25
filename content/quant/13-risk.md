---
title: Returns and risk
goal: Compare strategies by how fast money grows, how widely it swings and how far it falls.
min: 28
---
Everything about money in this course is about how the arithmetic works, on made-up numbers. It's never advice about what to buy, sell or bet.

@predict py You start with 100, gain 50% and then lose 50%. What's left?
money = 100
for change in (0.5, -0.5):
    money *= 1 + change
print(money)
== options
100.0
75.0
50.0
== output
75.0
== why
The two changes average to 0%, and a quarter of the money is gone. The second 50% was taken from 150, so it cost 75. To get from 50 back to 100 you'd need a gain of 100%.
@end

## Returns multiply

A **return** is the change in value as a share of what you had: from 100 to 105 is a return of 0.05, or 5%. Each return turns your money into `1 + r` times what it was, where `r` is the return. So over many periods you **multiply** those factors, and this is called **compounding**.

That gives you two different averages. Take the returns +0.5 and −0.5.

- The **arithmetic mean** adds them and divides by 2. It's 0.
- The **geometric mean** asks: which single return, repeated twice, ends at the same money? The factors are 1.5 and 0.5, and 1.5 × 0.5 = 0.75. The factor that gives 0.75 when used twice is √0.75 ≈ 0.866, so the answer is −13.4% per period.

@rule The two averages
For returns \( r_1, r_2, \ldots, r_n \) (one for each of \( n \) periods):

```math
\text{arithmetic mean} = \frac{r_1 + \cdots + r_n}{n}
\qquad
\text{geometric mean} = \big((1+r_1)\cdots(1+r_n)\big)^{1/n} - 1
```

The power \( 1/n \) means "take the n-th root". The geometric mean is the growth you really got. It's never above the arithmetic mean, and the two are equal only when every return is the same.
@end

There's a second way to count. The **log return** of a period is `ln(1 + r)`, where `ln` is the natural logarithm, the function `math.log` in Python. Logarithms turn multiplying into adding, so log returns add up over time. For +50% and −50% they are 0.405 and −0.693. Their sum is −0.288, and the number whose logarithm is −0.288 is 0.75, as before.

## Swings cost growth

Suppose each period's return is a middle value `m` plus or minus a swing `s`, half the time each. One up and one down multiply your money by `(1 + m + s)(1 + m − s)`, which school algebra turns into `(1 + m)² − s²`. The middle value helps, and the swing is **subtracted**.

Watch the same middle value of 2% with four sizes of swing, over 40 periods that go up and down in turn.

@viz Same average return, four swing sizes
Every line has an arithmetic mean of 2% per period.
== draw
lines = []
for s, group in ((0.05, ""), (0.10, ""), (0.20, ""), (0.30, "hi")):
    w, path = 1.0, [(0, 1.0)]
    for t in range(40):
        w *= 1 + 0.02 + (s if t % 2 == 0 else -s)
        path.append((t + 1, w))
    lines.append((path, f"swing {round(s * 100)}%", group))
    note = {0.05: "Small swings. The money a bit more than doubles.", 0.10: "Twice the swing. The average is unchanged, yet you end with less.", 0.20: "Here the swing eats almost all of the 2%. You end about where you began.", 0.30: "The average return is still +2% and you've lost about two thirds. Each pair of periods multiplies by 1.02² − 0.3² = 0.95."}[s]
    show(plot(lines=lines, x="periods", y="money", box=(0, 40, 0, 3)), vars(swing=s, end=round(w, 2)), note=note)
@end

For small swings there's a rule of thumb worth knowing.

```math
\text{growth per period} \approx \mu - \frac{\sigma^2}{2}
```

Here \( \mu \) (mu) is the arithmetic mean return and \( \sigma \) (sigma) is the standard deviation of the returns. With \( \mu = 0 \) and returns of ±10%, it says −0.5% per period. The exact answer is √(1.1 × 0.9) − 1 = −0.501%. With ±50% it says −12.5% where the truth is −13.4%, so trust it only for small moves.

@quiz Fund A returns +10% then +10%. Fund B returns +40% then −20%. Their arithmetic means are 10% and 10%. Which ends with more money?
- A and B end level, since the means match | Matching arithmetic means say nothing about the end. Multiply the factors.
+ A, with 1.21 times the start against B's 1.12 | 1.1 × 1.1 = 1.21 and 1.4 × 0.8 = 1.12. B's swings cost it growth.
- B, because one gain of 40% is bigger than both of A's | The loss that follows is taken from the larger sum, 140, so it costs 28.
@end

## Spread, and the Sharpe ratio

**Volatility** is the standard deviation of returns. To state it per year from daily returns, multiply by √252, since a year has about 252 trading days. A daily volatility of 1% becomes about 15.9% a year.

The √252 comes from "variances of independent things add": 252 days give 252 times the variance, so √252 times the standard deviation. It assumes the days are independent with a steady spread. You saw in the time series lesson that volatility clusters, so treat the yearly figure as a rough one.

A high return is less impressive if you could have had part of it with no risk. The **risk-free rate** is what a very safe deposit pays. The **excess return** is your return minus that rate. The **Sharpe ratio** is the mean excess return divided by the volatility.

Say a made-up strategy averages 12% a year with 20% volatility, and safe deposits pay 6%. Its Sharpe ratio is (12 − 6) / 20 = 0.3. People often set the rate to 0 to keep code short, which would give 0.6. Always say which you did.

@code py Three numbers for a strategy
From a list of daily returns, work out three things: (1) the total return, compounded; (2) the yearly Sharpe ratio with the risk-free rate set to 0: mean / sample standard deviation × √252, and 0 if there's no scatter; (3) the **maximum drawdown**, the largest fall from an earlier high, as a positive share. If your money went 1.0, 1.2, 0.9, the drawdown is 0.3 / 1.2 = 0.25.
== starter
import math

def stats(returns):
    return 0.0, 0.0, 0.0
== solution
import math

def stats(returns):
    wealth = peak = 1.0
    drawdown = 0.0
    for r in returns:
        wealth *= 1 + r
        peak = max(peak, wealth)
        drawdown = max(drawdown, 1 - wealth / peak)
    n = len(returns)
    mean = sum(returns) / n
    var = sum((r - mean) ** 2 for r in returns) / (n - 1) if n > 1 else 0.0
    sharpe = mean / math.sqrt(var) * math.sqrt(252) if var > 1e-18 else 0.0
    return wealth - 1, sharpe, drawdown
== tests
t, s, d = stats([0.10, -0.20, 0.05])
check("total", round(t, 6), -0.076)
check("drawdown", round(d, 6), 0.2)
check("drawdown over several days", round(stats([0.1, -0.1, -0.1, 0.5])[2], 6), 0.19)
check("loss on the first day counts", round(stats([-0.1, 0.0])[2], 6), 0.1)
check("sharpe", round(stats([0.01, 0.02, 0.03])[1], 3), 31.749)
check("no scatter", stats([0.01, 0.01])[1], 0.0)
== hint
Keep two numbers as you go: your money now, and the highest it has ever been. Start both at 1.
== hint
The fall today is `1 - wealth / peak`. Keep the largest one you see.
== wrong
import math

def stats(returns):
    total = sum(returns)
    n = len(returns)
    mean = total / n
    var = sum((r - mean) ** 2 for r in returns) / (n - 1)
    sharpe = mean / math.sqrt(var) * math.sqrt(252) if var > 1e-18 else 0.0
    return total, sharpe, max(0, -min(returns))
== why
The total comes from multiplying. The drawdown is measured from the highest point so far, so it can build up over several bad days, and the worst single day misses that.
@end

## A Sharpe ratio is an estimate

The ratio you compute comes from one stretch of history, so it has a standard error. With daily data and independent days, the standard error of a yearly Sharpe ratio near 1, measured over `T` years, is about 1/√T. Below, a made-up strategy whose true ratio is exactly 1 is run 20 times.

@viz The same strategy, measured 20 times
Each bar is one measured Sharpe ratio. The true value is always 1.
== draw
import random, statistics, math
rng = random.Random(4)
def measured(years):
    r = [rng.gauss(0.01 / math.sqrt(252), 0.01) for _ in range(252 * years)]
    return statistics.mean(r) / statistics.stdev(r) * math.sqrt(252)
for years in (1, 4, 16):
    got = [measured(years) for _ in range(20)]
    bars = [(str(i + 1), round(v, 2), "bad" if v < 0 else "ok") for i, v in enumerate(got)]
    note = {1: "One year each. The answers are all over the place, although nothing differs between runs except luck.", 4: "Four years each. The standard error has halved, from about 1 to about 0.5.", 16: "Sixteen years each. About 0.25 either side. To halve the error again you'd need 64 years."}[years]
    show(plot(bars=bars, y="measured Sharpe", box=(0, 20, -1.5, 3.5)), vars(years=years, lowest=round(min(got), 2), highest=round(max(got), 2)), note=note)
@end

In a longer run of this simulation, 2,000 one-year records, about 17% came out below zero and about 15% above 2.

@quiz A record shows a yearly Sharpe ratio of 0.5 from daily data. About how many years must it cover before 0.5 is two standard errors above zero?
- 4 years | With 4 years the standard error is 0.5, so the result is only one standard error from zero.
+ 16 years | You need 2 × 1/√T = 0.5, so √T = 4 and T = 16.
- 252 days | One year gives a standard error of about 1, twice the size of the number you're trying to confirm.
@end

## Losses in the tail

Two more measures look only at bad days. **Value at risk** (VaR) is a loss that you exceed on only a small share of days. **Expected shortfall** is the average loss on those worst days.

Take 20 daily returns in percent, and call the worst 2 of them (10%) the tail. There are several conventions for where exactly to cut. We set aside the `k` worst days, and VaR is the worst loss among the days that remain.

@walk py Two funds with the same VaR
== code
calm = [-4, -3.5, -3] + [1] * 17
wild = [-30, -12, -3] + [1] * 17
for returns in (calm, wild):
    worst = sorted(returns)
    var = -worst[2]
    shortfall = -sum(worst[:2]) / 2
    print(var, shortfall)
== step 1 2
Two made-up funds, 20 days each, with returns in percent. Each gains 1 on 17 days.
== step 4
| fund = calm
Sorting puts the worst days first: −4, −3.5, −3, and then the gains.
== step 5
| var = 3
With the 2 worst days set aside, the worst that's left is −3. A VaR is written as a positive loss.
== step 6
| shortfall = 3.75
The two days that were set aside lost 4 and 3.5, so their average is 3.75.
== step 7
| out: 3 3.75
On to the second fund.
== step 5
| fund = wild
| var = 3
| ask: What's the shortfall of the wild fund? :: 21 | 3 | 30
Its third worst day is also −3, so VaR can't tell the funds apart.
== step 6 7
| shortfall = 21.0
| out: 3 21.0
The two days VaR ignored lost 30 and 12.
@end

So VaR is **not** the most you can lose. It says nothing about how bad the days beyond it are.

@code py VaR and expected shortfall
Write `tail(returns, k)`. Return two positive numbers for a losing tail: the VaR (the worst loss after setting aside the `k` worst days) and the expected shortfall (the average loss of those `k` days). Don't change the caller's list.
== starter
def tail(returns, k):
    return 0.0, 0.0
== solution
def tail(returns, k):
    worst = sorted(returns)
    return -worst[k], -sum(worst[:k]) / k
== tests
days = [1, -30, 1, -12, -3, 1, 1]
check("VaR and shortfall", tail(days, 2), (3, 21.0))
check("one day in the tail", tail(days, 1), (12, 30.0))
check("the list is unchanged", days, [1, -30, 1, -12, -3, 1, 1])
check("another set", tail([-0.02, 0.01, -0.05, 0.0, -0.01], 2), (0.01, 0.035))
== wrong
def tail(returns, k):
    worst = sorted(returns)
    return -worst[k - 1], -sum(worst[:k]) / k
== hint
`sorted(returns)` gives a new list with the most negative value first.
== hint
The tail is `worst[:k]`. The first day after it is `worst[k]`.
== why
Using `worst[k - 1]` takes a day from inside the tail. Real libraries differ on this cut and on interpolating between days, so say which rule you used when you quote a VaR.
@end

## What the numbers miss

Real returns have **fat tails**: extreme days come far more often than a normal curve predicts. Many strategies also have negative **skew**, meaning the rare big moves are mostly losses. And an asset can lose **liquidity**: when you want to sell, few buyers are there, and the price you get is worse than the last one you saw.

Borrowing to hold more than your own money is called `leverage`. At 3 times, you hold 3 rupees of an asset for each rupee of yours, and every return is multiplied by 3 before it reaches you (ignoring interest).

@predict py An asset goes up 10% and then down 10%. You hold it with 3 times your own money. What's left of 100?
money = 100
for change in (0.1, -0.1):
    money *= 1 + 3 * change
print(round(money, 1))
== options
99.0
97.0
91.0
== output
91.0
== why
The factors are 1.3 and 0.7, and their product is 0.91. Without borrowing it's 1.1 × 0.9 = 0.99. Three times the swing costs about nine times the growth, because the loss goes with the square of the swing.
@end

Borrowing can also force you to sell. Start with 100 of yours and 200 borrowed, holding 300. The asset falls 20%: you hold 240, still owe 200, and only 40 is yours. Suppose the lender demands that your part be at least a quarter of what you hold. 40 supports only 160, so you must sell 80 at the low price. If the asset then gains 25%, back to where it began, your 160 becomes 200, you owe 120, and you have 80 instead of 100.

@why Why growth, spread and falls are measured separately
Money multiplies, so the average return alone overstates what you end up with. Volatility tells you how much a typical period scatters, and the Sharpe ratio sets the return against it, which lets you compare strategies of different sizes. Both treat a surprise gain like a surprise loss and both can look calm right up to a crash. Drawdown and shortfall look at the losses themselves, but they rest on very few observations, so they're noisy too. No single number is enough.
@end

@open A made-up fund has gained 1% in each of the last 60 months or close to it. Its hidden weakness: each month it has a 2% chance of losing 60%. What's its true average monthly return, and how likely was a five-year record with no crash? What would its measured Sharpe ratio have told you?
== model
The true average per month is 0.98 × 1% + 0.02 × (−60%) = 0.98 − 1.2 = −0.22%. It loses money on average. The chance of no crash in 60 independent months is 0.98 to the power 60, about 0.30, so nearly one such fund in three shows a spotless five years. Its measured Sharpe ratio would be enormous, because the returns barely scatter. The ratio only knows the history it was given, and the loss that matters isn't in it. I'd ask what the fund is paid for, because a steady small gain with a rare large loss is how selling insurance looks.
== rubric
- Gets an average of about −0.22% a month, below zero
- Gets roughly a 30% chance of a clean five-year record
- Says the measured Sharpe ratio would look excellent because the crash isn't in the data
- Concludes that low volatility doesn't mean low risk
@end

@ask
? Why the sample standard deviation and not the other one?
The mean was worked out from the same data, so dividing by n − 1 corrects the spread, as in the variance lesson. With hundreds of days the difference is tiny.
? Is a drawdown the same as a loss?
It's a loss measured from the highest point reached, even if you're still ahead of where you started. It's also what a person holding the thing has to sit through.
? Can a strategy with a higher Sharpe ratio end with less money?
Yes. A tiny steady return has a high ratio and grows slowly. The ratio measures return per unit of swing, and how large to make the position is a separate choice, which the Kelly lesson takes up.
@end

@card Why is the geometric mean below the arithmetic mean? :: Returns multiply, so swings cost growth. For small moves, growth is about the mean minus half the variance.
@card What is value at risk silent about? :: How bad the days beyond it are. Expected shortfall averages those days.
@card How precise is a yearly Sharpe ratio near 1 from T years of daily data? :: Its standard error is about 1/√T, so one year says very little.
