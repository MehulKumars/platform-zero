---
title: Classes, constructors and const
goal: Build a type that is valid from construction to destruction.
min: 30
---
Here's a type for a bank balance, and code that breaks it:

```cpp
struct Wallet {
  int cents;
};

Wallet w;        // cents holds garbage
w.cents = -500;  // a negative balance, and nothing objects
```

You want a type that can't be in a nonsense state: it starts with a proper value, and only its own code can change it. A rule that's always true of an object, such as "cents is never negative", is called an **invariant**.

## A class

```cpp
class Wallet {
public:
  explicit Wallet(int cents) : cents_(cents < 0 ? 0 : cents) {}
  int cents() const { return cents_; }
  void add(int amount) { if (amount > 0) cents_ += amount; }

private:
  int cents_;
};
```

The pieces:

- `cents_` is a **data member**: each `Wallet` object has its own. The trailing underscore is a naming habit that marks members.
- `add` and `cents` are **member functions**. Inside them, a member's name means "that member of the object I was called on".
- After `private:`, only the class's own code can use a name. After `public:`, anyone can.
- `Wallet(...)` is the **constructor**. It has the class's name and no return type, and it runs when an object is created: `Wallet w{250};`.
- `condition ? a : b` gives `a` if the condition is true and `b` otherwise.
- The closing `};` needs its semicolon.

`struct` and `class` make the same kind of thing. The one difference you'll meet here: members of a `struct` are public until you say otherwise, and members of a `class` are private. People use `struct` for plain bundles of data and `class` when there's an invariant to guard.

## Setting members up

The part between `:` and `{` is the **member initialiser list**. It gives each member its first value. An assignment inside the braces is something else: by then the member already exists, and you're changing it.

That matters for members that can't be changed later or can't start empty, such as a `const` member or a reference. Those **must** be in the list.

You can also write a **default member initialiser** where the member is declared, `int visits_ = 0;`. It's used by any constructor that doesn't list that member.

@fill cpp Initialise both members before the body runs
== code
#include <iostream>

class Tile {
public:
  Tile(int w, int h) : [[width_(w)||width_{w}]], [[height_(h)||height_{h}]] {}
  int area() const { return width_ * height_; }

private:
  const int width_;
  const int height_;
};

int main() {
  Tile t{3, 5};
  std::cout << t.area() << "\n";
}
== output
15
== why
Both members are `const`, so they can't be assigned in the body. The list is where they get their one and only value.
@end

@predict cpp Read the declarations carefully
#include <iostream>

struct Part {
  Part(const char* name) { std::cout << name << "\n"; }
};

struct Robot {
  Part arm;
  Part leg;
  Robot() : leg("leg"), arm("arm") { std::cout << "robot\n"; }
};

int main() {
  Robot r;
}
== options
leg\narm\nrobot
arm\nleg\nrobot
robot\narm\nleg
robot\nleg\narm
== output
arm
leg
robot
== why
Members are initialised in the order they're **declared in the class**, here `arm` then `leg`. The order in the list is ignored. All members are ready before the constructor body starts.
== step 14
Creating `r` calls the constructor.
== step 8
| out: arm
`arm` is declared first, so it goes first, although the list names it second.
== step 9
| out: leg
Then `leg`.
== step 10
| out: robot
Now the body runs.
@end

That order causes a real bug when one member is computed from another:

@walk cpp Length is used before it exists
== code
struct Banner {
  int padded;
  int length;
  Banner(int n) : length(n), padded(length + 4) {}
};
== step 2 3
| row Members: padded: ? | length: ?
`padded` is declared first, so it will be initialised first.
== step 4
| row Members: padded: garbage | length: ?
| ask: Which initialiser runs first? :: padded(length + 4) | length(n) | both at once
`padded(length + 4)` runs first. It reads `length`, which has no value yet. That's undefined behaviour.
== step 4
| row Members: padded: garbage | length: n
`length` gets its value, too late. The compiler warns that the list order differs from the declaration order.
@end

The fixes: declare `length` above `padded`, or compute from the parameter, `padded(n + 4)`. The habit is to write the list in declaration order, so that what you read is what happens.

@why Why declaration order, and not list order
An object's members are destroyed in the reverse of the order they were built, so that a member can safely rely on the ones built before it. A class may have several constructors, each with its own list. If the lists decided the order, the destructor couldn't know which order to reverse. One order, fixed by the class itself, settles it.
@end

## `const` member functions

A `const` after the parameter list, as in `int cents() const`, promises that the function won't change the object. The compiler holds you to it in both directions: the function can't assign to members, and on a `const` object **only** `const` functions can be called.

That matters more than it looks, because `const Wallet&` is how you normally pass a wallet to a function that reads it.

@spot cpp `report` fails to compile. Which line should change?
== code
#include <iostream>

class Thermometer {
public:
  explicit Thermometer(double c) : celsius_(c) {}  ~~ a fine constructor
  double read() { return celsius_; } //!!
  void set(double c) { celsius_ = c; }  ~~ this one does change the object, so it mustn't be const

private:
  double celsius_;
};

void report(const Thermometer& t) {  ~~ taking const& is right for a function that only reads
  std::cout << t.read() << "\n";  ~~ the error is reported here, but the cause is above
}
== why
`t` is const, and `read` doesn't promise to leave it unchanged, so the call is refused. Write `double read() const`. Add `const` to every member function that only looks.
@end

## `explicit`, `this` and `static`

A constructor with one parameter would also work as an automatic conversion: with plain `Wallet(int)`, a function expecting a `Wallet` would accept the number `7`. `explicit` forbids that. Put it on one-parameter constructors unless you want the conversion.

Inside a member function, `this` is a pointer to the object the function was called on. `this->cents_` and `cents_` mean the same. You need the word when you want the object as a whole, as in `return *this;`.

A `static` member belongs to the class, not to any one object. There's a single copy, shared by all.

```cpp
class Ticket {
public:
  Ticket() : number_(++issued_) {}
  int number() const { return number_; }
  static int issued() { return issued_; }   // called as Ticket::issued()

private:
  static inline int issued_ = 0;   // one for the whole class
  int number_;                     // one per ticket
};
```

A **destructor**, written `~Ticket()`, is the constructor's opposite: it runs automatically when the object's lifetime ends. This class doesn't need one, because an `int` needs no cleanup. The next lesson is about classes that do.

@code cpp An account that stays valid
Write `Account` with whole cents. The balance is never negative: a negative opening amount counts as 0, a deposit of zero or less is ignored, and `withdraw` returns `false` and changes nothing if the amount is not positive or is more than the balance.
== starter
class Account {
public:
  int balance = 0;
};
== solution
class Account {
public:
  explicit Account(int opening) : balance_(opening > 0 ? opening : 0) {}
  int balance() const { return balance_; }
  void deposit(int amount) {
    if (amount > 0) balance_ += amount;
  }
  bool withdraw(int amount) {
    if (amount <= 0 || amount > balance_) return false;
    balance_ -= amount;
    return true;
  }

private:
  int balance_;
};
== tests
check("an int doesn't turn into an account by itself", !is_convertible_v<int, Account> && is_constructible_v<Account, int>, true);
if constexpr (is_constructible_v<Account, int>) {
  Account a{500};
  const Account& view = a;
  check("opening balance", view.balance(), 500);
  a.deposit(-100);
  check("negative deposit ignored", view.balance(), 500);
  check("too much is refused", a.withdraw(501), false);
  check("negative withdrawal is refused", a.withdraw(-50), false);
  check("balance untouched", view.balance(), 500);
  check("all of it can be taken", a.withdraw(500), true);
  check("nothing left", view.balance(), 0);
  check("negative opening", Account{-9}.balance(), 0);
}
== wrong
class Account {
public:
  explicit Account(int opening) : balance_(opening > 0 ? opening : 0) {}
  int balance() const { return balance_; }
  void deposit(int amount) { if (amount > 0) balance_ += amount; }
  bool withdraw(int amount) {
    if (amount > balance_) return false;
    balance_ -= amount;
    return true;
  }
private:
  int balance_;
};
== hint
Keep the number `private` as `balance_`, and give out its value with `int balance() const`.
== hint
The constructor is `explicit Account(int opening) : balance_(...) {}`.
== hint
`withdraw(-50)` would **add** money. Refuse amounts of zero or less as well as amounts that are too big.
== why
Every way of changing `balance_` goes through code that keeps it at zero or more. No caller has to check, because no caller can break it.
@end

## Your own operators

You can say what `==`, `<` or `<<` mean for your type by writing functions with those names. For comparisons, C++20 can write them for you:

```cpp
auto operator<=>(const Version&) const = default;
```

`<=>` is the three-way comparison. `= default` asks the compiler to compare the members one by one, in declaration order, and the first difference decides. With this line you get `==`, `!=`, `<`, `>`, `<=` and `>=`. Include `<compare>`.

Printing has to be a function outside the class, because the left side of `std::cout << v` is the stream. Marking it `friend` inside the class lets it read private members:

```cpp
friend std::ostream& operator<<(std::ostream& out, const Version& v) {
  return out << v.major_ << "." << v.minor_;
}
```

It returns the stream so that the next `<<` has something to write to.

@code cpp Points that compare and print
Give `Point` two `int` members `x` and `y` that are 0 by default, all six comparisons (ordered by `x`, then `y`), and printing in the form `(3, 4)`.
== starter
#include <compare>
#include <iostream>

struct Point {
  int x;
  int y;
};
== solution
#include <compare>
#include <iostream>

struct Point {
  int x = 0;
  int y = 0;
  auto operator<=>(const Point&) const = default;
  friend std::ostream& operator<<(std::ostream& out, const Point& p) {
    return out << "(" << p.x << ", " << p.y << ")";
  }
};
== tests
Point origin{};
check("starts at the origin", origin.x == 0 && origin.y == 0, true);
Point a{1, 9}, b{2, 0};
check("x decides first", a < b && b > a && a != b, true);
check("then y", Point{2, 1} > b && b <= b, true);
check("equal points", a == Point{1, 9}, true);
ostringstream s;
s << a << b;
check("printing, twice in a row", s.str(), "(1, 9)(2, 0)");
== wrong
#include <compare>
#include <iostream>
struct Point {
  int y = 0;
  int x = 0;
  Point() = default;
  Point(int px, int py) : y(py), x(px) {}
  auto operator<=>(const Point&) const = default;
  friend std::ostream& operator<<(std::ostream& out, const Point& p) { return out << "(" << p.x << ", " << p.y << ")"; }
};
== hint
`int x = 0;` is a default member initialiser.
== hint
One defaulted `operator<=>` line gives you all the comparisons.
== hint
The printing function takes `std::ostream& out` and `const Point& p`, writes to `out` and returns it.
== why
The defaulted comparison follows declaration order, so `x` must be declared first. With no constructor of your own, `Point{1, 9}` still fills the members in order.
@end

@code cpp An undo stack with room for three
`UndoStack` holds at most 3 numbers. `push` returns `false` when it's full, `pop` removes the newest and returns `false` when it's empty, `top` returns the newest or -1 when empty, and `size` returns how many are held. `UndoStack::refused()` returns how many pushes have been refused by **all** stacks together. Functions that only look must work on a const stack.
== starter
#include <array>

class UndoStack {
public:

private:
  std::array<int, 3> items_{};
};
== solution
#include <array>

class UndoStack {
public:
  bool push(int value) {
    if (count_ == 3) {
      ++refused_;
      return false;
    }
    items_[count_] = value;
    ++count_;
    return true;
  }
  bool pop() {
    if (count_ == 0) return false;
    --count_;
    return true;
  }
  int top() const { return count_ == 0 ? -1 : items_[count_ - 1]; }
  int size() const { return count_; }
  static int refused() { return refused_; }

private:
  static inline int refused_ = 0;
  std::array<int, 3> items_{};
  int count_ = 0;
};
== tests
UndoStack s;
const UndoStack& view = s;
check("starts empty", view.size(), 0);
check("top of empty", view.top(), -1);
check("pop on empty", s.pop(), false);
check("three fit", s.push(1) && s.push(2) && s.push(3), true);
check("the fourth is refused", s.push(4), false);
check("top is still 3", view.top(), 3);
check("pop removes the newest", s.pop() && view.top() == 2 && view.size() == 2, true);
UndoStack t;
t.push(1); t.push(1); t.push(1); t.push(1);
check("refusals are shared by all stacks", UndoStack::refused(), 2);
check("each stack has its own items", view.size(), 2);
== wrong
#include <array>
class UndoStack {
public:
  bool push(int value) {
    if (count_ == 3) { ++refused_; return false; }
    items_[count_++] = value;
    return true;
  }
  bool pop() { if (count_ == 0) return false; --count_; return true; }
  int top() const { return count_ == 0 ? -1 : items_[count_ - 1]; }
  int size() const { return count_; }
  static int refused() { return refused_; }
private:
  static inline int refused_ = 0;
  static inline std::array<int, 3> items_{};
  static inline int count_ = 0;
};
== hint
You need one more member: how many of the three places are in use. Give it a default of 0.
== hint
The newest item is at `count_ - 1`. `pop` only has to lower the count.
== hint
The refusal counter is shared, so it's `static inline int refused_ = 0;` and the function that reads it is `static`.
== why
The invariant is `0 <= count_ <= 3`. Both functions that change the count check first, so no index can leave the array, and nobody outside can set the count.
@end

@ask
? Should every member have a getter and a setter?
No. A setter that accepts anything gives up the invariant. Offer the operations that make sense, such as `deposit`, and leave the rest out.
? What if my constructor can't make a valid object?
The usual C++ answer is to throw an exception. This site has exceptions switched off, and a later lesson shows other ways, such as a function that returns "no value".
? Do I need a constructor for a plain struct?
No. `Point p{1, 2};` fills public members in order, and default member initialisers cover the rest.
@end

@card In what order are members initialised? :: The order they're declared in the class. The order of the initialiser list makes no difference.
@card What can you call on a <code>const</code> object? :: Only its <code>const</code> member functions.
@card Why mark a one-parameter constructor <code>explicit</code>? :: So that the parameter type isn't silently converted into your class.
