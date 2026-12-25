---
title: Type parameters
goal: Write one function or container for many types, and know when not to.
min: 30
checkpoint: yes
---
You write `maxInt` to get the larger of two `int`s. Then you need it for `float64`, and for strings, and the three bodies are the same letter for letter. A **type parameter** lets you write the body once and leave the type open.

```go
func First[T any](items []T) T { return items[0] }
```

`[T any]` declares a type parameter called `T`. `any` is its **constraint**: the rule for which types may stand in for `T`. At each call the compiler works out `T` from the arguments, which is called **inference**. You can also write it, as in `First[string](names)`.

@predict go
package main

import "fmt"

func Pair[T any](a, b T) []T { return []T{a, b} }

func main() {
	x := Pair(1, 2)
	y := Pair[float64](1, 2)
	fmt.Printf("%T %T\n", x, y)
}
== output
[]int []float64
== why
In the first call `T` is inferred as `int`, the default type of those constants. In the second you said `float64`, and the constants 1 and 2 can be floats.
@end

@rule What you may do with a value of type T
The body is checked **once**, against the constraint. An operation compiles only if **every** type the constraint allows supports it.

| Constraint | Allows | So you can use |
|---|---|---|
| `any` | every type | assign, pass, store |
| `comparable` | types that work with `==` | also `==`, `!=`, map keys |
| `cmp.Ordered` | numbers and strings | also `<`, `>`, `+` |
| `interface{ ~int \| ~float64 }` | types built on `int` or `float64` | also `<`, `+`, `-`, `*`, `/` |
| an interface with methods | types with those methods | also those methods |

In a list of types, `|` means "or". `~int` means `int` and any type declared from it, such as `type Celsius int`. Without `~`, only `int` itself.
@end

@walk go Fixing Max
== code
package main

import (
	"cmp"
	"fmt"
)

func Max[T cmp.Ordered](a, b T) T {
	if a > b {
		return a
	}
	return b
}

func main() {
	fmt.Println(Max(3, 7))
	fmt.Println(Max("tea", "rice"))
}
== step 8
Suppose the constraint were `any`. Then `T` could be a map, and maps have no `>`. The compiler rejects line 9, even if every call you wrote passes numbers.
== step 8 9
`cmp.Ordered` lists only types that have `>`, so line 9 is allowed.
== step 16
| T = int
| out: 7
Both arguments are untyped whole numbers, so `T` is `int`.
== step 17
| ask: What does Max of "tea" and "rice" return? :: tea | rice | it doesn't compile
| T = string
| out: tea
Strings are in `cmp.Ordered`. They compare byte by byte, and `t` comes after `r`.
@end

@spot go This doesn't compile. Which line has to change?
== code
func Index[T any](items []T, want T) int {  //!!
	for i, v := range items {  ~~ any slice can be ranged over
		if v == want {  ~~ this is where the compiler complains, but comparing is the point of the function
			return i
		}
	}
	return -1
}
== why
`any` includes slices and maps, which can't be compared with `==`. The constraint has to be `comparable`.
@end

@code go Map and Filter
`Map` returns `f` applied to each item. The results may be of a different type. `Filter` returns the items for which `keep` is true. Both return a new slice.
== starter
package main

func Map[T, U any](items []T, f func(T) U) []U {
	return nil
}

func Filter[T any](items []T, keep func(T) bool) []T {
	return nil
}
== solution
package main

func Map[T, U any](items []T, f func(T) U) []U {
	out := make([]U, 0, len(items))
	for _, v := range items {
		out = append(out, f(v))
	}
	return out
}

func Filter[T any](items []T, keep func(T) bool) []T {
	out := []T{}
	for _, v := range items {
		if keep(v) {
			out = append(out, v)
		}
	}
	return out
}
== tests
check("to another type", Map([]int{1, 2}, func(n int) string { return string(rune('a' + n)) }), []string{"b", "c"})
in := []int{1, 2, 3, 4}
check("keeps the evens", Filter(in, func(n int) bool { return n%2 == 0 }), []int{2, 4})
check("input untouched", in, []int{1, 2, 3, 4})
== wrong
package main

func Map[T, U any](items []T, f func(T) U) []U {
	out := make([]U, len(items))
	for _, v := range items {
		out = append(out, f(v))
	}
	return out
}

func Filter[T any](items []T, keep func(T) bool) []T {
	out := items[:0]
	for _, v := range items {
		if keep(v) {
			out = append(out, v)
		}
	}
	return out
}
== hint
Start with an empty slice and `append` to it.
== hint
`items[:0]` shares the array with `items`, so appending to it overwrites the caller's data. Start a fresh slice.
== why
`make([]U, len(items))` already has that many zero values, so appending adds after them. Use length 0 and give the size as capacity.
@end

## Generic types

A type can take parameters too. `type Stack[T any] struct{ items []T }` is one definition that gives you `Stack[int]`, `Stack[string]` and the rest. Its methods name `T` again in the receiver, `func (s *Stack[T]) Push(v T)`.

When there is nothing to return, you still have to return a `T`. `var zero T` declares its zero value.

@code go A stack of anything
`Push` adds on top. `Pop` removes and returns the top value and `true`, or the zero value and `false` when the stack is empty.
== starter
package main

type Stack[T any] struct {
	items []T
}

func (s *Stack[T]) Push(v T) {
}

func (s *Stack[T]) Pop() (T, bool) {
	var zero T
	return zero, false
}
== solution
package main

type Stack[T any] struct {
	items []T
}

func (s *Stack[T]) Push(v T) {
	s.items = append(s.items, v)
}

func (s *Stack[T]) Pop() (T, bool) {
	var zero T
	if len(s.items) == 0 {
		return zero, false
	}
	top := s.items[len(s.items)-1]
	s.items = s.items[:len(s.items)-1]
	return top, true
}
== tests
s := &Stack[string]{}
s.Push("a")
s.Push("b")
v, ok := s.Pop()
check("last in, first out", v == "b" && ok, true)
s.Pop()
v, ok = s.Pop()
check("empty stack", v == "" && !ok, true)
== wrong
package main

type Stack[T any] struct {
	items []T
}

func (s *Stack[T]) Push(v T) {
	s.items = append(s.items, v)
}

func (s *Stack[T]) Pop() (T, bool) {
	var zero T
	if len(s.items) == 0 {
		return zero, false
	}
	return s.items[len(s.items)-1], true
}
== hint
The top is the last element of the slice.
== hint
After reading it, shorten the slice: `s.items = s.items[:len(s.items)-1]`.
== why
The second result tells "the stack held an empty string" apart from "the stack held nothing", the same way a map lookup does.
@end

## Generics or an interface

Use a type parameter when the code is **identical** for every type, as in a stack or `Filter`. Use an interface parameter when each type **does something different**, as `Fee` did for cards and UPI. A constraint with a type list such as `~int | ~float64` can only be used as a constraint. You can't declare a variable of that type.

@quiz You're writing `Notify`, which sends a message by email or by SMS. Each sends in its own way. What fits?
- `func Notify[T any](s T, msg string)` | `any` gives the body no way to send anything.
+ An interface with `Send(msg string) error` | Right. The behaviour differs, and that's what methods are for.
- A constraint `Email \| SMS` | A type list doesn't give you their different sending code. You'd need to switch on the type.
@end

@why Why generics arrived late, and what's still missing
Go had no type parameters until version 1.18. People copied code for each type, or took `any` and lost the compiler's checks. Methods couldn't have type parameters of their own for longer still, because nobody had a good way to make such a method satisfy an interface. Go 1.27 allows them on concrete types, and they still can't satisfy an interface method.
@end

## Ranging over your own type

Since Go 1.23, `range` also accepts a function. The type `iter.Seq[T]` from package `iter` is `func(yield func(T) bool)`. Your function calls `yield` once per value, and `yield` runs the loop body with it. When `yield` returns `false`, the loop has stopped (a `break`, say) and you must return.

```go
func Countdown(n int) iter.Seq[int] {
	return func(yield func(int) bool) {
		for i := n; i > 0; i-- {
			if !yield(i) {
				return
			}
		}
	}
}
// for v := range Countdown(3) gives 3, 2, 1
```

@code go An ordered set
A set that remembers the order things were first added. `Add` ignores a value already there. `All` returns an iterator over the values in that order, and must stop when asked.
== starter
package main

import "iter"

type Set[T comparable] struct {
	seen  map[T]bool
	order []T
}

func (s *Set[T]) Add(v T) {
}

func (s *Set[T]) All() iter.Seq[T] {
	return func(yield func(T) bool) {
	}
}
== solution
package main

import "iter"

type Set[T comparable] struct {
	seen  map[T]bool
	order []T
}

func (s *Set[T]) Add(v T) {
	if s.seen == nil {
		s.seen = map[T]bool{}
	}
	if !s.seen[v] {
		s.seen[v] = true
		s.order = append(s.order, v)
	}
}

func (s *Set[T]) All() iter.Seq[T] {
	return func(yield func(T) bool) {
		for _, v := range s.order {
			if !yield(v) {
				return
			}
		}
	}
}
== tests
s := &Set[int]{}
for _, n := range []int{5, 2, 5, 9, 2} {
	s.Add(n)
}
got := []int{}
for v := range s.All() {
	got = append(got, v)
}
check("first-added order, no repeats", got, []int{5, 2, 9})
first := 0
for v := range s.All() {
	first = v
	break
}
check("break stops it", first, 5)
== wrong
package main

import "iter"

type Set[T comparable] struct {
	seen  map[T]bool
	order []T
}

func (s *Set[T]) Add(v T) {
	if s.seen == nil {
		s.seen = map[T]bool{}
	}
	if !s.seen[v] {
		s.seen[v] = true
		s.order = append(s.order, v)
	}
}

func (s *Set[T]) All() iter.Seq[T] {
	return func(yield func(T) bool) {
		for _, v := range s.order {
			yield(v)
		}
	}
}
== hint
A set made with `&Set[int]{}` has a nil `seen`. Make the map in `Add` before writing.
== hint
In `All`, loop over `s.order` and return as soon as `yield(v)` is false.
== why
A map finds duplicates and a slice keeps order, as in the maps checkpoint. Calling `yield` again after it has returned `false` makes the program panic.
@end

## Putting the unit together

@code go Total by group
`SumBy` adds up `amount(item)` for the items in each group, where `key(item)` names the group. If any amount is negative, return `nil` and an error wrapping `ErrNegative`.
== starter
package main

import "errors"

var ErrNegative = errors.New("negative amount")

func SumBy[T any, K comparable](items []T, key func(T) K, amount func(T) int) (map[K]int, error) {
	return nil, nil
}
== solution
package main

import (
	"errors"
	"fmt"
)

var ErrNegative = errors.New("negative amount")

func SumBy[T any, K comparable](items []T, key func(T) K, amount func(T) int) (map[K]int, error) {
	out := map[K]int{}
	for i, v := range items {
		n := amount(v)
		if n < 0 {
			return nil, fmt.Errorf("item %d: %w", i, ErrNegative)
		}
		out[key(v)] += n
	}
	return out, nil
}
== tests
import "errors"
type sale struct {
	shop string
	n    int
}
shop := func(s sale) string { return s.shop }
n := func(s sale) int { return s.n }
got, err := SumBy([]sale{{"a", 2}, {"b", 5}, {"a", 3}}, shop, n)
check("totals", got, map[string]int{"a": 5, "b": 5})
check("no error", err == nil, true)
got, err = SumBy([]sale{{"a", 1}, {"b", -1}}, shop, n)
check("nil map on failure", got == nil, true)
check("wraps ErrNegative", errors.Is(err, ErrNegative), true)
== wrong
package main

import (
	"errors"
	"fmt"
)

var ErrNegative = errors.New("negative amount")

func SumBy[T any, K comparable](items []T, key func(T) K, amount func(T) int) (map[K]int, error) {
	out := map[K]int{}
	for i, v := range items {
		n := amount(v)
		if n < 0 {
			return out, fmt.Errorf("item %d: %v", i, ErrNegative)
		}
		out[key(v)] += n
	}
	return out, nil
}
== hint
`out[key(v)] += amount(v)` works for a key seen for the first time, because it reads as 0.
== hint
On a negative amount, return `nil` with `fmt.Errorf("...: %w", ErrNegative)`.
== why
The function needs nothing from `T` itself, so `any` is enough. The two functions you pass in know what's inside, and only `K` must be comparable, because it's a map key.
@end

@ask
? Should I make my functions generic in advance?
Wait until you're about to copy a function to change its types. The standard packages `slices` and `maps` already cover much of what you'd write.
? Why is it `[T any]` and not `<T>`?
Angle brackets would be hard for the parser to tell from less than and greater than.
@end

@card What can generic code do with a <code>T</code>? :: Only what every type allowed by the constraint supports.
@card What does <code>~int</code> mean in a constraint? :: <code>int</code> and every type declared from it.
@card Generic or interface? :: Same code for every type: type parameter. Different behaviour per type: interface.
