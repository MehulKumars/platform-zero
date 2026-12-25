---
title: Testing honestly
goal: Split data so the score predicts real performance, and find leaks.
min: 27
---
@predict py A model that memorises
# parcel weight -> was it damaged?
train = {310: 1, 450: 0, 520: 0, 610: 1, 700: 0, 880: 1}

def model(weight):
    return train.get(weight, 0)   # 0 if never seen

def accuracy(data):
    return sum(model(w) == y for w, y in data.items()) / len(data)

print(accuracy(train))
print(accuracy({320: 1, 455: 0, 600: 1, 890: 1}))
== output
1.0
0.25
== why
On the six parcels it has stored, the "model" is perfect. On four new ones it falls back to answering 0, which is right once. The first number measures memory, and only the second says anything about tomorrow's parcels.
@end

A model can do well on the examples it was fitted to for bad reasons. So you hide some examples from it, and judge it on those. You did that with three new parcels in the hand-fitted model. This lesson is about doing it so the answer can be believed.

## Three sets

You usually make more than one choice. Gradient descent picks the weights. You pick the things it doesn't: which features to use, the learning rate, the number of steps, the kind of model. Those are called **hyperparameters**.

@rule Three sets of examples, three jobs
| Set | Used to | How often |
|---|---|---|
| **training** | fit the parameters (weights and bias) | as often as you like |
| **validation** | choose between models and hyperparameters | many times |
| **test** | report how good the final choice is | once, at the end |

A score that you use to make a choice stops being an honest estimate for the thing you chose.
@end

That last sentence sounds odd, because looking at a score doesn't change the model. It changes which model you keep. Watch what choosing does when every candidate is worthless.

@viz Forty models that guess
Each "model" answers yes or no at random, so its true accuracy is 0.5.
== draw
import random
rng = random.Random(3)
val = [rng.randint(0, 1) for _ in range(20)]
fresh = [rng.randint(0, 1) for _ in range(1000)]
models = [random.Random(100 + i) for i in range(40)]
guesses = [[m.randint(0, 1) for _ in range(1020)] for m in models]
scores = [sum(g == y for g, y in zip(gs, val)) / 20 for gs in guesses]
for k, text in [(1, "One random model scored on 20 validation examples."), (10, "Ten models. You keep the best one, and the best of ten already looks better than chance."), (40, "Forty models. The more you try, the higher the best validation score climbs, by luck alone.")]:
    show(plot(bars=[(str(i + 1), scores[i], "hi" if scores[i] == max(scores[:k]) else "dim") for i in range(k)], box=(0, 1, 0, 1)), vars(best_on_validation=max(scores[:k])), note=text)
best = scores.index(max(scores))
later = sum(g == y for g, y in zip(guesses[best][20:], fresh)) / 1000
show(plot(bars=[("validation", scores[best]), ("1000 new", later)], box=(0, 1, 0, 1)), vars(validation=scores[best], new_examples=later), note="Now score the winner on 1,000 examples that played no part in choosing it. It's back to about half.")
@end

Every time you look at a score and act on it, you use that set up a little. That's why the test set is opened once. If you go back and change the model because of the test score, the test set has become a second validation set.

@quiz You tried 30 learning rates, kept the one with the best test accuracy, 0.91, and wrote "91% accurate" in your report. What's wrong?
+ The test set chose the model, so 0.91 is likely too high | It's the best of 30 tries on those examples, part skill and part luck. Choose on validation, then score the one winner on test.
- Nothing, because the weights were never fitted on test examples | The weights weren't, but your choice of learning rate was. Choosing is a form of fitting.
- Thirty tries is too few to trust | More tries would make it worse, since there are more chances to get lucky.
- Accuracy should be measured on the training set | The training score is higher still, for the reason you saw with the parcels.
@end

## When data is small

With 100 examples, a validation set of 20 is noisy: one example moves the score by 0.05. **k-fold cross-validation** uses every example for validation once. Cut the training data into k equal parts, called folds. Train k times, each time leaving one fold out and scoring on it.

@viz Five folds, five rounds
Each row is one round. The highlighted block is scored, and the other four train the model.
== draw
rows = []
for r in range(5):
    rows.append(["score" if c == r else "train" for c in range(5)])
    show(grid(rows, hi=[(i, i) for i in range(r + 1)], row_names=[f"round {i+1}" for i in range(r + 1)], col_names=[f"fold {c+1}" for c in range(5)]), note=f"Round {r+1}: fit a fresh model on four folds and score it on fold {r+1}. It has never seen that fold.")
@end

You then report the mean and how far the scores spread. Say the five are 0.80, 0.70, 0.90, 0.75 and 0.85. The mean is 0.80 and the standard deviation about 0.07, so a rival scoring 0.82 isn't clearly better. The test set stays outside all of this.

@code py Make the folds
Return a list of `k` pairs `(train, val)` of positions from 0 to `n - 1`. Every position is in exactly one `val`, fold sizes differ by at most 1, and `train` holds all the others.
== starter
def k_folds(n, k):
    size = n // k
    folds = []
    for i in range(k):
        val = list(range(i * size, (i + 1) * size))
        train = [j for j in range(n) if j not in val]
        folds.append((train, val))
    return folds
== solution
def k_folds(n, k):
    folds = []
    for i in range(k):
        val = [j for j in range(n) if j % k == i]
        train = [j for j in range(n) if j % k != i]
        folds.append((train, val))
    return folds
== tests
def covered(n, k): return sorted(j for _, v in k_folds(n, k) for j in v)
def sizes(n, k): return sorted(len(v) for _, v in k_folds(n, k))
check("five folds", len(k_folds(10, 5)), 5)
check("every position is scored once", covered(23, 5), list(range(23)))
check("sizes differ by at most 1", sizes(23, 5), [4, 4, 5, 5, 5])
check("train is everything else", all(sorted(t + v) == list(range(23)) for t, v in k_folds(23, 5)), True)
== wrong
def k_folds(n, k):
    size = -(-n // k)
    folds = []
    for i in range(k):
        val = list(range(i * size, min((i + 1) * size, n)))
        train = [j for j in range(n) if j not in val]
        folds.append((train, val))
    return folds
== hint
Try the starter with 23 and 5. Which positions are never in any `val`?
== hint
Deal the positions out like cards: position `j` goes to fold `j % k`.
== why
The starter drops the last 3 positions, because 23 doesn't divide by 5. Dealing them out in turn needs no special case. Real code shuffles the positions first, so that any order in the file doesn't end up in the folds.
@end

## Leaks

**Data leakage** means the model gets information in training that it won't have when it's used. The score looks great and the model then disappoints. A 2022 survey by Kapoor and Narayanan found leakage mistakes affecting 329 papers across 17 fields of science.

@walk text A hospital model that's too good
The goal is to predict, on the day a patient goes home, whether they'll be back within 30 days.
== step
| row columns: age | days in ward | follow-up code
The data is a table exported months later.
== step
| row columns: age | days in ward | follow-up code
| validation accuracy = 0.98
The first model is astonishingly good. That's a reason to be suspicious.
== step
| follow-up code = filled in at the follow-up visit
| ask: On the day the patient goes home, what's in that column? :: nothing yet | the same code as in the export | the number of days in the ward
You ask who fills in the code, and when.
== step
| follow-up code = filled in at the follow-up visit
| row columns: age | days in ward
It's written after the thing you're predicting, and for readmitted patients it says so. Drop it.
== step
| row columns: age | days in ward
| validation accuracy = 0.71
This number is lower, and it's the one you'd get on the ward.
@end

@sort A hotel wants to know, at the moment a room is booked, whether the guest will cancel. Which columns can the model use?
== buckets
Usable
Leak
== items
1 Days between booking and arrival | Both dates are known when the booking is made.
2 Refund amount paid | A refund is paid after a cancellation, so it gives the answer away.
1 Price per night shown to the guest | Fixed at booking.
2 Room number assigned at check-in | Only guests who didn't cancel check in.
1 Guest's cancellations before this booking | History from before this booking is available.
2 Guest's total cancellations, counted today | The total includes this booking and later ones.
== why
Ask of every column: would I have this value, in this form, at the moment of the prediction?
@end

The second kind of leak is quieter. Scaling, filling missing values, building a list of known words (a **vocabulary**) and picking the most useful columns all **learn something from data**. So split first, fit these on the training part, and apply them unchanged to the rest.

@predict py Scaling before or after the split
def scale(value, data):
    return (value - min(data)) / (max(data) - min(data))

train = [10, 20, 30]
test = [90]

print(scale(20, train + test))
print(scale(20, train))
print(scale(90, train))
== output
0.125
0.5
4.0
== why
Scaled with all four values, the training example 20 becomes 0.125 only because a 90 exists in the test set. The model has been told something about the test data. Done right, 20 becomes 0.5 and the test value becomes 4.0, far outside 0 to 1, which is what a surprising new value looks like.
@end

Choosing columns is the worst case. scikit-learn's documentation makes 200 examples with 10,000 columns of random numbers and random labels, so the honest accuracy is 0.5. Picking the best 25 columns using all the data, then splitting, gives 0.76. Among 10,000 random columns, some agree with the labels by luck, test rows included. Splitting first gives 0.5.

@spot py This spam filter's test score is higher than it should be. Which line leaks?
== code
train, test = split_by_date(messages)
vocabulary = common_words(messages)  #!!
train_x = [to_counts(m, vocabulary) for m in train]  ~~ turning each message into counts with a fixed list is fine
test_x = [to_counts(m, vocabulary) for m in test]  ~~ test messages must get the same columns as training ones
model = fit(train_x, [m.label for m in train])  ~~ fitted on training data only
== why
The vocabulary was built from every message, so the choice of columns already reflects the test messages. It should be `common_words(train)`.
@end

## Which rows go where

A random shuffle is right only when the rows have nothing to do with each other.

| The data | Split it by | Because a random split would |
|---|---|---|
| several scans per patient | patient (**group** split) | let the model recognise the patient |
| daily sales, predicting next week | time: train on earlier, test on later | train on days after the ones tested |
| 20 frauds in 1,000 rows | **stratify**: give each part the same share of frauds | perhaps leave the test set with no fraud at all |

Also remove duplicate rows before splitting. A row that's in both training and test is scored from memory.

@code py Keep each customer on one side
`rows` are dicts. Return `(train, test)` so that all rows with the same `row[key]` land on the same side. Shuffle the groups with `random.Random(seed)`, then move whole groups into test until it holds at least `share` of all the rows.
== starter
import random

def split_by_group(rows, key, share, seed):
    mixed = rows[:]
    random.Random(seed).shuffle(mixed)
    cut = int(len(mixed) * share)
    return mixed[cut:], mixed[:cut]
== solution
import random

def split_by_group(rows, key, share, seed):
    groups = []
    for row in rows:
        if row[key] not in groups:
            groups.append(row[key])
    random.Random(seed).shuffle(groups)
    chosen = set()
    count = 0
    for g in groups:
        if count >= len(rows) * share:
            break
        chosen.add(g)
        count += sum(1 for row in rows if row[key] == g)
    train = [row for row in rows if row[key] not in chosen]
    test = [row for row in rows if row[key] in chosen]
    return train, test
== tests
rows = [{"who": w, "n": i} for i, w in enumerate("aaabbbcccdddeeefffgg")]
for seed in [1, 2, 3]:
    train, test = split_by_group(rows, "who", 0.25, seed)
    check(f"seed {seed}: no customer on both sides", {r["who"] for r in train} & {r["who"] for r in test}, set())
    check(f"seed {seed}: no row lost or doubled", sorted(r["n"] for r in train + test), list(range(20)))
    check(f"seed {seed}: test is big enough but not much bigger", 5 <= len(test) <= 7, True)
== wrong
import random

def split_by_group(rows, key, share, seed):
    groups = sorted({row[key] for row in rows})
    random.Random(seed).shuffle(groups)
    cut = int(len(groups) * share)
    chosen = set(groups[:cut])
    return [r for r in rows if r[key] not in chosen], [r for r in rows if r[key] in chosen]
== hint
Shuffle the list of different customers, not the list of rows.
== hint
Add groups one at a time and keep count of the rows they bring. Stop once the count reaches `len(rows) * share`.
== why
The share is of rows, and groups have different sizes, so you count rows while adding groups. Taking a quarter of the **groups** can give a test set that's too small.
@end

@code py Checkpoint: repair a pipeline with three leaks
The model will predict, on the day a patient leaves, whether they'll return. It will be used on **future** patients. `prepare` has three leaks. Fix them: train on rows with `day < cutoff` and test on the rest, keeping their order; use only `nights` and `visits`, in that order; scale each to 0 to 1 using training rows.
== starter
import random

def prepare(rows, cutoff):
    columns = ["nights", "visits", "followup"]
    low = {c: min(r[c] for r in rows) for c in columns}
    high = {c: max(r[c] for r in rows) for c in columns}
    mixed = rows[:]
    random.Random(0).shuffle(mixed)
    size = sum(1 for r in rows if r["day"] < cutoff)
    train, test = mixed[:size], mixed[size:]
    def x(r):
        return [(r[c] - low[c]) / (high[c] - low[c]) for c in columns]
    return ([x(r) for r in train], [r["back"] for r in train],
            [x(r) for r in test], [r["back"] for r in test])
== solution
def prepare(rows, cutoff):
    columns = ["nights", "visits"]
    train = [r for r in rows if r["day"] < cutoff]
    test = [r for r in rows if r["day"] >= cutoff]
    low = {c: min(r[c] for r in train) for c in columns}
    high = {c: max(r[c] for r in train) for c in columns}
    def x(r):
        return [(r[c] - low[c]) / (high[c] - low[c]) for c in columns]
    return ([x(r) for r in train], [r["back"] for r in train],
            [x(r) for r in test], [r["back"] for r in test])
== tests
data = [(1, 2, 0, 0, 0), (2, 6, 1, 7, 1), (3, 4, 3, 0, 0), (4, 3, 2, 0, 0), (5, 5, 5, 7, 1), (6, 10, 1, 0, 0), (7, 4, 9, 7, 1)]
rows = [dict(zip(["day", "nights", "visits", "followup", "back"], d)) for d in data]
tx, ty, vx, vy = prepare(rows, 6)
check("train labels are the earlier days", ty, [0, 1, 0, 0, 1])
check("test labels are the later days", vy, [0, 1])
check("training columns are scaled from training rows", tx, [[0.0, 0.0], [1.0, 0.2], [0.5, 0.6], [0.25, 0.4], [0.75, 1.0]])
check("test uses the same scaling", vx, [[2.0, 0.2], [0.5, 1.8]])
== wrong
def prepare(rows, cutoff):
    columns = ["nights", "visits"]
    low = {c: min(r[c] for r in rows) for c in columns}
    high = {c: max(r[c] for r in rows) for c in columns}
    train = [r for r in rows if r["day"] < cutoff]
    test = [r for r in rows if r["day"] >= cutoff]
    def x(r):
        return [(r[c] - low[c]) / (high[c] - low[c]) for c in columns]
    return ([x(r) for r in train], [r["back"] for r in train],
            [x(r) for r in test], [r["back"] for r in test])
== hint
Check the three things in turn: which columns, which rows go where, and which rows set the minimum and maximum.
== hint
`followup` is only known after the patient has or hasn't returned. A shuffle mixes future patients into training.
== hint
Split first. Compute `low` and `high` from `train` alone, then use them for both.
== why
All three leaks make the score look better and none raises an error. You find them by asking what's known at prediction time and what each line has looked at.
@end

@ask
? How big should each set be?
There's no fixed rule. 60, 20 and 20 percent is a common start for small data. With millions of rows, 1% for test can be plenty, because what matters is the number of examples, especially rare ones.
? Can I retrain on everything after testing?
Many teams do, with the same settings, to use all the data. The model you ship then isn't exactly the one you tested, so watch it closely.
? My score is far better than expected. Is that always a leak?
No, but check before you celebrate: look at which feature the model leans on most, and ask when it gets filled in.
@end

@card What is each of the three sets for? :: Training fits the parameters, validation chooses between models and settings, test is scored once at the end.
@card What is data leakage? :: Information used in training that won't be available when the model is used, so the score is too good.
@card When do you fit scalers and column choices? :: After splitting, on the training part only. Then apply them unchanged to the rest.
