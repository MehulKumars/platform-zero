---
title: "Terminus: a model you can defend"
goal: Take a messy table all the way to a decision, with evidence for every step.
min: 45
needs: ml/fairness, ml/shipping, ml/trees, ml/regularisation
capstone: yes
---
A gym sells monthly memberships. Every Monday it knows which 120 members are due to renew that week, and its staff have time to phone 30 of them before the payment date. The owner asks: "Tell us who to call."

Everything you need is from earlier lessons. What matters here is the **order** you decide things in:

1. Say what you predict, and at what moment.
2. Remove anything you wouldn't know at that moment.
3. Split by time.
4. Set a baseline.
5. Fit features and models on training data only.
6. Choose on validation, with a metric that matches the action.
7. Check calibration and groups.
8. Use the test set once, then write it up.

@quiz Which definition of the problem can you act on?
- Predict whether a member will ever leave | Nearly everyone leaves some day, and "ever" gives no time to act or to check.
+ On Monday, predict which of this week's renewing members will not renew | Right. It has a moment of prediction, an outcome you can check by Sunday, and an action that fits in between.
- Predict why members left last year | That's worth studying. It doesn't produce this week's call list.
- Predict which members visit least | You can count that. It needs no model, and it may not be the same people.
@end

@sort The export has these columns. Which can the Monday model use?
== buckets
Known on Monday
Leak
== items
1 Visits in the last 4 weeks, and in the 4 weeks before | Door records exist before the call.
1 Months as a member | Known from the day they joined.
1 Whether a payment was late in the past | Past payments are already recorded.
2 Exit survey sent | The gym sends it after someone cancels.
2 Date the access card was switched off | It happens because they left.
2 Visits during the week being predicted | On Monday that week hasn't happened.
== why
For each column ask: could I fill it in on the morning of the prediction, for a member whose outcome nobody knows yet?
@end

## What a leak looks like

A first model built on this export can look wonderful. Here's why.

@walk text The column that knows the answer
The training weeks, 960 members after removing repeated rows.
== step
| training members = 960
| left = 126
About 13 in 100 didn't renew.
== step
| survey sent and left = 121
| survey sent and stayed = 0
| no survey and left = 5
The exit survey column against the truth.
== step
| ask: On validation, "predict leaving when the survey was sent" is right how often? :: about 99% | about 87% | about 50%
| accuracy on validation = 99.2%
Almost perfect, with no model at all. That's the symptom from the lesson on splits: a score too good for the problem.
== step
| on Monday, exit_survey = 0 for everyone
In real use nobody due this week has cancelled yet, so the column is empty for all 120. A model that leaned on it has nothing left.
@end

@code py Clean and split
The export has two problems: some rows appear twice, and it has the `exit_survey` column. Write `clean(rows)`, which keeps one row per member per week and drops that column, without changing the rows you were given. Write `split(rows)`: weeks 1 to 8 for training, 9 and 10 for validation, 11 and 12 for test.
== starter
import random

def clean(rows):
    return rows

def split(rows):
    train, val, test = [], [], []
    return train, val, test

# ---- The gym's export. You don't need to change anything below this line. ----
def raw_rows():
    rng = random.Random(4)
    rows = []
    for week in range(1, 13):
        for i in range(120):
            age = "under 30" if rng.random() < 0.4 else "30 and over"
            months = rng.randint(1, 36)
            before = rng.randint(0, 12)
            quitting = rng.random() < 0.18
            if quitting:
                last = max(0, before - rng.randint(0, 6))
            else:
                last = max(0, before + rng.randint(-3, 2))
            late = 1 if rng.random() < (0.35 if quitting else 0.12) else 0
            if quitting and months > 18 and rng.random() < 0.5:
                quitting = False
            row = {"week": week, "member": week * 1000 + i, "age": age, "months": months,
                   "before": before, "last": None if rng.random() < 0.05 else last, "late": late,
                   "exit_survey": 1 if quitting and rng.random() < 0.95 else 0,
                   "left": 1 if quitting else 0}
            rows.append(row)
            if rng.random() < 0.03:
                rows.append(dict(row))
    return rows
== solution
import random

def clean(rows):
    seen = set()
    result = []
    for row in rows:
        key = (row["week"], row["member"])
        if key not in seen:
            seen.add(key)
            result.append({name: value for name, value in row.items() if name != "exit_survey"})
    return result

def split(rows):
    train = [r for r in rows if r["week"] <= 8]
    val = [r for r in rows if 9 <= r["week"] <= 10]
    test = [r for r in rows if r["week"] >= 11]
    return train, val, test

# ---- The gym's export. You don't need to change anything below this line. ----
def raw_rows():
    rng = random.Random(4)
    rows = []
    for week in range(1, 13):
        for i in range(120):
            age = "under 30" if rng.random() < 0.4 else "30 and over"
            months = rng.randint(1, 36)
            before = rng.randint(0, 12)
            quitting = rng.random() < 0.18
            if quitting:
                last = max(0, before - rng.randint(0, 6))
            else:
                last = max(0, before + rng.randint(-3, 2))
            late = 1 if rng.random() < (0.35 if quitting else 0.12) else 0
            if quitting and months > 18 and rng.random() < 0.5:
                quitting = False
            row = {"week": week, "member": week * 1000 + i, "age": age, "months": months,
                   "before": before, "last": None if rng.random() < 0.05 else last, "late": late,
                   "exit_survey": 1 if quitting and rng.random() < 0.95 else 0,
                   "left": 1 if quitting else 0}
            rows.append(row)
            if rng.random() < 0.03:
                rows.append(dict(row))
    return rows
== tests
raw = raw_rows()
rows = clean(raw)
train, val, test = split(rows)
check("no member appears twice in a week", len(rows), 1440)
check("the leak column is gone", any("exit_survey" in r for r in rows), False)
check("the other columns are kept", sorted(rows[0]), ["age", "before", "last", "late", "left", "member", "months", "week"])
check("train, validation and test sizes", (len(train), len(val), len(test)), (960, 240, 240))
check("train is the earliest weeks", sorted({r["week"] for r in train}), [1, 2, 3, 4, 5, 6, 7, 8])
check("test is the latest weeks", sorted({r["week"] for r in test}), [11, 12])
check("the original rows are left alone", "exit_survey" in raw[0], True)
== wrong
import random

def clean(rows):
    for row in rows:
        row.pop("exit_survey", None)
    return rows

def split(rows):
    train = [r for r in rows if r["week"] <= 8]
    val = [r for r in rows if 9 <= r["week"] <= 10]
    test = [r for r in rows if r["week"] >= 11]
    return train, val, test

# ---- The gym's export. You don't need to change anything below this line. ----
def raw_rows():
    rng = random.Random(4)
    rows = []
    for week in range(1, 13):
        for i in range(120):
            age = "under 30" if rng.random() < 0.4 else "30 and over"
            months = rng.randint(1, 36)
            before = rng.randint(0, 12)
            quitting = rng.random() < 0.18
            if quitting:
                last = max(0, before - rng.randint(0, 6))
            else:
                last = max(0, before + rng.randint(-3, 2))
            late = 1 if rng.random() < (0.35 if quitting else 0.12) else 0
            if quitting and months > 18 and rng.random() < 0.5:
                quitting = False
            row = {"week": week, "member": week * 1000 + i, "age": age, "months": months,
                   "before": before, "last": None if rng.random() < 0.05 else last, "late": late,
                   "exit_survey": 1 if quitting and rng.random() < 0.95 else 0,
                   "left": 1 if quitting else 0}
            rows.append(row)
            if rng.random() < 0.03:
                rows.append(dict(row))
    return rows
== hint
Remember which `(row["week"], row["member"])` pairs you've already seen, in a set.
== hint
Build a new dictionary for each kept row: `{name: value for name, value in row.items() if name != "exit_survey"}`.
== why
The split is by time because the job is to predict a week that hasn't happened. A random split would train on week 12 and test on week 3. The label of a week is known by the following Monday, so there's no gap to leave between the parts here.
@end

## A score that matches the job

The gym makes 30 calls a week, so what counts is **precision at 30**: of the 30 people called, how many were going to leave. Accuracy is no use, since "nobody leaves" scores about 85% on the validation weeks and gives no list.

Before any model, try what a sensible employee would do. Calling 30 at random on the validation weeks reaches leavers about 15% of the time, the base rate. A one-line rule should do better, and a model has to beat that rule to earn its place.

@code py Baselines and features
`base` turns a row into five numbers, and fills a missing visit count. Write `fit_prep(train)`, which learns the fill value (the mean of the known `last` values) and each column's mean and standard deviation. Write `features(row, prep)` to scale a row with them. Then write `precision_at_k(rows, scores, k)`: in **each week** take the `k` highest scores, and return the share of all those calls that were leavers.
== starter
import math
import random

def base(row, fill):
    last = fill if row["last"] is None else row["last"]
    return [last, row["before"] - last, row["months"], row["late"], 1 if row["last"] is None else 0]

def fit_prep(train):
    # return {"fill": ..., "means": [...], "sds": [...]}
    pass

def features(row, prep):
    pass

def precision_at_k(rows, scores, k):
    pass

def clean(rows):
    seen = set()
    result = []
    for row in rows:
        key = (row["week"], row["member"])
        if key not in seen:
            seen.add(key)
            result.append({name: value for name, value in row.items() if name != "exit_survey"})
    return result

def split(rows):
    train = [r for r in rows if r["week"] <= 8]
    val = [r for r in rows if 9 <= r["week"] <= 10]
    test = [r for r in rows if r["week"] >= 11]
    return train, val, test

# ---- The gym's export. You don't need to change anything below this line. ----
def raw_rows():
    rng = random.Random(4)
    rows = []
    for week in range(1, 13):
        for i in range(120):
            age = "under 30" if rng.random() < 0.4 else "30 and over"
            months = rng.randint(1, 36)
            before = rng.randint(0, 12)
            quitting = rng.random() < 0.18
            if quitting:
                last = max(0, before - rng.randint(0, 6))
            else:
                last = max(0, before + rng.randint(-3, 2))
            late = 1 if rng.random() < (0.35 if quitting else 0.12) else 0
            if quitting and months > 18 and rng.random() < 0.5:
                quitting = False
            row = {"week": week, "member": week * 1000 + i, "age": age, "months": months,
                   "before": before, "last": None if rng.random() < 0.05 else last, "late": late,
                   "exit_survey": 1 if quitting and rng.random() < 0.95 else 0,
                   "left": 1 if quitting else 0}
            rows.append(row)
            if rng.random() < 0.03:
                rows.append(dict(row))
    return rows
== solution
import math
import random

def base(row, fill):
    last = fill if row["last"] is None else row["last"]
    return [last, row["before"] - last, row["months"], row["late"], 1 if row["last"] is None else 0]

def fit_prep(train):
    known = [r["last"] for r in train if r["last"] is not None]
    fill = sum(known) / len(known)
    columns = list(zip(*[base(r, fill) for r in train]))
    means = [sum(c) / len(c) for c in columns]
    sds = [math.sqrt(sum((v - m) ** 2 for v in c) / len(c)) for c, m in zip(columns, means)]
    return {"fill": fill, "means": means, "sds": sds}

def features(row, prep):
    return [(v - m) / s for v, m, s in zip(base(row, prep["fill"]), prep["means"], prep["sds"])]

def precision_at_k(rows, scores, k):
    weeks = {}
    for row, score in zip(rows, scores):
        weeks.setdefault(row["week"], []).append((score, row["left"]))
    hits = calls = 0
    for people in weeks.values():
        top = sorted(people, key=lambda p: -p[0])[:k]
        hits += sum(left for _, left in top)
        calls += len(top)
    return hits / calls

def clean(rows):
    seen = set()
    result = []
    for row in rows:
        key = (row["week"], row["member"])
        if key not in seen:
            seen.add(key)
            result.append({name: value for name, value in row.items() if name != "exit_survey"})
    return result

def split(rows):
    train = [r for r in rows if r["week"] <= 8]
    val = [r for r in rows if 9 <= r["week"] <= 10]
    test = [r for r in rows if r["week"] >= 11]
    return train, val, test

# ---- The gym's export. You don't need to change anything below this line. ----
def raw_rows():
    rng = random.Random(4)
    rows = []
    for week in range(1, 13):
        for i in range(120):
            age = "under 30" if rng.random() < 0.4 else "30 and over"
            months = rng.randint(1, 36)
            before = rng.randint(0, 12)
            quitting = rng.random() < 0.18
            if quitting:
                last = max(0, before - rng.randint(0, 6))
            else:
                last = max(0, before + rng.randint(-3, 2))
            late = 1 if rng.random() < (0.35 if quitting else 0.12) else 0
            if quitting and months > 18 and rng.random() < 0.5:
                quitting = False
            row = {"week": week, "member": week * 1000 + i, "age": age, "months": months,
                   "before": before, "last": None if rng.random() < 0.05 else last, "late": late,
                   "exit_survey": 1 if quitting and rng.random() < 0.95 else 0,
                   "left": 1 if quitting else 0}
            rows.append(row)
            if rng.random() < 0.03:
                rows.append(dict(row))
    return rows
== tests
train, val, test = split(clean(raw_rows()))
prep = fit_prep(train)
check("the fill value comes from training visits", round(prep["fill"], 3), 5.255)
cols = list(zip(*[features(r, prep) for r in train]))
check("training columns average 0", [abs(round(sum(c) / len(c), 6)) for c in cols], [0.0] * 5)
check("training columns have spread 1", [round(math.sqrt(sum(v * v for v in c) / len(c)), 6) for c in cols], [1.0] * 5)
tiny = [{"week": 1, "left": 1}, {"week": 1, "left": 0}, {"week": 2, "left": 0}, {"week": 2, "left": 1}]
check("the top k is taken inside each week", precision_at_k(tiny, [9, 8, 2, 1], 1), 0.5)
fewest = [-base(r, prep["fill"])[0] for r in val]
drop = [base(r, prep["fill"])[1] for r in val]
check("rule: fewest recent visits", round(precision_at_k(val, fewest, 30), 3), 0.233)
check("rule: biggest drop in visits", round(precision_at_k(val, drop, 30), 3), 0.333)
== wrong
import math
import random

def base(row, fill):
    last = fill if row["last"] is None else row["last"]
    return [last, row["before"] - last, row["months"], row["late"], 1 if row["last"] is None else 0]

def fit_prep(train):
    known = [r["last"] for r in train if r["last"] is not None]
    fill = sum(known) / len(known)
    columns = list(zip(*[base(r, fill) for r in train]))
    means = [sum(c) / len(c) for c in columns]
    sds = [math.sqrt(sum((v - m) ** 2 for v in c) / len(c)) for c, m in zip(columns, means)]
    return {"fill": fill, "means": means, "sds": sds}

def features(row, prep):
    return [(v - m) / s for v, m, s in zip(base(row, prep["fill"]), prep["means"], prep["sds"])]

def precision_at_k(rows, scores, k):
    top = sorted(zip(scores, [r["left"] for r in rows]), key=lambda p: -p[0])[:k]
    return sum(left for _, left in top) / len(top)

def clean(rows):
    seen = set()
    result = []
    for row in rows:
        key = (row["week"], row["member"])
        if key not in seen:
            seen.add(key)
            result.append({name: value for name, value in row.items() if name != "exit_survey"})
    return result

def split(rows):
    train = [r for r in rows if r["week"] <= 8]
    val = [r for r in rows if 9 <= r["week"] <= 10]
    test = [r for r in rows if r["week"] >= 11]
    return train, val, test

# ---- The gym's export. You don't need to change anything below this line. ----
def raw_rows():
    rng = random.Random(4)
    rows = []
    for week in range(1, 13):
        for i in range(120):
            age = "under 30" if rng.random() < 0.4 else "30 and over"
            months = rng.randint(1, 36)
            before = rng.randint(0, 12)
            quitting = rng.random() < 0.18
            if quitting:
                last = max(0, before - rng.randint(0, 6))
            else:
                last = max(0, before + rng.randint(-3, 2))
            late = 1 if rng.random() < (0.35 if quitting else 0.12) else 0
            if quitting and months > 18 and rng.random() < 0.5:
                quitting = False
            row = {"week": week, "member": week * 1000 + i, "age": age, "months": months,
                   "before": before, "last": None if rng.random() < 0.05 else last, "late": late,
                   "exit_survey": 1 if quitting and rng.random() < 0.95 else 0,
                   "left": 1 if quitting else 0}
            rows.append(row)
            if rng.random() < 0.03:
                rows.append(dict(row))
    return rows
== hint
`zip(*list_of_rows)` turns a list of rows into columns, which makes the means short to write.
== hint
Group the `(score, left)` pairs by week in a dictionary, then sort each week's list and take the first `k`.
== why
The biggest drop beats the fewest visits. Someone who has always come twice a month hasn't changed, while someone who went from ten visits to two has. Ranking the weeks separately matters too, because the calls can't be moved from a quiet week to a busy one.
@end

## Two models against the rule

Now the models get their turn. Logistic regression is one gradient step repeated: the error of each row is `p - y`, the slope for weight `j` is the mean of `error * x[j]`, and the slope for `b` is the mean error.

@code py Train and compare
Write `train_logistic` with full batches, updating everything from the same old values. Then `compare(train, val)`, returning precision at 30 on validation for the drop rule, logistic regression and the boosted stumps. Last, `choose(results)`: two weeks are 60 calls, so take the **simplest** model that is within one call of the best. From simplest: `"rule"`, `"logistic"`, `"stumps"`. Your earlier functions, `predict` and `stump_scores` are already further down the file.
== starter
import math
import random

def train_logistic(X, y, lr=0.5, steps=200):
    w = [0.0] * len(X[0])
    b = 0.0
    return w, b

def compare(train, val):
    # return {"rule": ..., "logistic": ..., "stumps": ...}: precision at 30 on val
    pass

def choose(results):
    pass

def sigmoid(z):
    if z >= 0:
        return 1 / (1 + math.exp(-z))
    e = math.exp(z)
    return e / (1 + e)

def predict(model, x):
    w, b = model
    return sigmoid(sum(wj * xj for wj, xj in zip(w, x)) + b)

# Boosted stumps, as in the lesson on ensembles. Given to you.
def best_stump(X, residuals):
    best = None
    for j in range(len(X[0])):
        values = sorted(set(x[j] for x in X))
        for a, b in zip(values, values[1:]):
            t = (a + b) / 2
            left = [r for x, r in zip(X, residuals) if x[j] <= t]
            right = [r for x, r in zip(X, residuals) if x[j] > t]
            lm = sum(left) / len(left)
            rm = sum(right) / len(right)
            loss = sum((r - lm) ** 2 for r in left) + sum((r - rm) ** 2 for r in right)
            if best is None or loss < best[0]:
                best = (loss, j, t, lm, rm)
    return best[1:]

def stump_scores(X_train, y, X_new, rounds=30, rate=0.3):
    start = sum(y) / len(y)
    fitted = [start] * len(y)
    scores = [start] * len(X_new)
    for _ in range(rounds):
        j, t, lm, rm = best_stump(X_train, [a - f for a, f in zip(y, fitted)])
        fitted = [f + rate * (lm if x[j] <= t else rm) for f, x in zip(fitted, X_train)]
        scores = [s + rate * (lm if x[j] <= t else rm) for s, x in zip(scores, X_new)]
    return scores

def base(row, fill):
    last = fill if row["last"] is None else row["last"]
    return [last, row["before"] - last, row["months"], row["late"], 1 if row["last"] is None else 0]

def fit_prep(train):
    known = [r["last"] for r in train if r["last"] is not None]
    fill = sum(known) / len(known)
    columns = list(zip(*[base(r, fill) for r in train]))
    means = [sum(c) / len(c) for c in columns]
    sds = [math.sqrt(sum((v - m) ** 2 for v in c) / len(c)) for c, m in zip(columns, means)]
    return {"fill": fill, "means": means, "sds": sds}

def features(row, prep):
    return [(v - m) / s for v, m, s in zip(base(row, prep["fill"]), prep["means"], prep["sds"])]

def precision_at_k(rows, scores, k):
    weeks = {}
    for row, score in zip(rows, scores):
        weeks.setdefault(row["week"], []).append((score, row["left"]))
    hits = calls = 0
    for people in weeks.values():
        top = sorted(people, key=lambda p: -p[0])[:k]
        hits += sum(left for _, left in top)
        calls += len(top)
    return hits / calls

def clean(rows):
    seen = set()
    result = []
    for row in rows:
        key = (row["week"], row["member"])
        if key not in seen:
            seen.add(key)
            result.append({name: value for name, value in row.items() if name != "exit_survey"})
    return result

def split(rows):
    train = [r for r in rows if r["week"] <= 8]
    val = [r for r in rows if 9 <= r["week"] <= 10]
    test = [r for r in rows if r["week"] >= 11]
    return train, val, test

# ---- The gym's export. You don't need to change anything below this line. ----
def raw_rows():
    rng = random.Random(4)
    rows = []
    for week in range(1, 13):
        for i in range(120):
            age = "under 30" if rng.random() < 0.4 else "30 and over"
            months = rng.randint(1, 36)
            before = rng.randint(0, 12)
            quitting = rng.random() < 0.18
            if quitting:
                last = max(0, before - rng.randint(0, 6))
            else:
                last = max(0, before + rng.randint(-3, 2))
            late = 1 if rng.random() < (0.35 if quitting else 0.12) else 0
            if quitting and months > 18 and rng.random() < 0.5:
                quitting = False
            row = {"week": week, "member": week * 1000 + i, "age": age, "months": months,
                   "before": before, "last": None if rng.random() < 0.05 else last, "late": late,
                   "exit_survey": 1 if quitting and rng.random() < 0.95 else 0,
                   "left": 1 if quitting else 0}
            rows.append(row)
            if rng.random() < 0.03:
                rows.append(dict(row))
    return rows
== solution
import math
import random

def train_logistic(X, y, lr=0.5, steps=200):
    w = [0.0] * len(X[0])
    b = 0.0
    n = len(X)
    for _ in range(steps):
        errors = [predict((w, b), x) - t for x, t in zip(X, y)]
        w = [wj - lr * sum(e * x[j] for e, x in zip(errors, X)) / n for j, wj in enumerate(w)]
        b -= lr * sum(errors) / n
    return w, b

def compare(train, val):
    prep = fit_prep(train)
    X = [features(r, prep) for r in train]
    y = [r["left"] for r in train]
    X_val = [features(r, prep) for r in val]
    model = train_logistic(X, y)
    return {
        "rule": precision_at_k(val, [base(r, prep["fill"])[1] for r in val], 30),
        "logistic": precision_at_k(val, [predict(model, x) for x in X_val], 30),
        "stumps": precision_at_k(val, stump_scores(X, y, X_val), 30),
    }

def choose(results):
    best = max(results.values())
    for name in ["rule", "logistic", "stumps"]:
        if (best - results[name]) * 60 <= 1.001:
            return name

def sigmoid(z):
    if z >= 0:
        return 1 / (1 + math.exp(-z))
    e = math.exp(z)
    return e / (1 + e)

def predict(model, x):
    w, b = model
    return sigmoid(sum(wj * xj for wj, xj in zip(w, x)) + b)

# Boosted stumps, as in the lesson on ensembles. Given to you.
def best_stump(X, residuals):
    best = None
    for j in range(len(X[0])):
        values = sorted(set(x[j] for x in X))
        for a, b in zip(values, values[1:]):
            t = (a + b) / 2
            left = [r for x, r in zip(X, residuals) if x[j] <= t]
            right = [r for x, r in zip(X, residuals) if x[j] > t]
            lm = sum(left) / len(left)
            rm = sum(right) / len(right)
            loss = sum((r - lm) ** 2 for r in left) + sum((r - rm) ** 2 for r in right)
            if best is None or loss < best[0]:
                best = (loss, j, t, lm, rm)
    return best[1:]

def stump_scores(X_train, y, X_new, rounds=30, rate=0.3):
    start = sum(y) / len(y)
    fitted = [start] * len(y)
    scores = [start] * len(X_new)
    for _ in range(rounds):
        j, t, lm, rm = best_stump(X_train, [a - f for a, f in zip(y, fitted)])
        fitted = [f + rate * (lm if x[j] <= t else rm) for f, x in zip(fitted, X_train)]
        scores = [s + rate * (lm if x[j] <= t else rm) for s, x in zip(scores, X_new)]
    return scores

def base(row, fill):
    last = fill if row["last"] is None else row["last"]
    return [last, row["before"] - last, row["months"], row["late"], 1 if row["last"] is None else 0]

def fit_prep(train):
    known = [r["last"] for r in train if r["last"] is not None]
    fill = sum(known) / len(known)
    columns = list(zip(*[base(r, fill) for r in train]))
    means = [sum(c) / len(c) for c in columns]
    sds = [math.sqrt(sum((v - m) ** 2 for v in c) / len(c)) for c, m in zip(columns, means)]
    return {"fill": fill, "means": means, "sds": sds}

def features(row, prep):
    return [(v - m) / s for v, m, s in zip(base(row, prep["fill"]), prep["means"], prep["sds"])]

def precision_at_k(rows, scores, k):
    weeks = {}
    for row, score in zip(rows, scores):
        weeks.setdefault(row["week"], []).append((score, row["left"]))
    hits = calls = 0
    for people in weeks.values():
        top = sorted(people, key=lambda p: -p[0])[:k]
        hits += sum(left for _, left in top)
        calls += len(top)
    return hits / calls

def clean(rows):
    seen = set()
    result = []
    for row in rows:
        key = (row["week"], row["member"])
        if key not in seen:
            seen.add(key)
            result.append({name: value for name, value in row.items() if name != "exit_survey"})
    return result

def split(rows):
    train = [r for r in rows if r["week"] <= 8]
    val = [r for r in rows if 9 <= r["week"] <= 10]
    test = [r for r in rows if r["week"] >= 11]
    return train, val, test

# ---- The gym's export. You don't need to change anything below this line. ----
def raw_rows():
    rng = random.Random(4)
    rows = []
    for week in range(1, 13):
        for i in range(120):
            age = "under 30" if rng.random() < 0.4 else "30 and over"
            months = rng.randint(1, 36)
            before = rng.randint(0, 12)
            quitting = rng.random() < 0.18
            if quitting:
                last = max(0, before - rng.randint(0, 6))
            else:
                last = max(0, before + rng.randint(-3, 2))
            late = 1 if rng.random() < (0.35 if quitting else 0.12) else 0
            if quitting and months > 18 and rng.random() < 0.5:
                quitting = False
            row = {"week": week, "member": week * 1000 + i, "age": age, "months": months,
                   "before": before, "last": None if rng.random() < 0.05 else last, "late": late,
                   "exit_survey": 1 if quitting and rng.random() < 0.95 else 0,
                   "left": 1 if quitting else 0}
            rows.append(row)
            if rng.random() < 0.03:
                rows.append(dict(row))
    return rows
== tests
w, b = train_logistic([[1.0], [-1.0]], [1, 0], lr=1.0, steps=1)
check("one step of gradient descent", (round(w[0], 3), round(b, 3)), (0.5, 0.0))
train, val, test = split(clean(raw_rows()))
results = compare(train, val)
check("the rule", round(results["rule"], 3), 0.333)
check("logistic regression", round(results["logistic"], 3), 0.383)
check("boosted stumps", round(results["stumps"], 3), 0.4)
check("one call apart: keep the simpler model", choose(results), "logistic")
check("a real gap wins", choose({"rule": 0.2, "logistic": 0.3, "stumps": 0.4}), "stumps")
check("nothing beats the rule", choose({"rule": 0.4, "logistic": 0.4, "stumps": 0.383}), "rule")
== wrong
import math
import random

def train_logistic(X, y, lr=0.5, steps=200):
    w = [0.0] * len(X[0])
    b = 0.0
    n = len(X)
    for _ in range(steps):
        errors = [predict((w, b), x) - t for x, t in zip(X, y)]
        w = [wj - lr * sum(e * x[j] for e, x in zip(errors, X)) / n for j, wj in enumerate(w)]
        b -= lr * sum(errors) / n
    return w, b

def compare(train, val):
    prep = fit_prep(train)
    X = [features(r, prep) for r in train]
    y = [r["left"] for r in train]
    X_val = [features(r, prep) for r in val]
    model = train_logistic(X, y)
    return {
        "rule": precision_at_k(val, [base(r, prep["fill"])[1] for r in val], 30),
        "logistic": precision_at_k(val, [predict(model, x) for x in X_val], 30),
        "stumps": precision_at_k(val, stump_scores(X, y, X_val), 30),
    }

def choose(results):
    return max(results, key=results.get)

def sigmoid(z):
    if z >= 0:
        return 1 / (1 + math.exp(-z))
    e = math.exp(z)
    return e / (1 + e)

def predict(model, x):
    w, b = model
    return sigmoid(sum(wj * xj for wj, xj in zip(w, x)) + b)

# Boosted stumps, as in the lesson on ensembles. Given to you.
def best_stump(X, residuals):
    best = None
    for j in range(len(X[0])):
        values = sorted(set(x[j] for x in X))
        for a, b in zip(values, values[1:]):
            t = (a + b) / 2
            left = [r for x, r in zip(X, residuals) if x[j] <= t]
            right = [r for x, r in zip(X, residuals) if x[j] > t]
            lm = sum(left) / len(left)
            rm = sum(right) / len(right)
            loss = sum((r - lm) ** 2 for r in left) + sum((r - rm) ** 2 for r in right)
            if best is None or loss < best[0]:
                best = (loss, j, t, lm, rm)
    return best[1:]

def stump_scores(X_train, y, X_new, rounds=30, rate=0.3):
    start = sum(y) / len(y)
    fitted = [start] * len(y)
    scores = [start] * len(X_new)
    for _ in range(rounds):
        j, t, lm, rm = best_stump(X_train, [a - f for a, f in zip(y, fitted)])
        fitted = [f + rate * (lm if x[j] <= t else rm) for f, x in zip(fitted, X_train)]
        scores = [s + rate * (lm if x[j] <= t else rm) for s, x in zip(scores, X_new)]
    return scores

def base(row, fill):
    last = fill if row["last"] is None else row["last"]
    return [last, row["before"] - last, row["months"], row["late"], 1 if row["last"] is None else 0]

def fit_prep(train):
    known = [r["last"] for r in train if r["last"] is not None]
    fill = sum(known) / len(known)
    columns = list(zip(*[base(r, fill) for r in train]))
    means = [sum(c) / len(c) for c in columns]
    sds = [math.sqrt(sum((v - m) ** 2 for v in c) / len(c)) for c, m in zip(columns, means)]
    return {"fill": fill, "means": means, "sds": sds}

def features(row, prep):
    return [(v - m) / s for v, m, s in zip(base(row, prep["fill"]), prep["means"], prep["sds"])]

def precision_at_k(rows, scores, k):
    weeks = {}
    for row, score in zip(rows, scores):
        weeks.setdefault(row["week"], []).append((score, row["left"]))
    hits = calls = 0
    for people in weeks.values():
        top = sorted(people, key=lambda p: -p[0])[:k]
        hits += sum(left for _, left in top)
        calls += len(top)
    return hits / calls

def clean(rows):
    seen = set()
    result = []
    for row in rows:
        key = (row["week"], row["member"])
        if key not in seen:
            seen.add(key)
            result.append({name: value for name, value in row.items() if name != "exit_survey"})
    return result

def split(rows):
    train = [r for r in rows if r["week"] <= 8]
    val = [r for r in rows if 9 <= r["week"] <= 10]
    test = [r for r in rows if r["week"] >= 11]
    return train, val, test

# ---- The gym's export. You don't need to change anything below this line. ----
def raw_rows():
    rng = random.Random(4)
    rows = []
    for week in range(1, 13):
        for i in range(120):
            age = "under 30" if rng.random() < 0.4 else "30 and over"
            months = rng.randint(1, 36)
            before = rng.randint(0, 12)
            quitting = rng.random() < 0.18
            if quitting:
                last = max(0, before - rng.randint(0, 6))
            else:
                last = max(0, before + rng.randint(-3, 2))
            late = 1 if rng.random() < (0.35 if quitting else 0.12) else 0
            if quitting and months > 18 and rng.random() < 0.5:
                quitting = False
            row = {"week": week, "member": week * 1000 + i, "age": age, "months": months,
                   "before": before, "last": None if rng.random() < 0.05 else last, "late": late,
                   "exit_survey": 1 if quitting and rng.random() < 0.95 else 0,
                   "left": 1 if quitting else 0}
            rows.append(row)
            if rng.random() < 0.03:
                rows.append(dict(row))
    return rows
== hint
`predict((w, b), x)` is already written. Compute all the errors first, then the new `w`, then the new `b`.
== hint
For the rule, the scores are `base(r, prep["fill"])[1]`. For the stumps, call `stump_scores(X, y, X_val)`.
== hint
In `choose`, walk the names from simplest and return the first with `(best - results[name]) * 60 <= 1.001`. The extra 0.001 absorbs rounding.
== why
On validation the rule reaches 20 leavers in 60 calls, logistic regression 23 and the stumps 24. One call is one person, far inside the noise, so it's no reason to take the model that's harder to explain. The margin of one call is a judgement, and you should write it down before looking at the scores.
@end

## Can the owner trust the percentages?

The call list only needs the order of the scores. But if the screen says "55% likely to leave", staff will believe it, so check what that number means. Put members with similar scores together and compare the average prediction with the share who left.

@viz Predicted against what happened
Each point is one bin of validation members.
== draw
import math
import random

def sigmoid(z):
    if z >= 0:
        return 1 / (1 + math.exp(-z))
    e = math.exp(z)
    return e / (1 + e)

def predict(model, x):
    w, b = model
    return sigmoid(sum(wj * xj for wj, xj in zip(w, x)) + b)

def train_logistic(X, y, lr=0.5, steps=200):
    w = [0.0] * len(X[0])
    b = 0.0
    n = len(X)
    for _ in range(steps):
        errors = [predict((w, b), x) - t for x, t in zip(X, y)]
        w = [wj - lr * sum(e * x[j] for e, x in zip(errors, X)) / n for j, wj in enumerate(w)]
        b -= lr * sum(errors) / n
    return w, b

def base(row, fill):
    last = fill if row["last"] is None else row["last"]
    return [last, row["before"] - last, row["months"], row["late"], 1 if row["last"] is None else 0]

def fit_prep(train):
    known = [r["last"] for r in train if r["last"] is not None]
    fill = sum(known) / len(known)
    columns = list(zip(*[base(r, fill) for r in train]))
    means = [sum(c) / len(c) for c in columns]
    sds = [math.sqrt(sum((v - m) ** 2 for v in c) / len(c)) for c, m in zip(columns, means)]
    return {"fill": fill, "means": means, "sds": sds}

def features(row, prep):
    return [(v - m) / s for v, m, s in zip(base(row, prep["fill"]), prep["means"], prep["sds"])]

def clean(rows):
    seen = set()
    result = []
    for row in rows:
        key = (row["week"], row["member"])
        if key not in seen:
            seen.add(key)
            result.append({name: value for name, value in row.items() if name != "exit_survey"})
    return result

def split(rows):
    train = [r for r in rows if r["week"] <= 8]
    val = [r for r in rows if 9 <= r["week"] <= 10]
    test = [r for r in rows if r["week"] >= 11]
    return train, val, test

def raw_rows():
    rng = random.Random(4)
    rows = []
    for week in range(1, 13):
        for i in range(120):
            age = "under 30" if rng.random() < 0.4 else "30 and over"
            months = rng.randint(1, 36)
            before = rng.randint(0, 12)
            quitting = rng.random() < 0.18
            if quitting:
                last = max(0, before - rng.randint(0, 6))
            else:
                last = max(0, before + rng.randint(-3, 2))
            late = 1 if rng.random() < (0.35 if quitting else 0.12) else 0
            if quitting and months > 18 and rng.random() < 0.5:
                quitting = False
            row = {"week": week, "member": week * 1000 + i, "age": age, "months": months,
                   "before": before, "last": None if rng.random() < 0.05 else last, "late": late,
                   "exit_survey": 1 if quitting and rng.random() < 0.95 else 0,
                   "left": 1 if quitting else 0}
            rows.append(row)
            if rng.random() < 0.03:
                rows.append(dict(row))
    return rows

train, val, test = split(clean(raw_rows()))
prep = fit_prep(train)
model = train_logistic([features(r, prep) for r in train], [r["left"] for r in train])
scored = [(predict(model, features(r, prep)), r["left"]) for r in val]
points = []
diagonal = ([(0, 0), (1, 1)], "perfect")
def picture():
    return plot(points=points, lines=[diagonal], box=(0, 0.7, 0, 0.7), x="average predicted chance", y="share who left")
show(picture(), note="240 validation members. A point on the line means the predicted chance matched what happened.")
for low, high in [(0, 0.1), (0.1, 0.2), (0.2, 0.4), (0.4, 1.01)]:
    group = [(p, left) for p, left in scored if low <= p < high]
    said = sum(p for p, _ in group) / len(group)
    was = sum(left for _, left in group) / len(group)
    points.append((said, was, "a"))
    name = f"from {low} to {high}" if high <= 1 else f"of {low} or more"
    show(picture(), vars(members=len(group), predicted=round(said, 2), actual=round(was, 2)), note=f"Scores {name}: the model said {said:.0%} on average, and {was:.0%} of these {len(group)} members left.")
@end

The points sit near the line, so the chances are roughly honest. The top bin holds only 17 people, where one person moves the point by 6 percent, so don't read much into small gaps.

## The test, once

The choice is made: logistic regression. Now, and only now, the test weeks. While you're there, split the result by age band, because a call list that serves one group and ignores another is something the owner should hear about before the members notice.

@code py The call list, by group
Write `calls(rows, scores, k)`, returning the set of member ids in the top `k` of each week. Then `report(rows, chosen)`: for each age band, how many members, how many were called, the recall and the precision. Use `None` when you'd divide by zero.
== starter
import math
import random

def calls(rows, scores, k):
    # the set of member ids to call: the k highest scores in every week
    pass

def report(rows, chosen):
    # {age: {"members": ..., "called": ..., "recall": ..., "precision": ...}}
    pass

def sigmoid(z):
    if z >= 0:
        return 1 / (1 + math.exp(-z))
    e = math.exp(z)
    return e / (1 + e)

def predict(model, x):
    w, b = model
    return sigmoid(sum(wj * xj for wj, xj in zip(w, x)) + b)

def train_logistic(X, y, lr=0.5, steps=200):
    w = [0.0] * len(X[0])
    b = 0.0
    n = len(X)
    for _ in range(steps):
        errors = [predict((w, b), x) - t for x, t in zip(X, y)]
        w = [wj - lr * sum(e * x[j] for e, x in zip(errors, X)) / n for j, wj in enumerate(w)]
        b -= lr * sum(errors) / n
    return w, b

def base(row, fill):
    last = fill if row["last"] is None else row["last"]
    return [last, row["before"] - last, row["months"], row["late"], 1 if row["last"] is None else 0]

def fit_prep(train):
    known = [r["last"] for r in train if r["last"] is not None]
    fill = sum(known) / len(known)
    columns = list(zip(*[base(r, fill) for r in train]))
    means = [sum(c) / len(c) for c in columns]
    sds = [math.sqrt(sum((v - m) ** 2 for v in c) / len(c)) for c, m in zip(columns, means)]
    return {"fill": fill, "means": means, "sds": sds}

def features(row, prep):
    return [(v - m) / s for v, m, s in zip(base(row, prep["fill"]), prep["means"], prep["sds"])]

def clean(rows):
    seen = set()
    result = []
    for row in rows:
        key = (row["week"], row["member"])
        if key not in seen:
            seen.add(key)
            result.append({name: value for name, value in row.items() if name != "exit_survey"})
    return result

def split(rows):
    train = [r for r in rows if r["week"] <= 8]
    val = [r for r in rows if 9 <= r["week"] <= 10]
    test = [r for r in rows if r["week"] >= 11]
    return train, val, test

# ---- The gym's export. You don't need to change anything below this line. ----
def raw_rows():
    rng = random.Random(4)
    rows = []
    for week in range(1, 13):
        for i in range(120):
            age = "under 30" if rng.random() < 0.4 else "30 and over"
            months = rng.randint(1, 36)
            before = rng.randint(0, 12)
            quitting = rng.random() < 0.18
            if quitting:
                last = max(0, before - rng.randint(0, 6))
            else:
                last = max(0, before + rng.randint(-3, 2))
            late = 1 if rng.random() < (0.35 if quitting else 0.12) else 0
            if quitting and months > 18 and rng.random() < 0.5:
                quitting = False
            row = {"week": week, "member": week * 1000 + i, "age": age, "months": months,
                   "before": before, "last": None if rng.random() < 0.05 else last, "late": late,
                   "exit_survey": 1 if quitting and rng.random() < 0.95 else 0,
                   "left": 1 if quitting else 0}
            rows.append(row)
            if rng.random() < 0.03:
                rows.append(dict(row))
    return rows
== solution
import math
import random

def calls(rows, scores, k):
    weeks = {}
    for row, score in zip(rows, scores):
        weeks.setdefault(row["week"], []).append((score, row["member"]))
    chosen = set()
    for people in weeks.values():
        chosen |= {member for _, member in sorted(people, key=lambda p: -p[0])[:k]}
    return chosen

def report(rows, chosen):
    result = {}
    for age in {r["age"] for r in rows}:
        group = [r for r in rows if r["age"] == age]
        called = [r for r in group if r["member"] in chosen]
        leavers = sum(r["left"] for r in group)
        hits = sum(r["left"] for r in called)
        result[age] = {
            "members": len(group),
            "called": len(called),
            "recall": hits / leavers if leavers else None,
            "precision": hits / len(called) if called else None,
        }
    return result

def sigmoid(z):
    if z >= 0:
        return 1 / (1 + math.exp(-z))
    e = math.exp(z)
    return e / (1 + e)

def predict(model, x):
    w, b = model
    return sigmoid(sum(wj * xj for wj, xj in zip(w, x)) + b)

def train_logistic(X, y, lr=0.5, steps=200):
    w = [0.0] * len(X[0])
    b = 0.0
    n = len(X)
    for _ in range(steps):
        errors = [predict((w, b), x) - t for x, t in zip(X, y)]
        w = [wj - lr * sum(e * x[j] for e, x in zip(errors, X)) / n for j, wj in enumerate(w)]
        b -= lr * sum(errors) / n
    return w, b

def base(row, fill):
    last = fill if row["last"] is None else row["last"]
    return [last, row["before"] - last, row["months"], row["late"], 1 if row["last"] is None else 0]

def fit_prep(train):
    known = [r["last"] for r in train if r["last"] is not None]
    fill = sum(known) / len(known)
    columns = list(zip(*[base(r, fill) for r in train]))
    means = [sum(c) / len(c) for c in columns]
    sds = [math.sqrt(sum((v - m) ** 2 for v in c) / len(c)) for c, m in zip(columns, means)]
    return {"fill": fill, "means": means, "sds": sds}

def features(row, prep):
    return [(v - m) / s for v, m, s in zip(base(row, prep["fill"]), prep["means"], prep["sds"])]

def clean(rows):
    seen = set()
    result = []
    for row in rows:
        key = (row["week"], row["member"])
        if key not in seen:
            seen.add(key)
            result.append({name: value for name, value in row.items() if name != "exit_survey"})
    return result

def split(rows):
    train = [r for r in rows if r["week"] <= 8]
    val = [r for r in rows if 9 <= r["week"] <= 10]
    test = [r for r in rows if r["week"] >= 11]
    return train, val, test

# ---- The gym's export. You don't need to change anything below this line. ----
def raw_rows():
    rng = random.Random(4)
    rows = []
    for week in range(1, 13):
        for i in range(120):
            age = "under 30" if rng.random() < 0.4 else "30 and over"
            months = rng.randint(1, 36)
            before = rng.randint(0, 12)
            quitting = rng.random() < 0.18
            if quitting:
                last = max(0, before - rng.randint(0, 6))
            else:
                last = max(0, before + rng.randint(-3, 2))
            late = 1 if rng.random() < (0.35 if quitting else 0.12) else 0
            if quitting and months > 18 and rng.random() < 0.5:
                quitting = False
            row = {"week": week, "member": week * 1000 + i, "age": age, "months": months,
                   "before": before, "last": None if rng.random() < 0.05 else last, "late": late,
                   "exit_survey": 1 if quitting and rng.random() < 0.95 else 0,
                   "left": 1 if quitting else 0}
            rows.append(row)
            if rng.random() < 0.03:
                rows.append(dict(row))
    return rows
== tests
train, val, test = split(clean(raw_rows()))
prep = fit_prep(train)
model = train_logistic([features(r, prep) for r in train], [r["left"] for r in train])
scores = [predict(model, features(r, prep)) for r in test]
chosen = calls(test, scores, 30)
check("30 calls in each of 2 weeks", len(chosen), 60)
found = sum(r["left"] for r in test if r["member"] in chosen)
check("leavers reached on test", found, 20)
r = report(test, chosen)
u, o = r["under 30"], r["30 and over"]
check("group sizes", (u["members"], o["members"]), (92, 148))
check("calls per group", (u["called"], o["called"]), (21, 39))
check("recall per group", (round(u["recall"], 3), round(o["recall"], 3)), (0.7, 0.591))
check("precision per group", (round(u["precision"], 3), round(o["precision"], 3)), (0.333, 0.333))
== wrong
import math
import random

def calls(rows, scores, k):
    top = sorted(zip(scores, [r["member"] for r in rows]), key=lambda p: -p[0])[:k]
    return {member for _, member in top}

def report(rows, chosen):
    result = {}
    for age in {r["age"] for r in rows}:
        group = [r for r in rows if r["age"] == age]
        called = [r for r in group if r["member"] in chosen]
        leavers = sum(r["left"] for r in group)
        hits = sum(r["left"] for r in called)
        result[age] = {
            "members": len(group),
            "called": len(called),
            "recall": hits / leavers if leavers else None,
            "precision": hits / len(called) if called else None,
        }
    return result

def sigmoid(z):
    if z >= 0:
        return 1 / (1 + math.exp(-z))
    e = math.exp(z)
    return e / (1 + e)

def predict(model, x):
    w, b = model
    return sigmoid(sum(wj * xj for wj, xj in zip(w, x)) + b)

def train_logistic(X, y, lr=0.5, steps=200):
    w = [0.0] * len(X[0])
    b = 0.0
    n = len(X)
    for _ in range(steps):
        errors = [predict((w, b), x) - t for x, t in zip(X, y)]
        w = [wj - lr * sum(e * x[j] for e, x in zip(errors, X)) / n for j, wj in enumerate(w)]
        b -= lr * sum(errors) / n
    return w, b

def base(row, fill):
    last = fill if row["last"] is None else row["last"]
    return [last, row["before"] - last, row["months"], row["late"], 1 if row["last"] is None else 0]

def fit_prep(train):
    known = [r["last"] for r in train if r["last"] is not None]
    fill = sum(known) / len(known)
    columns = list(zip(*[base(r, fill) for r in train]))
    means = [sum(c) / len(c) for c in columns]
    sds = [math.sqrt(sum((v - m) ** 2 for v in c) / len(c)) for c, m in zip(columns, means)]
    return {"fill": fill, "means": means, "sds": sds}

def features(row, prep):
    return [(v - m) / s for v, m, s in zip(base(row, prep["fill"]), prep["means"], prep["sds"])]

def clean(rows):
    seen = set()
    result = []
    for row in rows:
        key = (row["week"], row["member"])
        if key not in seen:
            seen.add(key)
            result.append({name: value for name, value in row.items() if name != "exit_survey"})
    return result

def split(rows):
    train = [r for r in rows if r["week"] <= 8]
    val = [r for r in rows if 9 <= r["week"] <= 10]
    test = [r for r in rows if r["week"] >= 11]
    return train, val, test

# ---- The gym's export. You don't need to change anything below this line. ----
def raw_rows():
    rng = random.Random(4)
    rows = []
    for week in range(1, 13):
        for i in range(120):
            age = "under 30" if rng.random() < 0.4 else "30 and over"
            months = rng.randint(1, 36)
            before = rng.randint(0, 12)
            quitting = rng.random() < 0.18
            if quitting:
                last = max(0, before - rng.randint(0, 6))
            else:
                last = max(0, before + rng.randint(-3, 2))
            late = 1 if rng.random() < (0.35 if quitting else 0.12) else 0
            if quitting and months > 18 and rng.random() < 0.5:
                quitting = False
            row = {"week": week, "member": week * 1000 + i, "age": age, "months": months,
                   "before": before, "last": None if rng.random() < 0.05 else last, "late": late,
                   "exit_survey": 1 if quitting and rng.random() < 0.95 else 0,
                   "left": 1 if quitting else 0}
            rows.append(row)
            if rng.random() < 0.03:
                rows.append(dict(row))
    return rows
== hint
This is the same per-week sorting as `precision_at_k`, keeping member ids in place of labels.
== hint
Recall divides by the leavers in the group. Precision divides by the number called in the group.
== why
On test the model reaches 20 leavers in 60 calls, against 19 for the drop rule. Calls reach both age bands at similar rates with the same precision. Recall is 70% for under 30 and 59% for the rest, from 10 and 22 leavers, too few to say the gap is real. Keep watching it.
@end

@predict py The stumps reached 23 leavers on test and your choice reached 20. What should the report say?
validation = {"logistic": 23, "stumps": 24}
test = {"logistic": 20, "stumps": 23}
chosen = "logistic"   # fixed before the test was opened
print(chosen, test[chosen])
== options
logistic 20
stumps 23
stumps 24
== output
logistic 20
== why
The number you report belongs to the model you chose **before** looking. If you switch to the winner on test, the test has become a second validation set and 23 no longer estimates anything. You can note that stumps are worth comparing again on new weeks.
@end

@quiz The list works as measured. Will 30 calls a week keep more members?
- Yes, since the calls reach people who are about to leave | Reaching them isn't the same as changing their minds. Some will leave whatever you say.
+ The model can't say. Call a random part of the list and leave the rest, then compare who renews | Right. The model predicts who leaves. Only trying the calls shows what calls do.
- Yes, if precision stays above the base rate | That shows the ranking works, and nothing about the effect of a phone call.
- No, models can't influence behaviour | The call might well help. You haven't measured it.
@end

@open Write the note to the gym owner. Include what the model does, how good it is, what it can't do and how you'll watch it.
== model
Each Monday you get 30 names from the members due that week, ordered by how likely they are not to renew. In our last two test weeks about **1 call in 3** reached someone who did leave. Calling at random would have been about 1 in 7.

Be aware: a simple list, "whose visits dropped most", did almost as well (19 leavers in 60 calls, against 20). The model is worth keeping only if it stays ahead.

It does **not** tell you why someone is leaving, or whether a call will change anything. To find out, we'd leave a random third of each list uncalled for two months and compare renewals. Don't use the scores for prices or to refuse anyone.

It was built on 8 weeks of data and tested on 2, so it has never seen January or summer. Both age bands were reached at similar rates, on small numbers. Each week I'll check the inputs (missing visit counts, how visits are spread), count how many on last week's list left, and compare with the simple rule. If the door system changes or the model falls behind the rule for a month, we go back to the rule.
== rubric
- Gives the result in the owner's terms, against a comparison
- Says the model barely beats the simple rule
- Says it predicts leaving, not whether a call helps, and how to find out
- States limits of the data
- Says what is checked, how often, and when to fall back
@end

@why Why the order matters more than the model
You tried two models and they were one call apart. A leak, a random split or a second look at test would each have changed the result far more, and all of them in the flattering direction. That's why interviewers and good teams ask how you got a number before they ask which algorithm made it. The discipline costs some speed and often a less impressive score.
@end

@deep What would come next
Two test weeks are 60 calls, and 20 of 60 could easily have been 15 or 26. A longer history would let you repeat the split at several dates, training on the past each time, and report the range. Members also renew month after month, so in real data the same person appears in training and test. That's allowed when you predict the future for existing members, and you should check new members separately.
@end

@ask
? Only 20 against 19. Did I waste my time?
No. You now know how little these columns can say, which saves the gym from buying something fancier for the wrong reason. Better columns, such as classes booked and then missed, may help more than any model.
? Should I retrain on training plus validation before the final test?
Many teams do, after the choice is fixed. Decide that beforehand. Here the model was trained on weeks 1 to 8 so that the numbers match the exercises.
@end

@card Precision at k: what is it, and when is it the right metric? :: The share of the top k ranked cases that are positive. Use it when you can only act on k of them.
@card Your chosen model loses to another one on the test set. What do you do? :: Report the chosen model's score. Switching turns the test set into validation.
@card A churn model ranks well. What does that not tell you? :: Whether contacting those people changes what they do. That needs a comparison with some left uncontacted.
