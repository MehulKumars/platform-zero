---
title: Errors are values
goal: Return errors with context, and check for a particular one further up.
min: 9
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
The function returns two things: a result and an error. When `err` isn't `nil`, don't trust the result.
@end

You'll write this shape a thousand times. It's repetitive on purpose, because every place that can fail is visible.

```go
data, err := load(path)
if err != nil {
	return fmt.Errorf("loading config: %w", err)
}
```

`%w` **wraps** the old error inside a new message. The final text reads like a trail: `starting server: loading config: file not found`.

@code go Look it up, or say why not
`Find` returns the age for a name. If it's missing, return an error that wraps `ErrNotFound` and mentions the name. `Greet` uses `Find`, and returns `"stranger"` when the person isn't found, but passes other errors on.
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
== hint
Use `age, ok := ages[name]` to tell "missing" from "zero".
== hint
Compare with `errors.Is(err, ErrNotFound)`. A plain `==` fails, because the error has been wrapped.
== why
`errors.Is` looks through every layer of wrapping. Its partner, `errors.As`, pulls out an error of a certain type.
@end

@predict go
package main

import "fmt"

func main() {
	defer fmt.Println("closed")
	defer fmt.Println("flushed")
	fmt.Println("working")
}
== output
working
flushed
closed
== why
`defer` runs a call when the function ends, last one first. Put `defer f.Close()` right after opening, and no early `return` can make you forget.
@end

@quiz When is `panic` right?
- When a file is missing | That's an expected failure. Return an error.
+ When the program has a bug and can't sensibly go on | Right. For example, a situation your own code promised was impossible.
- When the user types something wrong | Return an error, and show them a message.

@end

@ask
? Isn't `if err != nil` everywhere ugly?
Many people think so at first. In return, you can read any Go function and see exactly what happens when each step fails.
? Can I ignore an error?
With `_ =`, yes, and the reader sees you did it on purpose. Do it rarely.
@end

@card What does <code>%w</code> do in <code>fmt.Errorf</code>? :: Wraps the original error, so <code>errors.Is</code> can still find it inside the new message.
