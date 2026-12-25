---
title: One token at a time
goal: Explain how a model produces text and what the sampling controls change.
min: 30
needs: ai/tokens
---
A tokenizer turns your text into numbers. Now the model has to write something back. Here is a very small stand-in for one: a table saying which word tends to follow which, and a loop that always takes the likeliest.

@predict py What does it write?
table = {
    "the": {"cat": 0.6, "mat": 0.4},
    "cat": {"sat": 0.7, "ran": 0.3},
    "sat": {"on": 0.9, "up": 0.1},
    "on": {"the": 1.0},
}
words = ["the"]
for step in range(6):
    scores = table[words[-1]]
    words.append(max(scores, key=scores.get))
print(" ".join(words))
== options
the cat sat on the cat sat
the cat sat on the mat sat
the cat ran up the mat sat
== output
the cat sat on the cat sat
== why
After `the`, `cat` is always the likelier word, so `mat` can never be chosen. Once the loop comes back to `the`, it makes the same choices again and goes round for ever. Real models that always take the top choice can fall into the same kind of repetition.
@end

## One loop writes the whole reply

A real model does what that table did, with far more to go on. It reads all the tokens so far and gives **every token in its vocabulary a score** for how well it would come next. One token is chosen, added to the end, and the model reads the longer text and scores again.

@rule How a reply is generated
1. The model scores every possible next token, given all the tokens so far.
2. The scores become probabilities.
3. **One** token is picked and appended.
4. If that token is the model's special **end** token, stop.
5. If the text now contains a **stop sequence** (a string you chose), stop.
6. If the reply has reached your **length limit**, the most output tokens you allow, stop.
7. Otherwise go back to 1.
@end

So the model never drafts a whole answer and then hands it over. Each token is fixed once it's picked, and everything after it has to follow from it.

@code py Count what follows what
Build the table from a text. `follow(word)` returns a dictionary giving the probability of each word that has come right after `word`.
== starter
from collections import Counter, defaultdict

class Tiny:
    def __init__(self, text):
        self.counts = defaultdict(Counter)

    def follow(self, word):
        return {}
== solution
from collections import Counter, defaultdict

class Tiny:
    def __init__(self, text):
        self.counts = defaultdict(Counter)
        words = text.split()
        for a, b in zip(words, words[1:]):
            self.counts[a][b] += 1

    def follow(self, word):
        c = self.counts.get(word, {})
        total = sum(c.values())
        return {w: n / total for w, n in c.items()}
== tests
m = Tiny("the cat sat on the mat the cat ran")
p = m.follow("the")
check("cat follows two times in three", round(p["cat"], 3), 0.667)
check("mat follows one time in three", round(p["mat"], 3), 0.333)
check("probabilities add up to 1", abs(sum(p.values()) - 1) < 1e-9, True)
check("never seen", m.follow("dog"), {})
check("the last word has no follower", m.follow("ran"), {})
== hint
`zip(words, words[1:])` pairs each word with the next one. Count those pairs in `__init__`.
== hint
A probability is one word's count divided by the total of all counts after `word`. What happens for a word with no counts?
== wrong
from collections import Counter, defaultdict

class Tiny:
    def __init__(self, text):
        self.counts = defaultdict(Counter)
        words = text.split()
        for a, b in zip(words, words[1:]):
            self.counts[a][b] += 1
        self.size = len(words)

    def follow(self, word):
        return {w: n / self.size for w, n in self.counts.get(word, {}).items()}
== why
The probabilities answer "given this word, what next?", so you divide by how often something followed **this word**, not by the length of the whole text. This table looks at one word back. A large model looks at thousands of tokens and learned from an enormous amount of text, but what comes out has the same form: a probability for each possible next token.
@end

## From scores to probabilities

The model's raw scores can be any numbers, negative ones included. **Softmax** turns them into probabilities: raise the number e (about 2.718) to the power of each score, then divide each result by the total. A higher score gets a larger share, and the shares add up to 1.

```math
p_i = \frac{e^{s_i / T}}{\sum_j e^{s_j / T}}
```

Here \( s_i \) is the score of token \( i \), \( p_i \) is its probability, and the bottom line adds up the same power for every token. \( T \) is the **temperature**, a number you choose. It divides the scores before anything else happens.

@walk text Scores 2, 1 and 0, for "tea", "coffee" and "milk"
== step
| row scores: 2 | 1 | 0
| row e to the score: 7.39 | 2.72 | 1.00
Temperature is 1, so the scores are used as they are.
== step
| total = 11.11
| row probability: 0.67 | 0.24 | 0.09
Divide each by the total. `tea` gets 7.39 / 11.11.
== step
| ask: At temperature 0.5 the scores are divided by 0.5 first. What happens to tea's share? :: It grows | It shrinks | It stays at 0.67
| row scores: 4 | 2 | 0
| row e to the score: 54.60 | 7.39 | 1.00
| total = 62.99
| row probability: 0.87 | 0.12 | 0.02
Dividing by 0.5 doubles every score, so the gaps double. The favourite takes more.
== step
| row scores: 1 | 0.5 | 0
| row e to the score: 2.72 | 1.65 | 1.00
| total = 5.37
| row probability: 0.51 | 0.31 | 0.19
At temperature 2 the gaps are halved, and the three come closer together.
@end

@sim sampling
Move the temperature, then draw some words. Draw at least eight. What happens to "paint" near 0 and at 2?
== why
Drawing is a weighted lottery: a token with probability 0.3 wins about 3 draws in 10. Low temperature gives the favourite nearly all the tickets. High temperature shares them out, so strange words get picked more often.
@end

Why not always take the top token, which is called **greedy** decoding? You saw one reason: it can loop, and it gives the same flat wording every time. Drawing allows variety. It also allows an unlikely and wrong token to win now and then, after which the model carries on from the mistake.

@code py Softmax with temperature
Turn scores into probabilities. At temperature 0, give everything to the highest score (the first, on a tie), since dividing by 0 is impossible. It has to survive scores such as 1000.
== starter
import math

def softmax(scores, temperature=1.0):
    exps = [math.exp(s / temperature) for s in scores]
    total = sum(exps)
    return [e / total for e in exps]
== solution
import math

def softmax(scores, temperature=1.0):
    top = max(scores)
    if temperature == 0:
        best = scores.index(top)
        return [1.0 if i == best else 0.0 for i in range(len(scores))]
    exps = [math.exp((s - top) / temperature) for s in scores]
    total = sum(exps)
    return [e / total for e in exps]
== tests
p = softmax([2.0, 1.0, 0.0])
check("adds up to 1", abs(sum(p) - 1) < 1e-9, True)
check("known value", round(p[0], 4), 0.6652)
check("colder is sharper", softmax([2.0, 1.0], 0.5)[0] > softmax([2.0, 1.0], 1)[0], True)
check("zero picks one, the first on a tie", softmax([1.0, 3.0, 3.0], 0), [0.0, 1.0, 0.0])
check("huge scores", round(softmax([1000.0, 999.0])[0], 4), 0.7311)
== hint
Handle temperature 0 first, on its own. `scores.index(max(scores))` is the position of the first highest score.
== hint
`math.exp(1000)` is too big for a Python float. What happens to the probabilities if you subtract the same number from every score?
== hint
Nothing at all. So subtract the largest score from each before `exp`.
== wrong
import math

def softmax(scores, temperature=1.0):
    if temperature == 0:
        temperature = 0.001
    exps = [math.exp(s / temperature) for s in scores]
    total = sum(exps)
    return [e / total for e in exps]
== why
Subtracting the same amount from every score multiplies the top and the bottom of the fraction by the same number, so nothing changes, and the largest power becomes e to the 0, which is 1. Replacing 0 by a tiny temperature makes the overflow far worse.
@end

## Cutting off the unlikely tail

A vocabulary has many thousands of tokens. Each nonsense token is very unlikely, but together they can add up to enough that one of them wins sometimes. Two settings remove them before the draw.

@rule Top-k and top-p
1. Sort the tokens from most to least likely.
2. **Top-k** keeps the first `k` of them.
3. **Top-p** keeps the smallest group from the top whose probabilities **add up to at least** `p`. The token that crosses the line is included.
4. In both cases, divide what's left by its new total, so it adds up to 1 again. This is called **renormalising**.
5. Draw from what was kept.
@end

With 0.67, 0.24 and 0.09 and a top-p of 0.9: `tea` alone gives 0.67, which is short of 0.9. Adding `coffee` gives 0.91, so those two stay and `milk` goes. Renormalised, they're 0.73 and 0.27.

@code py Keep the top of the list
`probs` maps each token to its probability. Return a new dictionary for top-p: the smallest group of likeliest tokens reaching `p`, renormalised.
== starter
def top_p(probs, p):
    return dict(probs)
== solution
def top_p(probs, p):
    kept = {}
    total = 0.0
    for token, share in sorted(probs.items(), key=lambda item: -item[1]):
        kept[token] = share
        total += share
        if total >= p:
            break
    return {token: share / total for token, share in kept.items()}
== tests
d = {"c": 0.15, "a": 0.5, "d": 0.05, "b": 0.3}
r = lambda x: {k: round(v, 3) for k, v in x.items()}
check("keeps the likeliest, in any input order", r(top_p(d, 0.7)), {"a": 0.625, "b": 0.375})
check("the token that crosses the line stays", r(top_p(d, 0.6)), {"a": 0.625, "b": 0.375})
check("a small p keeps one", r(top_p(d, 0.1)), {"a": 1.0})
check("p of 1 keeps everything", r(top_p(d, 1.0)), {"a": 0.5, "b": 0.3, "c": 0.15, "d": 0.05})
check("leaves the input alone", d["a"], 0.5)
== hint
Sort `probs.items()` by probability, largest first.
== hint
Add tokens one at a time with a running total. **After** adding, check whether the total has reached `p`, and stop if it has.
== hint
Divide each kept probability by the running total.
== wrong
def top_p(probs, p):
    kept = {}
    total = 0.0
    for token, share in sorted(probs.items(), key=lambda item: -item[1]):
        if total + share > p and kept:
            break
        kept[token] = share
        total += share
    return {token: share / total for token, share in kept.items()}
== wrong
def top_p(probs, p):
    return {token: share for token, share in probs.items() if share >= 1 - p}
== why
Stopping **before** the line leaves a group that adds up to less than `p`, which breaks the promise in the name. Filtering each token by its own size is a different rule: top-p looks at the running total, so how many tokens stay depends on how sure the model is.
@end

## The knobs may not be there

Temperature 0 makes the choice greedy, but it **doesn't promise identical replies**. The scores themselves come from arithmetic on large shared machines, where tiny rounding differences can swap two nearly equal tokens. One swapped token changes everything after it.

Several current models don't let you set these controls at all. As of December 2026, the newest version of Anthropic's API (2026-10-21) answers a request containing `temperature`, `top_p` or `top_k` with an error, and the guide for Claude Haiku 5.5 says to leave them out. Check the documentation of the model you use, and steer it with what you write: say you want varied ideas, or one exact format.

@quiz An invoice reader sometimes returns the wrong total. A colleague says "set temperature to 0 and it'll be accurate, and the same every time". What do you answer?
- Agree: temperature 0 picks the correct token | It picks the **likeliest** token. If the model's likeliest reading is wrong, you now get the wrong one more reliably.
- Raise the temperature instead, so it thinks more creatively | Temperature adds chance to the choice. It gives the model no new ability and no new facts.
+ It makes replies vary less where the model allows it, but neither correctness nor identical replies are promised, so check the total in code | Right. Temperature changes how predictable the draw is, and nothing else.
== why
Accuracy comes from what the model was given and from checking what it returns.
@end

## Why it stopped

A reply arrives with a field saying why generation ended, called the **stop reason**. In the Claude API these are the main values:

| `stop_reason` | What happened |
|---|---|
| `end_turn` | the model finished |
| `max_tokens` | your length limit cut it off |
| `stop_sequence` | one of your stop strings appeared |
| `tool_use` | it's asking your program to run something, which a later lesson covers |
| `refusal` | it declined to answer |
| `model_context_window_exceeded` | the model ran out of room, the subject of the next lesson |

@predict py Which reason does each call give?
def generate(tokens, limit, stop=None):
    text = ""
    for count, token in enumerate(tokens, 1):
        if token == "<end>":
            return text, "end_turn"
        text += token
        if stop and stop in text:
            return text.split(stop)[0], "stop_sequence"
        if count == limit:
            return text, "max_tokens"

reply = ["Paid", " in", " full", ".", "<end>"]
print(generate(reply, 10))
print(generate(reply, 2))
print(generate(reply, 10, stop="."))
== output
('Paid in full.', 'end_turn')
('Paid in', 'max_tokens')
('Paid in full', 'stop_sequence')
== why
The second reply is a complete Python string and an incomplete sentence. Nothing raised an error. Only the reason tells you that more was coming.
== step 13
| out: ('Paid in full.', 'end_turn')
The end token arrives before any limit.
== step 14
| out: ('Paid in', 'max_tokens')
After the second token the count equals the limit, so the loop returns what it has.
== step 15
| out: ('Paid in full', 'stop_sequence')
The `.` triggers the stop, and the stop string itself is left out of the text.
@end

@code py Handle every ending
`ask(max_tokens)` returns a reply, whose `content` is a list of pieces called **blocks**, such as `{"stop_reason": "end_turn", "content": [{"type": "text", "text": "Hi"}]}`. Write `answer(ask, max_tokens)`:

- `end_turn` or `stop_sequence`: return the text of all the `text` blocks, joined. A reply can hold other kinds of block too.
- `max_tokens`: try **once** more with double the limit. If that's cut off too, raise `Truncated`.
- `refusal`: raise `Refused`, without trying again.
- anything else: raise `ValueError`, because this function doesn't know what to do with it.
== starter
class Truncated(Exception):
    pass

class Refused(Exception):
    pass

def answer(ask, max_tokens):
    reply = ask(max_tokens)
    return reply["content"][0]["text"]
== solution
class Truncated(Exception):
    pass

class Refused(Exception):
    pass

def answer(ask, max_tokens):
    for limit in (max_tokens, max_tokens * 2):
        reply = ask(limit)
        reason = reply["stop_reason"]
        if reason in ("end_turn", "stop_sequence"):
            return "".join(b["text"] for b in reply["content"] if b["type"] == "text")
        if reason == "refusal":
            raise Refused()
        if reason != "max_tokens":
            raise ValueError(reason)
    raise Truncated()
== tests
def script(*replies):
    limits = []; it = iter(replies)
    def ask(n): limits.append(n); return next(it)
    return ask, limits
def rep(reason, *texts): return {"stop_reason": reason, "content": [{"type": "text", "text": t} for t in texts]}
ask, seen = script({"stop_reason": "end_turn", "content": [{"type": "thinking", "thinking": "..."}, {"type": "text", "text": "Hi "}, {"type": "text", "text": "Sam"}]})
check("joins the text blocks only", answer(ask, 100), "Hi Sam")
ask, seen = script(rep("max_tokens", "Hal"), rep("end_turn", "Half done"))
check("retries a cut-off reply", answer(ask, 100), "Half done")
check("with double the limit", seen, [100, 200])
ask, seen = script(rep("max_tokens", "a"), rep("max_tokens", "ab"), rep("end_turn", "abc"))
check("gives up after the second cut", raises(Truncated, answer, ask, 10), True)
check("after two calls", len(seen), 2)
ask, seen = script(rep("refusal"), rep("end_turn", "no"))
check("a refusal raises", raises(Refused, answer, ask, 10), True)
check("and isn't retried", len(seen), 1)
ask, seen = script(rep("tool_use", "Let me look."))
check("an unknown ending is not an answer", raises(ValueError, answer, ask, 10), True)
== hint
There are at most two calls. A loop over `(max_tokens, max_tokens * 2)` covers both.
== hint
Inside the loop, return or raise for every reason except `max_tokens`. After the loop, only `Truncated` is left.
== hint
`reply["content"][0]` may not be a text block. Join `b["text"]` for the blocks whose `type` is `"text"`.
== wrong
class Truncated(Exception):
    pass

class Refused(Exception):
    pass

def answer(ask, max_tokens):
    reply = ask(max_tokens)
    while reply["stop_reason"] == "max_tokens":
        max_tokens *= 2
        reply = ask(max_tokens)
    if reply["stop_reason"] == "refusal":
        raise Refused()
    return "".join(b["text"] for b in reply["content"] if b["type"] == "text")
== why
A retry loop with no end can spend money for as long as the model keeps running long. And "not `max_tokens` and not `refusal`, so it's fine" treats a request to run a tool as if it were the answer. Name the endings you accept, and fail on the rest.
@end

## Likely isn't the same as true

Look back at the rules. At no step does anything check a fact. The model produces text that is **probable** given what it learned, and probable text is often true and sometimes invented. An invented answer stated as fact is called a **hallucination**.

@quiz You ask about a little-known author, and the model confidently names a book that doesn't exist. What happened?
- It searched a database and found a wrong entry | Generating a reply involves no database lookup. There are only scores for the next token.
+ It wrote a likely-looking title, because a title is what usually comes next in such a sentence | Right. Give it the source text to work from, tell it that "I don't know" is an acceptable answer, and check names and numbers that matter.
- The temperature was too high | A high temperature can add errors, but the invented title may well be the likeliest continuation, and then temperature 0 gives it too.
== why
A fluent sentence carries no sign of whether its content was known or filled in.
@end

@deep How stop sequences and limits are counted
A stop sequence is compared with the text, so it can span several tokens. In the Claude API it isn't included in the reply, and a separate field, `stop_sequence`, says which one matched. A response can also end with `pause_turn` when a loop of tools running on the provider's side reaches its limit of rounds. You send the reply back to let it continue.

`max_tokens` is a limit on output, not a target. The model doesn't know to wrap up as it gets close, so ask for a short answer in words if you want one.
@end

@ask
? Does a low temperature make a model less likely to make things up?
It removes some unlucky draws. It can't remove an invention that the model itself scores highest, which is common for obscure facts.
? Can I see the probabilities?
Some APIs return them, called **log probabilities**, and others don't. Where you get them, they say how likely a token was as a continuation, which isn't the same as how likely the claim is to be true.
? Why is my reply empty or half a sentence with no error?
Read the stop reason. A cut-off reply is a successful request as far as HTTP is concerned.
@end

@card What happens at each step of generation? :: Every token in the vocabulary is scored, the scores become probabilities, one token is picked and appended.
@card What does temperature do to the probabilities? :: It divides the scores first. Below 1 sharpens towards the favourite, above 1 evens them out.
@card What does top-p keep? :: The smallest group of likeliest tokens adding up to at least p, then renormalised.
@card What do you check before using a reply? :: The stop reason. A truncated or refused reply arrives without any error.
