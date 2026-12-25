---
title: How much to bet
goal: Work out the bet size that grows wealth fastest, and explain why to bet less than that.
min: 25
needs: quant/risk
---
A made-up coin comes up heads 60% of the time. A win pays you what you staked, and a loss takes the stake. You start with ₹100 and may bet as often as you like.

@quiz How much of your money would you put on each flip?
- Everything, since each bet is in your favour | One tails ends the game. The chance of 10 heads in a row is 0.6%, so you'd almost surely be at zero.
+ Some fixed share, well below half | Right. You'll see that about 20% grows fastest here.
- A fixed ₹1 | You'd be safe, but the bet stays tiny even after your money has multiplied.
@end

@sim kelly
Try different fractions. The lines are 40 players with the same edge.
== why
Growth gets better up to about 20% and worse beyond it. Far above that, most players lose money although every single bet favours them.
@end

## Money multiplies

If you bet a fraction `f` of your money, a win multiplies it by 1 + f and a loss by 1 − f. With f = 0.5, a win and then a loss give 100 × 1.5 × 0.5 = ₹75. You've won as often as you lost and you're down a quarter.

Averages of *amounts* hide this. Betting everything for 10 flips has an average outcome of 100 × 1.2¹⁰, about ₹619, because one player in 165 ends with ₹102,400 and the rest end with nothing.

A **logarithm** turns multiplying into adding. The natural logarithm, `ln`, of a number is the power you'd raise e (about 2.718) to in order to get it. Its useful property is ln(a × b) = ln a + ln b. So ln 1.5 = 0.405 and ln 0.5 = −0.693, and their sum, −0.288, is ln 0.75: the loss you saw above.

Over many bets, the logs add up, and their average per bet settles down (the law of large numbers). That average is the **growth rate**. A positive one means your money grows in the long run, and a negative one means it shrinks towards zero.

@rule Growth rate and the Kelly fraction
A bet wins with probability `p`. A win pays `b` times the stake and a loss takes the stake. You bet the fraction `f` of your current money.

```math
g(f) = p \ln(1 + fb) + (1 - p)\ln(1 - f)
```

The fraction with the highest growth is

```math
f^* = p - \frac{1 - p}{b}
```

1. If \( f^* \) is positive, that's the **Kelly fraction**.
2. If it's zero or negative, the bet has no edge for you. Bet nothing.
@end

@walk py Trying four fractions on the 60% coin
== code
import math
for f in (0.1, 0.2, 0.4, 0.5):
    g = 0.6 * math.log(1 + f) + 0.4 * math.log(1 - f)
    print(f, round(g, 4))
== step 3 4
| f = 0.1
| out: 0.1 0.015
A win adds ln 1.1 to the log of your money and a loss adds ln 0.9. Weighted 60 to 40, that's +0.015 per bet.
== step 3 4
| f = 0.2
| out: 0.2 0.0201
0.6 × 0.1823 + 0.4 × (−0.2231) = 0.0201. This is f* = 0.6 − 0.4 / 1.
== step 3 4
| f = 0.4
| ask: Twice the Kelly fraction. What's the growth? :: A bit below zero | Twice as high as at 0.2 | Still 0.0201
| out: 0.4 -0.0024
The wins are bigger, but the losses cut deeper than the wins repair.
== step 3 4
| f = 0.5
| out: 0.5 -0.034
The player here shrinks by about 3.3% per bet on the typical path.
@end

## Where the formula comes from

At the top of the curve g(f), the slope is zero. The one calculus fact needed: the slope of ln(1 + cf) is c / (1 + cf). So the slope of g is

```math
\frac{pb}{1 + fb} - \frac{1-p}{1 - f} = 0
```

Multiply out: pb(1 − f) = (1 − p)(1 + fb). The left side is pb − pbf and the right is 1 − p + fb − pfb. The pbf terms cancel, which leaves fb = pb − (1 − p). Divide by b and you have f*.

@code py Kelly, and what it's worth
Write `kelly(p, b)`, never below 0, and `growth(f, p, b)`. If you bet everything and could lose, growth is `float("-inf")`, minus infinity.
== starter
import math

def kelly(p, b):
    return 0.0

def growth(f, p, b):
    return 0.0
== solution
import math

def kelly(p, b):
    return max(0.0, p - (1 - p) / b)

def growth(f, p, b):
    if f >= 1 and p < 1:
        return float("-inf")
    lose = (1 - p) * math.log(1 - f) if p < 1 else 0.0
    return p * math.log(1 + f * b) + lose
== tests
check("60% at even odds", round(kelly(0.6, 1), 6), 0.2)
check("no edge, no bet", kelly(0.5, 1), 0.0)
check("a bad bet", kelly(0.3, 1), 0.0)
check("a long shot", round(kelly(0.2, 9), 4), 0.1111)
best = max(range(100), key=lambda k: growth(k / 100, 0.6, 1)) / 100
check("growth really is highest at Kelly", best, 0.2)
check("betting everything", growth(1.0, 0.6, 1), float("-inf"))
== hint
`max(0.0, ...)` handles a bet with no edge.
== hint
`math.log(0)` is an error in Python, so test `f >= 1` before you take the log.
== why
The growth rate describes the typical path. The average amount is pulled up by a few lucky paths that you're unlikely to be on.
@end

@quiz A made-up bet wins 30% of the time and pays 2 times the stake. What does Kelly say?
- Bet 30%, the chance of winning | The odds matter too. Put both into the formula.
+ Bet nothing | f* = 0.3 − 0.7 / 2 = −0.05. A win doesn't pay enough for how rarely it comes.
- Bet 5% | The sign is negative. A negative fraction means the edge is on the other side.
@end

## The edge is a guess

The formula needs the true `p`. For a real decision you only have an estimate, and estimates from short records are often too hopeful.

@code py The price of a wrong edge
You size the bet with the probability you `believe`, but the coin has the probability `true`. Write `real_growth(believe, true, share)`: bet `share` times the Kelly fraction for `believe` (even odds), and return the growth rate under `true`.
== starter
import math

def real_growth(believe, true, share):
    return 0.0
== solution
import math

def real_growth(believe, true, share):
    f = share * max(0.0, 2 * believe - 1)
    return true * math.log(1 + f) + (1 - true) * math.log(1 - f)
== tests
check("right belief, full Kelly", round(real_growth(0.6, 0.6, 1), 4), 0.0201)
check("right belief, half Kelly", round(real_growth(0.6, 0.6, 0.5), 4), 0.015)
check("too hopeful, full Kelly loses", real_growth(0.6, 0.55, 1) < 0, True)
check("too hopeful, half Kelly still grows", round(real_growth(0.6, 0.55, 0.5), 4), 0.005)
check("the coin is fair after all", real_growth(0.6, 0.5, 1) < real_growth(0.6, 0.5, 0.5) < 0, True)
== wrong
import math

def real_growth(believe, true, share):
    f = share * max(0.0, 2 * true - 1)
    return true * math.log(1 + f) + (1 - true) * math.log(1 - f)
== hint
The bet size comes from `believe`. The two weights in the growth formula come from `true`.
== why
With a true 55%, the best bet is 10%. Believing 60% makes you bet 20%, twice too much, and that wipes out all the growth.
@end

@why Why many people bet half
Half the Kelly fraction keeps about three quarters of the growth: 0.0150 against 0.0201 on our coin. In exchange, the swings are much smaller and an overestimated edge does less harm. The cost of erring is lopsided. Betting a bit too little loses a bit of growth, while betting twice Kelly leaves roughly no growth at all. (That "twice" is exact only as the edge gets very small. On our coin, growth is already slightly negative at 0.4.)
@end

## Kelly is not the safe option

Full Kelly swings hard. Falling to half your starting money at some point is an ordinary event, not a freak one. The rule also assumes that you can bet any fraction, however small, and that you can repeat the bet many times. With a minimum stake, you can be pushed into overbetting or knocked out.

In a 2016 experiment by Haghani and Dewey, 61 people played a 60% coin with real money. 28% of them went bust, on a game that was in their favour.

@predict py How often does a full-Kelly player fall to half?
import random
rng = random.Random(5)
hit = 0
for _ in range(2000):
    money = 1.0
    for _ in range(500):
        money *= 1.2 if rng.random() < 0.6 else 0.8
        if money <= 0.5:
            hit += 1
            break
print(hit > 2000 * 0.3)
== options
True
False
== output
True
== why
Well over 30% of players see their money halved at some point in 500 bets, with the odds known exactly and in their favour.
@end

@open A made-up friend says: "My method wins 60% of the time, I tested it on 20 trades. Kelly says 20%, and Kelly is mathematically optimal." What's wrong with this, and what would you suggest?
== model
20 trades can't pin down a win rate: 12 wins out of 20 is quite possible with a fair coin. So p is unknown and may give no edge at all. "Optimal" means fastest long-run growth when p is exactly right and the bet repeats, and it still allows deep falls. I'd first collect far more evidence, treat the edge as possibly zero, and if there's evidence for one, size well below Kelly with money whose loss I could accept.
== rubric
- Says 20 trades are far too few to know the win rate
- Says Kelly is only optimal for known probabilities
- Mentions large swings even when the numbers are right
- Suggests a smaller fraction, or none
@end

@deep Returns that aren't two outcomes
For many small price moves, the same reasoning gives f* ≈ μ / σ², where μ (mu) is the average return above the safe rate and σ² is the variance of returns. With μ = 0.05 and σ = 0.2 a year, that's 0.05 / 0.04 = 1.25, which means borrowing. It's an approximation that ignores sudden jumps, and both inputs are very hard to estimate.
@end

@ask
? Why not maximise the average amount of money?
That rule says to bet everything on any favourable bet, and then almost every path ends at zero.
? Is this advice to bet?
No. It's the mathematics of sizing a risk. Most real games and bets have no edge for you, and then the formula says zero.
@end

@card The Kelly fraction for a bet that pays b with probability p? :: p − (1 − p) / b, and nothing if that's not positive.
@card Why bet less than full Kelly? :: The edge is only an estimate, and betting too much costs far more than betting too little.
