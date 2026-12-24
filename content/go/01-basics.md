---
title: Go in one sitting
goal: Read and write basic Go, and make friends with a strict compiler.
min: 10
---
Go was built at Google for big teams writing servers. It leaves things out on purpose, so most Go code looks alike and you can read a stranger's quickly.

@predict go
package main

import "fmt"

func main() {
	count := 3
	fmt.Println(count / 2)
	name := "Go"
	fmt.Println("hi")
}
== options
1\nhi
declared and not used: name
1.5\nhi
== output
declared and not used: name
== why
An unused variable is an **error**, not a warning. It's annoying for a day, and then you notice how clean everyone's code is. (Without that line it prints 1: whole numbers divide to whole numbers.)
@end

```go
var total int          // zero value: 0. Text starts as "", pointers as nil
price := 9.5           // := declares and works out the type
const max = 10

for i := 0; i < 3; i++ { }      // the only loop keyword is for
for total < 100 { total += 10 } // for as "while"
if n := len("abc"); n > 2 { }   // a name that lives only inside the if
```

@code go FizzBuzz, the strict way
Return `"Fizz"` for multiples of 3, `"Buzz"` for multiples of 5, `"FizzBuzz"` for both, and otherwise the number as text.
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
A `switch` with nothing after it picks the first true case. Which case has to come first?
== why
Go's `switch` stops by itself after a match. There's no `break` to forget.
@end

@quiz `string(65)` in Go gives…
- `"65"` | That's `strconv.Itoa(65)`.
+ `"A"` | Right. It turns the number into the character with that code. The checker tools warn about it.
- A compile error | It compiles, which is what makes it a trap.

@end

@ask
? Where are my exceptions?
Go doesn't use them for ordinary failure. Functions return an error as an extra value. That gets its own station.
? Why do some names start with a capital?
A capital letter makes a name visible outside its package. `Println` is public, and `println` would be private.
? Tabs or spaces?
`gofmt` decides, and everyone uses it. The argument is over.
@end

@card What does Go do with an unused variable? :: It refuses to compile.
@card What is a zero value? :: What a variable holds before you set it: 0, "", false or nil.
