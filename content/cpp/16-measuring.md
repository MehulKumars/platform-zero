---
title: Measuring performance
goal: Make a claim about speed that you can defend.
min: 30
needs: cpp/cache
---
I timed a loop that adds up ten million numbers. The first build said about 15 milliseconds. A second build of the same loop said 0.00004 milliseconds.

The second program was not 300,000 times better at adding. It never added anything.

## A timer, and a loop that vanished

`std::chrono::steady_clock`, from `<chrono>`, is the clock for measuring how long something takes. It only moves forward, even if someone changes the computer's date.

```cpp
auto start = std::chrono::steady_clock::now();
work();
auto stop = std::chrono::steady_clock::now();
std::chrono::duration<double, std::milli> ms = stop - start;
std::cout << ms.count() << " ms\n";
```

`duration<double, std::milli>` is a length of time counted in milliseconds, with a fraction, and `.count()` gives the number.

@walk cpp What the optimiser saw
== code
auto start = std::chrono::steady_clock::now();
long long sum = 0;
for (int x : numbers) sum += x;
auto stop = std::chrono::steady_clock::now();
report(stop - start);
== step 2 3
The loop works out `sum`. So far this is what you meant.
== step 5
| uses of sum = none
Only the time is reported. Nothing prints `sum`, returns it or stores it anywhere else.
== step 3
| ask: May an optimising compiler delete the loop? :: yes, no visible result depends on it | no, the programmer wrote it | only if numbers is empty
The compiler has to keep what the program **visibly does**, such as printing and writing files. Taking time isn't counted.
== step 3
| becomes = nothing
The loop is removed, and the two clock readings end up next to each other.
== step 5
Add `std::cout << sum;` after the second reading. Now the sum is visible, so it has to be worked out.
@end

With the sum printed, seven runs of the `-O2` build on one shared machine gave between 13 and 30 ms. The same program built with `-O0` gave between 190 and 340 ms.

@quiz You measure two versions of a function in a debug build (`-O0`), and version A is twice as fast. What have you learned?
- A is the better version | Your users run the optimised build, where the ranking can be different.
- A will be twice as fast with `-O2` too | The optimiser speeds up some code enormously and other code hardly at all.
+ Little about the program you'll ship | Right. `-O0` keeps every temporary and calls every tiny function, so it punishes code that the optimiser would flatten.
@end

## A measurement you can defend

@rule Timing something
1. Build the way you ship, with optimisation on (`-O2`).
2. **Use the result**: print it, or write it to a `volatile` variable, which the compiler must really write.
3. Feed it data it can't work out in advance, of a realistic size.
4. Do one or more **warm-up** runs and throw their times away. The first run pays for things such as filling the caches.
5. Time many runs. Report the **median** and the **spread** (for example, the fastest and slowest).
6. Compare versions that differ in **one thing**, on the same machine and data.
@end

The median is the middle value once the times are sorted. Other programs on the machine can only interrupt your run and make it slower, so times have a long tail upward, and one unlucky run drags the average with it.

@quiz Five runs took 10, 11, 10, 12 and 90 ms. Which summary is most honest?
- The average, 26.6 ms | No run took anything like that. One outlier moved it.
- The fastest, 10 ms, and nothing else | It can be a fair figure for the code alone, but it hides that a run took nine times as long.
+ The median, 11 ms, with a range of 10 to 90 ms | Right. The typical run and the bad case are both visible.
@end

@spot cpp This benchmark reports almost zero for `checksum`, whatever `checksum` does. Which line is missing its job?
== code
std::vector<int> data = loadRealisticInput();  ~~ real input, prepared outside the timed part
auto start = std::chrono::steady_clock::now();  ~~ a steady clock is the right one
for (int run = 0; run < 100; run++) {
  int result = checksum(data); //!!
}
auto stop = std::chrono::steady_clock::now();  ~~ reading the clock here is correct
report((stop - start) / 100);  ~~ dividing by the number of runs gives the time per run
== why
`result` is thrown away at the end of each round, so the compiler may remove the call. Keep the values: add them into a total that you print after the second clock reading.
@end

@code cpp The median of the samples
Return the median of the timing samples. With an even number of samples, take the average of the two middle ones. With no samples there's no median. The caller's vector must stay in its original order.
== starter
#include <algorithm>
#include <optional>
#include <vector>

std::optional<double> median(const std::vector<double>& samples) {
  return samples[samples.size() / 2];
}
== solution
#include <algorithm>
#include <optional>
#include <vector>

std::optional<double> median(const std::vector<double>& samples) {
  if (samples.empty()) return std::nullopt;
  std::vector<double> sorted = samples;
  std::sort(sorted.begin(), sorted.end());
  const std::size_t mid = sorted.size() / 2;
  if (sorted.size() % 2 == 1) return sorted[mid];
  return (sorted[mid - 1] + sorted[mid]) / 2;
}
== tests
vector<double> s{30, 10, 20};
check("odd count", median(s), optional<double>{20});
check("caller's order untouched", s, vector<double>{30, 10, 20});
check("even count", median({4, 1, 3, 2}), optional<double>{2.5});
check("one outlier", median({10, 11, 10, 12, 90}), optional<double>{11});
check("no samples", median({}), optional<double>{});
== wrong
#include <algorithm>
#include <optional>
#include <vector>
std::optional<double> median(const std::vector<double>& samples) {
  if (samples.empty()) return std::nullopt;
  auto s = samples; std::sort(s.begin(), s.end());
  return s[s.size() / 2];
}
== hint
The parameter is `const`, so make your own copy to sort.
== hint
For four items the middle pair sits at `size/2 - 1` and `size/2`.
== why
Copying is right here: the caller may want the samples in the order they were taken, for example to see whether later runs got slower. `std::nth_element` can find a median without a full sort, if there are very many samples.
@end

## Find the slow part before you fix it

A **profiler** runs your program and records where the time goes. On Linux:

```sh
g++ -std=c++20 -O2 -g main.cpp -o app
perf record -g ./app
perf report
```

`-g` adds names and line numbers. `perf` stops the program many times a second and notes which function it's in. A **flame graph** draws those notes as stacked bars, where a bar's width is the share of samples, so wide bars are where to look.

@quiz A profile shows that `formatDate` takes 4% of the time and `matchOrders` takes 80%. You know a trick that makes `formatDate` twice as fast. What does the whole program gain?
- About half | Halving a part only halves that part.
+ About 2% | Right. Half of 4%. The same effort on the 80% has twenty times as much to work with.
- About 4% | That would mean the function now takes no time at all.
@end

@quiz A search takes seconds on a million items and compares every item with every other. What do you try first?
+ A different algorithm, such as sorting first or using a hash map | Right. A million squared is a trillion steps. No layout trick makes up for that.
- A struct of arrays | It may make each step cheaper, and there are still a trillion steps.
- Raising the compiler's optimisation level | It won't change the number of comparisons.
@end

@why Why measure at all
Modern compilers rewrite code, processors run instructions out of order and guess ahead, and caches make one access far cheaper than another. Nobody can read the cost of a line off the source. So programmers who guess often spend a day speeding up something that took 1% of the time.

Here your code is compiled to WebAssembly and run in the browser, and browsers deliberately make their timers coarser than a desktop's. That's why the exercises here count copies and allocations. Those counts are exact and repeatable, and fewer of them is usually, though not always, faster.
@end

## Common waste: copies

After the algorithm and the data layout, look for work you didn't mean to do. A missing `&` copies a whole object.

@code cpp Stop copying the orders
Each `Order` counts how often it's copied. `totalValue` should copy nothing, and `large` should copy only the orders it returns, once each. The results are already right.
== starter
#include <string>
#include <vector>

inline int copies = 0;

struct Order {
  std::string customer;
  int value;
  Order(std::string c, int v) : customer(std::move(c)), value(v) {}
  Order(const Order& o) : customer(o.customer), value(o.value) { ++copies; }
  Order(Order&&) noexcept = default;
};

int totalValue(std::vector<Order> orders) {
  int sum = 0;
  for (auto o : orders) sum += o.value;
  return sum;
}

std::vector<Order> large(const std::vector<Order>& orders, int min) {
  std::vector<Order> out;
  for (auto o : orders)
    if (o.value >= min) out.push_back(o);
  return out;
}
== solution
#include <string>
#include <vector>

inline int copies = 0;

struct Order {
  std::string customer;
  int value;
  Order(std::string c, int v) : customer(std::move(c)), value(v) {}
  Order(const Order& o) : customer(o.customer), value(o.value) { ++copies; }
  Order(Order&&) noexcept = default;
};

int totalValue(const std::vector<Order>& orders) {
  int sum = 0;
  for (const auto& o : orders) sum += o.value;
  return sum;
}

std::vector<Order> large(const std::vector<Order>& orders, int min) {
  std::vector<Order> out;
  for (const auto& o : orders)
    if (o.value >= min) out.push_back(o);
  return out;
}
== tests
vector<Order> v;
v.reserve(3);
v.emplace_back("Ana", 50);
v.emplace_back("Ben", 500);
v.emplace_back("Cleo", 900);
copies = 0;
check("total", totalValue(v), 1450);
check("totalValue copies nothing", copies, 0);
copies = 0;
auto big = large(v, 100);
check("finds the large ones", big.size() == 2 && big[0].customer == "Ben", true);
check("one copy for each order returned", copies, 2);
== hint
There are three places where an `Order` or a whole vector of them is taken by value.
== hint
`const std::vector<Order>& orders` and `for (const auto& o : ...)`.
== why
`push_back(o)` still copies, as it must, since the caller keeps the originals. When `out` grows, the vector moves its items and doesn't copy them, because the move constructor is `noexcept`.
@end

## Common waste: allocations

Asking for heap memory costs much more than using memory you already have. A string or vector that keeps outgrowing its space allocates again each time, and `reserve(n)` asks once.

@code cpp Build a report with few allocations
`joinLines` puts a newline after each line. The starter creates new strings on every round. Use at most 2 heap allocations for the whole call, however many lines there are. The first two functions count allocations, so leave them as they are.
== starter
#include <cstdlib>
#include <new>
#include <string>
#include <vector>

inline int allocations = 0;
void* operator new(std::size_t n) { ++allocations; return std::malloc(n); }
void operator delete(void* p) noexcept { std::free(p); }

std::string joinLines(const std::vector<std::string>& lines) {
  std::string out;
  for (std::string line : lines) out = out + line + "\n";
  return out;
}
== solution
#include <cstdlib>
#include <new>
#include <string>
#include <vector>

inline int allocations = 0;
void* operator new(std::size_t n) { ++allocations; return std::malloc(n); }
void operator delete(void* p) noexcept { std::free(p); }

std::string joinLines(const std::vector<std::string>& lines) {
  std::size_t total = 0;
  for (const auto& line : lines) total += line.size() + 1;
  std::string out;
  out.reserve(total);
  for (const auto& line : lines) {
    out += line;
    out += '\n';
  }
  return out;
}
== tests
vector<string> lines(100, "one line of the daily report");
int before = allocations;
string text = joinLines(lines);
int used = allocations - before;
check("the text is right", text.size() == 2900 && text.substr(0, 29) == "one line of the daily report\n", true);
check("at most 2 allocations", used <= 2, true);
check("no lines", joinLines({}), string(""));
== wrong
#include <cstdlib>
#include <new>
#include <string>
#include <vector>
inline int allocations = 0;
void* operator new(std::size_t n) { ++allocations; return std::malloc(n); }
void operator delete(void* p) noexcept { std::free(p); }
std::string joinLines(const std::vector<std::string>& lines) {
  std::string out;
  for (const auto& line : lines) { out += line; out += '\n'; }
  return out;
}
== hint
Three things allocate: copying each line into `line`, building the temporaries in `out + line + "\n"`, and `out` outgrowing its space.
== hint
Loop by `const auto&` and append with `+=`.
== hint
Before appending, add up every `line.size() + 1` and `reserve` that much.
== why
`+=` alone is already far better, because a string grows in big steps, and it still allocates several times on the way to a few thousand characters. One pass to measure and one `reserve` make it a single allocation. The extra pass is cheap next to an allocation and the copying that follows each one.
@end

@ask
? How many runs are enough?
Enough that running the whole benchmark again gives nearly the same median. If two benchmarks of identical code differ by 10%, you can't claim a 5% improvement.
? Is there a tool that handles all this?
Benchmark libraries such as Google Benchmark do the repeating and the statistics, and offer a way to keep results alive. You still choose realistic data and a fair comparison.
? When is it fine not to care?
Often. If a task runs once a day and takes 200 ms, leave the clear code alone. Set a target first, and stop when you meet it.
@end

@card Why can a timed loop report almost no time? :: Its result is never used, so the optimiser removed it.
@card What do you report from repeated timings? :: The median and the spread, from an optimised build.
@card What comes before rewriting code for speed? :: A profile, to find where the time goes.
@card In what order do you look for speed? :: Algorithm first, then data layout and wasted copies and allocations.
