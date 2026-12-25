---
title: Logistic regression
goal: Build a yes or no classifier that gives probabilities.
min: 28
---
@predict py A line is asked a yes or no question
# A line fitted to 1 = the cutting took root, 0 = it died
for light_hours in [1, 6, 14]:
    print(round(0.15 * light_hours - 0.4, 2))
== options
-0.25\n0.5\n1.7
0.0\n0.5\n1.0
0.15\n0.9\n2.1
== output
-0.25
0.5
1.7
== why
The arithmetic is ordinary: 0.15 times the hours, minus 0.4. The trouble is what the answers mean. A chance of -25% or 170% isn't a thing, and a straight line will always reach such numbers if you go far enough.
@end

Linear regression predicts a number, and it can be any number. For a yes or no question you want something between 0 and 1, so that 0.9 can mean "probably yes" and 0.1 "probably no".

**Logistic regression** keeps the weighted sum you already know and adds one step after it. The weighted sum is now called the **score** and written `z`:

```math
z = w_1 x_1 + w_2 x_2 + b
```

Here \( x_1 \) and \( x_2 \) are the features, \( w_1 \) and \( w_2 \) their weights and \( b \) the bias. With weights 2 and 1, bias -3 and features 1.5 and 0.5, the score is 3 + 0.5 - 3 = 0.5. The extra step turns that score into a probability.

## Two buttons you need first

There's a fixed number called \( e \), about 2.718. For a whole number z, \( e^z \) means "e multiplied by itself z times", and other powers fill in smoothly between those. \( e^2 \) is about 7.39. A minus sign in the power means "one divided by", so \( e^{-2} \) is 1 / 7.39, about 0.135, and \( e^0 \) is 1.

`log` undoes it. `log(7.39)` asks "e to the what gives 7.39?", and the answer is 2. In Python these are `math.exp(z)` and `math.log(x)`. A power of e is never zero or negative, so `log` only accepts numbers above zero.

## The squeeze

The step from score to probability is called the **sigmoid**:

```math
p = \frac{1}{1 + e^{-z}}
```

`p` is the model's probability that the answer is yes. Follow the bottom of the fraction. A big positive `z` makes \( e^{-z} \) tiny, so `p` is close to 1. A big negative `z` makes it huge, so `p` is close to 0.

@viz The sigmoid, one score at a time
Watch how fast the curve climbs in the middle and how flat it gets at the ends.
== draw
import math
sig = lambda z: 1 / (1 + math.exp(-z))
curve = [(i / 5, sig(i / 5)) for i in range(-30, 31)]
for z, text in [(0, "A score of 0 gives 0.5: the model leans neither way."), (1, "One step right of 0 adds a lot, about 0.23."), (2, "The next step adds less, about 0.15."), (5, "Out here the curve is nearly flat and `p` is close to 1. It never gets there."), (-2, "Negative scores mirror the positive ones: `sigmoid(-2)` is 1 minus `sigmoid(2)`.")]:
    show(plot(points=[(z, sig(z), "b")], lines=[(curve, "sigmoid")], x="score z", y="p", box=(-6, 6, 0, 1)), vars(z=z, p=round(sig(z), 3)), note=text)
@end

@rule What a logistic regression model does
1. Multiply each feature by its weight, add them up, add the bias. That's the score `z`.
2. Put `z` through the sigmoid: `p = 1 / (1 + e^-z)`.
3. If you need a yes or no, compare `p` with a **threshold**. Say yes when `p` is at least the threshold.

Steps 1 and 2 are the model. Step 3 is a decision you make afterwards, and 0.5 is only one choice.
@end

@walk text One cutting, from feature to loss
A model with one feature has w = 0.8 and b = -1. A cutting has x = 2.
== step
| z = 0.6
The score is 0.8 times 2, plus -1.
== step
| z = 0.6
| e^-z = 0.549
Now the sigmoid needs e to the power -0.6.
== step
| z = 0.6
| e^-z = 0.549
| p = 0.646
| ask: The cutting did take root. Which is a sensible penalty for saying 0.646? :: a middling one, since it leaned the right way but wasn't sure | none, since 0.646 is above 0.5 | a huge one, since it wasn't 1
1 / (1 + 0.549) is 0.646. The model says about a 65% chance of roots.
== step
| p = 0.646
| loss if it rooted = 0.437
The penalty is `-log(p)`, explained below: -log(0.646) is 0.437.
== step
| p = 0.646
| loss if it rooted = 0.437
| loss if it died = 1.037
Had it died, the model would have given only 0.354 to what happened, and -log(0.354) is 1.037. Leaning the wrong way costs more.
@end

@code py A sigmoid that survives big scores
Write `sigmoid(z)`. It has to work for scores such as 1000 and -1000, where `math.exp(1000)` stops with an `OverflowError` because the result is too big to store.
== starter
import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))
== solution
import math

def sigmoid(z):
    if z >= 0:
        return 1 / (1 + math.exp(-z))
    grow = math.exp(z)
    return grow / (1 + grow)
== tests
check("a score of 0", sigmoid(0), 0.5)
check("the cutting from the walk", round(sigmoid(0.6), 3), 0.646)
check("a negative score", round(sigmoid(-2), 4), 0.1192)
check("a huge score", sigmoid(1000), 1.0)
check("a hugely negative score", sigmoid(-1000), 0.0)
== wrong
import math

def sigmoid(z):
    if z > 500:
        return 1.0
    return 1 / (1 + math.exp(-z))
== hint
Which sign of `z` makes `-z` a large positive number? Only that side needs another way.
== hint
Multiply the top and bottom of the fraction by \( e^z \). You get \( e^z / (1 + e^z) \), the same value.
== hint
Branch on the sign: use the original formula when `z >= 0`, and the new one otherwise. Each then calls `exp` on a number that is 0 or less.
== why
Both formulas are equal on paper. A computer can store a very small power of e (it rounds to 0.0) and can't store a very large one, so you pick the formula whose power is negative or zero. The results 1.0 and 0.0 are rounding: the true values are a hair inside.
@end

## Odds, and what a weight means

The **odds** of something are its chance of happening divided by its chance of not happening. At p = 0.8 the odds are 0.8 / 0.2 = 4, "four to one". Turn the sigmoid formula around and you find that the score is the log of the odds:

```math
z = \log\frac{p}{1-p}
```

So a weight adds to the **log odds**. If a weight is 0.7, one more unit of that feature adds 0.7 to `z`, which multiplies the odds by \( e^{0.7} \), about 2. It doesn't add a fixed amount to `p`: going from odds 1 to 2 moves `p` from 0.5 to 0.67, and going from odds 100 to 200 barely moves it.

@quiz You raise the bias b of a trained model and change nothing else. What happens?
+ Every example gets a higher probability | `b` is added to every score, and the sigmoid only ever goes up, so every `p` rises (by different amounts). At a fixed threshold, more cases get a yes.
- Every probability rises by exactly the same amount | The scores rise by the same amount. The sigmoid then stretches that unevenly: a lot near 0.5, hardly at all near 0 or 1.
- The boundary between yes and no tilts to a new angle | The angle comes from the weights. The bias slides the boundary sideways without turning it.
- Only the examples near 0.5 change | All of them change. Those far from 0.5 change by very little.
@end

## Scoring a probability

To train, you need a loss. For one example the **log loss** is `-log` of the probability the model gave to what really happened: `-log(p)` if the truth is 1, and `-log(1 - p)` if it's 0. The data set's loss is the mean over all examples.

| Truth is 1, model said | 0.99 | 0.9 | 0.5 | 0.1 | 0.01 |
|---|---|---|---|---|---|
| Log loss | 0.01 | 0.11 | 0.69 | 2.30 | 4.61 |

Being sure and right costs almost nothing. Being sure and wrong costs a lot, and the loss has no ceiling.

@why Why not squared error, as in regression
Take a case that should be yes, with a score of -5, so `p` is 0.0067. The model is badly wrong and should move fast.

The slope of squared error `(p - 1)²` as you nudge the score is about -0.013. It's tiny because the sigmoid is flat out there: nudging the score hardly changes `p`. Gradient descent would crawl.

The slope of log loss at the same point is `p - 1`, about -0.99. The log grows steeply near `p = 0` and cancels the flatness of the sigmoid, so the worst mistakes still get a strong pull.
@end

@code py Log loss that never takes log(0)
A computed `p` can be exactly 0.0 or 1.0, and `math.log(0)` is an error. Return the mean log loss, after first moving each `p` into the range `1e-15` to `1 - 1e-15` (`1e-15` is 0.000000000000001).
== starter
import math

def log_loss(probs, truths):
    total = 0
    for p, y in zip(probs, truths):
        total += -math.log(p)
    return total
== solution
import math

def log_loss(probs, truths):
    total = 0
    for p, y in zip(probs, truths):
        p = min(max(p, 1e-15), 1 - 1e-15)
        if y == 1:
            total += -math.log(p)
        else:
            total += -math.log(1 - p)
    return total / len(probs)
== tests
check("one yes", round(log_loss([0.646], [1]), 3), 0.437)
check("one no", round(log_loss([0.646], [0]), 3), 1.038)
check("it's a mean", round(log_loss([0.9, 0.9], [1, 1]), 4), 0.1054)
check("sure and wrong is large but finite", 30 < log_loss([0.0], [1]) < 40, True)
check("sure and wrong the other way", 30 < log_loss([1.0], [0]) < 40, True)
check("sure and right is about 0", log_loss([1.0, 0.0], [1, 0]) < 1e-9, True)
== wrong
import math

def log_loss(probs, truths):
    total = 0
    for p, y in zip(probs, truths):
        p = min(max(p, 1e-15), 1 - 1e-15)
        total += -math.log(p)
    return total / len(probs)
== wrong
import math

def log_loss(probs, truths):
    total = 0
    for p, y in zip(probs, truths):
        p = min(max(p, 1e-15), 1 - 1e-15)
        total += -math.log(p) if y == 1 else -math.log(1 - p)
    return total
== hint
When the truth is 0, what probability did the model give to "no"?
== hint
`min(max(p, low), high)` keeps `p` inside the range. Do it before either `log`.
== why
Clipping caps the penalty at about 34.5 and leaves ordinary probabilities alone. Without it, one overconfident example would stop the whole training run.
@end

## Training it

Gradient descent works as before. The slopes of the mean log loss turn out to have the same shape as in linear regression, without the 2:

```math
\text{slope for } w_j = \text{mean}\big((p - y)\, x_j\big) \qquad \text{slope for } b = \text{mean}(p - y)
```

`p - y` is the probability minus the truth (1 or 0), and \( x_j \) is feature number j. If the truth is 1 and the model said 0.3, then `p - y` is -0.7. With a positive feature the slope is negative, so the update `w = w - lr * slope` raises the weight, and the score goes up as it should. `lr` is the learning rate.

@code py Train a two-feature classifier
Start with all weights and the bias at 0. Run `steps` rounds of gradient descent over all the rows. Compute every slope from the old values before you change any of them.
== starter
import math

def sigmoid(z):
    if z >= 0:
        return 1 / (1 + math.exp(-z))
    return math.exp(z) / (1 + math.exp(z))

def train(rows, truths, lr, steps):
    w = [0.0, 0.0]
    b = 0.0
    for _ in range(steps):
        pass  # your code
    return w, b
== solution
import math

def sigmoid(z):
    if z >= 0:
        return 1 / (1 + math.exp(-z))
    return math.exp(z) / (1 + math.exp(z))

def train(rows, truths, lr, steps):
    w = [0.0, 0.0]
    b = 0.0
    n = len(rows)
    for _ in range(steps):
        dw = [0.0, 0.0]
        db = 0.0
        for x, y in zip(rows, truths):
            p = sigmoid(w[0] * x[0] + w[1] * x[1] + b)
            dw[0] += (p - y) * x[0] / n
            dw[1] += (p - y) * x[1] / n
            db += (p - y) / n
        w = [w[0] - lr * dw[0], w[1] - lr * dw[1]]
        b = b - lr * db
    return w, b
== tests
rows = [[1.0, 2.0], [2.0, 1.0], [-1.0, -1.5], [-2.0, -0.5], [0.0, 0.0]]
ys = [1, 1, 0, 0, 1]
w, b = train(rows, ys, 1.0, 1)
check("weights after one step", [round(v, 6) for v in w], [0.6, 0.5])
check("bias after one step", round(b, 6), 0.1)
w, b = train(rows, ys, 1.0, 2)
check("weights after two steps", [round(v, 4) for v in w], [0.8145, 0.6776])
check("bias after two steps", round(b, 4), 0.1686)
w, b = train(rows, ys, 0.5, 500)
check("every row ends on the right side", [1 if w[0] * x[0] + w[1] * x[1] + b >= 0 else 0 for x in rows], ys)
== wrong
import math

def sigmoid(z):
    if z >= 0:
        return 1 / (1 + math.exp(-z))
    return math.exp(z) / (1 + math.exp(z))

def train(rows, truths, lr, steps):
    w = [0.0, 0.0]
    b = 0.0
    n = len(rows)
    for _ in range(steps):
        dw = [0.0, 0.0]
        db = 0.0
        for x, y in zip(rows, truths):
            p = sigmoid(w[0] * x[0] + w[1] * x[1] + b)
            dw[0] += (y - p) * x[0] / n
            dw[1] += (y - p) * x[1] / n
            db += (y - p) / n
        w = [w[0] - lr * dw[0], w[1] - lr * dw[1]]
        b = b - lr * db
    return w, b
== wrong
import math

def sigmoid(z):
    if z >= 0:
        return 1 / (1 + math.exp(-z))
    return math.exp(z) / (1 + math.exp(z))

def train(rows, truths, lr, steps):
    w = [0.0, 0.0]
    b = 0.0
    n = len(rows)
    for _ in range(steps):
        for x, y in zip(rows, truths):
            p = sigmoid(w[0] * x[0] + w[1] * x[1] + b)
            w[0] -= lr * (p - y) * x[0] / n
            w[1] -= lr * (p - y) * x[1] / n
            b -= lr * (p - y) / n
    return w, b
== hint
Inside one step, keep three running totals for the slopes, all starting at 0.
== hint
For each row: compute `p`, then add `(p - y) * x[j] / n` to the slope for weight j, and `(p - y) / n` to the slope for the bias.
== hint
Update `w` and `b` after the loop over the rows has finished, not inside it.
== why
The order matters for the same reason as in linear regression: all slopes describe the loss at one point, so all of them are measured there and then everything moves together. Updating row by row is a real method (stochastic descent), but it gives different numbers and isn't what was asked.
@end

## Where yes turns into no

At a threshold of 0.5 the model says yes exactly when `z` is 0 or more. The set of points where `z = 0` is the **decision boundary**. With two features, \( w_1 x_1 + w_2 x_2 + b = 0 \) is the equation of a straight line. The probabilities bend smoothly, and the boundary doesn't.

@viz The boundary moves as the model trains
Dots of group a took root and group b died. One dot of each sits among the others.
== draw
import math
data = [(-1.5, -0.8, 0), (-1.0, -1.4, 0), (-0.6, 0.2, 0), (-1.2, 0.9, 0), (0.3, -0.2, 0), (-0.2, -0.6, 1), (0.6, 0.9, 1), (1.3, 0.4, 1), (0.9, -0.5, 1), (1.4, 1.5, 1)]
pts = [(a, c, "a" if y else "b") for a, c, y in data]
w1 = w2 = b = 0.0
sig = lambda z: 1 / (1 + math.exp(-z))
done = 0
for upto, text in [(1, "After one step the line already has eight of the ten dots on the right side."), (10, "Ten steps. The line has turned, and the same two dots are still on the wrong side."), (100, "No dot has changed side since step 1. The loss still falls, because the probabilities of the other eight get closer to the truth."), (2000, "It settles. No straight line gets all ten right, so log loss picks the line with the smallest total penalty.")]:
    while done < upto:
        ps = [sig(w1 * a + w2 * c + b) for a, c, _ in data]
        g1 = sum((p - y) * a for p, (a, c, y) in zip(ps, data)) / 10
        g2 = sum((p - y) * c for p, (a, c, y) in zip(ps, data)) / 10
        g0 = sum(p - y for p, (a, c, y) in zip(ps, data)) / 10
        w1, w2, b = w1 - g1, w2 - g2, b - g0
        done += 1
    seg = [(i / 50, -(w1 * i / 50 + b) / w2) for i in range(-100, 101) if -2 <= -(w1 * i / 50 + b) / w2 <= 2]
    loss = -sum(math.log(sig(w1 * a + w2 * c + b)) if y else math.log(1 - sig(w1 * a + w2 * c + b)) for a, c, y in data) / 10
    show(plot(points=pts, lines=[([seg[0], seg[-1]], "z = 0")], x="x1", y="x2", box=(-2, 2, -2, 2)), vars(steps=done, w1=round(w1, 2), w2=round(w2, 2), b=round(b, 2), loss=round(loss, 3)), note=text)
@end

A different threshold moves the line without bending it. For p at least 0.8 you need odds of at least 4, so `z` at least log(4), about 1.39. That's a parallel line, further into the yes side.

@quiz Which statements about logistic regression are true?
+ It predicts the probability of a class, and a threshold turns that into yes or no | The model's output is the probability. The yes or no is your decision.
- It's linear regression with the labels 0 and 1, and the output is the predicted label | That was the line at the start, with answers like -0.25 and 1.7. Logistic regression adds the sigmoid and trains on log loss.
+ With two features and no added columns, the boundary at any threshold is a straight line | A threshold on `p` is a threshold on `z`, and `z` equal to a fixed number is a line.
- The boundary is S-shaped, because the sigmoid is | The S shape is how `p` changes as you walk **across** the boundary. The set of points with the same `p` is still straight.
@end

If some straight line separates the classes **perfectly**, something odd happens. Doubling all the weights and the bias keeps the same line and pushes every probability closer to the truth, so the loss falls again. It can always fall a bit more, and the weights grow for as long as you train. The usual cures are to stop early or to add a penalty on large weights, which the regularisation lesson covers.

@quiz The model says p = 0.9 for a cutting, and the cutting dies. What does that tell you?
- The model is broken, because it said it would live | It said 0.9, not 1. It left one chance in ten for this.
+ On its own, very little: you'd check how often the 0.9 cases live | If about 9 in 10 of them live, the 0.9 was a good estimate. One death is one of the expected ones.
- The threshold should have been higher than 0.9 | One case can't set a threshold. That depends on what each kind of mistake costs over many cases.
- The loss for this cutting is 0 because the model was confident | The loss is -log(1 - 0.9), about 2.3. Confidence in the wrong answer is exactly what log loss charges for.
@end

@code py Separate a ring with a straight line
The healthy samples (label 1) sit in the middle of a dish and the failed ones (0) lie all around them. No straight line in `x1` and `x2` can separate them. Change `features` so that the same training code gets every point right.
== starter
import math

def features(x1, x2):
    return [x1, x2]

def train(rows, truths, lr=0.1, steps=3000):
    w, b, n = [0.0] * len(rows[0]), 0.0, len(rows)
    for _ in range(steps):
        errors = []
        for x, y in zip(rows, truths):
            z = sum(wj * xj for wj, xj in zip(w, x)) + b
            p = 1 / (1 + math.exp(-z)) if z >= 0 else math.exp(z) / (1 + math.exp(z))
            errors.append(p - y)
        w = [w[j] - lr * sum(e * x[j] for e, x in zip(errors, rows)) / n for j in range(len(w))]
        b = b - lr * sum(errors) / n
    return w, b
== solution
import math

def features(x1, x2):
    return [x1 * x1 + x2 * x2]

def train(rows, truths, lr=0.1, steps=3000):
    w, b, n = [0.0] * len(rows[0]), 0.0, len(rows)
    for _ in range(steps):
        errors = []
        for x, y in zip(rows, truths):
            z = sum(wj * xj for wj, xj in zip(w, x)) + b
            p = 1 / (1 + math.exp(-z)) if z >= 0 else math.exp(z) / (1 + math.exp(z))
            errors.append(p - y)
        w = [w[j] - lr * sum(e * x[j] for e, x in zip(errors, rows)) / n for j in range(len(w))]
        b = b - lr * sum(errors) / n
    return w, b
== tests
inside = [(0, 0), (0.5, 0.5), (-0.6, 0.3), (0.2, -0.8), (-0.4, -0.5), (0.9, 0)]
outside = [(2, 0), (0, 2.2), (-2.1, 0.1), (0.1, -2), (1.6, 1.6), (-1.5, -1.7), (-1.6, 1.5), (1.7, -1.4)]
points = inside + outside
ys = [1] * len(inside) + [0] * len(outside)
w, b = train([features(*p) for p in points], ys)
def says(p): return 1 if sum(wj * xj for wj, xj in zip(w, features(*p))) + b >= 0 else 0
check("all the middle points are yes", [says(p) for p in inside], [1] * 6)
check("all the ring points are no", [says(p) for p in outside], [0] * 8)
check("new points too", [says(p) for p in [(0.1, 0.3), (-0.3, 0.2), (-2, -1), (1, -2)]], [1, 1, 0, 0])
== wrong
import math

def features(x1, x2):
    return [x1, x2, x1 * x2]

def train(rows, truths, lr=0.1, steps=3000):
    w, b, n = [0.0] * len(rows[0]), 0.0, len(rows)
    for _ in range(steps):
        errors = []
        for x, y in zip(rows, truths):
            z = sum(wj * xj for wj, xj in zip(w, x)) + b
            p = 1 / (1 + math.exp(-z)) if z >= 0 else math.exp(z) / (1 + math.exp(z))
            errors.append(p - y)
        w = [w[j] - lr * sum(e * x[j] for e, x in zip(errors, rows)) / n for j in range(len(w))]
        b = b - lr * sum(errors) / n
    return w, b
== hint
Say in words what the middle points have in common that the ring points don't.
== hint
They're close to (0, 0). How do you compute a distance from the middle out of `x1` and `x2`?
== hint
Return a list that includes `x1 * x1 + x2 * x2`, the squared distance from the middle.
== why
In the new feature the two groups are "small" and "large", and one cut separates them. The model is still a straight boundary in the features it's given. Drawn back in `x1` and `x2`, that cut is a circle. As with the squared column in linear regression, you bent the data, not the method.
@end

@deep Why it's called regression
The model fits a continuous quantity, the log odds, with a linear formula, and that's regression in the statistician's sense. What people use it for is classification. So "logistic regression" doesn't mean you're predicting the label as a number: the number it outputs is the probability of one of two classes.
@end

@ask
? Do I need to scale the features first?
Yes, for the same reason as before. Gradient descent crawls when one column is a thousand times larger than another, and the scaling numbers come from the training data only.
? Is p really a probability?
It's between 0 and 1 and training pushes it to match how often things happen. Whether a 0.7 really comes true 70% of the time has to be checked, and the last lesson of this unit does that.
? What about three or more classes?
That's the next lesson. You give each class its own score and turn the scores into probabilities together.
@end

@card What does the sigmoid do? :: It turns a score z, which can be any number, into a probability between 0 and 1: p = 1 / (1 + e^-z). A score of 0 gives 0.5.
@card What is the log loss of one example? :: Minus the log of the probability the model gave to what really happened. Sure and wrong costs a lot.
@card What shape is logistic regression's decision boundary? :: Straight (a line, or a flat surface with more features), in the features it was given. New features can make it curve in the original ones.
