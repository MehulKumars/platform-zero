---
title: Templates and concepts
goal: Write generic code with requirements the compiler can explain.
min: 30
---
You have `int larger(int a, int b)`. Now you need the same for `double` and for `std::string`, with the same body each time. A **template** is a pattern from which the compiler writes those functions for you.

```cpp
template <class T>
T larger(T a, T b) {
  return a < b ? b : a;
}
```

`T` is a **template parameter**, a name for a type that isn't chosen yet. When you call `larger(3, 7)`, the compiler reads `T = int` off the arguments, which is called **deduction**, and builds an `int` version of the function. Building one is called **instantiation**.

@predict cpp
#include <iostream>
#include <string>

template <class T>
T larger(T a, T b) {
  return a < b ? b : a;
}

int main() {
  std::cout << larger(3, 7) << " ";
  std::cout << larger(2.5, 1.5) << " ";
  std::cout << larger(std::string("tea"), std::string("rice")) << "\n";
}
== output
7 2.5 tea
== why
Three calls with three types give three separate functions. Each uses the `<` of its own type, and strings compare letter by letter.
@end

@rule How T is deduced
1. Each argument is matched against its parameter and proposes a type for `T`.
2. All the proposals for one `T` must be **the same type**. No conversions are applied to make them agree.
3. Naming the type yourself, `larger<double>(1, 2.5)`, turns deduction off for it, and the arguments then convert as usual.
4. A parameter written `T` takes a copy. `const T&` avoids the copy, and `T` is deduced without the `const` and `&`.

An `auto` parameter, `void show(auto x)`, is short for a template with its own type parameter.
@end

@walk cpp A call that doesn't fit
== code
template <class T>
T larger(T a, T b) {
  return a < b ? b : a;
}
auto x = larger(1, 2.5);
auto y = larger<double>(1, 2.5);
== step 5
| from 1: T = int
The first argument is an `int`, so it proposes `int` (rule 1).
== step 5
| from 1: T = int
| from 2.5: T = double
| ask: What does the compiler do with the two proposals? :: rejects the call | picks double, which loses nothing | converts 2.5 to int
The second proposes `double`. They differ, so the call is an error (rule 2).
== step 6
| from 1: T = int gone
| from 2.5: T = double gone
| T = double
With `<double>` there is nothing to deduce. The `1` is converted to `1.0` (rule 3).
@end

@quiz `template <class T> void add(std::vector<T>& v, T item);` with `std::vector<long> v;`. What happens with `add(v, 5)`?
- It compiles, and 5 becomes a long | Conversion would need `T` to be settled first, and the two arguments disagree.
+ It fails: the vector says `long` and 5 says `int` | Right. Pass `5L`, or write `add<long>(v, 5)`.
- It fails, because templates can't take references | They can. The reference is how `v` gets changed.
@end

## Where templates live

The compiler can only instantiate a template where it can see the whole body. So templates go in **headers**, not in a `.cpp` file that others link against. Each type you use costs compile time and some code, and nothing extra when the program runs.

A template parameter can also be a **value** known at compile time, as in `template <class T, std::size_t N>`. That's the `3` in `std::array<int, 3>`. Classes can be templates too.

@code cpp A stack of anything
Finish `Stack<T>`. `pop` returns the top value wrapped in `std::optional<T>`, or `std::nullopt` when the stack is empty. An `optional` is a box that holds a value or nothing.
== starter
#include <optional>
#include <vector>

template <class T>
class Stack {
public:
  void push(const T& value) {}
  std::optional<T> pop() { return std::nullopt; }
  std::size_t size() const { return 0; }

private:
  std::vector<T> items;
};
== solution
#include <optional>
#include <vector>

template <class T>
class Stack {
public:
  void push(const T& value) { items.push_back(value); }
  std::optional<T> pop() {
    if (items.empty()) return std::nullopt;
    T top = items.back();
    items.pop_back();
    return top;
  }
  std::size_t size() const { return items.size(); }

private:
  std::vector<T> items;
};
== tests
Stack<string> s;
s.push("a");
s.push("b");
check("size", s.size(), size_t{2});
auto top = s.pop();
check("last in, first out", top.value_or("?"), string("b"));
s.pop();
check("empty gives nothing", s.pop().has_value(), false);
== wrong
#include <optional>
#include <vector>

template <class T>
class Stack {
public:
  void push(const T& value) { items.push_back(value); }
  std::optional<T> pop() {
    if (items.empty()) return std::nullopt;
    return items.back();
  }
  std::size_t size() const { return items.size(); }

private:
  std::vector<T> items;
};
== hint
`items.back()` reads the top and `items.pop_back()` removes it. You need both.
== hint
Check `items.empty()` first. Then copy the top, pop, and return the copy.
== why
Copy before popping. A reference to `items.back()` would refer to an element that no longer exists.
@end

## Saying what T must be

Nothing in `larger` says `T` needs `<`. Pass a type without it and the error points at the line inside the body. In real libraries that line can be many templates deep, in code you never wrote.

A **concept**, added in C++20, is a named requirement on a type. Put it where `class` was.

```cpp
#include <concepts>

template <std::integral T>
T half(T x) { return x / 2; }
```

Now `half(2.5)` is refused **at your line**, with a message naming `std::integral`.

@rule Constraining a template
| Written | Meaning |
|---|---|
| `template <std::integral T>` | `T` is an integer type, `bool` and `char` included |
| `template <std::floating_point T>` | `float`, `double` or `long double` |
| `requires std::integral<T>` after the template line | the same, as a separate clause |
| `void f(std::integral auto x)` | short form |
| `concept C = requires(T a) { a.size(); };` | your own: the expressions listed must compile |

When two overloads both accept a call, the **more constrained** one wins.
@end

@predict cpp Which one is chosen?
#include <concepts>
#include <iostream>

template <class T>
void kind(T) { std::cout << "other "; }

template <std::integral T>
void kind(T) { std::cout << "integer "; }

int main() {
  kind(5);
  kind(2.5);
  kind('a');
  kind("a");
}
== output
integer other integer other
== why
For `5` and `'a'` both templates fit, and the constrained one wins. `char` is an integer type. `2.5` and the text `"a"` don't satisfy `std::integral`, so only the first is left.
@end

## Writing a concept

A concept is a true or false question about a type, answered at compile time. A `requires` expression lists code that must compile, and may say what an expression's result must be.

@fill cpp Require a name that reads as a string
== code
#include <concepts>
#include <iostream>
#include <string>

template <class T>
[[concept]] Named = [[requires]](const T& t) {
  { t.name() } -> std::convertible_to<std::string>;
};

struct Cat { std::string name() const { return "Momo"; } };

void greet(const Named auto& x) { std::cout << "hi " << x.name() << "\n"; }

int main() { greet(Cat{}); }
== output
hi Momo
== why
`Cat` never mentions `Named`. It fits because `t.name()` compiles and its result converts to `std::string`.
@end

A concept checks what **compiles**. It can't check what the code means: a type whose `<` answers at random still counts as ordered.

@why Why concepts exist
Templates were designed to accept anything whose operations happen to compile, which made them very flexible and cost nothing at run time. The requirement lived only in the body, so a wrong type failed deep inside, with a long message about someone else's code. Concepts write the requirement in the declaration, where the caller and the compiler can both read it. The body still isn't checked against the concept, so it can use something you forgot to require, and you find out when a type lacks it.
@end

That last point differs from generics in languages such as Java or Go, where the body is checked once against what was promised.

## Choosing inside the body

`if constexpr` decides at compile time, and the branch not taken isn't instantiated. That lets one branch use an operation that only some types have. `static_assert(condition, "message")` stops compilation when the condition is false.

@code cpp Describe anything
`describe` returns `"number 7"` for integers and floating point values, using `std::to_string` for integers only, and `"decimal"` for floating point. For anything else it must treat the value as a string and return `"text "` followed by it.
== starter
#include <concepts>
#include <string>

template <class T>
std::string describe(const T& value) {
  return "";
}
== solution
#include <concepts>
#include <string>

template <class T>
std::string describe(const T& value) {
  if constexpr (std::integral<T>) {
    return "number " + std::to_string(value);
  } else if constexpr (std::floating_point<T>) {
    return "decimal";
  } else {
    return "text " + std::string(value);
  }
}
== tests
check("integer", describe(7), string("number 7"));
check("floating", describe(2.5), string("decimal"));
check("a string", describe(string("hi")), string("text hi"));
check("a literal", describe("yo"), string("text yo"));
== wrong
#include <concepts>
#include <string>
#include <type_traits>

template <class T>
std::string describe(const T& value) {
  if constexpr (std::is_arithmetic_v<T>) {
    return "number " + std::to_string(value);
  } else {
    return "text " + std::string(value);
  }
}
== hint
Three branches: `std::integral<T>`, `std::floating_point<T>`, and the rest.
== hint
Write `if constexpr (...)`. With a plain `if`, every branch would have to compile for every `T`, and `std::string(7)` doesn't.
== why
Each instantiation keeps one branch. The others are never compiled for that type.
@end

@code cpp A vector that never allocates
`FixedVector<T, N>` holds up to `N` items in a `std::array` inside the object. `push` returns `false` when it's full. `total` adds the items, and should only exist for types that can be added with `+=`.
== starter
#include <array>
#include <cstddef>

template <class T, std::size_t N>
class FixedVector {
public:
  bool push(const T& value) { return false; }
  std::size_t size() const { return used; }
  T total() const { return T{}; }

private:
  std::array<T, N> items{};
  std::size_t used = 0;
};
== solution
#include <array>
#include <cstddef>

template <class T, std::size_t N>
class FixedVector {
public:
  bool push(const T& value) {
    if (used == N) return false;
    items[used++] = value;
    return true;
  }
  std::size_t size() const { return used; }
  T total() const requires requires(T a, T b) { a += b; } {
    T sum{};
    for (std::size_t i = 0; i < used; i++) sum += items[i];
    return sum;
  }

private:
  std::array<T, N> items{};
  std::size_t used = 0;
};
== tests
FixedVector<int, 2> v;
check("first fits", v.push(4), true);
check("second fits", v.push(5), true);
check("third is refused", v.push(6), false);
check("size", v.size(), size_t{2});
check("total", v.total(), 9);
FixedVector<string, 3> w;
w.push("ab");
w.push("cd");
check("strings add too", w.total(), string("abcd"));
struct Dot { int x; };
auto addable = [](const auto& c) { return requires { c.total(); }; };
FixedVector<Dot, 1> d;
check("no total for a type without +=", addable(d), false);
== wrong
#include <array>
#include <cstddef>

template <class T, std::size_t N>
class FixedVector {
public:
  bool push(const T& value) {
    if (used == N) return false;
    items[used++] = value;
    return true;
  }
  std::size_t size() const { return used; }
  T total() const {
    T sum{};
    for (std::size_t i = 0; i < used; i++) sum += items[i];
    return sum;
  }

private:
  std::array<T, N> items{};
  std::size_t used = 0;
};
== hint
`used` counts the filled slots. Refuse when it equals `N`, and have `total` look only at those.
== hint
A member can have its own condition: `T total() const requires requires(T a, T b) { a += b; } { ... }`. The first `requires` starts the clause, the second starts the test.
== why
Without the condition the class still compiles for `Dot`, since unused members aren't instantiated, but it claims to have a `total` that can't work.
@end

@ask
? Should I constrain every template?
Constrain what others will call. For a three-line helper used in one file, `class T` is often enough.
? Why are template error messages so long?
The compiler lists each instantiation that led to the failure. Read the first error and the first line that's in your own file.
@end

@card What must all deductions of one <code>T</code> be? :: The same type. No conversions are applied to make them agree.
@card Why do templates live in headers? :: The compiler needs the whole body wherever it instantiates one.
@card What does a concept check? :: That certain code compiles for the type, not that it behaves sensibly.
