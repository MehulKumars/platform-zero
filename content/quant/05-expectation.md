---
title: Random variables and expected value
goal: Turn outcomes into numbers, find the long-run average and price a game.
min: 35
---
@quiz Someone offers: pay ₹3, roll a die, and receive as many rupees as it shows. You can play as often as you like. Is it a good deal?
+ Yes, since it pays 3.5 on average | Over many games you gain about ₹0.50 a game. Any single game can still lose.
- No, since you can lose money | A roll of 1 or 2 loses, a 3 breaks even and 4 to 6 win. The wins outweigh the losses.
- It's exactly fair, since 3 is the middle of a die | The faces 1 to 6 balance at 3.5, halfway between 3 and 4.
@end

A **random variable** is a number attached to each outcome of an experiment. "The number the die shows" is one. "The number of heads in two flips" is another. They're written with capital letters such as \( X \).

The list of each value and its probability is the **probability table**, also called the **probability mass function** or PMF. For the number of heads in two flips:

| value \( x \) | 0 | 1 | 2 |
|---|---|---|---|
| \( P(X = x) \) | 1/4 | 1/2 | 1/4 |

The probabilities in a PMF add up to 1, because exactly one value happens.

@rule Expected value
Multiply each value by its probability, and add the results.

```math
E[X] = \sum_x x \, P(X = x)
```

\( E[X] \) is read "the expected value of X", and \( \sum_x \) means "add this up for every value x". For the heads: 0 × 1/4 + 1 × 1/2 + 2 × 1/4 = 1. For a die: (1 + 2 + 3 + 4 + 5 + 6) / 6 = 3.5.
@end

The expected value is the average you approach over many repeats. It needn't be a value that can happen: no die shows 3.5.

@viz A ticket that pays ₹1,000 one time in 100
Its expected value is 1000 × 0.01 + 0 × 0.99 = ₹10. Watch the average payout of 3,000 tickets.
== draw
import random
rng = random.Random(12)
total, curve, wins = 0, [], 0
for i in range(1, 3001):
    won = rng.random() < 0.01
    wins += won
    total += 1000 * won
    if i % 10 == 0:
        curve.append((i, total / i))
def pic(k):
    return plot(lines=[(curve[:k], "average so far"), ([(0, 10), (3000, 10)], "expected value")], box=(0, 3000, 0, 30), x="tickets", y="rupees per ticket")
def money(n):
    return round(dict(curve)[n], 2)
show(pic(10), vars(tickets=100, average=money(100)), note="The most likely result of one ticket is **nothing**, with probability 0.99. So the expected value, ₹10, is not what you expect in the everyday sense.")
show(pic(50), vars(tickets=500, average=money(500)), note="The average jumps at each win and sinks in between.", ask=("What happens with many more tickets?", ["it wanders less and stays nearer 10", "it falls to 0, the most likely payout", "it keeps jumping as widely"]))
show(pic(300), vars(tickets=3000, average=money(3000)), note="Each new win now moves the average very little. A price above ₹10 a ticket loses money in the long run, and a price below it gains.")
@end

## Transforming a random variable

If you double every payout and take away a ₹3 fee, the average is doubled and reduced by 3 too. For fixed numbers \( a \) and \( b \):

```math
E[aX + b] = a\,E[X] + b
```

That shortcut works because multiplying and adding keep the spacing of the values. For anything that bends it, such as squaring, you must apply the function **first** and average **afterwards**.

@predict py A die is squared. What does this print?
faces = [1, 2, 3, 4, 5, 6]
mean = sum(faces) / 6
print(mean ** 2)
print(round(sum(x ** 2 for x in faces) / 6, 2))
== options
12.25\n15.17
12.25\n12.25
15.17\n15.17
== output
12.25
15.17
== why
The square of the average is 12.25 and the average of the squares is 15.17. In symbols, \( E[g(X)] \) is in general not \( g(E[X]) \), where \( g \) is any function. Large values gain more from squaring than small ones lose.
== step 2
| mean = 3.5
The expected value of the die.
== step 3
| out: 12.25
Average first, then square.
== step 4
| out: 15.17
Square first, giving 1, 4, 9, 16, 25, 36, and then average: 91 / 6.
@end

## Expected values add, always

For any two random variables, \( E[X + Y] = E[X] + E[Y] \). This is **linearity of expectation**, and it needs no independence. In every single outcome the total is X plus Y, so averaging the totals gives the same as averaging each part and adding.

Its sharpest tool is the **indicator**: a variable that is 1 if an event happens and 0 if it doesn't. Its expected value is 1 × p + 0 × (1 − p) = p, the probability of the event. To find the expected **number** of things that happen, give each an indicator and add the probabilities.

@walk text Three people take three hats at random
People A, B and C each own one hat: a, b and c. Each takes one at random. How many get their own back, on average?
== step
| row Six equal deals to A, B, C: abc | acb | bac | cba | bca | cab
| row People with their own hat: 3 | 1 | 1 | 1 | 0 | 0
Listed out, the average is 6 / 6 = 1.
== step
| expr~: X = I_A + I_B + I_C
The other way. \( I_A \) is 1 if A gets hat a, and 0 otherwise. The count X is the sum of the three indicators.
== step
| expr~: E[I_A] = 1/3
A is equally likely to get any of the three hats. The same holds for B and C.
== step
| ask: The three events aren't independent. What's E[X]? :: 1 | less than 1 | it can't be found this way
| expr~: E[X] = 1/3 + 1/3 + 1/3 = 1
If A and B both have their own hats, C must too, so the events are far from independent. Linearity doesn't care.
@end

@quiz Now 100 people throw their hats in a pile and each takes one at random. How many get their own back, on average?
- 50 | Each person's chance is 1 in 100, not 1 in 2.
- About 0.01 | That's one person's chance. There are 100 people to add up.
+ 1 | 100 indicators, each with expected value 1/100. It's 1 for any number of people.
@end

## Waiting for something

How many flips until the first head, on average? Call it \( E \). Split on the first flip, as you did with gambler's ruin, this time with averages: the expected value is the sum, over the cases, of P(case) × E(value given that case).

@walk text First-step analysis for an average
== step
| expr~: E = ½ × 1 + ½ × (1 + E)
Half the time the first flip is a head, and you took 1 flip. Half the time it's a tail: you've used 1 flip and you're back where you started, needing E more.
== step
| expr~: E = 1 + E/2
Collect the terms.
== step
| expr~: E = 2
The same steps with success probability p give E = 1 + (1 − p)E, so E = 1/p. A six takes 6 rolls on average.
@end

@code py Collect every face
You roll a die with `faces` sides until you've seen every side at least once. Return the expected number of rolls. Split the wait into stages: the first new face, the second new face and so on.
== starter
def expected_rolls(faces):
    return faces

print(expected_rolls(6))
== solution
def expected_rolls(faces):
    total = 0
    for seen in range(faces):
        p_new = (faces - seen) / faces
        total += 1 / p_new
    return total

print(expected_rolls(6))
== tests
check("one side", expected_rolls(1), 1)
check("a coin", expected_rolls(2), 3)
check("a die", round(expected_rolls(6), 4), 14.7)
import random
def play(rng):
    seen, n = set(), 0
    while len(seen) < 8:
        seen.add(rng.randrange(8))
        n += 1
    return n
r = random.Random(2)
check("agrees with simulation for 8 sides", abs(expected_rolls(8) - sum(play(r) for _ in range(20000)) / 20000) < 0.2, True)
== wrong
def expected_rolls(faces):
    return sum(faces / k for k in range(1, faces))
== hint
When you've already seen `seen` faces, what's the chance that the next roll is new?
== hint
A wait for something of probability `p` takes `1 / p` rolls on average. Add the waits for `seen` = 0 up to `faces - 1`.
== why
For a die the waits are 1, 1.2, 1.5, 2, 3 and 6, which add to 14.7. The last face alone takes 6. Linearity lets you add the stages' averages.
@end

## The right to stop

You may roll a die up to two times. After the first roll you either take that many rupees or give it up and roll again, and then you must take what comes.

Work **backwards**. With one roll left, the game is worth 3.5. So after the first roll, keep it if it beats 3.5, which means 4, 5 or 6. The value is (3.5 + 3.5 + 3.5 + 4 + 5 + 6) / 6 = 4.25. With three rolls, the first roll must beat 4.25, and the game is worth about 4.67.

@code py Any number of rolls
Return the value of the game with at most `rolls` rolls, played as well as possible.
== starter
def value(rolls):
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
check("four rolls", round(value(4), 4), 4.9444)
check("many rolls approach 6", value(60) > 5.99, True)
== wrong
def value(rolls):
    from itertools import product
    n = min(rolls, 4)
    return sum(max(r) for r in product(range(1, 7), repeat=n)) / 6 ** n
== hint
`v` is the value of the rolls you haven't used yet. It starts as the value of one roll.
== hint
With one more roll before those, each face is worth `max(face, v)`. Average over the six faces.
== why
The wrong version averages the **highest** of the rolls, 4.47 for two. That assumes you can see the second roll before you decide about the first. Working backwards only uses what you know at the time.
@end

## When the average isn't enough

@quiz A game pays ₹2 if the first head comes on flip 1, ₹4 on flip 2, ₹8 on flip 3, doubling each time. Its expected value is infinite. What's a sensible price to pay?
- Any amount, since the average is infinite | Half the time you get ₹2, and three times in four you get ₹4 or less.
+ A modest amount, perhaps ₹20 | Each flip number adds 1 to the average: ₹2 × 1/2, ₹4 × 1/4 and so on, without end. Most of that comes from prizes that practically never happen and that nobody could pay.
- Nothing, since infinite averages are meaningless | You always receive at least ₹2, so the game is worth something.
@end

This is the **St Petersburg** game. An expected value describes many repeats with someone able to pay. The same warning applies to ordinary bets: a bet can have a positive expected value and still be a bad idea if one loss takes all you have, because then there are no more repeats. How much to stake is the subject of the lesson on the Kelly formula.

@open On average it takes 4 flips to see heads followed by tails (HT), and 6 flips to see two heads in a row (HH). Both patterns have probability 1/4 on any two flips. Why do the waits differ?
== model
For HT: first wait for a head (2 flips on average), then for a tail (2 more). After your first head you can never lose progress, since another head still leaves you one tail away. Total 4.

For HH: after a head, a tail throws you right back to the start. Let E be the wait from scratch and F the wait after one head. E = 1 + ½F + ½E, and F = 1 + ½ × 0 + ½E. Substituting, E = 6.

Another view: HH's occurrences can overlap (HHH holds two), so they come in clumps with longer gaps between clumps.
== rubric
- Says a failure in HH sends you back to the start, while in HT a repeated head keeps your progress
- Gets 4 for HT by adding two waits of 2
- Writes first-step equations for HH, or explains them in words, and reaches 6
- Sees that equal probability at a given place doesn't mean equal waiting time
@end

@ask
? Do I need the whole PMF to find an expected value?
Often not. Linearity and first-step equations find it without the table, as with the hats, where the PMF for 100 people is much harder than the average.
? Can an expected value be negative?
Yes. Paying ₹4 for the die game has expected profit 3.5 − 4 = −0.5 rupees a game.
? Is the expected value the same as the median?
No. The median is the middle value. The ticket's median payout is 0 and its expected value is 10.
@end

@card What is a random variable? :: A number attached to each outcome of an experiment.
@card What does linearity of expectation say? :: The expected value of a sum is the sum of the expected values, even when the parts depend on each other.
@card What is the expected value of an indicator? :: The probability of its event.
@card How do you value a game with the right to stop? :: Backwards from the end: at each step take the larger of what you have and what continuing is worth.
