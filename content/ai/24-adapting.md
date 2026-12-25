---
title: Prompt, retrieve or fine-tune
goal: Diagnose a failure and choose the cheapest fix that works.
min: 26
needs: ai/retrieval, ai/evals
---
A cycling club has a chatbot for its members, and someone on the committee has a plan for its mistakes: "Let's train it on our data."

@quiz The bot gave last year's membership fee. Would training the model on the club's documents be a good fix?
- Yes, then it knows the fees | It might pick up a number, mixed with last year's. Next January the fee changes and the trained model doesn't.
+ No: it needs to be given the current fee when it answers | A fact that changes belongs in a document or database that the bot reads at the time. Updating a file takes a minute.
- No, because models can't be trained further | They can. It's the wrong tool for this problem.
@end

"The bot is wrong" covers several different faults. Each has its own fix, and the fixes differ enormously in price. So the first step is to read the failing cases and name the fault, as you did when you built your evals.

@rule Name the fault, then pick the fix
| The fault | First fix to try |
|---|---|
| it lacks a fact, or the fact changes | give it the fact: retrieval or a tool |
| it wasn't told what you wanted | a clearer instruction, with examples |
| the reply has the wrong shape | a schema |
| the job needs exact calculation or a fixed rule | code |
| a behaviour that prompts can't get reliably, or you need a smaller and cheaper model for a narrow job | fine-tuning |

Try them from the cheapest. A prompt change takes minutes and is undone in seconds. Fine-tuning takes data, money and weeks, and it's harder to undo.
@end

@walk text Four complaints from the cycling club
== step
| row complaint: "It gave last year's fee."
| row fault: missing or stale fact
| row fix: look the fee up in the club's table
The model can't know what the committee decided in November. A tool that reads the table is always current.
== step
| row complaint: "It writes essays when I ask what time the ride starts."
| row fault: not told what you want
| row fix: say how long answers should be, and why
Nothing in the prompt mentioned members reading on their phones at a traffic light. Say so.
== step
| row complaint: "It split the minibus cost wrongly between 7 riders."
| row fault: exact calculation
| row fix: a function that does the division
| ask: Would a thousand training examples of cost splitting be a good fix? :: no, code is exact every time | yes, then it learns division | only with a larger model
More examples would make right answers more likely. Code makes them certain, and handles the leftover pennies the way the treasurer wants.
== step
| row complaint: "It never sounds like our newsletter, even with five examples."
| row fault: a style that prompts haven't achieved
| row fix: now consider fine-tuning
First check that the examples were varied and the instruction said what the style is. If it still fails on your evals, this is the kind of fault training can fix.
@end

@sort Which fix would you try first?
== buckets
Retrieval or a tool
Better prompt or schema
Code
Fine-tuning
== items
1 A helpdesk bot doesn't know about a product released last week | A new fact. Give it the product page.
2 A reply that a program reads sometimes starts with "Sure! Here's the JSON" | A wrong shape. Ask with a schema, so only the JSON can come back.
3 An invoice assistant gets tax totals wrong by a few cents | Exact arithmetic belongs in code. Let the model read the numbers and code add them.
2 A summariser leaves out deadlines, which nobody asked it to keep | It wasn't told. Say that every deadline must appear, and why.
4 A tiny model on a phone must sort messages into your own 40 categories, and long prompts are too slow for it | A narrow job, a small model and many labelled examples: a fair case for training.
1 A clerk asks where order 5521 is | Live data about one order. A lookup tool.
== why
Three of the fixes change what surrounds the model. Only the fourth changes the model itself.
@end

@quiz Answers are correct but often miss your house style, even with varied examples and a clear instruction. Your evals show this in 30% of cases. What now?
- Add retrieval | Retrieval adds knowledge, and knowledge isn't what's missing.
+ Fine-tuning can now make sense | It teaches behaviour, such as tone and format. Keep the 30% as your baseline, so you can tell whether training helped.
- Write the instruction in capitals | Capitals add no information about the style.
@end

## What fine-tuning is

**Fine-tuning** takes a model that's already trained and trains it further on your examples. Each example is usually an input with the output you wanted. Training nudges the model's numbers, called **weights**, so that outputs like yours become more likely.

A common method is **LoRA** (low-rank adaptation). The original weights are frozen, and small extra tables of numbers are added beside some of them. Only the small tables are trained.

@predict py One layer has a table of 4,000 by 4,000 weights. LoRA adds two thin tables, 4,000 by 8 and 8 by 4,000. What does this print?
full = 4000 * 4000
added = 4000 * 8 + 8 * 4000
print(full)
print(added)
print(full // added)
== options
16000000\n64000\n250
16000000\n32000\n500
16000000\n256000\n62
== output
16000000
64000
250
== why
Training 64,000 numbers needs far less memory than training 16 million. It also gives you a small file per task that sits beside one shared model.
@end

**Distillation** is a related idea: you collect the outputs of a large, strong model and train a smaller one to imitate them. It can give you much of the quality on a narrow job at a lower price. Check the provider's terms first, which may forbid training other models on the outputs.

Where can you do this? Hosted services come and go. OpenAI shut down its self-serve fine-tuning on 15 December 2026, although models already tuned there keep answering until their base models are retired. Models whose weights you can download (**open-weight** models) can still be tuned on your own hardware or a rented machine. Read their licences, which differ on commercial use.

## The data decides

Training copies what's in the examples, including the mistakes. You also need two sets that never mix: **training** examples that change the model, and **held-out** eval cases it never sees. And you need a **baseline**, the score of your best prompt, or you can't say whether training gained anything.

@code py Clean and split the examples
`rows` are `(question, answer, member)` tuples. First drop rows with an empty question or answer. Two questions are the same if they match after lowercasing and collapsing spaces. If the same question has **different** answers, drop all its rows. If the answers agree, keep the first row. Then split: rows whose member is in `held_members` go to the second list. Return `(train, held)`, keeping the original order.
== starter
def prepare(rows, held_members):
    train = [r for r in rows if r[2] not in held_members]
    held = [r for r in rows if r[2] in held_members]
    return train, held
== solution
def prepare(rows, held_members):
    def norm(text):
        return " ".join(text.lower().split())
    rows = [r for r in rows if r[0].strip() and r[1].strip()]
    answers = {}
    for q, a, _ in rows:
        answers.setdefault(norm(q), set()).add(a.strip())
    seen = set()
    train, held = [], []
    for row in rows:
        key = norm(row[0])
        if len(answers[key]) > 1 or key in seen:
            continue
        seen.add(key)
        (held if row[2] in held_members else train).append(row)
    return train, held
== tests
a, b, c = ("Ride time?", "9:00", "ana"), ("Helmet rule?", "Always.", "bo"), ("Fee?", "Ask the table.", "cy")
check("split by member", prepare([a, b, c], {"cy"}), ([a, b], [c]))
check("empty rows go", prepare([("", "x", "ana"), ("Hi?", "  ", "bo"), a], set()), ([a], []))
check("a repeat is kept once", prepare([a, ("ride  TIME?", "9:00", "bo")], set()), ([a], []))
check("contradictions are all dropped", prepare([a, ("ride time?", "8:30", "bo"), b], set()), ([b], []))
check("a repeat can't land on both sides", prepare([b, ("helmet rule?", "Always.", "cy")], {"cy"}), ([b], []))
== hint
Go through the rows twice. The first pass collects, for each normalised question, the set of answers.
== hint
In the second pass, skip a key that has more than one answer or has been used already. Do this **before** splitting.
== why
Two answers to one question teach the model that either will do, and someone has to decide which is right. Removing repeats before the split matters too: the same question on both sides would turn the held-out score into a memory test.
@end

Exact matching isn't enough. "What time is the ride on 3 May?" and "What time is the ride on 10 May?" are one question to the model, and if one is in training and the other in the eval set, the score flatters you.

@code py Find the leaks
Return the eval questions that have a near copy in training. Two questions are near copies if they're equal after: lowercasing, replacing every run of digits with `#`, removing everything that isn't a letter, `#` or a space, and collapsing spaces. Keep the eval order.
== starter
import re

def leaks(train, evals):
    return [q for q in evals if q in train]
== solution
import re

def shape(text):
    text = re.sub(r"\d+", "#", text.lower())
    text = re.sub(r"[^a-z# ]", "", text)
    return " ".join(text.split())

def leaks(train, evals):
    seen = {shape(q) for q in train}
    return [q for q in evals if shape(q) in seen]
== tests
train = ["What time is the ride on 3 May?", "Is a helmet required?", "Can I bring a guest"]
check("another date", leaks(train, ["What time is the ride on 10 May?"]), ["What time is the ride on 10 May?"])
check("punctuation and capitals", leaks(train, ["is a helmet REQUIRED", "Can I bring a guest?!"]), ["is a helmet REQUIRED", "Can I bring a guest?!"])
check("a different question stays", leaks(train, ["Where does the ride start?"]), [])
check("order is kept", leaks(train, ["Can I  bring a guest?", "New one", "Is a helmet required"]), ["Can I  bring a guest?", "Is a helmet required"])
== hint
Write a function that turns a question into its bare shape, and use it on both lists.
== hint
Digits first: `re.sub(r"\d+", "#", text)`. Then remove with `[^a-z# ]`.
== why
This catches copies that differ in numbers or punctuation. It misses rewordings, which need a similarity search and a look by a person. Splitting by member or by week, as in the last exercise, prevents many leaks before they happen.
@end

@quiz A tuned model scores 71% on the held-out set. Your best prompt on the same base model scored 74% there. The team spent three weeks on the tuning. What's right?
- Ship the tuned model, since the work is done | The work is spent either way. The question is which version serves members better.
+ Keep the prompt, and study where the tuned one fails | The baseline is what makes this visible. Without it, 71% might have looked fine.
- Add the held-out cases to training and measure again | Then the model has seen the test, and the score means nothing.
@end

A tuned model is also tied to its base. When the base is retired or a much better one appears, you train again and evaluate again.

@why Why facts don't belong in weights
Training changes millions of numbers together, and no single number holds "the fee is 40". You can't open the model and edit the fee, check which version it learned, or delete a member's details with certainty. A document can be read, corrected, dated and removed, and each answer can point to it. So keep facts where you can change them, and use training for how the model behaves.
@end

@open The club's chatbot fails 18 of 100 eval cases: 9 use outdated facts, 6 are far too long, 3 add up costs wrongly. A member proposes fine-tuning. Write a short recommendation for the committee.
== model
"I recommend we don't fine-tune now. The 18 failures are three different faults, and each has a cheaper fix. For the 9 outdated facts, the bot will read fees and dates from our own table. For the 6 long answers, we tell it how long to be and show two examples. For the 3 wrong sums, a small function does the arithmetic. That's a few days of work, each part can be undone, and we rerun the same 100 cases after each. If a fault is left that prompts can't fix, such as tone, we'd need a few hundred good examples, a held-out set and someone to retrain it when the base model changes. We'd decide then."
== rubric
- Matches each group of failures to a fix
- Says why training doesn't fix outdated facts
- Proposes measuring on the same cases after each change
- States what fine-tuning would cost beyond money, such as data and retraining
- Says what would change the decision
@end

@ask
? How many examples does fine-tuning need?
It depends on the job and the model, so don't trust a fixed number. Start with a few hundred good ones, measure, and add more where it fails.
? Can fine-tuning replace a long prompt?
Often part of it: a format or tone the model has learned needs less explaining, which saves input tokens. Facts and current rules still go in the request.
? Is retrieval ever the wrong choice for facts?
When the whole set is small and stable, put it all in the prompt and cache it. That's simpler than searching.
@end

@card A bot gives outdated facts. Fine-tune? :: No. Give it the current facts through retrieval or a tool.
@card What must you have before judging a fine-tuned model? :: A baseline from your best prompt, and held-out cases it never saw.
@card What does LoRA train? :: Small added tables of weights, while the original weights stay frozen.
