---
title: Values, references, pointers
goal: Say exactly what gets copied, and what is shared.
min: 11
---
In Python, names share objects. In C++, assignment **copies** by default. That one difference explains most of the language.

@predict cpp
#include <iostream>
#include <vector>

int main() {
  std::vector<int> a{1, 2};
  auto b = a;
  auto& c = a;
  b.push_back(3);
  c.push_back(4);
  std::cout << a.size() << " " << b.size() << "\n";
}
== output
3 3
== why
`b` is a full copy, so its push doesn't touch `a`. `c` is a **reference**, a second name for `a`, so its push does.
@end

| Write | Means |
|---|---|
| `T x` | my own copy |
| `const T& x` | look, don't touch, no copy. The default for big inputs |
| `T& x` | I'm going to change yours |
| `T* p` | an address, which may be `nullptr` |

@code cpp Look, don't copy
`total` copies a possibly huge vector on every call. Change its parameter so that it doesn't copy and can't change the caller's data. Then make `doubleAll` change the caller's vector in place.
== starter
#include <vector>

int total(std::vector<int> xs) {
  int sum = 0;
  for (int x : xs) sum += x;
  return sum;
}

void doubleAll(std::vector<int> xs) {
  for (int x : xs) x *= 2;
}
== solution
#include <vector>

int total(const std::vector<int>& xs) {
  int sum = 0;
  for (int x : xs) sum += x;
  return sum;
}

void doubleAll(std::vector<int>& xs) {
  for (int& x : xs) x *= 2;
}
== tests
vector<int> v{1, 2, 3};
check("total", total(v), 6);
doubleAll(v);
check("doubled in place", v, vector<int>{2, 4, 6});
int (*f)(const vector<int>&) = &total;
check("takes a const reference", f != nullptr, true);
== wrong
#include <vector>
int total(const std::vector<int>& xs) { int s = 0; for (int x : xs) s += x; return s; }
void doubleAll(std::vector<int>& xs) { for (int x : xs) x *= 2; }
== hint
Two places need a reference in `doubleAll`: the parameter **and** the loop variable.
== why
`for (int x : xs)` copies each item. Use `for (auto& x : xs)` to change them, or `const auto&` to read big ones cheaply.
@end

@predict cpp
#include <iostream>

int main() {
  int x = 5;
  int* p = &x;
  *p = 7;
  int* q = p;
  std::cout << x << " " << (p == q) << " " << *q << "\n";
}
== output
7 1 7
== why
`&x` is the address of `x`. `*p` follows the address. Copying a pointer copies the address, so `p` and `q` lead to the same place.
@end

@quiz What's wrong with `int& f() { int x = 5; return x; }`?
- Nothing | It may even seem to work, which is worse.
+ It returns a reference to a variable that's gone when the function ends | Right. That's a **dangling reference**, and using it is undefined behaviour: anything may happen.
- `x` should be const | That doesn't help. It still disappears.

@end

@ask
? What is undefined behaviour?
Code the language makes no promises about, such as reading past the end of an array. The compiler assumes it never happens, so results can be bizarre. Turn on sanitizers (`-fsanitize=address,undefined`) while developing.
? When do I use a pointer instead of a reference?
When it may be "nothing" (`nullptr`), or when it must point somewhere else later.
? What does `auto` do?
It lets the compiler work out the type. It drops references, so write `auto&` when you want one.
@end

@card What does <code>auto b = a;</code> do to a vector in C++? :: Copies the whole thing. <code>auto&amp; b = a;</code> gives a second name for the same one.
@card The default way to pass a big object you only read? :: <code>const T&amp;</code>
