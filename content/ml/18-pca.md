---
title: Fewer columns, most of the spread
goal: Project data onto its main directions and say what is lost.
min: 30
needs: ml/linear-regression, ml/clustering
---
A gym records each member's height in centimetres, arm span in centimetres and weight. Arm span is close to height for most people, so the two columns say nearly the same thing. With 3 columns that hardly matters. With 300 columns, many of them repeating each other, plots are impossible and every method does a lot of work on copies.

**Principal component analysis**, or PCA, replaces your columns with a few new ones, each a weighted mix of the old, chosen to keep as much of the spread as possible.

## A direction and a shadow

Take three points: (-2, -1), (0, 0) and (2, 1). They lie on one straight line. So one number per point, its position along that line, is enough to say where each one is.

A **direction** is a vector of length 1. The length of a vector is the square root of the sum of its squares, so you make any vector into a direction by dividing it by its length. The line here goes 2 across for 1 up. The vector (2, 1) has length \( \sqrt{5} \approx 2.236 \), and dividing gives (0.894, 0.447).

The position of a point along a direction is the **dot product** you used in linear regression: multiply matching places and add. This is called **projecting** the point, and the result is its **score**.

@walk text Turning two columns into one
== step
| direction = (0.894, 0.447)
| point = (2, 1)
The direction has length 1, so a dot product with it measures distance along it.
== step
| score = 2.236
| ask: What is the score of (-2, -1)? :: -2.236 | 2.236 | 0
2 × 0.894 + 1 × 0.447 = 2.236.
== step
| scores = -2.236, 0, 2.236
The other two points give -2.236 and 0. Each point is now one number.
== step
| rebuilt = (2, 1)
To go back, multiply the score by the direction: 2.236 × (0.894, 0.447) = (2, 1). Nothing was lost, because the points were on the line.
@end

## Centre first

The scores are measured from (0, 0). Real data sits far from there: heights are around 170, not around 0. So PCA first **centres** the data: from every column it subtracts that column's mean. The cloud of points moves so its middle is at (0, 0), and its shape doesn't change.

Now measure how spread out the scores are with the **variance**, which you met when standardising: the average squared distance from the mean. After centring, the mean score is 0, so the variance is the average of the squared scores. In the example it's \( (5 + 0 + 5) / 3 \approx 3.33 \).

For points that aren't on one line, different directions keep different amounts. Here the direction turns, and each point drops at a right angle onto it.

@viz Turning the line to find the widest shadow
The blue points are the data, already centred. The second colour marks where each lands on the line.
== draw
import math
pts = [(-3, -2), (-2, -0.5), (-1, -1), (0, 0.5), (1, 0), (2, 2), (3, 1)]
total = sum(x*x + y*y for x, y in pts) / len(pts)
def frame(deg):
    d = (math.cos(math.radians(deg)), math.sin(math.radians(deg)))
    scores = [x*d[0] + y*d[1] for x, y in pts]
    feet = [(s*d[0], s*d[1]) for s in scores]
    kept = sum(s*s for s in scores) / len(scores)
    lines = [([(-4*d[0], -4*d[1]), (4*d[0], 4*d[1])], "", "hi")] + [[p, f] for p, f in zip(pts, feet)]
    dots = [(x, y, "a") for x, y in pts] + [(x, y, "b") for x, y in feet]
    return plot(points=dots, lines=lines, box=(-4, 4, -4, 4), x="column 1", y="column 2"), kept
notes = {90: "Straight up. Only the second column counts, and much of the spread is lost.", 135: "Across the cloud. The landing spots bunch together and the dropped lines are long. This is nearly the worst choice.", 0: "Flat. This keeps only the first column.", 60: "Better, the landing spots are further apart."}
for deg in (135, 90, 60, 0):
    pic, kept = frame(deg)
    show(pic, vars(angle=deg, kept=round(kept, 2), share=f"{100*kept/total:.0f}%"), note=notes[deg])
best = max(range(0, 180), key=lambda a: frame(a)[1])
pic, kept = frame(best)
show(pic, vars(angle=best, kept=round(kept, 2), share=f"{100*kept/total:.0f}%"), note="The widest shadow of all. The squared lengths of the dropped lines also add up to the least here, and that's no accident.", ask=("This line keeps the most variance. What about the squared lengths of the dropped lines, added up?", ["it's the smallest of any angle", "it's the largest of any angle", "it has nothing to do with the angle"]))
@end

For each point, the distance from (0, 0) is fixed. It splits into a part along the line and a part at a right angle to it, and by Pythagoras, \( \text{distance}^2 = \text{kept}^2 + \text{lost}^2 \). Averaged over all points, **total variance = kept + lost**. So keeping the most is the same as losing the least.

@rule What PCA does
1. **Centre:** subtract each column's mean. Scale too if the units differ.
2. The **first component** is the direction whose scores have the largest variance.
3. The **second component** is the direction with the largest variance among those at right angles to the first, and so on.
4. The **explained variance ratio** of a component is the variance of its scores divided by the total variance, which is the sum of the column variances.
@end

Libraries often divide by one less than the number of rows when they compute a variance. This lesson divides by the number of rows. The directions and the ratios come out the same.

@predict py The data is centred. How much of the spread does this direction keep?
points = [(3, 1), (-3, -1), (1, -3), (-1, 3)]
direction = (1, 0)

scores = [x * direction[0] + y * direction[1] for x, y in points]
kept = sum(s * s for s in scores) / len(points)
total = sum(x * x + y * y for x, y in points) / len(points)
print(scores, kept / total)
== output
[3, -3, 1, -1] 0.5
== why
The direction (1, 0) reads off the first column: 3, -3, 1 and -1. Their squares average 5. The total is (10 + 10 + 10 + 10) / 4 = 10, so it keeps half. These four points are the corners of a tilted square, and every direction through it keeps exactly half, so there's no main direction to find.
@end

@code py Centre, project, measure
Write `centre`, which subtracts each column's mean, and `share_kept`, which returns the fraction of the total variance that a direction keeps. The direction you're given may not have length 1.
== starter
import math

def centre(rows):
    pass

def share_kept(rows, direction):
    pass
== solution
import math

def centre(rows):
    means = [sum(column) / len(rows) for column in zip(*rows)]
    return [[v - m for v, m in zip(row, means)] for row in rows]

def share_kept(rows, direction):
    centred = centre(rows)
    length = math.sqrt(sum(d * d for d in direction))
    unit = [d / length for d in direction]
    kept = sum(sum(v * u for v, u in zip(row, unit)) ** 2 for row in centred)
    total = sum(v * v for row in centred for v in row)
    return kept / total
== tests
check("centres both columns", centre([[1, 10], [3, 20]]), [[-1.0, -5.0], [1.0, 5.0]])
check("points on a line keep everything", round(share_kept([[1, 1], [3, 2], [5, 3]], [2, 1]), 6), 1.0)
check("the length of the direction doesn't matter", round(share_kept([[1, 1], [3, 2], [5, 3]], [20, 10]), 6), 1.0)
check("a right angle to the line keeps nothing", round(share_kept([[1, 1], [3, 2], [5, 3]], [-1, 2]), 6), 0.0)
check("data far from zero", round(share_kept([[101, 50], [103, 50], [102, 49], [102, 51]], [1, 0]), 6), 0.5)
== wrong
import math
def centre(rows):
    means = [sum(c) / len(rows) for c in zip(*rows)]
    return [[v - m for v, m in zip(r, means)] for r in rows]
def share_kept(rows, direction):
    length = math.sqrt(sum(d * d for d in direction))
    unit = [d / length for d in direction]
    kept = sum(sum(v * u for v, u in zip(r, unit)) ** 2 for r in rows)
    return kept / sum(v * v for r in rows for v in r)
== hint
`zip(*rows)` gives the columns. Find each mean, then subtract it from that column's values.
== hint
Make the direction length 1 by dividing by `math.sqrt(sum(d * d for d in direction))`.
== hint
`kept` is the sum of squared scores and `total` is the sum of all squared centred values. Both would be divided by the number of rows, so you can skip that.
== why
Centring is the step that's easy to forget. Without it, the scores mostly measure how far the data is from zero, and the "widest" direction points at the middle of the cloud.
@end

## Finding the first component

Trying every angle works in 2 dimensions. In 300 there are too many. PCA uses the **covariance matrix** of the centred data: a square table with one row and one column per feature. The entry in row `j`, column `k` is the average, over all rows of data, of column `j` times column `k`.

The entry is large and positive when two features rise together, negative when one falls as the other rises, and near 0 when they're unrelated. The diagonal entries are the variances.

**Multiplying a matrix by a vector** means taking the dot product of each row of the matrix with the vector, which gives a new vector. One method for the first component, **power iteration**, does that again and again: multiply, rescale to length 1, repeat.

@walk text Power iteration on a 2 by 2 matrix
The covariance matrix has rows (3, 1) and (1, 3). Because the matrix is the same both ways round, the answer should be the diagonal.
== step
| v = (1, 0)
Start with any direction.
== step
| product = (3, 1)
| v = (0.949, 0.316)
Row one dot v is 3 × 1 + 1 × 0 = 3. Row two gives 1. Divide by the length 3.162.
== step
| product = (3.162, 1.897)
| v = (0.857, 0.514)
| ask: Where is v heading? :: (0.707, 0.707) | (0, 1) | back to (1, 0)
Multiply and rescale again. The second number is growing.
== step
| v = (0.789, 0.614)
One more round.
== step
| v = (0.707, 0.707)
After about a dozen rounds it stops moving at three decimals.
@end

Why does it work? (1, 0) is half of (1, 1) plus half of (1, -1). Multiply (1, 1) by this matrix and you get (4, 4), four times as long. Multiply (1, -1) and you get (2, -2), only twice as long. So each round the diagonal part doubles compared with the other part, and soon the other part hardly counts. In general the direction that gets stretched most is the one with the most variance.

It can fail in corner cases. A start exactly at a right angle to the answer never turns towards it, and a random start avoids that in practice. If two directions have equal variance, there's no single answer.

@code py Power iteration
Write `covariance(rows)` for data that's already centred, and `first_component(matrix, rounds)`, starting from a vector of all ones.
== starter
import math

def covariance(rows):
    pass

def first_component(matrix, rounds):
    v = [1.0] * len(matrix)
    return v
== solution
import math

def covariance(rows):
    columns = list(zip(*rows))
    return [[sum(a * b for a, b in zip(p, q)) / len(rows) for q in columns] for p in columns]

def first_component(matrix, rounds):
    v = [1.0] * len(matrix)
    for _ in range(rounds):
        product = [sum(a * b for a, b in zip(row, v)) for row in matrix]
        length = math.sqrt(sum(x * x for x in product))
        v = [x / length for x in product]
    return v
== tests
check("covariance of points on a line", covariance([[-2, -1], [0, 0], [2, 1]]), [[8/3, 4/3], [4/3, 2/3]])
check("columns that move opposite ways", covariance([[1, -1], [-1, 1]]), [[1.0, -1.0], [-1.0, 1.0]])
check("finds the steep direction", [round(x, 3) for x in first_component([[1, 0], [0, 5]], 40)], [0.0, 1.0])
check("finds the line's direction", [round(x, 3) for x in first_component([[8/3, 4/3], [4/3, 2/3]], 5)], [0.894, 0.447])
check("works with three columns", [round(x, 3) for x in first_component([[2, 0, 0], [0, 9, 0], [0, 0, 1]], 40)], [0.0, 1.0, 0.0])
== wrong
import math
def covariance(rows):
    columns = list(zip(*rows))
    return [[sum(a * b for a, b in zip(p, q)) / len(rows) for q in columns] for p in columns]
def first_component(matrix, rounds):
    v = [1.0] * len(matrix)
    for _ in range(rounds):
        v = [sum(a * b for a, b in zip(row, v)) for row in matrix]
    return v
== hint
`list(zip(*rows))` gives the columns. Each entry of the matrix is the dot product of two columns, divided by the number of rows.
== hint
Each round: take the dot product of every matrix row with `v`, then divide the result by its length.
== why
Without the rescaling, the numbers grow by the stretch factor every round. The direction is still right, but it isn't a unit vector, so your scores would be wrong, and after enough rounds the numbers overflow.
@end

For the second component, subtract from every row its part along the first (score times direction), then run the same method on what's left.

## What you get, and what you give up

Keep the first `k` components and each row becomes `k` scores. To rebuild a row, add up each score times its direction, then add the means back. The part you can't rebuild is the variance you didn't keep.

The means and the directions are learned numbers, like a scaler's minimum and maximum. Fit them on training data and reuse them on validation, test and live data.

@code py Compress and rebuild
`means` and `direction` were fitted on training data. Compress each new row to one score, then rebuild it. Return the list of rebuilt rows.
== starter
def rebuild(rows, means, direction):
    pass
== solution
def rebuild(rows, means, direction):
    result = []
    for row in rows:
        score = sum((v - m) * d for v, m, d in zip(row, means, direction))
        result.append([m + score * d for m, d in zip(means, direction)])
    return result
== tests
u = [0.6, 0.8]
def clean(rows): return [[round(v, 6) for v in r] for r in rows]
check("a row on the line comes back whole", clean(rebuild([[13, 24]], [10, 20], u)), [[13.0, 24.0]])
check("a row off the line loses its sideways part", clean(rebuild([[9, 27]], [10, 20], u)), [[13.0, 24.0]])
check("uses the training means, not the new rows' means", clean(rebuild([[10, 20], [10, 20]], [0, 0], [1.0, 0.0])), [[10.0, 0.0], [10.0, 0.0]])
== wrong
def rebuild(rows, means, direction):
    means = [sum(c) / len(rows) for c in zip(*rows)]
    out = []
    for row in rows:
        score = sum((v - m) * d for v, m, d in zip(row, means, direction))
        out.append([m + score * d for m, d in zip(means, direction)])
    return out
== wrong
def rebuild(rows, means, direction):
    out = []
    for row in rows:
        score = sum(v * d for v, d in zip(row, direction))
        out.append([score * d for d in direction])
    return out
== hint
Centre the row with the given means before the dot product.
== hint
The rebuilt value in each column is that column's mean plus score times that column's part of the direction.
== why
Rows that differ only at a right angle to the direction get the same score, so they're rebuilt the same. That difference is what one component throws away. Averaging the squared gap between rows and rebuilt rows tells you how much you lost.
@end

Three warnings come with every PCA.

**Units matter.** PCA centres but doesn't scale for you.

@predict py Which column does each direction belong to?
import math

heights_m = [1.60, 1.70, 1.80]
salaries = [30000, 50000, 40000]

def variance(xs):
    mean = sum(xs) / len(xs)
    return sum((x - mean) ** 2 for x in xs) / len(xs)

total = variance(heights_m) + variance(salaries)
print(round(variance(salaries) / total, 4))
== options
0.5
1.0
0.6667
== output
1.0
== why
The heights have a variance under 0.01 and the salaries one in the tens of millions. The direction (0, 1), salary alone, already keeps practically all the variance, so PCA would report it as the first component and height would vanish. Measure salary in lakhs and the answer changes, which is why you standardise first when units differ.
@end

**It doesn't pick columns.** A component is a mix of all of them, such as 0.7 × height + 0.7 × arm span. You still have to measure both. Its name is your guess, and its sign is arbitrary: (0.89, 0.45) and (-0.89, -0.45) describe the same line.

**Spread isn't usefulness.** PCA never looks at the label. It also only finds straight directions, so it can't unroll a curve.

@quiz A factory's sensors vary a lot with room temperature, which has nothing to do with faults. Faults show as a tiny change in one vibration reading. You standardise, keep the top 2 of 40 components and train a fault detector. What's the risk?
- None, PCA keeps the important information | It keeps the most spread. Nothing in it knows what you're trying to predict.
+ The fault signal may be in a direction with little variance, which was thrown away | Compare validation scores with and without PCA, or keep more components.
- PCA will overfit to the fault labels | PCA is never shown the labels, so it can't fit them.
@end

@quiz In a 2D PCA plot of customers, two dots nearly touch. The two components together explain 41% of the variance. What can you say?
- The two customers are nearly identical | 59% of the spread isn't in the picture. They could differ a lot along directions you can't see.
+ They're close in these two directions and may be far apart in others | Distances in the plot can only be smaller than the real ones, never larger.
- The plot is wrong and should be thrown away | It's a true shadow of the data, and useful if you read it as one.
@end

On your own machine you'd use NumPy, which isn't available on this site. It gets all the components at once with a method called the singular value decomposition:

```py
import numpy as np

mean = X_train.mean(axis=0)
_, _, components = np.linalg.svd(X_train - mean, full_matrices=False)
scores = (X_new - mean) @ components[:2].T   # first two components
```

@ask
? How many components should I keep?
For a plot, 2 or 3. For a model, treat the number as a setting and choose it on validation data. A common starting point is enough to explain something like 90 or 95% of the variance.
? Is this the same as the line from linear regression?
No. Regression predicts one column and measures errors straight up and down. PCA treats all columns alike and measures the gap at a right angle to the line.
? Does it help before clustering?
Often, when there are many columns: distances get less noisy and everything runs faster. Check that the groups still make sense.
@end

@card What is the first principal component? :: The direction, after centring, along which the data's scores have the largest variance.
@card What does PCA do to your data before anything else? :: Centres each column by subtracting its mean. It does not scale them for you.
@card Why can PCA throw away what you need? :: It keeps the most spread and never looks at the label.
