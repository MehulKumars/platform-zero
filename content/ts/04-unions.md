---
title: Unions and narrowing
goal: Model "one of these" and prove which one you have.
min: 20
v: 2
needs: ts/shapes
---
A weather app fetches a forecast. While it waits, it shows a spinner. Then it shows either the forecast or an error. Here's the type many apps start with:

```ts
type Fetch = { loading: boolean; data?: string; error?: string };
```

@quiz Which of these objects does the type allow? Choose all.
+ `{ loading: true, data: "Rain", error: "timeout" }` | Allowed. Still loading, finished and failed, all at once.
+ `{ loading: false }` | Allowed. Not loading, with nothing to show and no reason why.
+ `{ loading: false, data: "Rain" }` | Allowed, and this one makes sense.
- `{ data: "Rain" }` | `loading` is required, so this is refused.
@end

@pic Eight combinations, three real situations
<svg viewBox="0 0 460 190">
  <text class="soft" x="115" y="24">the type allows 8</text>
  <rect class="box" x="10" y="38" width="44" height="44" rx="6"/>
  <rect class="box" x="64" y="38" width="44" height="44" rx="6"/>
  <rect class="box" x="118" y="38" width="44" height="44" rx="6"/>
  <rect class="box" x="172" y="38" width="44" height="44" rx="6"/>
  <rect class="box" x="10" y="92" width="44" height="44" rx="6"/>
  <rect class="box" x="64" y="92" width="44" height="44" rx="6"/>
  <rect class="box" x="118" y="92" width="44" height="44" rx="6"/>
  <rect class="box" x="172" y="92" width="44" height="44" rx="6"/>
  <text class="soft" x="360" y="24">the app has 3</text>
  <rect class="main" x="280" y="38" width="160" height="40" rx="8"/>
  <text x="360" y="64">loading</text>
  <rect class="good" x="280" y="88" width="160" height="40" rx="8"/>
  <text x="360" y="114">done, with data</text>
  <rect class="bad" x="280" y="138" width="160" height="40" rx="8"/>
  <text x="360" y="164">failed, with why</text>
</svg>
== alt
Three independent properties give eight combinations, but the app only has three situations: loading, done with data, and failed with a reason.
@end

Every screen that reads this object has to guess what the other five mean. A union lets you list only the real ones.

## One of these

`A | B` is a value that's either an `A` or a `B`. Until you know which, you may use only what **both** offer.

@pic string | number
<svg viewBox="0 0 460 220">
  <circle class="open" cx="170" cy="115" r="100"/>
  <circle class="open" cx="290" cy="115" r="100"/>
  <text class="big" x="110" y="46">string</text>
  <text class="big" x="350" y="46">number</text>
  <text class="code" x="128" y="115">toUpperCase</text>
  <text class="code" x="348" y="115">toFixed</text>
  <text class="code" x="230" y="115">toString</text>
  <text class="soft" x="230" y="138">both</text>
</svg>
== alt
Two overlapping circles. toUpperCase is only in string, toFixed is only in number, and toString is in the overlap. Only the overlap may be used on a string or number.
@end

A union of literal types is a list of allowed values, such as `"placed" | "shipped"`.

@quiz Inside `function show(id: string | number)`, which lines are refused? Choose all.
+ `id.toUpperCase()` | A number has no such method, and `id` might be one.
+ `id.toFixed(0)` | A string has no `toFixed`.
- `id.toString()` | Both types have it, so it's always safe.
- `console.log(id)` | `console.log` takes any value.
@end

## Prove which one

### Test, and the type shrinks

To use more, you test which case you have, with ordinary JavaScript. The checker follows your `if`, and inside it gives the variable a smaller type. This is **narrowing**.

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
If it was `null`, the function has already returned. Below this line `null` is gone.
== step 3
| input: type = string
Inside the `if`, only strings pass `typeof`.
== step 6
| ask: What type is left on the last line? :: string[] | string \| string[] | never
| input: type = string[]
Strings returned on line 4. Only the array remains, so `.length` counts items.
@end

@word ~narrowing, narrows, narrowed :: The checker shrinking a variable's type after a test, such as a `typeof` check.

### Tests that narrow

@rule What's left when the test is true
| Test | What's left | Watch out |
|---|---|---|
| `typeof x === "string"` | strings | `typeof null` and arrays give `"object"` |
| `x` alone | not `null` or `undefined` | also drops `false`, `""`, `0` and `NaN` |
| `x === "done"` | that value | |
| `x == null` | `null` or `undefined` | one test for both |
| `"bark" in x` | types that have `bark` | a type with optional `bark?` stays either way |
| `x instanceof Date` | objects made by that class | |
| `Array.isArray(x)` | arrays | the test for arrays |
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
`typeof` an array is `"object"`, and here the only object in the union is the array, so `x` narrows to `string[]`. `Array.isArray(x)` says what you mean, and still works if a plain object joins the union later.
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

For objects, give every case a property with the same name and a different literal value, called the **tag**. The result is a **discriminated union**.

@pic One tag, three shapes
<svg viewBox="0 0 460 170">
  <rect class="main" x="10" y="14" width="140" height="140" rx="12"/>
  <text class="code" x="80" y="46">state:</text>
  <text class="code" x="80" y="68">"loading"</text>
  <rect class="good" x="160" y="14" width="140" height="140" rx="12"/>
  <text class="code" x="230" y="46">state:</text>
  <text class="code" x="230" y="68">"done"</text>
  <rect class="box" x="176" y="96" width="108" height="40" rx="6"/>
  <text class="code" x="230" y="122">data</text>
  <rect class="bad" x="310" y="14" width="140" height="140" rx="12"/>
  <text class="code" x="380" y="46">state:</text>
  <text class="code" x="380" y="68">"failed"</text>
  <rect class="box" x="326" y="96" width="108" height="40" rx="6"/>
  <text class="code" x="380" y="122">error</text>
</svg>
== alt
Three shapes, each with a state property. Loading has nothing else, done also has data, and failed also has error.
@end

```ts
type Fetch =
  | { state: "loading" }
  | { state: "done"; data: string }
  | { state: "failed"; error: string };
```

`data` exists only when `state` is `"done"`, so a loading object with data can't be written. Test the tag, and the whole object narrows.

@word discriminated union, discriminated unions :: A union of object types that share a property with a different literal value in each, such as `state`.

@fill ts Test the tag so each line can read its own property.
== code
type Fetch =
  | { state: "done"; data: string }
  | { state: "failed"; error: string };

function line(f: Fetch): string {
  if (f.state === "[[done]]") return f.data;
  return f.[[error]];
}
console.log(line({ state: "failed", error: "timeout" }));
== output
timeout
== why
After the `if` returns, only the failed case is left, and that one has `error`.
@end

## Catch a forgotten case

After every case has been ruled out, what's left has the type `never`, the type with no values. Nothing but `never` can be assigned to it, and that gives you a trap.

```ts
function assertNever(value: never): never {
  throw new Error("Unhandled case");
}
```

Call it where you believe nothing is left. It compiles only while that's true.

@walk ts Someone adds a fourth state
== code
type State = "loading" | "done" | "failed" | "offline";
declare function assertNever(value: never): never;
function view(s: State) {
  if (s === "loading") return "Spinner";
  if (s === "done") return "Forecast";
  if (s === "failed") return "Sorry";
  return assertNever(s);
}
== step 3
| s: type = "loading" | "done" | "failed" | "offline"
`"offline"` was added to the type last week. (`declare` describes a function that's written elsewhere.)
== step 6
| s: type = "offline"
Three cases have returned. One is left over.
== step 7
| ask: Is "offline" accepted where never is expected? :: no, no value fits never | yes, it's a string
| error = Argument of type '"offline"' is not assignable to parameter of type 'never'.
The checker points at the function that forgot the new state.
@end

This is an **exhaustiveness check**. It also throws if data that breaks the type arrives while the program runs.

@word exhaustiveness check, exhaustiveness checks :: A line that only compiles when every case of a union has been handled.

@code ts Draw the screen
Return `"Loading"`, `"Got: <data>"` or `"Failed: <error>"`. Use `assertNever` so the checker complains if someone adds a fourth state and forgets this function. An unknown state at run time should throw.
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
  if (r.state === "loading") return "Loading";
  if (r.state === "done") return `Got: ${r.data}`;
  if (r.state === "failed") return `Failed: ${r.error}`;
  return assertNever(r);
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
One `if` for each state, testing `r.state`. Inside it, `r` has exactly the properties of that case.
== hint
After the last `if`, write `return assertNever(r);`. It only compiles when nothing is left.
== why
The checker now points at each place that needs updating when a state is added.
@end

## A door with three states

A smart lock app keeps track of a front door. Some combinations must be impossible, such as a locked door with no code. The type should rule them out.

@flow How the door changes
== between Open | Closed | Locked
== steps
1 > 2 pull
2 > 1 push
2 > 3 lock, with a code
3 > 2 unlock, same code
== note
Any other event leaves the door as it was.
@end

@code ts A door that can't be in two states
A door is `open`, `closed`, or `locked` with a numeric `code`. Events are `push`, `pull`, `lock` with a `code`, and `unlock` with a `code`. Use `state` as the door's tag and `type` as the event's tag. Write the `Door` and `Ev` unions, then `next(door, event)`, with a `never` check on the event.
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
  if (event.type === "push") {
    return door.state === "closed" ? { state: "open" } : door;
  }
  if (event.type === "pull") {
    return door.state === "open" ? { state: "closed" } : door;
  }
  if (event.type === "lock") {
    return door.state === "closed" ? { state: "locked", code: event.code } : door;
  }
  if (event.type === "unlock") {
    const matches = door.state === "locked" && door.code === event.code;
    return matches ? { state: "closed" } : door;
  }
  const unreachable: never = event;
  return unreachable;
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
Write one `if` for each `event.type`, and inside it test `door.state`.
== hint
For `unlock`, `door.state === "locked" && door.code === event.code` narrows `door` before you read its code.
== why
The type rules out a locked door without a code and an unlock without one, so no code has to handle them. The last two lines are checked for missing events.
@end

@deep Narrowing inside callbacks
A callback runs later, and by then a `let` or a parameter may hold something else. So narrowing can be lost inside it:

```ts
function shout(x: string | number) {
  if (typeof x === "string") {
    [1].forEach(() => x.toUpperCase());   // error
    x = 0;
  }
}
```

Since TypeScript 5.4, narrowing survives into a callback created after the **last** assignment to the variable. Delete `x = 0` and the line compiles. A `const` never has this problem.
@end

@ask
? What is a discriminated union, and why use one?
"A union of object types with a shared literal tag. Testing the tag tells the checker which one I have, so states that can't happen can't be written." Then give loading, done and failed as the example.
? Isn't a class hierarchy better for this?
Classes make it easy to add new kinds. Unions make it easy to add new operations, with missed cases listed. For data that travels as JSON, unions fit better, since JSON carries no classes.
? Does the tag have to be called `state`?
No. `type` and `kind` are common. Every member needs it, with a different literal value.
@end

@card Before narrowing, what may you use on a value of type <code>A | B</code>? :: Only what both A and B offer.
@card What makes a union discriminated? :: Every member has the same tag property with a different literal value.
@card How does a <code>never</code> parameter catch a forgotten case? :: After all cases the value has type never. If one is missed it doesn't, and the call is an error.
@card Which values does a truthiness test drop besides null and undefined? :: <code>""</code>, <code>0</code>, <code>NaN</code> and <code>false</code>.
