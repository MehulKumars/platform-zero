---
title: Maps
goal: Count, group and look up safely.
min: 30
checkpoint: yes
---
A **map** stores values under keys, like a dictionary or a hash map in the language you know. Here one holds the stock of a shop. Two of the lookups ask for something that has run out or was never there.

@predict go
package main

import "fmt"

func main() {
	stock := map[string]int{"tea": 4, "rice": 0}
	fmt.Println(stock["tea"], stock["rice"], stock["soap"])
}
== output
4 0 0
== why
Looking up a key that isn't there is no error. You get the value type's zero value, here 0. So the line can't tell you whether the shop has run out of soap or never sold it.
@end

## Present or absent

A lookup can hand back a second value, a `bool` that says whether the key was there. By habit it's called `ok`.

```go
n, ok := stock["soap"]  // 0, false
n, ok = stock["rice"]   // 0, true
```

@fill go Print "sold out" for rice and "not sold here" for soap
== code
package main

import "fmt"

func describe(stock map[string]int, item string) string {
	n, [[ok]] := stock[item]
	if [[!ok]] {
		return "not sold here"
	}
	if n == 0 {
		return "sold out"
	}
	return "in stock"
}

func main() {
	stock := map[string]int{"tea": 4, "rice": 0}
	fmt.Println(describe(stock, "rice"))
	fmt.Println(describe(stock, "soap"))
}
== output
sold out
not sold here
== why
Test `ok` first. Only when the key exists does `n` mean anything about the stock.
@end

## The type and its operations

The type `map[string]int` reads as "map from string to int". A key type must be **comparable**, meaning `==` works on it. Numbers, strings, booleans, pointers, and structs or arrays made of those all qualify. Slices, maps and functions don't, so `map[[]int]string` doesn't compile.

@rule Map operations
| Code | What it does |
|---|---|
| `m := map[string]int{}` or `make(map[string]int)` | an empty map, ready to use |
| `var m map[string]int` | a **nil** map: reading is fine, writing **panics** |
| `m[k]` | the value, or the zero value if `k` is absent |
| `v, ok := m[k]` | also says whether `k` is there |
| `m[k] = v` | adds or replaces |
| `delete(m, k)` | removes; fine if `k` is absent |
| `len(m)` | the number of keys |
@end

A panic is a crash with a message, from the last lessons. The nil map is the one that bites.

@spot go This panics on the first word. Which line causes it?
== code
func count(words []string) map[string]int {
	var seen map[string]int  //!!
	for _, w := range words {  ~~ visits every word
		seen[w]++  ~~ this is where it crashes, but the line is a normal way to count
	}
	return seen  ~~ returning a map is fine
}
== why
`var seen map[string]int` declares the variable and makes no map. It's `nil`, and there's nowhere to put a key. Write `seen := map[string]int{}` or `make(map[string]int)`. A nil slice accepts `append`, which makes this easy to forget: `append` returns a new slice, while writing to a map has to use the map that exists.
@end

Because a missing key reads as zero, counting takes one line. `seen[w]++` means "read `seen[w]`, add 1, store it".

@walk go Counting words
== code
package main

import "fmt"

func main() {
	count := map[string]int{}
	for _, w := range []string{"go", "stop", "go"} {
		count[w]++
	}
	fmt.Println(count)
}
== step 6
An empty map, ready for writing.
== step 7 8
| w = "go"
| count["go"] = 1
`count["go"]` doesn't exist, so it reads as 0. Adding 1 gives 1, and the key is created.
== step 7 8
| w = "stop"
| count["stop"] = 1
Another new key, the same way.
== step 7 8
| w = "go"
| ask: What happens this time? :: the existing 1 becomes 2 | a second "go" key appears | it stays 1
| count["go"] = 2
A key appears once in a map. The value is read, raised and stored back.
== step 10
| w gone
| out: map[go:2 stop:1]
`fmt` prints a map with its keys sorted.
@end

@code go Count the words
Return how often each word appears, ignoring capitals. `strings.ToLower` lowers a string and `strings.Fields` splits it at spaces.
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
check("extra spaces", count("  tea   tea "), map[string]int{"tea": 2})
check("empty text gives an empty map", count(""), map[string]int{})
== wrong
package main

import "strings"

func count(text string) map[string]int {
	out := map[string]int{}
	for _, w := range strings.Split(text, " ") {
		out[strings.ToLower(w)]++
	}
	return out
}
== hint
The starter's map is nil. What has to exist before you can write to it?
== hint
Loop over `strings.Fields(strings.ToLower(text))` and use `out[w]++`.
== why
`strings.Split` on `" "` produces empty strings between repeated spaces, and they'd be counted as words. `Fields` treats any run of spaces as one gap.
@end

## Order is not kept

A map doesn't remember the order you added things. Looping with `for k, v := range m` visits the keys in an unspecified order, and it can differ from one run to the next.

@quiz You add "b", then "a", then "c" to a map, and print each key in a `range` loop. What can you rely on?
- They come out as b, a, c, the order you added them | A Go map keeps no record of insertion order.
- They come out as a, b, c, because fmt sorts them | `fmt.Println(m)` sorts keys when it prints a whole map. Your own loop gets no sorting.
+ Each comes out once, in no promised order | Right. If order matters, you have to make it.
@end

To go through a map in key order, collect the keys, sort them, then loop:

```go
for _, k := range slices.Sorted(maps.Keys(stock)) {
	fmt.Println(k, stock[k])
}
```

`maps.Keys` hands out the keys one by one, and `slices.Sorted` gathers them into a sorted slice.

@why Why the order is unspecified
A hash map places each key according to a number computed from it, so there's no natural order to give. If one happened to come out the same way every time, programs would come to depend on it, and a later improvement to maps would break them. Go's runtime even varies the starting point, so that such a dependence shows up in testing instead of in two years' time.
@end

## Values inside a map

Suppose the values are **structs**, Go's records with named fields (next lesson):

```go
type score struct{ wins int }
table := map[string]score{"asha": {1}}
table["asha"].wins++   // does not compile
```

A map may move its values around as it grows, so Go won't let you change a part of one where it sits, or take its address. Copy it out, change the copy, store it back:

```go
s := table["asha"]
s.wins++
table["asha"] = s
```

The other way is to store pointers, `map[string]*score`, which you'll understand after the next lesson.

A map variable is itself a small handle to the data. Pass a map to a function, and the function's writes are visible to the caller. There's no need to return it, unlike a slice.

## Sets, and sharing

Go has no set type. You use a map whose values are empty: `map[string]struct{}`. `struct{}` is a record with no fields and takes no memory, and `struct{}{}` is its one value. `seen[w] = struct{}{}` adds, and `_, ok := seen[w]` asks. `map[string]bool` works too and reads a bit more plainly.

Maps are **not safe** when one part of a program writes while another reads or writes at the same time. Go's runtime can detect some of this and stops the program. Lesson 11 shows the fix. Locking every map access automatically would have made all single-threaded code pay for it, so the designers left the lock to you.

@code go Group the anagrams
Words made of the same letters are anagrams. Group them: the key is the word's letters in sorted order, and the value lists the words with those letters, in the order they came. For `"tea", "eat"` the key is `"aet"`.

`[]rune(w)` turns a word into a slice you can sort with `slices.Sort`, and `string(...)` turns it back.
== starter
package main

func group(words []string) map[string][]string {
	return nil
}
== solution
package main

import "slices"

func group(words []string) map[string][]string {
	out := map[string][]string{}
	for _, w := range words {
		letters := []rune(w)
		slices.Sort(letters)
		key := string(letters)
		out[key] = append(out[key], w)
	}
	return out
}
== tests
got := group([]string{"tea", "tan", "eat", "ant", "bat", "ate"})
check("three groups", len(got), 3)
check("in arrival order", got["aet"], []string{"tea", "eat", "ate"})
check("the ant group", got["ant"], []string{"tan", "ant"})
check("a group of one", got["abt"], []string{"bat"})
== wrong
package main

func group(words []string) map[string][]string {
	out := map[string][]string{}
	for _, w := range words {
		out[w] = append(out[w], w)
	}
	return out
}
== hint
What do "tea" and "eat" have in common that you can compute from each word alone?
== hint
Sort the word's runes to make the key, then `out[key] = append(out[key], w)`.
== why
A missing key reads as a nil slice, and appending to a nil slice works. So the first word of a group needs no special case.
@end

@code go The word report
Return the `n` most frequent words of a text, ignoring capitals, each as `"word count"`. Higher counts come first. Words with equal counts go in alphabetical order, so the answer is the same on every run. If there are fewer than `n` words, return them all.

`slices.SortFunc(s, compare)` sorts by your rule: `compare(a, b)` returns a negative number if `a` goes first, a positive one if `b` does. `cmp.Compare(x, y)` returns that for two numbers or strings.
== starter
package main

func top(text string, n int) []string {
	return nil
}
== solution
package main

import (
	"cmp"
	"fmt"
	"maps"
	"slices"
	"strings"
)

func top(text string, n int) []string {
	count := map[string]int{}
	for _, w := range strings.Fields(strings.ToLower(text)) {
		count[w]++
	}
	words := slices.Collect(maps.Keys(count))
	slices.SortFunc(words, func(a, b string) int {
		if count[a] != count[b] {
			return cmp.Compare(count[b], count[a])
		}
		return cmp.Compare(a, b)
	})
	out := []string{}
	for _, w := range words[:min(n, len(words))] {
		out = append(out, fmt.Sprintf("%s %d", w, count[w]))
	}
	return out
}
== tests
check("by count", top("b a b c b a", 2), []string{"b 3", "a 2"})
check("ties by alphabet", top("pear fig date fig pear date kiwi", 3), []string{"date 2", "fig 2", "pear 2"})
check("capitals", top("Go go GO", 1), []string{"go 3"})
check("asking for too many", top("x y", 10), []string{"x 1", "y 1"})
check("empty text", len(top("", 3)), 0)
== wrong
package main

import (
	"cmp"
	"fmt"
	"maps"
	"slices"
	"strings"
)

func top(text string, n int) []string {
	count := map[string]int{}
	for _, w := range strings.Fields(strings.ToLower(text)) {
		count[w]++
	}
	words := slices.Sorted(maps.Keys(count))
	slices.Reverse(words)
	slices.SortStableFunc(words, func(a, b string) int {
		return cmp.Compare(count[b], count[a])
	})
	out := []string{}
	for _, w := range words[:min(n, len(words))] {
		out = append(out, fmt.Sprintf("%s %d", w, count[w]))
	}
	return out
}
== hint
Three steps: count into a map, put the words in a slice, sort the slice. A map itself can't be sorted.
== hint
In the compare function, look at the counts first. Only when they're equal, compare the words.
== hint
To put bigger counts first, swap the order: `cmp.Compare(count[b], count[a])`. Cut with `words[:min(n, len(words))]`.
== why
A map is for finding, a slice is for ordering. Without the second rule in the sort, tied words would come out however the map happened to hand them over.
@end

@ask
? Can the key be two things at once, such as a row and a column?
Yes. Use an array or a struct: `map[[2]int]bool`. Two of them are equal when all their parts are.
? Does a map shrink when I delete keys?
Deleted keys' slots are reused, but don't expect the memory to be handed back. If a huge map has emptied out, build a new one.
@end

@card What do you get for a missing map key? :: The zero value of the value type. Use <code>v, ok := m[k]</code> to tell it from a stored zero.
@card What can you do with a nil map? :: Read, range, delete and take its length. Writing to it panics.
@card How do you visit a map in key order? :: <code>slices.Sorted(maps.Keys(m))</code>, then loop over that slice.
