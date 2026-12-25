---
title: Structs and interfaces
goal: Attach behaviour to data, and accept anything that behaves the right way.
min: 11
---
@predict go
package main

import "fmt"

type Counter struct{ n int }

func (c Counter) Up()    { c.n++ }
func (c *Counter) UpP()  { c.n++ }

func main() {
	c := Counter{}
	c.Up()
	c.Up()
	c.UpP()
	fmt.Println(c.n)
}
== output
1
== why
`Up` receives a **copy**, so its change is thrown away. `UpP` receives a pointer (`*Counter`) and changes the real one. If a method changes the struct, use a pointer receiver.
@end

An **interface** lists methods. Any type with those methods fits, automatically. Nothing has to announce it.

```go
type Shape interface{ Area() float64 }

type Square struct{ Side float64 }
func (s Square) Area() float64 { return s.Side * s.Side }   // Square is now a Shape
```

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
== hint
Put the method's signature in the interface, then write one method for each type.
== hint
`amount*2/100` multiplies first. `2/100` alone is 0 in whole numbers.
== why
Go's advice: **accept interfaces, return structs**, and keep interfaces tiny. The most useful one in the language, `io.Reader`, has a single method.
@end

@quiz Your function only needs to save a file. What should it accept?
- `*PostgresStore` | Now tests need a real database.
+ An interface with just `Save(name string, data []byte) error` | Right. The real store fits it, and so does a three-line fake in your tests.
- `any` | You'd have to check the type inside, and lose the compiler's help.

@end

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
== hint
`switch x := v.(type) { case string: ... }`. Inside each case, `x` has that type.
== hint
`len("é")` is 2, because it counts bytes. Convert to `[]rune` first to count characters.
== why
This is a type switch. You'll need it rarely: if you write many, an interface method is probably missing.
@end

@ask
? Value or pointer receiver?
Pointer if the method changes the struct or the struct is large. Then use pointers for all its methods, to stay consistent.
? Is there inheritance?
No. You embed one struct in another and its methods come along. That's composition.
@end

@card How does a type implement an interface in Go? :: By having the methods. There's no "implements" keyword.
@card A method changes a field but nothing happens. Why? :: It has a value receiver, so it changed a copy. Use a pointer receiver.
