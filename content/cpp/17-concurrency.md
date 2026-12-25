---
title: Threads, locks and atomics
goal: Explain a race and a correct way to fix it.
min: 35
needs: cpp/undefined-behaviour, cpp/algorithms
---
A **thread** is one sequence of execution. A program starts with one, running `main`, and it can start more, which then run at the same time on different cores and share the same memory.

This browser can't start threads, so the threaded programs below are for your own machine. The exercises here check the parts that can be checked with one thread, and the reasoning is on you.

```cpp
#include <iostream>
#include <thread>

void count(int& total) {
  for (int i = 0; i < 100000; i++) total++;
}

int main() {
  int total = 0;
  {
    std::jthread a(count, std::ref(total));
    std::jthread b(count, std::ref(total));
  }                       // both are waited for here
  std::cout << total << "\n";
}
```

`std::jthread` (C++20) starts running `count` at once, and its destructor **joins**, which means it waits for the thread to finish. The older `std::thread` needs you to call `join()` yourself, and stops the whole program if you forget. Arguments are copied into the new thread, so to pass a real reference you wrap it in `std::ref`.

You might expect 200000. The program has undefined behaviour, and the number that comes out is often smaller and different from run to run.

## One line, three steps

`total++` reads as one action. The processor does three: read the value from memory, add 1, write it back. Another thread can act between any two of them.

@walk text Two increments, one lost
== step
| total = 0
Threads A and B each want to add 1.
== step
| A holds = 0
A reads `total`.
== step
| B holds = 0
B reads it too, before A has written anything back.
== step
| total = 1
| A holds = 1
A adds 1 to what it holds and writes the result.
== step
| ask: What is total after B finishes? :: 1 | 2 | 0
| B holds = 1
| total = 1
B adds 1 to the 0 it read earlier, and writes 1 over A's 1. Two increments happened, and one is gone.
@end

@rule Data race
There's a **data race** when two threads use the same object, at least one of them **writes**, at least one of the accesses isn't **atomic**, and nothing puts one access before the other. A data race is **undefined behaviour**.

Threads that only read the same object are fine. So are threads that write different objects.
@end

"Atomic" means the operation happens as one indivisible step. "Puts one before the other" is what locks and atomics are for. A lost count is the mildest result: the optimiser is allowed to assume no other thread is touching an ordinary variable, and to keep it in a register for the whole loop.

## A mutex lets one in at a time

A **mutex** (`std::mutex`, from `<mutex>`) can be held by one thread at a time. A thread that asks for a held mutex waits. You don't call `lock()` and `unlock()` yourself: you make a `std::lock_guard`, which locks when it's created and unlocks when it's destroyed. That's RAII again.

```cpp
std::mutex m;
int total = 0;

void add() {
  std::lock_guard<std::mutex> lock(m);
  total++;
}   // unlocked here, however the function is left
```

The mutex protects nothing by itself. It works only if **every** access to `total`, reads included, holds the same mutex.

@spot cpp One line here races, although the class has a mutex. Which?
== code
class Scores {
  mutable std::mutex m_;
  std::vector<int> all_;
 public:
  void add(int s) {
    std::lock_guard<std::mutex> lock(m_);  ~~ the lock is held for the whole function
    all_.push_back(s);  ~~ writing while the lock is held
  }
  std::size_t count() const {
    return all_.size(); //!!
  }
  void clear() {
    std::lock_guard<std::mutex> lock(m_);  ~~ a writer takes the same mutex, as it should
    all_.clear();
  }
};
== why
`count` only reads, and it can run while `add` is changing the vector. A write and a read at once, with nothing ordering them, is a race. The reader needs the lock too, and that's why the mutex is `mutable`: `count` is `const` and still has to lock it.
@end

@code cpp A tally that locks properly
`Tally` takes the mutex type as a template parameter, so the tests can watch the locking. Make all three methods safe. Each call must lock **exactly once**, and `takeAll` must return the count and reset it with no gap for another thread.
== starter
#include <mutex>

template <class Mutex = std::mutex>
class Tally {
  int count_ = 0;
  mutable Mutex m_;

 public:
  void add(int n) { count_ += n; }
  int value() const { return count_; }
  int takeAll() {
    int taken = value();
    count_ = 0;
    return taken;
  }
};
== solution
#include <mutex>

template <class Mutex = std::mutex>
class Tally {
  int count_ = 0;
  mutable Mutex m_;

 public:
  void add(int n) {
    std::lock_guard<Mutex> lock(m_);
    count_ += n;
  }
  int value() const {
    std::lock_guard<Mutex> lock(m_);
    return count_;
  }
  int takeAll() {
    std::lock_guard<Mutex> lock(m_);
    int taken = count_;
    count_ = 0;
    return taken;
  }
};
== tests
int locks = 0, held = 0, twice = 0;
struct Watched {
  void lock() { if (held) ++twice; ++held; ++locks; }
  void unlock() { --held; }
  bool try_lock() { lock(); return true; }
};
void tests() {
  Tally<Watched> t;
  locks = 0; t.add(5);
  check("add locks once", locks, 1);
  locks = 0; int v = t.value();
  check("value locks once", locks, 1);
  check("value is right", v, 5);
  locks = 0; int taken = t.takeAll();
  check("takeAll locks once", locks, 1);
  check("takeAll returns the count and resets it", taken == 5 && t.value() == 0, true);
  check("never locked while already held", twice, 0);
  check("nothing left locked", held, 0);
}
== wrong
#include <mutex>
template <class Mutex = std::mutex>
class Tally {
  int count_ = 0; mutable Mutex m_;
 public:
  void add(int n) { std::lock_guard<Mutex> lock(m_); count_ += n; }
  int value() const { std::lock_guard<Mutex> lock(m_); return count_; }
  int takeAll() { int taken = value(); std::lock_guard<Mutex> lock(m_); count_ = 0; return taken; }
};
== hint
`std::lock_guard<Mutex> lock(m_);` as the first line of a method.
== hint
If `takeAll` calls `value()`, that's one lock for the read and another for the reset. And holding the lock while calling `value()` would lock a mutex you already hold.
== why
With two separate locks, another thread could `add` between the read and the reset, and that amount would vanish. Each lock was correct and the pair was still wrong. A `std::mutex` locked twice by one thread is undefined behaviour, so `takeAll` reads `count_` directly.
@end

## Holding locks without trouble

Two threads that each hold one mutex and wait for the other's are stuck for ever. This is a **deadlock**. `std::scoped_lock both(a.m, b.m);` locks several mutexes at once in a way that can't deadlock.

And don't call code you don't know, such as a callback passed in by a user, while you hold a lock. It may take another lock, or call back into you and lock yours again. Copy what you need, unlock by closing the block, then call.

## Waiting for something to happen

A consumer thread has nothing to do until there's work. A `std::condition_variable` lets it sleep until another thread says something changed.

```cpp
std::mutex m;
std::condition_variable ready;
std::queue<int> jobs;

void produce(int job) {
  {
    std::lock_guard lock(m);
    jobs.push(job);
  }
  ready.notify_one();
}

int consume() {
  std::unique_lock lock(m);                        // a lock that can be released and retaken
  ready.wait(lock, [] { return !jobs.empty(); });  // sleeps with the mutex released
  int job = jobs.front();
  jobs.pop();
  return job;
}
```

`wait` checks the lambda, the **predicate**. While it's false, `wait` releases the mutex and sleeps, then takes the mutex again and rechecks on waking. The recheck matters, because a thread can wake without any notification.

@quiz Why is `jobs.push(job)` done while holding the mutex?
- Because `notify_one` needs the mutex | It doesn't, and here it's called after unlocking.
+ Because the consumer reads `jobs` under that mutex, and a write at the same time would be a race | Right. It also means the change can't slip in between the consumer's check and its sleep.
- To make the consumer wake faster | Locking never makes anything faster.
@end

@code cpp A bounded queue
A queue that holds at most `capacity` items. `tryPush` returns `false` when it's full, and `tryPop` returns nothing when it's empty. Every public method must be safe to call from several threads.
== starter
#include <mutex>
#include <optional>
#include <queue>

template <class T, class Mutex = std::mutex>
class BoundedQueue {
  std::queue<T> items_;
  std::size_t capacity_;
  mutable Mutex m_;

 public:
  explicit BoundedQueue(std::size_t capacity) : capacity_(capacity) {}

  bool tryPush(T x) { return false; }
  std::optional<T> tryPop() { return std::nullopt; }
  std::size_t size() const { return 0; }
};
== solution
#include <mutex>
#include <optional>
#include <queue>

template <class T, class Mutex = std::mutex>
class BoundedQueue {
  std::queue<T> items_;
  std::size_t capacity_;
  mutable Mutex m_;

 public:
  explicit BoundedQueue(std::size_t capacity) : capacity_(capacity) {}

  bool tryPush(T x) {
    std::lock_guard<Mutex> lock(m_);
    if (items_.size() == capacity_) return false;
    items_.push(std::move(x));
    return true;
  }
  std::optional<T> tryPop() {
    std::lock_guard<Mutex> lock(m_);
    if (items_.empty()) return std::nullopt;
    std::optional<T> x = std::move(items_.front());
    items_.pop();
    return x;
  }
  std::size_t size() const {
    std::lock_guard<Mutex> lock(m_);
    return items_.size();
  }
};
== tests
int locks = 0, held = 0, twice = 0;
struct Watched {
  void lock() { if (held) ++twice; ++held; ++locks; }
  void unlock() { --held; }
  bool try_lock() { lock(); return true; }
};
void tests() {
  BoundedQueue<int, Watched> q(2);
  check("empty at the start", q.tryPop(), optional<int>{});
  check("nothing left locked after an empty pop", held, 0);
  bool a = q.tryPush(1), b = q.tryPush(2);
  check("takes up to its capacity", a && b, true);
  check("full", q.tryPush(3), false);
  check("nothing left locked after a refused push", held, 0);
  locks = 0; auto n = q.size();
  check("size locks once", locks, 1);
  check("size is 2", n == 2, true);
  locks = 0; auto first = q.tryPop();
  check("pop locks once", locks, 1);
  check("first in, first out", first, optional<int>{1});
  locks = 0; q.tryPush(4);
  check("push locks once", locks, 1);
  check("never locked while already held", twice, 0);
}
== wrong
#include <mutex>
#include <optional>
#include <queue>
template <class T, class Mutex = std::mutex>
class BoundedQueue {
  std::queue<T> items_; std::size_t capacity_; mutable Mutex m_;
 public:
  explicit BoundedQueue(std::size_t capacity) : capacity_(capacity) {}
  bool tryPush(T x) { m_.lock(); if (items_.size() == capacity_) return false; items_.push(x); m_.unlock(); return true; }
  std::optional<T> tryPop() { m_.lock(); if (items_.empty()) return std::nullopt; T x = items_.front(); items_.pop(); m_.unlock(); return x; }
  std::size_t size() const { std::lock_guard<Mutex> lock(m_); return items_.size(); }
};
== hint
The check and the change must be under one lock: lock first, then ask whether it's full or empty.
== hint
Use `std::lock_guard<Mutex>`, so that the early `return` unlocks too.
== hint
In `tryPop`, move the front item into the result before calling `pop()`, which destroys it.
== why
Notice there's no `empty()` or `full()` for callers to test first. Between their test and their call, another thread could change the answer, so the test and the action live in one method that reports what happened.
@end

## Atomics, for single values

`std::atomic<int>`, from `<atomic>`, makes each operation on one value indivisible, with no mutex. `hits++` on an atomic really is one step.

@quiz `std::atomic<int> seats{1};` and two threads both run `if (seats > 0) seats--;`. What can happen?
- Nothing bad, because `seats` is atomic | Each operation is atomic. The pair of them isn't.
+ Both see 1, both decrease it, and it ends at -1 | Right. Another thread can run between the check and the change. Use a mutex, or `compare_exchange`.
- A data race | There's no data race, since every access is atomic. It's still a logic bug.
@end

Atomics also settle what one thread sees of another's **other** writes. That's needed because compilers and processors reorder memory operations when a single thread couldn't tell the difference.

@walk cpp Publishing data with a flag
== code
int data = 0;                     // ordinary
std::atomic<bool> ready{false};

void writer() {
  data = 42;
  ready.store(true, std::memory_order_release);
}

void reader() {
  while (!ready.load(std::memory_order_acquire)) {}
  std::cout << data;
}
== step 9 10
| ready = false
| data = 0
The reader loops until it sees `true`.
== step 5
| data = 42
The writer fills in the data first.
== step 6
| ready = true
A **release** store: nothing the writer did before it may be moved after it.
== step 9
A load with **acquire** that reads that `true`: nothing after it may be moved before it. The two now **synchronise**.
== step 10
| ask: Is the reader certain to see data as 42? :: yes, the release and acquire pair puts the write before the read | no, data isn't atomic | only if it's lucky
`data` isn't atomic and doesn't need to be. Its write happens before its read, so there's no race.
@end

@rule Memory orders
| Order | What it gives |
|---|---|
| `memory_order_relaxed` | atomicity only. It says nothing about other variables |
| `memory_order_release` (stores) and `memory_order_acquire` (loads) | if the acquire load reads the released value, everything written before the store is visible after the load |
| `memory_order_seq_cst`, **the default** | acquire and release, plus one order of these operations that all threads agree on |

Use the default. Weaken it only where you can name the pair and you've measured a need.
@end

@quiz In the walk, both orders are changed to `memory_order_relaxed`. What now?
- Nothing changes, since the flag is still atomic | The flag itself is still safe to share. It no longer says anything about `data`.
+ The reader may see `ready` as true and still race on `data` | Right. Relaxed makes no link between the two threads, so the write and read of `data` are unordered.
- The loop can never end | The reader still sees the new value of `ready`, in due course.
@end

`volatile` doesn't do any of this. It tells the compiler that each read and write must really happen, which is meant for things like hardware registers. It gives no atomicity and no ordering between threads.

@sort Which tool fits?
== buckets
`std::atomic` alone
A mutex
A mutex and a condition variable
== items
1 A count of requests served, shown on a status page | One independent value, changed by one operation.
2 A map of sessions that many threads read and change | A whole structure has to stay consistent.
3 Worker threads that sleep until there's a job | Waiting for a change needs a way to be woken.
2 Moving money from one balance to another | Two values must change together.
1 A flag that asks a worker to stop at its next check | One value that's written once and read often.
== why
An atomic covers one value and one operation. As soon as two things must agree, you want a mutex.
@end

@why Why the rules are about "before"
A single thread only needs its results to look as if the lines ran in order. Compilers and processors use that freedom to move reads and writes around, and they'd lose a lot of speed if they had to keep every access in order for a thread that might be watching. So C++ makes you mark the few places where order matters between threads. Everywhere else they stay free.
@end

@ask
? Can I test my way to a correct threaded program?
No. A race may show once in a million runs, or only on another processor. Build with `-fsanitize=thread`, which reports unordered accesses that happen during a run, and still reason it through.
? Are atomics always faster than a mutex?
Not always. An uncontended mutex is cheap, and many threads hammering one atomic still pass its cache line around. Measure.
? How many threads should I start?
For work that keeps the processor busy, about as many as there are cores, which `std::thread::hardware_concurrency()` estimates.
@end

@card What is a data race? :: Two threads use one object at once, at least one writes, and they aren't ordered or all atomic. It's undefined behaviour.
@card Why use <code>lock_guard</code> and not <code>lock()</code> and <code>unlock()</code>? :: Its destructor unlocks on every way out, including an early return.
@card What do release and acquire give together? :: A thread that acquires the released value also sees everything written before the release.
@card Does an atomic variable make <code>if (n > 0) n--;</code> safe? :: No. Each operation is atomic, but another thread can act between them.
