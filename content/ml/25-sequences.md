---
title: Sequences
goal: Model a sequence with counts and with a recurrent state, and say where both fail.
min: 28
needs: ml/softmax, ml/gradients
---
"The dog bit the man" and "the man bit the dog" use the same words. A model that only counts which words appear can't tell them apart, and one that expects a fixed number of inputs can't even take both a 3 word and a 30 word sentence.

Data where order matters and length varies is a **sequence**: text, sound, clicks, prices over time. This lesson uses text.

## First, cut the text into pieces

A model works on numbers from a fixed list, so text is cut into **tokens**, pieces from a list called the **vocabulary**, and each token gets a number, its **id**. With the vocabulary `["the", " dog", " bit"]`, the text "the dog bit" becomes `[0, 1, 2]`.

Who decides the pieces? Whole words leave you stuck on any new word. Single letters make very long sequences. The common answer is **byte pair encoding** (BPE): start with single characters, find the neighbouring pair that occurs most often, glue it into a new token, and repeat until the vocabulary is as large as you want.

@sim bpe
Step through the merges. Then type your own text and watch which pieces get glued first.
== why
Frequent stretches become single tokens, and a word the tokenizer has never seen can still be written with smaller pieces. Real tokenizers learn their merges from a huge amount of text and work on bytes, so any character can be written.
@end

@quiz With the merges "l"+"o", then "lo"+"w", how is the new word "lowly" cut, if no other merges apply?
- It can't be cut, since "lowly" wasn't in the training text | Single characters are always in the vocabulary, so anything can be written.
+ low, l, y | Right. The learned merges apply where they match, and the rest stays as single characters.
- low, ly | There's no merge for "l"+"y" in this list.
@end

## Predict the next token

A **language model** answers one question: given what came before, how likely is each token to come **next**? In symbols, P(next | previous), where P means probability and the bar means "given".

The smallest version looks at one previous token. It's called a **bigram** model, and you build it by counting.

@walk text A bigram table from "a b a b c"
== step
| row pairs: a b | b a | a b | b c
Write down every neighbouring pair. Five tokens give four pairs.
== step
| after a = b: 2
`a` was followed by something twice, and both times by `b`.
== step
| after b = a: 1, c: 1
`b` was followed once by `a` and once by `c`.
== step
| P(b given a) = 2/2 = 1
| P(c given b) = 1/2 = 0.5
Divide each count by the total of its row, so that each row adds up to 1. This is called normalising.
== step
| ask: With a known to come first, how likely is "a b c"? :: 0.5 | 1.5 | 0.2
| P(a b c) = 1 × 0.5 = 0.5
Multiply the step by step probabilities: from `a` to `b`, then from `b` to `c`.
@end

The table says P(c given a) is 0, so any text containing "a c" gets probability 0, only because it never happened to appear. **Smoothing** fixes this. The simplest kind adds 1 to every count before dividing.

@rule A bigram model with add-one smoothing
With V tokens in the vocabulary:

```math
P(b \mid a) = \frac{\text{count}(a, b) + 1}{\text{count}(a, \text{anything}) + V}
```

1. Count how often `b` followed `a`, and add 1.
2. Divide by how often `a` was followed by anything, plus V, because you added 1 to each of V entries.
3. Every row then adds up to 1, and nothing is 0.
@end

@predict py The vocabulary is a, b, c
tokens = ["a", "b", "a", "b", "c"]
V = 3

def p(b, a):
    pairs = list(zip(tokens, tokens[1:]))
    with_b = pairs.count((a, b))
    total = sum(1 for x, _ in pairs if x == a)
    return (with_b + 1) / (total + V)

print(p("b", "a"))
print(p("c", "a"))
print(round(p("a", "c"), 2))
== options
0.6\n0.2\n0.33
1.0\n0.0\n0.0
0.6\n0.2\n0.0
== output
0.6
0.2
0.33
== why
After `a` there were 2 pairs, so the bottom is 2 + 3 = 5, giving 3/5 and 1/5. Nothing ever followed `c`, so its row is 1/3 for every token: with no evidence, all are equally likely.
@end

## Score it and use it

For each position, the **target** is the token that really came next. So the targets are the input moved along by one: for `a b a b c`, the inputs are `a b a b` and the targets `b a b c`.

The loss is the cross-entropy you met with softmax: minus the log of the probability given to the right token, averaged over positions. People often report **perplexity**, which is e to the power of that loss. A perplexity of 3 means the model is as unsure as if it were picking between 3 equally likely tokens. Lower is better.

To **generate**, start with a token, pick the next one at random according to its probabilities, add it, and repeat from there.

@code py Build and score a bigram model
Write `bigram(tokens, vocab)`, which returns a dictionary of dictionaries: `model[a][b]` is the smoothed P(b given a), for all `a` and `b` in `vocab`. Then `perplexity(model, tokens)`: e to the power of the average of `-log(probability)` over all neighbouring pairs.
== starter
import math

def bigram(tokens, vocab):
    model = {}
    return model

def perplexity(model, tokens):
    return 0.0
== solution
import math

def bigram(tokens, vocab):
    model = {}
    pairs = list(zip(tokens, tokens[1:]))
    for a in vocab:
        total = sum(1 for x, _ in pairs if x == a)
        model[a] = {b: (pairs.count((a, b)) + 1) / (total + len(vocab)) for b in vocab}
    return model

def perplexity(model, tokens):
    losses = [-math.log(model[a][b]) for a, b in zip(tokens, tokens[1:])]
    return math.exp(sum(losses) / len(losses))
== tests
m = bigram(["a", "b", "a", "b", "c"], ["a", "b", "c"])
check("a seen pair", round(m["a"]["b"], 4), 0.6)
check("an unseen pair isn't 0", round(m["a"]["c"], 4), 0.2)
check("every row adds up to 1", all(abs(sum(row.values()) - 1) < 1e-9 for row in m.values()), True)
check("knowing nothing about 3 tokens", round(perplexity(bigram([], ["a", "b", "c"]), ["a", "c", "b"]), 4), 3.0)
check("familiar text scores better", perplexity(m, ["a", "b", "a"]) < perplexity(m, ["c", "c", "a"]), True)
== wrong
import math
def bigram(tokens, vocab):
    pairs = list(zip(tokens, tokens[1:]))
    return {a: {b: (pairs.count((a, b)) + 1) / (sum(1 for x, _ in pairs if x == a) + 1) for b in vocab} for a in vocab}
def perplexity(model, tokens):
    losses = [-math.log(model[a][b]) for a, b in zip(tokens, tokens[1:])]
    return math.exp(sum(losses) / len(losses))
== wrong
import math
def bigram(tokens, vocab):
    pairs = list(zip(tokens, tokens[1:]))
    return {a: {b: (pairs.count((a, b)) + 1) / (sum(1 for x, _ in pairs if x == a) + len(vocab)) for b in vocab} for a in vocab}
def perplexity(model, tokens):
    probs = [model[a][b] for a, b in zip(tokens, tokens[1:])]
    return sum(probs) / len(probs)
== hint
`list(zip(tokens, tokens[1:]))` gives all the pairs. `.count((a, b))` counts one of them.
== hint
The bottom of the fraction is the number of pairs starting with `a`, plus `len(vocab)`.
== hint
`math.exp(sum(losses) / len(losses))`, where each loss is `-math.log(model[a][b])`.
== why
Adding only 1 to the bottom would make rows add up to more than 1. And perplexity comes from the logs: an average of the probabilities themselves would barely notice a token the model thought nearly impossible.
@end

@code py Generate text
`generate(model, start, n, rng)` returns a list of `n + 1` tokens beginning with `start`. Pick each next token at random with the probabilities in the row of the last one. `rng.choices(items, weights)[0]` does one weighted pick.
== starter
def generate(model, start, n, rng):
    out = [start]
    return out
== solution
def generate(model, start, n, rng):
    out = [start]
    for _ in range(n):
        row = model[out[-1]]
        out.append(rng.choices(list(row), list(row.values()))[0])
    return out
== tests
import random
loop = {"a": {"b": 1.0}, "b": {"c": 1.0}, "c": {"a": 1.0}}
check("follows certain steps", generate(loop, "a", 4, random.Random(1)), ["a", "b", "c", "a", "b"])
coin = {"h": {"h": 0.7, "t": 0.3}, "t": {"h": 0.7, "t": 0.3}}
out = generate(coin, "h", 5000, random.Random(5))
check("the length is n + 1", len(out), 5001)
check("picks in proportion", 0.67 < out.count("h") / len(out) < 0.73, True)
== wrong
def generate(model, start, n, rng):
    out = [start]
    for _ in range(n):
        row = model[out[-1]]
        out.append(max(row, key=row.get))
    return out
== hint
Each round, look up the row of `out[-1]`, the last token so far.
== hint
`rng.choices(list(row), list(row.values()))[0]`
== why
Always taking the most likely token is called **greedy** picking. It gives the same text every time and tends to go round in circles. Sampling keeps the less likely tokens in play.
@end

## Longer memory

A bigram model has forgotten everything before the last token. You could count three or four tokens of history (an **n-gram** model), but with 10,000 tokens there are 10,000 × 10,000 = 100 million possible two token histories, and most never appear in your text.

A **recurrent neural network** (RNN) reads one token at a time and carries a list of numbers, the **hidden state** h, from step to step:

```math
h_{\text{new}} = \tanh(W x + U h + b)
```

x is the current token's numbers, h is the state so far, and W, U and b are learned. **The same weights are used at every step**, so any length works. A softmax layer on top of h gives the next token probabilities.

With a state of one number, W = 1, U = 0.5, b = 0: after input 1, h = tanh(1) = 0.76. After input 0, h = tanh(0.38) = 0.36. Then tanh(0.18) = 0.18. The first input is fading.

@why Why carry a state
A fixed window of the last few tokens forgets everything before it, by design. A state that's updated at each step can in principle keep something from any distance, with a fixed number of weights. The price is that all of the past has to fit in one list of numbers, and that step 50 can't be computed before step 49, so a long text can't be processed all at once.
@end

@code py Make it remember
The network's state is one number, `h = tanh(w * x + u * h + b)`, starting at 0. The first input is 1 or -1, and after it come many more inputs, each 1, -1 or 0. Choose `w`, `u` and `b` so that the state at the end still has the sign of the **first** input.
== starter
import math

w, u, b = 1.0, 0.5, 0.0

def run(xs):
    h = 0.0
    for x in xs:
        h = math.tanh(w * x + u * h + b)
    return h
== solution
import math

w, u, b = 2.0, 6.0, 0.0

def run(xs):
    h = 0.0
    for x in xs:
        h = math.tanh(w * x + u * h + b)
    return h
== tests
check("remembers 1 through silence", run([1] + [0] * 50) > 0.5, True)
check("remembers -1 through silence", run([-1] + [0] * 50) < -0.5, True)
check("later inputs don't overwrite 1", run([1] + [-1] * 20) > 0.5, True)
check("later inputs don't overwrite -1", run([-1] + [1, 0, 1, 1] * 10) < -0.5, True)
== wrong
import math
w, u, b = 2.0, 0.9, 0.0
def run(xs):
    h = 0.0
    for x in xs:
        h = math.tanh(w * x + u * h + b)
    return h
== wrong
import math
w, u, b = 5.0, 2.0, 0.0
def run(xs):
    h = 0.0
    for x in xs:
        h = math.tanh(w * x + u * h + b)
    return h
== hint
Try silence first. What must `u` be so that `tanh(u * h)` doesn't shrink towards 0?
== hint
`u` above 1 keeps a state alive through zeros. Now a later input pushes against it with strength `w`.
== hint
The old state holds with strength about `u`, and a new input pushes with `w`. You need `u` to beat `w` by a comfortable margin, while `w` is still large enough to set the state at the start.
== why
With `u` much larger than `w`, the first input pushes the state near 1 or -1 and it locks there. You've built a memory that ignores new input, which is no good for the next sentence. A network has to learn **when** to keep and when to overwrite.
@end

## Why long sentences hurt

Training an RNN means unrolling it, one copy of the layer per token, and running backprop along the chain. This is **backpropagation through time**. The slope reaching an early token has been multiplied by one factor per step.

Twenty factors of 0.5 leave about 0.000001, so the early word has almost no say in learning (**vanishing**). Twenty factors of 1.5 give over 3,000 (**exploding**, which gradient clipping limits).

**LSTM** and **GRU** networks add **gates**: learned numbers between 0 and 1 that decide how much of the memory to keep and how much to overwrite. A gate held near 1 carries a value across many steps almost unchanged, and the slope travels back along the same path. They help a lot and still have limits.

@quiz An RNN translates short sentences well and long ones badly. Which reason fits best?
- It has too few weights for long input | The same weights run at every step, so length needs no extra ones.
+ Everything read so far has to fit in one state, and slopes from distant words fade during training | Right. Both come from the design: a single carried state, updated step by step.
- Long sentences have words outside the vocabulary | Tokens that can be split into pieces don't run out, and this would hurt short sentences too.
@end

@ask
? Does the model read words?
No. It sees token ids. A long or unusual word may be five tokens, which is one reason models can be bad at spelling.
? Is perplexity the same as accuracy?
No. Accuracy asks only whether the top guess was right. Perplexity uses the probability given to the right token, so being nearly right counts for something.
? Are RNNs still used?
Sometimes, on small devices and for signals that arrive one piece at a time. For language, transformers have largely replaced them.
@end

@card How does BPE build a vocabulary? :: Start with characters and keep merging the most frequent neighbouring pair.
@card What is perplexity? :: e to the power of the average cross-entropy loss. Lower is better.
@card Why do gradients vanish in an RNN? :: The slope reaching an early step is a product of one factor per step, and factors below 1 shrink it fast.
