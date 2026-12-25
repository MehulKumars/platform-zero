---
title: Copy, move and the rule of five
goal: Write and predict copy and move operations.
min: 30
---
You can stop a class from being copied. But then you can't keep a second one, or put it in a vector that grows. A useful owner says what copying means, and how its contents can be handed on.

Start with something `vector` already does.

@predict cpp Where do the items end up?
#include <iostream>
#include <utility>
#include <vector>

int main() {
  std::vector<int> a{1, 2, 3};
  int* block = a.data();
  std::vector<int> b = a;
  std::vector<int> c = std::move(a);
  std::cout << (b.data() == block) << " " << (c.data() == block) << "\n";
}
== options
0 1
1 0
1 1
0 0
== output
0 1
== why
`data()` gives the address of the vector's heap block, and `true` prints as 1. `b` is a **copy**: a new block with the same numbers. `c` was **moved** into: it took over the block `a` had, and no number was copied.
@end

## Two ways to make one object from another

Here's an owner with a heap block, the kind you wrote last lesson:

```cpp
struct Buffer {
  int* data;
  int size;
  explicit Buffer(int n) : data(new int[n]()), size(n) {}  // n zeros
  ~Buffer() { delete[] data; }
};
```

A **deep copy** gives the new object its own block with the same contents. A **move** gives the new object the old block and leaves the source empty, which is far cheaper for a big block, and fine if nobody needs the source's contents again.

@walk cpp A deep copy, then a move
The class here has both operations written properly. You'll write them yourself below.
== code
Buffer a(2);
Buffer b = a;
Buffer c = std::move(a);
== step 1
| row Stack: a.data → block A
| row Heap: block A: 0, 0
`a` owns block A.
== step 2
| row Stack: a.data → block A | b.data → block B
| row Heap: block A: 0, 0 | block B: 0, 0
The copy asks for a second block and copies the two numbers into it. From now on, `a` and `b` have nothing to do with each other.
== step 3
| ask: What will a.data be after the move? :: nullptr, so that only c owns block A | block A still, shared with c | a new empty block C
| row Stack: a.data = nullptr | b.data → block B | c.data → block A
The move copies only the address into `c`, then sets `a.data` to `nullptr`. Without that second part there would be two owners and a double free.
@end

`a` still exists after being moved from. Its destructor will run like any other, and `delete[]` on `nullptr` does nothing.

@quiz In `{ Buffer a(3); Buffer b = std::move(a); }`, how many times does `~Buffer` run at the closing brace?
- Once, for `b` | Moving doesn't end `a`'s lifetime. It's still a local that has to be destroyed.
+ Twice, once for `b` and once for `a` | `b` frees the block. `a` holds `nullptr`, so its `delete[]` does nothing.
- Twice, and the block is freed twice | A correct move leaves `nullptr` behind, so only one destructor has a block to free.
@end

## The five special members

@rule The special members of a class T
| Name | Signature | Runs when |
|---|---|---|
| destructor | `~T()` | an object's lifetime ends |
| copy constructor | `T(const T&)` | a **new** object is made from one that stays usable |
| copy assignment | `T& operator=(const T&)` | an **existing** object gets such a value |
| move constructor | `T(T&&)` | a **new** object is made from one that may be emptied |
| move assignment | `T& operator=(T&&)` | an **existing** object gets such a value |
@end

`Buffer b = a;` is a construction, although it has an `=` sign, because `b` is new. `b = a;` on a later line is an assignment, and it has an extra job: `b` already owns something.

@code cpp Write the deep copy
Replace the deleted copy constructor with one that gives the new `Buffer` its own block holding the same numbers.
== starter
struct Buffer {
  int* data;
  int size;
  explicit Buffer(int n) : data(new int[n]()), size(n) {}
  ~Buffer() { delete[] data; }
  Buffer(const Buffer&) = delete;
  Buffer& operator=(const Buffer&) = delete;
};
== solution
struct Buffer {
  int* data;
  int size;
  explicit Buffer(int n) : data(new int[n]()), size(n) {}
  ~Buffer() { delete[] data; }
  Buffer(const Buffer& other) : data(new int[other.size]()), size(other.size) {
    for (int i = 0; i < size; i++) data[i] = other.data[i];
  }
  Buffer& operator=(const Buffer&) = delete;
};
== tests
const Buffer a(3);
a.data[0] = 7;
a.data[2] = 9;
Buffer b(a);
check("same size", b.size, 3);
check("a block of its own", b.data != a.data, true);
check("same numbers", b.data[0] == 7 && b.data[1] == 0 && b.data[2] == 9, true);
b.data[0] = 1;
check("changing the copy leaves the original alone", a.data[0], 7);
== wrong
struct Buffer {
  int* data;
  int size;
  explicit Buffer(int n) : data(new int[n]()), size(n) {}
  ~Buffer() { delete[] data; }
  Buffer(const Buffer& other) : data(other.data), size(other.size) {}
  Buffer& operator=(const Buffer&) = delete;
};
== hint
The signature is `Buffer(const Buffer& other)`. Its initialiser list needs a new block of `other.size` ints.
== hint
After getting the block, copy the numbers one by one in the constructor body.
== why
Copying the pointer is what the compiler would have done, and it makes two owners. A deep copy costs one allocation and one pass over the items.
@end

## Which one gets called

The compiler chooses between copy and move by looking at the **expression** you start from.

- An **lvalue** refers to an object that has a lasting identity: a name such as `a`, an item such as `v[0]`, or `*p`. You may well use it again.
- A **prvalue** is a temporary value with no name, such as `Buffer(3)`, the number `5`, or the result of `x + y`. Nobody can use it later.
- An **xvalue** is an object with an identity that has been marked as reusable. `std::move(a)` is one.

Prvalues and xvalues together are **rvalues**. A parameter of type `T&&`, an **rvalue reference**, accepts only rvalues. `const T&` accepts anything. So when both constructors exist, an rvalue picks `T(T&&)` and an lvalue picks `T(const T&)`.

That makes `std::move(a)` a **cast**: it changes how the expression `a` is treated and does nothing else. It generates no code that touches the object. Whatever gets moved is moved by the constructor or assignment that receives it.

@sort What runs to create `b`? `Buffer` can be copied and moved, and `make()` returns `Buffer(4)`.
== buckets
Copy constructor
Move constructor
Neither
== items
1 `Buffer b = a;` | `a` is a name, so an lvalue.
2 `Buffer b = std::move(a);` | The cast makes an rvalue, so the move constructor is chosen.
3 `Buffer b = make();` | The temporary is built straight into `b`. There is no second object to copy or move from.
1 `const Buffer a(4); Buffer b = std::move(a);` | The result is a `const` rvalue. A move constructor must change its source, so it can't take it, and `const Buffer&` can.
2 `Buffer b = Buffer(std::move(a));` | One move, from `a` into the temporary. The temporary then is `b`, with nothing further to do.
1 `void use(Buffer b);` called as `use(a);` | A by-value parameter is a new object made from the argument, and `a` is an lvalue.
== why
Ask what kind of expression the source is, then whether it's `const`. `std::move` on a `const` object compiles and copies, without any warning.
@end

@predict cpp Follow every line
#include <iostream>
#include <utility>

struct Tag {
  Tag() { std::cout << "make\n"; }
  Tag(const Tag&) { std::cout << "copy\n"; }
  Tag(Tag&&) noexcept { std::cout << "move\n"; }
};

void take(Tag t) {}

int main() {
  Tag a;
  std::move(a);
  take(a);
  take(std::move(a));
  take(Tag());
}
== output
make
copy
move
make
== why
`std::move(a)` on a line of its own prints nothing: a cast with nobody to receive it. `take(a)` copies into the parameter and `take(std::move(a))` moves into it. `take(Tag())` prints only `make`, because the temporary is created directly as the parameter.
@end

## Writing a move constructor

The job is to take the source's block and leave the source owning nothing. `std::exchange(x, v)`, from `<utility>`, stores `v` in `x` and hands you what `x` held before, which does both in one expression.

`noexcept` after the parameter list promises that the function never throws an exception. Taking over an address can't fail, so the promise is easy to keep, and it matters below.

@code cpp A buffer that moves
Add a move constructor that takes the other buffer's block and leaves it with `nullptr` and size 0.
== starter
#include <utility>

struct Buffer {
  int* data;
  int size;
  explicit Buffer(int n) : data(new int[n]()), size(n) {}
  ~Buffer() { delete[] data; }
  Buffer(const Buffer&) = delete;
  Buffer& operator=(const Buffer&) = delete;
};
== solution
#include <utility>

struct Buffer {
  int* data;
  int size;
  explicit Buffer(int n) : data(new int[n]()), size(n) {}
  ~Buffer() { delete[] data; }
  Buffer(const Buffer&) = delete;
  Buffer& operator=(const Buffer&) = delete;
  Buffer(Buffer&& other) noexcept
      : data(std::exchange(other.data, nullptr)), size(std::exchange(other.size, 0)) {}
};
== tests
check("can be moved, and promises not to throw", is_nothrow_move_constructible_v<Buffer>, true);
if constexpr (is_move_constructible_v<Buffer>) {
  Buffer a(3); a.data[0] = 9; int* p = a.data;
  Buffer b(std::move(a));
  check("took the same block", b.data == p && b.data[0] == 9 && b.size == 3, true);
  check("left the old one empty", a.data == nullptr && a.size == 0, true);
}
== wrong
#include <utility>
struct Buffer {
  int* data; int size;
  explicit Buffer(int n) : data(new int[n]()), size(n) {}
  ~Buffer() { delete[] data; }
  Buffer(const Buffer&) = delete;
  Buffer& operator=(const Buffer&) = delete;
  Buffer(Buffer&& other) : data(other.data), size(other.size) { other.size = 0; other.data = nullptr; }
};
== hint
The signature is `Buffer(Buffer&& other) noexcept`.
== hint
`std::exchange(other.data, nullptr)` gives you the old address and puts `nullptr` in its place.
== why
`other` has type "rvalue reference", but inside the function it has a name, so the expression `other` is an lvalue. If a member were a `std::string`, you'd write `name(std::move(other.name))`, or it would be copied.
@end

## Assignment has something to clean up

Move assignment does what the move constructor does, after dealing with the block the target already owns. Watch for one odd case: `a = std::move(a)`, which can happen through two references to the same object. If you delete your block first and then take "the other one's", you've taken the block you deleted. `this != &other` detects it.

@code cpp Move into a buffer that already has a block
Write move assignment. Free the target's old block with `release`, take the other block, and leave the other buffer empty. Assigning a buffer to itself must leave it unchanged.
== starter
#include <utility>

inline int liveBlocks = 0;
int* grab(int n) { ++liveBlocks; return new int[n](); }
void release(int* p) { if (p != nullptr) { --liveBlocks; delete[] p; } }

struct Buffer {
  int* data;
  int size;
  explicit Buffer(int n) : data(grab(n)), size(n) {}
  ~Buffer() { release(data); }
  Buffer(Buffer&& other) noexcept
      : data(std::exchange(other.data, nullptr)), size(std::exchange(other.size, 0)) {}
};
== solution
#include <utility>

inline int liveBlocks = 0;
int* grab(int n) { ++liveBlocks; return new int[n](); }
void release(int* p) { if (p != nullptr) { --liveBlocks; delete[] p; } }

struct Buffer {
  int* data;
  int size;
  explicit Buffer(int n) : data(grab(n)), size(n) {}
  ~Buffer() { release(data); }
  Buffer(Buffer&& other) noexcept
      : data(std::exchange(other.data, nullptr)), size(std::exchange(other.size, 0)) {}
  Buffer& operator=(Buffer&& other) noexcept {
    if (this != &other) {
      release(data);
      data = std::exchange(other.data, nullptr);
      size = std::exchange(other.size, 0);
    }
    return *this;
  }
};
== tests
{
  Buffer a(2), b(5);
  b.data[4] = 8;
  int* p = b.data;
  a = std::move(b);
  check("took the other block", a.data == p && a.size == 5 && a.data[4] == 8, true);
  check("the old block was freed at once", liveBlocks, 1);
  check("the other one is empty", b.data == nullptr && b.size == 0, true);
  Buffer& same = a;
  a = std::move(same);
  check("assigning to itself keeps the contents", a.size == 5 && a.data == p, true);
}
check("nothing left", liveBlocks, 0);
== wrong
#include <utility>
inline int liveBlocks = 0;
int* grab(int n) { ++liveBlocks; return new int[n](); }
void release(int* p) { if (p != nullptr) { --liveBlocks; delete[] p; } }
struct Buffer {
  int* data; int size;
  explicit Buffer(int n) : data(grab(n)), size(n) {}
  ~Buffer() { release(data); }
  Buffer(Buffer&& other) noexcept : data(std::exchange(other.data, nullptr)), size(std::exchange(other.size, 0)) {}
  Buffer& operator=(Buffer&& other) noexcept {
    release(data);
    data = std::exchange(other.data, nullptr);
    size = std::exchange(other.size, 0);
    return *this;
  }
};
== hint
The signature is `Buffer& operator=(Buffer&& other) noexcept`, and it ends with `return *this;`.
== hint
Wrap the work in `if (this != &other)`. Inside: release your block, then exchange both members.
== why
An assignment has to leave the target's old resource released and the source safe to destroy. The self check is there because releasing comes before taking.
@end

There's a second way to write assignment, called **copy and swap**:

```cpp
Buffer& operator=(Buffer other) noexcept {  // by value
  std::swap(data, other.data);
  std::swap(size, other.size);
  return *this;
}                                           // other frees the old block
```

The parameter is made by the copy constructor or the move constructor, whichever fits the argument, so this one function serves as both assignments. Then you trade contents with it, and its destructor releases what you used to own. Assigning to itself is safe, because the copy exists before anything changes.

## Returning a local

You might expect `return` to copy. Usually nothing happens at all.

- `return Buffer(4);` builds the object directly where the caller wants it. Since C++17 the language guarantees this, and it's part of what **copy elision** means.
- `return local;`, where `local` is a local variable, is usually built in the caller's place too. The compiler is allowed to do this and not required to. When it doesn't, it **moves** the local.
- `return std::move(local);` forces a move, because the expression is no longer the plain name of a local, so the compiler may not skip it.

@spot cpp This compiles and works. One line makes it do extra work.
== code
#include <string>
#include <utility>
#include <vector>

std::vector<std::string> names(std::string first) {
  std::vector<std::string> out;
  out.push_back(std::move(first));  ~~ right: first is never used again, so hand it over
  return std::move(out); //!!
}
== why
Plain `return out;` lets the compiler build `out` in the caller's place, with no move at all. `std::move` turns that off and buys one move.
@end

## When the compiler writes them for you

The compiler writes move operations only for a class where you've declared **none** of the destructor, the copy constructor, the copy assignment or the other move operation. Writing `= default` or `= delete` counts as declaring. The copies are more forgiving: with only a destructor declared, you still get them.

@predict cpp One class has an empty destructor
#include <iostream>
#include <utility>

struct Noisy {
  Noisy() = default;
  Noisy(const Noisy&) { std::cout << "copy\n"; }
  Noisy(Noisy&&) noexcept { std::cout << "move\n"; }
};

struct Plain { Noisy part; };
struct Logged {
  Noisy part;
  ~Logged() {}
};

int main() {
  Plain a;
  Plain b = std::move(a);
  Logged c;
  Logged d = std::move(c);
}
== options
move\nmove
move\ncopy
copy\ncopy
== output
move
copy
== why
`Plain` declares nothing, so it gets a move constructor that moves its member. `Logged` declares a destructor, so it gets no move constructor. The rvalue then binds to `const Logged&`, and the copy runs. Nothing warns you.
@end

@rule Zero or five
1. Prefer the **rule of zero**: make every resource a member that manages itself, such as `vector` or `string`, and declare none of the five.
2. If your class must own something raw and needs one of the five, decide all five: write them, `= default` them or `= delete` them. This is the **rule of five**.
3. Mark your move operations `noexcept`.
@end

Rule 3 matters when a vector grows. It has to carry its items to a new block, and if a move could throw halfway, some items would be in the old block and some in the new, with no safe way back. So a vector moves items only if the move is `noexcept`. Otherwise it **copies** them, when they can be copied.

@why Why moving was added
Before C++11, a function that built a large object and handed it on often had to copy it, then destroy the original a moment later. All that work duplicated something nobody would read again.

Rvalue references let a class tell a source that will be used again from one that won't, and take over the second kind's insides. The cost is what you've seen: two more operations to get right, and objects left in an emptied state that code can still name. For standard library types that state is **valid but unspecified**. You may destroy or reassign a moved-from `std::string`, and you shouldn't assume what it holds.
@end

@code cpp All five
Finish `Samples`, an owner of `size` ints. Give it all five operations, using `grab` and `release`. A copy is deep. A move must not call `grab`, so it costs nothing however big the block is, and a move-constructed source is left with `nullptr` and size 0. Copy assigning a `Samples` to itself must keep its contents. A vector must be able to grow without copying any.
== starter
#include <utility>

inline int liveBlocks = 0;
inline int blocksMade = 0;
int* grab(int n) { ++liveBlocks; ++blocksMade; return new int[n](); }
void release(int* p) { if (p != nullptr) { --liveBlocks; delete[] p; } }

struct Samples {
  int* data;
  int size;
  explicit Samples(int n) : data(grab(n)), size(n) {}
};
== solution
#include <utility>

inline int liveBlocks = 0;
inline int blocksMade = 0;
int* grab(int n) { ++liveBlocks; ++blocksMade; return new int[n](); }
void release(int* p) { if (p != nullptr) { --liveBlocks; delete[] p; } }

struct Samples {
  int* data;
  int size;
  explicit Samples(int n) : data(grab(n)), size(n) {}
  ~Samples() { release(data); }
  Samples(const Samples& other) : data(grab(other.size)), size(other.size) {
    for (int i = 0; i < size; i++) data[i] = other.data[i];
  }
  Samples(Samples&& other) noexcept
      : data(std::exchange(other.data, nullptr)), size(std::exchange(other.size, 0)) {}
  Samples& operator=(Samples other) noexcept {
    std::swap(data, other.data);
    std::swap(size, other.size);
    return *this;
  }
};
== tests
check("all the operations exist", is_copy_constructible_v<Samples> && is_copy_assignable_v<Samples> && is_nothrow_move_constructible_v<Samples> && is_nothrow_move_assignable_v<Samples>, true);
if constexpr (is_copy_constructible_v<Samples> && is_copy_assignable_v<Samples> && is_move_assignable_v<Samples>) {
  {
    Samples a(3); a.data[1] = 5;
    Samples b(a);
    check("copy construction is deep", b.data != a.data && b.data[1] == 5 && b.size == 3, true);
    Samples c(1);
    c = a;
    check("copy assignment is deep", c.data != a.data && c.data[1] == 5 && c.size == 3, true);
    Samples& same = c;
    c = same;
    check("assigning to itself keeps the contents", c.size == 3 && c.data[1] == 5, true);
    int made = blocksMade;
    int* p = a.data;
    Samples d(std::move(a));
    check("move construction takes the block", d.data == p && a.data == nullptr && a.size == 0, true);
    Samples e(0);
    int before = blocksMade;
    e = std::move(d);
    check("move assignment takes the block", e.data == p && e.size == 3, true);
    check("moving made no new blocks", blocksMade == before && before == made + 1, true);
  }
  check("every block was freed", liveBlocks, 0);
  int start = blocksMade;
  { vector<Samples> v; v.emplace_back(2); v.emplace_back(2); v.emplace_back(2); }
  check("a growing vector copies none", blocksMade - start, 3);
  check("and nothing leaks", liveBlocks, 0);
}
== wrong
#include <utility>
inline int liveBlocks = 0;
inline int blocksMade = 0;
int* grab(int n) { ++liveBlocks; ++blocksMade; return new int[n](); }
void release(int* p) { if (p != nullptr) { --liveBlocks; delete[] p; } }
struct Samples {
  int* data; int size;
  explicit Samples(int n) : data(grab(n)), size(n) {}
  ~Samples() { release(data); }
  Samples(const Samples& other) : data(grab(other.size)), size(other.size) { for (int i = 0; i < size; i++) data[i] = other.data[i]; }
  Samples(Samples&& other) : data(std::exchange(other.data, nullptr)), size(std::exchange(other.size, 0)) {}
  Samples& operator=(Samples other) noexcept { std::swap(data, other.data); std::swap(size, other.size); return *this; }
};
== hint
Start with the destructor and the copy constructor. They're the ones you've already written.
== hint
The move constructor is two `std::exchange` calls in the initialiser list. Don't forget `noexcept`.
== hint
One `operator=(Samples other)` using `std::swap` covers both assignments. `emplace_back` builds an item inside the vector, so only your move constructor decides what growth costs.
== why
With copy and swap, you wrote four functions and got five behaviours. The `noexcept` on the move constructor is what lets the vector move during growth. Using a `std::vector<int>` member instead would have given you all of this with no code, which is the rule of zero.
@end

`emplace_back(2)` in that test calls `Samples(2)` directly in the vector's memory, where `push_back(Samples(2))` would make a temporary and move it in.

@ask
? Is a moved-from object broken?
No. It's still an object, and it will be destroyed. For your own class you decide what state it's left in. For library types, give it a new value before you read it. `std::unique_ptr`, next lesson, is one that promises to be empty.
? Should I put `std::move` wherever I can, to be fast?
Use it when you're handing on a named object you won't use again, such as putting a local string into a container. Leave it off return statements.
? Why does `T&&` appear in a parameter that I then have to `std::move` again?
The type says what the parameter may bind to. Inside the function the parameter has a name and could be used twice, so the compiler treats it as an lvalue until you say you're done.
@end

@card What does <code>std::move</code> do? :: It casts to an rvalue, so that a move constructor or move assignment can be chosen. By itself it moves nothing.
@card What happens to move operations when a class declares a destructor? :: The compiler writes none, so "moves" of that class use the copy.
@card Why mark a move constructor <code>noexcept</code>? :: A growing vector moves its items only if the move can't throw. Otherwise it copies them.
@card <code>return local;</code> or <code>return std::move(local);</code>? :: <code>return local;</code>. The compiler can often skip copy and move altogether, and <code>std::move</code> prevents that.
