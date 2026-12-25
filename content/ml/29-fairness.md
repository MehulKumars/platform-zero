---
title: Data that lies and models that harm
goal: Audit a model group by group, and say which kind of fairness you chose and why.
min: 28
needs: ml/metrics, ml/decisions
---
@predict py This lender's model never sees which group a person is in. What share of each group does it approve?
history = [("N1", 1), ("N1", 1), ("N1", 1), ("N1", 0),
           ("S7", 0), ("S7", 0), ("S7", 1), ("S7", 0)]

def model(postcode):
    past = [ok for code, ok in history if code == postcode]
    return 1 if sum(past) / len(past) >= 0.5 else 0

applicants = {"blue": ["N1", "N1", "N1", "S7"],
              "green": ["S7", "S7", "S7", "N1"]}

for group, codes in applicants.items():
    print(group, sum(model(c) for c in codes) / len(codes))
== options
blue 0.5\ngreen 0.5
blue 0.75\ngreen 0.25
blue 1.0\ngreen 0.0
== output
blue 0.75
green 0.25
== why
The model approves everyone from `N1` and nobody from `S7`. Most blue applicants live in `N1` and most green applicants live in `S7`, so blue people are approved three times as often. The word "blue" never reaches the model. The postcode carries it there.
@end

People often say a model can't be unfair because it only sees numbers. But the numbers came from somewhere, and the model's whole job is to repeat the pattern in them. If the pattern is unfair, a model that fits well is unfair too.

## Where the harm comes in

A **group** here means people who share something that shouldn't decide how they're treated, such as sex, age, ethnic background or disability. That "something" is often called a **sensitive attribute**, and the law in many places protects it.

Harm usually enters before any code is written:

1. **Some people are missing.** A skin check app trained mostly on pale skin has seen few examples of the others, so it makes more mistakes on them.
2. **The labels record old decisions.** A column called `good_hire` often means "a manager hired this person and kept them". If managers passed over some group, the label says those people weren't good, and the model learns that.
3. **A column stands in for the attribute.** Postcode, first name, school or shopping habits can all point to a group. Such a column is called a **proxy**.
4. **The measuring differs.** "Number of arrests" measures where police patrol as well as what people did. Two people who behave the same can get different numbers.
5. **The model feeds itself.** A shop sends offers to 80 customers in area A and 20 in area B. Only people who got an offer can use it, so next month's data shows four times as many buyers in A, and the model sends even more offers there. This is a **feedback loop**.

## Removing the column doesn't remove the information

The first idea most teams have is to delete the sensitive column. You saw at the top why that fails. To find the proxies you can turn the question round: how well can you **guess the group** from each of the other columns? If a column lets you guess it far better than always naming the biggest group would, a model can use that column the same way.

@code py Hunt for proxies
Write `proxy_accuracy(train, test, column)`. For each value of the column, learn from `train` which group is most common among rows with that value. Then return the share of `test` rows whose group you guess correctly. A value never seen in `train` gets the most common group of all of `train`.
== starter
def most_common(items):
    return max(set(items), key=items.count)

def proxy_accuracy(train, test, column):
    pass
== solution
def most_common(items):
    return max(set(items), key=items.count)

def proxy_accuracy(train, test, column):
    seen = {}
    for row in train:
        seen.setdefault(row[column], []).append(row["group"])
    fallback = most_common([row["group"] for row in train])
    right = 0
    for row in test:
        groups = seen.get(row[column])
        guess = most_common(groups) if groups else fallback
        right += guess == row["group"]
    return right / len(test)
== tests
def make(n, group, postcode, pet):
    return {"id": n, "group": group, "postcode": postcode, "pet": pet}
train = [make(1, "blue", "N1", "cat"), make(2, "blue", "N1", "dog"), make(3, "blue", "N1", "cat"),
         make(4, "green", "S7", "dog"), make(5, "green", "S7", "cat"), make(6, "blue", "S7", "dog"), make(7, "green", "S7", "dog")]
test = [make(8, "blue", "N1", "dog"), make(9, "green", "S7", "cat"), make(10, "green", "S7", "dog"), make(11, "blue", "N1", "cat")]
check("postcode gives the group away", proxy_accuracy(train, test, "postcode"), 1.0)
check("pets say little", proxy_accuracy(train, test, "pet"), 0.5)
check("an id column proves nothing on fresh rows", proxy_accuracy(train, test, "id"), 0.5)
check("an unseen value falls back to the overall majority", proxy_accuracy(train, [make(12, "blue", "Z9", "fish")], "postcode"), 1.0)
== wrong
def most_common(items):
    return max(set(items), key=items.count)

def proxy_accuracy(train, test, column):
    seen = {}
    for row in test:
        seen.setdefault(row[column], []).append(row["group"])
    right = sum(most_common(seen[row[column]]) == row["group"] for row in test)
    return right / len(test)
== hint
Build a dictionary from each column value to the list of groups seen with it, using `train` only.
== hint
For each test row, look the value up with `seen.get(...)`. If there's nothing there, guess the most common group in `train`.
== why
A column such as an id is a trap. Every id is different, so if you learn and score on the same rows it guesses the group perfectly while knowing nothing. Scoring on fresh rows, as you did in the lesson on splits, shows it's no better than always naming the biggest group. Real proxies are usually spread over many columns, each a little informative, so teams also train a full model to predict the group from all of them together.
@end

@quiz A team removes `sex` from a hiring model's inputs. The model still picks far more men than women. What's the most likely explanation?
- The model kept a copy of the deleted column | A model only sees what you pass in. It has no memory of columns you removed before training.
+ Other columns carry much of the same information, and the labels may favour men | Right. Job titles, hobbies and career gaps can act as proxies, and if past hiring favoured men the labels reward whatever points that way.
- The threshold is still 0.5 | Moving the threshold changes how many people are picked. It doesn't stop the scores from following a proxy.
- Deleting the column made the model random | A random model would pick both at about the same rate.
@end

## Compare the groups, one number at a time

One score for everybody can hide a model that works for one group and fails another. So you compute the metrics separately for each group. Four are worth having, and you know three of them from the lesson on metrics:

- **selection rate**: the share of the group the model flags
- **recall**: of the real positives in the group, the share it flags
- **false positive rate**: of the real negatives in the group, the share it flags anyway
- **precision**: of those it flags, the share that really are positive

The share of a group that really is positive is called its **base rate**. In the example below a "positive" means "this borrower will fail to repay", so being flagged is bad news for the person.

@walk text Same accuracy, different treatment
Two groups of 100 loan applicants each, and in both groups 50 would fail to repay.
== step
| group A = TP 45, FN 5, FP 15, TN 35
| group B = TP 35, FN 15, FP 5, TN 45
The four counts from a confusion matrix, one matrix per group.
== step
| accuracy A = (45 + 35) / 100 = 0.80
| accuracy B = (35 + 45) / 100 = 0.80
Accuracy is identical. A report with one accuracy per group would say the model is fair.
== step
| ask: Which group has more good borrowers wrongly turned away? :: group A | group B | both the same, since accuracy is equal
| false positive rate A = 15 / 50 = 0.30
| false positive rate B = 5 / 50 = 0.10
Among the people who **would have repaid**, 30% of group A are flagged and 10% of group B. A good borrower in A is three times as likely to be refused.
== step
| recall A = 45 / 50 = 0.90
| recall B = 35 / 50 = 0.70
The model also catches more of the bad loans in A. So it flags more people in A, good and bad borrowers alike. Accuracy can't see the difference, because A's extra false alarms are matched by B's extra misses.
@end

@code py Rates for each group
Each row is `(group, truth, flagged)`, with 1 for yes and 0 for no. Return a dictionary from group to its four numbers: `selected`, `recall`, `fpr` and `precision`. When you'd have to divide by zero, use `None`.
== starter
def rates(rows):
    result = {}
    return result
== solution
def share(top, bottom):
    return top / bottom if bottom else None

def rates(rows):
    result = {}
    for group in {g for g, _, _ in rows}:
        pairs = [(t, f) for g, t, f in rows if g == group]
        tp = sum(1 for t, f in pairs if t == 1 and f == 1)
        fp = sum(1 for t, f in pairs if t == 0 and f == 1)
        positives = sum(t for t, _ in pairs)
        result[group] = {
            "selected": share(tp + fp, len(pairs)),
            "recall": share(tp, positives),
            "fpr": share(fp, len(pairs) - positives),
            "precision": share(tp, tp + fp),
        }
    return result
== tests
rows = [("A", 1, 1), ("A", 1, 0), ("A", 0, 1), ("A", 0, 0), ("A", 0, 0), ("B", 1, 1), ("B", 0, 0), ("B", 0, 0), ("B", 0, 0)]
r = rates(rows)
check("selection rates", (r["A"]["selected"], r["B"]["selected"]), (0.4, 0.25))
check("recall", (r["A"]["recall"], r["B"]["recall"]), (0.5, 1.0))
check("false positive rate is out of the real negatives", r["A"]["fpr"], 1 / 3)
check("precision", (r["A"]["precision"], r["B"]["precision"]), (0.5, 1.0))
quiet = rates([("C", 0, 0), ("C", 0, 0)])["C"]
check("nothing to divide by gives None", (quiet["recall"], quiet["precision"], quiet["fpr"]), (None, None, 0.0))
== wrong
def share(top, bottom):
    return top / bottom if bottom else 0
def rates(rows):
    result = {}
    for group in {g for g, _, _ in rows}:
        pairs = [(t, f) for g, t, f in rows if g == group]
        tp = sum(1 for t, f in pairs if t and f)
        fp = sum(1 for t, f in pairs if not t and f)
        pos = sum(t for t, _ in pairs)
        result[group] = {"selected": share(tp + fp, len(pairs)), "recall": share(tp, pos), "fpr": share(fp, len(pairs) - pos), "precision": share(tp, tp + fp)}
    return result
== wrong
def share(top, bottom):
    return top / bottom if bottom else None
def rates(rows):
    result = {}
    for group in {g for g, _, _ in rows}:
        pairs = [(t, f) for g, t, f in rows if g == group]
        tp = sum(1 for t, f in pairs if t and f)
        fp = sum(1 for t, f in pairs if not t and f)
        pos = sum(t for t, _ in pairs)
        result[group] = {"selected": share(tp + fp, len(pairs)), "recall": share(tp, pos), "fpr": share(fp, len(pairs)), "precision": share(tp, tp + fp)}
    return result
== hint
Work on one group at a time: first collect its `(truth, flagged)` pairs.
== hint
The false positive rate divides by the number of real negatives, which is the group size minus the number of positives.
== why
A recall of 0 and a recall of `None` mean very different things. 0 says "there were real cases and we missed them all". `None` says "there were no cases, so we know nothing", which is common for small groups and worth seeing in the report.
@end

## You can't have every kind of fairness at once

It's natural to ask for a model where a flag means the same thing in every group (equal precision) **and** mistakes fall equally on every group (equal recall and equal false positive rate). Try it on two groups with different base rates, and work it out before you look.

@predict py Both groups get the same recall and the same false positive rate. What's the precision in each?
recall, fpr = 0.8, 0.2

for group, positives in [("A", 50), ("B", 20)]:
    negatives = 100 - positives
    tp = recall * positives
    fp = fpr * negatives
    print(group, tp / (tp + fp))
== options
A 0.8\nB 0.8
A 0.8\nB 0.5
A 0.5\nB 0.2
== output
A 0.8
B 0.5
== why
Group A has 40 correct flags and 10 wrong ones, so a flag is right 8 times in 10. Group B has 16 correct flags and 16 wrong ones, so a flag there is a coin toss. The error rates are equal, and precision is not, purely because there are fewer real positives in B to be found.
@end

@rule What can be equal across groups
When two groups have **different base rates**, a model that makes some mistakes cannot have all three of these equal in both groups:

1. **Calibration**: a given score or flag means the same chance of being positive.
2. **Equal false positive rate.**
3. **Equal recall**, which is the same as an equal miss rate.

The exceptions are special cases: the two base rates are the same, or the model is never wrong. You have to choose which of the three matters most for this decision, and write down why.
@end

This isn't a weakness of one algorithm. Kleinberg, Mullainathan and Raghavan proved it for risk scores in 2016: their three fairness conditions can only hold together in highly restricted cases, whatever method makes the scores. Your example is the same effect with a yes or no flag.

@why Why somebody has to choose
A score is one number per person, and you want it to satisfy several promises about groups at the same time. With different base rates, the arithmetic of those promises contradicts itself, as you just saw. No amount of data or cleverness changes a division.

So the choice is about values. If a flag sends someone to jail, unequal false positives may be the worst harm. If a flag offers extra medical screening, unequal recall may be. The people affected, and whoever answers for the decision, should be part of choosing. The engineer's job is to show the numbers for each option.
@end

## What you can do about a gap

Look for the cause first. Better data (more examples of the missed group, or a label that measures the real thing) fixes the source. If you can't get it, you can add a penalty to the training loss that grows when the groups' results drift apart. You can also use different thresholds for different groups, but in many places treating people differently by a protected attribute is itself illegal, so ask someone who knows the law before you do. And sometimes the right answer is not to build it.

Privacy pulls the other way. Collect as little personal data as you can, because data you don't hold can't leak or be misused. Yet you can't measure a gap between groups without knowing who is in them. A common answer is to hold that information separately, with tight access, and use it only for audits.

@sort Which kind of remedy is each?
== buckets
Fix the data
Change training or the decision
Don't automate it
== items
1 Photograph more patients with darker skin before training the skin check | The group was missing, so add it.
1 Replace "was arrested again" with a measure that doesn't depend on where police patrol | The label measured the wrong thing.
2 Add a penalty when false positive rates differ between groups | This changes the loss that training minimises.
2 Send every borderline application to a person and don't auto-refuse | The model is the same, and what you do with its output has changed.
3 A school wants to predict which children will commit crimes | A wrong flag damages a child, nobody can check it in time, and the label would record who gets watched.
3 A firm wants to rank staff for redundancy using their typing speed and message times | The inputs don't measure the thing being decided, so no tuning fixes it.
== why
Teams tend to reach for the middle bucket because it's code. The first one usually does more, and the third one has to stay a real option or the audit means little.
@end

## Write it down

Two short documents have become common. A **datasheet** describes a data set: why it was collected, what's in it, how it was gathered and what it should be used for. A **model card** describes a model: what it's meant for, how it was tested, its results for each group, and where it shouldn't be trusted. They exist so that the next person doesn't use your model for something it was never tested on.

Some uses are regulated. Under the EU AI Act, AI used to hire or manage workers, or to score people's creditworthiness, counts as **high-risk**, with duties on the people who build and use it. A 2026 amendment moved the date those duties start to apply to 2 December 2027. Laws change, so check the current text before relying on a date.

@open A bank wants to use your model to screen small loan applications. It flags "likely to default". Write its model card.
== model
**Intended use:** ranking personal loan applications under 10,000 in this bank's own country, so that a loan officer reviews flagged ones. **Not for:** refusing anyone without review, business loans, other countries.

**Data:** 40,000 loans granted between 2021 and 2024. People who were refused are not in it, so the model has never seen how they would have repaid.

**Test:** the last six months, split by time, used once. Precision 41%, recall 68% at the chosen threshold, against a base rate of 9%.

**By group** (age band and sex, held separately for audit): selection rate, recall, false positive rate and precision, with the number of people in each. False positives are higher for applicants under 25 (19% against 11%). We chose to keep precision close across groups and to send every flag to a person, because of that gap.

**Limits:** postcode and job type act as partial proxies. Numbers for applicants over 75 rest on 31 people. Review every quarter. Contact: the lending team.
== rubric
- Says what it's for and what it must not be used for
- Says where the data came from and who is missing from it
- Gives results for each group, with group sizes, not one overall score
- Names the fairness choice that was made and the reason
- States limits and who is responsible
@end

@deep Refused applicants and other holes
A lender only learns whether someone repays if the lender said yes. So the training data is a filtered sample, and the model is least reliable for the kind of people who were usually refused. This is one form of **selection bias**. One partial cure is to approve a small random share of applications that would have been refused and watch what happens, which costs money and needs care.

Checking groups one attribute at a time can also hide problems. A model can treat women fairly on average and older people fairly on average while treating older women badly. Check the combinations too, as far as the group sizes let you.
@end

@ask
? Is a model that's less biased than the humans it replaces good enough?
It may be an improvement, and that's worth measuring. It isn't the end of the question: a model applies the same mistake to every case at once, and people find it harder to argue with.
? Which fairness measure should I use by default?
There isn't a safe default. Ask what a false flag and a missed case each do to a person, then pick the measure that limits the worse harm, and report the others beside it.
? What if a group has only a handful of people?
Report the count next to every number. A recall from 6 cases moves by 17 points when one case changes, so say that you can't tell yet and collect more.
@end

@card Why doesn't deleting a sensitive column make a model fair? :: Other columns, the proxies, carry much of the same information, and the labels may already hold the unfairness.
@card Which three things can't all be equal across groups with different base rates? :: Calibration, false positive rate and recall (apart from special cases such as a perfect model).
@card What is a model card for? :: It records what a model is meant for, how it was tested, its results by group and its limits.
