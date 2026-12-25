---
title: Prompts and structured output
goal: Write prompts like a specification, and never trust the shape of an answer.
min: 14
needs: py/errors
---
A good prompt isn't a magic formula. It's what a capable new colleague would need, who knows nothing about your company: the task, the background, what "good" looks like, and an example.

@quiz Which prompt gives the most useful result?
- "Summarise this." | How long? For whom? What for?
- "You are a world-class genius. Summarise this PERFECTLY!!!" | Praise and capitals carry no information.
+ "Summarise this support ticket for the engineer who'll fix it: the problem in one sentence, the steps to reproduce it, and what's still unclear. If something is missing, say so." | Right. Reader, purpose, parts, and what to do when information is missing.

@end

What reliably helps:

1. **Say what the result is for.** The model then makes many small decisions correctly.
2. **Show examples**, including a hard one. Two or three are often enough.
3. **Separate instructions from data**, with tags such as `<ticket>…</ticket>`.
4. **Allow "I don't know".** Otherwise, it fills the gap.
5. **Say what to do**, rather than what not to do.

If a program reads the answer, you need a fixed shape. Most providers can enforce a JSON schema. That guarantees the **shape**, but not that the content is right.

@code py Validate, and ask again
`ask(messages)` returns the model's text. It should be JSON with `category` (one of `ALLOWED`) and `urgent` (true or false). If it isn't, add the answer and a message naming the problem, and try again, at most `tries` times in total. Then raise `BadAnswer`.
== starter
import json

ALLOWED = {"billing", "bug", "other"}

class BadAnswer(Exception):
    pass

def classify(ask, ticket, tries=3):
    messages = [{"role": "user", "content": f"Classify this ticket as JSON.\n<ticket>{ticket}</ticket>"}]
    return json.loads(ask(messages))
== solution
import json

ALLOWED = {"billing", "bug", "other"}

class BadAnswer(Exception):
    pass

def problem(text):
    try:
        data = json.loads(text)
    except json.JSONDecodeError as e:
        return None, f"That isn't valid JSON: {e}"
    if not isinstance(data, dict):
        return None, "The answer must be a JSON object."
    if data.get("category") not in ALLOWED:
        return None, f"category must be one of {sorted(ALLOWED)}, got {data.get('category')!r}"
    if not isinstance(data.get("urgent"), bool):
        return None, "urgent must be true or false"
    return data, None

def classify(ask, ticket, tries=3):
    messages = [{"role": "user", "content": f"Classify this ticket as JSON.\n<ticket>{ticket}</ticket>"}]
    for _ in range(tries):
        text = ask(messages)
        data, error = problem(text)
        if data is not None:
            return data
        messages += [
            {"role": "assistant", "content": text},
            {"role": "user", "content": f"{error}. Answer with corrected JSON only."},
        ]
    raise BadAnswer(error)
== tests
def script(*answers):
    seen = []; it = iter(answers)
    def ask(messages): seen.append(list(messages)); return next(it)
    return ask, seen
good = '{"category": "bug", "urgent": true}'
ask, seen = script(good)
check("right first time", classify(ask, "x"), {"category": "bug", "urgent": True})
ask, seen = script("Sure! Here you go", good)
check("recovers", classify(ask, "x")["category"], "bug")
check("shows the model its own answer", seen[1][1]["content"], "Sure! Here you go")
ask, seen = script('{"category": "angry", "urgent": true}', good); classify(ask, "x")
check("says what was wrong", "category" in seen[1][-1]["content"], True)
ask, seen = script('{"category": "bug", "urgent": "yes"}', good); classify(ask, "x")
check("checks types too", len(seen), 2)
ask, seen = script('["bug"]', good)
check("a list isn't an object", classify(ask, "x")["category"], "bug")
ask, seen = script("no", "no", "no", good)
check("gives up", raises(BadAnswer, classify, ask, "x"), True)
check("after exactly three tries", len(seen), 3)
== hint
Write a function that returns either the valid data or a sentence saying what's wrong.
== hint
Add two messages: what the model said, and what was wrong with it.
== why
"Try again" helps little. "category must be one of …, got 'angry'" nearly always does. The same goes for people.
@end

@quiz Your prompt has grown to 40 rules, and the model ignores some of them. What now?
- Write the ignored ones in capitals | Then others get ignored.
+ Split the task, replace rules with examples, and measure which rules make any difference | Right. Often half of them can go.
- Add rule 41: "Follow all the rules" | It would be nice if that worked.

@end

@ask
? What belongs in the system prompt?
What's true for every request: role, tone, limits, format. What belongs to one request goes in the user message.
? Should I ask it to think step by step?
For hard tasks, room to think helps. Newer models do it themselves, and you control how much. Then a clear goal works better than prescribed steps.
? How do I improve a prompt in practice?
Collect 20 real cases, look at the failures, change **one** thing, measure again. That's the subject of the station after next.
@end

@card Does a JSON schema guarantee a correct answer? :: No, only the right shape. The content can still be wrong, so check it.
@card What do you send when an answer is invalid? :: The model's own answer, and a precise description of what's wrong with it.
