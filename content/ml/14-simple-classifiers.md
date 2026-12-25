---
title: Neighbours and naive Bayes
goal: Build two classifiers that need no gradient descent, and know where each one fails.
min: 28
needs: ml/features, ml/splits, ml/overfitting
---
A gardener has measured leaves from two kinds of plant, and now holds a new leaf of unknown kind. One way to name it needs no weights and no training: find the leaves it most resembles, and see what they were.

@predict py Which kind is the new leaf?
known = [(4.0, "mint"), (4.4, "sage"), (4.9, "sage"), (5.3, "mint"), (5.5, "mint")]
new = 4.45

nearest = sorted(known, key=lambda leaf: abs(leaf[0] - new))
for k in (1, 3, 5):
    votes = [kind for _, kind in nearest[:k]]
    print(k, max(set(votes), key=votes.count))
== options
1 sage\n3 sage\n5 mint
1 sage\n3 sage\n5 sage
1 mint\n3 sage\n5 mint
== output
1 sage
3 sage
5 mint
== why
The distances from 4.45 are 0.05 to the leaf at 4.4 (sage), then 0.45 to the leaf at 4.0 (mint) and at 4.9 (sage), then 0.85 and 1.05 to two mints. With 1 or 3 neighbours, sage wins. With all 5 you only count how many of each kind exist, and mint wins wherever the new leaf is.

`max(set(votes), key=votes.count)` picks the kind that appears most often.
@end

## k nearest neighbours

This method is **kNN**, k nearest neighbours. You met its averaging form in the overfitting lesson. For classes, the neighbours vote.

"Nearest" needs a distance. With several features, two common ones are these. For the points (1, 2) and (4, 6), the differences are 3 and 4.

- **Euclidean distance** is the straight line: square the differences, add them, take the square root. Here that's √(9 + 16) = 5.
- **Manhattan distance** walks along the axes: add the sizes of the differences. Here that's 3 + 4 = 7.

@rule How kNN classifies
1. Training: keep every example. Nothing is computed.
2. To classify a new point, measure its distance to every stored example.
3. Take the `k` closest.
4. The class with the most votes wins. An odd `k` rules out a tie between two classes.

Choose `k` on validation data. A small `k` follows noise. A large `k` blurs real boundaries, and `k` equal to the whole set always answers the most common class.
@end

The work has moved. A linear model is slow to train and quick to use. kNN is the reverse: every prediction scans the whole data set.

@viz One odd example, seen with k = 1 and k = 5
The highlighted cells are training examples. Every other cell shows what the model would answer there.
== draw
import math
train = {(1, 1): "o", (1, 3): "o", (3, 1): "o", (4, 3): "o", (6, 1): "o", (2, 6): "x", (4, 6): "x", (5, 7): "x", (6, 5): "x", (7, 6): "x", (2, 2): "x"}

def answer(cell, k):
    near = sorted(train, key=lambda p: (math.dist(p, cell), p))[:k]
    votes = [train[p] for p in near]
    return max(sorted(set(votes)), key=votes.count)

def board(k):
    rows = [[train[(r, c)] if k is None and (r, c) in train else "" if k is None else answer((r, c), k) for c in range(8)] for r in range(8)]
    return grid(rows, hi=[p for p in train if p != (2, 2)], bad=[(2, 2)], tight=True)

show(board(None), note="Two groups, `o` on the left and `x` on the right. One `x`, marked in a different colour, sits among the `o`s. Maybe it was labelled wrongly.")
show(board(1), vars(k=1), note="With `k = 1`, the odd example owns every cell that is closer to it than to anything else. One row of bad data has carved an island.", ask=("With k = 5, what happens to the island?", ["it disappears, because the neighbours outvote the odd one", "it grows", "nothing changes"]))
show(board(5), vars(k=5), note="With `k = 5`, four `o` neighbours outvote it. The boundary is smoother. The model now gets that one training example \"wrong\", which is what you want if the label was a mistake.")
@end

@code py Write kNN
`knn(train, query, k)` gets `train` as a list of `(features, label)` pairs, where features is a tuple of numbers. Return the label that wins the vote among the `k` closest by Euclidean distance. `math.dist(a, b)` gives that distance.
== starter
import math

def knn(train, query, k):
    return train[0][1]
== solution
import math

def knn(train, query, k):
    near = sorted(train, key=lambda row: math.dist(row[0], query))[:k]
    votes = [label for _, label in near]
    return max(set(votes), key=votes.count)
== tests
train = [((1, 1), "a"), ((2, 1), "a"), ((1, 3), "a"), ((6, 6), "b"), ((7, 5), "b"), ((6, 8), "b"), ((2, 2), "b")]
check("near the first group", knn(train, (1.0, 1.2), 3), "a")
check("near the second group", knn(train, (6, 7), 3), "b")
check("one neighbour follows the odd point", knn(train, (2.1, 2.2), 1), "b")
check("five neighbours outvote it", knn(train, (2.1, 2.2), 5), "a")
check("all of them is the majority class", knn(train, (1, 1), 7), "b")
check("works with three features", knn([((0, 0, 9), "x"), ((0, 0, 0), "y")], (0, 0, 8), 1), "x")
== wrong
import math

def knn(train, query, k):
    near = sorted(train, key=lambda row: math.dist(row[0], query))[:k]
    return near[0][1]
== wrong
import math

def knn(train, query, k):
    near = sorted(train, key=lambda row: row[0][0] - query[0])[:k]
    votes = [label for _, label in near]
    return max(set(votes), key=votes.count)
== hint
Sort the training rows by their distance to `query`, then keep the first `k`.
== hint
Collect the labels of those rows in a list. `max(set(votes), key=votes.count)` is the most common one.
== why
There's no training step at all, so all the decisions are in `k`, the distance and how you prepared the features.
@end

@predict py Which customer is most like the new one?
import math

new = (30, 30000)
asha = (31, 34000)
bruno = (65, 30500)

print("asha" if math.dist(new, asha) < math.dist(new, bruno) else "bruno")
== options
bruno
asha
== output
bruno
== why
The features are age and yearly income. Asha is 1 year and 4,000 in income away, Bruno 35 years and 500. The distance is about 4,000 against about 501, so Bruno wins and age has had almost no say. Income is measured in big numbers, and that's the only reason it dominates. **Scale the features** before using any distance.
@end

## Too many features

Distance also stops meaning much when there are very many features. Here are 500 random points, with the distance from one more random point to the closest and the farthest of them:

| Features | Closest | Farthest | Closest ÷ farthest |
|---|---|---|---|
| 2 | 0.04 | 1.18 | 0.04 |
| 10 | 0.52 | 1.88 | 0.28 |
| 100 | 3.19 | 4.74 | 0.67 |
| 1000 | 12.09 | 13.59 | 0.89 |

With 1,000 features the "nearest" neighbour is nearly as far as the farthest one. This is called the **curse of dimensionality**. Real data often has more structure than random numbers, but adding useless columns to kNN still hurts.

## Naive Bayes counts instead

The second classifier answers a question like this: given that a message contains "free", how likely is it to be spam? Bayes' rule turns the counts you can collect into the answer you want. Move these sliders first. The same reasoning applies to a test for an illness.

@sim bayes
Each dot is a person. Change how common the illness is and how often the test gives a false alarm, and watch who's among the positives.
== why
The chance of illness given a positive test depends on how common the illness was to begin with. When it's rare, most positives are false alarms. A spam filter needs the same two ingredients: how common spam is, and how often each word turns up in spam and in normal mail.
@end

A few signs first. `P(spam)` means the share of messages that are spam. `P(free | spam)` means the share of **spam** messages that contain "free". The bar is read "given".

@walk text Is a message with "free" spam?
You have 4 spam messages and 6 normal ones. "free" appears in 3 of the spam and 1 of the normal.
== step
| P(spam) = 4/10 = 0.4
| P(normal) = 6/10 = 0.6
These are the **priors**: what you'd believe before reading a word.
== step
| P(free | spam) = 3/4 = 0.75
| P(free | normal) = 1/6 = 0.17
Counted directly from the examples.
== step
| P(free | spam) = (3 + 1) / (4 + 2) = 0.67
| P(free | normal) = (1 + 1) / (6 + 2) = 0.25
Now the counts are **smoothed**: pretend each class saw one extra message with the word and one without it. The reason comes below. Use these from here on.
== step
| spam score = 0.4 * 0.67 = 0.267
| normal score = 0.6 * 0.25 = 0.15
Each score is prior times likelihood: the share of all mail that is both this class and contains "free".
== step
| ask: What is the probability of spam, given "free"? :: 0.267 out of the total 0.417 | 0.267, the spam score | 0.67, the share of spam with the word
| P(spam | free) = 0.267 / (0.267 + 0.15) = 0.64
Only messages with "free" are in the picture now. Spam makes up 0.64 of them. This result is the **posterior**.
@end

With several words you'd need to know how often the whole combination appears in spam, and most combinations have never been seen. Naive Bayes makes an assumption: **within one class, words appear independently of each other**. Then you can multiply the single-word shares.

@rule Naive Bayes on words
For each class, compute

```math
\text{score} = P(\text{class}) \times P(w_1 \mid \text{class}) \times P(w_2 \mid \text{class}) \times \dots
```

where w₁, w₂ and so on are the words in the message. Then divide each score by the sum of the scores, and you have probabilities. In this version:

1. `P(word | class)` is (messages of the class with the word + 1) / (messages of the class + 2). This is **add-one smoothing**.
2. Each word counts once per message.
3. Words never seen in training are skipped.
@end

Without smoothing, a word that never appeared in spam has share 0, and one zero wipes out the whole product, whatever the other words say.

Multiplying also has a computer problem. Try it.

@predict py Two hundred small numbers
import math

product = 1.0
log_sum = 0.0
for _ in range(200):
    product = product * 0.01
    log_sum = log_sum + math.log(0.01)

print(product)
print(round(log_sum))
== options
0.0\n-921
1e-400\n-921
0.0\n0
== output
0.0
-921
== why
The true product is 10 to the power -400. A Python float can't hold anything that small and gives 0. That's **underflow**. A logarithm turns multiplying into adding, `log(a * b) = log(a) + log(b)`, and the sum of logs is an ordinary number. The class with the larger sum of logs also has the larger product.
@end

@code py Write naive Bayes with logs
`mails` is a list of `(set_of_words, label)` with labels `"spam"` and `"normal"`. The counting is done for you. Write `spam_probability(model, words)` following the rule above, using sums of logs.

To get a probability from two log scores `s` and `n`, use `1 / (1 + math.exp(n - s))`. It's the same as spam ÷ (spam + normal), without ever computing the tiny numbers.
== starter
import math

def train(mails):
    totals = {"spam": 0, "normal": 0}
    counts = {"spam": {}, "normal": {}}
    for words, label in mails:
        totals[label] += 1
        for word in words:
            counts[label][word] = counts[label].get(word, 0) + 1
    vocabulary = set(counts["spam"]) | set(counts["normal"])
    return totals, counts, vocabulary

def spam_probability(model, words):
    totals, counts, vocabulary = model
    return 0.5
== solution
import math

def train(mails):
    totals = {"spam": 0, "normal": 0}
    counts = {"spam": {}, "normal": {}}
    for words, label in mails:
        totals[label] += 1
        for word in words:
            counts[label][word] = counts[label].get(word, 0) + 1
    vocabulary = set(counts["spam"]) | set(counts["normal"])
    return totals, counts, vocabulary

def spam_probability(model, words):
    totals, counts, vocabulary = model
    scores = {}
    for label in totals:
        score = math.log(totals[label] / (totals["spam"] + totals["normal"]))
        for word in words:
            if word in vocabulary:
                share = (counts[label].get(word, 0) + 1) / (totals[label] + 2)
                score += math.log(share)
        scores[label] = score
    return 1 / (1 + math.exp(scores["normal"] - scores["spam"]))
== tests
mails = [({"free", "prize"}, "spam"), ({"free", "win"}, "spam"), ({"free"}, "spam"), ({"win", "prize"}, "spam"), ({"free", "lunch"}, "normal"), ({"lunch", "monday"}, "normal"), ({"monday", "report"}, "normal"), ({"report"}, "normal"), ({"lunch"}, "normal"), ({"monday"}, "normal")]
m = train(mails)
check("free, as in the walkthrough", round(spam_probability(m, {"free"}), 2), 0.64)
check("a word normal mail never has", round(spam_probability(m, {"prize"}), 2), 0.73)
check("two words that disagree", round(spam_probability(m, {"free", "lunch"}), 2), 0.37)
check("unknown words are skipped", round(spam_probability(m, {"zebra"}), 2), 0.4)
many = {"w" + str(i) for i in range(3000)}
big = train([(many, "spam"), (set(), "spam"), (set(), "spam"), (set(), "normal")])
check("3000 words don't underflow", round(spam_probability(big, many), 2), 1.0)
== wrong
import math

def train(mails):
    totals = {"spam": 0, "normal": 0}
    counts = {"spam": {}, "normal": {}}
    for words, label in mails:
        totals[label] += 1
        for word in words:
            counts[label][word] = counts[label].get(word, 0) + 1
    vocabulary = set(counts["spam"]) | set(counts["normal"])
    return totals, counts, vocabulary

def spam_probability(model, words):
    totals, counts, vocabulary = model
    scores = {}
    for label in totals:
        score = totals[label] / (totals["spam"] + totals["normal"])
        for word in words:
            if word in vocabulary:
                score *= (counts[label].get(word, 0) + 1) / (totals[label] + 2)
        scores[label] = score
    return scores["spam"] / (scores["spam"] + scores["normal"])
== wrong
import math

def train(mails):
    totals = {"spam": 0, "normal": 0}
    counts = {"spam": {}, "normal": {}}
    for words, label in mails:
        totals[label] += 1
        for word in words:
            counts[label][word] = counts[label].get(word, 0) + 1
    vocabulary = set(counts["spam"]) | set(counts["normal"])
    return totals, counts, vocabulary

def spam_probability(model, words):
    totals, counts, vocabulary = model
    scores = {}
    for label in totals:
        score = 0.0
        for word in words:
            if word in vocabulary:
                score += math.log((counts[label].get(word, 0) + 1) / (totals[label] + 2))
        scores[label] = score
    return 1 / (1 + math.exp(scores["normal"] - scores["spam"]))
== hint
Each class starts at the log of its prior, `totals[label]` divided by all messages.
== hint
For each word in `words` that is in the vocabulary, add `math.log((counts[label].get(word, 0) + 1) / (totals[label] + 2))`.
== why
An unknown word changes nothing, so a message made only of unknown words gets the prior back. Very long messages are why the logs are there. If the normal score can be far above the spam score, `math.exp` overflows, so real code branches on the sign, as you did for the sigmoid.
@end

@quiz Your filter says a message is spam with probability 0.9999. What should you make of that number?
+ It ranks this message as very spam-like, but the number itself is likely overconfident | Words are not independent. "lottery", "winner" and "claim" tend to arrive together, and the model counts them as three separate pieces of evidence.
- Of 10,000 such messages, about 9,999 will be spam | That would be calibration, and naive Bayes usually doesn't have it. Check with a reliability diagram before you act on the number.
- It must be a bug, since a probability can't be that close to 1 | Nothing is broken. Multiplying many shares pushes results toward 0 or 1.
@end

@why Why assume something false
Words in real messages depend on each other. Estimating how they depend would need far more data than you have, because the number of combinations grows enormously with each word.

Pretending they're independent leaves one share per word per class, which a few hundred messages can fill in. You pay with poor probabilities. The winning class is often still right, since exaggerating the evidence doesn't usually change which side it points to.
@end

@open You must classify support tickets as urgent or not. Would you choose kNN or naive Bayes with 50 labelled examples? And would your answer change with 5 million, when a reply is needed within a few milliseconds?
== model
With 50 examples I'd try naive Bayes on the words. It only estimates one share per word per class, so it can learn something from very little. kNN on text with 50 rows depends heavily on whether a similar ticket happens to be there, and word counts give many features, where distances say little. I'd compare both with a baseline using cross-validation, since 50 is too few for one split.

With 5 million, plain kNN is out: every prediction would scan 5 million tickets. Naive Bayes predicts by adding a few numbers per word. With that much data its independence assumption would probably hold it back, so I'd also try logistic regression on the same words.
== rubric
- Connects naive Bayes to needing little data
- Points out that kNN's cost is paid at prediction time and grows with the data
- Mentions checking on held-out data, or a baseline
- Notes that more data lets a model with fewer assumptions win
@end

@deep Other versions
The version here ignores words that are absent from a message. Another, called Bernoulli naive Bayes, also multiplies in `1 - P(word | class)` for each vocabulary word that's missing. A third, multinomial naive Bayes, counts how many times each word occurs. Libraries offer them as separate classes.

kNN also has ways to go faster, such as tree-shaped indexes that skip far-away points. They work well with few features and lose their advantage as features grow. Large search systems use approximate methods, which sometimes miss a true neighbour and are far faster.
@end

@ask
? Can neighbours be weighted by distance?
Yes. A common choice gives each vote a weight of 1 divided by the distance, so close neighbours count more. It makes the choice of `k` a bit less sharp.
? Why is it called "naive"?
Because of the independence assumption, which its users know to be untrue.
? Do I need to scale features for naive Bayes?
Not for word counts like these: it never measures a distance between columns. Scaling is for methods that add or compare different features' numbers directly.
@end

@card What happens to kNN as k grows? :: The boundary gets smoother. Small k follows noise, and very large k always answers the majority class.
@card Why does naive Bayes need smoothing? :: A word never seen in a class would get share 0, and that one zero wipes out the whole product.
@card Why add logs instead of multiplying probabilities? :: Many small numbers multiplied together underflow to 0. Their logs add up to an ordinary number.
