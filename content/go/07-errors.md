---
title: Errors are values
goal: Add context to errors and test for them through the layers.
min: 28
---
@predict go
package main

import (
	"fmt"
	"strconv"
)

func main() {
	n, err := strconv.Atoi("12x")
	fmt.Println(n, err != nil)
}
== output
0 true
== why
The function returns two things, a result and an error. `"12x"` isn't a number, so `err` isn't `nil` and the 0 means nothing.
@end

Go has no exceptions for ordinary failures. A function that can fail returns an **error** as its last result, and the caller looks at it at once. `error` is an interface with one method:

```go
type error interface{ Error() string }
```

So an error is a value. You can store it, compare it, put it in a slice, or give it fields of your own.

```go
data, err := load(path)
if err != nil {
	return fmt.Errorf("loading config: %w", err)
}
```

@why Why not exceptions
An exception jumps out of a function from lines that don't show it can happen, to a handler that may be far away. Go's designers found that this ties control flow to error handling in convoluted ways, and tempts people to treat ordinary failures, like a missing file, as exceptional. Returning a value keeps every exit visible. The cost is the repeated `if err != nil`. The Go team has looked at shorter syntax several times and has stopped pursuing it for now.
@end

## Adding context

`not found` alone doesn't tell you what was missing or what the program was doing. `fmt.Errorf` builds a new error with your words, and the verb `%w` **wraps** the old one inside it.

@rule Making and testing errors
| Code | What it does |
|---|---|
| `errors.New("not found")` | a new error value, distinct from every other |
| `fmt.Errorf("open %s: %w", name, err)` | new message, and `err` stays reachable inside |
| `fmt.Errorf("open %s: %v", name, err)` | same text, but `err` is **not** reachable |
| `errors.Is(err, target)` | is `target` anywhere in the chain of wrapped errors? |
| `errors.AsType[*MyErr](err)` | the first `*MyErr` in the chain, and `true`, or `false` |
| `errors.Join(a, b)` | one error holding several; nil ones are dropped |

Messages start in lower case and have no full stop, because they get glued into longer ones.
@end

A named error value made with `errors.New`, such as `var ErrNotFound = errors.New("not found")`, is called a **sentinel**. Callers test for it to decide what to do.

@walk go Three layers
== code
package main

import (
	"errors"
	"fmt"
)

var ErrNotFound = errors.New("not found")

func read() error { return ErrNotFound }
func load() error { return fmt.Errorf("read user: %w", read()) }
func start() error { return fmt.Errorf("start: %w", load()) }

func main() {
	err := start()
	fmt.Println(err)
	fmt.Println(err == ErrNotFound)
	fmt.Println(errors.Is(err, ErrNotFound))
}
== step 10
| chain = ErrNotFound
The innermost layer returns the sentinel itself.
== step 11
| chain = "read user" -> ErrNotFound
`load` makes a new error that holds the sentinel.
== step 12
| chain = "start" -> "read user" -> ErrNotFound
`start` wraps once more. Each layer adds what **it** was doing.
== step 16
| out: start: read user: not found
The message reads from the outside in, like a trail.
== step 17
| ask: What does err == ErrNotFound give? :: false | true
| out: false
`==` compares only the outer value, which is the error `start` made.
== step 18
| out: true
`errors.Is` compares, unwraps one layer, and compares again until it finds the target or runs out.
@end

@predict go
package main

import (
	"errors"
	"fmt"
)

var ErrFull = errors.New("full")

func main() {
	a := fmt.Errorf("save: %w", ErrFull)
	b := fmt.Errorf("save: %v", ErrFull)
	fmt.Println(errors.Is(a, ErrFull), errors.Is(b, ErrFull))
	fmt.Println(a.Error() == b.Error(), errors.Is(errors.New("full"), ErrFull))
}
== output
true false
true false
== why
`%v` copies only the text, so `b` holds nothing to unwrap. The two messages are equal as strings. A second `errors.New("full")` is a different value, however it reads.
@end

That makes `%w` a promise. Once callers test for an error you wrapped, removing it breaks them. Use `%v` when the inner error is a detail you may change.

@fill go Keep the cause reachable
== code
package main

import (
	"errors"
	"fmt"
)

var ErrEmpty = errors.New("empty cart")

func checkout(items int) error {
	if items == 0 {
		return fmt.Errorf("checkout: [[%w]]", ErrEmpty)
	}
	return nil
}

func main() {
	err := checkout(0)
	fmt.Println(err)
	fmt.Println(errors.[[Is]](err, ErrEmpty))
}
== output
checkout: empty cart
true
== why
`%w` keeps the sentinel inside, and `Is` finds it.
@end

@code go Look it up, or say why not
`Find` returns the age for a name. If it's missing, return an error that wraps `ErrNotFound` and mentions the name. `Greet` uses `Find`, returns `"stranger"` when the person isn't found, and passes other errors on.
== starter
package main

import "errors"

var ErrNotFound = errors.New("not found")

func Find(ages map[string]int, name string) (int, error) {
	return ages[name], nil
}

func Greet(ages map[string]int, name string) (string, error) {
	return name, nil
}
== solution
package main

import (
	"errors"
	"fmt"
)

var ErrNotFound = errors.New("not found")

func Find(ages map[string]int, name string) (int, error) {
	age, ok := ages[name]
	if !ok {
		return 0, fmt.Errorf("find %q: %w", name, ErrNotFound)
	}
	return age, nil
}

func Greet(ages map[string]int, name string) (string, error) {
	_, err := Find(ages, name)
	if errors.Is(err, ErrNotFound) {
		return "stranger", nil
	}
	if err != nil {
		return "", err
	}
	return name, nil
}
== tests
import (
	"errors"
	"strings"
)
m := map[string]int{"Asha": 0}
a, err := Find(m, "Asha")
check("a zero age is still found", a == 0 && err == nil, true)
_, err = Find(m, "Bo")
check("wraps ErrNotFound", errors.Is(err, ErrNotFound), true)
check("says who", err != nil && strings.Contains(err.Error(), "Bo"), true)
g, err := Greet(m, "Bo")
check("greets a stranger", g == "stranger" && err == nil, true)
g, _ = Greet(m, "Asha")
check("greets Asha", g, "Asha")
== wrong
package main

import (
	"errors"
	"fmt"
)

var ErrNotFound = errors.New("not found")

func Find(ages map[string]int, name string) (int, error) {
	age, ok := ages[name]
	if !ok {
		return 0, fmt.Errorf("find %q: %w", name, ErrNotFound)
	}
	return age, nil
}

func Greet(ages map[string]int, name string) (string, error) {
	_, err := Find(ages, name)
	if err == ErrNotFound {
		return "stranger", nil
	}
	if err != nil {
		return "", err
	}
	return name, nil
}
== hint
Use `age, ok := ages[name]` to tell "missing" from "zero".
== hint
Compare with `errors.Is(err, ErrNotFound)`. A plain `==` fails, because the error has been wrapped.
== why
`Find` adds context, so `Greet` has to look through it.
@end

## Errors that carry data

Sometimes the caller needs details, such as which field was wrong. Make a struct type with an `Error` method, and pull it back out with `errors.AsType`, added in Go 1.26. In older code you'll see `errors.As`, which fills a variable you pass in.

@code go Which field?
`CheckAge` returns a `*FieldError` with `Field` set to `"age"` when the age is below 0. `BadField` returns the field name from any error that has a `*FieldError` somewhere in its chain, and `""` otherwise.
== starter
package main

type FieldError struct{ Field string }

func (e *FieldError) Error() string { return "bad field " + e.Field }

func CheckAge(age int) error {
	return nil
}

func BadField(err error) string {
	return ""
}
== solution
package main

import "errors"

type FieldError struct{ Field string }

func (e *FieldError) Error() string { return "bad field " + e.Field }

func CheckAge(age int) error {
	if age < 0 {
		return &FieldError{"age"}
	}
	return nil
}

func BadField(err error) string {
	if fe, ok := errors.AsType[*FieldError](err); ok {
		return fe.Field
	}
	return ""
}
== tests
import (
	"errors"
	"fmt"
)
check("a good age", CheckAge(30) == nil, true)
check("a bad age", BadField(CheckAge(-1)), "age")
check("through wrapping", BadField(fmt.Errorf("signup: %w", CheckAge(-1))), "age")
check("another error", BadField(errors.New("x")), "")
check("no error", BadField(nil), "")
== wrong
package main

type FieldError struct{ Field string }

func (e *FieldError) Error() string { return "bad field " + e.Field }

func CheckAge(age int) error {
	if age < 0 {
		return &FieldError{"age"}
	}
	return nil
}

func BadField(err error) string {
	if fe, ok := err.(*FieldError); ok {
		return fe.Field
	}
	return ""
}
== hint
A type assertion only looks at the outer error.
== hint
`fe, ok := errors.AsType[*FieldError](err)` searches the whole chain.
== why
`Is` asks "is it this value?". `AsType` asks "is there one of this type?" and hands it to you.
@end

## Handle it once

Each error should be handled in one place: log it, recover from it, or return it. Doing two, such as logging and returning, prints the same failure again at every layer.

@spot go The program carries on with a half-read configuration. Which line lets it?
== code
func setup(path string) (Config, error) {
	data, err := os.ReadFile(path)  ~~ the error is captured here
	if err != nil {
		return Config{}, fmt.Errorf("setup: %w", err)  ~~ adds context and returns once
	}
	cfg, _ := parse(data)  //!!
	return cfg, nil  ~~ fine, if cfg can be trusted
}
== why
`_` throws the parse error away, and `setup` then reports success. Ignore an error only when you can say why it can't matter.
@end

@quiz When is `panic` right?
- When a file is missing | That's an expected failure. Return an error.
+ When the program has a bug and can't sensibly go on | Right. For example, a situation your own code promised was impossible.
- When the user types something wrong | Return an error, and show them a message.
@end

A panic can be stopped with `recover`, which only works inside a deferred function in the **same goroutine** (lesson 9) as the panic. Servers use it so that one bad request doesn't end the whole program. It isn't a general catch.

@code go Report every problem
`Validate` checks a sign-up form. An empty name fails with `ErrName`, and a password shorter than 8 bytes fails with `ErrShort`. Return **all** the failures in one error, or `nil` when there are none.
== starter
package main

import "errors"

var ErrName = errors.New("name is empty")
var ErrShort = errors.New("password too short")

func Validate(name, password string) error {
	return nil
}
== solution
package main

import "errors"

var ErrName = errors.New("name is empty")
var ErrShort = errors.New("password too short")

func Validate(name, password string) error {
	var problems []error
	if name == "" {
		problems = append(problems, ErrName)
	}
	if len(password) < 8 {
		problems = append(problems, ErrShort)
	}
	return errors.Join(problems...)
}
== tests
import "errors"
check("all good", Validate("Asha", "long enough") == nil, true)
e := Validate("", "abc")
check("has the name problem", errors.Is(e, ErrName), true)
check("and the password problem", errors.Is(e, ErrShort), true)
e = Validate("Asha", "abc")
check("only what failed", errors.Is(e, ErrShort) && !errors.Is(e, ErrName), true)
== wrong
package main

import "errors"

var ErrName = errors.New("name is empty")
var ErrShort = errors.New("password too short")

func Validate(name, password string) error {
	if name == "" {
		return ErrName
	}
	if len(password) < 8 {
		return ErrShort
	}
	return nil
}
== hint
Don't return at the first failure. Collect them in a slice.
== hint
`errors.Join(problems...)` returns `nil` when the slice is empty.
== why
A person filling in a form wants every mistake at once. `errors.Is` searches each branch of a joined error.
@end

@ask
? Do I have to wrap at every level?
Wrap when you can add something the reader needs, such as which file or which user. A bare `return err` is fine when you can't.
? Can I ignore an error?
With `_`, yes, and the reader sees you did it on purpose. Do it rarely.
@end

@card What does <code>%w</code> do in <code>fmt.Errorf</code>? :: Wraps the original error, so <code>errors.Is</code> and <code>errors.AsType</code> can find it.
@card <code>errors.Is</code> or <code>errors.AsType</code>? :: <code>Is</code> looks for a particular value. <code>AsType</code> looks for a type and gives you it.
