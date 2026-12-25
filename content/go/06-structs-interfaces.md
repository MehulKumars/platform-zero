---
title: Interfaces
goal: Accept anything that behaves the right way, whatever its type.
min: 28
---
You have a function that prints the area of a square. Now you want it to work for circles too, and for shapes nobody has written yet. A parameter of type `Square` can't do that.

An **interface** is a type that lists methods. Any type that has those methods can be used where the interface is wanted.

@predict go
package main

import "fmt"

type Shape interface{ Area() float64 }

type Square struct{ Side float64 }
type Rect struct{ W, H float64 }

func (s Square) Area() float64 { return s.Side * s.Side }
func (r Rect) Area() float64   { return r.W * r.H }

func main() {
	total := 0.0
	for _, s := range []Shape{Square{3}, Rect{2, 5}} {
		total += s.Area()
	}
	fmt.Println(total)
}
== output
19
== why
The slice holds two different types. Each call to `s.Area()` runs the method of whatever is in `s` at that moment: 9 from the square and 10 from the rectangle.
@end

Neither type says it is a `Shape`. Having the method is enough. A type that fits is said to **satisfy** or **implement** the interface.

@rule Which types satisfy an interface
The methods a value can offer through an interface are its **method set**.

| The value's type | Methods in its set |
|---|---|
| `T` | those declared with receiver `T` |
| `*T` | those with receiver `T` **and** those with receiver `*T` |

A type satisfies an interface when its method set has every method listed, with the same names, parameters and results.
@end

@quiz `func (b *Buffer) Save() error` is the only method of `Buffer`, and `Saver` asks for `Save() error`. Which can be assigned to a `Saver`?
- `Buffer{}` | The set of `Buffer` holds only value-receiver methods, and it has none.
+ `&Buffer{}` | Right. The set of `*Buffer` includes the pointer method.
- Both, because Go takes the address for you | It does that for a direct call on a variable, `b.Save()`. It doesn't do it when storing into an interface.
@end

@why Why a value can't borrow the pointer's methods
When you put a `Buffer` into an interface, the interface holds a **copy**. A pointer method called on that hidden copy would change that copy and leave your `Buffer` as it was, so your `Save` would seem to work and do nothing. The designers chose to reject the assignment instead. The cost is an error message that puzzles people the first time: "method Save has pointer receiver".
@end

Satisfying interfaces without saying so was also a choice. You can describe what you need from a type that already exists, including one from someone else's package, without editing it. The price is that a type can miss a method and nothing complains where the type is declared. This line makes the compiler check it there:

```go
var _ Saver = (*Buffer)(nil)
```

## Keep them small

Define an interface in the code that **uses** it, with only the methods that code calls. The standard library's most used ones are tiny:

| Interface | Method | Who uses it |
|---|---|---|
| `fmt.Stringer` | `String() string` | `fmt.Println` calls it to print your value |
| `error` | `Error() string` | every function that can fail, next lesson |
| `io.Reader` | `Read(p []byte) (int, error)` | anything that takes in bytes |
| `io.Writer` | `Write(p []byte) (int, error)` | anything that sends bytes out |

@code go Pay with anything
Define an interface `Payer` with `Fee(amount int) int`. Give `Card` a 2% fee and `Upi` none. `Total` adds the fee to the amount, for any `Payer`.
== starter
package main

type Payer interface {
}

type Card struct{}
type Upi struct{}

func Total(amount int, p Payer) int {
	return amount
}
== solution
package main

type Payer interface {
	Fee(amount int) int
}

type Card struct{}
type Upi struct{}

func (Card) Fee(amount int) int { return amount * 2 / 100 }
func (Upi) Fee(amount int) int  { return 0 }

func Total(amount int, p Payer) int {
	return amount + p.Fee(amount)
}
== tests
check("card", Total(1000, Card{}), 1020)
check("upi", Total(1000, Upi{}), 1000)
var p Payer = Card{}
check("fits the interface", p.Fee(200), 4)
== wrong
package main

type Payer interface {
	Fee(amount int) int
}

type Card struct{}
type Upi struct{}

func (Card) Fee(amount int) int { return 2 / 100 * amount }
func (Upi) Fee(amount int) int  { return 0 }

func Total(amount int, p Payer) int {
	return amount + p.Fee(amount)
}
== hint
Put the method's signature in the interface, then write one method for each type.
== hint
`amount*2/100` multiplies first. `2/100` alone is 0 in whole numbers.
== why
`Total` never asks which payer it has. A new way to pay is a new type with a `Fee` method, and `Total` stays as it is.
@end

@code go Shout everything
`Upper` is an `io.Writer` that sends everything written to it on to `Out`, in capital letters. `Write` must report how many bytes of the **input** it dealt with, and pass on any error. `bytes.ToUpper(p)` returns a capitalised copy.
== starter
package main

import "io"

type Upper struct {
	Out io.Writer
}

func (u Upper) Write(p []byte) (int, error) {
	return 0, nil
}
== solution
package main

import (
	"bytes"
	"io"
)

type Upper struct {
	Out io.Writer
}

func (u Upper) Write(p []byte) (int, error) {
	if _, err := u.Out.Write(bytes.ToUpper(p)); err != nil {
		return 0, err
	}
	return len(p), nil
}
== tests
import (
	"fmt"
	"strings"
)
var b strings.Builder
n, err := Upper{&b}.Write([]byte("go now"))
check("capitals reach Out", b.String(), "GO NOW")
check("reports the input length", n == 6 && err == nil, true)
fmt.Fprintf(Upper{&b}, " %d times", 2)
check("works with Fprintf", b.String(), "GO NOW 2 TIMES")
== wrong
package main

import (
	"bytes"
	"io"
)

type Upper struct {
	Out io.Writer
}

func (u Upper) Write(p []byte) (int, error) {
	u.Out.Write(bytes.ToUpper(p))
	return 0, nil
}
== hint
Write the capitalised copy to `u.Out` and check the error.
== hint
On success return `len(p), nil`. A writer that returns fewer must also return an error.
== why
`fmt.Fprintf` knows nothing about your type. It asks for an `io.Writer`, and one method made you one.
@end

## Asking what's inside

`any` is the interface with no methods, so every type satisfies it. To use what's inside, you have to ask for its type. `s, ok := v.(string)` is a **type assertion**: `ok` says whether `v` holds a string. Without `ok`, a wrong guess panics. A **type switch** asks about several types at once.

@code go Tell a stranger apart
Return `"text of N letters"` for a string, `"number N"` for an int, and `"unknown"` for anything else.
== starter
package main

func describe(v any) string {
	return "unknown"
}
== solution
package main

import "fmt"

func describe(v any) string {
	switch x := v.(type) {
	case string:
		return fmt.Sprintf("text of %d letters", len([]rune(x)))
	case int:
		return fmt.Sprintf("number %d", x)
	}
	return "unknown"
}
== tests
check("text", describe("hello"), "text of 5 letters")
check("number", describe(7), "number 7")
check("other", describe(2.5), "unknown")
check("counts letters, not bytes", describe("é"), "text of 1 letters")
== wrong
package main

import "fmt"

func describe(v any) string {
	switch x := v.(type) {
	case string:
		return fmt.Sprintf("text of %d letters", len(x))
	case int:
		return fmt.Sprintf("number %d", x)
	}
	return "unknown"
}
== hint
`switch x := v.(type) { case string: ... }`. Inside each case, `x` has that type.
== hint
`len("é")` is 2, because it counts bytes. Convert to `[]rune` first to count characters.
== why
You'll need a type switch rarely. If you write many of them, an interface method is probably missing.
@end

## The nil that isn't nil

An interface value stores two things: the **type** of what's inside, and the **value**. It equals `nil` only when both are empty.

@walk go A nil pointer in an interface
== code
package main

import "fmt"

type MyErr struct{}

func (*MyErr) Error() string { return "boom" }

func check() error {
	var p *MyErr
	return p
}

func main() {
	err := check()
	fmt.Println(err == nil)
}
== step 10
| p = nil pointer
`p` is a pointer that points nowhere.
== step 11
| err type = *MyErr
| err value = nil
Returning `p` as an `error` fills the pair. The type is recorded even though the pointer is empty.
== step 16
| ask: What does err == nil give? :: false | true | a panic
| out: false
`nil` means no type and no value. This pair has a type, so it isn't `nil`.
@end

The fix is to write `return nil` when there's no problem. Don't return a pointer variable that may be nil as an interface.

@code go The validator that always fails
`validate` should return `nil` for a good name. It reports an error for every name. Fix it, keeping `*NameError` for empty names.
== starter
package main

type NameError struct{ Why string }

func (e *NameError) Error() string { return e.Why }

func validate(name string) error {
	var problem *NameError
	if name == "" {
		problem = &NameError{"name is empty"}
	}
	return problem
}
== solution
package main

type NameError struct{ Why string }

func (e *NameError) Error() string { return e.Why }

func validate(name string) error {
	if name == "" {
		return &NameError{"name is empty"}
	}
	return nil
}
== tests
check("a good name gives nil", validate("Asha") == nil, true)
err := validate("")
check("an empty name gives an error", err != nil, true)
_, ok := err.(*NameError)
check("of type *NameError", ok, true)
== wrong
package main

type NameError struct{ Why string }

func (e *NameError) Error() string { return e.Why }

func validate(name string) error {
	var problem *NameError
	if name == "" {
		problem = &NameError{"name is empty"}
		return problem
	}
	return problem
}
== hint
What's in the returned pair when the name is fine?
== hint
Delete the variable. Return the new error inside the `if`, and a bare `nil` after it.
== why
The compiler accepts the broken version, since `*NameError` does satisfy `error`. Only the habit of writing a literal `nil` protects you.
@end

@ask
? Should I define an interface for every struct?
No. Start with the concrete type. Add an interface when a function has a real reason to accept more than one, a fake in a test included.
? Is this like Java's interfaces?
The idea of a list of methods is the same. Go has no `implements`, so the connection is made where the value is used.
@end

@card How does a type implement an interface in Go? :: By having the methods. There's no "implements" keyword.
@card Can a <code>T</code> value satisfy an interface that needs a pointer-receiver method? :: No. Only <code>*T</code> has it in its method set.
@card When is an interface value nil? :: Only when it holds no type and no value. A nil pointer inside makes it non-nil.
