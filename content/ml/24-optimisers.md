---
title: Making training work
goal: Train a network with a sound recipe, and find out why it fails when it does.
min: 30
needs: ml/gradients, ml/overfitting
---
Gradient descent has one rule: `w = w - lr * g`, where `g` is the slope for that weight. Watch what it does when the loss is steep in one direction and nearly flat in the other.

@viz A narrow valley
The loss is (x² + 25y²) / 2, lowest at (0, 0). It rises 25 times faster along y than along x.
== draw
def grad(p):
    return [p[0], 25 * p[1]]
def path(step, state, n):
    p, out = [10.0, 1.0], [(10.0, 1.0)]
    for t in range(1, n + 1):
        p = step(p, grad(p), state, t)
        out.append((p[0], p[1]))
    return out
def plain(p, g, s, t):
    return [p[i] - 0.07 * g[i] for i in range(2)]
def momentum(p, g, s, t):
    s["v"] = [0.8 * s["v"][i] - 0.03 * g[i] for i in range(2)]
    return [p[i] + s["v"][i] for i in range(2)]
box = (-2, 11, -1.2, 1.2)
a = path(plain, {}, 25)
for n in (1, 3, 8, 25):
    show(plot(lines=[(a[:n + 1], "plain", "hi")], x="x", y="y", box=box), note=f"After {n} step{'s' if n > 1 else ''} of plain descent with lr 0.07: x = {a[n][0]:.2f}, y = {a[n][1]:.3f}." + (" y jumps to the other side every time, while x creeps." if n < 25 else " y has settled, but x is still far from 0."))
b = path(momentum, {"v": [0.0, 0.0]}, 25)
show(plot(lines=[(a, "plain"), (b, "momentum", "hi")], x="x", y="y", box=box), note=f"The same start with momentum (lr 0.03, keeping 0.8 of the last move). After 25 steps x = {b[25][0]:.2f} and y = {b[25][1]:.3f}. It covers far more ground along x, enough to have gone a little past 0.")
@end

The steep direction limits the learning rate: at 0.08 y jumps from side to side for ever, and above that it flies further out each step. The flat direction then has to live with that small rate, so it crawls.

## Momentum remembers the last move

**Momentum** keeps a velocity `v` for each weight, which is mostly the previous move plus a new push from the slope.

@rule Momentum
At each step, for every weight:

```math
v \leftarrow \beta v - \text{lr} \cdot g \qquad w \leftarrow w + v
```

`v` starts at 0. `g` is the current slope. β (the Greek letter beta) is how much of the last move is kept, usually 0.9. The arrow means "becomes".
@end

With numbers: the slope is 2 twice in a row, lr is 0.1 and β is 0.9. The first move is -0.2. The second is 0.9 × -0.2 - 0.2 = -0.38, nearly twice as far. Where the slope keeps its sign, moves build up. Where it flips every step, as y does in the valley, the pushes partly cancel.

@predict py Three steps, and the slope turns round
v, w = 0.0, 1.0
for g in [4, 4, -4]:
    v = 0.5 * v - 0.25 * g
    w = w + v
    print(v, w)
== options
-1.0 0.0\n-1.5 -1.5\n0.25 -1.25
-1.0 0.0\n-1.0 -1.0\n1.0 0.0
-1.0 0.0\n-1.5 -1.5\n1.0 -0.5
== output
-1.0 0.0
-1.5 -1.5
0.25 -1.25
== why
The second move is half the first move (-0.5) plus another -1. On the third step the slope points the other way and the push is +1, but half of the old move, -0.75, is still there. The result is a small move of 0.25.
== step
| g = 4
| v = -1.0
| w = 0.0
Nothing to remember yet: 0.5 × 0 - 0.25 × 4.
== step
| g = 4
| v = -1.5
| w = -1.5
0.5 × -1.0 - 0.25 × 4. The moves build up.
== step
| g = -4
| v = 0.25
| w = -1.25
0.5 × -1.5 - 0.25 × -4 = -0.75 + 1.
@end

## Adam gives each weight its own step size

In one network, some weights get slopes near 100 and others near 0.001. One learning rate can't suit both. **Adam** tracks two running averages for each weight: `m`, of the slope (which way), and `s`, of the slope squared (how big slopes have been).

A running average here means: keep most of the old value and mix in a little of the new one. With 0.9, the new `m` is 0.9 × old `m` + 0.1 × `g`.

Both start at 0, so early on they're too small. After one slope of 4, `m` is only 0.4. Dividing by 1 - 0.9 gives back 4. After t steps the divisor is 1 - 0.9 to the power t, which grows towards 1.

@rule Adam, step number t (starting at 1)
```math
\begin{aligned}
m &\leftarrow \beta_1 m + (1-\beta_1)\, g \\
s &\leftarrow \beta_2 s + (1-\beta_2)\, g^2 \\
\hat m &= m / (1-\beta_1^t) \qquad \hat s = s / (1-\beta_2^t) \\
w &\leftarrow w - \text{lr} \cdot \hat m / (\sqrt{\hat s} + \epsilon)
\end{aligned}
```

The hats mark the corrected averages. ε (epsilon) is a tiny number that prevents division by 0. The defaults that Adam's authors proposed are lr 0.001, β1 0.9, β2 0.999 and ε 0.00000001.
@end

@walk text Two Adam steps, with slope 4 and then 2
== step
| g = 4
| m = 0.4
| s = 0.016
Both averages start at 0. m = 0.1 × 4, and s = 0.001 × 16.
== step
| m corrected = 4
| s corrected = 16
Divide m by 1 - 0.9 = 0.1, and s by 1 - 0.999 = 0.001.
== step
| ask: The square root of 16 is 4. How far does w move? :: about lr | about 4 × lr | about 16 × lr
| move = lr × 4 / 4 = lr
The first step has size lr whatever the slope was. A slope of 400 would give 400 / 400.
== step
| g = 2
| m = 0.56
| s = 0.019984
m = 0.9 × 0.4 + 0.1 × 2, and s = 0.999 × 0.016 + 0.001 × 4.
== step
| m corrected = 2.947
| s corrected = 9.997
| move = lr × 2.947 / 3.162 = 0.932 × lr
Now divide by 1 - 0.81 = 0.19 and 1 - 0.998001 = 0.001999. The slope halved, but the step is nearly as long as before.
@end

@why Why divide by the size of past slopes
Dividing a slope by its own typical size cancels its units. A weight whose slopes are always tiny still moves about lr per step, and one with huge slopes doesn't leap. You get far less tuning of the learning rate per problem.

The cost is two extra numbers stored for every weight. And Adam isn't best everywhere: plain descent with momentum is still used and can end up with a model that does better on new data, so people compare on validation data.
@end

@code py Write one Adam step
`adam(w, g, m, s, t, lr)` gets lists of weights, slopes and the two averages. Return three new lists: `w`, `m`, `s`. Use β1 = 0.9, β2 = 0.999, ε = 1e-8. `t` is 1 on the first step.
== starter
import math

def adam(w, g, m, s, t, lr):
    return w, m, s
== solution
import math

def adam(w, g, m, s, t, lr):
    new_w, new_m, new_s = [], [], []
    for i in range(len(w)):
        mi = 0.9 * m[i] + 0.1 * g[i]
        si = 0.999 * s[i] + 0.001 * g[i] ** 2
        m_hat = mi / (1 - 0.9 ** t)
        s_hat = si / (1 - 0.999 ** t)
        new_w.append(w[i] - lr * m_hat / (math.sqrt(s_hat) + 1e-8))
        new_m.append(mi)
        new_s.append(si)
    return new_w, new_m, new_s
== tests
r = lambda xs: [round(x, 4) for x in xs]
w1, m1, s1 = adam([1.0, 1.0], [4, -400], [0, 0], [0, 0], 1, 0.1)
check("the first step is about lr, whatever the slope", r(w1), [0.9, 1.1])
check("the stored m is not corrected", r(m1), [0.4, -40.0])
check("the stored s is not corrected", r(s1), [0.016, 160.0])
w2, m2, s2 = adam(w1, [2, -200], m1, s1, 2, 0.1)
check("the second step", r(w2), [0.8068, 1.1932])
== wrong
import math
def adam(w, g, m, s, t, lr):
    m2 = [0.9 * a + 0.1 * b for a, b in zip(m, g)]
    s2 = [0.999 * a + 0.001 * b * b for a, b in zip(s, g)]
    return [x - lr * a / (math.sqrt(b) + 1e-8) for x, a, b in zip(w, m2, s2)], m2, s2
== wrong
import math
def adam(w, g, m, s, t, lr):
    m2 = [(0.9 * a + 0.1 * b) / (1 - 0.9 ** t) for a, b in zip(m, g)]
    s2 = [(0.999 * a + 0.001 * b * b) / (1 - 0.999 ** t) for a, b in zip(s, g)]
    return [x - lr * a / (math.sqrt(b) + 1e-8) for x, a, b in zip(w, m2, s2)], m2, s2
== hint
Work through the weights one at a time. Each has its own `m` and `s`.
== hint
Keep two sets of names: the averages you return, and the corrected ones you use only for this step.
== hint
`m_hat = mi / (1 - 0.9 ** t)`, and the same for `s` with 0.999.
== why
The corrected values are used once and thrown away. Saving them back would correct the same average again on the next step, and it would drift further off each time.
@end

One more piece. **Weight decay** shrinks every weight a little at each step, to keep weights small (that's regularisation). With plain descent this is the same, apart from scaling, as adding a squared weight penalty (L2) to the loss. Inside Adam it isn't, because the penalty's slope gets divided by `sqrt(s)` too. **AdamW** takes the shrinking step separately, `w = w - lr * decay * w`, and is the usual choice today for large networks.

## The other settings

**Learning rate schedule.** The rate often changes during training. It **warms up** from near 0 over the first steps, while the averages and the random weights settle, and then **decays**, so the last steps are fine adjustments.

**Batch size**, the number of examples per step. A small batch gives a noisy slope but a cheap step. A large one is steadier and uses hardware well, but costs more per step.

**Dropout** fights overfitting. During training, each hidden value is set to 0 with some probability, say one half, so the network can't lean on any one of them. The survivors are divided by the keep probability (1 - the drop probability), which keeps the average the same. When you use the model, dropout is off and nothing is scaled.

@code py Dropout
`dropout(values, keep, training, rng)`: when training, each value survives if `rng.random() < keep`, and survivors are divided by `keep`. Others become 0. When not training, return the values unchanged.
== starter
def dropout(values, keep, training, rng):
    return values
== solution
def dropout(values, keep, training, rng):
    if not training:
        return list(values)
    return [v / keep if rng.random() < keep else 0.0 for v in values]
== tests
import random
rng = random.Random(1)
out = dropout([1.0] * 10000, 0.8, True, rng)
check("about 80 in 100 survive", 7800 < sum(1 for v in out if v) < 8200, True)
check("survivors are scaled up", round(max(out), 4), 1.25)
check("the average stays near 1", abs(sum(out) / len(out) - 1) < 0.03, True)
check("off at test time", dropout([1.0, 2.0, 3.0], 0.5, False, rng), [1.0, 2.0, 3.0])
== wrong
def dropout(values, keep, training, rng):
    return [v if rng.random() < keep else 0.0 for v in values]
== wrong
def dropout(values, keep, training, rng):
    return [v / keep if rng.random() < keep else 0.0 for v in values]
== hint
Deal with `training == False` first.
== hint
One random number per value: `v / keep if rng.random() < keep else 0.0`.
== why
Without the division, the next layer would see smaller values on average in training than in use.
@end

@spot py A model gives a different answer every time you ask about the same photo. Which line is wrong?
== code
def predict(net, x):
    h = relu(layer(net.hidden, x))  ~~ the hidden layer, used the same way in training
    h = dropout(h, 0.5, True, net.rng)  #!!
    z = layer(net.output, h)  ~~ raw scores, as they should be
    return softmax(z)  ~~ turns scores into probabilities, with nothing random in it
== why
`predict` runs dropout with `training` set to `True`, so random values are zeroed on every call. Libraries have a switch for this. In PyTorch you call `model.eval()` before predicting and `model.train()` before training again.
@end

**Normalisation** keeps the values flowing between layers in a steady range. It subtracts a mean, divides by a standard deviation, and then applies a learned scale and shift. **Batch normalisation** takes the mean over the examples in the batch, separately for each value, and switches to stored averages at test time. **Layer normalisation** takes the mean over the values of one example, so it behaves the same in training and in use.

**Gradient clipping** handles exploding slopes. Measure the length of the whole list of slopes (square each, add, take the root). If it's above a limit such as 1, scale all of them down so the length equals the limit. The direction stays the same.

## Check before you train

A broken network rarely crashes. It trains badly and shows no error. So test it in this order, cheapest first.

@rule Checks before a long run
1. **Look at the data.** Print a few examples with their labels, after all preparation.
2. **Initial loss.** With k balanced classes and fresh weights, each class gets about 1/k, so the loss should be near ln(k), the natural log of k: 0.69 for 2 classes, 2.30 for 10.
3. **Gradient check.** Compare your backward pass with nudged slopes on a few weights.
4. **Overfit 20 examples.** With no dropout or decay, the loss should go to nearly 0. If it can't, there's a bug or the model is too small.
5. **Then train on everything**, watching training and validation loss, and change one setting at a time.
@end

@quiz Your 10 class classifier starts with a loss of 14, before any training. What does that tell you?
- Nothing, training will bring it down | A fresh network should be unsure, giving about 2.30. Far above that means it's confidently wrong before learning anything.
+ Something is off at the start, such as huge initial weights or unscaled inputs | Right. Large scores make softmax near certain, mostly of the wrong class. Fix that before tuning anything.
- The learning rate is too high | No step has been taken yet, so the learning rate hasn't played any part.
@end

@code py Fix the broken training run
This network has 2 inputs, 8 hidden tanh units and 1 sigmoid output. It should learn two interleaved spirals. The loss sticks near 0.69 or jumps about, and no error appears. There are **three** bugs, all inside `make_weights` and `train`. Find and fix them.
== starter
import math, random

def spirals(n=30):
    data = []
    for k in range(n):
        r = 0.2 + 0.8 * k / n
        a = 4.0 * k / n
        data.append(([r * math.cos(a), r * math.sin(a)], 1))
        data.append(([-r * math.cos(a), -r * math.sin(a)], 0))
    return data

def make_weights(rng):
    hidden = [[0.0, 0.0, 0.0] for _ in range(8)]   # two weights and a bias each
    out = [0.0] * 9                                # eight weights and a bias
    return hidden, out

def forward(hidden, out, x):
    h = [math.tanh(u[0] * x[0] + u[1] * x[1] + u[2]) for u in hidden]
    z = sum(w * v for w, v in zip(out, h)) + out[8]
    return h, 1 / (1 + math.exp(-z))

def loss(hidden, out, data):
    total = 0
    for x, y in data:
        p = forward(hidden, out, x)[1]
        p = min(max(p, 1e-12), 1 - 1e-12)
        total += -math.log(p if y == 1 else 1 - p)
    return total / len(data)

def train(data, steps=600, lr=0.05):
    hidden, out = make_weights(random.Random(3))
    params = hidden + [out]
    m = [[0.0] * len(row) for row in params]
    s = [[0.0] * len(row) for row in params]
    grads = [[0.0] * len(row) for row in params]
    for t in range(1, steps + 1):
        for x, y in data:
            h, p = forward(hidden, out, x)
            dz = (p - y) / len(data)
            for j in range(8):
                grads[8][j] += dz * h[j]
                dh = dz * out[j] * (1 - h[j] ** 2)
                grads[j][0] += dh * x[0]
                grads[j][1] += dh * x[1]
                grads[j][2] += dh
            grads[8][8] += dz
        for row, g, mr, sr in zip(params, grads, m, s):
            for i in range(len(row)):
                mr[i] = 0.9 * mr[i] + 0.1 * g[i]
                sr[i] = 0.999 * sr[i] + 0.001 * g[i] ** 2
                m_hat = mr[i] / (1 - 0.9 ** t)
                s_hat = sr[i] / (1 - 0.999 ** t)
                row[i] += lr * m_hat / (math.sqrt(s_hat) + 1e-8)
    return hidden, out
== solution
import math, random

def spirals(n=30):
    data = []
    for k in range(n):
        r = 0.2 + 0.8 * k / n
        a = 4.0 * k / n
        data.append(([r * math.cos(a), r * math.sin(a)], 1))
        data.append(([-r * math.cos(a), -r * math.sin(a)], 0))
    return data

def make_weights(rng):
    hidden = [[rng.uniform(-1, 1) for _ in range(3)] for _ in range(8)]
    out = [rng.uniform(-1, 1) for _ in range(8)] + [0.0]
    return hidden, out

def forward(hidden, out, x):
    h = [math.tanh(u[0] * x[0] + u[1] * x[1] + u[2]) for u in hidden]
    z = sum(w * v for w, v in zip(out, h)) + out[8]
    return h, 1 / (1 + math.exp(-z))

def loss(hidden, out, data):
    total = 0
    for x, y in data:
        p = forward(hidden, out, x)[1]
        p = min(max(p, 1e-12), 1 - 1e-12)
        total += -math.log(p if y == 1 else 1 - p)
    return total / len(data)

def train(data, steps=600, lr=0.05):
    hidden, out = make_weights(random.Random(3))
    params = hidden + [out]
    m = [[0.0] * len(row) for row in params]
    s = [[0.0] * len(row) for row in params]
    for t in range(1, steps + 1):
        grads = [[0.0] * len(row) for row in params]
        for x, y in data:
            h, p = forward(hidden, out, x)
            dz = (p - y) / len(data)
            for j in range(8):
                grads[8][j] += dz * h[j]
                dh = dz * out[j] * (1 - h[j] ** 2)
                grads[j][0] += dh * x[0]
                grads[j][1] += dh * x[1]
                grads[j][2] += dh
            grads[8][8] += dz
        for row, g, mr, sr in zip(params, grads, m, s):
            for i in range(len(row)):
                mr[i] = 0.9 * mr[i] + 0.1 * g[i]
                sr[i] = 0.999 * sr[i] + 0.001 * g[i] ** 2
                m_hat = mr[i] / (1 - 0.9 ** t)
                s_hat = sr[i] / (1 - 0.999 ** t)
                row[i] -= lr * m_hat / (math.sqrt(s_hat) + 1e-8)
    return hidden, out
== tests
data = spirals()
h0, o0 = make_weights(random.Random(0))
check("hidden units start different", len({tuple(u) for u in h0}), 8)
check("initial loss is not wild", loss(h0, o0, data) < 2, True)
h1, o1 = train(data)
check("the loss gets close to 0", loss(h1, o1, data) < 0.1, True)
check("almost every point is right", sum((forward(h1, o1, x)[1] > 0.5) == (y == 1) for x, y in data) >= 58, True)
== wrong
import math, random
def spirals(n=30):
    data = []
    for k in range(n):
        r = 0.2 + 0.8 * k / n
        a = 4.0 * k / n
        data.append(([r * math.cos(a), r * math.sin(a)], 1))
        data.append(([-r * math.cos(a), -r * math.sin(a)], 0))
    return data
def make_weights(rng):
    return [[rng.uniform(-1, 1) for _ in range(3)] for _ in range(8)], [rng.uniform(-1, 1) for _ in range(8)] + [0.0]
def forward(hidden, out, x):
    h = [math.tanh(u[0] * x[0] + u[1] * x[1] + u[2]) for u in hidden]
    z = sum(w * v for w, v in zip(out, h)) + out[8]
    return h, 1 / (1 + math.exp(-max(min(z, 500), -500)))
def loss(hidden, out, data):
    total = 0
    for x, y in data:
        p = min(max(forward(hidden, out, x)[1], 1e-12), 1 - 1e-12)
        total += -math.log(p if y == 1 else 1 - p)
    return total / len(data)
def train(data, steps=600, lr=0.05):
    hidden, out = make_weights(random.Random(3))
    params = hidden + [out]
    m = [[0.0] * len(row) for row in params]
    s = [[0.0] * len(row) for row in params]
    grads = [[0.0] * len(row) for row in params]
    for t in range(1, steps + 1):
        for x, y in data:
            h, p = forward(hidden, out, x)
            dz = (p - y) / len(data)
            for j in range(8):
                grads[8][j] += dz * h[j]
                dh = dz * out[j] * (1 - h[j] ** 2)
                grads[j][0] += dh * x[0]; grads[j][1] += dh * x[1]; grads[j][2] += dh
            grads[8][8] += dz
        for row, g, mr, sr in zip(params, grads, m, s):
            for i in range(len(row)):
                mr[i] = 0.9 * mr[i] + 0.1 * g[i]
                sr[i] = 0.999 * sr[i] + 0.001 * g[i] ** 2
                row[i] -= lr * (mr[i] / (1 - 0.9 ** t)) / (math.sqrt(sr[i] / (1 - 0.999 ** t)) + 1e-8)
    return hidden, out
== hint
Start with check 2 of the rule. What are all eight hidden units if every weight starts at 0, and what slope does each get?
== hint
Which way should a weight move when its slope is positive?
== hint
`grads` holds the slopes of one step. Where is it set back to zero?
== why
The three bugs are zero starting weights (with 0 output weights no slope reaches the hidden layer, and identical units would stay identical), `+=` where the update must subtract, and slopes that pile up across steps because `grads` is made only once. Each one alone is enough to spoil the run, and none raises an error.
@end

@deep The same recipe in PyTorch
Run this on your own machine. It can't run here, because PyTorch isn't available in the browser.

```py
opt = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=0.01)
for x, y in loader:
    opt.zero_grad()
    loss = loss_fn(model(x), y)
    loss.backward()
    torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
    opt.step()
```

`zero_grad` is the line that the third bug above was missing.
@end

@ask
? Which optimiser should I start with?
AdamW with its defaults, and a learning rate you try at a few values such as 0.01, 0.001 and 0.0001.
? Should I use dropout and normalisation and weight decay all at once?
Add them when you have a reason. Weight decay and dropout answer overfitting. If the model can't yet fit the training data, they make things harder.
? My loss turned into nan. What now?
The usual causes are a learning rate that's too high, exploding slopes, or a log of 0. Lower the rate, clip, and check your loss function.
@end

@card What does momentum do in a narrow valley? :: Slopes that flip sign partly cancel, and slopes that keep their sign build up speed.
@card Why does Adam divide by 1 - beta to the t? :: Its averages start at 0, so early on they're too small.
@card What loss should a fresh 10 class model have? :: About ln(10), which is 2.3.
@card What is the first test for a network that won't learn? :: After looking at the data and the first loss, see whether it can overfit 20 examples.
