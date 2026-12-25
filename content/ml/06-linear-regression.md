---
title: Many features, one line of code
goal: Build and check linear regression with several features from scratch.
min: 30
needs: ml/features
---
@predict py Two features, two multipliers and a starting number
w = [3, 10]
b = 5
x = [20, 2]
print(sum(wi * xi for wi, xi in zip(w, x)) + b)
== options
85
135
110
== output
85
== why
3 × 20 is 60, 10 × 2 is 20, and 5 more makes 85. Each multiplier meets the feature in the same place.
@end

That line is a whole model. Multiplying matching places of two lists and adding the results is called the **dot product**. **Linear regression** predicts a number as

```math
\text{pred} = \text{dot}(w, x) + b
```

where \( x \) is one example's vector of features, \( w \) holds one weight per feature and \( b \) is the bias. It works the same for 2 features or 2,000.

A whole data set is a list of such rows, called a **matrix**: rows are examples, columns are features. To predict for all of it, take the dot product of each row with the same `w`.

@code py Dot and predict
Write `dot(a, b)` and `predict(X, w, b)`, which returns one prediction for each row of the matrix `X`.
== starter
def dot(a, b):
    return 0

def predict(X, w, b):
    return []
== solution
def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def predict(X, w, b):
    return [dot(row, w) + b for row in X]
== tests
check("dot", dot([1, 2, 3], [4, 5, 6]), 32)
check("one prediction per row", predict([[20, 2], [30, 1]], [3, 10], 5), [85, 105])
check("three features", predict([[1, 1, 1]], [2, 3, 4], 0), [9])
== wrong
def dot(a, b):
    return sum(a) * sum(b)

def predict(X, w, b):
    return [dot(row, w) + b for row in X]
== wrong
def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def predict(X, w, b):
    return [dot(col, w) + b for col in zip(*X)]
== hint
`zip(a, b)` pairs matching places. Multiply each pair, then `sum`.
== why
`zip(*X)` would hand you columns, which is one feature across all examples. A prediction needs one example across all features: a row.
@end

## The slopes, one per weight

The slope rule from the last lesson carries over. For weight number `j` it's the mean of `2 * error * x[j]`, where `x[j]` is that weight's own feature. The bias gets the mean of `2 * error`.

@walk py Two rows, two features, by hand
== step
| X = [[2, 1], [3, 2]]
| y = [10, 17]
| w, b = [1, 2], 1
Two examples and two features, with the truths in `y`.
== step
| preds = [5, 8]
Row 1: 1×2 + 2×1 + 1 = 5. Row 2: 1×3 + 2×2 + 1 = 8.
== step
| errors = [-5, -9]
Prediction minus truth.
== step
| ask: What is the slope for the first weight? :: -37 | -23 | -14
| dw0 = -37
The first column holds 2 and 3: the mean of 2×(−5)×2 = −20 and 2×(−9)×3 = −54.
== step
| dw1 = -23
| db = -14
The second column holds 1 and 2: the mean of −10 and −36. The bias uses no column: the mean of −10 and −18.
== step
| w, b = [1.37, 2.23], 1.14
With `lr = 0.01`, each parameter moves by 0.01 times its slope, upwards because all three are negative.
@end

@code py Compute the gradient
Write `gradient(X, y, w, b)`. Return a list of slopes for the weights, and the slope for the bias.
== starter
def gradient(X, y, w, b):
    return [0] * len(w), 0
== solution
def gradient(X, y, w, b):
    n = len(X)
    errors = [sum(wi * xi for wi, xi in zip(w, row)) + b - t for row, t in zip(X, y)]
    dw = [sum(2 * e * row[j] for e, row in zip(errors, X)) / n for j in range(len(w))]
    db = sum(2 * e for e in errors) / n
    return dw, db
== tests
dw, db = gradient([[2, 1], [3, 2]], [10, 17], [1, 2], 1)
check("weight slopes", dw, [-37.0, -23.0])
check("bias slope", db, -14.0)
check("no error, no slope", gradient([[1, 1, 1]], [6], [1, 2, 3], 0), ([0.0, 0.0, 0.0], 0.0))
== wrong
def gradient(X, y, w, b):
    n = len(X)
    errors = [t - sum(wi * xi for wi, xi in zip(w, row)) - b for row, t in zip(X, y)]
    dw = [sum(2 * e * row[j] for e, row in zip(errors, X)) / n for j in range(len(w))]
    return dw, sum(2 * e for e in errors) / n
== hint
First the list of errors, one per row, as prediction minus truth.
== hint
For each `j`, go through errors and rows together and use `row[j]`.
== why
The errors are computed once and shared by every slope.
@end

## Scale, then fit

A size in square metres is around 100 and a room count around 3. The size slope would dwarf the other, and any rate safe for size would crawl for rooms. So z-score every column first, with the mean and standard deviation of the training rows.

@code py Fit with scaling
Write `fit(X, y)`, which returns a **function** that predicts for one raw row. You can make that function with `lambda row: ...`, a function without a name. Inside: z-score the columns, run 500 steps at `lr = 0.1`, and scale new rows with the saved numbers.
== starter
def fit(X, y):
    mean_y = sum(y) / len(y)
    return lambda row: mean_y
== solution
def fit(X, y):
    n, k = len(X), len(X[0])
    means = [sum(row[j] for row in X) / n for j in range(k)]
    stds = [(sum((row[j] - means[j]) ** 2 for row in X) / n) ** 0.5 or 1 for j in range(k)]
    def scale(row):
        return [(row[j] - means[j]) / stds[j] for j in range(k)]
    Z = [scale(row) for row in X]
    w, b = [0.0] * k, 0.0
    for _ in range(500):
        errors = [sum(wi * zi for wi, zi in zip(w, z)) + b - t for z, t in zip(Z, y)]
        dw = [sum(2 * e * z[j] for e, z in zip(errors, Z)) / n for j in range(k)]
        db = sum(2 * e for e in errors) / n
        w = [wj - 0.1 * d for wj, d in zip(w, dw)]
        b -= 0.1 * db
    return lambda row: sum(wi * zi for wi, zi in zip(w, scale(row))) + b
== tests
X = [[30, 1], [50, 2], [70, 2], [90, 4], [110, 3]]
y = [2 * a + 5 * r + 10 for a, r in X]
model = fit(X, y)
check("recovers the pattern on a new row", round(model([60, 3]), 1), 145.0)
check("works for another new row", round(model([100, 1]), 1), 215.0)
check("one column that never changes", round(fit([[1, 7], [2, 7], [3, 7]], [3, 5, 7])([4, 7]), 1), 9.0)
== hint
Three parts: find each column's mean and std, train on the scaled rows, and return a function that scales its row before predicting.
== hint
A std of 0 would divide by zero. `std or 1` gives 1 in that case.
== hint
The loop is your `gradient` followed by `w = [wj - 0.1 * d ...]` and `b -= 0.1 * db`.
== why
The returned function remembers the training means and standard deviations, so a single new row is scaled exactly as the training rows were.
@end

On your own computer you'd usually use NumPy, which does these sums on whole arrays at once. It isn't available here:

```py
import numpy as np
errors = X @ w + b - y          # @ takes the dot product of every row
dw = 2 * X.T @ errors / len(y)  # X.T has rows and columns swapped
```

There's also a direct algebra solution for this model, called the **normal equations**. Gradient descent is taught here because it keeps working for models that have no such solution.

## Reading the weights

A rent model has `pred = 90 * size + 3000 * rooms + 2000`. The 90 means: one more square metre changes the **prediction** by 90, with the number of rooms held the same. If the features were z-scored, a weight is the change per one standard deviation.

@predict py A z-scored model. Size has a standard deviation of 25 square metres. What does one extra square metre add?
weight_scaled, std = 2000, 25
print(weight_scaled / std)
== options
80.0
2000.0
50000.0
== output
80.0
== why
2000 is the change for 25 extra square metres, one standard deviation. One square metre is a 25th of that. To compare features' weights with each other, use the scaled ones, because raw weights depend on the units.
@end

@quiz A model for house prices gives "number of fire extinguishers" a large positive weight. What may you conclude?
+ In this data, listings with more extinguishers tended to cost more, among rows alike in the other features | That's a pattern in the data. Perhaps larger or newer buildings have more of them.
- Buying extinguishers will raise your house's price | A weight describes what goes together. It doesn't show what causes what.
- Extinguishers matter more than size, if size has a smaller raw weight | Raw weights are in different units, so their sizes can't be compared.
@end

@quiz Two columns are near copies, size measured by the owner and size measured by an agent. One run gives them weights 80 and 10, another gives 20 and 70. What's going on?
+ The data can't say how to split the credit, and both splits predict almost the same | The two weights add up to 90 either way. Since the columns move together, only the total is pinned down.
- One of the two runs has a bug | Both can be sound. A small change in the rows is enough to move the split.
- The agent's size matters more in the second run | The flats haven't changed. A single weight of a near copy isn't something to read.
@end

@quiz A rent model was trained on flats of 30 to 120 square metres. Someone asks it about a 900 square metre one. What do you say?
- The answer is reliable, because the training error was small | The training error was measured between 30 and 120. It says nothing about 900.
+ The model will print a number, but nothing in the data supports it | The line carries on for ever. Whether rents keep rising at the same rate out there is something it never saw. This is called extrapolating.
- The model will refuse, since the value is out of range | A weighted sum accepts any number. If you want a refusal, you write that check yourself.
@end

## Bending a straight line

A weighted sum can't curve. But you choose the columns. Add \( x^2 \) as a second feature and the same code fits \( w_1 x + w_2 x^2 + b \), which is a curve.

@code py Add a column
Stopping distance grows faster than speed. Using `fit`, make `line` from speed alone and `curve` from speed and speed squared. Each must accept a row in its own shape.
== starter
def fit(X, y):
    n, k = len(X), len(X[0])
    means = [sum(r[j] for r in X) / n for j in range(k)]
    stds = [(sum((r[j] - means[j]) ** 2 for r in X) / n) ** 0.5 or 1 for j in range(k)]
    scale = lambda row: [(row[j] - means[j]) / stds[j] for j in range(k)]
    Z = [scale(r) for r in X]
    w, b = [0.0] * k, 0.0
    for _ in range(3000):
        errors = [sum(a * c for a, c in zip(w, z)) + b - t for z, t in zip(Z, y)]
        w = [w[j] - 0.1 * sum(2 * e * z[j] for e, z in zip(errors, Z)) / n for j in range(k)]
        b -= 0.1 * sum(2 * e for e in errors) / n
    return lambda row: sum(a * c for a, c in zip(w, scale(row))) + b

speeds = [2, 4, 6, 8, 10, 12]
dist = [0.5 * s * s + s for s in speeds]

line = fit([[s] for s in speeds], dist)
curve = fit([[s] for s in speeds], dist)
== solution
def fit(X, y):
    n, k = len(X), len(X[0])
    means = [sum(r[j] for r in X) / n for j in range(k)]
    stds = [(sum((r[j] - means[j]) ** 2 for r in X) / n) ** 0.5 or 1 for j in range(k)]
    scale = lambda row: [(row[j] - means[j]) / stds[j] for j in range(k)]
    Z = [scale(r) for r in X]
    w, b = [0.0] * k, 0.0
    for _ in range(3000):
        errors = [sum(a * c for a, c in zip(w, z)) + b - t for z, t in zip(Z, y)]
        w = [w[j] - 0.1 * sum(2 * e * z[j] for e, z in zip(errors, Z)) / n for j in range(k)]
        b -= 0.1 * sum(2 * e for e in errors) / n
    return lambda row: sum(a * c for a, c in zip(w, scale(row))) + b

speeds = [2, 4, 6, 8, 10, 12]
dist = [0.5 * s * s + s for s in speeds]

line = fit([[s] for s in speeds], dist)
curve = fit([[s, s * s] for s in speeds], dist)
== tests
check("the curve is right at speed 9", round(curve([9, 81]), 1), 49.5)
check("the line is still a line", round(line([10]) - line([9]), 3), round(line([3]) - line([2]), 3))
check("the curve has a much smaller error", sum(abs(curve([s, s * s]) - d) for s, d in zip(speeds, dist)) < 1, True)
== wrong
def fit(X, y):
    return lambda row: 0.5 * row[0] ** 2 + row[0]

speeds = [2, 4, 6, 8, 10, 12]
line = fit([[s] for s in speeds], [])
curve = fit([[s] for s in speeds], [])
== hint
The curve's rows need two places each: `[s, s * s]`.
== why
The model is still linear in its **weights**, so the slopes and the training loop don't change at all. Only the rows do.
@end

## Check before you believe

Compare the loss with a baseline that always guesses the mean of the training labels. Then plot the errors against each feature. A shapeless scatter around 0 is what you hope for. A U shape says the model needs a curve.

@code py Checkpoint: rent estimator
Using `train`, set `guess` to the baseline prediction (the mean rent), and write `model(row)` for a raw `[size, rooms]` row. Then set `baseline_mae` and `model_mae` from the `new` flats. The model's error must be under a fifth of the baseline's.
== starter
train = [([30, 1], 9800), ([45, 1], 12100), ([55, 2], 15900), ([70, 2], 18200), ([85, 3], 22800), ([95, 3], 23900), ([110, 4], 29100), ([60, 3], 19200)]
new = [([40, 1], 11200), ([75, 3], 20900), ([100, 3], 25200), ([50, 2], 14700)]

guess = 0

def model(row):
    return guess

baseline_mae = 0
model_mae = 0
print(baseline_mae, model_mae)
== solution
train = [([30, 1], 9800), ([45, 1], 12100), ([55, 2], 15900), ([70, 2], 18200), ([85, 3], 22800), ([95, 3], 23900), ([110, 4], 29100), ([60, 3], 19200)]
new = [([40, 1], 11200), ([75, 3], 20900), ([100, 3], 25200), ([50, 2], 14700)]

n = len(train)
guess = sum(t for _, t in train) / n
means = [sum(x[j] for x, _ in train) / n for j in range(2)]
stds = [(sum((x[j] - means[j]) ** 2 for x, _ in train) / n) ** 0.5 for j in range(2)]

def scale(row):
    return [(row[j] - means[j]) / stds[j] for j in range(2)]

w, b = [0.0, 0.0], 0.0
for _ in range(1000):
    errors = [sum(a * c for a, c in zip(w, scale(x))) + b - t for x, t in train]
    w = [w[j] - 0.1 * sum(2 * e * scale(x)[j] for e, (x, _) in zip(errors, train)) / n for j in range(2)]
    b -= 0.1 * sum(2 * e for e in errors) / n

def model(row):
    return sum(a * c for a, c in zip(w, scale(row))) + b

baseline_mae = sum(abs(guess - t) for _, t in new) / len(new)
model_mae = sum(abs(model(x) - t) for x, t in new) / len(new)
print(baseline_mae, model_mae)
== tests
check("the baseline is the training mean", guess, 18875.0)
check("baseline_mae is measured on new", baseline_mae, sum(abs(18875.0 - t) for _, t in new) / 4)
check("model_mae is measured on new", model_mae, sum(abs(model(x) - t) for x, t in new) / 4)
check("the model is far better than the baseline", sum(abs(model(x) - t) for x, t in new) / 4 < baseline_mae / 5 if baseline_mae else False, True)
== wrong
train = [([30, 1], 9800), ([45, 1], 12100), ([55, 2], 15900), ([70, 2], 18200), ([85, 3], 22800), ([95, 3], 23900), ([110, 4], 29100), ([60, 3], 19200)]
new = [([40, 1], 11200), ([75, 3], 20900), ([100, 3], 25200), ([50, 2], 14700)]
guess = sum(t for _, t in train) / len(train)

def model(row):
    return guess

baseline_mae = sum(abs(guess - t) for _, t in new) / len(new)
model_mae = sum(abs(model(x) - t) for x, t in new) / len(new)
== hint
Do it in order: baseline, scaling numbers from `train`, gradient descent on the scaled rows, then the two scores on `new`.
== hint
Your `fit` from earlier does the middle part. Its rows are `[x for x, _ in train]` and its labels `[t for _, t in train]`.
== hint
`model_mae` is the mean of `abs(model(x) - t)` over `new`.
== why
The baseline's typical miss is thousands of rupees and the model's is a few hundred. Without the baseline you couldn't say whether a few hundred is good.
@end

@why Why lists of numbers and dot products
Writing features as a vector lets one function serve any number of them: nothing in your loop cares whether there are 2 or 2,000. The same multiply-and-add over many rows can also run in parallel on modern hardware, which is why libraries are built around matrices.
@end

@ask
? Do I need to learn linear algebra first?
No. For now you need the dot product and the idea of rows and columns.
? My weights differ from a library's. Is that a bug?
Check the scaling first, since weights depend on it. With near-copy columns, very different weights can give the same predictions.
@end

@card What is a dot product? :: Multiply matching places of two lists and add the results.
@card What does a weight mean? :: The change in prediction per one unit of that feature, the others held fixed. It isn't proof of cause.
@card How does linear regression fit a curve? :: Add columns such as x squared. The model stays linear in its weights.
