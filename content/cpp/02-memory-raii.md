---
title: Ownership and RAII
goal: Let objects clean up after themselves, so leaks can't happen.
min: 11
---
C++ has no garbage collector. It has something many people come to prefer: **every object is destroyed at a known moment**, the end of its scope.

@predict cpp
#include <iostream>

struct Door {
  const char* name;
  Door(const char* n) : name(n) { std::cout << "open " << name << "\n"; }
  ~Door() { std::cout << "close " << name << "\n"; }
};

int main() {
  Door a("A");
  {
    Door b("B");
  }
  Door c("C");
}
== output
open A
open B
close B
open C
close C
close A
== why
`~Door` is the destructor. It runs at the closing brace, and objects go in the reverse order of their creation.
@end

So tie every resource (memory, a file, a lock) to an object: get it in the constructor, release it in the destructor. That idea has an awful name, **RAII**. `vector`, `string`, `ifstream` and `lock_guard` all work this way.

@code cpp Count who's inside
Write `Visit`. Creating one adds 1 to the counter it's given, and destroying it subtracts 1, however the scope ends.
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
  Visit& operator=(const Visit&) = delete;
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
If a `Visit` is copied, both copies subtract, and the count goes wrong. Forbid it: `Visit(const Visit&) = delete;`
== why
If a class needs a custom destructor, think about copying too. Better still, use members that already manage themselves, and write none of it. That's the **rule of zero**.
@end

For memory, use smart pointers:

- `std::unique_ptr<T>`: one owner, no overhead. Use this nearly always.
- `std::shared_ptr<T>`: several owners, counted. Use it when ownership is truly shared.
- `T*` or `T&`: "I'm only looking". No ownership.

@predict cpp
#include <iostream>
#include <memory>

int main() {
  auto a = std::make_unique<int>(5);
  auto b = std::move(a);
  std::cout << (a == nullptr) << " " << *b << "\n";
  auto s = std::make_shared<int>(1);
  auto t = s;
  std::cout << s.use_count() << "\n";
}
== output
1 5
2
== why
A `unique_ptr` can't be copied, only **moved**: ownership passes to `b`, and `a` is left empty. A `shared_ptr` counts its owners and frees the memory when the last one goes.
@end

@quiz Two objects hold a `shared_ptr` to each other. What happens when nobody else needs them?
- Both are freed | Each keeps the other's count at 1.
+ They leak: each keeps the other alive | Right. Make one direction a `weak_ptr`, which watches without owning.
- The program crashes | It keeps running, using more and more memory.

@end

@ask
? When do I write `new` and `delete`?
In modern code, almost never. `make_unique` and containers do it for you.
? Stack or heap?
Local variables live on the stack: fast, and gone at the end of the scope. Things that must outlive the scope, or are large, live on the heap, owned by a smart pointer or a container.
@end

@card What is RAII? :: Tie a resource to an object: acquire it in the constructor, release it in the destructor. Cleanup then happens on every way out.
@card Which smart pointer by default? :: <code>unique_ptr</code>: one owner, no cost.
