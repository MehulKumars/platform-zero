---
title: Iterators and generators
goal: Process items one at a time, even when there's no last one.
min: 30
needs: py/comprehensions, py/special-methods
---
@predict py What does this print, and in what order?
def tickets():
    print("printing ticket 1")
    yield 1
    print("printing ticket 2")
    yield 2

t = tickets()
print("ready")
print(next(t))
== options
printing ticket 1\nready\n1
ready\nprinting ticket 1\n1
ready\n1
printing ticket 1\nprinting ticket 2\nready\n1
== output
ready
printing ticket 1
1
== why
Calling `tickets()` ran none of its lines. They started only when `next` asked for a value, stopped at the first `yield`, and the second ticket was never printed.
@end

That function doesn't behave like any function you've written. To see why, you need to know what a `for` loop has been doing all along.

## What for really does

A list can be looped over, and so can a string, a dictionary and your `Deck`. Each one is **iterable**: you can give it to `iter()` and get back an **iterator**. An iterator is an object that hands out items one at a time and remembers how far it has got.

@rule The iteration protocol
1. `iter(thing)` asks an iterable for an iterator. It calls `thing.__iter__()`.
2. `next(iterator)` asks for the next item. It calls `iterator.__next__()`.
3. When there's nothing left, `next` raises the exception `StopIteration`, and goes on raising it every time after.
4. An iterator is also iterable, and `iter(iterator)` gives back the iterator itself.
5. A `for` loop calls `iter` once, then `next` before each round, and ends when it catches `StopIteration`.
@end

@walk py A for loop, written out by hand
`for c in "go": print(c)` does the same as this.
== code
it = iter("go")
while True:
    try:
        c = next(it)
    except StopIteration:
        break
    print(c)
== step 1
| it = at the start of "go"
The loop asks the string for an iterator, once.
== step 4
| c = "g"
The first `next` gives the first character. The iterator moves along.
== step 7
| out: g
The body of the loop runs.
== step 4
| c = "o"
Second round, second character.
== step 7
| out: o
The body runs again.
== step 4
| ask: There are no characters left. What does next(it) do? :: raises StopIteration | returns None | starts again at "g"
| it = finished
Rule 3.
== step 5 6
The loop catches the exception and leaves. You never see it when you write `for`.
@end

@quiz What does this print the second time? `it = iter([1, 2, 3])`, then `print(sum(it))`, then `print(sum(it))`.
+ `0` | Right. The first `sum` used up the iterator. The second finds nothing and returns its starting value.
- `6` again | That's what would happen with the list itself, because each `sum` would get a fresh iterator from it. Here both calls share one.
- It raises `StopIteration` | `sum` catches that, the same way `for` does.
@end

A list can be walked as often as you like, since each `iter` call makes a new iterator. An iterator can be walked **once**. It has no `len` and no `[0]` either, because it doesn't keep its items. It only knows how to get the next one.

@code py Write an iterator class
`Countdown(3)` hands out 3, 2, 1 and then stops. Write it with `__iter__` and `__next__`, without `yield`.
== starter
class Countdown:
    def __init__(self, start):
        self.left = start

    def __iter__(self):
        pass

    def __next__(self):
        pass
== solution
class Countdown:
    def __init__(self, start):
        self.left = start

    def __iter__(self):
        return self

    def __next__(self):
        if self.left <= 0:
            raise StopIteration
        value = self.left
        self.left -= 1
        return value
== tests
check("counts down", list(Countdown(3)), [3, 2, 1])
c = Countdown(2)
check("it is its own iterator", iter(c) is c, True)
check("one at a time", (next(c), next(c)), (2, 1))
check("then StopIteration", raises(StopIteration, next, c), True)
check("and again", raises(StopIteration, next, c), True)
check("used up", list(c), [])
check("zero gives nothing", list(Countdown(0)), [])
== wrong
class Countdown:
    def __init__(self, start):
        self.start = start
    def __iter__(self):
        return iter(range(self.start, 0, -1))
    def __next__(self):
        raise StopIteration
== hint
An iterator's `__iter__` returns the object itself (rule 4).
== hint
`__next__` either returns one value and moves on, or raises `StopIteration`.
== why
`left` is the memory between calls. Keeping that by hand, and raising at the right moment, is what generators do for you.
@end

## Generators

A function with `yield` anywhere in its body is a **generator function**. Calling it runs nothing and returns a **generator**, which is an iterator that Python builds from your code.

@rule How a generator runs
1. Calling the function creates the generator. No line of the body runs yet.
2. Each `next` runs the body from where it stopped up to the following `yield`, and hands out that value.
3. At the `yield` the function **pauses**. Its local names keep their values until the next `next`.
4. Reaching the end of the body, or a `return`, raises `StopIteration`.
@end

@walk py A generator pausing and resuming
== code
def steps():
    total = 0
    for n in [5, 7]:
        total += n
        yield total
    print("done")

for t in steps():
    print("got", t)
== step 8
| row Running: the loop outside
The `for` calls `steps()` and gets a generator. Nothing inside has run.
== step 2 3 4
| total = 5
| n = 5
The loop's first `next` starts the body.
== step 5
It reaches `yield total` and pauses. 5 goes out.
== step 9
| out: got 5
The outer loop runs its body while the generator waits.
== step 3 4
| ask: The generator resumes. What is total after this line? :: 12 | 7 | 5
| n = 7
| total = 12
The pause kept `total` at 5, so adding 7 gives 12.
== step 5
It yields 12 and pauses again.
== step 9
| out: got 12
The loop body runs a second time, with `t` set to 12.
== step 6
| out: done
The next `next` resumes after the `yield`. The list is finished, so the print runs, the body ends and `StopIteration` stops the outer loop.
@end

@why Why yield exists
Sometimes code that produces values has to remember where it was: how far through a file, what came before. Before generators you had two choices. You could write a class like `Countdown` and store every bit of progress in attributes, or pass in a function to be called with each value, which turned the caller's logic inside out. `yield`, added in Python 2.2, lets the producer be an ordinary loop. Python does the remembering by keeping the paused function alive.
@end

@fill py Complete the generator so it gives the squares of 1 up to `n`.
== code
def squares(n):
    for i in range(1, n + 1):
        [[yield]] i * i

g = squares(3)
print([[next]](g))
print(list(g))
print(list(g))
== output
1
[4, 9]
[]
== why
`next` took the first square, so `list` got only the rest, and the second `list` got nothing. With `return` in place of `yield`, the function would hand back one number and stop.
@end

## Never building the whole list

A generator can run for ever, because it only does work when asked.

```py
def naturals():
    n = 1
    while True:
        yield n
        n += 1
```

`for n in naturals()` is fine if the loop has a `break`. `list(naturals())` would never finish.

A **generator expression** is a comprehension in round brackets, `(x * x for x in xs)`. It makes a generator instead of a list. `zip`, `map`, `enumerate` and `filter` are lazy in the same way: they return iterators that fetch from their inputs only when asked.

Chain these and one item travels the whole chain before the next is fetched. Reading a huge log this way needs memory for one line, not for the file.

@predict py
def source():
    for n in [1, 2, 3, 4]:
        print("read", n)
        yield n

big = (n * 10 for n in source() if n % 2 == 0)
print(next(big))
== output
read 1
read 2
20
== why
`next` asks `big` for one value. `big` pulls 1, which is odd, so it pulls again. 2 passes, becomes 20 and is handed out. 3 and 4 are never read.
== step 6
| big = a generator, not started
Building `big` reads nothing.
== step 3 4
| n = 1
| out: read 1
`next(big)` needs an item, so `source` runs to its first `yield`: it prints `read 1` and hands over 1.
== step 6
1 is odd. The condition fails, so `big` asks `source` again.
== step 3 4
| n = 2
| out: read 2
`source` resumes, prints `read 2` and yields 2.
== step 7
| out: 20
2 is even, 2 times 10 is 20, and the outer `print` shows it.
@end

One generator can pass on everything from another with `yield from other`, which yields each item of `other` in turn. It works with any iterable.

@code py Batches from an endless feed
Write `batches(items, size)`, a generator that yields lists of `size` items in order. If the input ends, yield what's left as a shorter last batch, and never an empty one. `items` may be endless, so take only what you need.
== starter
def batches(items, size):
    all_items = list(items)
    for i in range(0, len(all_items), size):
        yield all_items[i:i + size]
== solution
def batches(items, size):
    batch = []
    for item in items:
        batch.append(item)
        if len(batch) == size:
            yield batch
            batch = []
    if batch:
        yield batch
== tests
check("full and part batches", list(batches([1, 2, 3, 4, 5], 2)), [[1, 2], [3, 4], [5]])
check("no empty batch at the end", list(batches("abcd", 2)), [["a", "b"], ["c", "d"]])
check("empty input", list(batches([], 3)), [])
pulled = []
def feed():
    for n in range(1000):
        pulled.append(n)
        yield n
    raise AssertionError("you tried to read the whole endless feed")
g = batches(feed(), 3)
check("first batch of an endless feed", next(g), [0, 1, 2])
check("only 3 items were read for it", len(pulled), 3)
check("second batch", next(g), [3, 4, 5])
== wrong
def batches(items, size):
    batch = []
    for item in items:
        batch.append(item)
        if len(batch) == size:
            yield batch
            batch = []
== hint
Loop over `items` directly. Collect into a list, and yield it when it's long enough.
== hint
After yielding, start a **new** list. After the loop, something may still be waiting.
== why
The function holds at most `size` items, however long the input is. Binding `batch` to a new list, instead of emptying the old one, means the caller's earlier batches stay as they were.
@end

One trap before the last exercise. Inside a generator, a `next()` that finds nothing raises `StopIteration`. If you don't catch it, Python turns it into a `RuntimeError` so that it can't end your generator by accident. Give `next` a second argument, as in `next(it, None)`, and it returns that value instead of raising.

@code py Merge two sorted streams
Write `merge(a, b)`. Both are iterables of numbers in rising order. Yield every number from both, in rising order, keeping repeats. Either one may be empty, finite or endless, so you can hold only one waiting number from each.
== starter
def merge(a, b):
    yield from sorted([*a, *b])
== solution
def merge(a, b):
    a, b = iter(a), iter(b)
    x, y = next(a, None), next(b, None)
    while x is not None and y is not None:
        if x <= y:
            yield x
            x = next(a, None)
        else:
            yield y
            y = next(b, None)
    if x is not None:
        yield x
        yield from a
    if y is not None:
        yield y
        yield from b
== tests
check("interleaves", list(merge([1, 4, 6], [2, 3, 7])), [1, 2, 3, 4, 6, 7])
check("keeps repeats", list(merge([1, 2], [2, 2])), [1, 2, 2, 2])
check("one side empty", list(merge([], [1, 2])), [1, 2])
check("the other side empty", list(merge([3], [])), [3])
check("zero is a real number", list(merge([0, 5], [0])), [0, 0, 5])
def every(step):
    for n in range(1000):
        yield n * step
    raise AssertionError("you read too far into an endless stream")
g = merge(every(2), every(3))
check("two endless streams", [next(g) for _ in range(8)], [0, 0, 2, 3, 4, 6, 6, 8])
h = merge(every(10), [5, 15])
check("one endless, one finite", [next(h) for _ in range(6)], [0, 5, 10, 15, 20, 30])
== wrong
def merge(a, b):
    a, b = iter(a), iter(b)
    x, y = next(a, None), next(b, None)
    while x is not None and y is not None:
        if x <= y:
            yield x
            x = next(a, None)
        else:
            yield y
            y = next(b, None)
== wrong
def merge(a, b):
    a, b = iter(a), iter(b)
    x, y = next(a, None), next(b, None)
    while x and y:
        if x <= y:
            yield x
            x = next(a, None)
        else:
            yield y
            y = next(b, None)
    if x:
        yield x
        yield from a
    if y:
        yield y
        yield from b
== hint
Turn both into iterators and take one number from each. Which one should go out?
== hint
After yielding a number, refill only the side it came from.
== hint
When one side runs out, the other still has a waiting number and possibly more behind it. Test with `is not None`, since 0 counts as false.
== why
The loop keeps one number per side, so it works on streams of any length. The standard library has this as `heapq.merge`.
@end

@deep What yield can also do
`yield` is an expression too: `generator.send(value)` resumes the generator and makes the paused `yield` evaluate to `value`. You'll see it again in the lesson on async. A `return x` inside a generator puts `x` on the `StopIteration`, and `result = yield from other` picks it up.

A generator expression evaluates its first `for`'s iterable at once, when it's created. Everything else waits for `next`.
@end

@ask
? List or generator?
A list if you'll go through the items more than once, need their count or need one by position. A generator for one pass over something large or endless.
? How do I take the first ten items of an endless generator?
`itertools.islice(gen, 10)`, which is lazy too. The toolbox lesson covers it.
? Can I restart a generator?
No. Call the function again to get a new one.
@end

@card What happens when you call a function that contains <code>yield</code>? :: Nothing in its body runs. You get a generator, and each <code>next</code> runs it to the following <code>yield</code>.
@card How does a <code>for</code> loop know when to stop? :: It calls <code>next</code> until <code>StopIteration</code> is raised.
@card Why can't you loop over a generator twice? :: It's an iterator: it keeps only its position, and at the end it stays at the end.
