---
title: A model you fit by hand
goal: Fit a one-number classifier and compare it with a baseline.
min: 30
---
@predict py A courier marks some parcels "handle with care". What does this rule say about three of them?
def careful(weight, t):
    return weight > t

print([careful(w, 4.5) for w in [2, 4.5, 7]])
== options
[False, False, True]
[False, True, True]
[True, True, False]
== output
[False, False, True]
== why
`>` means strictly greater, so a parcel of exactly 4.5 kg isn't flagged.
@end

`careful` is a **model**: a function with an adjustable number in it. That number, `t`, is its one **parameter**, and it's called a **threshold** because the answer flips when the weight crosses it. It's a classifier, since there are two classes: careful or not.

Where should `t` be? You have six parcels that staff have already marked:

| Weight (kg) | 1 | 2 | 4 | 5 | 7 | 9 |
|---|---|---|---|---|---|---|
| Careful? | no | no | no | yes | yes | yes |

Moving `t` from 2.1 to 3.9 changes no answer, because no parcel lies in that stretch. So one value from each gap is enough, and the middle of the gap, the **midpoint**, is a fair choice. The midpoint of 1 and 2 is 1.5.

@viz Try every gap
Each dot is a parcel: height 1 means staff marked it careful. The upright line is `t`, and the model says "careful" to everything right of it.
== draw
data = [(1, 0), (2, 0), (4, 0), (5, 1), (7, 1), (9, 1)]
best = None
for t in [1.5, 3.0, 4.5, 6.0, 8.0]:
    wrong = [w for w, y in data if (w > t) != bool(y)]
    pts = [(w, y, "c" if w in wrong else ("b" if y else "a")) for w, y in data]
    text = "No mistakes." if not wrong else f"Wrong on the parcel{'s' if len(wrong) > 1 else ''} of {' and '.join(map(str, wrong))} kg."
    show(plot(points=pts, lines=[([(t, -0.2), (t, 1.2)], f"t = {t}")], x="weight (kg)", y="careful", box=(0, 10, -0.2, 1.2)), vars(t=t, mistakes=len(wrong)), note=f"With `t = {t}` the model disagrees with staff {len(wrong)} time(s). {text}")
@end

Choosing the `t` with the fewest mistakes is **training**. Here it picks 4.5.

@rule Training a threshold model
1. Sort the different feature values.
2. Take the midpoint of each neighbouring pair. Add one value below everything and one above, which stand for "always yes" and "always no".
3. For each candidate, count the training examples the model gets wrong.
4. Keep a candidate with the fewest mistakes.
5. Score it on examples that played no part in steps 1 to 4.
@end

## Is it any good?

Three new parcels arrive, and staff mark them: 3 kg (no), 4.8 kg (no) and 8 kg (yes). With `t = 4.5` the model flags 4.8 by mistake. It scored 6 of 6 on the parcels it was fitted to and 2 of 3 on new ones.

The second score is the one to believe. You **chose** `t` to be right on the first six, so being right on them shows that the choosing worked. It says little about the next parcel. The share of answers a model gets right is its **accuracy**.

@open Your model got 100% on the six training parcels. Why does that tell your manager very little?
== model
The threshold was picked to get those six right, so they can't also test it. Six is also very few: the data only says the boundary is somewhere between 4 and 5 kg, and one more parcel in that gap could move it. Whether it works is shown by parcels that weren't used for fitting, and far more than three of them.
== rubric
- Says the score was measured on the same examples used to choose t
- Says six examples are too few to pin the threshold down
- Asks for a score on new parcels
@end

## Beat the lazy answer

A **baseline** for classification is: always answer the most common class in the training data, whatever the input. It looks at no features at all.

@predict py Of 200 parcels, 10 need care. How accurate is a "model" that always says no?
labels = [True] * 10 + [False] * 190
guesses = [False] * 200
right = sum(g == y for g, y in zip(guesses, labels))
print(right / len(labels))
== options
0.95
0.5
0.05
0.0
== output
0.95
== why
It's right on all 190 ordinary parcels and wrong on the 10 that matter. So 95% accuracy can mean the model has learned nothing at all. Report your accuracy next to the baseline's.
@end

@code py Train it yourself
Write `best_threshold(data)`. `data` is a list of `(weight, careful)` pairs. Return the threshold with the fewest mistakes, trying the midpoints and one value beyond each end.
== starter
def mistakes(data, t):
    return sum((w > t) != careful for w, careful in data)

def best_threshold(data):
    weights = [w for w, _ in data]
    return sum(weights) / len(weights)
== solution
def mistakes(data, t):
    return sum((w > t) != careful for w, careful in data)

def best_threshold(data):
    weights = sorted(set(w for w, _ in data))
    candidates = [weights[0] - 1]
    for a, b in zip(weights, weights[1:]):
        candidates.append((a + b) / 2)
    candidates.append(weights[-1] + 1)
    return min(candidates, key=lambda t: mistakes(data, t))
== tests
six = [(1, False), (2, False), (4, False), (5, True), (7, True), (9, True)]
check("the six parcels", best_threshold(six), 4.5)
check("order of the rows doesn't matter", best_threshold(list(reversed(six))), 4.5)
messy = [(2, False), (3, True), (5, False), (6, True), (8, True), (9, True)]
check("no perfect answer exists, so one mistake", mistakes(messy, best_threshold(messy)), 1)
flags = [(3, True), (4, True), (6, True)]
check("every parcel needs care", mistakes(flags, best_threshold(flags)), 0)
check("no parcel needs care", mistakes([(3, False), (4, False)], best_threshold([(3, False), (4, False)])), 0)
== wrong
def mistakes(data, t):
    return sum((w > t) != careful for w, careful in data)

def best_threshold(data):
    weights = sorted(w for w, _ in data)
    candidates = [(a + b) / 2 for a, b in zip(weights, weights[1:])]
    return min(candidates, key=lambda t: mistakes(data, t))
== hint
`sorted(set(...))` gives the different weights in order. `zip(weights, weights[1:])` pairs each with the next one.
== hint
Put `weights[0] - 1` and `weights[-1] + 1` in the candidates too, or "always yes" can't be chosen.
== hint
`min(candidates, key=lambda t: mistakes(data, t))` returns the candidate with the fewest mistakes. `lambda t: ...` is a small function without a name that takes `t`.
== why
This is a complete training procedure: list the choices, score each on the data, keep the best.
@end

@order py Arrange the program so that it trains first and tests second. `lambda t: ...` is a small function without a name that takes `t`.
== lines
train = [(1, False), (2, False), (4, False), (5, True), (7, True), (9, True)]
candidates = [(a[0] + b[0]) / 2 for a, b in zip(train, train[1:])]
best = min(candidates, key=lambda t: sum((w > t) != y for w, y in train))
wrong = sum((w > best) != y for w, y in [(3, False), (4.8, False), (8, True)])
print(best, wrong)
== extra
best = min(candidates, key=lambda t: sum((w > t) != y for w, y in [(3, False), (4.8, False), (8, True)]))
== output
4.5 1
== why
The new parcels appear only after `best` is fixed. The spare line picks the threshold with them, and then there'd be nothing fresh left to test on.
@end

## Two features

Weight alone misses long, light things such as a rolled poster. Add a second feature, the longest side in metres. Call the weight \( x_1 \) and the side \( x_2 \). The model gives each a multiplier, adds a fixed number, and checks the sign.

@walk text Scoring two parcels with 1 × weight + 4 × side − 8 > 0
== step
| parcel = 6 kg, 0.2 m
| score: 1×6 + 4×0.2 − 8 = −1.2
The multipliers 1 and 4 are **weights**: how much each feature pushes the score. (This "weight" is a parameter, not the parcel's kilograms.) The −8 is the **bias**, which shifts where the flip happens. The score is below 0, so the answer is no.
== step
| parcel = 2 kg, 1.8 m
| ask: What is the score, and the answer? :: 1.2, so careful | −4.2, so not careful | 9.2, so careful
| score: 1×2 + 4×1.8 − 8 = 1.2
The parcel is light, but its length pushes the score above 0.
@end

In symbols the model is:

```math
w_1 x_1 + w_2 x_2 + b > 0
```

\( w_1 \) and \( w_2 \) are the weights and \( b \) is the bias, so there are three parameters. The points where the score is exactly 0 form a **straight line** across a chart of weight against side: parcels on one side get yes, on the other no. With one feature, `weight > t` is the case \( w_1 = 1 \) and \( b = -t \).

@quiz Four parcels sit at the corners of a square. "Careful" are the two in one diagonal pair: heavy and short, and light and long. The other two, light and short, and heavy and long, are not. Can some `w1`, `w2`, `b` get all four right?
+ No, no straight line has one diagonal pair on one side and the other pair on the other | This pattern is called XOR, "one or the other but not both". Three of four is the best a line can do. Later models bend the boundary.
- Yes, with large enough weights | Scaling all three numbers leaves the line exactly where it was. A different line is still a line.
- Yes, with a negative bias | The bias slides the line, and sliding doesn't bend it.
- Yes, by training for longer | Training picks the best line. It can't pick something the model can't express.
@end

@code py Search for a line
Set `best` to a tuple `(w1, w2, b)` with the fewest mistakes on `train`, trying each `w1` and `w2` from 0 to 4 and each `b` from −20 to 0. Then set `train_score` and `new_score` to the accuracy of `best` on each list.
== starter
train = [(1, 0.3, False), (6, 0.2, False), (3, 0.9, False), (9, 0.4, True), (2, 1.8, True), (7, 1.0, True), (5, 0.4, False), (4, 1.5, True)]
new = [(8, 0.3, True), (3, 1.4, True), (7, 0.2, False), (2, 1.0, False), (6, 0.8, True)]

def accuracy(rows, w1, w2, b):
    return sum((w1 * x1 + w2 * x2 + b > 0) == y for x1, x2, y in rows) / len(rows)

best = (1, 0, -5)
train_score = 0
new_score = 0
print(best, train_score, new_score)
== solution
train = [(1, 0.3, False), (6, 0.2, False), (3, 0.9, False), (9, 0.4, True), (2, 1.8, True), (7, 1.0, True), (5, 0.4, False), (4, 1.5, True)]
new = [(8, 0.3, True), (3, 1.4, True), (7, 0.2, False), (2, 1.0, False), (6, 0.8, True)]

def accuracy(rows, w1, w2, b):
    return sum((w1 * x1 + w2 * x2 + b > 0) == y for x1, x2, y in rows) / len(rows)

grid = [(w1, w2, b) for w1 in range(5) for w2 in range(5) for b in range(-20, 1)]
best = max(grid, key=lambda p: accuracy(train, *p))
train_score = accuracy(train, *best)
new_score = accuracy(new, *best)
print(best, train_score, new_score)
== tests
check("the line is right on every training parcel", accuracy(train, *best), 1.0)
check("train_score is best's score on train", train_score, accuracy(train, *best))
check("new_score is best's score on new", new_score, accuracy(new, *best))
== wrong
train = [(1, 0.3, False), (6, 0.2, False), (3, 0.9, False), (9, 0.4, True), (2, 1.8, True), (7, 1.0, True), (5, 0.4, False), (4, 1.5, True)]
new = [(8, 0.3, True), (3, 1.4, True), (7, 0.2, False), (2, 1.0, False), (6, 0.8, True)]

def accuracy(rows, w1, w2, b):
    return sum((w1 * x1 + w2 * x2 + b > 0) == y for x1, x2, y in rows) / len(rows)

grid = [(w1, w2, b) for w1 in range(5) for w2 in [0] for b in range(-20, 1)]
best = max(grid, key=lambda p: accuracy(train, *p))
train_score = accuracy(train, *best)
new_score = accuracy(new, *best)
== hint
Three loops, or one list: `[(w1, w2, b) for w1 in range(5) for w2 in range(5) for b in range(-20, 1)]`.
== hint
`max(grid, key=lambda p: accuracy(train, *p))` keeps the first triple with the highest training score. `*p` passes the three numbers separately.
== hint
Only `train` may be used to choose. `new` appears on one line, after `best` is fixed.
== why
Your line gets all 8 training parcels and misses one of the new ones. Several lines fit the training data perfectly, and they disagree about parcels in the gaps. The data can't say which is right, so the new score is below 1.
@end

@why Why this small example is the whole method
You picked a **family** of functions (all thresholds, or all lines), a **score** (mistakes), a **search** (try them) and a **fresh test**. The models in later lessons change the family and search more cleverly. They have to: your grid tried 5 × 5 × 21 = 525 triples for 3 parameters. With 10 values each for 20 parameters you'd need 100,000,000,000,000,000,000 tries.
@end

@ask
? What if two thresholds tie?
Either is consistent with the data. A midpoint in the widest gap is a reasonable pick, and more examples usually break the tie.
? Is it cheating to try many thresholds?
No, that's training. It would be cheating to choose with the examples you then report a score on as "new".
@end

@card What is the baseline for a classifier? :: Always answer the most common class. A model that can't beat it has learned nothing.
@card Why score on new examples? :: The parameters were chosen to fit the training ones, so their score is too flattering.
@card What shape is the boundary of <code>w1*x1 + w2*x2 + b &gt; 0</code>? :: A straight line. It can't separate the XOR pattern.
