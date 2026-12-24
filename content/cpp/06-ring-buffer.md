---
title: Terminus: a lock-free ring buffer
goal: Build the queue that sits at the centre of low-latency systems.
min: 28
capstone: yes
needs: cpp/cache, cpp/move
---
One thread receives market data, and another decides what to trade. Between them sits a queue that must never lock and never allocate. It's one of the most common questions in quant developer interviews.

The trick is an array used as a circle, with two counters: the writer moves `tail`, the reader moves `head`.

@quiz `head` and `tail` only ever grow. With a capacity of 8, which slot does item number 13 go into?
- 13 | There are only slots 0 to 7.
+ 5 | Right: 13 mod 8. If the capacity is a power of two, `13 & 7` gives the same answer without a division.
- 4 | Check it: 8 goes into slot 0, 9 into 1, and so on up to 13 in 5.

@end

@code cpp Step 1: the circle
Single-threaded for now. `push` returns false when full, and `pop` returns false when empty. No allocation after construction.
== starter
#include <array>
#include <cstddef>

template <class T, size_t N>
class Ring {
  static_assert((N & (N - 1)) == 0, "capacity must be a power of two");
  std::array<T, N> slots{};
  size_t head = 0;  // next to read
  size_t tail = 0;  // next to write

 public:
  bool push(const T& x) { return false; }
  bool pop(T& out) { return false; }
  size_t size() const { return 0; }
};
== solution
#include <array>
#include <cstddef>

template <class T, size_t N>
class Ring {
  static_assert((N & (N - 1)) == 0, "capacity must be a power of two");
  std::array<T, N> slots{};
  size_t head = 0;  // next to read
  size_t tail = 0;  // next to write

 public:
  bool push(const T& x) {
    if (tail - head == N) return false;
    slots[tail & (N - 1)] = x;
    ++tail;
    return true;
  }
  bool pop(T& out) {
    if (head == tail) return false;
    out = slots[head & (N - 1)];
    ++head;
    return true;
  }
  size_t size() const { return tail - head; }
};
== tests
Ring<int, 4> r; int x = -1;
check("empty pop", r.pop(x), false);
bool all = true; for (int i = 0; i < 4; i++) all = all && r.push(i);
check("uses every slot", all, true);
check("full", r.push(99), false);
check("size", r.size(), (size_t)4);
vector<int> got; for (int k = 0; k < 10; k++) { r.pop(x); got.push_back(x); r.push(10 + k); }
check("first in, first out, across the wrap", got, vector<int>{0, 1, 2, 3, 10, 11, 12, 13, 14, 15});
== wrong
#include <array>
#include <cstddef>
template <class T, size_t N>
class Ring {
  std::array<T, N> slots{}; size_t head = 0, tail = 0;
 public:
  bool push(const T& x) { if (((tail + 1) & (N - 1)) == (head & (N - 1))) return false; slots[tail++ & (N - 1)] = x; return true; }
  bool pop(T& out) { if (head == tail) return false; out = slots[head++ & (N - 1)]; return true; }
  size_t size() const { return tail - head; }
};
== hint
Never wrap the counters themselves. `tail - head` is then always the number of items.
== hint
Full is `tail - head == N`, and empty is `head == tail`.
== why
Many versions wrap the counters, and then full and empty look identical, so they waste a slot to tell them apart. Letting the counters grow avoids that.
@end

Now two threads. The danger: the reader may see the new `tail` **before** it sees the data in the slot, because compilers and processors reorder memory operations. The cure is a matching pair:

- The writer fills the slot, then does a **release** store to `tail`: "everything I wrote before this is visible to whoever sees this value".
- The reader does an **acquire** load of `tail`: "if I see that value, I see everything that came before it".

@code cpp Step 2: safe for one writer and one reader
Make the counters atomic with the right ordering, and keep them on separate cache lines.
== starter
#include <array>
#include <atomic>
#include <cstddef>

template <class T, size_t N>
class Ring {
  static_assert((N & (N - 1)) == 0);
  std::array<T, N> slots{};
  size_t head = 0;
  size_t tail = 0;

 public:
  bool push(const T& x) {
    if (tail - head == N) return false;
    slots[tail & (N - 1)] = x;
    ++tail;
    return true;
  }
  bool pop(T& out) {
    if (head == tail) return false;
    out = slots[head & (N - 1)];
    ++head;
    return true;
  }
  static constexpr size_t gap() { return offsetof(Ring, tail) > offsetof(Ring, head) ? offsetof(Ring, tail) - offsetof(Ring, head) : offsetof(Ring, head) - offsetof(Ring, tail); }
  static constexpr bool isAtomic() { return !std::is_same_v<decltype(head), size_t>; }
};
== solution
#include <array>
#include <atomic>
#include <cstddef>

template <class T, size_t N>
class Ring {
  static_assert((N & (N - 1)) == 0);
  std::array<T, N> slots{};
  alignas(64) std::atomic<size_t> head{0};
  alignas(64) std::atomic<size_t> tail{0};

 public:
  bool push(const T& x) {
    const size_t t = tail.load(std::memory_order_relaxed);
    if (t - head.load(std::memory_order_acquire) == N) return false;
    slots[t & (N - 1)] = x;
    tail.store(t + 1, std::memory_order_release);
    return true;
  }
  bool pop(T& out) {
    const size_t h = head.load(std::memory_order_relaxed);
    if (h == tail.load(std::memory_order_acquire)) return false;
    out = slots[h & (N - 1)];
    head.store(h + 1, std::memory_order_release);
    return true;
  }
  static constexpr size_t gap() { return offsetof(Ring, tail) > offsetof(Ring, head) ? offsetof(Ring, tail) - offsetof(Ring, head) : offsetof(Ring, head) - offsetof(Ring, tail); }
  static constexpr bool isAtomic() { return !std::is_same_v<decltype(head), size_t>; }
};
== tests
using R4 = Ring<int, 4>;
R4 r; int x = 0; vector<int> got;
for (int i = 0; i < 9; i++) { r.push(i); if (i % 2) { r.pop(x); got.push_back(x); r.pop(x); got.push_back(x); } }
check("still a queue", got, vector<int>{0, 1, 2, 3, 4, 5, 6, 7});
check("counters are atomic", R4::isAtomic(), true);
check("counters are at least 64 bytes apart", R4::gap() >= 64, true);
== hint
`alignas(64) std::atomic<size_t> head{0};` gives each counter its own line.
== hint
Load your **own** counter with `relaxed`, since only you change it. Load the other side's with `acquire`, and publish yours with `release`.
== why
The browser runs this on one thread, so these tests can't catch a wrong memory order. On your own machine, hammer it with two threads and `-fsanitize=thread`. Knowing what a test *can't* prove is part of the job.
@end

@open An interviewer asks: "Why not just use a mutex and `std::queue`?" Answer in a few sentences, and say when the mutex is the better choice.
== model
A mutex makes one side wait whenever the other holds it, and if the operating system pauses the holder, the wait can be thousands of times longer than usual. `std::queue` also allocates memory as it grows, which adds unpredictable delays. In trading, the worst case matters more than the average, and the ring buffer has a small, steady cost. But it only works for one writer and one reader, it has a fixed size, and its bugs are very hard to find. For almost any other program I'd use the mutex, because it's easy to get right and fast enough.
== rubric
- Mentions tail latency or being paused while holding the lock
- Mentions allocation
- States the limits: one writer, one reader, fixed size
- Says the mutex is the right default elsewhere
@end

@ask
? What should happen when the buffer is full?
It depends. Market data: drop it and count the drops, or overwrite the oldest. Orders: never drop silently. Decide it, don't discover it.
? How does it go even faster?
Each side keeps a cached copy of the other's counter and reloads it only when the buffer *looks* full or empty. That avoids most of the traffic between cores.
? What about several writers?
Then two writers can claim the same slot, and you need compare-and-swap. It's much harder. Use a well-tested library.
@end

@card What do acquire and release guarantee together? :: If a thread's acquire load sees the value from a release store, it also sees everything written before that store.
@card Why keep head and tail 64 bytes apart? :: So the reader's and writer's cores don't fight over one cache line (false sharing).
