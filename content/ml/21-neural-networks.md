---
title: Neurons and layers
goal: Compute a network's forward pass and solve a problem no straight line can.
min: 30
needs: ml/logistic-regression
---
A lift's warning light should come on when exactly one of its two doors reports "open". Both closed is fine, both open is fine, one without the other means something is stuck. With inputs `a` and `b` as 0 or 1, the wanted output is 0, 1, 1, 0. This is called **XOR**, for "one or the other but not both".

Logistic regression can't learn it. It says yes where `w1 × a + w2 × b + b0` is above 0, which is one side of a straight line, and no line puts (0, 1) and (1, 0) on one side with (0, 0) and (1, 1) on the other. You can prove that with the four cases: you'd need `b0 ≤ 0`, `w1 + b0 > 0`, `w2 + b0 > 0` and `w1 + w2 + b0 ≤ 0`. Adding the middle two gives `w1 + w2 + 2 × b0 > 0`, so `w1 + w2 + b0 > -b0`, which is 0 or more. That contradicts the last one.

You could add the column `a × b` by hand. A **neural network** learns columns like that for itself.

## One neuron

A **neuron** does two things. It takes a weighted sum of its inputs plus a bias, which you know from regression. Then it puts that number through an **activation function**.

```math
z = w_1 x_1 + w_2 x_2 + b \qquad \text{output} = f(z)
```

The `x`s are inputs, the `w`s weights, `b` the bias and `f` the activation. The most used activation is **ReLU**: keep a positive number, turn a negative one into 0. In Python, `max(0, z)`. With the sigmoid as `f`, one neuron is exactly logistic regression.

Now feed two neurons the same inputs and add up their answers with weights.

@walk text Two neurons solve XOR
Neuron h1 is relu(a + b). Neuron h2 is relu(a + b - 1). The output is h1 - 2 × h2.
== step
| (a, b) = (0, 0)
| h1 = 0
| h2 = 0
| output = 0
h2 gets 0 + 0 - 1 = -1, which ReLU turns into 0.
== step
| (a, b) = (0, 1)
| h1 = 1
| h2 = 0
| output = 1
h1 sees a sum of 1. h2 gets 1 - 1 = 0.
== step
| (a, b) = (1, 0)
| output = 1
The sum is 1 again, so the neurons can't tell this from the last case, and don't need to.
== step
| (a, b) = (1, 1)
| h1 = 2
| h2 = 1
| ask: What is the output now? :: 0 | 2 | 4
h1 gets 2 and h2 gets 2 - 1 = 1.
== step
| output = 0
2 - 2 × 1 = 0. The second neuron only wakes up when both doors are open, and it cancels what the first one said.
@end

The two middle neurons make two new numbers out of `a` and `b`. Plot each case using **those** as the axes and see what happened to the four points.

@viz The same four cases, in new coordinates
The two colours are the two wanted answers.
== draw
cases = [(0, 0), (0, 1), (1, 0), (1, 1)]
group = lambda a, b: "b" if a != b else "a"
show(plot(points=[(a, b, group(a, b)) for a, b in cases], box=(-0.5, 2.5, -0.5, 1.5), x="a", y="b"), note="The inputs. The two answers sit on opposite corners, and no straight line separates them.")
relu = lambda z: max(0, z)
moved = [(relu(a + b), relu(a + b - 1), group(a, b)) for a, b in cases]
show(plot(points=moved, box=(-0.5, 2.5, -0.5, 1.5), x="h1", y="h2"), note="Each case moved to (h1, h2). The two cases with answer 1 now land on the **same spot**.", ask=("Can a straight line separate the colours now?", ["yes", "no"]))
show(plot(points=moved, lines=[[(0.5, 0), (2.5, 1)]], box=(-0.5, 2.5, -0.5, 1.5), x="h1", y="h2"), note="Yes. The line h1 - 2 × h2 = 0.5 has the answer 1 points on one side and the others on the other. The output neuron draws it.")
@end

That's the whole trick. Early neurons rearrange the data so that a later, straight boundary is enough.

@predict py What does this network answer for each pair?
def relu(z):
    return max(0, z)

for a, b in [(0, 0), (0, 1), (1, 0), (1, 1)]:
    h1 = relu(a - b)
    h2 = relu(b - a)
    print(a, b, h1 + h2)
== output
0 0 0
0 1 1
1 0 1
1 1 0
== why
`h1` fires only when `a` is on and `b` is off, `h2` only for the reverse. Adding them is XOR again, with different weights. A network usually has many weight settings that give the same answers.
@end

## Layers

Neurons that read the same inputs form a **layer**. The inputs go in, the middle layers are **hidden layers**, and the last one is the **output layer**. Running the inputs through to the output is the **forward pass**.

A layer with 3 inputs and 2 neurons needs 2 rows of 3 weights, and 2 biases. That table is the **weight matrix**: one row per neuron (output), one column per input.

@rule One layer
1. For each neuron: dot its row of weights with the inputs, then add its bias.
2. Apply the activation to each result.
3. The list of results is the next layer's input. Its length must equal the number of columns in the next weight matrix.

A layer has `inputs × outputs + outputs` parameters: the weights, then the biases.
@end

A network with 3 inputs, a hidden layer of 4 and 1 output has 3 × 4 + 4 = 16 parameters in the first layer and 4 × 1 + 1 = 5 in the second, 21 in all.

@code py One layer
`weights` has one row per neuron. Apply `activation` to each neuron's sum.
== starter
def layer(inputs, weights, biases, activation):
    pass
== solution
def layer(inputs, weights, biases, activation):
    return [activation(sum(w * x for w, x in zip(row, inputs)) + b) for row, b in zip(weights, biases)]
== tests
relu = lambda z: max(0, z)
same = lambda z: z
check("two neurons, three inputs", layer([1, 2, 3], [[1, 0, 0], [0, 1, 1]], [10, 0], same), [11, 5])
check("relu cuts off negatives", layer([1, 1], [[1, 1], [-1, -1]], [0, 0], relu), [2, 0])
check("the bias is added before the activation", layer([1], [[1]], [-5], relu), [0])
check("one output per row of weights", len(layer([1, 2], [[0, 0]] * 5, [0] * 5, same)), 5)
== wrong
def layer(inputs, weights, biases, activation):
    return [activation(sum(w * x for w, x in zip(row, inputs))) + b for row, b in zip(weights, biases)]
== hint
Loop over the rows of weights together with their biases, using `zip`.
== hint
For each: `activation(sum(w * x for w, x in zip(row, inputs)) + b)`.
== why
The order matters: sum, add the bias, then activate. The bias sets **where** the neuron switches on. Added afterwards, it would only shift the output up or down.
@end

## Why the activation is needed

Take two layers with no activation, one input each. The first gives `h = 2x + 1`, the second `y = 3h - 4`. Substituting, `y = 3(2x + 1) - 4 = 6x - 1`. Two layers have become one line.

This always happens: weighted sums of weighted sums are still weighted sums. A hundred layers without activations can do nothing that one can't. The bend in ReLU is what stops the layers folding together.

@quiz A teammate removes every ReLU "to speed up training" from a 5 layer network. What can it now compute?
- The same as before, a bit less accurately | It loses more than accuracy. A whole family of shapes is gone.
+ Only what a single linear layer can: a straight boundary or a flat surface | The five weight matrices combine into one, so XOR is out of reach again.
- Nothing, the program crashes | The arithmetic still runs. That's why this bug is hard to notice.
@end

Three activations cover most of what you'll read:

| Name | Gives | Used |
|---|---|---|
| ReLU | 0 below zero, `z` above | the default in hidden layers |
| tanh | between -1 and 1, 0 at 0 | some hidden layers |
| sigmoid | between 0 and 1 | yes or no output |

The **output** layer is chosen by the task. To predict a number, use no activation. For yes or no, a sigmoid. For one of many classes, softmax.

@code py The whole forward pass
`network` is a list of layers, each a tuple `(weights, biases)`. Use ReLU on every layer except the last, which has no activation.
== starter
def forward(inputs, network):
    pass
== solution
def forward(inputs, network):
    values = inputs
    for i, (weights, biases) in enumerate(network):
        sums = [sum(w * x for w, x in zip(row, values)) + b for row, b in zip(weights, biases)]
        last = i == len(network) - 1
        values = sums if last else [max(0, z) for z in sums]
    return values
== tests
xor = [([[1, 1], [1, 1]], [0, -1]), ([[1, -2]], [0])]
check("solves XOR", [forward([a, b], xor)[0] for a, b in [(0, 0), (0, 1), (1, 0), (1, 1)]], [0, 1, 1, 0])
check("the last layer can be negative", forward([3], [([[1]], [0]), ([[-1]], [0])]), [-3])
check("three layers", forward([2], [([[1], [-1]], [0, 0]), ([[1, 1]], [0]), ([[10]], [1])]), [21])
== wrong
def forward(inputs, network):
    values = inputs
    for weights, biases in network:
        values = [max(0, sum(w * x for w, x in zip(row, values)) + b) for row, b in zip(weights, biases)]
    return values
== wrong
def forward(inputs, network):
    values = inputs
    for weights, biases in network:
        values = [sum(w * x for w, x in zip(row, values)) + b for row, b in zip(weights, biases)]
    return values
== hint
Keep a `values` list that starts as the inputs, and replace it once per layer.
== hint
`enumerate(network)` tells you which layer you're on. The last one has index `len(network) - 1`.
== why
ReLU on the output would make negative predictions impossible, a quiet bug when predicting something like a temperature change.
@end

@quiz How many parameters does a network with 10 inputs, two hidden layers of 8 neurons each, and 3 outputs have?
- 168 | That counts the weights (80 + 64 + 24) and forgets the biases.
+ 187 | 10 × 8 + 8 = 88, then 8 × 8 + 8 = 72, then 8 × 3 + 3 = 27.
- 29 | That's the number of values flowing through: 10 + 8 + 8 + 3.
- 1920 | The layer sizes are multiplied in neighbouring pairs, not all together.
@end

## Setting weights yourself

Usually training finds the weights, which is the next lesson. Setting them by hand once shows you what a hidden layer is for. A sigmoid with large weights acts almost like a switch: `sigmoid(20 × (x - 1))` is near 0 left of 1 and near 1 right of it.

@code py Carve out a box
A parking sensor should fire only when a point is inside the square where `x` is between 1 and 3 and `y` is between 1 and 3. Fill in a hidden layer of four neurons and an output neuron, all sigmoid. Return `(weights, biases)` for each of the two layers.
== starter
import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z)) if z >= 0 else math.exp(z) / (1 + math.exp(z))

def layer(inputs, weights, biases):
    return [sigmoid(sum(w * x for w, x in zip(row, inputs)) + b) for row, b in zip(weights, biases)]

def box_network():
    hidden = ([[20, 0], [0, 0], [0, 0], [0, 0]], [-20, 0, 0, 0])
    output = ([[0, 0, 0, 0]], [0])
    return hidden, output
== solution
import math

def sigmoid(z):
    return 1 / (1 + math.exp(-z)) if z >= 0 else math.exp(z) / (1 + math.exp(z))

def layer(inputs, weights, biases):
    return [sigmoid(sum(w * x for w, x in zip(row, inputs)) + b) for row, b in zip(weights, biases)]

def box_network():
    hidden = ([[20, 0], [-20, 0], [0, 20], [0, -20]], [-20, 60, -20, 60])
    output = ([[20, 20, 20, 20]], [-70])
    return hidden, output
== tests
def fire(x, y):
    hidden, output = box_network()
    return layer(layer([x, y], *hidden), *output)[0]
check("fires in the middle", fire(2, 2) > 0.9, True)
check("fires near the corners inside", [fire(x, y) > 0.9 for x, y in [(1.3, 1.3), (2.7, 2.7), (1.3, 2.7)]], [True, True, True])
check("quiet left and right", [fire(0.7, 2) < 0.1, fire(3.3, 2) < 0.1], [True, True])
check("quiet below and above", [fire(2, 0.7) < 0.1, fire(2, 3.3) < 0.1], [True, True])
check("quiet far away", [fire(x, y) < 0.1 for x, y in [(2, 9), (9, 2), (0, 0)]], [True, True, True])
== wrong
import math
def sigmoid(z):
    return 1 / (1 + math.exp(-z)) if z >= 0 else math.exp(z) / (1 + math.exp(z))
def layer(inputs, weights, biases):
    return [sigmoid(sum(w * x for w, x in zip(row, inputs)) + b) for row, b in zip(weights, biases)]
def box_network():
    hidden = ([[20, 0], [-20, 0], [0, 20], [0, -20]], [-20, 60, -20, 60])
    output = ([[20, 20, 20, 20]], [-50])
    return hidden, output
== hint
Give each hidden neuron one side of the box. The first is already "x is above 1".
== hint
"x is below 3" is `sigmoid(20 × (3 - x))`, so its weights are `[-20, 0]` and its bias 60.
== hint
The output must fire only when all four are on. With weights of 20 each, the sum is about 80 when four are on and 60 when three are. Put the switch point between.
== why
Each hidden neuron draws one straight edge. The output neuron is an AND of the four. With a bias of -50 instead of -70 it would fire with three sides satisfied, which includes long strips outside the box. More neurons could draw more edges and so more complicated shapes, which is the reason wide networks can fit so much.
@end

## Starting weights

Training starts from some weights, and all zeros is a trap. Two neurons in a layer with identical weights get identical inputs, give identical outputs and are corrected identically, so they stay identical for ever. A layer of 100 then behaves like one neuron.

So weights start as small **random** numbers, and biases can start at 0. The right size depends on how many inputs a neuron has, its **fan-in**: more inputs make a bigger sum. For ReLU layers the usual choice, known as He initialisation, draws from a normal (bell shaped) distribution with standard deviation \( \sqrt{2 / \text{fan-in}} \).

@why Why stack layers at all
One hidden layer that's wide enough can get as close as you like to any continuous function on a bounded range. That's a statement about what weights **exist**. It doesn't promise that training finds them, that the width is practical, or that the result is right on new data.

Deeper networks can build features out of features, such as edges, then shapes, then objects in images, and in practice this often needs far fewer neurons than one very wide layer.
@end

@open A friend says, "A neural network works like a brain, so it understands the data." Answer in a few sentences.
== model
The name comes from a loose idea about brain cells, but what runs is arithmetic: multiply by weights, add, apply a simple function, repeat. Real neurons are far more complicated, with timing and many kinds of cell that this model leaves out. A network adjusts its numbers to reduce a loss on examples. It can do that very well and still rely on something silly, such as the background of a photo, so I'd test it on new and unusual data and not assume it understands.
== rubric
- Says what a neuron computes
- Says the brain comparison is loose
- Says fitting the data doesn't show understanding
- Suggests testing on new or unusual cases
@end

On your own machine you'd write a layer as one matrix multiplication with NumPy, or use a library such as PyTorch. Neither runs on this site.

```py
import numpy as np
h = np.maximum(0, W1 @ x + b1)   # W1 has shape (outputs, inputs)
y = W2 @ h + b2
```

@ask
? How many layers and neurons should I use?
There's no formula. Start small, check that it can fit the training data, then adjust using validation scores. For tables of mixed columns, try boosted trees first.
? Is "deep learning" something different?
It's this, with many layers. Larger versions add structure, such as the shared filters for images that come in a later lesson.
? What if a ReLU neuron is always 0?
Then it passes nothing on and, as you'll see next, gets no correction either. It's called a dead ReLU, and too large a learning rate is a common cause.
@end

@card What does one neuron compute? :: A weighted sum of its inputs plus a bias, then an activation function.
@card Why does a network need activation functions? :: Without them, any number of layers combine into a single linear layer.
@card Why not start all weights at zero? :: Neurons in a layer would get the same corrections and stay identical.
