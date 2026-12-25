---
title: Changing your mind correctly
goal: Update a belief with new evidence, and avoid the base rate trap.
min: 12
needs: quant/simulation
---
@quiz A disease affects 1 in 1,000. A test finds every case, and gives a false alarm for 5% of healthy people. You test positive. How likely is it that you're ill?
- 95% | That's what most people say, including many doctors.
- 50% | You'd need a far rarer false alarm.
+ About 2% | Right. Of 1,000 people, 1 is ill and about 50 healthy ones get a false alarm. You're one of those 51.

@end

@sim bayes
Each dot is a person. Change how common the disease is and how good the test is, and watch who's among the positives.
== why
If something is rare, most alarms are false, even with a good test. That's also true of fraud detection, and of trading signals.
@end

It's easiest with **odds**: new odds = old odds × how much more likely this evidence is if it's true. For the test: 1 : 999, times 1 / 0.05 = 20, gives 20 : 999, about 2%.

@code py Update
Write `update(prior, p_if_true, p_if_false)`, which returns the new probability after seeing the evidence. If the evidence is impossible either way, return the prior. Then `update_all(prior, evidence)` for a list of pairs.
== starter
def update(prior, p_if_true, p_if_false):
    return prior

def update_all(prior, evidence):
    return prior
== solution
def update(prior, p_if_true, p_if_false):
    yes = prior * p_if_true
    no = (1 - prior) * p_if_false
    return yes / (yes + no) if yes + no else prior

def update_all(prior, evidence):
    for p_true, p_false in evidence:
        prior = update(prior, p_true, p_false)
    return prior
== tests
check("the test", round(update(0.001, 1.0, 0.05), 4), 0.0196)
check("useless evidence changes nothing", round(update(0.3, 0.7, 0.7), 9), 0.3)
check("certainty can't be moved", update(0.0, 1.0, 0.1), 0.0)
check("a second independent positive", round(update_all(0.001, [(1, 0.05), (1, 0.05)]), 3), 0.286)
check("order doesn't matter", abs(update_all(0.2, [(0.9, 0.3), (0.1, 0.5)]) - update_all(0.2, [(0.1, 0.5), (0.9, 0.3)])) < 1e-12, True)
check("impossible evidence", update(0.4, 0, 0), 0.4)
== hint
Two routes to the evidence: it's true and shows it (`prior * p_if_true`), or it's false and shows it anyway.
== hint
The answer is the first route's share of both together.
== why
A second positive takes you from 2% to 29%. That's why doctors test again. The condition: the tests must be **independent**.
@end

@predict py Which is more likely, given that the host always opens a losing door?
import random
rng = random.Random(3)
stay = switch = 0
for _ in range(10000):
    prize, pick = rng.randrange(3), rng.randrange(3)
    opened = next(d for d in range(3) if d != pick and d != prize)
    other = 3 - pick - opened
    stay += pick == prize
    switch += other == prize
print("switch" if switch > stay * 1.5 else "no difference")
== options
no difference
switch
== output
switch
== why
Your first choice is right one time in three. If it's wrong, the host has to show you where the prize is. So switching wins two times in three. That's the Monty Hall problem, and simulating it settled the famous argument for many people.
@end

@quiz A trading signal is right on 60% of the days it fires. The market rises on 55% of all days. How good is it?
- Very good: 60% | Compared with what?
+ Only slightly better than always betting on "up" | Right. Always ask for the base rate. "Right 60% of the time" means nothing without it.
- Bad: below 90% | In markets, 90% would be unheard of. A small edge, often repeated, is a lot.

@end

@ask
? Where do I get the prior from?
From how often it happens in general. If you don't know, try several values, and see whether the conclusion changes.
? What is a likelihood ratio?
How much more likely the evidence is if the claim is true than if it isn't. 1 means worthless, and 20 means strong.
@end

@card A rare disease, a good test, a positive result. Why is illness still unlikely? :: There are so many healthy people that even a small share of false alarms outnumbers the true cases.
@card Bayes with odds? :: New odds = old odds × (probability of the evidence if true ÷ probability if false).
