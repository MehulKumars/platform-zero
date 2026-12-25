---
title: How long at the top
pattern: Monotonic stack and queue
level: 2
core: yes
lesson: dsa/monotonic-stack
sig: reign(prices:int[])->int[]
time: O(n)
space: O(n)
decoys: O(n²), O(n log n), O(1)
limits: up to 40,000 mornings
---
A market posts the price of saffron every morning. For each morning, a trader wants to know for how many mornings in a row, ending with that one and counting backwards, no price was **higher** than that morning's. The morning itself counts, so every answer is at least 1. Equal prices don't break the run. Return one number per morning, in order, and an empty list if there are no prices.
== cases
[50, 40, 45, 60, 60] => [1, 1, 2, 4, 5]
[7, 7, 7] => [1, 2, 3]
[] => []
[9, 8, 7] => [1, 1, 1]
[1, 2, 3] => [1, 2, 3]
[3, 5, 4, 4, 5, 2] => [1, 2, 1, 2, 5, 1]
[8] => [1]
== notes
60 on the fourth morning tops all three before it. The second 60 also counts the first.
Equal prices keep the run going.
No mornings, no answers.
== hint
The run stops somewhere. What exactly is standing at the point where it stops?
== hint
The nearest earlier morning with a strictly higher price. A morning whose price is no more than today's can never be that stopping point for any later day.
== hint
Keep a stack of positions that could still stop a run, prices falling towards the top. Pop everything not above today's price, measure the distance to what's left, then push today.
== solution
def reign(prices):
    spans = []
    higher = []
    for today, price in enumerate(prices):
        while higher and prices[higher[-1]] <= price:
            higher.pop()
        spans.append(today - higher[-1] if higher else today + 1)
        higher.append(today)
    return spans
== brute
def reign(prices):
    out = []
    for i, p in enumerate(prices):
        out.append(next(n for n in range(1, i + 2) if n == i + 1 or prices[i - n] > p))
    return out
== gen
def gen(rng, n): return [[rng.randint(1, 5) for _ in range(rng.randint(0, n + 3))]]
def big(rng): return [list(range(1, 40001))]
== slow
def reign(prices):
    out = []
    for i in range(len(prices)):
        j = i
        while j >= 0 and prices[j] <= prices[i]:
            j -= 1
        out.append(i - j)
    return out
== approach
The first solution walks back from each morning until it meets a higher price. In a rising market every walk goes to the very start, re-reading prices already compared many times: O(n²).

The run ends at the nearest earlier morning with a **higher** price. If it's at position `j`, the answer is `today - j`. So you only need to find that morning fast.

Look at a morning whose price is at most today's. A later price that's at least today's passes over both. A later price below today's is stopped by today before it ever reaches that morning. Either way it never stops anyone again, and you can throw it away.

1. Pop from the stack every position whose price is not above today's.
2. The top is now the nearest higher morning. The answer is `today - top`, or `today + 1` if the stack is empty.
3. Push today.

After the pops the prices on the stack fall strictly from bottom to top, so the first survivor you meet is the nearest higher one.

Every position is pushed once and popped at most once: O(n) time and O(n) space.
== pitfalls
Popping with `<` stops the run at an equal price: `[7, 7, 7]` would give `[1, 1, 1]`.
Answering `today` when the stack is empty. On `[8]` that gives 0, but the run holds all `today + 1` mornings.
Comparing with yesterday only and adding to yesterday's answer: `[50, 40, 45]` works, but once prices dip and recover that shortcut misses earlier mornings unless you keep jumping back.
== follow
Prices arrive one at a time and nobody tells you how many there'll be. Can you still answer each one at once?
Yes. Keep the stack of `(price, span)` pairs. When a price arrives, start its span at 1 and, while the top price is not above it, pop and add that pair's span to yours, then push your pair. Each pair is popped at most once, so a call is O(1) on average, and you no longer store the old prices.
== draw
prices = [30, 20, 25, 28, 15, 28, 35]
spans_ = []; higher = []
def view(today):
    return [array(prices, name="prices", hi=today, ok=higher), stack(higher, name="could stop a run"), array(spans_ + [None] * (len(prices) - len(spans_)), name="answer")]
show(3, array(prices, name="prices"), note="The stack will hold positions of earlier mornings that can still end a run.")
for today, price in enumerate(prices):
    while higher and prices[higher[-1]] <= price:
        d = higher.pop()
        show(6, *view(today), note=f"Morning {d} cost {prices[d]}, not above today's {price}. Today hides it from every later price, so it goes.")
    n = today - higher[-1] if higher else today + 1
    spans_.append(n)
    why = f"The nearest higher price is at position {higher[-1]}, so the run is {today} - {higher[-1]} = {n}." if higher else f"Nothing higher is left, so the run covers all {n} mornings so far."
    higher.append(today)
    show([7, 8], *view(today), note=why + f" Then morning {today} joins the stack.", ask=("The next price is 28, equal to the 28 at position 3. Does that 28 stop the run?", ["no, equal prices don't stop it", "yes, the run ends there"]) if today == 4 else None)
show(9, array(prices, name="prices"), array(spans_, name="answer", ok=range(len(prices))), note="Every morning was pushed once and popped at most once, so the whole job is a single pass.")
