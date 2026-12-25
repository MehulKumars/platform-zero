---
title: Backtests that lie
goal: Run a backtest that wouldn't fool you.
min: 28
needs: quant/risk, quant/bayes
checkpoint: yes
---
A **backtest** asks what a trading rule would have earned on past prices. It's quick to run, and very good at telling you what you hoped to hear.

@quiz A made-up rule: "Buy at today's opening price if today's closing price is above its 50-day average." The backtest looks wonderful. Why?
- The average is a strong signal | It might be weak or strong, but something worse is going on.
+ At the opening, today's closing price doesn't exist yet | Right. This is **look-ahead bias**: using something before it was known.
- It tested too many days | More days make a result more trustworthy, not less.
@end

@rule An honest backtest
1. A decision at time t uses only what was known **before** the trade at time t.
2. The list of companies is the list as it was then, including those that later failed.
3. Data is what was published then, before later corrections.
4. Prices are adjusted for share splits and dividends, so a split doesn't look like a crash.
5. Every trade pays costs.
6. Every variant you tried is counted.
7. The final test uses data that played no part in any choice, and it's used **once**.
@end

@code py Find the look-ahead
The strategy holds a share for a day when the price is above the average of the last `n` prices. It earns the return from day t − 1 to t, but its signal already contains day t's price. Fix it so the signal only uses prices up to t − 1.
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
check("a jump can't be caught beforehand", backtest([1, 1, 1, 2, 4], 2), 2.0)
== hint
Move the signal back one day: the window ends at t − 1, and you compare `prices[t - 1]`.
== why
The faulty version turned random noise into money. That gives you a test for any backtest code: feed it random prices. If it earns there, the code is wrong.
@end

## Costs come first, not last

Each time you change your position you pay. There are fees and taxes, the **spread** (the gap between buying and selling prices), **slippage** (getting a worse price than you expected) and, if you sell borrowed shares, a fee for borrowing them. A large order also moves the price against you, so a rule that works with ₹1 lakh may fail with ₹100 crore. That limit is called its **capacity**.

**Turnover** is how much you trade. Going from nothing to fully invested is a turnover of 1. At a cost of 0.1% per unit, 200 such changes a year take about 20% of your money.

@code py Charge for every trade
`positions[t]` is 1 (holding) or 0 (not) during day t, and `returns[t]` is that day's return. Before day 0 you hold nothing. Each day, multiply wealth by `1 + position * return - cost * change`, where `change` is the size of the move from yesterday's position. Return the final wealth.
== starter
def net_wealth(positions, returns, cost):
    wealth = 1.0
    for pos, r in zip(positions, returns):
        wealth *= 1 + pos * r
    return wealth
== solution
def net_wealth(positions, returns, cost):
    wealth, held = 1.0, 0
    for pos, r in zip(positions, returns):
        wealth *= 1 + pos * r - cost * abs(pos - held)
        held = pos
    return wealth
== tests
check("no trading, no cost", net_wealth([0, 0], [0.1, 0.1], 0.01), 1.0)
check("buy once", round(net_wealth([1, 1], [0.1, 0.0], 0.01), 6), 1.09)
check("selling costs too", round(net_wealth([1, 0], [0.0, 0.5], 0.01), 6), 0.9801)
check("flipping daily bleeds", net_wealth([1, 0] * 100, [0.0] * 200, 0.001) < 0.82, True)
== wrong
def net_wealth(positions, returns, cost):
    wealth = 1.0
    for pos, r in zip(positions, returns):
        wealth *= 1 + pos * r - cost * pos
    return wealth
== hint
Remember yesterday's position in a variable that starts at 0.
== why
You pay when the position changes, in either direction, not for every day you hold.
@end

## One strategy, one fault at a time

Here the prices are pure noise, so no rule can have any real skill. We try 20 lengths for the average and keep the best. The program prints its yearly **Sharpe ratio** (average daily return divided by its spread, times √252).

@walk py What each fault was worth
== code
import random, statistics
def sharpe(r, n, peek, cost):
    daily, held = [], 0
    for t in range(n, len(r)):
        end = t + 1 if peek else t
        pos = 1 if sum(r[end - n:end]) > 0 else 0
        daily.append(pos * r[t] - cost * abs(pos - held))
        held = pos
    return statistics.mean(daily) / statistics.stdev(daily) * 252 ** 0.5
rng = random.Random(1)
old = [rng.gauss(0, 0.01) for _ in range(750)]
new = [rng.gauss(0, 0.01) for _ in range(750)]
lengths = range(2, 22)
print(round(max(sharpe(old, n, True, 0) for n in lengths), 1))
print(round(max(sharpe(old, n, False, 0) for n in lengths), 1))
best = max(lengths, key=lambda n: sharpe(old, n, False, 0.001))
print(round(sharpe(old, best, False, 0.001), 1))
print(round(sharpe(new, best, False, 0.001), 1))
== step 14
| out: 7.5
All faults at once: the rule sees today's return before deciding (look-ahead), pays nothing, and is the best of 20. A Sharpe ratio of 7.5 from noise.
== step 15
| out: 0.9
Look-ahead removed. What's left is luck and free trading.
== step 16 17
| out: 0.7
Costs of 0.1% per change, and the best length is picked again with costs included.
== step 18
| ask: The chosen rule now meets fresh data. What do you expect? :: Something near zero or below | The same 0.7 or better | 7.5 again
| out: -0.5
On data that played no part in choosing, there's nothing. That's the truth about noise.
@end

## Searching is a fault too

Try enough worthless rules and one will look excellent. Choosing the best of many and reporting only that one is called **data snooping**.

@code py A thousand tries
Test `k` worthless strategies, each with daily returns from `rng.gauss(0, 0.01)` over `days` days. Return the best yearly Sharpe ratio (mean / sample standard deviation × √252).
== starter
import math, random

def best_of(k, days, rng):
    return 0.0
== solution
import math, random, statistics

def best_of(k, days, rng):
    best = float("-inf")
    for _ in range(k):
        r = [rng.gauss(0, 0.01) for _ in range(days)]
        best = max(best, statistics.mean(r) / statistics.stdev(r) * math.sqrt(252))
    return best
== tests
import random
one = sum(best_of(1, 252, random.Random(s)) for s in range(60)) / 60
many = best_of(300, 252, random.Random(1))
check("a single one is worth nothing on average", abs(one) < 0.5, True)
check("the best of 300 looks brilliant", many > 2, True)
check("more tries look better", best_of(300, 252, random.Random(5)) > best_of(3, 252, random.Random(5)), True)
== hint
For each of the `k` strategies, draw `days` returns, work out the ratio and keep the largest.
== why
The more you try, the higher the bar a result must clear. The **deflated Sharpe ratio** (Bailey and López de Prado) makes that adjustment, using the number of trials and how far returns are from a normal curve.
@end

## Keeping a test untouched

Split by time. Choose on the oldest part (**training**), compare candidates on the next (**validation**), and keep the newest for one final **test**. If you change the rule after seeing that result and test again, the test data has become training data.

**Walk-forward** testing repeats this in steps: choose on a window, test on the block right after it, then slide both forward.

@code py Walk-forward windows
Write `splits(n, train, test)` for `n` days, numbered from 0. Return a list of `((a, b), (b, c))`: train on days a up to b, test on b up to c (the end not included). Start at 0, move forward by `test` each time, and include only complete test blocks.
== starter
def splits(n, train, test):
    return []
== solution
def splits(n, train, test):
    out = []
    a = 0
    while a + train + test <= n:
        out.append(((a, a + train), (a + train, a + train + test)))
        a += test
    return out
== tests
check("two steps", splits(10, 6, 2), [((0, 6), (6, 8)), ((2, 8), (8, 10))])
check("leftover days are dropped", splits(11, 6, 2), [((0, 6), (6, 8)), ((2, 8), (8, 10))])
check("too short", splits(5, 4, 2), [])
== hint
Loop while `a + train + test` still fits in `n`.
== why
Every test block lies after its training window, and no test day is counted twice.
@end

@quiz You test a rule on the companies that are in an index **today**, over 20 years. What's wrong?
- Twenty years is too short | Length isn't the main problem here.
+ Companies that failed or were dropped are missing | Right. This is **survivorship bias**: you're testing only on winners.
- Nothing, the data is real | It's real, and it was selected using knowledge of the future.
@end

@open A made-up friend shows you a backtest: 45% a year, Sharpe 3.8, a very smooth curve, 30 trades, "optimised over five years". What do you ask, and what happens before any money is used?
== model
Was any data untouched by the optimising? How many variants were tried? Are all costs in? When is each signal known, and at what price is the trade made? Does the list of shares include failed ones? 30 trades are very few, and a smooth curve makes me more suspicious, since real edges are bumpy. Then paper trading (following the rule live without money), with a stop rule written down in advance, such as a fall twice as deep as any in the test.
== rubric
- Asks about data not used for optimising, and the number of variants
- Asks about costs and about when signals are known
- Treats 30 trades or a smooth curve as a warning
- Sets a stop rule in advance and paper trades
@end

@why Why history is so easy to fool
You have one past, and you can search it as often as you like. Each search is another chance for noise to agree with you. Science deals with this by writing the question down before looking, and a backtest has to borrow that habit. Even a clean one only says what happened, and markets change.
@end

@ask
? Why not split the days at random?
Neighbouring days are related, and random splits let the rule learn from the future of the days it's tested on.
? Can a good backtest prove a strategy works?
No. It can rule bad ideas out. Surviving it is a reason to keep watching, not proof.
@end

@card What is look-ahead bias? :: The backtest uses information that wasn't available at the time of the trade.
@card How do you test the backtest code itself? :: Run it on random data. If it earns there, there's a mistake.
@card Why count every variant you tried? :: The best of many worthless rules looks good by luck alone.
