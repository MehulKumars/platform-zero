---
title: Undefined behaviour
goal: Recognise code that the language makes no promise about.
min: 32
needs: cpp/choices
---
This function asks a reasonable question: is there room to add 100 to `x` without going past the largest `int`?

```cpp
bool fits(int x) {
  return x + 100 > x;   // false if the sum wrapped round to a negative number
}
```

I called it with the largest `int` there is, on a desktop machine with the clang compiler. Built without optimisation (`-O0`), it returned `false`. Built with `-O2`, the same source returned `true`.

@quiz Neither compiler setting has a bug. How can that be?
- `-O2` uses bigger integers | `int` is the same size at every setting.
+ Adding past the largest `int` has no defined result, so both answers are allowed | Right. The next section is about what the compiler does with that freedom.
- The result of `x + 100` is rounded | Integer arithmetic never rounds.
@end

## Three kinds of "it depends"

The C++ standard is the document that says what a program means. In some places it deliberately doesn't give one answer, and it has three different ways of not giving it.

@rule How much the standard promises
| Kind | What may happen | Example | Can a correct program do it? |
|---|---|---|---|
| **implementation defined** | your compiler picks, and documents its choice | the size of `long` | yes |
| **unspecified** | one of a few allowed results, no documentation needed | which of `f(a(), b())`'s arguments is worked out first | yes, if every possible result is fine |
| **undefined** | anything at all, for the whole program | reading past the end of an array | no, never |
@end

"Anything" is meant literally. An undefined program may crash, print nonsense, delete the wrong thing or do exactly what you hoped. The promise is gone for the whole run, including lines that came **before** the bad one.

@sort How much is promised?
== buckets
Implementation defined
Unspecified
Undefined
== items
1 Whether `int` is 32 bits | Your toolchain chooses and writes it down.
2 Whether `left()` or `right()` runs first in `left() + right()` | Both run. The order is one of two, and it can differ from one place to another.
3 `v[10]` on a vector with 10 items | The indexes are 0 to 9, and `[]` doesn't check.
3 `*o` on an empty `std::optional` | There's no value to read.
1 Whether plain `char` is signed | It differs between processors, and each documents it.
3 Adding 1 to the largest `int` | Signed overflow.
2 Whether two identical string literals are stored once or twice | Either is allowed, and nobody has to say.
== why
Implementation defined and unspecified behaviour are ordinary parts of C++. You write code that works with any of the allowed results. Undefined behaviour has no allowed results to work with.
@end

## The list to know

@rule Common ways to reach undefined behaviour
1. Reading or writing **outside an array or vector**, including `front()` on an empty one.
2. Following a **null** or **dangling** pointer or reference, or an **invalidated iterator**.
3. **Signed** integer overflow, and integer division by zero. (Unsigned numbers wrap round, which is defined.)
4. Reading a local that was **never initialised**.
5. A **data race**: two threads use the same object, one of them writes, and no lock or atomic keeps them apart.
6. **Deleting twice**, or deleting a derived object through a base pointer without a virtual destructor.
7. Reaching the end of a function that must return a value, **without returning**.
8. `*` on an **empty optional**.
@end

## The optimiser believes you

An optimising compiler rewrites your code into faster code that behaves the same **for every run the standard defines**. It owes nothing to the undefined runs, so it's entitled to assume they never happen.

@walk cpp How a check disappears
== code
bool fits(int x) {
  return x + 100 > x;
}
== step
The compiler wants the cheapest code that's right for every `x` that's **allowed**.
== step 2
| assumption = x + 100 does not overflow
A call where it overflows is undefined, so that call may get any answer. The compiler only has to be right for the others.
== step 2
| assumption = x + 100 is larger than x
| ask: What can the compiler replace the whole comparison with? :: true | false | a call that checks for overflow
In ordinary arithmetic, adding 100 always gives something larger.
== step 2
| becomes = return true
No addition, no comparison. The check you wrote to catch overflow was built out of the overflow, so it's gone.
@end

The fix is to ask before doing the sum, using only sums that can't overflow: `x <= INT_MAX - 100`. `INT_MAX`, from `<climits>`, is the largest `int`.

@code cpp Add only if it fits
Return `false` if `a + b` doesn't fit in an `int`, and leave `out` alone. Otherwise store the sum in `out` and return `true`. Your code must never perform an overflowing addition, so you can't add first and look afterwards. Don't switch to a bigger type either.
== starter
#include <climits>

bool checkedAdd(int a, int b, int& out) {
  out = a + b;
  return true;
}
== solution
#include <climits>

bool checkedAdd(int a, int b, int& out) {
  if (b > 0 && a > INT_MAX - b) return false;
  if (b < 0 && a < INT_MIN - b) return false;
  out = a + b;
  return true;
}
== tests
int r = 7;
check("an ordinary sum", checkedAdd(2, 3, r) && r == 5, true);
check("exactly the largest is fine", checkedAdd(INT_MAX - 1, 1, r) && r == INT_MAX, true);
r = 7;
check("one past the largest", checkedAdd(INT_MAX, 1, r), false);
check("too far below", checkedAdd(INT_MIN, -1, r), false);
check("out was left alone", r, 7);
check("large numbers of opposite signs", checkedAdd(INT_MAX, INT_MIN, r) && r == -1, true);
== wrong
#include <climits>
bool checkedAdd(int a, int b, int& out) {
  if (b > 0 && a > INT_MAX - b) return false;
  out = a + b;
  return true;
}
== wrong
#include <climits>
bool checkedAdd(int a, int b, int& out) {
  if (a > INT_MAX - b) return false;
  if (a < INT_MIN - b) return false;
  out = a + b;
  return true;
}
== hint
If `b` is positive, the sum can only be too big. Which `a` would be too big? Rearrange `a + b > INT_MAX` so nothing overflows.
== hint
`b > 0 && a > INT_MAX - b`. Then write the matching test for a negative `b`, with `INT_MIN`.
== why
`INT_MAX - b` is safe only when `b` is positive, and `INT_MIN - b` only when `b` is negative. That's why each test starts by looking at the sign of `b`. Without it, the guard itself overflows.
@end

## Out of bounds

The same reasoning removes checks in loops.

@walk cpp A search that looks one too far
== code
int allowed[4] = {3, 8, 11, 20};

bool isAllowed(int id) {
  for (int i = 0; i <= 4; i++) {
    if (allowed[i] == id) return true;
  }
  return false;
}
== step 4 5
| row allowed: 3 | 8 | 11 | 20
Rounds `i = 0` to `3` are ordinary. A match returns `true`.
== step 4
| i = 4
`4 <= 4`, so there's a fifth round.
== step 5
| ask: What does the standard say allowed[4] holds? :: nothing, reading it is undefined | zero | the value after 20, whatever it is
The array ends at index 3.
== step 7
| reachable = only after reading allowed[4]
So every run that gets to `return false` is undefined, and the compiler may assume there's none.
== step 3
| becomes = return true
A compiler is allowed to turn the whole function into `return true`, which lets **every** id in.
@end

You don't need to predict which rewrite a compiler will choose. You need to see that `<=` here is a security hole even if today's build happens to return `false`.

@code cpp An index that can't go wrong
Return the item at `index`, or nothing if there's no such item. The index comes from a user, so it may be any `int`.
== starter
#include <optional>
#include <vector>

std::optional<int> itemAt(const std::vector<int>& v, int index) {
  return v[index];
}
== solution
#include <optional>
#include <vector>

std::optional<int> itemAt(const std::vector<int>& v, int index) {
  if (index < 0 || index >= static_cast<int>(v.size())) return std::nullopt;
  return v[index];
}
== tests
vector<int> v{10, 20, 30};
check("first", itemAt(v, 0), optional<int>{10});
check("last", itemAt(v, 2), optional<int>{30});
check("one past the end", itemAt(v, 3), optional<int>{});
check("negative", itemAt(v, -1), optional<int>{});
check("empty vector", itemAt(vector<int>{}, 0), optional<int>{});
== wrong
#include <optional>
#include <vector>
std::optional<int> itemAt(const std::vector<int>& v, int index) {
  if (index >= static_cast<int>(v.size())) return std::nullopt;
  return v[index];
}
== hint
There are two ways for an index to be wrong.
== hint
`index < 0 || index >= static_cast<int>(v.size())`
== why
The check must come **before** the access. `v.at(index)` also checks, and reports a bad index by throwing, which stops the program here. Returning an optional lets the caller decide.
@end

@why Why leave anything undefined
Think about what defining it would cost. To give `v[10]` a fixed meaning, every single index would need a test while the program runs. To make signed overflow wrap, the compiler could no longer assume that a counter going up stays positive, and it would lose some loop optimisations. C++ also aims to run on very different processors, which disagree about what a bad address or an overflow does.

So the standard places the duty on the programmer, and you pay nothing for checks you don't need. The price is that a mistake can pass every test and fail a year later, on another compiler.
@end

## "But it worked"

@quiz A program with an out-of-bounds write has passed its tests for months. What do you know?
- The write is harmless | Something is being overwritten. It may be memory that nothing has used yet.
- It only goes wrong with `-O2`, so shipping with `-O0` is safe | `-O0` removes many rewrites, and the write past the end still happens. Nothing about it becomes defined.
- It would have crashed by now if it mattered | A crash isn't promised. Silence is one of the allowed outcomes.
+ Only that nothing has visibly broken yet | Right. A new compiler, a new option or one more local variable can change that.
@end

@quiz What about `add(readNumber(), readNumber())`, where `add` returns the sum of its two arguments?
+ Fine: the order is unspecified, but the sum is the same either way | Right. Unspecified is a problem only if the order changes your result. With `subtract(readNumber(), readNumber())` it would, so read into two variables first.
- Undefined, because the order isn't fixed | Not fixed is unspecified. Each call still happens completely, one after the other.
- Fine, because C++ goes left to right | It doesn't promise that for function arguments.
@end

## Catching it on your machine

The browser here runs your programs without any detector, so a bad access usually stays silent. On your own computer, ask the compiler to add checks:

```sh
g++ -std=c++20 -g -Wall -Wextra -fsanitize=address,undefined main.cpp -o app
./app
```

A **sanitizer** is checking code built into your program. Here's the start of a real report from a loop that read one item too many:

```text
ERROR: AddressSanitizer: heap-buffer-overflow
READ of size 4
    #0 in total(int const*, int) over.cpp:4
0x502000000020 is located 0 bytes after 16-byte region
```

It names the line, the size of the read and how far outside the block it was. For threads there's `-fsanitize=thread`, built separately. A sanitizer only sees what your run actually does, so it needs tests that reach the awkward cases.

@spot cpp This compiles. Marks are between 0 and 100. Find all three lines with undefined behaviour.
== code
#include <vector>

int finalMark(const std::vector<int>& marks) {
  int bonus;  ~~ declaring it is allowed, the trouble is reading it later
  int sum = 0;
  for (std::size_t i = 0; i <= marks.size(); i++) //!!
    sum += marks[i];  ~~ the body is right, the loop's condition is what lets i go too far
  const int* best = nullptr;
  for (int m : marks) {  ~~ a copy of each mark is allowed, the harm is in keeping its address
    if (!best || m > *best) best = &m; //!!
  }
  unsigned checks = 0;
  checks--;  ~~ unsigned arithmetic wraps to the largest value, which is defined
  return sum + *best + bonus; //!!
}
== why
`<=` reads one item past the end. `m` is a new local in every round, so `&m` is the address of an object that dies at the end of that round, and reading `*best` afterwards follows a dangling pointer. The last line reads `bonus`, which never got a value, and follows `best`, which is dangling, or null when there are no marks.
@end

@code cpp Three faults in one function
`summarise` should return the total of all readings and the highest one, or no highest value when there are none. It has three kinds of undefined behaviour. Readings can be as large as an `int` allows, and can all be negative.
== starter
#include <optional>
#include <vector>

struct Summary {
  long long total;
  std::optional<int> highest;
};

Summary summarise(const std::vector<int>& readings) {
  int total;
  int highest;
  for (std::size_t i = 0; i <= readings.size(); i++) {
    total += readings[i];
    if (readings[i] > highest) highest = readings[i];
  }
  return {total, highest};
}
== solution
#include <optional>
#include <vector>

struct Summary {
  long long total;
  std::optional<int> highest;
};

Summary summarise(const std::vector<int>& readings) {
  long long total = 0;
  std::optional<int> highest;
  for (int x : readings) {
    total += x;
    if (!highest || x > *highest) highest = x;
  }
  return {total, highest};
}
== tests
auto a = summarise({4, 9, 2});
check("total", a.total == 15, true);
check("highest", a.highest, optional<int>{9});
check("all negative", summarise({-7, -3}).highest, optional<int>{-3});
auto none = summarise({});
check("nothing: total is 0", none.total == 0, true);
check("nothing: no highest", none.highest, optional<int>{});
check("very large readings", summarise({2000000000, 2000000000}).total == 4000000000LL, true);
== wrong
#include <optional>
#include <vector>
struct Summary { long long total; std::optional<int> highest; };
Summary summarise(const std::vector<int>& readings) {
  int total = 0;
  std::optional<int> highest;
  for (int x : readings) { total = static_cast<int>(static_cast<unsigned>(total) + static_cast<unsigned>(x)); if (!highest || x > *highest) highest = x; }
  return {total, highest};
}
== wrong
#include <optional>
#include <vector>
struct Summary { long long total; std::optional<int> highest; };
Summary summarise(const std::vector<int>& readings) {
  long long total = 0;
  int highest = 0;
  for (int x : readings) { total += x; if (x > highest) highest = x; }
  if (readings.empty()) return {0, std::nullopt};
  return {total, highest};
}
== hint
Look at the loop's condition, the two declarations above it, and the type that the total is added up in.
== hint
A range-based `for` can't run off the end. `long long total = 0;` holds the large sums.
== hint
There's no number that can stand for "no highest yet". Keep a `std::optional<int>` and replace it when it's empty or smaller.
== why
Each fix removes a whole class of mistake: the range loop has no index, every variable starts with a value, and the sum has a type wide enough for its job. A `long long` return type alone wouldn't help, because adding in an `int` overflows before the result is converted.
@end

@deep Newer rules for uninitialised variables
This course uses C++20. C++26 changes reading an uninitialised local from undefined to **erroneous** behaviour: it's still a bug, the compiler may stop the program or warn, but the value is one the implementation chose, and the rest of the program keeps its meaning. Out-of-bounds access and signed overflow stay undefined. Initialising everything is right under both rules.
@end

@ask
? Is there a compiler option that removes undefined behaviour?
No single one. Some options define particular cases, such as `-fwrapv` in gcc and clang, which makes signed overflow wrap. Your code then depends on that option, so it's better to write code that doesn't need it.
? Why doesn't the compiler tell me when it deletes my check?
At that stage it's applying ordinary simplifications millions of times, many to code made by templates, where removing a test is exactly what you want. It can't tell which tests you cared about. Warnings catch some cases, and the sanitizer catches the overflow when it happens.
? Is Java or Python free of this?
Mostly. They check indexes and define overflow or use numbers without a fixed size, and pay for it while running. C++ lets you choose where to check.
@end

@card What may a program with undefined behaviour do? :: Anything, including appearing to work. No part of the run is promised.
@card What's the difference between unspecified and undefined? :: Unspecified gives one of a few allowed results. Undefined gives no guarantee at all.
@card Why can a compiler delete <code>if (x + 1 > x)</code>? :: Signed overflow is undefined, so it may assume it never happens, and then the test is always true.
@card How do you hunt undefined behaviour on your own machine? :: Build with <code>-fsanitize=address,undefined</code> (and <code>thread</code> for races) and run tests that reach the edge cases.
