---
title: Thresholds, costs and calibration
goal: Choose a metric and threshold from what mistakes cost, and check the probabilities.
min: 30
---
@predict py Which threshold is cheaper?
# A model watches 1000 pumps. 10 really have a fault.
# A wasted visit costs 5. A missed fault costs 500.
def cost(false_alarms, missed):
    return false_alarms * 5 + missed * 500

print("threshold 0.5:", cost(2, 6))
print("threshold 0.05:", cost(90, 1))
== output
threshold 0.5: 3010
threshold 0.05: 950
== why
At 0.5 the model raises almost no false alarms and misses 6 faults out of 10. At 0.05 it sends 90 people out for nothing and still costs less than a third as much.
@end

A model gives a probability. Somebody then has to **do** something: send a technician or not. Start from that action and from what each mistake costs, and the threshold follows. The library default of 0.5 knows nothing about your pumps.

The total above is the **cost** of a threshold: `FP * cost_fp + FN * cost_fn`, the number of false alarms times the price of one, plus the misses times the price of one. Correct answers are counted as costing nothing here. Try thresholds on **validation** data and keep the cheapest.

@code py Find the cheapest threshold
Flag a case when its probability is at least the threshold. Try each different probability as a threshold, and also `float("inf")`, which flags nothing. Return `(threshold, cost)` for the cheapest. If two cost the same, keep the higher threshold.
== starter
def best_threshold(probs, truths, cost_fp, cost_fn):
    cost = 0
    for p, y in zip(probs, truths):
        if (p >= 0.5) != (y == 1):
            cost += 1
    return 0.5, cost
== solution
def best_threshold(probs, truths, cost_fp, cost_fn):
    best = None
    for t in [float("inf")] + sorted(set(probs), reverse=True):
        fp = sum(1 for p, y in zip(probs, truths) if p >= t and y == 0)
        fn = sum(1 for p, y in zip(probs, truths) if p < t and y == 1)
        cost = fp * cost_fp + fn * cost_fn
        if best is None or cost < best[1]:
            best = (t, cost)
    return best
== tests
probs = [0.9, 0.6, 0.4, 0.3, 0.2, 0.1]
truths = [1, 0, 1, 0, 0, 0]
check("misses are expensive", best_threshold(probs, truths, 5, 500), (0.4, 5))
check("false alarms are expensive", best_threshold(probs, truths, 100, 10), (0.9, 10))
check("flagging nothing can win", best_threshold([0.3, 0.2], [0, 0], 1, 1), (float("inf"), 0))
check("a tie keeps the higher one", best_threshold([0.8, 0.5, 0.4], [1, 0, 1], 1, 1), (0.8, 1))
== wrong
def best_threshold(probs, truths, cost_fp, cost_fn):
    best = None
    for t in sorted(set(probs)):
        fp = sum(1 for p, y in zip(probs, truths) if p >= t and y == 0)
        fn = sum(1 for p, y in zip(probs, truths) if p < t and y == 1)
        cost = fp * cost_fp + fn * cost_fn
        if best is None or cost < best[1]:
            best = (t, cost)
    return best
== hint
For one threshold, count the false alarms and the misses separately, then price them.
== hint
Go through the thresholds from high to low and replace the best only when the new cost is **strictly** lower. Ties then keep the higher one.
== why
Only the scores themselves need trying, because between two neighbouring scores every threshold flags the same cases. "Flag nothing" is a real option that no score gives you.
@end

## A shortcut when probabilities can be trusted

Take one pump with probability `p` of a fault. Ignoring it costs 500 when there is one, so on average `p × 500`. Visiting it costs 5 when there isn't, on average `(1 - p) × 5`. This average over what might happen is the **expected cost**.

@walk text Two pumps
== step
| p = 0.03
| ignore = 15
Ignoring: 0.03 × 500.
== step
| p = 0.03
| ignore = 15
| visit = 4.85
Visiting: 0.97 × 5. Visit, although a fault is very unlikely.
== step
| p = 0.005
| ignore = 2.5
| ask: And what does visiting this one cost on average? :: about 4.98, so leave it | 0.025, so visit | 500, so leave it
This pump is safer: 0.005 × 500.
== step
| p = 0.005
| ignore = 2.5
| visit = 4.975
Now ignoring is cheaper.
@end

@rule When to act, if correct choices cost nothing
Act when `p` is greater than `cost_fp / (cost_fp + cost_fn)`.

For the pumps that's 5 / 505, about 0.0099. At exactly that value both choices cost the same. With equal costs the rule gives 0.5.

It holds only if `p` is **calibrated**: among cases given 0.7, about 70% really happen.
@end

## When you can only do so many

Sometimes the limit is people. A clinic can phone 20 patients a day, whatever the probabilities say. Then you sort by score and take the top `k`, and the number to watch is **precision at k**: the share of those `k` that were real.

@code py Precision at k
`scores` and `truths` are in no particular order. Return the share of real cases among the `k` highest scores. `k` is at least 1 and at most the number of cases.
== starter
def precision_at_k(scores, truths, k):
    return sum(truths[:k]) / k
== solution
def precision_at_k(scores, truths, k):
    ranked = sorted(zip(scores, truths), reverse=True)
    return sum(y for _, y in ranked[:k]) / k
== tests
s = [0.1, 0.9, 0.4, 0.8, 0.3]
y = [0, 1, 1, 0, 0]
check("top one", precision_at_k(s, y, 1), 1.0)
check("top two", precision_at_k(s, y, 2), 0.5)
check("top three", round(precision_at_k(s, y, 3), 3), 0.667)
== wrong
def precision_at_k(scores, truths, k):
    ranked = sorted(zip(scores, truths))
    return sum(y for _, y in ranked[:k]) / k
== hint
The score and its truth have to stay together while you sort.
== why
`zip` pairs them and `sorted(..., reverse=True)` puts the highest scores first. Only the order of the scores matters here, so this works even if they aren't good probabilities.
@end

## Can you trust the probabilities?

A model can rank cases well and still state bad probabilities. If every 0.98 really means 0.88, the order is unchanged and the rule above misleads you. A 2017 study by Guo and others found that modern neural networks tend to be poorly calibrated in this way.

To check, take held-out cases, put them in **bins** by predicted probability, and compare each bin's mean prediction with the share that happened. A plot of one against the other is a **reliability diagram**.

@code py Fill the bins
Split 0 to 1 into `n` equal bins. A value on a boundary goes in the upper bin, and 1.0 goes in the last. For each bin that isn't empty, in order, return `(mean prediction, share that happened, count)`.
== starter
def reliability(probs, truths, n):
    bins = [[] for _ in range(n)]
    for p, y in zip(probs, truths):
        bins[int(p * n)].append((p, y))
    result = []
    for b in bins:
        pass  # your code
    return result
== solution
def reliability(probs, truths, n):
    bins = [[] for _ in range(n)]
    for p, y in zip(probs, truths):
        bins[min(int(p * n), n - 1)].append((p, y))
    result = []
    for b in bins:
        if b:
            mean = sum(p for p, _ in b) / len(b)
            share = sum(y for _, y in b) / len(b)
            result.append((mean, share, len(b)))
    return result
== tests
def r(*a): return [(round(m, 3), round(s, 3), c) for m, s, c in reliability(*a)]
check("two bins", r([0.1, 0.3, 0.7, 0.9], [0, 1, 1, 1], 2), [(0.2, 0.5, 2), (0.8, 1.0, 2)])
check("empty bins are left out", r([0.05, 0.95], [0, 1], 5), [(0.05, 0.0, 1), (0.95, 1.0, 1)])
check("a probability of 1.0", r([1.0, 0.5], [1, 0], 4), [(0.5, 0.0, 1), (1.0, 1.0, 1)])
== hint
What does `int(p * n)` give when `p` is 1.0, and is there a bin with that number?
== hint
Use `min(int(p * n), n - 1)`, and skip any bin with no entries.
== why
`int(1.0 * n)` is `n`, one past the last bin. Empty bins have no mean, so dividing by their length would fail. Keep the counts: a bin with 3 cases tells you very little.
@end

@viz An overconfident model, before and after
Points on the dashed diagonal are calibrated. Each point is a bin of 100 held-out cases.
== draw
import math
said = [0.02, 0.2, 0.5, 0.8, 0.98]
happened = [0.12, 0.3, 0.5, 0.7, 0.88]
line = [(0, 0), (1, 1)]
for T, text in [(1, "As the model states them. Low predictions happen more often than it says, and high ones less often. It's too sure in both directions."), (2, "Each score (the log odds) divided by 2, then put back through the sigmoid. The points move close to the diagonal, and their left to right order is the same.")]:
    new = [1 / (1 + math.exp(-math.log(p / (1 - p)) / T)) for p in said]
    brier = sum(h * (p - 1) ** 2 + (1 - h) * p ** 2 for p, h in zip(new, happened)) / 5
    show(plot(points=[(p, h, "a") for p, h in zip(new, happened)], lines=[(line, "honest")], x="mean prediction", y="share that happened", box=(0, 1, 0, 1)), vars(T=T, brier=round(brier, 4)), note=text)
@end

The picture also reports the **Brier score**: the mean of \( (p - y)^2 \) over all cases, where `y` is 1 or 0. Lower is better. It rewards good ranking and calibration together, so a lower Brier score alone doesn't prove better calibration. Look at the diagram too.

To repair probabilities, you fit a small second model that maps the old output to a new one:

- **Platt scaling** fits `sigmoid(a * z + b)` to the model's score `z`. It's logistic regression with one feature, and it works with little data.
- **Temperature scaling** is the version with one number, `sigmoid(z / T)`, the temperature from the softmax lesson.
- **Isotonic regression** fits a staircase that never goes down. It can fix other shapes, but with fewer than about 1,000 cases it tends to fit noise.

Platt with a positive `a`, and temperature, keep the order of the cases, so AUC and precision at k don't change.

@quiz Your model was trained on 5,000 rows. On which data do you fit the temperature?
+ Held-out rows that didn't train the model | The model is usually surer on rows it has seen. You want to correct how it behaves on new ones. Keep a different set for the final test.
- The same 5,000 training rows | There its confidence may look justified, so the correction would be too weak.
- The test set, since it's unseen | Then the test score is no longer untouched.
- Any rows, since one number can't overfit | One number can still be fitted to the wrong behaviour.
@end

@code py Fit a temperature
`zs` are a model's scores on held-out cases. Return the `T` from `choices` with the lowest mean log loss when the probability is `sigmoid(z / T)`.
== starter
import math

def fit_temperature(zs, truths, choices):
    def right(T):
        return sum((z / T >= 0) == (y == 1) for z, y in zip(zs, truths))
    return max(choices, key=right)
== solution
import math

def fit_temperature(zs, truths, choices):
    def loss(T):
        total = 0
        for z, y in zip(zs, truths):
            p = 1 / (1 + math.exp(-z / T))
            total -= math.log(p if y == 1 else 1 - p)
        return total / len(zs)
    return min(choices, key=loss)
== tests
choices = [0.5, 1, 2, 4, 8]
zs = [4, 4, 4, 4, -4, -4, -4, -4]
check("too sure: one in four is wrong", fit_temperature(zs, [1, 1, 1, 0, 0, 0, 0, 1], choices), 4)
check("too timid: never wrong", fit_temperature([1, -1, 1, -1], [1, 0, 1, 0], choices), 0.5)
== hint
Does dividing by `T` ever change which side of 0 a score is on? What does that do to a count of right answers?
== hint
Compute the mean log loss for one `T`, then use `min(choices, key=...)`.
== why
Every `T` gives the same right and wrong answers at 0.5, so accuracy can't tell them apart. Log loss can, because it reads the probability itself.
@end

## How sure is your number?

A score measured on a few cases is noisy. For a share such as recall, a rough **standard error**, the typical size of the luck in it, is the square root of `share × (1 - share) / n`, where `n` is the number of cases it was measured on.

@predict py Recall of 0.8, twice
import math

for n in [5, 500]:
    print(round(math.sqrt(0.8 * 0.2 / n), 3))
== output
0.179
0.018
== why
With 5 real faults, 0.8 could easily have been 0.6 or 1.0. With 500 the likely range is about 0.04 either side, which is two standard errors. Report the count next to the score. The rough formula itself gets poor when `n` is small or the share is near 0 or 1.
@end

@sort Four jobs. What would you choose the model and threshold by?
== buckets
Precision at k
Recall, with a lowest acceptable precision
Expected cost
Calibration
== items
1 A charity can ring 50 lapsed donors this week | The capacity is fixed, so what matters is how good the top 50 are.
2 First screening of scans, where a doctor reviews everything flagged | Misses are the danger. The precision floor keeps the doctor's pile bearable.
3 Blocking a card payment, with known prices for a lost fraud and an annoyed customer | Both mistakes have a price.
4 Showing a farmer "60% chance of frost tonight" | The number itself is what's used, so it has to be calibrated.
== why
Choose this **before** you look at results. If you try five metrics and report the kindest, you've used your results to choose the question.
@end

@quiz The team agreed to judge a fault detector by recall in the top 40. The result is disappointing, but accuracy is 0.97. Someone suggests reporting accuracy. What do you say?
+ Keep the agreed metric and report it as it is | The metric was chosen from what the job needs. Picking a new one because it looks better hides the thing you set out to measure.
- Report accuracy, since it's also a true number | It's true and it answers a different question. With rare faults, flagging nothing scores high too.
- Try more metrics and report the best three | The more you try, the more likely one looks good by luck, and the reader can't tell which question was asked first.
@end

@open A clinic asks for a model that marks incoming web messages as urgent, so a nurse reads those first. Urgent messages are about 3 in 100. The nurse can read 40 early each day out of 400. Say which metric and threshold rule you'd use, and what you'd report before anyone relies on it.
== model
Actions and costs: a marked message is read early, an unmarked one waits. A missed urgent message is far worse than an extra read, but the nurse has room for 40 a day, so I rank by score and take the top 40. I choose between models on validation data by recall in the top 40 (with precision at 40 next to it). About 12 of 400 messages are urgent, so even a perfect model has precision at 40 of only 0.3, and recall is the number that shows misses.

I'd also set a score above which a message is shown as urgent even if it falls outside the 40, and tell the clinic what happens when that exceeds capacity.

Before use, one run on a test set from later dates: recall in the top 40 with the number of urgent cases behind it, the messages it missed (read by a nurse), results for groups such as non-native writers, and a calibration check if scores are shown. Every message is still read eventually, and someone checks monthly that misses haven't risen.
== rubric
- Starts from the action and which mistake is worse
- Ranks and takes the top 40, because of the capacity limit
- Reports recall (not accuracy) and notices precision at 40 is capped near 0.3
- Picks on validation, and tests once on later data
- Reports how few urgent cases the numbers rest on, and keeps a path for missed ones
@end

@ask
? What if I don't know the costs?
Ask for a comparison: "Would you make 20 wasted visits to catch one fault?" Or show the counts at three thresholds and let the owner pick. Someone is choosing the trade-off either way.
? Can't training on a loss give me calibrated probabilities already?
Log loss pushes that way, and plain logistic regression is often reasonably calibrated. Regularisation, rebalancing the classes or a large network can break it, so check.
? If I oversample the rare class, is p still right?
No. The model then learns a world where that class is common, so its probabilities are too high for the real one. Recalibrate on data with the true mix.
@end

@card When correct choices cost nothing, above what probability should you act? :: cost_fp / (cost_fp + cost_fn), provided the probabilities are calibrated.
@card What does calibrated mean? :: Among cases given probability p, about that share really happen. A model can rank well without it.
@card On which data do you choose a threshold and fit a calibrator? :: Held-out validation data, not the training rows and not the test set.
