---
title: Backpropagation
goal: Apply the chain rule backwards and build a tiny automatic gradient engine.
min: 30
needs: py/classes, ml/gradient-descent, ml/neural-networks
---
To train a network with gradient descent you need the slope of the loss for every weight. You've measured a slope by nudging: change one weight a little, run the whole network again, see how the loss moved. That takes two runs per weight. A network with a million weights would need two million runs for one step.

**Backpropagation** gets every slope from one run forwards and one walk backwards.

## Slopes multiply

Suppose `u = 3x` and `y = u²`. Nudge `x` by 0.001 at `x = 2`. Then `u` moves by 0.003, three times as much. At `u = 6` the slope of `u²` is `2u = 12`, so `y` moves by about 0.003 × 12 = 0.036. Altogether `y` moved 36 times as far as `x`, which is 3 × 12.

@rule The chain rule
If `y` depends on `u`, and `u` depends on `x`, then the slope of `y` with respect to `x` is (slope of `y` with respect to `u`) × (slope of `u` with respect to `x`). A longer chain multiplies one slope per link.
@end

@quiz `u = x + 5` and `y = 3u`. Then a third step, `z = u * u`, is added that also reads `u`. At `x = 1`, how fast does `y` change with `x`, and does `z` affect that?
- 18, and z has no effect | That multiplies 3 by the **value** of `u`, which is 6. The slope of `x + 5` is 1, since adding 5 shifts `u` without changing how fast it moves.
+ 3, and z has no effect on it | The path from `x` to `y` has slope 1 and then slope 3. `z` reads `u`, but `y` doesn't depend on `z`.
- 15, because z adds its own slope | 3 + 12 would be right for `y + z`, one final output using both. The question is about `y` alone.
@end

A network is a long chain of small steps: a multiply, an add, an activation. Draw each step as a box fed by the values it uses, and you have a **computation graph**. Each step knows its own **local slope**, meaning how much its output moves when one of its inputs moves. That's all the chain rule needs.

The **gradient** of a value, in this lesson, means the slope of the final loss with respect to that value.

@viz One neuron, forwards and then backwards
`w = 0.5`, `x = 2`, `b = -0.5`, target 1. The neuron is `tanh(w·x + b)` and the loss is `(out - 1)²`.
== draw
import math
w, x, b, target = 0.5, 2.0, -0.5, 1.0
p = w * x; z = p + b; o = math.tanh(z); loss = (o - target) ** 2
edges = [("w", "w·x"), ("x", "w·x"), ("w·x", "z"), ("b", "z"), ("z", "out"), ("out", "loss")]
at = {"w": (0, 0), "x": (0, 1), "w·x": (1, 0.5), "b": (1, 1.7), "z": (2, 1), "out": (3, 1), "loss": (4, 1)}
vals = {"w": w, "x": x, "b": b}
def pic(sub, **kw): return graph(edges, at=at, directed=True, sub=sub, **kw)
def r(v): return f"{v:.3f}".rstrip("0").rstrip(".")
show(pic({k: r(v) for k, v in vals.items()}), note="Forwards. Only the inputs have values so far.")
for name, v, why in [("w·x", p, "0.5 × 2 = 1."), ("z", z, "Add the bias: 1 - 0.5 = 0.5."), ("out", o, "tanh(0.5) = 0.462."), ("loss", loss, "(0.462 - 1)² = 0.289. Every value is remembered, because the way back needs them.")]:
    vals[name] = v
    show(pic({k: r(n) for k, n in vals.items()}, hi=[name]), note=why)
g = {}
def back(updates, note, ask=None):
    g.update(updates)
    show(pic({k: "g " + r(n) for k, n in g.items()}, hi=list(updates), ok=[k for k in g if k not in updates]), note=note, ask=ask)
back({"loss": 1}, "Backwards. Now the numbers shown are gradients, marked g. The loss changes one for one with itself, so it starts at 1.")
go = 2 * (o - target)
back({"out": go}, "The step was `(out - 1)²`. Its local slope is `2 × (out - 1)` = -1.076. Times the incoming 1.")
gz = go * (1 - o * o)
back({"z": gz}, "The local slope of tanh is `1 - out²` = 0.786. So z gets -1.076 × 0.786 = -0.846.")
back({"w·x": gz, "b": gz}, "An add passes the gradient to both inputs unchanged: nudging either one moves the sum by the same amount.")
back({"w": gz * x, "x": gz * w}, "A multiply gives each input the incoming gradient times the **other** input's value. w gets -0.846 × 2 = -1.692.", ask=("w·x has gradient -0.846. w = 0.5 and x = 2. What does w get?", ["-1.692", "-0.423", "-0.846"]))
show(pic({k: "g " + r(n) for k, n in g.items()}, ok=["w", "b"]), note="Gradient descent would now subtract `lr` times these from w and b. Both are negative, so both go up, and the output moves towards 1.")
@end

@rule Going backwards
Start at the loss with gradient 1. Each step takes the gradient arriving at its output and passes to each input **that gradient × the local slope**.

| Step | Each input gets |
|---|---|
| `a + b` | the incoming gradient, unchanged |
| `a * b` | incoming × the other input's value |
| `tanh(a)`, output `t` | incoming × `(1 - t²)` |
| `relu(a)` | incoming if `a > 0`, otherwise 0 |

A value used by several steps **adds up** what each of them sends.
@end

ReLU has a corner at exactly 0, where there's no single slope, and code picks 0 there.

@predict py Work out the three gradients
a, b, c = 2.0, -3.0, 10.0

p = a * b        # -6
out = p + c      # 4

grad_out = 1.0
grad_p = grad_out
grad_c = grad_out
grad_a = grad_p * b
grad_b = grad_p * a
print(grad_a, grad_b, grad_c)
== options
-3.0 2.0 1.0
2.0 -3.0 1.0
-6.0 -6.0 10.0
== output
-3.0 2.0 1.0
== why
`c` enters through an add, so it gets 1. So does `p`. Behind `p` is a multiply, where each side gets the other's value: `a` gets -3 and `b` gets 2. Check one by nudging: with `a = 2.001`, `out` goes from 4 to 3.997, a slope of -3.
@end

## Why contributions add up

Take `y = x * x` at `x = 4`. The multiply has two inputs, and both happen to be `x`. The left one sends 4, the right one sends 4, and the true slope of `x²` at 4 is 8.

So each arriving piece must be **added** to the gradient. In code that's `+=`. With `=` the second piece would overwrite the first and you'd get 4.

## Build it

Now turn the rules into a class. A `Value` holds a number (`data`), its gradient (`grad`), the values it was made from (`parents`), and a function `back` that passes its gradient on to them. `__add__` is the method Python calls for `a + b`, and `__mul__` the one for `a * b`, so ordinary arithmetic on these objects builds the graph as it runs.

@walk py What one expression builds
== code
a = Value(2.0)
b = Value(-3.0)
p = a * b
out = p + Value(10.0)
out.backward()
== step 1 2
| a = data 2, grad 0
| b = data -3, grad 0
Leaves of the graph: they have no parents.
== step 3
| p = data -6, grad 0
`p` remembers that its parents are `a` and `b`, and how a multiply passes gradients back.
== step 4
| out = data 4, grad 0
| ask: In what order must the back functions run? :: out, then p | p, then out | any order
`out` remembers `p` and the 10.
== step 5
| out = data 4, grad 1
| p = data -6, grad 1
`backward` sets the last gradient to 1 and runs `out.back()` first, which gives `p` its gradient.
== step 5
| a = data 2, grad -3
| b = data -3, grad 2
Then `p.back()` runs. Only now does `p.grad` hold its final value, so only now can it be passed on.
@end

The order matters. A value may only pass its gradient on after **everything that used it** has sent its share. `backward` first lists the values so that parents come before children, which is called a **topological order**, and then walks that list in reverse.

@code py Add multiply and tanh
`+` is done for you, and so is `backward`. Add the backward parts of `*` and `tanh`.
== starter
import math

class Value:
    def __init__(self, data, parents=()):
        self.data, self.grad = data, 0.0
        self.parents, self.back = parents, lambda: None

    def __add__(self, other):
        out = Value(self.data + other.data, (self, other))
        def back():
            self.grad += out.grad
            other.grad += out.grad
        out.back = back
        return out

    def __mul__(self, other):
        return Value(self.data * other.data, (self, other))

    def tanh(self):
        return Value(math.tanh(self.data), (self,))

    def backward(self):
        order, seen = [], set()
        def visit(v):
            if v not in seen:
                seen.add(v)
                for p in v.parents:
                    visit(p)
                order.append(v)
        visit(self)
        self.grad = 1.0
        for v in reversed(order):
            v.back()
== solution
import math

class Value:
    def __init__(self, data, parents=()):
        self.data, self.grad = data, 0.0
        self.parents, self.back = parents, lambda: None

    def __add__(self, other):
        out = Value(self.data + other.data, (self, other))
        def back():
            self.grad += out.grad
            other.grad += out.grad
        out.back = back
        return out

    def __mul__(self, other):
        out = Value(self.data * other.data, (self, other))
        def back():
            self.grad += other.data * out.grad
            other.grad += self.data * out.grad
        out.back = back
        return out

    def tanh(self):
        t = math.tanh(self.data)
        out = Value(t, (self,))
        def back():
            self.grad += (1 - t * t) * out.grad
        out.back = back
        return out

    def backward(self):
        order, seen = [], set()
        def visit(v):
            if v not in seen:
                seen.add(v)
                for p in v.parents:
                    visit(p)
                order.append(v)
        visit(self)
        self.grad = 1.0
        for v in reversed(order):
            v.back()
== tests
a, b = Value(3.0), Value(-2.0)
c = a * b; c.backward()
check("multiplication", (a.grad, b.grad), (-2.0, 3.0))
x = Value(4.0); y = x * x; y.backward()
check("the same value twice", x.grad, 8.0)
def f(p):
    q, r = Value(p), Value(0.5); return q, (q * r + q * q).tanh()
q, out_ = f(0.3); out_.backward()
h = 1e-6; numeric = (f(0.3 + h)[1].data - f(0.3 - h)[1].data) / (2 * h)
check("matches the slope measured by nudging", abs(q.grad - numeric) < 1e-5, True)
== wrong
import math
class Value:
    def __init__(self, data, parents=()):
        self.data, self.grad = data, 0.0
        self.parents, self.back = parents, lambda: None
    def __add__(self, other):
        out = Value(self.data + other.data, (self, other))
        def back(): self.grad += out.grad; other.grad += out.grad
        out.back = back; return out
    def __mul__(self, other):
        out = Value(self.data * other.data, (self, other))
        def back(): self.grad = other.data * out.grad; other.grad = self.data * out.grad
        out.back = back; return out
    def tanh(self):
        t = math.tanh(self.data); out = Value(t, (self,))
        def back(): self.grad = (1 - t * t) * out.grad
        out.back = back; return out
    def backward(self):
        order, seen = [], set()
        def visit(v):
            if v not in seen:
                seen.add(v)
                for p in v.parents: visit(p)
                order.append(v)
        visit(self); self.grad = 1.0
        for v in reversed(order): v.back()
== hint
Follow the shape of `__add__`: make `out`, define `back`, attach it, return `out`.
== hint
In `*`, `self` gets `other.data * out.grad`, and the other way round. In `tanh`, keep `t` so you can use `1 - t * t`.
== hint
Use `+=` for every gradient. In `x * x`, `self` and `other` are the same object.
== why
This is the idea inside PyTorch's automatic differentiation: record each operation as it happens, then walk the record backwards. PyTorch does it on whole arrays of numbers at once.
@end

## Check it by nudging

A wrong `back` function doesn't crash. Training runs and learns badly. So people compare backpropagation with the slow method on a few values: the **central difference**, `(f(x + h) - f(x - h)) / (2h)` with a tiny `h`. This is called a **gradient check**.

@code py Write a gradient check
`f` takes a list of numbers and returns one number. `numeric(f, xs)` returns the central difference for each position. `check_gradient` returns true when every claimed gradient is within `1e-4` of the measured one.
== starter
def numeric(f, xs, h=1e-5):
    pass

def check_gradient(f, xs, claimed):
    pass
== solution
def numeric(f, xs, h=1e-5):
    slopes = []
    for i in range(len(xs)):
        up = xs[:]
        down = xs[:]
        up[i] += h
        down[i] -= h
        slopes.append((f(up) - f(down)) / (2 * h))
    return slopes

def check_gradient(f, xs, claimed):
    return all(abs(a - b) < 1e-4 for a, b in zip(numeric(f, xs), claimed))
== tests
f = lambda v: v[0] * v[1] + v[1] * v[1]
start = [2.0, 3.0]
check("measures both slopes", [round(s, 3) for s in numeric(f, start)], [3.0, 8.0])
check("leaves the input alone", start, [2.0, 3.0])
check("accepts right gradients", check_gradient(f, [2.0, 3.0], [3.0, 8.0]), True)
check("catches one wrong gradient", check_gradient(f, [2.0, 3.0], [3.0, 6.0]), False)
== wrong
def numeric(f, xs, h=1e-5):
    slopes = []
    for i in range(len(xs)):
        up = xs
        up[i] += h
        a = f(up)
        up[i] -= 2 * h
        slopes.append((a - f(up)) / (2 * h))
    return slopes
def check_gradient(f, xs, claimed):
    return all(abs(a - b) < 1e-4 for a, b in zip(numeric(f, xs), claimed))
== hint
Copy the list with `xs[:]` before changing one position.
== hint
For each position, make one copy with `+ h` and one with `- h`, and divide the difference of the two results by `2 * h`.
== why
`up = xs` makes a second name for the same list, so the nudges change the caller's numbers. Nudging one position at a time, from a fresh copy, keeps every other value fixed.
@end

## Zero before each step

Because `back` adds, whatever is left in `grad` from the last step is still there on the next. Set every parameter's gradient to 0 before each backward pass.

@spot py This training loop takes a few good steps and then the loss jumps around. Which line is missing something? Click the line that lets old gradients pile up.
== code
for step in range(100):  ~~ 100 steps is a reasonable loop
    out = (w * x + b).tanh()  ~~ a fresh graph each time, which is correct
    loss = (out + minus_target) * (out + minus_target)  ~~ squared error written with + and *
    loss.backward()  #!!
    w.data -= 0.1 * w.grad  ~~ stepping against the gradient is right
    b.data -= 0.1 * b.grad  ~~ same for the bias
== why
`w` and `b` live through the whole loop, and `backward` adds to their `grad`. Without `w.grad = 0.0` and `b.grad = 0.0` before this line, step 10 moves by the sum of ten steps' gradients. PyTorch behaves the same way, which is why its training loops call `zero_grad()`.
@end

Backpropagation only **computes** gradients. Changing the weights is a separate step, the gradient descent update. Now do both.

@code py Train a neuron with your engine
The class is given. Write `train`, which learns `w` and `b` so that `tanh(w·x + b)` matches the targets. Each step: zero the gradients, build the total loss over all examples, call `backward`, update. Start `w` and `b` at 0 and return them as numbers.
== starter
import math

class Value:
    def __init__(self, data, parents=()):
        self.data, self.grad = data, 0.0
        self.parents, self.back = parents, lambda: None
    def __add__(self, other):
        out = Value(self.data + other.data, (self, other))
        def back():
            self.grad += out.grad
            other.grad += out.grad
        out.back = back
        return out
    def __mul__(self, other):
        out = Value(self.data * other.data, (self, other))
        def back():
            self.grad += other.data * out.grad
            other.grad += self.data * out.grad
        out.back = back
        return out
    def tanh(self):
        t = math.tanh(self.data)
        out = Value(t, (self,))
        def back():
            self.grad += (1 - t * t) * out.grad
        out.back = back
        return out
    def backward(self):
        order, seen = [], set()
        def visit(v):
            if v not in seen:
                seen.add(v)
                for p in v.parents:
                    visit(p)
                order.append(v)
        visit(self)
        self.grad = 1.0
        for v in reversed(order):
            v.back()

def train(xs, ys, lr, steps):
    w, b = Value(0.0), Value(0.0)
    return w.data, b.data
== solution
import math

class Value:
    def __init__(self, data, parents=()):
        self.data, self.grad = data, 0.0
        self.parents, self.back = parents, lambda: None
    def __add__(self, other):
        out = Value(self.data + other.data, (self, other))
        def back():
            self.grad += out.grad
            other.grad += out.grad
        out.back = back
        return out
    def __mul__(self, other):
        out = Value(self.data * other.data, (self, other))
        def back():
            self.grad += other.data * out.grad
            other.grad += self.data * out.grad
        out.back = back
        return out
    def tanh(self):
        t = math.tanh(self.data)
        out = Value(t, (self,))
        def back():
            self.grad += (1 - t * t) * out.grad
        out.back = back
        return out
    def backward(self):
        order, seen = [], set()
        def visit(v):
            if v not in seen:
                seen.add(v)
                for p in v.parents:
                    visit(p)
                order.append(v)
        visit(self)
        self.grad = 1.0
        for v in reversed(order):
            v.back()

def train(xs, ys, lr, steps):
    w, b = Value(0.0), Value(0.0)
    for _ in range(steps):
        w.grad, b.grad = 0.0, 0.0
        total = Value(0.0)
        for x, y in zip(xs, ys):
            error = (w * Value(x) + b).tanh() + Value(-y)
            total = total + error * error
        total.backward()
        w.data -= lr * w.grad
        b.data -= lr * b.grad
    return w.data, b.data
== tests
w, b = train([-2, -1, 1, 2], [-1, -1, 1, 1], 0.1, 200)
check("separates negative from positive", [math.tanh(w * x + b) > 0 for x in [-2, -1, 1, 2]], [False, False, True, True])
check("is confident", math.tanh(w * 2 + b) > 0.9, True)
w, b = train([0, 1, 2, 3], [-1, -1, 1, 1], 0.1, 500)
check("learns a boundary between 1 and 2", -2 < b / w < -1, True)
w1, b1 = train([1.0], [0.5], 0.1, 1)
check("one step", (round(w1, 6), round(b1, 6)), (0.1, 0.1))
w2, b2 = train([1.0], [0.5], 0.1, 2)
check("two steps use only fresh gradients", (round(w2, 4), round(b2, 4)), (0.1582, 0.1582))
== wrong
import math
class Value:
    def __init__(self, data, parents=()):
        self.data, self.grad = data, 0.0
        self.parents, self.back = parents, lambda: None
    def __add__(self, other):
        out = Value(self.data + other.data, (self, other))
        def back(): self.grad += out.grad; other.grad += out.grad
        out.back = back; return out
    def __mul__(self, other):
        out = Value(self.data * other.data, (self, other))
        def back(): self.grad += other.data * out.grad; other.grad += self.data * out.grad
        out.back = back; return out
    def tanh(self):
        t = math.tanh(self.data); out = Value(t, (self,))
        def back(): self.grad += (1 - t * t) * out.grad
        out.back = back; return out
    def backward(self):
        order, seen = [], set()
        def visit(v):
            if v not in seen:
                seen.add(v)
                for p in v.parents: visit(p)
                order.append(v)
        visit(self); self.grad = 1.0
        for v in reversed(order): v.back()
def train(xs, ys, lr, steps):
    w, b = Value(0.0), Value(0.0)
    for _ in range(steps):
        total = Value(0.0)
        for x, y in zip(xs, ys):
            e = (w * Value(x) + b).tanh() + Value(-y)
            total = total + e * e
        total.backward()
        w.data -= lr * w.grad
        b.data -= lr * b.grad
    return w.data, b.data
== hint
The class has no minus. Write `output - y` as `output + Value(-y)`.
== hint
Build `total` by adding each squared error: `total = total + error * error`.
== hint
The order inside the loop: zero `w.grad` and `b.grad`, build the loss, `total.backward()`, then change `w.data` and `b.data`.
== why
You've now written the whole training machine: a forward pass that records itself, a backward pass that collects slopes, and an update. A bigger network is a longer expression, and nothing else in the loop changes.
@end

## When slopes shrink or blow up

A gradient for an early layer is a long product, one local slope per step on the way. The slope of tanh at `z = 2` is about 0.07. The sigmoid's slope is never more than 0.25, and ten of those give less than 0.000001. Early layers then barely learn, which is the **vanishing gradient** problem.

The reverse happens when the factors are large: ten factors of 3 make 59,049, an **exploding gradient**, and one update can wreck the weights. ReLU helps with the first because its slope is exactly 1 for positive inputs. Sensible starting weights help with both.

@quiz A 20 layer network with sigmoid activations trains its last layers but the first few hardly change. Why?
- The learning rate is too high | Then weights would jump about, and the loss with them.
+ Their gradients are products of many small slopes | Every sigmoid on the way back multiplies by at most 0.25. ReLU is the usual first fix.
- Backpropagation stops after a few layers | It visits every value in the graph. The numbers arriving are tiny, though.
- The first layers have already finished learning | A layer that barely moved from its random start hasn't learned anything.
@end

@why Why go backwards
The chain rule can be applied from either end. Going forwards, you'd follow the effect of **one** weight up to the loss, then start again for the next weight. Going backwards, you start from the **one** loss and each value's gradient is computed once, then shared by everything behind it.

With millions of inputs to the calculation and one output, backwards wins: the whole set of slopes costs about as much as a few forward passes. The price is memory, because every value from the forward pass has to be kept.
@end

@ask
? Do I ever write backpropagation at work?
Rarely. Libraries do it. Knowing it helps you read errors, spot a loss that can't pass a gradient back and understand why a layer isn't learning.
? Can it get through an `if` or a `round`?
An `if` is fine: the graph records the branch that ran. `round` is flat almost everywhere, so its slope is 0 and nothing learns through it.
? Is the gradient exact?
Yes, up to the rounding of floating point numbers. The nudging method is the approximate one.
@end

@card What does each step pass back in backpropagation? :: The gradient arriving at its output times its local slope for that input.
@card Why <code>+=</code> and not <code>=</code> for gradients? :: A value used in several places receives a contribution from each, and they add.
@card What must happen to gradients before each training step? :: Set them to zero, or the old ones are added to the new.
