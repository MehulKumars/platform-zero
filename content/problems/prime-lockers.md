---
title: Lockers with prime numbers
pattern: Maths and geometry
level: 1
core: yes
lesson: dsa/maths-geometry
sig: count(n:int)->int
time: O(n log log n)
space: O(n)
decoys: O(n²), O(n√n), O(log n)
limits: 0 ≤ n ≤ 2,000,000
---
A school has lockers numbered 1, 2, 3 and so on, up to `n - 1`. For a treasure hunt, a teacher puts a clue in every locker whose number is prime: a whole number above 1 that can be divided exactly only by 1 and by itself.

Return how many clues are needed, which is the number of primes below `n`. The number `n` itself doesn't count. When there are no such lockers, or none of them is prime, return 0.
== cases
12 => 5
3 => 1
2 => 0
0 => 0
1 => 0
4 => 2
5 => 2
26 => 9
50 => 15
10000 => 1229
== notes
The primes below 12 are 2, 3, 5, 7 and 11.
Lockers 1 and 2 exist, and only 2 is prime.
There is only locker 1, and 1 is not a prime.
== hint
Testing one number means looking for its divisors. Could you start from the divisors and visit the numbers they divide?
== hint
When you find a prime `p`, every multiple of `p` is not a prime. Cross them all off in one go, starting at `p * p`.
== hint
Keep a list of true and false, one place per number. Walk from 2 upwards: a number not yet crossed off is a prime, so count it and cross off its multiples.
== solution
def count(n):
    crossed = [False] * n
    primes = 0
    for p in range(2, n):
        if not crossed[p]:
            primes += 1
            for multiple in range(p * p, n, p):
                crossed[multiple] = True
    return primes
== brute
def count(n):
    return sum(all(k % d for d in range(2, k)) for k in range(2, n))
== gen
def gen(rng, n): return [rng.randint(0, n * 40)]
def big(rng): return [2000000]
== slow
def count(n):
    primes = 0
    for k in range(2, n):
        d = 2
        while d * d <= k and k % d:
            d += 1
        if d * d > k:
            primes += 1
    return primes
== wrong
def count(n):
    primes = 0
    for k in range(2, n + 1):
        d = 2
        while d * d <= k and k % d:
            d += 1
        if d * d > k:
            primes += 1
    return primes
== approach
The first solution takes each number and tries divisors on it: 2, 3, 4, up to its square root. It asks "does 3 divide this?" separately for every number, although the answer is yes for every third one and you know which.

So turn the question round. Instead of looking for the divisors of a number, take a divisor and mark everything it divides. Its multiples are reached by adding, with no division and no misses.

1. Make a list with one flag per number below `n`, all off.
2. Walk `p` from 2 upwards. If `p` is not crossed off, no smaller prime divides it, so it is a prime. Count it.
3. Cross off `p * p`, `p * p + p`, and so on.

Why may crossing start at `p * p`? A smaller multiple is `k · p` with `k < p`. That `k` has a prime factor smaller than `p`, so the number was crossed off when that prime had its turn.

This is the sieve of Eratosthenes. The crossing costs n/2 + n/3 + n/5 + … over the primes, and that sum grows like n log log n, which is close to n. The flags take O(n) space.
== pitfalls
"Below `n`" excludes `n`. For `n = 3` the answer is 1, because only 2 counts.

0 and 1 are not primes. Start the walk at 2, so `n = 2` gives 0.

With `n = 0` or `n = 1` the list is empty or has one place, and nothing may be read from it. A loop from 2 to `n` does no rounds then.
== follow
You only need the primes between a billion and a billion plus 100,000.
First sieve the primes up to the square root of the upper end, about 31,700. Then make flags for the 100,001 numbers of the window and cross off, for each small prime, its multiples that fall inside it. This is called a segmented sieve and never builds the billion-long list.
== draw
n = 30
crossed = [False] * n
nums = list(range(2, n))
primes, found = 0, []
def pic(hi=None, bad=()):
    cells = [[v for v in range(r, r + 10)] for r in range(0, n, 10)]
    at = lambda v: (v // 10, v % 10)
    return grid(cells, hi=[at(hi)] if hi is not None else None, ok=[at(v) for v in found if v != hi], dim=[(0, 0), (0, 1)] + [at(v) for v in range(n) if crossed[v] and v not in bad], bad=[at(v) for v in bad])
show(2, pic(), vars(primes=0), note="One flag for each number below 30. 0 and 1 are never primes, and nothing else is crossed off yet.")
for p in range(2, n):
    if not crossed[p]:
        primes += 1; found.append(p)
        ms = list(range(p * p, n, p))
        if ms:
            show(6, pic(hi=p), vars(p=p, primes=primes), note=f"{p} was never crossed off, so no smaller prime divides it. It is a prime.", ask=("Where does crossing off for 5 begin?", ["at 25", "at 10", "at 5"]) if p == 5 else None)
            for m in ms: crossed[m] = True
            show(8, pic(hi=p, bad=ms), vars(p=p, primes=primes), note=f"Cross off the multiples of {p} from {p * p}. " + ("Smaller ones, such as 2 · 3, were crossed off already." if p > 2 else "Every other number from 4 goes."))
show(5, pic(), vars(primes=primes), note=f"From 7 on, `p * p` is at least 49, past the end, so there is nothing more to cross off. Each number still standing is a prime.")
show(9, pic(), vars(primes=primes), note=f"There are {primes} primes below 30.")
