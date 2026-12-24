---
title: Expected value
goal: Put a fair price on a game, including one where you may choose to stop.
min: 13
needs: quant/simulation
---
**Expected value** (EV) is the average result if you could play for ever: every outcome times its probability, added up. A die: (1 + 2 + … + 6) / 6 = 3.5.

@quiz Someone offers: roll a die, and get as many rupees as it shows. It costs 3 to play. Do you?
+ Yes: worth 3.5 on average, so 0.5 profit per game | Right. How **often** and with how much money is another question, for a later station.
- No, you can lose | Any single game can lose. What counts is the average over many.
- Only if I feel lucky | The die doesn't mind.

@end

Expectations add up, **even when things depend on each other**. That's called linearity, and it cracks many interview questions.

@quiz 100 people throw their hats in a pile, and each takes one at random. How many get their own back, on average?
- 50 | Why half?
- It's close to 0 | For any one person it's unlikely. But there are 100 of them.
+ 1 | Right: each has a 1/100 chance, and 100 × 1/100 = 1. It's 1 for any number of people, too.

@end

@code py The right to roll again
You roll a die, and may take the money or roll again, at most `rolls` rolls in total. With the last one you have to take what comes. What's the game worth if you play it perfectly?
== starter
def value(rolls):
    # one roll is worth 3.5
    return 3.5
== solution
def value(rolls):
    v = 3.5
    for _ in range(rolls - 1):
        v = sum(max(face, v) for face in range(1, 7)) / 6
    return v
== tests
check("one roll", value(1), 3.5)
check("two rolls", value(2), 4.25)
check("three rolls", round(value(3), 4), 4.6667)
check("many rolls approach 6", value(60) > 5.99, True)
== wrong
def value(rolls):
    from itertools import product
    return sum(max(r) for r in product(range(1, 7), repeat=min(rolls, 4))) / 6 ** min(rolls, 4)
== hint
Start at the end. With one roll left, it's worth 3.5. When would you take the money before that?
== hint
Take what you've rolled if it's more than what continuing is worth: `max(face, v)`, averaged over the six faces.
== why
A classic trading interview question, solved **backwards**. The value of the right to stop is exactly what an option is worth. And watch out: the *highest* of two rolls would be worth 4.47, but you have to decide before you've seen the second one.
@end

@quiz A game pays ₹2 if the first heads comes on flip 1, ₹4 on flip 2, ₹8 on flip 3, and so on. The expected value is infinite. What would you pay?
- Everything I have | Half the time you'd get ₹2.
+ A small amount, perhaps ₹20 | Right. The enormous average comes from wins that practically never happen, and nobody could pay them out. EV alone isn't enough: size and risk matter.
- Nothing | You always get at least ₹2.

@end

@ask
? What's the EV of the number of tries until something with probability p happens?
1 / p. So it takes 6 rolls on average until a six. If you want all six faces, it's 6/6 + 6/5 + 6/4 + 6/3 + 6/2 + 6/1 = 14.7.
? Is positive EV always a good bet?
Only if you can play often enough, and never stake so much that one loss puts you out.
@end

@card What does linearity of expectation say? :: The expectation of a sum is the sum of the expectations, even when the parts depend on each other.
@card How do you value a game with the right to stop? :: Backwards from the end: at each step, take the larger of "what I have" and "what continuing is worth".
