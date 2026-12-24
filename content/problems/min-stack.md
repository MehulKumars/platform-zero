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
limits: up to 1,000 calls; pop, top and low are never called on an empty stack
---
Build a stack with `push`, `pop`, `top` and `low`, where `low` returns the smallest item. **Every** call must take O(1).
== cases
["MinStack"], ["push", 4], ["push", 1], ["low"], ["pop"], ["low"], ["top"] => [null, null, 1, null, 4, 4]
["MinStack"], ["push", 2], ["push", 2], ["pop"], ["low"] => [null, null, null, 2]
== hint
After a pop, you need to know what the minimum was **before**.
== hint
Store each item together with the minimum at that moment.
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
== approach
The minimum changes only on push and pop. If every level remembers its own minimum, a pop restores the old one for free.
== pitfalls
With a separate stack of minima, push equal values too (`<=`), or popping one of two equal minima loses it.
== follow
A **queue** that knows its minimum?
Two of these stacks back to back, or a monotonic deque.
