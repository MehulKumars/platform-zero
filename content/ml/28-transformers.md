---
title: The transformer
goal: Assemble a transformer block and describe how a chat model is made.
min: 30
needs: ml/attention, ml/optimisers, ml/sequences
---
Attention lets a token gather information from earlier tokens. It doesn't do much with what it gathered: the output is only a weighted mix of values. A **transformer** pairs attention with a small ordinary network that works on each token, and then repeats the pair many times.

One repetition is a **block**.

@rule One transformer block
The input x has one vector per token. Each step keeps that shape.

1. `x = x + attention(layer_norm(x))`: tokens exchange information, with the causal mask.
2. `x = x + feed_forward(layer_norm(x))`: each token is processed alone, by the same two layer network.

The **feed-forward** network widens the vector (often about 4 times), applies an activation such as ReLU, and narrows it back.
@end

The `x +` in both lines is the residual connection from the convolution lesson. Each part only has to compute a **change** to the vector, and the slope has a direct path back through all the blocks.

This order, normalising before each part, is called **pre-norm** and is common today. The original 2017 paper normalised after adding, `layer_norm(x + part(x))`. Both are transformers.

@walk text Shapes and parameters for 4 tokens of width 8
== step
| x = 4 rows × 8
One row per token.
== step
| queries, keys, values = 4 × 8 each
| weights in Wq, Wk, Wv, Wo = 4 × 64 = 256
Four matrices of 8 by 8. With 2 heads, each head works with 4 of the 8 numbers, and the count is the same. We leave out biases here.
== step
| attention weights = 4 × 4
| attention output = 4 × 8
The table of weights depends on the number of tokens. The number of learned weights doesn't.
== step
| feed-forward = 8 → 32 → 8
| feed-forward parameters = (8×32 + 32) + (32×8 + 8) = 552
Two ordinary layers, each with weights and biases. It runs on each of the 4 rows separately.
== step
| ask: Each layer norm has one scale and one shift for each of the 8 places. How many parameters do the two have? :: 32 | 16 | 64
| layer norms = 2 × (8 + 8) = 32
| block total = 256 + 552 + 32 = 840
The block gives back 4 rows of 8, so another block can take them.
@end

@predict py The same count for a wider block
width, hidden = 16, 64
attention = 4 * width * width
feed_forward = (width * hidden + hidden) + (hidden * width + width)
norms = 2 * 2 * width

print(attention, feed_forward, norms)
print(attention + feed_forward + norms)
== options
1024 2128 64\n3216
512 1104 32\n1648
1024 2048 64\n3136
== output
1024 2128 64
3216
== why
Doubling the width roughly quadruples the block: 840 became 3,216. Weights in a matrix grow with width times width. The number of tokens appears nowhere.
@end

**Layer normalisation** works on one token's vector at a time. It subtracts the mean of its numbers, divides by their standard deviation, and then applies the learned scale and shift.

@code py Layer norm
`layer_norm(x, scale, shift)` takes one vector. Compute its mean, and the variance (the mean squared distance from the mean). Each output is `(value - mean) / sqrt(variance + 1e-5) * scale + shift`, with that place's scale and shift.
== starter
import math

def layer_norm(x, scale, shift):
    return x
== solution
import math

def layer_norm(x, scale, shift):
    mean = sum(x) / len(x)
    var = sum((v - mean) ** 2 for v in x) / len(x)
    return [(v - mean) / math.sqrt(var + 1e-5) * a + b for v, a, b in zip(x, scale, shift)]
== tests
r = lambda xs: [round(v, 3) for v in xs]
check("mean 0 and spread 1", r(layer_norm([1, 3], [1, 1], [0, 0])), [-1.0, 1.0])
check("the size of the input is removed", r(layer_norm([100, 300], [1, 1], [0, 0])), [-1.0, 1.0])
check("scale and shift apply per place", r(layer_norm([1, 3], [2, 3], [10, 20])), [8.0, 23.0])
check("equal values don't divide by zero", r(layer_norm([5, 5, 5], [1, 1, 1], [0, 0, 0])), [0.0, 0.0, 0.0])
== wrong
import math
def layer_norm(x, scale, shift):
    mean = sum(x) / len(x)
    var = sum((v - mean) ** 2 for v in x) / len(x)
    return [(v - mean) / (var + 1e-5) * a + b for v, a, b in zip(x, scale, shift)]
== hint
Two numbers describe the whole vector: its mean and its variance. Work them out before the output.
== hint
Divide by the square root of the variance plus the small constant.
== why
The variance alone is in squared units. Its square root, the standard deviation, is what brings the spread to 1.
@end

## From token ids to the next token

@order py Put the forward pass in order
== lines
print("look up an embedding for each token id")
print("add information about position")
print("run the stack of blocks")
print("apply a final layer norm")
print("project each vector to one score per vocabulary token")
print("softmax, then sample a token")
== extra
print("look up the answer in the stored training text")
print("update the weights from the user's message")
== output
look up an embedding for each token id
add information about position
run the stack of blocks
apply a final layer norm
project each vector to one score per vocabulary token
softmax, then sample a token
== why
No step searches stored text, and no weight changes while the model is being used. The last layer norm is part of the pre-norm design. The **projection** is one matrix that turns a vector of the model's width into as many scores as there are tokens in the vocabulary.
@end

Training uses the sequences lesson unchanged: the targets are the input moved along by one, and the loss is cross-entropy. Because of the causal mask, position 1 predicts token 2 while position 2 predicts token 3, all in **one pass**. A 1,000 token text gives 999 predictions to learn from at once.

@why Why this design took over
A recurrent network has to process tokens one after another, so training couldn't use thousands of processors on one sentence. Dropping recurrence made every position computable at once. Residual connections and normalisation then let people stack dozens of blocks and still train them.

The price is attention's cost, which grows with the square of the length. That's one reason a model has a **context window**, a maximum number of tokens it can take at once.
@end

The paper introduced the design for translation, with two stacks. An **encoder** reads the source sentence with no mask, and a **decoder** writes the translation, masked, with cross-attention into the encoder's output. Encoder only models are used to classify and embed text. Decoder only models generate, and most chat models are of this kind.

@code py The generation loop
`model(window)` returns one score per token id for the **next** token after the ids in `window`. Write `generate(model, ids, n, context, end)`: add up to `n` tokens, always taking the highest score. The model may only be given the last `context` ids. Stop after adding `end`. Return all the ids, and leave the input list as it was.
== starter
def generate(model, ids, n, context, end):
    return ids
== solution
def generate(model, ids, n, context, end):
    out = list(ids)
    for _ in range(n):
        scores = model(out[-context:])
        best = scores.index(max(scores))
        out.append(best)
        if best == end:
            break
    return out
== tests
def count_up(window):
    assert len(window) <= 3, "the model was given more than its context window"
    s = [0] * 10
    s[(window[-1] + 1) % 10] = 1
    return s
def total(window):
    s = [0] * 10
    s[sum(window) % 10] = 1
    return s
prompt = [1, 2]
check("adds n tokens", generate(count_up, prompt, 3, 3, 9), [1, 2, 3, 4, 5])
check("the prompt is left alone", prompt, [1, 2])
check("stops at the end token", generate(count_up, [6], 50, 3, 9), [6, 7, 8, 9])
check("only the last ids are seen", generate(total, [7, 1, 2], 2, 2, 0), [7, 1, 2, 3, 5])
== wrong
def generate(model, ids, n, context, end):
    out = list(ids)
    for _ in range(n):
        scores = model(out[-context:])
        out.append(scores.index(max(scores)))
    return out
== wrong
def generate(model, ids, n, context, end):
    scores = model(ids[-context:])
    return ids + [scores.index(max(scores))] * n
== hint
Each new token is part of the input for the next one, so call the model inside the loop.
== hint
`out[-context:]` is the last `context` items. `scores.index(max(scores))` is the id with the highest score.
== why
A chat reply is this loop: one full pass per token (with the KV cache making each pass cheaper), until the model picks its end token or hits a limit. Real systems usually sample from the probabilities instead of always taking the top one.
@end

## From text predictor to assistant

**Pretraining** is next token prediction on an enormous amount of text. The result continues text. Give it a question and it may answer, or may write five more questions, because both happen in real documents.

**Post-training** turns it into an assistant. First it's trained further on examples of good conversations (demonstrations). Then it's adjusted using **preferences**: people, or other models, say which of two answers is better, and training makes the better kind more likely.

Adapting a large model to your own task is called **fine-tuning**. **LoRA** makes it cheap: the original weights are frozen, and beside a big matrix you train two thin ones whose product is added to it. For a 1,000 by 1,000 matrix, that's a million frozen weights. With thin matrices of 1,000 by 8 and 8 by 1,000, you train 16,000.

@sort Which stage does each belong to?
== buckets
Pretraining
Post-training
Using the finished model
== items
1 Predicting the next token on a huge collection of web pages and books | This is where most of the knowledge of language and the world comes from.
2 Training on example conversations written to show good answers | Demonstrations teach the form of being an assistant.
2 Making the preferred one of two answers more likely | Preference training shapes behaviour.
3 You paste a contract into the chat and ask about clause 4 | The text is in the context window. No weight changes.
3 Picking the next token from the probabilities | That's generation.
@end

A model's knowledge comes from weights set during training, so it has a **training cutoff**: it can't know of later events unless they're put into its context. Telling it something in a chat changes the context, and the weights stay as they were. A company may later train on stored conversations, but that's a separate training run.

@quiz You ask a model for the source of a quote, and it gives an author, a book and a page. The book doesn't exist. What happened?
- It looked in its database and picked the wrong row | There's no database of facts inside, only weights that produce probabilities.
+ It produced likely looking tokens, and nothing in that process checks them against the world | Right. A made up reference has the shape of a real one, which is what the weights are good at.
- Someone trained it to lie | No deliberate training is needed. Plausible and false can both score highly.
@end

@open In an interview you're asked: "Why do language models hallucinate, and what would you do about it in a product?" Answer in a few sentences.
== model
The model is trained to give high probability to the text that comes next, so it produces what's plausible. Its parameters aren't a list of checked facts, and where its training says little, it can still write a fluent, specific, wrong answer. Post-training can make it say "I don't know" more often, but doesn't remove the problem. In a product I'd put the relevant documents into the context and ask it to answer from them with references, check those references in code, let it say it doesn't know, measure the error rate on real questions, and keep a person in the loop where a wrong answer is costly.
== rubric
- Explains that generation picks plausible tokens, with no built in fact check
- Says parameters aren't a database
- Proposes grounding in supplied documents and checking the output
- Mentions measuring the error rate, or a person checking where mistakes matter
@end

@deep Mixture of experts, images and real code
In a **mixture of experts**, a block has several feed-forward networks and a small router that sends each token to a few of them. The model has many parameters and uses only part of them per token.

Images fit the same design. A **vision transformer** cuts a picture into small square patches, turns each into a vector, and treats them as tokens.

With PyTorch on your own machine, `nn.TransformerEncoderLayer(d_model=8, nhead=2, dim_feedforward=32, norm_first=True, batch_first=True)` builds a block like the one above. It adds biases to attention too, so its parameter count is a little higher than 840. It can't run on this page.
@end

@ask
? How big are the models I use?
Makers of open models publish the numbers, from under a billion to hundreds of billions of parameters. Several companies don't publish sizes for their closed models, so treat figures you read about those as guesses.
? Where are the facts stored?
Spread across the weights. You can't open the model and edit one fact the way you'd edit a row in a table.
? Is a transformer only for text?
No. Anything you can cut into a sequence of vectors will do: image patches, pieces of audio, moves in a game.
@end

@card What are the two parts of a transformer block? :: Attention, where tokens share information, and a feed-forward network applied to each token. Both have a residual connection and layer norm.
@card What does pretraining produce? :: A model that continues text. Post-training on demonstrations and preferences makes it an assistant.
@card Does a chat model learn from your conversation? :: No. The conversation sits in the context window and the weights don't change.
@card What does LoRA train? :: Two thin matrices whose product is added to a frozen large one.
