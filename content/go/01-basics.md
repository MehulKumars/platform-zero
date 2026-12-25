---
title: Types, values and a strict compiler
goal: Declare values and convert between them without surprises.
min: 30
---
You can already program, so most of Go will look familiar. What catches people in the first week is how little Go guesses on their behalf. Here's a complete program. Read it and commit to an answer.

@predict go What happens when you run this?
package main

import "fmt"

func main() {
	price := 7
	tip := 2
	fmt.Println(price / 2)
}
== options
3.5
3
declared and not used: tip
== output
declared and not used: tip
== why
It never runs. A variable you declare inside a function and don't use is a **compile error**, and the compiler refuses to build the program. Delete the `tip` line and it prints 3, for a reason you'll meet soon.
@end

## The parts of a program

Every Go file starts by naming its **package**, which is a group of files that belong together. A program you can run has `package main` and a function `func main()`, where it starts. `import` brings in other packages: `fmt` is the one for formatted printing.

Names carry a rule with them. `fmt.Println` has a capital P, and that capital is what makes it usable from outside `fmt`. A name starting with a capital letter is **exported**. A name starting with a small letter is private to its package.

Unused imports are errors too, like unused variables. Go was designed for large programs built by large teams, where an unused import makes every build slower and an unused variable is often a typo or a half-finished change. A warning can be ignored for years, so there's no warning, only an error.

Layout isn't yours to argue about either. A tool called `gofmt` formats everyone's code the same way. You also write no semicolons, because the compiler adds them at line ends. That's why `{` must sit on the same line as `func main()`: on the next line, a semicolon would already have ended the statement.

## Declaring a value

There are two main ways to make a variable.

```go
var total int      // a name and a type. It starts as 0
var city = "Pune"  // the type is worked out: string
count := 3         // short form: declare and work out the type
```

The `:=` form only works inside functions. A variable never holds rubbish: if you give no value, it gets its type's **zero value**.

@predict go
package main

import "fmt"

func main() {
	var seats int
	var rating float64
	var open bool
	var name string
	fmt.Println(seats, rating, open)
	fmt.Printf("%q\n", name)
}
== output
0 0 false
""
== why
Numbers start at 0, `bool` at `false` and a string at `""`, the empty string. `Printf` with `%q` prints a string in quotes, so you can see that it's there and empty. There's no "undefined" in Go. Pointers, slices and maps, which come later, start as `nil`, Go's word for "nothing here".
@end

@rule What := does
1. It needs **at least one new name** on the left.
2. A name already declared in the **same block** is reused: it gets a new value.
3. A name declared in an **outer block** is not reused. `:=` makes a second variable with the same name, which lasts until the inner block ends.

A **block** is what's between `{` and `}`. `=` never declares anything: it only changes a variable that exists.
@end

Rule 3 is called **shadowing**, and it causes real bugs, because the code looks like an update.

@spot go Orders over 100 get 10 off. The final total ignores them. Which line is to blame?
== code
total := 0  ~~ declares the running total once, before the loop
for _, p := range prices {  ~~ visits each price, and _ throws away the position
	if p > 100 {
		total := total + p - 10  //!!
		fmt.Println("running total", total)
	} else {
		total = total + p  ~~ = changes the outer variable, which is right
	}
}
fmt.Println(total)  ~~ prints the outer variable faithfully
== why
The `:=` inside the `if` is in an inner block, so it makes a new `total` that dies at the closing brace. It even reads the outer one on the right side, which makes it look correct. The compiler doesn't complain, because the new variable is used by the `Println`. The fix is `=`.
@end

## Types don't mix

The types you'll use most:

| Type | Holds |
|---|---|
| `bool` | `true` or `false` |
| `int` | a whole number, 64 bits on current desktop and server machines |
| `int8`, `int16`, `int32`, `int64`, `uint8` and so on | whole numbers of a fixed size; `u` means no negatives |
| `float64` | a number with a fraction |
| `string` | text |
| `byte` | another name for `uint8` |
| `rune` | another name for `int32`, used for one character's number |

Go never converts one numeric type into another for you. `n + 0.5`, where `n` is an `int` variable, doesn't compile. You write the conversion as a type name with brackets: `float64(n)`.

@why Why there's no automatic conversion
C converts between number types silently, with rules about size and sign that few people can recite. The results caused confusion and bugs, and behaved differently between machines. Go's designers chose to make you say what you mean. You type a little more, and when a fraction gets cut off or a big number gets squeezed into a small type, you can see the line that asked for it.
@end

Plain numbers written in your code are an exception that looks like conversion and isn't. `3`, `2.5` and `const max = 10` are **untyped constants**. They're exact, and they take a type only when they land somewhere that needs one. In `var x float64 = 3`, the `3` becomes a `float64`. With nothing to guide it, a whole constant becomes `int` and a decimal one `float64`.

Division shows why this matters. Between two whole numbers, `/` gives a whole number and throws the fraction away, rounding **toward zero**: `7 / 2` is 3 and `-7 / 2` is -3.

@walk go What 1/2*4.0 comes to
All three are constants. `*` and `/` rank equally, so the left one goes first.
== step
| expr: 1/2*4.0
Before guessing, look at the first pair only. `1` and `2` are both whole constants.
== step
| ask: What does 1/2 give here? :: 0 | 0.5 | a compile error
| expr: «0»*4.0
Two whole constants divide the whole-number way, so the half is thrown away. The `4.0` on the right hasn't been looked at yet.
== step
| expr: «0.0»
Now a whole 0 meets `4.0`. The result is a decimal constant, but the fraction is already gone. Writing `1.0/2*4.0` gives 2.
@end

@predict go
package main

import "fmt"

func main() {
	a, b := 17, 5
	fmt.Println(a/b, a%b, -a/b)
	fmt.Println(float64(a/b), float64(a)/float64(b))
	var small int8 = 127
	small++
	fmt.Println(small)
}
== output
3 2 -3
3 3.4
-128
== why
`%` is the remainder. `float64(a/b)` converts **after** the division has already lost the fraction, so convert each side first. The last line is **overflow**: an `int8` stops at 127, and going past it wraps round to the lowest value, with no error.
== step 7
| a/b = 3
| a%b = 2
| -a/b = -3
| out: 3 2 -3
17 is 3 fives and 2 left over. `-17/5` is -3.4, cut toward zero.
== step 8
| out: 3 3.4
The brackets decide what gets converted: the finished answer, or each number before dividing.
== step 10
| small = -128
| out: -128
The 8 bits roll over like a car's distance counter.
@end

@fill go A class average. Make it print 72.6
== code
package main

import "fmt"

func main() {
	total := 363
	students := 5
	average := [[float64(total)]] / [[float64(students)]]
	rounded := [[int]](average)
	fmt.Println(average, rounded)
}
== output
72.6 72
== why
Both sides of `/` must be `float64`. Converting a `float64` back with `int(...)` cuts off the fraction: it doesn't round to the nearest.
@end

## Which operator goes first

@rule The five levels of two-sided operators
| Level | Operators |
|---|---|
| 5 (first) | `*` `/` `%` `<<` `>>` `&` `&^` |
| 4 | `+` `-` `\|` `^` |
| 3 | `==` `!=` `<` `<=` `>` `>=` |
| 2 | `&&` |
| 1 (last) | `\|\|` |

Operators on the same level go left to right. One-sided operators, such as `-x` and `!ok`, go before all of these.
@end

@quiz `<<` moves a number's bits to the left, so `1 << 2` is 4. What is `1 << 2 + 1` in Go?
- 8 | That's the answer in C, Java and JavaScript, where `+` goes first. In Go, `<<` is on the higher level.
+ 5 | `<<` is on level 5, with `*`. So it's `(1 << 2) + 1`.
- It doesn't compile | It does. Both are whole constants. Brackets would still help the next reader.
@end

## Text is bytes

A Go string is a read-only row of **bytes**. It usually holds UTF-8, the standard way of writing text as bytes, where an English letter takes one byte and most other characters take two to four.

@walk text What's inside "héllo"
== step
| row bytes: h | é (1st half) | é (2nd half) | l | l | o
Five characters are stored as six bytes, because `é` needs two.
== step
| len("héllo") = 6
| ask: What is "héllo"[1]? :: the number 195, one byte of é | the character é | the character e
`len` counts bytes. It doesn't decode anything.
== step
| "héllo"[1] = 195
Indexing gives one `byte`, a number. Here it's the first half of `é`, which means nothing on its own.
== step
| row runes: h | é | l | l | o
A `for _, r := range s` loop decodes as it goes and hands you one `rune` per character, five in all. `[]rune(s)` turns the whole string into that row.
@end

`string(65)` is `"A"`, the character numbered 65. That's rarely what you want, and `go vet`, a checking tool that ships with Go, warns about it. For the digits, use the `strconv` package: `strconv.Itoa(65)` is `"65"`, and `strconv.Atoi("65")` goes the other way. `Atoi` gives back two things, a number and an error that is `nil` when all went well.

A function names each parameter's type after it, and the result's type after the brackets:

```go
func half(n int) string {
	return strconv.Itoa(n / 2)
}
```

@code go A clock for seconds
Turn a number of seconds into `h:mm:ss`. Minutes and seconds always have two digits. `fmt.Sprintf` builds a string the way `Printf` prints: `%d` is a whole number, and `%02d` pads it with a zero to two digits.
== starter
package main

func clock(total int) string {
	return ""
}
== solution
package main

import "fmt"

func clock(total int) string {
	h := total / 3600
	m := total % 3600 / 60
	s := total % 60
	return fmt.Sprintf("%d:%02d:%02d", h, m, s)
}
== tests
check("zero", clock(0), "0:00:00")
check("a bit over a minute", clock(65), "0:01:05")
check("over an hour", clock(3725), "1:02:05")
check("a long day", clock(36000+59), "10:00:59")
== wrong
package main

import "fmt"

func clock(total int) string {
	return fmt.Sprintf("%d:%02d:%02d", total/3600, total/60, total%60)
}
== wrong
package main

import "fmt"

func clock(total int) string {
	return fmt.Sprintf("%d:%d:%d", total/3600, total%3600/60, total%60)
}
== hint
There are 3600 seconds in an hour. Whole-number division gives the full hours.
== hint
For minutes, first remove the full hours with `%`, then divide by 60.
== why
Truncating division and `%` are a pair: one gives how many full groups fit, the other what's left over.
@end

@code go Letters, bytes and backwards
Return three things about a string: how many **letters** it has, how many **bytes** it takes, and the string written backwards, character by character. `unicode.IsLetter(r)` says whether a rune is a letter. `string(r)` turns one rune back into text, and `+` joins strings.
== starter
package main

func study(s string) (int, int, string) {
	letters := 0
	backwards := ""
	return letters, 0, backwards
}
== solution
package main

import "unicode"

func study(s string) (int, int, string) {
	letters := 0
	backwards := ""
	for _, r := range s {
		if unicode.IsLetter(r) {
			letters++
		}
		backwards = string(r) + backwards
	}
	return letters, len(s), backwards
}
== tests
l, b, r := study("go 1!")
check("letters only", l, 2)
check("plain bytes", b, 5)
check("plain backwards", r, "!1 og")
l, b, r = study("été")
check("accented letters count once", l, 3)
check("but take more bytes", b, 5)
check("backwards keeps é whole", r, "été")
_, _, r = study("añb")
check("ñ survives", r, "bña")
== wrong
package main

import "unicode"

func study(s string) (int, int, string) {
	letters := 0
	backwards := ""
	for i := 0; i < len(s); i++ {
		if unicode.IsLetter(rune(s[i])) {
			letters++
		}
		backwards = string(s[i]) + backwards
	}
	return letters, len(s), backwards
}
== hint
One `for _, r := range s` loop can do both the counting and the reversing. Which of the three answers needs no loop at all?
== hint
To reverse, put each new character **in front of** what you have: `backwards = string(r) + backwards`.
== why
`range` over a string works in runes, and `len` works in bytes. Choosing the right one of the two is most of handling text in Go. (Some characters on screen, such as some emoji and accent combinations, are made of several runes, and reversing runes would still split those.)
@end

@ask
? Can I switch the unused-variable error off while I'm experimenting?
No. Write `_ = tip` to use it for now, or delete the line. `_` is the blank name: anything assigned to it is thrown away.
? `int` or `int64` for ordinary counting?
`int`. It's what `len` returns and what the standard library expects. Pick a sized type when a file format or a memory limit asks for it.
? Is there a ternary `a ? b : c`?
No. The designers had seen it used to build unreadable expressions, so you write an `if`.
@end

@card What happens to a local variable you never use in Go? :: The program doesn't compile. The same goes for an unused import.
@card What is <code>len("é")</code>, and why? :: 2. <code>len</code> counts bytes, and é takes two bytes in UTF-8.
@card What does <code>:=</code> do to a name from an outer block? :: It makes a new variable that shadows it. Use <code>=</code> to change the outer one.
@card <code>float64(7/2)</code> gives what? :: 3. The whole-number division happens first, then the conversion.
