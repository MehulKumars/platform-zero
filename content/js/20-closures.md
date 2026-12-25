---
title: Closures
goal: Explain what a function remembers, and use that on purpose.
min: 30
needs: js/scope, js/functions
---
@predict js Two counters
function makeCounter() {
  let count = 0;
  return () => {
    count += 1;
    return count;
  };
}
const a = makeCounter();
const b = makeCounter();
console.log(a(), a(), b());
== options
1 2 1
1 2 3
1 1 1
== output
1 2 1
== why
`makeCounter` had already returned when `a()` ran, yet `count` was still there and still counting. And `b` has a count of its own. Both facts come from one rule.
@end

## A function keeps the scope it was made in

From the lesson on scope: a name is looked up in the current scope, then in the one around it, and outwards, following where the code is **written**. That stays true when a function is carried somewhere else and called later.

@rule What a function remembers
1. When a function is **created**, it keeps a link to the scope it was created in.
2. When it's **called**, it gets a new scope for its parameters and variables, placed inside that remembered scope, wherever the call is.
3. A name is looked up along that chain, **at the moment the line runs**. The function sees the variable as it is now, and can assign to it.
4. Every call of an outer function makes new variables. Functions made during one call share them. Functions made in different calls don't.

A function together with the scope it keeps is called a **closure**.
@end

@walk js The counter, call by call
The text in the boxes shows each scope and what's in it.
== code
function makeCounter() {
  let count = 0;
  return () => {
    count += 1;
    return count;
  };
}
const a = makeCounter();
const b = makeCounter();
console.log(a(), a());
console.log(b());
== step 8
| scope of call 1 = count: 0
| a = arrow function, linked to call 1
The call makes a scope with `count` in it. The arrow is created inside that scope, so it keeps a link to it. Then `makeCounter` returns.
== step 9
| scope of call 2 = count: 0
| b = arrow function, linked to call 2
A second call, so a second `count`. Normally a scope disappears after the call. These two stay, because `a` and `b` can still reach them.
== step 4
| scope of call 1 = count: 1
Calling `a()` makes a short-lived scope inside call 1's scope. `count` isn't in it, so the lookup goes outwards and finds call 1's `count`.
== step 4
| scope of call 1 = count: 2
| out: 1 2
The second `a()` finds the same variable, which still holds 1, and adds to it.
== step 11
| ask: What does b() return? :: 1 | 3 | 2
| scope of call 2 = count: 1
| out: 1
`b` follows its own link to call 2's scope. Nothing `a` did reaches it.
@end

It's the **variable** that is kept, not a photograph of its value. The next program shows the difference.

@predict js Changed after the function was made
let price = 10;
const show = () => "Price: " + price;
price = 25;
console.log(show());
const makeShow = (value) => () => "Value: " + value;
let cost = 10;
const shown = makeShow(cost);
cost = 25;
console.log(shown());
== options
Price: 25\nValue: 10
Price: 10\nValue: 10
Price: 25\nValue: 25
== output
Price: 25
Value: 10
== why
`show` reads the variable `price` when it runs, and by then it holds 25. In the second half, calling `makeShow(cost)` copied the number 10 into a new variable, the parameter `value`. The inner function is linked to `value`, and nothing ever assigns to that again.
@end

Notice that `show` closes over `price` although nothing returned it. Every function keeps its scope. It only becomes visible when the function is still around after things have changed, as with a returned function, a callback or a timer.

@why Why does a function keep its scope?
Functions in JavaScript are values: you can return one, store it or pass it on. Names are looked up by where code is written. Put those together and a returned function mentions variables of a call that has finished. Without closures, that line would have nothing to read.

The other choice would be to look names up where the function is **called**. Then a function could break because a caller happened to use the same name. Brendan Eich took this kind of first-class function from the language Scheme. The cost is memory: variables stay as long as a function can reach them.
@end

## What closures are for

**Private state.** Code outside can't name `count`. It can only call the functions you hand out.

**Functions built from settings.** `const greaterThan = (limit) => (n) => n > limit;` makes a new test for each limit, so `ages.filter(greaterThan(17))` works.

**Callbacks that need context.** In `books.filter((b) => b.loanedTo === memberId)`, the callback reads `memberId` from the function around it. You've been using closures since you first wrote a line like that.

@code js Run it only once
Write `once(fn)`. It returns a function that calls `fn` the first time and gives back that same first answer on every later call.
== starter
function once(fn) {
  return (...args) => fn(...args);
}
== solution
function once(fn) {
  let done = false;
  let result;
  return (...args) => {
    if (!done) {
      done = true;
      result = fn(...args);
    }
    return result;
  };
}
== tests
let calls = 0;
const f = once((x) => { calls++; return x * 2; });
check("first call", f(5), 10);
check("later calls repeat the first answer", f(100), 10);
check("fn ran once", calls, 1);
let u = 0;
const g = once(() => { u++; });
g(); g();
check("works when fn returns undefined", u, 1);
const first = once((n) => n), second = once((n) => n);
first(1);
check("each once has its own memory", second(2), 2);
== wrong
function once(fn) {
  let result;
  return (...args) => {
    if (result === undefined) result = fn(...args);
    return result;
  };
}
== wrong
let done = false;
let result;
function once(fn) {
  return (...args) => {
    if (!done) {
      done = true;
      result = fn(...args);
    }
    return result;
  };
}
== hint
The returned function needs to remember two things: whether it has run, and what the answer was. Where can they live so that they survive between calls?
== hint
Don't use "result is undefined" to mean "hasn't run". Some functions really do return `undefined`.
== why
The variables belong inside `once`, not inside the returned function (they'd reset on every call) and not at the top of the file (every `once` would share them).
@end

@code js An account with a private balance
Write `makeAccount(start)`. It returns an object with three methods: `balance()` returns the current amount, `deposit(n)` adds, `withdraw(n)` subtracts. A deposit or withdrawal of 0 or less, or a withdrawal of more than the balance, changes nothing. `deposit` and `withdraw` return `true` if they changed the balance and `false` if not. Code outside must not be able to set the balance.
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
check("no overdraft", [acc.withdraw(500), acc.balance()], [false, 120]);
check("negative amounts are refused", [acc.deposit(-5), acc.withdraw(-5), acc.balance()], [false, false, 120]);
check("the whole balance can be withdrawn", [acc.withdraw(120), acc.balance()], [true, 0]);
check("only the three methods are reachable", Object.keys(acc).toSorted(), ["balance", "deposit", "withdraw"]);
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
A property can be read and written by anyone who has the object. A variable inside `makeAccount` can't.
== hint
`let total = start;` and then three methods that read and change `total`.
== why
The three methods were made during the same call, so they share one `total`. A second account is a second call with its own.
@end

## The loop with var

@walk js Why var gives 3, 3, 3
== code
const jobs = [];
for (var i = 0; i < 3; i++) {
  jobs.push(() => i);
}
console.log(jobs.map((job) => job()));
== step 2
| i = 0
`var` ignores the braces, so there is **one** `i` for the whole loop and the code around it.
== step 3
| i = 2
| jobs = [() => i, () => i, () => i]
Three functions are made. None of them reads `i` yet, because none has been called. All three are linked to the same variable.
== step 2
| i = 3
The loop adds 1 once more, finds `3 < 3` false and stops.
== step 5
| out: [ 3, 3, 3 ]
| ask: With let instead of var, what would be printed? :: [ 0, 1, 2 ] | [ 3, 3, 3 ] | [ 2, 2, 2 ]
Now the three functions run, and each reads `i` as it is now. With `for (let i ...)`, every round gets a **new** `i` that starts with the previous round's value, so each function keeps its own.
@end

@spot js Each button should report its own number, but every one says 4. Which line is to blame?
== code
const handlers = [];
for (var seat = 1; seat <= 3; seat++) {  //!!
  handlers.push(() => "Seat " + seat);  ~~ this is a normal callback, it reads whatever variable it is linked to
}
console.log(handlers[0]());  ~~ calling it later is the whole point of a handler
== why
`var seat` makes one variable shared by all three functions, and it holds 4 when the loop is over. `let seat` gives each round its own variable. The `push` line needs no change.
@end

## Caching answers

A function can keep a record of answers it has already worked out. This is called **memoising**. The record has to survive between calls and be private, which is a job for a closure.

@code js Remember past answers
Write `memoize(fn)` for a function of one number or string. The returned function calls `fn` only the first time it sees an argument, and afterwards gives the stored answer. Use an object as the store, and `Object.hasOwn(store, key)` to ask whether there's an answer.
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
check("right answers", [square(4), square(5), square(4)], [16, 25, 16]);
check("each argument is computed once", runs, 2);
let zeros = 0;
const zero = memoize(() => { zeros++; return 0; });
zero(1); zero(1);
check("an answer of 0 is remembered too", zeros, 1);
const upper = memoize((s) => s.toUpperCase());
check("a key that every object inherits", upper("constructor"), "CONSTRUCTOR");
const double = memoize((n) => n * 2), triple = memoize((n) => n * 3);
check("each memoized function has its own store", [double(2), triple(2)], [4, 6]);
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
Where must `const store = {};` go so that it's made once for each `memoize(...)` call, and not once per use?
== hint
`!store[x]` is true for a stored 0, `""` or `false`. Ask whether the key is there.
== why
The keys of an object are strings, so `1` and `"1"` would share one entry here; `Map`, in a later lesson, keeps them apart. A plain object also answers to names like `"constructor"` that it inherits, which is why `store[x] !== undefined` isn't a safe test and `Object.hasOwn` is. Memoising only makes sense when the same input always gives the same output.
@end

@predict js Harder: who shares what?
function makePair() {
  let n = 0;
  return { up: () => (n += 1), read: () => n };
}
const x = makePair();
const y = makePair();
const stale = x.read();
x.up();
x.up();
y.up();
console.log(x.read(), y.read(), stale);
== options
2 1 0
3 3 0
2 1 2
1 1 0
== output
2 1 0
== why
`up` and `read` from one call share that call's `n`, so `x.read()` sees both of `x`'s increases. `y` has its own `n`. `stale` is an ordinary number that was copied out before anything changed, so it stays 0.
== step 5
| x = linked to n (call 1): 0
The first call makes `n` and two functions that both use it.
== step 6
| y = linked to n (call 2): 0
The second call makes another `n`.
== step 7
| stale = 0
`x.read()` returns the number 0, and `stale` holds that number, with no link back to `n`.
== step 9
| x = linked to n (call 1): 2
Both `up` calls change call 1's `n`.
== step 10
| y = linked to n (call 2): 1
This `up` belongs to the second call, so only call 2's `n` changes. The last line then reads 2 and 1, and prints the old copy, 0.
@end

@code js A limit on calls
Write `rateLimit(fn, n)`. It returns an object with two functions. `call(...args)` runs `fn` and returns its result, but only for the first `n` calls; after that it returns `"limit reached"` without running `fn`. `reset()` allows `n` more calls.
== starter
function rateLimit(fn, n) {
  return {
    call(...args) {
      return fn(...args);
    },
    reset() {},
  };
}
== solution
function rateLimit(fn, n) {
  let used = 0;
  return {
    call(...args) {
      if (used >= n) return "limit reached";
      used += 1;
      return fn(...args);
    },
    reset() {
      used = 0;
    },
  };
}
== tests
let sent = 0;
const mail = rateLimit((to) => { sent++; return "sent to " + to; }, 2);
check("passes arguments and returns the result", mail.call("Ada"), "sent to Ada");
mail.call("Bo");
check("the third call is refused", mail.call("Cy"), "limit reached");
check("fn didn't run for it", sent, 2);
mail.reset();
check("works again after reset", mail.call("Di"), "sent to Di");
mail.call("Ed");
check("and is limited again", mail.call("Flo"), "limit reached");
const a = rateLimit(() => "ok", 1), b = rateLimit(() => "ok", 1);
a.call();
check("separate limits don't share a count", b.call(), "ok");
check("a limit of 0 never runs", rateLimit(() => "ok", 0).call(), "limit reached");
== wrong
function rateLimit(fn, n) {
  let used = 0;
  return {
    call(...args) {
      if (used > n) return "limit reached";
      used += 1;
      return fn(...args);
    },
    reset() {
      used = 0;
    },
  };
}
== wrong
function rateLimit(fn, n) {
  return {
    call(...args) {
      let used = 0;
      if (used >= n) return "limit reached";
      used += 1;
      return fn(...args);
    },
    reset() {},
  };
}
== hint
You need one number that `call` and `reset` can both reach, and that survives between calls.
== hint
Count how many calls have been used. `reset` puts that count back to 0, and `n` never changes.
== why
`n` is a parameter, so it's closed over too. You have two remembered things: a fixed setting (`n`) and changing state (`used`).
@end

@deep How long do the variables stay?
The language frees memory when nothing can reach it any more. A scope that a closure links to can be reached for as long as the function can. Drop the last reference to the function, and the scope can go as well.

This matters when a function lives long, such as a listener on a page or a repeating timer, and the scope around it holds something large. Engines may discard variables that no inner function mentions, but the standard doesn't promise it, so don't keep big values in a scope that a long-lived function sits in. The lesson on memory comes back to this.
@end

@ask
? Do only returned functions have closures?
No. Every function keeps the scope it was created in, including the callback you pass to `filter` and a function declared at the top of a file. Returning one is the case where you notice.
? Can I look inside a closure from outside?
Not from your code. The variables have no name out there. That's what makes them private. Your browser's debugger can show them, listed under the function's scope.
? Do two instances ever share state?
Only if the variable is declared outside the function that makes them. Declared inside, each call gets a new one. When two counters count together, look for a `let` that sits one level too far out.
@end

@card What is a closure? :: A function together with the scope it was created in. It can still read and change those variables after the outer function has returned.
@card Does a closure remember a value or a variable? :: The variable. It reads whatever the variable holds at the moment the line runs.
@card Why does a <code>var</code> loop of callbacks give the last value in each? :: There's one <code>var</code> variable for the whole loop. <code>let</code> makes a new one each round.
