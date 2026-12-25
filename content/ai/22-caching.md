---
title: Not paying twice
goal: Arrange prompts for caching, and cache whole answers safely.
min: 27
needs: ai/cost
---
A museum's audio-guide app sends the model the same 20,000 tokens of exhibit notes with every question. The visitors ask different things. The provider reads the same notes thousands of times a day, and the museum pays for each reading.

@quiz Request A is: the notes, then "Who painted the harbour scene?". Request B comes ten seconds later: the notes, then "Is there a lift?". What could the provider reuse for B?
- The answer to A | The questions are different, so A's answer is no use to B.
+ The work of reading the notes | The notes are the same, and they come before anything that differs. Reusing that work is **prompt caching**.
- Nothing, because the two requests are different | They differ only at the end. Everything before that is identical.
@end

While a model reads your input, it builds up internal numbers for each token. The numbers for a token depend on that token and on the ones **before** it, never on the ones after. So the provider can save them for the start of a request and reuse them for any later request with exactly the same start. That start is called the **prefix**.

A cache of this kind saves work on the input only. The model still writes a new answer each time.

@rule Prompt caching in Claude's API, December 2026
1. A request is read in this order: **tools**, then **system** text, then **messages**.
2. You mark a block with `cache_control`, a **breakpoint**. The provider saves everything from the start up to and including that block. (A single `cache_control` at the top of the request places the mark on the last block for you, which suits a growing conversation.)
3. A later request reads from the cache only where its beginning is **identical** to something saved earlier. One changed character ends the match at that block.
4. A prefix shorter than the model's minimum isn't saved, and you get no error. The minimum runs from 512 to 4,096 tokens, depending on the model.
5. A saved prefix lasts 5 minutes, and each use starts the 5 minutes again. You can pay for 1 hour instead.
6. Writing to the cache costs 1.25 times the input price (2 times for 1 hour). Reading from it costs a tenth of the input price, and on some models less.
@end

The prices and minimums change from model to model and year to year. Rules 1 and 3 follow from how models read, so expect them to stay.

## Stable first, changing last

Because only the start can be reused, the order of your prompt decides what you save. Put what never changes first, and what changes every time last:

```text
tools            the same for everyone
system rules     the same for everyone
exhibit notes    the same all day       <- breakpoint
visitor's name   differs per visitor
question         differs every time
```

@code py How much do two requests share?
A request is a list of `(text, tokens)` blocks. Return how many tokens are in the identical blocks at the **start** of both, which is the most that could be reused. A block counts only if every block before it matched too.
== starter
def shared_prefix(first, second):
    total = 0
    for block in second:
        if block in first:
            total += block[1]
    return total
== solution
def shared_prefix(first, second):
    total = 0
    for a, b in zip(first, second):
        if a != b:
            break
        total += a[1]
    return total
== tests
rules, notes = ("rules", 300), ("notes", 20000)
check("same start, different question", shared_prefix([rules, notes, ("lift?", 5)], [rules, notes, ("cafe?", 6)]), 20300)
check("a name in front of the notes", shared_prefix([rules, ("Visitor: Ines", 8), notes], [rules, ("Visitor: Tom", 8), notes]), 300)
check("the very first block differs", shared_prefix([("09:15", 4), rules, notes], [("09:16", 4), rules, notes]), 0)
check("the same request twice", shared_prefix([rules, notes], [rules, notes]), 20300)
check("tools in another order", shared_prefix([("map", 90), ("tickets", 80), notes], [("tickets", 80), ("map", 90), notes]), 0)
== hint
The starter counts matching blocks wherever they are. The cache doesn't.
== hint
Walk both lists together with `zip`, and stop at the first difference.
== wrong
def shared_prefix(first, second):
    return sum(b[1] for a, b in zip(first, second) if a == b)
== why
The notes are identical in the second test, and they still can't be reused, because something in front of them changed. In the last test only the **order** of the tools changed. If your code builds the tool list from a set or a changing database query, sort it.

Your function counts what's identical. The API reads it back only up to a point where something was saved. With one breakpoint after the notes, the second test would read nothing, although 300 tokens match, and a second breakpoint after the rules would save them.
@end

@spot py Every request misses the cache, though the handbook never changes. Which line is to blame?
== code
def build(question, handbook, now):
    system = [
        {"type": "text", "text": f"Today is {now:%d %B %Y, %H:%M:%S}."},  #!!
        {"type": "text", "text": "You are the museum's guide."},  ~~ identical every time, so it could be cached
        {"type": "text", "text": handbook, "cache_control": {"type": "ephemeral"}},  ~~ a breakpoint on the last stable block is where it belongs
    ]
    messages = [{"role": "user", "content": question}]  ~~ the question comes after the breakpoint, so it can change freely
    return system, messages
== why
The time changes every second and it's the first thing in the system text, so no two requests share a prefix. Each one pays the higher write price and nothing ever reads it back. If the model needs the time, put it in the last message, after the breakpoint.
@end

## When it pays

Writing costs more than a normal read of the same tokens. Is that worth it?

@walk text The 20,000 tokens of notes, counted in price units
One unit is what those tokens cost as ordinary input. Writing is 1.25 units and reading is 0.1.
== step
| requests = 1
| without cache = 1.00
| with cache = 1.25
After one request the cache has cost you extra. Nobody has read it yet.
== step
| ask: A second request arrives within 5 minutes. What's the total with the cache? :: 1.35 | 2.50 | 1.45
| requests = 2
| without cache = 2.00
| with cache = 1.35
It reads the saved prefix for 0.1. One reuse has already paid back the write.
== step
| requests = 10
| without cache = 10.00
| with cache = 2.15
Nine reads cost 0.9 together.
== step
| requests = 2
| with cache gone
| with cache, 1 hour = 2.10
| without cache = 2.00
The 1-hour write costs 2, so a single reuse isn't enough: 2 + 0.1 is more than 2. It pays from the second reuse, when 2.20 beats 3.00.
@end

The clock matters as much as the count. A saved prefix that nobody uses within its lifetime is gone.

@predict py This models the 5-minute lifetime. Times are in minutes. What does it print?
expires = None
for t in [0, 4, 8, 14]:
    if expires is not None and t < expires:
        print(t, "read")
    else:
        print(t, "write")
    expires = t + 5
== options
0 write\n4 read\n8 read\n14 write
0 write\n4 read\n8 write\n14 write
0 write\n4 read\n8 read\n14 read
== output
0 write
4 read
8 read
14 write
== why
Minute 8 is more than 5 minutes after the first write, and it still reads, because the use at minute 4 started the lifetime again. Then six quiet minutes pass, and the request at minute 14 has to write it again.
@end

One more timing trap: a saved prefix can be read only after the first request's response has started. If you fire 50 requests at the same moment into an empty cache, they can all miss. Send one, wait for it to begin, then send the rest.

## Check that it works

A cache that never hits fails silently: the answers are right and only the bill is wrong. Each reply's `usage` tells you what happened:

- `cache_creation_input_tokens`: written to the cache now.
- `cache_read_input_tokens`: read from the cache.
- `input_tokens`: only what came **after** the last breakpoint.

So the whole input is the sum of all three. If both cache numbers are 0 on request after request, look for a prefix that changes or one below the minimum.

@code py What did the input cost?
Add up the input cost of several replies. `price` is per million ordinary input tokens. A write costs `price × write`, a read `price × read`.
== starter
def input_cost(usages, price, write=1.25, read=0.1):
    total = 0
    for u in usages:
        total += u["input_tokens"] * price
    return total / 1_000_000
== solution
def input_cost(usages, price, write=1.25, read=0.1):
    total = 0
    for u in usages:
        units = u["input_tokens"] + u["cache_creation_input_tokens"] * write + u["cache_read_input_tokens"] * read
        total += units * price
    return total / 1_000_000
== tests
def u(fresh, made, got): return {"input_tokens": fresh, "cache_creation_input_tokens": made, "cache_read_input_tokens": got}
check("no caching at all", input_cost([u(1000, 0, 0)], 2), 0.002)
check("one write, then one read", round(input_cost([u(50, 20000, 0), u(60, 0, 20000)], 2), 5), 0.05422)
check("writing and never reading costs more than not caching", input_cost([u(0, 1000, 0)] * 2, 2) > input_cost([u(1000, 0, 0)] * 2, 2), True)
check("the 1-hour write price", input_cost([u(0, 1_000_000, 0)], 2, write=2), 4.0)
== hint
Each reply has three kinds of input, each with its own multiplier.
== why
`input_tokens` alone would tell you the second request had 60 tokens of input. It had 20,060, and you paid for all of them, most at a tenth of the price.
@end

## Caching whole answers

You can also save the **answer** and return it without calling the model at all. That's a **response cache**, and you build it yourself. It's much riskier than prompt caching, because a wrong hit shows someone a wrong answer.

The rule is that the cache **key** must include everything that can change the answer: the question, the model, the version of the prompt, the version of the documents, and what this user is allowed to see.

@code py Build the key
`request` has `question`, `model`, `prompt_version`, `docs_version` and `groups` (a list of the user's permission groups). Return a key string. Requests that must share an answer get the same key: the order of `groups` and extra spaces in the question don't matter. Any other difference gives another key.
== starter
def cache_key(request):
    return request["question"]
== solution
import json

def cache_key(request):
    return json.dumps([
        " ".join(request["question"].split()),
        request["model"],
        request["prompt_version"],
        request["docs_version"],
        sorted(request["groups"]),
    ])
== tests
base = {"question": "What is my discount?", "model": "m1", "prompt_version": 4, "docs_version": "2026-12-01", "groups": ["staff", "cafe"]}
k = lambda **change: cache_key({**base, **change})
check("same request, same key", k(), k())
check("group order doesn't matter", k(groups=["cafe", "staff"]), k())
check("extra spaces don't matter", k(question="  What is  my discount? "), k())
check("another permission, another key", k(groups=["visitor"]) != k(), True)
check("new documents, another key", k(docs_version="2026-12-24") != k(), True)
check("new prompt or model, another key", len({k(), k(prompt_version=5), k(model="m2")}), 3)
check("groups can't be confused when joined", k(groups=["ab", "c"]) != k(groups=["a", "bc"]), True)
== hint
Put all five parts into one list and turn it into text with `json.dumps`, which keeps the parts separate.
== hint
`" ".join(text.split())` removes extra spaces. `sorted` gives the groups a fixed order.
== why
Leave out `groups`, and the first staff member who asks about discounts fills the cache with the staff answer, which the next visitor receives. Joining the parts with nothing between them is a quieter bug: two different lists can produce the same text.
@end

A **semantic cache** goes further and returns a saved answer when a new question is *close* to an old one, judged by embeddings.

@quiz A semantic cache holds the answer to "Can I bring my dog into the museum?". Someone asks "Can I bring my guide dog into the museum?". What's the risk?
+ The two sentences are close, so the saved "no dogs" answer may be returned | Embeddings put these near each other, and the one extra word reverses the answer. A similarity score says the questions look alike, not that they have the same answer.
- None, because the sentences aren't identical | An exact cache would miss. A semantic cache is built to match sentences that differ.
- The model will notice the difference and correct the answer | On a cache hit the model is never called.
@end

@why Why only the start can be reused
The model processes tokens from left to right, and the internal numbers for each token are calculated from it and everything before it. Change one early token and every later number would come out differently, even for text that looks the same. So there's no way to reuse the notes when something in front of them has changed. A provider could only offer "matching pieces anywhere" by redoing the work, which is what you wanted to avoid.
@end

@open Name two things this museum app should **not** serve from a response cache, and say what you'd do for each.
== model
First, anything that depends on the person: "When is my tour?" reads their booking, so I'd call the model each time, or at least put the visitor's id in the key with a short lifetime. Second, anything that changes during the day, such as "Is the lift working?". A saved answer would send a wheelchair user to a broken lift, so that question goes to the live status, with no caching. Prompt caching of the fixed notes is still fine for both, because the answer is written fresh.
== rubric
- Picks something personal or permission-dependent
- Picks something that changes over time, or where a wrong answer does harm
- Says what happens instead, such as a fresh call, a key that includes the user, or a short lifetime
- Keeps prompt caching apart from response caching
@end

@ask
? Can another company's requests read my cached prompt?
No. In Claude's API, caches are never shared between organizations. Caching also doesn't change what the model answers.
? How do I cache a long conversation?
Move the breakpoint to the end of the history as it grows, which the top-level `cache_control` does for you. Then each turn reads the earlier turns and writes only the new part. Editing or trimming an old message breaks the match from that point.
? Should I keep the cache warm with dummy requests?
Only if the sums say so. Each refresh costs a read. Compare that with the price of writing again, or use the 1-hour lifetime.
@end

@card What can a prompt cache reuse? :: Only an identical prefix: everything from the start up to the first difference.
@card How should a prompt be ordered for caching? :: Stable things first (tools, system, documents), changing things last.
@card What goes into the key of a response cache? :: Everything that can change the answer, including the user's permissions and the versions of model, prompt and documents.
