---
title: Recursion
goal: Write a function that solves a problem by asking itself for a smaller one.
min: 30
needs: dsa/stack, dsa/big-o
---
@predict py Guess the four lines before you run it
def dive(depth):
    if depth == 0:
        return
    print("down", depth)
    dive(depth - 1)
    print("up", depth)

dive(2)
== options
down 2\ndown 1\nup 1\nup 2
down 2\nup 2\ndown 1\nup 1
down 2\ndown 1\nup 2\nup 1
== output
down 2
down 1
up 1
up 2
== why
The line `print("up", depth)` for depth 2 has to wait. `dive(2)` stops at `dive(1)` until that call has completely finished, and only then carries on.
== step 2
| row Call stack: dive(2)
`dive(2)` starts. Its `depth` is 2, so it doesn't return here.
== step 4
| out: down 2
It prints on the way in.
== step 5
| row Call stack: dive(2) | dive(1)
It calls `dive(1)` and pauses on this line. The new call has its own `depth`, which is 1.
== step 4
| out: down 1
`dive(1)` runs the same code from the top, with its own `depth` of 1, and prints on its way in.
== step 5
| row Call stack: dive(2) | dive(1) | dive(0)
`dive(1)` pauses too and calls `dive(0)`.
== step 3
| row Call stack: dive(2) | dive(1)
`dive(0)` returns at once, without calling anything. That's what stops the chain.
== step 6
| out: up 1
| row Call stack: dive(2)
`dive(1)` wakes up exactly where it paused, prints, and ends.
== step 6
| out: up 2
| row Call stack: empty
Then `dive(2)` wakes up. Its `depth` is still 2, because no other call could touch it.
@end

`dive` calls itself. A function that does that is **recursive**, and the technique is **recursion**. Nothing new happens in Python to make it work: it's an ordinary call, and you already know what calls do with a stack.

Each call gets a **frame**: a private record of its arguments, its local variables and the line it has reached. Calling pushes a frame. Returning pops it, and the caller below carries on from where it paused. So code **before** the recursive call runs on the way down, and code **after** it runs on the way back up, in reverse order.

## Solving a problem this way

Say you want the total of a list. With a loop, you carry a running total. Here's another way to find an idea: **suppose the total of a shorter list were handed to you**. What's left to do? Add one number.

That question, "what would I do with the answer to a smaller case?", is how recursive solutions are found. Watch it run.

@viz The total of [5, 2, 9]
`total(xs, i)` means "the total from position `i` to the end". Watch the frames pile up before any addition happens.
== code
def total(xs, i=0):
    if i == len(xs):
        return 0
    rest = total(xs, i + 1)
    return xs[i] + rest
== draw
xs = [5, 2, 9]
frames = []
def total(xs, i=0):
    frames.append(f"total(i={i})")
    show(1, array(xs, hi=i if i < len(xs) else None, dim=range(i), i=i), stack(frames, "frames"), note=f"A new frame with its own `i`, which is {i}. It owes the total of everything from position {i} on.")
    if i == len(xs):
        show(3, array(xs, dim=range(i)), stack(frames, "frames"), vars(returns=0), note="Nothing is left, and the total of nothing is 0. This call can answer without asking anyone.", ask=("What happens next?", ["The frame below wakes up, holding this 0", "The whole function ends and the answer is 0"]))
        frames.pop()
        return 0
    rest = total(xs, i + 1)
    result = xs[i] + rest
    show(5, array(xs, hi=i, ok=range(i + 1, len(xs))), stack(frames, "frames"), vars(rest=rest, returns=result), note=f"The smaller call handed back {rest}. This frame adds its own item, {xs[i]}, and returns {result}.")
    frames.pop()
    return result
answer = total(xs)
show(5, array(xs, ok=range(len(xs))), vars(answer=answer), note=f"The stack is empty and the first caller has {answer}. The additions happened from right to left, on the way back up.")
@end

@rule The three parts of every recursive function
1. **Base case.** An input small enough to answer directly, with no further call.
2. **A smaller call.** Call yourself on an input that's strictly closer to the base case.
3. **Combine.** Build your answer from what the smaller call returned, and `return` it.

Every chain of calls must **reach** a base case. Getting smaller isn't enough if it can jump past.
@end

## Why you may trust the smaller call

You don't need to follow every frame in your head. Check two things only: the base case gives the right answer, and **if** the smaller call returns the right answer, your line turns it into the right answer for this size.

Why is that a proof? Suppose some input gave a wrong result, and take the smallest such input. It isn't a base case, because you checked those. So it makes a smaller call, which is correct, because this was the smallest wrong input. Then your combining line gives the right answer after all. No smallest wrong input can exist, so there are no wrong inputs. Mathematicians call this **induction**.

@fill py This adds n, n-2, n-4 and so on, down to the last positive number. Complete the base case.
== code
def every_other(n):
    if n [[<=]] 0:
        return 0
    return n + every_other(n - 2)

print(every_other(6), every_other(7))
== output
12 16
== why
From 6 the calls go 6, 4, 2, 0. From 7 they go 7, 5, 3, 1, -1 and never see 0. With `n == 0` the odd chain would run past the base case until Python stops it with `RecursionError`. `<=` catches both.
@end

@spot py last_item([4, 8, 1]) returns None. Which line is to blame?
== code
def last_item(xs, i=0):
    if i == len(xs) - 1:  ~~ this is the base case, and it's right for a list with items
        return xs[i]  ~~ it does return the last item, to whoever called this frame
    last_item(xs, i + 1)  #!!

print(last_item([4, 8, 1]))  ~~ printing shows the problem, it doesn't cause it
== why
The deepest frame returns 1 to the frame that called it, and that frame throws the value away. It then reaches the end of the function, which in Python returns `None`. A value only travels up if **every** frame passes it on: `return last_item(xs, i + 1)`.
@end

## Data that contains itself

A loop is a fine way to total a flat list. Recursion earns its place when the data holds smaller copies of itself: a folder with folders in it, a comment with replies, a list with lists in it. You can't know in advance how many loops to nest.

@code py Flatten a list of lists
`flatten([1, [2, [3, 4]], [], 5])` gives `[1, 2, 3, 4, 5]`. The items are numbers or lists, nested to any depth.
== starter
def flatten(items):
    out = []
    for item in items:
        out.append(item)
    return out
== solution
def flatten(items):
    out = []
    for item in items:
        if isinstance(item, list):
            out.extend(flatten(item))
        else:
            out.append(item)
    return out
== tests
check("mixed depths", flatten([1, [2, [3, 4]], [], 5]), [1, 2, 3, 4, 5])
check("a second call starts fresh", flatten([[7]]), [7])
check("very deep", flatten([[[[[[9]]]]]]), [9])
check("empty", flatten([]), [])
== wrong
def flatten(items, out=[]):
    for item in items:
        if isinstance(item, list):
            flatten(item, out)
        else:
            out.append(item)
    return out
== wrong
def flatten(items):
    out = []
    for item in items:
        if isinstance(item, list):
            out.extend(item)
        else:
            out.append(item)
    return out
== hint
`isinstance(item, list)` tells you whether an item is itself a list.
== hint
Suppose `flatten` already works on the inner list. What do you do with what it returns?
== why
The base case is hiding here: a list with no lists inside makes no further call.

One tempting version collects into a default argument, `out=[]`. Python creates that list **once**, when the function is defined, and every later call shares it. The second test catches it: the result still holds the numbers from the first call.
@end

## What it costs

Draw the calls as a tree, each call with the calls it makes below it. **Time** is the number of calls times the work each one does itself. **Extra space** is the depth, the longest chain of frames waiting at once.

| Each call of size n does | Total time | Example |
|---|---|---|
| one call of size n-1, plus constant work | O(n) | `total` |
| one call of size n/2, plus constant work | O(log n) | the next one |
| two calls of size n/2, plus n work | O(n log n) | merge sort, next lesson |
| two calls of size n-1, plus constant work | O(2^n) | the pegs, below |

The second row is worth seeing. To compute 3 to the power 13 you could multiply 13 times. But 3^13 = 3^6 × 3^6 × 3, so one smaller answer, used twice, does half the work.

@viz 3 to the power 13, by halving
Count the frames: how many would `n = 1000` need?
== code
def power(x, n):
    if n == 0:
        return 1
    half = power(x, n // 2)
    if n % 2 == 0:
        return half * half
    return x * half * half
== draw
frames = []
def power(x, n):
    frames.append(f"n={n}")
    show(4 if n else 2, stack(frames, "frames"), vars(n=n), note=f"To get {x}^{n}, first get {x}^{n // 2}." if n else f"{x}^0 is 1. This is the base case.")
    if n == 0:
        frames.pop()
        return 1
    half = power(x, n // 2)
    result = half * half if n % 2 == 0 else x * half * half
    show(6 if n % 2 == 0 else 7, stack(frames, "frames"), vars(n=n, half=half, returns=result), note=f"{n} is even, so square the half: {half} × {half}." if n % 2 == 0 else f"{n} is odd, and two halves only make {n - 1}. Multiply by {x} once more: {x} × {half} × {half}.", ask=("The call waiting below has n = 13 and gets this 729 as its half. What will it return?", ["3 × 729 × 729", "729 × 729", "13 × 729"]) if n == 6 else None)
    frames.pop()
    return result
power(3, 13)
@end

@code py Fast power
Return `x` to the power `n`, for a whole number `n >= 0`, with no `**` or `pow`. The tests count your multiplications: for `n` around a million you may use at most 100.
== starter
def power(x, n):
    result = 1
    for _ in range(n):
        result *= x
    return result
== solution
def power(x, n):
    if n == 0:
        return 1
    half = power(x, n // 2)
    if n % 2 == 0:
        return half * half
    return x * half * half
== tests
check("3 to the 13", power(3, 13), 1594323)
check("anything to the 0", power(7, 0), 1)
check("even exponent", power(2, 10), 1024)
check("a negative base", power(-2, 3), -8)
class Counted:
    used = 0
    def __init__(self, v): self.v = v % 1000
    def __mul__(self, other):
        Counted.used += 1
        return Counted(self.v * (other.v if isinstance(other, Counted) else other))
    __rmul__ = __mul__
check("a large n gives the right last three digits", power(Counted(3), 1000003).v, pow(3, 1000003, 1000))
check("with at most 100 multiplications", Counted.used <= 100, True)
== wrong
def power(x, n):
    if n == 0:
        return 1
    half = power(x, n // 2)
    return half * half
== hint
Work out `half` once, store it, and use it twice.
== hint
`13 // 2` is 6, and two sixes make only 12. What's missing when `n` is odd?
== why
Each call halves `n`, so a million needs about 20 frames and at most 40 multiplications. Writing `power(x, n // 2) * power(x, n // 2)` looks the same and isn't: that's two calls of half the size, about n calls in total, and you're back to O(n).
@end

@quiz A function on size n loops n times, then calls itself twice on size n // 2. What's its total time?
- O(n) | That would be the case if each call did constant work. Here each call also loops over its whole size.
+ O(n log n) | Yes. Each level of the tree does about n work in total (2 halves, then 4 quarters), and there are about log n levels.
- O(n²) | The top call does n work, but the calls below are smaller: their loops add up to n per level, not n per call.
- O(2^n) | Two calls double the number per level, but the size halves, so there are only log n levels.
@end

## A puzzle that asks itself twice

Three pegs, and n discs on the first, biggest at the bottom. Move them all to the third peg, one disc at a time, never a bigger one on a smaller one. Trying moves by hand gets confusing fast.

Ask the smaller question. The biggest disc can only move when the other n-1 are **all on the spare peg**. So: move n-1 to the spare (a smaller copy of the problem), move the big one, move n-1 on top of it (another smaller copy).

@viz The call tree for 3 discs
Each node is one call: how many discs, from which peg to which. Calls with 0 discs do nothing and aren't drawn.
== code
def move(n, src, dst, spare, moves):
    if n == 0:
        return
    move(n - 1, src, spare, dst, moves)
    moves.append((src, dst))
    move(n - 1, spare, dst, src, moves)
== draw
nodes, edges, at, done, moves = [], [], {}, [], []
def build(n, src, dst, spare, x, y, gap):
    name = f"{n}: {src}→{dst}" + "\u200b" * len(nodes)
    nodes.append(name)
    at[name] = (x, y)
    kids = []
    if n > 1:
        for k, (a, b, c) in enumerate([(src, spare, dst), (spare, dst, src)]):
            child = build(n - 1, a, b, c, x + (2 * k - 1) * gap, y + 1, gap / 2)
            edges.append((name, child[0]))
            kids.append(child)
    return (name, n, src, dst, kids)
root = build(3, "A", "C", "B", 3.3, 0, 1.6)
def pic(hi=None):
    return graph(edges, nodes=nodes, at=at, hi=hi, ok=done, directed=True)
show(1, pic(root[0]), note="To move 3 discs from A to C, the call needs two calls for 2 discs, one before its own move and one after.")
def move(call):
    name, n, src, dst, kids = call
    if kids:
        move(kids[0])
    moves.append(f"{src}→{dst}")
    show(5, pic(name), queue(moves, "moves so far"), note=f"Disc {n} goes from {src} to {dst}." + (" The smaller call before it has cleared everything off the top." if kids else " One disc, so nothing is on top of it."), ask=("The two smallest discs are now stacked on B. Which move comes next?", ["the big disc, A to C", "the smallest, B to C"]) if len(moves) == 3 else None)
    done.append(name)
    if kids:
        move(kids[1])
move(root)
show(6, pic(), queue(moves, "moves so far"), note="7 calls with discs, 7 moves. The moves come out in the order of the tree read left, node, right.")
@end

Count the moves: M(n) = 2 × M(n-1) + 1, which gives 2^n - 1. No method can do better, since the big disc forces n-1 discs to travel to the spare and then travel again.

@code py Tiling a strip
A strip is `n` squares long. You cover it with short tiles (1 square) and long tiles (2 squares), and **two long tiles may never touch**. Return the number of different coverings. For `n = 4` there are 4: `1111`, `112`, `121`, `211`. Here `n` is at most 25.
== starter
def ways(n):
    return 0
== solution
def ways(n):
    if n <= 1:
        return 1
    if n == 2:
        return 2
    return ways(n - 1) + ways(n - 3)
== tests
check("empty strip", ways(0), 1)
check("one square", ways(1), 1)
check("two squares", ways(2), 2)
check("three squares", ways(3), 3)
check("four squares", ways(4), 4)
check("ten squares", ways(10), 41)
check("twenty", ways(20), 1873)
== wrong
def ways(n):
    if n <= 1:
        return 1
    return ways(n - 1) + ways(n - 2)
== wrong
def ways(n):
    if n <= 2:
        return 1
    return ways(n - 1) + ways(n - 3)
== hint
Sort the coverings by their **last** tile. Every covering is in exactly one of two groups.
== hint
If the last tile is short, the rest is any covering of `n - 1`. If it's long, what must the tile before it be?
== hint
A long last tile forces a short one before it, so 3 squares are used up and `n - 3` remain. Now check which small `n` your formula can't handle.
== why
The two groups don't overlap and leave nothing out, so adding their sizes counts every covering once. That "sort by the last choice" move solves a great many counting problems. `n = 2` needs its own line, because `11` and `2` are both allowed and there's no room for the forced short tile.
@end

@quiz Why does `ways(n)` get very slow somewhere past `n = 60`?
- The call stack gets too deep | The longest chain is about n frames, so 60 is nowhere near the limit.
+ It works out the same sizes again and again | Yes. `ways(n - 1)` calls `ways(n - 2)`, which calls `ways(n - 3)`, and `ways(n)` also calls `ways(n - 3)` itself. The repeats multiply, so the number of calls grows exponentially.
- Adding large numbers is slow | The numbers have around a dozen digits, which costs almost nothing.
@end

Remembering each answer the first time fixes that. It's the start of dynamic programming, later in the course.

@why Why Python stops you at a certain depth
Each waiting call needs memory, and a function that never reaches its base case would take more and more until the whole program crashed. Python counts the depth and raises `RecursionError` first, which you can read and fix. The default limit is 1,000 frames. This site raises it to 3,000.

So recursion that goes one level per item fails on a list of 100,000. Halving is safe, since a million items need about 20 levels. For long chains, write a loop.
@end

@deep Tail calls, and your own stack
When the recursive call is the very last thing a function does, the old frame has nothing left to do, and some languages reuse it. Python doesn't, on purpose: its creator has written that dropping frames would make error tracebacks much less useful, among other reasons. So a tail call costs a frame like any other.

Any recursion can also be run with a list you use as a stack, which has no depth limit. Flatten can push items in reverse and pop them one at a time:

```py
def flatten(items):
    out, todo = [], items[::-1]
    while todo:
        item = todo.pop()
        if isinstance(item, list):
            todo.extend(item[::-1])
        else:
            out.append(item)
    return out
```
@end

@ask
? Is recursion slower than a loop?
For the same work it's usually somewhat slower in Python, because every call builds a frame. The complexity is the same. Use recursion when the data or the idea is nested.
? How do I choose the base case?
Ask which input you can answer without thinking: an empty list, 0, a single item. Then check that every chain of smaller calls lands on it.
? What should the function promise?
One sentence, such as "returns the total from position i to the end". Write it down first. The base case and the combining line both have to keep that promise.
@end

@card The three parts of a recursive function? :: A base case, a call on a strictly smaller input, and a line that combines its result and returns it.
@card Why may you trust the recursive call while writing the function? :: Induction: if the base case is right and each step is right whenever the smaller answer is right, there's no smallest wrong input.
@card What limits the extra memory of a recursion? :: Its depth, the number of frames waiting at once. Python's default limit is 1,000.
