---
kind: capstone
title: Job queue
pitch: A job runner that copes with what real jobs do: fail, hang, panic, and need to stop without losing work.
line: go
kit: go
level: 3
hours: 6
skills: goroutines, channels, context, retries, timeouts, graceful shutdown
needs: go/concurrency, go/errors, go/worker-pool
stretch: Add random jitter to the backoff; Accept jobs while running through a Submit method; Keep failed jobs in a dead letter list that can be replayed
---
A photo printing shop turns each online order into jobs: resize the pictures, make a print file, email a receipt. Today a script runs them one after another. When the email provider hiccups, the whole queue stops, and when someone deploys a new version, half-printed orders vanish.

Noor, who runs the backend, wants a runner she can trust. "Some jobs fail once and work the second time. Some will never work, and retrying them is silly. The print service sometimes just doesn't answer. Oh, and one of the image libraries panics on a corrupt file, which shouldn't take the other orders with it. When we deploy, let what's running finish."

The bottom of the file holds a few names the checks use, such as `Ctx`, `Nap` and `Millisecond`. Leave that part as it is.

@start
== starter
package main

import (
	"context"
	"errors"
	"fmt"
	"time"
)

type Job struct {
	ID  string
	Run func(ctx Ctx) (string, error)
}

type Result struct {
	ID       string
	Value    string
	Err      error
	Attempts int
}

type Options struct {
	Workers int
}

// Run runs every job and returns one Result per job, in the jobs' order.
func Run(ctx Ctx, jobs []Job, opt Options) []Result {
	return nil
}

// Press Run to try things here. The checks don't need it.
func main() {
}

// ---------- names the checks use. Leave these as they are. ----------
type Ctx = context.Context
type Duration = time.Duration

const Millisecond = time.Millisecond

// ErrPermanent marks a failure that trying again can't fix.
var ErrPermanent = errors.New("permanent failure")

var (
	ErrDeadline = context.DeadlineExceeded
	ErrCanceled = context.Canceled
)

func Nap(ms int)                  { time.Sleep(time.Duration(ms) * time.Millisecond) }
func Root() (Ctx, func())         { return context.WithCancel(context.Background()) }
func Is(err, target error) bool   { return errors.Is(err, target) }
func Errorf(format string, args ...any) error { return fmt.Errorf(format, args...) }
func Since() func() int {
	start := time.Now()
	return func() int { return int(time.Since(start).Milliseconds()) }
}
@end

@milestone Workers, results in order
Write `Run(ctx, jobs, opt)`. At most `opt.Workers` jobs run at the same time (treat less than 1 as 1). It returns when all are done, with one `Result` per job, **in the order of `jobs`**, however they finished. Pass `ctx` to each job.
== tests
{
root, done := Root()
defer done()
jobs := []Job{}
ticks := make(chan int, 100)
for _, id := range []string{"a", "b", "c", "d", "e", "f"} {
	jobs = append(jobs, Job{ID: id, Run: func(Ctx) (string, error) {
		ticks <- 1
		Nap(40)
		ticks <- -1
		return "done " + id, nil
	}})
}
took := Since()
got := Run(root, jobs, Options{Workers: 3})
ms := took()
ids := []string{}
for _, r := range got {
	ids = append(ids, r.ID+":"+r.Value)
}
check("results in the jobs' order", ids, []string{"a:done a", "b:done b", "c:done c", "d:done d", "e:done e", "f:done f"})
running, peak := 0, 0
for len(ticks) > 0 {
	running += <-ticks
	peak = max(peak, running)
}
check("exactly 3 at a time", peak, 3)
check("faster than one at a time", ms < 200, true)
check("no jobs, no results", len(Run(root, nil, Options{Workers: 3})), 0)
}
== hint
You built a pool in the worker pool lesson. The new part is that each result has its job's ID and value.
== hint
Send positions, not jobs, down the channel. A worker writes `results[i]`.
== hint
Start the workers, send every index, close the channel, then `wg.Wait()`. You'll add `"sync"` to the imports.
== solution
package main

import (
	"context"
	"errors"
	"fmt"
	"sync"
	"time"
)

type Job struct {
	ID  string
	Run func(ctx Ctx) (string, error)
}

type Result struct {
	ID       string
	Value    string
	Err      error
	Attempts int
}

type Options struct {
	Workers int
}

// Run runs every job and returns one Result per job, in the jobs' order.
func Run(ctx Ctx, jobs []Job, opt Options) []Result {
	results := make([]Result, len(jobs))
	queue := make(chan int)
	var wg sync.WaitGroup
	for w := 0; w < max(opt.Workers, 1); w++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for i := range queue {
				results[i] = runJob(ctx, jobs[i], opt)
			}
		}()
	}
	for i := range jobs {
		queue <- i
	}
	close(queue)
	wg.Wait()
	return results
}

func runJob(ctx Ctx, job Job, opt Options) Result {
	value, err := job.Run(ctx)
	return Result{ID: job.ID, Value: value, Err: err, Attempts: 1}
}

// Press Run to try things here. The checks don't need it.
func main() {
}

// ---------- names the checks use. Leave these as they are. ----------
type Ctx = context.Context
type Duration = time.Duration

const Millisecond = time.Millisecond

// ErrPermanent marks a failure that trying again can't fix.
var ErrPermanent = errors.New("permanent failure")

var (
	ErrDeadline = context.DeadlineExceeded
	ErrCanceled = context.Canceled
)

func Nap(ms int)                  { time.Sleep(time.Duration(ms) * time.Millisecond) }
func Root() (Ctx, func())         { return context.WithCancel(context.Background()) }
func Is(err, target error) bool   { return errors.Is(err, target) }
func Errorf(format string, args ...any) error { return fmt.Errorf(format, args...) }
func Since() func() int {
	start := time.Now()
	return func() int { return int(time.Since(start).Milliseconds()) }
}
== why
Each worker writes to its own slot of a slice that already has the right length, so no lock is needed and order costs nothing. Collecting results from a channel would give them in finishing order, and you'd have to sort them back.
@end

@milestone Failures stay in their box
- A job's error goes in its result's `Err`, and then `Value` is `""`.
- A job that panics gets an error too. The other jobs carry on.
- `Attempts` counts how often the job was run, which for now is 1.
== tests
{
root, done := Root()
defer done()
bad := Errorf("printer offline")
got := Run(root, []Job{
	{ID: "a", Run: func(Ctx) (string, error) { return "half", bad }},
	{ID: "b", Run: func(Ctx) (string, error) { var m map[string]int; m["corrupt"] = 1; return "", nil }},
	{ID: "c", Run: func(Ctx) (string, error) { return "fine", nil }},
}, Options{Workers: 1})
if len(got) == 3 {
	check("a failure is kept with its job", Is(got[0].Err, bad), true)
	check("with no half-made value", got[0].Value, "")
	check("a panic becomes that job's error", got[1].Err != nil, true)
	check("and the next job still runs", got[2].Value, "fine")
	check("each was tried once", []int{got[0].Attempts, got[1].Attempts, got[2].Attempts}, []int{1, 1, 1})
} else {
	check("three results", len(got), 3)
}
}
== hint
A panic in any goroutine ends the whole program unless that same goroutine recovers it.
== hint
Put the call to `job.Run` in its own function with a deferred `recover`.
== hint
With named return values, `(value string, err error)`, the deferred function can set the error that gets returned.
== solution
package main

import (
	"context"
	"errors"
	"fmt"
	"sync"
	"time"
)

type Job struct {
	ID  string
	Run func(ctx Ctx) (string, error)
}

type Result struct {
	ID       string
	Value    string
	Err      error
	Attempts int
}

type Options struct {
	Workers int
}

// Run runs every job and returns one Result per job, in the jobs' order.
func Run(ctx Ctx, jobs []Job, opt Options) []Result {
	results := make([]Result, len(jobs))
	queue := make(chan int)
	var wg sync.WaitGroup
	for w := 0; w < max(opt.Workers, 1); w++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for i := range queue {
				results[i] = runJob(ctx, jobs[i], opt)
			}
		}()
	}
	for i := range jobs {
		queue <- i
	}
	close(queue)
	wg.Wait()
	return results
}

func runJob(ctx Ctx, job Job, opt Options) Result {
	value, err := attempt(ctx, job)
	return Result{ID: job.ID, Value: value, Err: err, Attempts: 1}
}

// attempt runs a job once and turns a panic into an error.
func attempt(ctx Ctx, job Job) (value string, err error) {
	defer func() {
		if p := recover(); p != nil {
			value, err = "", fmt.Errorf("job %s panicked: %v", job.ID, p)
		}
	}()
	value, err = job.Run(ctx)
	if err != nil {
		value = ""
	}
	return value, err
}

// Press Run to try things here. The checks don't need it.
func main() {
}

// ---------- names the checks use. Leave these as they are. ----------
type Ctx = context.Context
type Duration = time.Duration

const Millisecond = time.Millisecond

// ErrPermanent marks a failure that trying again can't fix.
var ErrPermanent = errors.New("permanent failure")

var (
	ErrDeadline = context.DeadlineExceeded
	ErrCanceled = context.Canceled
)

func Nap(ms int)                  { time.Sleep(time.Duration(ms) * time.Millisecond) }
func Root() (Ctx, func())         { return context.WithCancel(context.Background()) }
func Is(err, target error) bool   { return errors.Is(err, target) }
func Errorf(format string, args ...any) error { return fmt.Errorf(format, args...) }
func Since() func() int {
	start := time.Now()
	return func() int { return int(time.Since(start).Milliseconds()) }
}
== why
`recover` usually has no place in Go code, because a panic means a bug. A job runner is the exception: it runs other people's code, and one corrupt photo shouldn't cancel fifty orders. It records the panic as a failure and keeps the message, so the bug still gets noticed.
@end

@milestone Retry, but not for ever
Add to `Options`:

- `Retries int`: how many extra attempts a failed job may have
- `Backoff Duration`: the wait before the first retry, doubled before each later one
- `Sleep func(ctx Ctx, d Duration) error`: how to wait. When it's `nil`, really wait, and give up early if `ctx` is cancelled. If the sleep returns an error, stop retrying.

An error that wraps `ErrPermanent` is never retried.
== tests
{
root, done := Root()
defer done()
waits := []Duration{}
fake := func(_ Ctx, d Duration) error { waits = append(waits, d); return nil }
tries := 0
flaky := Job{ID: "email", Run: func(Ctx) (string, error) {
	tries++
	if tries < 3 {
		return "", Errorf("busy")
	}
	return "sent", nil
}}
r := Run(root, []Job{flaky}, Options{Workers: 1, Retries: 5, Backoff: 10 * Millisecond, Sleep: fake})[0]
check("retries until it works", []any{r.Value, r.Err == nil, r.Attempts}, []any{"sent", true, 3})
check("waits twice as long each time", waits, []Duration{10 * Millisecond, 20 * Millisecond})
waits = []Duration{}
never := Job{ID: "sms", Run: func(Ctx) (string, error) { return "", Errorf("down") }}
r = Run(root, []Job{never}, Options{Workers: 1, Retries: 3, Backoff: 5 * Millisecond, Sleep: fake})[0]
check("gives up after the retries", []any{r.Err != nil, r.Attempts}, []any{true, 4})
check("and doesn't wait after the last try", len(waits), 3)
hopeless := Job{ID: "bad-address", Run: func(Ctx) (string, error) { return "", Errorf("no such address: %w", ErrPermanent) }}
r = Run(root, []Job{hopeless}, Options{Workers: 1, Retries: 3, Sleep: fake})[0]
check("a permanent failure is not retried, even when wrapped", r.Attempts, 1)
took := Since()
Run(root, []Job{never}, Options{Workers: 1, Retries: 1, Backoff: 30 * Millisecond})
check("without a Sleep it really waits", took() >= 30, true)
}
== hint
It's a loop around one attempt. Decide after each attempt whether to stop.
== hint
Stop on success, on `errors.Is(err, ErrPermanent)`, or when `Attempts > opt.Retries`. Only then sleep, and double the delay.
== hint
A real wait is a `select` between `time.After(d)` and `ctx.Done()`.
== solution
package main

import (
	"context"
	"errors"
	"fmt"
	"sync"
	"time"
)

type Job struct {
	ID  string
	Run func(ctx Ctx) (string, error)
}

type Result struct {
	ID       string
	Value    string
	Err      error
	Attempts int
}

type Options struct {
	Workers int
	Retries int      // extra attempts after the first
	Backoff Duration // wait before the first retry, doubled each time
	Sleep   func(ctx Ctx, d Duration) error
}

// Run runs every job and returns one Result per job, in the jobs' order.
func Run(ctx Ctx, jobs []Job, opt Options) []Result {
	results := make([]Result, len(jobs))
	queue := make(chan int)
	var wg sync.WaitGroup
	for w := 0; w < max(opt.Workers, 1); w++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for i := range queue {
				results[i] = runJob(ctx, jobs[i], opt)
			}
		}()
	}
	for i := range jobs {
		queue <- i
	}
	close(queue)
	wg.Wait()
	return results
}

func wait(ctx Ctx, d Duration) error {
	select {
	case <-time.After(d):
		return nil
	case <-ctx.Done():
		return ctx.Err()
	}
}

func runJob(ctx Ctx, job Job, opt Options) Result {
	sleep := opt.Sleep
	if sleep == nil {
		sleep = wait
	}
	r := Result{ID: job.ID}
	delay := opt.Backoff
	for {
		r.Attempts++
		r.Value, r.Err = attempt(ctx, job)
		if r.Err == nil || errors.Is(r.Err, ErrPermanent) || r.Attempts > opt.Retries {
			return r
		}
		if sleep(ctx, delay) != nil {
			return r
		}
		delay *= 2
	}
}

// attempt runs a job once and turns a panic into an error.
func attempt(ctx Ctx, job Job) (value string, err error) {
	defer func() {
		if p := recover(); p != nil {
			value, err = "", fmt.Errorf("job %s panicked: %v", job.ID, p)
		}
	}()
	value, err = job.Run(ctx)
	if err != nil {
		value = ""
	}
	return value, err
}

// Press Run to try things here. The checks don't need it.
func main() {
}

// ---------- names the checks use. Leave these as they are. ----------
type Ctx = context.Context
type Duration = time.Duration

const Millisecond = time.Millisecond

// ErrPermanent marks a failure that trying again can't fix.
var ErrPermanent = errors.New("permanent failure")

var (
	ErrDeadline = context.DeadlineExceeded
	ErrCanceled = context.Canceled
)

func Nap(ms int)                  { time.Sleep(time.Duration(ms) * time.Millisecond) }
func Root() (Ctx, func())         { return context.WithCancel(context.Background()) }
func Is(err, target error) bool   { return errors.Is(err, target) }
func Errorf(format string, args ...any) error { return fmt.Errorf(format, args...) }
func Since() func() int {
	start := time.Now()
	return func() int { return int(time.Since(start).Milliseconds()) }
}
== why
Doubling gives a struggling service room to recover: a fixed short delay from every worker keeps it down. Passing `Sleep` in means the checks can see the delays without waiting for them, which is how you'd test an hour of backoff too. In production you'd also add **jitter**, a random part, so that a thousand failed jobs don't all come back at the same instant.
@end

@milestone No attempt lasts for ever
Add `Timeout Duration` to `Options`. When it's above 0, every attempt gets a context that expires after that long. A job that respects its context then returns the deadline error. The limit is per attempt, not for the job's whole life.
== tests
{
root, done := Root()
defer done()
hang := func(c Ctx) (string, error) {
	<-c.Done()
	return "", c.Err()
}
took := Since()
r := Run(root, []Job{{ID: "print", Run: hang}}, Options{Workers: 1, Timeout: 20 * Millisecond})[0]
check("a job that never answers is cut off", Is(r.Err, ErrDeadline), true)
check("after about the time limit", took() < 200, true)
n := 0
secondTime := func(c Ctx) (string, error) {
	n++
	if n == 1 {
		return hang(c)
	}
	Nap(10)
	return "printed", c.Err()
}
r = Run(root, []Job{{ID: "print", Run: secondTime}}, Options{Workers: 1, Retries: 1, Timeout: 40 * Millisecond})[0]
check("each attempt gets a fresh time limit", []any{r.Value, r.Attempts}, []any{"printed", 2})
r = Run(root, []Job{{ID: "quick", Run: func(c Ctx) (string, error) { Nap(1); return "ok", c.Err() }}}, Options{Workers: 1})[0]
check("no Timeout means no limit", r.Value, "ok")
}
== hint
`context.WithTimeout` makes a child context with a deadline.
== hint
Create it inside the loop, one per attempt. Call its `cancel` when the attempt ends.
== hint
A small function for one attempt lets `defer cancel()` run at the right moment. A `defer` inside the loop would pile up until `runJob` returns.
== solution
package main

import (
	"context"
	"errors"
	"fmt"
	"sync"
	"time"
)

type Job struct {
	ID  string
	Run func(ctx Ctx) (string, error)
}

type Result struct {
	ID       string
	Value    string
	Err      error
	Attempts int
}

type Options struct {
	Workers int
	Retries int      // extra attempts after the first
	Backoff Duration // wait before the first retry, doubled each time
	Timeout Duration // limit for each attempt, 0 for none
	Sleep   func(ctx Ctx, d Duration) error
}

// Run runs every job and returns one Result per job, in the jobs' order.
func Run(ctx Ctx, jobs []Job, opt Options) []Result {
	results := make([]Result, len(jobs))
	queue := make(chan int)
	var wg sync.WaitGroup
	for w := 0; w < max(opt.Workers, 1); w++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for i := range queue {
				results[i] = runJob(ctx, jobs[i], opt)
			}
		}()
	}
	for i := range jobs {
		queue <- i
	}
	close(queue)
	wg.Wait()
	return results
}

func wait(ctx Ctx, d Duration) error {
	select {
	case <-time.After(d):
		return nil
	case <-ctx.Done():
		return ctx.Err()
	}
}

func runJob(ctx Ctx, job Job, opt Options) Result {
	sleep := opt.Sleep
	if sleep == nil {
		sleep = wait
	}
	r := Result{ID: job.ID}
	delay := opt.Backoff
	for {
		r.Attempts++
		r.Value, r.Err = limited(ctx, job, opt.Timeout)
		if r.Err == nil || errors.Is(r.Err, ErrPermanent) || r.Attempts > opt.Retries {
			return r
		}
		if sleep(ctx, delay) != nil {
			return r
		}
		delay *= 2
	}
}

// limited gives one attempt its own deadline.
func limited(ctx Ctx, job Job, timeout Duration) (string, error) {
	if timeout > 0 {
		var cancel context.CancelFunc
		ctx, cancel = context.WithTimeout(ctx, timeout)
		defer cancel()
	}
	return attempt(ctx, job)
}

// attempt runs a job once and turns a panic into an error.
func attempt(ctx Ctx, job Job) (value string, err error) {
	defer func() {
		if p := recover(); p != nil {
			value, err = "", fmt.Errorf("job %s panicked: %v", job.ID, p)
		}
	}()
	value, err = job.Run(ctx)
	if err != nil {
		value = ""
	}
	return value, err
}

// Press Run to try things here. The checks don't need it.
func main() {
}

// ---------- names the checks use. Leave these as they are. ----------
type Ctx = context.Context
type Duration = time.Duration

const Millisecond = time.Millisecond

// ErrPermanent marks a failure that trying again can't fix.
var ErrPermanent = errors.New("permanent failure")

var (
	ErrDeadline = context.DeadlineExceeded
	ErrCanceled = context.Canceled
)

func Nap(ms int)                  { time.Sleep(time.Duration(ms) * time.Millisecond) }
func Root() (Ctx, func())         { return context.WithCancel(context.Background()) }
func Is(err, target error) bool   { return errors.Is(err, target) }
func Errorf(format string, args ...any) error { return fmt.Errorf(format, args...) }
func Since() func() int {
	start := time.Now()
	return func() int { return int(time.Since(start).Milliseconds()) }
}
== why
This timeout is a request, not a kill. Go has no way to stop a goroutine from outside. You could stop **waiting** instead: run the job in another goroutine and abandon it at the deadline. But it would keep running and holding memory, your worker limit would be a lie, and a retry might run the same job twice at once. So the runner trusts jobs to watch their context, and a job that doesn't is a bug in that job.
@end

@milestone Stop without losing work
Cancelling the `ctx` given to `Run` means "we're deploying". Add `Grace Duration` to `Options`.

- Jobs not yet started never start: `Attempts` 0, and `Err` is the context's error.
- A running job keeps going. Its context is cancelled only if it's still running `Grace` after the stop.
- No more retries, and don't sit out a backoff.

`Run` still returns a result for every job.
== tests
{
ctx, stop := Root()
slow := func(c Ctx) (string, error) {
	stop()
	for i := 0; i < 6; i++ {
		Nap(5)
		if c.Err() != nil {
			return "", c.Err()
		}
	}
	return "finished", nil
}
quick := func(Ctx) (string, error) { return "ran", nil }
got := Run(ctx, []Job{{ID: "a", Run: slow}, {ID: "b", Run: quick}, {ID: "c", Run: quick}}, Options{Workers: 1, Grace: 500 * Millisecond})
if len(got) == 3 {
	check("the running job is allowed to finish", got[0].Value, "finished")
	check("waiting jobs never start", []int{got[1].Attempts, got[2].Attempts}, []int{0, 0})
	check("and say why", Is(got[1].Err, ErrCanceled) && Is(got[2].Err, ErrCanceled), true)
	check("but every job has a result", got[2].ID, "c")
} else {
	check("three results", len(got), 3)
}
ctx, stop = Root()
stuck := func(c Ctx) (string, error) {
	stop()
	<-c.Done()
	return "", c.Err()
}
took := Since()
r := Run(ctx, []Job{{ID: "stuck", Run: stuck}}, Options{Workers: 1, Grace: 30 * Millisecond})[0]
ms := took()
check("after the grace period it is cancelled", r.Err != nil && ms >= 30 && ms < 300, true)
ctx, stop = Root()
failing := func(Ctx) (string, error) { stop(); return "", Errorf("busy") }
took = Since()
r = Run(ctx, []Job{{ID: "f", Run: failing}}, Options{Workers: 1, Retries: 5, Backoff: 200 * Millisecond, Grace: 500 * Millisecond})[0]
check("no retries once stopping", r.Attempts, 1)
check("and no sitting out a backoff", took() < 150, true)
}
== hint
Right now the job's context is a child of `ctx`, so it's cancelled the instant `ctx` is. It needs its own.
== hint
`context.WithoutCancel(ctx)` keeps the values and ignores the cancellation. Wrap it in `context.WithCancel`, so you can cancel it yourself later.
== hint
`context.AfterFunc(ctx, f)` runs `f` when `ctx` is cancelled. In `f`, use `time.AfterFunc(opt.Grace, cancel)`. Keep using the original `ctx` for the backoff wait.
== solution
package main

import (
	"context"
	"errors"
	"fmt"
	"sync"
	"time"
)

type Job struct {
	ID  string
	Run func(ctx Ctx) (string, error)
}

type Result struct {
	ID       string
	Value    string
	Err      error
	Attempts int
}

type Options struct {
	Workers int
	Retries int      // extra attempts after the first
	Backoff Duration // wait before the first retry, doubled each time
	Timeout Duration // limit for each attempt, 0 for none
	Grace   Duration // how long running jobs may take after a stop
	Sleep   func(ctx Ctx, d Duration) error
}

// Run runs every job and returns one Result per job, in the jobs' order.
func Run(ctx Ctx, jobs []Job, opt Options) []Result {
	results := make([]Result, len(jobs))
	queue := make(chan int)
	var wg sync.WaitGroup
	for w := 0; w < max(opt.Workers, 1); w++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for i := range queue {
				results[i] = runJob(ctx, jobs[i], opt)
			}
		}()
	}
	for i := range jobs {
		queue <- i
	}
	close(queue)
	wg.Wait()
	return results
}

func wait(ctx Ctx, d Duration) error {
	select {
	case <-time.After(d):
		return nil
	case <-ctx.Done():
		return ctx.Err()
	}
}

func runJob(ctx Ctx, job Job, opt Options) Result {
	sleep := opt.Sleep
	if sleep == nil {
		sleep = wait
	}
	r := Result{ID: job.ID}
	if r.Err = ctx.Err(); r.Err != nil {
		return r // stopped before this job began
	}

	// Jobs don't see the stop at once. They're cancelled only after the grace period.
	work, cancel := context.WithCancel(context.WithoutCancel(ctx))
	defer cancel()
	stopWatching := context.AfterFunc(ctx, func() {
		time.AfterFunc(opt.Grace, cancel)
	})
	defer stopWatching()

	delay := opt.Backoff
	for {
		r.Attempts++
		r.Value, r.Err = limited(work, job, opt.Timeout)
		if r.Err == nil || errors.Is(r.Err, ErrPermanent) || r.Attempts > opt.Retries {
			return r
		}
		if ctx.Err() != nil || sleep(ctx, delay) != nil {
			return r // no new attempts once we're stopping
		}
		delay *= 2
	}
}

// limited gives one attempt its own deadline.
func limited(ctx Ctx, job Job, timeout Duration) (string, error) {
	if timeout > 0 {
		var cancel context.CancelFunc
		ctx, cancel = context.WithTimeout(ctx, timeout)
		defer cancel()
	}
	return attempt(ctx, job)
}

// attempt runs a job once and turns a panic into an error.
func attempt(ctx Ctx, job Job) (value string, err error) {
	defer func() {
		if p := recover(); p != nil {
			value, err = "", fmt.Errorf("job %s panicked: %v", job.ID, p)
		}
	}()
	value, err = job.Run(ctx)
	if err != nil {
		value = ""
	}
	return value, err
}

// Press Run to try things here. The checks don't need it.
func main() {
}

// ---------- names the checks use. Leave these as they are. ----------
type Ctx = context.Context
type Duration = time.Duration

const Millisecond = time.Millisecond

// ErrPermanent marks a failure that trying again can't fix.
var ErrPermanent = errors.New("permanent failure")

var (
	ErrDeadline = context.DeadlineExceeded
	ErrCanceled = context.Canceled
)

func Nap(ms int)                  { time.Sleep(time.Duration(ms) * time.Millisecond) }
func Root() (Ctx, func())         { return context.WithCancel(context.Background()) }
func Is(err, target error) bool   { return errors.Is(err, target) }
func Errorf(format string, args ...any) error { return fmt.Errorf(format, args...) }
func Since() func() int {
	start := time.Now()
	return func() int { return int(time.Since(start).Milliseconds()) }
}
== why
There are now two signals with two meanings: `ctx` says "take nothing new", and the work context says "drop what you're doing". One signal for both would cancel half-printed orders on every deploy. Grace has to be shorter than the time your host waits before it kills the process, often 10 to 30 seconds, or the promise means nothing. Jobs that never started are reported, so they can be queued again.
@end
