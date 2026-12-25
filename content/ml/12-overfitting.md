---
title: Memorising and missing the point
goal: Tell underfitting from overfitting by the errors, and pick a fix that matches.
min: 25
needs: ml/splits, ml/linear-regression
---
A cycle courier wants to predict how many minutes a ride takes from its length in kilometres. Here is a model that never gets a past ride wrong. Guess how it does on new ones.

@predict py Zero error on training. What about new rides?
train = {2: 9, 3: 12, 5: 21, 8: 33}
new = {4: 16, 6: 25}

def predict(km):
    return train.get(km, 0)

def mean_error(rides):
    errors = [abs(predict(km) - minutes) for km, minutes in rides.items()]
    return sum(errors) / len(errors)

print(mean_error(train))
print(mean_error(new))
== options
0.0\n20.5
0.0\n0.0
0.0\n4.5
== output
0.0
20.5
== why
`train.get(km, 0)` looks the ride up and answers 0 when it isn't there. Every past ride is there, so the training error is 0. Neither new ride is, so the model says 0 minutes for both, and the errors are 16 and 25.

This model has stored the examples and learned nothing about rides. Real models can do a milder version of the same thing.
@end

## Two ways to fail

You already hold some data back and measure the error on it, the **validation error**. Put it next to the **training error** and two different failures show up.

A model **underfits** when both errors are poor. It hasn't picked up the pattern, even on the rows it was fitted to. A model **overfits** when the training error is good and the validation error is much worse. It has fitted details that belong to those particular rows and don't repeat.

Those details are called **noise**: the part of a label that the inputs can't explain. Two rides of the same length take different times because of a red light or a headwind.

What decides which failure you get is often **capacity**: how many different shapes a model can take. A straight line has little. In the linear regression lesson you added a column of x squared so that the same method could bend. Keep adding columns (x cubed, x to the fourth, and so on) and the curve can bend more. The highest power you include is the **degree** of the polynomial.

@viz Degrees 1, 3 and 9 on the same ten points
There are two kinds of dot, training points and validation points. The line is the fitted model.
== draw
import math
xs = [-1 + 2 * i / 9 for i in range(10)]
ys = [0.18, -0.36, -0.98, -1.03, -0.6, 0.34, 0.59, 0.64, 0.77, 0.17]
vx = [-0.9 + 1.8 * i / 8 for i in range(9)]
vy = [-0.29, -1.13, -0.97, -0.64, -0.38, 0.76, 1.06, 1.5, 0.48]

def solve(A, b):
    n = len(b)
    M = [row + [v] for row, v in zip(A, b)]
    for c in range(n):
        p = max(range(c, n), key=lambda r: abs(M[r][c]))
        M[c], M[p] = M[p], M[c]
        for r in range(n):
            if r != c:
                f = M[r][c] / M[c][c]
                M[r] = [a - f * q for a, q in zip(M[r], M[c])]
    return [M[i][n] / M[i][i] for i in range(n)]

def fit(degree):
    rows = [[x ** j for j in range(degree + 1)] for x in xs]
    A = [[sum(r[i] * r[j] for r in rows) for j in range(degree + 1)] for i in range(degree + 1)]
    b = [sum(r[i] * y for r, y in zip(rows, ys)) for i in range(degree + 1)]
    return solve(A, b)

def pred(w, x):
    return sum(c * x ** j for j, c in enumerate(w))

def mse(w, px, py):
    return sum((pred(w, x) - y) ** 2 for x, y in zip(px, py)) / len(px)

pts = [(x, y, "a") for x, y in zip(xs, ys)] + [(x, y, "b") for x, y in zip(vx, vy)]
def picture(w=None):
    line = [] if w is None else [[(-1 + i / 50, max(-2, min(2, pred(w, -1 + i / 50)))) for i in range(101)]]
    return plot(points=pts, lines=line, box=(-1, 1, -2, 2), x="x", y="y")

show(picture(), note="Ten training points and nine validation points, all made from the same wavy curve with some random noise added.")
for d, text in [(1, "A straight line can't follow the wave. **Both** errors are high, so this is underfitting."), (3, "Degree 3 can rise and fall. It misses each point a little, and it does well on points it never saw."), (9, "Degree 9 has ten weights for ten points, so it passes through every training point. Training error is zero and validation error has gone back up. This is overfitting.")]:
    w = fit(d)
    extra = {}
    if d == 9:
        extra = dict(ask=("Degree 9 can pass through all ten training points. What happens to the validation error, compared with degree 3?", ["it gets worse", "it gets better", "it stays the same"]))
    show(picture(w), vars(degree=d, train_mse=round(mse(w, xs, ys), 3), validation_mse=round(mse(w, vx, vy), 3)), note=text, **extra)
@end

@rule Reading the two errors
Look at the training error first, then at the gap.

| Training error | Validation error | Diagnosis |
|---|---|---|
| poor | poor, about the same | underfit |
| good | much worse | overfit |
| good | good, a little worse | about right |
| poor | much worse still | both at once |

"Poor" and "good" need something to compare with: a baseline, what a person manages, or the noise you can't remove. "Much worse" means worse by enough to matter for the decision the model feeds.
@end

A small gap is normal. The model was fitted to the training rows, so it will nearly always do a bit better on them.

@sort Name the diagnosis. The errors are mean squared errors, and the noise alone accounts for about 0.06.
== buckets
Underfit
Overfit
About right
== items
1 train 0.26, validation 0.27 | Both are far above the noise level of 0.06. The tiny gap doesn't rescue it.
2 train 0.001, validation 0.45 | Training error below the noise level means the model has fitted the noise, and validation shows the price.
3 train 0.059, validation 0.067 | There is a gap, but both errors are close to what the noise allows.
1 train 0.31, validation 0.30 | Validation can come out slightly better than training by luck. Both are poor.
2 train 0.00, validation 1.23 | A perfect score on training and a bad one on new data.
== why
A gap alone doesn't make a diagnosis. The third row has a gap and is fine, and the first has almost none and is badly wrong.
@end

## Capacity you can turn with one number

Polynomial degree is one capacity dial. Here's another, on a model you can write in four lines. To predict the value at `x`, find the `k` training points whose x is closest, and average their y values. This is called **k nearest neighbours**, and you'll meet its classifying cousin two lessons from now.

With `k = 1` the model copies the nearest training point, so it can make very jagged shapes. With `k` equal to the whole training set it gives the same average everywhere.

@code py Measure both errors for several k
`knn(train, x, k)` is written for you. Write `curve(train, valid, ks)` that returns one tuple `(k, train_mse, valid_mse)` for each `k`, with both errors rounded to 2 decimals. Then write `best_k(rows)`, which picks the `k` you'd ship from those tuples.

Data points are `(x, y)` pairs. MSE is the mean of the squared errors.
== starter
def knn(train, x, k):
    near = sorted(train, key=lambda p: abs(p[0] - x))[:k]
    return sum(y for _, y in near) / k

def curve(train, valid, ks):
    return []

def best_k(rows):
    return None
== solution
def knn(train, x, k):
    near = sorted(train, key=lambda p: abs(p[0] - x))[:k]
    return sum(y for _, y in near) / k

def mse(train, data, k):
    return sum((knn(train, x, k) - y) ** 2 for x, y in data) / len(data)

def curve(train, valid, ks):
    return [(k, round(mse(train, train, k), 2), round(mse(train, valid, k), 2)) for k in ks]

def best_k(rows):
    return min(rows, key=lambda row: row[2])[0]
== tests
train = [(1,12),(2,15),(3,13),(4,19),(5,18),(6,24),(7,22),(8,27),(9,26),(10,31),(11,29),(12,34)]
valid = [(1.4,13),(2.6,15),(4.4,18),(5.6,21),(7.4,24),(8.6,26),(10.4,30),(11.6,32)]
rows = curve(train, valid, [1, 3, 5, 9, 12])
check("one row for each k", len(rows), 5)
check("k = 1 copies the training data", rows[0], (1, 0.0, 3.0))
check("k = 3", rows[1], (3, 5.09, 1.1))
check("k = 12 predicts one average everywhere", rows[4], (12, 47.58, 41.25))
check("picks by validation error", best_k(rows), 3)
check("picks by validation error on other rows", best_k([(1, 0.0, 9.0), (4, 2.0, 3.0), (8, 5.0, 6.0)]), 4)
== wrong
def knn(train, x, k):
    near = sorted(train, key=lambda p: abs(p[0] - x))[:k]
    return sum(y for _, y in near) / k

def mse(train, data, k):
    return sum((knn(train, x, k) - y) ** 2 for x, y in data) / len(data)

def curve(train, valid, ks):
    return [(k, round(mse(train, train, k), 2), round(mse(train, valid, k), 2)) for k in ks]

def best_k(rows):
    return min(rows, key=lambda row: row[1])[0]
== wrong
def knn(train, x, k):
    near = sorted(train, key=lambda p: abs(p[0] - x))[:k]
    return sum(y for _, y in near) / k

def mse(train, data, k):
    return sum((knn(train, x, k) - y) ** 2 for x, y in data) / len(data)

def curve(train, valid, ks):
    return [(k, round(mse(train, train, k), 2), round(mse(valid, valid, k), 2)) for k in ks]

def best_k(rows):
    return min(rows, key=lambda row: row[2])[0]
== hint
Write a helper `mse(train, data, k)`. The neighbours always come from `train`. Only the points you score change.
== hint
For the training error call `mse(train, train, k)`, and for the validation error `mse(train, valid, k)`.
== hint
`min(rows, key=lambda row: row[2])` gives the row with the lowest third item.
== why
The training error is lowest at `k = 1`, where it's exactly 0 because each point is its own nearest neighbour. Choosing by training error would always pick the most flexible model. Validation error is high at both ends and lowest at 3.
@end

## Bias and variance

Why does error go up at both ends? Imagine you could collect the training set again and again. Each time you'd get different noise, so you'd fit a slightly different model. Now look at what all those models predict at one input.

**Bias** is how far their average prediction is from the truth. It's the error that stays however many samples you average, because the family of shapes can't express the pattern. A straight line fitted to a wave has high bias.

**Variance** is how much the predictions scatter around their own average. It measures how much your model depends on which sample you happened to get. It's the same variance you computed for standard deviation: the mean squared distance from the mean.

@walk text Four training sets, one input
The true value at this input is 10. A new measurement there is noisy: it comes out as 9 or 11, equally often.
== step
| row Predictions: 7 | 9 | 11 | 9
The same kind of model was fitted to four different training sets. Each one predicts something a bit different.
== step
| average = 9
| bias = 9 - 10 = -1
The average prediction is 9. The truth is 10, so the models are 1 too low **on average**. Squared, the bias is 1.
== step
| row Distances from 9: -2 | 0 | 2 | 0
| variance = (4 + 0 + 4 + 0) / 4 = 2
Variance ignores the truth. It only asks how far each prediction is from the average of the predictions.
== step
| noise = 1
The new measurement is 1 away from the true value, either way, so its squared distance averages 1. No model can remove this.
== step
| ask: What is the average squared error over every model and every measurement? :: 4 | 3 | 1
| expected error = 1 + 2 + 1 = 4
The three parts add up. You can check it: score all four predictions against both 9 and 11, and the eight squared errors average 4.
@end

@rule Where squared error comes from
```math
\text{expected error} = \text{bias}^2 + \text{variance} + \text{noise}
```
"Expected" means averaged over all the training sets you might have drawn and all the noisy labels you might be asked to predict. This exact split is for squared error. More capacity usually lowers bias and raises variance.
@end

@viz Fit the same model to five different samples
Each line comes from a fresh sample of twelve noisy points from the same wave.
== draw
import math, random
def solve(A, b):
    n = len(b)
    M = [row + [v] for row, v in zip(A, b)]
    for c in range(n):
        p = max(range(c, n), key=lambda r: abs(M[r][c]))
        M[c], M[p] = M[p], M[c]
        for r in range(n):
            if r != c:
                f = M[r][c] / M[c][c]
                M[r] = [a - f * q for a, q in zip(M[r], M[c])]
    return [M[i][n] / M[i][i] for i in range(n)]

def fit(xs, ys, degree):
    rows = [[x ** j for j in range(degree + 1)] for x in xs]
    A = [[sum(r[i] * r[j] for r in rows) for j in range(degree + 1)] for i in range(degree + 1)]
    b = [sum(r[i] * y for r, y in zip(rows, ys)) for i in range(degree + 1)]
    return solve(A, b)

xs = [-1 + 2 * (i + 0.5) / 12 for i in range(12)]
rng = random.Random(3)
samples = [[math.sin(3 * x) + rng.gauss(0, 0.25) for x in xs] for _ in range(5)]

def lines(degree):
    result = []
    for ys in samples:
        w = fit(xs, ys, degree)
        result.append([(-1 + i / 50, max(-2, min(2, sum(c * (-1 + i / 50) ** j for j, c in enumerate(w))))) for i in range(101)])
    return result

for degree, text in [(1, "Five straight lines stay close together: **low variance**. All of them miss the wave in the same places: **high bias**."), (3, "The curves follow the wave and stay fairly close together."), (8, "Each curve chases its own twelve points. Averaged, they're near the wave, so bias is low. Any single one can be far from it: **high variance**.")]:
    show(plot(lines=lines(degree), box=(-1, 1, -2, 2), x="x", y="prediction"), vars(degree=degree), note=text)
@end

@code py Compute bias and variance
`fit(sample, x0)` takes a training sample, a list of `(x, y)` pairs, and returns that model's prediction at `x0`. Write `bias_variance(fit, samples, x0, truth)`, which returns the tuple `(bias squared, variance)` over all the samples, each rounded to 3 decimals.
== starter
def fit_mean(sample, x0):
    return sum(y for _, y in sample) / len(sample)

def fit_nearest(sample, x0):
    return min(sample, key=lambda p: abs(p[0] - x0))[1]

def bias_variance(fit, samples, x0, truth):
    return (0, 0)
== solution
def fit_mean(sample, x0):
    return sum(y for _, y in sample) / len(sample)

def fit_nearest(sample, x0):
    return min(sample, key=lambda p: abs(p[0] - x0))[1]

def bias_variance(fit, samples, x0, truth):
    preds = [fit(sample, x0) for sample in samples]
    average = sum(preds) / len(preds)
    bias_sq = (average - truth) ** 2
    variance = sum((p - average) ** 2 for p in preds) / len(preds)
    return (round(bias_sq, 3), round(variance, 3))
== tests
samples = [[(1,3),(4,9),(7,13)], [(1,1),(4,7),(7,15)], [(1,2),(4,10),(7,14)], [(1,2),(4,6),(7,12)]]
check("nearest point: little bias", bias_variance(fit_nearest, samples, 7, 14), (0.25, 1.25))
check("plain average: large bias, small variance", bias_variance(fit_mean, samples, 7, 14), (38.028, 0.583))
check("identical models have no variance", bias_variance(fit_mean, [samples[0], samples[0]], 7, 14), (32.111, 0.0))
== wrong
def fit_mean(sample, x0):
    return sum(y for _, y in sample) / len(sample)

def fit_nearest(sample, x0):
    return min(sample, key=lambda p: abs(p[0] - x0))[1]

def bias_variance(fit, samples, x0, truth):
    preds = [fit(sample, x0) for sample in samples]
    average = sum(preds) / len(preds)
    variance = sum((p - truth) ** 2 for p in preds) / len(preds)
    return (round((average - truth) ** 2, 3), round(variance, 3))
== wrong
def fit_mean(sample, x0):
    return sum(y for _, y in sample) / len(sample)

def fit_nearest(sample, x0):
    return min(sample, key=lambda p: abs(p[0] - x0))[1]

def bias_variance(fit, samples, x0, truth):
    preds = [fit(sample, x0) for sample in samples]
    average = sum(preds) / len(preds)
    bias_sq = sum((p - truth) ** 2 for p in preds) / len(preds)
    variance = sum((p - average) ** 2 for p in preds) / len(preds)
    return (round(bias_sq, 3), round(variance, 3))
== hint
Start by collecting one prediction per sample in a list.
== hint
Bias compares the **average** prediction with the truth. Variance compares **each** prediction with that average.
== why
The order of operations matters. Bias averages first and then compares with the truth. If you compare each prediction with the truth and average the squares, you get bias squared and variance added together.
@end

## What to do about it

@rule Match the fix to the diagnosis
| High variance (overfit) | High bias (underfit) |
|---|---|
| get more training data | add better features |
| use a simpler model | use a more flexible model |
| penalise large weights (next lesson) | penalise less |
| average several models (ensembles) | train longer, if it stopped early |
| stop training early | |
@end

More data is the one people reach for by reflex. To see when it helps, plot both errors against the number of training rows. That plot is a **learning curve**. These are averages over 200 random samples of the same wave:

| Training rows | Degree 1: train | Degree 1: validation | Degree 7: train | Degree 7: validation |
|---|---|---|---|---|
| 8 | 0.186 | 0.243 | 0.000 | 1.231 |
| 20 | 0.222 | 0.234 | 0.037 | 0.091 |
| 80 | 0.224 | 0.230 | 0.057 | 0.070 |
| 160 | 0.228 | 0.229 | 0.059 | 0.067 |

Degree 7 on 8 rows is badly overfitted, and data cures it. Degree 1 meets its own training error at about 0.23 and stays there.

@quiz A model has training error 0.224 and validation error 0.230. The noise level is about 0.06. Your manager offers to pay for ten times as much data. What do you say?
- Take it, since more data always helps a model | It reduces variance, and this model has almost none. The degree 1 column shows what happens: nothing.
+ It won't help much. The model needs more capacity or better features first | Both errors are high and close together. That's bias, and more rows of the same kind can't bend a straight line.
- Take it, since the gap between 0.224 and 0.230 is overfitting | A gap that small is normal. The trouble is that both numbers are about four times the noise level.
@end

You can also plot the errors against training time, for instance after every few hundred gradient descent steps. Training error keeps falling. Validation error often falls, levels off and then creeps up, and the bottom of that curve is where you'd want to stop.

@open A colleague shows you this learning curve for a spam filter. At 1,000 messages the training error is 1% and the validation error is 14%. At 4,000 they are 3% and 9%. At 16,000 they are 4% and 6%. What's going on, and what would you try next?
== model
The model overfits: at every size it does clearly better on training data. The gap shrinks as data grows (13 points, then 6, then 2), so more data has been working. Training error rises because it gets harder to memorise more messages.

What to do depends on the target. If 6% is good enough, stop. If it needs to be 3%, more data alone won't get there, because the training error is already 4% and rising and validation can't be expected to beat it. Then I'd look for better features or a more flexible model, and check the wrong messages by hand to see whether some are mislabelled.
== rubric
- Says it is overfitting, and that the gap is closing as data grows
- Explains why training error goes up with more data
- Notices that the training error limits how far more data can take the validation error
- Proposes a next step tied to a target, or to looking at the errors
@end

@why Why the training score can't be trusted
Fitting means choosing the weights that make the training error small. So that number has been pushed down on purpose, using both the real pattern and whatever noise helped. A score that was optimised can't also be an honest estimate.

The validation rows had no say in the weights, so the gap between the two shows how much of the training score came from fitting things that don't repeat.
@end

@deep The U curve is not a law
The usual picture is that validation error falls as capacity grows, reaches a lowest point and rises again. It's a good guide for the models in this course.

Very large neural networks can behave differently. In a 2019 paper, Nakkiran and others showed **double descent**: as the model grows, test error first gets worse near the size where it can just fit the training data, and then improves again as the model grows further. They saw a similar shape as training went on longer, and found settings where more data made things worse for a while.

So "bigger always overfits" is false. Measure validation error and believe what it says.
@end

@ask
? Can a model underfit and overfit at the same time?
Yes. It can be wrong about the pattern in one region and chase noise in another. In the two errors you'd see a poor training score and a much poorer validation score.
? How do I know the noise level on real data?
Usually you don't, exactly. Rows with identical inputs and different labels give a hint, and so does asking how well a careful person does with the same inputs. Failing that, compare with your best model so far.
? Is the validation error still honest after I choose k with it?
A little less, because you picked the luckiest of several. That's why you keep a test set and look at it once, at the end.
@end

@card What do the two errors look like when a model underfits, and when it overfits? :: Underfit: training and validation both poor. Overfit: training good, validation much worse.
@card Expected squared error splits into which three parts? :: Bias squared, variance, and noise. Noise is the part no model can remove.
@card When will more data barely help? :: When the model underfits: training and validation errors are already high and close together.
