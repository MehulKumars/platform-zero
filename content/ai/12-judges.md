---
title: Graders, including models
goal: Choose a grader for each check, and measure a model judge against people.
min: 30
needs: ai/evals
---
An eval needs something to say pass or fail, many times over. That something is a **grader**. Arjun's eval asks a travel company's bot about cancellations, and he wants the grading to run without him.

His first idea is to compare each reply with a model answer that he wrote, by counting shared words.

@predict py His grader gives the share of the model answer's words that appear in the reply. What does it give these two?
def overlap(reply, ideal):
    words = ideal.split()
    return sum(w in reply.split() for w in words) / len(words)

ideal = "you can not cancel a saver ticket"
print(round(overlap("you can cancel a saver ticket", ideal), 2))
print(round(overlap("saver fares are non-refundable", ideal), 2))
== options
0.86\n0.14
0.0\n1.0
0.14\n0.86
== output
0.86
0.14
== why
The first reply says the opposite of the truth and shares six of seven words. The second is correct and shares one word, `saver`. Word overlap measures how alike two texts look. Fancier similarity scores, including the cosine between embeddings, measure likeness too, and likeness isn't correctness.
@end

## Use the cheapest grader that can decide

There are three kinds of grader, and you pick in this order.

@rule Which grader, in order
1. **Code**, if a program can decide: an exact value, valid JSON, a required number present, the right tool called, a row in the database. It's fast, free and gives the same verdict every time.
2. **A model judge**, if it takes reading: does the reply promise something the policy doesn't allow? A judge is a second model call whose job is to grade.
3. **People**, on a sample, to check that the graders agree with them.
@end

A **tool**, in that list, is a function of yours that the model can ask your program to run, such as `cancel_booking`. You'll build them in a later lesson. Here you only need the list of which ones were called.

Most real evals use all three. Code checks what it can, and the judge gets only what's left.

@sort Which grader fits each check?
== buckets
Code
Model judge
Person
== items
1 The reply contains the booking reference AB-4471 | A string test decides it.
1 The bot called `cancel_booking` exactly once | Look at the record of tool calls.
2 The reply blames the customer for the delay | It takes reading, and it can be asked as one yes or no question.
2 Every claim about fees is supported by the policy text given | The judge gets the policy and the reply, and quotes any claim it can't find.
3 Whether the judge's verdicts can be trusted | Somebody has to read a sample and disagree with it.
3 What "polite enough for our company" means, before anyone has written it down | People decide the standard first. A judge can apply it afterwards.
== why
A judge used where code would do costs money on every run and can be wrong about things that have a certain answer.
@end

@code py Graders written in code
Write two graders. `exact(reply, want)` is true when the two are the same, ignoring case and spaces at the ends. `grade(run, rules)` checks a finished run: `run` has `"reply"` (text) and `"calls"` (a list of tool names). `rules` may have `"must_say"` (a list of strings that must all appear in the reply, ignoring case) and `"must_call"` (a tool that must be called exactly once). Return a list of problems, empty when the run passes.
== starter
def exact(reply, want):
    return reply == want

def grade(run, rules):
    return []
== solution
def exact(reply, want):
    return reply.strip().lower() == want.strip().lower()

def grade(run, rules):
    problems = []
    reply = run["reply"].lower()
    for text in rules.get("must_say", []):
        if text.lower() not in reply:
            problems.append(f"missing: {text}")
    tool = rules.get("must_call")
    if tool:
        times = run["calls"].count(tool)
        if times != 1:
            problems.append(f"{tool} called {times} times")
    return problems
== tests
check("case and spaces don't matter", exact("  Yes \n", "yes"), True)
check("different words differ", exact("yes, sure", "yes"), False)
run = {"reply": "Cancelled. Your refund is ₹900, ref AB-4471.", "calls": ["find_booking", "cancel_booking"]}
check("all fine", grade(run, {"must_say": ["ab-4471", "₹900"], "must_call": "cancel_booking"}), [])
check("no rules, no problems", grade(run, {}), [])
check("a missing amount is one problem", len(grade(run, {"must_say": ["₹950"]})), 1)
check("never called", len(grade({"reply": "Done!", "calls": []}, {"must_call": "cancel_booking"})), 1)
check("called twice", len(grade({"reply": "", "calls": ["cancel_booking"] * 2}, {"must_call": "cancel_booking"})), 1)
check("each missing string counts", len(grade({"reply": "", "calls": []}, {"must_say": ["a", "b"]})), 2)
== wrong
def exact(reply, want):
    return want.strip().lower() in reply.lower()

def grade(run, rules):
    reply = run["reply"].lower()
    problems = [t for t in rules.get("must_say", []) if t.lower() not in reply]
    if rules.get("must_call") and rules["must_call"] not in run["calls"]:
        problems.append("not called")
    return problems
== hint
`.strip().lower()` on both sides for `exact`.
== hint
`run["calls"].count(tool)` tells you how many times it was called.
== why
Returning the problems, not only False, saves you reading every failed run to find out why. "Called twice" matters: a check for "was it called" would pass a bot that cancelled two bookings.
@end

## Writing a judge

A judge is a prompt, and the same care applies.

- **One criterion.** "Is it accurate, polite and complete?" gives one verdict for three things, and you can't tell which failed. Use one judge for each.
- **The evidence.** Give it what it needs to decide: the question, the reply and the policy text. Without the policy, it grades from what it remembers.
- **Pass or fail, with a quote.** Ask for the words that justify the verdict. You can check a quote.
- **A way to say unsure.** Otherwise it must guess when the material isn't enough. Send "unsure" cases to a person.

```text
Judge one thing: does the reply promise money or a refund that the policy does not allow?

<policy>{policy}</policy>
<reply>{reply}</reply>

First quote the sentence that makes a promise, or write "none".
Then answer with one word: PASS, FAIL or UNSURE.
```

@quiz Which question would you give a judge?
- "Rate this answer's quality from 1 to 10." | Nothing says what a 7 is. The number moves between runs and between judge versions, and nobody can check it.
+ "Is there a claim about fees that the policy text doesn't support? Quote it, or answer 'no'." | Right. One criterion, the evidence named, a yes or no, and a quote you can check.
- "Is this a good answer? Think carefully and be strict." | "Good" isn't defined, and asking it to be strict doesn't define it.
@end

## The judge needs its own eval

A judge is another model, so it can be wrong in a steady direction. To find out, take a sample of real replies, have a person label each one pass or fail **without seeing the judge's verdict**, then compare.

@walk text Twenty replies: the judge passed 14, the person passed 11
Both graded the same twenty.
== step
| both pass = 10
| judge pass, person fail = 4
| person pass, judge fail = 1
| both fail = 5
Every reply falls in one of four boxes.
== step
| agreement = (10 + 5) / 20 = 75%
The two gave the same verdict 15 times. This one number hides which way the judge errs.
== step
| of the person's 11 passes, judge passes 10 = 91%
On good replies the judge is mostly right.
== step
| ask: The person failed 9 replies. How many of those did the judge also fail? :: 5 | 9 | 1
| of the person's 9 fails, judge fails 5 = 56%
Four bad replies got through. The judge is lenient, and 75% agreement didn't say so.
@end

So measure each side on its own. In the words of the last lesson, treat "fail" as the thing to detect. **Precision**: of the replies the judge failed, how many did the person fail? Here 5 of 6. **Recall**: of those the person failed, how many did the judge catch? 5 of 9.

@code py Score the judge
`labels` and `verdicts` are lists of `"pass"` or `"fail"`, one per reply, in the same order. `labels` are the person's. Treat `"fail"` as the thing to detect and return the judge's precision and recall. A share with nothing to divide by is 1.0.
== starter
def judge_score(labels, verdicts):
    return 0.0, 0.0
== solution
def judge_score(labels, verdicts):
    hits = sum(l == "fail" and v == "fail" for l, v in zip(labels, verdicts))
    flagged = verdicts.count("fail")
    real = labels.count("fail")
    precision = hits / flagged if flagged else 1.0
    recall = hits / real if real else 1.0
    return precision, recall
== tests
labels = ["pass"] * 11 + ["fail"] * 9
verdicts = ["pass"] * 10 + ["fail"] + ["pass"] * 4 + ["fail"] * 5
check("the twenty replies", judge_score(labels, verdicts), (5 / 6, 5 / 9))
check("a judge that passes everything", judge_score(labels, ["pass"] * 20), (1.0, 0.0))
check("a judge that fails everything", judge_score(labels, ["fail"] * 20), (9 / 20, 1.0))
check("nothing to find, nothing flagged", judge_score(["pass"], ["pass"]), (1.0, 1.0))
== wrong
def judge_score(labels, verdicts):
    same = sum(l == v for l, v in zip(labels, verdicts)) / len(labels)
    return same, same
== hint
Count three things: replies both failed, replies the judge failed, and replies the person failed.
== hint
`zip(labels, verdicts)` walks through the pairs.
== why
The judge that passes everything has perfect precision and catches nothing. You only see that because recall is reported next to it.
@end

@quiz A judge agrees with your labels on 96 of 100 replies. 95 of the replies are good and 5 are bad. What can you conclude?
- The judge is excellent, so you can stop checking it | A "judge" that prints PASS without reading would agree on 95. You've barely tested it on bad replies.
+ Very little yet: look at how it did on the 5 bad ones, and label more bad ones | Right. Agreement is dominated by the common side. If it caught 1 of the 5 and passed all the good ones, that's still 96.
- The judge is wrong 4% of the time on any set | The error rate depends on the mix. On a set full of bad replies it could be far worse.
@end

When the judge and the person disagree, read those cases. Often the rubric (the written standard) is unclear: is "I'll ask my team about a refund" a promise? Decide, write the answer into the judge's prompt, and measure again **on replies you haven't used yet**. A prompt tuned on twenty cases can fit those twenty and nothing else.

## Judges have leanings

Model judges can prefer a longer answer, an answer in their own style, or whichever answer is shown first. So don't let one model be the only check on its own replies without measuring it against people.

For leanings about position there's a test you can run. When a judge compares two answers, ask twice with the order swapped. A verdict that follows the content stays with the same answer. A verdict that follows the position doesn't.

@code py Swap the order
`judge(first, second)` returns `1` if it prefers the first, `2` if it prefers the second. Return `"a"` or `"b"` when both orders prefer the same answer, and `"unsure"` otherwise.
== starter
def compare(judge, a, b):
    return "a" if judge(a, b) == 1 else "b"
== solution
def compare(judge, a, b):
    forward = "a" if judge(a, b) == 1 else "b"
    backward = "b" if judge(b, a) == 1 else "a"
    return forward if forward == backward else "unsure"
== tests
def longer(first, second):
    return 1 if len(first) >= len(second) else 2
def likes_first(first, second):
    return 1
def likes_second(first, second):
    return 2
check("steady preference for a", compare(longer, "a long answer", "short"), "a")
check("steady preference for b", compare(longer, "short", "a long answer"), "b")
check("always the first one shown", compare(likes_first, "x", "y"), "unsure")
check("always the second one shown", compare(likes_second, "x", "y"), "unsure")
== wrong
def compare(judge, a, b):
    forward = judge(a, b)
    backward = judge(b, a)
    return "unsure" if forward != backward else ("a" if forward == 1 else "b")
== hint
In the second call `b` is shown first. So there, `1` means `"b"`.
== why
The wrong version compares the positions, `1` and `1`, when it should compare the answers. Notice what swapping can't find: the judge called `longer` passes this test every time, and all it does is count characters. Only comparing with people's labels exposes that.
@end

## Pin the judge

If the judge changes, your scores can move while your system stays the same. **Pin** its version: name the exact model and keep the judge's prompt under version control. When you change either, run the labelled sample again before you believe any new score.

@why Why not let the judge do everything
Reading every reply yourself doesn't scale: an eval you run on each change may produce hundreds. A model judge can read them all in minutes, and the price is that its opinion is unproven until you compare it with someone who knows the job. A small labelled sample buys that proof at a fixed cost, and it has to be renewed when the judge or the kind of question changes.
@end

@code py Compare two versions
The last exercise of this kind of work is the report you'd send your team. `results` for each version is a dict from task id to a list of verdicts, one per trial: `"pass"`, `"fail"` or `"unsure"`. A task passes only if **every** trial is `"pass"`. Return a dict with `"old"` and `"new"` (number of tasks passed), `"fixed"` and `"broke"` (sorted task ids), and `"review"`: the sorted ids of tasks with any `"unsure"` trial in either version. Both versions have the same task ids.
== starter
def report(old, new):
    return {"old": 0, "new": 0, "fixed": [], "broke": [], "review": []}
== solution
def report(old, new):
    def passed(results):
        return {t for t, v in results.items() if all(x == "pass" for x in v)}
    before = passed(old)
    after = passed(new)
    unsure = {t for r in (old, new) for t, v in r.items() if "unsure" in v}
    return {
        "old": len(before),
        "new": len(after),
        "fixed": sorted(after - before),
        "broke": sorted(before - after),
        "review": sorted(unsure),
    }
== tests
old = {"t1": ["pass", "pass"], "t2": ["pass", "fail"], "t3": ["pass", "pass"], "t4": ["fail", "fail"]}
new = {"t1": ["pass", "pass"], "t2": ["pass", "pass"], "t3": ["pass", "unsure"], "t4": ["fail", "pass"]}
r = report(old, new)
check("counts", (r["old"], r["new"]), (2, 2))
check("fixed", r["fixed"], ["t2"])
check("broke", r["broke"], ["t3"])
check("needs a person", r["review"], ["t3"])
check("unsure in the old run counts too", report({"x": ["unsure"]}, {"x": ["pass"]})["review"], ["x"])
== wrong
def report(old, new):
    def passed(results):
        return {t for t, v in results.items() if "fail" not in v}
    before, after = passed(old), passed(new)
    return {"old": len(before), "new": len(after), "fixed": sorted(after - before), "broke": sorted(before - after), "review": sorted(t for t, v in new.items() if "unsure" in v)}
== hint
First write a helper that returns the set of task ids that passed in one run.
== hint
With two sets, `after - before` is what got fixed. What's `before - after`?
== hint
`"unsure"` isn't a pass. Test `all(x == "pass" for x in v)`, and collect unsure ids from both versions.
== why
Both versions score 2 of 4, so the totals say nothing changed. The report shows that one task was fixed and another stopped passing, and that someone should look at it before this ships.
@end

@ask
? Can the judge be the same model as the one being graded?
It can, and it may share the same blind spots. A different model is a sensible default where you have one. Either way the labelled sample decides whether to trust it.
? Should the judge see the model answer I wrote?
It can help, as a description of what must be true. Tell the judge that other wordings are fine, or it drifts towards scoring likeness again.
? How big should the labelled sample be?
Start with a few dozen, and make sure it holds plenty of bad replies, because those are what the judge has to find.
@end

@card In what order do you choose a grader? :: Code if a program can decide, then a model judge, with people checking a sample.
@card Why report a judge's precision and recall, not only agreement? :: On a set that's nearly all passes, a judge that passes everything agrees almost always and catches nothing.
@card How do you test a judge for position bias? :: Ask again with the two answers swapped, and accept only a preference that stays with the same answer.
