---
title: Measure before you change
goal: Find where time and memory go, and fix the biggest cost first.
min: 30
needs: go/testing, go/sync
---
Here are two functions that build the same string of 1000 dashes. One makes about a hundred times more memory allocations than the other.

```go
func plus() string {
	s := ""
	for range 1000 {
		s += "-"
	}
	return s
}

func build() string {
	var b strings.Builder
	for range 1000 {
		b.WriteString("-")
	}
	return b.String()
}
```

@walk go Where the allocations come from
An **allocation** is a request for a new piece of memory. Each one costs time now, and more later when the **garbage collector** has to clear it up.
== code
s += "-"            // in plus
b.WriteString("-")  // in build
== step 1
| len(s) = 500
| row memory: 500 bytes, in use
Strings can't be changed. To get 501 bytes, Go needs a new string.
== step 1
| len(s) = 501
| row memory: 500 bytes, garbage | 501 bytes, in use
It copies the 500 old bytes, adds one, and drops the old string. Over 1000 rounds that's about 500,000 bytes copied.
== step 2
| ask: A Builder has a buffer with spare room. What does writing one byte cost? :: copying that one byte | a new buffer every time | copying the whole buffer
| len(b) = 501
| row memory: buffer with room to spare
A `strings.Builder` keeps a byte slice. `append` puts the byte in the spare capacity.
== step 2
| row memory: old buffer, garbage | bigger buffer, in use
When the buffer is full, `append` makes a much bigger one and copies once. That happens only about ten times in 1000 writes.
@end

Work that grows with the **square** of the input is the kind that looks fine in a test with 10 items and stalls in production with 100,000.

@spot go This report gets much slower as the list grows. Which line is the reason?
== code
func report(names []string) string {
	out := ""
	for i, n := range names {
		line := fmt.Sprintf("%d. %s\n", i+1, n)  ~~ allocates, but the same amount for every name
		out += line  //!!
	}
	return out  ~~ returning a string copies nothing
}
== why
Each `+=` copies everything built so far. `Sprintf` costs something too, but that cost grows in step with the list, while the copying grows with its square. Fix the biggest cost first.
@end

## Measure, then profile

A guess about what's slow is often wrong. The tools answer two different questions.

@rule The order of work
1. **Decide what's too slow**, in numbers: this request takes 900 ms and should take 100.
2. **Benchmark** the part, so you can tell whether a change helped.
3. **Profile** it, to see which lines the time or memory goes to.
4. Change the biggest cost. **Measure again.** Keep the change only if the number moved.
@end

```sh
go test -bench . -benchmem -count 10         # how long, and how many allocations
go test -bench . -cpuprofile cpu.out         # record a CPU profile
go tool pprof cpu.out                        # then type: top, or list report
```

A **profile** samples the running program. A CPU profile notes about 100 times a second which functions are on the stack, so `top` shows where the time is spent. `-memprofile` does the same for allocations. Run a benchmark several times, because other programs on the machine make single runs noisy.

A running server can hand out profiles too: importing `net/http/pprof` adds pages under `/debug/pprof/`. Keep them off the public internet. There's a `goroutine` profile listing what every goroutine is doing, and since Go 1.27 a `goroutineleak` profile that reports goroutines blocked on something that can no longer happen.

@quiz A server's memory climbs for days and never comes down. Which do you look at first?
- A CPU profile | It shows where time goes. A slow leak may use almost no CPU.
+ The goroutine and heap profiles | Right. Thousands of goroutines stuck on the same line, or one kind of object piling up, point straight at the cause.
- A benchmark of the busiest handler | A benchmark measures speed over a short run, not what is being kept.
@end

## The stack and the heap

A value used only inside one function can live on that function's **stack**, which is freed when the function returns, at no cost to the garbage collector. A value that might be used afterwards **escapes** to the **heap**. The compiler decides. `go build -gcflags=-m` prints its decisions.

Returning a pointer to a local variable is safe in Go, and it usually means that variable is on the heap. Don't twist code to avoid this until a profile says those allocations matter.

## Cheap habits worth having

- If you know the size, say so: `make([]T, 0, n)` or `make(map[K]V, n)`. It saves the repeated growing.
- Build long strings with `strings.Builder` or `strings.Join`.
- Look before adding `sync.Pool`, which reuses temporary objects. It makes code harder to get right, so use it when a profile shows the allocations and a benchmark shows the gain.

@predict go
package main

import (
	"fmt"
	"runtime"
)

var keep []int

func mallocs(f func()) uint64 {
	var a, b runtime.MemStats
	runtime.ReadMemStats(&a)
	f()
	runtime.ReadMemStats(&b)
	return b.Mallocs - a.Mallocs
}

func main() {
	grow := mallocs(func() {
		var s []int
		for i := range 10000 {
			s = append(s, i)
		}
		keep = s
	})
	sized := mallocs(func() {
		s := make([]int, 0, 10000)
		for i := range 10000 {
			s = append(s, i)
		}
		keep = s
	})
	fmt.Println(grow > 5*sized)
	fmt.Println(grow > 1000)
}
== options
true\nfalse
true\ntrue
false\nfalse
== output
true
false
== why
The sized version allocates once. The growing one allocates again each time the slice is full, and because the capacity grows by a proportion, that's a few dozen times at most, nowhere near once per element.
`runtime.ReadMemStats` works in this browser, and `Mallocs` counts allocations so far, so you can check claims like this yourself.
@end

@code go Join without the square
`JoinIDs` makes `"#1,#2,#3"` from `[1 2 3]`. It gives the right answer and allocates far too much. Keep the output and get 2000 IDs done in under 100 allocations.
== starter
package main

import "strconv"

func JoinIDs(ids []int) string {
	out := ""
	for i, id := range ids {
		if i > 0 {
			out += ","
		}
		out += "#" + strconv.Itoa(id)
	}
	return out
}
== solution
package main

import (
	"strconv"
	"strings"
)

func JoinIDs(ids []int) string {
	var b strings.Builder
	var scratch [20]byte
	for i, id := range ids {
		if i > 0 {
			b.WriteByte(',')
		}
		b.WriteByte('#')
		b.Write(strconv.AppendInt(scratch[:0], int64(id), 10))
	}
	return b.String()
}
== tests
import "runtime"
check("three", JoinIDs([]int{1, 2, 3}), "#1,#2,#3")
check("none", JoinIDs(nil), "")
check("big and negative", JoinIDs([]int{-5, 1234567}), "#-5,#1234567")
ids := make([]int, 2000)
for i := range ids {
	ids[i] = 100000 + i
}
var a, b runtime.MemStats
runtime.ReadMemStats(&a)
s := JoinIDs(ids)
runtime.ReadMemStats(&b)
check("length is right", len(s), 2000*7+1999)
check("under 100 allocations", b.Mallocs-a.Mallocs < 100, true)
== hint
A `strings.Builder` removes the copying. Then look at what else allocates on every round.
== hint
`strconv.Itoa` makes a new string each time. `strconv.AppendInt(buf, n, 10)` writes the digits into a byte slice you already have.
== hint
Declare `var scratch [20]byte` outside the loop and pass `scratch[:0]`.
== wrong
package main

import (
	"strconv"
	"strings"
)

func JoinIDs(ids []int) string {
	var b strings.Builder
	for i, id := range ids {
		if i > 0 {
			b.WriteString(",")
		}
		b.WriteString("#" + strconv.Itoa(id))
	}
	return b.String()
}
== why
The Builder fixes the quadratic copying, which is the large win. The last step removes one or two small allocations per ID, which is worth doing only when a profile says this function is hot.
@end

@code go Allocate once
`Evens` returns the even numbers. Make it allocate at most once, however long the input is.
== starter
package main

func Evens(xs []int) []int {
	var out []int
	for _, x := range xs {
		if x%2 == 0 {
			out = append(out, x)
		}
	}
	return out
}
== solution
package main

func Evens(xs []int) []int {
	out := make([]int, 0, len(xs))
	for _, x := range xs {
		if x%2 == 0 {
			out = append(out, x)
		}
	}
	return out
}
== tests
import "runtime"
check("keeps the even ones", Evens([]int{1, 2, 3, 4, 6}), []int{2, 4, 6})
xs := make([]int, 100000)
for i := range xs {
	xs[i] = i
}
var a, b runtime.MemStats
runtime.ReadMemStats(&a)
out := Evens(xs)
runtime.ReadMemStats(&b)
check("finds them all", len(out), 50000)
check("hardly any allocations", b.Mallocs-a.Mallocs <= 3, true)
== hint
What's the largest the result could be?
== hint
`make([]int, 0, len(xs))` gives length 0 and room for all of them.
== wrong
package main

func Evens(xs []int) []int {
	out := make([]int, 0, 100)
	for _, x := range xs {
		if x%2 == 0 {
			out = append(out, x)
		}
	}
	return out
}
== why
You traded some spare memory for never growing. If only a few values in millions matched, that trade would be a bad one, which is why it's a decision and not a rule.
@end

@code go Cut a log parser down
Each line looks like `level=ERROR svc=pay ms=120`. Add up `ms` per service for `ERROR` lines only. The log is one large string, and your function must handle 3000 lines with fewer than 40 allocations.
== starter
package main

import (
	"strconv"
	"strings"
)

func ErrorTime(log string) map[string]int {
	total := map[string]int{}
	for _, line := range strings.Split(log, "\n") {
		fields := map[string]string{}
		for _, f := range strings.Fields(line) {
			k, v, _ := strings.Cut(f, "=")
			fields[k] = v
		}
		if fields["level"] == "ERROR" {
			n, _ := strconv.Atoi(fields["ms"])
			total[fields["svc"]] += n
		}
	}
	return total
}
== solution
package main

import (
	"strconv"
	"strings"
)

func ErrorTime(log string) map[string]int {
	total := map[string]int{}
	for line := range strings.SplitSeq(log, "\n") {
		rest, ok := strings.CutPrefix(line, "level=ERROR ")
		if !ok {
			continue
		}
		svc, ms, _ := strings.Cut(rest, " ")
		svc = strings.TrimPrefix(svc, "svc=")
		n, _ := strconv.Atoi(strings.TrimPrefix(ms, "ms="))
		total[svc] += n
	}
	return total
}
== tests
import (
	"runtime"
	"strings"
)
small := "level=ERROR svc=pay ms=120\nlevel=INFO svc=pay ms=5\nlevel=ERROR svc=mail ms=30\nlevel=ERROR svc=pay ms=1"
got := ErrorTime(small)
check("adds per service", got["pay"] == 121 && got["mail"] == 30 && len(got) == 2, true)
check("empty log", len(ErrorTime("")), 0)
big := strings.Repeat(small+"\n", 750)
var a, b runtime.MemStats
runtime.ReadMemStats(&a)
got = ErrorTime(big)
runtime.ReadMemStats(&b)
check("right on 3000 lines", got["pay"], 121*750)
check("under 40 allocations", b.Mallocs-a.Mallocs < 40, true)
== hint
Look at what allocates: the slice of lines from `Split`, and then, for every line, the slice from `Fields` and the map of fields.
== hint
A piece cut from a string shares its bytes, so `strings.Cut` and `strings.CutPrefix` allocate nothing.
== hint
`for line := range strings.SplitSeq(log, "\n")` hands you one line at a time without building a slice.
== wrong
package main

import (
	"strconv"
	"strings"
)

func ErrorTime(log string) map[string]int {
	total := map[string]int{}
	for _, line := range strings.Split(log, "\n") {
		f := strings.Fields(line)
		if len(f) == 3 && f[0] == "level=ERROR" {
			n, _ := strconv.Atoi(f[2][3:])
			total[f[1][4:]] += n
		}
	}
	return total
}
== why
The fields are always in the same order, so there's no need to collect them into anything. The service names in the map still point into the original log, which keeps all of it in memory while the map lives. `strings.Clone` would cut that tie if it mattered.
@end

@quiz A loop does 100 tiny additions. Someone starts a goroutine for each and collects the results over a channel. What happens?
- It gets about 100 times faster | There aren't 100 cores, and the work per goroutine is tiny.
+ It most likely gets slower | Right. Starting goroutines and passing values costs far more than one addition. Concurrency pays when each piece waits or computes for a while.
- Nothing changes | The extra work is real and a benchmark would show it.
@end

@why Why the tools come with Go
People are poor at guessing where a program spends its time, even a program they wrote. Go ships a benchmark runner and a sampling profiler with the language so that measuring costs less than guessing. The price of sampling is that rare or very short events can be missed, so a profile is a picture of the typical run.
@end

@deep Settings for the collector and the scheduler
`GOGC` sets how much the heap may grow before the next collection. The default, 100, allows roughly as much new memory as was still in use after the last one. A larger value means fewer collections and more memory. `GOMEMLIMIT` sets a soft ceiling on the Go runtime's total memory, useful in a container with a hard limit.

`GOMAXPROCS` is how many threads run Go code at once. Since Go 1.25, on Linux it takes a container's CPU limit into account, so a program limited to 2 cores on a 64-core machine no longer assumes 64.
@end

@ask
? Should I write fast code from the start?
Choose sensible data structures and avoid work that grows with the square of the input. Leave fine tuning until you've measured.
? My benchmark says 0.3 nanoseconds. Is that real?
Probably not. The compiler may have removed work whose result was unused. A `for b.Loop()` loop guards against that.
? Is the garbage collector my problem?
Only if a profile shows a lot of time in it. Then the usual cure is to allocate less.
@end

@card What do you do before optimising? :: Measure: benchmark the part, profile it, and change the biggest cost.
@card Why is <code>+=</code> on a string slow in a long loop? :: Every round copies the whole string so far, so the work grows with the square of the length.
@card What makes a value go on the heap? :: The compiler can't show that its use ends when the function returns, so it escapes.
