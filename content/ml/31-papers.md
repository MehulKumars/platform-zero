---
title: Reading a paper
goal: Get the claim, the evidence and the weak points out of a machine learning paper.
min: 25
needs: ml/splits, ml/metrics, ml/transformers
---
@quiz A new paper reports 91.5% accuracy for its method and 91.2% for the old one. Each was trained once. What can you conclude?
- The new method is better by 0.3 points | That's what the two runs gave. A second run of either might give a different number.
+ Very little, until you know how much the number moves from one run to the next | Right. If training the same model twice can differ by half a point, a gap of 0.3 is inside the noise.
- The new method is worse, because small gains come from cheating | A small gain can be real. You can't tell from one run either way.
- The paper must be wrong | Nothing here is wrong. It's too little evidence.
@end

A paper is an argument: here is a claim, and here is why you should believe it. Your job as a reader is to find both, and then to ask what else could explain the evidence. You can do most of that without following every formula.

## Three passes

Reading from the first word to the last is the slow way. S. Keshav's short guide "How to Read a Paper" suggests up to three passes, and stopping as soon as you have what you need.

@rule The three passes
| Pass | What you read | Time | What you have at the end |
|---|---|---|---|
| 1 | title, abstract, introduction, section headings, conclusion, a glance at the references | 5 to 10 minutes | whether to go on |
| 2 | figures, tables and method, skipping proofs | up to an hour | you can explain the claim and the evidence to someone |
| 3 | everything, rebuilding the work in your head and challenging each assumption | hours | you know its weak points and could redo it |

After the first pass, answer the **five Cs**: **category** (what kind of paper is it), **context** (which work does it build on), **correctness** (do the assumptions seem reasonable), **contributions** (what's new) and **clarity** (is it well written).
@end

Here is a small paper we invented for practice. Give it a first pass: two minutes, then answer the question below it.

> **Shuffle-Twice: better parcel damage detection** (not peer reviewed)
>
> **Abstract.** Couriers photograph parcels on arrival. We train a classifier to flag damaged ones. Our method, Shuffle-Twice, shows each training photo twice per epoch in two random orders. On our test set it reaches 91.5% accuracy against 91.2% for a standard network, and we conclude that it should replace standard training.
>
> **1 Introduction.** Damage claims are costly. Earlier work uses standard image networks.
> **2 Method.** As the standard network, but with each epoch's photos repeated in a second order.
> **3 Data.** 20,000 photos from one depot. 9% show damage.
> **4 Results.** Table 1. **5 Conclusion.** Shuffle-Twice is superior.

@quiz After one pass, which of these should already worry you? Pick every one that applies.
+ Accuracy is the headline number, and only 9% of photos show damage | Right. A model that always says "fine" scores 91%, so 91.2% and 91.5% are both close to learning nothing.
+ All photos come from one depot | Right. The claim is about parcels in general, and lighting, cameras and box types may differ elsewhere.
+ Showing each photo twice doubles the training steps | Right, and it's the sharpest one. Any gain might come from training longer, whatever the order.
- The paper is short | Length says nothing about whether a claim holds.
@end

@order py Put a first and second look at a paper in a sensible order, as a program that prints each step
== lines
print("title and abstract")
print("headings and conclusion")
print("decide whether to go on")
print("figures and tables")
print("method in detail")
== extra
print("check every proof")
print("read from start to end")
== output
title and abstract
headings and conclusion
decide whether to go on
figures and tables
method in detail
== why
The cheap reading comes first, so that a paper you don't need costs you minutes. Tables come before the method because they tell you what the authors actually measured, which is often narrower than what the abstract says.
@end

## Reading the results

Most weak points live in the results section. Ask these, roughly in this order:

1. **What was it compared with?** A **baseline** is the method to beat. If the authors spent weeks tuning their own method and ran the old one with default settings, the table compares effort.
2. **How was the data split?** Look for leakage, and for settings chosen by looking at the test set. A review by Kapoor and Narayanan found leakage errors affecting 329 papers across 17 fields.
3. **How often was it run?** Training starts from random weights and shuffles the data, controlled by a number called the **seed**. Different seeds give different results, so you want several runs, their average and their spread.
4. **Which part does the work?** An **ablation** removes or swaps one part of a method and measures again.
5. **Is the metric the right one, and what did it cost?** A tiny gain for ten times the computing may not be worth having.
6. **What do the authors say the limits are?** A missing limits section is worth noticing.

## How big is the spread?

You measured spread in the lesson on features: the **standard deviation** is the square root of the average squared distance from the mean. Here it tells you how much the score moves when nothing changes except the seed.

@walk text A gain of 0.3 points
Five runs of each method, with five different seeds.
== step
| old = 91.2, 90.7, 91.6, 90.9, 91.6
| new = 91.5, 91.1, 92.0, 91.0, 91.9
The scores in percent. Some "old" runs beat some "new" runs.
== step
| mean old = 91.2
| mean new = 91.5
Averaged over the seeds, the gap is 0.3 points.
== step
| distances from 91.2 = 0, -0.5, 0.4, -0.3, 0.4
| squared = 0, 0.25, 0.16, 0.09, 0.16
How far each old run is from its own average, then squared so that signs don't cancel.
== step
| ask: The average of those squares is 0.132. What's the spread? :: about 0.36 | 0.132 | 0.66
| spread old = square root of 0.132 = 0.36
The square root brings it back to percentage points.
== step
| spread new = 0.40
| gap = 0.3
The gap between the methods is smaller than the wobble inside each one. It might be real, but these runs don't show it. More seeds, or a bigger test set, could settle it.
@end

@code py Summarise the seeds
Write `summary(scores)` returning `(mean, spread)`, both rounded to 2 places. Then write `clear_gain(old, new)`: `True` only if the new mean beats the old mean by more than the **larger** of the two spreads. That's a rough first check, not a formal test.
== starter
import math

def summary(scores):
    pass

def clear_gain(old, new):
    pass
== solution
import math

def summary(scores):
    mean = sum(scores) / len(scores)
    spread = math.sqrt(sum((s - mean) ** 2 for s in scores) / len(scores))
    return (round(mean, 2), round(spread, 2))

def clear_gain(old, new):
    old_mean, old_spread = summary(old)
    new_mean, new_spread = summary(new)
    return new_mean - old_mean > max(old_spread, new_spread)
== tests
old = [91.2, 90.7, 91.6, 90.9, 91.6]
new = [91.5, 91.1, 92.0, 91.0, 91.9]
check("the old method", summary(old), (91.2, 0.36))
check("the new method", summary(new), (91.5, 0.4))
check("0.3 is inside the noise", clear_gain(old, new), False)
check("3 points with little noise is clear", clear_gain([80.0, 80.2, 79.8], [83.0, 83.1, 82.9]), True)
check("a noisy new method needs a bigger gap", clear_gain([80.0, 80.0], [76.0, 88.0]), False)
check("worse is not a gain", clear_gain([90.0, 90.0], [80.0, 80.0]), False)
== wrong
import math
def summary(scores):
    mean = sum(scores) / len(scores)
    spread = sum((s - mean) ** 2 for s in scores) / len(scores)
    return (round(mean, 2), round(spread, 2))
def clear_gain(old, new):
    a, b = summary(old), summary(new)
    return b[0] - a[0] > max(a[1], b[1])
== wrong
import math
def summary(scores):
    mean = sum(scores) / len(scores)
    spread = math.sqrt(sum((s - mean) ** 2 for s in scores) / len(scores))
    return (round(mean, 2), round(spread, 2))
def clear_gain(old, new):
    return max(new) - max(old) > 0
== hint
The mean first, then the average of `(s - mean) ** 2`, then `math.sqrt`.
== hint
In `clear_gain`, call `summary` on both and compare the difference of the means with `max` of the two spreads.
== why
Comparing the best run of each method rewards whoever ran more seeds. If you see "best of 10" for one method next to a single run for another, the comparison is broken.
@end

@inspect The results page of Shuffle-Twice
The authors add more detail. Click the four things that weaken the claim.
== html
<h3>Table 1. Test accuracy (%)</h3>
<table>
  <tr><th>Method</th><th>Accuracy</th></tr>
  <tr><td class="copied">Standard network (number taken from an earlier paper)</td><td>91.2</td></tr>
  <tr><td>Shuffle-Twice (ours)</td><td class="best">91.5 (best of 8 runs)</td></tr>
</table>
<p class="tune">We chose the number of epochs that gave the highest test accuracy.</p>
<p class="metric">We report accuracy only.</p>
<p>All photos were resized to 224 by 224 pixels before training.</p>
== css
:host { font: 15px/1.5 system-ui, sans-serif; color: #1f2933; background: #ffffff; }
table { border-collapse: collapse; margin-bottom: 12px; }
th, td { border: 1px solid #c5ccd6; padding: 8px 10px; text-align: left; }
p { margin: 8px 0; }
== issues
.copied :: A baseline from another paper | The earlier paper may have used other photos, another split or another image size. The baseline should be run again here, with the same care as the new method.
.best :: The best of many runs | Picking the luckiest of 8 runs inflates the number. Report the average and spread of all of them, for both methods.
.tune :: The test set chose a setting | Once you pick the epochs by test accuracy, the test score is no longer a test. The choice belongs on a validation set.
.metric :: Accuracy on a rare class | With 9% damage, show recall and precision for damaged parcels, and compare with always answering "fine".
== why
Each of the first three can produce a gap of 0.3 points by itself, and accuracy alone can't show whether either method finds damage. Resizing all photos the same way is ordinary preprocessing and hurts neither method more than the other.
@end

@quiz Shuffle-Twice changed two things: photos appear twice per epoch, and the second copy is in a new order. Which ablation tells you whether the order matters?
- Remove the whole method and report the standard network | That's the baseline again. It changes both things at once.
+ Show each photo twice per epoch in the **same** order, and compare | Right. Only the order differs between this run and theirs, so any gap belongs to the order.
- Train the standard network for half as many epochs | This makes the step counts even less alike.
- Use a different data set | That tests whether the result carries over, which is useful and answers a different question.
@end

## Who checked it?

Much machine learning work appears first as a **preprint**, often on arXiv, before or without **peer review**, where other researchers examine it for a journal or conference. A preprint can be excellent, and review doesn't catch everything. The label tells you how many strangers have tried to break it, not whether it's true.

Numbers copied between papers are another trap. A score depends on the split, the preprocessing and even how the metric is computed, so two 85s from two papers may not mean the same thing.

Then try real abstracts. "Attention Is All You Need" states its claim with two translation scores and a training time, 3.5 days on eight graphics processors (GPUs) for one model, so you can see the result and its cost together. The [Adam paper](https://arxiv.org/abs/1412.6980), presented at the ICLR conference in 2015, claims a method that's simple, light on memory and usually needs little tuning. For each one, find the sentence that is the claim, and name the experiment that could prove it wrong. Then give the [transformer paper](https://arxiv.org/abs/1706.03762) a full first pass.

@open Read this invented abstract and write your five Cs, plus the first thing you'd check. "We present ReMix, a data trick for predicting which hospital patients return within 30 days. Building on gradient boosted trees, ReMix adds copies of rare cases before splitting the data into training and test sets. It raises AUC from 0.71 to 0.94, showing that readmission is largely predictable."
== model
**Category:** a new method, shown by an experiment. **Context:** boosted trees and resampling for rare classes. **Correctness:** badly in doubt. The copies are made **before** the split, so the same patient can sit in both training and test, and the model can recognise them. **Contributions:** claimed, a large jump in AUC from a small trick. **Clarity:** clear enough to show the flaw in one sentence.

**First check:** repeat it with the split first and the copies added to the training part only. I'd also split by patient and by date. I expect most of the gain to disappear, and a jump from 0.71 to 0.94 was the warning sign.
== rubric
- Answers all five Cs in a few words each
- Spots that copying before splitting leaks test rows into training
- Says what experiment would check it
- Treats the huge gain as a reason for doubt
@end

@why Why read in passes
Far more papers appear than anyone can read closely, and most won't matter to your problem. A pass is a budget: spend five minutes to learn whether it deserves an hour, and an hour to learn whether it deserves a day. The price is that a first pass can reject something good that was badly written. That's a fair trade when your time is what's scarce, and it's also a hint about how to write: put the claim where a skimmer will find it.
@end

@deep Spread, more carefully
The spread above divides by the number of runs, `n`. Statisticians usually divide by `n - 1` when a few runs stand in for all the runs that could have happened, which gives a slightly larger value, and Python's `statistics.stdev` does that. With five runs, say which one you used.

Seeds are one source of noise. The test set is another: with 200 test cases, one case is half a point, whatever the seeds do.
@end

@ask
? I can't follow the maths. Can I still judge the paper?
Often, yes. Baselines, splits, seeds and metrics don't need calculus. Use the third pass, with the maths, only when you're going to build on the method.
? Is a paper from a famous lab safe to trust?
Read it the same way. Good groups make mistakes too, and some results depend on computing power that nobody else can repeat.
? Should I implement papers to learn?
A small one, yes. Reproducing one table teaches you how much the paper didn't say.
@end

@card What are the five Cs to answer after a first pass? :: Category, context, correctness, contributions, clarity.
@card What does an ablation show? :: Which part of a method produces the gain, by removing or changing one part and measuring again.
@card Why do you want several seeds? :: The same setup gives different scores, and a gain smaller than that spread may be noise.
