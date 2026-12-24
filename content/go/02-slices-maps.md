---
title: Slices and maps
goal: Use slices without being surprised by the array underneath.
min: 10
---
@predict go
package main

import "fmt"

func main() {
	a := []int{1, 2, 3, 4}
	b := a[:2]
	b = append(b, 99)
	fmt.Println(a)
}
== output
[1 2 99 4]
== why
A slice is a small window: a pointer into an array, a length and a capacity. `b` had room left in the same array, so `append` wrote over `a[2]`.
@end

So `append` works in one of two ways:

- There's spare capacity: it writes into the **shared** array.
- It's full: it copies everything to a new, bigger array, and the two slices part ways.

That's why you always write `xs = append(xs, x)`. When you need independence, copy: `slices.Clone(a)`.

@code go Remove without harming
Return a new slice without the item at position `i`. The caller's slice must not change.
== starter
package main

func without(xs []int, i int) []int {
	return append(xs[:i], xs[i+1:]...)
}
== solution
package main

func without(xs []int, i int) []int {
	out := make([]int, 0, len(xs)-1)
	out = append(out, xs[:i]...)
	return append(out, xs[i+1:]...)
}
== tests
xs := []int{1, 2, 3, 4}
check("removed", without(xs, 1), []int{1, 3, 4})
check("the original is intact", xs, []int{1, 2, 3, 4})
check("last item", without(xs, 3), []int{1, 2, 3})
== hint
`xs[:i]` still points into the caller's array, and `append` writes right after it.
== hint
Make a fresh slice first: `make([]int, 0, len(xs)-1)`.
== why
`make([]int, 0, n)` means length 0 with room for n. Reserving room up front avoids repeated copying.
@end

@predict go
package main

import "fmt"

func main() {
	ages := map[string]int{"Asha": 0}
	fmt.Println(ages["Asha"], ages["Nobody"])
	_, ok := ages["Nobody"]
	fmt.Println(ok)
}
== output
0 0
false
== why
A missing key gives the zero value, so you can't tell "zero" from "absent" without the second result, `ok`.
@end

@code go Count words
Return how often each word appears in the text, ignoring capitals.
== starter
package main

func count(text string) map[string]int {
	var out map[string]int
	return out
}
== solution
package main

import "strings"

func count(text string) map[string]int {
	out := map[string]int{}
	for _, w := range strings.Fields(strings.ToLower(text)) {
		out[w]++
	}
	return out
}
== tests
check("counts", count("a B b"), map[string]int{"a": 1, "b": 2})
check("empty", count(""), map[string]int{})
== hint
`var out map[string]int` is `nil`, and writing to a nil map panics. Use `map[string]int{}`.
== hint
`strings.Fields` splits on any whitespace. `out[w]++` works for new words, because a missing key counts as 0.
== why
`for i, v := range xs` gives position and value. Use `_` for one you don't need.
@end

@ask
? Why does my map print in sorted order but loop randomly?
`fmt` sorts keys for you. `range` starts at a random place **on purpose**, so nobody relies on the order. Sort the keys yourself when it matters.
? Is a slice passed by reference?
The small window is copied, but both copies point at the same array. Changing `xs[0]` inside a function is visible outside. Appending isn't, unless you return the result.
@end

@card When does <code>append</code> change someone else's slice? :: When there is spare capacity, it writes into the shared array. Clone first if you need independence.
@card How do you tell a missing map key from a zero? :: <code>v, ok := m[k]</code>, where ok is false if it's missing.
