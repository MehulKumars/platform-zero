---
title: Tests, benchmarks and packages
goal: Write table-driven tests and split a program into packages.
min: 30
needs: go/errors, go/generics
---
A Go test is an ordinary function in a file whose name ends in `_test.go`. Its name starts with `Test`, and it receives a `*testing.T`, which it uses to report failure. There's no special language for checks: you write an `if`.

```go
// price_test.go, next to price.go
package shop

import "testing"

func TestTotal(t *testing.T) {
	got := Total(3, 40)
	if got != 120 {
		t.Errorf("Total(3, 40) = %d, want 120", got)
	}
}
```

`go test ./...` finds and runs every test in this folder and the folders below it. The `testing` package isn't available in this browser, so run files like this one on your own computer. In the exercises here you'll write the same logic as normal functions.

@rule Reporting a failure
| Call | Effect |
|---|---|
| `t.Errorf(...)` | marks the test failed and **carries on** |
| `t.Fatalf(...)` | marks it failed and **stops this test now** |

Use `Fatalf` when going on makes no sense, such as an unexpected error that leaves you with no result. `Fatalf` must be called from the goroutine that runs the test. From another goroutine it would stop only that one, so there you call `Errorf` and return.
@end

## One table, many cases

Most functions need several inputs tried. Go programmers put them in a slice of structs and loop over it, which is called a **table-driven test**. `t.Run` makes each row a named subtest, so a failure says which row it was and the other rows still run.

```go
func TestAbs(t *testing.T) {
	cases := []struct {
		name     string
		in, want int
	}{
		{"positive", 3, 3},
		{"negative", -3, 3},
		{"zero", 0, 0},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			if got := Abs(c.in); got != c.want {
				t.Errorf("Abs(%d) = %d, want %d", c.in, got, c.want)
			}
		})
	}
}
```

Adding a case is one line, so you add the awkward ones too.

@walk go The row nobody writes
`Abs` returns `-n` when `n` is negative. Add a fourth row for the smallest `int` there is.
== code
func Abs(n int) int {
	if n < 0 {
		return -n
	}
	return n
}
== step
| row cases: 3 | -3 | 0 | math.MinInt
`math.MinInt` is -9223372036854775808. The largest `int` is 9223372036854775807, one less in size.
== step 2
| n = -9223372036854775808
It's negative, so the function takes the first branch.
== step 3
| ask: What comes back from -n? :: the same negative number | 9223372036854775807 | a panic
| n = -9223372036854775808
| returns = -9223372036854775808
The positive version doesn't fit in an `int`. Integer overflow wraps around silently, so negating gives the same number back.
== step 3
| failed = smallest int
Now you have a decision to make: return an error, use an unsigned type, or document the limit. The test made you notice.
@end

@quiz `Initials("Ada Lovelace")` should return `"AL"`. The table has that row and `"Grace Hopper"`. Which row is most likely to find a bug?
- `"Alan Turing"` | It's the same shape as the two you have, so it passes when they pass.
+ `""` | Right. Empty input is where code that takes the first letter of each part tends to panic. Then try double spaces and a letter like `É`, which takes two bytes.
- A second copy of `"Ada Lovelace"` | A pure function gives the same answer twice.
@end

@code go Build a table runner
`Run` calls `f` on every case and returns the names of the cases that failed, in order. A case that panics also counts as failed, and the rest must still run.
== starter
package main

type Case struct {
	Name     string
	In, Want int
}

func Run(cases []Case, f func(int) int) []string {
	var failed []string
	return failed
}
== solution
package main

type Case struct {
	Name     string
	In, Want int
}

func passes(c Case, f func(int) int) (ok bool) {
	defer func() {
		if recover() != nil {
			ok = false
		}
	}()
	return f(c.In) == c.Want
}

func Run(cases []Case, f func(int) int) []string {
	var failed []string
	for _, c := range cases {
		if !passes(c, f) {
			failed = append(failed, c.Name)
		}
	}
	return failed
}
== tests
double := func(n int) int { return n * 2 }
check("all pass", len(Run([]Case{{"two", 2, 4}, {"zero", 0, 0}}, double)), 0)
check("names the failures in order", Run([]Case{{"a", 1, 3}, {"b", 2, 4}, {"c", 3, 7}}, double), []string{"a", "c"})
divide := func(n int) int { return 100 / n }
check("a panic is one failure, not the end", Run([]Case{{"ten", 10, 10}, {"zero", 0, 0}, {"five", 5, 1}}, divide), []string{"zero", "five"})
== hint
Loop, compare `f(c.In)` with `c.Want`, and `append` the name when they differ.
== hint
`recover` only works in a deferred function. Put the call to `f` in a small helper that defers one and uses a named result.
== wrong
package main

type Case struct {
	Name     string
	In, Want int
}

func Run(cases []Case, f func(int) int) (failed []string) {
	defer func() {
		recover()
	}()
	for _, c := range cases {
		if f(c.In) != c.Want {
			failed = append(failed, c.Name)
		}
	}
	return failed
}
== why
`t.Run` does this for you: one row's failure doesn't hide the others. A `recover` around the whole loop would end the loop at the first panic.
@end

@why Why there's no assert
Many test libraries offer `assertEqual` and friends. Go's standard library leaves them out on purpose: its authors saw people lean on assertions, stop at the first failure and print messages that said little. A plain `if` and `Errorf` makes you write what was called, what came back and what you wanted. It's more typing per check, and the table loop keeps that to one place.
@end

## Testing things that reach outside

A function that reads the clock or calls a database is hard to test, because you can't choose what comes back. Ask for a small interface instead, and pass a **fake** in the test.

@code go Make time testable
`Expired` uses `time.Now()`, so a test can't check the exact boundary. `Token` has a `Clock` it could ask instead, and `fixed` is a fake one. A token is expired when its age is `TTL` or more.
== starter
package main

import "time"

type Clock interface {
	Now() time.Time
}

type Token struct {
	Issued time.Time
	TTL    time.Duration
	Clock  Clock
}

func (t Token) Expired() bool {
	return time.Since(t.Issued) > t.TTL
}

// fixed is a fake clock for the tests.
type fixed struct{ at time.Time }

func (f *fixed) Now() time.Time { return f.at }
== solution
package main

import "time"

type Clock interface {
	Now() time.Time
}

type Token struct {
	Issued time.Time
	TTL    time.Duration
	Clock  Clock
}

func (t Token) Expired() bool {
	return t.Clock.Now().Sub(t.Issued) >= t.TTL
}

// fixed is a fake clock for the tests.
type fixed struct{ at time.Time }

func (f *fixed) Now() time.Time { return f.at }
== tests
import "time"
start := time.Date(2030, 1, 1, 12, 0, 0, 0, time.UTC)
clock := &fixed{}
tok := Token{Issued: start, TTL: time.Hour, Clock: clock}
clock.at = start.Add(59 * time.Minute)
check("fresh after 59 minutes", tok.Expired(), false)
clock.at = start.Add(time.Hour - time.Nanosecond)
check("fresh one nanosecond early", tok.Expired(), false)
clock.at = start.Add(time.Hour)
check("expired exactly at the limit", tok.Expired(), true)
== hint
Ask `t.Clock.Now()` for the time, and subtract with `.Sub(t.Issued)`.
== hint
"`TTL` or more" means `>=`.
== wrong
package main

import "time"

type Clock interface {
	Now() time.Time
}

type Token struct {
	Issued time.Time
	TTL    time.Duration
	Clock  Clock
}

func (t Token) Expired() bool {
	return t.Clock.Now().Sub(t.Issued) > t.TTL
}

type fixed struct{ at time.Time }

func (f *fixed) Now() time.Time { return f.at }
== why
The real program passes a type whose `Now` returns `time.Now()`. The test passes one that returns whatever it likes, so it can stand exactly on the boundary without sleeping.
@end

Sleeping in a test to wait for timers makes it slow and now and then wrong. For code with goroutines and timers, Go 1.25 added `testing/synctest`: inside `synctest.Test` the clock is fake and jumps forward when every goroutine there is waiting, so an hour's timeout passes at once.

## Benchmarks and fuzz tests

A **benchmark** measures speed. A **fuzz test** makes up inputs, looking for one that breaks a property you state.

```go
func BenchmarkJoin(b *testing.B) {
	for b.Loop() {          // runs as many times as needed to measure
		Join(words)
	}
}

func FuzzReverse(f *testing.F) {
	f.Add("héllo")          // a starting example
	f.Fuzz(func(t *testing.T, s string) {
		if got := Reverse(Reverse(s)); got != s {
			t.Errorf("twice reversed %q gave %q", s, got)
		}
	})
}
```

Run them with `go test -bench .` and `go test -fuzz FuzzReverse`. `go test -cover` says what share of your lines the tests ran, and `-race` adds the race detector.

## Packages and modules

A **package** is one folder of `.go` files. A **module** is a tree of packages with a `go.mod` file at the top that gives it a name:

```text
shop/
  go.mod              module example.com/shop
  main.go             package main
  price/price.go      package price
  price/price_test.go
  internal/db/db.go   package db
```

`main.go` writes `import "example.com/shop/price"` and then calls `price.Total`. Only names that start with a capital letter can be used from another package. Packages under `internal/` can only be imported by code inside the folder that holds `internal`, which here means the `shop` module.

## The standard library, and one trap in it

You'll reach often for `strings` and `strconv` (text), `slices` and `maps`, `time`, `io` and `bufio` (streams of bytes) and `encoding/json`. JSON is where the capital letter rule bites.

@predict go
package main

import (
	"encoding/json"
	"fmt"
)

type User struct {
	Name  string
	email string
}

func main() {
	data, _ := json.Marshal(User{Name: "Noor", email: "noor@example.com"})
	fmt.Println(string(data))
}
== options
{"Name":"Noor","email":"noor@example.com"}
{"Name":"Noor"}
{"name":"Noor","email":"noor@example.com"}
== output
{"Name":"Noor"}
== why
`encoding/json` is another package, so it can't see `email`. It leaves the field out, with no error. The same happens in the other direction: decoding never fills an unexported field.
@end

A **tag** after a field tells the package which key to use: ``Name string `json:"name"` ``.

@fill go Make both fields survive, under the keys name and age
== code
package main

import (
	"encoding/json"
	"fmt"
)

type Pet struct {
	Name string `json:"[[name]]"`
	[[Age]]  int    `json:"age"`
}

func main() {
	var p Pet
	json.Unmarshal([]byte(`{"name":"Biscuit","age":4}`), &p)
	data, _ := json.Marshal(p)
	fmt.Println(string(data))
}
== output
{"name":"Biscuit","age":4}
== why
The field needs a capital so the package can reach it, and the tag gives the lower-case key.
@end

@code go Catch three wrong medians
The median of a list is the middle value after sorting, or the mean of the two middle values when the count is even. Three colleagues wrote it wrongly. One forgets to sort, one takes only the upper middle value, and one loses the half when averaging. Write cases, with correct answers, that catch all three.
== starter
package main

type Case struct {
	In   []int
	Want float64
}

func Cases() []Case {
	return []Case{
		{In: []int{1, 2, 3}, Want: 2},
	}
}
== solution
package main

type Case struct {
	In   []int
	Want float64
}

func Cases() []Case {
	return []Case{
		{In: []int{1, 2, 3}, Want: 2},
		{In: []int{9, 1, 5}, Want: 5},
		{In: []int{1, 2}, Want: 1.5},
	}
}
== tests
import "slices"
good := func(xs []int) float64 {
	s := slices.Clone(xs)
	slices.Sort(s)
	m := len(s) / 2
	if len(s)%2 == 1 {
		return float64(s[m])
	}
	return float64(s[m-1]+s[m]) / 2
}
noSort := func(xs []int) float64 {
	m := len(xs) / 2
	if len(xs)%2 == 1 {
		return float64(xs[m])
	}
	return float64(xs[m-1]+xs[m]) / 2
}
upper := func(xs []int) float64 {
	s := slices.Clone(xs)
	slices.Sort(s)
	return float64(s[len(s)/2])
}
whole := func(xs []int) float64 {
	s := slices.Clone(xs)
	slices.Sort(s)
	m := len(s) / 2
	if len(s)%2 == 1 {
		return float64(s[m])
	}
	return float64((s[m-1] + s[m]) / 2)
}
right := true
caught := [3]bool{}
for _, c := range Cases() {
	if len(c.In) == 0 || good(c.In) != c.Want {
		right = false
		continue
	}
	for i, f := range []func([]int) float64{noSort, upper, whole} {
		if f(slices.Clone(c.In)) != c.Want {
			caught[i] = true
		}
	}
}
check("every expected answer is correct", right, true)
check("catches the one that does not sort", caught[0], true)
check("catches the one that takes the upper middle", caught[1], true)
check("catches the one that loses the half", caught[2], true)
== hint
Your one case is already sorted and has an odd count. Which of the three mistakes can that reveal?
== hint
You need a list that's out of order, so the middle position holds the wrong value.
== hint
An even count whose two middle values add to an odd number gives an answer ending in .5.
== wrong
package main

type Case struct {
	In   []int
	Want float64
}

func Cases() []Case {
	return []Case{
		{In: []int{3, 1, 2}, Want: 2},
		{In: []int{2, 4}, Want: 3},
	}
}
== why
Each case should be there to catch something. Unsorted input, an even count and an odd sum cover these three, and a real suite would add negatives, repeats and one element.
@end

@ask
? Should a test file be in the same package?
Usually, so it can test unexported helpers. A file can also say `package shop_test`, and then it sees only what users of the package see.
? What coverage should I aim for?
Coverage shows lines that no test ran, which is useful. It can't show that the checks were any good. Read the uncovered lines and decide which matter.
? Do I need a mocking library?
Often not. A fake that satisfies a two-method interface is a few lines of Go.
@end

@card What is the difference between <code>t.Errorf</code> and <code>t.Fatalf</code>? :: Errorf records a failure and carries on. Fatalf also stops that test.
@card Why is a struct field missing from your JSON? :: It starts with a lower-case letter, so <code>encoding/json</code> can't see it.
@card How do you test code that depends on the current time? :: Pass the clock in through a small interface, and use a fake one in the test.
