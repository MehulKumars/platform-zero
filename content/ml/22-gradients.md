---
title: How a model learns
goal: Build a tiny automatic differentiation engine, and train something with it.
min: 18
needs: py/classes
---
Training is a loop: make a guess, measure how wrong it is (the **loss**), and nudge every number a little in the direction that makes it less wrong. The direction comes from the **gradient**: how much the loss changes when you change this one number.

@sim descent
You're the optimiser. Choose a learning rate and take steps downhill. Find a rate that's too small, one that's too large, and one that works.
== why
Too small: it takes for ever. Too large: you jump over the valley and climb out on the other side. Whoever trains models spends a lot of time on exactly this one number.
@end

@code py Fit a line by hand
Find `w` so that `w * x` matches `y`. The loss is the average of `(w*x - y)²`, and its gradient is the average of `2 * x * (w*x - y)`. Take `steps` steps with rate `lr`, starting at 0.
== starter
def fit(xs, ys, lr, steps):
    w = 0.0
    for _ in range(steps):
        pass
    return w
== solution
def fit(xs, ys, lr, steps):
    w = 0.0
    for _ in range(steps):
        grad = sum(2 * x * (w * x - y) for x, y in zip(xs, ys)) / len(xs)
        w -= lr * grad
    return w
== tests
check("finds 3", round(fit([1, 2, 3], [3, 6, 9], 0.05, 200), 3), 3.0)
check("one step", round(fit([1, 2], [2, 4], 0.1, 1), 6), 1.0)
check("too large a rate explodes", abs(fit([1, 2, 3], [3, 6, 9], 0.5, 50)) > 1000, True)
== hint
Work out the gradient over all the data, then **subtract** `lr * grad`.
== why
The gradient points uphill, so you go the other way. A large model does the same with billions of numbers at once.
@end

Working out gradients by hand is hopeless for billions of numbers. **Backpropagation** does it automatically: every calculation remembers its inputs, and at the end you walk backwards, passing the blame along.

@code py Build autograd
Each `Value` holds a number, its gradient, and how to pass the gradient back. `+` is done for you. Add `*` and `tanh`. The rules: for `a * b`, a's gradient grows by `b × out.grad`, and the other way round. For `t = tanh(x)`, it's `(1 - t²) × out.grad`.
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
check("matches the slope measured by wiggling", abs(q.grad - numeric) < 1e-5, True)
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
Follow the shape of `__add__`: make `out`, define `back`, and attach it.
== hint
Use `+=` for gradients. In `x * x`, x gets blame from both sides.
== why
That's PyTorch in 40 lines. Real versions work with whole tables of numbers on a GPU, but the walk backwards is the same. Checking against a measured slope is how people test their gradients too.
@end

@quiz Loss on the training data keeps falling, but on data it hasn't seen it starts rising. What's happening?
- The learning rate is too small | Then both would fall, slowly.
+ **Overfitting**: it's memorising instead of learning | Right. More or more varied data, stopping earlier, or a smaller model. Always judge by data it hasn't seen.
- It's finished | It was finished a while ago.

@end

@ask
? Do I need the maths to be an AI engineer?
You rarely calculate a gradient by hand. But knowing what loss, learning rate and overfitting are lets you understand why something doesn't work.
? What's a neural network, in one sentence?
Layers of "multiply by adjustable numbers, add up, and bend the result a little" (that's what tanh was for), adjusted by gradient descent.
? What does fine-tuning change?
It continues this training on your examples, usually with a small extra set of numbers (LoRA) instead of all of them.
@end

@card What is a gradient? :: How much the loss changes when you change one number a little. You step the opposite way.
@card Why <code>+=</code> and not <code>=</code> in backpropagation? :: One value can influence the result by several routes, and the contributions add up.
