---
title: Containers and iterators
goal: Pick a container by what it costs, and keep iterators valid.
min: 30
---
You've used `std::vector` since early on. The standard library has many more **containers**, types that hold a collection of items. Choosing well starts with knowing what each one does when you ask it something.

@predict cpp Does looking change anything?
#include <iostream>
#include <map>
#include <string>

int main() {
  std::map<std::string, int> stock{{"tea", 3}};
  if (stock["coffee"] > 0) std::cout << "have coffee\n";
  std::cout << stock.size() << " " << stock.contains("coffee") << " " << stock.contains("juice") << "\n";
}
== options
1 0 0
2 1 0
2 0 0
== output
2 1 0
== why
`std::map` holds key and value pairs. `stock["coffee"]` has to hand back a value you could assign to, so when the key is missing it **inserts** it, with the value 0. The line that only meant to read added an item. `contains` looks without changing anything.
== step 6
| row stock: tea: 3
The map starts with one entry.
== step 7
| row stock: coffee: 0 | tea: 3
`[]` didn't find `"coffee"`, so it created it. The value 0 isn't above 0, and nothing prints.
== step 8
| out: 2 1 0
There are two entries now. `contains("juice")` asked without creating.
@end

To read from a map, use one of these:

- `m.contains(key)` answers yes or no.
- `m.find(key)` returns the position of the entry, or `m.end()` if there is none. You'll see positions below.
- `m.at(key)` returns the value and never inserts. A missing key is an error, which on this site, with exceptions off, stops the program.

## What each container is good at

Costs are written in **big O** form, which says how the work grows with the number of items, `n`. O(1) means it doesn't grow. O(log n) grows very slowly: a million items take about 20 steps. O(n) means looking at them one after another.

@rule Picking a container
| You need | Use | Cost |
|---|---|---|
| a sequence, added to at the end | `vector` | index O(1), push at end O(1) on average |
| a fixed number of items | `array` | index O(1), no allocation of its own |
| adding and removing at both ends | `deque` | O(1) at each end, index O(1) |
| inserting and removing in the middle, at a position you already hold | `list` | O(1), but no indexing |
| keys, or key and value, kept in sorted order | `set`, `map` | find and insert O(log n) |
| keys, or key and value, order doesn't matter | `unordered_set`, `unordered_map` | find and insert O(1) on average |
| last in, first out | `stack` | O(1) |
| first in, first out | `queue` | O(1) |
| always the largest next | `priority_queue` | push and pop O(log n), peek O(1) |

When nothing else is clearly needed, use `vector`.
@end

`vector` stores its items side by side in one block. Processors read neighbouring memory much faster than scattered memory, so a vector often beats a container with a better big O when the collection is small. A `list` puts each item in its own **node**, a small separate heap block with pointers to the neighbours.

Text has two types of its own: `std::string` owns its characters, and `std::string_view` only looks at someone else's.

@sort Which container fits?
== buckets
vector
unordered_map
map
priority_queue
== items
1 The readings from a sensor, in the order they arrived | A sequence that grows at the end.
2 Looking up a user by their ID, millions of times | Fast lookup by key, and nobody needs them in order.
3 A leaderboard you print from A to Z by name, adding players at any time | The keys stay sorted as they're added.
4 A hospital queue where the most urgent patient is always seen next | It hands you the largest item first, whatever order they came in.
3 Appointments by time, where you ask for the first one after 14:00 | Only a sorted container can answer "the first key after this one" quickly.
1 The twelve items in a menu | Small, ordered, read by position.
== why
The questions you ask decide: by position, by key, by key in order, or "which is biggest now".
@end

## Positions are iterators

A `list` can't be indexed and a `set` has no "item number 3". What every container offers is the **iterator**, an object that marks a position. It works like a pointer: `*it` is the item there, `++it` moves to the next, and `it->first` takes a member of the item.

`c.begin()` marks the first item. `c.end()` marks the place **after** the last one, which holds no item. The range from `begin` up to but not including `end` is written `[begin, end)`, the same idea as the two pointers you used to reverse an array. An empty container has `begin() == end()`.

```cpp
for (auto it = stock.begin(); it != stock.end(); ++it) {
  std::cout << it->first << ": " << it->second << "\n";  // key, then value
}
```

A range-for loop does exactly this for you. In a map, each item is a **pair**: `first` is the key and `second` the value.

## When positions stop being valid

A vector has a **size**, the number of items, and a **capacity**, the number its block has room for. When you push beyond the capacity, it gets a bigger block, moves the items over and frees the old one.

@walk cpp A vector outgrows its block
The capacities shown are what this site's compiler library does. Another library may grow by different amounts.
== code
std::vector<int> v;
v.push_back(10);
int* first = &v[0];
v.push_back(20);
v.push_back(30);
== step 1
| v = size 0, capacity 0
| row Heap:
No items, and no block yet.
== step 2
| v = size 1, capacity 1
| row Heap: block A: 10
The first push gets a block with room for one.
== step 3
| first = block A
A pointer into the block. Iterators into a vector behave the same way.
== step 4
| v = size 2, capacity 2
| row Heap: block B: 10, 20
| ask: Where does first point now? :: Into block A, which has been freed | To the 10 in block B | To nullptr
There was no room, so the items moved to block B and block A was freed. `first` wasn't told. It dangles.
== step 5
| v = size 3, capacity 4
| row Heap: block C: 10, 20, 30, _
It moved again, and this time took more room than it needed. The next push will fit.
@end

Making a container change shape can leave old iterators, pointers and references leading nowhere. We say they've been **invalidated**. `v.reserve(n)` gets room for `n` items at once, so pushes up to that size don't move anything.

@rule What a change invalidates
| Container | Adding | Removing |
|---|---|---|
| `vector` | if it outgrows its capacity, everything. Otherwise from the insertion point on | the removed item and everything after it |
| `deque` | all iterators. References survive only if you add at an end | at the ends, the removed item. In the middle, everything |
| `list`, `map`, `set` | nothing | only the removed item |
| `unordered_map`, `unordered_set` | if it rehashes, all iterators. References and pointers survive | only the removed item |

To **rehash** is to move the entries into a bigger table of slots, which an unordered container does as it fills up. `end()` of a vector changes with every push and erase.
@end

@spot cpp One line uses something that's no longer valid. Which one?
== code
std::map<std::string, int> ages{{"Ana", 30}};
int& ana = ages["Ana"];
ages["Ben"] = 41;
ana++;  ~~ adding to a map moves nothing, so the reference still leads to Ana's value

std::vector<std::string> jobs{"backup"};
std::string& current = jobs[0];
jobs.push_back("verify");
current += " (running)"; //!!

std::list<int> waiting{7};
int& head = waiting.front();
waiting.push_back(8);
head++;  ~~ each list item has its own node, which stays put
== why
The second `push_back` on `jobs` may need a bigger block. If it does, `current` still refers to the old one. Use `jobs[0]` again after the push.
@end

## Removing while you walk

`c.erase(it)` removes the item at `it`, after which `it` is invalid. It returns an iterator to the item that followed, and that's the one to carry on with. The next picture shows what goes wrong when a loop erases and then steps forward anyway.

@viz Remove the zeros
The loop erases a zero and then steps forward as usual. Watch the second zero.
== draw
v = [4, 0, 0, 7]
i = 0
while i < len(v):
    if v[i] == 0:
        show(array(v, name="v", it=i, bad=i), note="`*it` is 0, so the loop erases it. The items after it slide one place to the left.")
        v.pop(i)
        show(array(v, name="v", it=i), note="The next item is now **at** the position `it` had. The loop is about to run `++it`.", ask=("What will the loop miss?", ["the item now under it", "nothing", "the last item"]))
    else:
        show(array(v, name="v", it=i), note=f"`*it` is {v[i]}. Keep it and step on.")
    i += 1
show(array(v, name="v", bad=[k for k, x in enumerate(v) if x == 0]), note="The second zero was stepped over and is still there. Officially the loop was already broken at the first `++it`, since `erase` had invalidated `it`. A real vector usually fails this way, with no error.")
@end

The correct loop moves forward in only one of two ways each round:

```cpp
for (auto it = v.begin(); it != v.end(); ) {   // no ++ here
  if (*it == 0) it = v.erase(it);              // erase gives the next position
  else ++it;
}
```

C++20 also has `std::erase(v, 0)` for one value and `std::erase_if(c, test)` for a condition. The test is a function, and the next lesson shows how to write one in place.

@code cpp Count the votes
Return the name with the most votes. If there's a tie, return the one that comes first alphabetically. With no votes, return `""`.
== starter
#include <map>
#include <string>
#include <vector>

std::string winner(const std::vector<std::string>& votes) {
  return "";
}
== solution
#include <map>
#include <string>
#include <vector>

std::string winner(const std::vector<std::string>& votes) {
  std::map<std::string, int> tally;
  for (const auto& name : votes) ++tally[name];
  std::string best;
  int most = 0;
  for (const auto& entry : tally) {
    if (entry.second > most) {
      most = entry.second;
      best = entry.first;
    }
  }
  return best;
}
== tests
check("clear winner", winner({"Mo", "Li", "Mo"}), string("Mo"));
check("a tie goes to the earlier name", winner({"Zed", "Amy", "Zed", "Amy"}), string("Amy"));
check("one vote", winner({"Kai"}), string("Kai"));
check("no votes", winner({}), string(""));
== wrong
#include <map>
#include <string>
#include <vector>
std::string winner(const std::vector<std::string>& votes) {
  std::map<std::string, int> tally;
  std::string best;
  int most = 0;
  for (const auto& name : votes) {
    int n = ++tally[name];
    if (n > most) { most = n; best = name; }
  }
  return best;
}
== hint
This is the one time the inserting behaviour of `[]` is what you want: `++tally[name]` starts a new name at 0 and adds one.
== hint
Loop over the `map`. It visits names alphabetically, so replace the best only when a count is **strictly** higher.
== why
The choice of `map` over `unordered_map` does the tie-break for you. An unordered map visits its entries in an order you can't rely on.
@end

@code cpp Sign out the idle
`idle` maps a user name to the minutes they've been inactive. Remove everyone whose time is **more than** `limit`, and return their names in alphabetical order.
== starter
#include <map>
#include <string>
#include <vector>

std::vector<std::string> expire(std::map<std::string, int>& idle, int limit) {
  return {};
}
== solution
#include <map>
#include <string>
#include <vector>

std::vector<std::string> expire(std::map<std::string, int>& idle, int limit) {
  std::vector<std::string> gone;
  for (auto it = idle.begin(); it != idle.end(); ) {
    if (it->second > limit) {
      gone.push_back(it->first);
      it = idle.erase(it);
    } else {
      ++it;
    }
  }
  return gone;
}
== tests
map<string, int> a{{"ann", 40}, {"bob", 50}, {"cat", 30}, {"dee", 5}};
check("names of those removed", expire(a, 30), vector<string>{"ann", "bob"});
check("the others stay", a, map<string, int>{{"cat", 30}, {"dee", 5}});
check("nobody over the limit", expire(a, 100), vector<string>{});
map<string, int> none;
check("empty map", expire(none, 1), vector<string>{});
== wrong
#include <map>
#include <string>
#include <vector>
std::vector<std::string> expire(std::map<std::string, int>& idle, int limit) {
  std::vector<std::string> gone;
  for (auto it = idle.begin(); it != idle.end(); ++it) {
    if (it->second > limit) {
      gone.push_back(it->first);
      it = idle.erase(it);
    }
  }
  return gone;
}
== hint
Leave the third part of the `for` empty, and decide inside the loop how `it` moves on.
== hint
Save `it->first` before you erase. Then `it = idle.erase(it);`, else `++it;`.
== why
A map only invalidates the erased entry, so taking the iterator `erase` returns is all it needs. The same loop shape works for vectors, lists and sets.
@end

## Largest first

`priority_queue` gives you `push`, `top` and `pop`, and `top` is the **largest** item. For the smallest first, give it the comparison `std::greater`.

@predict cpp
#include <functional>
#include <iostream>
#include <queue>
#include <vector>

int main() {
  std::priority_queue<int> big;
  std::priority_queue<int, std::vector<int>, std::greater<int>> small;
  for (int x : {5, 1, 9, 3}) {
    big.push(x);
    small.push(x);
  }
  std::cout << big.top() << " " << small.top() << " ";
  big.pop();
  std::cout << big.top() << "\n";
}
== output
9 1 5
== why
`big` shows the largest, 9, and `small` the smallest, 1. `pop` removes the top and returns nothing, after which the largest left is 5. The second and third types in `small` say "store the items in a vector, and order them with greater".
@end

A **cache** keeps recent results, and has to throw something out when it's full. The usual choice is the **least recently used** item. It takes two containers working together: neither one alone does both jobs quickly.

@code cpp A cache that forgets the oldest
Write `Cache` with room for `capacity` entries (at least 1).

- `get(key)` returns the value, or -1 if the key isn't there.
- `put(key, value)` adds or updates an entry. If that would exceed the capacity, remove the entry that was used longest ago.
- Both `get` and `put` count as using the key. Aim for O(1) each.
== starter
#include <list>
#include <unordered_map>
#include <utility>

class Cache {
public:
  explicit Cache(int capacity) {}
  int get(int key) { return -1; }
  void put(int key, int value) {}
};
== solution
#include <list>
#include <unordered_map>
#include <utility>

class Cache {
public:
  explicit Cache(int capacity) : capacity_(capacity) {}
  int get(int key) {
    auto found = where_.find(key);
    if (found == where_.end()) return -1;
    order_.splice(order_.begin(), order_, found->second);
    return found->second->second;
  }
  void put(int key, int value) {
    auto found = where_.find(key);
    if (found != where_.end()) {
      found->second->second = value;
      order_.splice(order_.begin(), order_, found->second);
      return;
    }
    if (static_cast<int>(order_.size()) == capacity_) {
      where_.erase(order_.back().first);
      order_.pop_back();
    }
    order_.push_front({key, value});
    where_[key] = order_.begin();
  }

private:
  int capacity_;
  std::list<std::pair<int, int>> order_;
  std::unordered_map<int, std::list<std::pair<int, int>>::iterator> where_;
};
== tests
Cache c(2);
check("missing key", c.get(1), -1);
c.put(1, 10);
c.put(2, 20);
check("reads back", c.get(1), 10);
c.put(3, 30);
check("2 was used longest ago", c.get(2), -1);
check("1 survived because it was read", c.get(1), 10);
check("3 is there", c.get(3), 30);
c.put(1, 11);
c.put(4, 40);
check("an update counts as use", c.get(1), 11);
check("so 3 was dropped", c.get(3), -1);
Cache one(1);
one.put(5, 1);
one.put(5, 2);
check("updating doesn't evict", one.get(5), 2);
== wrong
#include <list>
#include <unordered_map>
#include <utility>
class Cache {
public:
  explicit Cache(int capacity) : capacity_(capacity) {}
  int get(int key) {
    auto found = where_.find(key);
    return found == where_.end() ? -1 : found->second->second;
  }
  void put(int key, int value) {
    auto found = where_.find(key);
    if (found != where_.end()) { found->second->second = value; order_.splice(order_.begin(), order_, found->second); return; }
    if (static_cast<int>(order_.size()) == capacity_) { where_.erase(order_.back().first); order_.pop_back(); }
    order_.push_front({key, value});
    where_[key] = order_.begin();
  }
private:
  int capacity_;
  std::list<std::pair<int, int>> order_;
  std::unordered_map<int, std::list<std::pair<int, int>>::iterator> where_;
};
== hint
Keep the entries in a `list`, newest at the front, so the one to remove is at the back. Each list item is a pair of key and value.
== hint
To find an entry without walking the list, keep an `unordered_map` from the key to its **iterator** in the list. List iterators stay valid while the item exists.
== hint
`order.splice(order.begin(), order, it)` moves the node at `it` to the front. Nothing is copied and `it` stays valid. When you remove from the back, erase its key from the map first.
== why
The map finds, the list keeps the order, and `splice` relinks a node without moving it in memory. This design depends on the invalidation rules: with a vector instead of a list, every stored position would break on the first change.
@end

@ask
? Isn't a list the right choice when I insert a lot?
Only if you already hold the position, and even then measure it. Finding the position means following pointers from node to node, which is slow. A vector that shifts items is often faster.
? Why does map invalidate so little?
Every entry is in its own node. Adding and removing relinks pointers between nodes and leaves the others where they are.
? Should I always reserve?
When you know roughly how many items are coming, it saves several moves. When you don't, let the vector grow on its own.
@end

@card What does <code>m[key]</code> do when the key is missing? :: It inserts the key with a default value. Use <code>contains</code> or <code>find</code> to look.
@card What happens to pointers into a vector when it outgrows its capacity? :: They all dangle, because the items move to a new block.
@card How do you erase inside an iterator loop? :: <code>it = c.erase(it)</code> when removing, and <code>++it</code> only otherwise.
@card Which item does <code>std::priority_queue</code> give first? :: The largest. With <code>std::greater</code>, the smallest.
