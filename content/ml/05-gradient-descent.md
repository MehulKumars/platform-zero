---
title: Walking downhill
goal: Run gradient descent by hand with real numbers and tune the learning rate.
min: 30
---
@sim descent
The height of the curve is the loss (how wrong), and the position along the bottom is one parameter. Press **One step** a few times. The **learning rate** slider sets how big the steps are, so try a small one and a large one.
== why
The ball always moves towards lower ground. How far it moves depends on the learning rate and on how steep the ground is, and a rate that's too large throws it across the valley.
@end

Trying every value of every parameter failed once there were many of them. There's a way to ask, at the values you have now, which direction makes the loss smaller.

## The slope of the loss

Take one parameter, \( w \), in `pred = w * x`, and the data (1, 2), (2, 4), (3, 6). The perfect value is 2. Suppose you're at \( w = 0 \) and don't know that. Call the loss at a given \( w \) by the name `L(w)`, here the MSE.

@walk py Which way is down from w = 0?
== code
def L(w):
    return sum((w * x - y) ** 2 for x, y in [(1, 2), (2, 4), (3, 6)]) / 3
h = 0.001
up = L(0 + h)
down = L(0 - h)
slope = (up - down) / (2 * h)
== step 4
| up = 18.6480
Nudge `w` up by a tiny amount `h` and measure the loss.
== step 5
| down = 18.6853
Nudge it down by the same amount.
== step 6
| ask: Going up in w made the loss smaller. So the slope is? :: negative | positive | zero
| slope = -18.667
The loss changed by −0.0373 while `w` moved 0.002. Change divided by distance is the **slope**: here the loss falls about 18.7 for each 1 added to `w`.
@end

@rule One step of gradient descent
1. Find the slope of the loss for **every** parameter, all at the current values.
2. Then change every parameter: `w = w - lr * slope`.
3. Repeat until the loss stops falling by any amount you care about.

`lr` is the **learning rate**, a small positive number you choose. A positive slope means raising `w` makes things worse, so you subtract and `w` goes down. A negative slope makes `w` go up. The list of all the slopes is called the **gradient**.
@end

@code py Measure a slope
Write `slope(f, w)` for any function `f`, using the two nudges. Use `h = 0.001`.
== starter
def slope(f, w):
    return f(w)
== solution
def slope(f, w):
    h = 0.001
    return (f(w + h) - f(w - h)) / (2 * h)
== tests
check("w squared at 3", round(slope(lambda w: w * w, 3), 3), 6.0)
check("w squared at -3", round(slope(lambda w: w * w, -3), 3), -6.0)
check("at the bottom it's flat", round(slope(lambda w: (w - 2) ** 2, 2), 3), 0.0)
check("a straight line", round(slope(lambda w: 5 * w + 1, 10), 3), 5.0)
== wrong
def slope(f, w):
    h = 0.001
    return (f(w + h) - f(w - h)) / h
== wrong
def slope(f, w):
    h = 0.001
    return f(w + h) - f(w - h)
== hint
The two points are `2 * h` apart. Slope is change in height divided by distance moved.
== why
This works on any function, at the price of two loss calculations for each parameter. For MSE there's a shortcut.
@end

## A formula for the slope

Take one example with error `e = w*x + b - y`. Raise \( w \) by \( h \) and the error becomes \( e + xh \). Lower it and the error becomes \( e - xh \). Put both squares into the nudge recipe:

```math
\frac{(e + xh)^2 - (e - xh)^2}{2h} = \frac{4exh}{2h} = 2ex
```

So the slope for \( w \) is the mean of `2 * error * x` over all examples. For \( b \), a nudge changes the error by \( h \) itself, with no \( x \), so it's the mean of `2 * error`. (If you know calculus, this is the power rule.) These two slopes are usually written `dw` and `db`.

@walk py Two steps on the data (1,3), (2,5), (3,7)
The data follows y = 2x + 1. Start at w = 0, b = 0 with `lr = 0.1`.
== step
| w, b = 0, 0
| errors = [-3, -5, -7]
| loss = 27.67
Every prediction is 0. The loss is (9 + 25 + 49) / 3.
== step
| dw = -22.67
| db = -10
`dw` is the mean of −6, −20 and −42. `db` is the mean of −6, −10 and −14.
== step
| ask: What is the new w? :: 2.27 | -2.27 | 22.67
| w, b = 2.27, 1.0
`w = 0 - 0.1 × (-22.67)` and `b = 0 - 0.1 × (-10)`. Both slopes were negative, so both went up.
== step
| errors = [0.27, 0.53, 0.8]
| loss = 0.33
The loss fell from 27.67 to 0.33. Now the predictions are a bit high.
== step
| dw = 2.49
| db = 1.07
The errors are positive, so the slopes are too.
== step
| w, b = 2.02, 0.89
| loss = 0.005
Both come down a little. The steps are smaller now although `lr` is the same, because the slopes are smaller.
@end

@predict py One step by hand. What are w and b afterwards?
w, b, lr = 1.0, 0.0, 0.1
x, y = 2, 5
error = w * x + b - y
w, b = w - lr * 2 * error * x, b - lr * 2 * error
print(round(w, 2), round(b, 2))
== options
2.2 0.6
-0.2 -0.6
1.6 0.3
== output
2.2 0.6
== why
The prediction is 2 and the truth 5, so the error is −3. The slopes are −12 and −6, and subtracting 0.1 of each **raises** both. Adding the slope instead would give −0.2 and −0.6, which is further from the truth.
@end

@spot py This training step runs, but it isn't quite gradient descent. Which line is wrong?
== code
def step(w, b, data, lr):
    dw = sum(2 * (w * x + b - y) * x for x, y in data) / len(data)  ~~ the mean of 2 * error * x
    w = w - lr * dw  ~~ the right direction and size
    db = sum(2 * (w * x + b - y) for x, y in data) / len(data)  #!!
    return w, b - lr * db  ~~ the right update for b
== why
`db` is computed with the **new** `w`, so the two slopes describe two different places. Compute both slopes first, then change both parameters.
@end

@code py Train a line
Write `train(data, lr, steps)`. Start with `w` and `b` at 0 and return both after that many steps.
== starter
def train(data, lr, steps):
    w, b = 0.0, 0.0
    return w, b
== solution
def train(data, lr, steps):
    w, b = 0.0, 0.0
    n = len(data)
    for _ in range(steps):
        errors = [w * x + b - y for x, y in data]
        dw = sum(2 * e * x for e, (x, y) in zip(errors, data)) / n
        db = sum(2 * e for e in errors) / n
        w, b = w - lr * dw, b - lr * db
    return w, b
== tests
data = [(1, 3), (2, 5), (3, 7)]
check("one step", [round(v, 2) for v in train(data, 0.1, 1)], [2.27, 1.0])
check("two steps", [round(v, 2) for v in train(data, 0.1, 2)], [2.02, 0.89])
check("many steps find the line", [round(v, 2) for v in train(data, 0.1, 500)], [2.0, 1.0])
== wrong
def train(data, lr, steps):
    w, b = 0.0, 0.0
    n = len(data)
    for _ in range(steps):
        w -= lr * sum(2 * (w * x + b - y) * x for x, y in data) / n
        b -= lr * sum(2 * (w * x + b - y) for x, y in data) / n
    return w, b
== hint
Inside the loop, make the list of errors once, from the current `w` and `b`.
== hint
Get `dw` and `db` from that list, then update in one line: `w, b = w - lr * dw, b - lr * db`.
== why
Both slopes come from one list of errors, so they can't get out of step.
@end

## Choosing the learning rate

Too small, and thousands of steps barely move. Too large, and each step jumps over the bottom to a higher point on the other side, so the loss **grows**. The safe size depends on the data.

@predict py The same pattern with x a hundred times larger. What happens to the loss at lr = 0.1?
data = [(100, 201), (200, 401), (300, 601)]
w = 0.0
for step in range(3):
    loss = sum((w * x - y) ** 2 for x, y in data) / 3
    print(loss > 1_000_000)
    w -= 0.1 * sum(2 * (w * x - y) * x for x, y in data) / 3
== options
False\nFalse\nFalse
False\nTrue\nTrue
True\nTrue\nTrue
== output
False
True
True
== why
Each slope is `2 * error * x`, and with `x` in the hundreds both factors are large. The first step overshoots enormously. Scaling the feature, as in the features lesson, lets one ordinary rate work, where unscaled data would force a tiny one.
@end

@why Why a slope, and what it can't see
One pass over the data gives all the slopes at once, whether there are 2 parameters or 2 million. The slope only describes the ground right where you stand. A line with MSE has a single bowl-shaped valley, so downhill leads to the bottom. Neural networks have complicated surfaces where a slope of 0 can be a small dip, a flat stretch or a pass between two valleys.
@end

@quiz Training a small neural network, every slope is 0 and the loss is still high. What does that tell you?
- This is the best the network can do | A slope of 0 only describes the spot you're on. Lower ground may lie further away.
+ The ground is flat right here, so the steps have stopped, though better parameters may exist | Each update subtracts `lr * 0`, so nothing moves. Starting from other values is one thing to try.
- The learning rate is too large | A rate that's too large makes the loss jump or grow. Here nothing moves at all.
@end

## Using part of the data

Using every row for each step is **batch** gradient descent. **Stochastic** gradient descent uses one random row per step. **Mini-batch** takes a few, such as 32. Fewer rows give a rougher slope but a far cheaper step. One full pass over the data is an **epoch**.

@code py Cut an epoch into mini-batches
Write `batches(rows, size, rng)`. Return a list of lists: all rows, shuffled with `rng.shuffle`, cut into pieces of `size`. The last may be shorter. Don't change `rows`.
== starter
import random

def batches(rows, size, rng):
    return [rows]
== solution
import random

def batches(rows, size, rng):
    mixed = list(rows)
    rng.shuffle(mixed)
    return [mixed[i:i + size] for i in range(0, len(mixed), size)]
== tests
import random
rows = list(range(10))
got = batches(rows, 4, random.Random(3))
want = list(range(10))
random.Random(3).shuffle(want)
check("sizes are 4, 4 and 2", [len(b) for b in got], [4, 4, 2])
check("shuffled with rng", [x for b in got for x in b], want)
check("the original list is unchanged", rows, list(range(10)))
== wrong
import random

def batches(rows, size, rng):
    rng.shuffle(rows)
    return [rows[i:i + size] for i in range(0, len(rows), size)]
== wrong
import random

def batches(rows, size, rng):
    return [rng.sample(rows, size) for _ in range(len(rows) // size)]
== hint
Copy first with `list(rows)`, then shuffle the copy.
== hint
`range(0, len(mixed), size)` gives the start of each piece.
== why
Shuffling stops every batch from being, say, all of one month. Passing `rng` in lets you repeat a run exactly while you're debugging.
@end

@open Your training prints loss 5, then 9, then 40. What's happening, and what do you try?
== model
The loss is growing, so each step overshoots the bottom and lands higher on the other side. Lower the learning rate, for instance by a factor of 10. Check whether the features are scaled, because large values make large slopes. If even a tiny rate makes it grow, suspect the code: a plus where the update needs a minus, or a wrong slope. Compare the formula with the two-nudge slope.
== rubric
- Says the steps are too large and overshoot
- Lowers the learning rate
- Mentions scaling the features
- Considers a sign or slope bug, and how to check it
@end

@ask
? How do I pick the first learning rate?
Try 1, 0.1, 0.01 and 0.001 on scaled data, run a few steps of each, and take the largest one where the loss falls steadily.
? Is a slope of 0 always the best point?
For a line with MSE, yes. In general it only means the ground is flat there.
@end

@card The update rule? :: <code>w = w - lr * slope</code>, with all slopes computed before any parameter changes.
@card MSE slopes for <code>w*x + b</code>? :: <code>dw = mean(2*error*x)</code>, <code>db = mean(2*error)</code>, where error = prediction - truth.
@card Loss rises step after step. First suspect? :: The learning rate is too large. Also check feature scaling and the sign of the update.
