---
title: Slices
goal: Predict when two slices share memory.
min: 30
---
A cafe keeps its menu prices in a list. Someone takes the first two for a "breakfast menu" and adds an item to it. Watch what happens to the original.

@predict go
package main

import "fmt"

func main() {
	menu := []int{40, 60, 90, 120}
	breakfast := menu[:2]
	breakfast = append(breakfast, 25)
	fmt.Println(breakfast)
	fmt.Println(menu)
}
== options
[40 60 25]\n[40 60 90 120]
[40 60 25]\n[40 60 25 120]
[40 60 25]\n[40 60 25]
== output
[40 60 25]
[40 60 25 120]
== why
The price 90 is gone. `breakfast` and `menu` were looking at the same memory, and the appended 25 landed on top of the third price. Nothing here is random, and by the end of this lesson you can predict it from three numbers.
@end

## Arrays first

An **array** in Go has a fixed length, and the length is part of its type. `[3]int` and `[4]int` are different types. Assigning an array, or passing it to a function, copies every element.

```go
a := [3]int{1, 2, 3}
b := a     // a full copy
b[0] = 99  // a is still [1 2 3]
```

You won't write many arrays. They're the storage that slices sit on.

A **slice**, written `[]int` with nothing in the brackets, is a small record with three fields:

- a **pointer** to some element of an array,
- a **length**: how many elements you can see, `len(s)`,
- a **capacity**: how many elements the array has from that pointer to its end, `cap(s)`.

The elements aren't inside the slice. They're in the array.

@rule Slicing
`s[low:high]` makes a new slice over the **same array**. Nothing is copied.

1. It starts at index `low`. Left out, `low` is 0.
2. Its length is `high - low`. Left out, `high` is `len(s)`.
3. Its capacity is `cap(s) - low`: it runs to the **end of the array**, past `high`.

`s[low:high:max]` also limits the capacity, to `max - low`.
@end

@predict go What do these print?
package main

import "fmt"

func main() {
	days := [6]string{"mon", "tue", "wed", "thu", "fri", "sat"}
	mid := days[1:3]
	end := days[4:]
	fmt.Println(mid, len(mid), cap(mid))
	fmt.Println(end, len(end), cap(end))
	fmt.Println(mid[:4])
}
== options
[tue wed] 2 5\n[fri sat] 2 2\n[tue wed thu fri]
[tue wed] 2 2\n[fri sat] 2 2\n[tue wed]
[tue wed thu] 3 5\n[fri sat] 2 2\n[tue wed thu fri]
== output
[tue wed] 2 5
[fri sat] 2 2
[tue wed thu fri]
== why
`mid` sees 2 elements, and there are 5 from its start to the end of the array. You can slice it **longer**, up to its capacity, and the hidden elements come back into view. Reading `mid[3]` directly would still crash, because indexes are checked against the length.
== step 7
| mid = [tue wed], len 2, cap 5
3 - 1 is the length. 6 - 1 is the capacity.
== step 8
| end = [fri sat], len 2, cap 2
It reaches the last element, so there's no room left over.
== step 9
| out: [tue wed] 2 5
The first line shows what `mid` sees now.
== step 10
| out: [fri sat] 2 2
And the same three facts for `end`.
== step 11
| out: [tue wed thu fri]
`high` may go past the length, as long as it stays within the capacity.
@end

`[]int{40, 60}` makes an array and a slice over all of it in one go.

## What append does

@rule append(s, x)
1. If `len(s) < cap(s)`, there's room. `x` is written **into the same array**, just after the last element of `s`.
2. Otherwise Go allocates a **bigger array**, copies the elements over, and writes `x` there.
3. Either way `append` returns a slice with the length one higher. `s` itself is unchanged.

So you always store the result: `s = append(s, x)`. How much bigger the new array is isn't specified by the language, so never rely on it.
@end

@walk go Appending until the room runs out
== code
package main

import "fmt"

func main() {
	a := []int{1, 2, 3}
	b := a[:2]
	b = append(b, 7)
	b = append(b, 8)
	b[0] = 100
	fmt.Println(a, b)
}
== step 6
| row array 1: 1 | 2 | 3
| a = array 1, len 3, cap 3
One array, one slice over all of it.
== step 7
| b = array 1, len 2, cap 3
`b` sees two elements of the same array, with room for one more.
== step 8
| ask: Where does the 7 go? :: into array 1, over the 3 | into a new array | after the 3, making array 1 longer
| row array 1: 1 | 2 | 7
| b = array 1, len 3, cap 3
`len(b)` was 2 and `cap(b)` 3, so there was room. The third box of array 1 is where `b` puts its third element, and it's `a[2]` too.
== step 9
| row array 2: 1 | 2 | 7 | 8
| b = array 2, len 4
Now `b` is full, so it moves to a new, bigger array. `a` stays where it was.
== step 10
| row array 2: 100 | 2 | 7 | 8
Writing through `b` now touches array 2 only. The sharing ended at the last line.
== step 11
| out: [1 2 7] [100 2 7 8]
`a` kept the 7 from the time they shared, and never saw the 100 or the 8.
@end

This is why the sharing feels unpredictable: whether a write shows up in the other slice depends on whether an `append` has moved one of them in between.

@why Why slices share
Taking a part of a list is something programs do constantly: the rest of a line, the next block of a file, the left half for a search. With a slice that costs three words of memory, whether the part has ten elements or ten million. The price is that you must know who else is looking at the array. Go chose speed there and gave you `cap`, the three-index form and `slices.Clone` to take control.
@end

## Slices and functions

A function receives a **copy of the three fields**. The array isn't copied.

@predict go
package main

import "fmt"

func touch(s []int) {
	s[0] = 99
	s = append(s, 5)
}

func main() {
	nums := make([]int, 2, 10)
	touch(nums)
	fmt.Println(nums, len(nums))
}
== options
[99 0] 2
[99 0 5] 3
[0 0] 2
== output
[99 0] 2
== why
`s[0] = 99` follows the pointer and changes the shared array, so the caller sees it. The `append` writes 5 into the array too, since there's room, but it only raises the length of the **copy** `s`. `nums` still says its length is 2. A function that grows a slice must return it.
@end

## Making and copying

`make([]int, n)` gives a slice of length `n`, full of zeros. `make([]int, 0, n)` gives length 0 with room for `n`, which is what you want when you're about to append.

@spot go This should return the names in capitals. It returns them with empty strings in front. Which line is wrong?
== code
func shout(names []string) []string {
	out := make([]string, len(names))  //!!
	for _, n := range names {  ~~ visits every name once
		out = append(out, strings.ToUpper(n))  ~~ the usual way to add to a slice
	}
	return out  ~~ returns what was built
}
== why
`make([]string, len(names))` already holds that many empty strings, and `append` adds **after** them. Write `make([]string, 0, len(names))`.
@end

`copy(dst, src)` copies as many elements as the **shorter** of the two has, and returns that number. Copying into an empty slice copies nothing. `slices.Clone(s)` gives you an independent copy in one call.

The `slices` package has the everyday jobs: `slices.Sort`, `slices.Contains`, `slices.Index`, `slices.Reverse` and `slices.Delete(s, i, j)`. `Sort` and `Reverse` change the array in place. `Delete` shifts the later elements down in the same array, so store its result and don't use the old slice.

@code go Remove without harming
Return a new slice without the element at position `i`. The caller's slice must not change.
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
check("last element", without(xs, 3), []int{1, 2, 3})
== wrong
package main

import "slices"

func without(xs []int, i int) []int {
	return slices.Delete(xs, i, i+1)
}
== hint
`xs[:i]` still points into the caller's array, and `append` writes right after it.
== hint
Make a fresh slice first with `make([]int, 0, len(xs)-1)`. The `...` after a slice appends all of its elements.
== why
The starter's one line is the usual way to delete **in place**. It's right when you own the slice and wrong when you were only lent it.
@end

A `nil` slice (`var s []int`) and an empty one (`[]int{}`) both have length 0, and you can range over and append to either. Only `s == nil` tells them apart, along with some encoders: JSON writes `null` for one and `[]` for the other. Test `len(s) == 0` when you mean "empty".

@code go Filter in place
Keep only the even numbers, **reusing the same array**, so nothing new is allocated. Return the shorter slice. The old contents of `xs` may be overwritten.
== starter
package main

func evens(xs []int) []int {
	return xs
}
== solution
package main

func evens(xs []int) []int {
	out := xs[:0]
	for _, x := range xs {
		if x%2 == 0 {
			out = append(out, x)
		}
	}
	return out
}
== tests
xs := []int{1, 2, 3, 4, 6, 7}
got := evens(xs)
check("kept", got, []int{2, 4, 6})
check("same array", len(got) > 0 && &got[0] == &xs[0], true)
check("none", len(evens([]int{1, 3})), 0)
check("all", evens([]int{8, 2}), []int{8, 2})
== wrong
package main

func evens(xs []int) []int {
	out := []int{}
	for _, x := range xs {
		if x%2 == 0 {
			out = append(out, x)
		}
	}
	return out
}
== hint
What are the length and capacity of `xs[:0]`?
== hint
Append the keepers to `xs[:0]`. You never write further than you've already read.
== why
`xs[:0]` has length 0 and the full capacity, so each `append` writes into the old array. It's safe because the write position can't overtake the read position.
@end

One more consequence of sharing: a slice of three bytes keeps its **whole** array in memory, even if that array is a 100 MB file. If you keep a small piece of something big, clone the piece.

@code go Chunks that can't step on each other
Split `xs` into pieces of `size` elements (the last may be shorter), **without copying** the numbers. Appending to one piece must never change the next one. The built-in `min(a, b)` returns the smaller of two numbers.
== starter
package main

func chunk(xs []int, size int) [][]int {
	var out [][]int
	return out
}
== solution
package main

func chunk(xs []int, size int) [][]int {
	var out [][]int
	for start := 0; start < len(xs); start += size {
		end := min(start+size, len(xs))
		out = append(out, xs[start:end:end])
	}
	return out
}
== tests
xs := []int{1, 2, 3, 4, 5}
c := chunk(xs, 2)
check("the pieces", c, [][]int{{1, 2}, {3, 4}, {5}})
if len(c) == 3 {
	more := append(c[0], 99)
	check("append stays private", []int{more[2], c[1][0], xs[2]}, []int{99, 3, 3})
	c[1][0] = 30
	check("still shares, no copying", xs[2], 30)
}
check("empty input", len(chunk(nil, 3)), 0)
== wrong
package main

func chunk(xs []int, size int) [][]int {
	var out [][]int
	for start := 0; start < len(xs); start += size {
		out = append(out, xs[start:min(start+size, len(xs))])
	}
	return out
}
== hint
Get the pieces right first. Then ask: what's the capacity of the first piece, and where would an `append` to it write?
== hint
You want each piece's capacity to equal its length. Which slicing form sets the capacity?
== hint
`xs[start:end:end]`
== why
With `cap == len`, the next `append` has no room, so it must move to a new array. That protects the neighbour without copying anything until someone appends.
@end

@ask
? Are slices passed by reference?
No. The slice's three fields are copied, like any value. One of them is a pointer, so the copy reaches the same elements.
? When should I give `make` a capacity?
When you know the final size, or a good guess of it. It saves the repeated allocating and copying as the slice grows.
@end

@card What are the three fields of a slice? :: A pointer into an array, a length and a capacity.
@card When does <code>append</code> write into the existing array? :: When the length is below the capacity. Otherwise it allocates a bigger array and copies.
@card What does <code>s[a:b:c]</code> add? :: It sets the capacity to c - a, so a later append can't overwrite what lies beyond.
@card A function appends to a slice it was given. Why doesn't the caller see it? :: The function changed its own copy of the length. It has to return the new slice.
