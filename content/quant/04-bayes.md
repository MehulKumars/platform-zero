---
title: Changing your mind correctly
goal: Update a belief with new evidence, using counts, probabilities and odds.
min: 35
---
@quiz A disease affects 1 in 1,000 people. A test finds every case, and gives a false alarm for 5% of healthy people. You're tested at random and the result is positive. How likely is it that you're ill?
- 95% | 5% is the chance of a positive **given** that you're healthy. The question asks for the chance of being healthy or ill given a positive, with the bar the other way round.
- 50% | Half would need about as many false alarms as true cases. There are far more false ones.
+ About 2% | Of 1,000 people, about 1 is ill and about 50 healthy ones get a false alarm. You're one of those 51, and only one of them is ill.
@end

The test's description tells you P(positive given ill). What you want is P(ill given positive). Turning one around into the other takes one more number: how common the illness was before you tested.

## Count people before using formulas

@walk text 20,000 people take the test
Whole numbers of people are easier to reason about than percentages of percentages.
== step
| row Everyone: 20 ill | 19,980 healthy
1 in 1,000 of 20,000 people is ill.
== step
| row Positive: 20 ill | 999 healthy
All 20 ill people test positive. So do 5% of the healthy ones, which is 999 people.
== step
| ask: Among the positives, what share is ill? :: 20 of 1,019 | 20 of 20,000 | 999 of 1,019
| expr~: 20 / (20 + 999) = 0.0196
A positive result tells you that you're in the second row. Only its 1,019 people are still possible, and 20 of them are ill.
@end

@sim bayes
Each dot is a person. Change how common the disease is and the rate of false alarms, and watch who is among the positives.
== why
When something is rare, most alarms are false, even from a good test. Fraud alerts and security scanners have the same problem.
@end

## The rule behind the counting

The chain rule writes P(H and E) in two ways. Here H is a **hypothesis**, a claim that might be true ("I'm ill"), and E is the **evidence** you saw ("the test is positive").

```math
P(H \text{ and } E) = P(H)\,P(E \mid H) = P(E)\,P(H \mid E)
```

Divide the last two by \( P(E) \) and you have the rule you want.

@rule Bayes' rule
```math
P(H \mid E) = \frac{P(H)\,P(E \mid H)}{P(E)}
```

```math
P(E) = P(H)\,P(E \mid H) + P(\text{not } H)\,P(E \mid \text{not } H)
```

| Part | Name | In the test |
|---|---|---|
| \( P(H) \) | **prior**: your belief before the evidence | 0.001 |
| \( P(E \mid H) \) | **likelihood**: how expected the evidence is if H is true | 1 |
| \( P(E) \) | chance of the evidence, by total probability | 0.001 × 1 + 0.999 × 0.05 = 0.05095 |
| \( P(H \mid E) \) | **posterior**: your belief after | 0.001 / 0.05095 = 0.0196 |
@end

@code py Update a belief
Write `update(prior, p_if_true, p_if_false)`, which returns the posterior. If the evidence is impossible either way, return the prior. Then write `update_all(prior, evidence)` for a list of `(p_if_true, p_if_false)` pairs: each posterior becomes the next prior.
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
check("the disease test", round(update(0.001, 1.0, 0.05), 4), 0.0196)
check("equally expected either way changes nothing", round(update(0.3, 0.7, 0.7), 9), 0.3)
check("a prior of zero never moves", update(0.0, 1.0, 0.1), 0.0)
check("a prior of one never moves", update(1.0, 0.1, 0.9), 1.0)
check("a second independent positive", round(update_all(0.001, [(1, 0.05), (1, 0.05)]), 3), 0.286)
check("order doesn't matter", abs(update_all(0.2, [(0.9, 0.3), (0.1, 0.5)]) - update_all(0.2, [(0.1, 0.5), (0.9, 0.3)])) < 1e-12, True)
check("impossible evidence", update(0.4, 0, 0), 0.4)
== hint
There are two ways to see the evidence: H is true and shows it, or H is false and shows it anyway.
== hint
The posterior is the first way's share of both ways added together.
== why
A second positive takes you from 2% to about 29%. Look at the tests with priors 0 and 1: a belief held with total certainty can't be moved by any evidence, because one of the two ways is always 0. Leave a little room for being wrong.
@end

## Odds make it mental arithmetic

The **odds** of H compare the chance that it's true with the chance that it's false. A probability of 0.75 is odds of 3 to 1, written 3 : 1. Going back, odds of 3 : 1 mean 3 / (3 + 1).

The **likelihood ratio** says how many times more expected the evidence is if H is true than if it's false: \( P(E \mid H) \) divided by \( P(E \mid \text{not } H) \). For the test that's 1 / 0.05 = 20.

@rule Bayes' rule in odds
```math
\text{posterior odds} = \text{prior odds} \times \text{likelihood ratio}
```

Several pieces of evidence multiply one after another **only if they're independent given the truth**: once you know whether H holds, one piece tells you nothing about the other.
@end

The prior odds are 1 : 999. One positive gives 20 : 999, about 2%. A second independent one gives 400 : 999, which is 400 / 1399 = 28.6%.

@why Why weigh evidence by a ratio
Evidence that you'd see just as often either way tells you nothing, however dramatic it looks. What moves a belief is how much **better** one story predicts what you saw than the other. A ratio captures that in one number: 1 is worthless, 20 is strong, and 0.1 counts against H. Its limit is that you have to say what the other story is, and how often it would produce the same evidence.
@end

@quiz The lab runs **the same blood sample** on the same machine again, and it's positive again. Something unusual in your blood can cause a false alarm on that machine. What happens to the 2%?
- It rises to about 29%, as for any second positive | That calculation multiplies by 20 again, which needs the second result to be independent of the first given your health. This one isn't.
+ It hardly moves | If you're healthy and something in that sample fooled the machine once, it'll very likely fool it again. A repeat that was bound to happen has a likelihood ratio near 1.
- It drops, since repeating a test is suspicious | A repeat of the same answer doesn't count against the answer. It adds almost nothing.
@end

## Who chose what you saw

A prize is behind one of three doors. You pick one. The host, **who knows where the prize is**, always opens a door that you didn't pick and that has no prize, choosing at random if there are two. Should you switch to the other closed door?

@predict py What does this print?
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
Switching wins about two times in three. This is called the Monty Hall problem. (The program takes the first allowed door when there are two, which doesn't change how often switching wins.) Count 300 games by hand, under the stated rule, where you picked door 1.
== step 5
| row Prize behind: 100 at door 1 | 100 at door 2 | 100 at door 3
The prior: each door equally often.
== step 6
| row Host opens door 3 in: 50 | 100 | 0
The likelihoods. With the prize at door 1 the host has two choices and opens door 3 half the time. With the prize at door 2 he must open door 3. He never opens it when it hides the prize.
== step 7 9
| expr~: 100 / (50 + 100) = 2/3
You saw door 3 open, so 150 games are left. In 100 of them the prize is at door 2, the other closed door.
@end

The evidence is "the host opened door 3", and how likely that was depends on where the prize is. Counting the two closed doors and saying "half each" throws that information away.

@code py A host who knows nothing
Now the host opens one of the two other doors **at random**, and may reveal the prize. Those games are thrown out, because they aren't what you're seeing. Among the rest, return the share of games where switching wins.
== starter
import random

def switch_share(n, rng):
    wins = 0
    for _ in range(n):
        prize, pick = rng.randrange(3), rng.randrange(3)
        opened = rng.choice([d for d in range(3) if d != pick])
        other = 3 - pick - opened
        wins += other == prize
    return wins / n

print(switch_share(30000, random.Random(1)))
== solution
import random

def switch_share(n, rng):
    wins = kept = 0
    for _ in range(n):
        prize, pick = rng.randrange(3), rng.randrange(3)
        opened = rng.choice([d for d in range(3) if d != pick])
        if opened == prize:
            continue
        other = 3 - pick - opened
        kept += 1
        wins += other == prize
    return wins / kept

print(switch_share(30000, random.Random(1)))
== tests
import random
check("switching and staying are even", abs(switch_share(30000, random.Random(8)) - 0.5) < 0.015, True)
== wrong
def switch_share(n, rng):
    wins = 0
    for _ in range(n):
        prize, pick = rng.randrange(3), rng.randrange(3)
        opened = next(d for d in range(3) if d != pick and d != prize)
        wins += 3 - pick - opened == prize
    return wins / n
== hint
The starter divides by all games, including the ones where you saw the prize behind the opened door.
== hint
Skip those with `continue`, and count the games you keep in a second variable.
== why
Now it's 1/2. You see the same scene, an open empty door, but a random host opens an empty door twice as often when your first pick was right. That exactly offsets the head start the other door had. The answer depends on **how** the evidence was produced.
@end

## Updating again and again

Evidence usually arrives one piece at a time. A bag holds three bent coins that land heads with probability 0.25, 0.5 and 0.75. You draw one at random and start flipping.

@viz Which coin did you draw?
Each bar is the probability that you hold that coin.
== code
post = [1/3, 1/3, 1/3]
for flip in "HHTH":
    likes = [p if flip == "H" else 1 - p for p in (0.25, 0.5, 0.75)]
    joint = [b * l for b, l in zip(post, likes)]
    post = [j / sum(joint) for j in joint]
== draw
names = ["coin 0.25", "coin 0.5", "coin 0.75"]
post = [1 / 3] * 3
def pic():
    top = max(range(3), key=lambda i: post[i])
    return plot(bars=[(n, round(p, 3), "hi" if i == top and p > 0.34 else "ok") for i, (n, p) in enumerate(zip(names, post))], box=(0, 1, 0, 1), y="probability")
show(1, pic(), vars(flips="none yet"), note="The prior: one coin in three each.")
seen = ""
for flip in "HHTH":
    likes = [p if flip == "H" else 1 - p for p in (0.25, 0.5, 0.75)]
    joint = [b * l for b, l in zip(post, likes)]
    post = [j / sum(joint) for j in joint]
    seen += flip
    word = "Heads" if flip == "H" else "Tails"
    show(5, pic(), vars(flips=seen, posterior=", ".join(f"{p:.3f}" for p in post)), note=f"**{word}.** Each old belief is multiplied by how likely that coin was to show it, {', '.join(str(l) for l in likes)}, and then all three are divided by their total so they add to 1.")
@end

@code py Flip by flip
Write `coins(flips)`: start from equal priors over the three coins and update once per letter of `flips` (`"H"` or `"T"`). Return the list of three probabilities.
== starter
def coins(flips):
    post = [1/3, 1/3, 1/3]
    for flip in flips:
        pass
    return post
== solution
def coins(flips):
    post = [1/3, 1/3, 1/3]
    for flip in flips:
        likes = [p if flip == "H" else 1 - p for p in (0.25, 0.5, 0.75)]
        joint = [b * l for b, l in zip(post, likes)]
        post = [j / sum(joint) for j in joint]
    return post
== tests
r = lambda xs: [round(x, 4) for x in xs]
check("no flips", r(coins("")), [0.3333, 0.3333, 0.3333])
check("one head", r(coins("H")), [0.1667, 0.3333, 0.5])
check("HHTH", r(coins("HHTH")), [0.0652, 0.3478, 0.587])
check("order doesn't matter", r(coins("THHH")), r(coins("HHTH")))
check("thirty heads and ten tails", coins("HHHT" * 10)[2] > 0.99, True)
== wrong
def coins(flips):
    post = [1/3, 1/3, 1/3]
    for flip in flips:
        likes = [p if flip == "H" else 1 - p for p in (0.25, 0.5, 0.75)]
        post = [l / sum(likes) for l in likes]
    return post
== hint
For each coin, how likely was this flip? `p` for heads and `1 - p` for tails.
== hint
Multiply each current belief by its likelihood, then divide all three by their sum. The next flip starts from these new values.
== why
The old posterior carries everything the earlier flips said, so it's the only memory you need. The flips may be multiplied one by one because, **once the coin is fixed**, they're independent of each other.
@end

@quiz A signal about a share index fires on some days and says "up". The index rose on 60% of the days it fired. It rises on 55% of all days. How much has the signal told you?
- A lot, since it's right 60% of the time | Compare with the prior. Saying "up" every day without looking is right 55% of the time.
+ A little: it moves the chance of a rise from 0.55 to 0.60 | That's a likelihood ratio of about 1.23. You'd also want to know how many days that 60% rests on, which is a question for a later lesson.
- Nothing, since it's under 95% | A small shift is still information. There's no level it has to reach to count.
@end

@ask
? Where do I get the prior from?
From how often the thing happens among cases like this one. If you don't know, try several reasonable values and see whether your conclusion changes. If it does, your evidence is too weak to settle it.
? Isn't a prior just an opinion?
It can be a measured frequency or a judgement. Here probability is a **degree of belief**. Writing the number down lets someone else argue with it, which is better than using one without noticing.
? Does my age or my symptoms change the answer to the test question?
Yes. The 1 in 1,000 is for a person picked at random. With symptoms your prior is higher, and the same positive means much more.
@end

@card A rare disease, a good test, a positive result. Why is illness still unlikely? :: Healthy people are so numerous that even a small share of false alarms outnumbers the true cases.
@card What is Bayes' rule in odds form? :: Posterior odds = prior odds × likelihood ratio.
@card When may you multiply the likelihood ratios of two pieces of evidence? :: When they're independent of each other once you know whether the hypothesis is true.
