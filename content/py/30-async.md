---
title: Async basics
goal: Explain how one thread waits for many things at once, and write coroutines correctly.
min: 30
needs: py/iterators, py/errors, py/toolbox
---
@predict py What runs, and when?
async def fetch_price():
    print("fetching")
    return 42

job = fetch_price()
print("called it")
try:
    job.send(None)
except StopIteration as done:
    print(done.value)
== options
called it\nfetching\n42
fetching\ncalled it\n42
called it\n42
fetching\n42\ncalled it
== output
called it
fetching
42
== why
A function written with `async def` is a **coroutine function**. Calling it runs nothing and gives you a **coroutine object**, much as calling a generator function gives a generator. `send(None)` starts it, and when it returns, the value arrives inside `StopIteration`.
== step 5
| job = a coroutine, not started
The call returns at once. The body hasn't begun.
== step 6
| out: called it
So this prints first.
== step 8 2
| out: fetching
`send(None)` runs the body, the way `next` runs a generator.
== step 3 10
| out: 42
`return 42` ends the coroutine. There's no next value to hand back, so Python raises `StopIteration` with 42 as its `value`.
@end

A program that downloads 100 pages spends almost all of its time waiting for other computers. While it waits for page 1, it could be asking for page 2. **Async** code lets one **thread**, one line of execution, keep many such waits going and work on whichever is ready.

## await is where a coroutine can pause

Inside an `async def` you can write `await something`. It means: run that, and give me its result, pausing here if it isn't ready. While this coroutine is paused, something else can run.

The something else is chosen by the **event loop**, a part of the `asyncio` module. It keeps a list of **tasks**, which are coroutines it's responsible for, runs one until it pauses, then picks another that's ready.

@rule How coroutines run
1. Calling an `async def` function runs none of its body. It returns a coroutine object.
2. A coroutine runs when it's awaited, or when the event loop runs it as a task.
3. `await x` runs `x` and gives its result. It's only allowed inside `async def`.
4. A switch to another task happens **only** when the running one pauses at an `await` that isn't ready. Nothing interrupts it between pauses.
5. `asyncio.run(main())` starts an event loop, runs `main()` to the end and closes the loop. You normally call it once, from ordinary code.
@end

On your own machine a whole program looks like this:

```py
import asyncio

async def main():
    print("hello")
    await asyncio.sleep(1)     # pause this task for 1 second
    print("world")

asyncio.run(main())
```

The Python in your browser can't call `asyncio.run`, so here you'll drive coroutines yourself with `send(None)`. That shows you what the loop does. `Pause` below is a tiny thing you can await that always pauses once: its `__await__` method contains a `yield`.

@predict py Two coroutines, one thread
class Pause:
    def __await__(self):
        yield

async def job(name):
    print(name, "start")
    await Pause()
    print(name, "end")

a = job("a")
b = job("b")
a.send(None)
b.send(None)
for waiting in (a, b):
    try:
        waiting.send(None)
    except StopIteration:
        pass
== output
a start
b start
a end
b end
== why
Each `send` runs one coroutine up to its next pause, or to its end.
== step 12
| out: a start
`a` runs until `await Pause()` reaches the `yield`. It stops there, with its place and its local names kept.
== step 13
| out: b start
Now `b` does the same. Both are in the middle of their bodies.
== step 16
| out: a end
The second `send` resumes `a` after the `await`. It reaches the end.
== step 16
| out: b end
Then `b`. The two jobs overlapped, and at no moment were two lines running together.
@end

## In a row, or together

Writing two awaits one after the other does them one after the other. The second isn't even called until the first has finished.

```py
a = await download("a")    # 1 second
b = await download("b")    # 2 seconds, starting only now
```

To overlap them, hand both to the loop at once with `asyncio.gather`:

```py
a, b = await asyncio.gather(download("a"), download("b"))
```

@viz Where do the seconds go?
Each bar is one download, placed on a clock measured in seconds.
== draw
show(spans([(0, 1, "a waits"), (1, 3, "b waits")], name="one await after another"), note="`a` takes 1 second. `b` is only called when `a` is done, so it starts at second 1.")
show(spans([(0, 1, "a waits"), (1, 3, "b waits")], name="one await after another", hi=[0, 1]), note="The total is the **sum** of the waits: 1 + 2 = 3 seconds.", ask=("With gather, when will both be finished?", ["after 2 seconds", "after 3 seconds", "after 1 second"]))
show(spans([(0, 1, "a waits"), (0, 2, "b waits")], name="gather"), note="`gather` makes a task for each. `a` starts and pauses, then `b` starts and pauses. Both waits now run during the same seconds.")
show(spans([(0, 1, "a waits"), (0, 2, "b waits")], name="gather", hi=1), note="The total is the **longest** wait, 2 seconds. `gather` gives the results in the order you listed the coroutines, even though `a` finished first.")
@end

Since Python 3.11 there's also `asyncio.TaskGroup`:

```py
async with asyncio.TaskGroup() as group:
    first = group.create_task(download("a"))
    second = group.create_task(download("b"))
print(first.result(), second.result())     # both are done here
```

The block ends only when every task has finished. If one task fails, the group cancels the others. With `gather`, the error reaches you and the others carry on running. Prefer `TaskGroup` when one failure makes the rest pointless.

@quiz Each `check` waits on a server. `quick` takes 1 second, `slow` takes 4 and `middle` takes 2. About how long does this take? `await quick()`, then `await asyncio.gather(slow(), middle())`.
- 4 seconds | That would need `quick` to run alongside the others. It's awaited on its own first.
+ 5 seconds | Right. 1 second alone, then the two together take as long as the slower one, 4.
- 7 seconds | That's everything in a row. `gather` overlaps the last two.
- 6 seconds | That adds `slow` and `middle` as if they ran in turn, and leaves out `quick`.
@end

Here's a real program to work out on paper:

```py
async def make(name, seconds):
    print(name, "started")
    await asyncio.sleep(seconds)
    print(name, "ready")

async def main():
    await asyncio.gather(make("tea", 3), make("toast", 1))
    print("breakfast")

asyncio.run(main())
```

@order py Build what it prints, in order. One line is never printed.
== lines
print("tea started")
print("toast started")
print("toast ready")
print("tea ready")
print("breakfast")
== extra
print("toast waiting for tea")
== output
tea started
toast started
toast ready
tea ready
breakfast
== why
Both tasks print their first line and pause, in the order they were listed. The shorter sleep ends first. `breakfast` comes last because `main` is paused at the `gather` until both are done.
@end

## Two mistakes that cost an afternoon

@spot py This raises TypeError: 'coroutine' object is not subscriptable. Which line is wrong?
== code
async def load_user(user_id):
    await asyncio.sleep(0.1)  ~~ a correct wait that lets other tasks run
    return {"id": user_id, "name": "Meher"}  ~~ returning a dictionary from a coroutine is normal

async def greeting(user_id):
    user = load_user(user_id)  #!!
    return "Hello, " + user["name"]  ~~ this is where the error shows, but it expects a dictionary, which is reasonable
== why
Without `await`, `user` is the coroutine object, and its body never runs. Write `user = await load_user(user_id)`. When a forgotten coroutine is never used at all, you get only a warning, `coroutine ... was never awaited`, and the work doesn't happen.
@end

@spot py Ten of these gathered together take 20 seconds instead of 2. Why?
== code
async def check(site):
    print("checking", site)  ~~ printing takes no noticeable time
    time.sleep(2)  #!!
    return site

async def main(sites):
    return await asyncio.gather(*[check(s) for s in sites])  ~~ this does start them all as tasks
== why
`time.sleep` waits without giving control back. There's no `await`, so the loop can't run anything else, and the ten sleeps happen in a row. Use `await asyncio.sleep(2)`. For a library call that can only block, `await asyncio.to_thread(func, arg)` runs it in another thread.
@end

The same happens with a long calculation. A coroutine that spends 5 seconds adding numbers holds the only thread for 5 seconds, and every other task waits.

So async helps with **waiting**: networks, databases, files served by others. It does not make calculating faster. For that, Python can use several **processes**, separate running copies that each have their own processor time. Threads are a third tool, but in the standard build a lock called the **GIL** lets only one thread run Python code at a time. Threads still help with blocking waits.

@sort Would async code with await help?
== buckets
Yes, it's mostly waiting
No, it's mostly calculating
== items
1 Fetch prices from 50 shops' servers | Nearly all the time is spent waiting for replies, and those waits can overlap.
2 Resize 500 photos | The processor is busy the whole time. Use processes.
1 A chat server with thousands of quiet connections | Most connections are waiting for someone to type. One thread can watch them all.
2 Find all primes below ten million | There's nothing to wait for.
== why
Ask where the time goes. If it's spent waiting for something outside your program, waits can overlap.
@end

@code py Take turns
This is the heart of an event loop. `run_all(jobs)` gets a list of coroutines or generators. Call `send(None)` on each in turn, round after round, dropping each one when it raises `StopIteration`. Return their return values, in the order of `jobs`.
== starter
from collections import deque

def run_all(jobs):
    pass
== solution
from collections import deque

def run_all(jobs):
    results = [None] * len(jobs)
    ready = deque(enumerate(jobs))
    while ready:
        i, job = ready.popleft()
        try:
            job.send(None)
        except StopIteration as done:
            results[i] = done.value
        else:
            ready.append((i, job))
    return results
== tests
log = []
def steps(name, n):
    for i in range(n):
        log.append(name + str(i))
        yield
    return name
check("results in the order given", run_all([steps("a", 3), steps("b", 1), steps("c", 2)]), ["a", "b", "c"])
check("they take turns", log, ["a0", "b0", "c0", "a1", "c1", "a2"])
class Pause:
    def __await__(self):
        yield
async def double(x):
    await Pause()
    return x * 2
check("works on coroutines", run_all([double(2), double(5)]), [4, 10])
check("no jobs", run_all([]), [])
== wrong
def run_all(jobs):
    results = []
    for job in jobs:
        while True:
            try:
                job.send(None)
            except StopIteration as done:
                results.append(done.value)
                break
    return results
== wrong
def run_all(jobs):
    results = []
    jobs = list(jobs)
    while jobs:
        for job in jobs[:]:
            try:
                job.send(None)
            except StopIteration as done:
                results.append(done.value)
                jobs.remove(job)
    return results
== hint
A queue fits: take the job at the front, move it one step, and if it isn't finished, put it at the back.
== hint
Keep each job's position with it, `enumerate(jobs)`, so its result goes in the right place even if it finishes early.
== why
A real event loop does this with one difference: it doesn't ask a task that's still waiting. It asks the operating system which waits have finished and resumes only those. The next exercise does that with a clock.
@end

@code py Your own sleep
Now `await Sleep(seconds)` hands the number of seconds to your loop. Write `run(jobs)`. Use a pretend clock that starts at 0 and jumps to the next moment a job is due, so nothing really waits. Jobs due at the same time go in the order they were put to sleep, and at the start in list order. Return `(final_time, results)`.
== starter
import heapq

class Sleep:
    def __init__(self, seconds):
        self.seconds = seconds

    def __await__(self):
        yield self.seconds

def run(jobs):
    pass
== solution
import heapq
import itertools

class Sleep:
    def __init__(self, seconds):
        self.seconds = seconds

    def __await__(self):
        yield self.seconds

def run(jobs):
    results = [None] * len(jobs)
    order = itertools.count()
    due = []
    for i, job in enumerate(jobs):
        heapq.heappush(due, (0, next(order), i, job))
    clock = 0
    while due:
        clock, _, i, job = heapq.heappop(due)
        try:
            seconds = job.send(None)
        except StopIteration as done:
            results[i] = done.value
        else:
            heapq.heappush(due, (clock + seconds, next(order), i, job))
    return clock, results
== tests
log = []
async def make(name, *waits):
    for w in waits:
        await Sleep(w)
        log.append(name)
    return name.upper()
got = run([make("tea", 3), make("toast", 1), make("eggs", 2, 2)])
check("time and results", got, (4, ["TEA", "TOAST", "EGGS"]))
check("woken in time order", log, ["toast", "eggs", "tea", "eggs"])
log.clear()
run([make("x", 1, 1), make("y", 2)])
check("ties go in the order they fell asleep", log, ["x", "y", "x"])
many = run([make(str(i), 5) for i in range(1000)])
check("1000 sleepers take 5 seconds, not 5000", many[0], 5)
check("no jobs", run([]), (0, []))
== wrong
class Sleep:
    def __init__(self, seconds): self.seconds = seconds
    def __await__(self): yield self.seconds
def run(jobs):
    clock = 0
    results = []
    for job in jobs:
        while True:
            try:
                clock += job.send(None)
            except StopIteration as done:
                results.append(done.value)
                break
    return clock, results
== wrong
from collections import deque
class Sleep:
    def __init__(self, seconds): self.seconds = seconds
    def __await__(self): yield self.seconds
def run(jobs):
    results = [None] * len(jobs)
    ready = deque((i, j, 0) for i, j in enumerate(jobs))
    clock = 0
    while ready:
        i, job, wake = ready.popleft()
        clock = max(clock, wake)
        try:
            seconds = job.send(None)
        except StopIteration as done:
            results[i] = done.value
        else:
            ready.append((i, job, clock + seconds))
    return clock, results
== hint
`send(None)` now gives you something back: the number of seconds that job wants to sleep.
== hint
You always need the job with the **earliest** wake-up time next. Which structure from the toolbox hands you the smallest?
== hint
Push `(clock + seconds, counter, index, job)`. The counter from `itertools.count()` settles ties and stops Python comparing coroutines.
== why
You've built a small `asyncio`: coroutines say what they're waiting for, and a loop resumes whichever is due. The real one waits for network data as well as for time.
@end

@why Why async and await are their own words
Before Python 3.5, coroutines were written as generators, with `yield from`. The authors of the change said the two were easy to confuse, because they looked the same, and that moving a `yield` could silently change what a function was.

`async def` says it in the first line, and `await` marks every place where the function can pause. The cost is that only `async` code can `await`, so async tends to spread up through the functions that call it.
@end

@deep Why not use threads for everything?
With threads, the operating system can switch between them at almost any moment, so two threads changing the same data need a lock. With async, switches happen only at `await`, so code between two awaits can't be interrupted by another task. A task also costs far less memory than a thread.

Since Python 3.14 there's an officially supported **free-threaded** build without the GIL, where threads can run Python code on several processors. It's a separate, optional build, and it isn't what you get by default.
@end

@ask
? Does `await` always switch to another task?
No. Awaiting a coroutine runs it right there, like a call. A switch happens only if something inside actually has to wait.
? Do I need async for one request?
No. With a single wait there's nothing to overlap, and ordinary code is shorter.
? Why can't I call an async function from a normal one?
You can call it, but you only get the coroutine object. Something has to run it: an `await` inside another coroutine, or `asyncio.run` at the top.
? Can I use any library inside async code?
Only its blocking calls are a problem. Look for an async version of the library, or move the call to a thread with `asyncio.to_thread`.
@end

@card What does calling an <code>async def</code> function do? :: Nothing in its body runs. You get a coroutine object, which runs when awaited or run as a task.
@card Two awaits in a row against <code>gather</code>, for waits of 1 and 2 seconds? :: In a row, 3 seconds. Gathered, 2.
@card Why does <code>time.sleep</code> break async code? :: It never gives control back to the event loop, so every other task stops too.
@card What kind of work does async speed up? :: Work that's mostly waiting. It doesn't speed up calculation.
