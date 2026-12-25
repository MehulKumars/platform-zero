---
title: Structs, pointers and methods
goal: Choose a value or a pointer for your data and your methods.
min: 28
---
A **struct** is a record: a fixed set of named values, called **fields**, kept together. Here is a bank account, and a function that tries to add money to it.

@predict go Did the money arrive?
package main

import "fmt"

type Account struct {
	Owner   string
	Balance int
}

func pay(a Account) { a.Balance += 100 }

func main() {
	mine := Account{Owner: "Asha", Balance: 50}
	pay(mine)
	fmt.Println(mine.Owner, mine.Balance)
}
== options
Asha 150
Asha 50
Asha 100
== output
Asha 50
== why
`pay` received a **copy** of the whole struct. It added 100 to the copy, and the copy was thrown away when the function returned.
@end

## Making one

You name the type once with `type`, then build values with a **struct literal**. Naming the fields, as in `Account{Owner: "Asha"}`, means the order doesn't matter and any field you leave out gets its zero value. So `var a Account` is a usable account with an empty owner and a balance of 0.

Assigning a struct, passing it to a function and returning it all copy every field. To let someone else change **your** struct, you give them its address.

@rule Values and pointers
| Code | What it means |
|---|---|
| `b := a` | `b` is a new struct with a copy of every field |
| `p := &a` | `p` is a **pointer**: it holds the address of `a` |
| `*p` | the struct that `p` points to |
| `p.Balance` | short for `(*p).Balance`, Go follows the pointer for you |
| `p := &Account{Owner: "Bo"}` | makes a struct and gives you a pointer to it |
| `var p *Account` | a **nil** pointer: reading a field through it panics |

The type `*Account` reads as "pointer to Account". Go has no pointer arithmetic: you can't add 1 to a pointer to reach the next thing in memory.
@end

`new(Account)` does the same as `&Account{}`. Since Go 1.26 you can also give `new` a value, such as `new(42)`, to get a pointer to an `int` holding 42.

Returning the address of a local variable is safe: `return &a` is normal Go. The compiler sees that `a` is still needed after the function ends and keeps it alive.

## Methods

A **method** is a function attached to a type. The extra parameter written before the name is its **receiver**, and it follows the same copying rule as any other parameter.

@walk go A copy and a pointer
== code
package main

import "fmt"

type Counter struct{ n int }

func (c Counter) Up()   { c.n++ }
func (c *Counter) UpP() { c.n++ }

func main() {
	c := Counter{}
	c.Up()
	c.UpP()
	fmt.Println(c.n)
}
== step 11
| c = {n: 0}
No field was given, so `n` starts at its zero value.
== step 12 7
| c = {n: 0}
| copy inside Up = {n: 1}
`Up` has a **value receiver**, `c Counter`. It gets a copy of the struct and raises the copy.
== step 13 8
| copy inside Up gone
| ask: What is c.n after UpP? :: 1 | 0 | 2
| c = {n: 1}
`UpP` has a **pointer receiver**, `c *Counter`. You wrote `c.UpP()`, and Go passed `&c` for you, so the method raised the real `n`.
== step 14
| out: 1
Only the pointer method left a mark.
@end

Go passes `&c` for you only when `c` has an address you could take, such as a variable or a slice element. A value stored in a map has none, so `table["asha"].UpP()` doesn't compile.

@why Why you choose, method by method
Some types are small values that should behave like numbers: a point, a date, an amount of money. Copying them is cheap, and nobody else can change yours behind your back. Others stand for one particular thing, such as an account, where a copy would be a second account that drifts away from the first. Go lets the type's author say which, in the receiver. The price is that you have to look at the receiver to know whether a call can change anything.
@end

Use a pointer receiver when the method changes the struct, when the struct is large, or when its other methods already use pointers. A struct holding a lock (lesson 11) must never be copied, so it needs pointers too.

## What a copy shares

A copy of a struct copies each field as it is. A slice field is a small header that points at an array, so both structs end up pointing at the **same** array.

@predict go
package main

import "fmt"

type Team struct {
	Name    string
	Members []string
}

func main() {
	a := Team{Name: "red", Members: []string{"Ivy", "Ben"}}
	b := a
	b.Name = "blue"
	b.Members[0] = "Cy"
	fmt.Println(a.Name, a.Members[0])
}
== options
red Ivy
red Cy
blue Cy
== output
red Cy
== why
`Name` was copied, so changing `b.Name` leaves `a` alone. `Members` was copied too, but what got copied is the pointer to the array, the length and the capacity. Writing to element 0 writes into the array both share. This is called a **shallow copy**. `slices.Clone(a.Members)` would give `b` its own.
@end

The same rule explains a mistake almost everyone makes with `range`.

@spot go Nobody's balance goes up. Which line is at fault?
== code
type Account struct{ Balance int }

func addBonus(accounts []Account) {
	for _, a := range accounts {  //!!
		a.Balance += 10  ~~ this is a fine way to add 10, but look at what `a` is
	}
}
== why
`range` puts a **copy** of each element into `a`. Change the element itself by its position: `for i := range accounts { accounts[i].Balance += 10 }`.
@end

@quiz `type Point struct{ X, Y int }` has `func (p Point) Moved(dx int) Point`, which changes `p.X` and returns `p`. After `q := a.Moved(5)`, what's true?
- `a` and `q` both moved | The receiver is a copy, so nothing reaches `a`.
+ `a` is unchanged and `q` holds the moved point | Right. A value receiver can still hand a changed copy back.
- It doesn't compile, because a value receiver can't be changed | It's an ordinary local variable. Changing it is allowed, and the change stays local unless you return it.
@end

@code go A careful account
`Deposit` adds a positive amount. `Withdraw` takes money out only if the amount is positive and no more than the balance, and reports whether it did.
== starter
package main

type Account struct {
	Balance int
}

func (a Account) Deposit(amount int) {
}

func (a Account) Withdraw(amount int) bool {
	return false
}
== solution
package main

type Account struct {
	Balance int
}

func (a *Account) Deposit(amount int) {
	if amount > 0 {
		a.Balance += amount
	}
}

func (a *Account) Withdraw(amount int) bool {
	if amount <= 0 || amount > a.Balance {
		return false
	}
	a.Balance -= amount
	return true
}
== tests
a := Account{}
a.Deposit(100)
check("deposit sticks", a.Balance, 100)
a.Deposit(-5)
check("negative deposit ignored", a.Balance, 100)
ok := a.Withdraw(30)
check("withdraw works", ok && a.Balance == 70, true)
ok = a.Withdraw(500)
check("no overdraft", !ok && a.Balance == 70, true)
ok = a.Withdraw(-10)
check("no negative withdrawal", !ok && a.Balance == 70, true)
== wrong
package main

type Account struct {
	Balance int
}

func (a Account) Deposit(amount int) {
	if amount > 0 {
		a.Balance += amount
	}
}

func (a Account) Withdraw(amount int) bool {
	if amount <= 0 || amount > a.Balance {
		return false
	}
	a.Balance -= amount
	return true
}
== hint
The logic isn't enough. Look at what each method receives.
== hint
Both receivers need to be `*Account`.
== why
With value receivers every check passes inside the method and the balance still never changes. The compiler can't warn you, because changing a copy is legal.
@end

## Pointers that link structs

A field can point to another struct of the same type. That gives a **linked list**: each node holds a value and the address of the next, and `nil` marks the end.

@code go Build a list
`Push` adds a value at the **end** of the list. `Values` returns all the values in order. The list starts empty, with `head` set to `nil`.
== starter
package main

type Node struct {
	Value int
	Next  *Node
}

type List struct {
	head *Node
}

func (l *List) Push(v int) {
}

func (l *List) Values() []int {
	return nil
}
== solution
package main

type Node struct {
	Value int
	Next  *Node
}

type List struct {
	head *Node
}

func (l *List) Push(v int) {
	node := &Node{Value: v}
	if l.head == nil {
		l.head = node
		return
	}
	last := l.head
	for last.Next != nil {
		last = last.Next
	}
	last.Next = node
}

func (l *List) Values() []int {
	out := []int{}
	for n := l.head; n != nil; n = n.Next {
		out = append(out, n.Value)
	}
	return out
}
== tests
l := &List{}
check("empty list", len(l.Values()), 0)
l.Push(3)
l.Push(1)
l.Push(4)
check("in order", l.Values(), []int{3, 1, 4})
== wrong
package main

type Node struct {
	Value int
	Next  *Node
}

type List struct {
	head *Node
}

func (l *List) Push(v int) {
	l.head = &Node{Value: v, Next: l.head}
}

func (l *List) Values() []int {
	out := []int{}
	for n := l.head; n != nil; n = n.Next {
		out = append(out, n.Value)
	}
	return out
}
== hint
Handle the empty list first: the new node becomes `head`.
== hint
Otherwise walk with `for last.Next != nil { last = last.Next }`, then set `last.Next`.
== why
The empty list needs its own branch, because there's no last node whose `Next` you could set.
@end

## Embedding

Put a type inside a struct without a field name and it's **embedded**. Its fields and methods can be used as if they belonged to the outer struct. This is how Go reuses code. It has no inheritance: an `Order` with an embedded `Logger` is not a kind of `Logger`, and can't be passed where one is wanted.

```go
type Logger struct{ lines []string }
func (l *Logger) Log(s string) { l.lines = append(l.lines, s) }

type Order struct {
	Logger // embedded
	ID int
}
// o.Log("paid") is short for o.Logger.Log("paid")
```

If the outer type declares a method with the same name, the outer one wins. The inner one is still reachable by its full path.

@code go Stamp every line
`Shop` embeds `Logger`. Give `Shop` its own `Log` that writes the line with the shop's name in front, like `kiosk: opened`, into the same list of lines. `Open` should log `opened` with the stamp.
== starter
package main

type Logger struct{ Lines []string }

func (l *Logger) Log(s string) { l.Lines = append(l.Lines, s) }

type Shop struct {
	Logger
	Name string
}

func (s *Shop) Open() {
}
== solution
package main

type Logger struct{ Lines []string }

func (l *Logger) Log(s string) { l.Lines = append(l.Lines, s) }

type Shop struct {
	Logger
	Name string
}

func (s *Shop) Log(line string) {
	s.Logger.Log(s.Name + ": " + line)
}

func (s *Shop) Open() {
	s.Log("opened")
}
== tests
s := &Shop{Name: "kiosk"}
s.Open()
check("Open is stamped", s.Lines, []string{"kiosk: opened"})
s.Log("closed")
check("Log is stamped", s.Lines[len(s.Lines)-1], "kiosk: closed")
s.Logger.Log("raw")
check("the inner Log still writes plainly", s.Lines[len(s.Lines)-1], "raw")
== wrong
package main

type Logger struct{ Lines []string }

func (l *Logger) Log(s string) { l.Lines = append(l.Lines, s) }

type Shop struct {
	Logger
	Name string
}

func (s *Shop) Open() {
	s.Log(s.Name + ": opened")
}
== hint
Declare `func (s *Shop) Log(line string)`. It replaces the promoted one for `Shop`.
== hint
Inside it, call `s.Logger.Log(...)`. Calling `s.Log` there would call itself forever.
== why
The outer method only takes over calls made on the `Shop`. A method of `Logger` that calls `l.Log` still reaches `Logger`'s own, because it only knows about the `Logger`.
@end

@ask
? Should everything be a pointer, to avoid copies?
No. Copying a few fields is cheap, and a value can't be nil or changed by someone else. Reach for a pointer for one of the reasons above.
? Where are the constructors?
Go has none. By habit, a function such as `NewShop(name string) *Shop` does the setup when the zero value isn't enough.
@end

@card What does assigning a struct copy? :: Every field. A slice or map field still shares its data with the original.
@card When does a method need a pointer receiver? :: When it changes the struct. Also for large structs and ones that must not be copied.
@card Why doesn't <code>for _, a := range items</code> change the items? :: <code>a</code> is a copy. Write through <code>items[i]</code>.
