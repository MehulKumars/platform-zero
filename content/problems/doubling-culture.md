---
title: The growing culture
pattern: Recursion
level: 1
core: yes
lesson: dsa/recursion
sig: grow(b:int, h:int, m:int)->int
time: O(log n)
space: O(log n)
decoys: O(n), O(1), O(n log n)
limits: 1 ≤ b ≤ 1,000,000; 0 ≤ h ≤ 1,000,000,000; 1 ≤ m ≤ 1,000,000; n is the number of hours h
---
A lab culture starts as one cell, and every hour each cell becomes `b` cells (2 when it simply doubles). After `h` hours there are `b` to the power `h` cells, far too many to write down. The lab labels samples with the remainder after dividing that count by `m`. Return that remainder. With `h = 0` there is still one cell, so the answer is `1 % m`.
== cases
2, 10, 1000 => 24
3, 5, 7 => 5
2, 0, 1 => 0
5, 0, 9
7, 1, 100
10, 1000000000, 999983
1000000, 999999999, 999999
== notes
2 to the 10th is 1024, and 1024 leaves 24 after dividing by 1000.
3 to the 5th is 243, which leaves 5 after dividing by 7.
One cell, divided by 1, leaves nothing.
== hint
If you already knew the number of cells after 50 hours, how would you get the number after 100 hours?
== hint
The count after `h` hours is the count after half the time, multiplied by itself. An odd `h` needs one more factor of `b`.
== hint
Write a function of `h` that calls itself once on `h // 2`, keeps that result in a variable, and reduces every product by `m`.
== solution
def grow(b, h, m):
    if h == 0:
        return 1 % m
    half = grow(b, h // 2, m)
    result = half * half % m
    if h % 2 == 1:
        result = result * b % m
    return result
== brute
def grow(b, h, m):
    return pow(b, h, m)
== gen
def gen(rng, n): return [rng.randint(1, 30), rng.randint(0, 4 * n), rng.choice([1, 2, 7, 10, 97, 1000, 999983])]
def big(rng): return [2, 1000000000, 999983]
== slow
def grow(b, h, m):
    count = 1 % m
    for _ in range(h):
        count = count * b % m
    return count
== approach
The first solution multiplies by `b` once per hour, taking the remainder each time so the number stays small. It's correct, and for a billion hours it does a billion multiplications, each one a tiny step from the last.

Exponents add when you multiply: `b^50 · b^50 = b^100`. So once you know the count for half the hours, a single multiplication gives the count for all of them. That one result is used twice without being computed twice.

1. With `h = 0`, return `1 % m`.
2. Solve the same problem for `h // 2` hours and keep the answer.
3. Multiply it by itself.
4. If `h` is odd, the halves add up to one hour short, so multiply by `b` once more.
5. Take `% m` after every multiplication.

Taking the remainder early is allowed: the remainder of a product depends only on the remainders of its factors. It also keeps every number below m · m or m · b.

Each call halves `h`, so there are about log₂ h calls, around 30 for a billion. Each does at most two multiplications: O(log n) time, and O(log n) space for the calls that wait on the stack.
== pitfalls
- Calling `grow(b, h // 2, m)` twice instead of saving it. The calls double at every level and you're back to about `h` of them.
- Returning 1 for `h = 0` without `% m`. For `2, 0, 1` the answer is 0.
- Forgetting the extra `b` when `h` is odd. `3, 5, 7` then gives the wrong power.
- Computing the whole power first and reducing at the end. With `b = 2`, the number for a billion hours has about 300 million digits.
- In languages with fixed-size integers, `half * half` can overflow if the type holds only 32 bits.
== follow
Write it without recursion, using O(1) space.
Keep `result = 1 % m` and `power = b % m`, and read `h` bit by bit from the right. When the current bit is 1, multiply `result` by `power`. Then square `power` and halve `h`. It's the same number of multiplications with no call stack.
== draw
b, h, m = 3, 13, 1000
calls = []
def grow(e):
    calls.append(f"h={e}")
    if e == 0:
        show(3, stack(calls, name="calls"), vars(b=b, m=m), note="No hours left to split. One cell, so return 1.")
        calls.pop()
        return 1 % m
    show(4, stack(calls, name="calls"), vars(b=b, m=m), note=f"For {e} hours, first solve {e // 2} hours.", **({"ask": ("How many times does this call ask for the half?", ["once, and it keeps the result", "twice, once for each half"])} if e == 13 else {}))
    half = grow(e // 2)
    result = half * half % m
    if e % 2:
        result = result * b % m
        note = f"{e} is odd: square {half}, then multiply by {b} once more. Keeping the last three digits gives {result}."
    else:
        note = f"{e} is even: square {half}. Keeping the last three digits gives {result}."
    show(7 if e % 2 else 5, stack(calls, name="calls"), vars(half=half, result=result), note=note)
    calls.pop()
    return result
answer = grow(h)
show(8, vars(answer=answer, hours=h, calls=5), note=f"3 to the 13th is 1,594,323, and its remainder by 1000 is {answer}. It took 5 calls, not 13 rounds.")
