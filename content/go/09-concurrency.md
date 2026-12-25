---
title: Goroutines and channels
goal: Run things at the same time without races or deadlocks.
min: 13
---
`go f()` starts `f` and carries on without waiting. Goroutines are cheap, so programs run thousands of them.

@predict go
package main

import "fmt"

func main() {
	go fmt.Println("hello")
}
== options
hello
(nothing)
== output
(nothing)
== why
When `main` ends, everything ends, and it didn't wait for the goroutine. (On a real machine it occasionally sneaks in. "Usually prints nothing" is a horrible bug to hunt.)
@end

A **WaitGroup** waits for a set of goroutines. A **channel** passes values between them.

@code go Add up in parallel
`slow(x)` stands for a network call. Call it for every item at the same time, and return the results in the same order as the input.
== starter
package main

import "time"

func slow(x int) int {
	time.Sleep(20 * time.Millisecond)
	return x * x
}

func All(xs []int) []int {
	out := make([]int, len(xs))
	for i, x := range xs {
		out[i] = slow(x)
	}
	return out
}
== solution
package main

import (
	"sync"
	"time"
)

func slow(x int) int {
	time.Sleep(20 * time.Millisecond)
	return x * x
}

func All(xs []int) []int {
	out := make([]int, len(xs))
	var wg sync.WaitGroup
	for i, x := range xs {
		wg.Add(1)
		go func() {
			defer wg.Done()
			out[i] = slow(x)
		}()
	}
	wg.Wait()
	return out
}
== tests
import "time"
check("right answers, in order", All([]int{1, 2, 3, 4, 5}), []int{1, 4, 9, 16, 25})
together := false
for try := 0; try < 4 && !together; try++ { // a busy phone gets a few chances
	t := time.Now()
	All([]int{1, 2, 3, 4, 5, 6, 7, 8, 9, 10}) // one by one, this takes at least 200 ms
	together = time.Since(t) < 170*time.Millisecond
}
check("at the same time, not one by one", together, true)
== hint
Call `wg.Add(1)` before starting each goroutine, `defer wg.Done()` inside it, and `wg.Wait()` at the end.
== hint
Each goroutine writes to its own position in `out`, so they never touch the same memory.
== why
Since Go 1.22, each round of the loop has its own `i` and `x`. In older code you'll see `i, x := i, x` to do that by hand.
@end

@predict go
package main

import "fmt"

func main() {
	ch := make(chan int)
	ch <- 1
	fmt.Println(<-ch)
}
== options
1
fatal error: all goroutines are asleep - deadlock!
== output
fatal error: all goroutines are asleep - deadlock!
== why
An unbuffered channel is a handshake: the sender waits until someone receives. Here the only goroutine waits for itself, for ever. `make(chan int, 1)` leaves room for one value, so it would work.
@end

@order go
A producer sends three numbers and closes the channel. The loop ends when the channel is closed and empty.
== lines
package main
import "fmt"
func main() {
	ch := make(chan int)
	go func() {
		for i := 1; i <= 3; i++ {
			ch <- i
		}
		close(ch)
	}()
	for v := range ch {
		fmt.Println(v)
	}
}
== extra
	close(ch)
== output
1
2
3
== why
The **sender** closes, because only it knows when there's nothing more to send. Sending on a closed channel panics.
@end

@quiz A thousand goroutines each run `total++` on a shared variable. What's the final value?
- Always 1000 | `total++` is three steps (read, add, write), and two goroutines can read the same old value.
+ Often less than 1000, and it varies | Right. That's a **data race**. Use `sync.Mutex`, `atomic.AddInt64`, or send the numbers over a channel to one owner.
- It won't compile | The compiler doesn't catch it. `go test -race` usually does.

@end

@ask
? Channel or mutex?
A channel to hand data from one goroutine to another. A mutex to protect something they share. Don't force everything into channels.
? How do I stop a goroutine?
You can't from outside. Pass a `context.Context`, and have the goroutine check `ctx.Done()`.
? Goroutine or thread?
Goroutines start with a few KB of memory, and Go runs many of them on a few threads. A thread costs far more.
@end

@card What does an unbuffered channel do on send? :: Blocks until another goroutine receives.
@card Who closes a channel? :: The sender. Sending on a closed channel panics.
