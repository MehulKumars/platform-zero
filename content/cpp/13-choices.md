---
title: optional, variant, virtual and failure
goal: Model "maybe", "one of these" and "anything with this behaviour".
min: 30
needs: cpp/templates
---
A function looks up a user's age. What should it return for a user who isn't there? Returning `0` or `-1` compiles, and sooner or later someone averages those numbers into a report.

The return type should be able to say "there may be no answer". C++ has a type for that, and types for two related questions: "which one of these is it?" and "what can this thing do, whatever it is?"

## Maybe a value: std::optional

A `std::optional<int>`, from `<optional>`, holds either one `int` or nothing. The word for nothing is `std::nullopt`.

```cpp
std::optional<int> ageOf(const std::string& name) {
  if (name == "Ines") return 31;   // a value
  return std::nullopt;             // nothing
}

auto age = ageOf("Bo");
if (age.has_value()) std::cout << *age;  // if (age) means the same test
std::cout << age.value_or(18);           // the value, or 18 if there is none
```

`*age` reads the value inside. It looks like following a pointer, but the `int` lives inside the optional itself, with no heap involved.

@rule Reading an optional
| You write | With a value | When empty |
|---|---|---|
| `o.has_value()` or `if (o)` | true | false |
| `*o` or `o->member` | the value | **undefined behaviour**: the language promises nothing |
| `o.value_or(x)` | the value | `x` |
| `o.value()` | the value | throws an exception (here, the program stops) |

Check first, or use `value_or`. Reach for `*o` only on a line where you've already checked.
@end

@code cpp A port number, or nothing
Text from a settings file should be a port number. Return it if the text is made of digits only and the number is at most 65535. Otherwise return `std::nullopt`. Empty text is not a port.
== starter
#include <optional>
#include <string_view>

std::optional<int> parsePort(std::string_view text) {
  int port = 0;
  for (char c : text) port = port * 10 + (c - '0');
  return port;
}
== solution
#include <optional>
#include <string_view>

std::optional<int> parsePort(std::string_view text) {
  if (text.empty()) return std::nullopt;
  int port = 0;
  for (char c : text) {
    if (c < '0' || c > '9') return std::nullopt;
    port = port * 10 + (c - '0');
    if (port > 65535) return std::nullopt;
  }
  return port;
}
== tests
check("a normal port", parsePort("8080"), optional<int>{8080});
check("zero is a value, not nothing", parsePort("0"), optional<int>{0});
check("the largest", parsePort("65535"), optional<int>{65535});
check("one too large", parsePort("65536"), optional<int>{});
check("empty", parsePort(""), optional<int>{});
check("letters", parsePort("80a"), optional<int>{});
check("a minus sign", parsePort("-1"), optional<int>{});
check("very long", parsePort("99999999999999999999"), optional<int>{});
== hint
A `char` is a small number, and the digits are in a row. A character is a digit if it isn't below `'0'` or above `'9'`.
== hint
Where should the size test go? Twenty digits don't fit in an `int`, so testing after the loop is too late.
== hint
Inside the loop, after adding a digit: `if (port > 65535) return std::nullopt;`
== wrong
#include <optional>
#include <string_view>
std::optional<int> parsePort(std::string_view text) {
  int port = 0;
  for (char c : text) { if (c < '0' || c > '9') return std::nullopt; port = port * 10 + (c - '0'); if (port > 65535) return std::nullopt; }
  if (port == 0) return std::nullopt;
  return port;
}
== why
"Empty" and "zero" are different answers, and `optional<int>` can hold both. The wrong turn many people take is to treat 0 as "no value", which brings back the problem the type was there to solve. Checking the size inside the loop also keeps `port` from ever overflowing.
@end

## One of a few types: std::variant

A payment is made by card **or** by bank transfer, and each carries different data. A `std::variant<Card, Bank>`, from `<variant>`, holds exactly one of the listed types at a time and remembers which. The list is fixed when you write it, so we call it a **closed set**.

To use what's inside, you hand `std::visit` something that can be called with **every** type on the list. A struct can be that something: `operator()` lets an object be called like a function, and you may write one per type. A lambda is a short way to write such an object.

```cpp
struct Card { std::string last4; };
struct Bank { std::string iban; };
using Payment = std::variant<Card, Bank>;   // a shorter name for the type

struct Describe {
  std::string operator()(const Card& c) const { return "card " + c.last4; }
  std::string operator()(const Bank& b) const { return "bank " + b.iban; }
};

Payment p = Card{"4417"};
std::cout << std::visit(Describe{}, p);     // card 4417
```

If you add `Cash` to the list and forget to add its `operator()`, the program **doesn't compile**. To ask about one type only, `std::get_if<Card>(&p)` gives a pointer to the card, or `nullptr` if something else is inside.

When the choices carry no data, you want an `enum class`: a type whose values are a few names, such as `enum class Status { open, paid, refunded };`, written `Status::paid`. It doesn't turn into an `int` by itself, so you can't compare it with a number by accident.

@code cpp Add a shape to a variant
`Triangle` has arrived. Add it to the `Shape` list and compile once in your head: what breaks? Then make `area` handle it. A triangle's area is half its base times its height.
== starter
#include <variant>

struct Circle { double r; };
struct Rect { double w, h; };
struct Triangle { double base, height; };

using Shape = std::variant<Circle, Rect>;

struct Area {
  double operator()(const Circle& c) const { return 3 * c.r * c.r; }  // 3 is near enough to pi here
  double operator()(const Rect& r) const { return r.w * r.h; }
};

double area(const Shape& s) { return std::visit(Area{}, s); }
== solution
#include <variant>

struct Circle { double r; };
struct Rect { double w, h; };
struct Triangle { double base, height; };

using Shape = std::variant<Circle, Rect, Triangle>;

struct Area {
  double operator()(const Circle& c) const { return 3 * c.r * c.r; }
  double operator()(const Rect& r) const { return r.w * r.h; }
  double operator()(const Triangle& t) const { return t.base * t.height / 2; }
};

double area(const Shape& s) { return std::visit(Area{}, s); }
== tests
check("circle", area(Shape{Circle{2}}), 12.0);
check("rectangle", area(Shape{Rect{2, 5}}), 10.0);
check("triangle", area(Shape{Triangle{4, 3}}), 6.0);
== hint
Two places change: the list inside `std::variant<...>`, and the `Area` struct.
== hint
`double operator()(const Triangle& t) const { ... }`
== why
With only the list changed, `std::visit` finds no way to call `Area` with a `Triangle` and the build fails. In a large program that error is a to-do list of every place that needs to learn about triangles.
@end

## Any type with this behaviour: virtual

Sometimes the set must stay **open**: a plugin written next year should work with code written today. For that, C++ has **base classes**. `struct Email : Notice` means "an `Email` is a `Notice`": it has everything `Notice` has, plus its own parts. `Email` is called the **derived** class, and a `Notice&` or `Notice*` may refer to one.

Which function runs when you call through that reference? It depends on one word.

@predict cpp One function is virtual, one isn't
#include <iostream>

struct Notice {
  void channel() const { std::cout << "paper\n"; }
  virtual void text() const { std::cout << "hello\n"; }
};

struct Email : Notice {
  void channel() const { std::cout << "email\n"; }
  void text() const override { std::cout << "Dear reader\n"; }
};

int main() {
  Email e;
  const Notice& n = e;
  n.channel();
  n.text();
  e.channel();
}
== options
email\nDear reader\nemail
paper\nDear reader\nemail
paper\nhello\nemail
paper\nhello\npaper
== output
paper
Dear reader
email
== why
`n` refers to an `Email` object, through a reference of type `Notice`. For an ordinary function the **type of the reference** decides. For a `virtual` function the **type of the object** decides.
== step 15
| row Object: Email
| row Seen as: Notice
One object. `n` is a second name for it, with the base type.
== step 4
| out: paper
`channel` isn't virtual. The compiler sees a `const Notice&` and calls `Notice::channel`. `Email` has a function with the same name, which hides it but doesn't replace it.
== step 10
| out: Dear reader
`text` is virtual, so the program asks the object what it really is, while running.
== step 9
| out: email
`e` has the type `Email`, so there's nothing to ask.
@end

@rule Virtual functions
1. A function is overridden only if the **base** declares it `virtual` and the derived class repeats the same name, parameters and `const`.
2. Write `override` on the derived one. It changes nothing at run time, and makes the compiler reject a function that overrides nothing, such as one with a missing `const`.
3. Dispatch on the object's real type happens only through a **reference or pointer**.
4. `virtual double area() const = 0;` is **pure virtual**: no body here, derived classes must supply one, and you can't create a plain object of the base.
5. A base class that's used this way needs `virtual ~Base() = default;`.
@end

Rule 5 is about deleting. A `std::unique_ptr<Shape>` that holds a `Circle` deletes it through a `Shape*`. If `~Shape` isn't virtual, that's undefined behaviour, and in practice the `Circle`'s own members are often never destroyed.

@spot cpp A recorder should write its last lines out when it's destroyed, and sometimes they're lost. Which line?
== code
#include <memory>
#include <string>

struct Sink {
  virtual void write(const std::string& line) = 0;  ~~ pure virtual is what makes this an interface
  ~Sink() = default; //!!
};

struct FileSink : Sink {
  std::string buffer;
  void write(const std::string& line) override { buffer += line; }  ~~ override matches the base exactly
  ~FileSink() { /* writes buffer to disk */ }  ~~ correct code, if anything ever calls it
};

void run() {
  std::unique_ptr<Sink> s = std::make_unique<FileSink>();  ~~ holding a derived object by a base pointer is the point of this design
  s->write("done");
}
== why
`s` deletes a `Sink*`. With a non-virtual `~Sink`, nothing says to look for the derived destructor, and the behaviour is undefined. The line should read `virtual ~Sink() = default;`.
@end

@code cpp Shapes that anyone can extend
Make `Shape` an abstract base: `area` must be pure virtual, and deleting through a `Shape*` must be safe. Give `Circle` (area `3 * r * r`) and `Square` their own `area`. `totalArea` is already right.
== starter
#include <memory>
#include <vector>

struct Shape {
  double area() const { return 0; }
};

struct Circle : Shape {
  double r;
  Circle(double r) : r(r) {}
};

struct Square : Shape {
  double side;
  Square(double side) : side(side) {}
};

double totalArea(const std::vector<std::unique_ptr<Shape>>& shapes) {
  double sum = 0;
  for (const auto& s : shapes) sum += s->area();
  return sum;
}
== solution
#include <memory>
#include <vector>

struct Shape {
  virtual double area() const = 0;
  virtual ~Shape() = default;
};

struct Circle : Shape {
  double r;
  Circle(double r) : r(r) {}
  double area() const override { return 3 * r * r; }
};

struct Square : Shape {
  double side;
  Square(double side) : side(side) {}
  double area() const override { return side * side; }
};

double totalArea(const std::vector<std::unique_ptr<Shape>>& shapes) {
  double sum = 0;
  for (const auto& s : shapes) sum += s->area();
  return sum;
}
== tests
vector<unique_ptr<Shape>> v;
v.push_back(make_unique<Circle>(2));
v.push_back(make_unique<Square>(3));
check("each shape uses its own area", totalArea(v), 21.0);
check("a plain Shape can't be created", is_abstract_v<Shape>, true);
check("safe to delete through the base", has_virtual_destructor_v<Shape>, true);
== hint
`virtual double area() const = 0;` in the base.
== hint
Each derived class needs `double area() const override`. And the base needs a virtual destructor.
== why
`totalArea` never mentions circles or squares. Someone can add a `Hexagon` in another file and it works unchanged. With the variant, they'd have had to edit the list.
@end

## Slicing

Polymorphism needs a reference or pointer because a `Notice` **object** only has room for a `Notice`.

@walk cpp What a copy into the base keeps
== code
#include <iostream>

struct Animal {
  virtual void speak() const { std::cout << "...\n"; }
  virtual ~Animal() = default;
};
struct Dog : Animal {
  void speak() const override { std::cout << "woof\n"; }
};

int main() {
  Dog d;
  const Animal& ref = d;
  Animal copy = d;
  ref.speak();
  copy.speak();
}
== step 13
| row ref sees: Dog
No object is made. `ref` leads to `d`.
== step 14
| row copy: Animal
| ask: What is copy? :: a plain Animal | a Dog | a Dog that forgot how to bark
This declares a new object of type `Animal` and fills it from the `Animal` part of `d`. The `Dog` part is left behind. That's **slicing**.
== step 15
| out: woof
Through the reference, the real object is still a `Dog`.
== step 16
| out: ...
`copy` was never a `Dog`, so there's nothing to dispatch to.
@end

The same happens with a `std::vector<Animal>`, and with a parameter taken as `Animal` by value. Store `std::unique_ptr<Animal>` and pass `const Animal&`.

@why Why virtual is something you ask for
C++ tries not to charge you for what you don't use. An ordinary call is fixed while compiling and can often be inlined, which means the function's body is pasted at the call. A virtual call usually reads a hidden pointer in the object, finds the function in a table and jumps there, and each such object is bigger by that pointer. So the designers made it opt in. The price is the trap you saw: forget the word, and the code compiles and calls the base.

A variant makes the opposite trade. The value sits inside the variant with no heap allocation and the compiler checks every case, but the list of types is closed.
@end

## When something fails

Some failures are normal: bad input, a missing key. Return an `optional`, or an error code such as an `enum class`, and the caller deals with it on the next line. For failures the caller usually can't handle there, C++ has **exceptions**. The browser compiler in this course has them switched off, so run this one on your own machine:

```cpp
try {
  Door door("lab");
  throw std::runtime_error("sensor offline");
} catch (const std::exception& e) {       // by const reference
  std::cout << e.what() << "\n";
}
```

`throw` abandons the current line and looks outward for a matching `catch`. On the way, it destroys every local of each scope it leaves, which is called **unwinding**. So `door` closes before the message prints, and this is why RAII matters so much in C++.

@quiz Why write `catch (const std::exception& e)` and not `catch (std::exception e)`?
- The second doesn't compile | It compiles, which is the trouble.
+ By value copies only the base part, so a derived error is sliced | Right. You lose the real type, and its `what()` with it.
- A reference stops the exception from destroying locals | Unwinding happens either way, before the handler runs.
@end

@code cpp Checkpoint: a small calculator
The input is in postfix order: numbers come first and the operator after, so `3 4 +` means 3 + 4. Keep a stack of numbers. An operator takes the top two (the top one is the **right** side) and pushes the result. Return the single number left at the end, or nothing if the input is broken: too few numbers for an operator, anything other than one number at the end, or division by zero.
== starter
#include <optional>
#include <variant>
#include <vector>

enum class Op { add, sub, mul, div };
using Token = std::variant<int, Op>;

std::optional<int> evaluate(const std::vector<Token>& tokens) {
  return std::nullopt;
}
== solution
#include <optional>
#include <variant>
#include <vector>

enum class Op { add, sub, mul, div };
using Token = std::variant<int, Op>;

std::optional<int> apply(Op op, int a, int b) {
  switch (op) {
    case Op::add: return a + b;
    case Op::sub: return a - b;
    case Op::mul: return a * b;
    case Op::div:
      if (b == 0) return std::nullopt;
      return a / b;
  }
  return std::nullopt;
}

std::optional<int> evaluate(const std::vector<Token>& tokens) {
  std::vector<int> stack;
  for (const Token& t : tokens) {
    if (const int* n = std::get_if<int>(&t)) {
      stack.push_back(*n);
      continue;
    }
    if (stack.size() < 2) return std::nullopt;
    int b = stack.back(); stack.pop_back();
    int a = stack.back(); stack.pop_back();
    auto result = apply(*std::get_if<Op>(&t), a, b);
    if (!result) return std::nullopt;
    stack.push_back(*result);
  }
  if (stack.size() != 1) return std::nullopt;
  return stack.back();
}
== tests
using T = vector<Token>;
check("add", evaluate(T{3, 4, Op::add}), optional<int>{7});
check("order matters", evaluate(T{10, 4, Op::sub}), optional<int>{6});
check("nested", evaluate(T{2, 3, Op::add, 4, Op::mul}), optional<int>{20});
check("divide", evaluate(T{9, 2, Op::div}), optional<int>{4});
check("divide by zero", evaluate(T{1, 0, Op::div}), optional<int>{});
check("too few numbers", evaluate(T{1, Op::add}), optional<int>{});
check("numbers left over", evaluate(T{1, 2}), optional<int>{});
check("empty", evaluate(T{}), optional<int>{});
== hint
`std::get_if<int>(&t)` is non-null when the token is a number. Otherwise it's an `Op`.
== hint
The first number you pop is the right side. Check `stack.size() < 2` before popping.
== hint
A helper `std::optional<int> apply(Op op, int a, int b)` with a `switch` keeps the loop short. At the end, succeed only if `stack.size() == 1`.
== wrong
#include <optional>
#include <variant>
#include <vector>
enum class Op { add, sub, mul, div };
using Token = std::variant<int, Op>;
std::optional<int> evaluate(const std::vector<Token>& tokens) {
  std::vector<int> s;
  for (const Token& t : tokens) {
    if (const int* n = std::get_if<int>(&t)) { s.push_back(*n); continue; }
    if (s.size() < 2) return std::nullopt;
    int a = s.back(); s.pop_back(); int b = s.back(); s.pop_back();
    Op op = *std::get_if<Op>(&t);
    if (op == Op::div && b == 0) return std::nullopt;
    s.push_back(op == Op::add ? a + b : op == Op::sub ? a - b : op == Op::mul ? a * b : a / b);
  }
  if (s.size() != 1) return std::nullopt;
  return s.back();
}
== why
Every way of failing returns the same empty optional, so the caller has one thing to check. The tokens are a closed set of two types, which suits a variant. `-` and `/` expose the order of the two pops.
@end

@deep Choosing between the three
- One type or nothing: `optional`.
- A known list of types, and many different operations on them: `variant`. Adding an operation means writing one new visitor.
- One fixed list of operations, and types that keep arriving: virtual functions. Adding a type means writing one new class.

`std::expected<T, E>` holds either a value or a reason for failure. It arrived in C++23, so the compiler used here doesn't have it.
@end

@ask
? Why not throw an exception for bad input instead of returning optional?
You can. An exception suits a failure that should travel far up, past callers who have nothing to say about it. When the caller is expected to handle it at once, a return type makes that visible in the signature, and ignoring it takes a deliberate `*`.
? Should every class have a virtual destructor?
No. Add one to classes meant to be used through a base pointer or reference. Elsewhere it adds the hidden pointer for nothing.
? Can I ask a base pointer what it really is?
`dynamic_cast<Dog*>(p)` gives the `Dog*` or `nullptr`. If you find yourself testing for each type in turn, add a virtual function, or use a variant.
@end

@card What is <code>*o</code> on an empty <code>std::optional</code>? :: Undefined behaviour. Check first, or use <code>value_or</code>.
@card When does a call reach the derived class's function? :: When the base declares it <code>virtual</code> and you call through a base reference or pointer.
@card When must a base class have a virtual destructor? :: When a derived object may be deleted through a base pointer. Without it that's undefined behaviour.
@card variant or virtual: which is for an open set of types? :: <code>virtual</code>. A <code>variant</code> lists its types up front, and the compiler checks every case is handled.
