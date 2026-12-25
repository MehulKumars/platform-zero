---
title: Recursion
goal: Solve nested problems with a base case and a smaller step.
min: 30
checkpoint: yes
---
@predict py A function that calls itself. What does it print?
def countdown(n):
    if n == 0:
        print("go")
    else:
        print(n)
        countdown(n - 1)

countdown(3)
== output
3
2
1
go
== why
`countdown(3)` prints 3 and then calls `countdown(2)`, which prints 2 and calls `countdown(1)`, and so on. `countdown(0)` prints `go` and calls nothing, so the chain ends there.
@end

A function that calls itself is called **recursive**. It suits problems that contain a smaller copy of themselves: to count down from 3, say 3 and then count down from 2.

@rule How to write one that works
1. **Base case**: an input so small that you can answer it directly, with no further call.
2. **Recursive case**: make the problem smaller, call the function on the smaller problem, and use what comes back.
3. Every path through the function ends in one of those two.
4. Every call must get **closer** to a base case.
5. While writing case 2, assume the smaller call already gives the right answer. Your only job is to combine it with the piece you held back.
@end

Take the factorial of `n`, written n!: the product of the whole numbers from 1 to `n`. 4! is 4 × 3 × 2 × 1. Look at the end of that and you see 3!, so n! is `n` times (n − 1)!, and 1! is 1.

```py
def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)
```

## Each call has its own variables

While `factorial(4)` waits for `factorial(3)`, it can't be thrown away: it still has a multiplication to do. Python keeps it, with its own `n`, and starts a new call on top. This pile of unfinished calls is the **call stack**. The newest call is on top, and only the top one is running.

@walk py factorial(4), down and back up
== code
def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print(factorial(4))
== step 6
| row Call stack: module
The program itself is at the bottom of the stack.
== step 4
| row Call stack: module | factorial n=4
`factorial(4)` starts. 4 isn't 1 or less, so it needs `factorial(3)` before it can multiply.
== step 4
| row Call stack: module | factorial n=4 | factorial n=3
A new call with a new `n`. The `n` that holds 4 is still there underneath, untouched.
== step 4
| row Call stack: module | factorial n=4 | factorial n=3 | factorial n=2
The same again.
== step 3
| row Call stack: module | factorial n=4 | factorial n=3 | factorial n=2 | factorial n=1
| ask: What happens to the stack now? :: the top call returns 1 and is removed | every call ends at once | another call is added with n=0
`n` is 1, the base case. This call returns 1 without calling anything.
== step 4
| row Call stack: module | factorial n=4 | factorial n=3 | factorial n=2
The call with `n=2` receives that 1. It can now finish: 2 × 1 = 2.
== step 4
| row Call stack: module | factorial n=4 | factorial n=3
The call with `n=3` receives 2 and returns 3 × 2 = 6.
== step 4
| row Call stack: module | factorial n=4
The call with `n=4` receives 6 and returns 4 × 6 = 24.
== step 6
| row Call stack: module
| out: 24
The last call to start was the first to finish. The calls return in the reverse of the order they were made.
@end

## Before the call and after it

Because a call waits while the smaller one runs, where you put a line matters. Code **before** the recursive call runs on the way down. Code **after** it runs on the way back up.

@predict py Where does each print land?
def dive(n):
    if n == 0:
        print("bottom")
        return
    print("down", n)
    dive(n - 1)
    print("up", n)

dive(2)
== options
down 2\ndown 1\nbottom\nup 1\nup 2
down 2\nup 2\ndown 1\nup 1\nbottom
down 2\ndown 1\nbottom\nup 2\nup 1
== output
down 2
down 1
bottom
up 1
up 2
== why
The call with `n` equal to 2 is paused at `dive(n - 1)` for as long as everything below it takes. Its `up 2` is therefore the last thing printed.
== step 9
| row Call stack: module
The program calls `dive(2)`.
== step 5
| row Call stack: module | n=2
| out: down 2
Printed before going deeper.
== step 5
| row Call stack: module | n=2 | n=1
| out: down 1
The call with 2 is waiting on line 6.
== step 3
| row Call stack: module | n=2 | n=1 | n=0
| out: bottom
The base case. A bare `return` ends the call and hands back `None`.
== step 7
| row Call stack: module | n=2 | n=1
| out: up 1
The call with 1 carries on after line 6.
== step 7
| row Call stack: module | n=2
| out: up 2
Now the call with 2 carries on.
@end

## The smaller answer has to come back

@spot py total([2, 3, 5]) should be 10, but it gives None. Which line is wrong?
== code
def total(numbers):
    if len(numbers) == 0:  ~~ the right base case: an empty list adds up to 0
        return 0  ~~ correct, and it's the only return the program has
    numbers[0] + total(numbers[1:])  #!!

print(total([2, 3, 5]))  ~~ a normal call
== why
The line works out the right sum and then throws it away. Without `return`, a function ends by giving back `None`, so every call above the base case answers `None`. The line should start with `return`. (`numbers[1:]` is a slice, the same as with strings: everything from position 1 on, as a new list.)
@end

@code py Add up the digits
Write `digit_sum(n)` for a whole number `n` of 0 or more, using recursion and no loop. `digit_sum(4096)` is 4 + 0 + 9 + 6, which is 19.
== starter
def digit_sum(n):
    pass
== solution
def digit_sum(n):
    if n < 10:
        return n
    return n % 10 + digit_sum(n // 10)
== tests
check("one digit", digit_sum(7), 7)
check("zero", digit_sum(0), 0)
check("several digits", digit_sum(4096), 19)
check("zeros at the end", digit_sum(1200), 3)
check("a long number", digit_sum(987654321987654321), 90)
== wrong
def digit_sum(n):
    if n == 0:
        return 0
    n % 10 + digit_sum(n // 10)
== wrong
def digit_sum(n):
    if n < 10:
        return n
    return n // 10 + digit_sum(n % 10)
== hint
`n % 10` is the last digit, and `n // 10` is the number with the last digit removed.
== hint
Which numbers are so small that the digit sum is the number itself?
== why
Each call keeps one digit and passes on a shorter number, so every call is one digit closer to the base case. `n < 10` covers zero too.
@end

## When the base case is never reached

```py
def countdown(n):
    if n == 0:
        return "done"
    return countdown(n - 2)

countdown(5)        # 5, 3, 1, -1, -3, ... steps straight over 0
```

Rule 4 is broken: the calls move past the base case. The stack can't grow for ever, so Python gives up after a set depth with `RecursionError: maximum recursion depth exceeded`. Writing the base case as `n <= 0` fixes this one.

@rule The depth limit
1. Python counts how many calls are on the stack. Going past the limit raises `RecursionError`.
2. In standard Python the limit is about **1000**. This site raises it to 3000.
3. The limit is on depth, meaning calls waiting at the same moment, and not on how many calls happen in total.
4. Python doesn't reuse a finished-looking call. Even `return countdown(n - 2)`, with nothing left to do afterwards, keeps the old call on the stack.
@end

So recursion that goes one step per item, over a long list, should be a `for` loop. Recursion earns its place when the depth stays small or the data is nested.

@why Why there's a limit at all
Each waiting call uses memory. Without a limit, a function with a broken base case would keep piling up calls until it ran out of room and took the whole interpreter down with it, with no useful message. The limit turns that into an ordinary error with a traceback that shows which function repeated. The price is that a correct but very deep recursion hits it too. Keeping every call, even a finished-looking one, uses up depth sooner. In return, the traceback can show the chain of calls that led to the problem.
@end

## Calls that branch

The Fibonacci numbers go 0, 1, 1, 2, 3, 5: each is the sum of the two before it. Counting positions from 0, the rule turns straight into code.

```py
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)
```

Each call can now make two more. Watch how often the same question is asked.

@viz The calls behind fib(5)
Each circle is one call, and the number in it is `n`.
== draw
z = "\u200b"
ids = ["5", "4", "3" + z, "3", "2" + z, "2" + z*2, "1" + z, "2", "1" + z*2, "1" + z*3, "0" + z, "1" + z*4, "0" + z*2, "1" + z*5, "0" + z*3]
# parent, child
edges = [(ids[0], ids[1]), (ids[0], ids[2]), (ids[1], ids[3]), (ids[1], ids[4]), (ids[2], ids[5]), (ids[2], ids[6]),
         (ids[3], ids[7]), (ids[3], ids[8]), (ids[4], ids[9]), (ids[4], ids[10]), (ids[5], ids[11]), (ids[5], ids[12]),
         (ids[7], ids[13]), (ids[7], ids[14])]
at = dict(zip(ids, [(2.6, 0), (1.3, 1), (3.9, 1), (0.7, 2), (2.1, 2), (3.3, 2), (4.5, 2),
                    (0.35, 3), (1.05, 3), (1.75, 3), (2.45, 3), (2.95, 3), (3.65, 3), (0, 4), (0.7, 4)]))
def pic(**kw):
    return graph(edges, ids, at=at, directed=True, **kw)
show(pic(hi=ids[0]), vars(calls=1), note="`fib(5)` needs `fib(4)` and `fib(3)`.")
show(pic(hi=[ids[1], ids[2]]), vars(calls=3), note="Those two are separate calls. Neither knows what the other is doing.")
show(pic(hi=[ids[2], ids[3]]), vars(calls=7), note="Two levels down, `fib(3)` already appears **twice**: once under `fib(5)` and once under `fib(4)`.", ask=("How many calls in total ask for n = 2?", ["three", "one", "two"]))
show(pic(hi=[ids[4], ids[5], ids[7]]), vars(calls=15), note="`fib(2)` is worked out three separate times, from scratch each time. In all, `fib(5)` takes 15 calls.")
show(pic(hi=[ids[2]], dim=[ids[5], ids[6], ids[11], ids[12]]), vars(calls=15), note="If Python remembered the first answer for `fib(3)`, everything below the second one could be skipped.")
@end

The repeats grow fast. `fib(10)` takes 177 calls and `fib(30)` takes 2,692,537. The cure is to remember each answer the first time.

A **dictionary** can do the remembering. It stores values under keys: `memo = {}` makes an empty one, `memo[n] = value` stores, `n in memo` asks whether there's an entry, and `memo[n]` reads it. Dictionaries get a full lesson in Collections.

@fill py Fill the two gaps so each value of n is worked out only once
== code
memo = {}

def fib(n):
    if n < 2:
        return n
    if n [[in]] memo:
        return memo[n]
    memo[n] = fib(n - 1) + fib(n - 2)
    return [[memo[n]||memo.get(n)]]

print(fib(80))
== output
23416728348467685
== why
Look in the memo first, and compute only when the answer is missing. `fib(80)` now takes under 200 calls. Without the memo it would take more than 10 to the power 16 of them, which would run for years. Changing `memo[n] = ...` needs no `global`, because the name `memo` is never rebound.
@end

## Nested data

Lists can hold lists, to any depth: `[1, [2, [3, 4]], 5]`. A loop can't know in advance how many loops inside loops it needs. A recursive function handles one level and calls itself for anything deeper. `isinstance(item, list)` is `True` when `item` is a list.

@code py Flatten any depth
Write `flatten(items)`. It returns one flat list with all the values from `items`, in order, however deeply they're nested. `result.append(x)` adds one value to the end of a list, and `result.extend(other)` adds all the values of another list.
== starter
def flatten(items):
    result = []
    for item in items:
        result.append(item)
    return result
== solution
def flatten(items):
    result = []
    for item in items:
        if isinstance(item, list):
            result.extend(flatten(item))
        else:
            result.append(item)
    return result
== tests
check("already flat", flatten([1, 2, 3]), [1, 2, 3])
check("one level", flatten([1, [2, 3], 4]), [1, 2, 3, 4])
check("deep", flatten([1, [2, [3, [4, [5]]]]]), [1, 2, 3, 4, 5])
check("empty lists vanish", flatten([[], [[]], 1]), [1])
check("strings stay whole", flatten(["ab", ["cd"]]), ["ab", "cd"])
check("a second call starts empty", flatten([[9]]), [9])
== wrong
def flatten(items):
    result = []
    for item in items:
        if isinstance(item, list):
            result.append(flatten(item))
        else:
            result.append(item)
    return result
== wrong
def flatten(items):
    result = []
    for item in items:
        if isinstance(item, list):
            result.extend(item)
        else:
            result.append(item)
    return result
== hint
For each item there are two cases: it's a list, or it isn't.
== hint
If it's a list, `flatten(item)` gives you its values already flat. Trust that.
== hint
Add those values with `extend`. `append` would put the whole list back in as one item.
== why
Here the base case is hidden in the loop: a list with no lists inside makes no recursive call. The depth of the stack matches the depth of nesting, which is small in real data.
@end

@code py Reverse a string
Write `reverse(text)` using recursion, without a loop and without `[::-1]`.
== starter
def reverse(text):
    pass
== solution
def reverse(text):
    if text == "":
        return ""
    return reverse(text[1:]) + text[0]
== tests
check("a word", reverse("drawer"), "reward")
check("one letter", reverse("a"), "a")
check("empty", reverse(""), "")
check("spaces too", reverse("a bc"), "cb a")
== wrong
def reverse(text):
    if text == "":
        return ""
    return text[0] + reverse(text[1:])
== wrong
def reverse(text):
    if len(text) == 1:
        return text
    return reverse(text[1:]) + text[0]
== hint
Hold back the first letter. What should `reverse` of the rest look like, and where does the held letter go?
== hint
The smallest string there is has no letters at all.
== why
`text[1:]` is one letter shorter every time, so it reaches `""`. The first letter goes **after** the reversed rest.
@end

@code py Change every number, however deep
Write `deep_map(f, items)`. It returns a new nested list with the same shape as `items`, where every number `x` has been replaced by `f(x)`. `deep_map(double, [1, [2, 3]])` gives `[2, [4, 6]]`. The list you're given stays as it was.
== starter
def deep_map(f, items):
    pass
== solution
def deep_map(f, items):
    result = []
    for item in items:
        if isinstance(item, list):
            result.append(deep_map(f, item))
        else:
            result.append(f(item))
    return result
== tests
def double(n):
    return n * 2
check("flat", deep_map(double, [1, 2]), [2, 4])
check("the shape is kept", deep_map(double, [1, [2, [3]], []]), [2, [4, [6]], []])
check("any function works", deep_map(lambda n: n + 1, [[0], 9]), [[1], 10])
data = [1, [2]]
deep_map(double, data)
check("the original is untouched", data, [1, [2]])
== wrong
def deep_map(f, items):
    result = []
    for item in items:
        if isinstance(item, list):
            result.extend(deep_map(f, item))
        else:
            result.append(f(item))
    return result
== wrong
def deep_map(f, items):
    result = []
    for item in items:
        result.append(f(item))
    return result
== hint
It's `flatten` with one difference: this time the nesting has to survive.
== hint
For an inner list, make the recursive call and add what comes back as **one** item. Pass `f` along to it.
== why
`append` keeps an inner result as a list of its own, where `flatten` used `extend` to open it up. The function `f` is handed down unchanged through every call, and only numbers are ever given to it.
@end

@code py Every subset
A **subset** of a list is any selection of its items, including none of them and all of them. Write `subsets(items)`, returning a list of all of them. Keep the items inside each subset in their original order. The subsets themselves can come in any order. The items are all different.

For `[1, 2]` the answer holds `[]`, `[1]`, `[2]` and `[1, 2]`.
== starter
def subsets(items):
    pass
== solution
def subsets(items):
    if len(items) == 0:
        return [[]]
    first = items[0]
    without = subsets(items[1:])
    result = []
    for group in without:
        result.append(group)
        result.append([first] + group)
    return result
== tests
check("of nothing: one empty subset", subsets([]), [[]])
check("of one item", sorted(subsets([7])), [[], [7]])
check("of two", sorted(subsets([1, 2])), [[], [1], [1, 2], [2]])
check("of three", sorted(subsets([1, 2, 3])), [[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]])
check("how many for ten items", len(subsets([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])), 1024)
== wrong
def subsets(items):
    if len(items) == 0:
        return []
    first = items[0]
    without = subsets(items[1:])
    result = [[first]]
    for group in without:
        result.append(group)
        result.append([first] + group)
    return result
== wrong
def subsets(items):
    result = [[]]
    for x in items:
        result.append([x])
    result.append(items)
    return result
== hint
Write out the subsets of `[2, 3]`, then those of `[1, 2, 3]`. What's the link?
== hint
Every subset either leaves out the first item or includes it. The ones that leave it out are exactly the subsets of the rest.
== hint
For each subset of the rest, keep it as it is, and also keep a copy with the first item in front: `[first] + group`. The answer for an empty list is `[[]]`, a list holding one empty list.
== why
Each item doubles the number of subsets, so 10 items give 1024 and 30 give over a billion. The recursion is only as deep as the list is long, but the result itself is that large.
@end

@ask
? Is recursion slower than a loop?
Usually a little, since each call has to be set up. Choose whichever is clearer. For a single pass over a list that's the loop, and for nested or branching data it's often recursion.
? Can two functions call each other?
Yes, and it's recursion too. The same two rules apply: some path must stop, and every round must get closer to it.
? Can't I raise the limit?
`sys.setrecursionlimit` does it, and a very high value can crash the interpreter outright. Rewriting with a loop, or with your own list used as a stack, is the safer fix.
? How do I debug a recursive function?
Test the base case alone, then the smallest input that needs one recursive call. "Step through" on an exercise shows each call's own variables.
@end

@card What two things must every recursive function have? :: A base case that answers directly, and a recursive case that moves closer to it.
@card A recursive function returns <code>None</code> when it shouldn't. What's the usual cause? :: A missing <code>return</code> in front of the recursive call or of the line that uses it.
@card What happens when recursion goes too deep in Python? :: <code>RecursionError</code>, at about 1000 calls by default. Python keeps every call, so deep linear work should be a loop.
