---
title: Returns and risk
goal: Compare strategies fairly, using volatility, the Sharpe ratio and drawdown.
min: 13
needs: quant/expectation
---
@predict py
money = 100
for change in (+0.5, -0.5):
    money *= 1 + change
print(money)
== options
100.0
75.0
50.0
== output
75.0
== why
+50% and −50% average out to 0%, and you've lost a quarter. Returns **multiply**. After −50% you need +100% to get back. Big swings eat up growth, even at the same average.
@end

**Volatility** is the standard deviation of returns: how widely they scatter around their average. Risk and return grow differently over time: the average with t, the scatter only with **√t**. So a year of 252 trading days has about 16 times the volatility of a single day.

@code py Three numbers for a strategy
From a list of daily returns, work out (1) the total return, compounded; (2) the yearly **Sharpe ratio**: average / standard deviation × √252, using the sample standard deviation (divide by n − 1), and 0 if there's no scatter; and (3) the **maximum drawdown**: the largest loss from a previous high, as a positive share.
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
Keep two numbers as you go: your wealth, and the highest it has ever been.
== hint
Drawdown today = 1 − wealth / highest so far. Keep the largest.
== why
Sharpe measures return per unit of scatter. As a rough guide, 1 is decent for a year, and above 2 over a long time is rare. Someone who shows you 5 has probably made a mistake. You'll see which ones at "Backtests that lie".
@end

@quiz Strategy A returns 20% a year with 40% volatility, and B 8% with 8%. Which is better?
- A, 20% is more | You'd have to stand seeing half of it gone in some years.
+ B per unit of risk: 1.0 against 0.5 | Right. With borrowed money, B at two and a half times the size would give about the same 20% with half of A's swings, before costs.
- You can't compare them | You can. That's what the Sharpe ratio is for.

@end

@quiz Two strategies, each with 10% volatility. You put half into each, and they're completely independent. What's the volatility together?
- 10% | Only if they always move together.
+ About 7% | Right: 10% / √2. Diversification is the only thing you get for free. But in a crisis, much that seemed independent suddenly moves together.
- 5% | Only if they moved exactly against each other half of the time.

@end

@ask
? What does the Sharpe ratio hide?
Rare disasters. A strategy that earns a little every day and loses everything once in ten years looks wonderful, until that day.
? What is correlation?
How strongly two things move together, from −1 to 1. It says nothing about the cause, and it changes over time.
? What are beta and alpha?
Beta: how much you move with the market. Alpha: what's left after that. Anyone can buy beta cheaply. Quants are paid for alpha.
@end

@card Why does volatility grow with √t? :: Independent ups and downs partly cancel out. The variance adds up, and its root is the volatility.
@card After a loss of 50%, what gain gets you back? :: 100%.
