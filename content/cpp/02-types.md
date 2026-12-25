---
title: Types, initialisation and conversions
goal: Predict the type and value of mixed arithmetic.
min: 25
---
@predict cpp Guess all three
#include <iostream>

int main() {
  int slices = 7;
  int people = 2;
  std::cout << slices / people << "\n";
  std::cout << -slices / people << "\n";
  std::cout << 7.0 / people << "\n";
}
== options
3.5\n-3.5\n3.5
3\n-3\n3.5
3\n-4\n3.5
4\n-3\n3.5
== output
3
-3
3.5
== why
Every value in C++ has a type, and the type decides what an operator does. Between two `int`s, `/` gives an `int`: the part after the point is thrown away, which moves the result **toward zero** (so -3.5 becomes -3, and not -4). With `7.0` on one side, it's division with fractions.
@end

## The types you'll use

| Type | Holds | Size on this site |
|---|---|---|
| `bool` | `true` or `false` | 1 byte |
| `char` | one character, stored as a small number | 1 byte |
| `int` | whole numbers, about -2.1 to 2.1 billion here | 4 bytes |
| `long long` | much bigger whole numbers | 8 bytes |
| `double` | numbers with fractions | 8 bytes |

A variable's type is fixed for its whole life. The language only promises minimum sizes, and each platform picks the real ones (the term is **implementation defined**). On this site `long` is 4 bytes, and on 64-bit Linux it's 8. When the size matters, include `<cstdint>` and say it: `std::int32_t`, `std::int64_t`.

You'll also meet `std::size_t`, the type of sizes such as `v.size()`. It's **unsigned**: it has no negative values. Here it's 32 bits, so it runs from 0 to 4,294,967,295.

A `std::vector<int>` is a list of `int`s that can grow. The type between `<` and `>` says what it holds.

## Always give a first value

```cpp
int count;        // no value chosen: holds garbage
int total = 0;    // good
int limit{100};   // good, brace form
```

A local variable without an initialiser does **not** start at zero. Its value is indeterminate, and in C++20, the version used here, reading it is undefined behaviour: the language makes no promise at all about what your program does.

The two forms differ in one way. `int x = 7.5;` compiles and stores 7, losing the fraction. `int x{7.5};` is a compile error, because braces refuse a conversion that could lose information (a **narrowing** conversion).

`auto` asks the compiler to take the type from the initialiser. `const` marks a variable that may not change after it's set, and `constexpr` marks a constant whose value is worked out while compiling.

```cpp
auto price = 4.5;               // double
const int seats = readSeats();  // set once, at run time
constexpr int perDay = 24 * 60; // known to the compiler
```

@quiz After these lines, what is `each`?<br>`int items = 7;` `auto each = items / 2;` `each = 3.9;`
- 3.9 | `each` can't turn into a `double` later. `auto` chose its type once, from the first value.
+ 3 | `items / 2` is an `int`, so `each` is an `int` for good. Assigning 3.9 drops the fraction.
- 4 | Converting to `int` cuts the fraction off. It doesn't round.
- It doesn't compile | `=` allows narrowing. Only brace initialisation refuses it.
@end

## When two types meet

An operator needs both sides in one type. So before it works, C++ converts.

@rule What happens to the two sides of `+ - * / %` and comparisons
1. `bool`, `char` and `short` become `int` first. This is **promotion**.
2. If either side is a floating type such as `double`, the other becomes that floating type.
3. Otherwise both are whole numbers. If both are signed, or both unsigned, the smaller type becomes the bigger one.
4. If one is signed and one unsigned, and the unsigned type is **at least as big**, the signed value becomes unsigned.
5. If the signed type is bigger and can hold every value of the unsigned one, the unsigned value becomes signed. (In the rare case that it's bigger in name but can't, both become its unsigned version.)

"Bigger" means higher in the order `int`, `long`, `long long`. The rules look only at the two sides of **this one operator**, never at where the result will be stored.
@end

@walk cpp Where the fraction is lost
== code
double share = 7 / 2 * 2.0;
== step 1
| expr~: 7 / 2 * 2.0
`/` and `*` have the same rank, so they go left to right. The first operator is `/`, and it sees only `7` and `2`.
== step 1
| expr~: «3» * 2.0
| ask: What happens to the 3 next? :: it becomes 3.0 | 2.0 becomes 2 | it goes back to 3.5
Both were `int`, so rule 3 applies and the result is the `int` 3. The half is gone now.
== step 1
| expr~: «3.0» * 2.0
`*` has a `double` on the right, so rule 2 converts the 3.
== step 1
| expr~: «6.0»
| share = 6.0
`share` is a `double`, but that didn't help the division, which had already happened.
@end

To force a conversion yourself, write `static_cast<double>(slices) / people`. It makes a `double` copy of `slices`, and rule 2 does the rest.

@code cpp Average of some readings
Return the average of the readings as a `double`, and 0 for an empty list. Readings can be negative.
== starter
#include <vector>

double average(const std::vector<int>& readings) {
  int sum = 0;
  for (int r : readings) sum += r;
  return sum / readings.size();
}
== solution
#include <vector>

double average(const std::vector<int>& readings) {
  if (readings.empty()) return 0.0;
  int sum = 0;
  for (int r : readings) sum += r;
  return static_cast<double>(sum) / readings.size();
}
== tests
check("3 and 4", average({3, 4}), 3.5);
check("negative readings", average({-3, -5}), -4.0);
check("empty list", average({}), 0.0);
== wrong
#include <vector>
double average(const std::vector<int>& readings) {
  if (readings.empty()) return 0.0;
  int sum = 0;
  for (int r : readings) sum += r;
  return static_cast<double>(sum / readings.size());
}
== hint
`const std::vector<int>&` means the function reads the caller's list without copying it. Look at the last line: which types does `/` see?
== hint
`sum` is an `int` and `size()` is unsigned. By rule 4 a negative sum is turned into a huge positive number.
== hint
Convert `sum` to `double` **before** dividing, and handle the empty list first.
== why
`static_cast<double>(sum)` changes one side before the division, so rule 2 applies and `size()` becomes a `double` too. Casting the finished result comes too late.
@end

## Signed meets unsigned

Rule 4 causes some of the strangest bugs in C++.

@walk cpp Is -1 smaller than 3?
== code
std::vector<int> v{10, 20, 30};
int i = -1;
bool inside = i < v.size();
== step 1
| v.size() = 3
The size has type `std::size_t`, which is unsigned.
== step 2
| i = -1
An ordinary signed `int`.
== step 3
| ask: What does the comparison see on the left? :: 4294967295 | -1 | 1
| expr~: -1 < 3
Two different signednesses meet, and `size_t` is at least as big as `int`. Rule 4 converts the **signed** side.
== step 3
| expr~: «4294967295» < 3
An unsigned type can't hold -1. The conversion counts round from the top: -1 becomes the largest value.
== step 3
| expr~: «false»
| inside = false
So -1 is "not less than" 3. Many compilers can warn about this, but this site has that warning turned off.
@end

Unsigned arithmetic **wraps** round like this by definition: `0u - 1` is the largest value (the `u` makes a literal unsigned). Signed arithmetic doesn't. Going past the largest `int` is **undefined behaviour**.

@predict cpp
#include <iostream>
#include <vector>

int main() {
  std::vector<int> queue;
  unsigned stock = 2;
  stock = stock - 3;
  std::cout << (stock > 100) << "\n";
  std::cout << (queue.size() - 1 > 5) << "\n";
  char letter = 'A';
  std::cout << letter + 1 << "\n";
}
== options
0\n0\nB
1\n1\n66
1\n1\nB
1\n0\n66
== output
1
1
66
== why
A `bool` prints as 1 or 0. Making something unsigned doesn't stop it going below zero, it turns "below zero" into an enormous number. The last line is promotion: `letter` becomes the `int` 65 before `+`, so the result is a number.
== step 7
| expr~: 2 - 3
| stock = 4294967295
The literal `3` is signed, `stock` is unsigned and just as big, so the subtraction is done in unsigned and wraps.
== step 9
| queue.size() = 0
`0 - 1` in unsigned is the largest value, which is more than 5.
== step 11
| expr~: «65» + 1
`'A'` is stored as 65. Rule 1 makes it an `int`.
@end

@why Why C++ converts like this
C++ grew out of C and kept C's conversion rules, so that C code means the same thing in both. Those rules stay close to what processors do, which makes them cheap and sometimes surprising.

The C++ Core Guidelines, written by people including the language's creator, give the working advice: use signed types for arithmetic, even for values that shouldn't be negative, and don't mix signed with unsigned. When a library hands you an unsigned size, convert it once, with `static_cast<int>(v.size())`.
@end

## Control flow, quickly

`if`, `while` and `for` look as they do in other languages with braces. The condition goes in round brackets.

```cpp
for (int i = 0; i < 3; i++) { }   // counts 0, 1, 2
for (int r : readings) { }        // every item in turn (range-for)
while (stock > 0) { }
```

`switch` jumps to the matching `case` and then **keeps going** through the following ones until it meets a `break`. That's called falling through.

@spot cpp Zone A should cost 5, but it costs 9. Where is the mistake?
== code
int shipping(char zone) {
  int cost = 0;
  switch (zone) {
    case 'A':  ~~ the label itself is right
      cost = 5; //!!
    case 'B':
      cost = 9;
      break;  ~~ this one stops B from running into default
    default:
      cost = 20;  ~~ nothing follows, so it needs no break
  }
  return cost;
}
== why
After `cost = 5;` there's no `break`, so execution runs on into the code for B and overwrites the 5. GCC's `-Wextra` warns about this. Clang needs `-Wimplicit-fallthrough`.
@end

@code cpp Two traps at once
`midpoint` gets `0 <= low <= high` and must return the number halfway between, rounded down, even when both are near two billion. `countRises` counts the places where the next item is bigger than this one. It must give 0 for an empty list.
== starter
#include <vector>

int midpoint(int low, int high) {
  return (low + high) / 2;
}

int countRises(const std::vector<int>& v) {
  int rises = 0;
  for (std::size_t i = 0; i < v.size() - 1; i++) {
    if (v[i] < v[i + 1]) rises++;
  }
  return rises;
}
== solution
#include <vector>

int midpoint(int low, int high) {
  return low + (high - low) / 2;
}

int countRises(const std::vector<int>& v) {
  int rises = 0;
  for (std::size_t i = 0; i + 1 < v.size(); i++) {
    if (v[i] < v[i + 1]) rises++;
  }
  return rises;
}
== tests
check("small numbers", midpoint(2, 7), 4);
volatile int big = 2000000000;
check("near two billion", midpoint(big, big + 100), 2000000050);
check("two rises", countRises({1, 3, 2, 5}), 2);
check("one item", countRises({4}), 0);
check("empty list", countRises({}), 0);
== wrong
#include <vector>
int midpoint(int low, int high) {
  return (static_cast<long>(low) + high) / 2;
}
int countRises(const std::vector<int>& v) {
  int rises = 0;
  for (std::size_t i = 0; i + 1 < v.size(); i++) if (v[i] < v[i + 1]) rises++;
  return rises;
}
== hint
`low + high` is an `int` sum. What if it's more than about 2.1 billion?
== hint
The distance `high - low` always fits. Start at `low` and add half of it.
== hint
For an empty list, `v.size() - 1` isn't -1. Move the `1` to the other side: `i + 1 < v.size()`.
== why
`low + (high - low) / 2` never makes a number bigger than `high`. And `i + 1 < v.size()` avoids subtracting from an unsigned value at all. Casting to `long` doesn't help here, because `long` is only 32 bits on this platform. `long long` would.
@end

@ask
? Is `double` exact?
No. It stores binary fractions, so `0.1 + 0.2 == 0.3` is false, as in most languages. Count money in whole cents with an integer type.
? Should I write `auto` everywhere?
Use it when the type is plain from the right side or tiresome to write. When the exact type matters, as in arithmetic, name it.
? What's the difference between `const` and `constexpr`?
`const` means "won't change after it's set", and the value may only be known when the program runs. `constexpr` means the compiler must know the value.
@end

@card What is <code>7 / 2 * 2.0</code>, and why? :: <code>6.0</code>. <code>7 / 2</code> is done first between two ints and gives 3. Only then does a double appear.
@card Why is <code>-1 < v.size()</code> false? :: size() is unsigned and at least as big as int, so -1 is converted to a huge unsigned number.
@card Signed and unsigned overflow: what's the difference? :: Unsigned wraps round by definition. Signed overflow is undefined behaviour.
