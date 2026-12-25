---
title: Peak of every window
pattern: Monotonic stack and queue
level: 3
core: yes
lesson: dsa/monotonic-stack
sig: peaks(xs:int[], k:int)->int[]
time: O(n)
space: O(k)
decoys: O(n · k), O(n log n), O(n²)
limits: up to 40,000 numbers; 1 ≤ k ≤ length
---
A noise meter records one reading per second. The council wants the loudest reading in every stretch of `k` seconds: seconds 1 to `k`, then 2 to `k + 1`, and so on until the stretch ends at the last reading. Return these maxima in order, one for each full stretch. If the loudest value occurs twice in a stretch, it's reported once for that stretch. `k` is at least 1 and at most the number of readings.
== cases
[1, 3, -1, -3, 5, 3], 3 => [3, 3, 5, 5]
[4], 1 => [4]
[9, 8, 7], 2 => [9, 8]
[2, 2, 2], 2 => [2, 2]
[1, 2, 3, 4], 4 => [4]
[5, 1, 1, 1, 1], 3 => [5, 1, 1]
[-4, -2, -7, -3], 2 => [-2, -2, -3]
== notes
The stretches are [1,3,-1], [3,-1,-3], [-1,-3,5] and [-3,5,3].
One reading, one stretch.
The 9 has left by the second stretch.
== hint
When a louder reading arrives, can any earlier, quieter one ever be a maximum again?
== hint
No: the new one is in every later stretch that holds the old one, and it's louder. So the readings worth keeping get quieter from oldest to newest.
== hint
Keep a double-ended queue of positions. Remove quieter ones from the back before adding the new position, and remove the front when it falls out of the stretch.
== solution
from collections import deque

def peaks(xs, k):
    q = deque()
    out = []
    for i, x in enumerate(xs):
        while q and xs[q[-1]] <= x:
            q.pop()
        q.append(i)
        if q[0] <= i - k:
            q.popleft()
        if i >= k - 1:
            out.append(xs[q[0]])
    return out
== brute
def peaks(xs, k): return [max(xs[i:i + k]) for i in range(len(xs) - k + 1)]
== gen
def gen(rng, n):
    xs = [rng.randint(-5, 5) for _ in range(n)]; return [xs, rng.randint(1, n)]
def big(rng): return [list(range(40000, 0, -1)), 20000]
== slow
def peaks(xs, k):
    out = []
    for i in range(len(xs) - k + 1):
        m = xs[i]
        for j in range(i, i + k):
            if xs[j] > m: m = xs[j]
        out.append(m)
    return out
== approach
The first solution takes each stretch and reads all `k` numbers to find the largest. Neighbouring stretches share `k - 1` numbers, so almost all of that reading is repeated: O(n · k).

Keeping only the current maximum isn't enough, because when it slides out you don't know the runner-up.

Ask which readings could still become a maximum. Suppose a new reading is at least as loud as an older one. Every later stretch that contains the old one also contains the new one. The old one can never matter again, so drop it.

What survives gets strictly quieter from oldest to newest, so the oldest survivor is the maximum. For each new reading:

1. Pop from the back every position that's not louder than it.
2. Append its position.
3. If the front position is `k` or more behind, it has left the stretch: remove it.
4. Once `k` readings have arrived, the front is the answer.

Only the front can be too old, and only one position expires per step, so one check is enough.

Each position enters once and leaves at most once: O(n) time. The queue holds positions from one stretch: O(k) space.
== pitfalls
Storing values instead of positions. With `[9, 8, 7]` and `k = 2` you can't tell that the 9 has left.
Writing answers before the first stretch is full: `[1, 2, 3, 4]` with `k = 4` has one answer, not four.
Testing `q[0] < i - k` keeps a reading one second too long: `[9, 8, 7]`, `k = 2` gives `[9, 9]`.
Using a plain list and `pop(0)` for the front, which shifts every other item. Use `deque`.
== follow
What if you need the **median** of every stretch?
Dropping quieter readings no longer works, since any of them can become the middle. Keep the stretch in two heaps, the lower half and the upper half, and when a reading expires, mark it and remove it once it reaches the top of its heap. That's O(n log n) time, or a sorted container gives the same bound with less bookkeeping.
== draw
from collections import deque
xs = [4, 3, 5, 4, 2, 1, 6]; k = 3
q = deque(); out_ = []
def view(i):
    return [array(xs, name="readings", hi=i, ok=list(q), window=(max(0, i - k + 1), i)), queue(list(q), name="positions worth keeping"), array(out_ or ["-"], name="answers", index=False)]
show(4, array(xs, name="readings"), vars(k=k), note="The queue will hold positions that can still be a maximum, with their readings falling from front to back.")
for i, x in enumerate(xs):
    while q and xs[q[-1]] <= x:
        j = q.pop()
        show(8, *view(i), note=f"{x} has arrived and is at least as loud as the {xs[j]} at position {j}. It also stays longer, so position {j} can never win again.")
    q.append(i)
    show(9, *view(i), note=f"Position {i} (reading {x}) joins at the back.")
    if q[0] <= i - k:
        j = q.popleft()
        show(11, *view(i), note=f"The front, position {j}, is {k} steps behind, so it's outside the stretch. Remove it.")
    if i >= k - 1:
        out_.append(xs[q[0]])
        show(13, *view(i), note=f"The stretch is full. The front is position {q[0]}, so the loudest reading is {xs[q[0]]}.", ask=("The next reading is 4 and the queue holds the readings 5. What's the next answer?", ["5", "4"]) if i == 2 else None)
