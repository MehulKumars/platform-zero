---
title: Terminus: a worker pool
goal: Build a bounded, cancellable pool that loses no error and leaks nothing.
min: 45
capstone: yes
needs: go/concurrency, go/select-context, go/sync, go/errors, go/generics
---
You have 10,000 photos to upload. One at a time takes all night. Starting 10,000 goroutines opens 10,000 connections at once, and the server on the other end starts refusing them.

A **worker pool** starts a fixed number of goroutines that take jobs from a shared channel. You'll build one in four steps, each adding something a real service needs.

@quiz What decides how many workers to start?
- Always the number of CPU cores | That fits pure calculation. Workers that spend their time waiting for a network leave the cores idle.
+ What the work waits for: cores for calculation, the other side's limit for network or database calls | Right. Start there, then measure.
- As many as there are jobs | Then it isn't a pool, and nothing limits the load.
@end

The part that hands out jobs is called the **feeder**. It has to stop when the caller cancels, even while every worker is busy.

@walk go The feeder, with two workers and four jobs
== code
loop:
for _, j := range jobs {
	select {
	case queue <- j:
	case <-ctx.Done():
		break loop
	}
}
close(queue)
== step 2 3
| row jobs waiting: 1 | 2 | 3 | 4
| worker A = waiting on queue
| worker B = waiting on queue
`queue` is unbuffered, so a send finishes only when a worker takes the job.
== step 4
| row jobs waiting: 3 | 4
| worker A = running job 1
| worker B = running job 2
Two sends went through at once.
== step 3
| row jobs waiting: 3 | 4
| feeder = blocked: no worker free, not cancelled
Job 3 has nowhere to go. The feeder waits here, and that waiting is **backpressure**: jobs can't pile up faster than they're done.
== step 5
| ask: The caller cancels now. What happens to jobs 1 and 2? :: they keep running until their work function returns | they are killed at once | they go back into the queue
| feeder = sees ctx.Done()
| worker A = running job 1
| worker B = running job 2
Cancel stops nothing by force. The feeder stops handing out jobs. A running job ends early only if its work function watches `ctx`.
== step 9
| row jobs waiting: 3 | 4
| worker A = finishes, sees queue closed, returns
| worker B = finishes, sees queue closed, returns
Closing the queue ends each worker's `range` loop. `wg.Wait()` after this returns once both have gone.
@end

@code go Step 1: fixed workers
`Pool` runs `work` on every job using `n` goroutines, with `n` at least 1, and returns the results in the jobs' order.
== starter
package main

func Pool(jobs []int, n int, work func(int) int) []int {
	out := make([]int, len(jobs))
	return out
}
== solution
package main

import "sync"

func Pool(jobs []int, n int, work func(int) int) []int {
	out := make([]int, len(jobs))
	queue := make(chan int)
	var wg sync.WaitGroup
	for range n {
		wg.Go(func() {
			for i := range queue {
				out[i] = work(jobs[i])
			}
		})
	}
	for i := range jobs {
		queue <- i
	}
	close(queue)
	wg.Wait()
	return out
}
== tests
import (
	"sync/atomic"
	"time"
)
var now, peak atomic.Int64
work := func(x int) int {
	k := now.Add(1)
	if k > peak.Load() {
		peak.Store(k)
	}
	time.Sleep(3 * time.Millisecond)
	now.Add(-1)
	return x * 10
}
check("results in order", Pool([]int{1, 2, 3, 4, 5, 6, 7}, 3, work), []int{10, 20, 30, 40, 50, 60, 70})
check("never more than 3 at once", peak.Load() <= 3, true)
check("really uses them", peak.Load() > 1, true)
check("no jobs", Pool([]int{}, 3, work), []int{})
== hint
Send **positions** through the channel, so a worker knows where to put its answer.
== hint
Workers loop with `for i := range queue`. Close the queue once every job has been sent, then wait.
== wrong
package main

import "sync"

func Pool(jobs []int, n int, work func(int) int) []int {
	out := make([]int, len(jobs))
	var wg sync.WaitGroup
	for i := range jobs {
		wg.Go(func() {
			out[i] = work(jobs[i])
		})
	}
	wg.Wait()
	return out
}
== why
Each worker writes only its own job's slot, so `out` needs no lock. The number of goroutines is `n`, whatever the number of jobs.
@end

@spot go This pool sometimes panics with "close of closed channel" or "send on closed channel". Which line is wrong?
== code
for range n {
	wg.Go(func() {
		for j := range queue {
			work(j)  ~~ the job itself
		}
		close(queue)  //!!
	})
}
for _, j := range jobs {
	queue <- j  ~~ sending is the feeder's job, and it may be where the panic shows
}
close(queue)  ~~ the sender closes, once, after the last job
== why
Workers are receivers. Only the feeder knows that there are no more jobs, so only the feeder closes.
@end

## Stopping at the first failure

Now `work` can fail. When one job does, there's often no point in starting the rest. The pool makes its own child context and cancels it on the first error.

@code go Step 2: stop on the first error
Return the first error and stop starting new jobs after it. If the caller cancels, return an error too.
== starter
package main

import "context"

func Pool(ctx context.Context, jobs []int, n int, work func(context.Context, int) error) error {
	for _, j := range jobs {
		if err := work(ctx, j); err != nil {
			return err
		}
	}
	return nil
}
== solution
package main

import (
	"context"
	"sync"
)

func Pool(ctx context.Context, jobs []int, n int, work func(context.Context, int) error) error {
	ctx, cancel := context.WithCancel(ctx)
	defer cancel()
	queue := make(chan int)
	var wg sync.WaitGroup
	var once sync.Once
	var first error
	for range n {
		wg.Go(func() {
			for j := range queue {
				if err := work(ctx, j); err != nil {
					once.Do(func() {
						first = err
						cancel()
					})
				}
			}
		})
	}
loop:
	for _, j := range jobs {
		select {
		case queue <- j:
		case <-ctx.Done():
			break loop
		}
	}
	close(queue)
	wg.Wait()
	if first == nil {
		return ctx.Err()
	}
	return first
}
== tests
import (
	"context"
	"errors"
	"sync/atomic"
	"time"
)
jobs := make([]int, 100)
for i := range jobs {
	jobs[i] = i
}
var ran atomic.Int64
bad := errors.New("disk full")
err := Pool(context.Background(), jobs, 4, func(ctx context.Context, j int) error {
	ran.Add(1)
	time.Sleep(time.Millisecond)
	if j == 5 {
		return bad
	}
	return nil
})
check("returns the error", errors.Is(err, bad), true)
check("stopped early", ran.Load() < 30, true)
ran.Store(0)
var busy, most atomic.Int64
err = Pool(context.Background(), jobs, 20, func(ctx context.Context, j int) error {
	ran.Add(1)
	if n := busy.Add(1); n > most.Load() {
		most.Store(n)
	}
	time.Sleep(4 * time.Millisecond)
	busy.Add(-1)
	return nil
})
check("all jobs run when nothing fails", err == nil && ran.Load() == 100, true)
check("many jobs at once, never more than 20", most.Load() > 5 && most.Load() <= 20, true)
ctx, cancel := context.WithCancel(context.Background())
cancel()
check("respects a cancelled caller", Pool(ctx, jobs, 4, func(context.Context, int) error { time.Sleep(time.Millisecond); return nil }) != nil, true)
== hint
`select` between handing over a job and `ctx.Done()`. A labelled `break loop` leaves the `for` from inside the `select`.
== hint
Two workers can fail together. `sync.Once` lets only the first one record its error.
== wrong
package main

import (
	"context"
	"sync"
)

func Pool(ctx context.Context, jobs []int, n int, work func(context.Context, int) error) error {
	queue := make(chan int)
	var wg sync.WaitGroup
	var once sync.Once
	var first error
	for range n {
		wg.Go(func() {
			for j := range queue {
				if err := work(ctx, j); err != nil {
					once.Do(func() { first = err })
				}
			}
		})
	}
	for _, j := range jobs {
		queue <- j
	}
	close(queue)
	wg.Wait()
	return first
}
== why
`first` is written inside `once.Do` and read after `wg.Wait`, so there's no race. A bare `if first == nil { first = err }` in each worker would be one. `select` picks at random, so a job or two may still be handed out after cancelling, and work that matters should check `ctx` itself.
@end

@spot go Ten workers run this. The race detector complains. Which line is at fault?
== code
var first error
var wg sync.WaitGroup
for range 10 {
	wg.Go(func() {
		for j := range queue {  ~~ many receivers on one channel is safe
			if err := work(j); err != nil && first == nil {
				first = err  //!!
			}
		}
	})
}
feed(queue)  ~~ sends the jobs and closes the queue
wg.Wait()  ~~ everything after this can read safely
return first  ~~ read after all the writers have finished
== why
Several goroutines read and write `first` with nothing ordering them. `error` is an interface value made of two parts, so this can do worse than keep the wrong one. Use `sync.Once` or a mutex.
@end

## Keeping every result

Uploads are independent: one bad photo shouldn't stop the others, and at the end you want to know **which** ones failed. Give each job its own error slot, then join them.

A panic is the other danger. A panic in a worker ends the whole program, and a `recover` in the caller can't catch it, because it's on another goroutine. So each job needs its own deferred `recover`.

@code go Step 3: collect errors and survive panics
Run every job. Return the results in order, with 0 for a failed job, and all failures joined, in job order, as `job 2: ...`, where 2 is the job's value. A panic in `work` becomes that job's error, containing the panic's message. No failures means a `nil` error.
== starter
package main

func Pool(jobs []int, n int, work func(int) (int, error)) ([]int, error) {
	out := make([]int, len(jobs))
	return out, nil
}
== solution
package main

import (
	"errors"
	"fmt"
	"sync"
)

func safely(job int, work func(int) (int, error)) (result int, err error) {
	defer func() {
		if p := recover(); p != nil {
			result, err = 0, fmt.Errorf("panic: %v", p)
		}
	}()
	return work(job)
}

func Pool(jobs []int, n int, work func(int) (int, error)) ([]int, error) {
	out := make([]int, len(jobs))
	errs := make([]error, len(jobs))
	queue := make(chan int)
	var wg sync.WaitGroup
	for range n {
		wg.Go(func() {
			for i := range queue {
				v, err := safely(jobs[i], work)
				if err != nil {
					errs[i] = fmt.Errorf("job %d: %w", jobs[i], err)
					continue
				}
				out[i] = v
			}
		})
	}
	for i := range jobs {
		queue <- i
	}
	close(queue)
	wg.Wait()
	return out, errors.Join(errs...)
}
== tests
import (
	"errors"
	"strings"
	"time"
)
odd := errors.New("odd one out")
work := func(j int) (int, error) {
	time.Sleep(time.Millisecond)
	if j == 3 {
		return 99, odd
	}
	if j == 5 {
		var m map[string]int
		m["boom"] = 1
	}
	return j * j, nil
}
out, err := Pool([]int{1, 2, 3, 4, 5, 6}, 2, work)
check("good results survive, failed ones are 0", out, []int{1, 4, 0, 16, 0, 36})
check("the original error can be found", errors.Is(err, odd), true)
msg := ""
if err != nil {
	msg = err.Error()
}
check("says which job failed", strings.Contains(msg, "job 3: odd one out"), true)
check("the panic became an error", strings.Contains(msg, "job 5: ") && strings.Contains(msg, "nil map"), true)
check("in job order", strings.Index(msg, "job 3") < strings.Index(msg, "job 5"), true)
_, err = Pool([]int{1, 2}, 2, work)
check("nil when all succeed", err == nil, true)
== hint
Make `errs := make([]error, len(jobs))` and let each job write its own slot. `errors.Join` skips the `nil` ones.
== hint
Put the call to `work` in a helper with named results and a deferred `recover`, so that the worker survives and takes the next job.
== hint
Wrap with `fmt.Errorf("job %d: %w", ...)` so that `errors.Is` still works.
== wrong
package main

import (
	"errors"
	"fmt"
	"sync"
)

func Pool(jobs []int, n int, work func(int) (int, error)) ([]int, error) {
	out := make([]int, len(jobs))
	errs := make([]error, len(jobs))
	queue := make(chan int)
	var wg sync.WaitGroup
	for range n {
		wg.Go(func() {
			for i := range queue {
				v, err := work(jobs[i])
				if err != nil {
					errs[i] = fmt.Errorf("job %d: %w", jobs[i], err)
					continue
				}
				out[i] = v
			}
		})
	}
	for i := range jobs {
		queue <- i
	}
	close(queue)
	wg.Wait()
	return out, errors.Join(errs...)
}
== why
One slot per job needs no lock and keeps the order. The `recover` sits around one job, so a bad job costs that job and no more.
@end

## One pool for any job

The pool never looks inside a job or a result, so nothing about it depends on `int`. That's the case for type parameters.

@code go Step 4: a generic, cancellable pool
Write `Pool[J, R any]`. It keeps step 3's behaviour, with errors named by position, as `job 2: ...`, counting from 0. It passes `ctx` to `work`. Once `ctx` is done it starts no more jobs, waits for the running ones, and includes `ctx.Err()` in the returned error. Treat `n` below 1 as 1.
== starter
package main

import "context"

func Pool[J, R any](ctx context.Context, jobs []J, n int, work func(context.Context, J) (R, error)) ([]R, error) {
	out := make([]R, len(jobs))
	return out, nil
}
== solution
package main

import (
	"context"
	"errors"
	"fmt"
	"sync"
)

func safely[J, R any](ctx context.Context, job J, work func(context.Context, J) (R, error)) (result R, err error) {
	defer func() {
		if p := recover(); p != nil {
			var zero R
			result, err = zero, fmt.Errorf("panic: %v", p)
		}
	}()
	return work(ctx, job)
}

func Pool[J, R any](ctx context.Context, jobs []J, n int, work func(context.Context, J) (R, error)) ([]R, error) {
	out := make([]R, len(jobs))
	errs := make([]error, len(jobs))
	queue := make(chan int)
	var wg sync.WaitGroup
	for range max(n, 1) {
		wg.Go(func() {
			for i := range queue {
				v, err := safely(ctx, jobs[i], work)
				if err != nil {
					errs[i] = fmt.Errorf("job %d: %w", i, err)
					continue
				}
				out[i] = v
			}
		})
	}
loop:
	for i := range jobs {
		if ctx.Err() != nil {
			break
		}
		select {
		case queue <- i:
		case <-ctx.Done():
			break loop
		}
	}
	close(queue)
	wg.Wait()
	return out, errors.Join(append(errs, ctx.Err())...)
}
== tests
import (
	"context"
	"errors"
	"strings"
	"sync/atomic"
	"time"
)
out, err := Pool(context.Background(), []string{"a", "bb", "ccc"}, 2, func(_ context.Context, s string) (int, error) {
	return len(s), nil
})
check("any job type, any result type", out, []int{1, 2, 3})
check("no error", err == nil, true)
nope := errors.New("nope")
words, err := Pool(context.Background(), []int{0, 1, 2}, 0, func(_ context.Context, j int) (string, error) {
	if j == 1 {
		return "half", nope
	}
	if j == 2 {
		panic("kaboom")
	}
	return "ok", nil
})
check("n below 1 still works", words, []string{"ok", "", ""})
msg := ""
if err != nil {
	msg = err.Error()
}
check("errors carry positions", errors.Is(err, nope) && strings.Contains(msg, "job 1: nope") && strings.Contains(msg, "job 2: ") && strings.Contains(msg, "kaboom"), true)
ctx, cancel := context.WithTimeout(context.Background(), 25*time.Millisecond)
defer cancel()
var started, running atomic.Int64
_, err = Pool(ctx, make([]int, 200), 4, func(context.Context, int) (int, error) {
	started.Add(1)
	running.Add(1)
	time.Sleep(10 * time.Millisecond)
	running.Add(-1)
	return 0, nil
})
check("stops starting jobs at the deadline", started.Load() < 60, true)
check("waits for the running ones", running.Load(), int64(0))
check("says the deadline passed", errors.Is(err, context.DeadlineExceeded), true)
done, stop := context.WithCancel(context.Background())
stop()
started.Store(0)
_, err = Pool(done, make([]int, 50), 4, func(context.Context, int) (int, error) {
	started.Add(1)
	return 0, nil
})
check("a cancelled caller starts nothing", started.Load() == 0 && errors.Is(err, context.Canceled), true)
== hint
Start from step 3 and replace `int` with `J` and `R`. A zero `R` is `var zero R`.
== hint
The feeder is step 2's `select`. `select` chooses at random, so also check `ctx.Err()` before it.
== hint
`errors.Join(append(errs, ctx.Err())...)` adds the cancellation, and is `nil` when everything is `nil`.
== wrong
package main

import (
	"context"
	"errors"
	"fmt"
	"sync"
)

func safely[J, R any](ctx context.Context, job J, work func(context.Context, J) (R, error)) (result R, err error) {
	defer func() {
		if p := recover(); p != nil {
			err = fmt.Errorf("panic: %v", p)
		}
	}()
	return work(ctx, job)
}

func Pool[J, R any](ctx context.Context, jobs []J, n int, work func(context.Context, J) (R, error)) ([]R, error) {
	out := make([]R, len(jobs))
	errs := make([]error, len(jobs))
	queue := make(chan int)
	var wg sync.WaitGroup
	for range max(n, 1) {
		wg.Go(func() {
			for i := range queue {
				v, err := safely(ctx, jobs[i], work)
				if err != nil {
					errs[i] = fmt.Errorf("job %d: %w", i, err)
					continue
				}
				out[i] = v
			}
		})
	}
	for i := range jobs {
		queue <- i
	}
	close(queue)
	wg.Wait()
	return out, errors.Join(errs...)
}
== why
This is a pool you could use at work. The compiler checks that `work` accepts your job type and that you read the results as the right type, with no `any` anywhere in the calls.
@end

@why Why a fixed pool pushes back
A program that accepts work faster than it finishes it has to keep the difference somewhere, and memory runs out. With `n` workers and an unbuffered queue, the sender is made to wait when all workers are busy, so the slowdown travels back to whoever is producing the work. A large buffer would only hide it for a while.

Much of this exists ready-made in `errgroup`, from `golang.org/x/sync`, which is maintained by the Go project outside the standard library. Its `Group` waits for goroutines, keeps the first error, can cancel a context when one fails and can limit how many run at once. It doesn't collect every error or recover panics for you, so steps 3 and 4 are still yours.
@end

@open A new teammate asks how your pool avoids three problems: running out of memory, goroutines that never end, and lost errors. Explain.
== model
Memory: only n goroutines exist, and the queue is unbuffered, so jobs wait in the input slice and the feeder blocks while all workers are busy. Goroutines that never end: only the feeder closes the queue, and it always does, after the last job or on cancellation. Each worker's loop then ends, and Wait confirms it before Pool returns. A job that ignores its context and never returns would still hang the pool, so work functions must respect ctx. Lost errors: each job writes its own error slot, panics are recovered and turned into errors, and everything is joined with any cancellation error.
== rubric
- A fixed number of workers and an unbuffered queue bound what is in flight
- One place closes the queue, and `Wait` proves the workers ended
- Every failure, panics included, reaches the caller
- Cancellation only works if the work function checks the context
@end

@ask
? Why not one goroutine per job, limited by a buffered channel used as a counter?
That works well and is common. You send into the channel before starting and receive when done. A pool is handy when each worker keeps something of its own, such as a connection or a buffer.
? Why are the results a slice and not a channel?
A slice keeps the input order and is complete when the function returns. For an endless stream of jobs you'd take a channel in and give a channel out.
? What if a job hangs?
Give each job its own timeout with `context.WithTimeout`, and make sure the slow call inside accepts that context.
@end

@card What is backpressure? :: When the consumer is slow, the producer is made to wait instead of piling up work in memory.
@card Who closes a pool's job queue? :: The feeder, the only sender. Never a worker.
@card Why does each worker job need its own <code>recover</code>? :: A panic on any goroutine ends the program, and only that goroutine can recover it.
