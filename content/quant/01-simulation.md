---
title: Probability by experiment
goal: Say what a probability is, count one, and check it by repeating the experiment.
min: 28
needs: py/functions
---
@quiz You roll two dice and add them up. Which sum turns up most often?
- 6 | Close. Five of the 36 ways to roll two dice give 6.
+ 7 | Six of the 36 ways give 7. Whatever the first die shows, exactly one face of the second die completes a 7.
- All sums from 2 to 12 are equally likely | There are 11 sums, but they aren't equally easy to make. A 2 needs 1 and 1. A 7 can be made in six ways.
@end

To say **why** 7 wins, you need names for the parts of the question. Rolling the two dice is an **experiment**: something you do whose result you don't know in advance. One exact result, such as "first die 3, second die 4", is an **outcome**.

The list of all outcomes is the **sample space**. For two dice it's every ordered pair, from (1, 1) to (6, 6), which makes 6 × 6 = 36 outcomes. An **event** is a collection of outcomes that you care about. "The sum is 7" is an event, and six outcomes belong to it.

A **probability** is a number from 0 to 1 attached to an event. 0 means it can't happen, 1 means it must, and 0.5 means half the time. You write the probability of an event A as \( P(A) \), read "P of A".

@rule Probability when outcomes are equally likely
1. List the sample space: every outcome, with no outcome listed twice and none missing.
2. Check that no outcome is favoured over another. If some are, stop here, because step 4 gives a wrong answer.
3. Count the outcomes that belong to your event. These are the **favourable** ones.
4. Divide by the number of all outcomes.

```math
P(A) = \frac{\text{favourable outcomes}}{\text{all outcomes}}
```

For a sum of 7 that's 6 / 36, about 0.167.

The **complement** of A is the event "A doesn't happen". Every outcome is in A or in its complement and never in both, so the two probabilities add to 1:

```math
P(\text{not } A) = 1 - P(A)
```
@end

@viz All 36 outcomes of two dice
Each cell is one outcome. The number in it is the sum.
== draw
faces = range(1, 7)
rows = [[a + b for b in faces] for a in faces]
def pic(hi=None, dim=None):
    return grid(rows, hi=hi, dim=dim, row_names=list(faces), col_names=list(faces), name="first die down, second die across")
show(pic(), vars(outcomes=36), note="The rows are the first die and the columns the second. Both dice are fair, so no cell is favoured.")
seven = [(r, c) for r in range(6) for c in range(6) if rows[r][c] == 7]
show(pic(hi=seven), vars(favourable=len(seven), probability=round(len(seven) / 36, 3)), note="The event **sum is 7** is this diagonal. Count the cells and divide by 36.")
two = [(r, c) for r in range(6) for c in range(6) if rows[r][c] == 2]
show(pic(hi=two), vars(favourable=len(two), probability=round(len(two) / 36, 3)), note="**Sum is 2** is a single cell. There are 11 possible sums, but giving each of them 1 in 11 would break step 2 of the rule.")
show(pic(dim=seven), vars(favourable=36 - len(seven), probability=round(1 - len(seven) / 36, 3)), ask=("How many cells are in the event \"not 7\"?", ["30", "35", "6"]), note="The complement of **sum is 7** is every other cell: 36 minus 6 is 30, and 30 / 36 is the same as 1 minus 6 / 36.")
@end

Notice that (3, 4) and (4, 3) are two different cells. If you paint one die red and the other blue, you can see that "red 3, blue 4" and "red 4, blue 3" are different things that can happen. Unpainted dice behave the same way, whether or not you can tell them apart.

## Let the computer roll

There's a second meaning of "probability is 1/6": if you repeat the experiment many times, the **share** of times the event happens settles near 1/6. That meaning gives you a way to check your counting. Repeat the experiment in code, count the **hits** (the times the event happened) and divide by the number of tries.

```math
\text{estimate} = \frac{\text{hits}}{n}
```

Here \( n \) is the number of tries. Python's `random` module rolls the dice for you.

@walk py Count it, then try it
== code
import random
pairs = [(a, b) for a in range(1, 7) for b in range(1, 7)]
sevens = [p for p in pairs if sum(p) == 7]
print(len(sevens), len(pairs))
print(round(len(sevens) / len(pairs), 4))
rng = random.Random(1)
hits = sum(rng.randint(1, 6) + rng.randint(1, 6) == 7 for _ in range(10000))
print(hits / 10000)
== step 2
| pairs = 36 ordered pairs
This is the sample space, written out. The first loop picks the red die and the second picks the blue one.
== step 3
| sevens = 6 pairs
The event: keep the pairs whose sum is 7.
== step 4 5
| out: 6 36
| out: 0.1667
Favourable over all. This is the exact answer.
== step 6
| rng = a generator started from 1
A computer makes "random" numbers by a fixed calculation that starts from a number called the **seed**. The same seed gives the same numbers on every run, so you can repeat a result and hunt down a mistake.
== step 7
| ask: Will 10,000 rolls give exactly 0.1667? :: no, something near it | yes, it has to | no, it will be nowhere near
| hits = 1675
Each trip rolls two dice. The comparison is `True` for a 7, and `sum` counts each `True` as 1.
== step 8
| out: 0.1675
Near the exact answer, and not equal to it. A simulation is an experiment, so its result wobbles.
@end

@why Why check by experiment at all
People's first guesses about chance are often wrong, especially when something random is repeated, and a wrong argument can feel as convincing as a right one. A simulation reaches the answer by a different road: it never uses your formula, it only does what the story says and counts. When the two agree, you've probably reasoned correctly. The price is that a simulation gives an approximate number for one setup, and it doesn't tell you why.
@end

"What the story says" is the catch. The computer answers the question you **coded**, which may not be the question you meant.

@spot py This should estimate the chance that two dice sum to 7. It prints about 0.09. Which line is wrong?
== code
import random
rng = random.Random(5)
hits = 0
for _ in range(100000):
    total = rng.randrange(2, 13)  #!!
    if total == 7:  ~~ the event is "the sum is 7", and this tests exactly that
        hits += 1  ~~ counting hits is right
print(hits / 100000)  ~~ hits over tries is the estimate
== why
`randrange(2, 13)` picks each of the 11 sums equally often, so the program simulates a strange 11-sided spinner and reports 1/11. Two dice need two rolls: `rng.randint(1, 6) + rng.randint(1, 6)`. Simulate the physical steps, and let the sums come out as they will.
@end

## How far off is an estimate?

@sim montecarlo
Run it several times. Compare how far apart the runs are after 100 tries and after 10,000.
== why
After 100 tries the runs disagree by several percentage points. After 10,000 they're close together, about ten times closer. You needed 100 times the work for that.
@end

That pattern has a formula. If the true probability is \( p \) and you make \( n \) tries, the **typical error** of your estimate is

```math
\sqrt{\frac{p(1-p)}{n}}
```

"Typical" means that roughly two runs in three land this close to the truth or closer. You'll be able to derive the formula in the lesson on variance. For now, use it: \( n \) sits under a square root, so 100 times as many tries make the error 10 times smaller.

You often don't know \( p \). The top part, \( p(1-p) \), is 0.09 when \( p = 0.1 \), 0.25 when \( p = 0.5 \) and 0.09 again when \( p = 0.9 \). It's never more than 0.25, so the typical error is never more than \( 0.5 / \sqrt{n} \).

@code py A general estimator
Write `chance(trial, n, rng)`: run `trial(rng)`, which returns `True` or `False`, `n` times, and return the share of `True`. Then write `streak(rng)`: flip a coin 20 times and return whether there was a run of **at least 5** equal results in a row.
== starter
import random

def chance(trial, n, rng):
    return 0.0

def streak(rng):
    flips = [rng.random() < 0.5 for _ in range(20)]
    return False

print(chance(streak, 20000, random.Random(1)))
== solution
import random

def chance(trial, n, rng):
    return sum(trial(rng) for _ in range(n)) / n

def streak(rng):
    run, last = 0, None
    for _ in range(20):
        side = rng.random() < 0.5
        run = run + 1 if side == last else 1
        last = side
        if run >= 5:
            return True
    return False

print(chance(streak, 20000, random.Random(1)))
== tests
import random
check("a sure thing", chance(lambda r: True, 100, random.Random(0)), 1.0)
check("a fair coin", abs(chance(lambda r: r.random() < 0.5, 20000, random.Random(0)) - 0.5) < 0.02, True)
p = chance(streak, 20000, random.Random(2))
check("how often a run of 5 appears", 0.44 < p < 0.48, True)
== wrong
def chance(trial, n, rng):
    return sum(trial(rng) for _ in range(n)) / n

def streak(rng):
    flips = [rng.random() < 0.5 for _ in range(20)]
    return sum(flips) >= 5
== hint
`rng.random()` gives a number from 0 up to 1, so `rng.random() < 0.5` is a fair coin. For `chance`, add up the results of `n` calls: `True` counts as 1.
== hint
For the streak, keep a counter. It grows when a flip equals the one before, and goes back to 1 when it doesn't.
== why
Nearly half of all sequences of 20 fair flips contain five equal results in a row. People who make up a "random" sequence by hand almost never include one. A long streak on its own is weak evidence that anything unusual is going on.
@end

@quiz A fair coin has just landed heads five times in a row. What's the chance that the next flip is tails?
- More than 0.5, because tails is due | The coin has no record of its past flips. Nothing inside it changes after five heads.
+ 0.5 | The next flip has the same two equally likely outcomes as every other flip. Over thousands of later flips the early run of heads stops mattering to the share, because it's swamped, without any extra tails to cancel it.
- Less than 0.5, because heads is on a roll | That would need a coin that changes with its history. You were told it's fair.
@end

@quiz Asha flips a fair coin 10 times and Bilal flips one 1,000 times. Who is more likely to see heads in 70% or more of their flips?
+ Asha | Few tries give estimates that stray far. 7 or more heads in 10 happens about 17 times in 100. 700 or more in 1,000 practically never happens.
- Bilal, since he has more chances to get heads | He has more chances to get tails too. What matters is the share, and the share is steadier with more flips.
- Both the same, since the coin is the same | The coin is the same, but the typical error isn't: about 0.16 for 10 flips and 0.016 for 1,000.
@end

@quiz Your simulation of a coin says 0.512 heads after 1,000 flips. Is the coin biased?
- Yes, because it's above 0.5 | Ask first how far from 0.5 a fair coin usually lands.
+ This run can't tell you: a fair coin's typical error here is about 0.016, and 0.012 is within it | A common rule of thumb is to take a gap seriously from about two typical errors on.
- No, this proves it's fair | A coin with p = 0.51 would give results like this too. The data doesn't separate the two.
@end

## Two bets that look the same

The same words also describe a third thing. "I'd put 0.7 on rain tonight" isn't a share of repeated tonights. It's a **degree of belief**, on the same 0 to 1 scale and following the same rules. You'll use that reading in the lesson on Bayes.

@code py Which bet is better?
Bet one: at least one 6 in **4** rolls of a die. Bet two: at least one double six in **24** rolls of two dice. Many people argue that both are 4/6 = 24/36 = two in three. Write one trial for each, then run the program.
== starter
import random

def chance(trial, n, rng):
    return sum(trial(rng) for _ in range(n)) / n

def four_rolls(rng):
    return False

def double_six(rng):
    return False

print(chance(four_rolls, 40000, random.Random(3)))
print(chance(double_six, 20000, random.Random(3)))
== solution
import random

def chance(trial, n, rng):
    return sum(trial(rng) for _ in range(n)) / n

def four_rolls(rng):
    rolls = [rng.randint(1, 6) for _ in range(4)]
    return 6 in rolls

def double_six(rng):
    rolls = [(rng.randint(1, 6), rng.randint(1, 6)) for _ in range(24)]
    return (6, 6) in rolls

print(chance(four_rolls, 40000, random.Random(3)))
print(chance(double_six, 20000, random.Random(3)))
== tests
import random
check("at least one 6 in 4 rolls", abs(chance(four_rolls, 40000, random.Random(11)) - 0.5177) < 0.012, True)
check("at least one double six in 24 rolls", abs(chance(double_six, 20000, random.Random(12)) - 0.4914) < 0.016, True)
== wrong
def four_rolls(rng):
    return rng.random() < 4 / 6

def double_six(rng):
    return rng.random() < 24 / 36
== wrong
def four_rolls(rng):
    return 6 in [rng.randint(1, 6) for _ in range(4)]

def double_six(rng):
    return 6 in [rng.randint(1, 6) for _ in range(24)]
== hint
One trial is the whole bet: all 4 rolls, then one `True` or `False`.
== hint
For bet two, each roll is a pair. Ask whether `(6, 6)` is among the 24 pairs.
== why
You get about 0.518 and 0.491, so bet one wins a little more than half the time and bet two a little less. Neither is near 2/3.

The exact values come from the complement. "At least one 6" fails only if every roll misses. Four rolls make 6 × 6 × 6 × 6 = 1296 equally likely sequences, and 5 × 5 × 5 × 5 = 625 of them have no 6, so the answer is 1 − 625/1296 = 0.5177. The same steps give 1 − (35/36)²⁴ = 0.4914. Adding 1/6 four times is wrong because the events "6 on roll 1" and "6 on roll 2" overlap: one sequence can be in both, and adding counts it twice. With 7 rolls that method would claim a probability above 1.
@end

@ask
? If I can simulate, why learn to calculate?
A calculation tells you why, works for every size at once, and can be done in an interview on paper. Simulation can't reach very rare events without an enormous number of tries. Use each to check the other.
? Do I always need a seed?
Use one while you're writing and testing, so a strange result can be reproduced. Then try a few other seeds. If the answer changes much between seeds, you haven't made enough tries.
? Is a computer's random number really random?
No. It comes from a fixed calculation, which is why the seed repeats it. It's good enough for simulations like these. It's not good enough for passwords, where Python has the `secrets` module.
@end

@card When is a probability "favourable over all"? :: Only when every outcome in the sample space is equally likely.
@card What is the probability of the complement of A? :: One minus the probability of A.
@card How does a simulation's typical error shrink with n tries? :: Like one over the square root of n. 100 times as many tries make it 10 times smaller.
