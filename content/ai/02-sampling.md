---
title: One token at a time
goal: Explain how a model produces text, and what temperature really does.
min: 12
needs: ai/tokens
---
A language model does one thing: given the text so far, it gives **every possible next token a score**. You pick one, add it to the text, and ask again. That's all generation is.

@code py A tiny language model
Learn from a text which word tends to follow which. `follow(word)` returns a dictionary with the probability of each next word.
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
check("probabilities add up to 1", abs(sum(p.values()) - 1) < 1e-9, True)
check("never seen", m.follow("dog"), {})
== hint
Go over neighbouring words with `zip(words, words[1:])`, and count.
== why
This model only looks at one word. A large one looks at thousands of tokens before it, and learns from trillions, but it answers the same question: **what comes next?**
@end

Scores are turned into probabilities with **softmax**: raise e to each score, then divide by the total. **Temperature** divides the scores first.

@sim sampling
Move the temperature, and draw some words. What happens near 0, and what at 2?
== why
Low temperature makes the favourite even stronger. High temperature makes the differences smaller, so unlikely words get their chance. It doesn't make a model smarter or more creative, only more or less predictable.
@end

@code py Softmax with temperature
Turn scores into probabilities. At temperature 0, give everything to the highest score (the first, on a tie). It has to survive scores such as 1000.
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
check("the highest score wins", p[0] > p[1] > p[2], True)
check("known value", round(p[0], 4), 0.6652)
check("cold is sharper", softmax([2.0, 1.0], 0.5)[0] > softmax([2.0, 1.0], 1)[0], True)
check("zero picks one", softmax([1.0, 3.0, 3.0], 0), [0.0, 1.0, 0.0])
check("huge scores", round(softmax([1000.0, 999.0])[0], 4), 0.7311)
== hint
`math.exp(1000)` overflows. What happens to the result if you subtract the same number from every score?
== hint
Nothing at all. So subtract the largest score first.
== why
Subtracting the maximum is a trick used in every real implementation.
@end

@quiz A model confidently names a book that doesn't exist. What happened, given how it works?
- It searched a database and found a wrong entry | There's no database lookup inside.
+ It produced a **likely-sounding** continuation. Plausible and true aren't the same thing | Right. That's a hallucination. Give it the facts to work from, allow "I don't know", and check what matters.
- The temperature was too high | It happens at 0 as well.

@end

@ask
? Does temperature 0 always give the same answer?
Nearly, but don't rely on it. Work is spread over many machines and rounded slightly differently each time. Some newer models don't let you set it at all.
? What are top-k and top-p?
They cut off the unlikely tail before drawing. Top-p 0.9 keeps the smallest group of tokens that adds up to 90%.
? What is a "reasoning" model doing differently?
It writes intermediate steps before the answer. Those are ordinary tokens. They cost time and money, and they help on hard problems.
@end

@card What does a language model output at each step? :: A score for every possible next token. One is picked and added, and the process repeats.
@card What does a low temperature do? :: It strengthens the favourite, so the output is more predictable. It doesn't make it more correct.
