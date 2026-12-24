---
title: How much to bet
goal: Size a bet so that you grow quickly without going broke.
min: 11
needs: quant/risk
---
You have an edge: a coin that comes up heads 60% of the time, at even odds. You start with ₹100, and may bet as often as you like. **How much of your money per flip?**

@quiz What does your gut say?
- Everything, the expected value is positive | One tails and it's over. After 10 flips, that's 99.4% certain.
- 1%, to be safe | You won't go broke, but it hardly grows either.
+ About 20% | Right: that's the Kelly fraction. In an experiment with exactly this game, 28% of the participants went broke, although many of them knew about finance.

@end

@sim kelly
Try different fractions. The lines show 40 people with the same edge.
== why
Up to 20%, growth rises, and beyond that it falls. At about 40% it's gone, and above that nearly everyone loses, **although every single bet is a good one**.
@end

For a bet that pays `b` times the stake with probability `p`: **f = p − (1 − p) / b**.

@code py Kelly, and what it's worth
Write `kelly(p, b)`: the best fraction, never below 0. And `growth(f, p, b)`: the average logarithmic growth per bet, `p · ln(1 + f·b) + (1 − p) · ln(1 − f)`. If you bet everything and could lose, it's `-inf`.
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
check("double Kelly grows by almost nothing", abs(growth(0.4, 0.6, 1)) < 0.003, True)
check("betting everything", growth(1.0, 0.6, 1), float("-inf"))
== hint
Use `max(0.0, ...)`: with no edge, bet nothing.
== why
The logarithm is there because money multiplies. What counts is the typical path, not the average, which is pulled up by a few lucky ones.
@end

@quiz In practice, nearly everyone bets only half of Kelly or less. Why?
- Out of cowardice | There's a better reason.
+ They don't know the true edge. If you believe 60% and it's really 55%, full Kelly is already twice too much | Right. Half of Kelly keeps about three quarters of the growth, with half the swings. Betting too much is far worse than betting too little.
- The formula is wrong | It's right, for known probabilities.

@end

@ask
? Does it work for shares too?
The idea does: average excess return divided by variance. But both are hard to estimate, and that's exactly why people use a small part of it.
? Is this investment advice?
No. It's about the mathematics of sizing. With real money, there are fees, taxes, and mistakes in your estimate.
@end

@card The Kelly fraction for even odds? :: 2p − 1. With 60%, that's 20%.
@card Why bet less than full Kelly? :: You only estimate your edge. Betting too much costs far more than betting too little.
