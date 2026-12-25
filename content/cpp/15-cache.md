---
title: Memory is not flat
goal: Lay data out so that loops are fast.
min: 34
needs: cpp/stl
---
Two loops add up the same grid of numbers. One goes along each row, the other goes down each column.

@quiz The grid is large. Which loop is faster?
- They're equal, since both do the same number of additions | The additions are the cheap part. Fetching the numbers costs far more.
+ Along the rows | Right. On a large grid it's often several times faster, and the reason is how memory is delivered.
- Down the columns | Each step jumps a whole row ahead, which is the slow pattern.
@end

The grid is stored as one long run of numbers, row 0 first, then row 1. So going along a row moves to the next address, and going down a column jumps a row's length each time.

## Memory arrives in blocks

The processor is far faster than main memory. To hide the wait, it keeps copies of recently used data in small, fast memories on the chip, the **caches**. They're numbered L1, L2 and L3, from the smallest and fastest to the largest and slowest.

Rough costs on a desktop machine. The exact numbers vary a lot, and the ratios are what matter:

| Reading from | Order of magnitude |
|---|---|
| L1 cache | 1 ns |
| L2 cache | a few ns |
| L3 cache | tens of ns |
| Main memory | 100 ns |

@rule What a read costs
1. Data moves between memory and cache in fixed blocks called **cache lines**, 64 bytes on most desktop and server processors. That's 16 four-byte `int`s.
2. Reading one byte brings in its whole line.
3. A read of something already cached is a **hit**. Otherwise it's a **miss**, and the processor may sit waiting.
4. When the cache is full, an older line is thrown out.
5. When you read lines one after another, the hardware notices and fetches the next ones early. This is **prefetching**.
@end

@viz The same 16 numbers, read two ways
A toy machine: a line holds 4 numbers, and the cache holds only 2 lines. It has no prefetching.
== draw
rows = [[r * 4 + c for c in range(4)] for r in range(4)]
def walk(order, label, stop):
    cache, miss, seen = [], 0, []
    for k, (r, c) in enumerate(order):
        line = r
        hit = line in cache
        if hit: cache.remove(line)
        else: miss += 1
        cache.append(line)
        if len(cache) > 2: cache.pop(0)
        seen.append((r, c))
        if k < stop:
            ask = None
            if k == 1 and label == "rows": ask = ("The next read is the number beside the first. Hit or miss?", ["hit, its line came with the first read", "miss, it's a different number"])
            if k == 1 and label == "columns": ask = ("The next read is one row down. Hit or miss?", ["miss, it's in another line", "hit, it's right below"])
            if label == "rows":
                note = f"Read {rows[r][c]}. " + ("It's already in the cache." if hit else f"**Miss**: all of line {line} is fetched, 4 numbers.")
            else:
                note = f"Read {rows[r][c]}. " + ("It's already in the cache." if hit else f"**Miss**: line {line} is fetched" + (", and the oldest line is thrown out." if miss > 2 else "."))
            show(grid(rows, hi=(r, c), ok=[p for p in seen[:-1]], name="memory, one line per row"), queue([f"line {x}" for x in cache], name="cache"), vars(reads=k + 1, misses=miss), note=note, ask=ask)
    show(grid(rows, ok=seen, name="memory, one line per row"), vars(reads=16, misses=miss), note=f"After all 16 reads **by {label}**: {miss} misses.")
walk([(r, c) for r in range(4) for c in range(4)], "rows", 5)
walk([(r, c) for c in range(4) for r in range(4)], "columns", 6)
@end

Row order used all 4 numbers of each line it paid for. Column order used one, and by the time it came back for the next, the line had been thrown out. Real caches hold thousands of lines, so the same thing happens with grids thousands of numbers wide.

@sim cacheline
A bigger model: 8 numbers to a line, 4 lines in the cache. Run both orders and compare the trips to main memory.
== why
Along the rows, one read in 8 goes to main memory. Down the columns, every read does.
@end

@code cpp Multiply matrices in a kinder order
`Matrix` counts how many cache lines it has to fetch. The starter multiplies correctly, but its inner loop walks **down** a column of `b`. Reorder the loops so that the fetches stay under 8000. Change only `multiply`.
== starter
#include <algorithm>
#include <vector>

// A model cache: 8 ints to a line, 16 lines, the oldest thrown out first.
inline std::vector<int> cached;
inline int fetches = 0, matrices = 0;

struct Matrix {
  int n, id;
  std::vector<int> data;  // row after row
  explicit Matrix(int n) : n(n), id(matrices++), data(n * n) {}
  void touch(int i) const {
    int line = id * 100000 + i / 8;
    auto it = std::find(cached.begin(), cached.end(), line);
    if (it != cached.end()) cached.erase(it);
    else ++fetches;
    cached.push_back(line);
    if (cached.size() > 16) cached.erase(cached.begin());
  }
  int get(int r, int c) const { touch(r * n + c); return data[r * n + c]; }
  void add(int r, int c, int v) { touch(r * n + c); data[r * n + c] += v; }
};

// c starts full of zeros
void multiply(const Matrix& a, const Matrix& b, Matrix& c) {
  for (int i = 0; i < a.n; i++)
    for (int j = 0; j < a.n; j++)
      for (int k = 0; k < a.n; k++)
        c.add(i, j, a.get(i, k) * b.get(k, j));
}
== solution
#include <algorithm>
#include <vector>

inline std::vector<int> cached;
inline int fetches = 0, matrices = 0;

struct Matrix {
  int n, id;
  std::vector<int> data;
  explicit Matrix(int n) : n(n), id(matrices++), data(n * n) {}
  void touch(int i) const {
    int line = id * 100000 + i / 8;
    auto it = std::find(cached.begin(), cached.end(), line);
    if (it != cached.end()) cached.erase(it);
    else ++fetches;
    cached.push_back(line);
    if (cached.size() > 16) cached.erase(cached.begin());
  }
  int get(int r, int c) const { touch(r * n + c); return data[r * n + c]; }
  void add(int r, int c, int v) { touch(r * n + c); data[r * n + c] += v; }
};

void multiply(const Matrix& a, const Matrix& b, Matrix& c) {
  for (int i = 0; i < a.n; i++)
    for (int k = 0; k < a.n; k++) {
      const int left = a.get(i, k);
      for (int j = 0; j < a.n; j++)
        c.add(i, j, left * b.get(k, j));
    }
}
== tests
const int n = 32;
Matrix a(n), b(n), c(n);
for (int i = 0; i < n * n; i++) { a.data[i] = i % 7; b.data[i] = i % 5; }
multiply(a, b, c);
bool right = true;
for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) { int s = 0; for (int k = 0; k < n; k++) s += a.data[i * n + k] * b.data[k * n + j]; right = right && c.data[i * n + j] == s; }
check("the product is correct", right, true);
check("fewer than 8000 line fetches", fetches < 8000, true);
== wrong
#include <algorithm>
#include <vector>
inline std::vector<int> cached;
inline int fetches = 0, matrices = 0;
struct Matrix {
  int n, id; std::vector<int> data;
  explicit Matrix(int n) : n(n), id(matrices++), data(n * n) {}
  void touch(int i) const { int line = id * 100000 + i / 8; auto it = std::find(cached.begin(), cached.end(), line); if (it != cached.end()) cached.erase(it); else ++fetches; cached.push_back(line); if (cached.size() > 16) cached.erase(cached.begin()); }
  int get(int r, int c) const { touch(r * n + c); return data[r * n + c]; }
  void add(int r, int c, int v) { touch(r * n + c); data[r * n + c] += v; }
};
void multiply(const Matrix& a, const Matrix& b, Matrix& c) {
  for (int j = 0; j < a.n; j++)
    for (int i = 0; i < a.n; i++)
      for (int k = 0; k < a.n; k++) c.add(i, j, a.get(i, k) * b.get(k, j));
}
== hint
The innermost index should be the one that's the **column** wherever it appears. Which of `i`, `j`, `k` is only ever a column?
== hint
`j` is the column of both `c` and `b`. Put the loops in the order `i`, `k`, `j`.
== hint
Inside the `k` loop, read `a.get(i, k)` once into a variable, then loop over `j`.
== why
The arithmetic is the same: every `a[i][k] * b[k][j]` is still added into `c[i][j]`, in a different order. With `j` innermost, `b` and `c` are both read along a row. The model needs about 4,400 fetches where the starter needed more than 30,000.
@end

## Padding inside a struct

Each type has an **alignment**: its address must be a multiple of some number. Here `char` needs 1, `int` 4 and `double` 8. To arrange that, the compiler leaves unused bytes, called **padding**.

@rule How big a struct is
1. Members are laid out in the order you declare them.
2. Each starts at the next offset that's a multiple of its alignment.
3. The whole size is rounded up to a multiple of the largest alignment, so that items in an array stay aligned.

These are the rules of the common compilers on the common machines. `sizeof` tells you the truth for yours.
@end

@predict cpp Two structs with the same three members
#include <iostream>

struct Loose {
  char side;
  double price;
  int qty;
};

struct Tight {
  double price;
  int qty;
  char side;
};

int main() {
  std::cout << sizeof(Loose) << " " << sizeof(Tight) << "\n";
}
== options
13 13
16 16
24 16
24 13
== output
24 16
== why
The members need 13 bytes. `Loose` wastes 11 on padding and `Tight` wastes 3.
== step 4
| side = byte 0
`Loose` starts with the `char`.
== step 5
| price = bytes 8 to 15
8 is the next multiple of 8, so bytes 1 to 7 are padding.
== step 6
| qty = bytes 16 to 19
The size so far is 20, and it's rounded up to 24.
== step 10
| price = bytes 0 to 7
`Tight` puts the largest first.
== step 11
| qty = bytes 8 to 11
Already a multiple of 4.
== step 12
| side = byte 12
13 bytes, rounded up to 16.
@end

@code cpp Shrink the order
A program keeps millions of these. Reorder the members so that `Order` takes at most 16 bytes. Keep every member and its type.
== starter
struct Order {
  char side;
  double price;
  bool live;
  int quantity;
  char venue;
};
== solution
struct Order {
  double price;
  int quantity;
  char side;
  bool live;
  char venue;
};
== tests
Order o{};
o.side = 'B'; o.price = 2.5; o.live = true; o.quantity = 7; o.venue = 'X';
check("members still work", o.side == 'B' && o.price == 2.5 && o.live && o.quantity == 7 && o.venue == 'X', true);
check("at most 16 bytes", sizeof(Order) <= 16, true);
check("price is still a double", is_same_v<decltype(o.price), double>, true);
== hint
Sort the members by their alignment, largest first.
== why
From 32 bytes to 16: twice as many orders fit in each cache line, and a million of them take 16 MB less.
@end

@code cpp One array for each field
You often need the average price of many trades, and each `Trade` also carries 116 bytes of notes. Store the data as **one vector per field**, so that the average reads prices and nothing else. `bytesReadForAverage` should report how many bytes that loop walks over.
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
Replace the vector of structs with two vectors inside `Trades`: one of `double`, one of `int`.
== why
This layout is called **struct of arrays**, against **array of structs**. A 64-byte line now holds 8 prices, where before it held part of one trade. Use it when a hot loop needs one or two fields out of many. If you usually need the whole record, keep the struct.
@end

## Following pointers

A `std::list` puts every item in its own heap block, with pointers to its neighbours. The blocks can be anywhere. To find the next item you must first read the current one, so the hardware can't fetch ahead well. This is called **pointer chasing**.

@quiz You keep a few hundred numbers in sorted order and insert new ones in the middle all day. Which is likely to be faster?
- `std::list`, because inserting is O(1) | Only once you're there. Finding the place means walking node by node, with a likely miss at each.
+ `std::vector` | Right. It shifts many items, but they're side by side, which processors do very fast. Measure if it matters.
- Neither can win, since both are O(n) | Same big O says they grow alike. The cost of each step can differ many times over.
@end

@why Why caches bet on neighbours
Memory that's both huge and as fast as the processor would cost far too much, so designers put a small fast layer in front of the big slow one. A small layer only helps if it holds what you'll ask for next. Most programs reuse data they used recently and read data next to it, which is called **locality**, and caches are built around that guess.

The C++ Core Guidelines put the advice as Per.19: access memory predictably. Contiguous containers and loops in storage order do it without any special tricks.
@end

## Two threads, one line

Caches also matter when two threads run on two **cores**, the separate processing units in one chip. Each core has its own L1 cache, and only one of them at a time can hold a line for writing.

```cpp
struct Counters {
  long long hits;    // thread 1 writes this
  long long misses;  // thread 2 writes this
};
```

The threads never touch each other's variable, yet the line holding both travels back and forth between the cores on every write. It's called **false sharing**. `alignas(64)` in front of a member makes it start at a multiple of 64, which puts the two on separate lines:

```cpp
struct Counters {
  alignas(64) long long hits;
  alignas(64) long long misses;
};
```

@quiz What does the second version cost, and what does it buy?
- It costs a lock, and it removes a data race | There was no race: the threads write different objects. No lock is involved.
+ It costs memory, and it stops the cores taking one line from each other | Right. The struct grows from 16 bytes to 128.
- It costs nothing, since padding is free | Padding takes space in memory and in the cache.
@end

@deep When 64 isn't 64
Line size belongs to the processor. Some, such as Apple's M series, use 128-byte lines. C++17 added `std::hardware_destructive_interference_size` in `<new>` as the library's idea of the distance needed to avoid false sharing, but it's fixed when you compile, and support has been uneven. Much real code writes 64 and measures.
@end

@ask
? So should I always reorder my members?
Only for types you have a great many of. For a handful of objects, the order that reads best wins.
? Does the compiler fix any of this for me?
It may not reorder your members, and it won't turn an array of structs into separate arrays. It sometimes swaps loops, but don't count on it.
? How do I know whether cache misses are my problem?
On Linux, `perf stat -e cache-references,cache-misses ./app` counts them. The next lesson is about measuring properly.
@end

@card What is a cache line? :: The block moved between memory and cache, 64 bytes on most processors. Neighbours of what you read come with it.
@card Why is row-by-row faster than column-by-column? :: Rows are stored one after another, so row order uses every item of each line it fetches.
@card How do you reduce padding in a struct? :: Declare the members from largest alignment to smallest, and check with <code>sizeof</code>.
@card What is false sharing? :: Two threads write different variables on one cache line, so the cores keep taking it from each other.
