---
title: Sharing memory safely
goal: Find data races and fix them with a mutex, an atomic or a channel.
min: 30
checkpoint: yes
needs: go/select-context
---
A ticket seller has one seat left. Two goroutines each run this:

```go
if seats > 0 {
	seats = seats - 1
	sell()
}
```

Both can check `seats > 0` before either subtracts. Then the seat is sold twice. Nothing in those lines is wrong when one goroutine runs them.

@walk go Two goroutines, one count++
`count++` looks like one step. The processor does three: read the variable, add one, write it back.
== code
tmp := count  // read
tmp = tmp + 1 // add
count = tmp   // write
== step
| count = 5
Goroutines A and B are both about to run `count++`. Each has its own private `tmp`.
== step 1
| A = read, its tmp is 5
A reads the shared variable.
== step 1
| B = read, its tmp is 5
Before A writes, B gets a turn and reads the same 5.
== step 2 3
| count = 6
| A = wrote 6, done
A adds and writes.
== step 2 3
| ask: B still holds 5 in its tmp. What is count after B finishes? :: 6 | 7 | 5
| count = 6
| B = wrote 6, done
B writes its own 5 + 1 over the top. Two increments ran and the count went up by one. One update is lost.
@end

@rule What a data race is
Two goroutines access the **same variable** at the same time, at least one of them **writes**, and nothing orders the two accesses. All three parts are needed.

- Two goroutines that only read are fine.
- A read and a write are a race, not only two writes.
- "Nothing orders them" means no lock, channel operation, `wg.Wait` or atomic operation guarantees that one happens before the other.
@end

A lost count is the mild case. A map, a slice, a string or an interface value is made of several parts, and a race can leave the parts from different writes mixed together. The program can then crash or damage memory in places that have nothing to do with the line at fault.

## A mutex lets one goroutine in at a time

```go
type Tally struct {
	mu    sync.Mutex
	votes map[string]int
}

func (t *Tally) Add(name string) {
	t.mu.Lock()
	defer t.mu.Unlock()
	t.votes[name]++
}
```

`Lock` takes the mutex. Any other goroutine that calls `Lock` blocks until `Unlock`. The lines in between are the **critical section**. `defer` releases the lock even if the function returns early or panics.

The mutex doesn't know which data it guards. It protects `votes` only because **every** access to `votes`, reads too, happens with `mu` held. One method that skips the lock brings the race back.

@spot go This type has a mutex and still races. Which line breaks the rule?
== code
type Stock struct {
	mu    sync.Mutex
	items map[string]int
}

func (s *Stock) Put(name string, n int) {
	s.mu.Lock()  ~~ the write is guarded
	defer s.mu.Unlock()  ~~ released however the method ends
	s.items[name] += n  ~~ done while holding the lock
}

func (s *Stock) Count(name string) int {
	return s.items[name]  //!!
}
== why
"I only read it" doesn't help. While `Put` is changing the map, `Count` can see it half changed. `Count` needs the lock too. If reads far outnumber writes, a `sync.RWMutex` lets many readers hold `RLock` at once, while `Lock` for writing still excludes everybody.
@end

@spot go Ten goroutines call Hit, and the total comes out too low on a machine with many cores. Which line is to blame?
== code
type Hits struct {
	mu sync.Mutex
	n  int
}

func (h Hits) lock() {}  ~~ unused, and it changes nothing

func (h Hits) Hit(total *int) {  //!!
	h.mu.Lock()  ~~ locking is right, but look at which mutex this is
	defer h.mu.Unlock()  ~~ unlocks the same mutex it locked
	*total++  ~~ fine if every caller shared one lock
}
== why
`h` is a value receiver, so each call works on a **copy** of the struct, mutex included. Every goroutine locks its own private mutex and nobody waits. Use `func (h *Hits)`. Never copy a mutex after first use. `go vet` reports this mistake.
@end

## The browser can't show you a race

Go here runs all goroutines on one thread, and they only swap at certain moments, so racy code usually gives the right answer. It would on your machine too, most of the time. **A test that passes is no proof that there's no race.**

Go ships a **race detector**. On your own computer, run `go test -race ./...` or `go run -race .`. It watches the memory accesses as the program runs and reports two unordered ones with both lines. It only sees what actually runs, and it slows the program several times over, so it's a tool for tests.

@quiz A test suite passes 500 times with `-race` and no report. What do you know?
- The program has no data races | The detector says nothing about code paths the tests never ran.
+ No race happened in what those runs executed | Right. That's worth a lot, so run it on tests that really use goroutines together.
- Nothing, the detector guesses | It doesn't guess: what it reports is a real race. What it can't do is see code that didn't run.
@end

@code go A counter over a slow store
`Store` saves one number somewhere slow. Many goroutines call `Visit`, and no visit may be lost. The sleeps in this store force goroutines to interleave, so a race shows even here.
== starter
package main

type Store struct {
	Load func() int
	Save func(int)
}

type Counter struct {
	store Store
}

func (c *Counter) Visit() {
	c.store.Save(c.store.Load() + 1)
}

func (c *Counter) Visits() int {
	return c.store.Load()
}
== solution
package main

import "sync"

type Store struct {
	Load func() int
	Save func(int)
}

type Counter struct {
	store Store
	mu    sync.Mutex
}

func (c *Counter) Visit() {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.store.Save(c.store.Load() + 1)
}

func (c *Counter) Visits() int {
	c.mu.Lock()
	defer c.mu.Unlock()
	return c.store.Load()
}
== tests
import (
	"sync"
	"time"
)
n := 0
load := func() int {
	v := n
	time.Sleep(time.Millisecond)
	return v
}
c := &Counter{store: Store{load, func(v int) { n = v }}}
var wg sync.WaitGroup
for range 30 {
	wg.Go(c.Visit)
}
wg.Wait()
check("no visit is lost", c.Visits(), 30)
== hint
Reading, adding and saving must happen as one unit, with no other `Visit` in between.
== hint
Add a `mu sync.Mutex` field. `Lock` at the start of `Visit`, and `defer` the `Unlock`. Guard `Visits` the same way.
== wrong
package main

import "sync"

type Store struct {
	Load func() int
	Save func(int)
}

type Counter struct {
	store Store
	mu    sync.Mutex
}

func (c *Counter) Visit() {
	n := c.store.Load()
	c.mu.Lock()
	defer c.mu.Unlock()
	c.store.Save(n + 1)
}

func (c *Counter) Visits() int {
	return c.store.Load()
}
== why
The critical section has to cover the whole read, change and write. Locking only the `Save` still lets two goroutines load the same number.
@end

## atomic, Once and channels

For a single number, `sync/atomic` does the three steps as one indivisible step without a lock: declare `var hits atomic.Int64`, then `hits.Add(1)` and `hits.Load()`.

An atomic protects **one** value. If `count` and `sum` must agree, making each atomic still lets a reader see the new count with the old sum. Guard the pair with one mutex.

`sync.Once` runs a function once, however many goroutines ask, and makes the others wait until it has finished. `sync.OnceValue` does the same for a function that returns something, and remembers the result.

@predict go
package main

import (
	"fmt"
	"sync"
)

func main() {
	rates := sync.OnceValue(func() int {
		fmt.Println("downloading")
		return 83
	})
	fmt.Println("ready")
	fmt.Println(rates())
	fmt.Println(rates())
}
== options
downloading\nready\n83\n83
ready\ndownloading\n83\n83
ready\ndownloading\n83\ndownloading\n83
== output
ready
downloading
83
83
== why
Nothing runs when `OnceValue` wraps the function. The first call runs it, and every later call gets the stored 83.
@end

A channel is the other tool. It suits **handing something over**: a job or a result moves to another goroutine, and the sender stops touching it. A mutex suits **guarding state** that stays put and that many goroutines look at.

@sort Which tool fits best?
== buckets
Mutex
Atomic
Channel
Once
== items
1 A map of user sessions that every request reads or changes | state that stays in one place, with a structure to protect
2 A count of requests served since the start | one number, nothing else has to agree with it
3 Passing finished images from resizers to the uploader | the data moves from one owner to the next
4 Reading the config file the first time anyone needs it | must happen exactly once, and the rest must wait for it
1 A balance and a history list that must always match | two things that change together need one lock around both
3 Telling four workers that there are no more jobs | closing a channel reaches all of them
== why
None of these is the only possible answer in Go, but each is the one with the least machinery.
@end

## Two locks can deadlock

Moving money needs both accounts locked. Suppose one goroutine moves from Asha to Ben while another moves from Ben to Asha.

@walk go Opposite transfers
== code
func Move(from, to *Account, n int) {
	from.mu.Lock()
	to.mu.Lock()
	// move the money, then unlock both
}
== step
| Asha = free
| Ben = free
Goroutine 1 calls `Move(asha, ben, 10)`. Goroutine 2 calls `Move(ben, asha, 5)`.
== step 2
| Asha = held by 1
| Ben = held by 2
Each takes its own `from`.
== step 3
| 1 = blocked: wants Ben
| 2 = blocked: wants Asha
Each waits for the lock the other holds. Neither will let go, because letting go comes after the line it's stuck on.
== step
| ask: Which change prevents this? :: every goroutine locks the account with the smaller ID first | use a RWMutex instead | unlock with defer
If everyone takes locks in one agreed order, the second goroutine blocks on its **first** lock while holding nothing, and the first goroutine can finish.
@end

@code go Compute each key once
`Get` returns `load(key)`, but calls `load` only once per key, even when many goroutines ask at the same moment. Loading one key must not hold up a different key.
== starter
package main

type Cache struct {
	load   func(string) int
	values map[string]int
}

func NewCache(load func(string) int) *Cache {
	return &Cache{load: load, values: map[string]int{}}
}

func (c *Cache) Get(key string) int {
	if v, ok := c.values[key]; ok {
		return v
	}
	v := c.load(key)
	c.values[key] = v
	return v
}
== solution
package main

import "sync"

type Cache struct {
	load    func(string) int
	mu      sync.Mutex
	entries map[string]func() int
}

func NewCache(load func(string) int) *Cache {
	return &Cache{load: load, entries: map[string]func() int{}}
}

func (c *Cache) Get(key string) int {
	c.mu.Lock()
	get, ok := c.entries[key]
	if !ok {
		get = sync.OnceValue(func() int { return c.load(key) })
		c.entries[key] = get
	}
	c.mu.Unlock()
	return get()
}
== tests
import (
	"sync"
	"sync/atomic"
	"time"
)
var calls atomic.Int64
c := NewCache(func(k string) int {
	calls.Add(1)
	time.Sleep(20 * time.Millisecond)
	return len(k)
})
var wg sync.WaitGroup
var bad atomic.Int64
for range 20 {
	wg.Go(func() {
		if c.Get("mango") != 5 {
			bad.Add(1)
		}
	})
}
wg.Wait()
check("everyone gets the value", bad.Load(), int64(0))
check("loaded once", calls.Load(), int64(1))
c.Get("mango")
check("and remembered", calls.Load(), int64(1))
fast := false
for try := 0; try < 3 && !fast; try++ {
	keys := []string{"a", "bb", "ccc", "dddd", "eeeee", "ffffff"}
	start := time.Now()
	for _, k := range keys {
		wg.Go(func() { c.Get(string(rune('A'+try)) + k) })
	}
	wg.Wait()
	fast = time.Since(start) < 90*time.Millisecond
}
check("different keys load side by side", fast, true)
== hint
Holding one mutex while `load` runs gives "once", but makes every other key wait. Release it before loading.
== hint
Under the lock, store something per key that will compute the value on demand. After unlocking, ask it.
== hint
`sync.OnceValue(func() int { return c.load(key) })` is exactly that something. Keep a `map[string]func() int`.
== wrong
package main

import "sync"

type Cache struct {
	load   func(string) int
	mu     sync.Mutex
	values map[string]int
}

func NewCache(load func(string) int) *Cache {
	return &Cache{load: load, values: map[string]int{}}
}

func (c *Cache) Get(key string) int {
	c.mu.Lock()
	defer c.mu.Unlock()
	if v, ok := c.values[key]; ok {
		return v
	}
	v := c.load(key)
	c.values[key] = v
	return v
}
== why
The mutex guards the map for a very short time. The waiting happens in the per-key `OnceValue`, so callers of the same key wait for one load and callers of other keys don't wait at all.
@end

@code go Transfer without deadlock
Move `amount` from one account to another. Refuse, returning `false`, if the balance is too small. It must never deadlock, whatever order the calls come in, including a transfer from an account to itself. Each account carries the `Lock` and `Unlock` functions of its own mutex, and IDs are unique.
== starter
package main

type Account struct {
	ID      int
	Balance int
	Lock    func()
	Unlock  func()
}

func Transfer(from, to *Account, amount int) bool {
	from.Lock()
	defer from.Unlock()
	to.Lock()
	defer to.Unlock()
	if from.Balance < amount {
		return false
	}
	from.Balance -= amount
	to.Balance += amount
	return true
}
== solution
package main

type Account struct {
	ID      int
	Balance int
	Lock    func()
	Unlock  func()
}

func Transfer(from, to *Account, amount int) bool {
	if from == to {
		from.Lock()
		defer from.Unlock()
		return from.Balance >= amount
	}
	first, second := from, to
	if second.ID < first.ID {
		first, second = second, first
	}
	first.Lock()
	defer first.Unlock()
	second.Lock()
	defer second.Unlock()
	if from.Balance < amount {
		return false
	}
	from.Balance -= amount
	to.Balance += amount
	return true
}
== tests
import (
	"sync"
	"time"
)
var wg sync.WaitGroup
account := func(id int) *Account {
	m := &sync.Mutex{}
	lock := func() {
		m.Lock()
		time.Sleep(time.Millisecond)
	}
	return &Account{id, 100, lock, m.Unlock}
}
a, b := account(1), account(2)
for range 5 {
	wg.Go(func() { Transfer(a, b, 10) })
	wg.Go(func() { Transfer(b, a, 3) })
}
wg.Wait()
check("opposite transfers finish", a.Balance+b.Balance, 200)
check("and the money is right", a.Balance, 65)
check("too little money is refused", Transfer(a, b, 1000), false)
check("nothing moved", a.Balance, 65)
check("to itself is fine", Transfer(a, a, 5), true)
check("and changes nothing", a.Balance, 65)
== hint
Decide which account to lock first by looking at something both goroutines agree on, not at who is `from`.
== hint
Lock the one with the smaller `ID` first.
== hint
A Go mutex can't be locked twice by the same goroutine. Handle `from == to` before the two locks.
== wrong
package main

type Account struct {
	ID      int
	Balance int
	Lock    func()
	Unlock  func()
}

func Transfer(from, to *Account, amount int) bool {
	first, second := from, to
	if second.ID < first.ID {
		first, second = second, first
	}
	first.Lock()
	defer first.Unlock()
	second.Lock()
	defer second.Unlock()
	if from.Balance < amount {
		return false
	}
	from.Balance -= amount
	to.Balance += amount
	return true
}
== why
A fixed order means no circle of waiting can form. The self-transfer is the case people forget: a Go mutex isn't **re-entrant**, so a goroutine that locks it twice waits for itself.
@end

@why Why nothing is locked for you
Go could guard every variable and map automatically. Most data is used by one goroutine at a time, and all of it would pay for locks it doesn't need. Automatic locks around single operations also wouldn't fix the ticket seller, whose check and subtraction have to be locked **together**, and only you know which lines belong together. So Go gives you the tools and a detector, and leaves the grouping to you.
@end

@ask
? Should the mutex be a pointer field?
Usually not. A plain `mu sync.Mutex` field works without any setup. Then use the struct through a pointer, so that nobody copies it.
? Is a map safe if every goroutine writes a different key?
No. Writing a key can reorganise the whole map. A slice with a different index per goroutine is fine, a map isn't.
? Does reading an int that another goroutine writes really matter? It's one word.
It's still a race. The compiler is allowed to assume nobody else changes it, and may keep using an old copy.
@end

@card What three things make a data race? :: Two goroutines on the same variable, at least one writing, and nothing ordering the accesses.
@card Why can a passing test not prove code is race free? :: A race shows only with unlucky timing, and the detector only checks code that actually ran.
@card How do you avoid deadlock with two locks? :: Every goroutine takes them in the same agreed order.
