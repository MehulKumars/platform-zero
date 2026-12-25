---
title: Pointers and arrays
goal: Follow addresses through arrays safely.
min: 25
---
Every object sits somewhere in memory, and that place has a number, its **address**. A **pointer** is a variable whose value is an address.

```cpp
int x = 5;
int* p = &x;  // p holds the address of x
*p = 7;       // go to that address and write 7
```

`int*` is the type "pointer to `int`". `&x` in front of a variable means "the address of `x`". `*p` in front of a pointer means "the object at that address", and using it is called **dereferencing**.

@predict cpp
#include <iostream>

int main() {
  int x = 5;
  int y = 100;
  int* p = &x;
  int* q = p;
  *q = 7;
  p = &y;
  std::cout << x << " " << *p << " " << *q << "\n";
}
== options
5 100 7
7 100 7
7 100 100
100 100 100
== output
7 100 7
== why
Copying a pointer copies the address, not the `int`. So `p` and `q` first led to the same object, and writing through `q` changed `x`. Then `p` was given a new address. `q` kept its own.
== step 4 5
| row Objects: x: 5 | y: 100
Two `int`s. Each has its own address.
== step 6 7
| p = address of x
| q = address of x
Two pointer variables, holding the same address.
== step 8
| row Objects: x: 7 | y: 100
`*q` is `x`.
== step 9
| p = address of y
| out: 7 100 7
Unlike a reference, a pointer can be re-aimed. Only `p` moved.
@end

## Pointers and references side by side

A reference is bound once and always means its object. A pointer is an ordinary value: you can change where it points, copy it, store it in a list, and it can point at **nothing**, written `nullptr`.

Dereferencing `nullptr` is undefined behaviour, so check before you follow a pointer that might be empty:

```cpp
if (p != nullptr) {
  std::cout << *p;
}
```

For a pointer to an object with members, `p->name` is short for `(*p).name`: follow the pointer, then take the member.

`const` can stand in two places, and they protect different things. Read the type from right to left.

| Declaration | Read as | `*p = 1;` | `p = &y;` |
|---|---|---|---|
| `const int* p` | pointer to a constant int | no | yes |
| `int* const p` | constant pointer to an int | yes | no |

@quiz A function only needs to read a sensor's value, and there may be no sensor connected. Which parameter fits?
- `int& reading` | A reference must always name an object, so it can't express "no sensor".
+ `const int* reading` | `nullptr` can mean "none", and `const` promises not to write through it.
- `int* const reading` | This stops the pointer being re-aimed, and still lets the function overwrite the reading.
- `int reading` | A copy can't say "none", unless you pick a magic number for it.
@end

@rule Pointer or reference
1. Use a **reference** when there's always an object and it stays the same one.
2. Use a **pointer** when "nothing" is a possible answer, or when you need to re-aim it.
3. In modern C++, a raw pointer (a plain `T*`) should only **look**. Whoever holds one isn't responsible for destroying the object.
@end

## Arrays

C++ has a built-in array, inherited from C: `int a[5]{10, 20, 30, 40, 50};`. It's five `int`s side by side in memory, and the size is fixed when you write it.

In most expressions the name `a` turns into a pointer to the first item. This is called **decay**. After `int* p = a;`, the pointer knows where the items start and nothing about how many there are.

Adding to a pointer counts in **items**, not bytes. `p + 2` is the address two `int`s further on. And `a[2]` means exactly `*(a + 2)`, which is why `[]` works on pointers too.

@viz Walking along an array
Watch where `p` points. Each step moves by whole items.
== draw
a = [10, 20, 30, 40, 50]
p = 0
show(array(a, name="a", p=p), vars(**{"*p": a[p]}), note="`int* p = a;` The array name decays, so `p` holds the address of item 0.")
show(array(a, name="a", hi=2, p=p), vars(**{"*(p + 2)": a[2]}), note="`p + 2` is the address of item 2. The `*` reads it. `p` itself hasn't moved, and `p[2]` means the same thing.", ask=("`p++` runs next. What does `*p` give?", ["20", "11", "10"]))
p = 1
show(array(a, name="a", p=p), vars(**{"*p": a[p]}), note="`p++` moves the pointer one **item** on, 4 bytes for an `int` here. It doesn't add 1 to the 10.")
end = 5
show(array(a + ["?"], name="a, and what lies after it", dim=5, p=1, end=end), note="`a + 5` points **one past the end**. You may form this address and compare with it, which loops do. You may not dereference it: there's no item there.")
show(array(a + ["?"], name="a, and what lies after it", bad=5, p=end), note="`*(a + 5)` or `a[5]` compiles. Nothing checks it. It's undefined behaviour, and it often reads whatever bytes happen to be there.")
@end

@predict cpp
#include <iostream>

void report(int* p) {
  std::cout << sizeof(p) << "\n";
}

int main() {
  int a[5]{1, 2, 3, 4, 5};
  std::cout << sizeof(a) << "\n";
  report(a);
}
== options
5\n5
20\n20
20\n4
5\n4
== output
20
4
== why
`sizeof` gives a size in bytes. In `main`, `a` is still an array of five 4-byte `int`s. Passing it decays it to a pointer, and a pointer here is 4 bytes (8 on most desktop computers), however long the array was.
@end

So a function that takes an array needs the length passed separately, and the two can disagree. Writing `int a[]` as a parameter changes nothing: it's still a pointer.

@spot cpp This should add the `n` items. Sometimes the answer is nonsense.
== code
int sumAll(const int* a, int n) {  ~~ a pointer and a length, the usual pair
  int sum = 0;
  for (int i = 0; i <= n; i++) { //!!
    sum += a[i];  ~~ the right access, as long as i stays in range
  }
  return sum;
}
== why
With `<=`, the last round reads `a[n]`, one past the end. The items are numbered 0 to `n - 1`, so the condition is `i < n`.
@end

@code cpp Find a score
Return a pointer to the first item equal to `wanted` among the first `n`, or `nullptr` if there is none.
== starter
int* findScore(int* scores, int n, int wanted) {
  return scores;
}
== solution
int* findScore(int* scores, int n, int wanted) {
  for (int i = 0; i < n; i++) {
    if (scores[i] == wanted) return scores + i;
  }
  return nullptr;
}
== tests
int a[5]{70, 85, 90, 85, 60};
check("finds the first 85", findScore(a, 5, 85) == a + 1, true);
check("finds the last item", findScore(a, 5, 60) == a + 4, true);
check("missing gives nullptr", findScore(a, 5, 11) == nullptr, true);
check("looks at n items only", findScore(a, 3, 60) == nullptr, true);
== wrong
int* findScore(int* scores, int n, int wanted) {
  int* found = nullptr;
  for (int i = 0; i < n; i++) if (scores[i] == wanted) found = scores + i;
  return found;
}
== hint
The address of item `i` is `scores + i`, also written `&scores[i]`.
== hint
Return as soon as you find it. Return `nullptr` only after the loop has looked everywhere.
== why
A pointer can answer both "where" and "nowhere" in one value. The caller can write through it to change the score, and must check for `nullptr` first.
@end

## Keeping the length with the data

Modern C++ has types that don't lose the length:

- `std::array<int, 5>` is a fixed-size array that knows its size and can be copied like any value.
- `std::vector<int>` can grow. It's the usual choice.
- `std::span<const int>`, from `<span>`, is a **view**: a pointer and a length in one object. It copies no items, and it can look at an array, a `std::array` or a `vector`.

A function that takes a span accepts any of them. You can use range-for on it, and `s.size()` gives the length.

@code cpp Rain over some days
`rainfall` gets some daily readings and returns their sum. A negative reading means the gauge failed, so leave it out.
== starter
#include <span>

int rainfall(std::span<const int> days) {
  return days[0];
}
== solution
#include <span>

int rainfall(std::span<const int> days) {
  int sum = 0;
  for (int mm : days) {
    if (mm > 0) sum += mm;
  }
  return sum;
}
== tests
int week[7]{0, 4, -1, 10, 2, -1, 3};
check("a built-in array", rainfall(week), 19);
vector<int> two{5, 6};
check("a vector", rainfall(two), 11);
check("part of an array", rainfall(std::span<const int>(week + 1, 3)), 14);
check("no days", rainfall({}), 0);
== wrong
#include <span>
int rainfall(std::span<const int> days) {
  int sum = 0;
  for (int mm : days) sum += mm;
  return sum;
}
== hint
A span works in a range-for, the same as a vector.
== hint
Add `mm` only when it's above zero.
== why
The length travels inside the span, so there's no second argument that could be wrong. A span doesn't own the items: it's only good while the array it looks at still exists.
@end

## Two positions at once

Many array jobs use two positions that move toward each other. Try it first with plain indexes.

@sim pointers
The list is sorted. Move the two marks until their numbers add up to the target.
@end

With pointers it looks the same: one starts at the first item, the other at the end.

@code cpp Reverse in place
Reverse the items from `first` up to, but **not including**, `last`. So `flipRange(a, a + 5)` reverses five items. Use no second array.
== starter
#include <utility>

void flipRange(int* first, int* last) {
  // std::swap(*p, *q) trades two items
}
== solution
#include <utility>

void flipRange(int* first, int* last) {
  while (first < last) {
    --last;
    if (first < last) std::swap(*first, *last);
    ++first;
  }
}
== tests
int a[5]{1, 2, 3, 4, 5};
flipRange(a, a + 5);
check("odd length", vector<int>(a, a + 5), vector<int>{5, 4, 3, 2, 1});
int b[4]{1, 2, 3, 4};
flipRange(b, b + 4);
check("even length", vector<int>(b, b + 4), vector<int>{4, 3, 2, 1});
int c[5]{1, 2, 3, 4, 5};
flipRange(c + 1, c + 4);
check("only the middle part", vector<int>(c, c + 5), vector<int>{1, 4, 3, 2, 5});
flipRange(c, c);
check("an empty range changes nothing", c[0], 1);
== wrong
#include <utility>
void flipRange(int* first, int* last) {
  while (first < last) {
    std::swap(*first, *last);
    ++first;
    --last;
  }
}
== wrong
#include <utility>
void flipRange(int* first, int* last) {
  int n = last - first;
  for (int i = 0; i < n; i++) std::swap(first[i], last[-1 - i]);
}
== hint
`last` is one past the end. Step it back before you read through it.
== hint
Swap the two outer items, move both pointers inward, and repeat while `first < last`.
== hint
Stop when they meet or cross. Going on would swap everything back.
== why
"Start, and one past the end" is how the whole standard library describes a range. An empty range is then `first == last`, with no special case, and the length is `last - first`.
@end

@why Why arrays forget their length
C got its arrays from the earlier language B, and turns an array into a pointer to its first item when you use it in an expression. That made an array cost nothing beyond its items, and passing one to a function cost one address, however big it was. C++ kept this to stay compatible with C.

The price is that the length is lost on the way, and reading past the end is one of the oldest and most dangerous bugs in software. `std::span` puts the length back beside the address, for the cost of one extra number.
@end

@ask
? Does `[]` on a vector check the index?
No. Like an array, `v[i]` trusts you. `v.at(i)` checks. With exceptions switched off, as here, a bad index in `at` ends the program.
? What's `int* a, b;`?
`a` is a pointer and `b` is a plain `int`, because the `*` belongs to one name. Declare one variable per line.
? Is `nullptr` the same as 0?
In old code you'll see `0` or `NULL`. `nullptr` has its own type, so it can't be mistaken for the number.
@end

@card What happens to a built-in array passed to a function? :: It decays to a pointer to its first item, and the length is lost.
@card What does <code>a[i]</code> mean for a pointer or array <code>a</code>? :: <code>*(a + i)</code>: move i items along and dereference. Nothing checks the bounds.
@card <code>const int*</code> or <code>int* const</code>: which protects the int? :: <code>const int*</code>. The other one stops the pointer being re-aimed.
