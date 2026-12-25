---
title: "Evals: proving it works"
goal: Build a test set from real failures and score two versions fairly.
min: 30
needs: ai/prompting, ai/retrieval
---
Meera changes one line in her support bot's prompt, asks it three questions, and likes all three answers. She ships it. By Friday the bot has started promising delivery dates that don't exist.

Three good answers told her very little. The same request can get a good reply now and a bad one a minute later, and three questions she picked herself are the ones she already had in mind. What she needs is a fixed set of cases, a rule for what counts as success on each, and a score. That set, with the code that runs it, is called an **eval** (short for evaluation).

@quiz You're starting from nothing. Which first eval is the most useful?
- A well-known public benchmark, because thousands of people trust it | It measures other tasks. Your users don't ask exam questions, and your failures won't be in it.
+ A few dozen cases taken from real use, including the ones that went wrong | Right. They look like what will arrive tomorrow, and you know what a good result is for each.
- 10,000 questions written by a model, because more cases mean less luck | Model-written questions tend to be tidy and alike. Many cases of the wrong kind give a precise number about the wrong thing.
@end

## First, read what it wrote

Before you write any test, read about 50 real conversations from start to finish. For each bad one, write a short note in your own words: "quoted the 2024 price", "never asked for the order number". Don't pick categories in advance, or you'll only find what you expected.

Then group the notes and count the groups. A table like this tells you what to work on:

| Kind of failure | Seen in 50 |
|---|---|
| Made up a delivery date | 6 |
| Answered from an old page | 4 |
| Should have handed over to a person | 2 |
| Too long | 1 |

This step is called **error analysis**. It decides what your eval checks, because "is the answer good?" can't be scored and "does it state a delivery date that isn't in the order system?" can.

@sort Meera's notes. Which part of her system is each failure about?
== buckets
Finding the right text
Writing the answer
Doing an action
== items
1 Asked about the warranty, it answered from last year's policy, which is still in the index | The old page was retrieved. The model repeated what it was given.
2 The right page was in the prompt, and the reply stated 30 days where the page says 14 | The text was found. The answer doesn't follow it.
3 Said "your refund is on its way" and no refund exists | The claim is about an action, and the action never happened.
1 Asked about "E-4012", it was given pages about printers in general | The page with that exact code wasn't found.
2 Replied with 600 words to a yes or no question | Nothing was missing. The writing was wrong.
3 Cancelled order 1182 when the customer asked about order 1128 | The wrong action was carried out.
== why
The same complaint, "the bot got it wrong", has different cures. A better prompt won't fix a page that was never retrieved, so sort failures by where they happened before you fix anything.
@end

## Turn each failure into a task

A **task** is one case: the input, the state of the world it starts in, and a rule for success. The rule must be clear enough that two people would give the same verdict. "Handles the refund well" fails that test. "Creates exactly one refund of ₹450 for order 1128" passes it.

A start of 20 to 50 real tasks is enough to learn from. Include cases where the right thing is to **refuse** or to hand over: a refund past the deadline, a question your documents don't answer. Without them, a bot that says yes to everything gets full marks.

Keep part of the cases aside and don't look at them while you work. This is the **held-out** set. If you keep changing the prompt until the cases you see all pass, you've fitted it to those cases. The held-out ones tell you whether the improvement carries over to cases you didn't tune on.

@quiz After two weeks of prompt edits, Meera's working set went from 60% to 97%. Her held-out set went from 61% to 64%. What happened?
+ The edits fitted the working cases and mostly don't carry over | Right. Rules such as "if asked about the X200, mention the stand" pass one case and help nobody else. New users are like the held-out set.
- The held-out set is broken, so it should be rebuilt from the working set | That removes the only measurement that wasn't tuned, and it would agree with you every time.
- Nothing is wrong, because the working set is what was improved | The working set is practice. What you care about is cases the prompt hasn't been adjusted to.
@end

## Grade what happened, and run it more than once

A bot that says "I've booked your table" may not have booked anything. The sentence is a claim. The **outcome** is the state afterwards: is there a row in the bookings table, for the right day? Where a task changes something, check the thing that changed.

One run of a task is a **trial**. Since output varies, run each task several times and decide what "passing" means:

- **pass@k**: at least one of k trials succeeded. Fair when you can try again and keep the good one, for example code that a test can check.
- **pass^k** (read "pass to the k"): all k trials succeeded. Right when every customer gets one try and must get a good one.

@walk text A task that succeeds 75% of the time, tried three times
We assume the trials don't affect each other.
== step
| one trial = succeeds 0.75, fails 0.25
This is the chance for a single run.
== step
| all three succeed = 0.75 × 0.75 × 0.75
For all three to succeed, the first must, and the second, and the third. Independent chances are multiplied.
== step
| all three succeed = 0.42
So pass^3 is 42%. A bot that's right three times in four gets through three customers in a row less than half the time.
== step
| ask: What's the chance that at least one of the three succeeds? :: about 98% | 75% | about 42%
| all three fail = 0.25 × 0.25 × 0.25 = 0.016
"At least one succeeds" is everything except "all fail".
== step
| at least one succeeds = 1 - 0.016 = 0.98
So pass@3 is 98%. The same bot scores 98% or 42%, depending on which question you ask.
@end

@predict py Each trial succeeds 90% of the time. What are the two numbers?
p = 0.9
print(round(p ** 5 * 100))
print(round((1 - (1 - p) ** 5) * 100))
== options
59\n100
90\n90
45\n100
== output
59
100
== why
All five succeed with probability 0.9 × 0.9 × 0.9 × 0.9 × 0.9, about 59%. All five fail with probability 0.1 to the fifth power, one in 100,000, so at least one success rounds to 100%. A step that feels dependable at 90% breaks a run of five about four times in ten.
@end

@code py Run tasks, several times each
`run_bot(question, shop)` is a stand-in for your bot. It may change `shop`, a dict, and returns what it says. Each task has a `question` and a `passed(shop)` function that looks at the outcome. For each task, run `trials` trials, **each with a fresh empty shop**. Return two numbers: the share of tasks with at least one success, and the share where every trial succeeded.
== starter
def evaluate(run_bot, tasks, trials=3):
    for task in tasks:
        shop = {}
        reply = run_bot(task["question"], shop)
    return 0.0, 0.0
== solution
def evaluate(run_bot, tasks, trials=3):
    any_count = 0
    all_count = 0
    for task in tasks:
        results = []
        for _ in range(trials):
            shop = {}
            run_bot(task["question"], shop)
            results.append(task["passed"](shop))
        any_count += any(results)
        all_count += all(results)
    return any_count / len(tasks), all_count / len(tasks)
== tests
def scripted(plan):
    runs = {q: iter(steps) for q, steps in plan.items()}
    def bot(question, shop):
        if next(runs[question]):
            shop[question] = shop.get(question, 0) + 1
        return "All booked!"
    return bot
def task(q):
    return {"question": q, "passed": lambda shop: shop.get(q) == 1}
tasks = [task("a"), task("b")]
check("always books", evaluate(scripted({"a": [1, 1, 1], "b": [1, 1, 1]}), tasks), (1.0, 1.0))
check("one miss in three", evaluate(scripted({"a": [1, 0, 1], "b": [1, 1, 1]}), tasks), (1.0, 0.5))
check("says booked, books nothing", evaluate(scripted({"a": [0, 0, 0], "b": [0, 0, 0]}), tasks), (0.0, 0.0))
check("five trials", evaluate(scripted({"a": [0, 0, 0, 0, 1], "b": [1, 1, 1, 1, 1]}), tasks, 5), (1.0, 0.5))
== wrong
def evaluate(run_bot, tasks, trials=3):
    any_count = 0
    all_count = 0
    for task in tasks:
        shop = {}
        results = []
        for _ in range(trials):
            run_bot(task["question"], shop)
            results.append(task["passed"](shop))
        any_count += any(results)
        all_count += all(results)
    return any_count / len(tasks), all_count / len(tasks)
== wrong
def evaluate(run_bot, tasks, trials=3):
    good = 0
    for task in tasks:
        good += "booked" in run_bot(task["question"], {})
    return good / len(tasks), good / len(tasks)
== hint
Two loops: over the tasks, and inside it over the trials. Collect one True or False per trial.
== hint
`shop = {}` goes inside the inner loop, so a booking from the first trial can't be seen by the second.
== hint
`any(results)` and `all(results)` give the two verdicts for one task.
== why
A bot can say "All booked!" and book nothing, so grading the words would give it full marks. A shared shop is the other trap: what one trial leaves behind changes the next, and you'd be measuring your test harness.
@end

## Two suites with different jobs

A **suite** is a group of tasks you run together. A **regression** suite holds what already works, and should stay near 100%. A drop means you broke something. A **capability** suite holds what the system can't do well yet, so it starts low and gives you something to climb. When a capability task passes reliably, move it to the regression suite.

For a detector, such as "should this go to a person?", one percentage hides which mistake was made. **Precision** asks: of the ones it flagged, how many were right? **Recall** asks: of the ones it should have flagged, how many did it find?

@code py Precision and recall
A check flags some conversations for a person. `flagged` and `needed` are sets of conversation ids. Return precision and recall. If nothing was flagged, precision is 1.0. If nothing needed flagging, recall is 1.0.
== starter
def score(flagged, needed):
    return 0.0, 0.0
== solution
def score(flagged, needed):
    hits = len(flagged & needed)
    precision = hits / len(flagged) if flagged else 1.0
    recall = hits / len(needed) if needed else 1.0
    return precision, recall
== tests
check("typical", score({1, 2, 3, 4}, {3, 4, 5}), (0.5, 2 / 3))
check("flags everything", score(set(range(10)), {1}), (0.1, 1.0))
check("flags nothing", score(set(), {1}), (1.0, 0.0))
check("perfect", score({1}, {1}), (1.0, 1.0))
== wrong
def score(flagged, needed):
    hits = len(flagged & needed)
    return (hits / len(needed) if needed else 1.0), (hits / len(flagged) if flagged else 1.0)
== hint
What's in both sets? `flagged & needed`.
== why
You can get either one perfect for free: flag everything for recall, or nothing for precision. So report both, and decide which mistake costs more. A missed fraud case and a needless review don't cost the same.
@end

## Is version B better, or lucky?

Version A passed 41 of 50 tasks and version B passed 43. That's a difference of two tasks. Run B on a slightly different set of 50 and it might come out behind.

You can estimate how much the choice of cases matters with the **bootstrap**. Keep the results paired: for each task, B minus A is 1 (B fixed it), 0 (no change) or -1 (B broke it). Draw 50 of these differences at random, allowing repeats, and see whether B is still ahead. Do that a few thousand times. If B is ahead in nearly all of them, the gain doesn't depend on a lucky handful of cases.

@code py How often is B still ahead?
`a` and `b` are lists of 0 and 1: the results of both versions **on the same tasks, in the same order**. Draw `rounds` random samples of the per-task differences, each as long as the list, with repeats. Return the share of samples in which B is **strictly** ahead. Use the given `rng`.
== starter
import random

def b_ahead(a, b, rounds=2000, rng=None):
    rng = rng or random.Random(0)
    return 0.0
== solution
import random

def b_ahead(a, b, rounds=2000, rng=None):
    rng = rng or random.Random(0)
    diffs = [y - x for x, y in zip(a, b)]
    wins = 0
    for _ in range(rounds):
        sample = rng.choices(diffs, k=len(diffs))
        wins += sum(sample) > 0
    return wins / rounds
== tests
a = [1] * 41 + [0] * 9
b = [1] * 40 + [0] + [1] * 3 + [0] * 6
check("2 more out of 50 isn't convincing", 0.6 < b_ahead(a, b) < 0.95, True)
check("a clear win is", b_ahead([0] * 30 + [1] * 20, [1] * 45 + [0] * 5) > 0.99, True)
check("identical versions are never ahead", b_ahead([1, 0] * 20, [1, 0] * 20), 0.0)
check("B much worse", b_ahead([1] * 20, [0] * 20), 0.0)
== wrong
def b_ahead(a, b, rounds=2000, rng=None):
    return 1.0 if sum(b) > sum(a) else 0.0
== hint
First work out, for each task, `b - a`. Then you only draw from that one list.
== hint
`rng.choices(diffs, k=len(diffs))` draws with repeats. Count the samples whose sum is above 0.
== why
Pairing matters because a hard task tends to be hard for both versions. Comparing task by task removes that shared difficulty and leaves what changed. A high share still says nothing about tasks unlike the ones you have.
@end

## Keep it running

Run the eval on every change to the prompt, the model or the retrieval, as you would run tests. Keep the cases as plain files in your own repository, next to the code. Hosted eval products come and go: OpenAI announced that its Evals API shuts down on 30 November 2026. Cases that live in your files can move to any runner.

@why Why grade outcomes on your own cases
A model's output varies, and its fluent wording says little about whether the job got done. A fixed set of tasks turns "it seems better" into a number you can compare, and checking the end state stops a confident sentence from counting as success. The price is real work: someone has to read conversations, write rules for success and keep the cases current as the product changes. Skip it and you pay later, by finding each regression through a customer.
@end

@open Your support bot passes 90% of your tasks. Your manager asks: "Can we switch it on?" What do you answer?
== model
"It depends what the other 10% are. I read every failure. Most send the customer to a person when the bot could have answered, which costs us a little time. Two quote an old price. One promised a refund we don't give, and that one must not happen. So I wouldn't let it decide refunds yet. I'd switch it on for everything else with refund questions going to a person, start with 5% of customers, read a sample of conversations each day, and keep a switch that turns it off."
== rubric
- Looks at which failures they are, not only at the rate
- Separates harmless failures from harmful ones
- Proposes a limited start with someone watching
- Has a way to switch back
@end

@deep Trials and the bootstrap together
If you run several trials per task, resample **tasks**, not trials. Three trials of one task are far more alike than three different tasks, so treating 150 trials as 150 independent cases makes the result look more certain than it is. Give each task one number, for example the share of its trials that passed, and take differences of those.

The pass^k formula \( p^k \) also assumes that trials are independent and that \( p \) is the chance for one task. Across a suite, tasks have different chances, so measure pass^k by counting tasks, as your runner does, and use the formula only to build intuition.
@end

@ask
? How many tasks do I need?
Enough that the difference you care about isn't luck. A jump from 50% to 80% shows up with a few dozen. Telling 90% from 92% takes many hundreds, and it's often better to add harder tasks where the versions differ.
? My cases all pass. Am I done?
The suite has stopped telling you anything about improvement. Keep it as a regression suite and add tasks from new failures, which real use will supply.
? Who should write the success rules?
Someone who knows what a right answer is in that job. A support lead can say when a refund is allowed, and the developer usually can't.
@end

@card What do you do before writing the first eval case? :: Read about 50 real outputs, note what's wrong in your own words, group the notes and count them.
@card pass@k and pass^k? :: pass@k: at least one of k trials succeeds. pass^k: all k succeed. Use pass^k when every single try must be right.
@card The bot says it booked the table. What do you grade? :: The outcome: whether the booking exists, with the right details.
@card Why keep a held-out set? :: To see whether changes help on cases you didn't tune them on.
