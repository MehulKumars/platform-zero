---
title: Options without fear
goal: Price an option by replication and by simulation, and explain why the two agree.
min: 14
needs: quant/expectation, quant/risk
---
A **call option** is the right, not the duty, to buy something later at a price fixed today, the **strike**. If the share stands at 120 and your strike is 100, the right is worth 20. If it stands at 80, you let it lapse: worth 0.

@quiz What's the most you can lose if you **buy** an option? And if you **sell** one?
+ Buying: the price you paid. Selling a call: no limit | Right. That's why sellers hedge themselves, and that hedge is the key to the price.
- Both the same | One has a right, the other a duty.
- Buying: no limit | You can simply let the right lapse.

@end

A tiny world: the share costs 100. Tomorrow it's either 120 or 90. Interest is zero. What's a call with strike 105 worth? It pays 15 or 0.

@quiz The share is very likely to rise, 90%. Does that make the option worth more?
- Yes: 0.9 × 15 = 13.50 | Then I'd sell it to you and earn money without any risk. Read on.
+ No: the probability doesn't matter at all | Right, however strange it sounds. **Half a share** and a loan of 45 give exactly 15 or 0. That costs 50 − 45 = 5 today. The same result must have the same price: 5.

@end

@code py Copy the option
Work out, for one step: `delta` (how many shares you need) and `price` (what the copy costs today), for a call with strike `k`. The share is at `s` and goes to `up` or `down`. No interest.
== starter
def replicate(s, up, down, k):
    return 0.0, 0.0
== solution
def replicate(s, up, down, k):
    high, low = max(up - k, 0), max(down - k, 0)
    delta = (high - low) / (up - down)
    loan = delta * down - low
    return delta, delta * s - loan
== tests
check("the example", replicate(100, 120, 90, 105), (0.5, 5.0))
check("certain to pay out", replicate(100, 120, 90, 80), (1.0, 20.0))
check("certain to be worthless", replicate(100, 120, 90, 130), (0.0, 0.0))
d, p = replicate(50, 60, 45, 50)
check("the copy matches both ways", (round(p + d * 10, 9), round(p - d * 5, 9)), (10.0, 0.0))
== hint
In the good case the copy must be worth `high`, and in the bad case `low`. How many shares make up the difference?
== hint
`delta = (high - low) / (up - down)`. Then the loan makes the bad case come out right.
== why
There's a neat reading: 5 = 1/3 × 15. One third is the probability at which the *share itself* would be fairly priced. These are called **risk-neutral** probabilities. They're a calculating trick, and not a forecast.
@end

Many small steps like this give the **Black–Scholes** formula. Or you simulate it.

@code py Price it two ways
`bs_call(s, k, t, vol)` with zero interest: `s·N(d1) − k·N(d2)`, where `d1 = (ln(s/k) + vol²·t/2) / (vol·√t)` and `d2 = d1 − vol·√t`. And `mc_call(..., n, rng)`: simulate final prices `s·exp(−vol²·t/2 + vol·√t·z)` with `z = rng.gauss(0, 1)`, and average the payouts.
== starter
import math

def N(x):
    return 0.5 * (1 + math.erf(x / math.sqrt(2)))

def bs_call(s, k, t, vol):
    return 0.0

def mc_call(s, k, t, vol, n, rng):
    return 0.0
== solution
import math

def N(x):
    return 0.5 * (1 + math.erf(x / math.sqrt(2)))

def bs_call(s, k, t, vol):
    root = vol * math.sqrt(t)
    d1 = (math.log(s / k) + vol * vol * t / 2) / root
    return s * N(d1) - k * N(d1 - root)

def mc_call(s, k, t, vol, n, rng):
    root = vol * math.sqrt(t)
    total = 0.0
    for _ in range(n):
        end = s * math.exp(-root * root / 2 + root * rng.gauss(0, 1))
        total += max(end - k, 0)
    return total / n
== tests
import random
check("a known value", round(bs_call(100, 100, 1, 0.2), 4), 7.9656)
check("a rule of thumb: 0.4 × s × vol × √t", abs(bs_call(100, 100, 0.25, 0.2) - 0.4 * 100 * 0.2 * 0.5) < 0.05, True)
check("the simulation agrees", abs(mc_call(100, 110, 1, 0.3, 40000, random.Random(1)) - bs_call(100, 110, 1, 0.3)) < 0.3, True)
check("more volatility, more value", bs_call(100, 100, 1, 0.4) > bs_call(100, 100, 1, 0.2), True)
== hint
Work out `vol * sqrt(t)` first. It appears everywhere.
== hint
In the simulation: one random number per path, straight to the end. No daily steps are needed.
== why
Without the `−vol²·t/2`, the share would rise on average in your simulation, and every option would come out too dear. A sign that something's off: the average final price must be `s`.
@end

@ask
? Why do people still use Black–Scholes when its assumptions are wrong?
As a language. People quote the volatility that makes the formula match the market price: **implied volatility**. Its differences across strikes show how the market sees extremes.
? What are the Greeks?
Sensitivities. Delta: what happens if the share moves by 1? Gamma: how does delta change? Vega: if the volatility changes? Theta: if a day passes?
@end

@card Why doesn't the probability of rising affect an option's price? :: You can copy its payout with shares and a loan. The copy's cost is the price, whatever the probabilities are.
@card The rule of thumb for an at-the-money call? :: About 0.4 × price × volatility × √time.
