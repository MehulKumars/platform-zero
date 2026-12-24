---
title: Terminus: a worker pool
goal: Build the component behind most Go services: bounded, cancellable, and safe.
min: 25
capstone: yes
needs: go/concurrency, go/errors
---
You have 10,000 images to resize. Starting 10,000 goroutines would exhaust memory and anger the image server. A **pool** runs a fixed number of workers that share a queue.

@quiz What decides the best number of workers?
- Always the number of CPU cores | That's right for heavy calculation, not for waiting on a network.
+ What the work waits for: cores for calculation, and the other side's limits for network calls | Right. Then measure.
- As many as possible | Past a point, more workers only add waiting and memory.

@end

@code go Step 1: fixed workers
`Pool` runs `work` on every job using `n` goroutines, and returns the results in the jobs' order.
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
	for w := 0; w < n; w++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for i := range queue {
				out[i] = work(jobs[i])
			}
		}()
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
	for p := peak.Load(); k > p && !peak.CompareAndSwap(p, k); p = peak.Load() {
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
== why
The unbuffered channel gives you **backpressure**: you can't queue faster than workers take.
@end

@code go Step 2: stop on the first error
Now `work` can fail. Return the first error, and stop starting new jobs after it. A context carries the news.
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
	for w := 0; w < n; w++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for j := range queue {
				if err := work(ctx, j); err != nil {
					once.Do(func() {
						first = err
						cancel()
					})
				}
			}
		}()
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
`select` waits on several channels at once: either hand over a job, or notice `ctx.Done()`.
== hint
Two workers can fail together. `sync.Once` lets only the first one record its error.
== why
You've rebuilt the core of `errgroup`, the library most Go teams use for this. Now you know what it does for you.
@end

@open Explain to a new teammate how your pool avoids three problems: too much memory, goroutines that never end, and lost errors.
== model
Memory: only n goroutines exist, and the unbuffered queue means jobs wait in the input list instead of piling up. Goroutines that never end: each worker leaves its loop when the queue is closed, and we always close it, even after an error, then wait for all of them. Lost errors: the first failure is stored exactly once and cancels the context, so the sender stops handing out jobs, workers doing slow calls can stop early, and the caller gets that first error back.
== rubric
- Fixed number of workers plus an unbuffered queue limits memory
- Closing the queue ends the workers, and `Wait` proves it
- The first error is kept once and returned
- Mentions that cancellation only works if the work checks the context
@end

@ask
? What if I want all the errors?
Collect them in a slice protected by a mutex, or one slot per job, and join them with `errors.Join`.
? What if a worker panics?
It takes down the whole program. Servers put a `recover` inside each worker, log it and count it as an error.
@end

@card What is backpressure? :: When the consumer is slow, the producer is made to wait instead of piling up work in memory.
