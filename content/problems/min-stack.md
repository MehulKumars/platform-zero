---
title: A stack that knows its minimum
pattern: Stack
level: 2
core: yes
lesson: dsa/stack
sig: class MinStack(); push(x:int); pop(); top()->int; low()->int
time: O(1)
space: O(n)
decoys: O(n), O(log n), O(n log n)
limits: up to 40,000 calls; pop, top and low are never called on an empty stack
---
A depot stacks parcels, and only the top one can be reached. Build `MinStack` to track the pile: `push(x)` puts a parcel of weight `x` on top, `pop()` removes the top parcel and returns nothing, `top()` returns the top parcel's weight, and `low()` returns the weight of the lightest parcel anywhere in the pile. Several parcels may weigh the same. **Every** call must take O(1).
== cases
["MinStack"], ["push", 4], ["push", 1], ["low"], ["pop"], ["low"], ["top"] => [null, null, 1, null, 4, 4]
["MinStack"], ["push", 2], ["push", 2], ["pop"], ["low"] => [null, null, null, 2]
["MinStack"], ["push", -3], ["low"], ["top"] => [null, -3, -3]
["MinStack"], ["push", 0], ["push", 5], ["low"], ["top"] => [null, null, 0, 5]
["MinStack"], ["push", 3], ["push", 7], ["push", 1], ["pop"], ["low"], ["top"] => [null, null, null, null, 3, 7]
== notes
After the 1 is popped, the lightest is 4 again.
One 2 leaves and the other is still there.
With one parcel, it's both the top and the lightest.
== hint
The lightest parcel gets popped. How could you know which weight is the lightest now, without looking through the pile?
== hint
What's under a parcel never changes while it's in the pile. So "the lightest from here down" is fixed the moment it's pushed.
== hint
Store pairs: the weight, and the minimum of that weight and the pair below it. `low` reads the second half of the top pair.
== solution
class MinStack:
    def __init__(self):
        self.items = []

    def push(self, x):
        low = min(x, self.items[-1][1]) if self.items else x
        self.items.append((x, low))

    def pop(self):
        self.items.pop()

    def top(self):
        return self.items[-1][0]

    def low(self):
        return self.items[-1][1]
== brute
class MinStack:
    def __init__(self): self.s = []
    def push(self, x): self.s.append(x)
    def pop(self): self.s.pop()
    def top(self): return self.s[-1]
    def low(self): return min(self.s)
== gen
def gen(rng, n):
    ops, size = [["MinStack"]], 0
    for _ in range(n * 3):
        c = rng.choice(["push", "push", "pop", "top", "low"]) if size else "push"
        size += (c == "push") - (c == "pop"); ops.append([c, rng.randint(-5, 5)] if c == "push" else [c])
    return ops
def big(rng): return [["MinStack"]] + [["push", rng.randint(-1000, 1000)] for _ in range(20000)] + [["low"] for _ in range(20000)]
== slow
class MinStack:
    def __init__(self): self.s = []
    def push(self, x): self.s.append(x)
    def pop(self): self.s.pop()
    def top(self): return self.s[-1]
    def low(self): return min(self.s)
== approach
The first version is a plain list, with `low` calling `min` over it. Every `low` reads the whole pile, even when nothing has changed since the last one. That's O(n) per call.

The next idea is one variable holding the smallest weight. `push` keeps it up to date, but when that parcel is popped you don't know the second smallest without searching.

Here's what saves you. Parcels leave only from the top, so whatever is under a parcel stays the same for as long as it's in the pile. The lightest weight from that parcel downwards is therefore decided when it's pushed and never changes.

So write it next to the parcel:

1. On `push(x)`, the new minimum is the smaller of `x` and the minimum stored in the current top. On an empty pile it's `x`.
2. Store the pair `(x, minimum)`.
3. `pop` removes the pair, which brings the old minimum back with the parcel below.
4. `top` and `low` read one half of the top pair.

Every call touches only the end of the list, so it takes O(1) time. Each parcel carries one extra number: O(n) space.
== pitfalls
Keeping a single `self.lowest`. After `push 4, push 1, pop`, it still says 1.
With a second stack that records only new minima, pushing on `x < lowest` loses ties: `push 2, push 2, pop, low` must still give 2. Use `<=`.
Starting the minimum at 0. `push 5, low` must give 5.
== follow
Can you build a **queue** that knows its minimum?
Use two of these stacks: new items are pushed on the `in` stack, and items leave from the `out` stack, refilled by moving everything across when it's empty. The queue's minimum is the smaller of the two stacks' minima. Each item moves at most once, so every operation is O(1) on average.
== draw
items = []
def view(hi=None):
    return [stack([w for w, _ in items], name="weights"), stack([m for _, m in items], name="lightest from here down")]
show(3, vars(pairs=0), note="The pile is empty. Each parcel will be stored as a pair: its weight, and the lightest weight from there down.")
for x in [5, 3, 7, 3, 2]:
    below = items[-1][1] if items else None
    low = min(x, below) if items else x
    items.append((x, low))
    show(7, *view(), note=(f"Push {x}. The pile was empty, so the lightest is {x}." if below is None else f"Push {x}. The lightest below is {below}, so this level records min({x}, {below}) = {low}."), ask=("Push 7 next. What goes in the lower row?", ["3", "7"]) if len(items) == 2 else None)
show(16, *view(), note=f"`low()` reads the top of the lower row: {items[-1][1]}. No searching.")
for n in range(3):
    w, _ = items.pop()
    show(10, *view(), note=f"Pop removes {w} together with its note. The top note is now {items[-1][1]}, correct for what's left" + (", because the other 3 is still recorded below." if w == 3 else "."), ask=("Pop the 3 as well. What will `low()` say?", ["3", "5"]) if n == 1 else None)
