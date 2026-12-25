---
title: The tap with a limit
pattern: Design
level: 1
core: yes
lesson: dsa/design
sig: class Tap(limit:int); use(time:int)->bool
time: O(1)
space: O(limit)
decoys: O(n), O(log n), O(n²)
limits: up to 20,000 calls; 1 ≤ limit ≤ 100,000; times are in seconds, from 0, and never go down
---
A campsite's water tap may be used at most `limit` times in any 60 seconds. Build `Tap(limit)` with a method `use(time)` that says whether someone pressing the button at that second gets water.

The press at `time` is allowed if fewer than `limit` presses were **allowed** at times later than `time - 60`. So a use exactly 60 seconds old no longer counts. Refused presses never count. Several presses can share a second, and they're handled in order.
== cases
["Tap", 2], ["use", 0], ["use", 10], ["use", 20], ["use", 60], ["use", 61] => [true, true, false, true, false]
["Tap", 1], ["use", 5], ["use", 5], ["use", 64], ["use", 65] => [true, false, false, true]
["Tap", 3] => []
["Tap", 1], ["use", 0], ["use", 30], ["use", 59], ["use", 60] => [true, false, false, true]
["Tap", 2], ["use", 1], ["use", 2], ["use", 500], ["use", 500], ["use", 500] => [true, true, true, true, false]
== notes
At 20 the tap has already served 0 and 10. At 60 the use at 0 is old enough to drop. At 61 the uses at 10 and 60 still count.
The second press at 5 is refused. 64 is 59 seconds after 5, and 65 is exactly 60.
No presses, so no answers.
== hint
When a press arrives, which earlier presses can still matter? Can one that stopped mattering ever matter again?
== hint
Times only go forwards, so presses expire in the same order in which they happened: oldest first.
== hint
Keep a queue of the times of allowed presses. Drop from the front while it is 60 or more seconds old, then allow the press if the queue is shorter than `limit`.
== solution
from collections import deque

class Tap:
    def __init__(self, limit):
        self.limit = limit
        self.recent = deque()

    def use(self, time):
        while self.recent and self.recent[0] <= time - 60:
            self.recent.popleft()
        if len(self.recent) < self.limit:
            self.recent.append(time)
            return True
        return False
== brute
class Tap:
    def __init__(self, limit): self.limit, self.all = limit, []
    def use(self, time):
        ok = len([t for t in self.all if t > time - 60]) < self.limit
        if ok: self.all.append(time)
        return ok
== gen
def gen(rng, n):
    t, ops = 0, [["Tap", rng.randint(1, 3)]]
    for _ in range(n * 3):
        t += rng.choice([0, 0, 1, 10, 30, 59, 60, 61]); ops.append(["use", t])
    return ops
def big(rng):
    return [["Tap", 100000]] + [["use", k // 500] for k in range(20000)]
== slow
class Tap:
    def __init__(self, limit):
        self.limit, self.all = limit, []
    def use(self, time):
        count = 0
        for t in self.all:
            if t > time - 60:
                count += 1
        if count < self.limit:
            self.all.append(time)
            return True
        return False
== wrong
class Tap:
    def __init__(self, limit):
        self.limit, self.minute, self.count = limit, -1, 0
    def use(self, time):
        if time // 60 != self.minute:
            self.minute, self.count = time // 60, 0
        if self.count < self.limit:
            self.count += 1
            return True
        return False
== wrong
from collections import deque

class Tap:
    def __init__(self, limit):
        self.limit, self.recent = limit, deque()
    def use(self, time):
        while self.recent and self.recent[0] <= time - 60:
            self.recent.popleft()
        self.recent.append(time)
        return len(self.recent) <= self.limit
== approach
The first solution stores every allowed time and, on each press, counts those newer than `time - 60`. It walks past the same ancient entries on every call, although they can never count again: time only moves forwards.

So delete them. Which ones expire first? The oldest. They were added first and they leave first, which is what a **queue** does: add at the back, remove at the front.

1. While the front of the queue is at or before `time - 60`, remove it.
2. What remains is exactly the allowed presses that still count.
3. If there are fewer than `limit`, add `time` and allow the press.
4. Otherwise refuse, and add nothing.

The queue is in time order, so once the front is recent enough, everything behind it is too, and the removing can stop.

One call may remove many entries, but each entry is added once and removed at most once. Over n calls that is at most 2n queue steps, so a call costs O(1) on average (amortised). The queue never holds more than `limit` times: O(limit) space.
== pitfalls
Counting per calendar minute is a different rule. With `limit` 2, presses at 59, 59, 60, 60 would all be allowed: four in two seconds.

Don't store refused presses. With `limit` 1, presses at 0, 30, 59, 60 must end with `true`; if 30 and 59 are stored, 60 is refused.

The boundary: a press at 0 is gone at time 60, so compare with `<=`.
== follow
Millions of uses are allowed per minute. Can you use less memory?
Group equal seconds: keep at most 60 pairs of second and count, plus a running total. Memory becomes constant, and with whole seconds the answers stay exactly the same.
== follow
There are many taps, one per campsite.
Keep one queue per tap in a dictionary keyed by the tap's id, and delete a queue when it has been empty for a while so idle taps cost nothing.
== draw
from collections import deque
recent, limit, answers = deque(), 2, []
times = [0, 10, 20, 60, 61, 75]
show(6, array(times, name="presses"), queue(recent, name="recent"), vars(limit=limit), note="At most 2 uses in any 60 seconds. The queue holds the times of allowed presses, oldest at the front.")
for i, t in enumerate(times):
    while recent and recent[0] <= t - 60:
        old = recent.popleft()
        show(10, array(times, name="presses", hi=i), queue(recent, name="recent"), vars(time=t), note=f"{old} is {t - old} seconds old at time {t}. It no longer counts, so drop it from the front.")
    ok = len(recent) < limit
    ask = ("Is the press at 20 allowed?", ["no, 0 and 10 still count", "yes"]) if t == 20 else ("Which press is in the way at 61?", ["both 10 and 60", "0 and 10", "none"]) if t == 61 else None
    if ask: show(11, array(times, name="presses", hi=i), queue(recent, name="recent"), vars(time=t), note=f"A press at {t}. Count what is left in the queue and compare with the limit.", ask=ask)
    if ok: recent.append(t)
    answers.append(ok)
    show(12 if ok else 14, array(times, name="presses", hi=i, ok=[j for j in range(i + 1) if answers[j]], bad=[j for j in range(i + 1) if not answers[j]]), queue(recent, name="recent"), vars(time=t, answer=ok), note=f"Fewer than {limit} were waiting, so allow it and add {t} at the back." if ok else f"{len(recent)} uses are still recent. Refuse, and don't store {t}.")
