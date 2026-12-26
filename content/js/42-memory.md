---
title: Memory and speed
goal: Find why a program holds on to memory or runs slowly.
min: 20
v: 2
needs: js/closures, js/maps-sets, js/async
---
A dashboard on a warehouse wall runs all day. In the morning it's quick. By evening it stutters, and a reload fixes it. Something has been piling up. To find it, you need to know when JavaScript lets go of a value.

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

@pic Two ways in, and you closed one
<svg viewBox="0 0 460 190">
  <rect class="box" x="10" y="20" width="150" height="48" rx="8"/>
  <text class="code" x="85" y="50">player</text>
  <rect class="dash" x="200" y="20" width="90" height="48" rx="8"/>
  <text class="code soft" x="245" y="50">null</text>
  <path d="M160 44h40"/>
  <rect class="box" x="10" y="122" width="150" height="48" rx="8"/>
  <text class="code" x="85" y="152">team[0]</text>
  <rect class="main" x="270" y="122" width="180" height="48" rx="8"/>
  <text class="code" x="360" y="152">name: "Noor"</text>
  <path d="M160 146h98"/>
  <path class="solid" d="M258 138l12 8-12 8z"/>
</svg>
== alt
The variable player now holds null. The first item of team still points at the object with the name Noor.
@end

## What the collector takes

Every object you create takes up **memory**, the working space the computer gives your program. You never hand it back yourself. A part of the engine called the **garbage collector** does that.

It can't know what you're finished with. So it asks a question it can answer: could any code still get to this object?

@word garbage collector :: The part of the JavaScript engine that frees the memory of objects no code can reach any more.

### Start at the roots

The **roots** are where code starts looking: global variables, and the variables of every call that's running now. An object you can get to from a root, in any number of steps, is **reachable**.

@word ~reachable :: An object is reachable when code can get to it from a global or a running call, by following references.

@rule What stays in memory
1. Whatever a root refers to.
2. Whatever a reachable object refers to, and so on down the chain.
3. The outer variables that a reachable function uses.
4. Callbacks the browser or Node still has to call: a pending timer, a running interval, a listener on something that's still around.

An unreachable object **may** be freed, whenever the engine chooses. You can't order it.
@end

### Mark, then sweep

The collector marks everything it can reach from the roots, then sweeps away whatever has no mark. Watch what happens to two objects that point at each other.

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

@quiz After these lines, which objects can be freed? `let a = { id: "A" }; let b = { id: "B" }; a.pal = b; b.pal = a; const keep = a; a = null; b = null;`
- Both, since `a` and `b` are now `null` | `keep` still refers to the first object. Setting other names to `null` doesn't touch it.
- Only `B`, since no variable refers to it any more | No variable does, but the object in `keep` has a `pal` property that does. Reachable through an object counts.
+ Neither of them | `keep` leads to `A`, and `A.pal` leads to `B`. Both can be reached.
- Neither ever can, since they refer to each other in a loop | They're alive because of `keep`. Without it, the loop would not save them.
@end

@why Why you can't free memory yourself
In languages such as C you allocate memory and free it by hand. Free it too early and other code reads rubbish or crashes. Forget to free it and it piles up.

Automatic collection removes the first kind of mistake. The price is that your only control is through references: to let something go, you have to make it unreachable. You also don't choose when the collector does its work.
@end

## Leaks: things you still hold

A **memory leak** is memory your program will never use again but can still reach, so the collector has to keep it. It's almost always a chain that starts somewhere long-lived.

@word ~memory leak, leak, leaks :: Memory a program will never use again but still refers to, so it can't be freed.

@pic One forgotten listener keeps it all
<svg viewBox="0 0 460 254">
  <rect class="box" x="10" y="12" width="200" height="44" rx="8"/>
  <text class="code" x="110" y="40">listeners</text>
  <text class="soft start" x="230" y="40">lives as long as the app</text>
  <path d="M110 56v18"/>
  <path class="solid" d="M102 74l8 10 8-10z"/>
  <rect class="mark" x="10" y="84" width="200" height="44" rx="8"/>
  <text x="110" y="112">one panel's callback</text>
  <text class="soft start" x="230" y="112">never removed</text>
  <path d="M110 128v18"/>
  <path class="solid" d="M102 146l8 10 8-10z"/>
  <rect class="bad" x="10" y="156" width="200" height="44" rx="8"/>
  <text x="110" y="184">5,000 price points</text>
  <text class="soft start" x="230" y="184">the panel is closed</text>
  <text class="soft" x="230" y="236">Cut the top arrow and the rest can go.</text>
</svg>
== alt
A long-lived set of listeners points to a callback, which points to a large array of price points. The panel they belonged to is closed, but the chain keeps them.
@end

### Where they usually start

A **cache** is a store of saved answers, kept so that nothing is worked out twice. It's the first thing to check.

| What | Why it holds on |
|---|---|
| a cache of saved results | it only ever grows |
| a listener | nobody removes it |
| an interval | nobody calls `clearInterval` |
| a closure | it uses one small fact of a big thing |
| a removed part of the page | a variable still refers to it |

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

## Give a cache a ceiling

A cache with no limit grows for as long as the program runs. So give it a ceiling, and when it's full, drop the entry that has been there longest.

A `Map` keeps its keys in the order they were added. That makes `map.keys().next().value` the oldest key.

@pic Full at three, and a fourth key arrives
<svg viewBox="0 0 460 150">
  <rect class="bad" x="10" y="40" width="96" height="50" rx="8"/>
  <text class="code" x="58" y="71">"a"</text>
  <rect class="box" x="116" y="40" width="96" height="50" rx="8"/>
  <text class="code" x="164" y="71">"b"</text>
  <rect class="box" x="222" y="40" width="96" height="50" rx="8"/>
  <text class="code" x="270" y="71">"c"</text>
  <rect class="good" x="354" y="40" width="96" height="50" rx="8"/>
  <text class="code" x="402" y="71">"d"</text>
  <path d="M350 65h-22"/>
  <path class="solid" d="M332 58l-10 7 10 7z"/>
  <text class="soft" x="58" y="124">oldest, goes</text>
  <text class="soft" x="402" y="124">new</text>
</svg>
== alt
Three saved keys a, b and c, and a new key d. The oldest one, a, is dropped to make room.
@end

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

Speed problems in ordinary programs mostly come from doing far more work than the data needs. Some lines look like one step and are many.

| You write | Work for n items |
|---|---|
| `list.includes(x)`, `indexOf`, `find` | up to n comparisons |
| `set.has(x)`, `map.get(k)` | about the same at any size |
| `list.shift()`, `unshift` | every other item moves |
| `[...list, x]` | copies all n items |

Any of the slow ones is fine once. Put it **inside a loop** over the same data and the work is n times n. That's called **quadratic**.

@word quadratic :: Work that grows with the square of the input: ten times the items, a hundred times the steps.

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

## Measure before you change

Guessing where a program is slow goes wrong often enough that professionals don't do it. `performance.now()` gives the time in milliseconds, with decimals. Take it before and after the suspect.

```js
const start = performance.now();
buildReport(rows);
console.log(performance.now() - start, "ms");
```

### For a whole page

The browser's developer tools have a Performance panel that shows which functions took the time, and a Memory panel that lists what's held. To hunt a leak, compare two snapshots.

@flow Hunting a leak
== between You | The Memory panel
== steps
1 > 2 take a snapshot
1 . open and close the panel ten times
1 > 2 take another
2 > 1 these objects grew by ten
1 . find what still refers to them
@end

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
? An interviewer asks how garbage collection works in JavaScript. What do I say?
Say the engine frees what can no longer be reached from the roots, by marking what it can reach and sweeping the rest. Add that loops of references don't matter, and give one leak you'd look for, such as a listener that's never removed.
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
