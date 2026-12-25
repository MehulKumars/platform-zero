---
title: Precision, recall and curves
goal: Count which mistakes a classifier makes, and read ROC and precision-recall curves.
min: 30
---
@predict py Score a detector that detects nothing
# 1000 card payments, 20 of them fraud (1)
truths = [1] * 20 + [0] * 980
says = [0] * 1000          # "never fraud"

right = sum(s == t for s, t in zip(says, truths))
caught = sum(s == 1 and t == 1 for s, t in zip(says, truths))
print(right / 1000)
print(caught)
== output
0.98
0
== why
It's right 98 times in 100 and catches no fraud at all. **Accuracy**, the share of correct answers, is dominated by whichever class is common.
@end

A yes or no classifier can be wrong in two ways. It can raise an alarm for an honest payment, or stay quiet for a fraud. Call "fraud" the **positive** class, the thing you're looking for, and count four kinds of outcome.

|  | said fraud | said honest |
|---|---|---|
| **really fraud** | true positive (TP) | false negative (FN) |
| **really honest** | false positive (FP) | true negative (TN) |

This table is the **confusion matrix**. "Positive" or "negative" is what the model said, and "true" or "false" is whether it was right.

@rule The four numbers you take from it
| Metric | Formula | In words |
|---|---|---|
| accuracy | (TP + TN) / all | how many answers were right |
| **precision** | TP / (TP + FP) | of those flagged, how many were real |
| **recall** | TP / (TP + FN) | of the real ones, how many were flagged |
| false positive rate (FPR) | FP / (FP + TN) | of the honest ones, how many were flagged |

If a bottom number is 0, the metric is undefined. You have to pick a value and say so. 0 is a common choice.
@end

@walk text A detector that does try
1,000 payments, 20 of them fraud. It catches 15, and also flags 30 honest ones.
== step
| TP = 15
| FN = 5
| FP = 30
| TN = 950
Of the 20 frauds, 5 slip through. Of the 980 honest payments, 950 pass.
== step
| accuracy = 0.965
(15 + 950) / 1000. That's lower than the 0.98 of the detector that does nothing.
== step
| accuracy = 0.965
| ask: 45 payments were flagged, 15 rightly. What's the precision? :: 15 / 45, about 0.33 | 15 / 20, 0.75 | 30 / 45, about 0.67
| precision = 0.33
Two alarms in three are false.
== step
| precision = 0.33
| recall = 0.75
15 of the 20 frauds were found.
== step
| recall = 0.75
| F1 = 0.46
**F1** puts precision P and recall R into one number, `2PR / (P + R)`. It stays low if either one is low.
@end

Why not average P and R? A detector that flags one payment, rightly, out of 100 frauds has P = 1 and R = 0.01. The plain average is about 0.5, which sounds halfway decent. F1 is 0.02.

@code py Precision, recall and F1
Return the tuple `(precision, recall, f1)` from two lists of 0s and 1s. Use 0.0 wherever a bottom number would be 0.
== starter
def scores(truths, says):
    tp = sum(t == 1 and s == 1 for t, s in zip(truths, says))
    precision = tp / sum(says)
    recall = tp / sum(truths)
    f1 = (precision + recall) / 2
    return precision, recall, f1
== solution
def scores(truths, says):
    tp = sum(t == 1 and s == 1 for t, s in zip(truths, says))
    precision = tp / sum(says) if sum(says) else 0.0
    recall = tp / sum(truths) if sum(truths) else 0.0
    both = precision + recall
    f1 = 2 * precision * recall / both if both else 0.0
    return precision, recall, f1
== tests
def r(a, b): return [round(v, 3) for v in scores(a, b)]
check("a mixed case", r([1, 1, 1, 1, 0, 0, 0, 0], [1, 1, 0, 0, 1, 0, 0, 0]), [0.667, 0.5, 0.571])
check("nothing flagged", r([1, 0, 0], [0, 0, 0]), [0.0, 0.0, 0.0])
check("nothing to find", r([0, 0, 0], [0, 1, 0]), [0.0, 0.0, 0.0])
check("everything flagged", r([1, 0, 0, 0], [1, 1, 1, 1]), [0.25, 1.0, 0.4])
== wrong
def scores(truths, says):
    tp = sum(t == 1 and s == 1 for t, s in zip(truths, says))
    precision = tp / sum(truths) if sum(truths) else 0.0
    recall = tp / sum(says) if sum(says) else 0.0
    both = precision + recall
    f1 = 2 * precision * recall / both if both else 0.0
    return precision, recall, f1
== hint
`sum(says)` is how many were flagged, which is TP + FP. What is `sum(truths)`?
== hint
Guard each division with `if ... else 0.0`, including the one for F1.
== why
Precision divides by what the model **said**, recall by what was **there**. F1 is `2PR / (P + R)`, and it can have a zero bottom too.
@end

@sort Each sentence asks for one of these. Which?
== buckets
Precision
Recall
== items
2 Of all the patients who have the disease, how many did the test find? | It starts from the real cases.
1 When the phone says a call is spam, how often is it? | It starts from what was flagged.
2 How many of the cracked parts got past the camera? | It asks about real cracks that were missed, which is 1 minus recall.
1 How many of the engineer's call-outs were wasted? | Wasted visits are false alarms among those flagged, 1 minus precision.
== why
Look at the group the sentence starts from. "Of those flagged" is precision, "of the real ones" is recall.
@end

## Moving the threshold

A model such as logistic regression gives a score or probability, and you flag what's at or above a threshold. So one model has many confusion matrices.

@viz Lowering the bar
Ten payments, best score first. Watch both kinds of count as more get flagged.
== draw
s = [0.95, 0.85, 0.8, 0.7, 0.6, 0.55, 0.4, 0.3, 0.2, 0.1]
y = [1, 1, 0, 1, 1, 0, 0, 1, 0, 0]
pts = [(0, 0)]
for t, text in [(0.9, "Only the top score is flagged. It's a fraud, so precision is 1, but four frauds are missed."), (0.75, "Two frauds and one honest payment are flagged."), (0.6, "Four of five frauds are caught now."), (0.3, "Every fraud is caught, along with three honest payments."), (0.0, "Everything is flagged. Recall is 1 and precision is the share of frauds, 0.5.")]:
    flag = [v >= t for v in s]
    tp = sum(f and a for f, a in zip(flag, y)); fp = sum(f and not a for f, a in zip(flag, y))
    pts.append((fp / 5, tp / 5))
    show(array(s, ok=[i for i in range(10) if flag[i] and y[i]], bad=[i for i in range(10) if flag[i] and not y[i]], index=False), array(["fraud" if a else "honest" for a in y], index=False), grid([[tp, 5 - tp], [fp, 5 - fp]], row_names=["fraud", "honest"], col_names=["flagged", "passed"]), vars(threshold=t, precision=round(tp / (tp + fp), 2), recall=tp / 5), plot(lines=[(list(pts), "ROC")], x="false positive rate", y="recall", box=(0, 1, 0, 1)), note=text)
@end

@predict py Count the four outcomes
scores = [0.9, 0.7, 0.6, 0.5, 0.4, 0.2]
truths = [1, 0, 1, 1, 0, 1]
tp = fp = fn = tn = 0
for s, t in zip(scores, truths):
    flagged = s >= 0.5
    if flagged and t: tp += 1
    elif flagged: fp += 1
    elif t: fn += 1
    else: tn += 1
print(tp, fp, fn, tn)
== output
3 1 1 1
== why
Four scores reach 0.5 (0.5 itself counts). Their truths are 1, 0, 1, 1, so three true positives and one false one. Below the threshold are a 0 (true negative) and a 1 (false negative).
@end

Lowering the threshold can only add flags, so **recall never goes down**. Precision usually falls, because you're reaching into less suspicious cases, but it can rise for a step when the next case is a real one.

## The ROC curve

Plot recall (up) against the false positive rate (across) for every threshold. That's the **ROC curve**, the line growing in the picture above. It starts at (0, 0), nothing flagged, and ends at (1, 1), everything flagged. A good model climbs steeply first: many frauds found, few honest payments disturbed.

@code py The points of a ROC curve
Return a list of `(fpr, recall)` pairs: first `(0.0, 0.0)`, then one for each **different** score used as the threshold, highest first. Flag the cases with score at least the threshold. There's at least one case of each class.
== starter
def roc_points(scores, truths):
    pos = sum(truths)
    neg = len(truths) - pos
    points = [(0.0, 0.0)]
    tp = fp = 0
    for s, t in sorted(zip(scores, truths), reverse=True):
        if t:
            tp += 1
        else:
            fp += 1
        points.append((fp / neg, tp / pos))
    return points
== solution
def roc_points(scores, truths):
    pos = sum(truths)
    neg = len(truths) - pos
    points = [(0.0, 0.0)]
    for limit in sorted(set(scores), reverse=True):
        tp = sum(1 for s, t in zip(scores, truths) if s >= limit and t == 1)
        fp = sum(1 for s, t in zip(scores, truths) if s >= limit and t == 0)
        points.append((fp / neg, tp / pos))
    return points
== tests
check("no ties", roc_points([0.9, 0.8, 0.3, 0.2], [1, 0, 1, 0]), [(0.0, 0.0), (0.0, 0.5), (0.5, 0.5), (0.5, 1.0), (1.0, 1.0)])
check("tied scores are one step", roc_points([0.7, 0.7, 0.1], [1, 0, 0]), [(0.0, 0.0), (0.5, 1.0), (1.0, 1.0)])
check("input order doesn't matter", roc_points([0.2, 0.9], [0, 1]), [(0.0, 0.0), (0.0, 1.0), (1.0, 1.0)])
== hint
Two cases with the same score can't be separated by any threshold. How many points should they give?
== hint
Loop over `sorted(set(scores), reverse=True)` and count TP and FP afresh for each limit.
== why
The starter makes one point per case, so tied cases get a point that no threshold could produce. Looping over distinct scores matches what you can really do.
@end

The area under the curve, **AUC**, has a plain meaning: take one random fraud and one random honest payment, and AUC is the chance that the fraud has the higher score. A tie counts half. Guessing gives 0.5 and a perfect ranking gives 1.

@code py AUC by counting pairs
Compare every positive with every negative. A win for the positive counts 1 and a tie 0.5. Return the total divided by the number of pairs.
== starter
def auc(scores, truths):
    pos = [s for s, t in zip(scores, truths) if t == 1]
    neg = [s for s, t in zip(scores, truths) if t == 0]
    return 0.5
== solution
def auc(scores, truths):
    pos = [s for s, t in zip(scores, truths) if t == 1]
    neg = [s for s, t in zip(scores, truths) if t == 0]
    wins = 0
    for p in pos:
        for n in neg:
            if p > n:
                wins += 1
            elif p == n:
                wins += 0.5
    return wins / (len(pos) * len(neg))
== tests
check("the ten payments", auc([0.95, 0.85, 0.8, 0.7, 0.6, 0.55, 0.4, 0.3, 0.2, 0.1], [1, 1, 0, 1, 1, 0, 0, 1, 0, 0]), 0.8)
check("perfect", auc([3, 2, 1], [1, 1, 0]), 1.0)
check("backwards", auc([1, 2], [1, 0]), 0.0)
check("all tied", auc([5, 5, 5], [1, 0, 0]), 0.5)
== wrong
def auc(scores, truths):
    pos = [s for s, t in zip(scores, truths) if t == 1]
    neg = [s for s, t in zip(scores, truths) if t == 0]
    wins = sum(1 for p in pos for n in neg if p >= n)
    return wins / (len(pos) * len(neg))
== hint
Two loops: one over the positive scores, one over the negative scores inside it.
== hint
Add 1 if `p > n`, 0.5 if `p == n`, and divide by `len(pos) * len(neg)`.
== why
Only the order of the scores matters. Doubling them all, or squashing them through a sigmoid, leaves AUC the same. So AUC says how well a model ranks, and nothing about where to put the threshold or whether 0.7 means 70%.
@end

@predict py The same detector, rarer fraud
def precision(frauds, honest):
    tp = 0.9 * frauds      # recall 0.9
    fp = 0.05 * honest     # false positive rate 0.05
    return round(tp / (tp + fp), 2)

print(precision(100, 100))
print(precision(100, 10000))
== output
0.95
0.15
== why
Recall and FPR are unchanged, so the ROC point is the same in both. In the second case 5% of 10,000 is 500 false alarms against 90 real catches.
@end

So when positives are rare, a ROC curve can look excellent while most alarms are false. Plot **precision against recall** instead. A model that guesses has precision equal to the share of positives, so that share is the line to beat: 0.02 in the payment example, not 0.5.

@quiz A fraud model has AUC 0.97. Fraud is 1 payment in 1,000, and staff check every flag. What's the right next step?
+ Look at precision and recall at the thresholds staff could work with | AUC can be high while most flags are false. The precision-recall curve shows what staff would face.
- Use a threshold of 0.97 | AUC isn't a score on the threshold's scale. It's an average over all thresholds.
- Ship it, since 0.5 is guessing and this is close to 1 | It ranks well. That doesn't say whether any one threshold gives a bearable number of false alarms.
- Switch to accuracy, which is easier to explain | Never flagging anything would score 99.9%.
@end

## More classes, and numbers

With three or more classes, work out precision and recall for each class, treating it as "positive" and the rest as "negative". Say a router has recall 0.9 on 90 billing tickets and 0.2 on 10 bug tickets. The **macro** average treats classes alike: (0.9 + 0.2) / 2 = 0.55. The **weighted** average counts each class by its size: 0.9 × 0.9 + 0.1 × 0.2 = 0.83.

@quiz In that router, missing bug reports is the thing your team complains about. Which summary would show it better?
+ The macro average, and the bug recall on its own | Macro gives 10 bugs the same say as 90 billing tickets. The per-class number says exactly where the problem is.
- The weighted average | At 0.83 it looks fine, because the large class dominates.
- Overall accuracy | It's 83 out of 100 here, hiding that 8 bugs in 10 are lost.
@end

When the model predicts a number, there's no confusion matrix. Report MAE or RMSE, from the loss lesson, next to the same number for a baseline. "MAE 4 minutes" means little until you know that always guessing the average gives 11.

@ask
? Which metric should I report?
The one that matches what a mistake costs, plus the four counts so others can compute their own. The next lesson turns costs into a choice.
? Is a high F1 always good?
F1 ignores true negatives and weighs precision and recall equally. If a miss is far worse than a false alarm, that's the wrong weighting.
? Can AUC be below 0.5?
Yes. It means the ranking is worse than guessing, often because the labels or the sign are flipped somewhere.
@end

@card Precision and recall in words? :: Precision: of those flagged, how many were real. Recall: of the real ones, how many were flagged.
@card What does AUC measure? :: The chance that a random positive scores above a random negative. 0.5 is guessing. It doesn't choose a threshold.
@card Why read precision-recall rather than ROC for rare positives? :: A small false positive rate on many negatives can still mean most alarms are false, and precision shows that.
