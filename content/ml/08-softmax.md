---
title: Softmax
goal: Turn scores for many classes into probabilities and a loss.
min: 27
---
@predict py Three yes or no models, one message
import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z))

# scores for "billing", "bug" and "account"
ps = [sigmoid(2), sigmoid(1), sigmoid(0)]
print([round(p, 2) for p in ps])
print(round(sum(ps), 2))
== options
[0.88, 0.73, 0.5]\n2.11
[0.67, 0.24, 0.09]\n1.0
[0.67, 0.33, 0.0]\n1.0
== output
[0.88, 0.73, 0.5]
2.11
== why
Each sigmoid answers its own yes or no question and knows nothing about the other two. So the three numbers add up to 2.11. If every message belongs to exactly one of the three queues, the chances should add up to 1.
@end

A support desk sorts each message into one queue: billing, bug or account. Logistic regression gave one score and one probability. With three classes you give **each class its own weights and bias**, so each gets its own score.

| Class | weight for money words | weight for crash words | bias |
|---|---|---|---|
| billing | 2 | -1 | 0 |
| bug | -1 | 2 | 0 |
| account | 0 | 0 | 0.5 |

A message with 1 money word and 0 crash words scores 2 for billing, -1 for bug and 0.5 for account. The weights form a matrix: one row per class, one column per feature.

Now you have to turn three scores into three probabilities that share a total of 1.

## Softmax

Raise \( e \) to each score, then divide each result by the total of the results. That operation is called **softmax**:

```math
p_i = \frac{e^{z_i}}{\sum_j e^{z_j}}
```

\( z_i \) is the score of class i and \( p_i \) its probability. The sign \( \sum_j \) means "add up over every class j".

@walk text Scores 2, 1 and 0
== step
| row scores: 2 | 1 | 0
One score per class: cat, rabbit and dog, for a photo of a pet.
== step
| row scores: 2 | 1 | 0
| row e^score: 7.39 | 2.72 | 1
Raise e to each score. Every result is above zero, even for a negative score.
== step
| row e^score: 7.39 | 2.72 | 1
| total = 11.11
Add them up.
== step
| total = 11.11
| row probabilities: 0.665 | 0.245 | 0.090
| ask: What do the three probabilities add up to? :: 1 | 3 | 11.11
Divide each by the total: 7.39 / 11.11 is 0.665, and so on. The shares add up to 1.
@end

@rule Softmax
1. Raise e to the power of each class's score.
2. Add the results.
3. Divide each result by that sum.

Every probability is above 0, they add up to 1, and the class with the highest score has the highest probability.
@end

@why Why powers of e
Scores can be negative, and a share of a total can't. Dividing each score by the sum would give nonsense for scores such as 2 and -2, whose sum is 0.

A power of e is always positive and always grows when the score grows. It also turns a **difference** between scores into a **ratio** between probabilities: \( p_i / p_j = e^{z_i - z_j} \). In the walk, cat is one point above rabbit, so it's 2.72 times as likely. That's the same "scores are log odds" idea you met with the sigmoid.
@end

Because the classes share one total, the outputs depend on each other. Raise the score for dog and the probabilities for cat and rabbit both fall, although their scores didn't move.

@quiz The pet scores are cat 2, rabbit 1, dog 0. Only the dog score rises, to 2. What happens to the probability of cat?
+ It falls, although the cat score didn't change | Dog now takes a bigger share of the same total of 1. Cat drops from 0.665 to about 0.42.
- It stays at 0.665 | That would be true with a separate sigmoid per class. Softmax divides by a total that includes dog.
- It rises, because all the powers in the total grew | A bigger total makes cat's share smaller, not larger.
@end

@predict py Add 10 to every score
import math

def softmax(z):
    powers = [math.exp(v) for v in z]
    return [round(p / sum(powers), 3) for p in powers]

print(softmax([2, 1, 0]))
print(softmax([12, 11, 10]))
print(softmax([4, 2, 0]))
== options
[0.665, 0.245, 0.09]\n[0.665, 0.245, 0.09]\n[0.867, 0.117, 0.016]
[0.665, 0.245, 0.09]\n[0.364, 0.333, 0.303]\n[0.665, 0.245, 0.09]
[0.665, 0.245, 0.09]\n[0.665, 0.245, 0.09]\n[0.665, 0.245, 0.09]
== output
[0.665, 0.245, 0.09]
[0.665, 0.245, 0.09]
[0.867, 0.117, 0.016]
== why
Only the **differences** between scores matter. Adding 10 multiplies every power by the same \( e^{10} \), which cancels in the division. Doubling the scores doubles the differences, so the leader takes a bigger share.
@end

## Scores of a thousand

`math.exp(1000)` is too big for Python and raises an `OverflowError`. You saw the way out above: adding the same number to all scores changes nothing. So subtract the largest score from each one first. The largest becomes 0, the rest are negative, and no power is above 1.

@code py A softmax that survives big scores
Write `softmax(z)` for a list of scores. It returns a list of probabilities.
== starter
import math

def softmax(z):
    powers = [math.exp(v) for v in z]
    return [p / sum(powers) for p in powers]
== solution
import math

def softmax(z):
    top = max(z)
    powers = [math.exp(v - top) for v in z]
    total = sum(powers)
    return [p / total for p in powers]
== tests
check("the pet scores", [round(p, 3) for p in softmax([2, 1, 0])], [0.665, 0.245, 0.09])
check("scores of a thousand", [round(p, 3) for p in softmax([1000, 999, 998])], [0.665, 0.245, 0.09])
check("very negative scores", [round(p, 3) for p in softmax([-1000, -1000])], [0.5, 0.5])
check("one class far ahead", [round(p, 3) for p in softmax([0, 1000])], [0.0, 1.0])
== wrong
import math

def softmax(z):
    top = max(z)
    powers = [math.exp(v) / math.exp(top) for v in z]
    total = sum(powers)
    return [p / total for p in powers]
== wrong
import math

def softmax(z):
    powers = [math.exp(min(v, 700)) for v in z]
    total = sum(powers)
    return [p / total for p in powers]
== hint
Which single number can you subtract from every score so that none of them is positive?
== hint
`top = max(z)`, and then take `math.exp(v - top)`. The subtraction has to happen inside `exp`, before the power is computed.
== why
The second test would overflow without the shift. The third shows the other side: every power of -1000 rounds to 0.0, the total is 0 and the division fails. After the shift the largest score gives exactly 1, so the total is never zero.
@end

## The loss

Training needs a loss, and it's the log loss idea again: **minus the log of the probability given to the true class**. It's called **cross-entropy**. For the pet photo:

| The truth | its probability | loss |
|---|---|---|
| cat | 0.665 | 0.41 |
| rabbit | 0.245 | 1.41 |
| dog | 0.090 | 2.41 |

Only the true class's probability appears. The others still count, because they took share away from it.

The slope is tidy too. Write the truth as a **one-hot** list, a 1 for the true class and 0 elsewhere. For the score of class i,

```math
\text{slope} = p_i - y_i
```

where \( y_i \) is that 1 or 0. If the photo is a rabbit, the slopes are 0.665, -0.755 and 0.090. Gradient descent subtracts the slope, so the rabbit score goes up and the others go down, the confident wrong one most. To get the slope for one weight, multiply by the feature, as before.

@code py Cross-entropy and its slopes
Return the pair `(loss, slopes)` for one example, where `true` is the index of the right class. It has to work even when the true class's probability is so small that it rounds to 0.0, and `math.log(0)` would fail.
== starter
import math

def cross_entropy(z, true):
    top = max(z)
    powers = [math.exp(v - top) for v in z]
    total = sum(powers)
    p = [v / total for v in powers]
    loss = -math.log(p[true])
    slopes = []
    return loss, slopes
== solution
import math

def cross_entropy(z, true):
    top = max(z)
    powers = [math.exp(v - top) for v in z]
    total = sum(powers)
    p = [v / total for v in powers]
    loss = math.log(total) - (z[true] - top)
    slopes = [p[i] - (1 if i == true else 0) for i in range(len(z))]
    return loss, slopes
== tests
loss, slopes = cross_entropy([2, 1, 0], 1)
check("loss when the truth is the middle class", round(loss, 2), 1.41)
check("slopes", [round(s, 3) for s in slopes], [0.665, -0.755, 0.09])
check("loss when the leader is right", round(cross_entropy([2, 1, 0], 0)[0], 2), 0.41)
check("hopelessly wrong still gives a number", round(cross_entropy([1000, 0], 1)[0], 3), 1000.0)
check("its slopes", cross_entropy([1000, 0], 1)[1], [1.0, -1.0])
== wrong
import math

def cross_entropy(z, true):
    top = max(z)
    powers = [math.exp(v - top) for v in z]
    total = sum(powers)
    p = [v / total for v in powers]
    loss = -math.log(max(p[true], 1e-15))
    slopes = [p[i] - (1 if i == true else 0) for i in range(len(z))]
    return loss, slopes
== wrong
import math

def cross_entropy(z, true):
    top = max(z)
    powers = [math.exp(v - top) for v in z]
    total = sum(powers)
    p = [v / total for v in powers]
    loss = math.log(total) - (z[true] - top)
    slopes = [(1 if i == true else 0) - p[i] for i in range(len(z))]
    return loss, slopes
== hint
The slopes are one subtraction per class: the probability minus 1 for the true class, minus 0 for the others.
== hint
For the loss, use a rule of logs: the log of a division is one log minus the other. `p[true]` is `exp(z[true] - top) / total`.
== hint
`log(exp(a) / total)` is `a - log(total)`, so the loss is `log(total) - (z[true] - top)`. No tiny number is ever formed.
== why
Working with the log directly never builds the probability that rounds to 0. Clipping, as in the last lesson, avoids the crash but caps the loss at about 34.5 when the real value is 1000. Libraries do the same as this solution, which is why they ask you for scores and not for probabilities.
@end

## Two classes, and temperature

With two classes, divide the top and bottom of softmax's first output by \( e^{z_2} \) and you get

```math
p_1 = \frac{1}{1 + e^{-(z_1 - z_2)}}
```

That's the sigmoid of the difference between the scores. Logistic regression is softmax with two classes, with one score fixed at 0.

Sometimes you divide all the scores by a number `T` above 0 before softmax. `T` is called the **temperature**. It changes how spread out the probabilities are.

@viz The same scores at three temperatures
The scores stay 2, 1 and 0. Only T changes.
== draw
import math
def soft(z):
    powers = [math.exp(v - max(z)) for v in z]
    return [p / sum(powers) for p in powers]
for T, text in [(1, "T = 1 is plain softmax."), (0.5, "Dividing by 0.5 doubles the differences, so the leader takes more. As T nears 0 it takes nearly everything."), (5, "Dividing by 5 shrinks the differences, so the three shares move toward one third each.")]:
    p = soft([v / T for v in [2, 1, 0]])
    show(plot(bars=[("cat", round(p[0], 3)), ("rabbit", round(p[1], 3)), ("dog", round(p[2], 3))], box=(0, 1, 0, 1)), vars(T=T), note=text)
@end

Temperature never changes which class is highest. Language models use it when they pick the next word: low for steadier text, higher for more varied text.

@quiz A news site tags each article with any of: sport, politics, money, science. An article about stadium funding deserves three tags. Which outputs fit?
- One softmax over the four tags, keeping those above 0.5 | Softmax shares one total of 1, so at most one tag can be above 0.5. Three relevant tags would each get about 0.33.
+ Four separate sigmoids, one per tag | Each tag is its own yes or no question, so several can be near 1 at once. This is called multi-label.
- One softmax, always keeping the top three | An article that only concerns sport would get two wrong tags.
- A softmax with temperature close to 0 | That pushes nearly all the share to one tag, the opposite of what you need.
@end

@quiz A three-queue router receives "what time does your shop open?" and answers account 0.7, billing 0.2, bug 0.1. Why didn't it say "none of these"?
+ Softmax always splits a total of 1 among the classes it was given | There is no place for "none". To get it, you add an "other" class with training examples, or send low top probabilities to a person and check that this catches such messages.
- It would have, if the message had scored 0 for every class | Equal scores give one third each. That's still three queues.
- It did, because 0.7 is below 1 | A probability below 1 says nothing about messages unlike the training data. Models can give high shares to them.
@end

@code py Train a three-queue router
Each ticket has two features (money words, crash words) and a class 0, 1 or 2. Finish one round of gradient descent: for every row, find the probabilities, and add `(p[c] - y) * x[j] / n` to the slope of class c's weight j and `(p[c] - y) / n` to its bias slope. `y` is 1 for the true class and 0 otherwise.
== starter
import math

def softmax(z):
    powers = [math.exp(v - max(z)) for v in z]
    return [p / sum(powers) for p in powers]

def step(W, b, rows, labels, lr):
    n = len(rows)
    dW = [[0.0, 0.0] for _ in range(3)]
    db = [0.0, 0.0, 0.0]
    for x, true in zip(rows, labels):
        pass  # your code
    new_W = [[W[c][j] - lr * dW[c][j] for j in range(2)] for c in range(3)]
    new_b = [b[c] - lr * db[c] for c in range(3)]
    return new_W, new_b
== solution
import math

def softmax(z):
    powers = [math.exp(v - max(z)) for v in z]
    return [p / sum(powers) for p in powers]

def step(W, b, rows, labels, lr):
    n = len(rows)
    dW = [[0.0, 0.0] for _ in range(3)]
    db = [0.0, 0.0, 0.0]
    for x, true in zip(rows, labels):
        z = [W[c][0] * x[0] + W[c][1] * x[1] + b[c] for c in range(3)]
        p = softmax(z)
        for c in range(3):
            error = p[c] - (1 if c == true else 0)
            db[c] += error / n
            for j in range(2):
                dW[c][j] += error * x[j] / n
    new_W = [[W[c][j] - lr * dW[c][j] for j in range(2)] for c in range(3)]
    new_b = [b[c] - lr * db[c] for c in range(3)]
    return new_W, new_b
== tests
rows = [[3, 0], [2, 0], [0, 3], [0, 2], [0, 0], [0.5, 0.5]]
labels = [0, 0, 1, 1, 2, 2]
W0, b0 = [[0.0, 0.0] for _ in range(3)], [0.0, 0.0, 0.0]
W, b = step(W0, b0, rows, labels, 1.0)
check("billing weights after one step", [round(v, 4) for v in W[0]], [0.5278, -0.3056])
check("other weights after one step", [round(v, 4) for v in W[2]], [-0.2222, -0.2222])
for _ in range(1000):
    W, b = step(W, b, rows, labels, 0.5)
def queue(x):
    z = [W[c][0] * x[0] + W[c][1] * x[1] + b[c] for c in range(3)]
    return z.index(max(z))
check("all six tickets reach their queue", [queue(x) for x in rows], labels)
check("new tickets", [queue([4, 0]), queue([0, 4]), queue([0.2, 0])], [0, 1, 2])
== wrong
import math

def softmax(z):
    powers = [math.exp(v - max(z)) for v in z]
    return [p / sum(powers) for p in powers]

def step(W, b, rows, labels, lr):
    n = len(rows)
    dW = [[0.0, 0.0] for _ in range(3)]
    db = [0.0, 0.0, 0.0]
    for x, true in zip(rows, labels):
        z = [W[c][0] * x[0] + W[c][1] * x[1] + b[c] for c in range(3)]
        p = softmax(z)
        error = p[true] - 1
        db[true] += error / n
        for j in range(2):
            dW[true][j] += error * x[j] / n
    new_W = [[W[c][j] - lr * dW[c][j] for j in range(2)] for c in range(3)]
    new_b = [b[c] - lr * db[c] for c in range(3)]
    return new_W, new_b
== hint
For one row you need three scores first, one per class, and then `softmax` of them.
== hint
Loop over all three classes, not only the true one. The wrong classes have `y = 0` and an error of `p[c]`.
== hint
`error = p[c] - (1 if c == true else 0)`, then add `error * x[j] / n` to `dW[c][j]` and `error / n` to `db[c]`.
== why
Every class learns from every row. The true class is pulled up by the share it was missing, and each other class is pushed down by the share it took. If you only update the true class, nothing ever lowers a score.
@end

@ask
? Why is it called soft max?
A plain "max" would give the highest score everything and the others nothing. Softmax does a softened version: the highest gets the most, and the rest keep some. A soft version also has a slope everywhere, so gradient descent can use it.
? Are these probabilities honest?
Not automatically. They add up to 1 by construction, which says nothing about how often the model is right. You check that on data it hasn't seen.
? Do I need one row of weights per class even though one could be fixed?
No. Since shifting all scores changes nothing, one row is redundant. Most code keeps it anyway, because treating all classes alike is simpler.
@end

@card What does softmax do with a list of scores? :: Raises e to each score and divides by the sum, giving positive numbers that add up to 1.
@card Why subtract the largest score before softmax? :: Shifting every score by the same amount changes nothing, and it keeps exp from overflowing.
@card Several labels can be true at once. Softmax or sigmoids? :: One sigmoid per label. Softmax makes the classes share a total of 1.
