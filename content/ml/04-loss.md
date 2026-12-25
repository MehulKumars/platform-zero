---
title: Measuring how wrong
goal: Compute a loss and choose one that matches what errors cost.
min: 30
---
@predict py Two delivery-time models. Which has the smaller total of signed errors?
truth = [30, 25, 40]
a = [31, 24, 41]
b = [50, 5, 41]
print(sum(p - t for p, t in zip(a, truth)))
print(sum(p - t for p, t in zip(b, truth)))
== options
1\n1
3\n41
1\n41
== output
1
1
== why
Model A is off by a minute each time. Model B is off by 20, 20 and 1. Their signed totals are the same, because +20 and −20 cancel.
@end

So far the answers were yes or no, and you counted mistakes. Now the answer is a number, such as delivery minutes, and "wrong" comes in sizes. A model for it can be

```math
\text{pred} = w x + b
```

Here \( x \) is the distance in km, \( w \) is the **slope**, the extra minutes per km, and \( b \) is the prediction at 0 km. With \( w = 4 \) and \( b = 10 \), a 5 km delivery is predicted at 4 × 5 + 10 = 30 minutes.

To choose \( w \) and \( b \) you need one number saying how badly a pair does on all the examples. That number is the **loss**, and lower is better. It starts from each example's **error**, prediction minus truth.

## Three ways to add up errors

The predictions are 31, 24 and 50 minutes. The truths are 30, 25 and 40.

@walk py MAE, MSE and RMSE
== code
errors = [1, -1, 10]
sizes = [abs(e) for e in errors]
mae = sum(sizes) / len(errors)
squares = [e ** 2 for e in errors]
mse = sum(squares) / len(errors)
rmse = mse ** 0.5
== step 1
| errors = [1, -1, 10]
Prediction minus truth for each delivery. The minus sign means that one was predicted too early.
== step 2
| sizes = [1, 1, 10]
`abs` drops the sign, so nothing can cancel.
== step 3
| mae = 4.0
**Mean absolute error**: the average size, 12 / 3. "Off by 4 minutes on average."
== step 4
| ask: What share of the sum of the squares comes from the error of 10? :: about 98% | about 83% | about 33%
| squares = [1, 1, 100]
Squaring also removes signs, but it makes big errors far bigger. The one bad delivery is now 100 of 102.
== step 5
| mse = 34.0
**Mean squared error**: 102 / 3. It's in "minutes squared", which nobody can picture.
== step 6
| rmse = 5.83
**Root mean squared error** takes the square root, which brings the number back to minutes.
@end

@rule The three losses
| Name | Recipe | Unit | A single big error |
|---|---|---|---|
| MAE | mean of `abs(error)` | same as the label | counts in proportion to its size |
| MSE | mean of `error ** 2` | label squared | counts by its size squared |
| RMSE | square root of MSE | same as the label | as MSE, and ranks models the same way |

The signed mean, `sum(errors) / n`, isn't a loss: it can be 0 while every prediction is far off.
@end

With squares, one error of 10 costs 100, exactly as much as a **hundred** errors of 1.

@predict py Errors of 2, 2, 2 against errors of 0, 0, 5
for errors in [[2, -2, 2], [0, 0, 5]]:
    mae = sum(abs(e) for e in errors) / 3
    mse = sum(e * e for e in errors) / 3
    print(round(mae, 2), round(mse, 2))
== options
2.0 4.0\n1.67 8.33
2.0 4.0\n1.67 2.78
0.67 4.0\n1.67 25.0
== output
2.0 4.0
1.67 8.33
== why
MAE prefers the second model (1.67 is less than 2). MSE prefers the first (4 is less than 8.33). The choice of loss decides which model wins.
@end

@code py Write both losses
`preds` and `truths` are lists of the same length. Write `mae` and `mse`.
== starter
def mae(preds, truths):
    return sum(p - t for p, t in zip(preds, truths)) / len(truths)

def mse(preds, truths):
    return mae(preds, truths) ** 2
== solution
def mae(preds, truths):
    return sum(abs(p - t) for p, t in zip(preds, truths)) / len(truths)

def mse(preds, truths):
    return sum((p - t) ** 2 for p, t in zip(preds, truths)) / len(truths)
== tests
check("MAE of the deliveries", mae([31, 24, 50], [30, 25, 40]), 4.0)
check("MSE of the deliveries", mse([31, 24, 50], [30, 25, 40]), 34.0)
check("opposite errors don't cancel", mae([12, 8], [10, 10]), 2.0)
check("a perfect model", mse([5, 6], [5, 6]), 0.0)
== wrong
def mae(preds, truths):
    return abs(sum(p - t for p, t in zip(preds, truths))) / len(truths)

def mse(preds, truths):
    return sum((p - t) ** 2 for p, t in zip(preds, truths)) / len(truths)
== wrong
def mae(preds, truths):
    return sum(abs(p - t) for p, t in zip(preds, truths)) / len(truths)

def mse(preds, truths):
    return sum(p - t for p, t in zip(preds, truths)) ** 2 / len(truths)
== hint
Do the `abs` or the square **inside** the sum, on each error, before anything is added.
== why
The order is the point: remove the sign or square each error first, then average.
@end

## Seeing a loss move

@viz Three lines through the same points
The dots are deliveries (km, minutes), and the last one hit a road closure. Each upright stroke is one error.
== draw
data = [(1, 15), (2, 18), (3, 21), (4, 27), (5, 50)]
for w, b in [(3, 3), (4, 11), (8, 2)]:
    preds = [w * x + b for x, _ in data]
    errs = [p - y for p, (_, y) in zip(preds, data)]
    mae = sum(map(abs, errs)) / 5
    mse = sum(e * e for e in errs) / 5
    lines = [([(0, b), (6, 6 * w + b)], f"w={w}, b={b}")] + [([(x, y), (x, w * x + b)], "", "hi") for x, y in data]
    show(plot(points=data, lines=lines, x="km", y="minutes", box=(0, 6, 0, 55)), vars(w=w, b=b, mae=round(mae, 1), mse=round(mse, 1)), note={(3, 3): "This line runs too low. Every error is negative.", (4, 11): "Higher and a bit steeper. It passes through or close to four dots and misses the closure by 19. Its MAE is the lowest of the three.", (8, 2): "Much steeper, to reach for the last dot. Three of the first four predictions are now far worse, so MAE rises from 4.4 to 5.0. MSE drops from 73.2 to 32.6, because the big miss shrank from 19 to 8."}[(w, b)])
@end

A point far from the rest is an **outlier**. MSE pulls the line towards it, because shrinking one large error is worth many small ones. MAE mostly stays with the bulk of the points.

## The best single guess

Take the simplest model: always predict the same number \( c \). Which \( c \) is best?

@code py Find it by trying
For the waiting times below, set `best_mae` and `best_mse` to the whole number from 0 to 60 with the lowest loss of each kind.
== starter
waits = [10, 11, 12, 13, 54]

best_mae = 0
best_mse = 0
print(best_mae, best_mse)
== solution
waits = [10, 11, 12, 13, 54]

def mae(c):
    return sum(abs(c - y) for y in waits) / len(waits)

def mse(c):
    return sum((c - y) ** 2 for y in waits) / len(waits)

best_mae = min(range(61), key=mae)
best_mse = min(range(61), key=mse)
print(best_mae, best_mse)
== tests
check("best guess for MAE", best_mae, 12)
check("best guess for MSE", best_mse, 20)
== wrong
waits = [10, 11, 12, 13, 54]
best_mae = 20
best_mse = 12
== hint
Write a function of `c` that returns the loss of guessing `c` for every wait.
== hint
`min(range(61), key=mae)` returns the `c` with the smallest `mae(c)`.
== why
12 is the **median**, the middle value when sorted. 20 is the **mean**. This always holds: MAE is lowest at the median and MSE at the mean. The one long wait pulls the mean 8 above the median.
@end

@why Why there are two, and why not count mistakes
MSE changes smoothly as \( w \) moves, and its steepness shrinks as you near the best value. The next lesson uses that to walk there. With MAE, a far-off row pulls no harder than a near one, so it's sturdier when some rows are garbage.

Counting predictions that miss by over 5 minutes sounds natural, but nudging \( w \) a little usually changes no row from miss to hit. The count stays flat, then jumps, so it gives a search no hint which way to go.
@end

@quiz A dispatcher says: "A few minutes late is nothing. A 40 minute delay loses us the customer." Which loss fits better for training?
+ MSE | A 40 minute error costs 1,600, as much as 400 errors of 2 minutes, so the model works hard to avoid it.
- MAE | A 40 minute error costs the same as 20 errors of 2 minutes. That undersells what the dispatcher described.
- The signed mean error | It lets a very late and a very early prediction cancel.
@end

@quiz Model A predicts house prices with MSE 4,000,000. Model B predicts delivery minutes with MSE 30. What can you conclude?
- B is the better model | The labels are different things in different units. The numbers can't be compared.
+ Nothing, until each is compared with a baseline on its own data | Right. Even two delivery data sets can differ, if one has longer and more varied trips.
- A is bad, because its loss is in millions | Squared rupees get large quickly. An MSE of 4,000,000 is a typical miss of 2,000 rupees.
@end

A loss of 0 on training data isn't the aim either. Real times vary with traffic and luck, so a model that hits every past delivery exactly has copied that luck, and it'll miss on new ones.

@quiz A colleague's delivery model has a loss of exactly 0 on the 40 training rows. What should you do?
- Release it, since no loss can be lower | It's the lowest possible on those rows. Nothing yet shows how it does on any other delivery.
+ Measure it on deliveries it wasn't trained on, and check that no input contains the answer | Right. A perfect score usually means the model has copied the rows, or a feature leaks the label.
- Keep training to make sure it stays at 0 | More training on the same rows says nothing about new ones.
@end

@open One row in your delivery data says 600 minutes for a 3 km trip, and it dominates your MSE. A colleague says "delete it, the score gets much better". What do you do?
== model
Find out what happened before touching it. Check the source record: was it 60 typed as 600, or was the order never marked as delivered? If it's a recording error, fix or remove it, by a rule that's written down and also applied to new data. If it really took 10 hours, for instance because a van broke down, it's part of what happens: keep it, and if it shouldn't steer the typical estimate, use MAE. A better score from deleting hard cases only means the test got easier.
== rubric
- Investigates whether it's an error or a real event
- Keeps real events, or says what removing them would hide
- Mentions MAE or another way to limit its pull
- Says a lower score after deletion doesn't show a better model
@end

@ask
? Why square and not use the fourth power?
Higher powers would give one bad row even more control. Squares also give a slope that's simple to compute.
? Which should I report to people?
MAE or RMSE, because they're in the label's unit. Say which one.
@end

@card MAE and MSE for errors 1, -1, 10? :: MAE 4, MSE 34, RMSE about 5.83. The signed mean would be 3.33.
@card Best constant guess under MSE, and under MAE? :: The mean for MSE, the median for MAE.
@card Why is MSE pulled by outliers? :: Errors are squared, so one error of 10 weighs as much as a hundred errors of 1.
