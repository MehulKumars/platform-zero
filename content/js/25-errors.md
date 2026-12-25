---
title: Errors on purpose
goal: Throw useful errors, catch only what you can handle and keep the original cause.
min: 30
needs: js/objects-classes
---
@predict js A card is declined. Which lines print?
function charge() {
  console.log("charging");
  throw new Error("card declined");
}
function checkout() {
  charge();
  console.log("receipt sent");
}
try {
  checkout();
  console.log("thank you");
} catch (err) {
  console.log("problem: " + err.message);
}
console.log("next customer");
== options
charging\nreceipt sent\nproblem: card declined\nnext customer
charging\nproblem: card declined\nnext customer
charging\nproblem: card declined
== output
charging
problem: card declined
next customer
== why
`throw` stops `charge` at once. `checkout` called it, so `checkout` stops too, and so does the rest of the `try` block. The `catch` takes the error, and the program carries on after it.
@end

You've met errors the language raises by itself, such as a `TypeError`, and seen them stop a program. You can raise one with `throw`, and you can stop one from ending the program with `try` and `catch`.

@rule What happens at a throw
1. The current function stops on that line. It returns nothing.
2. JavaScript looks for a `try` block that's running **around** this line. If the function has none, it looks at the line that called the function, then at that function's caller, and so on down the call stack.
3. The first `try` found with a `catch` gets the error. Every call in between has been abandoned.
4. Its `catch` block runs, then the code after the whole `try` statement.
5. If there is none, the error is **uncaught**: that run of the program stops and the error is reported.
@end

This abandoning of calls is called **unwinding** the stack.

@walk js An error crossing three calls
== code
function price(text) {
  if (text === "?") throw new Error("no price");
  return Number(text);
}
function line(text) { return "EUR " + price(text); }
function receipt(items) {
  try {
    for (const item of items) console.log(line(item));
  } catch (err) {
    console.log(err.message);
  }
  console.log("done");
}
receipt(["4", "?", "9"]);
== step 14
| row Call stack: receipt
`receipt` is called and enters its `try`.
== step 8 5
| row Call stack: receipt | line | price
For the first item, `receipt` calls `line`, which calls `price`.
== step 3
| row Call stack: receipt
| out: EUR 4
Both return normally, and the loop prints the result.
== step 2
| row Call stack: receipt | line | price
| ask: The next item is "?". Which of these will still run? :: the catch block, then done | the third item, then done | nothing more
`price` throws. It has no `try`, and neither does `line`.
== step 9 10
| row Call stack: receipt
| out: no price
`price` and `line` are removed from the stack. `receipt` has a `try` around the call, so its `catch` runs.
== step 12
| out: done
The loop was inside the `try`, so it was abandoned: `"9"` is never read.
@end

## What an error carries

An `Error` object has a `name`, a `message` and a `stack`, a text listing the calls that were running when it was made. The language has several built-in kinds.

| Kind | Raised when |
|---|---|
| `TypeError` | a value is the wrong kind for what you did: calling a non-function, reading a property of `null` |
| `ReferenceError` | a name doesn't exist, or isn't ready yet |
| `RangeError` | a number is outside what's allowed, or (in most engines) recursion is too deep |
| `SyntaxError` | text can't be read as code or as JSON |
| `Error` | the general one, which your own errors build on |

@predict js Name each failure
const attempts = [
  () => null.name,
  () => missing + 1,
  () => new Array(-1),
  () => JSON.parse("{oops"),
];
for (const attempt of attempts) {
  try {
    attempt();
  } catch (err) {
    console.log(err.name);
  }
}
== output
TypeError
ReferenceError
RangeError
SyntaxError
== why
Each function is only run inside the `try`, one per round of the loop. The loop is **outside** the `try`, so one failure doesn't end it.
@end

`throw` accepts any value, so `throw "no price"` is legal. A string has no `stack` and no `name`, and the person debugging can't see where it came from. Throw `Error` objects.

To let callers tell your failures apart, make a subclass. The caller tests it with `instanceof` and reads fields such as `sku` without picking them out of the message.

```js
class OutOfStockError extends Error {
  constructor(sku) {
    super(`${sku} is out of stock`);
    this.name = "OutOfStockError";
    this.sku = sku;
  }
}
```

## Catch only what you can handle

At each `catch`, ask what you can do about the problem **here**: use a default, try another way, tell the user, or add information and pass it on. If the answer is nothing, don't catch it.

@spot js Orders vanish without a trace. Which line is the reason?
== code
function placeOrder(order, save) {
  try {
    save(order);  ~~ Saving inside try is right: a failure will be caught.
  } catch (err) {
  } //!!
  return "Order placed";  ~~ Fine on its own, but only if saving worked.
}
== why
An empty `catch` throws the evidence away, and the function then reports success. A `catch` may leave out the name, `catch {`, but its block still has to do something that makes sense.
@end

@quiz A settings file may be missing on first run. Which `catch` is right?
- `catch { return defaults; }` | This also hides a corrupt file, a permissions problem and your own typos.
+ Return defaults for "not found", and `throw err` for anything else | Right. Handle the one case you expect. Everything else stays loud.
- `catch (err) { console.log(err); }` | The function carries on with no settings and fails somewhere else.

@end

Throwing the caught error again is called **rethrowing**.

A `finally` block can follow `try` or `catch`. It's for cleanup that must happen either way: closing, unlocking, hiding a spinner.

@predict js The function returns early. Does finally still run?
function book() {
  try {
    console.log("try");
    return "booked";
  } finally {
    console.log("finally");
  }
}
console.log(book());
== options
try\nfinally\nbooked
try\nbooked
try\nbooked\nfinally
== output
try
finally
booked
== why
`finally` runs however the `try` is left: normally, by `return` or by an error. It runs before the caller receives the value.
@end

@predict js Now finally has a return of its own
function save() {
  try {
    throw new Error("disk full");
  } finally {
    return "saved";
  }
}
console.log(save());
== options
saved
an uncaught "disk full"
undefined
== output
saved
== why
The error was on its way out. `finally` ran first, and its `return` replaced the throw, so the error is gone and the caller hears "saved". Never `return` or `throw` from `finally`.
@end

@code js Catch only the expected case
`parseQty(text)` is given and throws `BadInput` for bad text. Write `qtyOrDefault(text, parse)`: return `parse(text)`, or `1` if it threw `BadInput`. Any other error must reach the caller.
== starter
class BadInput extends Error {}

function parseQty(text) {
  const n = Number(text);
  if (!Number.isInteger(n) || n < 1) throw new BadInput(`Not a quantity: ${text}`);
  return n;
}

function qtyOrDefault(text, parse) {
  return parse(text);
}
== solution
class BadInput extends Error {}

function parseQty(text) {
  const n = Number(text);
  if (!Number.isInteger(n) || n < 1) throw new BadInput(`Not a quantity: ${text}`);
  return n;
}

function qtyOrDefault(text, parse) {
  try {
    return parse(text);
  } catch (err) {
    if (err instanceof BadInput) return 1;
    throw err;
  }
}
== tests
check("good text", qtyOrDefault("3", parseQty), 3);
check("bad text falls back", qtyOrDefault("lots", parseQty), 1);
let seen = "";
try { qtyOrDefault("3", () => { throw new TypeError("bug"); }); } catch (e) { seen = e.message; }
check("a bug is not swallowed", seen, "bug");
== wrong
class BadInput extends Error {}
function parseQty(text) { const n = Number(text); if (!Number.isInteger(n) || n < 1) throw new BadInput("no"); return n; }
function qtyOrDefault(text, parse) {
  try { return parse(text); } catch { return 1; }
}
== hint
Catch the error, look at what it is, and `throw` it again if it isn't yours.
== hint
`if (err instanceof BadInput) return 1; throw err;`
== why
Rethrowing passes on the same object with the same stack, so the bug is still reported where it happened.
@end

## Keep the cause

A low-level message such as "Unexpected token" doesn't say what the program was trying to do. You can throw a clearer error and attach the original as `cause`: `new Error("Could not load", { cause: err })`.

@code js Say what was being done
`loadBooking(json)` returns the parsed booking. If parsing fails, throw a `BookingError` with the message `"Could not read booking"` and the original error as its `cause`. A booking without a `guest` is also a `BookingError`, with the message `"Booking has no guest"`. That includes the text `"null"`, which parses fine.
== starter
class BookingError extends Error {}

function loadBooking(json) {
  return JSON.parse(json);
}
== solution
class BookingError extends Error {
  constructor(message, options) {
    super(message, options);
    this.name = "BookingError";
  }
}

function loadBooking(json) {
  let data;
  try {
    data = JSON.parse(json);
  } catch (err) {
    throw new BookingError("Could not read booking", { cause: err });
  }
  if (!data?.guest) throw new BookingError("Booking has no guest");
  return data;
}
== tests
check("a good booking", loadBooking('{"guest":"Ines"}'), { guest: "Ines" });
const caught = (s) => { try { loadBooking(s); return null; } catch (e) { return e; } };
const broken = caught("{oops");
check("broken JSON gives a BookingError", broken instanceof BookingError, true);
check("with a clear message", broken?.message, "Could not read booking");
check("and the original attached", broken?.cause instanceof SyntaxError, true);
check("a missing guest is refused", caught('{"table":4}')?.message, "Booking has no guest");
check("null is refused too", caught("null") instanceof BookingError, true);
== wrong
class BookingError extends Error {}
function loadBooking(json) {
  try {
    const data = JSON.parse(json);
    if (!data?.guest) throw new BookingError("Booking has no guest");
    return data;
  } catch (err) {
    throw new BookingError("Could not read booking", { cause: err });
  }
}
== hint
Put only `JSON.parse` inside the `try`. Check the guest after it.
== hint
The second argument of `Error` is `{ cause: err }`. A subclass with no constructor passes it on by itself. If you write one, use `super(message, options)`.
== why
A wide `try` catches your own "no guest" error and relabels it. Keep a `try` block around the one thing that can fail in the way you're handling.
@end

## A try watches a run, not a piece of text

A function written inside a `try` isn't protected by it. What matters is whether the `try` is still running when the function is **called**.

@predict js Saved for later
const later = [];
try {
  later.push(() => { throw new Error("boom"); });
} catch {
  console.log("A");
}
console.log("B");
try {
  later[0]();
} catch {
  console.log("C");
}
== output
B
C
== why
The first `try` only stored a function, and nothing threw. It was over before the function ran. `setTimeout(f)` works the same way: `f` runs later, when your `try` has long finished, so the `try` has to be inside `f`.
== step 2 3
| later = [a function]
Storing a function doesn't run it.
== step 7
| out: B
The first `try` statement is finished.
== step 8 9 10 11
| out: C
The call happens here, inside the second `try`.
@end

@code js Report every problem at once
A form should list all its mistakes together. `validate(form, checks)` calls every check with the form. A check throws `InvalidField` when its field is wrong. After **all** checks have run, throw one `FormError` whose `problems` is the list of messages. If there were none, return the form. Any other kind of error is a bug and must come straight out.
== starter
class InvalidField extends Error {}
class FormError extends Error {}

function validate(form, checks) {
  for (const check of checks) check(form);
  return form;
}
== solution
class InvalidField extends Error {}
class FormError extends Error {
  constructor(problems) {
    super(problems.join("; "));
    this.name = "FormError";
    this.problems = problems;
  }
}

function validate(form, checks) {
  const problems = [];
  for (const check of checks) {
    try {
      check(form);
    } catch (err) {
      if (!(err instanceof InvalidField)) throw err;
      problems.push(err.message);
    }
  }
  if (problems.length > 0) throw new FormError(problems);
  return form;
}
== tests
const hasName = (f) => { if (!f.name) throw new InvalidField("name is required"); };
const hasEmail = (f) => { if (!f.email?.includes("@")) throw new InvalidField("email needs an @"); };
const run = (f, list) => { try { return { value: validate(f, list) }; } catch (e) { return { error: e }; } };
const good = { name: "Ola", email: "ola@example.com" };
check("a good form comes back", run(good, [hasName, hasEmail]).value, good);
const bad = run({}, [hasName, hasEmail]).error;
check("a bad form throws a FormError", bad instanceof FormError, true);
check("with every problem in order", bad?.problems, ["name is required", "email needs an @"]);
check("and a useful name", bad?.name, "FormError");
const bug = new TypeError("oops");
check("a bug comes straight out", run({}, [hasName, () => { throw bug; }]).error === bug, true);
== wrong
class InvalidField extends Error {}
class FormError extends Error {
  constructor(problems) { super(problems.join("; ")); this.name = "FormError"; this.problems = problems; }
}
function validate(form, checks) {
  try {
    for (const check of checks) check(form);
  } catch (err) {
    if (!(err instanceof InvalidField)) throw err;
    throw new FormError([err.message]);
  }
  return form;
}
== wrong
class InvalidField extends Error {}
class FormError extends Error {
  constructor(problems) { super(problems.join("; ")); this.name = "FormError"; this.problems = problems; }
}
function validate(form, checks) {
  const problems = [];
  for (const check of checks) {
    try { check(form); } catch (err) { problems.push(err.message); }
  }
  if (problems.length > 0) throw new FormError(problems);
  return form;
}
== hint
Where must the `try` go so that one failed check doesn't stop the others?
== hint
Put the `try` inside the loop. Collect messages in an array, and throw after the loop.
== hint
`FormError` needs a constructor that takes the list, calls `super(...)` and sets `this.name` and `this.problems`.
== why
Where you put the `try` decides how much gets abandoned. Around the loop, the first problem ends everything. Inside it, each check fails on its own.
@end

For outcomes you expect, such as "no such user", returning a value like `null` is often clearer than throwing. Keep errors for things that shouldn't happen.

When an uncaught error is printed, read it from the top: the first line is the name and message, and the first `at` line under it is where the error was made. The lines below show who called whom.

```
TypeError: Cannot read properties of undefined (reading 'price')
    at lineTotal (cart.js:8:21)
    at cartTotal (cart.js:14:12)
```

@why Why one catch for everything
`try` and `catch` arrived in the third edition of the language, in 1999. Netscape proposed several `catch` blocks, each for its own kind of error, and Microsoft proposed one. The committee settled on one, plus `finally`, and put the others off.

So the sorting is yours to do, with `instanceof` inside the block. That's why a forgotten `throw err` swallows every kind of failure, including your own bugs. Any value can be thrown, which gives you freedom and means a `catch` can't be sure it received an `Error`.
@end

@deep Is this really an error?
`err instanceof Error` can say `false` for a real error made in another frame of a web page, which has its own `Error` class, and `true` for a fake object whose chain was set by hand. `Error.isError(value)`, new in the 2026 edition, asks whether the object was really built as an error. Browser support is still incomplete.

The `stack` property isn't part of the official language. Every major engine has it, and the exact text differs between them.
@end

@ask
? Should users see the error message?
No. Show them a message they can act on, and log the technical one with its stack and cause. A raw database error can also tell an attacker how your system is built.
? Is try slow?
A `try` that nothing throws from costs next to nothing in current engines. Creating and throwing errors costs more, so don't use them to steer an ordinary loop.
? How many try blocks does a program need?
Usually few, near the edges: one per request on a server, one per user action in a page, plus the places where you have a real fallback.
@end

@card When should you catch an error? :: When you can do something about it there: fall back, try again, tell the user or add context. Otherwise let it pass.
@card When does <code>finally</code> run? :: However the <code>try</code> is left: normally, by <code>return</code> or by an error.
@card What is <code>cause</code> for? :: Attaching the original error to a clearer one, so no evidence is lost.
