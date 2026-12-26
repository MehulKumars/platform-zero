---
title: Using a debugger
goal: Pause a running program, move through it and read what it holds.
min: 20
v: 2
needs: js/debugging
---
To check a guess, you added a `console.log`, ran the program, read the line and added another. Each new question cost a new run. A **debugger** runs your program, **pauses** it where you choose and lets you look at everything before it carries on.

A **breakpoint** is a mark on a line that says "pause here". The program stops **before** that line runs.

@predict js The `console.log` stands in for a breakpoint on the line under it. What does this show?
let total = 0;
for (const price of [5, 8, 3]) {
  console.log("paused, total is", total);
  total = total + price;
}
== options
paused, total is 0\npaused, total is 5\npaused, total is 13
paused, total is 5\npaused, total is 13\npaused, total is 16
paused, total is 16
== output
paused, total is 0
paused, total is 5
paused, total is 13
== why
At each pause the addition on the next line hasn't happened yet. The first time, `total` is still 0 although the breakpoint sits on the line that adds 5. To see the effect of a line, pause and then move one line on.
== step 3
| total = 0
| price = 5
| out: paused, total is 0
First pause. The line below is next, and it hasn't run.
== step 4
| total = 5
Now it has.
== step 3
| price = 8
| out: paused, total is 5
Second pause, again before the addition.
== step 4
| total = 13
The second addition has run.
== step 3
| price = 3
| out: paused, total is 13
Third pause. After it, `total` becomes 16, and no pause shows that.
@end

## Pause where you want

There are two ways to set a breakpoint. In your browser, open the developer tools (F12 on most computers), choose the **Sources** panel, open your file and click a line number. Or write `debugger;` in the code. It pauses there only while the developer tools are open.

@pic What the screen shows at a pause
<svg viewBox="0 0 460 240">
  <rect class="box" x="10" y="10" width="270" height="220" rx="8"/>
  <text class="soft" x="145" y="36">your file</text>
  <text class="code start" x="44" y="80">total = 0;</text>
  <rect class="mark" x="20" y="96" width="250" height="32" rx="6"/>
  <circle class="solid" cx="32" cy="112" r="6"/>
  <text class="code start" x="44" y="117">total += price;</text>
  <text class="code start" x="44" y="152">show(total);</text>
  <text class="soft" x="145" y="208">marked line runs next</text>
  <rect class="box" x="290" y="10" width="160" height="104" rx="8"/>
  <text class="soft" x="370" y="36">Call Stack</text>
  <text class="code" x="370" y="66">addUp</text>
  <text class="code" x="370" y="92">(top level)</text>
  <rect class="box" x="290" y="126" width="160" height="104" rx="8"/>
  <text class="soft" x="370" y="152">Scope</text>
  <text class="code" x="370" y="182">total: 0</text>
  <text class="code" x="370" y="208">price: 5</text>
</svg>
== alt
On the left the source file with one line highlighted and a dot beside it. On the right two panes, Call Stack listing addUp above the top level, and Scope listing total 0 and price 5.
@end

**Scope** lists the variables you can reach from the paused line, with their values. **Watch** is a list of your own calculations, such as `total / count`, that updates at each pause.

@quiz You're paused on `total += price;`, and `total` is 0 in the Scope list. You expected 5 by now. What's going on?
- The addition failed | Nothing has failed. A failing line would show an error.
+ The line hasn't run yet | Right. A breakpoint pauses before its line. Move one line on and `total` changes.
- Scope shows old values | Scope shows the values as they are at this moment.

@end

## Move from a pause

The difference between your choices only shows at a line that **calls a function**.

@rule The four ways to move
| Button | Key in Chrome | Runs until |
|---|---|---|
| step over | F10 | the current line is done, including any calls in it |
| step into | F11 | the first line inside the called function |
| step out | Shift+F11 | the current function hands back its result |
| resume | F8 | the next breakpoint |

Step over still **runs** the function. It only doesn't stop inside it. A breakpoint inside still pauses there.
@end

@walk js Into one call, over the next
== code
function discount(price) {
  const cut = price / 10;
  return price - cut;
}
let total = 0;
for (const price of [200, 50]) {
  total = total + discount(price);
}
console.log(total);
== step 7
| total = 0
| price = 200
| row Call stack: top level
Paused before line 7, which calls `discount`. We choose **step into**.
== step 2
| row Call stack: top level | discount(200)
Now we're inside. `price` is what was passed in, and `cut` doesn't exist yet.
== step 3
| cut = 20
Step over ran line 2. The function is about to return 180.
== step 7
| cut gone
| total = 180
| price = 50
| row Call stack: top level
| ask: We choose step over on this line. Where do we pause next? :: after discount(50) has returned | on line 2, inside discount | nowhere, the program ends
The first call returned, the loop came round, and we're before line 7 once more.
== step 7
| total = 225
Step over ran `discount(50)` from start to end. `total` grew by 45, and no pause happened inside.
== step 9
| out: 225
The last line prints it.
@end

@quiz You're paused on `const receipt = formatReceipt(order);`. You trust `formatReceipt` and want to see what `receipt` holds afterwards. Which do you press?
- Step into | That takes you inside a function you trust, and you'd have to climb out again.
+ Step over | Right. The call runs completely and you pause on the next line, with `receipt` filled in.
- Resume | That runs on to another breakpoint. With none, the program finishes.

@end

## The call stack, live

The **Call Stack** pane lists the unfinished calls, newest on top, like the path under an error. Click an older call to see its variables as they were when it called the next one.

@pic Looking one call further back
<svg viewBox="0 0 460 170">
  <text class="soft" x="110" y="24">Call Stack</text>
  <rect class="box" x="10" y="40" width="200" height="44" rx="8"/>
  <text class="code" x="110" y="68">lineTotal</text>
  <rect class="mark" x="10" y="96" width="200" height="44" rx="8"/>
  <text class="code" x="110" y="124">orderTotal</text>
  <text class="soft" x="355" y="24">Scope shows</text>
  <rect class="box" x="260" y="40" width="190" height="100" rx="8"/>
  <text class="code" x="355" y="82">total: 4</text>
  <text class="code" x="355" y="112">name: "cocoa"</text>
  <path d="M210 118h38"/>
  <path class="solid" d="M260 118l-14 -8v16z"/>
</svg>
== alt
The call stack lists lineTotal above orderTotal. orderTotal is selected, and the Scope box shows the variables of orderTotal.
@end

@code js Record the call stack
Build that list yourself from a recording. Each event is `["call", name]` or `["return", name]`. Every time `target` is called, save the stack as it is at that moment, oldest first. Return the list of saved stacks.
== starter
function stacksAt(events, target) {
  const stack = [];
  const found = [];
  return found;
}
== solution
function stacksAt(events, target) {
  const stack = [];
  const found = [];
  for (const [kind, name] of events) {
    if (kind === "call") {
      stack.push(name);
      if (name === target) found.push([...stack]);
    } else {
      stack.pop();
    }
  }
  return found;
}
== tests
const run = [["call", "main"], ["call", "report"], ["call", "total"], ["return", "total"], ["return", "report"], ["call", "refund"], ["call", "total"], ["return", "total"], ["return", "refund"], ["return", "main"]];
check("two different paths to total", stacksAt(run, "total"), [["main", "report", "total"], ["main", "refund", "total"]]);
check("the first function", stacksAt(run, "main"), [["main"]]);
check("never called", stacksAt(run, "send"), []);
check("calls itself", stacksAt([["call", "walk"], ["call", "walk"], ["return", "walk"], ["return", "walk"]], "walk"), [["walk"], ["walk", "walk"]]);
== wrong
function stacksAt(events, target) {
  const stack = [];
  const found = [];
  for (const [kind, name] of events) {
    if (kind === "call") {
      stack.push(name);
      if (name === target) found.push(stack);
    } else {
      stack.pop();
    }
  }
  return found;
}
== hint
A call adds a name to the end of `stack` with `push`. A return removes the last one with `pop`.
== hint
`found.push(stack)` saves the same array, which keeps changing afterwards. Save a copy, `[...stack]`.
== why
The stack grows on a call and shrinks on a return. There's one live stack, so you have to take a copy, as a picture, if you want to keep it.
@end

## Find a bug by watching

@pic Right-click a line number
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="20" width="70" height="40" rx="6"/>
  <text class="code" x="45" y="46">12</text>
  <path d="M90 40h40"/>
  <path class="solid" d="M142 40l-14 -8v16z"/>
  <rect class="box" x="150" y="14" width="300" height="124" rx="8"/>
  <text x="300" y="44">Add breakpoint</text>
  <rect class="mark" x="164" y="56" width="272" height="34" rx="6"/>
  <text x="300" y="79">Add conditional breakpoint</text>
  <text x="300" y="118">Add logpoint</text>
</svg>
== alt
Right-clicking line number 12 opens a menu with Add breakpoint, Add conditional breakpoint and Add logpoint.
@end

@code js The streak that goes missing
`longestStreak` gets a list saying, for each day, whether you went for a walk. It should return the longest run of walking days. Copy it into your browser's console with a `debugger;` line in the loop and step through, or add `console.log`. Watch `run` and `best`.
== starter
function longestStreak(days) {
  let best = 0;
  let run = 0;
  for (const walked of days) {
    if (walked) {
      run += 1;
    } else {
      best = Math.max(best, run);
      run = 0;
    }
  }
  return best;
}

console.log(longestStreak([true, false, true, true]));
== solution
function longestStreak(days) {
  let best = 0;
  let run = 0;
  for (const walked of days) {
    if (walked) {
      run += 1;
      best = Math.max(best, run);
    } else {
      run = 0;
    }
  }
  return best;
}

console.log(longestStreak([true, false, true, true]));
== tests
check("the longest run is at the end", longestStreak([true, false, true, true]), 2);
check("the longest run is at the start", longestStreak([true, true, true, false]), 3);
check("every day", longestStreak([true, true, true]), 3);
check("no walks", longestStreak([false, false]), 0);
check("no days at all", longestStreak([]), 0);
== wrong
function longestStreak(days) {
  let best = 0;
  let run = 0;
  for (const walked of days) {
    if (walked) run += 1;
    else {
      best = Math.max(best, run);
      run = 0;
    }
  }
  return run;
}
== hint
At the moment of `return`, what's in `run` and what's in `best`?
== hint
`best` only changes when a day without a walk comes. What if the list ends first?
== why
Watching shows `run` reaching 2 while `best` stays at 1. The update was tied to a day off that never came. Updating `best` whenever `run` grows covers every ending.
@end

### When one breakpoint isn't enough

In a loop over thousands of orders, right-click the line number and add a **conditional breakpoint**, such as `price < 0`. It pauses only when that's true. A **logpoint**, in the same menu, prints a message and doesn't pause.

## When not to pause

@flow A pause the other side doesn't wait for
== between Your page | A server
== steps
1 > 2 Asks for the menu
1 . You pause and read
2 > 1 Gives up: you took too long
@end

A debugger **changes timing**. A network reply can give up while you read, and a bug where two things race may vanish when one is paused. In a program that people are using right now, a pause stops it answering everyone. Write timed lines to a log instead.

@why Why pause at all
A `console.log` answers only the question you thought of before the run. At a pause every variable in reach is there, so one surprising value can lead to the next question at once. That matters most when the program takes minutes to reach the bug.
@end

### Slow is a different question

A debugger finds wrong behaviour. For "why is it slow?", use a **profiler**, which runs the program and counts how long each part takes. Browsers have it in the **Performance** panel. Measure first, because people guess badly about where the time goes.

@quiz A page takes 6 seconds to build. A teammate wants to rewrite the sorting, "since sorting is slow". What do you do first?
- Let them, because faster sorting can't hurt | It costs their time and can add bugs, perhaps for no visible gain.
+ Profile it and see where the 6 seconds go | Right. If sorting takes 0.02 seconds, the rewrite can't help.
- Set a breakpoint in the sort and step through it | That shows what the code does, and your stepping swamps any timing.

@end

@open When would you add a `console.log` or a log line even though you can use a debugger? Give two situations and say why.
== model
When the bug is on a server that real people are using: pausing it would freeze everyone, while a log line records what happened and lets it carry on. When the problem depends on timing, such as two requests arriving together: a pause changes the order and hides the bug. A third: comparing a value across a thousand rounds, where reading a list of lines beats stepping.
== rubric
- Gives a case where pausing is impossible or harmful
- Gives a second, different case
- Says why pausing is the problem in each
@end

@deep The same moves in Python's debugger
Put `breakpoint()` on its own line and run the program. At the `(Pdb)` prompt, `n` steps over, `s` steps into, `r` runs until the current function returns and `c` continues. `p total` prints a value, `w` shows the call stack, `u` and `d` move to the caller and back, and `b 12` sets a breakpoint on line 12 (`b 12, price < 0` adds a condition). After a crash in `python -i app.py`, `import pdb` then `pdb.pm()` opens it at the moment of the crash.
@end

@ask
? I left `debugger;` in my code. Does it matter?
Yes. Anyone with developer tools open gets a paused page. Search for it before you commit, or set breakpoints by clicking line numbers, which never touches the file.
? Why does the debugger skip my breakpoint?
Usually the line never runs, or the browser is running a different or older copy of the file. Put a breakpoint on the first line of the script and step towards it.
? An interviewer asks how you'd debug a slow page. What do I say?
Say you'd measure before changing anything: record it with a profiler, find the largest cost, change that one thing and measure again.
@end

@card Has the line with the breakpoint run when the program pauses there? :: No. It runs when you move on.
@card Step over or step into? :: Over runs the whole call and pauses on the next line. Into pauses inside the called function.
@card What do you do before trying to speed a program up? :: Measure with a profiler to find where the time goes.
