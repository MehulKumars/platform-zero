---
title: The sharpest oven jump
pattern: Arrays
level: 1
core: yes
lesson: dsa/arrays
sig: biggest_rise(temps:int[])->int
time: O(n)
space: O(1)
decoys: O(n²), O(n log n), O(log n)
limits: 0 to 50,000 readings, each from -1,000 to 1,000
---
A bakery writes down its oven temperature every few minutes, oldest first. The head baker wants to know the sharpest jump: the largest amount by which a reading is higher than the reading directly before it. Return that amount. Falls don't count, however big. If the temperature never goes up from one reading to the next, or there are fewer than two readings, return 0.
== cases
[180, 182, 190, 188, 199] => 11
[210, 200, 195] => 0
[] => 0
[175] => 0
[-5, -1] => 4
[100, 150, 90, 130] => 50
[10, 20, 30] => 10
== notes
The jump from 188 to 199 is 11, larger than 8 and 2.
The oven only cools, so there's no rise.
No readings means no pair to compare.
== hint
Which readings does one jump involve, and how many jumps does a list of `n` readings have?
== hint
The largest of many numbers can be found while they're being made. You never need all of them at once.
== hint
Walk from the second reading on. Keep one number, the biggest rise so far, and start it at 0.
== solution
def biggest_rise(temps):
    best = 0
    for i in range(1, len(temps)):
        rise = temps[i] - temps[i - 1]
        if rise > best:
            best = rise
    return best
== brute
def biggest_rise(temps):
    rises = sorted([0] + [later - earlier for earlier, later in zip(temps, temps[1:])])
    return rises[-1]
== gen
def gen(rng, n):
    return [[rng.randint(-9, 9) for _ in range(rng.randint(0, n + 3))]]
def big(rng):
    return [[rng.randint(-1000, 1000) for _ in range(50000)]]
== wrong
def biggest_rise(temps):
    return max(temps) - min(temps) if temps else 0
== wrong
def biggest_rise(temps):
    return max((abs(temps[i] - temps[i - 1]) for i in range(1, len(temps))), default=0)
== wrong
def biggest_rise(temps):
    return max((temps[i] - temps[i - 1] for i in range(1, len(temps))), default=0)
== approach
Most people first build a list of every difference between neighbours, then ask for its largest item. That works, but it goes through the data twice: once to make the differences and again to search them. It also keeps `n - 1` numbers that are each read one time.

To find the largest of a group you only need the largest one seen so far. When a new number arrives, it either beats that record or it can never be the answer, because something at least as big is already held. So each difference can be checked the moment you work it out, and then forgotten.

1. Set `best` to 0. That's also the answer when nothing rises, so falls and short lists need no special case.
2. For each position from 1 to the end, subtract the reading before from the reading here.
3. If that rise is larger than `best`, keep it.
4. Return `best`.

The loop starts at 1 because the first reading has nothing before it. There is one subtraction and one comparison per reading, so the time is O(n). Only `best`, `rise` and the position are stored, however long the list is, so the extra space is O(1).
== pitfalls
Subtracting the smallest reading from the largest ignores both order and distance. For `[199, 150, 180]` it gives 49, but the only rise is 30.

Using `abs` counts falls. For `[210, 200]` the answer is 0, not 10.

Starting the loop at position 0 compares the first reading with `temps[-1]`, which in Python is the last one. `[5, 1, 1]` would report a rise of 4.
== follow
What if the two readings don't have to be neighbours, only the later one must come after the earlier one?
Keep the lowest reading seen so far while you walk. At each reading, the best rise that ends here is the reading minus that lowest value. That is still O(n) time and O(1) space.
== follow
The readings arrive one at a time and never stop. Can you still answer at any moment?
Yes. Store the previous reading and the best rise so far. Each new reading updates both in constant time, and nothing older is ever needed.
== draw
temps = [180, 182, 190, 188, 199, 196]
best = 0
show(2, array(temps), vars(best=best), note="No pair has been compared yet, so the record is 0. If nothing ever rises, this 0 is the answer.")
for i in range(1, len(temps)):
    rise = temps[i] - temps[i - 1]
    show(4, array(temps, hi=[i - 1, i], dim=range(i - 1), i=i), vars(rise=rise, best=best), note=f"{temps[i]} minus {temps[i - 1]} is {rise}. Only these two neighbours matter for this jump.", ask=("Does the record change?", ["yes", "no"] if rise > best else ["no", "yes"]) if i in (2, 3) else None)
    if rise > best:
        best = rise
        show(6, array(temps, hi=[i - 1, i], dim=range(i - 1), i=i), vars(rise=rise, best=best), note=f"{rise} beats the old record, so it's kept.")
show(7, array(temps), vars(best=best), note=f"Every neighbouring pair was checked once. The sharpest jump is {best}.")
