---
title: Errors on purpose
goal: Throw useful errors, catch only what you can handle and keep the original cause.
min: 12
needs: js/objects-classes
---
@predict js The function returns early. Does `finally` still run?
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
`finally` runs however the `try` is left: normally, by `return` or by an error. It runs before the caller receives the value. That makes it the place to unlock, close or hide a spinner.
@end

`throw` stops the current function, then every function that called it, until some `catch` takes the error. If none does, that piece of work fails and the error is reported.

Throw an `Error`, not a string. An `Error` carries a `message`, a `name` and a `stack` that says where it happened.

```js
class OutOfStockError extends Error {
  constructor(sku) {
    super(`${sku} is out of stock`);
    this.name = "OutOfStockError";
    this.sku = sku;
  }
}
```

A class of your own lets the caller tell cases apart with `instanceof`, and read fields such as `sku` without picking them out of the message.

The next one waits for a slow save. `await` pauses an `async` function until that work has finished, and throws if it failed. A later lesson covers both words.

@spot js Orders sometimes vanish without a trace. Which line is the reason?
== code
async function placeOrder(order) {
  try {
    await save(order);  ~~ Waiting inside try is right: failures will be caught.
  } catch (err) {
  } //!!
  return "Order placed";  ~~ Fine on its own, but only if saving worked.
}
== why
An empty `catch` throws the evidence away, and the function then reports success. Handle the error in a way the user can see, or don't catch it at all.
@end

The useful question at each `catch` is: **what can I do about this here?** Retry, use a default, show a message, or add context and pass it on. If the answer is nothing, let it go up. Most programs need only a few catches, near the edges: one per request on a server, one per user action in a page.

@quiz A settings file may be missing on first run. Which `catch` is right?
- `catch { return defaults; }` | This also hides a corrupt file, a permissions problem and your own typos.
+ Return defaults only for "not found", and `throw err` for anything else | Right. Handle the one case you expect. Everything else stays loud.
- `catch (err) { console.log(err); }` | The function carries on with `undefined` settings and fails somewhere else.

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
Rethrowing keeps the original stack, so the bug is still reported where it happened.
@end

## Keep the cause

Low-level errors are precise and useless: "Unexpected token". Wrap them in one that says what you were doing, and attach the original as `cause`.

@code js Say what was being done
`loadBooking(json)` should return the parsed booking. If parsing fails, throw a `BookingError` with the message `"Could not read booking"` and the original error as its `cause`. A booking without a `guest` is also a `BookingError`, with the message `"Booking has no guest"`. That includes text such as `"null"`, which parses fine.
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
The second argument of `Error` is `{ cause: err }`. A class with no constructor passes it on by itself. If you write one, use `super(message, options)`.
== why
A wide `try` catches your own "no guest" error and relabels it. Keep `try` blocks around the one thing that can fail in the way you're handling.
@end

@ask
? Should users see the error message?
No. Show a message they can act on, and log the technical one with its stack and cause. A raw database error can also leak details to an attacker.
? Why does my `try` miss an error in a `setTimeout`?
By the time the timer runs, the `try` block has finished. Put the `try` inside the callback. With promises, `await` the call inside `try`.
? Should functions throw or return a failure value?
Throw for things that shouldn't happen. For expected outcomes such as "not found" or "wrong password", returning a value makes the caller deal with it. The TypeScript line shows how to type that.
@end

@card When should you catch an error? :: When you can do something about it there: retry, fall back, tell the user or add context. Otherwise let it pass.
@card What is <code>cause</code> for? :: Attaching the original error to a clearer one, so no evidence is lost.
