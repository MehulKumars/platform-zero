---
title: Async, failures and overloads
goal: Type asynchronous work, expected failures and functions with more than one call shape.
min: 32
needs: ts/generics, ts/edges, js/async
---
@predict ts Someone forgot a keyword.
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
An `async` function always returns a promise, so calling `price()` gives a `Promise<number>`, a promise that will later hold a number. JavaScript would have joined it into `"[object Promise]1"`. The checker stops you before that.
@end

A promise's type says what it will hold: `Promise<string>`, `Promise<User[]>`, and `Promise<void>` for work with nothing to hand back. `await` takes one layer off, so awaiting a `Promise<number>` gives a `number`. In an `async` function you write the promise in the return type, and `return` the plain value.

`Promise.all` is where the types do some real work. Given separate promises in an array you write on the spot, it remembers which position holds what.

@walk ts Following two types through Promise.all
== code
declare function price(): Promise<number>;
declare function label(): Promise<string>;

const [cost, name] = await Promise.all([price(), label()]);
== step 4
| expr~: await Promise.all([price(), label()])
| expr~: await Promise.all([«Promise<number>», «Promise<string>»])
Each call is worked out first, from its declared return type. (`declare` describes a function that exists somewhere else.)
== step 4
| ask: What type does Promise.all return here? :: Promise<[number, string]> | Promise<(number \| string)[]> | [Promise<number>, Promise<string>]
| expr~: await «Promise<[number, string]>»
`Promise.all` returns one promise for a tuple: each input's awaited type, in the same position.
== step 4
| expr~: «[number, string]»
`await` removes the `Promise` layer.
== step 4
| cost = number
| name = string
Taking the tuple apart gives each name the type at its position.
@end

The type that means "what `await` would give" is `Awaited<T>`. With a function at hand, `Awaited<ReturnType<typeof price>>` is `number`.

@predict ts The two names were written in the wrong order.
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
`label()` comes first in the array, so the first name receives a `string`. Positions are tracked, and the mix-up is caught here rather than on a customer's receipt.
@end

## Failures you expect

A function's type describes what it returns. It says nothing about what it throws: `(id: string) => Promise<User>` might reject for ten reasons, and no caller is made to handle any of them. That's also why the value in `catch` is `unknown`.

For a failure that's a normal part of the job, such as a declined card or a full class, you can **return** it. Then it's in the type.

```ts
type Result<T> = { ok: true; value: T } | { ok: false; error: Error };
```

This is a union with a tag, `ok`, and it's generic, so it works for any kind of value.

@walk ts Narrowing a result
== code
function show(r: Result<number>): string {
  if (!r.ok) {
    return r.error.message;
  }
  return r.value.toFixed(2);
}
== step 1
| expr~: Result<number>
| expr~: { ok: true; value: «number» } | { ok: false; error: Error }
Put `number` where `T` was. `r` is one of these two, and nobody knows which yet. Only `ok` can be read, because only `ok` is in both.
== step 2 3
| expr~: r is { ok: false; error: Error }
Inside the `if`, `r.ok` is `false`. Only one member has that tag, so `r.error` is allowed.
== step 5
| ask: What can you read from r on this line? :: ok and value | ok, value and error | only ok
| expr~: r is { ok: true; value: number }
The `if` returned, so the failed case can't reach this line. What's left has a `value`.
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

## A response is unchecked data

`res.json()`, which reads the body of a `fetch` response, returns `Promise<any>`. `any` fits everywhere, so whatever you say the body is, the checker agrees.

Libraries often offer `getJson<Order>(url)`. Unless the function takes something that does the checking, such as a schema, the `<Order>` is only `as Order` written another way.

@spot ts This compiles, and one day `order.total.toFixed(2)` crashes on a server reply. Which line claimed too much?
== code
type Order = { id: string; total: number };

async function loadOrder(url: string): Promise<Order> {
  const res = await fetch(url);  ~~ Waits for the reply. Nothing is claimed about its contents.
  if (!res.ok) throw new Error(`HTTP ${res.status}`);  ~~ A good check: fetch doesn't reject for a 404 or a 500.
  const body: unknown = await res.json();  ~~ Writing unknown here is right. It stops any from spreading.
  return body as Order; //!!
}
== why
Nothing looked inside `body`. If the server sends `total` as text, the value travels on wearing the type `Order` until something treats it as a number. Run a guard or a schema on `body`, and throw or return a failed result when it doesn't match.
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

## One function, several call shapes

Sometimes the return type depends on which kind of argument arrived. A union in the parameter and a union in the result lose that link. **Overloads** keep it: you list the call shapes, then write one body underneath.

```ts
function parse(input: string): number;
function parse(input: string[]): number[];
function parse(input: string | string[]): number | number[] {
  return Array.isArray(input) ? input.map(Number) : Number(input);
}
```

@rule How a call to an overloaded function is checked
1. The signatures above the body are tried from top to bottom.
2. The first one that the arguments fit is used, and its return type is the result. So put the more particular signatures first.
3. The signature on the body itself can't be called. It only has to cover all the others.
4. A call that fits none of them is an error, even when the body could have handled it.
@end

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
Each signature is tried alone, and a `string | string[]` fits neither of them. The third line, which would accept it, is the body's signature and is hidden. Here the overloads were a mistake: both return `number`, so one signature with `x: string | string[]` says it all.
== step 7
| expr~: size(input), where input is string | string[]
The call inside `report` is the one to check. What do the signatures make of it?
== step 1
| expr~: does string | string[] fit string? «no»
The first signature. A `string[]` can't go where a `string` is expected.
== step 2
| expr~: does string | string[] fit string[]? «no»
The second signature. A `string` can't go there either.
== step 7
| expr~: «no signature left»
The body's signature isn't on the list of choices.
@end

@code ts One or many
`find(id)` gives one user or `undefined`. `find([ids])` gives the list of users that exist. Add overloads so each call gets the right type.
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
The checker doesn't prove that the body returns a list exactly when a list came in. The overloads are your promise, so test both shapes. When the two shapes share little, two functions with two names are often clearer.
@end

@why Why failures aren't in the types
Any line can throw: your code, a library, the language itself on reading a property of `undefined`. Listing all of that in a function's type isn't something TypeScript attempts, so it records returns only. A returned failure is data, and data is what the checker is good at.

The price of `Result` is that every caller writes a check, and passing a failure up takes a line at each level. Use it where the next caller has a real choice to make, and keep `throw` for the things nobody planned.
@end

## A note for later

When you reach React, a component's props are typed like any other function's parameter. Nothing new is needed:

```tsx
type Props = { seats: number; onChange: (next: number) => void };

function Picker({ seats, onChange }: Props) {
  return <button onClick={() => onChange(seats + 1)}>{seats}</button>;
}
```

@ask
? Should I annotate return types?
For exported functions, yes. It keeps your promise to callers stable and puts a mistake's error inside the function instead of far away. For small local functions, inference is fine.
? Does `Promise<T>` say anything about failure?
No. It names the success value only. A rejection can carry anything, which is why `catch` gives you `unknown`.
? Is there a library for `Result`?
Several. The few lines above are enough to start with, and a team that agrees on one shape gets most of the benefit.
@end

@card Why return a result instead of throwing? :: The failure shows in the type, so the caller has to deal with it. A throw never shows.
@card What does <code>res.json()</code> give you? :: A promise of <code>any</code>. Treat it as <code>unknown</code> and check it.
@card Which signatures of an overloaded function can be called? :: Only the ones without a body, tried from top to bottom.
