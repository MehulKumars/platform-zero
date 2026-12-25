---
title: Attention
goal: Compute masked self-attention with real numbers and code it.
min: 30
needs: ml/softmax, ml/embeddings
---
*"The trophy didn't fit in the suitcase because it was too big."* What was too big? To answer, you looked back from "it" and picked "trophy". A table of static embeddings can't do that, because "it" gets the same vector in every sentence.

To fix that, a token's vector has to take in something from the vectors around it. The crudest way is to replace each vector with the **average** of itself and all the earlier ones.

@predict py Each token averages what it has seen
X = [[2, 0], [0, 2], [4, 4]]

for i in range(len(X)):
    seen = X[:i + 1]
    print([sum(v[k] for v in seen) / len(seen) for k in range(2)])
== options
[2.0, 0.0]\n[1.0, 1.0]\n[2.0, 2.0]
[2.0, 2.0]\n[2.0, 2.0]\n[2.0, 2.0]
[2.0, 0.0]\n[0.0, 2.0]\n[4.0, 4.0]
== output
[2.0, 0.0]
[1.0, 1.0]
[2.0, 2.0]
== why
The first token has only itself. The second mixes two vectors half and half, and the third takes a third of each. Information now flows forwards, from earlier tokens into later ones.
@end

An average is a **weighted sum** where every weight is the same. "it" shouldn't take equally from "the" and "trophy". It needs weights that depend on the tokens, and you already have two tools for that: a dot product scores how well two vectors match, and softmax turns scores into positive weights that add up to 1.

## Queries, keys and values

If a token scored others with its raw vector, it could only look for things similar to itself. So each token vector x is multiplied by three learned matrices to make three new vectors:

- the **query** q, used to score others: what this token is looking for;
- the **key** k, used to be scored: what this token can be found by;
- the **value** v, used to be mixed: what this token passes on.

"it" can then ask for something like "a thing that was mentioned", while "trophy" has a key that answers. The matrices are learned by gradient descent, so nobody writes down what a query should ask.

@walk text One token looks at two
== step
| q = (1, 0)
| key 1 = (1, 0), key 2 = (0, 1)
| value 1 = (10, 0), value 2 = (0, 10)
One query, and two tokens it may look at. Keys have 2 numbers, so d = 2.
== step
| scores = 1, 0
Dot the query with each key: 1×1 + 0×0, then 1×0 + 0×1.
== step
| scaled = 0.707, 0
Divide each score by the square root of d, which is 1.414.
== step
| ask: After softmax, what are the two weights? :: 0.67 and 0.33 | 1 and 0 | 0.71 and 0.29
| weights = 0.67, 0.33
e to the 0.707 is 2.03 and e to the 0 is 1. Divide each by their sum, 3.03.
== step
| output = 0.67 × (10, 0) + 0.33 × (0, 10) = (6.7, 3.3)
Mix the values with those weights. The token mostly took from the one whose key matched.
@end

@why Why divide by the square root of d
A dot product of two vectors with d numbers is a sum of d products. With more numbers, the sum typically gets larger in size, roughly in proportion to the square root of d. Softmax on large scores puts almost all weight on one token, and there its slope is nearly 0, so training stalls.

Dividing by √d keeps the scores in a similar range whatever the width. The authors of the 2017 transformer paper give this as their suspected reason why unscaled dot products did worse at large widths.
@end

@code py One query
`attend(q, keys, values)`: score each key against `q`, divide by the square root of the key length, softmax, and return the weighted sum of the values. `softmax` is given.
== starter
import math

def softmax(xs):
    top = max(xs)
    e = [math.exp(x - top) for x in xs]
    return [x / sum(e) for x in e]

def attend(q, keys, values):
    return []
== solution
import math

def softmax(xs):
    top = max(xs)
    e = [math.exp(x - top) for x in xs]
    return [x / sum(e) for x in e]

def attend(q, keys, values):
    d = len(q)
    weights = softmax([sum(a * b for a, b in zip(q, k)) / math.sqrt(d) for k in keys])
    return [sum(w * v[n] for w, v in zip(weights, values)) for n in range(len(values[0]))]
== tests
r = lambda xs: [round(x, 2) for x in xs]
check("the walkthrough", r(attend([1, 0], [[1, 0], [0, 1]], [[10, 0], [0, 10]])), [6.7, 3.3])
check("equal keys give the average", r(attend([1, 1], [[2, 2], [2, 2]], [[1], [5]])), [3.0])
check("values can be any width", r(attend([0], [[1]], [[4, 5, 6]])), [4.0, 5.0, 6.0])
check("a long key vector is scaled", r(attend([1] * 16, [[1] * 16, [0] * 16], [[1], [0]])), [0.98])
== wrong
import math
def softmax(xs):
    e = [math.exp(x - max(xs)) for x in xs]
    return [x / sum(e) for x in e]
def attend(q, keys, values):
    weights = softmax([sum(a * b for a, b in zip(q, k)) for k in keys])
    return [sum(w * v[n] for w, v in zip(weights, values)) for n in range(len(values[0]))]
== hint
There's one score per key. Build that list first.
== hint
The output is as long as one value. For each place `n`, add up `weight * value[n]` over the tokens.
== why
Without the scaling the small examples look nearly right, and the long one gives 1.0 where it should give 0.98. With widths in the hundreds, that difference is between weights that can still learn and weights stuck at 0 and 1.
@end

## Every token at once, without peeking

In a language model, token number i must predict token i + 1. So it may use tokens 1 to i and nothing later. This is the **causal mask**: before softmax, the score of every later token is set to minus infinity. e to the power of minus infinity is 0, so its weight is exactly 0.

@viz Masked attention on three tokens
The queries, keys and values are computed from the token vectors by three small matrices. Rows are the token doing the looking.
== draw
import math
words = ["the", "cat", "sat"]
X = [[1, 0], [0, 2], [2, 1]]
Wq = [[0, 1], [1, 0]]
Wk = [[1, 0], [0, 1]]
Wv = [[2, 0], [0, 1]]
mul = lambda A, B: [[sum(a * b for a, b in zip(r, c)) for c in zip(*B)] for r in A]
Q, K, V = mul(X, Wq), mul(X, Wk), mul(X, Wv)
rnd = lambda M: [[round(v, 2) if v != -math.inf else v for v in r] for r in M]
def g(M, name, cols, **kw): return grid(rnd(M), name=name, row_names=words, col_names=cols, **kw)
show(g(X, "token vectors X", ["1", "2"]), g(Q, "queries", ["1", "2"]), g(K, "keys", ["1", "2"]), g(V, "values", ["1", "2"]), note="Each of Q, K and V is X multiplied by its own matrix. Here the matrices are small and chosen by hand. In a model they're learned.")
S = [[sum(a * b for a, b in zip(q, k)) / math.sqrt(2) for k in K] for q in Q]
show(g(S, "scores / √2", words), note="Every query dotted with every key. Row `the`, column `sat` is how well the query of `the` matches the key of `sat`.")
later = [(i, j) for i in range(3) for j in range(3) if j > i]
M = [[S[i][j] if j <= i else -math.inf for j in range(3)] for i in range(3)]
show(g(M, "masked scores", words, bad=later), note="Positions above the diagonal are later tokens. Their scores become minus infinity.")
def soft(r):
    e = [math.exp(x) for x in r]
    return [x / sum(e) for x in e]
A = [soft(r) for r in M]
show(g(A, "weights", words, dim=later), note="Softmax along each row. Every row adds up to 1, and the masked places are exactly 0.")
O = mul(A, V)
for i, w in enumerate(words):
    mix = " + ".join(f"{A[i][j]:.2f} × value of `{words[j]}`" for j in range(i + 1))
    show(g(A, "weights", words, hi=[(i, j) for j in range(i + 1)]), g(O[:], "outputs", ["1", "2"], hi=[(i, 0), (i, 1)]), note=f"Output of `{w}` = {mix}.")
@end

All of those rows can be computed together. A **matrix product** A B is a grid of dot products: the number in row i, column j is row i of A dotted with column j of B. K with its rows and columns swapped, written Kᵀ and read "K transposed", has the keys as columns. So QKᵀ is every query dotted with every key.

@rule Scaled dot-product attention
```math
\text{output} = \text{softmax}\!\left(\frac{QK^{\mathsf T}}{\sqrt{d_k}} + \text{mask}\right) V
```

In order:

1. Q, K and V have one row per token. d_k is the number of values in one key.
2. QKᵀ gives the table of scores: row i holds query i against every key.
3. Divide by √d_k.
4. The mask adds 0 where looking is allowed and minus infinity where it isn't.
5. Softmax **each row**.
6. Multiply by V: row i of the output is the values mixed with row i of the weights.
@end

@predict py Two tokens with identical queries and keys
import math

scores = [[0.0, 5.0],
          [0.0, 0.0]]

for i, row in enumerate(scores):
    e = [math.exp(s) if j <= i else 0.0 for j, s in enumerate(row)]
    print([round(x / sum(e), 2) for x in e])
== options
[1.0, 0.0]\n[0.5, 0.5]
[0.01, 0.99]\n[0.5, 0.5]
[1.0, 0.0]\n[0.0, 1.0]
== output
[1.0, 0.0]
[0.5, 0.5]
== why
The first token has a high score for the second, but that's in its future, so it gets no weight at all, and the first token takes everything from itself. The second token may look at both, and equal scores give equal weights.
@end

@code py Masked attention for a whole sequence
`Q`, `K`, `V` are lists of vectors, one per token. For token i, score it against keys 0 to i only, scale by the square root of the key length, softmax, and mix the values. Return one output per token.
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
        mixed = [sum(w * V[j][n] for j, w in enumerate(weights)) for n in range(len(V[0]))]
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
== wrong
import math
def softmax(xs):
    e = [math.exp(x - max(xs)) for x in xs]
    return [x / sum(e) for x in e]
def attention(Q, K, V):
    d = len(K[0])
    out = []
    for q in Q:
        w = softmax([sum(a * b for a, b in zip(q, k)) / math.sqrt(d) for k in K])
        out.append([sum(x * v[n] for x, v in zip(w, V)) for n in range(len(V[0]))])
    return out
== hint
For token i, loop over `j` in `range(i + 1)`.
== hint
For each position n of a value, add up `weight[j] * V[j][n]`.
== why
Leaving future tokens out of the list gives the same result as masking them with minus infinity. Libraries mask, because one big matrix product is much faster than a loop over shorter lists.
@end

@spot py The weights in each row add up to less than 1. Which line is at fault?
== code
def masked_weights(scores):
    out = []
    for i, row in enumerate(scores):
        weights = softmax(row)  #!!
        weights = [w if j <= i else 0.0 for j, w in enumerate(weights)]  ~~ zeroing later positions is meant to happen, but by now softmax has already counted them
        out.append(weights)  ~~ one row per token, which is right
    return out
== why
Softmax ran over all the scores, later ones included, and then those were thrown away. The rows no longer add to 1, and the earlier weights still depend on the future, because it was part of the sum. Mask the **scores** with minus infinity first, then softmax.
@end

## Several heads

One set of weights can only mix one way. **Multi-head attention** runs several attentions side by side, each with its own smaller Wq, Wk and Wv. Their outputs are joined end to end (concatenated), and one more learned matrix, Wo, mixes the joined vector. One head can attend to the previous word while another attends to the subject of the sentence.

@code py Two heads and more
`heads` is a list of `(Wq, Wk, Wv)`. For each head, Q, K and V are `X` times those matrices, followed by your `attention`, which is given. Join each token's outputs from all heads in order, then multiply by `Wo`. `matmul(A, B)` is given.
== starter
import math

def matmul(A, B):
    return [[sum(a * b for a, b in zip(row, col)) for col in zip(*B)] for row in A]

def attention(Q, K, V):
    out = []
    for i, q in enumerate(Q):
        s = [sum(a * b for a, b in zip(q, K[j])) / math.sqrt(len(K[0])) for j in range(i + 1)]
        e = [math.exp(x - max(s)) for x in s]
        out.append([sum(w * V[j][n] for j, w in enumerate(e)) / sum(e) for n in range(len(V[0]))])
    return out

def multi_head(X, heads, Wo):
    return X
== solution
import math

def matmul(A, B):
    return [[sum(a * b for a, b in zip(row, col)) for col in zip(*B)] for row in A]

def attention(Q, K, V):
    out = []
    for i, q in enumerate(Q):
        s = [sum(a * b for a, b in zip(q, K[j])) / math.sqrt(len(K[0])) for j in range(i + 1)]
        e = [math.exp(x - max(s)) for x in s]
        out.append([sum(w * V[j][n] for j, w in enumerate(e)) / sum(e) for n in range(len(V[0]))])
    return out

def multi_head(X, heads, Wo):
    joined = [[] for _ in X]
    for Wq, Wk, Wv in heads:
        out = attention(matmul(X, Wq), matmul(X, Wk), matmul(X, Wv))
        for row, part in zip(joined, out):
            row.extend(part)
    return matmul(joined, Wo)
== tests
I = [[1, 0], [0, 1]]
X = [[1, 0], [0, 1]]
left, right = [[1], [0]], [[0], [1]]
one = [[1], [1]]
r = lambda m: [[round(x, 3) for x in row] for row in m]
check("two heads, each reading one column", r(multi_head(X, [(left, left, left), (right, right, right)], I)), [[1.0, 0.0], [0.5, 0.731]])
check("Wo mixes the heads", r(multi_head(X, [(left, left, left), (right, right, right)], one)), [[1.0], [1.231]])
check("one head with identity matrices", r(multi_head(X, [(I, I, I)], I)), r(attention(X, X, X)))
== wrong
import math
def matmul(A, B): return [[sum(a * b for a, b in zip(row, col)) for col in zip(*B)] for row in A]
def attention(Q, K, V):
    out = []
    for i, q in enumerate(Q):
        s = [sum(a * b for a, b in zip(q, K[j])) / math.sqrt(len(K[0])) for j in range(i + 1)]
        e = [math.exp(x - max(s)) for x in s]
        out.append([sum(w * V[j][n] for j, w in enumerate(e)) / sum(e) for n in range(len(V[0]))])
    return out
def multi_head(X, heads, Wo):
    outs = [attention(matmul(X, a), matmul(X, b), matmul(X, c)) for a, b, c in heads]
    avg = [[sum(o[t][n] for o in outs) / len(outs) for n in range(len(outs[0][0]))] for t in range(len(X))]
    return matmul([row * len(heads) for row in avg], Wo)
== hint
Start with an empty list for every token, and let each head add to the end of it.
== hint
`row.extend(part)` joins a head's output onto what that token has so far. Multiply by `Wo` once, after all heads.
== why
The heads are joined, so each keeps its own places for `Wo` to read. Averaging them would blur together what made them different. Heads are usually narrower than the token vector (width divided by the number of heads), so several cost about as much as one wide one.
@end

## What attention costs, and what it lacks

@quiz A prompt gets 10 times longer. How much more work is the table of scores?
- 10 times | There are 10 times as many queries, and each also has 10 times as many keys to score.
+ 100 times | Right. The table has one cell for every pair, so it grows with the length squared. The mask removes about half, which doesn't change that growth.
- The same | Every token is scored against all the earlier ones.
@end

@quiz A model has read 499 tokens and writes the 500th. What can it reuse?
- Nothing, every token is recomputed from the start | That would make each new token slower and slower, for no gain.
+ The keys and values of the earlier tokens, which can't have changed | Right. The mask means later tokens never affect earlier ones, so they're stored in the **KV cache**. Only the new token needs a new query, key and value.
- The next token's weights | Those depend on the newest token's query, which didn't exist before.
@end

Attention has no sense of order. Swap two earlier tokens, keys and values together, and a later token's output comes out identical. So position has to be put into the vectors: a position vector is **added** to each token embedding, or queries and keys are **rotated** by an angle that depends on position (called RoPE).

What you've built is **self-attention**: queries, keys and values come from the same sequence. In **cross-attention** the queries come from one sequence and the keys and values from another, such as a translation looking back at the original.

@ask
? Can I read a heat map of the weights to see why the model answered?
Not safely. Weights show where values were mixed from, in one head of one layer. Studies have found that quite different weights can give the same prediction, so treat a heat map as a clue to test.
? Why is this better than a recurrent network?
Any token can reach any earlier one in a single step, so distant words don't fade along a chain. And all positions can be computed in parallel.
? What would this look like with a library?
On your own machine, with NumPy installed, the unmasked scores are `Q @ K.T / np.sqrt(d_k)`, where `@` is the matrix product. It can't run on this page.
@end

@card Query, key, value? :: Query: what a token looks for. Key: what it's found by. Value: what it passes on.
@card Why divide attention scores by the square root of d? :: Large dot products push softmax to where its slope is nearly 0.
@card How is the causal mask applied? :: Later scores are set to minus infinity before softmax.
@card What does a KV cache save? :: Recomputing the keys and values of earlier tokens during generation.
