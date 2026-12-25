---
title: Keeping weights small
goal: Add an L2 or L1 penalty to a model and choose its strength honestly.
min: 25
needs: ml/overfitting, ml/gradient-descent
---
Last lesson, a degree 9 curve passed through all ten training points and did worse than degree 3 on new ones. You could drop to degree 3. There's another way: keep all nine columns and stop the model from using them so violently.

Look at what the overfitted model learned. Its largest weight is about 133, on data where every y is between -1.1 and 0.8. To thread every point, huge positive and negative terms have to nearly cancel each other. Between the training points the cancelling is less exact, so the curve bends in ways the data never asked for.

## Make large weights cost something

Training so far meant: find the weights with the smallest loss. Now you give it a second job. Add to the loss a number that grows as the weights grow, and minimise the total.

That added number is the **penalty**. How much it counts is set by a number called **lambda** (the Greek letter λ), and doing all this is called **regularisation**. In code it's usually written `lam`, because `lambda` already means something else in Python.

@rule The regularised objective
Training minimises `loss + lambda * penalty`, with one of these two penalties:

| Name | Penalty | Weights 3 and -0.5 give |
|---|---|---|
| **L2**, also called ridge | sum of the squared weights | 9 + 0.25 = 9.25 |
| **L1**, also called lasso | sum of the absolute values | 3 + 0.5 = 3.5 |

The bias `b` is left out of the penalty. Lambda is zero or more, you choose it, and training never changes it.
@end

The bias is left out for a reason. It moves every prediction up or down by the same amount, so it can't cause swings. If rents are around 900, punishing `b` for being 900 would drag all predictions toward zero.

@viz The same degree 9 model with three values of lambda
All three use the same ten training points and the same nine columns. Only the L2 penalty changes.
== draw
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

def fit(lam):
    rows = [[x ** j for j in range(10)] for x in xs]
    A = [[sum(r[i] * r[j] for r in rows) / 10 + (lam if i == j and i > 0 else 0) for j in range(10)] for i in range(10)]
    b = [sum(r[i] * y for r, y in zip(rows, ys)) / 10 for i in range(10)]
    return solve(A, b)

def pred(w, x):
    return sum(c * x ** j for j, c in enumerate(w))

def mse(w, px, py):
    return sum((pred(w, x) - y) ** 2 for x, y in zip(px, py)) / len(px)

pts = [(x, y, "a") for x, y in zip(xs, ys)] + [(x, y, "b") for x, y in zip(vx, vy)]
for lam, text in [(0, "No penalty. The curve hits every training point, using weights above 100."), (0.001, "A small penalty. The curve no longer touches every point, so training error rises a little. The weights are now under 3, and validation error is less than half of what it was."), (1, "A large penalty. Weights are squeezed so hard that the curve is nearly flat. Now it **underfits**.")]:
    w = fit(lam)
    extra = {}
    if lam == 1:
        extra = dict(ask=("Lambda is about to go from 0.001 to 1. What will the curve look like?", ["much flatter, missing the wave", "even closer to the training points", "the same, since the data hasn't changed"]))
    show(plot(points=pts, lines=[[(-1 + i / 50, pred(w, -1 + i / 50)) for i in range(101)]], box=(-1, 1, -2, 2), x="x", y="y"), vars(lam=lam, train_mse=round(mse(w, xs, ys), 3), validation_mse=round(mse(w, vx, vy), 3), largest_weight=round(max(abs(c) for c in w[1:]), 2)), note=text, **extra)
@end

Lambda is a capacity dial that turns the other way: more lambda, less freedom.

@quiz A model predicts flat prices with many feature weights and a bias. You set lambda to a billion and train it properly. What does it predict?
- Zero for every flat | The weights go to about zero, but the bias isn't penalised. It's still free to fit.
+ About the average training price, for every flat | With all weights near zero, only the bias is left. The single number with the smallest squared error is the mean.
- The same prices as with no penalty, only trained more slowly | The penalty changes which weights are best. At this size the weights matter far more than the errors.
@end

## What the penalty does in gradient descent

You update a weight by subtracting the learning rate times the slope. The penalty has a slope too, and it gets added to the slope from the data.

For L2, the slope of `lambda * w²` is `2 * lambda * w`. It's proportional to the weight: big weights are pulled hard toward zero, small ones gently.

For L1, the slope of `lambda * |w|` is `lambda` when `w` is positive and `-lambda` when it's negative. The pull has the **same size** however small the weight is.

@walk py One pull from each penalty
To see the penalty alone, pretend the slope from the data is 0.
== code
lr = 0.1
lam = 0.5
for w in [3, 0.1]:
    l2 = w - lr * 2 * lam * w
    l1 = w - lr * lam
    print(round(l2, 2), round(l1, 2))
== step 1 2
| lr = 0.1
| lam = 0.5
The learning rate and the strength of the penalty, the same for both.
== step 3
| w = 3
Start with the large weight.
== step 4
| l2 = 2.7
L2 subtracts `0.1 * 2 * 0.5 * 3 = 0.3`. That's a tenth of the weight.
== step 5
| l1 = 2.95
L1 subtracts `0.1 * 0.5 = 0.05`.
== step 6
| out: 2.7 2.95
| ask: For the weight 0.1, which penalty takes off a bigger share? :: L1, which takes half of it | L2, which takes half of it | both take a tenth
On the large weight, L2 pulled six times as hard as L1.
== step 4
| w = 0.1
| l2 = 0.09
L2 still takes a tenth: `0.1 - 0.01`.
== step 5
| l1 = 0.05
L1 still takes 0.05, which is half of what's there.
== step 6
| out: 0.09 0.05
One more L1 pull would reach exactly zero. L2 would give 0.081, then 0.0729, and keeps shrinking by a tenth.
@end

One problem with L1: a weight of 0.02 minus a pull of 0.05 is -0.03. It has jumped past zero, and the next step pushes it back to 0.02. The fix is to shrink by the fixed amount and **stop at zero** if you'd cross it. This is called **soft-thresholding**.

@code py Write the two updates
Write `soft(w, t)`: move `w` toward zero by `t`, and return `0.0` if `w` is within `t` of zero.

Then write `ridge_step(w, b, grad_w, grad_b, lr, lam)`, one gradient descent step with an L2 penalty. `w` and `grad_w` are lists, `grad_w` comes from the data alone, and the function returns the new `(w, b)`.
== starter
def soft(w, t):
    return w - t

def ridge_step(w, b, grad_w, grad_b, lr, lam):
    return (w, b)
== solution
def soft(w, t):
    if w > t:
        return w - t
    if w < -t:
        return w + t
    return 0.0

def ridge_step(w, b, grad_w, grad_b, lr, lam):
    new_w = [wi - lr * (g + 2 * lam * wi) for wi, g in zip(w, grad_w)]
    new_b = b - lr * grad_b
    return (new_w, new_b)
== tests
check("a positive weight comes down", soft(3.0, 0.5), 2.5)
check("a negative weight goes up", soft(-3.0, 0.5), -2.5)
check("a small weight stops at zero", soft(0.2, 0.5), 0.0)
check("a small negative weight stops at zero", soft(-0.2, 0.5), 0.0)
w, b = ridge_step([3.0, -1.0], 10.0, [0.0, 0.0], 0.0, 0.1, 0.5)
check("the penalty shrinks each weight", [round(x, 6) for x in w], [2.7, -0.9])
check("the bias is not penalised", b, 10.0)
w, b = ridge_step([1.0], 4.0, [2.0], 1.0, 0.1, 0.5)
check("data slope and penalty slope add", [round(x, 6) for x in w], [0.7])
check("the bias follows its own slope", round(b, 6), 3.9)
== wrong
def soft(w, t):
    return max(w - t, 0.0)

def ridge_step(w, b, grad_w, grad_b, lr, lam):
    new_w = [wi - lr * (g + 2 * lam * wi) for wi, g in zip(w, grad_w)]
    return (new_w, b - lr * grad_b)
== wrong
def soft(w, t):
    if w > t:
        return w - t
    if w < -t:
        return w + t
    return 0.0

def ridge_step(w, b, grad_w, grad_b, lr, lam):
    new_w = [wi - lr * (g + 2 * lam * wi) for wi, g in zip(w, grad_w)]
    new_b = b - lr * (grad_b + 2 * lam * b)
    return (new_w, new_b)
== hint
`soft` has three cases: well above zero, well below zero, and close enough to become zero.
== hint
In `ridge_step`, each new weight is `wi - lr * (g + 2 * lam * wi)`. The bias uses `grad_b` only.
== why
For L1 you'd take the ordinary step with the data slope, then pass each weight through `soft(wi, lr * lam)`. A weight stays at zero unless the data slope moves it by more than the pull in one step.
@end

@predict py Does either penalty reach zero?
a = 1.0
b = 1.0
for step in range(50):
    a = a - 0.1 * 2 * 0.5 * a
    b = max(b - 0.1 * 0.5, 0.0)

print(a == 0, b == 0)
== options
False True
True True
False False
== output
False True
== why
`a` is multiplied by 0.9 each time. After 50 steps it's about 0.005: small, and still in the model. `b` loses 0.05 each time, runs out after about 20 steps and stays at zero.

So L2 makes weights small and keeps every feature. L1 can remove features.
@end

@rule Which penalty
| | L2 | L1 |
|---|---|---|
| Pull toward zero | proportional to the weight | the same size always |
| Exact zeros | no, in practice | yes |
| Two near-copy columns | shares the weight between them | tends to keep one and drop the other, fairly arbitrarily |
| Reach for it when | most features carry a little signal | you suspect most features are useless, or you need a short list |

L2 is the usual first choice.
@end

## Two things to get right first

**Scale the features.** A weight's size depends on its column's units. Measure a distance in kilometres instead of metres, and the numbers in the column get 1,000 times smaller, so the weight must get 1,000 times bigger to make the same predictions. L2 then charges a million times more for the same model. Standardise each column, with the mean and standard deviation from training data, before you penalise.

**Choose lambda on validation data.** Try powers of ten, such as 0.001, 0.01, 0.1, 1 and 10, because the useful range is wide and doubling from 0.001 would waste most of your tries. Training error can't choose: it's always lowest with no penalty.

@spot py Every lambda is tried, and one line spoils the result
== code
lams = [0.001, 0.01, 0.1, 1, 10]
train, valid, test = split(rows)
models = {lam: fit(train, lam) for lam in lams}  ~~ fitting each candidate on the training rows is right
best = min(lams, key=lambda lam: mse(models[lam], test))  #!!
print(mse(models[best], test))  ~~ reporting the test error is right, once the choice was made without it
== why
`best` is chosen with the test rows, so lambda has been fitted to them. The number printed afterwards is no longer an honest estimate. Choose with `valid`, then look at `test` once.
@end

@code py Sweep lambda
`fit(train, lam)` returns a ridge line as `(w, b)`. Write `mse(model, rows)`, and `best_lambda(train, valid, lams)`, which returns the lambda whose model has the lowest validation MSE.
== starter
def fit(train, lam):
    n = len(train)
    mx = sum(x for x, _ in train) / n
    my = sum(y for _, y in train) / n
    w = sum((x - mx) * (y - my) for x, y in train) / n
    w /= sum((x - mx) ** 2 for x, _ in train) / n + lam
    return (w, my - w * mx)

def mse(model, rows):
    return 0

def best_lambda(train, valid, lams):
    return lams[0]
== solution
def fit(train, lam):
    n = len(train)
    mx = sum(x for x, _ in train) / n
    my = sum(y for _, y in train) / n
    w = sum((x - mx) * (y - my) for x, y in train) / n
    w /= sum((x - mx) ** 2 for x, _ in train) / n + lam
    return (w, my - w * mx)

def mse(model, rows):
    w, b = model
    return sum((w * x + b - y) ** 2 for x, y in rows) / len(rows)

def best_lambda(train, valid, lams):
    return min(lams, key=lambda lam: mse(fit(train, lam), valid))
== tests
train = [(-1, -2.6), (0, 0.9), (1, 3.8)]
valid = [(-2, -4.3), (-0.5, -0.55), (0.5, 1.95), (2, 5.7)]
check("mse of a perfect line", round(mse((2.5, 0.7), valid), 6), 0.0)
check("mse of a line that is 1 too high", round(mse((2.5, 1.7), valid), 6), 1.0)
check("picks the lambda that does best on validation", best_lambda(train, valid, [0.001, 0.01, 0.1, 1, 10]), 0.1)
check("order of the list doesn't matter", best_lambda(train, valid, [10, 1, 0.1, 0.01]), 0.1)
== wrong
def fit(train, lam):
    n = len(train)
    mx = sum(x for x, _ in train) / n
    my = sum(y for _, y in train) / n
    w = sum((x - mx) * (y - my) for x, y in train) / n
    w /= sum((x - mx) ** 2 for x, _ in train) / n + lam
    return (w, my - w * mx)

def mse(model, rows):
    w, b = model
    return sum((w * x + b - y) ** 2 for x, y in rows) / len(rows)

def best_lambda(train, valid, lams):
    return min(lams, key=lambda lam: mse(fit(train, lam), train))
== hint
A model is the pair `(w, b)`. Unpack it, then average the squared errors.
== hint
`min(lams, key=...)` takes a function that scores one lambda: fit on `train`, measure on `valid`.
== why
The training points suggest a slope of 3.2 and the validation points follow 2.5. Three training rows overstated it, and a little shrinking corrects that. Ten shrinks it almost flat.
@end

## Stopping early

There are other ways to hold a model back. More training data is one, including extra examples made by altering real ones, such as a photo flipped left to right (called **augmentation**). Neural networks also use **dropout**, which you'll meet with them.

The cheapest is **early stopping**: watch the validation error while you train, and keep the weights from the best moment. Weights start near zero and grow as training goes on, so stopping early tends to leave them smaller.

Validation error is bumpy, so you don't stop at the first rise. You wait for a set number of rounds without a new best. That number is the **patience**.

@code py Early stopping with patience
`errors` is the validation error after each round, numbered from 0. Stop once `patience` rounds in a row have failed to set a new best (strictly lower than the best so far). Return `(best_round, stop_round)`. If that never happens, `stop_round` is the last round.
== starter
def early_stop(errors, patience):
    return (0, 0)
== solution
def early_stop(errors, patience):
    best_round = 0
    for i, error in enumerate(errors):
        if error < errors[best_round]:
            best_round = i
        elif i - best_round >= patience:
            return (best_round, i)
    return (best_round, len(errors) - 1)
== tests
errors = [5.0, 4.0, 3.0, 3.5, 3.2, 3.6, 2.0]
check("patience 2 stops before the later dip", early_stop(errors, 2), (2, 4))
check("patience 3 stops one round later", early_stop(errors, 3), (2, 5))
check("patience 4 reaches the dip", early_stop(errors, 4), (6, 6))
check("a tie is not a new best", early_stop([2.0, 2.0, 2.0, 1.0], 2), (0, 2))
check("always improving runs to the end", early_stop([3.0, 2.0, 1.0], 1), (2, 2))
== wrong
def early_stop(errors, patience):
    best_round = 0
    for i, error in enumerate(errors):
        if error <= errors[best_round]:
            best_round = i
        elif i - best_round >= patience:
            return (best_round, i)
    return (best_round, len(errors) - 1)
== wrong
def early_stop(errors, patience):
    best = min(range(len(errors)), key=lambda i: errors[i])
    return (best, min(best + patience, len(errors) - 1))
== hint
Keep track of which round holds the best error so far. `i - best_round` is how many rounds have passed since.
== hint
If this error beats the best, update `best_round`. Otherwise, if `i - best_round >= patience`, return.
== why
You only know the past while training, so you can't pick the overall lowest of the whole list. A short patience saves time and can miss a later improvement, as with 2 here. A long one costs more training.
@end

@why Why punish size
A model with small weights can't change its output much when an input changes a little, so it has a hard time building the sharp wiggles that noise would need. A large weight is still allowed if it lowers the loss by more than it costs.

The price is bias. A penalised model is pulled toward zero even where the true weight is large. You accept a little bias to remove a lot of variance, and lambda sets the exchange rate.
@end

@deep A penalty so strong that training blows up
Without data, one L2 step multiplies the weight by `1 - 2 * lr * lambda`. With `lr = 0.1` and `lambda = 100` that factor is -19: the weight changes sign and grows 19 times at every step. A huge lambda needs a much smaller learning rate.

Many libraries also write the objective differently, for example with the sum of errors instead of the mean, or with a number `C` that works like 1 divided by lambda. So a lambda of 0.1 in one tool needn't mean the same in another. Sweep again when you switch.
@end

@ask
? Can I use both penalties at once?
Yes. Adding some of each is called **elastic net**. It gives zeros like L1 while treating groups of similar columns more evenly, at the price of a second number to choose.
? Does logistic regression use this too?
Yes, the same way: log loss plus the penalty. It also cures the problem you saw there, where weights grow forever on data that a line separates perfectly.
? Is regularisation needed with lots of data?
It matters less, because many rows already pin the weights down. It still helps when you have many columns compared with rows, and it costs little to try.
@end

@card What does an L2 penalty add to the gradient of a weight? :: 2 times lambda times the weight: a pull toward zero proportional to its size.
@card Why can L1 give weights of exactly zero when L2 doesn't? :: L1 pulls with the same size however small the weight is. L2's pull fades as the weight shrinks.
@card Why scale features before regularising? :: A weight's size depends on its column's units, so the penalty would punish some features far more than others for no reason.
