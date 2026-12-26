---
title: Walk a tree, walk a graph
goal: Visit every node depth first or breadth first, without going round in circles.
min: 20
v: 2
needs: js/maps-sets, js/array-methods, js/scope, js/event-loop
---
A recipe site shows "12 replies" under a comment. Some of those are replies to replies, several levels down, and the number must count all of them.

@pic One comment and everything under it
<svg viewBox="0 0 460 230">
  <rect class="main" x="160" y="10" width="140" height="42" rx="8"/>
  <text x="230" y="37">comment</text>
  <rect class="box" x="50" y="94" width="140" height="42" rx="8"/>
  <text x="120" y="121">reply A</text>
  <rect class="box" x="270" y="94" width="140" height="42" rx="8"/>
  <text x="340" y="121">reply B</text>
  <rect class="box" x="10" y="178" width="100" height="42" rx="8"/>
  <text x="60" y="205">A1</text>
  <rect class="box" x="130" y="178" width="100" height="42" rx="8"/>
  <text x="180" y="205">A2</text>
  <path d="M200 52l-70 42M260 52l70 42M100 136l-30 42M140 136l30 42"/>
</svg>
== alt
A comment with two replies, A and B. A has two replies of its own.
@end

That shape is a **tree**: one item at the top, each item with children, and only one path down to any item. Folders and menus are trees too.

@word ~tree, trees :: Items where each one has children under it, and there's one path from the top to each.
@word ~node, nodes :: One item in a tree or a graph.

@quiz How many replies does the top comment have, counting every level?
- 2 | Those are the direct replies. A1 and A2 sit under A, and count too.
+ 4 | Right. A, B, A1 and A2.
- 5 | That counts the comment itself, and it isn't a reply to anything.

@end

### Pages are trees too

An HTML page is a tree as well, which your browser keeps as the **DOM**. Each **element** can hold more elements, and `element.children` gives you the ones directly inside. Below, a `<nav>` holds a `<ul>`, which holds two `<li>`, each with an `<a>`.

@nest A menu, box inside box
<nav>
  <ul>
    <li><a>Home</a></li>
    <li><a>Recipes</a></li>
  </ul>
</nav>
@end

To do something with **every** node, you have to visit each one and then each of its children. There are two orders.

## Depth first: go down before across

**Depth first** finishes one side completely before starting the next. Recursion does it for you: a function that visits a node and then calls itself on each child.

@word depth first :: Visiting a tree by going as far down one side as you can before coming back up.

@predict js In what order are the names printed?
const comment = { by: "top", replies: [
  { by: "A", replies: [{ by: "A1", replies: [] }] },
  { by: "B", replies: [] },
] };
function visit(node) {
  console.log(node.by);
  for (const child of node.replies) visit(child);
}
visit(comment);
== options
top\nA\nA1\nB
top\nA\nB\nA1
A1\nA\nB\ntop
== output
top
A
A1
B
== why
`visit(A)` runs `visit(A1)` before it returns, so `A1` comes before `B`. Each call waits for the calls it made.
@end

The calls that are waiting sit on a stack, one inside another. You can also keep that stack yourself, in an array, which helps when a tree is so deep that the call stack overflows.

@viz The same walk, with your own stack
Take the top node, then push its children.
== code
const todo = [root];
while (todo.length) {
  const node = todo.pop();
  visit(node);
  todo.push(...[...node.replies].reverse());
}
== draw
kids = {"top": ["A", "B"], "A": ["A1", "A2"], "B": [], "A1": [], "A2": []}
edges = [(a, b) for a in kids for b in kids[a]]
at = {"top": (1.5, 0), "A": (.75, 1), "B": (2.25, 1), "A1": (.25, 2), "A2": (1.25, 2)}
todo = ["top"]; done = []
show(1, graph(edges, at=at), stack(todo, "todo"), note="Only the top comment is waiting.")
while todo:
    n = todo.pop()
    done.append(n)
    todo.extend(reversed(kids[n]))
    ask = ("`A` is on top and `B` is below it. A's children get pushed. Which is visited next?", ["A1", "B"]) if n == "A" else None
    show(3, graph(edges, at=at, hi=n, ok=done[:-1]), stack(todo, "todo"), note=f"Take `{n}` from the top and visit it" + (f". Push its children, last one first, so `{kids[n][0]}` is on top." if kids[n] else ". It has no children."), **({"ask": ask} if ask else {}))
@end

@code js Count every reply
A comment is `{ text, replies: [...] }`, and each reply has the same shape. Write `countReplies(comment)`: how many replies there are at every level under it.
== starter
function countReplies(comment) {

}
== solution
function countReplies(comment) {
  let total = 0;
  for (const reply of comment.replies) total += 1 + countReplies(reply);
  return total;
}
== tests
const leaf = (text) => ({ text, replies: [] });
check("no replies", countReplies(leaf("a")), 0);
check("direct replies", countReplies({ text: "a", replies: [leaf("b"), leaf("c")] }), 2);
check("replies to replies count", countReplies({ text: "a", replies: [{ text: "b", replies: [leaf("c"), leaf("d")] }, leaf("e")] }), 4);
let deep = leaf("x");
for (let i = 0; i < 6; i++) deep = { text: "y", replies: [deep] };
check("six levels down", countReplies(deep), 6);
== wrong
function countReplies(comment) {
  return comment.replies.length;
}
== wrong
function countReplies(comment) {
  let total = 1;
  for (const reply of comment.replies) total += countReplies(reply);
  return total;
}
== hint
If you knew how many replies each direct reply has, what would you add up?
== hint
For each reply, add 1 for itself plus `countReplies(reply)`.
== why
The function trusts itself to count the smaller tree. The stopping point needs no `if`: a comment with no replies never enters the loop.
@end

## Breadth first: level by level

**Breadth first** visits everything one step from the start, then everything two steps away. It needs a **queue**, so that nodes found earlier are handled earlier. It's what gives you the **shortest** number of steps.

@word breadth first :: Visiting nodes in order of how many steps they are from the start.
@word ~queue, queues :: A list where you add at the back and remove at the front, so the first thing in is the first out.

A **graph** is like a tree without the promises: any node can link to any other, and the links can go in circles. Pages that link to each other are a graph. So you keep a set of nodes you've already **seen**.

@word ~graph, graphs :: Nodes joined by links, where any node can link to any other and links can form circles.

@viz Fewest clicks from home
The numbers under the pages are clicks from home.
== code
const distance = new Map([["home", 0]]);
const queue = ["home"];
for (let head = 0; head < queue.length; head++) {
  const page = queue[head];
  for (const next of links[page]) {
    if (!distance.has(next)) {
      distance.set(next, distance.get(page) + 1);
      queue.push(next);
    }
  }
}
== draw
links = {"home": ["menu", "about"], "menu": ["cakes", "home"], "about": ["cakes", "jobs"], "cakes": ["order"], "jobs": [], "order": ["home"]}
at = {"home": (0, 1), "menu": (1, 0), "about": (1, 2), "cakes": (2, 1), "jobs": (2, 2), "order": (3, 1)}
edges = [(a, b) for a in links for b in links[a]]
dist = {"home": 0}; q = ["home"]; head = 0
def pic(**kw): return graph(edges, at=at, directed=True, sub=dist, **kw)
show(1, pic(hi="home"), queue(q), note="Home is zero clicks away. It's the only page in the queue.")
while head < len(q):
    page = q[head]
    new = [n for n in links[page] if n not in dist]
    for n in new: dist[n] = dist[page] + 1; q.append(n)
    old = [n for n in links[page] if n not in new]
    note = f"From `{page}`: " + (", ".join(f"`{n}` is new at {dist[n]}" for n in new) if new else "nothing new") + "."
    if old: note += " " + ", ".join(f"`{n}`" for n in old) + " already has a number, so leave it."
    ask = ("`about` links to `cakes`, which `menu` already found. What happens?", ["nothing, it keeps the number 2", "it becomes 3"]) if page == "about" else None
    show(6, pic(hi=page, ok=q[:head]), queue(q[head + 1:]), note=note, **({"ask": ask} if ask else {}))
    head += 1
@end

@predict js Three pages. How many links does the walk look at?
const links = { home: ["menu", "about"], menu: ["about"], about: [] };
const queue = ["home"];
const seen = new Set(queue);
let looked = 0;
for (let head = 0; head < queue.length; head++) {
  for (const next of links[queue[head]]) {
    looked += 1;
    if (!seen.has(next)) { seen.add(next); queue.push(next); }
  }
}
console.log(looked);
== options
3
9
2
== output
3
== why
Each page leaves the queue once, and then each of its links is checked once. So a walk costs the number of nodes plus the number of links.
@end

@code js Fewest clicks
`links` maps each page name to the pages it links to. Write `fewestClicks(links, from, to)`: the smallest number of clicks from `from` to `to`, or -1 if you can't get there. Pages link back to each other.
== starter
function fewestClicks(links, from, to) {

}
== solution
function fewestClicks(links, from, to) {
  const distance = new Map([[from, 0]]);
  const queue = [from];
  for (let head = 0; head < queue.length; head++) {
    const page = queue[head];
    if (page === to) return distance.get(page);
    for (const next of links[page] ?? []) {
      if (!distance.has(next)) {
        distance.set(next, distance.get(page) + 1);
        queue.push(next);
      }
    }
  }
  return -1;
}
== tests
const site = { home: ["menu", "about"], menu: ["cakes", "home"], about: ["order"], cakes: ["pie"], pie: ["order"], order: ["home"] };
check("already there", fewestClicks(site, "home", "home"), 0);
check("one click", fewestClicks(site, "home", "about"), 1);
check("the short way, not the first way found", fewestClicks(site, "home", "order"), 2);
check("around a loop", fewestClicks(site, "cakes", "menu"), 4);
check("no way there", fewestClicks({ a: [], b: [] }, "a", "b"), -1);
== wrong
function fewestClicks(links, from, to) {
  const seen = new Set();
  function look(page, n) {
    if (page === to) return n;
    seen.add(page);
    for (const next of links[page] ?? []) {
      if (!seen.has(next)) {
        const found = look(next, n + 1);
        if (found >= 0) return found;
      }
    }
    return -1;
  }
  return look(from, 0);
}
== wrong
function fewestClicks(links, from, to) {
  const queue = [from];
  const seen = new Set(queue);
  let clicks = 0;
  for (let head = 0; head < queue.length; head++) {
    if (queue[head] === to) return clicks;
    for (const next of links[queue[head]] ?? []) {
      if (!seen.has(next)) { seen.add(next); queue.push(next); }
    }
    clicks += 1;
  }
  return -1;
}
== hint
Which order reaches all the near pages before any far one?
== hint
A queue and a `Map` from page to distance. Mark a page when you **add** it to the queue.
== why
The first wrong answer goes depth first and returns the first route it happens to find, which can be the long one. The second counts one click for every page it takes from the queue, not one per level.
@end

## Squares are a graph too

A **grid** is rows and columns of squares: a seat plan, a map of tiles, a spreadsheet. It's a graph in disguise. Each square is a node, and its neighbours up, down, left and right are the links.

@viz Filling the free seats around one seat
A dot is free and `X` is taken. How big is the free block at the top left?
== draw
rows = [list("..X."), list(".XX."), list("..X.")]
todo = [(0, 0)]; seen = {(0, 0)}; head = 0
def view(cur): return (grid(rows, hi=cur, ok=list(seen), bad=[(r, c) for r in range(3) for c in range(4) if rows[r][c] == "X"], row_names=[0, 1, 2], col_names=[0, 1, 2, 3]), queue([f"{r},{c}" for r, c in todo[head + 1:]], name="next"))
show(*view((0, 0)), note="Start in the corner and mark it as seen.")
while head < len(todo):
    r, c = todo[head]
    for nr, nc in ((r + 1, c), (r, c + 1), (r - 1, c), (r, c - 1)):
        if 0 <= nr < 3 and 0 <= nc < 4 and rows[nr][nc] == "." and (nr, nc) not in seen:
            seen.add((nr, nc)); todo.append((nr, nc))
    show(*view((r, c)), note=f"Seat {r},{c}: add each neighbour that exists, is free and isn't marked yet.")
    head += 1
show(*view(None), note=f"The queue is empty, so the block has {len(seen)} seats. The seats on the right are free but can't be reached through free seats.")
@end

Three checks before stepping to a neighbour: is it inside the grid, is it allowed, and have you seen it?

## When order matters

Some tasks can't start until others are done: you can't test before you install. Draw an arrow from each step to the steps that wait for it, then keep taking any step that waits for nothing.

@viz Which job can go now?
The number under each job is how many it's still waiting for.
== draw
edges = [("install", "build"), ("install", "test"), ("build", "deploy"), ("test", "deploy")]
at = {"install": (0, 1), "build": (1, 0), "test": (1, 2), "deploy": (2, 1)}
wait = {n: sum(1 for a, b in edges if b == n) for n in at}
ready = [n for n in at if wait[n] == 0]; done = []
def view(cur=None): return (graph(edges, at=at, directed=True, sub=wait, hi=cur, ok=done), queue(ready, name="ready"), array(done or ["-"], name="done", index=False))
show(*view(), note="Only `install` waits for nothing.")
while ready:
    n = ready.pop(0); done.append(n)
    for a, b in edges:
        if a == n:
            wait[b] -= 1
            if wait[b] == 0: ready.append(b)
    ask = ("`build` is done. Can `deploy` start?", ["no, it still waits for test", "yes, build was enough"]) if n == "build" else None
    show(*view(n), note=f"Do `{n}`. Everything that waited for it now waits for one thing less.", **({"ask": ask} if ask else {}))
@end

If jobs wait for each other in a circle, the ready list runs dry with work left over. That's how you detect the circle, and it's worth saying before the interviewer asks.

@sort Which way of walking would you use?
== buckets
Depth first
Breadth first
== items
2 The fewest moves to reach the exit of a maze | "Fewest" means level by level.
1 Add up the size of every file in a folder | Every file, and each folder asks its own.
2 Who's within two introductions of you | Levels are what's being asked.
1 Print a menu with each submenu under its parent | The order of the output is depth first.
== why
Either one visits everything. Pick breadth first when distance matters, and depth first when the answer comes back up from the children. More walks like these are under Practice.
@end

@ask
? Does it matter whether I use recursion or a stack?
Recursion is shorter. A very deep tree, such as a chain of thousands, can overflow the call stack, so mention the stack version.
? Where do I mark a node as seen?
When you add it to the queue, not when you take it out. Otherwise the same node gets queued several times.
? How much does a walk cost?
Each node once and each link about once: `O(n + e)`, where `n` is nodes and `e` is links.
@end

@card Depth first or breadth first for the shortest number of steps? :: Breadth first, because it finishes each distance before the next.
@card Why does a walk on a graph need a seen set? :: Links can form circles, so without it you visit the same nodes for ever.
@card How do you treat a grid as a graph? :: Each square is a node and its neighbours are the links. Check the edges, the rule and seen.
