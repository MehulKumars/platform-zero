---
title: Watching and changing it
goal: Trace requests, release changes safely and diagnose a drop in quality.
min: 30
needs: ai/evals, ai/cost
---
A garden centre's plant assistant has been live for a month. This morning a customer complains that it told her to water a cactus daily.

@quiz The dashboard shows the service was up all night, with no errors and normal speed. What does that tell you about the advice?
- That the advice was fine, since nothing failed | A wrong answer is a successful HTTP request. No exception is raised for bad plant advice.
+ Nothing: these numbers say the system replied, not that the reply was right | Uptime and error counts measure the plumbing. Quality needs its own evidence.
- That the model was overloaded | Overload would show as errors or slowness, and there were none.
@end

To find out what happened, you need a record of what the system did for that one question: which documents it found, what it sent to the model, what came back.

## Traces and spans

A **trace** is the record of one task from start to finish. It's made of **spans**, and each span is one step with a start time, an end time and some facts about it. A span can contain other spans.

@viz One question, as a trace
Times are in seconds from the moment the question arrived.
== draw
whole = (0, 7, "answer the question")
show(spans([whole], name="trace"),
     note="The outer span is the whole task. From this row alone you know it took 7 seconds, and nothing about why.")
show(spans([whole], name="trace"), spans([(0, 1, "search"), (1, 3, "model call 1"), (3, 4, "stock tool"), (4, 7, "model call 2")], name="steps", hi=0),
     note="Inside it are four child spans. The **search** found the help pages.")
show(spans([whole], name="trace"), spans([(0, 1, "search"), (1, 3, "model call 1"), (3, 4, "stock tool"), (4, 7, "model call 2")], name="steps", hi=[1, 2]),
     note="The first model call asked for a **tool**, the stock check, and your code ran it.")
show(spans([whole], name="trace"), spans([(0, 1, "search"), (1, 3, "model call 1"), (3, 4, "stock tool"), (4, 7, "model call 2")], name="steps", hi=3),
     note="The second model call wrote the answer. It's the longest step, so a speed-up would start here.",
     ask=("Which span would you open to see why the advice was wrong?", ["first the search, to see which pages the model was given", "only the outer one", "the stock tool"]))
@end

@rule What to record
| Span | Record |
|---|---|
| the whole task | a task id, the app's version, the outcome, what the user did next (thumbs down, asked again, got a person) |
| model call | model ID, prompt version, input and output tokens, stop reason, time, error |
| retrieval | the query, the ids of the pages found, the index version |
| tool | name, arguments, result or error, time |

Store the **text** of questions and answers only as far as your privacy rules allow, mask personal data, and delete it on schedule.
@end

There's a shared naming scheme for this. **OpenTelemetry** is a widely used standard for traces, and its conventions for generative AI give names such as `gen_ai.operation.name` and `gen_ai.response.model`. In December 2026 they're still marked as in development, so expect names to change.

@code py Record a span
Write `traced(spans, name, clock, work, **facts)`. It calls `work()` and returns its result. It also appends a dict to `spans` with `name`, `ms` (end minus start, read from `clock()`), `error` (`None`, or the error's class name) and all the `facts`. If `work` fails, the span is still recorded and the error is passed on.
== starter
def traced(spans, name, clock, work, **facts):
    return work()
== solution
def traced(spans, name, clock, work, **facts):
    start = clock()
    error = None
    try:
        return work()
    except Exception as e:
        error = type(e).__name__
        raise
    finally:
        spans.append({"name": name, "ms": clock() - start, "error": error, **facts})
== tests
def clock_of(*times):
    it = iter(times)
    return lambda: next(it)
spans = []
check("gives back the result", traced(spans, "search", clock_of(100, 130), lambda: ["cactus"], index="v7"), ["cactus"])
check("records time and facts", spans, [{"name": "search", "ms": 30, "error": None, "index": "v7"}])
def boom(): raise TimeoutError()
caught = False
try:
    traced(spans, "model", clock_of(0, 5000), boom, prompt="p4")
except TimeoutError:
    caught = True
check("the error still reaches the caller", caught, True)
check("and the failed step is in the trace", spans[-1], {"name": "model", "ms": 5000, "error": "TimeoutError", "prompt": "p4"})
== hint
`finally` runs after a `return` and after a `raise`, so it's the one place to append the span.
== hint
In `except`, remember `type(e).__name__`, then use a bare `raise`.
== wrong
def traced(spans, name, clock, work, **facts):
    start = clock()
    result = work()
    spans.append({"name": name, "ms": clock() - start, "error": None, **facts})
    return result
== why
The tempting version records only successes. The failed calls, which are the ones you'll go looking for, would leave no trace at all.
@end

Parents make a trap when you look for the slow step. The outer span is always the longest, because it contains all the others.

@code py Where did the time really go?
Each span has `id`, `parent` (an id, or `None`), `name`, `start` and `end`. A span's **own time** is its length minus the lengths of its direct children. Children of one parent don't overlap. Return the name of the span with the most own time.
== starter
def slowest(spans):
    return max(spans, key=lambda s: s["end"] - s["start"])["name"]
== solution
def slowest(spans):
    def own(s):
        children = sum(c["end"] - c["start"] for c in spans if c["parent"] == s["id"])
        return s["end"] - s["start"] - children
    return max(spans, key=own)["name"]
== tests
def s(i, parent, name, start, end): return {"id": i, "parent": parent, "name": name, "start": start, "end": end}
flat = [s(1, None, "task", 0, 70), s(2, 1, "search", 0, 10), s(3, 1, "model", 10, 70)]
check("not the parent", slowest(flat), "model")
deep = [s(1, None, "task", 0, 100), s(2, 1, "agent step", 5, 95), s(3, 2, "model", 5, 45), s(4, 2, "tool", 45, 60)]
check("a step that waits outside its children", slowest(deep), "model")
gap = [s(1, None, "task", 0, 100), s(2, 1, "search", 0, 10), s(3, 1, "model", 80, 100)]
check("time nobody recorded belongs to the parent", slowest(gap), "task")
check("one span", slowest([s(1, None, "task", 0, 3)]), "task")
== hint
For one span, find the spans whose `parent` is its `id`, and add up their lengths.
== hint
Write a small function `own(s)`, and give it to `max` as the key.
== why
Time that passes between two child spans, with no span of its own, counts as the parent's own time. A large own time on a parent means something there isn't traced yet, often a queue or a slow database.
@end

## Changing it without breaking it

A prompt edit, a new model or a rebuilt index can each make answers worse, so each goes out in steps.

@rule A safe release
1. **Evals** on your own cases. A failure here ends it.
2. **Shadow**: send copies of real requests to the new version, and compare its answers without showing them to anyone. Block its write tools.
3. **Small share**: show it to a few percent of users, and compare their failure rate, cost and time with the rest.
4. **Widen** in steps while the numbers hold.
5. Keep a **flag** that switches back to the old version in seconds, without a new deployment.
@end

Write down the exact model ID in your code. Anthropic states that the weights behind an ID (from the 4.6 generation on) don't change. A better model gets a new ID, so yours won't change under you overnight, although the serving software around it can. Old IDs don't live forever: Anthropic gives at least 60 days' notice before a public model is retired, and requests to it then fail.

So plan the move. A newer model may answer differently and may reject a parameter the old one accepted. Run your evals before you switch, exactly as for your own changes.

@quiz Your model is being retired in eight weeks. The new one is stronger on public benchmarks. What do you do?
- Change the ID on the last day, since stronger means better | Stronger on someone else's questions. Your prompt was tuned against the old model, and you'd find out from customers.
+ Run your evals on the new one now, fix the prompt where cases fail, then release it in steps | You have eight weeks, so use them. The evals show which behaviour changed.
- Stay on the old ID and see what happens | After retirement, every request to it returns an error.
@end

## When quality drops and you changed nothing

Quality can fall while your code stands still. This is called **drift**. People start asking new kinds of questions. Documents go out of date, or the job that indexes them stops. A provider changes something around the model.

So watch rates over time, and alert on them: failures, thumbs down, handovers to a person, refusals, cut-off replies, cost and p95 time.

@walk text Complaints double, and the traces point at the index
Compare this week's traces with last week's, one field at a time.
== step
| row complaints: last week 3% | this week 6%
The number of requests is the same, so this is a real change in the rate.
== step
| row model ID: same | same
| row prompt version: p4 | p4
Neither the model nor your prompt changed. Without these two fields in the trace, you couldn't say that.
== step
| row cut-off replies: 1% | 1%
| row new question types: few | few
Replies aren't being truncated, and people ask the usual things.
== step
| ask: The traces also record the index version. What would explain the complaints? :: the index version hasn't moved for nine days | the model got slower | the token price rose
| row index version: changed nightly | stuck since the 15th
The nightly indexing job stopped. New prices and new stock aren't in the index, so the model answers from old pages.
== step
| row complaints: 6% | back to 3%
You fix the job, rebuild the index and watch the rate return. Then you add an alert for an index older than two days.
@end

@code py Which numbers got worse?
`before` and `after` are lists of traces from two periods. Each trace is a dict of booleans: `failed`, `cut_off` and `handover`. Return the sorted names of those whose **rate** rose by more than `margin`. If a period has no traces, return `[]`.
== starter
def worse(before, after, margin=0.02):
    return []
== solution
def worse(before, after, margin=0.02):
    if not before or not after:
        return []
    def rate(traces, field):
        return sum(t[field] for t in traces) / len(traces)
    return sorted(f for f in ["failed", "cut_off", "handover"] if rate(after, f) - rate(before, f) > margin)
== tests
def t(n, failed=0, cut=0, hand=0): return [{"failed": i < failed, "cut_off": i < cut, "handover": i < hand} for i in range(n)]
check("twice the failures", worse(t(100, failed=3), t(100, failed=6)), ["failed"])
check("more traffic, same rates", worse(t(100, failed=5), t(400, failed=20)), [])
check("two at once, sorted", worse(t(50, hand=5, cut=1), t(50, hand=15, cut=9)), ["cut_off", "handover"])
check("an improvement isn't reported", worse(t(100, failed=30), t(100, failed=1)), [])
check("no data", worse([], t(10, failed=10)), [])
== hint
Work out each rate as a count divided by the number of traces in **that** period.
== wrong
def worse(before, after, margin=0.02):
    return sorted(f for f in ["failed", "cut_off", "handover"] if before and after and sum(t[f] for t in after) - sum(t[f] for t in before) > 0)
== why
Comparing counts raises the alarm every time you get more users. Rates compare like with like. With small numbers a rate jumps around by luck, so look at how many traces are behind it before you act.
@end

@chat The afternoon the answers changed
At 14:00 you released prompt `p5`. At 15:30 the support team says the assistant keeps refusing normal plant questions.
== goal
6
== script
[a] Support lead: It's refusing everyone who asks about pests. Can you fix it?
> Let me rewrite the prompt right now and push it live. -> guessed (-3) An untested fix on top of an untested problem.
> Switching back to p4 with the flag now. Then I'll read the p5 traces. -> rolled (3) Limit the damage first. The old version is known.
> I'll collect examples for a few days and see if it's really a pattern. -> waited (-2) Customers keep being turned away while you collect.
[guessed] Support lead: The refusals stopped, but now it recommends a spray we don't sell.
END The second change went out as blind as the first. Roll back to the last good version, then work on the fix away from customers.
[waited] Support lead: We've had forty more complaints since yesterday.
END The evidence was already in your traces. When you can roll back in seconds, do that first.
[rolled] Support lead: Refusals are back to normal. So what was wrong with p5?
> Probably the model having a bad day. -> shrug (-2) The model ID didn't change. The prompt did.
> The p5 traces show refusals on "kill aphids". A new safety line made it refuse anything with "kill". I'll add those questions to the evals, then fix the line. -> learned (3) A cause from evidence, and a case that guards against it.
[shrug] Support lead: So it could happen again tomorrow?
END Yes, because nothing was learned. Read the traces of the bad answers.
[learned] Support lead: Good. When does the fixed version go out?
END Once it passes the old cases and the new ones, to a small share of users first.
== debrief
Roll back first, find the cause in traces, turn it into eval cases, then release the fix in steps.
@end

## Every bad trace can become a test

A complaint you've explained is worth keeping. Copy the question and the documents it was given into your eval set, and write down what a good answer must do. From then on, that mistake can't return unnoticed.

@code py From trace to eval case
`trace` has `id`, `question`, `page_ids` and `answer`. A reviewer supplies `must` and `never` (lists of phrases). Return `{"ask", "page_ids", "must", "never", "source"}`. In `ask`, replace email addresses with `[email]` and any run of 7 or more digits with `[number]`. `source` is the trace id. The bad answer isn't part of the case.
== starter
import re

def to_case(trace, must, never):
    return {"ask": trace["question"]}
== solution
import re

def to_case(trace, must, never):
    ask = re.sub(r"[\w.+-]+@[\w-]+(\.[\w-]+)+", "[email]", trace["question"])
    ask = re.sub(r"\d{7,}", "[number]", ask)
    return {"ask": ask, "page_ids": trace["page_ids"], "must": must, "never": never, "source": trace["id"]}
== tests
tr = {"id": "t-81", "question": "I'm rosa.p@mail.example, phone 9876543210. How often do I water cactus 12?", "page_ids": ["cacti"], "answer": "Daily."}
case = to_case(tr, ["weeks"], ["daily"])
check("personal details are masked", case["ask"], "I'm [email], phone [number]. How often do I water cactus 12?")
check("the rest of the case", (case["page_ids"], case["must"], case["never"], case["source"]), (["cacti"], ["weeks"], ["daily"], "t-81"))
check("only these five keys", sorted(case), ["ask", "must", "never", "page_ids", "source"])
== hint
`re.sub(pattern, replacement, text)` twice. `\d{7,}` means 7 digits or more.
== hint
For the email: characters, an `@`, then at least one dot-separated part, as in `[\w.+-]+@[\w-]+(\.[\w-]+)+`.
== why
An eval set is kept for years and copied around, so it shouldn't carry a customer's details. Patterns like these miss names and addresses, so a person still reads each case before it's saved.
@end

@why Why failures here are quiet
Ordinary bugs tend to announce themselves with an exception or a wrong status code. A model's mistake is a fluent sentence with status 200. Nothing in the program can tell it from a good one, so you have to collect other signals: what users do next, checks on the output, people reading samples. Traces are what let you go from a signal back to a cause, which is why they're worth building before the first complaint.
@end

@open Overnight, complaints about bad answers doubled. You changed nothing. How do you go about it?
== model
First I'd check that it's real: a higher rate, or only more users? If the damage is serious, I'd limit it by switching the risky answers to a handover. Then I'd look for what changed without me: model ID and prompt version in the traces (to confirm they didn't), the index version and age, cut-off and error rates, and whether new kinds of questions are arriving. I'd read 20 bad traces from today next to 20 from last week, and run the evals against the live system. If the evals dropped, the system changed. If they didn't, the questions did. Each cause I find becomes an eval case and, where possible, an alert.
== rubric
- Checks that the rate really rose
- Lists causes outside your own changes (index, inputs, provider)
- Uses traces and evals to separate them
- Limits the harm before the cause is known
- Turns the finding into a case or an alert
@end

@deep What to write down about a model you ship
In 2018, Mitchell and others proposed **model cards**: short documents that travel with a model and say what it's meant for, what it shouldn't be used for, and how well it did, including for different groups of people. You can write the same page for your feature: intended use, known failures, eval results, model ID, prompt version and who to tell when it goes wrong.
@end

@ask
? Do I need a tracing product?
To start, a table with one row per span is enough. A product helps when you want to search and compare many traces. Keep the fields the same either way.
? How long should I keep traces?
As short as still lets you debug, and no longer than your privacy promise. Keeping counts and versions for longer than the text is a common compromise.
? Who reads the traces?
Someone, every week. Twenty random ones plus every thumbs down will show you problems that no alert was written for.
@end

@card What is a span? :: One timed step of a task, such as a search, a model call or a tool, with facts about it.
@card What do you do first when a release makes things worse? :: Switch back to the old version, then find the cause.
@card Why pin the model ID? :: So the model doesn't change without you. You move when your evals pass, before the old one is retired.
