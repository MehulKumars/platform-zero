---
title: Stacks and queues
goal: Choose last in first out or first in first out, and use each at the right cost.
min: 20
v: 2
needs: js/maps-sets, js/array-methods, js/event-loop
---
You type "Hello", add a comma, then make a word bold. You press undo twice. An editor has to take back the newest change first, then the one before it.

@predict js What's left to undo?
const changes = [];
changes.push("type Hello");
changes.push("add comma");
changes.push("make bold");
changes.pop();
changes.pop();
console.log(changes.join(", "));
== options
type Hello
make bold
type Hello, add comma
== output
type Hello
== why
`push` adds at the end and `pop` takes from the end, so the newest change leaves first.
@end

A list used only that way is a **stack**. The other order, oldest first, is a **queue**. Both show up in coding rounds and in the code behind everyday pages.

@word ~stack, stacks :: A list where you add and remove at one end only, so the last thing in is the first out.
@word ~queue, queues :: A list where you add at the back and remove at the front, so the first thing in is the first out.

## Last in, first out

@pic Plates on a shelf
<svg viewBox="0 0 460 230">
  <rect class="box" x="120" y="150" width="220" height="42" rx="8"/>
  <text x="230" y="177">type Hello</text>
  <rect class="box" x="120" y="104" width="220" height="42" rx="8"/>
  <text x="230" y="131">add comma</text>
  <rect class="main" x="120" y="58" width="220" height="42" rx="8"/>
  <text x="230" y="85">make bold</text>
  <text class="soft" x="230" y="220">the bottom was added first</text>
  <text class="soft" x="230" y="30">push and pop happen at the top</text>
  <path d="M370 78h-20"/>
  <path class="solid" d="M346 78l12-8v16z"/>
  <text class="soft" x="410" y="83">top</text>
</svg>
== alt
Three changes piled up. The newest, make bold, is on top and leaves first.
@end

`push` and `pop` work at the end of an array, so each costs `O(1)`. A browser's Back button works the same way: the page you left last is the one you return to.

@quiz You're building Back **and** Forward for a help viewer. What holds the pages you came back from?
- The same stack of earlier pages | After going back you'd have lost where you came from.
+ A second stack, emptied when you open a new page | Right. Back moves a page onto the second stack, Forward moves it over again, and a new page makes "forward" meaningless.
- A queue | The page you left most recently must be the first to return, which is last in, first out.

@end

## Pairs that must close in order

A template editor lets people write `{name}` or `(see [1])`. You have to say whether every bracket is closed by the right one, in the right order. The newest open bracket must close first: a stack.

@viz Checking `{[()]}`
Each opener goes on the stack. Each closer has to match the one on top.
== code
const pairs = { ")": "(", "]": "[", "}": "{" };
const open = [];
for (const ch of text) {
  if ("([{".includes(ch)) open.push(ch);
  else if (pairs[ch] && open.pop() !== pairs[ch]) return false;
}
return open.length === 0;
== draw
for text in ("{[()]}", "([)]"):
    s = []; pairs = {")": "(", "]": "[", "}": "{"}
    for i, ch in enumerate(text):
        if ch in "([{":
            s.append(ch)
            show(4, array(text, name="text", i=i, hi=i), stack(s, "open"), note=f"`{ch}` opens. Push it.")
        else:
            top = s.pop()
            ask = ("A `)` arrives and the top is `[`. What now?", ["it fails: the newest opener is `[`", "skip `[` and match the `(` below"]) if text == "([)]" and ch == ")" else None
            if ask:
                s.append(top)
                show(5, array(text, name="text", i=i, hi=i), stack(s, "open"), note="The next character is a closer.", ask=ask)
                s.pop()
            ok = top == pairs[ch]
            show(5, array(text, name="text", i=i, hi=i, bad=None if ok else i), stack(s, "open"), note=f"`{ch}` closes. The top was `{top}`, which " + ("matches." if ok else "doesn't match, so the text is wrong."))
            if not ok: break
    else:
        show(7, array(text, name="text"), stack(s, "open"), note="The stack is empty at the end, so every opener was closed.")
@end

Three ways to fail: the wrong closer, a closer with nothing open, and openers left over at the end. Name all three before you code.

@code js Check the template
Write `isBalanced(text)`. It returns `true` when every `(`, `[` and `{` is closed by its partner in the right order. Other characters are ignored.
== starter
function isBalanced(text) {

}
== solution
function isBalanced(text) {
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const open = [];
  for (const ch of text) {
    if ("([{".includes(ch)) open.push(ch);
    else if (ch in pairs && open.pop() !== pairs[ch]) return false;
  }
  return open.length === 0;
}
== tests
check("nested", isBalanced("a{b[c(d)]}"), true);
check("side by side", isBalanced("()[]"), true);
check("plain text", isBalanced("hello"), true);
check("crossed", isBalanced("([)]"), false);
check("closer with nothing open", isBalanced("a)"), false);
check("left open", isBalanced("{{name}"), false);
check("closed before it opens", isBalanced(")("), false);
== wrong
function isBalanced(text) {
  let count = 0;
  for (const ch of text) {
    if ("([{".includes(ch)) count++;
    if (")]}".includes(ch)) count--;
    if (count < 0) return false;
  }
  return count === 0;
}
== wrong
function isBalanced(text) {
  const pairs = { ")": "(", "]": "[", "}": "{" };
  const open = [];
  for (const ch of text) {
    if ("([{".includes(ch)) open.push(ch);
    else if (ch in pairs && open.pop() !== pairs[ch]) return false;
  }
  return true;
}
== hint
When a closer arrives, which opener do you need to know about? The most recent one still open.
== hint
Keep a map from closer to opener. `open.pop()` on an empty array gives `undefined`, which matches nothing.
== why
A counter knows how many are open but not which kind, so it accepts `([)]`. That's the answer most people give first. The stack keeps the kinds in order.
@end

## The next larger one

A price history: for each day, what's the first later day with a higher price? Looking forward from every day is `O(n²)`. Instead, keep the days still waiting for an answer on a stack.

@viz Days waiting for a higher price
The prices of the waiting days only fall as you go up the stack.
== code
const waiting = [];
const answer = prices.map(() => null);
for (let i = 0; i < prices.length; i++) {
  while (waiting.length && prices[i] > prices[waiting.at(-1)]) {
    answer[waiting.pop()] = prices[i];
  }
  waiting.push(i);
}
== draw
p = [5, 3, 4, 2, 6]; w = []; ans = ["-"] * len(p)
def view(i): return (array(p, name="prices", i=i, hi=i, ok=[k for k, a in enumerate(ans) if a != "-"]), stack(w, "waiting (positions)"), array(ans, name="next higher", index=False))
for i, x in enumerate(p):
    while w and x > p[w[-1]]:
        j = w.pop(); ans[j] = x
        show(5, *view(i), note=f"{x} is higher than {p[j]}, so day {j} has its answer and leaves.", ask=("4 arrives, and days 0 and 1 wait, at 5 and 3. Which get an answer?", ["only day 1", "both days"]) if i == 2 else None)
    w.append(i)
    show(7, *view(i), note=f"Day {i} has no answer yet. It waits.")
show(8, *view(len(p) - 1), note="Days still waiting at the end have no higher price after them.")
@end

The `while` can pop several days at once. Still, each day is pushed once and popped at most once, so the whole thing is `O(n)`.

## First in, first out

A queue serves the oldest first: a print list, support chats, the event loop's callbacks. An array can do it with `push` and `shift`, but `shift` moves every other item down, so it costs `O(n)`.

@predict js Emptying 1,000 items with shift. How many items get moved in all?
let waiting = 1000;
let moves = 0;
while (waiting > 0) {
  moves += waiting - 1;
  waiting -= 1;
}
console.log(moves);
== options
499500
1000
999
== output
499500
== why
Each `shift` moves everyone left behind: 999, then 998, and so on. That adds up to about half a million moves for a thousand items.
@end

@pic A queue that doesn't move anything
<svg viewBox="0 0 460 150">
  <rect class="dash" x="10" y="50" width="80" height="46" rx="8"/>
  <text class="soft" x="50" y="79">done</text>
  <rect class="dash" x="100" y="50" width="80" height="46" rx="8"/>
  <text class="soft" x="140" y="79">done</text>
  <rect class="main" x="190" y="50" width="80" height="46" rx="8"/>
  <text x="230" y="79">Ana</text>
  <rect class="box" x="280" y="50" width="80" height="46" rx="8"/>
  <text x="320" y="79">Ben</text>
  <rect class="box" x="370" y="50" width="80" height="46" rx="8"/>
  <text x="410" y="79">Cho</text>
  <path d="M230 120v-18"/>
  <path class="solid" d="M230 96l-8 12h16z"/>
  <text class="code" x="230" y="142">head</text>
</svg>
== alt
Served entries stay in the array. A number called head points at the next one to serve.
@end

Keep a number, `head`, for the next one to serve. Taking from the queue is reading `queue[head]` and adding 1.

@fill js Serve everyone without shift. Fill the blanks.
== code
const queue = ["Ana", "Ben", "Cho"];
let head = 0;
while (head < queue.[[length]]) {
  const next = queue[[[head]]];
  console.log("serving " + next);
  head += 1;
}
== output
serving Ana
serving Ben
serving Cho
== why
Each serve is one read and one addition. New arrivals are pushed on the end while the loop runs, and it serves them too.
@end

## The same shapes in disguise

@code js Days until a warmer till
A café records sales per day. Write `daysUntilBetter(sales)`: for each day, how many days later the first **higher** figure comes, or 0 if none does.
== starter
function daysUntilBetter(sales) {

}
== solution
function daysUntilBetter(sales) {
  const wait = sales.map(() => 0);
  const open = [];
  for (let i = 0; i < sales.length; i++) {
    while (open.length && sales[i] > sales[open.at(-1)]) {
      const day = open.pop();
      wait[day] = i - day;
    }
    open.push(i);
  }
  return wait;
}
== tests
check("a mixed week", daysUntilBetter([70, 65, 68, 60, 75]), [4, 1, 2, 1, 0]);
check("always falling", daysUntilBetter([9, 8, 7]), [0, 0, 0]);
check("an equal day is not higher", daysUntilBetter([5, 5, 6]), [2, 1, 0]);
check("no days", daysUntilBetter([]), []);
let looks = 0;
const long = Array.from({ length: 3000 }, (_, i) => 3000 - i).concat(5000);
const watched = new Proxy(long, { get(t, k) { if (typeof k === "string" && /^\d+$/.test(k)) looks++; return Reflect.get(t, k); } });
const got = daysUntilBetter(watched);
check("a long falling run: right", [got[0], got[2999], got[3000]], [3000, 1, 0]);
check("a long falling run: each day read a few times", looks < 30000, true);
== wrong
function daysUntilBetter(sales) {
  return sales.map((s, i) => {
    for (let j = i + 1; j < sales.length; j++) if (sales[j] > s) return j - i;
    return 0;
  });
}
== wrong
function daysUntilBetter(sales) {
  const wait = sales.map(() => 0);
  const open = [];
  for (let i = 0; i < sales.length; i++) {
    while (open.length && sales[i] >= sales[open.at(-1)]) {
      const day = open.pop();
      wait[day] = i - day;
    }
    open.push(i);
  }
  return wait;
}
== hint
It's the price history again, but the answer is a distance, not a value. What do you keep on the stack?
== hint
Push positions. When a higher figure arrives at `i`, pop every lower day and write `i - day` for it.
== why
Positions on the stack give you both the value and the distance. A strict `>` keeps equal days waiting.

If the question says "matching", "undo" or "the nearest larger", think of a stack. If it says "in the order they came", think of a queue. Practise more under Practice.
@end

@ask
? Is an array good enough as a stack?
Yes. `push` and `pop` are what a stack needs, and both work at the end.
? Is `shift` always slow?
It depends on the engine and the size, and short lists won't show it. In an interview say that it can cost `O(n)` and offer the `head` index.
? Why not use recursion for the brackets?
You can, since every call is kept on a stack anyway. The plain stack is easier to explain and can't overflow on very deep text.
@end

@card What's the difference between a stack and a queue? :: A stack gives back the newest item first, a queue the oldest.
@card Why does a counter fail to check brackets? :: It knows how many are open but not which kind, so it accepts <code>([)]</code>.
@card How do you keep a queue fast in an array? :: Keep an index for the front and move it, instead of calling <code>shift</code>.
