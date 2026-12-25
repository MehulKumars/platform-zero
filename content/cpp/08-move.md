---
title: Moving instead of copying
goal: Hand over big objects cheaply, and know what's left behind.
min: 9
needs: cpp/memory-raii
---
@predict cpp
#include <iostream>
#include <string>
#include <vector>

int main() {
  std::string s = "a long string that lives on the heap";
  std::vector<std::string> v;
  v.push_back(s);
  std::cout << s.size() << " ";
  v.push_back(std::move(s));
  std::cout << s.size() << " " << v.size() << "\n";
}
== output
36 0 2
== why
The first push copied all 36 characters. The second **moved**: the vector took over the string's memory and left `s` empty. The standard only promises that `s` is still valid, so don't read it, just give it a new value.
@end

`std::move` moves nothing by itself. It's a label that says "I'm finished with this, you may take its insides". The type's **move constructor** does the taking.

@code cpp A buffer that moves
`Buffer` owns an array. Add a move constructor that takes the other buffer's memory and leaves it empty, so the array isn't deleted twice.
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
check("can be moved", is_nothrow_move_constructible_v<Buffer>, true);
if constexpr (is_move_constructible_v<Buffer>) {
  Buffer a(3); a.data[0] = 9; int* p = a.data;
  Buffer b(std::move(a));
  check("took the same memory", b.data == p && b.data[0] == 9 && b.size == 3, true);
  check("left the old one empty", a.data == nullptr && a.size == 0, true);
}
== wrong
#include <utility>
struct Buffer {
  int* data; int size;
  explicit Buffer(int n) : data(new int[n]()), size(n) {}
  ~Buffer() { if (size > 0) delete[] data; }
  Buffer(const Buffer&) = delete;
  Buffer(Buffer&& other) : data(other.data), size(other.size) { other.size = 0; other.data = nullptr; }
};
== hint
The signature is `Buffer(Buffer&& other) noexcept`.
== hint
`std::exchange(other.data, nullptr)` hands you the old value and puts `nullptr` in its place.
== why
`noexcept` matters. When a vector grows, it moves its items only if moving can't fail. Otherwise it **copies** them, and your fast type is quietly slow.
@end

@quiz What's best for `std::vector<int> make() { std::vector<int> v(1000); return ___; }`?
+ `v` | Right. The compiler builds it directly where the caller wants it, with no copy and no move.
- `std::move(v)` | This looks faster, but it blocks that optimisation.
- `v` by reference | That would dangle: `v` is gone after the return.

@end

@ask
? Is a moved-from object broken?
No. It's valid but unspecified: you can destroy it or assign to it. Don't rely on what's inside.
? What is an rvalue?
Roughly, a temporary: something with no name that nobody will use again, such as the result of `a + b`. `T&&` accepts those.
@end

@card What does <code>std::move</code> do? :: Only marks an object as "may be taken from". The move constructor does the actual taking.
@card Why mark a move constructor <code>noexcept</code>? :: Containers such as vector move items while growing only if it can't throw. Otherwise they copy.
