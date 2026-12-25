---
title: One year in the album
pattern: Binary search
level: 1
core: yes
lesson: dsa/binary-search
sig: find_run(years:int[], year:int)->int[]
time: O(log n)
space: O(1)
decoys: O(n), O(log n + k), O(n log n)
limits: up to 20,000 stamps; years in increasing order, repeats allowed
---
A collector's album holds stamps in the order of the year they were issued, so all stamps from one year sit together. Given the year of every stamp, in album order, and one `year` to look for, return `[first, last]`: the positions, counting from 0, of the first and the last stamp of that year. If there is exactly one, both numbers are the same. If there is none, or the album is empty, return `[-1, -1]`. A single year may fill most of the album, and your search should stay fast then.
== cases
[1951, 1960, 1960, 1960, 1974], 1960 => [1, 3]
[1951, 1960, 1974], 1965 => [-1, -1]
[], 1900 => [-1, -1]
[1951, 1960, 1974], 1974
[1951, 1960, 1974], 1999
[1951, 1960], 1900
[1980, 1980, 1980, 1980], 1980
[7], 7
== notes
The three stamps from 1960 are at positions 1, 2 and 3.
No stamp is from 1965.
The album is empty.
== hint
Finding some stamp from the year is one search. Why isn't that enough, and what would walking outwards from it cost?
== hint
The first stamp of the year is the first position holding a value of at least `year`. Which similar question finds where the run ends?
== hint
Write one function that returns the first position with a value of at least `target`. Call it for `year` and for `year + 1`, and check that the first position really holds `year`.
== solution
def find_run(years, year):
    def first_at_least(target):
        lo, hi = 0, len(years)
        while lo < hi:
            mid = (lo + hi) // 2
            if years[mid] < target:
                lo = mid + 1
            else:
                hi = mid
        return lo

    first = first_at_least(year)
    if first == len(years) or years[first] != year:
        return [-1, -1]
    return [first, first_at_least(year + 1) - 1]
== brute
def find_run(years, year):
    at = [i for i, y in enumerate(years) if y == year]
    return [at[0], at[-1]] if at else [-1, -1]
== gen
def gen(rng, n):
    xs = sorted(rng.randint(1, rng.choice([2, 8])) for _ in range(n - 1)); return [xs, rng.randint(0, 9)]
== wrong
def find_run(years, year):
    lo, hi = 0, len(years) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if years[mid] == year:
            return [mid, mid]
        if years[mid] < year: lo = mid + 1
        else: hi = mid - 1
    return [-1, -1]
== approach
Reading the album from the front and noting the first and last match is O(n). A common improvement is to binary search for any stamp of the year and then step left and right to the ends of the run. That reads the run one stamp at a time, so when one year fills the album it's O(n) again.

The ends of the run can be searched for directly. In a sorted list, "is this year at least `target`?" answers no for a stretch and then yes for the rest. Binary search finds the point where it changes.

1. Find the first position with a year of at least `year`. If the run exists, it starts here.
2. If that position is past the end, or holds a different year, the year is missing.
3. Find the first position with a year of at least `year + 1`. That is the first stamp after the run.
4. The last stamp of the year is one position before it.

Step 3 works because years are whole numbers, so "greater than `year`" and "at least `year + 1`" mean the same. One function serves both ends, which leaves one loop to get right.

Two binary searches cost O(log n), however long the run is, and only a few positions are stored.
== pitfalls
Check `first == len(years)` before reading `years[first]`, or `[1951, 1960, 1974], 1999` and the empty album crash.
A missing year still has a position where it would go. `[1951, 1960, 1974], 1965` must give `[-1, -1]`, not a position.
The second search gives the first stamp **after** the run. Subtract 1.
Walking outwards from one match is O(n) on `[1980, 1980, 1980, 1980]`.
== follow
How many stamps are from the years `a` to `b` inclusive?
`first_at_least(b + 1) - first_at_least(a)`. It's two searches, O(log n), and it gives 0 when no stamp is in the range, so no special case is needed.
== follow
The values are now decimals, so `year + 1` no longer works. What do you do?
Write the second search with `<=` in place of `<`, which finds the first value greater than the target. These are Python's `bisect_left` and `bisect_right`.
== draw
years, year = [1951, 1955, 1960, 1960, 1960, 1960, 1974, 1980], 1960
n = len(years)
show(12, array(years), vars(year=year), note=f"Search twice: once for where {year} starts, once for where the next year would start.")
def search(target, ask):
    lo, hi = 0, n
    gone = lambda: [i for i in range(n) if i < lo or i >= hi]
    show(3, array(years, lo=lo), vars(target=target, lo=lo, hi=hi), note=f"Looking for the first position with a year of at least {target}. It is somewhere from 0 to {n}.")
    while lo < hi:
        mid = (lo + hi) // 2
        v = years[mid]
        small = v < target
        q = (f"Position {mid} holds {v} and the target is {target}. What moves?", ["lo, past mid", "hi, down to mid"] if small else ["hi, down to mid", "lo, past mid"]) if ask else None
        ask = False
        show(6, array(years, dim=gone(), hi=mid, lo=lo, mid=mid), vars(target=target, lo=lo, hi=hi), note=f"Look at position {mid}: it holds {v}.", ask=q)
        if small: lo = mid + 1
        else: hi = mid
        show(8 if small else 10, array(years, dim=gone(), lo=lo), vars(lo=lo, hi=hi), note=f"{v} is below {target}, so the place is after position {mid}." if small else f"{v} is at least {target}, so the place is {mid} or earlier. Don't stop here: an earlier one may qualify.")
    return lo
first = search(year, True)
show(13, array(years, ok=first, first=first), vars(first=first), note=f"Position {first} holds {years[first]}, so the year exists and starts there.")
after = search(year + 1, False)
show(15, array(years, ok=range(first, after), first=first, last=after - 1), vars(answer=[first, after - 1]), note=f"Position {after} is the first stamp after the run, so the last {year} stamp is at {after - 1}.")
