---
title: Goroutines and channels
goal: Start concurrent work, pass results back and wait for it to finish.
min: 30
needs: go/control-flow
---
@predict go What does this program print?
package main

import "fmt"

func main() {
	go fmt.Println("kettle on")
}
== options
kettle on
(nothing)
a compile error
== output
(nothing)
== why
`go` in front of a call starts it and moves on **without waiting**. `main` had nothing left to do, so it returned, and when `main` returns the whole program ends. The other call never got a turn. On a computer with several cores it might now and then win the race and print, which is worse, because a bug that shows one time in a thousand is hard to find.
@end

A **goroutine** is a function call that runs on its own, alongside the code that started it. `go f()` creates one. `main` itself runs in a goroutine too.

That leaves you two jobs: wait for the work, and get the answers back.

## Waiting with a WaitGroup

A `sync.WaitGroup` is a counter with a `Wait` method that blocks until the counter is back to zero. **Blocked** means the goroutine stands still at that line until something lets it go.

```go
var wg sync.WaitGroup
for _, name := range names {
	wg.Add(1)               // count it first
	go func() {
		defer wg.Done()     // uncount it, however the function ends
		send(name)
	}()
}
wg.Wait()                   // stand here until the count is 0
```

`Add` comes **before** `go`, in the goroutine that will wait. If the new goroutine did the `Add` itself, `Wait` could run first, see zero and carry on. Since Go 1.25 there's a shorter way that does both ends for you: `wg.Go(func() { send(name) })`.

@rule What go and WaitGroup promise
1. `go f(x)` works out `f` and `x` now, in the current goroutine, then starts the call and carries on at once.
2. Goroutines run in **no promised order**, whatever order you started them in.
3. When `main` returns, every other goroutine stops where it is.
4. `wg.Wait()` returns when the counter is zero. `wg.Done()` takes one off, and a counter below zero panics.
@end

@quiz A loop starts three goroutines, which print 1, 2 and 3, then waits for them. What can appear on screen?
- Always 1 2 3, the order they were started | Starting order says nothing about running order. It may look true in a hundred test runs and then fail.
- Always 3 2 1, the newest runs first | You might see one favourite order on one machine. Nothing promises it.
+ The three numbers in any order | Right. If order matters, you have to arrange it, for example by giving each goroutine its own slot in a slice.
- Some of the numbers may be missing | With `wg.Wait()` all three finish before the program goes on.
@end

Each goroutine can't `return` a value to the caller, because the caller has already moved on. When you know how many answers there will be, make a slice first and let goroutine number `i` write only `out[i]`. No two goroutines touch the same element, and the results come out in input order.

@code go Ask every shop at once
`price(shop)` stands for a slow network call. Call it for all shops at the same time and return the prices in the same order as `shops`.
== starter
package main

import "time"

func price(shop string) int {
	time.Sleep(20 * time.Millisecond)
	return 10 * len(shop)
}

func Prices(shops []string) []int {
	out := make([]int, len(shops))
	for i, s := range shops {
		out[i] = price(s)
	}
	return out
}
== solution
package main

import (
	"sync"
	"time"
)

func price(shop string) int {
	time.Sleep(20 * time.Millisecond)
	return 10 * len(shop)
}

func Prices(shops []string) []int {
	out := make([]int, len(shops))
	var wg sync.WaitGroup
	for i, s := range shops {
		wg.Go(func() {
			out[i] = price(s)
		})
	}
	wg.Wait()
	return out
}
== tests
import "time"
check("right prices, in order", Prices([]string{"a", "bbb", "cc"}), []int{10, 30, 20})
shops := []string{"a", "b", "c", "d", "e", "f", "g", "h", "i", "j"}
fast := false
for try := 0; try < 4 && !fast; try++ {
	start := time.Now()
	Prices(shops)
	fast = time.Since(start) < 170*time.Millisecond
}
check("at the same time, not one after another", fast, true)
check("no shops", Prices([]string{}), []int{})
== hint
One goroutine per shop. A `sync.WaitGroup` tells you when they've all finished.
== hint
`wg.Go(func() { ... })` starts one, and `wg.Wait()` goes after the loop. Each goroutine writes to `out[i]`.
== wrong
package main

import "time"

func price(shop string) int {
	time.Sleep(20 * time.Millisecond)
	return 10 * len(shop)
}

func Prices(shops []string) []int {
	out := make([]int, len(shops))
	for i, s := range shops {
		go func() {
			out[i] = price(s)
		}()
	}
	return out
}
== why
Ten calls of 20 ms take about 20 ms together instead of 200. Each round of a `for` loop has its own `i` and `s` since Go 1.22, so every goroutine sees its own shop. Without `wg.Wait()` the function returns a slice of zeros.
@end

## Channels carry values between goroutines

A **channel** is a pipe for values of one type. `ch := make(chan int)` makes one, `ch <- 5` sends into it, and `v := <-ch` receives from it. The arrow always points the way the value travels.

A channel made like this is **unbuffered**: it has no room to hold anything. A send can't finish until another goroutine is receiving, and a receive can't finish until someone sends. Whoever arrives first waits.

@walk go A handover on an unbuffered channel
Watch both goroutines. Here the receiver arrives first.
== code
ch := make(chan string)
go func() {
	ch <- "parcel"
	fmt.Println("sender: done")
}()
got := <-ch
fmt.Println("main: got", got)
== step 1
| main = running
| row ch:
The channel exists and holds nothing. An unbuffered channel never holds anything.
== step 2
| main = running
| sender = ready, not run yet
`go` creates the second goroutine. `main` doesn't wait and goes to its next line.
== step 6
| main = blocked: receiving from ch
| sender = running
Nobody is sending yet, so `main` stops here. That frees the processor for the sender.
== step 3
| ask: The sender now sends while main is waiting. What happens? :: the value goes straight to main and both can carry on | the value waits in the channel and main reads it later | the sender blocks until main calls close
| main = ready, got = "parcel"
| sender = running
A receiver is already waiting, so the send completes at once. The value passes directly from one goroutine to the other.
== step 4 7
| main = prints "main: got parcel"
| sender = prints "sender: done"
Both are free now. Which line appears first is not promised. What is promised: the send and the receive met.
@end

If the sender had arrived first, the picture would be the mirror image: the sender blocked, the receiver releasing it.

@predict go
package main

import "fmt"

func main() {
	orders := make(chan string)
	orders <- "soup"
	fmt.Println(<-orders)
}
== options
soup
(nothing)
fatal error: all goroutines are asleep - deadlock!
== output
fatal error: all goroutines are asleep - deadlock!
== why
The send waits for a receiver. The receive is on the next line, which only `main` could run, and `main` is stuck on the send. A **deadlock** is goroutines waiting for things that can never happen. Go notices when every goroutine is blocked and stops the program. It can't notice when only some are stuck while others keep running.
@end

A **buffered** channel has slots: `make(chan string, 2)` holds up to two values. A send drops its value into a free slot and carries on. It blocks only when all slots are full, and a receive blocks only when they're all empty.

@quiz A program deadlocks on an unbuffered channel. Someone changes it to `make(chan int, 10)` and it runs. What have they done?
- Fixed it for good, a buffer removes waiting | The eleventh send with no receiver blocks exactly as before.
+ Possibly only moved the problem to the day there are more than 10 values | Right. A buffer is for a number you can justify, such as "one result per goroutine". Otherwise ask who is supposed to receive.
- Made the channel unlimited | No Go channel is unlimited. The size is fixed when you make it.
@end

## Closing says "no more values"

`close(ch)` marks a channel as finished. Receivers still get everything already in it. After that, every receive returns **at once** with the zero value, and the two-value form `v, ok := <-ch` sets `ok` to `false`.

@walk go Emptying a closed channel
== code
ch := make(chan int, 3)
ch <- 8
close(ch)
a, ok1 := <-ch
b, ok2 := <-ch
== step 1
| row ch:
Three free slots.
== step 2
| row ch: 8
There's room, so the send doesn't wait for anyone.
== step 3
| row ch: 8
| closed = true
Closing doesn't throw values away. It only forbids new ones.
== step 4
| row ch:
| a = 8
| ok1 = true
A real value, so `ok1` is true, although the channel is already closed.
== step 5
| ask: What do b and ok2 get? :: 0 and false | 8 and true | nothing, it blocks
| b = 0
| ok2 = false
Closed and empty. The receive gives the zero value of `int` and `false`, and it would do so however many times you asked.
@end

@predict go
package main

import "fmt"

func main() {
	scores := make(chan int, 4)
	scores <- 7
	scores <- 0
	close(scores)
	for range 3 {
		v, ok := <-scores
		fmt.Println(v, ok)
	}
}
== options
7 true\n0 true\n0 false
7 true\n0 false\n0 false
7 true\n0 true\nfatal error: all goroutines are asleep - deadlock!
== output
7 true
0 true
0 false
== why
The second 0 was sent by the program, so `ok` is true. The third is the channel saying it's finished. The value alone can't tell these apart, and that's what `ok` is for.
@end

`for v := range ch` receives again and again, and ends when the channel is closed and empty. If nobody ever closes it, the loop waits for ever.

@rule Sending, receiving and closing
| Channel is | send | receive | close |
|---|---|---|---|
| open, unbuffered | waits for a receiver | waits for a sender | allowed |
| open, buffered | waits only if full | waits only if empty | allowed |
| closed | **panic** | rest of the values, then zero and `false` | **panic** |
| `nil` | waits for ever | waits for ever | **panic** |

So the **sender** closes, because only the sender knows that nothing more is coming. With several senders, none of them closes. Something that waits for all of them does it.
@end

A function can say which end it uses. `chan<- int` is send-only and `<-chan int` is receive-only. The compiler then refuses a receive on the first, and refuses to close the second.

@order go A goroutine sends three numbers, and main prints them until there are no more
== lines
package main
import "fmt"
func produce(out chan<- int) {
	for i := range 3 {
		out <- i * 10
	}
	close(out)
}
func main() {
	ch := make(chan int)
	go produce(ch)
	for v := range ch {
		fmt.Println(v)
	}
}
== extra
	close(ch)
	produce(ch)
== output
0
10
20
== why
`produce` needs its own goroutine. Called directly, its first send would wait for a receiver that only appears after it returns. It closes the channel after its last send, which ends the `range` in `main`.
@end

@spot go This program panics with "send on closed channel". Which line is the mistake?
== code
func show(scores chan int) {
	for range 3 {  ~~ taking only three values is allowed
		fmt.Println(<-scores)  ~~ a normal receive
	}
	close(scores)  //!!
}

func main() {
	scores := make(chan int)
	go show(scores)
	for i := range 5 {
		scores <- i  ~~ this is where the panic happens, but sending is main's job
	}
}
== why
The receiver closed a channel that the sender was still using. The receiver can't know whether more is coming. If it wants to stop early it has to tell the sender some other way, which is the subject of the next lesson.
@end

## Pipelines, fan-out and fan-in

A **pipeline** is a row of stages joined by channels. Each stage receives from the one before, does its step, sends on, and closes its output when its input runs out. **Fan-out** means several goroutines receive from the same channel, so they share the work: each value goes to exactly one of them. **Fan-in** means several goroutines send into one channel.

Fan-in is where closing takes thought. No single sender may close the output. You add one extra goroutine that waits for all the senders and then closes:

```go
go func() {
	wg.Wait()
	close(results)
}()
```

It has to be a goroutine of its own. If `main` called `wg.Wait()` before receiving, the senders would be stuck sending to a `main` that's stuck waiting for them.

@code go Merge two channels
Return one channel that delivers every value from `a` and from `b`, as they arrive, and is closed after both are finished.
== starter
package main

func Merge(a, b <-chan int) <-chan int {
	out := make(chan int)
	return out
}
== solution
package main

import "sync"

func Merge(a, b <-chan int) <-chan int {
	out := make(chan int)
	var wg sync.WaitGroup
	for _, in := range []<-chan int{a, b} {
		wg.Go(func() {
			for v := range in {
				out <- v
			}
		})
	}
	go func() {
		wg.Wait()
		close(out)
	}()
	return out
}
== tests
a, b := make(chan int), make(chan int)
go func() {
	b <- 1
	b <- 2
	close(b)
}()
out := Merge(a, b)
first, second := <-out, <-out
check("b is not held up by a silent a", first+second, 3)
go func() {
	a <- 5
	close(a)
}()
check("then a arrives", <-out, 5)
_, ok := <-out
check("closed when both are done", ok, false)
== hint
One goroutine per input, each doing `for v := range in { out <- v }`. Return `out` without waiting.
== hint
A third goroutine calls `wg.Wait()` and then `close(out)`.
== wrong
package main

func Merge(a, b <-chan int) <-chan int {
	out := make(chan int)
	go func() {
		for v := range a {
			out <- v
		}
		for v := range b {
			out <- v
		}
		close(out)
	}()
	return out
}
== why
Reading `a` to the end before touching `b` leaves `b`'s sender waiting as long as `a` stays quiet. One goroutine per input lets each wait on its own channel.
@end

@code go A three-stage pipeline
You get file names and a slow `size` function. Stage 1 sends the names into a channel. Stage 2 is `workers` goroutines that call `size`. Stage 3, the function itself, adds up the total and remembers the biggest file. Return both. Sizes are positive and all different.
== starter
package main

func Report(names []string, workers int, size func(string) int) (total int, biggest string) {
	for _, n := range names {
		s := size(n)
		total += s
	}
	return total, biggest
}
== solution
package main

import "sync"

type file struct {
	name string
	size int
}

func Report(names []string, workers int, size func(string) int) (total int, biggest string) {
	in := make(chan string)
	go func() {
		defer close(in)
		for _, n := range names {
			in <- n
		}
	}()

	out := make(chan file)
	var wg sync.WaitGroup
	for range workers {
		wg.Go(func() {
			for n := range in {
				out <- file{n, size(n)}
			}
		})
	}
	go func() {
		wg.Wait()
		close(out)
	}()

	most := 0
	for f := range out {
		total += f.size
		if f.size > most {
			most, biggest = f.size, f.name
		}
	}
	return total, biggest
}
== tests
import (
	"runtime"
	"sync/atomic"
	"time"
)
var now, peak atomic.Int64
size := func(n string) int {
	k := now.Add(1)
	if k > peak.Load() {
		peak.Store(k)
	}
	time.Sleep(5 * time.Millisecond)
	now.Add(-1)
	return len(n)
}
before := runtime.NumGoroutine()
total, big := Report([]string{"aa", "a", "aaaaa", "aaa", "aaaa", "aaaaaa", "aaaaaaa"}, 3, size)
check("total", total, 28)
check("biggest", big, "aaaaaaa")
check("works on several files at once", peak.Load() > 1, true)
check("never more than the number of workers", peak.Load() <= 3, true)
time.Sleep(20 * time.Millisecond)
check("no goroutine left behind", runtime.NumGoroutine() <= before, true)
total, big = Report(nil, 3, size)
check("no files", total == 0 && big == "", true)
== hint
A worker has to send back both the name and the size. A small struct type does that.
== hint
Stage 1 is a goroutine that sends every name and then closes `in`. Workers loop with `for n := range in`.
== hint
A separate goroutine does `wg.Wait()` then `close(out)`, so that your `for f := range out` can end. Only that final loop touches `total`.
== wrong
package main

func Report(names []string, workers int, size func(string) int) (total int, biggest string) {
	most := 0
	for _, n := range names {
		s := size(n)
		total += s
		if s > most {
			most, biggest = s, n
		}
	}
	return total, biggest
}
== why
`total` and `biggest` are changed by one goroutine only, the one running `Report`, so they need no protection. Each stage closes what it sends on, and the end of one loop becomes the end of the next.
@end

@why Why goroutines and channels
A thread from the operating system is costly, so programs that use one per task run out at some thousands. A goroutine starts with a stack of a few kilobytes that grows when needed, and Go's runtime takes turns running many goroutines on a few threads. You can afford one per request.

For passing data, Go borrows from a design called CSP, where independent processes talk by sending messages. The Go team's advice is to share memory by communicating: when a value moves through a channel, one goroutine hands it over and stops using it. Go still lets goroutines share variables, so this is a habit you keep, not a wall the compiler builds. The price of channels is that you can now deadlock or leave a goroutine stuck.
@end

@deep What exactly is running at once
`GOMAXPROCS` is how many threads may run Go code at the same moment. By default it follows the number of processor cores. This browser version has one, so goroutines take turns: they overlap in time without ever running in the same instant. That's **concurrency**, a way of organising the program. Running at the same instant is **parallelism**, which needs more than one core. Code that is correct for the first is correct for the second only if it never depends on luck about who runs when.
@end

@ask
? How many goroutines is too many?
Memory is rarely the first limit. What they call usually is: a database or a web API will object to ten thousand requests at once. The last lesson of this course builds a pool that holds the number down.
? Do I have to close every channel?
No. A channel nobody refers to is collected as garbage, closed or not. Close one when a receiver needs to learn that the values have ended.
? Can a goroutine panic without taking the program down?
Only if it recovers itself. A `recover` in `main` doesn't catch a panic in another goroutine.
@end

@card What does a send on an unbuffered channel wait for? :: Another goroutine that receives it.
@card Who should close a channel, and why? :: The sender, because only it knows nothing more is coming. Sending on a closed channel panics.
@card What does a receive from a closed, empty channel give? :: The zero value at once, with <code>ok</code> false.
@card What happens to other goroutines when <code>main</code> returns? :: They stop where they are. Use a WaitGroup or a channel to wait for them.
