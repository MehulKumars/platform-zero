---
title: Containers and algorithms
goal: Reach for the right container, and let the library do the loop.
min: 11
---
| Need | Use | Cost |
|---|---|---|
| a list of things | `vector` | index O(1), push back O(1) |
| look up by key | `unordered_map` | O(1) on average |
| keys kept in order | `map` | O(log n) |
| always the largest next | `priority_queue` | push and pop O(log n) |
| both ends | `deque` | O(1) at each end |

When in doubt, `vector`. Its items sit side by side in memory, and the next station shows how much that matters.

@code cpp Top words
Return the `k` most frequent words, most frequent first. Break ties alphabetically.
== starter
#include <string>
#include <unordered_map>
#include <vector>

std::vector<std::string> top(const std::vector<std::string>& words, int k) {
  return {};
}
== solution
#include <algorithm>
#include <string>
#include <unordered_map>
#include <vector>

std::vector<std::string> top(const std::vector<std::string>& words, int k) {
  std::unordered_map<std::string, int> count;
  for (const auto& w : words) ++count[w];
  std::vector<std::pair<std::string, int>> v(count.begin(), count.end());
  std::sort(v.begin(), v.end(), [](const auto& a, const auto& b) {
    return a.second != b.second ? a.second > b.second : a.first < b.first;
  });
  std::vector<std::string> out;
  for (int i = 0; i < k && i < (int)v.size(); i++) out.push_back(v[i].first);
  return out;
}
== tests
check("two most common", top({"b", "a", "b", "c", "a"}, 2), vector<string>{"a", "b"});
check("k too large", top({"x"}, 5), vector<string>{"x"});
check("empty", top({}, 2), vector<string>{});
== hint
Count with `++count[w]`: a missing key starts at 0. Then copy the pairs into a vector, because maps can't be sorted by value.
== hint
The lambda answers "should `a` come before `b`?" Compare counts first, then the words.
== why
A comparison must be strict. With `>=`, two equal items would each claim to come first, which is undefined behaviour and can crash `sort`.
@end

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
On sorted data, `lower_bound` finds the first position not less than 3, and `upper_bound` the first one greater than 3. The distance between them is how many 3s there are, found by binary search.
@end

@quiz What's wrong here? `for (auto it = v.begin(); it != v.end(); ++it) if (*it == 0) v.erase(it);`
- `erase` needs a value | It takes an iterator, so that part's fine.
+ After `erase`, `it` no longer points at anything valid | Right. That's iterator invalidation. Use `std::erase(v, 0)` (C++20), or `it = v.erase(it)`.
- Nothing | It crashes, or skips items, depending on luck.

@end

@code cpp Remove in one line
Remove every negative number from `v` in place.
== starter
#include <vector>

void dropNegative(std::vector<int>& v) {
}
== solution
#include <vector>

void dropNegative(std::vector<int>& v) {
  std::erase_if(v, [](int x) { return x < 0; });
}
== tests
vector<int> v{-1, 2, -3, -4, 5, 0};
dropNegative(v);
check("only the rest", v, vector<int>{2, 5, 0});
== hint
C++20 has `std::erase_if(container, test)`.
== why
Before C++20 this was the "erase-remove idiom": `v.erase(remove_if(...), v.end())`. You'll still see it everywhere.
@end

@ask
? Does `vector` move its items when it grows?
Yes. It doubles its memory and moves everything, so pointers and iterators into it become invalid. If you know the size, call `reserve(n)` first.
? What does `operator[]` do on a missing map key?
It **creates** it with a default value. Use `find` or `contains` if you only want to look.
@end

@card What happens to pointers into a vector when it grows? :: They become invalid, because the items move to new memory.
@card What does <code>m["x"]</code> do if "x" is missing? :: It inserts it with a default value. Use <code>contains</code> to check.
