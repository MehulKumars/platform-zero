---
title: Closures
goal: Explain what a function remembers, and use that on purpose.
min: 20
v: 2
needs: js/scope, js/functions
---
A shop hands out numbered tickets. Every press of the button gives the next number, so something has to remember the last one. A function can do that, although its own variables normally disappear when it returns.

@predict js Two ticket machines. What do they print?
function makeMachine() {
  let last = 0;
  return () => {
    last += 1;
    return last;
  };
}
const bakery = makeMachine();
const cheese = makeMachine();
console.log(bakery(), bakery(), cheese());
== options
1 2 1
1 2 3
1 1 1
== output
1 2 1
== why
`makeMachine` had finished long before `bakery()` was called. Still, `last` was there and still counting. And `cheese` has a `last` of its own.
@end

Two surprises, then: a variable that outlives its function, and two of them that don't know each other.

@pic What each machine has with it
<svg viewBox="0 0 460 170">
  <rect class="box" x="10" y="14" width="210" height="116" rx="12"/>
  <text class="code" x="115" y="44">bakery()</text>
  <rect class="main" x="55" y="62" width="120" height="50" rx="8"/>
  <text x="115" y="93">last: 2</text>
  <text class="soft" x="115" y="156">from the first call</text>
  <rect class="box" x="240" y="14" width="210" height="116" rx="12"/>
  <text class="code" x="345" y="44">cheese()</text>
  <rect class="main" x="285" y="62" width="120" height="50" rx="8"/>
  <text x="345" y="93">last: 1</text>
  <text class="soft" x="345" y="156">from the second call</text>
</svg>
== alt
Two boxes side by side. bakery has its own variable last with the value 2, cheese has its own variable last with the value 1.
@end

## A function keeps its surroundings

You know from the lesson on scope that a function can use the variables around the place where it's **written**. The new part is this: it keeps that link for as long as it exists, even when it's passed on and called somewhere else.

@walk js The machines, call by call
== code
function makeMachine() {
  let last = 0;
  return () => {
    last += 1;
    return last;
  };
}
const bakery = makeMachine();
const cheese = makeMachine();
console.log(bakery(), bakery());
console.log(cheese());
== step 8
| scope of call 1 = last: 0
| bakery = function, linked to call 1
The call makes a variable `last`. The small function is made right beside it, so it's linked to it. Then `makeMachine` returns.
== step 9
| scope of call 2 = last: 0
| cheese = function, linked to call 2
A second call makes a second `last`. Normally both would be cleared away now. They stay, because `bakery` and `cheese` can still reach them.
== step 4
| scope of call 1 = last: 2
| out: 1 2
`bakery()` runs twice. Each time it looks for `last`, doesn't find it inside itself, and follows its link to call 1.
== step 11
| ask: What does cheese() return? :: 1 | 3 | 2
| scope of call 2 = last: 1
| out: 1
`cheese` follows its own link, to call 2. Nothing that `bakery` did reaches it.
@end

@word closure, closures :: A function together with the variables around it that it can still reach, even after the function that made them has returned.

@quiz Why do the two machines count separately?
- Because they're stored in two variables, `bakery` and `cheese` | If you wrote `const cheese = bakery`, there would be two names and still only one counter.
+ Because `makeMachine` was called twice | Right. Every call makes a new `last`, and the function made in that call is linked to that one.
- Because the function copies `last` when it's made | It doesn't copy anything. If it did, each machine would print 1 forever.

@end

## The variable, not a copy of it

A closure is linked to the variable itself. It reads whatever is in there **at the moment it runs**.

@pic A link, not a photograph
<svg viewBox="0 0 460 150">
  <rect class="box" x="10" y="45" width="140" height="60" rx="10"/>
  <text class="code" x="80" y="80">show()</text>
  <path d="M160 75h108"/>
  <path class="solid" d="M268 67l12 8-12 8z"/>
  <text class="soft" x="216" y="60">reads</text>
  <rect class="main" x="292" y="45" width="158" height="60" rx="10"/>
  <text class="code" x="371" y="80">price: 25</text>
  <text class="soft" x="371" y="30">it was 10 before</text>
  <text class="soft" x="80" y="134">made while it was 10</text>
</svg>
== alt
The function show points at the variable price. The variable holds 25 now, although it held 10 when the function was made.
@end

@predict js The price changes in between
let price = 10;
const show = () => "Price: " + price;
price = 25;
console.log(show());
== options
Price: 25
Price: 10
== output
Price: 25
== why
`show` was made while `price` was 10. That doesn't matter. It looks when it's called, and by then the variable holds 25.
@end

This is behind a famous bug. `var` makes one variable for a whole loop, where `let` makes a new one for every round.

@spot js Every button should show its own seat, but they all say "Seat 4". Which line is to blame?
== code
const buttons = [];
for (var seat = 1; seat <= 3; seat++) {  //!!
  buttons.push(() => "Seat " + seat);  ~~ an ordinary function that reads the variable it's linked to
}
console.log(buttons[0]());  ~~ calling it later is what buttons are for
== why
`var seat` is one variable, and all three functions are linked to it. When the loop is over it holds 4. With `let seat`, every round gets a variable of its own, and each function keeps its own number.
@end

## Keeping something private

Code outside can't touch `last`. It can only call the function you gave it. That makes a closure a good place for something nobody else should change.

@pic Three doors, and one thing behind them
<svg viewBox="0 0 460 210">
  <rect class="box" x="190" y="12" width="260" height="186" rx="12"/>
  <text class="soft" x="320" y="38">inside makeAccount</text>
  <rect class="mark" x="340" y="80" width="92" height="56" rx="8"/>
  <text class="code" x="386" y="113">total</text>
  <rect class="main" x="126" y="54" width="130" height="36" rx="8"/>
  <text class="code" x="191" y="77">balance()</text>
  <rect class="main" x="126" y="100" width="130" height="36" rx="8"/>
  <text class="code" x="191" y="123">deposit()</text>
  <rect class="main" x="126" y="146" width="130" height="36" rx="8"/>
  <text class="code" x="191" y="169">withdraw()</text>
  <path d="M256 72l84 24M256 118l84-8M256 164l84-40"/>
  <text x="56" y="123">Your code</text>
</svg>
== alt
Your code on the left reaches three functions: balance, deposit and withdraw. Only those three reach the variable total, which is inside.
@end

@code js A balance nobody can tamper with
Write `makeAccount(start)`. It returns an object with three functions:

- `balance()` returns the amount
- `deposit(n)` adds `n`
- `withdraw(n)` takes `n` off, but never more than there is

`deposit` and `withdraw` return `true` when they did it. For an amount of 0 or less, or a withdrawal that's too big, they change nothing and return `false`.
== starter
function makeAccount(start) {
  return { total: start };
}
== solution
function makeAccount(start) {
  let total = start;
  return {
    balance() {
      return total;
    },
    deposit(n) {
      if (n <= 0) return false;
      total += n;
      return true;
    },
    withdraw(n) {
      if (n <= 0 || n > total) return false;
      total -= n;
      return true;
    },
  };
}
== tests
const acc = makeAccount(100);
check("starting balance", acc.balance(), 100);
check("a deposit works", [acc.deposit(50), acc.balance()], [true, 150]);
check("a withdrawal works", [acc.withdraw(30), acc.balance()], [true, 120]);
check("never more than there is", [acc.withdraw(500), acc.balance()], [false, 120]);
check("amounts of 0 or less are refused", [acc.deposit(-5), acc.withdraw(0), acc.balance()], [false, false, 120]);
check("the whole balance can be withdrawn", [acc.withdraw(120), acc.balance()], [true, 0]);
check("only the three functions are reachable", Object.keys(acc).toSorted(), ["balance", "deposit", "withdraw"]);
check("accounts are separate", [makeAccount(5).balance(), acc.balance()], [5, 0]);
== wrong
function makeAccount(start) {
  return {
    total: start,
    balance() { return this.total; },
    deposit(n) { if (n <= 0) return false; this.total += n; return true; },
    withdraw(n) { if (n <= 0 || n > this.total) return false; this.total -= n; return true; },
  };
}
== wrong
let total = 0;
function makeAccount(start) {
  total = start;
  return {
    balance() { return total; },
    deposit(n) { if (n <= 0) return false; total += n; return true; },
    withdraw(n) { if (n <= 0 || n > total) return false; total -= n; return true; },
  };
}
== hint
Anyone who has the object can change its properties. Nobody outside can change a variable that lives inside `makeAccount`.
== hint
Start with `let total = start;` and return three functions that read and change `total`.
== why
The three functions were made in the same call, so they share one `total`. A second account is a second call, with a `total` of its own.
@end

## Remembering answers

Some answers take long to work out and never change. Then it pays to keep them: the second time somebody asks, you already know. The store has to survive from one call to the next, and nobody outside should touch it. That's a closure again.

@code js Work it out only once
Write `memoize(fn)` for functions that take one number or one string. It returns a function that gives the same answers as `fn`, but calls `fn` only the first time it sees an argument.

`Object.hasOwn(store, key)` tells you whether an object already has an entry under that key.
== starter
function memoize(fn) {
  return (x) => fn(x);
}
== solution
function memoize(fn) {
  const store = {};
  return (x) => {
    if (!Object.hasOwn(store, x)) {
      store[x] = fn(x);
    }
    return store[x];
  };
}
== tests
let runs = 0;
const square = memoize((n) => { runs++; return n * n; });
check("the answers are right", [square(4), square(5), square(4)], [16, 25, 16]);
check("each one is worked out once", runs, 2);
let zeros = 0;
const zero = memoize(() => { zeros++; return 0; });
zero(1); zero(1);
check("an answer of 0 is remembered too", zeros, 1);
const double = memoize((n) => n * 2), triple = memoize((n) => n * 3);
check("every memoized function has its own store", [double(2), triple(2)], [4, 6]);
== wrong
function memoize(fn) {
  const store = {};
  return (x) => {
    if (!store[x]) store[x] = fn(x);
    return store[x];
  };
}
== wrong
function memoize(fn) {
  return (x) => {
    const store = {};
    if (!Object.hasOwn(store, x)) store[x] = fn(x);
    return store[x];
  };
}
== hint
`const store = {};` has to be made once for each `memoize(...)`, and not again on every call. So where does it go?
== hint
`!store[x]` is also true for a stored `0` or an empty string. Ask whether the key is there instead.
== why
Programs do this wherever the same slow question comes up again and again. It only works when the same question always has the same answer. A function that returns the time of day should never be memoized.
@end

@deep How long do the variables stay?
As long as something can reach the function. Drop the last reference to it, and the variables can go too.

It matters when a function lives for a long time, such as a listener on a page or a repeating timer, and there's something large beside it. That large thing stays in memory as well. The lesson on memory shows how to find such a leak.
@end

@ask
? Is a closure something I have to switch on?
No. Every function keeps the link to where it was made. You only notice when the function is still around after the code beside it has finished.
? An interviewer asks what a closure is. What do I say?
Say what it is in one sentence, then give a use: "A function together with the variables around it that it can still reach. I'd use it to keep a counter private, or to remember answers." Then expect a question about `var` in a loop.
? Can I look inside one?
Not from your code, and that's what makes it private. The browser's debugger can show the variables, under the function's scope.
@end

@card What is a closure? :: A function together with the variables around it that it can still reach, even after the function that made them has returned.
@card Does a closure remember a value or a variable? :: The variable. It reads whatever is in it at the moment the function runs.
@card Why does a <code>var</code> loop of callbacks give the last value every time? :: There's one <code>var</code> variable for the whole loop. <code>let</code> makes a new one each round.
