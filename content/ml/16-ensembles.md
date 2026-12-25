---
title: Forests and boosting
goal: Combine many trees in two different ways, and compare the results fairly.
min: 30
needs: ml/trees, ml/overfitting
---
One tree is unstable: change a few rows and it asks different questions. What if you grew many trees and let them vote? Start with three voters, each right 70% of the time.

@predict py How often is the majority right?
p = 0.7
all_three = p * p * p
exactly_two = 3 * p * p * (1 - p)

print("independent:", round(all_three + exactly_two, 3))
print("identical:", p)
== options
independent: 0.784\nidentical: 0.7
independent: 0.7\nidentical: 0.7
independent: 0.973\nidentical: 0.7
== output
independent: 0.784
identical: 0.7
== why
If the three make their mistakes independently, the majority is right when all three are (0.343) or exactly two are (0.441). That's 0.784, better than any one of them.

If all three are copies, they're wrong together, and voting adds nothing. A group of models is called an **ensemble**, and it helps only as far as its members err **differently**.
@end

## Random forests

So you need trees that differ. But you only have one training set. A **random forest** manufactures differences in two ways.

The first is the **bootstrap sample**. From `n` rows, draw `n` rows one at a time, putting each back before the next draw. Some rows come up twice or more, others not at all.

@walk text A bootstrap sample of six rows
== step
| row Rows: A | B | C | D | E | F
The original training set.
== step
| row Sample for tree 1: C | A | C | F | B | C
Six draws with replacement. C came up three times. D and E never did.
== step
| row Left out of tree 1: D | E
Tree 1 has never seen D or E, so it can be tested on them.
== step
| ask: Another tree gets its own six draws. Will it see the same rows? :: most likely not | yes, the draws come from the same set | yes, but in another order
| row Sample for tree 2: E | B | B | A | D | E
This tree misses C and F, so the two trees learn from different evidence.
@end

With many rows, a bootstrap sample contains about 63% of the distinct rows and misses about 37%. Those missed ones are **out of bag** for that tree. Predict each training row using only the trees that never saw it, and you get an **out-of-bag score**: an honest estimate without setting rows aside.

The second difference: at **each split**, the tree may only choose among a random few of the features. Otherwise one strong feature would sit at the top of nearly every tree, and the trees would be near copies.

@rule How a random forest works
1. For each tree, draw a bootstrap sample of the training rows.
2. Grow a deep tree on it. At every split, consider only a random subset of the features. A common choice for classification is the square root of the number of features.
3. To predict, let the trees vote, or average their numbers.

The trees don't depend on each other, so they can be grown at the same time.
@end

Deep trees have low bias and high variance. Averaging keeps the low bias and cuts the variance. Adding more trees doesn't make a forest overfit more: the score settles and further trees only cost time.

@code py Bootstrap and vote
Write `bootstrap(rows, rng)`, which returns a new list of `len(rows)` rows drawn with replacement. `rng` is a `random.Random`, and `rng.randrange(n)` gives a whole number from 0 to n - 1. Then write `vote(models, x)`: each model is a function, and you return the most common answer.
== starter
import random

def bootstrap(rows, rng):
    return rows

def vote(models, x):
    return models[0](x)
== solution
import random

def bootstrap(rows, rng):
    return [rows[rng.randrange(len(rows))] for _ in range(len(rows))]

def vote(models, x):
    answers = [model(x) for model in models]
    return max(set(answers), key=answers.count)
== tests
rows = list(range(1000))
sample = bootstrap(rows, random.Random(4))
check("same size as the data", len(sample), 1000)
check("only rows from the data", all(r in rows for r in sample), True)
check("repeats, so about 63% of rows appear", 580 < len(set(sample)) < 680, True)
check("the original is untouched", rows == list(range(1000)), True)
models = [lambda x: "low" if x < 3 else "high", lambda x: "low" if x < 5 else "high", lambda x: "low" if x < 8 else "high"]
check("majority says low", vote(models, 4), "low")
check("majority says high", vote(models, 6), "high")
== wrong
import random

def bootstrap(rows, rng):
    copy = list(rows)
    rng.shuffle(copy)
    return copy

def vote(models, x):
    answers = [model(x) for model in models]
    return max(set(answers), key=answers.count)
== hint
One draw is `rows[rng.randrange(len(rows))]`. Make `len(rows)` of them in a list comprehension.
== hint
For the vote, collect each model's answer, then `max(set(answers), key=answers.count)`.
== why
Shuffling draws **without** replacement: every row appears exactly once, so every tree would get the same data.
@end

## Boosting

The other method builds trees **one after another**, each correcting what the ones so far get wrong. It's called **gradient boosting**, and here the trees are kept shallow. A tree with a single question is a **stump**.

@rule Gradient boosting for squared error
1. Start every prediction at the mean of the labels.
2. Compute each row's **residual**: truth minus current prediction.
3. Fit a small tree to the residuals.
4. Add that tree's output, times the **learning rate**, to the predictions.
5. Go back to step 2 for the next round.
@end

@walk text Two rounds by hand, learning rate 0.5
Four houses with x = 1, 2, 3, 4 and prices 1, 7, 8, 12.
== step
| row Price: 1 | 7 | 8 | 12
| row Prediction: 7 | 7 | 7 | 7
Everyone starts at the mean, 28 / 4 = 7. The mean squared error is 15.5.
== step
| row Residual: -6 | 0 | 1 | 5
What's still missing from each prediction.
== step
| row Stump 1: -6 | 2 | 2 | 2
The best single split of the residuals is `x <= 1.5`. Each side outputs its mean residual: -6 on the left, and (0 + 1 + 5) / 3 = 2 on the right.
== step
| row Prediction: 4 | 8 | 8 | 8
Add half of the stump: 7 - 3 = 4, and 7 + 1 = 8. The error falls to 6.5.
== step
| row Residual: -3 | -1 | 0 | 4
| ask: Where will the next stump split? :: x <= 3.5, to separate the 4 | x <= 1.5 again | x <= 2.5
New residuals, from the new predictions.
== step
| row Stump 2: -1.33 | -1.33 | -1.33 | 4
The biggest thing still wrong is the last house, so this stump splits at `x <= 3.5`.
== step
| row Prediction: 3.33 | 7.33 | 7.33 | 10
Add half again. The error is now 2.5.
@end

Why "gradient"? Take the loss for one row to be half the squared error, ½(truth - prediction)². Its slope with respect to the prediction is prediction minus truth. Downhill is the opposite sign, truth minus prediction, which is the residual. So each tree is one step of gradient descent, taken on the predictions. With another loss, such as log loss, you fit each tree to that loss's negative gradient.

@code py Boost some stumps
`fit_stump(xs, targets)` returns a function that predicts from one `x`. Write `boost(xs, ys, rounds, rate)`, which returns a `predict(x)` function for the boosted model.
== starter
def fit_stump(xs, targets):
    best, best_error = None, float("inf")
    values = sorted(set(xs))
    for low, high in zip(values, values[1:]):
        t = (low + high) / 2
        left = [r for x, r in zip(xs, targets) if x <= t]
        right = [r for x, r in zip(xs, targets) if x > t]
        a, b = sum(left) / len(left), sum(right) / len(right)
        error = sum((r - a) ** 2 for r in left) + sum((r - b) ** 2 for r in right)
        if error < best_error:
            best, best_error = (t, a, b), error
    t, a, b = best
    return lambda x: a if x <= t else b

def boost(xs, ys, rounds, rate):
    start = sum(ys) / len(ys)

    def predict(x):
        return start

    return predict
== solution
def fit_stump(xs, targets):
    best, best_error = None, float("inf")
    values = sorted(set(xs))
    for low, high in zip(values, values[1:]):
        t = (low + high) / 2
        left = [r for x, r in zip(xs, targets) if x <= t]
        right = [r for x, r in zip(xs, targets) if x > t]
        a, b = sum(left) / len(left), sum(right) / len(right)
        error = sum((r - a) ** 2 for r in left) + sum((r - b) ** 2 for r in right)
        if error < best_error:
            best, best_error = (t, a, b), error
    t, a, b = best
    return lambda x: a if x <= t else b

def boost(xs, ys, rounds, rate):
    start = sum(ys) / len(ys)
    current = [start] * len(ys)
    stumps = []
    for _ in range(rounds):
        residuals = [y - p for y, p in zip(ys, current)]
        stump = fit_stump(xs, residuals)
        stumps.append(stump)
        current = [p + rate * stump(x) for p, x in zip(current, xs)]

    def predict(x):
        return start + rate * sum(stump(x) for stump in stumps)

    return predict
== tests
xs, ys = [1, 2, 3, 4], [1, 7, 8, 12]
def preds(rounds, rate):
    model = boost(xs, ys, rounds, rate)
    return [round(model(x), 2) for x in xs]
check("no rounds is the mean", preds(0, 0.5), [7.0, 7.0, 7.0, 7.0])
check("one round", preds(1, 0.5), [4.0, 8.0, 8.0, 8.0])
check("two rounds", preds(2, 0.5), [3.33, 7.33, 7.33, 10.0])
check("many rounds fit the training rows", preds(200, 0.5), [1.0, 7.0, 8.0, 12.0])
== wrong
def fit_stump(xs, targets):
    best, best_error = None, float("inf")
    values = sorted(set(xs))
    for low, high in zip(values, values[1:]):
        t = (low + high) / 2
        left = [r for x, r in zip(xs, targets) if x <= t]
        right = [r for x, r in zip(xs, targets) if x > t]
        a, b = sum(left) / len(left), sum(right) / len(right)
        error = sum((r - a) ** 2 for r in left) + sum((r - b) ** 2 for r in right)
        if error < best_error:
            best, best_error = (t, a, b), error
    t, a, b = best
    return lambda x: a if x <= t else b

def boost(xs, ys, rounds, rate):
    start = sum(ys) / len(ys)
    stumps = [fit_stump(xs, [y - start for y in ys]) for _ in range(rounds)]

    def predict(x):
        return start + rate * sum(stump(x) for stump in stumps)

    return predict
== hint
Keep a list of current predictions for the training rows. It starts as the mean, repeated.
== hint
In each round: compute residuals from the current predictions, fit a stump to them, keep it, and update the list.
== why
The residuals must be recomputed every round. If they aren't, you fit the same stump again and again and overshoot.
@end

Every round lowers the training error, so boosting **can** overfit with too many rounds. Watch validation error and stop early. A small learning rate, 0.1 or less, usually does better on new data and needs more rounds.

@sort Random forest or gradient boosting?
== buckets
Random forest
Gradient boosting
== items
1 Trees can all be trained at the same time | Each depends only on its own bootstrap sample.
2 Each tree is fitted to what the earlier ones got wrong | So it has to wait for them.
1 Mainly reduces variance | It averages deep, jumpy trees.
2 Mainly reduces bias | It starts very simple and adds detail step by step.
2 Too many trees can make validation error rise | Later rounds start fitting noise.
1 More trees stop helping but don't overfit more | The average settles.
== why
The key difference is whether a tree needs the ones before it. Averaging independent trees is often called **bagging**. Boosting is sequential.
@end

## Which features mattered

A forest is hard to read, so people ask it which features it used. Libraries often report **impurity importance**: how much each feature's splits reduced impurity, added up over all trees. It has two traps. It's computed from **training** rows, so a feature the forest used to memorise noise looks useful. And it favours features with many distinct values, such as an ID, which offer many thresholds to try.

**Permutation importance** asks a better question on held-out rows: shuffle one column, so it no longer lines up with the labels, and see how much the score drops.

@code py Permutation importance
`model(features)` returns a label. `rows` is a list of `(features, label)` pairs, with features as a tuple. Write `importance(model, rows, col, rng, repeats)`: the accuracy on `rows`, minus the average accuracy over `repeats` runs in which column `col` is shuffled with `rng.shuffle`. Don't change `rows`.
== starter
import random

def accuracy(model, rows):
    return sum(model(f) == c for f, c in rows) / len(rows)

def importance(model, rows, col, rng, repeats):
    return 0.0
== solution
import random

def accuracy(model, rows):
    return sum(model(f) == c for f, c in rows) / len(rows)

def importance(model, rows, col, rng, repeats):
    total = 0
    for _ in range(repeats):
        column = [f[col] for f, _ in rows]
        rng.shuffle(column)
        shuffled = [(f[:col] + (v,) + f[col + 1:], c) for (f, c), v in zip(rows, column)]
        total += accuracy(model, shuffled)
    return accuracy(model, rows) - total / repeats
== tests
rows = [((i, i % 7), "big" if i >= 50 else "small") for i in range(100)]
model = lambda f: "big" if f[0] >= 50 else "small"
before = list(rows)
check("shuffling the used column hurts", 0.4 < importance(model, rows, 0, random.Random(1), 20) < 0.6, True)
check("shuffling an unused column does nothing", importance(model, rows, 1, random.Random(1), 20), 0.0)
check("rows are not changed", rows == before, True)
== wrong
import random

def accuracy(model, rows):
    return sum(model(f) == c for f, c in rows) / len(rows)

def importance(model, rows, col, rng, repeats):
    total = 0
    for _ in range(repeats):
        order = list(rows)
        rng.shuffle(order)
        total += accuracy(model, order)
    return accuracy(model, rows) - total / repeats
== hint
Pull the column out into a list, shuffle that list, and build new rows with the shuffled values put back.
== hint
A new tuple with position `col` replaced is `f[:col] + (v,) + f[col + 1:]`.
== why
Shuffling whole rows changes nothing about accuracy, since each row keeps its own label. Only the one column must move. With two near-copy columns, each can look unimportant, because the model can still use the other.
@end

@why Why two methods
A single deep tree fails through variance, and a single shallow one through bias. A forest starts from the first and averages the variance away, which needs the trees to differ, hence two sources of randomness. Boosting starts from the second and removes bias a little at a time.

Forests need little tuning and are hard to get badly wrong. Boosting often scores higher and asks you to set rounds, depth and learning rate with care.
@end

@open Checkpoint. You compared four models with 5-fold cross-validation on 8,000 customers. The figures are made up. Accuracy as mean and spread across folds: always "stays" 0.800 ± 0.000, logistic regression 0.861 ± 0.008, random forest 0.874 ± 0.010, boosted trees 0.877 ± 0.012. Staff must be told why a customer was flagged. Which do you ship, and what else would you check first?
== model
All three real models clearly beat the baseline of 0.800. The forest and boosting are 0.003 apart with a spread of about 0.01, so these results don't separate them. The gap from logistic regression to either is about 0.015, which is probably real but small.

Because staff must explain each flag, I'd ship logistic regression unless that 0.015 is worth real money. Before deciding I'd compare the models fold by fold on the same folds, and use the metric the decision needs, probably recall or precision at the number of customers staff can contact, since 80% of customers stay and accuracy hides which way a model errs. I'd check calibration if probabilities are shown, confirm that no column leaks the outcome, and run the test set once at the end.
== rubric
- Compares against the baseline
- Says the forest and boosting can't be told apart given the spread
- Weighs explanation against a small gain, and commits to a choice with a reason
- Questions accuracy on an 80/20 problem and names a better metric
- Keeps the test set for one final run
@end

@deep XGBoost and tables
**XGBoost** is a widely used, heavily engineered gradient boosting system. It adds penalties on the trees, handles missing values, and is built to run fast on very large data. LightGBM and scikit-learn's histogram gradient boosting are relatives. The last one groups each feature's values into a limited number of bins, so there are far fewer thresholds to try.

On tables of rows and columns, try boosted trees or a forest before a neural network. A 2022 study of 45 data sets found tree ensembles still ahead of deep learning on tables of around 10,000 rows.
@end

@ask
? How many trees should a forest have?
As many as you can afford, up to where the out-of-bag or validation score stops moving. A few hundred is a common starting point.
? Can I boost logistic regression or other models?
Boosting works with any **weak learner**, meaning a model that's only a bit better than guessing. Trees are the usual choice because they pick up combinations of features and need no scaling.
? Why one test run if cross-validation already averaged five?
You used those five scores to choose the winner, so the winner's score is a little flattering. The test set took no part in the choice.
@end

@card What makes an ensemble better than one model? :: Its members make different mistakes, so averaging cancels some of them. Copies gain nothing.
@card Random forest and boosting: which trains trees in parallel, and what does each mainly reduce? :: The forest trains in parallel and reduces variance. Boosting is sequential and reduces bias.
@card How does permutation importance work? :: Shuffle one column in held-out rows and measure how much the score drops.
