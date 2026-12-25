---
title: Options without fear
goal: Price a small option by copying it, and explain what goes into the Black-Scholes formula.
min: 30
needs: quant/expectation, quant/distributions
---
A **call option** is the right, without the duty, to **buy** something at a fixed price, the **strike**, on or until a date, the **expiry**. A **put option** is the right to **sell** at the strike. The buyer pays for this right up front, and that payment is the **premium**.

@rule Value at expiry
S is the share's price at expiry and K is the strike.

| option | payoff to the holder |
|---|---|
| call | the larger of S − K and 0 |
| put | the larger of K − S and 0 |

**Profit** is the payoff minus the premium paid. The seller's profit is the exact opposite of the buyer's. A **European** option can be used only at expiry, and an **American** one on any day up to it.
@end

@quiz You pay 8 for a call with strike 100. At expiry the share is at 105. What happened?
- You made 5 | That's the payoff. You paid 8 to get it.
+ You lost 3 | Right: payoff 5 minus premium 8. Using the option is still better than letting it lapse.
- You lost 8 | Only if you let it lapse, which would throw away 5.
@end

The buyer can lose only the premium. The seller of a call keeps that premium and must pay S − K, which has no upper limit. Selling options collects small amounts often and can lose a great deal at once.

@predict py A call with strike 100, bought for 8. What does the buyer end up with?
def profit(share, strike=100, premium=8):
    payoff = max(share - strike, 0)
    return payoff - premium

print(profit(90), profit(108), profit(130))
== options
-18 0 22
-8 0 22
-8 8 30
0 0 22
== output
-8 0 22
== why
At 90 the option isn't used, so the payoff is 0 and only the premium is lost, never more. At 108 the payoff of 8 just pays the premium back: that's the **break-even** price, strike plus premium. Above it, every extra 1 on the share is an extra 1 for the buyer.
== step 2
| share = 90
| payoff = 0
`90 - 100` is -10, and `max` with 0 turns that into 0. Nobody makes you use an option that loses money.
== step 3
| profit = -8
The premium was paid on the first day and doesn't come back.
== step 2
| share = 108
| payoff = 8
8 above the strike.
== step 3
| profit = 0
8 in, 8 out.
== step 2
| share = 130
| payoff = 30
30 above the strike.
== step 3
| profit = 22
| out: -8 0 22
30 less the premium of 8.
@end

## Copy it

A tiny world: a share costs 100 today. Tomorrow it's 120 or 90, and interest is zero. What is a call with strike 105 worth today? It will pay 15 or 0.

@quiz The share has a 90% chance of rising. So is the call worth 0.9 × 15 = 13.50?
- Yes, that's the expected payoff | It's the expected payoff. The next section shows why it isn't the price.
+ No, something else fixes the price | Right. You can build the same payoff from shares and a loan.
@end

@walk text Building the call from shares
== step
| up: share = 120, call = 15
| down: share = 90, call = 0
The call's value moves by 15 while the share moves by 30.
== step
| delta = 0.5
To move by 15, hold (15 − 0) / (120 − 90) = half a share. This number is called **delta**.
== step
| loan = 45
| ask: Half a share is worth 60 or 45. What makes it worth 15 or 0? :: Owing 45 | Owning 45 more | A second half share
Borrow 45. Then up gives 60 − 45 = 15, and down gives 45 − 45 = 0. It's an exact copy.
== step
| cost today = 5
Half a share costs 50, of which 45 is borrowed. You put in 5.
@end

The copy and the call pay the same in every case, so they must cost the same. If the call sold for 13.50, you'd sell it, spend 5 on the copy, and keep 8.50 with nothing at risk. Such a free gain is **arbitrage**, and people taking it would push the price back to 5. The real probability never entered.

@code py Copy the option
Return `(delta, price)` for a call with strike `k`, on a share at `s` going to `up` or `down`, with no interest.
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
check("certain to pay", replicate(100, 120, 90, 80), (1.0, 20.0))
check("certain to be worthless", replicate(100, 120, 90, 130), (0.0, 0.0))
d, p = replicate(50, 60, 45, 50)
check("the copy matches both ways", (round(p + d * 10, 9), round(p - d * 5, 9)), (10.0, 0.0))
== hint
`delta` is the difference between the two call values divided by the difference between the two prices.
== hint
The loan is what makes the copy worth the right amount in the down case.
== why
No probability is among the inputs, so none can change the answer.
@end

## The shortcut

There's a second route. Find the probability `q` that would make the share's own average tomorrow equal today's price: q × 120 + (1 − q) × 90 = 100 gives q = 1/3. Then 1/3 × 15 = 5.

@rule One step, zero interest
```math
q = \frac{S - \text{down}}{\text{up} - \text{down}}, \qquad \text{value} = q \times V_{\text{up}} + (1 - q) \times V_{\text{down}}
```

V is the option's value in each case. `q` is called the **risk-neutral probability**. It's a calculating device, not a forecast.
@end

With two steps, work backwards: value the last step first, then use those values as the payoffs one step earlier.

@code py A two-step tree
A share starts at `s` and moves up or down by `step`, twice. Return the call's value with strike `k`, no interest.
== starter
def two_step(s, step, k):
    return 0.0
== solution
def two_step(s, step, k):
    end = [max(s + m - k, 0) for m in (2 * step, 0, -2 * step)]
    q = 0.5
    up = q * end[0] + (1 - q) * end[1]
    down = q * end[1] + (1 - q) * end[2]
    return q * up + (1 - q) * down
== tests
check("strike at the start", two_step(100, 10, 100), 5.0)
check("low strike", two_step(100, 10, 80), 20.0)
check("out of reach", two_step(100, 10, 130), 0.0)
check("bigger moves, more value", two_step(100, 20, 100), 10.0)
== hint
There are three end prices: `s + 2*step`, `s` and `s - 2*step`.
== hint
Because the moves up and down are equal, `q` is 0.5 at every point.
== why
Delta differs from point to point (with the strike at `s`, it's 1 after an up move and 0 after a down move), so the copy has to be adjusted as the price moves.
@end

## Calls and puts are tied together

Buy a call and sell a put with the same strike and expiry. At expiry you receive S − K whatever happens. So, with zero interest and no dividends, and for European options:

```math
C - P = S - K
```

C and P are today's call and put prices and S is today's share price. This is **put-call parity**.

@code py Check for parity
Write `parity_gap(c, p, s, k)`: how far the call is too dear compared with the put. Zero means parity holds.
== starter
def parity_gap(c, p, s, k):
    return 0
== solution
def parity_gap(c, p, s, k):
    return (c - p) - (s - k)
== tests
check("holds", parity_gap(5, 10, 100, 105), 0)
check("call too dear", parity_gap(8, 10, 100, 105), 3)
check("call too cheap", parity_gap(2, 6, 100, 100), -4)
== hint
Compare the left side of the equation with the right side.
== why
In the tiny world the call is 5, so the put with strike 105 must be 10. No model of the share was needed for that link.
@end

## Many small steps

With very many tiny steps you arrive at the **Black-Scholes** formula. Its inputs are the share price S, the strike K, the time to expiry T in years, the interest rate r and the **volatility** σ, the yearly spread of the share's returns. It assumes σ stays constant, prices are lognormal (their logarithms follow a normal curve), and you can trade continuously for free. None of that is exactly true.

With r = 0, the call is S × N(d1) − K × N(d2), where N(x) is the chance that a standard normal number is below x, d1 = (ln(S/K) + σ²T/2) / (σ√T) and d2 = d1 − σ√T.

@code py Price it two ways
Write `bs_call(s, k, t, vol)`. Then `mc_call`: draw `n` final prices `s·exp(−vol²·t/2 + vol·√t·z)` with `z = rng.gauss(0, 1)`, and average the payoffs.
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
check("the shortcut 0.4 × s × vol × √t", abs(bs_call(100, 100, 0.25, 0.2) - 4) < 0.05, True)
check("the simulation agrees", abs(mc_call(100, 110, 1, 0.3, 40000, random.Random(1)) - bs_call(100, 110, 1, 0.3)) < 0.3, True)
== hint
Work out `vol * math.sqrt(t)` first, since it appears everywhere.
== hint
Each simulated path needs one random number. No daily steps.
== why
The `−vol²·t/2` keeps the simulated share's average at `s`, the risk-neutral condition from the tiny world.
@end

For a strike equal to today's price and a short time, the value is about 0.4 × S × σ × √T. With S = 100, σ = 0.2 and T = 1 that's 8, against 7.97.

@quiz The volatility of a share doubles. What happens to a call and a put on it?
- The call rises and the put falls | That describes a change in the share's price. Volatility has no direction.
+ Both become more valuable | Right. The holder gains from large moves one way, and loses no more than before the other way.
- Neither changes, since probabilities don't matter | The chance of *rising* drops out. The **size** of the moves doesn't.
@end

@why Why prices are quoted as volatility
Everything in the formula can be looked up except σ. So people run it backwards: which σ gives the market's price? That's the **implied volatility**. If the model were right, every strike would give the same number. They usually don't, and the curve across strikes is called the **smile**. It shows that the market doesn't believe the assumptions, for example it may expect sudden large moves.
@end

@deep The Greeks
They say how the option's value responds to one change at a time. **Delta**: the share moves by 1. **Gamma**: how fast delta itself changes. **Vega**: volatility changes. **Theta**: time passes. **Rho**: the interest rate changes.
@end

@ask
? Is N(d2) the chance the option pays?
Only the risk-neutral chance, inside the model. It isn't a forecast of what the share will do.
? Is selling options free money, since most lapse?
No. Many small gains can be wiped out by one large loss. In India, SEBI found that 87.7% of individual traders in equity derivatives lost money in FY26.
@end

@card Why doesn't the chance of rising set an option's price? :: Shares and a loan copy its payoff, so it costs what the copy costs.
@card What is put-call parity with zero interest and no dividends? :: C − P = S − K, for European options.
