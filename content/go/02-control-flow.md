---
title: Branches, loops, functions and defer
goal: Write control flow and multi-result functions the Go way.
min: 32
---
Here's a `switch`, written by someone who has spent years in Java or C. There's no `break` anywhere.

@predict go
package main

import "fmt"

func main() {
	stars := 3
	switch stars {
	case 5, 4:
		fmt.Println("great")
	case 3:
		fmt.Println("fine")
	case 2, 1:
		fmt.Println("poor")
	default:
		fmt.Println("unrated")
	}
}
== options
fine
fine\npoor\nunrated
poor
== output
fine
== why
In Go a `case` ends by itself. One case can list several values, separated by commas. If you really want to run on into the next case, you write `fallthrough` as the last line, and you'll rarely need to.
@end

## if and switch

An `if` needs no brackets around the condition, and it always needs braces. It can also start with a short statement, followed by a semicolon:

```go
if n, err := strconv.Atoi(text); err == nil {
	fmt.Println(n + 1)
} else {
	fmt.Println("not a number:", err)
}
```

`n` and `err` exist in the condition, the body and the `else`, and are gone afterwards. That keeps a name from leaking into the rest of the function.

A `switch` with nothing after it takes a condition in each `case`, and runs the **first** one that's true. It replaces a long chain of `else if`.

@code go FizzBuzz with one switch
Return `"Fizz"` for multiples of 3, `"Buzz"` for multiples of 5, `"FizzBuzz"` for multiples of both, and otherwise the number as text.
== starter
package main

import "strconv"

func fizz(n int) string {
	return strconv.Itoa(n)
}
== solution
package main

import "strconv"

func fizz(n int) string {
	switch {
	case n%15 == 0:
		return "FizzBuzz"
	case n%3 == 0:
		return "Fizz"
	case n%5 == 0:
		return "Buzz"
	}
	return strconv.Itoa(n)
}
== tests
check("7", fizz(7), "7")
check("9", fizz(9), "Fizz")
check("10", fizz(10), "Buzz")
check("30", fizz(30), "FizzBuzz")
== wrong
package main

import "strconv"

func fizz(n int) string {
	switch {
	case n%3 == 0:
		return "Fizz"
	case n%5 == 0:
		return "Buzz"
	case n%15 == 0:
		return "FizzBuzz"
	}
	return strconv.Itoa(n)
}
== hint
Only the first true case runs. Which of your conditions is true for 30?
== hint
Put the most specific test, divisible by 15, at the top.
== why
Cases are tried from top to bottom. With `n%3` first, 30 never reaches the `n%15` line.
@end

## One loop word

Go spells every loop `for`.

| You write | It does |
|---|---|
| `for i := 0; i < n; i++ { }` | the three-part loop you know |
| `for n > 1 { }` | a "while" loop |
| `for { }` | loops until `break` or `return` |
| `for i := range 5 { }` | `i` goes 0, 1, 2, 3, 4 |
| `for i, v := range items { }` | position and value from a slice (Go's list, next lesson) |
| `for i, r := range text { }` | byte position and rune from a string |
| `for k, v := range ages { }` | key and value from a map |

`range` also works on channels and on functions, which you'll meet with goroutines and generics. Drop a second name you don't need (`for i := range items`), or put `_` in place of a first one.

@order go Build a program that adds 1 to 4 and prints 10
== lines
package main
import "fmt"
func main() {
	sum := 0
	for i := 1; i <= 4; i++ {
		sum += i
	}
	fmt.Println(sum)
}
== extra
	for (i := 1; i <= 4; i++) {
	while i <= 4 {
== output
10
== why
There are no brackets around the three parts, and there is no `while`. `sum` is declared before the loop, so it's still alive when you print it.
@end

In a loop, each round gets its **own copy** of the loop variable. This has been true since Go 1.22. It matters when something, such as a closure, remembers the variable for later.

## Functions

A function can return more than one value. The result types go in brackets:

```go
func span(a, b int) (low, high int) {
	low, high = a, b
	if a > b {
		low, high = b, a
	}
	return low, high
}
```

Here `a, b int` gives both the type `int`. The results have names too, so `low` and `high` are variables that start at zero when the function begins. A bare `return` would send back their current values, but spelling them out is clearer in all but the shortest functions.

A **variadic** function takes any number of values: with `func total(nums ...int)`, `nums` is a slice inside the function, and `total(1, 2, 3)` works.

@code go Divide, and say if you couldn't
Return the quotient, the remainder and `true`. Dividing by zero would crash, so for `b == 0` return `0, 0, false`.
== starter
package main

func divmod(a, b int) (q, r int, ok bool) {
	return a / b, a % b, true
}
== solution
package main

func divmod(a, b int) (q, r int, ok bool) {
	if b == 0 {
		return 0, 0, false
	}
	return a / b, a % b, true
}
== tests
q, r, ok := divmod(17, 5)
check("17 by 5", []any{q, r, ok}, []any{3, 2, true})
q, r, ok = divmod(-7, 2)
check("toward zero", []any{q, r, ok}, []any{-3, -1, true})
q, r, ok = divmod(4, 0)
check("by zero", []any{q, r, ok}, []any{0, 0, false})
== wrong
package main

func divmod(a, b int) (q, r int, ok bool) {
	if b == 0 {
		return
	}
	q, r = a/b, a%b
	return
}
== hint
Test `b == 0` before any division happens, and return early.
== why
An extra `bool` or `error` result is how Go says "this might not work". The caller has to receive it, so the failure is hard to forget.
@end

## Functions are values

You can store a function in a variable, pass it to another function and return it. A function written inside another one can use the outer variables. It holds on to the **variable itself**, not a snapshot of its value, and keeps it alive after the outer function has returned. Such a function is called a **closure**.

@code go A counter factory
`counter(step)` returns a function. Each call of that function adds `step` to a running total and returns it. Two counters must not share a total.
== starter
package main

func counter(step int) func() int {
	return func() int {
		total := 0
		total += step
		return total
	}
}
== solution
package main

func counter(step int) func() int {
	total := 0
	return func() int {
		total += step
		return total
	}
}
== tests
a := counter(2)
b := counter(10)
check("first call", a(), 2)
check("second call", a(), 4)
check("b has its own total", b(), 10)
check("a carries on", a(), 6)
== wrong
package main

var total int

func counter(step int) func() int {
	return func() int {
		total += step
		return total
	}
}
== hint
Where must `total` be declared so that it survives from one call to the next?
== hint
Declare it in `counter`, outside the returned function. Each call of `counter` then makes a new one.
== why
Declared inside the inner function, `total` is new on every call. Declared at the top of the file, it's one variable for all counters. Declared in `counter`, each closure gets its own.
@end

## defer: do this on the way out

`defer` puts a function call aside, to be run when the surrounding **function** ends. You use it to close what you opened, on the line right after opening it, so that no early `return` can skip the closing.

@rule How defer behaves
1. At the `defer` line, the call's **arguments are worked out** and saved. The function itself isn't called yet.
2. The function ends (by `return`, reaching the last brace, or a panic, covered below).
3. The saved calls run, **last one first**.

The end of a loop round or of an `if` block runs nothing.
@end

@walk go Three defers from one loop
== code
package main

import "fmt"

func main() {
	for i := range 3 {
		defer fmt.Println("defer", i)
	}
	fmt.Println("loop done")
}
== step 6 7
| i = 0
| row Waiting stack: Println 0
The first round reaches `defer`. The value of `i`, 0, is saved with the call. Nothing prints.
== step 6 7
| i = 1
| row Waiting stack: Println 0 | Println 1
| ask: The loop's braces close after each round. What has printed so far? :: nothing | defer 0 | defer 0 and defer 1
The loop is a block, not a function, so its closing brace runs no deferred calls.
== step 6 7
| i = 2
| row Waiting stack: Println 0 | Println 1 | Println 2
Three calls are waiting.
== step 9
| i gone
| out: loop done
The last ordinary line runs before any deferred one.
== step 10
| row Waiting stack: Println 0 | Println 1
| out: defer 2
`main` is ending. The newest call runs first, because things opened later often depend on things opened earlier.
== step 10
| row Waiting stack:
| out: defer 1
| out: defer 0
Then the others, newest to oldest.
@end

Rule 1 has a twist. Guess both lines.

@predict go
package main

import "fmt"

func main() {
	x := 1
	defer func() {
		fmt.Println("closure sees", x)
	}()
	defer fmt.Println("argument was", x)
	x = 2
}
== options
argument was 1\nclosure sees 2
argument was 2\nclosure sees 2
closure sees 1\nargument was 1
== output
argument was 1
closure sees 2
== why
The `Println` call had its argument, `x`, read at the `defer` line, when it was 1. The closure has no arguments. It reads the variable `x` when it finally runs, and by then it holds 2.
== step 6
| x = 1
`x` starts at 1.
== step 7 8 9
| row Waiting stack: closure
The whole `func() { ... }()` is saved. Its body hasn't run, so it hasn't looked at `x`.
== step 10
| row Waiting stack: closure | Println "argument was" 1
`x` is read now, for the argument.
== step 11
| x = 2
The variable changes. The saved argument doesn't.
== step 12
| row Waiting stack:
| out: argument was 1
| out: closure sees 2
Newest first. The closure reads `x` only at this moment.
@end

## panic, briefly

Some mistakes can't be handled, such as reading position 10 of a three-item list. Go then **panics**: it stops what it's doing, runs the deferred calls on the way out, and crashes with a message. You can call `panic("...")` yourself, and a deferred function can call `recover()` to stop the crash. Ordinary failures don't use this. They're returned as values, and lesson 7 covers both.

@why Why it's so plain
One loop keyword and a `switch` that doesn't fall through mean there are fewer ways to write the same thing, and fewer traps when reading someone else's code. Per-round loop variables came later. Before Go 1.22 the whole loop shared one variable, and closures made in a loop all saw its final value. That mistake reached real production systems, so the language changed. Code asks for the new behaviour by declaring `go 1.22` or later in its `go.mod` file, the file that describes a project.
@end

@code go Work out a postfix sum
In **postfix** notation the operator comes after its two numbers: `"3 4 + 2 *"` means (3 + 4) * 2. Read the words from left to right. A number goes on a stack. An operator takes the top two numbers off and pushes the result. Return the final number and `true`, or `0, false` if the text is broken: a word that's neither a number nor `+ - *`, too few numbers for an operator, or not exactly one number left.

`strings.Fields(text)` splits on spaces. For a stack of ints: `stack = append(stack, n)` pushes, `stack[len(stack)-1]` is the top, and `stack = stack[:len(stack)-1]` removes it.
== starter
package main

func eval(text string) (int, bool) {
	stack := []int{}
	return len(stack), false
}
== solution
package main

import (
	"strconv"
	"strings"
)

func eval(text string) (int, bool) {
	stack := []int{}
	for _, word := range strings.Fields(text) {
		switch word {
		case "+", "-", "*":
			if len(stack) < 2 {
				return 0, false
			}
			a, b := stack[len(stack)-2], stack[len(stack)-1]
			stack = stack[:len(stack)-2]
			switch word {
			case "+":
				stack = append(stack, a+b)
			case "-":
				stack = append(stack, a-b)
			case "*":
				stack = append(stack, a*b)
			}
		default:
			n, err := strconv.Atoi(word)
			if err != nil {
				return 0, false
			}
			stack = append(stack, n)
		}
	}
	if len(stack) != 1 {
		return 0, false
	}
	return stack[0], true
}
== tests
run := func(s string) []any {
	n, ok := eval(s)
	return []any{n, ok}
}
check("one sum", run("3 4 +"), []any{7, true})
check("two steps", run("3 4 + 2 *"), []any{14, true})
check("order matters for minus", run("10 3 -"), []any{7, true})
check("negative numbers", run("-4 6 *"), []any{-24, true})
check("too few numbers", run("1 +"), []any{0, false})
check("leftovers", run("1 2"), []any{0, false})
check("a bad word", run("2 x +"), []any{0, false})
check("empty", run(""), []any{0, false})
== wrong
package main

import (
	"strconv"
	"strings"
)

func eval(text string) (int, bool) {
	stack := []int{}
	for _, word := range strings.Fields(text) {
		n, err := strconv.Atoi(word)
		if err == nil {
			stack = append(stack, n)
			continue
		}
		if len(stack) < 2 {
			return 0, false
		}
		a, b := stack[len(stack)-1], stack[len(stack)-2]
		stack = stack[:len(stack)-2]
		switch word {
		case "+":
			stack = append(stack, a+b)
		case "-":
			stack = append(stack, a-b)
		case "*":
			stack = append(stack, a*b)
		default:
			return 0, false
		}
	}
	if len(stack) != 1 {
		return 0, false
	}
	return stack[0], true
}
== hint
Use a `switch word`. The three operators can share one case, and `default` handles numbers.
== hint
The number on top is the **right** side. For `10 3 -`, the top is 3 and the answer is 10 - 3.
== hint
`strconv.Atoi` returns an error for a word that isn't a number. Check the stack's length twice: before each operator, and at the end.
== why
Every way the input can be wrong has its own check, and each one returns early. That's the usual shape of a Go function: deal with the failure, return, and keep the successful path unindented.
@end

@ask
? Can I break out of two loops at once?
Yes. Put a label before the outer loop (`rows:`) and write `break rows`. `continue rows` works the same way.
? Does `break` inside a `switch` leave the loop around it?
No. It leaves the `switch` only. Use a label if you mean the loop.
? Do I pay for `defer`?
A little, and far less than closing a file or unlocking a lock costs anyway. Use it unless a measurement says otherwise. Inside a long loop, move the body into its own function so the deferred calls run each round.
@end

@card When do deferred calls run? :: When the surrounding function ends, last one first. A closing brace of a loop or if runs none.
@card When are a deferred call's arguments worked out? :: At the defer line. A deferred closure reads variables later, when it runs.
@card Does a Go <code>case</code> fall into the next one? :: No. It stops by itself unless you write <code>fallthrough</code>.
