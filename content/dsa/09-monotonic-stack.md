---
title: Monotonic stacks and queues
goal: Find the next larger item, or the maximum of every window, in one pass.
min: 30
needs: dsa/stack, dsa/sliding-window
---
You have a week of temperatures, and for each day you want the first **later** day that's warmer. The obvious program looks ahead from every day. Here it is, counting how often it looks.

@predict py How many comparisons does it make for these falling temperatures?
temps = [9, 8, 7, 6, 5, 4]
looks = 0
for i in range(len(temps)):
    for j in range(i + 1, len(temps)):
        looks += 1
        if temps[j] > temps[i]:
            break
print(looks)
== options
6
15
36
== output
15
== why
No day ever finds a warmer one, so each scans to the end: 5 + 4 + 3 + 2 + 1. With 100,000 days that's about 5 billion looks.
@end

## Who is still waiting?

Turn the question round. Don't ask each day to search forward. Walk forward once, and when a new temperature arrives, ask: **which earlier days were waiting for this?**

Keep the waiting days on a stack. Now notice something about them. A day waits only if nothing after it has been warmer. So each waiting day is at least as warm as every waiting day that came after it, which means the values on the stack never rise from bottom to top. The coldest waiting day is on top.

So a new temperature is compared with the top. If it's warmer, pop that day and record the answer, then look at the new top. The first time the top **isn't** colder, you can stop: everything below is at least as warm.

A stack kept in one direction like this is called a **monotonic stack**.

@viz Waiting for a warmer day
The stack holds positions, not temperatures, so that you can work out how many days passed.
== code
def next_warmer(temps):
    answer = [0] * len(temps)
    waiting = []
    for i, t in enumerate(temps):
        while waiting and temps[waiting[-1]] < t:
            j = waiting.pop()
            answer[j] = i - j
        waiting.append(i)
    return answer
== draw
temps = [20, 18, 15, 17, 16, 21]
answer = [0] * len(temps)
waiting = []
def pic(**kw):
    return (array(temps, name="temps", **kw), stack(waiting, name="waiting stack (positions)"), array(answer, name="answer"))
show(3, *pic(), note="Nobody is waiting yet.")
asked = False
for i, t in enumerate(temps):
    while waiting and temps[waiting[-1]] < t:
        j = waiting.pop()
        answer[j] = i - j
        show(7, *pic(hi=i, ok=j), note=f"{t} is warmer than {temps[j]} at position {j}. Pop it: its answer is {i} - {j} = {i - j}.")
    top = waiting[-1] if waiting else None
    waiting.append(i)
    extra = {}
    if i == 4 and not asked:
        asked = True
        extra = {"ask": ("Next comes 21. How many waiting days will it answer?", [str(len(waiting)), "1", "2"])}
    show(8, *pic(hi=i), note=(f"The top, {temps[top]}, isn't colder than {t}, so nothing below it is either. " if top is not None else "Nothing colder is waiting. ") + f"Position {i} joins the stack.", **extra)
show(9, *pic(dim=waiting), note=f"The days left on the stack, positions {', '.join(map(str, waiting))}, never saw a warmer one. Their answer stays 0.")
@end

@rule Next greater item
1. Keep a stack of **positions** whose answer isn't known yet.
2. For each new value: while the value at the top is **smaller** than it, pop that position and record the new item as its answer.
3. Push the new position.
4. Positions left over have no answer.

The invariant: the stack holds exactly the positions still waiting, in order of position, with values that never increase going up.
@end

Why is it right? A position is popped by the **first** later value that's bigger than it, because every later value gets compared with the top, and a waiting position can only be hidden under tops that are no bigger than it. A value that beats a lower item therefore beats everything above it first.

And why is it fast? There's a `while` inside a `for`, but count per item: each position is pushed once and popped at most once. That's at most `2n` stack operations in the whole run, so O(n).

@quiz Now you want, for each item, the nearest **earlier** item that is **smaller**. How do you get it from a monotonic stack?
+ Before pushing, pop while the top is greater than or equal to the current value. The top that remains is the answer. | Yes. Anything popped is no smaller than the current item and is older, so no later item will ever want it either.
- When an item is popped, the current item is its previous smaller | The current item comes later than the popped one, so this finds a **next** smaller.
- Pop while the top is smaller than the current value, then read the top | That removes exactly the items you're looking for.
- Keep one variable with the smallest value so far | That gives the smallest of all earlier items, not the nearest smaller one.
@end

Whether you pop on `<` or `<=` decides what happens with ties. "Next **warmer**" must leave an equal day waiting, so pop only when the top is strictly smaller.

@code py Days until warmer
Return, for each day, how many days pass until a warmer one. Use 0 if none comes. There can be 100,000 days.
== starter
def days_until_warmer(temps):
    answer = [0] * len(temps)
    waiting = []
    for i, t in enumerate(temps):
        pass
    return answer
== solution
def days_until_warmer(temps):
    answer = [0] * len(temps)
    waiting = []
    for i, t in enumerate(temps):
        while waiting and temps[waiting[-1]] < t:
            j = waiting.pop()
            answer[j] = i - j
        waiting.append(i)
    return answer
== tests
check("example", days_until_warmer([30, 28, 29, 32]), [3, 1, 1, 0])
check("getting colder", days_until_warmer([5, 4, 3]), [0, 0, 0])
check("equal isn't warmer", days_until_warmer([5, 5, 6]), [2, 1, 0])
check("empty", days_until_warmer([]), [])
class Counted(list):
    reads = 0
    def __getitem__(self, i):
        Counted.reads += len(range(*i.indices(len(self)))) if isinstance(i, slice) else 1
        return super().__getitem__(i)
days_until_warmer(Counted(range(600, 0, -1)))
check("no searching ahead from every day", Counted.reads <= 3000, True)
== wrong
def days_until_warmer(temps):
    answer = [0] * len(temps)
    waiting = []
    for i, t in enumerate(temps):
        while waiting and temps[waiting[-1]] <= t:
            j = waiting.pop()
            answer[j] = i - j
        waiting.append(i)
    return answer
== wrong
def days_until_warmer(temps):
    answer = [0] * len(temps)
    waiting = []
    for i, t in enumerate(temps):
        if waiting and temps[waiting[-1]] < t:
            j = waiting.pop()
            answer[j] = i - j
        waiting.append(i)
    return answer
== hint
The stack holds positions. `temps[waiting[-1]]` is the temperature of the newest waiting day.
== hint
It has to be a `while`: one warm day can answer many colder ones.
== why
The stack stores positions because the answer is a distance. With values on the stack you couldn't tell which day you were answering.
@end

@code py Price span
For each day's share price, return its **span**: how many days in a row, ending today, had a price no higher than today's. Today counts.
== starter
def spans_of(prices):
    out = []
    stack = []   # positions that can still block a later day
    return out
== solution
def spans_of(prices):
    out = []
    stack = []
    for i, p in enumerate(prices):
        while stack and prices[stack[-1]] <= p:
            stack.pop()
        out.append(i - stack[-1] if stack else i + 1)
        stack.append(i)
    return out
== tests
check("example", spans_of([100, 80, 60, 70, 60, 75, 85]), [1, 1, 1, 2, 1, 4, 6])
check("rising", spans_of([1, 2, 3]), [1, 2, 3])
check("equal prices count", spans_of([4, 4, 4]), [1, 2, 3])
check("empty", spans_of([]), [])
== wrong
def spans_of(prices):
    out = []
    stack = []
    for i, p in enumerate(prices):
        while stack and prices[stack[-1]] < p:
            stack.pop()
        out.append(i - stack[-1] if stack else i + 1)
        stack.append(i)
    return out
== hint
The span stops at the nearest earlier day with a **higher** price. Which earlier days can never be that day again?
== hint
After popping every price that's `<= p`, the top (if any) is the blocker, and the span is `i - stack[-1]`.
== why
This is "previous greater". A day with a price no higher than today's can't block any later day, because today is nearer and at least as high.
@end

## The maximum of every window

A window of size `k` slides along, and you want the largest value at each place. A running total can't help, because a maximum can't be subtracted. Taking `max` of each window costs O(n × k).

Look for items that are useless. Suppose 5 is in the window and a later 8 arrives. The 5 will leave the window before the 8 does, and while both are inside, the 8 is bigger. The 5 can never be the maximum again, so throw it away. That one sentence is the whole method: **an item that is both older and no larger than another can never win**.

What's left, oldest first, has decreasing values, so the maximum is at the front. You remove from the back (beaten items) and from the front (items that left the window), so you need a `deque`, with `pop()` and `popleft()` both O(1).

@viz The largest in every window of 3
The deque holds positions. The front is on the left.
== draw
from collections import deque
a, k = [4, 2, 1, 3, 2, 5, 1, 1], 3
dq, out = deque(), []
def pic(i, **kw):
    return (array(a, name="a", window=(max(0, i - k + 1), i), **kw), queue(list(dq), name="deque (positions)"), array(out + [""] * (len(a) - k + 1 - len(out)), name="maximums"))
asked = False
for i, x in enumerate(a):
    while dq and a[dq[-1]] <= x:
        j = dq.pop()
        show(*pic(i, hi=i, bad=j), note=f"{x} arrives. The {a[j]} at position {j} is older and no larger, so it can never win. Remove it from the back.")
    dq.append(i)
    show(*pic(i, hi=i), note=f"Position {i} joins at the back.")
    if dq[0] <= i - k:
        j = dq.popleft()
        show(*pic(i, bad=j), note=f"The window now starts at {i - k + 1}, so position {j} at the front has left it. Remove it from the front.")
    if i >= k - 1:
        out.append(a[dq[0]])
        extra = {}
        if not asked and i == 4:
            asked = True
            extra = {"ask": ("Next, 5 arrives. What will be in the deque afterwards?", ["only position 5", "positions 3, 4 and 5", "positions 3 and 5"])}
        show(*pic(i, ok=dq[0]), note=f"The front is position {dq[0]}, so the maximum of this window is {a[dq[0]]}.", **extra)
@end

@code py Loudest of the last k
Return a list with the maximum of every run of `k` neighbouring values, left to right. `1 <= k <= len(levels)`, and both can be 100,000.
== starter
from collections import deque

def window_max(levels, k):
    dq = deque()   # positions, values decreasing
    out = []
    return out
== solution
from collections import deque

def window_max(levels, k):
    dq = deque()
    out = []
    for i, x in enumerate(levels):
        while dq and levels[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()
        if i >= k - 1:
            out.append(levels[dq[0]])
    return out
== tests
check("example", window_max([4, 2, 1, 3, 2, 5, 1, 1], 3), [4, 3, 3, 5, 5, 5])
check("window of one", window_max([3, 1, 2], 1), [3, 1, 2])
check("whole list", window_max([3, 1, 2], 3), [3])
check("falling, so the front must expire", window_max([9, 8, 7, 6, 5], 2), [9, 8, 7, 6])
check("equal values", window_max([2, 2, 2], 2), [2, 2])
class Counted(list):
    reads = 0
    def __getitem__(self, i):
        Counted.reads += len(range(*i.indices(len(self)))) if isinstance(i, slice) else 1
        return super().__getitem__(i)
window_max(Counted(range(2000)), 500)
check("no max over each window", Counted.reads <= 10000, True)
== wrong
from collections import deque

def window_max(levels, k):
    dq = deque()
    out = []
    for i, x in enumerate(levels):
        while dq and levels[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            out.append(levels[dq[0]])
    return out
== wrong
def window_max(levels, k):
    return [max(levels[i:i + k]) for i in range(len(levels) - k + 1)]
== hint
For each new position: drop beaten ones from the back, append, then check whether the front is too old.
== hint
The front has left the window when `dq[0] <= i - k`. Start writing answers once `i >= k - 1`.
== why
Each position enters the deque once and leaves once, so the total is O(n), whatever `k` is.
@end

## Rectangles under bars

Bars of width 1 stand side by side. What's the biggest rectangle that fits inside them? Start from the slow idea: every rectangle is limited by its lowest bar. So take each bar in turn as that lowest one, and stretch left and right while the neighbours are at least as tall. The stretch ends at the **previous smaller** and the **next smaller** bar.

A monotonic stack finds both at once. Keep positions with **increasing** heights. When a bar arrives that's lower than the top, the top has met its next smaller. The item under it on the stack is its previous smaller. So at the moment of popping, you know its full width.

@viz Settling each bar's rectangle
An extra bar of height 0 at the end forces every bar off the stack.
== draw
h = [2, 4, 5, 3, 1, 4]
bars = h + [0]
st, best = [], 0
def pic(**kw):
    return (array(bars, name="heights", **kw), stack(st, name="stack (positions)"), vars(best=best))
asked = False
for i, x in enumerate(bars):
    while st and bars[st[-1]] >= x:
        j = st.pop()
        left = st[-1] + 1 if st else 0
        area = bars[j] * (i - left)
        best = max(best, area)
        show(*pic(window=(left, i - 1), hi=j, bad=i), note=f"The {x} at {i} isn't taller than the bar at {j}. That bar's rectangle runs from {left} to {i - 1}: height {bars[j]} times width {i - left} is {area}.")
    st.append(i)
    extra = {}
    if not asked and i == 2:
        asked = True
        extra = {"ask": ("Next is a bar of height 3. Which bars get popped?", ["the 5 and the 4", "only the 5", "the 5, the 4 and the 2"])}
    show(*pic(hi=i), note=("The closing 0 is pushed. The stack is finished with." if i == len(h) else f"Push position {i}. Heights on the stack increase from bottom to top."), **extra)
@end

The width after popping `j` is `i - left`, where `left` is the new top plus 1, or 0 if the stack is empty. Everything between the new top and `j` was popped earlier for being at least as tall as `j`, so the rectangle may run across it. With equal heights, the first one popped gets too narrow a width, but the last of the equals, popped later, gets the full one, so the maximum is still right.

@code py The biggest banner
`heights` lists wall sections of width 1. Return the area of the largest rectangle that fits under them.
== starter
def biggest(heights):
    stack = []
    best = 0
    for i, h in enumerate(heights + [0]):
        pass
    return best
== solution
def biggest(heights):
    stack = []
    best = 0
    for i, h in enumerate(heights + [0]):
        while stack and (heights[stack[-1]] >= h):
            j = stack.pop()
            left = stack[-1] + 1 if stack else 0
            best = max(best, heights[j] * (i - left))
        stack.append(i)
    return best
== tests
check("example", biggest([2, 4, 5, 3, 1, 4]), 9)
check("one bar", biggest([7]), 7)
check("rising", biggest([1, 2, 3]), 4)
check("equal bars", biggest([3, 3, 3]), 9)
check("wide and low", biggest([9, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]), 11)
check("none", biggest([]), 0)
== wrong
def biggest(heights):
    stack = []
    best = 0
    for i, h in enumerate(heights + [0]):
        while stack and h < heights[stack[-1]]:
            j = stack.pop()
            best = max(best, heights[j] * (i - j))
        stack.append(i)
    return best
== hint
Pop while the top bar is at least as tall as the new one. Each popped bar is the height of one candidate rectangle.
== hint
Its width is not `i - j`. It reaches left to just after the new top: `left = stack[-1] + 1 if stack else 0`.
== why
`i - j` forgets the taller bars to the left that were popped before. When `i` is past the end, `heights[j]` is still safe, because the added 0 is only ever compared as `h` and is pushed last.
@end

@code py The biggest empty lot
`plot` is a grid of 0 and 1, where 1 means free land. Return the area of the largest rectangle made only of 1s.
== starter
def largest_free(plot):
    # think of each row as the ground of a histogram
    return 0
== solution
def largest_free(plot):
    if not plot:
        return 0
    heights = [0] * len(plot[0])
    best = 0
    for row in plot:
        for c, cell in enumerate(row):
            heights[c] = heights[c] + 1 if cell == 1 else 0
        stack = []
        for i, h in enumerate(heights + [0]):
            while stack and heights[stack[-1]] >= h:
                j = stack.pop()
                left = stack[-1] + 1 if stack else 0
                best = max(best, heights[j] * (i - left))
            stack.append(i)
    return best
== tests
check("example", largest_free([[1, 0, 1, 1], [1, 1, 1, 1], [0, 1, 1, 1]]), 6)
check("all free", largest_free([[1, 1], [1, 1], [1, 1]]), 6)
check("none free", largest_free([[0, 0]]), 0)
check("a gap resets the column", largest_free([[1], [1], [0], [1]]), 2)
check("one row", largest_free([[1, 1, 0, 1, 1, 1]]), 3)
== wrong
def largest_free(plot):
    heights = [0] * len(plot[0])
    best = 0
    for row in plot:
        for c, cell in enumerate(row):
            heights[c] += cell
        stack = []
        for i, h in enumerate(heights + [0]):
            while stack and heights[stack[-1]] >= h:
                j = stack.pop()
                left = stack[-1] + 1 if stack else 0
                best = max(best, heights[j] * (i - left))
            stack.append(i)
    return best
== hint
For each row, how many free cells in a row stand on top of each other, ending at this row, in each column?
== hint
Update `heights[c]` to `heights[c] + 1` for a 1 and to 0 for a 0. Then solve the banner problem on `heights`.
== why
Every rectangle has a bottom row. When you're at that row, the rectangle fits under the histogram of column heights, so solving one histogram per row covers them all: O(rows × cols).
@end

@ask
? How do I decide between increasing and decreasing?
Ask what you're waiting for. Waiting for something **bigger**: the items that wait get smaller towards the top. Waiting for something **smaller**: they get bigger.
? Why positions and not values?
A position gives you the value by looking it up, and also tells you distances and whether an item has left a window. A value gives you neither.
? Could a heap find window maximums?
Yes, a heap with old entries thrown out when they reach the top works in O(n log n). The deque is O(n) because it can discard beaten items at once. Heaps come later in the course.
@end

@card Next greater item with a stack: what does the stack hold? :: The positions still waiting, their values never increasing from bottom to top.
@card Why is a monotonic stack O(n)? :: Each position is pushed once and popped at most once.
@card Why can the window-maximum deque throw items away? :: An item that is older and no larger than a newer one can never be the maximum again.
@card Histogram: width of the bar popped at position i? :: From just after the new top of the stack to i - 1.
