---
title: Ownership and RAII
goal: Tie every resource to an object that releases it.
min: 30
---
Last lesson you met the **destructor**, the function that runs when an object's lifetime ends. Before you use it for anything, find out exactly when it runs.

@predict cpp A function with two ways out
#include <iostream>

struct Door {
  const char* name;
  Door(const char* n) : name(n) { std::cout << "open " << name << "\n"; }
  ~Door() { std::cout << "close " << name << "\n"; }
};

void visit(bool leaveEarly) {
  Door hall("hall");
  if (leaveEarly) return;
  Door lab("lab");
}

int main() {
  visit(true);
  std::cout << "--\n";
  visit(false);
}
== output
open hall
close hall
--
open hall
open lab
close lab
close hall
== why
`hall` is closed on both ways out, the `return` in the middle and the closing brace. The first call never reaches the line that creates `lab`, so there's no `lab` to close. In the second call the newer object goes first.
== step 16
The first call, with `leaveEarly` true.
== step 10
| out: open hall
The constructor of `hall` runs and prints.
== step 11
| out: close hall
Leaving the function destroys its locals, here only `hall`.
== step 17
| out: --
Back in `main`, after the first call has cleaned up behind itself.
== step 10 11
| out: open hall
The second call passes the `if`.
== step 12
| out: open lab
This time the line that creates `lab` is reached.
== step 13
| out: close lab
| out: close hall
At the brace, locals are destroyed in the reverse of the order they were created.
@end

@rule When destructors run
1. A local object is destroyed when execution leaves its block, by any route: the closing brace, `return`, `break` or `continue`.
2. Several locals are destroyed in the reverse of the order they were created.
3. Only objects that were actually created are destroyed.
4. For one object, the destructor's body runs first, then its members are destroyed, last declared first.
5. An object made with `new` is destroyed only when somebody calls `delete`.
@end

C++ also has **exceptions**, a way of abandoning a function when something fails. They destroy locals on the way out too. This site has them switched off.

## The leak that one path causes

A **resource** is anything you get and later have to give back: memory from `new`, an open file, a lock, a network connection. Giving it back by hand means writing the release on every path out of the function. Miss one path and you have a leak.

@walk cpp An early return skips the delete
== code
bool load(int count) {
  int* readings = new int[count]{};
  if (count > 100) {
    return false;
  }
  delete[] readings;
  return true;
}
== step 1
| row Stack: load: count=500
| row Heap:
Someone calls `load(500)`.
== step 2
| row Stack: load: count=500, readings → block A
| row Heap: block A (500 ints)
The array lives on the heap. The only record of where it is sits in `readings`, a local on the stack.
== step 3 4
| row Stack:
| ask: What happens to block A now? :: It stays on the heap, and nothing knows where it is | It's freed, because readings is destroyed | The compiler deletes it at the return
The function returns. `readings` is destroyed, but it's a plain pointer, and destroying a pointer does nothing to what it points at. Line 6 never runs, so the block is leaked.
@end

You could add `delete[] readings;` before that `return`. The next person who adds a check has to remember it too.

The other fix uses the rule you already know: destructors run on **every** way out. Put the pointer inside an object, and release the block in that object's destructor.

```cpp
struct Readings {
  int* data;
  explicit Readings(int count) : data(new int[count]{}) {}  // acquire
  ~Readings() { delete[] data; }                             // release
};

bool load(int count) {
  Readings readings(count);
  if (count > 100) return false;  // ~Readings runs
  return true;                    // ~Readings runs
}
```

(This struct isn't finished. You'll see what's missing further down.)

We say the `Readings` object **owns** the block: it's the one responsible for releasing it. The stack holds the owner, the heap holds what's owned, and the owner's end is the block's end.

@rule RAII
1. Get the resource in a constructor.
2. Release it in the destructor of the same class.
3. Use it through that object, whose lifetime now is the resource's lifetime.
@end

The name is short for "Resource Acquisition Is Initialization", which is about step 1 and says little about step 2, the part that saves you. People say RAII and mean the whole pattern.

The standard library is built this way. A `vector` or `string` frees its heap block in its destructor. A file stream closes its file:

```cpp
#include <fstream>

void note() {
  std::ofstream out("log.txt");  // opens the file
  out << "started\n";
}                                // closes it, on any way out
```

`std::lock_guard` does the same for a lock: it locks when created and unlocks when destroyed. You'll meet locks with threads, near the end of the course.

@why Why the release lives in the class
A function that releases by hand has to be right on every path, including paths that are added a year later. A destructor is written once, next to the code that acquired the resource, and the compiler puts the call on every path for you.

Languages with a garbage collector free memory automatically, but at a time you don't choose, and an open file or a lock can't wait for that. In C++ one rule covers all of them, because the moment of destruction is fixed by the code. The price is that somebody has to write the owning class correctly. Usually the library already has.
@end

@spot cpp This leaks, but only for some inputs. Which line lets it happen?
== code
#include <vector>

int countAbove(const std::vector<int>& values, int limit) {
  int* work = new int[values.size()];  ~~ getting memory is fine, losing it is the problem
  int found = 0;
  for (std::size_t i = 0; i < values.size(); i++) {
    work[i] = values[i];
    if (work[i] > limit) found++;
  }
  if (found == 0) {
    return 0; //!!
  }
  delete[] work;  ~~ correct, on the path that gets here
  return found;
}
== why
When nothing is above the limit, the function leaves before `delete[]`. Tests with at least one large value would never see it. Making `work` a `std::vector<int>` removes the `new`, the `delete` and the bug together.
@end

@code cpp Count who's inside
Write `Visit`. Creating one adds 1 to the counter it's given, and destroying it subtracts 1, however the scope ends. Nobody should be able to copy a `Visit`: write `Visit(const Visit&) = delete;`, which you'll see the reason for below.
== starter
struct Visit {
  int& inside;
  Visit(int& counter) : inside(counter) {}
};
== solution
struct Visit {
  int& inside;
  Visit(int& counter) : inside(counter) { ++inside; }
  ~Visit() { --inside; }
  Visit(const Visit&) = delete;
};
== tests
int n = 0;
int during = 0;
auto early = [&](bool leave) { Visit v(n); during = n; if (leave) return 1; return 2; };
{ Visit a(n); Visit b(n); check("two inside", n, 2); }
check("both left", n, 0);
early(true);
check("counted inside the function", during, 1);
check("left on an early return", n, 0);
check("can't be copied by accident", is_copy_constructible_v<Visit>, false);
== wrong
struct Visit {
  int& inside;
  Visit(int& counter) : inside(counter) { ++inside; }
  ~Visit() { --inside; }
};
== hint
The destructor is written `~Visit() { ... }`.
== hint
Add one in the constructor body, take one away in the destructor, and add the `= delete` line.
== why
Nothing that uses a `Visit` has to remember to check out. The `return` in the middle of a function and the end of a block both do it.
@end

## Members clean themselves up

Rule 4 matters as soon as objects contain objects.

@predict cpp
#include <iostream>

struct Part {
  const char* name;
  Part(const char* n) : name(n) { std::cout << "add " << name << "\n"; }
  ~Part() { std::cout << "remove " << name << "\n"; }
};

struct Rig {
  Part lamp{"lamp"};
  Part fan{"fan"};
  ~Rig() { std::cout << "rig off\n"; }
};

int main() {
  Rig r;
  std::cout << "work\n";
}
== options
add lamp\nadd fan\nwork\nrig off\nremove fan\nremove lamp
add lamp\nadd fan\nwork\nremove fan\nremove lamp\nrig off
add lamp\nadd fan\nwork\nrig off\nremove lamp\nremove fan
add lamp\nadd fan\nwork\nrig off
== output
add lamp
add fan
work
rig off
remove fan
remove lamp
== why
The body of `~Rig` runs while both members still exist, so it could use them. Then the members are destroyed on their own, in the reverse of declaration order. You don't write that part.
@end

So a class whose members are all `vector`s, `string`s and other self-cleaning types needs no destructor at all.

## Copies of an owner

Now the missing piece in `Readings`. You know that `b = a` copies an object. For your own class, the compiler's copy copies each member, and copying a pointer copies the address.

@walk cpp Two owners of one block
== code
struct Badge {
  int* number;
  Badge(int n) : number(new int(n)) {}
  ~Badge() { delete number; }
};

int main() {
  Badge a(7);
  {
    Badge b = a;
  }
  int seen = *a.number;
}
== step 8
| row Stack: a.number → block A
| row Heap: block A: 7
`a` owns one `int` on the heap.
== step 10
| row Stack: a.number → block A | b.number → block A
| ask: How many ints are on the heap now? :: One, with two pointers to it | Two, one for each Badge | None
The default copy copied the address. Both objects believe they own block A.
== step 11
| row Stack: a.number → block A (freed)
| row Heap:
`b` reaches the end of its block, and its destructor deletes the `int`. `a` still holds the old address.
== step 12
| seen = anything at all
Use after free. And at the end of `main`, `~Badge` deletes the same address a second time, a **double free**. Both are undefined behaviour.
@end

The smallest safe fix is to forbid copying. `= delete` removes a function, and any code that tries to use it fails to compile:

```cpp
Badge(const Badge&) = delete;             // no  Badge b = a;
Badge& operator=(const Badge&) = delete;  // no  b = a;  for two existing badges
```

The first stops a new object being made as a copy. The second stops one existing object being assigned to another. The next lesson shows how to copy properly, and how to hand a resource from one owner to another.

@quiz Which of these classes are safe to copy with the copy the compiler writes? Choose all.
+ One whose only member is a `std::vector<int>` | Copying the member runs the vector's own copy, which makes a second block. Each vector frees its own.
+ One with a `std::string` and an `int` | Both members know how to copy themselves.
- One with an `int*` from `new`, deleted in the destructor | The copy duplicates the address, so two destructors delete one block.
+ One with an `int*` to a score somebody else owns, and no destructor | It only looks. Copying an address that nobody deletes through this class is harmless, as long as the score outlives both.
@end

@code cpp A lap timer that writes its own log
A `Lap` measures how long its scope took. It's given a name, a tick counter that keeps changing, and a log. When the `Lap` is destroyed it appends `"name took N"`, where `N` is how far the counter moved during its life. Laps can't be copied.
== starter
#include <string>
#include <vector>

class Lap {
public:
  Lap(const std::string& name, const int& ticks, std::vector<std::string>& log) {}
};
== solution
#include <string>
#include <vector>

class Lap {
public:
  Lap(const std::string& name, const int& ticks, std::vector<std::string>& log)
      : name_(name), ticks_(ticks), log_(log), start_(ticks) {}
  ~Lap() { log_.push_back(name_ + " took " + std::to_string(ticks_ - start_)); }
  Lap(const Lap&) = delete;
  Lap& operator=(const Lap&) = delete;

private:
  std::string name_;
  const int& ticks_;
  std::vector<std::string>& log_;
  int start_;
};
== tests
int ticks = 10;
vector<string> log;
{
  Lap outer("load", ticks, log);
  ticks += 3;
  {
    Lap inner("parse", ticks, log);
    ticks += 4;
    check("nothing is logged while both are running", log.size(), 0);
  }
  ticks += 1;
}
check("the inner lap finishes first", log, vector<string>{"parse took 4", "load took 8"});
auto early = [&](bool stop) { Lap lap("check", ticks, log); ticks += 2; if (stop) return; ticks += 100; };
early(true);
check("logged on an early return", log.back(), string("check took 2"));
check("can't be copied", is_copy_constructible_v<Lap>, false);
== wrong
#include <string>
#include <vector>
class Lap {
public:
  Lap(const std::string& name, const int& ticks, std::vector<std::string>& log) : name_(name), ticks_(ticks), log_(log), start_(ticks) {}
  ~Lap() { log_.push_back(name_ + " took " + std::to_string(ticks_ - start_)); }
  Lap(const Lap&) = delete;
private:
  std::string name_;
  int ticks_;
  std::vector<std::string>& log_;
  int start_;
};
== hint
You need to remember four things: the name, the counter, the log, and what the counter said at the start.
== hint
The counter changes after the `Lap` is made. A member that is a copy of it won't see that, so make the member a `const int&`.
== hint
In the destructor, `std::to_string(ticks_ - start_)` turns the difference into text, and `push_back` adds the line.
== why
The `Lap` owns nothing on the heap. RAII works for any action that must happen at the end: here the "resource" is an unfinished measurement. `log_` and `ticks_` are references, which is right because the lap only borrows them and ends before they do.
@end

@code cpp An array that owns its block
Finish `IntArray`. Use `grab` and `release` instead of `new` and `delete`, so the tests can count blocks.

- `IntArray a(n)` holds `n` zeros, and `a.length()` is `n`.
- `set(i, value)` returns `false` and changes nothing if `i` is outside the array. `get(i)` returns 0 for such an `i`.
- `resize(n)` changes the length, keeps the items that still fit, and fills new places with 0.
- Every block is released in the end, and an `IntArray` can't be copied.
== starter
inline int liveBlocks = 0;
int* grab(int n) { ++liveBlocks; return new int[n](); }  // n zeros
void release(int* block) { if (block != nullptr) { --liveBlocks; delete[] block; } }

class IntArray {
public:
  explicit IntArray(int n) {}

private:
  int* data_ = nullptr;
  int length_ = 0;
};
== solution
inline int liveBlocks = 0;
int* grab(int n) { ++liveBlocks; return new int[n](); }  // n zeros
void release(int* block) { if (block != nullptr) { --liveBlocks; delete[] block; } }

class IntArray {
public:
  explicit IntArray(int n) : data_(grab(n)), length_(n) {}
  ~IntArray() { release(data_); }
  IntArray(const IntArray&) = delete;
  IntArray& operator=(const IntArray&) = delete;

  int length() const { return length_; }
  int get(int i) const { return i >= 0 && i < length_ ? data_[i] : 0; }
  bool set(int i, int value) {
    if (i < 0 || i >= length_) return false;
    data_[i] = value;
    return true;
  }
  void resize(int n) {
    int* bigger = grab(n);
    for (int i = 0; i < n && i < length_; i++) bigger[i] = data_[i];
    release(data_);
    data_ = bigger;
    length_ = n;
  }

private:
  int* data_ = nullptr;
  int length_ = 0;
};
== tests
{
  IntArray a(3);
  const IntArray& view = a;
  check("starts with zeros", view.length() == 3 && view.get(0) == 0 && view.get(2) == 0, true);
  check("set inside", a.set(2, 30) && view.get(2) == 30, true);
  check("set outside is refused", a.set(3, 1) || a.set(-1, 1), false);
  check("get outside gives 0", view.get(3) + view.get(-1), 0);
  a.set(0, 10);
  a.resize(5);
  check("growing keeps the items", view.get(0) == 10 && view.get(2) == 30 && view.length() == 5, true);
  check("new places are zero", view.get(3) + view.get(4), 0);
  a.resize(1);
  check("shrinking keeps what fits", view.length() == 1 && view.get(0) == 10, true);
  check("one block in use after two resizes", liveBlocks, 1);
}
check("nothing left after the scope", liveBlocks, 0);
check("can't be copied", is_copy_constructible_v<IntArray> || is_copy_assignable_v<IntArray>, false);
== wrong
inline int liveBlocks = 0;
int* grab(int n) { ++liveBlocks; return new int[n](); }
void release(int* block) { if (block != nullptr) { --liveBlocks; delete[] block; } }
class IntArray {
public:
  explicit IntArray(int n) : data_(grab(n)), length_(n) {}
  ~IntArray() { release(data_); }
  IntArray(const IntArray&) = delete;
  IntArray& operator=(const IntArray&) = delete;
  int length() const { return length_; }
  int get(int i) const { return i >= 0 && i < length_ ? data_[i] : 0; }
  bool set(int i, int value) { if (i < 0 || i >= length_) return false; data_[i] = value; return true; }
  void resize(int n) {
    int* bigger = grab(n);
    for (int i = 0; i < n && i < length_; i++) bigger[i] = data_[i];
    data_ = bigger;
    length_ = n;
  }
private:
  int* data_ = nullptr;
  int length_ = 0;
};
== hint
The constructor's initialiser list gets the block, and the destructor gives it back. Do those two and the deleted copy first.
== hint
An array can't change size. `resize` needs a second block, and for a moment both exist.
== hint
In `resize`: grab the new block, copy while `i` is below both lengths, release the old block, then store the new address and length. Releasing first would destroy the items you want to copy.
== why
The class keeps one invariant: `data_` is a block of `length_` ints that this object alone owns. Every function keeps it true, so the destructor can release `data_` without asking how you got there. `std::vector` is this idea, done carefully.
@end

@deep When a destructor doesn't run
Destructors run when control leaves a scope in the normal ways or because of an exception. They don't run for locals if the program is stopped on the spot: by a crash, by `std::abort()`, or by `std::exit()`, which ends the program without unwinding the current functions. The operating system takes the memory back when a process ends, but it can't finish your log file for you.
@end

@ask
? Do I have to call a destructor myself?
No. For a local it runs when the scope ends, and for a `new` object `delete` calls it. Calling it by hand on a local would destroy the object twice.
? Is RAII only about memory?
No. Files, locks, connections, a counter that has to go back down, a timer that has to be stopped: anything with a "start" that needs an "end".
? Should every class have a destructor?
Most shouldn't. If the members already clean up after themselves, writing one adds nothing and, as the next lesson shows, can switch off moving.
@end

@card What is RAII? :: Get a resource in a constructor and release it in the destructor, so it's released on every way out of the scope.
@card In what order are locals destroyed, and members? :: Both in reverse: locals last created first, members last declared first, after the destructor body.
@card What goes wrong if an owning class is copied by the default copy? :: Both objects hold the same address, so the resource is released twice.
