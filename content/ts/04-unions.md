---
title: Unions and narrowing
goal: Model "one of these" and prove which one you have.
min: 30
needs: ts/shapes
---
Here's a type many apps start with, for data fetched from a server.

```ts
type Fetch = { loading: boolean; data?: string; error?: string };
```

@quiz Which of these objects does the type allow? Choose all.
+ `{ loading: true, data: "42", error: "timeout" }` | Allowed. Still loading, finished and failed, all at once.
+ `{ loading: false }` | Allowed. Not loading, and nothing to show and no reason why.
+ `{ loading: false, data: "42" }` | Allowed, and this one makes sense.
- `{ data: "42" }` | `loading` is required, so this is refused.
@end

Three independent properties give eight combinations, and only three of them happen. Every screen that reads this object has to guess what the other five mean. A **union** lets you list only the real cases.

## One of these

`A | B` is a value that's either an `A` or a `B`. Before you know which, you may use only what **both** offer.

```ts
function show(id: string | number) {
  id.toString();      // fine, both have it
  id.toUpperCase();   // error: number has no toUpperCase
}
```

A union of literal types is a list of allowed values, such as `"placed" | "shipped"`.

To use more, you test which case you have, with ordinary JavaScript. The checker follows your `if`, and inside it gives the variable a smaller type. This is **narrowing**.

@rule Tests that narrow
| Test | What's left when it's true | Watch out |
|---|---|---|
| `typeof x === "string"` | strings | `typeof null` and arrays give `"object"` |
| `x` alone (truthiness) | not `null` or `undefined` | also drops `false`, `""`, `0` and `NaN` |
| `x === "done"` | that value | |
| `x == null` | `null` or `undefined` | `== null` is true for both |
| `"bark" in x` | types that have `bark` | a type with optional `bark?` stays in both branches |
| `x instanceof Date` | objects made by that class | |
| `Array.isArray(x)` | arrays | the test to use for arrays |

After an `if` that returns or throws, the rest of the function has what's left. Assigning a value narrows too: after `id = 7`, `id` is a `number` until it's assigned again.
@end

@walk ts Narrowing, line by line
== code
function count(input: string | string[] | null): number {
  if (input === null) return 0;
  if (typeof input === "string") {
    return 1;
  }
  return input.length;
}
== step 1
| input: type = string | string[] | null
On entry it could be any of three things.
== step 2
| input: type = string | string[]
If it was `null`, the function has already returned. Below this line, `null` is gone.
== step 3
| input: type here = string
Inside the `if`, only strings pass `typeof`.
== step 6
| ask: What type is left on the last line? :: string[] | string | string[] | never
| input: type = string[]
Strings returned on line 4. Only the array remains, so `.length` counts items.
@end

@predict ts What does this print?
function size(x: string | string[]): number {
  if (typeof x === "object") return x.length;
  return 1;
}
console.log(size("hello"), size(["a", "b"]));
== options
1 2
5 2
Type error: Property 'length' does not exist on type 'object'.
== output
1 2
== why
`typeof` an array is `"object"`, and in this union the only object is the array, so `x` narrows to `string[]`. `Array.isArray(x)` says what you mean, and keeps working if a plain object joins the union later.
@end

@spot ts The stock count 0 is a real answer, and this function reports it as unknown. Which line?
== code
function stockLabel(stock: number | undefined): string {  ~~ undefined means nobody counted yet. The type is honest.
  if (!stock) return "unknown"; //!!
  return `${stock} left`;  ~~ By here stock is a number.
}
console.log(stockLabel(0));  ~~ Calling it with 0 is perfectly valid.
== why
`!stock` is true for `undefined` and also for `0`. The types are fine either way, so the checker says nothing. Write `stock === undefined`. The same trap catches the empty string.
@end

## Tag your cases

For objects, give every case a property with the same name and a different literal value, the **tag**. This is a **discriminated union**.

```ts
type Fetch =
  | { state: "loading" }
  | { state: "done"; data: string }
  | { state: "failed"; error: string };
```

`data` exists only when `state` is `"done"`, so a loading object with data can't be written. Testing the tag narrows the whole object.

When every case has been handled, the value left over has type `never`, the type with no values. Nothing can be assigned **to** `never` except `never`, while `never` can be assigned to anything.

That gives a useful trap. In the `default` of a `switch`, write `const unreachable: never = r;`. It compiles only while every case is handled. Add a fourth state to the type, and this line turns red in every function that forgot it. This is called an **exhaustiveness check**.

The same trap fits in a small function that accepts only `never`, so you can reuse it. It also throws, in case data that breaks the type turns up while the program runs.

```ts
function assertNever(value: never): never {
  throw new Error("Unhandled case");
}
```

@code ts Draw the screen
Return `"Loading"`, `"Got: <data>"` or `"Failed: <error>"`. Use `assertNever` so the checker complains if someone adds a fourth state and forgets this function. If an unknown state arrives anyway at run time, the function should throw.
== starter
type Req =
  | { state: "loading" }
  | { state: "done"; data: string }
  | { state: "failed"; error: string };

function assertNever(value: never): never {
  throw new Error("Unhandled case");
}

function view(r: Req): string {
  return "Got: " + r.data;
}
== solution
type Req =
  | { state: "loading" }
  | { state: "done"; data: string }
  | { state: "failed"; error: string };

function assertNever(value: never): never {
  throw new Error("Unhandled case");
}

function view(r: Req): string {
  switch (r.state) {
    case "loading":
      return "Loading";
    case "done":
      return `Got: ${r.data}`;
    case "failed":
      return `Failed: ${r.error}`;
    default:
      return assertNever(r);
  }
}
== tests
check("loading", view({ state: "loading" }), "Loading");
check("done", view({ state: "done", data: "42" }), "Got: 42");
check("failed", view({ state: "failed", error: "timeout" }), "Failed: timeout");
let thrown = "nothing";
try { view({ state: "paused" } as any); } catch (e) { thrown = "an error"; }
check("an unknown state throws", thrown, "an error");
== wrong
type Req = { state: "loading" } | { state: "done"; data: string } | { state: "failed"; error: string };
function view(r: Req): string {
  if (r.state === "loading") return "Loading";
  if (r.state === "done") return `Got: ${r.data}`;
  return `Failed: ${r.error}`;
}
== hint
`switch (r.state)`. Inside each case, `r` has exactly the properties of that case.
== hint
In `default`, write `return assertNever(r);`. It only compiles when nothing is left.
== why
The checker now points at each place that needs updating when a state is added.
@end

## Narrowing and callbacks

A callback runs later, and by then a `let` or a parameter may hold something else.

```ts
function shout(x: string | number) {
  if (typeof x === "string") {
    [1].forEach(() => x.toUpperCase());   // error
    x = 0;
  }
}
```

Since TypeScript 5.4, narrowing survives into a callback created after the **last** assignment to the variable. Delete `x = 0` and the line compiles. A `const` never has this problem.

## Writing your own test

When the same test appears in several places, put it in a function whose return type is `x is T`. It returns a boolean, and `true` tells the checker that `x` is a `T`. This is a **type guard**, and lesson 6 looks at it closely.

@fill ts Finish the guard so the call to meow is allowed.
== code
type Cat = { meow: () => string };
type Dog = { bark: () => string };

function isCat(a: Cat | Dog): a [[is]] Cat {
  return "meow" [[in]] a;
}
const pet: Cat | Dog = { bark: () => "woof" };
console.log(isCat(pet) ? pet.meow() : pet.bark());
== output
woof
== why
`a is Cat` promises that `true` means a Cat. In the other branch of the `?:`, what's left is a Dog.
@end

@code ts A door that can't be in two states
A door is `open`, `closed`, or `locked` with a numeric `code`. Events are `push` (opens a closed door), `pull` (closes an open door), `lock` with a `code` (locks a closed door) and `unlock` with a `code` (a locked door becomes closed if the code matches). Anything else leaves the door as it was. Write the `Door` and `Ev` unions, then `next(door, event)`, with a `never` check on the event.
== starter
type Door = any;
type Ev = any;

function next(door: Door, event: Ev): Door {
  return door;
}
== solution
type Door =
  | { state: "open" }
  | { state: "closed" }
  | { state: "locked"; code: number };
type Ev =
  | { type: "push" }
  | { type: "pull" }
  | { type: "lock"; code: number }
  | { type: "unlock"; code: number };

function next(door: Door, event: Ev): Door {
  switch (event.type) {
    case "push":
      return door.state === "closed" ? { state: "open" } : door;
    case "pull":
      return door.state === "open" ? { state: "closed" } : door;
    case "lock":
      return door.state === "closed" ? { state: "locked", code: event.code } : door;
    case "unlock":
      return door.state === "locked" && door.code === event.code ? { state: "closed" } : door;
    default: {
      const unreachable: never = event;
      return unreachable;
    }
  }
}
== tests
check("push opens", next({ state: "closed" }, { type: "push" }), { state: "open" });
check("pull closes", next({ state: "open" }, { type: "pull" }), { state: "closed" });
check("lock keeps the code", next({ state: "closed" }, { type: "lock", code: 0 }), { state: "locked", code: 0 });
check("you can't lock an open door", next({ state: "open" }, { type: "lock", code: 5 }), { state: "open" });
check("the right code unlocks", next({ state: "locked", code: 0 }, { type: "unlock", code: 0 }), { state: "closed" });
check("the wrong code doesn't", next({ state: "locked", code: 7 }, { type: "unlock", code: 1 }), { state: "locked", code: 7 });
check("a locked door doesn't open", next({ state: "locked", code: 7 }, { type: "push" }), { state: "locked", code: 7 });
const impossible = () => {
  // @ts-expect-error: a locked door must have a code
  next({ state: "locked" }, { type: "push" });
  // @ts-expect-error: unlocking needs a code
  next({ state: "closed" }, { type: "unlock" });
  // @ts-expect-error: no such state
  next({ state: "ajar" }, { type: "push" });
};
== wrong
type Door = { state: "open" | "closed" | "locked"; code?: number };
type Ev = { type: "push" | "pull" | "lock" | "unlock"; code?: number };
function next(door: Door, event: Ev): Door {
  if (event.type === "push" && door.state === "closed") return { state: "open" };
  if (event.type === "pull" && door.state === "open") return { state: "closed" };
  if (event.type === "lock" && door.state === "closed") return { state: "locked", code: event.code };
  if (event.type === "unlock" && door.state === "locked" && door.code === event.code) return { state: "closed" };
  return door;
}
== hint
Each union member is an object type with a literal tag. Only the members that need a `code` have one.
== hint
Switch on `event.type`, and inside each case test `door.state`.
== hint
In the `unlock` case, `door.state === "locked" && door.code === event.code` narrows `door` before you read its code.
== why
The type rules out a locked door without a code and an unlock without one, so no code has to handle them. The switch is checked for missing events.
@end

@deep Why a type with no values is useful
`never` is what's left of a union after every member has been ruled out. Adding it to a union changes nothing: `string | never` is `string`. It's also the return type of a function that always throws, because no value ever comes back.
@end

@ask
? Isn't a class hierarchy better for this?
Classes make it easy to add new kinds. Unions make it easy to add new operations, with the checker listing missed cases. For data that travels as JSON, unions fit better, since JSON carries no classes.
? Does the tag have to be called `state`?
No. `type` and `kind` are common. It has to be present in every member with a different literal value.
@end

@card Before narrowing, what may you use on a value of type <code>A | B</code>? :: Only what both A and B offer.
@card What makes a union discriminated? :: Every member has the same tag property with a different literal value.
@card How does a <code>never</code> variable catch a forgotten case? :: After all cases, the value has type never. If one is missed, it doesn't, and the assignment is an error.
@card Which values does a truthiness test drop besides null and undefined? :: <code>""</code>, <code>0</code>, <code>NaN</code> and <code>false</code>.
