---
title: Probability by experiment
goal: Turn any probability question into a simulation, and know how far to trust the answer.
min: 13
needs: py/functions
---
Intuition about chance is unreliable, everyone's. So quants have a habit: if you're not sure, **simulate it**.

@quiz You roll two dice. Which sum is most likely?
- 6 | Close: 5 of 36 ways.
+ 7 | Right: 6 of 36 ways. Every first roll has exactly one second roll that makes 7.
- They're all equally likely | Each **pair** is equally likely. A sum of 2 needs 1 + 1, just one of the 36.

@end

@sim montecarlo
How far off is your estimate after 10 tries, and after 10,000? Run it several times, and watch how the spread shrinks.
== why
The error shrinks with the **square root** of the number of tries: 100 times more tries make it only 10 times more accurate. Remember that whenever someone shows you a result from few observations.
@end

@code py Simulate it
Write `chance(trial, n, rng)`: run `trial(rng)`, which returns True or False, `n` times, and return the share of True. Then write `streak(rng)`: flip a coin 20 times, and say whether there was a run of **at least 5** equal results in a row.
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
check("streaks are common (about 46%)", 0.44 < p < 0.48, True)
== hint
`sum(trial(rng) for _ in range(n))` counts the Trues, because True counts as 1.
== hint
For the streak: a counter that grows when a flip equals the last one, and goes back to 1 when it doesn't.
== why
Nearly half of all sequences of 20 flips contain five in a row. People who invent "random" sequences almost never include one. Traders see patterns in noise for the same reason.
@end

@quiz Your simulation says 0.512 after 1,000 coin flips. Is the coin biased?
- Yes, it's above 0.5 | By how much would you expect it to miss?
+ You can't tell: the typical error is about 0.5 / √1000 = 0.016, and you're within that | Right. A rule of thumb: take differences seriously from about two typical errors on.
- No, it's proven to be fair | You can't prove that. It just isn't unusual.

@end

@ask
? Do I need the exact solution as well?
In interviews, often. The simulation tells you whether your formula is right, and in practice many problems have no neat formula at all.
? What does `random.Random(1)` do?
It starts the generator from a fixed point, so you get the same numbers every time. Without that, you can't reproduce an error.
@end

@card How does simulation error shrink with n tries? :: Like 1/√n. 100 times more tries make it 10 times more accurate.
