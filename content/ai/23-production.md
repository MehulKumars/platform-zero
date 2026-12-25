---
title: Costs, speed and running it
goal: Keep an AI feature affordable, quick and under observation.
min: 14
needs: ai/evals
---
The demo took an afternoon. Now 50,000 people use it, the bill has four digits, and yesterday the answers suddenly got worse. This is the part that makes an AI engineer.

@code py What does it cost?
Work out the monthly bill. Prices are per **million** tokens: `p_in`, `p_out`, and `p_cached` for the part of the input that comes from the prompt cache. `hit` is the share of the shared prompt that's found in the cache.
== starter
def monthly(requests, shared, fresh, output, hit, p_in, p_cached, p_out):
    # shared: tokens at the start that are the same in every request
    # fresh: tokens that differ each time
    return 0.0
== solution
def monthly(requests, shared, fresh, output, hit, p_in, p_cached, p_out):
    cached = shared * hit
    full = shared * (1 - hit) + fresh
    per_request = cached * p_cached + full * p_in + output * p_out
    return requests * per_request / 1_000_000
== tests
check("no cache", monthly(1000, 0, 1000, 500, 0, 2, 0.2, 10), 7.0)
check("everything shared is cached", monthly(1_000_000, 10_000, 200, 300, 1.0, 2, 0.2, 10), 5400.0)
check("the same without a cache", monthly(1_000_000, 10_000, 200, 300, 0.0, 2, 0.2, 10), 23400.0)
== hint
Three kinds of tokens, three prices: cached, full price, and output. Divide by a million at the end.
== why
With these made-up prices, the cache cut the bill by more than three quarters. The condition: the shared part must be **exactly** the same and come **first**. A date at the top of the prompt ruins it.
@end

@quiz The answer takes 8 seconds. What helps the user most, soonest?
- A faster server | The time goes into the model.
+ Show the text as it's produced (streaming) | Right. The first words appear in under a second, and reading takes time anyway. Then: a shorter output, a smaller model for simple cases, and calls in parallel.
- A note saying "please wait" | Better than nothing, but the wait is the same.

@end

@code py Small model first
`route(question, small, large, sure)`: ask the small model, which returns `(answer, confidence)`. If its confidence is at least `sure`, use that answer. Otherwise ask the large one. If the large one fails with an error, fall back on the small one's answer. Return `(answer, which)`.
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
large = lambda q: (calls.append(q), "deep")[1]
check("easy", route("q", lambda q: ("quick", 0.9), large), ("quick", "small"))
check("the large one wasn't called", calls, [])
check("hard", route("q", lambda q: ("quick", 0.3), large), ("deep", "large"))
def down(q): raise TimeoutError()
check("fallback", route("q", lambda q: ("quick", 0.3), down), ("quick", "small"))
check("exactly at the limit", route("q", lambda q: ("quick", 0.8), large)[1], "small")
== hint
First the small one. Return early if it's sure enough.
== why
Models judge their own certainty badly. In practice, a rule or a small classifier decides, and evals show what you lose by it.
@end

@quiz Prompt, retrieval or fine-tuning? The answers are right, but never in your house style, even with examples in the prompt.
- Retrieval | It adds knowledge. Knowledge isn't what's missing.
+ Now fine-tuning can make sense | Right: it teaches **behaviour** (style, format, a narrow task). For facts that change, use retrieval. And always try a better prompt first, because it takes minutes instead of weeks.
- A larger model | Possibly, but it doesn't know your style either.

@end

What to record for every request: the version of the prompt and model, the inputs and outputs (without personal data), the tool calls, tokens, time, and what the user did next. Did they copy the answer, or ask again?

@open Overnight, complaints about bad answers doubled. You changed nothing. How do you go about it?
== model
First I'd check that it's real: more complaints, or simply more users? Then what changed without me: did the provider update the model behind the name we use, is retrieval returning less (a failed index update, say), are different questions coming in, or are answers being cut off or timing out? The logs show that: compare 20 bad answers from today with 20 from last week. In parallel I'd run the evals against today's system. If they've dropped, it's the system. If not, it's the questions. If the damage is large, I'd go back to a fixed model version first and investigate afterwards.
== rubric
- Checks whether the effect is real
- Lists causes outside your own changes (model version, index, inputs)
- Uses logs and evals to separate them
- Limits the damage before finding the cause
@end

@ask
? Should I name a fixed model version?
Yes, if the provider offers it. Then nothing changes overnight. Plan for moving to the next one, because old versions get switched off.
? What if the provider goes down?
Timeouts, retries with pauses, then a second provider or an honest message. Your evals tell you whether the second one is good enough.
? What about personal data?
Send as little as possible, know where it goes and how long it's kept, and have it in the contract. Ask someone who knows the law where you are.
@end

@card What must be true for prompt caching to work? :: The shared part is exactly identical, and comes at the beginning.
@card Retrieval or fine-tuning? :: Retrieval for facts, especially changing ones. Fine-tuning for behaviour: style, format, a narrow skill.
