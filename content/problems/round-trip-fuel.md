---
title: Once round the island
pattern: Greedy
level: 2
core: no
lesson: dsa/greedy-intervals
sig: start_at(fuel:int[], cost:int[])->int
time: O(n)
space: O(1)
decoys: O(n²), O(n log n), O(log n)
limits: 1 to 10,000 stations; fuel and cost are 0 or more and the lists are equally long
---
Fuel stations stand in a ring round an island, numbered from 0 in driving order. Station `i` gives you `fuel[i]` litres, and driving from it to the next station uses `cost[i]` litres. The last station leads back to station 0. You start at a station of your choice with an empty tank, and the tank has no size limit. Arriving with exactly 0 litres is fine. Return the smallest station from which you can drive once all the way round, or -1 if there is none.
== cases
[1, 2, 3, 4, 5], [3, 4, 5, 1, 2] => 3
[2, 3], [3, 3] => -1
[5], [5] => 0
[3, 1, 1], [1, 2, 2]
[0, 4], [2, 1]
[2, 0, 0], [0, 1, 1]
== notes
From station 3 the tank reads 3, 6, 4, 2, 0 after each drive and never goes below zero.
The island offers 5 litres and the loop needs 6.
The one drive uses exactly what the station gives.
== hint
Before choosing a station: how do the total fuel and the total cost have to compare for any start to work?
== hint
Suppose you start at station a and first run dry on the drive after station b. You reached every station between them with 0 litres or more. Could starting at one of those do better?
== hint
Walk the stations once. Keep the tank since the current candidate start, and when it drops below zero move the candidate to the next station and empty the tank.
== solution
def start_at(fuel, cost):
    if sum(fuel) < sum(cost):
        return -1
    start = tank = 0
    for i in range(len(fuel)):
        tank += fuel[i] - cost[i]
        if tank < 0:
            start = i + 1
            tank = 0
    return start
== brute
def start_at(fuel, cost):
    n = len(fuel)
    for s in range(n):
        t = 0
        for k in range(n):
            t += fuel[(s + k) % n] - cost[(s + k) % n]
            if t < 0: break
        else: return s
    return -1
== gen
def gen(rng, n): return [[rng.randint(0, 5) for _ in range(n)], [rng.randint(0, 5) for _ in range(n)]]
def big(rng):
    n = 10000; fuel = [1] * n; cost = [1] * n; cost[n - 2] = 2; fuel[n - 1] = 2; return [fuel, cost]
== slow
def start_at(fuel, cost):
    n = len(fuel)
    for s in range(n):
        t = 0
        for k in range(n):
            t += fuel[(s + k) % n] - cost[(s + k) % n]
            if t < 0:
                break
        else:
            return s
    return -1
== wrong
def start_at(fuel, cost):
    start = tank = 0
    for i in range(len(fuel)):
        tank += fuel[i] - cost[i]
        if tank < 0:
            start = i + 1
            tank = 0
    return start if start < len(fuel) else -1
== approach
The first idea is to try every station and drive the loop from it. That's O(n²), and it repeats itself: the drives from station 4 onwards are added up again for every start before 4.

Look at what a failure tells you. You start at `a` and the tank first goes below zero on the drive after `b`. Take any station `m` between `a` and `b`. You arrived at `m` with 0 litres or more. Someone who starts at `m` arrives there with exactly 0, so on every later drive they have no more than you had. They run dry by `b` too. So none of `a` to `b` can be the start, and the next candidate is `b + 1`.

That gives one pass:

1. If all the fuel is less than all the cost, return -1.
2. Add `fuel[i] - cost[i]` to the tank.
3. Below zero: the candidate becomes `i + 1` and the tank starts again at 0.

Why does the last candidate get all the way round? It reaches the end of the list without running dry. The stretches before it each lost fuel, and since the whole loop doesn't lose fuel, what's left in the tank covers those losses. Every smaller station was ruled out, so it's also the smallest.

Each station is visited a fixed number of times, so O(n) time, and only two numbers are stored.
== pitfalls
Leaving out the total check. With `[2, 3]` and `[3, 3]` the walk ends with a candidate that can't finish, or one past the end of the list.
== pitfalls
Restarting at `i` in place of `i + 1`. The drive after station `i` is the one that emptied the tank, as in `[0, 4]`, `[2, 1]`, where the answer is 1.
== pitfalls
Treating 0 litres as a failure. `[5]`, `[5]` arrives with nothing left and still counts, so test `tank < 0`.
== follow
Why does "enough fuel in total" guarantee that some start works?
Draw the running total of `fuel - cost` from station 0 and begin just after its lowest point. Up to the end of the list the total never falls below that low point, so the tank stays at 0 or more. After wrapping round, the gain made after the low point pays for everything before it, because the whole loop sums to 0 or more.
== draw
fuel = [1, 2, 3, 4, 5]; cost = [3, 4, 5, 1, 2]
gain = [f - c for f, c in zip(fuel, cost)]
show(1, array(gain, name="fuel - cost"), note="Each cell is what one station adds after paying for the drive that follows it. Only this difference matters.")
show(2, array(gain, name="fuel - cost"), vars(fuel=sum(fuel), cost=sum(cost)), note="The island gives as much as the loop needs, so some start can work. With less, we would return -1 here.")
start = tank = 0
for i in range(len(fuel)):
    before = tank; tank += gain[i]
    ask = None
    if i == 0: ask = ("The tank is now below zero. Which station is the next candidate?", ["station 1", "station 0 again", "station 4"])
    show(6, array(gain, name="fuel - cost", i=i, start=start, dim=range(start)), vars(tank=tank), note=f"{before} plus {gain[i]} gives {tank}. " + ("It's below zero, so this candidate can't get past here." if tank < 0 else f"Still not negative, so station {start} stays the candidate."), ask=ask)
    if tank < 0:
        start = i + 1; tank = 0
        show(8, array(gain, name="fuel - cost", start=start, dim=range(start)), vars(start=start, tank=tank), note=f"No station up to {i} can be the start, since each would arrive here with no more fuel than we had. Try station {start} with an empty tank.")
show(10, array(gain, name="fuel - cost", ok=range(start, len(fuel)), dim=range(start)), vars(start=start, tank=tank), note=f"Station {start} reached the end with {tank} litres, enough to pay for the losses before it. It's the answer.")
