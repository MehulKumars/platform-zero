---
title: Memory and speed
goal: Find why a program holds on to memory or runs slowly.
min: 24
needs: js/closures, js/maps-sets, js/async
---
@predict js The code throws a player away. Or does it?
let player = { name: "Noor" };
const team = [player];
player = null;
console.log(player);
console.log(team[0].name);
== options
null\nNoor
null\nnull
null\nTypeError
== output
null
Noor
== why
`player = null` changes what one **name** holds. It does nothing to the object. The array still holds a reference to it, so the object is still there, with its name.
@end

Every object you create takes up **memory**, the working space the computer gives your program. You never hand that space back yourself. A part of the engine called the **garbage collector** does it, and this lesson is about how it decides what to take.

It can't read your mind about what you're finished with. It asks a question it can answer: could any code still get to this object?

@rule What stays in memory
1. The **roots** are where code starts looking: global variables, and the local variables of every call that's running now.
2. An object a root refers to is **reachable**. So is every object a reachable object refers to, and so on down the chain.
3. A function refers to the outer variables it uses, so a reachable function keeps those reachable too.
4. The browser or Node keeps hold of callbacks it still has to call, such as a pending timer, a running interval, or a listener on something that's still around.
5. An object that's unreachable **may** be freed, whenever the engine chooses. You can't order it.
@end

The collector works in two passes, called **mark and sweep**. It marks everything it can reach from the roots, then sweeps away whatever has no mark. Step through what happens when a program runs `draft = null`, where `draft` and another object, `notes`, point at each other.

@viz Which of these objects survive?
Arrows are references. Watch the two objects on the right.
== draw
edges = [("globals", "app"), ("app", "user"), ("app", "cache"), ("cache", "report"), ("globals", "draft"), ("draft", "notes"), ("notes", "draft")]
at = {"globals": (0, 1), "app": (1, 1), "user": (2, 0), "cache": (2, 1), "report": (3, 1), "draft": (2, 2), "notes": (3, 2)}
def pic(es, **kw): return graph(es, nodes=list(at), at=at, directed=True, **kw)
show(pic(edges), note="Before anything happens. `globals` stands for the global variables. Every object can be reached from there by following arrows.")
edges.remove(("globals", "draft"))
show(pic(edges, hi=["draft", "notes"]), note="`draft = null` removes one arrow. `draft` and `notes` still point at each other.", ask=("Can the collector free them?", ["yes, nothing from the roots leads to them", "no, each one is still referenced"]))
marked, todo = [], ["globals"]
while todo:
    node = todo.pop(0)
    marked.append(node)
    show(pic(edges, hi=node, ok=marked[:-1]), note=f"**Mark** `{node}`, then queue up whatever it points at.")
    todo += [b for a, b in edges if a == node and b not in marked and b not in todo]
dead = [n for n in at if n not in marked]
show(pic(edges, ok=marked, bad=dead), note="Marking is over. `draft` and `notes` have no mark, although each has an arrow pointing at it.")
for n in dead: del at[n]
edges = [(a, b) for a, b in edges if a in at and b in at]
show(pic(edges, ok=marked), note="**Sweep**: the unmarked objects are gone. A loop of references doesn't keep itself alive, because the only question is whether a root leads there.")
@end

@why Why you can't free memory yourself
In languages such as C you allocate memory and free it by hand. Free it too early and other code reads rubbish or crashes. Forget to free it and it piles up.

Automatic collection removes the first kind of mistake entirely. The price is that your only control is through references: to let something go, you have to make it unreachable. You also don't choose when the collector spends time doing its work.
@end

@quiz After these lines, which objects can be freed? `let a = { id: "A" }; let b = { id: "B" }; a.pal = b; b.pal = a; const keep = a; a = null; b = null;`
- Both, since `a` and `b` are now `null` | `keep` still refers to the first object. Setting other names to `null` doesn't touch it.
- Only `B`, since no variable refers to it any more | No variable does, but the object in `keep` has a `pal` property that does. Reachable through an object counts.
+ Neither of them | `keep` leads to `A`, and `A.pal` leads to `B`. Both can be reached.
- Neither ever can, since they refer to each other in a loop | They're alive because of `keep`. Without it, the loop would not save them.
@end

## A leak is something you forgot you were holding

A **memory leak** is memory your program will never use again but can still reach, so the collector must keep it. It tends to happen in four places:

- A **cache** (saved results, so you don't compute them twice) that only ever grows.
- A **listener** added to a list and never removed.
- An **interval** nobody clears. Its callback, and everything that callback uses, stays.
- A **closure** that uses one small fact about a big thing and so keeps the whole thing.

In a browser there's a fifth: an element removed from the page stays in memory while a variable still refers to it.

@quiz `rows` is a huge array of row objects, made inside a function. In which cases can most of it be freed once that function has returned? Choose all.
- It returns `() => rows.length` | The returned function uses `rows`, so the whole array stays for as long as the function does.
+ It does `const total = rows.length;` and returns `() => total` | The function only refers to `total`, a number. Nothing leads to `rows` any more.
+ It returns `rows[0]` | The caller holds one row object. Nothing refers to the array, so the array and the other rows can go.
- It starts `setInterval(() => console.log(rows.length), 1000)` and returns | The interval holds the callback, and the callback holds `rows`, until someone calls `clearInterval`.
@end

@spot js Each time this price panel is opened and closed, the page holds a bit more memory. Which line is at fault?
== code
const listeners = new Set();
function onPrice(fn) {
  listeners.add(fn);  ~~ remembering the listener is this function's job
  return () => listeners.delete(fn);  ~~ this is the way out, and it works if someone calls it
}
function openPanel(history) {
  const points = history.slice();  ~~ a copy is fine, as long as it can die with the panel
  const stop = onPrice((price) => points.push(price));
  return { close: () => console.log("closed") };  //!!
}
== why
`close` never calls `stop()`. The set, which lives as long as the program, still holds the listener, and the listener holds `points`. Every panel you ever opened is still there and still being fed prices. The fix is for `close` to call `stop()`.
@end

A cache needs a way out too. A `Map` remembers the order its keys were added, so `map.keys().next().value` is the key that has been there longest.

@code js A cache with a ceiling
`remember(fn, max)` returns a function that saves the results of `fn(key)`. It keeps at most `max` results. To make room for a new one, it drops the one saved longest ago. `size()` says how many it holds.
== starter
function remember(fn, max) {
  const cache = new Map();
  function get(key) {
    if (!cache.has(key)) {
      cache.set(key, fn(key));
    }
    return cache.get(key);
  }
  get.size = () => cache.size;
  return get;
}
== solution
function remember(fn, max) {
  const cache = new Map();
  function get(key) {
    if (!cache.has(key)) {
      const result = fn(key);
      if (cache.size >= max) {
        cache.delete(cache.keys().next().value);
      }
      cache.set(key, result);
    }
    return cache.get(key);
  }
  get.size = () => cache.size;
  return get;
}
== tests
let calls = [];
const double = remember((n) => { calls.push(n); return n * 2; }, 2);
check("gives the result", double(1), 2);
double(1);
check("the second time, fn isn't called", calls, [1]);
double(2);
double(3);
check("never more than max", double.size(), 2);
calls = [];
double(3);
double(2);
check("the newer two are still saved", calls, []);
double(1);
check("the oldest was dropped", calls, [1]);
let times = 0;
const nothing = remember(() => { times++; return undefined; }, 2);
nothing("a");
nothing("a");
check("an undefined result is saved too", times, 1);
== wrong
function remember(fn, max) {
  const cache = new Map();
  function get(key) {
    if (!cache.has(key)) {
      cache.set(key, fn(key));
      if (cache.size > max) cache.clear();
    }
    return cache.get(key);
  }
  get.size = () => cache.size;
  return get;
}
== wrong
function remember(fn, max) {
  const cache = new Map();
  function get(key) {
    if (cache.get(key) === undefined) {
      if (cache.size >= max) cache.delete(cache.keys().next().value);
      cache.set(key, fn(key));
    }
    return cache.get(key);
  }
  get.size = () => cache.size;
  return get;
}
== hint
Only a **new** key can make the cache grow, so make room inside the `if`, before you `set`.
== hint
When `cache.size >= max`, delete `cache.keys().next().value`.
== why
The memory this cache can use now has a limit, whatever keys arrive. `has` matters: a saved `undefined` looks the same as a missing key to `get`, so asking `get` would compute it again every time.
@end

## Slow usually means too many steps

Speed problems in ordinary programs mostly come from doing far more work than the data calls for. These are the usual sources:

| Operation | Work for a list of n items |
|---|---|
| `list.includes(x)`, `indexOf`, `find` | up to n comparisons, one item after another |
| `set.has(x)`, `map.get(k)` | about the same however big it is |
| `list.shift()`, `unshift` | every other item moves to a new position |
| `[...list, x]` | copies all n items |

Any of the slow ones is fine once. Put it **inside a loop** over the same data and the work is n times n, called **quadratic**.

@walk js Removing repeats, counting the looks
Eight ids, none repeated, which is the worst case for searching.
== code
const ids = [1, 2, 3, 4, 5, 6, 7, 8];
const kept = [];
let looks = 0;
for (const id of ids) {
  if (!kept.some((k) => { looks++; return k === id; })) kept.push(id);
}
console.log(looks);
const unique = new Set(ids);
console.log(unique.size);
== step 4 5
| looks = 0
| kept = [1]
The first id has nothing to be compared with, so it goes straight in.
== step 5
| looks = 1
| kept = [1, 2]
The second is compared with one kept id.
== step 5
| looks = 3
| kept = [1, 2, 3]
The third needs two comparisons. Each new id costs one more than the last.
== step 7
| ask: How many looks after all eight? :: 28 | 8 | 64
| out: 28
0 + 1 + 2 + 3 + 4 + 5 + 6 + 7 is 28. With 10,000 ids the same sum is about 50 million.
== step 8 9
| out: 8
A `Set` handles each id once, without walking through the ones before it. For 10,000 ids that's about 10,000 steps instead of 50 million.
@end

@predict js How many items get copied while building a list of four?
let copied = 0;
const result = ["a", "b", "c", "d"].reduce((list, name) => {
  copied += list.length;
  return [...list, name];
}, []);
console.log(copied);
== output
6
== why
Each round copies everything gathered so far to add one item: 0, then 1, 2 and 3. It's the same growing sum as before, so 1,000 items would mean 499,500 copies. `list.push(name); return list;` copies nothing.
== step 1
| copied = 0
| list = []
Nothing has been copied yet. The first round will spread an empty list.
== step 3 4
| copied = 1
| list = ["a", "b"]
The second round copies `"a"` into a new list.
== step 3 4
| copied = 3
| list = ["a", "b", "c"]
The third copies two items.
== step 6
| copied = 6
| out: 6
The fourth copies three.
@end

@code js Untangle the join
This puts a customer's name on each order. With thousands of each it takes seconds. Make it read each customer's `id` only a few times at most, whatever the number of orders. Keep the same results.
== starter
function withNames(orders, customers) {
  return orders.map((order) => {
    const customer = customers.find((c) => c.id === order.customerId);
    return { total: order.total, name: customer ? customer.name : "unknown" };
  });
}
== solution
function withNames(orders, customers) {
  const byId = new Map();
  for (const c of customers) {
    byId.set(c.id, c.name);
  }
  return orders.map((order) => ({
    total: order.total,
    name: byId.get(order.customerId) ?? "unknown",
  }));
}
== tests
check("names are added", withNames([{ total: 5, customerId: 2 }], [{ id: 1, name: "Asha" }, { id: 2, name: "Ben" }]), [{ total: 5, name: "Ben" }]);
check("a missing customer is unknown", withNames([{ total: 9, customerId: 7 }], []), [{ total: 9, name: "unknown" }]);
let reads = 0;
const many = Array.from({ length: 500 }, (_, i) => ({ get id() { reads++; return i; }, name: "c" + i }));
const orders = Array.from({ length: 500 }, (_, i) => ({ total: i, customerId: 499 - i }));
const joined = withNames(orders, many);
check("still right for 500 of each", [joined[0].name, joined[499].name], ["c499", "c0"]);
check("customer ids are read at most 2000 times", reads <= 2000);
== wrong
function withNames(orders, customers) {
  return orders.map((order) => {
    const byId = new Map(customers.map((c) => [c.id, c.name]));
    return { total: order.total, name: byId.get(order.customerId) ?? "unknown" };
  });
}
== hint
`find` walks the customers again for every order. What could you build **once**, before the orders, that answers "which name has this id?" at once?
== hint
Make a `Map` from id to name outside the `map` over orders, then use `get`.
== why
One pass builds the index and one pass uses it, so 500 of each costs about 1,000 steps instead of about 125,000. Building the `Map` inside the loop uses the right tool in the wrong place: it redoes all the work for every order.
@end

## Measure before you change anything

Guessing where a program is slow goes wrong often enough that professionals don't do it. Time the suspect with `performance.now()`, which gives milliseconds as a decimal number:

```js
const start = performance.now();
buildReport(rows);
console.log(performance.now() - start, "ms");
```

For a whole page, the browser's developer tools have a **profiler** (the Performance panel) that shows which functions took the time, and a Memory panel that lists what's held. To hunt a leak, take a memory snapshot, do the suspect action ten times, take another and see what grew by ten.

Fix the number of steps first. Shaving a little off each step of a quadratic loop leaves it quadratic.

@open A dashboard is fine in the morning and crawls by evening, until someone reloads it. It refreshes its charts every few seconds and lets people open and close detail panels. How would you find the cause?
== model
A reload fixes it, so something piles up while the page is open. I'd take a memory snapshot, open and close a panel ten times, take another, and compare to see which objects grew. The suspects are listeners or intervals that panels start and never stop, a history or cache that keeps every refresh, and removed elements still referred to by a variable. I'd also record a profile in the evening state to see which function takes the time, since a growing list that's searched on each refresh gets slower as well as bigger. Then I'd fix the one the evidence points at and measure again.
== rubric
- Says that something accumulates over time
- Uses a measurement (snapshots or a profile) before changing code
- Names at least two concrete leak sources
- Checks again after the fix
@end

@deep WeakMap, WeakRef and timing
A `WeakMap` ties extra data to an object without keeping that object alive: once nothing else reaches the key, the entry can go, value and all. Use it for notes about objects you don't own.

`WeakRef` holds a reference that doesn't keep its target alive, and `FinalizationRegistry` can call you after something is collected. The language makes almost no promise about when, or whether, that happens. MDN's advice is to avoid both where you can. To release a file or a connection, use `try` and `finally`.

About `shift`: engines have shortcuts that can make it cheaper than the table says, but the language doesn't promise them. For a long queue, keep an index of the front item and move the index.
@end

@ask
? Does setting a variable to `null` free the memory?
It removes one reference. If that was the last way to reach the object, the collector may free it later. If anything else refers to it, nothing happens.
? Do I need to think about this for a small script?
Rarely. A script that runs and exits gives all its memory back. Leaks matter in things that stay running for hours: pages left open and servers.
? Is `delete obj.key` different from `obj.key = undefined`?
`delete` removes the property, the other keeps it with an empty value. Either way the old value loses that reference. Neither forces a collection.
@end

@card When can an object be freed? :: When it can no longer be reached from the roots: global variables and the variables of running calls, following references from there.
@card Do two objects that refer to each other leak? :: No. If no root leads to either, both are unmarked and both are swept.
@card Why is <code>find</code> inside a loop a warning sign? :: Each call walks the list again, so the work grows as n times n. Build a Map once and look up in it.
