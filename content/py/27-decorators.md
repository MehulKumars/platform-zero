---
title: Decorators
goal: Add behaviour around a function without editing its body.
min: 28
needs: py/scope, py/iterators, py/special-methods
---
@predict py Guess the order of the three lines
def shout(func):
    print("decorating", func.__name__)
    return func

@shout
def greet():
    print("hello")

print("ready")
greet()
== options
ready\ndecorating greet\nhello
decorating greet\nready\nhello
ready\nhello
ready\ndecorating greet
== output
decorating greet
ready
hello
== why
`shout` runs once, as soon as Python has finished creating `greet`. That's before `print("ready")`, and long before anyone calls `greet`.
== step 1 2 3
| expr~: shout is created
Python reaches `def shout` and creates a function. Its body doesn't run yet.
== step 5 6 7
| expr~: greet is created
Then it reaches `def greet`, with `@shout` above it. First the function `greet` is created. Its body doesn't run.
== step 5
| out: decorating greet
Now the `@` line takes effect: Python calls `shout` with the new function. `shout` prints, and hands the same function back, which is stored under the name `greet`.
== step 9
| out: ready
The next statement in the file.
== step 10
| out: hello
Only now is the body of `greet` run.
@end

Sometimes you want to add the same thing to many functions: print each call, time it, check who's asking, remember the answer. You could paste those lines into every body. Then the day the message changes, you edit twenty functions and miss one.

You already have what you need to do better. Functions are values, so one function can receive another. A closure can keep hold of it. A **decorator** is a function that takes a function and returns something to use in its place, and `@` is the short way to apply it.

@rule What @ means
This:

```py
@d
def f():
    ...
```

does the same as this:

```py
def f():
    ...
f = d(f)
```

1. Python creates the function `f`.
2. It calls `d` with that function, **once**, right there, while the `def` statement is running.
3. It stores whatever `d` returned under the name `f`. From then on, `f(...)` calls that returned object.
@end

`shout` handed back the function it was given, so nothing changed when you called it. To add behaviour to every **call**, the decorator has to return a new function that does the extra work and then calls the old one. That new function is called a **wrapper**.

@walk py A decorator that logs each call, written without @
The last lines are the long form, so you can watch the name `add` change hands.
== code
def log(func):
    def wrapper(*args, **kwargs):
        print("calling", func.__name__)
        result = func(*args, **kwargs)
        print("got", result)
        return result
    return wrapper

def add(a, b):
    return a + b

add = log(add)
print(add(2, 3))
== step 9
| add = the adding function
`add` is an ordinary function so far.
== step 12
| func = the adding function
| add = wrapper
`log(add)` runs. Its parameter `func` receives the adding function. It creates `wrapper` and returns it, and the name `add` is moved to `wrapper`. The adding function is still alive, because `wrapper` uses `func`.
== step 13 2
| args = (2, 3)
| kwargs = {}
`add(2, 3)` is now a call to `wrapper`. `*args` collects the positional arguments in a tuple and `**kwargs` collects the named ones in a dictionary, so this wrapper accepts any call at all.
== step 3
| out: calling add
The extra work before the real call.
== step 4
| result = 5
`func(*args, **kwargs)` unpacks both again, so this is `add`'s original body running as `func(2, 3)`.
== step 5 6
| out: got 5
| ask: The 5 is in wrapper's `result`. How will it reach the print on the last line? :: wrapper has to return it | print already got it from the adding function | log returns it
The extra work after the call. The caller of `add` is still waiting.
== step 6
`return result` hands the 5 to whoever called `wrapper`.
== step 13
| out: 5
`print` shows it.
@end

With the `@` line, you'd write `@log` above `def add` and delete `add = log(add)`. Nothing else changes.

The most common mistake is in line 6 of that walk. A wrapper stands in for the real function, so whatever the real function returns, the wrapper has to return too.

@spot py Every call to area now gives None. Which line is missing something?
== code
def log(func):
    def wrapper(*args, **kwargs):
        print("calling", func.__name__)  ~~ printing before the call is fine
        func(*args, **kwargs)  #!!
    return wrapper  ~~ right: the decorator hands back the wrapper itself, without calling it

@log
def area(w, h):
    return w * h  ~~ the answer is computed and returned correctly to whoever called it

print(area(3, 4))
== why
The one who called `area` is `wrapper`, so the 12 comes back to `wrapper`, which drops it. A function that ends without `return` gives `None`. Write `return func(*args, **kwargs)`.
@end

@code py Count the calls
Write a decorator `count_calls`. The function it returns must behave like the original, and also have an attribute `calls` that says how many times it has been called. A function is an object, so `wrapper.calls = 0` is allowed.
== starter
def count_calls(func):
    pass
== solution
def count_calls(func):
    def wrapper(*args, **kwargs):
        wrapper.calls += 1
        return func(*args, **kwargs)
    wrapper.calls = 0
    return wrapper
== tests
@count_calls
def double(x):
    return x * 2
check("starts at 0", double.calls, 0)
check("still doubles", double(4), 8)
double(5)
check("counts every call", double.calls, 2)
@count_calls
def join(a, b, sep="-"):
    return a + sep + b
check("named arguments still work", join("x", "y", sep="+"), "x+y")
check("each function has its own count", (double.calls, join.calls), (2, 1))
== wrong
def count_calls(func):
    def wrapper(*args, **kwargs):
        wrapper.calls += 1
        func(*args, **kwargs)
    wrapper.calls = 0
    return wrapper
== wrong
def count_calls(func):
    func.calls = 0
    func.calls += 1
    return func
== hint
You need the same shape as `log`: a `wrapper` inside, and `return wrapper` at the end.
== hint
Set `wrapper.calls = 0` outside the wrapper, before returning it. Inside, add 1 and return what `func` gives.
== why
The line that sets 0 runs once per decorated function. The line that adds 1 runs on every call. The second wrong idea, adding 1 in the decorator's own body, counts decorations, and there's only ever one.
@end

## Keep the function's name

After decorating, the name `add` refers to `wrapper`. So `add.__name__` says `"wrapper"`, and the docstring you wrote is gone too. Tracebacks and help screens use both.

`functools.wraps` fixes this. It's a decorator you put on the wrapper: it copies the name, the docstring and a few other details from the original, and keeps the original reachable as `__wrapped__`.

@fill py Give the wrapper the original's name and docstring
== code
import functools

def log(func):
    @functools.[[wraps]]([[func]])
    def wrapper(*args, **kwargs):
        return func(*args, **kwargs)
    return wrapper

@log
def add(a, b):
    """Add two numbers."""
    return a + b

print(add.__name__)
print(add.__doc__)
== output
add
Add two numbers.
== why
`wraps` needs to know whose details to copy, so it takes the original function. Put `@functools.wraps(func)` on every wrapper you write.
@end

## Decorators that take settings

`@functools.wraps(func)` has brackets, and the others didn't. The brackets mean something: Python works out the expression after `@` **first**, and the result of that is what gets your function.

- `@log` hands your function to `log`.
- `@repeat(3)` calls `repeat(3)`, and hands your function to whatever that call returned.

So a decorator with settings is three functions deep, one for each moment:

```py
import functools

def repeat(times):                       # runs at the @ line, gets the settings
    def decorate(func):                  # runs right after, gets the function
        @functools.wraps(func)
        def wrapper(*args, **kwargs):    # runs at every call
            for _ in range(times):
                result = func(*args, **kwargs)
            return result
        return wrapper
    return decorate
```

`times` and `func` are both kept by closures, so `wrapper` can still read them years of calls later.

@quiz `repeat` is defined as above. Someone writes `@repeat` with no brackets above `def hello():` and then calls `hello()`. What happens?
- It repeats once, as a default | `times` has no default. Python never fills in a setting you didn't give.
+ `hello()` fails, because `hello` is now `decorate`, which wants a function | Right. `repeat(hello)` ran, so `times` is your function and the name `hello` holds `decorate`. Calling `decorate()` with nothing raises `TypeError`, at the call, which is far from the mistake.
- The `@` line raises at once | `repeat(hello)` is a legal call: one parameter, one argument. Nothing checks that `times` is a number yet.
- It behaves like `@log` | `log` takes a function and returns a wrapper. `repeat` takes a setting and returns a decorator, one level more.
@end

@code py Try again
Network calls sometimes fail once and work the next time. Write `retry(times)`: the decorated function is tried up to `times` times. Return the first result that works. If every try raises, let the last error reach the caller.
== starter
import functools

def retry(times):
    pass
== solution
import functools

def retry(times):
    def decorate(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(times):
                try:
                    return func(*args, **kwargs)
                except Exception:
                    if attempt == times - 1:
                        raise
        return wrapper
    return decorate
== tests
log = []
def flaky(fail_first):
    log.clear()
    @retry(3)
    def fetch(x):
        """Fetch a thing."""
        log.append(x)
        if len(log) <= fail_first:
            raise ConnectionError(f"try {len(log)}")
        return x * 10
    return fetch
f = flaky(2)
check("works on the third try", f(7), 70)
check("tried three times", len(log), 3)
f = flaky(0)
f(1)
check("no extra tries after success", len(log), 1)
f = flaky(9)
try:
    f(1); got = "no error"
except ConnectionError as e:
    got = str(e)
check("the last error comes out", got, "try 3")
check("gave up after three", len(log), 3)
check("keeps its name", f.__name__, "fetch")
== wrong
import functools
def retry(times):
    def decorate(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            for attempt in range(times):
                try:
                    return func(*args, **kwargs)
                except Exception:
                    pass
        return wrapper
    return decorate
== wrong
import functools
def retry(times):
    def decorate(func):
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            try:
                return func(*args, **kwargs)
            except Exception:
                for attempt in range(times):
                    return func(*args, **kwargs)
        return wrapper
    return decorate
== hint
Three levels, as in `repeat`. The loop and the `try` belong in the innermost one.
== hint
`return` inside `try` leaves the loop on success. In `except`, a bare `raise` on the last attempt passes the error on.
== why
Without the `raise`, the loop ends quietly and the caller gets `None`, which looks like an answer. In real code you'd also wait a little between tries, and retry only errors that can go away, such as `ConnectionError`.
@end

## More than one decorator

Decorators can be stacked. Read the stack from the function upwards: the one **nearest** the `def` is applied first, and the next one wraps the result. `@a` over `@b` over `def f` means `f = a(b(f))`.

@predict py
def tag(name):
    print("make", name)
    def decorate(func):
        print("wrap with", name)
        def wrapper():
            print(name, "in")
            func()
            print(name, "out")
        return wrapper
    return decorate

@tag("A")
@tag("B")
def work():
    print("working")

work()
== output
make A
make B
wrap with B
wrap with A
A in
B in
working
B out
A out
== why
Three separate moments, each with its own order.
== step 12 13
| out: make A
| out: make B
First the expressions after each `@` are worked out, top to bottom. `tag("A")` and `tag("B")` each return a `decorate`.
== step 13
| out: wrap with B
Then they're applied from the bottom. B's `decorate` gets the real `work`.
== step 12
| out: wrap with A
A's `decorate` gets B's wrapper. The name `work` now holds A's wrapper, with B's inside it.
== step 17 6
| out: A in
The call reaches the outside layer first.
== step 6
| out: B in
A's `func()` is B's wrapper.
== step 15
| out: working
B's `func()` is the real function.
== step 8
| out: B out
| out: A out
The calls return from the inside out, like any nested calls.
@end

## Decorators you'll meet

You've used three already without the theory. `@property` makes a method read like an attribute. `@classmethod` passes the class as the first argument. `@staticmethod` passes nothing extra: it's a plain function kept inside a class. Each takes your function and returns a special object that behaves that way.

`functools.cache` remembers results. It keeps a dictionary from arguments to answers, and a second call with the same arguments returns the stored answer **without running the body**. In the recursion lesson you saw this done by hand.

That dictionary brings two limits. The arguments are its keys, so they must be hashable: a tuple works, a list raises `TypeError`. And it never throws anything away, so a function called with millions of different arguments keeps millions of answers. `functools.lru_cache(maxsize=1000)` keeps only the most recently used ones.

@predict py
import functools

@functools.cache
def square(n):
    print("working out", n)
    return n * n

print(square(4))
print(square(4))
try:
    square([4])
except TypeError:
    print("TypeError")
== output
working out 4
16
16
TypeError
== why
The second `square(4)` is answered from the dictionary, so its body and its `print` never run. A list can't be a dictionary key, so the cache fails before your function is even called. That's also why you only cache functions whose answer depends on nothing but the arguments, and that do nothing else you care about.
@end

## The same idea for a block of code

A decorator wraps a function. A `with` block wraps some lines, and `contextlib.contextmanager` lets you write one as a generator instead of a class with `__enter__` and `__exit__`:

```py
from contextlib import contextmanager

@contextmanager
def section(title):
    print("start", title)      # like __enter__
    try:
        yield                  # the with block runs here
    finally:
        print("end", title)    # like __exit__

with section("report"):
    print("body")
```

This prints `start report`, `body`, `end report`. The generator must `yield` exactly once. If the block raises, the error appears inside the generator at the `yield`, so the `try` and `finally` are what make the end line run in every case.

@code py Memory for any function
Write `memoize(func)` yourself: remember each result by its positional arguments, don't call `func` twice for the same ones, and keep its name.

Then use it on `paths(down, right, blocked)`. You walk a grid of streets from the corner `(down, right)` to `(0, 0)`, one step at a time, each step lowering `down` or `right` by 1. Return how many different routes there are. `blocked` is a `frozenset` (a set that can't change, so it's hashable) of `(down, right)` corners you may not stand on.
== starter
import functools

def memoize(func):
    return func

def paths(down, right, blocked=frozenset()):
    pass
== solution
import functools

def memoize(func):
    seen = {}
    @functools.wraps(func)
    def wrapper(*args):
        if args not in seen:
            seen[args] = func(*args)
        return seen[args]
    return wrapper

@memoize
def paths(down, right, blocked=frozenset()):
    if (down, right) in blocked:
        return 0
    if down == 0 and right == 0:
        return 1
    total = 0
    if down > 0:
        total += paths(down - 1, right, blocked)
    if right > 0:
        total += paths(down, right - 1, blocked)
    return total
== tests
runs = []
@memoize
def probe(a, b):
    runs.append((a, b))
    return a - b
probe(5, 2); probe(5, 2); probe(2, 5)
check("same arguments run once", len(runs), 2)
check("argument order matters", (probe(5, 2), probe(2, 5)), (3, -3))
check("probe keeps its name", probe.__name__, "probe")
check("a small grid", paths(2, 2), 6)
check("a straight line", paths(0, 5), 1)
check("one blocked corner", paths(2, 2, frozenset({(1, 1)})), 2)
check("a wall leaves no way", paths(3, 3, frozenset({(0, 1), (1, 0)})), 0)
import math
quick = len(runs) == 2 and hasattr(paths, "__wrapped__")
check("a 100 by 100 grid finishes", paths(100, 100) if quick else "paths isn't memoized yet", math.comb(200, 100))
== wrong
import functools
def memoize(func):
    @functools.wraps(func)
    def wrapper(*args):
        seen = {}
        if args not in seen:
            seen[args] = func(*args)
        return seen[args]
    return wrapper
@memoize
def paths(down, right, blocked=frozenset()):
    if (down, right) in blocked: return 0
    if down == 0 and right == 0: return 1
    total = 0
    if down > 0: total += paths(down - 1, right, blocked)
    if right > 0: total += paths(down, right - 1, blocked)
    return total
== wrong
import functools
def memoize(func):
    seen = {}
    @functools.wraps(func)
    def wrapper(*args):
        if args not in seen:
            seen[args] = func(*args)
        return seen[args]
    return wrapper
@memoize
def paths(down, right, blocked=frozenset()):
    if (down, right) in blocked: return 0
    if down == 0 or right == 0: return 1
    return paths(down - 1, right, blocked) + paths(down, right - 1, blocked)
== hint
The dictionary must be created once per decorated function, and survive between calls. Which of the three places does that: the module, `memoize`, or `wrapper`?
== hint
In `paths`, decide the two stopping cases first: a blocked corner has 0 routes, and `(0, 0)` has 1. Every other corner is the sum of the one or two corners you can step to.
== hint
Don't stop early at `down == 0`: there's one straight route from there only if nothing on it is blocked. Let the recursion walk it.
== why
There are about 10,000 different corners in a 100 by 100 grid, and the number of routes has 59 digits. Without memory the function would follow every route one by one. With it, each corner is worked out once. The dictionary lives in `memoize`'s call, so it's made once and `wrapper` keeps it through the closure.
@end

@why Why the @ line exists
Before Python 2.4 you wrote `f = classmethod(f)` after the function. The people who proposed the change pointed out two problems: with a long body, an important fact about the function sat far below its first line, and the name had to be written three times.

Moving it above the `def` puts it where a reader looks first. The price is a symbol you have to learn, and code that runs at definition time in a place that looks like a label.
@end

@ask
? Do decorators make calls slower?
A little: each call goes through one more Python function. It matters only for tiny functions called millions of times. A cache usually repays it many times over.
? Can I get the original function back?
If the wrapper used `functools.wraps`, yes: `add.__wrapped__` is the original.
? Can a class be decorated?
Yes, the rule is the same: `C = d(C)`. `@dataclass` from earlier is one. It adds methods to the class and returns it.
? My cached method on a class never frees its objects. Why?
`self` is one of the arguments, so the cache holds on to every object it has seen. For a per-object value, `functools.cached_property` stores the result on the object itself.
@end

@card What does <code>@d</code> above <code>def f</code> do, and when? :: <code>f = d(f)</code>, once, while the <code>def</code> statement runs. Calls then go to whatever <code>d</code> returned.
@card Which two things must nearly every wrapper do? :: Return what the original returns, and carry <code>@functools.wraps(func)</code>.
@card In what order do stacked decorators apply? :: From the one nearest the <code>def</code> upwards, so <code>@a @b def f</code> is <code>a(b(f))</code>.
@card What two limits does <code>functools.cache</code> have? :: Arguments must be hashable, and it never throws results away.
