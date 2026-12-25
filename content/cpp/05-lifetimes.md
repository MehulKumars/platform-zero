---
title: Stack, heap and lifetimes
goal: Say when each object dies and spot a dangling reference.
min: 28
---
Every object in a C++ program has a **lifetime**: it starts, it's used, and it ends. After the end, the memory may be given to something else. A pointer or reference that still leads there is **dangling**.

No garbage collector keeps things alive because you're still looking at them. You have to know when each object dies.

## Local variables live on the stack

A variable declared inside a function or block has **automatic** storage. It's created when execution reaches its declaration and destroyed at the closing brace of its block, the last one created going first.

These variables live in the **stack**. Each call gets a new slice of it, called a **frame**, and the frame is given back when the call returns.

@walk cpp Two calls and their frames
== code
#include <iostream>

int square(int n) {
  int result = n * n;
  return result;
}

int main() {
  int side = 3;
  int a = square(side);
  int b = square(a);
  std::cout << b << "\n";
}
== step 9
| row Stack: main: side=3
`main` has a frame, and `side` is in it.
== step 10
| row Stack: main: side=3 | square: n=3
The call adds a frame on top. `n` is a new object holding a copy of `side`.
== step 4
| row Stack: main: side=3 | square: n=3, result=9
`result` is created in the same frame.
== step 10
| row Stack: main: side=3, a=9
The value 9 is copied out to `a`. Then the whole frame goes, taking `result` and `n` with it.
== step 11
| row Stack: main: side=3, a=9 | square: n=9
| ask: Is the n of this call the same object as before? :: No, a new one in a new frame | Yes, functions reuse their variables | Yes, because it has the same name
A new call, a new frame. It may well use the same bytes as the old one, and it's still a different object.
== step 12
| row Stack: main: side=3, a=9, b=81
| out: 81
The second frame is gone too.
@end

Now keep a way back into a frame after it has gone:

```cpp
int& makeCounter() {
  int count = 0;
  return count;   // a name for an object that is about to die
}

int& c = makeCounter();
c++;              // undefined behaviour: count no longer exists
```

The compiler warns about this one. A pointer (`return &count;`) is wrong for the same reason. Returning `count` **by value** is right, because the caller gets its own copy before the original dies.

@quiz A function ends with `return &total;` where `total` is its local variable. You call it, print `*p`, and see the correct number. What does that show?
- The code is fine | One lucky run proves nothing about code with undefined behaviour.
- C++ keeps a local alive while a pointer leads to it | Nothing counts the pointers. The object ended at the brace.
+ Nothing: the old bytes happened not to be overwritten yet | The next function call may reuse them, and then the "value" changes on its own.
- The compiler turned `total` into a static variable | It never changes the kind of storage to rescue you.
@end

## The heap lasts until you say

Sometimes an object must outlive the function that made it. `new` creates one in another area, the **heap** (the standard calls this **dynamic** storage), and gives you its address. It stays until you `delete` it.

```cpp
int* p = new int(5);          // one int on the heap
delete p;                     // destroy it, give the memory back

int* many = new int[100]{};   // 100 ints, all zero
delete[] many;                // arrays need delete[]
```

Three things go wrong with this:

- **Leak**: you lose the last pointer without deleting. The memory stays taken until the program ends.
- **Double free**: you delete the same object twice. Undefined behaviour.
- **Use after free**: you follow a pointer to a deleted object. Undefined behaviour.

@walk cpp Setting one pointer to null
== code
int* ticket = new int(42);
int* copy = ticket;
delete ticket;
ticket = nullptr;
int seat = *copy;
== step 1
| row Heap: int 42
| ticket = address of the int
`new` makes the object. `ticket` itself is a local variable on the stack holding its address.
== step 2
| copy = address of the int
Two pointers, one object.
== step 3
| row Heap:
| ask: What does copy hold now? :: the same address as before | nullptr | 42
`delete` ends the object. It doesn't hunt for pointers to it, and both still hold the old address.
== step 4
| ticket = nullptr
This protects `ticket` only. `copy` is a separate variable.
== step 5
| seat = anything at all
Use after free. `seat` may even be 42, which is how these bugs survive testing.
@end

In everyday code you won't write `new` and `delete`: containers such as `vector` and `string` call them for you, and the ownership lessons show the other tools. You need to understand them to understand what those tools protect you from.

## The third kind: static

A global variable, or a local marked `static`, has **static** storage. There's one object, and it lives until the program ends.

@predict cpp
#include <iostream>

int nextId() {
  static int issued = 0;
  int extra = 0;
  issued++;
  extra++;
  return issued * 10 + extra;
}

int main() {
  std::cout << nextId() << " ";
  std::cout << nextId() << " ";
  std::cout << nextId() << "\n";
}
== output
11 21 31
== why
`issued` is created once and keeps its value between calls. `extra` is a new object in every call, starting at 0 each time. For the same reason, returning a reference to a `static` local doesn't dangle.
@end

@sort Where does each object live?
== buckets
Stack (automatic)
Heap (dynamic)
Static
== items
1 A parameter `int width` | It lasts as long as the call.
2 The object made by `new Sensor` | It lasts until someone deletes it.
3 A variable declared outside every function | One object for the whole run.
2 The block of items inside a `std::vector` with a million numbers | The vector object may be a local, and it keeps its items on the heap.
3 `static int hits;` inside a function | `static` changes the lifetime, even though the name is local.
1 A `std::vector<int>` variable itself, declared inside `main` | The small object holding the address and the size is a local.
== why
A vector is in two places: a small local object, and a heap block it owns. When the local dies, it frees the block.
@end

## Less obvious ways to dangle

**A temporary.** A value with no name, such as the result of `first + last`, normally dies at the end of the statement (the **full expression**). Binding it directly to a `const&` or a `&&` (a reference for temporaries, which you'll meet with moving) keeps it alive as long as that reference.

**A view.** `std::string_view`, from `<string_view>`, is for text what `span` is for arrays: an address and a length, owning nothing. Binding a temporary string to a view does **not** keep it alive.

```cpp
const std::string& a = first + last;  // fine, the temporary now lives as long as a
std::string_view b = first + last;    // dangles from the next line on
```

**A growing vector.** A vector's items sit in one heap block. When there's no room for another, `push_back` gets a bigger block, moves the items and frees the old one. Every reference, pointer or view into the old block now dangles.

@rule When a way in stops being valid
| What you hold leads to | It dangles when |
|---|---|
| a local variable or parameter | its block or function ends |
| a heap object | it's deleted |
| a temporary | the statement ends, unless bound directly to a `const&` or `&&` |
| an item of a vector | the vector grows into a new block, or is destroyed |
| a static object | never, while your program runs |
@end

@spot cpp Four lines create or use something dangling. Find all of them.
== code
#include <string>
#include <string_view>
#include <vector>

const std::string& title() {
  std::string t = "Draft";
  return t; //!!
}

void review(std::vector<int>& pages) {
  std::string name = "report";
  std::string_view v = name;  ~~ name outlives v, so this view is fine
  std::string_view w = name + ".txt"; //!!
  const std::string& x = name + ".bak";  ~~ binding to const& keeps this temporary alive

  int* first = &pages[0];
  pages.push_back(1);
  *first = 2; //!!

  int* n = new int(3);
  delete n;
  *n = 4; //!!
}
== why
`t` dies when `title` returns. `name + ".txt"` is a temporary that `string_view` doesn't keep alive. `push_back` may move the items, leaving `first` behind. And `n` is used after `delete`. All four compile.
@end

@code cpp A function that hands back a dead object
The starter returns the address of a local. Change the function, including its return type, so that the caller gets a result that's safe to keep.
== starter
#include <string>

std::string* badge(const std::string& name) {
  std::string text = "[" + name + "]";
  return &text;
}
== solution
#include <string>

std::string badge(const std::string& name) {
  std::string text = "[" + name + "]";
  return text;
}
== tests
check("returns a value of its own", is_same_v<decltype(badge("x")), string>, true);
if constexpr (is_same_v<decltype(badge("x")), string>) {
  auto a = badge("Noor");
  auto b = badge("Sam");
  check("the first badge survives the second call", a, "[Noor]");
  check("the second badge", b, "[Sam]");
}
== wrong
#include <string>
std::string* badge(const std::string& name) {
  static std::string text;
  text = "[" + name + "]";
  return &text;
}
== hint
What should the caller own: an address, or a string?
== hint
Make the return type `std::string` and return `text` itself.
== why
Returning by value gives the caller an object with its own lifetime. A `static` string would stop the dangling, and then every call would overwrite the one result that all callers share.
@end

@code cpp Two bugs with a growing list
`welcome`: the champion is `points[0]`. A newcomer joins the end with half the champion's points (rounded down), and the champion gives that many away. `addBonuses`: for every score of 100 or more **that was there at the start**, append a tenth of it. Both functions compile. Both are wrong.
== starter
#include <vector>

void welcome(std::vector<int>& points) {
  int& champion = points[0];
  points.push_back(champion / 2);
  champion -= points.back();
}

void addBonuses(std::vector<int>& scores) {
  for (int s : scores) {
    if (s >= 100) scores.push_back(s / 10);
  }
}
== solution
#include <vector>

void welcome(std::vector<int>& points) {
  int share = points[0] / 2;
  points.push_back(share);
  points[0] -= share;
}

void addBonuses(std::vector<int>& scores) {
  std::size_t start = scores.size();
  for (std::size_t i = 0; i < start; i++) {
    if (scores[i] >= 100) scores.push_back(scores[i] / 10);
  }
}
== tests
vector<int> p{100, 40};
welcome(p);
check("the champion gave half away", p, vector<int>{50, 40, 50});
vector<int> s{100, 5, 2000};
addBonuses(s);
check("bonuses for the first three only", s, vector<int>{100, 5, 2000, 10, 200});
== wrong
#include <vector>
void welcome(std::vector<int>& points) {
  int share = points[0] / 2;
  points.push_back(share);
  points[0] -= share;
}
void addBonuses(std::vector<int>& scores) {
  for (std::size_t i = 0; i < scores.size(); i++) {
    if (scores[i] >= 100) scores.push_back(scores[i] / 10);
  }
}
== hint
In `welcome`, what does `champion` name after `push_back`?
== hint
Don't keep a reference across the push. Say `points[0]` again afterwards, which looks in the new block.
== hint
A range-for over a vector holds positions inside its block, so you must not grow the vector inside it. Note the size first, then loop with an index up to that number.
== why
An index is a number, not an address, so it still means the right item after the items move. Saving the size first also stops the loop from handing out bonuses on bonuses.
@end

@why Why there's no garbage collector
A garbage collector finds and frees unused objects while your program runs. That costs memory and processor time, and you don't control when it happens. C++ is built for programs where that matters, such as games, trading systems and device drivers.

In C++ the end of every object is fixed by rules you can read off the code. Cleanup happens at a known moment and costs no searching. The price is that the language lets you keep an address longer than its object, and usually says nothing.
@end

@deep When the stack runs out
The stack has a fixed size, chosen when the program starts, often between 1 and 8 MB on desktop systems and much smaller in some other places. A recursion with no end, or one a few million calls deep, fills it. That's a **stack overflow**, and it normally ends the program. A huge local array can do it in one step. Big data belongs on the heap, in a `vector`.

To catch the bugs in this lesson on your own machine, compile with `-fsanitize=address`. The program then checks its memory accesses as it runs, and stops with a report at the first use after free.
@end

@ask
? The dangling code printed the right answer. Can I trust it?
No. Undefined behaviour often looks fine until you add a line, change a compiler option or ship it. Fix it because of the rule, not because of what you saw.
? Does leaving a scope delete what my pointer points to?
No. A raw pointer dying takes only the address with it. If it was the last one to a `new` object, you've leaked it.
? How do I know whether `push_back` will move the items?
`capacity()` tells you how many fit in the current block. It's safer to assume any push may move them.
@end

@card When is a local variable destroyed? :: At the closing brace of its block, in reverse order of creation.
@card What does <code>push_back</code> do to references into a vector? :: If the vector has to grow into a new block, they all dangle.
@card Does <code>std::string_view</code> keep a temporary string alive? :: No. It owns nothing. A <code>const std::string&amp;</code> bound directly to the temporary would.
