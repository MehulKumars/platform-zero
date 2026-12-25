---
title: select, timeouts and context
goal: Give every goroutine a way to stop.
min: 30
needs: go/concurrency, go/errors
---
A receive waits on one channel. Real code often has to wait for whichever of several things happens first: a result, a timeout, an order to stop. That's `select`.

```go
select {
case msg := <-inbox:
	handle(msg)
case outbox <- reply:
	fmt.Println("reply sent")
case <-quit:
	return
}
```

It looks like a `switch`, but every `case` is a send or a receive. `select` blocks until one of them can go ahead, does that one, and runs its lines.

@predict go What gets printed?
package main

import "fmt"

func main() {
	tray := make(chan int, 1)
	for i := range 3 {
		select {
		case tray <- i:
			fmt.Println("queued", i)
		default:
			fmt.Println("dropped", i)
		}
	}
	fmt.Println("tray holds", <-tray)
}
== options
queued 0\nqueued 1\nqueued 2\ntray holds 2
queued 0\ndropped 1\ndropped 2\ntray holds 0
queued 0\nfatal error: all goroutines are asleep - deadlock!
== output
queued 0
dropped 1
dropped 2
tray holds 0
== why
The buffer has one slot. The first send fits. After that the send would have to wait, and a `select` with a `default` never waits: it takes `default` instead. So `default` turns a send or receive into "try, and move on".
@end

@rule How select chooses
1. It checks every case. A case is **ready** if its send or receive could finish right now. A receive on a closed channel is always ready.
2. If one case is ready, that one runs.
3. If several are ready, one of them is picked **at random**. The order you wrote them in means nothing.
4. If none is ready and there's a `default`, `default` runs.
5. If none is ready and there's no `default`, it blocks until one is.
6. A case on a `nil` channel is never ready.
@end

@quiz Both `jobs` and `stop` have a value waiting. The `case <-stop:` is written first. What happens?
- `stop` wins because it's written first | A `switch` reads top to bottom. `select` doesn't.
- Both cases run, one after the other | One `select` does exactly one case.
+ Either one, at random | Right. So if stopping must take priority, check for it separately, for example at the top of each round of the loop.
- The value that was sent earlier wins | `select` only asks what's ready now, not since when.
@end

Rule 6 is useful. Say you're reading two channels in one loop and one of them is closed. A closed channel is always ready, so its case would fire again and again. Set your variable to `nil` and that case goes quiet:

```go
for a != nil || b != nil {
	select {
	case v, ok := <-a:
		if !ok {
			a = nil       // switch this case off
			continue
		}
		use(v)
	case v, ok := <-b:
		if !ok {
			b = nil
			continue
		}
		use(v)
	}
}
```

## Time is also a channel

`time.After(d)` returns a channel that delivers one value after the duration `d`. Put it in a `select` and you have a timeout. `time.NewTicker(d)` delivers again and again, every `d`, on its `C` channel, until you call `Stop`.

```go
select {
case r := <-results:
	fmt.Println(r)
case <-time.After(2 * time.Second):
	fmt.Println("too slow")
}
```

## A goroutine that waits for ever

The timeout stops **you** waiting. It does nothing to the goroutine that was going to send. If nobody will ever receive its value, it stays blocked, and its memory with it, until the program ends. That's a **goroutine leak**. Go's garbage collector doesn't end goroutines. They have to reach the end by themselves.

@walk go Three mirrors, one answer
`first` asks three servers and returns whoever replies first.
== code
func first(urls []string) string {
	ch := make(chan string)
	for _, u := range urls {
		go func() { ch <- fetch(u) }()
	}
	return <-ch
}
== step 2
| row ch:
| main = running
Unbuffered, so every send needs a receiver.
== step 4
| A = fetching
| B = fetching
| C = fetching
Three goroutines start, one per address.
== step 6
| main = blocked: receiving from ch
`main` waits for the first of them.
== step 4
| B = done: its value went to main
| main = returned
B is fastest. The handover happens and `first` returns.
== step 4
| ask: A and C now finish fetching. What happens to them? :: they block on the send for ever | they are stopped when first returns | their values wait in the channel
| A = blocked: sending on ch
| C = blocked: sending on ch
Nobody will receive from `ch` again. Returning from a function doesn't stop the goroutines it started. A server that calls `first` once per request gains two stuck goroutines each time.
== step 2
| row ch: A | C
| A = finished
| C = finished
The fix: `make(chan string, len(urls))`. Every sender has a slot of its own, drops its value and ends. Once nothing refers to the channel, it and the unread values are freed.
@end

@spot go firstEven works, but a call that returns before the end of the list leaks a goroutine. Which line does it get stuck on?
== code
func firstEven(nums []int) int {
	ch := make(chan int)
	go func() {
		defer close(ch)  ~~ good habit, but the goroutine never gets this far
		for _, n := range nums {
			ch <- n  //!!
		}
	}()
	for n := range ch {  ~~ receiving until closed is fine
		if n%2 == 0 {
			return n  ~~ stopping early is what the function is for
		}
	}
	return -1
}
== why
After the `return`, nobody receives, so the next send waits for ever. A buffer of `len(nums)` would let it finish. If the list could be endless, the sender needs a way to be told to stop, and that's the next idea.
@end

## context carries the order to stop

A server handling one request might start ten goroutines. If the user gives up, all ten should hear about it. A `context.Context` is a value you pass down to all of them for that.

- `ctx.Done()` returns a channel that gets **closed** when the work is cancelled. A closed channel is ready for every receiver at once, so one close reaches everybody.
- `ctx.Err()` is `nil` until then. Afterwards it's `context.Canceled` or `context.DeadlineExceeded`.

You start from `context.Background()`, which is never cancelled, and derive a child from it:

| Call | The child is cancelled when |
|---|---|
| `context.WithCancel(parent)` | you call `cancel()` |
| `context.WithTimeout(parent, d)` | `d` has passed, or you call `cancel()` |
| `context.WithDeadline(parent, t)` | the clock reaches `t`, or you call `cancel()` |

Each returns the child and its `cancel` function, and in every case the child is also cancelled when its parent is.

@predict go
package main

import (
	"context"
	"fmt"
)

func main() {
	request, abort := context.WithCancel(context.Background())
	photos, stopPhotos := context.WithCancel(request)
	prices, stopPrices := context.WithCancel(request)
	defer stopPrices()

	stopPhotos()
	fmt.Println(photos.Err())
	fmt.Println(prices.Err())
	abort()
	fmt.Println(prices.Err())
}
== options
context canceled\n<nil>\ncontext canceled
context canceled\ncontext canceled\ncontext canceled
<nil>\n<nil>\ncontext canceled
== output
context canceled
<nil>
context canceled
== why
Cancellation travels **down**, from a context to everything derived from it. It never travels up or sideways: stopping the photos leaves the request and the prices alone.
@end

@rule Living with context
1. A function that may wait takes `ctx context.Context` as its **first parameter**.
2. Pass it along to what you call. Don't keep it in a struct field.
3. Every `cancel` gets called, usually by `defer cancel()` on the next line. It releases the timer and the link to the parent without waiting for the timeout.
4. Cancel **stops nothing by force**. It closes a channel. Your code has to look, with `select` or `ctx.Err()`, and return.
@end

@fill go Give up after 20 milliseconds
== code
package main

import (
	"context"
	"fmt"
	"time"
)

func main() {
	ctx, cancel := context.WithTimeout(context.Background(), 20*time.Millisecond)
	defer [[cancel]]()

	select {
	case <-time.After(time.Second):
		fmt.Println("report ready")
	case <-ctx.[[Done]]():
		fmt.Println("gave up:", ctx.[[Err]]())
	}
}
== output
gave up: context deadline exceeded
== why
The context's channel closes after 20 ms, long before the report's second is over.
@end

@code go A worker that stops when told
Add up the numbers from `in`. If the channel is closed, return the sum and no error. If `ctx` is cancelled first, return the sum so far and `ctx.Err()`.
== starter
package main

import "context"

func Sum(ctx context.Context, in <-chan int) (int, error) {
	total := 0
	for n := range in {
		total += n
	}
	return total, nil
}
== solution
package main

import "context"

func Sum(ctx context.Context, in <-chan int) (int, error) {
	total := 0
	for {
		select {
		case n, ok := <-in:
			if !ok {
				return total, nil
			}
			total += n
		case <-ctx.Done():
			return total, ctx.Err()
		}
	}
}
== tests
import (
	"context"
	"errors"
	"time"
)
in := make(chan int, 3)
in <- 1
in <- 2
in <- 3
close(in)
s, err := Sum(context.Background(), in)
check("adds until the channel closes", s == 6 && err == nil, true)
ctx, cancel := context.WithCancel(context.Background())
live := make(chan int)
go func() {
	live <- 10
	live <- 20
	time.Sleep(10 * time.Millisecond)
	cancel()
	time.Sleep(200 * time.Millisecond)
	close(live)
}()
start := time.Now()
s, err = Sum(ctx, live)
check("keeps the sum so far", s, 30)
check("says it was cancelled", errors.Is(err, context.Canceled), true)
check("returns at once, without waiting for the channel", time.Since(start) < 150*time.Millisecond, true)
== hint
`range` can only watch one channel. You need a `for` loop with a `select` inside.
== hint
Receive with `n, ok := <-in` so you can tell a closed channel from a zero.
== wrong
package main

import "context"

func Sum(ctx context.Context, in <-chan int) (int, error) {
	total := 0
	for n := range in {
		if ctx.Err() != nil {
			return total, ctx.Err()
		}
		total += n
	}
	return total, ctx.Err()
}
== why
Checking `ctx.Err()` between values isn't enough when no value comes. The goroutine sits in the receive and never looks. `select` waits for both things at once.
@end

@code go First good answer wins
Each source is a function that returns a string or an error. Run them all at once and return the first success. Cancel the others. If all fail, return an error that wraps every failure. If the caller's `ctx` ends first, return `ctx.Err()`. Leave no goroutine stuck.
== starter
package main

import "context"

type Source func(context.Context) (string, error)

func First(ctx context.Context, sources []Source) (string, error) {
	for _, s := range sources {
		return s(ctx)
	}
	return "", nil
}
== solution
package main

import (
	"context"
	"errors"
)

type Source func(context.Context) (string, error)

type result struct {
	text string
	err  error
}

func First(ctx context.Context, sources []Source) (string, error) {
	ctx, cancel := context.WithCancel(ctx)
	defer cancel()

	ch := make(chan result, len(sources))
	for _, s := range sources {
		go func() {
			text, err := s(ctx)
			ch <- result{text, err}
		}()
	}

	var failed []error
	for range sources {
		select {
		case r := <-ch:
			if r.err == nil {
				return r.text, nil
			}
			failed = append(failed, r.err)
		case <-ctx.Done():
			return "", ctx.Err()
		}
	}
	return "", errors.Join(failed...)
}
== tests
import (
	"context"
	"errors"
	"runtime"
	"time"
)
after := func(d time.Duration, text string, err error) Source {
	return func(ctx context.Context) (string, error) {
		select {
		case <-time.After(d):
			return text, err
		case <-ctx.Done():
			return "", ctx.Err()
		}
	}
}
broken, gone := errors.New("broken"), errors.New("gone")
before := runtime.NumGoroutine()
start := time.Now()
got, err := First(context.Background(), []Source{after(time.Second, "slow", nil), after(time.Millisecond, "", broken), after(10*time.Millisecond, "quick", nil)})
check("a failure does not win", got == "quick" && err == nil, true)
check("does not wait for the slow one", time.Since(start) < 500*time.Millisecond, true)
time.Sleep(20 * time.Millisecond)
check("the others were told to stop", runtime.NumGoroutine() <= before, true)
_, err = First(context.Background(), []Source{after(time.Millisecond, "", broken), after(time.Millisecond, "", gone)})
check("all failed: both errors are there", errors.Is(err, broken) && errors.Is(err, gone), true)
ctx, cancel := context.WithTimeout(context.Background(), 10*time.Millisecond)
defer cancel()
deaf := func(context.Context) (string, error) {
	time.Sleep(100 * time.Millisecond)
	return "late", nil
}
_, err = First(ctx, []Source{deaf})
check("the caller's deadline is obeyed, even by a source that ignores it", errors.Is(err, context.DeadlineExceeded), true)
time.Sleep(150 * time.Millisecond)
check("the deaf one can still finish", runtime.NumGoroutine() <= before, true)
== hint
Derive your own context with `WithCancel` and `defer cancel()`. Returning then tells every source to stop.
== hint
Give the result channel one slot per source, so a late goroutine can always send and end.
== hint
Receive `len(sources)` times at most. In each round, `select` between a result and `ctx.Done()`.
== wrong
package main

import "context"

type Source func(context.Context) (string, error)

func First(ctx context.Context, sources []Source) (string, error) {
	ch := make(chan string)
	for _, s := range sources {
		go func() {
			if text, err := s(ctx); err == nil {
				ch <- text
			}
		}()
	}
	select {
	case text := <-ch:
		return text, nil
	case <-ctx.Done():
		return "", ctx.Err()
	}
}
== why
Three habits work together here: a buffer so no sender is trapped, `cancel` so losers stop early, and `ctx.Done()` in the wait so you never depend on a source behaving.
@end

@code go Retry, but respect the deadline
Call `op` up to `attempts` times until it returns `nil`. Between tries wait `wait`, then twice that, then twice again (**backoff**). Don't wait after the last try. If `ctx` is already over before a try, or ends during a wait, stop at once and return an error that wraps both `ctx.Err()` and the last failure, if there was one.
== starter
package main

import (
	"context"
	"time"
)

func Retry(ctx context.Context, attempts int, wait time.Duration, op func(context.Context) error) error {
	var last error
	for range attempts {
		last = op(ctx)
		if last == nil {
			return nil
		}
		time.Sleep(wait)
		wait *= 2
	}
	return last
}
== solution
package main

import (
	"context"
	"errors"
	"time"
)

func Retry(ctx context.Context, attempts int, wait time.Duration, op func(context.Context) error) error {
	var last error
	for i := range attempts {
		if ctx.Err() != nil {
			return errors.Join(ctx.Err(), last)
		}
		last = op(ctx)
		if last == nil {
			return nil
		}
		if i == attempts-1 {
			break
		}
		select {
		case <-time.After(wait):
		case <-ctx.Done():
			return errors.Join(ctx.Err(), last)
		}
		wait *= 2
	}
	return last
}
== tests
import (
	"context"
	"errors"
	"time"
)
busy := errors.New("busy")
calls := 0
err := Retry(context.Background(), 5, time.Millisecond, func(context.Context) error {
	calls++
	if calls < 3 {
		return busy
	}
	return nil
})
check("stops at the first success", err == nil && calls == 3, true)
calls = 0
fail := func(context.Context) error { calls++; return busy }
start := time.Now()
err = Retry(context.Background(), 4, 10*time.Millisecond, fail)
check("tries exactly that often", calls, 4)
check("returns the last failure", errors.Is(err, busy), true)
check("the waits double: 10, 20, 40 ms", time.Since(start) >= 65*time.Millisecond, true)
start = time.Now()
Retry(context.Background(), 1, time.Second, fail)
check("no wait after the last try", time.Since(start) < 500*time.Millisecond, true)
ctx, cancel := context.WithTimeout(context.Background(), 20*time.Millisecond)
defer cancel()
start = time.Now()
err = Retry(ctx, 5, time.Second, fail)
check("the deadline cuts a wait short", time.Since(start) < 500*time.Millisecond, true)
check("the error says both things", errors.Is(err, context.DeadlineExceeded) && errors.Is(err, busy), true)
calls = 0
err = Retry(ctx, 5, time.Millisecond, fail)
check("an expired context means no try at all", calls == 0 && errors.Is(err, context.DeadlineExceeded), true)
== hint
`time.Sleep` can't be interrupted. Replace it with a `select` on a timer and `ctx.Done()`.
== hint
Check `ctx.Err()` at the top of each round, before calling `op`.
== hint
`errors.Join(ctx.Err(), last)` makes one error that `errors.Is` can search for both. It skips `nil`.
== wrong
package main

import (
	"context"
	"time"
)

func Retry(ctx context.Context, attempts int, wait time.Duration, op func(context.Context) error) error {
	var last error
	for i := range attempts {
		if ctx.Err() != nil {
			return ctx.Err()
		}
		last = op(ctx)
		if last == nil {
			return nil
		}
		if i < attempts-1 {
			time.Sleep(wait)
			wait *= 2
		}
	}
	return last
}
== why
A sleeping goroutine can't hear anything, so any wait that should be cancellable is a `select`. Returning both errors tells whoever reads the log why you stopped and what kept failing.
@end

@why Why you pass context by hand
Servers need one signal that stops all the work done for one request, including work several calls deep. Go has no way to kill a goroutine from outside, and that's deliberate: a goroutine stopped in the middle of an update could leave data half changed. So stopping is a request that the goroutine answers when it's safe.

Passing `ctx` as a parameter is wordy. In return you can see in each signature that a function can be cancelled, and every call can have its own deadline. A context stored in a struct would be shared by calls that have nothing to do with each other.
@end

@deep Causes, values and timers
`context.WithCancelCause` gives a `cancel(err)` that records why. `ctx.Err()` still says `context.Canceled`, and `context.Cause(ctx)` returns your error.

`context.WithValue` attaches a value that travels with the context, such as a request ID for log lines. Keep it for data about the request. A database handle or an option a function needs belongs in a parameter, where the compiler can check it.

Before Go 1.23 a timer from `time.After` stayed in memory until it fired, so a long timeout inside a busy loop piled up. Since 1.23 an unused timer can be collected at once.
@end

@ask
? Does cancel wait until the goroutines have stopped?
No. It closes the `Done` channel and returns. If you need to know that they've finished, wait for them with a WaitGroup.
? What if the function I call has no ctx parameter?
You can stop waiting for it, as `First` does with a source that ignores its context, but you can't stop it. Look for a version that takes a context.
? Should I call cancel if the work already succeeded?
Yes. That's why it's deferred: it costs little, and it frees what the context holds.
@end

@card Two cases of a <code>select</code> are ready. Which runs? :: One picked at random.
@card What does calling <code>cancel()</code> do to a goroutine? :: Nothing by force. It closes <code>ctx.Done()</code>, and the goroutine has to notice and return.
@card What is a goroutine leak? :: A goroutine blocked on something that will never happen. It and its memory stay until the program ends.
