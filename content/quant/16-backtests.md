---
title: Backtests that lie
goal: Find the mistakes that make a worthless strategy look brilliant.
min: 14
needs: quant/risk, quant/bayes
---
A backtest asks: what would my strategy have earned in the past? It's the most useful tool in this business, and the easiest to fool yourself with.

@quiz A strategy: "Buy at the day's opening price if the day's closing price is above its 50-day average." The backtest is fantastic. Why?
- The 50-day average is a strong signal | Then everyone would use it.
+ In the morning it uses the **closing price**, which doesn't exist yet | Right: **look-ahead bias**. The most common mistake of all, and it hides well: in revised figures, for instance, or in averages over the whole period.
- It was lucky | Luck looks less regular.

@end

@code py Find the look-ahead
The strategy holds the share on day t if the price is above the average of the last `n` prices. The code earns the return from day t − 1 to t using a signal that already contains day t's price. Fix it: the signal for the return from t − 1 to t may only use prices **up to t − 1**.
== starter
def backtest(prices, n):
    wealth = 1.0
    for t in range(n, len(prices)):
        average = sum(prices[t - n + 1:t + 1]) / n
        if prices[t] > average:
            wealth *= prices[t] / prices[t - 1]
    return wealth
== solution
def backtest(prices, n):
    wealth = 1.0
    for t in range(n, len(prices)):
        average = sum(prices[t - n:t]) / n
        if prices[t - 1] > average:
            wealth *= prices[t] / prices[t - 1]
    return wealth
== tests
import random
def walk(seed, k=400):
    r = random.Random(seed); p = [100.0]
    for _ in range(k): p.append(p[-1] * (1 + r.gauss(0, 0.02)))
    return p
avg = sum(backtest(walk(s), 5) for s in range(60)) / 60
check("on pure noise it earns about nothing", 0.85 < avg < 1.2, True)
P = [1, 1, 1, 2, 4]
check("a jump can't be caught beforehand", backtest(P, 2), 2.0)
p1 = walk(1); p2 = p1[:-1] + [p1[-1] * 3]
w1, w2 = backtest(p1, 5), backtest(p2, 5)
check("the last price only affects the last return", round(w2 / w1, 6) in (1.0, 3.0), True)
== hint
Move everything back by one day: the window ends at t − 1, and you compare `prices[t - 1]`.
== why
The faulty version turned random noise into a money machine. **That's the test**: run your backtest on random data. If it earns something there, the mistake is in the code.
@end

@code py A thousand tries
You test `k` worthless strategies: each earns pure chance, with daily returns drawn from `rng.gauss(0, 0.01)` over `days` days. Return the best one's yearly Sharpe ratio (average / sample standard deviation × √252).
== starter
import math, random

def best_of(k, days, rng):
    return 0.0
== solution
import math, random

def best_of(k, days, rng):
    best = float("-inf")
    for _ in range(k):
        r = [rng.gauss(0, 0.01) for _ in range(days)]
        mean = sum(r) / days
        sd = math.sqrt(sum((x - mean) ** 2 for x in r) / (days - 1))
        best = max(best, mean / sd * math.sqrt(252))
    return best
== tests
import random
one = sum(best_of(1, 252, random.Random(s)) for s in range(60)) / 60
many = best_of(300, 252, random.Random(1))
check("a single one is worth nothing on average", abs(one) < 0.5, True)
check("the best of 300 looks brilliant", many > 2, True)
check("more tries look better", best_of(300, 252, random.Random(5)) > best_of(3, 252, random.Random(5)), True)
== hint
Two loops: for each strategy, draw the returns, work out Sharpe, and remember the best.
== why
Sharpe above 2, from nothing. If you've tried 300 variants, say so, and test the best one on data it has never seen, **once**.
@end

@quiz You test on all companies that are in the index **today**, over the last 20 years. What's wrong?
- 20 years are too few | It's a decent amount.
+ The ones that went bankrupt aren't on the list | Right: **survivorship bias**. You're testing only the winners. You need the list as it was at the time.
- Nothing | Where are the failures?

@end

@open A friend shows you a backtest: 45% a year, Sharpe 3.8, 400 trades, "optimised over 5 years". Which five questions do you ask, in which order?
== model
"First: did you test it on data you hadn't used for optimising? If not, we don't need to go on. Second: how many variants did you try? Third: are fees, spread and slippage in it? At 400 trades, 0.1% each time makes a big difference. Fourth: at which moment do you know the signal, and at which price do you buy? Fifth: what's in the list of shares, and are bankrupt ones included? And if all of that holds, I'd run it with very little money for three months, and compare it with the backtest every day."
== rubric
- Asks about unseen data
- Asks how many variants were tried
- Asks about costs
- Asks when the signal is known
- Suggests a small live test
@end

@ask
? How do I split the data properly?
By time, never at random: develop on older data, test on newer data. If you touch the test data several times, it's used up.
? How can I tell that a strategy has stopped working?
Decide **beforehand** at which loss, or which deviation from the backtest, you'll stop. Afterwards, you'll always find a reason to carry on.
@end

@card What is look-ahead bias? :: The backtest uses information that wasn't available yet at the time of the trade.
@card How do you test the backtest itself? :: Run it on random data. If it earns something, there's a mistake in the code.
