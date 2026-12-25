---
title: Asking questions of the data
goal: Grow a decision tree by choosing each split from the data, and keep it from memorising.
min: 28
needs: ml/metrics, ml/overfitting
---
A repair shop wants to guess whether a bike needs a new chain. A mechanic might ask: has it done more than 2,000 km? If so, is it ridden in winter? A **decision tree** is a model made of questions like these, and the training data chooses the questions.

Each question sits in a **node**. It has the form "is this feature at most t?", where `t` is a threshold. A yes goes left, a no goes right, and at the end you reach a **leaf**, which holds an answer: the most common class among the training rows that landed there.

So the whole job is choosing the questions. What makes one better than another?

@quiz A node holds 10 bikes, 5 that needed a chain and 5 that didn't. Which question helps most?
- Left gets 4 yes and 1 no, right gets 1 yes and 4 no | A good split: each side now leans clearly one way. But another option finishes one side completely.
+ Left gets 5 yes and 2 no, right gets 0 yes and 3 no | By the usual measure this wins, narrowly. The right side needs no more questions, and the next section shows the sum.
- Left gets 3 yes and 3 no, right gets 2 yes and 2 no | Both sides are still half and half. You've learned nothing.
@end

## Measuring how mixed a group is

You want a number that is 0 when a group is all one class and largest when it's evenly mixed. The usual one is **Gini impurity**: take each class's share, square it, add the squares, and subtract from 1.

@rule Scoring a split
For a group where the classes have shares p,

```math
\text{gini} = 1 - \sum p^2
```

The sign Σ means "add up, over all the classes". A split makes two child groups. Its score is

```math
\frac{n_{left}}{n} \times gini_{left} + \frac{n_{right}}{n} \times gini_{right}
```

where `n` is the number of rows in the parent. **The lowest score wins.**
@end

The weighting by size matters. Without it, a split that peels off one row into a perfectly pure group would look wonderful.

@walk text Comparing the two good splits
The parent has 5 yes and 5 no.
== step
| parent = 1 - (0.5² + 0.5²) = 0.5
Half and half is the worst case for two classes.
== step
| row Split A: left 4 yes 1 no | right 1 yes 4 no
| A_child = 1 - (0.8² + 0.2²) = 0.32
Both children have this same impurity.
== step
| A = 0.5 * 0.32 + 0.5 * 0.32 = 0.32
Each child holds half the rows, so each counts for half.
== step
| row Split B: left 5 yes 2 no | right 0 yes 3 no
| B_left = 1 - ((5/7)² + (2/7)²) = 0.41
| B_right = 1 - (0² + 1²) = 0
The right child is pure.
== step
| ask: The left child holds 7 of the 10 rows. What is the score of split B? :: 0.29 | 0.20 | 0.41
| B = 0.7 * 0.41 + 0.3 * 0 = 0.29
0.29 is lower than 0.32, so B wins.
@end

Another measure is **entropy**, `-Σ p × log2(p)`. The `log2(p)` is the power you'd raise 2 to in order to get `p`, so `log2(0.5)` is -1. Entropy is 0 for a pure group, 1 for half and half, and about 0.72 for 4 to 1. The two measures usually pick similar splits.

@predict py What is the impurity of these three groups?
def gini(labels):
    shares = [labels.count(c) / len(labels) for c in set(labels)]
    return 1 - sum(p * p for p in shares)

print(round(gini("aaaa"), 2))
print(round(gini("aaab"), 3))
print(round(gini("abc"), 2))
== options
0.0\n0.375\n0.67
0.0\n0.625\n0.67
1.0\n0.375\n0.33
== output
0.0
0.375
0.67
== why
One class: 1 - 1² = 0. Three to one: 1 - (0.5625 + 0.0625) = 0.375. Three classes, one each: 1 - 3 × (1/3)² = 0.67. With more classes the worst case goes higher than 0.5.
@end

## Which thresholds to try

For a numeric feature, only the order of the values matters. So sort the distinct values and try the midpoint between each neighbouring pair. With values 1, 2, 7, the thresholds worth trying are 1.5 and 4.5. Do that for every feature, and keep the best of all.

@code py Find the best split
`rows` is a list of `(features, label)` pairs. Write `gini(labels)` for a list of labels, and `best_split(rows)`, which returns `(feature_index, threshold)` with the lowest weighted Gini. A row goes left when `features[i] <= threshold`. Keep the first one found if two tie. Return `None` if no feature has two different values.
== starter
def gini(labels):
    return 0

def best_split(rows):
    return None
== solution
def gini(labels):
    return 1 - sum((labels.count(c) / len(labels)) ** 2 for c in set(labels))

def best_split(rows):
    best, best_score = None, 2
    for i in range(len(rows[0][0])):
        values = sorted(set(features[i] for features, _ in rows))
        for low, high in zip(values, values[1:]):
            t = (low + high) / 2
            left = [label for features, label in rows if features[i] <= t]
            right = [label for features, label in rows if features[i] > t]
            score = (len(left) * gini(left) + len(right) * gini(right)) / len(rows)
            if score < best_score:
                best, best_score = (i, t), score
    return best
== tests
check("pure group", round(gini(["a", "a"]), 3), 0.0)
check("half and half", round(gini(["a", "b"]), 3), 0.5)
rows = [((1, 5), "no"), ((2, 3), "no"), ((3, 8), "yes"), ((4, 1), "yes")]
check("splits cleanly on the first feature", best_split(rows), (0, 2.5))
rows = [((5, 10), "no"), ((1, 20), "no"), ((4, 70), "yes"), ((2, 80), "yes")]
check("can choose the second feature", best_split(rows), (1, 45.0))
rows = [((x,), c) for x, c in zip(range(1, 9), "aaaaaaba")]
check("weighs children by their size", best_split(rows), (0, 6.5))
check("nothing to split", best_split([((3,), "a"), ((3,), "b")]), None)
== wrong
def gini(labels):
    return 1 - sum((labels.count(c) / len(labels)) ** 2 for c in set(labels))

def best_split(rows):
    best, best_score = None, 2
    for i in range(len(rows[0][0])):
        values = sorted(set(features[i] for features, _ in rows))
        for low, high in zip(values, values[1:]):
            t = (low + high) / 2
            left = [label for features, label in rows if features[i] <= t]
            right = [label for features, label in rows if features[i] > t]
            score = (gini(left) + gini(right)) / 2
            if score < best_score:
                best, best_score = (i, t), score
    return best
== hint
Loop over the feature positions. For each, sort the set of its values, and pair neighbours with `zip(values, values[1:])`.
== hint
For each threshold build two lists of labels, and compute `(len(left) * gini(left) + len(right) * gini(right)) / len(rows)`.
== why
Midpoints of distinct values guarantee both children have at least one row, so you never divide by zero. In the test with eight rows, a plain average of the two children would rather peel off a single row. Weighting by size cuts just before the lone `b`.
@end

## Growing the whole tree

One split gives two groups. Now run the same search inside each group, as if it were the whole data set. A function that does this by calling itself is using **recursion**.

@rule When a node stops splitting
It becomes a leaf when any of these holds:

1. All its rows have the same class.
2. No feature has two different values among its rows.
3. It has reached the **maximum depth**, the longest chain of questions you allow.
4. A split would leave a child with fewer rows than the **minimum per leaf**.
@end

@viz A tree cuts the plane into boxes
Two features, two classes. Each question draws one straight cut, only inside the box that is being split.
== draw
rows = [((1, 2), "a"), ((2, 6), "a"), ((2.5, 4), "a"), ((3, 8.5), "a"), ((4, 3), "a"), ((6, 1), "b"), ((7, 2.5), "b"), ((8.5, 2), "b"), ((9, 4), "b"), ((5.5, 7), "a"), ((7.5, 8), "a"), ((8, 4.5), "b")]
names = ["x", "y"]
pts = [(f[0], f[1], c) for f, c in rows]
cuts, levels = [], {}

def gini(labels):
    return 1 - sum((labels.count(c) / len(labels)) ** 2 for c in set(labels))

def best(group):
    found, score = None, 2
    for i in range(2):
        values = sorted(set(f[i] for f, _ in group))
        for low, high in zip(values, values[1:]):
            t = (low + high) / 2
            left = [c for f, c in group if f[i] <= t]
            right = [c for f, c in group if f[i] > t]
            s = (len(left) * gini(left) + len(right) * gini(right)) / len(group)
            if s < score:
                found, score = (i, t), s
    return found, score

def picture(note, **kw):
    size = max(levels) + 1 if levels else 1
    parts = [plot(points=pts, lines=list(cuts), box=(0, 10, 0, 10), x="x", y="y")]
    if levels:
        parts.append(tree([levels.get(k) for k in range(size)], by="index"))
    show(*parts, note=note, **kw)

def grow(group, place, box):
    labels = [c for _, c in group]
    if gini(labels) == 0:
        levels[place] = labels[0]
        picture(f"All {len(labels)} rows in this box are `{labels[0]}`, so it becomes a leaf.")
        return
    (i, t), score = best(group)
    x0, x1, y0, y1 = box
    cuts.append([(t, y0), (t, y1)] if i == 0 else [(x0, t), (x1, t)])
    levels[place] = f"{names[i]}≤{t:g}"
    extra = {}
    if place == 0:
        extra = dict(ask=("The whole plot is one box. Which single cut separates the most?", [f"a cut on {names[i]} at {t:g}", "a cut on y at 8", "a cut on x at 2"]))
    picture(f"Among {len(labels)} rows, the best question is `{names[i]} <= {t:g}`, with weighted Gini {score:.2f}.", **extra)
    grow([r for r in group if r[0][i] <= t], 2 * place + 1, (x0, t, y0, y1) if i == 0 else (x0, x1, y0, t))
    grow([r for r in group if r[0][i] > t], 2 * place + 2, (t, x1, y0, y1) if i == 0 else (x0, x1, t, y1))

picture("Twelve rows of two classes. Nothing has been asked yet.")
grow(rows, 0, (0, 10, 0, 10))
@end

@code py Grow and predict
`best_split` is given. A leaf is a label, such as `"a"`. An inner node is a tuple `(feature_index, threshold, left, right)`. Write `grow(rows, max_depth)` and `predict(tree, features)`. A leaf made from a mixed group answers its most common label.
== starter
def gini(labels):
    return 1 - sum((labels.count(c) / len(labels)) ** 2 for c in set(labels))

def best_split(rows):
    best, best_score = None, 2
    for i in range(len(rows[0][0])):
        values = sorted(set(f[i] for f, _ in rows))
        for low, high in zip(values, values[1:]):
            t = (low + high) / 2
            left = [c for f, c in rows if f[i] <= t]
            right = [c for f, c in rows if f[i] > t]
            score = (len(left) * gini(left) + len(right) * gini(right)) / len(rows)
            if score < best_score:
                best, best_score = (i, t), score
    return best

def grow(rows, max_depth):
    return "?"

def predict(tree, features):
    return tree
== solution
def gini(labels):
    return 1 - sum((labels.count(c) / len(labels)) ** 2 for c in set(labels))

def best_split(rows):
    best, best_score = None, 2
    for i in range(len(rows[0][0])):
        values = sorted(set(f[i] for f, _ in rows))
        for low, high in zip(values, values[1:]):
            t = (low + high) / 2
            left = [c for f, c in rows if f[i] <= t]
            right = [c for f, c in rows if f[i] > t]
            score = (len(left) * gini(left) + len(right) * gini(right)) / len(rows)
            if score < best_score:
                best, best_score = (i, t), score
    return best

def grow(rows, max_depth):
    labels = [c for _, c in rows]
    majority = max(sorted(set(labels)), key=labels.count)
    if len(set(labels)) == 1 or max_depth == 0:
        return majority
    split = best_split(rows)
    if split is None:
        return majority
    i, t = split
    left = [r for r in rows if r[0][i] <= t]
    right = [r for r in rows if r[0][i] > t]
    return (i, t, grow(left, max_depth - 1), grow(right, max_depth - 1))

def predict(tree, features):
    if not isinstance(tree, tuple):
        return tree
    i, t, left, right = tree
    return predict(left if features[i] <= t else right, features)
== tests
rows = [((1,), "a"), ((2,), "a"), ((3,), "b"), ((4,), "b"), ((5,), "a")]
check("depth 0 is the majority", grow(rows, 0), "a")
check("depth 1 asks one question", grow(rows, 1), (0, 2.5, "a", "b"))
full = grow(rows, 5)
check("deep enough to fit every row", [predict(full, f) for f, _ in rows], ["a", "a", "b", "b", "a"])
check("predicts a new value", predict(full, (3.4,)), "b")
check("identical rows end in a leaf", grow([((1,), "a"), ((1,), "a"), ((1,), "b")], 3), "a")
== wrong
def gini(labels):
    return 1 - sum((labels.count(c) / len(labels)) ** 2 for c in set(labels))

def best_split(rows):
    best, best_score = None, 2
    for i in range(len(rows[0][0])):
        values = sorted(set(f[i] for f, _ in rows))
        for low, high in zip(values, values[1:]):
            t = (low + high) / 2
            left = [c for f, c in rows if f[i] <= t]
            right = [c for f, c in rows if f[i] > t]
            score = (len(left) * gini(left) + len(right) * gini(right)) / len(rows)
            if score < best_score:
                best, best_score = (i, t), score
    return best

def grow(rows, max_depth):
    labels = [c for _, c in rows]
    majority = max(sorted(set(labels)), key=labels.count)
    if len(set(labels)) == 1 or max_depth == 0:
        return majority
    split = best_split(rows)
    if split is None:
        return majority
    i, t = split
    left = [r for r in rows if r[0][i] <= t]
    right = [r for r in rows if r[0][i] > t]
    return (i, t, grow(left, max_depth), grow(right, max_depth))

def predict(tree, features):
    if not isinstance(tree, tuple):
        return tree
    i, t, left, right = tree
    return predict(left if features[i] <= t else right, features)
== hint
Work out the majority label first. Return it if the group is pure, `max_depth` is 0, or `best_split` gives `None`.
== hint
Otherwise split the rows and call `grow` on each half with `max_depth - 1`. In `predict`, `isinstance(tree, tuple)` tells a node from a leaf.
== why
Each recursive call gets one less depth, which is what makes the limit work. Passing the same number down limits nothing.
@end

## Greedy, and what that costs

The search picks the best question **for this node, now**, and never goes back. That's called **greedy**. It can miss a better tree.

@quiz Four rows: (0, 0) is "no", (0, 1) is "yes", (1, 0) is "yes", (1, 1) is "no". What does the best first split score?
+ 0.5, the same as not splitting at all | Either feature leaves one yes and one no on each side. Two questions together separate the data perfectly, but neither helps on its own.
- 0.25, because either feature separates half the rows | Count one side: with the first feature at 0 you hold one "no" and one "yes". Nothing is separated yet.
- 0, because two questions can separate all four rows | Two can, but the score of the **first** split only sees its own two children.
@end

A tree that stops whenever a split doesn't improve the score would give up here. One that splits anyway finds the answer at the next level, by luck of the tie.

The same greed explains a warning about reading trees. The feature at the top won one contest on this sample. It needn't be the cause of anything, and two correlated features can swap places after a few rows change. Every split below then changes too, so small changes in the data can give a very different tree.

@why Why one question at a time
The number of possible trees grows explosively with features, thresholds and depth. Finding the best small tree is a problem computer scientists class as NP-complete for several meanings of "best", so no known method does it quickly.

Choosing greedily costs one pass over the thresholds per node. You give up the guarantee and get a tree in seconds.
@end

## Keeping it small

With no limits a tree keeps splitting until every leaf is pure. Depth is its capacity dial, and unlimited depth memorises the training rows. You have three brakes: a maximum depth, a minimum number of rows per leaf, and **pruning**, which means growing the tree and then collapsing the branches that don't earn their place on validation data.

Trees do save you one chore. A split only asks which rows are below a threshold, so multiplying a feature by 1,000 multiplies the threshold by 1,000 and sorts the rows exactly as before. **No scaling needed.**

@code py Choose the depth
`grow(rows, depth)` and `predict(tree, features)` are available as before. Write `choose_depth(train, valid, depths)`: return the depth with the highest accuracy on `valid`. If several tie, return the smallest of them.
== starter
def grow(rows, depth):
    labels = [c for _, c in rows]
    majority = max(sorted(set(labels)), key=labels.count)
    best, best_score = None, 2
    for i in range(len(rows[0][0])):
        values = sorted(set(f[i] for f, _ in rows))
        for low, high in zip(values, values[1:]):
            t = (low + high) / 2
            sides = [[c for f, c in rows if f[i] <= t], [c for f, c in rows if f[i] > t]]
            score = sum(len(s) * (1 - sum((s.count(c) / len(s)) ** 2 for c in set(s))) for s in sides) / len(rows)
            if score < best_score:
                best, best_score = (i, t), score
    if len(set(labels)) == 1 or depth == 0 or best is None:
        return majority
    i, t = best
    return (i, t, grow([r for r in rows if r[0][i] <= t], depth - 1), grow([r for r in rows if r[0][i] > t], depth - 1))

def predict(tree, features):
    if not isinstance(tree, tuple):
        return tree
    i, t, left, right = tree
    return predict(left if features[i] <= t else right, features)

def choose_depth(train, valid, depths):
    return depths[-1]
== solution
def grow(rows, depth):
    labels = [c for _, c in rows]
    majority = max(sorted(set(labels)), key=labels.count)
    best, best_score = None, 2
    for i in range(len(rows[0][0])):
        values = sorted(set(f[i] for f, _ in rows))
        for low, high in zip(values, values[1:]):
            t = (low + high) / 2
            sides = [[c for f, c in rows if f[i] <= t], [c for f, c in rows if f[i] > t]]
            score = sum(len(s) * (1 - sum((s.count(c) / len(s)) ** 2 for c in set(s))) for s in sides) / len(rows)
            if score < best_score:
                best, best_score = (i, t), score
    if len(set(labels)) == 1 or depth == 0 or best is None:
        return majority
    i, t = best
    return (i, t, grow([r for r in rows if r[0][i] <= t], depth - 1), grow([r for r in rows if r[0][i] > t], depth - 1))

def predict(tree, features):
    if not isinstance(tree, tuple):
        return tree
    i, t, left, right = tree
    return predict(left if features[i] <= t else right, features)

def choose_depth(train, valid, depths):
    def accuracy(depth):
        tree = grow(train, depth)
        return sum(predict(tree, f) == c for f, c in valid) / len(valid)
    return max(sorted(depths), key=accuracy)
== tests
train = [((x,), c) for x, c in zip(range(1, 13), "aaabaabbbabb")]
valid = [((x + 0.3,), c) for x, c in zip(range(1, 13), "aaaaaabbbbbb")]
check("one question is enough here", choose_depth(train, valid, [0, 1, 2, 3, 6]), 1)
check("order of the depths doesn't matter", choose_depth(train, valid, [6, 3, 2, 1, 0]), 1)
check("needs a choice among deeper ones", choose_depth(train, train, [0, 1, 6]), 6)
== wrong
def grow(rows, depth):
    return "a"

def predict(tree, features):
    return tree

def choose_depth(train, valid, depths):
    return max(depths)
== hint
Write a small helper that grows a tree on `train` at one depth and returns the share of `valid` rows it gets right.
== hint
`max(sorted(depths), key=accuracy)` keeps the first of equal scores, which after sorting is the smallest depth.
== why
The deep tree carves out little leaves for the odd labels in the training rows, such as the lone `b` at 4. Validation rows don't share those oddities. Ties go to the smaller tree because it's cheaper to read and has less room to have been lucky.
@end

## Predicting numbers

A tree can predict a number too. A leaf answers the **mean** of its rows, and a split is scored by the squared error around those means in place of Gini. Everything else is the same.

@quiz A regression tree learned house prices from houses of 40 to 120 square metres, and bigger always cost more. You ask about 200 square metres. What happens?
+ It gives the same answer as for the largest houses it trained on | 200 goes right at every size question, into the leaf that holds the biggest training houses. That leaf has one fixed number.
- It carries the upward trend on to a higher price | A linear model would. A tree stores a constant in each leaf and has no notion of a trend.
- It fails, since 200 is outside every box | Every value lands in some leaf. "Greater than the last threshold" includes 200.
@end

A tree's predictions are flat steps. It can't **extrapolate**, which means continuing a pattern beyond the data.

@deep What libraries do
The scikit-learn library uses a version of an algorithm called CART, which makes two-way splits like the ones here. It prunes with **cost-complexity pruning**: each leaf adds a fixed charge to the tree's error, and branches that don't repay the charge are cut. The charge is a number you choose by validation.

Trees can also handle categories without one-hot columns, and missing values, in some libraries and not in others. Check the one you use.
@end

@ask
? Gini or entropy?
It rarely changes the result much. Gini avoids computing logarithms. Treat it as one more setting you could check on validation data, and don't expect a lot from it.
? Can a split use two features at once?
Not in this kind of tree. A diagonal boundary comes out as a staircase of small cuts. Adding a column such as `x - y` lets one question do it.
? Why are trees popular if they're so unstable?
You can read a small one aloud to someone, and they need little preparation. And combining many of them removes much of the instability, which is the next lesson.
@end

@card What does a Gini impurity of 0 mean? :: Every row in the group has the same class.
@card How is a split scored? :: By the impurity of the two children, each weighted by its share of the rows. Lowest wins.
@card Why don't decision trees need feature scaling? :: A split only compares values of one feature with a threshold, so changing the units moves the threshold and nothing else.
