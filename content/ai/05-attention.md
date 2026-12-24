---
title: Attention
goal: Explain how a model decides which earlier words matter, by building it.
min: 14
needs: ai/embeddings, ai/sampling
---
*"The trophy didn't fit in the suitcase because it was too big."* What was too big? You looked back and picked "trophy". **Attention** is how a model does that: each token looks at the ones before it and decides how much to take from each.

@sim attention
Tap a word to see which earlier words it draws on.
== why
These weights are made up to show the idea. A real model has many such patterns side by side ("heads") in every layer, and most of them aren't this easy to interpret.
@end

Each token makes three vectors:

- a **query**: what am I looking for?
- a **key**: what do I have to offer?
- a **value**: what do I pass on if someone picks me?

Compare your query with all the keys, turn the scores into weights with softmax, and mix the values with those weights.

@code py Attention from scratch
`Q`, `K`, `V` are lists of vectors, one per token. For token i: the score for j is the dot product of `Q[i]` and `K[j]`, divided by √d (d is the length of a key). A token may look only at itself and **earlier** ones. Return the mixed vectors.
== starter
import math

def softmax(xs):
    top = max(xs)
    e = [math.exp(x - top) for x in xs]
    return [x / sum(e) for x in e]

def attention(Q, K, V):
    out = []
    return out
== solution
import math

def softmax(xs):
    top = max(xs)
    e = [math.exp(x - top) for x in xs]
    return [x / sum(e) for x in e]

def attention(Q, K, V):
    out = []
    d = len(K[0])
    for i, q in enumerate(Q):
        scores = [sum(a * b for a, b in zip(q, K[j])) / math.sqrt(d) for j in range(i + 1)]
        weights = softmax(scores)
        mixed = [sum(w * V[j][k] for j, w in enumerate(weights)) for k in range(len(V[0]))]
        out.append(mixed)
    return out
== tests
r = lambda m: [[round(x, 3) for x in row] for row in m]
check("the first token sees only itself", r(attention([[1, 0]], [[1, 0]], [[5, 7]])), [[5.0, 7.0]])
check("equal scores give the average", r(attention([[0], [0]], [[1], [1]], [[2], [4]])), [[2.0], [3.0]])
check("a strong match dominates", r(attention([[0, 0], [20, 0]], [[1, 0], [-1, 0]], [[1], [9]]))[1], [1.0])
a = attention([[1], [1]], [[1], [1]], [[1], [2]]); b = attention([[1], [1]], [[1], [9]], [[1], [500]])
check("later tokens can't change earlier ones", a[0], b[0])
check("scaled by the square root of d", r(attention([[0]*4, [2, 0, 0, 0]], [[1, 0, 0, 0], [0]*4], [[1], [0]]))[1], [0.731])
== hint
For token i, loop over `j` in `range(i + 1)`.
== hint
The result is a weighted sum of the values: for each position k, add up `weight[j] * V[j][k]`.
== why
That's the core of every large language model. "Only look back" is the causal mask: when predicting the next word, it mustn't see it.
@end

@quiz A prompt gets 10 times longer. How much more attention work is that, in the simple form?
- 10 times | Each token has to look at 10 times as many others as well.
+ 100 times | Right: it's n². That's why long contexts cost so much to build, and why there's so much research into saving here.
- The same | Every token is compared with all the earlier ones.

@end

@quiz When a model writes its 500th token, does it start again with the first 499?
- Yes, every time | That would make each token slower than the last.
+ No, it keeps their keys and values: the **KV cache** | Right. That's also what **prompt caching** offers you: if many requests begin with exactly the same text, its keys and values are reused, and you pay less.

@end

@ask
? How does it know the order of the words?
Attention itself doesn't care about order. The position is mixed in separately, today mostly by rotating the vectors a little depending on position (RoPE).
? What's a transformer?
Blocks of attention followed by a small ordinary network, repeated dozens of times, with a shortcut around each part.
? Do models use the middle of a long text less well?
It has often been observed that facts at the beginning and end are used more reliably than those in the middle. Test it with your own model and texts, and put what matters near the end.
@end

@card Query, key, value? :: Query: what I'm looking for. Key: what I offer. Value: what I pass on. Weights come from comparing query and key.
@card What does a KV cache save? :: Recomputing keys and values for earlier tokens, both while generating and when prompts share the same beginning.
