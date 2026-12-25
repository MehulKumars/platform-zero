---
title: Lambdas, algorithms and ranges
goal: Replace hand-written loops with named operations.
min: 30
---
Plenty of loops do one of a few jobs: find something, count, sort, turn each item into another. The standard library has a function for each. Most of them need you to say what you're looking for, and you say it with a small function written on the spot, a **lambda**.

```cpp
auto isLong = [](const std::string& s) { return s.size() > 8; };
bool b = isLong("keyboard");  // false
```

It has three parts: `[ ]` for what it brings in from outside, `( )` for parameters, and `{ }` for the body. The compiler works out the return type. `auto` holds it, because each lambda has a type of its own that has no name you can write.

The square brackets are the interesting part.

@predict cpp Two ways to bring in a variable
#include <iostream>

int main() {
  int limit = 10;
  auto byCopy = [limit](int x) { return x > limit; };
  auto byRef = [&limit](int x) { return x > limit; };
  limit = 100;
  std::cout << byCopy(50) << " " << byRef(50) << "\n";
}
== options
1 1
1 0
0 0
== output
1 0
== why
`[limit]` took its own copy, 10, at the moment the lambda was **created**, so 50 is over the limit. `[&limit]` holds a reference and reads the variable when the lambda is **called**, by which time it's 100.
@end

Bringing a variable in is called **capturing** it.

@rule What goes in the brackets
| Written | Meaning |
|---|---|
| `[]` | captures nothing |
| `[x]` | a copy of `x`, taken when the lambda is created |
| `[&x]` | a reference to `x` |
| `[=]` | copies of whichever outer locals the body uses |
| `[&]` | references to whichever outer locals the body uses |
| `[n = a + b]` | a new name inside the lambda, started from any expression |

A lambda can't change its copies unless you write `mutable` after the parameter list. The changes stay inside the lambda. Global and `static` variables aren't captured, since the body can use them directly.
@end

A reference capture keeps nothing alive. It's safe when the lambda is used right away and thrown away, as with the algorithms below. It's a trap when the lambda outlives the variable.

@quiz `auto makeAdder(int n) { return [&n](int x) { return x + n; }; }` What's wrong?
- A lambda can't be returned | It can. The `auto` return type holds it.
+ `n` is destroyed when `makeAdder` returns, so the lambda holds a dangling reference | Capture it by copy with `[n]`, and the lambda carries its own number.
- `n` needs `mutable` | The body only reads it. `mutable` is for changing copies.
- Nothing, as long as you call it straight away | By the time the caller has the lambda, `makeAdder` has already returned.
@end

## The algorithms

Include `<algorithm>`, and `<numeric>` for `accumulate`. The ones under `std::ranges` take the whole container. The older forms take two iterators, `begin` and `end`, and you'll see both.

| You want | Call | You get |
|---|---|---|
| to sort | `std::ranges::sort(v)` | `v`, reordered |
| the first match | `std::ranges::find_if(v, test)` | an iterator, or `v.end()` |
| how many match | `std::ranges::count_if(v, test)` | a number |
| a changed copy | `std::ranges::transform(v, out.begin(), f)` | `f` of each item, written to `out` |
| a total | `std::accumulate(v.begin(), v.end(), 0)` | the sum |

The last argument of `accumulate` is the starting total, and its **type** is the type of the sum. Start with `0` and add `double`s, and every step is cut down to an `int`. Write `0.0`. `transform` doesn't grow `out`, so give it room first, for example `std::vector<int> out(v.size());`.

On **sorted** data you can search by halving. `lower_bound` finds the first position holding a value not less than the one you give.

@predict cpp
#include <algorithm>
#include <iostream>
#include <vector>

int main() {
  std::vector<int> v{1, 3, 3, 7};
  auto lo = std::lower_bound(v.begin(), v.end(), 3);
  auto hi = std::upper_bound(v.begin(), v.end(), 3);
  std::cout << lo - v.begin() << " " << hi - lo << "\n";
}
== output
1 2
== why
`upper_bound` finds the first item **greater** than 3. So the 3s are exactly the items from `lo` up to `hi`: they start at position 1 and there are two. Subtracting vector iterators gives a number of items.
@end

## Saying what order

`sort` uses `<` unless you pass your own function, `comp(a, b)`, which answers one question: **must `a` come before `b`?**

@spot cpp This sort sometimes misbehaves badly. Which line is wrong?
== code
struct Task { std::string title; int priority; };

void order(std::vector<Task>& tasks) {
  std::ranges::sort(tasks, [](const Task& a, const Task& b) {  ~~ a lambda taking two items by const reference is the right shape
    return a.priority >= b.priority; //!!
  });
}
== why
With `>=`, two tasks of equal priority each claim to come before the other. A comparison must say **no** when asked whether an item comes before its equal. This rule is part of what's called a **strict weak ordering**. Breaking it is undefined behaviour, and `sort` can read outside the vector. Use `>`.
@end

@why Why sort insists on a strict order
`sort` is written to be fast, and it takes shortcuts that rely on the comparison making sense. For example, it may scan forward until it meets an item that shouldn't come before a chosen one, trusting that one exists. A comparison that says "before" for equal items breaks that trust, and the scan can run off the end. Checking for this on every call would slow down every correct program, so the library doesn't.
@end

To sort by one member, pass a **projection**: the thing to compare, taken from each item. The `{}` means "the usual comparison".

```cpp
std::ranges::sort(tasks, {}, &Task::priority);                     // smallest first
std::ranges::sort(tasks, std::ranges::greater{}, &Task::priority);  // largest first
```

`&Task::priority` names the member itself, without any particular task.

@code cpp Rank the players
Sort `players` by score, highest first. Players with equal scores go in alphabetical order.
== starter
#include <algorithm>
#include <string>
#include <vector>

struct Player {
  std::string name;
  int score;
};

void ranking(std::vector<Player>& players) {
}
== solution
#include <algorithm>
#include <string>
#include <vector>

struct Player {
  std::string name;
  int score;
};

void ranking(std::vector<Player>& players) {
  std::ranges::sort(players, [](const Player& a, const Player& b) {
    if (a.score != b.score) return a.score > b.score;
    return a.name < b.name;
  });
}
== tests
vector<Player> p{{"Ivy", 70}, {"Ben", 90}, {"Ada", 70}, {"Cy", 90}, {"Dee", 10}};
ranking(p);
vector<string> names;
for (const auto& x : p) names.push_back(x.name);
check("by score, then by name", names, vector<string>{"Ben", "Cy", "Ada", "Ivy", "Dee"});
== wrong
#include <algorithm>
#include <string>
#include <vector>
struct Player { std::string name; int score; };
void ranking(std::vector<Player>& players) {
  std::ranges::sort(players, {}, &Player::name);
  std::ranges::sort(players, std::ranges::greater{}, &Player::score);
  std::ranges::reverse(players.begin(), players.begin() + 2);
}
== hint
One sort, with one comparison that looks at both members.
== hint
If the scores differ, the answer is `a.score > b.score`. Only when they're equal do the names decide.
== why
Sorting twice is tempting, but `sort` is free to shuffle items it considers equal, so the second sort can undo the first. Put both keys into one comparison.
@end

@code cpp The most common words
Return the `k` most frequent words, most frequent first. Break ties alphabetically. If there are fewer than `k` different words, return them all.
== starter
#include <string>
#include <unordered_map>
#include <vector>

std::vector<std::string> topWords(const std::vector<std::string>& words, int k) {
  return {};
}
== solution
#include <algorithm>
#include <string>
#include <unordered_map>
#include <utility>
#include <vector>

std::vector<std::string> topWords(const std::vector<std::string>& words, int k) {
  std::unordered_map<std::string, int> tally;
  for (const auto& w : words) ++tally[w];
  std::vector<std::pair<std::string, int>> v(tally.begin(), tally.end());
  std::ranges::sort(v, [](const auto& a, const auto& b) {
    return a.second != b.second ? a.second > b.second : a.first < b.first;
  });
  std::vector<std::string> out;
  for (int i = 0; i < k && i < static_cast<int>(v.size()); i++) out.push_back(v[i].first);
  return out;
}
== tests
check("two most common", topWords({"b", "a", "b", "c", "a"}, 2), vector<string>{"a", "b"});
check("by count before name", topWords({"z", "z", "a"}, 2), vector<string>{"z", "a"});
check("k too large", topWords({"x"}, 5), vector<string>{"x"});
check("no words", topWords({}, 2), vector<string>{});
== hint
Count with `++tally[w]`. A map can't be sorted by its values, so copy the pairs into a vector: `v(tally.begin(), tally.end())`.
== hint
The comparison looks at `second`, the count, and then at `first`, the word.
== why
The tie rule makes the answer the same every time, whatever order the unordered map handed you the words in.
@end

## Views do the work when asked

A **view** is a range that computes its items as you walk it. It holds no copy of them. You chain views with `|`, from `<ranges>`, and read the chain left to right.

@walk cpp One item at a time
`even` and `square` are lambdas that test for an even number and square a number.
== code
std::vector<int> v{1, 2, 3, 4, 5, 6};
auto result = v
    | std::views::filter(even)
    | std::views::transform(square)
    | std::views::take(2);
for (int x : result) std::cout << x << " ";
== step 1
| row v: 1 | 2 | 3 | 4 | 5 | 6
Six numbers, stored once. Nothing below copies them.
== step 2 3 4 5
| row printed:
Building the chain runs nothing. `result` remembers where `v` is and which functions to use.
== step 6
| row printed:
The loop asks for a first item. `filter` tries 1, rejects it, then accepts 2.
== step 6
| row printed: 4
`transform` squares the 2, and the loop prints it. No other item has been squared yet.
== step 6
| ask: What happens next? :: filter looks at 3 and 4, and transform squares 4 | transform squares all the even numbers | filter starts again from 1
| row printed: 4 | 16
The next item goes through the same stages: 3 is rejected, 4 passes and is squared.
== step 6
| row printed: 4 | 16
`take(2)` has had its two, so 6 is never squared. `filter` does still look ahead for its next match, so don't count on a view's functions running an exact number of times.
@end

@predict cpp
#include <iostream>
#include <ranges>
#include <vector>

int main() {
  std::vector<int> v{1, 2, 3};
  auto tens = v | std::views::transform([](int x) {
    std::cout << "(" << x << ") ";
    return x * 10;
  });
  std::cout << "built ";
  v[0] = 7;
  for (int y : tens) std::cout << y << " ";
}
== options
(1) (2) (3) built 10 20 30
built (7) 70 (2) 20 (3) 30
built (1) (2) (3) 10 20 30
== output
built (7) 70 (2) 20 (3) 30
== why
`"built"` comes first, because creating the view calls nothing. The loop then runs the function once per item, just before printing each result. The view reads `v` itself, so it sees the 7.
@end

Because a view reads from its source, it dangles if the source dies, like a `string_view`. To keep the results, loop over the view and `push_back` them. `std::views::iota(1, 5)` is a view with no source at all: it produces 1, 2, 3, 4.

@why Why views are lazy
Filtering and then transforming with eager functions would build a whole new container after each step, only for the next step to read it once. A lazy chain passes one item through all the steps and then fetches the next, so it needs no extra containers and can stop early. The price is that the work happens later than the line that describes it, and again every time you loop.
@end

@code cpp Squares of the first few evens
Return the squares of the first `n` even numbers found in `v`. Use a chain of views.
== starter
#include <ranges>
#include <vector>

std::vector<int> evenSquares(const std::vector<int>& v, int n) {
  return {};
}
== solution
#include <ranges>
#include <vector>

std::vector<int> evenSquares(const std::vector<int>& v, int n) {
  auto view = v
      | std::views::filter([](int x) { return x % 2 == 0; })
      | std::views::transform([](int x) { return x * x; })
      | std::views::take(n);
  std::vector<int> out;
  for (int x : view) out.push_back(x);
  return out;
}
== tests
check("first two", evenSquares({1, 2, 3, 4, 5, 6}, 2), vector<int>{4, 16});
check("fewer evens than n", evenSquares({5, 8, 9}, 3), vector<int>{64});
check("none wanted", evenSquares({2, 4}, 0), vector<int>{});
check("negative evens", evenSquares({-2, -3}, 1), vector<int>{4});
== wrong
#include <ranges>
#include <vector>
std::vector<int> evenSquares(const std::vector<int>& v, int n) {
  std::vector<int> out;
  for (int x : v | std::views::take(n) | std::views::filter([](int x) { return x % 2 == 0; })) out.push_back(x * x);
  return out;
}
== hint
Three steps: keep the even ones, square them, stop after `n`.
== hint
`v | std::views::filter(...) | std::views::transform(...) | std::views::take(n)`, then push each item into a vector.
== why
The order of the steps changes the meaning. `take(n)` before `filter` would take the first `n` numbers and then drop the odd ones, which is a different question.
@end

@quiz `std::vector<int> v{1, 0, 2, 0}; std::remove(v.begin(), v.end(), 0);` What is `v.size()` now?
- 2 | An algorithm only has iterators. It can move items around, and it can't change the size of the container they point into.
+ 4 | `remove` shifts the items to keep to the front and returns where the leftovers begin. `std::erase(v, 0)` does both jobs.
- 0 | Nothing is cleared. Two items are kept, and the size stays as it was.
@end

@code cpp Merge busy times
Each pair is a meeting as `{start, end}`. Return the busy periods, sorted, with overlapping or touching meetings joined into one.
== starter
#include <algorithm>
#include <utility>
#include <vector>

std::vector<std::pair<int, int>> mergeBusy(std::vector<std::pair<int, int>> meetings) {
  return meetings;
}
== solution
#include <algorithm>
#include <utility>
#include <vector>

std::vector<std::pair<int, int>> mergeBusy(std::vector<std::pair<int, int>> meetings) {
  std::ranges::sort(meetings);
  std::vector<std::pair<int, int>> out;
  for (const auto& m : meetings) {
    if (!out.empty() && m.first <= out.back().second) {
      out.back().second = std::max(out.back().second, m.second);
    } else {
      out.push_back(m);
    }
  }
  return out;
}
== tests
using Times = vector<pair<int, int>>;
check("an overlap", mergeBusy({{1, 3}, {2, 6}, {8, 9}}), Times{{1, 6}, {8, 9}});
check("out of order", mergeBusy({{8, 9}, {1, 2}}), Times{{1, 2}, {8, 9}});
check("touching meetings join", mergeBusy({{1, 4}, {4, 5}}), Times{{1, 5}});
check("one inside another", mergeBusy({{1, 10}, {2, 3}, {4, 5}}), Times{{1, 10}});
check("no meetings", mergeBusy({}), Times{});
== wrong
#include <algorithm>
#include <utility>
#include <vector>
std::vector<std::pair<int, int>> mergeBusy(std::vector<std::pair<int, int>> meetings) {
  std::ranges::sort(meetings);
  std::vector<std::pair<int, int>> out;
  for (const auto& m : meetings) {
    if (!out.empty() && m.first <= out.back().second) out.back().second = m.second;
    else out.push_back(m);
  }
  return out;
}
== hint
Sort first. Pairs compare by `first`, then by `second`, so `std::ranges::sort(meetings)` is enough.
== hint
Build the answer one meeting at a time. Each either extends the last period in `out` or starts a new one.
== hint
It extends the last one if it starts no later than that one ends. The new end is the **larger** of the two ends.
== why
Once the meetings are sorted by start, only the latest period can still overlap the next meeting. One pass after the sort is enough, so the whole thing costs what the sort costs, O(n log n).
@end

@ask
? Should I replace every loop with an algorithm?
Use one when its name says what you mean. A loop that does three unrelated things is often clearer as a loop.
? Are lambdas slow?
The compiler sees the lambda's body at the call to the algorithm and can usually fold it in, so it costs about what the handwritten loop would.
? What about zip, enumerate and ranges::to?
They arrived in C++23, and this site compiles C++20. You'll meet them in newer code.
@end

@card When is a captured copy taken? :: When the lambda is created. A reference capture reads the variable when the lambda is called.
@card What must a sort comparison answer for two equal items? :: False, both ways round. Use <code>&lt;</code> or <code>&gt;</code>, never <code>&lt;=</code>.
@card When does a view do its work? :: While you loop over it, one item at a time.
@card Does <code>std::remove</code> shrink a vector? :: No. It moves the kept items forward. <code>std::erase</code> and <code>std::erase_if</code> also shrink.
