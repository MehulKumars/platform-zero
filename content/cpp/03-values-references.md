---
title: Copies and references
goal: Say exactly what gets copied.
min: 25
---
In Python or JavaScript, `b = a` on a list gives you a second name for one list. Try the same line in C++.

@predict cpp
#include <iostream>
#include <vector>

int main() {
  std::vector<int> a{1, 2};
  auto b = a;
  auto& c = a;
  b.push_back(3);
  c.push_back(4);
  c.push_back(5);
  std::cout << a.size() << " " << b.size() << "\n";
}
== options
5 5
4 3
2 3
3 3
== output
4 3
== why
`b` is a **copy** of the whole list, so its push stays in `b`. `c` has a `&` in its type, which makes it a **reference**: another name for `a`. Both pushes through `c` went into `a`.
== step 6
| row Objects: a: 1 2
`a` is an **object**: a piece of memory with a type, here a vector.
== step 7
| row Objects: a: 1 2 | b: 1 2
A second object with its own copies of the items.
== step 8
| row Objects: a, also called c: 1 2 | b: 1 2
No new object. `c` is a second name.
== step 9
| row Objects: a, also called c: 1 2 | b: 1 2 3
== step 9
Only `b` grew.
== step 10 11
| row Objects: a, also called c: 1 2 4 5 | b: 1 2 3
| out: 4 3
`a` has four items and `b` has three.
@end

## A variable is its own object

In C++ a variable names an object with its own storage. `b = a` copies the **value** of `a` into `b`'s storage, and that's true for an `int`, a `std::string`, a `std::vector` of a million items and your own types. (A vector keeps its items in a separate block of memory, and copying the vector copies that block too.) Afterwards the two have nothing to do with each other.

A reference has no storage you can reach. It's a name for an object that already exists.

@rule How a reference behaves
1. `T& r = x;` makes `r` another name for `x`. `T` stands for any type.
2. It must be given its object on that same line. `int& r;` doesn't compile.
3. It can never be moved to another object.
4. So every later use of `r` is a use of `x`. In particular `r = y;` copies the value of `y` **into `x`**.
5. `const T& r = x;` is a name you can read through and not write through. It can also name a temporary value, such as the result of `a + b`, which then lives as long as `r`.
@end

@walk cpp Assigning to a reference
== code
#include <iostream>

int main() {
  int x = 1;
  int y = 2;
  int& r = x;
  r = y;
  y = 9;
  std::cout << x << " " << r << " " << y << "\n";
}
== step 4
| row Objects: x: 1
== step 4
One object, holding 1.
== step 5
| row Objects: x: 1 | y: 2
A second object.
== step 6
| row Objects: x, also called r: 1 | y: 2
`r` is bound to `x`. This is the only moment its target is chosen.
== step 7
| ask: What does r = y change? :: the value inside x | which object r names | nothing
| row Objects: x, also called r: 2 | y: 2
It reads the 2 from `y` and writes it into the object `r` names, which is `x`. `r` still means `x`.
== step 8
| row Objects: x, also called r: 2 | y: 9
Changing `y` now has no effect on `x`. The value was copied, once.
== step 9
| out: 2 2 9
`x` and `r` are the same object, so they can never differ.
@end

## Passing to a function

A parameter is a new variable, set from the argument when the function is called. So the same choice appears: copy, or refer.

| Parameter | What the function gets | Use it when |
|---|---|---|
| `int n` | its own copy | the type is small and cheap: `int`, `double`, `char`, `bool` |
| `const std::string& s` | the caller's object, read only | the type may be big and you only look |
| `std::string& s` | the caller's object, writable | the function's job is to change it |
| `std::string s` | its own copy | you need a copy to work on anyway |

A function's **result** is normally returned by value: `std::string greet()`. That doesn't have to mean an expensive copy, as you'll see in the lesson on moving.

@sort Pick a parameter type for each job
== buckets
By value `T`
`const T&`
`T&`
== items
1 Square an `int` | Copying an `int` costs as little as referring to it.
2 Count the vowels in a book stored as a `std::string` | It may be huge, and you only read it.
3 Sort the caller's list in place | The caller must see the change.
2 Find the longest name in a `std::vector<std::string>` | Read only, and copying every string would be waste.
3 Add a greeting to the end of the caller's message | The point is to change their object.
1 Check whether a `char` is a digit | One byte. Copy it.
== why
First ask whether the caller should see changes. If yes, `T&`. If no, copy small things and pass big ones by `const&`.
@end

@why Why C++ copies by default
With copies, each object belongs to exactly one variable. Nobody else can change your list behind your back, and you know when it stops existing: when its variable does. Those two facts are the base for how C++ frees memory without a garbage collector.

The price is that a copy can be large and easy to miss, since `auto b = a;` looks cheap. References are how you say "don't copy here". Bjarne Stroustrup, who created C++, has written that he added them mainly so that his own operators, such as `+` on two complex numbers, could take their operands without copying and still be written naturally.
@end

@code cpp Look, don't copy
`total` copies a possibly huge list on every call. Change its parameter so it doesn't copy and can't change the caller's data. Then make `doubleAll` really change the caller's list.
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
check("total takes a const reference", f != nullptr, true);
== wrong
#include <vector>
int total(const std::vector<int>& xs) { int s = 0; for (int x : xs) s += x; return s; }
void doubleAll(std::vector<int>& xs) { for (int x : xs) x *= 2; }
== hint
`doubleAll` needs a reference in two places.
== hint
The parameter is `std::vector<int>& xs`. Then look at the variable in the loop.
== why
`for (int x : xs)` copies each item into `x`, so doubling `x` changes a throwaway copy. `for (int& x : xs)` makes `x` a name for the item itself.
@end

## Loops and `auto`

The range-for has the same three choices:

```cpp
for (auto name : names)        // copies each string
for (auto& name : names)       // names the item, may change it
for (const auto& name : names) // names the item, read only
```

`auto` on its own always gives you a new object. It takes the type of the initialiser and drops the `&` and any `const` on the object itself. Write the `&` yourself when you want a reference.

@spot cpp Every price should drop by 10, but nothing changes. Which line?
== code
#include <vector>

void discount(std::vector<int>& prices) {  ~~ the caller's list is passed by reference
  for (auto p : prices) { //!!
    p = p - 10;  ~~ this subtracts correctly, from whatever p is
  }
}
== why
`auto p` is a copy of each price. It needs to be `auto& p`. A good parameter doesn't help if the loop copies again.
@end

@predict cpp
#include <iostream>
#include <vector>

int main() {
  std::vector<int> scores{50, 60};
  int& first = scores[0];
  auto a = first;
  auto& b = first;
  const int& c = first;
  a = 1;
  b = 2;
  std::cout << scores[0] << " " << a << " " << c << "\n";
}
== output
2 1 2
== why
`first` is a reference, but `auto a = first;` still makes a copy, because `auto` drops the `&`. `b` names `scores[0]`, so assigning 2 changes the list. `c` names it too: it can't write, but it sees what others write.
@end

@code cpp Swap two seats
Write `swapValues` so that after `swapValues(x, y)` the caller's two variables have traded values. Change the parameters and the body.
== starter
void swapValues(int a, int b) {
  a = b;
  b = a;
}
== solution
void swapValues(int& a, int& b) {
  int old = a;
  a = b;
  b = old;
}
== tests
int x = 3, y = 8;
swapValues(x, y);
check("x got y's value", x, 8);
check("y got x's value", y, 3);
== wrong
void swapValues(int& a, int& b) {
  a = b;
  b = a;
}
== hint
The function must change the caller's variables. What does that need in the parameter list?
== hint
After `a = b;`, the old value of `a` is gone. Save it first.
== why
The references let you reach `x` and `y`. The extra variable holds one value while you overwrite it. The library has this as `std::swap`.
@end

@code cpp Hand back the longest name itself
Return a reference to the longest string **inside the caller's list**, so that changing the result changes the list. If two are equally long, take the first. The list is never empty, and finding the name must not change it.
== starter
#include <string>
#include <vector>

std::string& longest(std::vector<std::string>& names) {
  std::string best = names[0];
  for (const auto& n : names) {
    if (n.size() > best.size()) best = n;
  }
  return best;
}
== solution
#include <string>
#include <vector>

std::string& longest(std::vector<std::string>& names) {
  std::size_t best = 0;
  for (std::size_t i = 1; i < names.size(); i++) {
    if (names[i].size() > names[best].size()) best = i;
  }
  return names[best];
}
== tests
vector<string> v{"Bo", "Amara", "Li", "Chidi"};
string& r = longest(v);
check("it is the item in the list", &r == &v[1], true);
check("the list is unchanged", v, vector<string>{"Bo", "Amara", "Li", "Chidi"});
if (&r == &v[1]) { r += "!"; }
check("changing the result changes the list", v[1], "Amara!");
== wrong
#include <string>
#include <vector>
std::string& longest(std::vector<std::string>& names) {
  std::string& best = names[0];
  for (auto& n : names) if (n.size() > best.size()) best = n;
  return best;
}
== hint
`best` in the starter is a new string that dies when the function ends. The reference you return would name nothing.
== hint
Making `best` a reference isn't enough: `best = n` would copy `n` into the first item. A reference can't be moved.
== hint
Remember the **position** of the best name, as a number, and return `names[best]` at the end.
== why
An index can change as often as you like, and the reference is made once, at the `return`, to an item that belongs to the caller. It stays valid after the function ends because the item does. (Adding to the list later can end that, as a coming lesson shows.)
@end

@ask
? Is `const auto&` always best in a loop?
For strings and other objects, yes. For `int` or `char`, plain `auto` is as cheap and clearer.
? Can a function take a reference to a literal such as `5`?
A `const int&` can. A plain `int&` can't, because there's no variable to change.
? Where do pointers come in?
A pointer also leads to an object, but it's a value you can change, and it can point at nothing. That's the next lesson.
@end

@card What does <code>auto b = a;</code> do to a vector? :: Copies the whole vector. <code>auto&amp; b = a;</code> gives a second name for the same one.
@card <code>r</code> is a reference to <code>x</code>. What does <code>r = y;</code> do? :: Copies the value of y into x. A reference can't be moved to another object.
@card The default way to pass a big object you only read? :: <code>const T&amp;</code>
