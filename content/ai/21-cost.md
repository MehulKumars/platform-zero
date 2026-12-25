---
title: Cost and waiting
goal: Estimate a bill and a response time, and cut both.
min: 30
needs: ai/evals
---
Your travel company's assistant answers questions about bookings. It passed its evals, and it goes live on Monday. Two questions arrive before then: what will it cost, and how long will people wait? Both can be worked out on paper.

@predict py Prices per million tokens are made up here: input 2, output 10. Which part of this one request costs more?
input_tokens = 2000
output_tokens = 500

print(input_tokens * 2 / 1_000_000)
print(output_tokens * 10 / 1_000_000)
== options
0.004\n0.005
0.005\n0.004
4000.0\n5000.0
== output
0.004
0.005
== why
The input is four times longer, and the output still costs more, because each output token is five times the price. A bill has two sides, and you have to count both.
@end

## The bill

Providers charge per token, and quote the price per million tokens. In December 2026, Anthropic's list shows these, in US dollars:

| Model | Input | Output |
|---|---|---|
| Claude Haiku 5.5, prompts up to 100,000 tokens | 0.10 | 0.50 |
| Claude Sonnet 5.6 | 2 | 10 |
| Claude Opus 5.6 | 4 | 20 |

Look up the numbers on the day you need them. What tends to hold is the shape: output costs several times as much as input, and a stronger model costs more per token.

@rule What one request costs
1. Count the input tokens: system text, tool descriptions, the history and the new message. All of it is sent, and paid for, on every request.
2. Input that the provider already has in its **prompt cache** is billed at a lower price. The next lesson is about that.
3. Count the output tokens. The **thinking** that a reasoning model does before its answer counts as output, even when you're shown a summary or nothing at all.
4. Cost = input tokens × input price + cached tokens × cached price + output tokens × output price, divided by a million if the prices are per million.
@end

Don't guess the counts. Every reply carries a `usage` field with the real numbers, so run your eval cases and average them.

@walk text 10,000 requests a day, before and after trimming
The prices are the made-up 2 and 10 from above.
== step
| input per request = 3,000 tokens
| output per request = 800 tokens
Averages from the eval run. Most of the input is help pages that retrieval puts into the prompt.
== step
| input cost = 30 million × 2 = 60 a day
| output cost = 8 million × 10 = 80 a day
| total = 140 a day
Ten thousand requests make 30 million input tokens and 8 million output tokens.
== step
| input per request = 1,800 tokens
| input cost = 18 million × 2 = 36 a day
| total = 116 a day
First cut: retrieval returns three passages in place of eight. You only keep this change if the evals still pass.
== step
| ask: The answers average 800 tokens. Asking for short ones gets them to 300. What's the new total? :: 66 a day | 86 a day | 36 a day
| output per request = 300 tokens
| output cost = 3 million × 10 = 30 a day
| total = 66 a day
The output side falls from 80 to 30, and 36 + 30 is 66. Less than half of where you started, with the same model.
@end

@code py The monthly bill
Work out the cost of `requests` requests. Each one has `fresh` input tokens at full price, `cached` input tokens at the cached price, `answer` tokens of visible reply and `thinking` tokens. Prices are per million tokens.
== starter
def monthly(requests, fresh, cached, answer, thinking, p_in, p_cached, p_out):
    per_request = fresh * p_in + answer * p_out
    return requests * per_request
== solution
def monthly(requests, fresh, cached, answer, thinking, p_in, p_cached, p_out):
    per_request = fresh * p_in + cached * p_cached + (answer + thinking) * p_out
    return requests * per_request / 1_000_000
== tests
check("plain request", monthly(1000, 1000, 0, 500, 0, 2, 0.5, 10), 7.0)
check("thinking is billed as output", monthly(1000, 1000, 0, 500, 1500, 2, 0.5, 10), 22.0)
check("cached input has its own price", monthly(1000, 200, 10000, 0, 0, 2, 0.5, 10), 5.4)
check("a month of traffic", monthly(300_000, 500, 4000, 250, 750, 2, 0.5, 10), 3900.0)
check("no requests", monthly(0, 500, 500, 500, 500, 2, 0.5, 10), 0.0)
== hint
There are three prices. Which one do the thinking tokens belong to?
== hint
Prices are per million, so divide by `1_000_000` once, at the end.
== wrong
def monthly(requests, fresh, cached, answer, thinking, p_in, p_cached, p_out):
    per_request = fresh * p_in + cached * p_cached + answer * p_out
    return requests * per_request / 1_000_000
== why
In the last test the thinking is three times as long as the answer, and it's the largest part of the bill. An estimate made from the text you can see would be far too low.
@end

## Where the time goes

A model produces its reply one token at a time, as you saw in the lesson on sampling. So a long answer takes longer than a short one, and you can estimate how long:

```math
\text{total time} = \text{wait for the first token} + \frac{\text{output tokens}}{\text{tokens per second}}
```

The first part covers the network, any queue at the provider and the reading of your input. The second part depends on how much the model writes, **including its thinking**.

@predict py The first token arrives after 1 second, and the model writes 50 tokens a second. What does this print?
def seconds(output_tokens, first=1.0, speed=50):
    return first + output_tokens / speed

print(seconds(100))
print(seconds(400))
print(seconds(400 + 600))
== options
3.0\n9.0\n21.0
2.0\n8.0\n20.0
3.0\n12.0\n30.0
== output
3.0
9.0
21.0
== why
The wait for the first token is added once, and the rest grows with the length. In the third line, 600 tokens of thinking more than double the time of a 400-token answer, and the person can't even read them.
@end

You can also send the reply to the screen while it's still being written. That's **streaming**.

@viz What streaming changes
The same 9-second reply, shown two ways. Time runs from left to right, in seconds.
== draw
show(spans([(0, 1, "wait"), (1, 9, "model writes")], name="the model"),
     note="The model takes 1 second to start and 8 more to write 400 tokens. Nothing you do on the screen changes this row.")
show(spans([(0, 1, "wait"), (1, 9, "model writes")], name="the model"),
     spans([(0, 9, "blank screen"), (9, 10, "all text")], name="without streaming"),
     note="Without streaming, the server waits for the whole reply and then sends it. The person looks at nothing for 9 seconds.")
show(spans([(0, 1, "wait"), (1, 9, "model writes")], name="the model"),
     spans([(0, 1, "blank"), (1, 9, "text growing")], name="with streaming"),
     note="With streaming, the first words are on the screen after 1 second. The reply still **finishes** at 9 seconds.",
     ask=("A program needs the complete reply before it can act. How much sooner does streaming make it act?", ["not at all", "8 seconds sooner", "about twice as fast"]))
@end

@quiz A reply takes 8 seconds, and people who are reading it say the assistant feels slow. What helps them soonest?
- Run your own web server on a faster machine | Your server spends almost none of those 8 seconds. The model does.
+ Stream the reply, so text appears as it's written | The first words show after about the time to the first token, and reading takes a while anyway. After that, shorten the output, which makes it finish sooner too.
- Show a spinner with "please wait" | Kinder than a blank box, and the person still has nothing to read for 8 seconds.
@end

## Reading a stream

A streamed reply arrives as a series of small messages called **events**. In Claude's API they come in this order:

1. `message_start`, with an empty message.
2. For each content block: `content_block_start`, several `content_block_delta`, then `content_block_stop`. A **delta** is the next piece.
3. `message_delta`, which carries the `stop_reason` and the token counts.
4. `message_stop`.

The HTTP status is sent before the text, so a failure halfway can't change it. It arrives as an `error` event instead. The connection can also drop with no event at all, and then the only sign is that `message_stop` never came.

@code py Put the pieces together
Write `assemble(events)`. Join the `text_delta` pieces. Take the stop reason from `message_delta`. Return `{"text", "stop", "problem"}`. `problem` is `None` only if `message_stop` arrived. An `error` event makes it the error's type, and nothing after it counts. A stream that ends without either gets `"cut off"`. Ignore events you don't know.
== starter
def assemble(events):
    text = ""
    for e in events:
        if e["type"] == "content_block_delta":
            text += e["delta"]["text"]
    return {"text": text, "stop": None, "problem": None}
== solution
def assemble(events):
    text = ""
    stop = None
    for e in events:
        kind = e["type"]
        if kind == "content_block_delta" and e["delta"]["type"] == "text_delta":
            text += e["delta"]["text"]
        elif kind == "message_delta":
            stop = e["delta"]["stop_reason"]
        elif kind == "error":
            return {"text": text, "stop": stop, "problem": e["error"]["type"]}
        elif kind == "message_stop":
            return {"text": text, "stop": stop, "problem": None}
    return {"text": text, "stop": stop, "problem": "cut off"}
== tests
def d(t): return {"type": "content_block_delta", "index": 0, "delta": {"type": "text_delta", "text": t}}
start = {"type": "message_start", "message": {"content": []}}
end = [{"type": "message_delta", "delta": {"stop_reason": "end_turn"}}, {"type": "message_stop"}]
check("a whole reply", assemble([start, d("Gate "), {"type": "ping"}, d("12")] + end), {"text": "Gate 12", "stop": "end_turn", "problem": None})
check("an error halfway", assemble([start, d("Your refund"), {"type": "error", "error": {"type": "overloaded_error"}}]), {"text": "Your refund", "stop": None, "problem": "overloaded_error"})
check("the connection just stops", assemble([start, d("Your fli")]), {"text": "Your fli", "stop": None, "problem": "cut off"})
think = {"type": "content_block_delta", "index": 0, "delta": {"type": "thinking_delta", "thinking": "hmm"}}
check("thinking pieces aren't reply text", assemble([start, think, d("Yes")] + end)["text"], "Yes")
check("cut off by the length limit is still reported", assemble([start, d("The"), {"type": "message_delta", "delta": {"stop_reason": "max_tokens"}}, {"type": "message_stop"}])["stop"], "max_tokens")
== hint
Not every `content_block_delta` holds text. Check `e["delta"]["type"]`.
== hint
You can `return` from inside the loop, both for `error` and for `message_stop`. Getting past the loop then means the stream was cut off.
== why
A half reply looks like a reply. Keeping `problem` next to the text forces whoever uses it to decide what a half sentence should become: a retry, or an honest message.
@end

Tool requests stream too, as pieces of a JSON string. Collect them and parse only when the block has stopped, since half of a JSON object can't be parsed.

## Cutting cost and waiting

Try these roughly in this order, and rerun your evals after each one that could change an answer.

| Cut | Why it helps |
|---|---|
| Shorter output, less thinking | output is the expensive and slow side |
| Less input: fewer passages, trimmed history | paid on every request |
| Prompt caching | repeated input gets cheaper (next lesson) |
| A smaller model for the cases it passes | lower price, usually faster |
| Independent calls at the same time | you wait for the slowest one, not the sum |
| Batch processing for work nobody is waiting for | half price |

To use a small model safely, something has to decide which requests it gets. That's **routing**. A rule or a small classifier can decide, or the small model can report how sure it is. A model's own report is often wrong, so measure what you lose on your eval cases.

@code py Small model first
`route(question, small, large, sure)`: ask the small model, which returns `(answer, confidence)`. If the confidence is at least `sure`, use that answer. Otherwise ask the large one. If the large one raises an error, **fall back** on the small one's answer. Return `(answer, which)`.
== starter
def route(question, small, large, sure=0.8):
    return large(question), "large"
== solution
def route(question, small, large, sure=0.8):
    answer, confidence = small(question)
    if confidence >= sure:
        return answer, "small"
    try:
        return large(question), "large"
    except Exception:
        return answer, "small"
== tests
calls = []
large = lambda q: (calls.append(q), "detailed")[1]
check("an easy one stays small", route("q", lambda q: ("quick", 0.9), large), ("quick", "small"))
check("and the large model isn't called", calls, [])
check("a hard one goes up", route("q", lambda q: ("quick", 0.3), large), ("detailed", "large"))
def down(q): raise TimeoutError()
check("fallback when the large one is down", route("q", lambda q: ("quick", 0.3), down), ("quick", "small"))
check("exactly at the threshold", route("q", lambda q: ("quick", 0.8), large)[1], "small")
== hint
Ask the small model first, and return early if it's sure enough.
== hint
Put only the call to `large` inside `try`.
== why
A hard question now costs both calls and waits for both. Routing pays when most requests stop at the small model.
@end

A **batch** is a list of requests you hand over to be processed later. Claude's Message Batches API charges half the usual price. Most batches finish within an hour, and any request not done after 24 hours expires. Results come back in any order, so you give each request a `custom_id` and match on that.

@sort Which of these belong in a batch?
== buckets
Batch it
Answer it now
== items
1 Label last month's 40,000 support tickets by topic | Nobody is waiting, and it's large, so half price matters.
2 A customer asks in the chat where their booking is | A person is waiting. An hour is far too long.
1 Run the 600-case eval suite overnight before a release | It only has to be done by morning.
2 Check a payment for fraud before the order is accepted | The order can't continue until the answer is there.
1 Write short descriptions for 2,000 new products due next week | A day's delay costs nothing here.
== why
The question is whether something is blocked until the answer arrives. If nothing is, you can trade time for money.
@end

## When a call fails

Set a **timeout**, so that a stuck call doesn't hold the person forever. Some failures pass by themselves: too many requests (status 429), a server error (500 and above), a timeout. A broken request (400) will be broken the second time too.

Wait longer after each failure, which is called **exponential backoff**, and obey the `retry-after` header if the server sends one. The official SDKs already retry twice by default, so don't wrap a second retry loop around them without turning one off.

A model call changes nothing, so repeating it only costs money. A call that refunds or books something may have succeeded before the timeout, so it needs an idempotency key before you retry it.

@code py Retry what's worth retrying
`call()` either returns a result or raises `ApiError`. Make at most `tries` attempts. Retry statuses 429 and 500 and above, and pass any other error on at once. Before attempt 2 wait 1 second, then 2, then 4, using `sleep(seconds)`. If the error has a `retry_after`, wait that long instead. After the last attempt, raise the error.
== starter
class ApiError(Exception):
    def __init__(self, status, retry_after=None):
        self.status = status
        self.retry_after = retry_after

def with_retries(call, sleep, tries=4):
    return call()
== solution
class ApiError(Exception):
    def __init__(self, status, retry_after=None):
        self.status = status
        self.retry_after = retry_after

def with_retries(call, sleep, tries=4):
    for attempt in range(tries):
        try:
            return call()
        except ApiError as e:
            retryable = e.status == 429 or e.status >= 500
            if not retryable or attempt == tries - 1:
                raise
            sleep(e.retry_after if e.retry_after is not None else 2 ** attempt)
== tests
def script(*steps):
    it = iter(steps)
    def call():
        step = next(it)
        if isinstance(step, ApiError): raise step
        return step
    return call
def run(steps, tries=4):
    waits = []
    try:
        return with_retries(script(*steps), waits.append, tries), waits
    except ApiError as e:
        return e.status, waits
check("works first time", run(["ok"]), ("ok", []))
check("two server errors", run([ApiError(500), ApiError(529), "ok"]), ("ok", [1, 2]))
check("a broken request isn't retried", run([ApiError(400), "ok"]), (400, []))
check("the server says how long", run([ApiError(429, 7), "ok"]), ("ok", [7]))
check("gives up, without a last pointless wait", run([ApiError(500)] * 5, 3), (500, [1, 2]))
== hint
Loop over `range(tries)`. Attempt number 0 waits `2 ** 0` seconds after failing.
== hint
In the `except`, decide first whether to give up: the wrong status, or no attempts left. A bare `raise` passes the same error on.
== why
Without the pause, thousands of clients hit a struggling service again at once. Real code also adds a little randomness to each wait, so they don't all come back in the same instant.
@end

## Numbers to report

An average hides the people who wait longest. Sort the times and report **percentiles**. Half the requests finish within the **p50** time (the median), and 95 in 100 finish within the **p95** time.

@predict py Twenty requests: eighteen take 2 seconds and two take 40. What does this print?
import math

times = [2] * 18 + [40] * 2

def p(values, percent):
    ordered = sorted(values)
    return ordered[math.ceil(len(ordered) * percent / 100) - 1]

print(sum(times) / len(times))
print(p(times, 50))
print(p(times, 95))
== options
5.8\n2\n40
5.8\n5.8\n40
21.0\n2\n40
== output
5.8
2
40
== why
The average, 5.8 seconds, is a wait that nobody had. The median says the usual request is quick, and the p95 says that some people wait 40 seconds. Report both.
@end

Do the same with money. Divide the total cost by the number of tasks that were **finished successfully**, not by the number of requests.

@quiz A small model costs 1 per attempt and finishes 40 of 100 tasks. Each of its 60 failures then goes to a person, at 50 each. A large model costs 5 per attempt and finishes 90, with 10 going to a person. Which is cheaper for 100 tasks?
- The small model, because each call is five times cheaper | The calls cost 100 and the 60 handovers cost 3,000. That's 3,100.
+ The large model | 500 for calls and 500 for handovers make 1,000, against 3,100 for the small one. You can only see this with an eval that says how often each finishes.
- They cost the same, since the same 100 tasks get done | The tasks get done either way, but 50 extra handovers aren't free.
@end

@why Why long answers are slow and expensive
The model has to run once for every token it writes, and each run uses the provider's hardware. Input tokens can be processed many at a time, but output tokens can't, because each one depends on the one before. That's why output carries the higher price, and why the length of the answer sets much of the waiting time. It's also why the tools in this lesson are about writing less, reading less and not repeating work.
@end

@ask
? How do I estimate before anything is built?
Write five typical requests with their answers, count the tokens with the provider's counter, and multiply by the traffic you expect. Call it an estimate, then replace it with `usage` numbers in the first week.
? Does a shorter prompt always save money?
Per request, yes. If cutting it makes the answers worse, people ask again or need a person, and the cost per finished task goes up.
? Can I set a hard spending limit?
Providers offer spend limits on the account. Put your own cap in your code too, per user and per day, so one runaway loop can't use up everyone's budget.
@end

@card Which side of a model bill is usually dearer per token, and does thinking count there? :: Output, by several times. Thinking tokens are billed as output.
@card What does streaming change? :: The first text shows sooner. The reply doesn't finish any sooner.
@card Why report p95 as well as the average? :: The average can hide that some people wait far longer.
