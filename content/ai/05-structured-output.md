---
title: Answers a program can read
goal: Get JSON whose shape you can rely on, and check what's in it.
min: 30
needs: ai/prompting, py/errors
---
A person can read "It's a billing problem, fairly urgent I'd say". Your program needs a category and a yes or no. So you ask for **JSON**, a text format for data made of objects, lists, strings, numbers, `true`, `false` and `null`, and you read it with `json.loads`.

@predict py The model was asked for JSON. What happens?
import json

reply = 'Here is the JSON:\n```json\n{"urgent": true}\n```'
try:
    print(json.loads(reply))
except json.JSONDecodeError:
    print("not JSON")
== options
{'urgent': True}
not JSON
{"urgent": true}
== output
not JSON
== why
`json.loads` needs the whole string to be JSON. A friendly sentence and a code fence are normal in a chat reply and fatal here. Asking nicely for "JSON only" lowers how often this happens, and can't rule it out.
== step 5 7
| out: not JSON
The very first character is `H`, which can't begin a JSON value, so the parser raises at once.
@end

## Ask with a schema

A **JSON Schema** is a JSON description of the shape you want: which keys, of which types. Many APIs accept one and then **constrain** generation, meaning that tokens which would break the shape can't be picked. In the Claude API it looks like this:

```py
request["output_config"] = {"format": {"type": "json_schema", "schema": SCHEMA}}
```

@rule The parts of a schema you'll use most
| Keyword | What it says |
|---|---|
| `"type"` | `object`, `array`, `string`, `integer`, `number`, `boolean` or `null` |
| `"properties"` | the keys of an object, each with its own schema |
| `"required"` | the keys that must be present |
| `"additionalProperties": false` | no other keys |
| `"enum"` | the value must be one of this list |
| `"items"` | the schema each element of an array follows |

Claude's structured outputs require `additionalProperties: false` on every object.
@end

@fill py Complete the schema for a ticket
== code
import json
schema = {
    "type": "[[object]]",
    "properties": {
        "category": {"type": "string", "[[enum]]": ["billing", "bug", "unknown"]},
        "urgent": {"type": "[[boolean]]"},
    },
    "[[required]]": ["category", "urgent"],
    "additionalProperties": [[False]],
}
print(json.dumps(schema, sort_keys=True))
== output
{"additionalProperties": false, "properties": {"category": {"enum": ["billing", "bug", "unknown"], "type": "string"}, "urgent": {"type": "boolean"}}, "required": ["category", "urgent"], "type": "object"}
== why
Look at `"unknown"`. A constrained model **must** produce one of the listed values. Without an escape value, a ticket about nothing on the list still gets `billing` or `bug`, stated with no sign of doubt. For a value that may be missing, you can allow `null` in the same way.
@end

## What a schema doesn't promise

It fixes the shape. It says nothing about whether the values are true. Some limits also aren't enforced: Claude's API accepts `minLength` and `maxLength` but doesn't apply them, and it rejects numeric limits such as `minimum`. Check those in your own code (checked December 2026).

Even the shape can fail to arrive:

| Stop reason | What you have |
|---|---|
| `refusal` | a declined request, which needn't match anything |
| `max_tokens` | JSON cut off partway |
| `schema_enforcement_failed` | a rare miss that some newer Claude models report. Discard it |

So read the stop reason **before** you parse.

@walk text Two replies that look fine at a glance
== step
| stop_reason = "max_tokens"
| text = {"items": [{"name": "rye", "price": 4}, {"name": "ba
The first reply was cut off. The stop reason says so before you touch the text.
== step
| result = JSONDecodeError
If you parse anyway, you get an error about a missing quote, which sends you looking for the wrong bug. The fix is a higher limit or a smaller job.
== step
| stop_reason = "end_turn"
| text = {"items": [{"price": 4}, {"price": 3}], "total": 9}
| result = parses, matches the schema
The second reply passes every check of shape.
== step
| ask: Which check can catch the problem? :: adding up the items in code | a stricter schema | json.loads
| items add to = 7
| total = 9
4 plus 3 is 7, and the reply says 9. Only a rule about the **content** finds it.
@end

@rule Checking a reply, in order
1. Is the stop reason one that means "finished"?
2. Does the text parse as JSON?
3. Has it the right keys and types?
4. Do the values make sense: allowed, in range, adding up, matching your records?

Stop at the first failure.
@end

@sort Which step of the check catches each problem first?
== buckets
The stop reason
Parsing and shape checks
A check of the content
== items
1 The reply ran into the length limit halfway through a list | the reason says `max_tokens` before you parse anything
3 The invoice date reads 30 February | it's a well formed string, and no such day exists
2 With no constrained output, the reply begins "Sure! Here's your data:" | the text as a whole isn't JSON
1 The model declined to handle the request | the reason says `refusal`, whatever the text holds
3 The customer number has the right format and belongs to nobody | only your records can tell
2 With no constrained output, `qty` arrives as the string "3" | it parses, and the type is wrong
== why
Each step catches what the one before it can't see. The later the step, the more it depends on knowledge only your program has.
@end

@code py Check the shape yourself
Without a constraining API, step 3 is your job. Return a list of problems with `data`, empty if it's fine. `shape` maps each required key to a Python type. Report `"not an object"`, `"missing KEY"`, `"wrong type KEY"` and `"unexpected KEY"`.
== starter
def problems(data, shape):
    found = []
    for key in shape:
        if key not in data:
            found.append(f"missing {key}")
    return found
== solution
def problems(data, shape):
    if not isinstance(data, dict):
        return ["not an object"]
    found = []
    for key, kind in shape.items():
        if key not in data:
            found.append(f"missing {key}")
        elif type(data[key]) is not kind:
            found.append(f"wrong type {key}")
    for key in data:
        if key not in shape:
            found.append(f"unexpected {key}")
    return found
== tests
shape = {"name": str, "qty": int, "gift": bool}
good = {"name": "mug", "qty": 2, "gift": False}
check("fine", problems(good, shape), [])
check("a list isn't an object", problems(["mug"], shape), ["not an object"])
check("missing key", problems({"name": "mug", "qty": 2}, shape), ["missing gift"])
check("text instead of a number", problems({**good, "qty": "2"}, shape), ["wrong type qty"])
check("true is not a quantity", problems({**good, "qty": True}, shape), ["wrong type qty"])
check("extra key", problems({**good, "price": 9}, shape), ["unexpected price"])
check("reports all of them", len(problems({"qty": None, "x": 1}, shape)), 4)
== hint
Deal with "not an object" first and return at once. The other checks make no sense on a list.
== hint
`isinstance(True, int)` is `True` in Python, because `bool` is a kind of `int`. `type(value) is kind` is stricter.
== hint
Loop over `shape` for missing and wrong keys, then over `data` for unexpected ones.
== wrong
def problems(data, shape):
    if not isinstance(data, dict):
        return ["not an object"]
    found = []
    for key, kind in shape.items():
        if key not in data:
            found.append(f"missing {key}")
        elif not isinstance(data[key], kind):
            found.append(f"wrong type {key}")
    for key in data:
        if key not in shape:
            found.append(f"unexpected {key}")
    return found
== why
The `isinstance` version lets `true` through as a quantity of 1. Listing every problem at once, not only the first, matters for what comes next: you can tell the model all of them in one go. In real projects a library such as `jsonschema` or Pydantic does this work.
@end

## When nothing enforces it

Some models and tools have no constrained output, and content rules are never enforced. Then you **validate and ask again**: send the model its own answer with a precise description of what's wrong. It can only fix what it can see.

Limit the attempts. If the input is the problem, say a blank scan, no number of retries will help, so after the last try raise an error that someone will notice.

@code py Validate, and ask again
`ask(messages)` returns the model's text. It should be JSON with `category` (one of `ALLOWED`) and `urgent` (true or false). If it isn't, add the answer and a message naming the problem, and try again, at most `tries` calls in total. Then raise `BadAnswer`.
== starter
import json

ALLOWED = {"billing", "bug", "unknown"}

class BadAnswer(Exception):
    pass

def classify(ask, ticket, tries=3):
    messages = [{"role": "user", "content": f"Classify this ticket as JSON.\n<ticket>{ticket}</ticket>"}]
    return json.loads(ask(messages))
== solution
import json

ALLOWED = {"billing", "bug", "unknown"}

class BadAnswer(Exception):
    pass

def check_reply(text):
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
        data, error = check_reply(text)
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
check("after exactly three calls", len(seen), 3)
== hint
Write a function that returns either the valid data or a sentence saying what's wrong.
== hint
After a bad answer, add two messages: what the model said, as `assistant`, and what was wrong, as `user`.
== hint
A `for` loop over `range(tries)` limits the calls. Raise after it.
== wrong
import json

ALLOWED = {"billing", "bug", "unknown"}

class BadAnswer(Exception):
    pass

def classify(ask, ticket, tries=3):
    messages = [{"role": "user", "content": f"Classify this ticket as JSON.\n<ticket>{ticket}</ticket>"}]
    for _ in range(tries):
        try:
            data = json.loads(ask(messages))
            if data["category"] in ALLOWED and isinstance(data["urgent"], bool):
                return data
        except (ValueError, KeyError, TypeError):
            pass
        messages.append({"role": "user", "content": "Try again."})
    raise BadAnswer("no")
== why
"Try again" doesn't say what was wrong, and without its own answer in the history the model can't compare. "category must be one of …, got 'angry'" gives it something to act on. Each retry also costs a full call, so log how often you need them.
@end

@why Why constrain tokens, and why that isn't enough
Programs need exact field names and types, while a model's natural output is prose that varies. Asking politely works most of the time, and "most" means a crash for some customer every day.

Constraining the choice of token fixes that at the source. It can only enforce rules that can be checked while the text is being written, such as which characters may come next. Whether a total is right depends on the world and on your data, so no schema can settle it.
@end

@code py Check the sums
`reply` is a stop reason and a text. Return the parsed invoice `{"lines": [{"qty": int, "pence": int}], "total_pence": int}` only if it's safe to use. Raise `Rejected` with a message if the reply didn't finish (`end_turn`), isn't JSON, has no lines, has a quantity below 1 or a negative price, or the total doesn't equal the sum of `qty * pence`. The shape itself is already guaranteed.
== starter
import json

class Rejected(Exception):
    pass

def invoice(reply):
    return json.loads(reply["text"])
== solution
import json

class Rejected(Exception):
    pass

def invoice(reply):
    if reply["stop_reason"] != "end_turn":
        raise Rejected(f"reply didn't finish: {reply['stop_reason']}")
    try:
        data = json.loads(reply["text"])
    except json.JSONDecodeError as e:
        raise Rejected(f"not JSON: {e}")
    if not data["lines"]:
        raise Rejected("no lines")
    for line in data["lines"]:
        if line["qty"] < 1 or line["pence"] < 0:
            raise Rejected(f"impossible line: {line}")
    total = sum(line["qty"] * line["pence"] for line in data["lines"])
    if total != data["total_pence"]:
        raise Rejected(f"lines add to {total}, total says {data['total_pence']}")
    return data
== tests
import json
def rep(total, *lines, reason="end_turn"): return {"stop_reason": reason, "text": json.dumps({"lines": [{"qty": q, "pence": p} for q, p in lines], "total_pence": total})}
check("a good invoice", invoice(rep(950, (2, 400), (1, 150)))["total_pence"], 950)
check("wrong total", raises(Rejected, invoice, rep(900, (2, 400), (1, 150))), True)
check("an unfinished reply, even if it parses", raises(Rejected, invoice, rep(400, (1, 400), reason="max_tokens")), True)
check("cut-off text", raises(Rejected, invoice, {"stop_reason": "end_turn", "text": '{"lines": ['}), True)
check("a refusal", raises(Rejected, invoice, {"stop_reason": "refusal", "text": "I can't help"}), True)
check("no lines", raises(Rejected, invoice, rep(0)), True)
check("negative quantity that still adds up", raises(Rejected, invoice, rep(0, (1, 400), (-1, 400))), True)
check("negative price", raises(Rejected, invoice, rep(300, (1, 400), (1, -100))), True)
== hint
Follow the four steps of the checking rule in order.
== hint
Turn `json.JSONDecodeError` into `Rejected`, so that callers have one kind of error to catch.
== hint
The total can match while a line is nonsense, so check each line as well. Amounts in whole pence avoid rounding trouble.
== wrong
import json

class Rejected(Exception):
    pass

def invoice(reply):
    if reply["stop_reason"] != "end_turn":
        raise Rejected("unfinished")
    try:
        data = json.loads(reply["text"])
    except json.JSONDecodeError:
        raise Rejected("not JSON")
    if not data["lines"] or sum(l["qty"] * l["pence"] for l in data["lines"]) != data["total_pence"]:
        raise Rejected("wrong")
    return data
== why
Even a reply that passes can be wrong: the model may have misread 4.00 as 9.00 and given a total that agrees with the mistake. Code rules catch contradictions and impossibilities. For money, compare with another record, such as the order, or have a person look.
@end

## Still untrusted input

Treat a model's output like something a stranger typed into a form. It was shaped by whatever text went in, which may include someone else's email or web page. A string that matches your schema can still hold SQL, HTML or a command, so pass it to other systems with the same care as any user input.

@quiz Your schema marks `refund_pence` as an integer and `reason` as a string with `maxLength: 200`. Using Claude's structured outputs, what can still happen? Choose all that apply.
+ `refund_pence` is larger than the order was worth | Right. The type is all that's fixed, and the API doesn't take numeric limits.
+ `reason` is 500 characters long | Right. The API accepts `maxLength` and doesn't enforce it.
+ The reply stops halfway through the object | Right. A length limit can cut any reply, so check the stop reason.
- A normally finished reply often has `refund_pence` as the string "500" | Constrained output is what prevents this. A mismatch is rare, and you discard it.
== why
Shape from the API, limits and truth from your code.
@end

@deep Tools, libraries and order of keys
Tool definitions, which a later lesson covers, use JSON Schema too, and can be marked strict to get the same guarantee. Some SDKs, the official client libraries, let you define the shape as a class and hand back a checked object.

Read values by their key, never by their position. Also, asking for a `reason` field **before** the verdict gives the model room to work before it commits, since tokens are written in order.
@end

@ask
? Should everything be JSON?
No. If a person reads the answer, prose is better. Use a schema when code has to branch on a value or store fields.
? Can't I strip the code fence and parse what's inside?
You can, and it saves some replies. It won't fix a missing key or a wrong value, so keep the checks, and use constrained output where you have it.
? Why not retry until it works?
Some inputs never work, and each try costs money and time. A limit turns an endless loop into an error you can see and investigate.
@end

@card Does a JSON schema guarantee a correct answer? :: No, only the shape. Check values, limits and sums in code.
@card What do you check before parsing a reply? :: The stop reason: a refusal or a length limit can leave invalid or unrelated text.
@card Why give an enum an "unknown" value? :: A constrained model must pick a listed value, so without one it has to invent an answer.
@card What do you send when an answer is invalid? :: The model's own answer and a precise description of what's wrong, a limited number of times.
