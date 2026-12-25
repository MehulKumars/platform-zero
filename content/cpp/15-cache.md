---
title: Memory is not flat
goal: Explain why two loops doing the same sums can run at very different speeds.
min: 11
---
Two programs add up the same million numbers. One goes along the rows of a grid, the other goes down the columns.

@quiz Which is faster, and why?
- They're equal: same number of additions | The additions are the cheap part.
+ Along the rows, because neighbours in memory are fetched together | Right. On a big grid, it's often several times faster.
- Down the columns | It jumps to a distant address each time.

@end

@sim cacheline
Step along the grid both ways, and count how often the processor has to go out to main memory.
== why
Memory arrives in **cache lines** of 64 bytes, on most processors. That's 16 ints. Read one and its neighbours come free. Jump around and you pay for 64 bytes to use 4.
@end

Rough costs on a modern machine. Learn the shape, not the exact numbers:

| Reading from | Time | If one cycle were a second |
|---|---|---|
| L1 cache | 1 ns | a few seconds |
| L2 cache | 4 ns | quarter of a minute |
| L3 cache | 10 to 40 ns | a minute or two |
| Main memory | 100 ns | five minutes |

@code cpp Same data, better shape
You often need the average price of a million trades. Each `Trade` also carries 120 bytes you don't need for that. Store the data as **one array per field**, and write `averagePrice` over it.
== starter
#include <vector>

struct Trade {
  double price;
  int qty;
  char notes[116];
};

struct Trades {
  std::vector<Trade> all;
  void add(double price, int qty) { all.push_back({price, qty, {}}); }
  size_t bytesReadForAverage() const { return all.size() * sizeof(Trade); }
};

double averagePrice(const Trades& t) {
  double sum = 0;
  for (const auto& x : t.all) sum += x.price;
  return t.all.empty() ? 0 : sum / t.all.size();
}
== solution
#include <vector>

struct Trades {
  std::vector<double> price;
  std::vector<int> qty;
  void add(double p, int q) { price.push_back(p); qty.push_back(q); }
  size_t bytesReadForAverage() const { return price.size() * sizeof(double); }
};

double averagePrice(const Trades& t) {
  double sum = 0;
  for (double p : t.price) sum += p;
  return t.price.empty() ? 0 : sum / t.price.size();
}
== tests
Trades t; t.add(10, 1); t.add(20, 1);
check("average", averagePrice(t), 15.0);
check("empty", averagePrice(Trades{}), 0.0);
check("reads only prices", t.bytesReadForAverage(), (size_t)16);
== hint
Replace the vector of structs with a struct of vectors: one for prices, one for quantities.
== why
"Array of structs" against "struct of arrays". Each cache line now holds 8 prices instead of half a trade. Game engines and trading systems are built around this idea.
@end

@quiz Two threads each update their own counter, and the counters sit side by side in memory. It's oddly slow. Why?
- They need a lock | They write to different variables, so there's no race.
+ Both counters share a cache line, so the cores keep taking it from each other | Right. That's **false sharing**. Put them on separate lines: `alignas(64)`.
- Threads are always slow | They'd be fine if the counters were further apart.

@end

@ask
? So should I never use `std::list`?
Hardly ever. Each node is a separate allocation somewhere else in memory. Even inserting in the middle, a vector usually wins for small and medium sizes.
? How do I measure this?
Use a profiler such as `perf stat`, which counts cache misses. Always measure with optimisation on (`-O2`).
@end

@card What is a cache line? :: The block of memory fetched at once, 64 bytes on most processors. Neighbours come along for free.
@card What is false sharing? :: Two threads write different variables on the same cache line, so the cores keep stealing it from each other. Fix it with <code>alignas(64)</code>.
