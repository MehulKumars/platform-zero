---
title: Async, failures and overloads
goal: Type asynchronous work, expected failures and functions with more than one call shape.
min: 20
v: 2
needs: ts/generics, ts/edges, js/async
---
A café's till works out a receipt. The price comes from another computer, so it takes a moment to arrive. Someone forgot one keyword.

@predict ts What happens?
async function price(): Promise<number> {
  return 4;
}
const total = price() + 1;
console.log(total);
== options
5
[object Promise]1
Type error: Operator '+' cannot be applied to types 'Promise<number>' and '1'.
== output
Type error: Operator '+' cannot be applied to types 'Promise<number>' and '1'.
== why
An `async` function always returns a promise, so `price()` gives a `Promise<number>`, a promise that will later hold a number. JavaScript would have glued it into `"[object Promise]1"`. The checker stops you first.
@end

## A promise says what it will hold

A promise's type names the value inside: `Promise<string>`, `Promise<User[]>`, or `Promise<void>` for work with nothing to hand back. `await` takes that one layer off.

@pic await takes off the layer
<svg viewBox="0 0 460 140">
  <rect class="box" x="10" y="20" width="190" height="90" rx="14"/>
  <text class="code" x="105" y="48">Promise</text>
  <rect class="main" x="50" y="60" width="110" height="38" rx="8"/>
  <text class="code" x="105" y="85">number</text>
  <path d="M208 65h100"/>
  <path class="solid" d="M308 58l12 7-12 7z"/>
  <text class="code" x="260" y="50">await</text>
  <rect class="main" x="340" y="46" width="110" height="38" rx="8"/>
  <text class="code" x="395" y="71">number</text>
</svg>
== alt
A promise holding a number, and after await just the number.
@end

In an `async` function you write the promise in the return type, and `return` the plain value.

### Several at once

`Promise.all` remembers which position holds what, when you write the array on the spot.

@walk ts Two types through Promise.all
== code
declare function price(): Promise<number>;
declare function label(): Promise<string>;

const [cost, name] = await Promise.all([price(), label()]);
== step 4
| expr~: await Promise.all([price(), label()])
| expr~: await Promise.all([«Promise<number>», «Promise<string>»])
Each call gives the promise in its return type. `declare` describes a function that's written somewhere else.
== step 4
| ask: What does Promise.all give here? :: Promise<[number, string]> | Promise<(number \| string)[]> | [Promise<number>, Promise<string>]
| expr~: await «Promise<[number, string]>»
One promise for a tuple, with each value in the same position.
== step 4
| expr~: «[number, string]»
`await` removes the `Promise` layer.
== step 4
| cost = number
| name = string
Taking the tuple apart gives each name its position's type.
@end

@predict ts The two calls are in the wrong order.
async function price(): Promise<number> { return 4; }
async function label(): Promise<string> { return "tea"; }

async function receipt() {
  const [cost, name] = await Promise.all([label(), price()]);
  console.log(cost.toFixed(2), name);
}
receipt();
== options
4.00 tea
Type error: Property 'toFixed' does not exist on type 'string'. Did you mean 'fixed'?
Type error: Property 'toFixed' does not exist on type 'string | number'.
== output
Type error: Property 'toFixed' does not exist on type 'string'. Did you mean 'fixed'?
== why
`label()` comes first in the array, so the first name receives a `string`. The mix-up is caught here and not on a customer's receipt.
@end

## Put failures in the type

A function's type describes what it returns. It says nothing about what it throws, so no caller is made to handle anything. That's also why the value in `catch` is `unknown`.

A declined card or a full class is a normal part of the job. For failures like that, you can **return** the failure. Then it's in the type.

```ts
type Result<T> = { ok: true; value: T } | { ok: false; error: Error };
```

@pic Two ways out of one function
<svg viewBox="0 0 460 160">
  <rect class="box" x="10" y="55" width="120" height="50" rx="10"/>
  <text class="code" x="70" y="86">pay()</text>
  <path d="M136 72l100-36M136 88l100 36"/>
  <rect class="good" x="240" y="12" width="210" height="52" rx="10"/>
  <text class="code" x="345" y="44">ok: true, value</text>
  <rect class="bad" x="240" y="96" width="210" height="52" rx="10"/>
  <text class="code" x="345" y="128">ok: false, error</text>
</svg>
== alt
The function returns either a result with ok true and a value, or a result with ok false and an error.
@end

This is a union with a tag, `ok`, and it's generic, so it works for any value.

@walk ts Narrowing a result
== code
function show(r: Result<number>): string {
  if (!r.ok) {
    return r.error.message;
  }
  return r.value.toFixed(2);
}
== step 1
| r: type = { ok: true; value: number } | { ok: false; error: Error }
Put `number` where `T` was. Only `ok` can be read now, since it's the only property in both.
== step 2 3
| r: type = { ok: false; error: Error }
Inside the `if`, `ok` is `false`. Only one member has that tag, so `r.error` is allowed.
== step 5
| ask: What can you read from r here? :: ok and value | ok, value and error | only ok
| r: type = { ok: true; value: number }
The `if` returned, so the failed case can't reach this line.
@end

@code ts Turn a throw into a value
Write `attempt(run)`. It awaits `run()` and resolves to `{ ok: true, value }`, or to `{ ok: false, error }` where `error` is always an `Error`. The value's type must follow from `run`.
== starter
type Result<T> = { ok: true; value: T } | { ok: false; error: Error };

async function attempt(run: () => Promise<any>): Promise<any> {
  return await run();
}
== solution
type Result<T> = { ok: true; value: T } | { ok: false; error: Error };

async function attempt<T>(run: () => Promise<T>): Promise<Result<T>> {
  try {
    return { ok: true, value: await run() };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err : new Error(String(err)) };
  }
}
== tests
export {};
const good = await attempt(async () => 42);
typeIs<Equal<typeof good, Result<number>>>();
check("success", good, { ok: true, value: 42 });
const bad = await attempt(async (): Promise<string> => { throw "offline"; });
check("failure", bad.ok, false);
check("a thrown string becomes an Error", !bad.ok && bad.error instanceof Error && bad.error.message, "offline");
const misuse = () => {
  // @ts-expect-error: check ok before reading value
  good.value.toFixed();
};
== wrong
type Result<T> = { ok: true; value: T } | { ok: false; error: Error };
async function attempt<T>(run: () => Promise<T>): Promise<Result<T>> {
  try {
    return { ok: true, value: await run() };
  } catch (err) {
    return { ok: false, error: err as Error };
  }
}
== hint
Make it generic in `T`, the type `run` resolves to, and return `Promise<Result<T>>`.
== hint
In `catch`, check `err instanceof Error` and wrap anything else with `new Error(String(err))`.
== why
The caller can't reach `value` without testing `ok` first. `err as Error` would satisfy the checker and hand a plain string to code that reads `.message`. Keep `throw` for bugs, and return a result for outcomes the caller has to deal with.
@end

## A reply is unchecked data

`fetch` asks another computer for data. `res.json()` reads the body of the reply, and its type is `Promise<any>`. `any` fits everywhere, so whatever you say the body is, the checker agrees.

@flow Where the types stop
== between Your code | Server
== steps
1 > 2 fetch("/orders/7")
2 > 1 a reply, as text
1 . res.json() gives any
1 . your check gives Order
== note
Nothing promises that the server sends what you expect.
@end

A helper such as `getJson<Order>(url)` looks safe. Unless it takes something that does the checking, such as a schema, `<Order>` is only `as Order` written another way.

@spot ts `loadOrder` compiles, and one day `order.total.toFixed(2)` crashes on a server reply. Which line claimed too much?
== code
type Order = { id: string; total: number };

async function loadOrder(url: string): Promise<Order> {
  const res = await fetch(url);  ~~ Waits for the reply. Nothing is claimed about its contents.
  if (!res.ok) throw new Error(`HTTP ${res.status}`);  ~~ A good check: fetch doesn't reject for a 404 or a 500.
  const body: unknown = await res.json();  ~~ Writing unknown here is right. It stops any from spreading.
  return body as Order; //!!
}
== why
Nothing looked inside `body`. If the server sends `total` as text, it travels on wearing the type `Order`. Run a guard or a schema on `body`, and throw or return a failed result when it doesn't match.
@end

## One function, two call shapes

Sometimes the type of the result depends on the type of the argument. A union in both places loses that link. **Overloads** keep it: you list the call shapes, then write one body.

```ts
function parse(input: string): number;
function parse(input: string[]): number[];
function parse(input: string | string[]): number | number[] {
  return Array.isArray(input) ? input.map(Number) : Number(input);
}
```

@rule How a call is checked
1. The signatures above the body are tried from top to bottom.
2. The first that fits gives the result's type, so put the more particular ones first.
3. The signature on the body can't be called. It only has to cover the others.
@end

@word overload, overloads :: Several call signatures listed above one function body, one for each way of calling it.

@predict ts The body handles strings and arrays. What about a value that may be either?
function size(x: string): number;
function size(x: string[]): number;
function size(x: string | string[]): number {
  return x.length;
}
function report(input: string | string[]) {
  return size(input);
}
console.log(report("four"));
== options
4
Type error: No overload matches this call.
== output
Type error: No overload matches this call.
== why
Each signature is tried alone, and `string | string[]` fits neither. The third line would accept it, but it's the body's signature and is hidden. Both return `number`, so one signature with a union was enough here.
== step 7
| expr~: size(input), where input is string | string[]
This is the call to check.
== step 1
| expr~: does string | string[] fit string? «no»
A `string[]` can't go where a `string` is expected.
== step 2
| expr~: does string | string[] fit string[]? «no»
A `string` can't go there either.
== step 7
| expr~: «no signature left»
The body's signature isn't on the list of choices.
@end

@code ts One or many
`find(id)` gives one user or `undefined`. `find([ids])` gives the array of users that exist. Add overloads so each call gets the right type.
== starter
type User = { id: number; name: string };
const users: User[] = [{ id: 1, name: "Asha" }, { id: 2, name: "Ben" }];

function find(id: number | number[]): any {
  if (Array.isArray(id)) return users.filter((u) => id.includes(u.id));
  return users.find((u) => u.id === id);
}
== solution
type User = { id: number; name: string };
const users: User[] = [{ id: 1, name: "Asha" }, { id: 2, name: "Ben" }];

function find(id: number): User | undefined;
function find(ids: number[]): User[];
function find(id: number | number[]): User | User[] | undefined {
  if (Array.isArray(id)) return users.filter((u) => id.includes(u.id));
  return users.find((u) => u.id === id);
}
== tests
const one = find(1);
typeIs<Equal<typeof one, User | undefined>>();
const many = find([2, 9]);
typeIs<Equal<typeof many, User[]>>();
check("one", one?.name, "Asha");
check("many", many.map((u) => u.name), ["Ben"]);
== wrong
type User = { id: number; name: string };
const users: User[] = [{ id: 1, name: "Asha" }, { id: 2, name: "Ben" }];
function find(id: number | number[]): User | User[] | undefined {
  if (Array.isArray(id)) return users.filter((u) => id.includes(u.id));
  return users.find((u) => u.id === id);
}
== hint
Write two signatures without bodies above the function.
== hint
`function find(id: number): User | undefined;` and `function find(ids: number[]): User[];`
== why
The checker doesn't prove that the body returns an array exactly when an array came in. The overloads are your promise, so test both shapes. When the two share little, two functions with two names are often clearer.
@end

## On your own

A booking app calls a service that's sometimes busy. Before giving up, it should try a few more times.

@flow Three tries at most
== between retry | Service
== steps
1 > 2 run()
2 > 1 busy
1 > 2 run() again
2 > 1 seated
1 . gives { ok: true }

@end

@code ts Try again, then report
Write `retry(run, times)`. It calls `run` until it succeeds, at most `times` times, one after another. It resolves to a `Result`: the first success, or a failure holding the last error. It never rejects.
== starter
type Result<T> = { ok: true; value: T } | { ok: false; error: Error };

async function retry(run: () => Promise<any>, times: number): Promise<any> {
  return run();
}
== solution
type Result<T> = { ok: true; value: T } | { ok: false; error: Error };

async function retry<T>(run: () => Promise<T>, times: number): Promise<Result<T>> {
  let error = new Error("never tried");
  for (let i = 0; i < times; i++) {
    try {
      return { ok: true, value: await run() };
    } catch (err) {
      error = err instanceof Error ? err : new Error(String(err));
    }
  }
  return { ok: false, error };
}
== tests
export {};
let calls = 0;
const flaky = async () => { calls++; if (calls < 3) throw new Error(`busy ${calls}`); return "seated"; };
const good = await retry(flaky, 5);
typeIs<Equal<typeof good, Result<string>>>();
check("gives the first success", good, { ok: true, value: "seated" });
check("and stops there", calls, 3);
calls = 0;
const bad = await retry(async (): Promise<number> => { calls++; throw new Error(`busy ${calls}`); }, 3);
check("tries exactly as often as allowed", calls, 3);
check("keeps the last error", !bad.ok && bad.error.message, "busy 3");
let running = 0, most = 0;
await retry(async () => { most = Math.max(most, ++running); await null; running--; throw "no"; }, 3);
check("one attempt at a time", most, 1);
== wrong
type Result<T> = { ok: true; value: T } | { ok: false; error: Error };
async function retry<T>(run: () => Promise<T>, times: number): Promise<Result<T>> {
  let error = new Error("never tried");
  for (let i = 0; i < times; i++) {
    try {
      return run().then((value) => ({ ok: true, value }));
    } catch (err) {
      error = err instanceof Error ? err : new Error(String(err));
    }
  }
  return { ok: false, error };
}
== wrong
type Result<T> = { ok: true; value: T } | { ok: false; error: Error };
async function retry<T>(run: () => Promise<T>, times: number): Promise<Result<T>> {
  let error = new Error("never tried");
  for (let i = 0; i <= times; i++) {
    try {
      return { ok: true, value: await run() };
    } catch (err) {
      error = err instanceof Error ? err : new Error(String(err));
    }
  }
  return { ok: false, error };
}
== hint
A `for` loop with `try` inside. Returning from the `try` ends the loop.
== hint
Keep the last error in a variable declared outside the loop.
== hint
Write `await run()` inside the `try`. Without `await`, the rejection happens after you've left the `try`, and `catch` never sees it.
== why
The return type now tells every caller that this can fail, and the checker makes them look at `ok`.
@end

@why Why failures aren't in the types
Any line can throw: your code, a package, or the language itself when you read a property of `undefined`. TypeScript doesn't try to list all of that, so it records returns only. A returned failure is data, and data is what the checker is good at. The price is a check at every caller, so use `Result` where the caller has a real choice to make.
@end

@ask
? Does `Promise<T>` say anything about failure?
No. It names the success value only. A rejection can carry anything, which is why `catch` gives you `unknown`.
? Result or `throw`?
"I return a result for failures the caller should decide about, such as a declined card. I throw for bugs." Give one example of each.
? Should I annotate return types?
For functions other files use, yes. It keeps your promise to callers stable and puts a mistake's error inside the function.
@end

@card Why return a result instead of throwing? :: The failure shows in the type, so the caller has to deal with it. A throw never shows.
@card What does <code>res.json()</code> give you? :: A promise of <code>any</code>. Treat it as <code>unknown</code> and check it.
@card Which signatures of an overloaded function can be called? :: Only the ones without a body, tried from top to bottom.
