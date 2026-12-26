---
title: Errors on purpose
goal: Throw useful errors, catch only what you can handle and keep the original cause.
min: 20
v: 2
needs: js/objects-classes
---
A shop's till charges a card, then sends a receipt. When the card is declined, no receipt may go out, and the next customer still needs serving.

@predict js The card is declined. Which lines print?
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
`throw` stops `charge` at once. `checkout` called it, so `checkout` stops too. The `catch` takes the error, and the program carries on below.
@end

@anatomy js Trying, and catching
try {
  checkout();
} catch (err) {
  console.log(err.message);
}
== part try :: Try | Run this block and watch it.
== part checkout() :: Risky call | Something in here may throw.
== part catch :: Catch | Runs only if something was thrown.
== part err :: The error | The thrown value, under a name you choose.
@end

@word ~throw, throws, thrown, throwing :: To stop what's running and hand an error to whoever can deal with it, as in `throw new Error("card declined")`.

## A throw leaves every call

When a line throws, its function stops and returns nothing. JavaScript then looks for a `try` around it. If there's none, it looks around the line that called the function, and so on down the call stack.

@pic The error falls down the stack to a catch
<svg viewBox="0 0 460 190">
  <rect class="bad" x="90" y="10" width="200" height="44" rx="8"/>
  <text class="code" x="190" y="37">price throws</text>
  <rect class="box" x="90" y="70" width="200" height="44" rx="8"/>
  <text class="code" x="190" y="97">line</text>
  <rect class="good" x="90" y="130" width="200" height="44" rx="8"/>
  <text class="code" x="190" y="157">receipt: catch</text>
  <path d="M320 32V140"/>
  <path class="solid" d="M320 150l-7-10h14z"/>
  <text class="start soft" x="338" y="96">unwinding</text>
</svg>
== alt
price throws, line has no try, and receipt catches. The calls above the catch are dropped.
@end

@word ~unwinding :: Dropping the calls on the stack one by one until a `catch` is found.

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
== step 8 5
| row Call stack: receipt | line | price
For the first item, `receipt` calls `line`, which calls `price`.
== step 3
| row Call stack: receipt
| out: EUR 4
Both return normally.
== step 2
| row Call stack: receipt | line | price
| ask: The next item is "?". What still runs? :: The catch block, then done | The third item, then done | Nothing more
Neither `price` nor `line` has a `try`.
== step 9 10
| row Call stack: receipt
| out: no price
`price` and `line` are dropped from the stack. `receipt` has a `try` around the call, so its `catch` runs.
== step 12
| out: done
The loop was inside the `try`, so it was abandoned. `"9"` is never read.
@end

An error that no `try` catches is **uncaught**. The program's run stops there and the error is reported.

## What an error carries

An `Error` has a `name`, a `message` and a `stack`, which is text listing the calls that were running when it was made.

| Kind | Raised when |
|---|---|
| `TypeError` | a value is the wrong kind, such as reading a property of `null` |
| `ReferenceError` | a name doesn't exist, or isn't ready yet |
| `RangeError` | a number is outside what's allowed |
| `SyntaxError` | text can't be read as code or as data |
| `Error` | the general one, which your own errors build on |

Here are four ways to fail. `new Array(-1)` asks for a list with minus one places. **JSON** is a text format for data, and `JSON.parse` turns such text into a value. Each function is saved in a list and run later with `attempt()`.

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
Each function runs inside the `try`, one per round. The loop is **outside** it, so one failure doesn't end the loop.
@end

### Your own kind

`throw` accepts any value, but a string has no `stack`, so nobody can see where it came from. Throw `Error` objects. To let callers tell your failures apart, extend `Error`. A caller can then ask `instanceof OutOfStockError` and read `sku`.

@see js A class for one kind of failure
class OutOfStockError extends Error {
  constructor(sku) {
    super(`${sku} is out of stock`);
    this.name = "OutOfStockError";
    this.sku = sku;
  }
}
const err = new OutOfStockError("A7");
console.log(err.name, err.sku);
console.log(err.message);
== output
OutOfStockError A7
A7 is out of stock
@end

### Reading a report

@pic Read an uncaught error from the top
<svg viewBox="0 0 460 140">
  <rect class="mark" x="10" y="10" width="440" height="36" rx="6"/>
  <text class="start code" x="22" y="33">TypeError: reading 'price'</text>
  <rect class="box" x="10" y="54" width="440" height="36" rx="6"/>
  <text class="start code" x="22" y="77">at lineTotal (cart.js:8)</text>
  <rect class="box" x="10" y="98" width="440" height="36" rx="6"/>
  <text class="start code" x="22" y="121">at cartTotal (cart.js:14)</text>
  <text class="end soft" x="438" y="33">what</text>
  <text class="end soft" x="438" y="77">where</text>
  <text class="end soft" x="438" y="121">who called</text>
</svg>
== alt
The first line names the error, the second says where it was made, and the lines below say who called whom.
@end

## Catch only what you can handle

At each `catch`, ask what you can do about the problem **here**: use a default, try another way, tell the user, or add information and pass it on. If the answer is nothing, don't catch it.

@pic Three answers to a caught error
<svg viewBox="0 0 460 190">
  <rect class="mark" x="130" y="10" width="200" height="44" rx="8"/>
  <text class="code" x="230" y="38">catch (err)</text>
  <path d="M180 54L85 112M230 54V112M280 54L375 112"/>
  <rect class="good" x="10" y="114" width="140" height="66" rx="8"/>
  <text x="80" y="141">handle it</text>
  <text x="80" y="165">a default</text>
  <rect class="good" x="160" y="114" width="140" height="66" rx="8"/>
  <text x="230" y="141">add context</text>
  <text x="230" y="165">and rethrow</text>
  <rect class="good" x="310" y="114" width="140" height="66" rx="8"/>
  <text x="380" y="141">not yours:</text>
  <text x="380" y="165">rethrow</text>
</svg>
== alt
From a catch you can handle the error, add information and throw it again, or rethrow it unchanged.
@end

@spot js Orders vanish without a trace. Which line is the reason?
== code
function placeOrder(order, save) {
  try {
    save(order);  ~~ saving inside try is right, a failure will be caught
  } catch (err) {
  } //!!
  return "Order placed";  ~~ fine on its own, but only if saving worked
}
== why
An empty `catch` throws the evidence away, and the function then reports success.
@end

Throwing a caught error again is called **rethrowing**. It's how you handle the one case you expect and let everything else through.

@code js Catch only the expected case
`parseQty(text)` is given. `Number.isInteger(n)` asks whether `n` is a whole number. `parseQty` throws `BadInput` for bad text. Write `qtyOrDefault(text, parse)`. It returns `parse(text)`, or `1` if that threw `BadInput`. Any other error must reach the caller.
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

## Finally, and the cause

A `finally` block follows `try` or `catch`. It's for cleanup that must happen either way, such as closing something.

@pic Every way out goes through finally
<svg viewBox="0 0 460 170">
  <rect class="box" x="10" y="10" width="130" height="44" rx="8"/>
  <text x="75" y="38">normal end</text>
  <rect class="box" x="165" y="10" width="130" height="44" rx="8"/>
  <text x="230" y="38">return</text>
  <rect class="bad" x="320" y="10" width="130" height="44" rx="8"/>
  <text x="385" y="38">throw</text>
  <path d="M75 54L180 108M230 54V108M385 54L280 108"/>
  <rect class="main" x="130" y="110" width="200" height="50" rx="8"/>
  <text class="code" x="230" y="141">finally</text>
</svg>
== alt
A normal end, a return and a throw all pass through the finally block.
@end

@predict js The function returns early. Does finally run?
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
`finally` runs however the `try` is left: normally, by `return` or by an error. It runs before the caller gets the value.
@end

A `return` or `throw` inside `finally` replaces whatever was on its way out, including an error. Don't write one there.

### Keep the original

"Unexpected character" doesn't say what the program was doing. You can throw a clearer error and attach the old one as its `cause`, like `new Error("Could not load", { cause: err })`.

@code js Say what was being done
`loadBooking(json)` returns the parsed booking. If parsing fails, throw a `BookingError` with the message `"Could not read booking"` and the original error as its `cause`.

A booking without a `guest` is also a `BookingError`, with the message `"Booking has no guest"`. That includes the text `"null"`, which parses fine.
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
The second argument of `Error` is `{ cause: err }`. A subclass with no constructor passes it on by itself.
== why
A wide `try` catches your own "no guest" error and relabels it. Keep a `try` around the one thing that can fail in the way you're handling.
@end

## Put the try in the right place

A function written inside a `try` isn't protected by it. What matters is whether the `try` is still running when the function is **called**.

@walk js A function saved for later
== code
let later;
try {
  later = () => { throw new Error("boom"); };
} catch {
  console.log("A");
}
try {
  later();
} catch {
  console.log("C");
}
== step 3
| later = a function
Storing a function doesn't run it, so nothing is thrown. This `try` ends quietly.
== step 8
| ask: Which catch will run? :: The second | The first | Neither
The call happens here.
== step 10
| out: C
The second `try` is the one that's running. A `catch` may leave out the name, as these do.
@end

The same goes for `setTimeout(f)`: `f` runs later, so the `try` has to be inside `f`.

@code js Report every problem at once
A form should list all its mistakes together. `validate(form, checks)` calls every check with the form, and a check throws `InvalidField` when its field is wrong.

After **all** checks have run, throw one `FormError` whose `problems` is the list of messages. If there were none, return the form. Any other error is a bug and must come straight out.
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

For outcomes you expect, such as "no such user", returning `null` is often clearer than throwing.

@deep Is this really an error?
`err instanceof Error` can say `false` for a real error made in another frame of a web page, which has its own `Error` class. It can say `true` for a fake object whose chain was set by hand. `Error.isError(value)`, new in the 2026 edition of the language, asks whether the object was really built as an error. Browser support is still incomplete.

The `stack` property isn't part of the official language. Every major engine has it, and the exact text differs between them.
@end

@why Why one catch for everything
`try` and `catch` arrived in the third edition of the language, in 1999. Netscape proposed several `catch` blocks, each for its own kind of error, and Microsoft proposed one. The committee settled on one, plus `finally`.

So the sorting is yours to do, with `instanceof` inside the block. That's why a forgotten `throw err` swallows every kind of failure, including your own bugs.
@end

@ask
? Should users see the error message?
No. Show them a message they can act on, and log the technical one with its stack and cause. A raw error from your stored data can also tell an attacker how your system is built.
? Is `try` slow?
A `try` that nothing throws from costs next to nothing in current engines. Creating and throwing errors costs more, so don't use them to steer an ordinary loop.
? An interviewer asks how you handle errors. What do I say?
Say where you catch and why: near the edges, such as once for each thing a user does, plus places with a real backup plan. Everything else passes through, with its cause kept.
@end

@card When should you catch an error? :: When you can do something about it there: fall back, try again, tell the user or add context. Otherwise let it pass.
@card When does <code>finally</code> run? :: However the <code>try</code> is left: normally, by <code>return</code> or by an error.
@card What is <code>cause</code> for? :: Attaching the original error to a clearer one, so no evidence is lost.
