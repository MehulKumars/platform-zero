---
title: Unions and narrowing
goal: Model "one of these" so impossible states can't be written down.
min: 9
---
Here's a type many apps start with:

```ts
type Request = { loading: boolean; data?: string; error?: string };
```

@quiz How many combinations does it allow that make no sense?
- None | What does `loading: true` with both `data` and `error` mean?
+ Several, such as loading with an error, or finished with neither | Right. Every one of them is a bug waiting to be drawn on screen.

@end

Say what's really possible instead. Give each case a **tag**:

```ts
type Request =
  | { state: "loading" }
  | { state: "done"; data: string }
  | { state: "failed"; error: string };
```

Once you check the tag, TypeScript knows which case you're in. That's called narrowing.

@code ts Draw the request
Return `"Loading"`, `"Got: <data>"` or `"Failed: <error>"`. Make the checker complain if someone adds a fourth state and forgets this function.
== starter
type Req =
  | { state: "loading" }
  | { state: "done"; data: string }
  | { state: "failed"; error: string };

function view(r: Req): string {
  return "Got: " + r.data;
}
== solution
type Req =
  | { state: "loading" }
  | { state: "done"; data: string }
  | { state: "failed"; error: string };

function view(r: Req): string {
  switch (r.state) {
    case "loading":
      return "Loading";
    case "done":
      return `Got: ${r.data}`;
    case "failed":
      return `Failed: ${r.error}`;
    default: {
      const never: never = r;
      return never;
    }
  }
}
== tests
check("loading", view({ state: "loading" }), "Loading");
check("done", view({ state: "done", data: "42" }), "Got: 42");
check("failed", view({ state: "failed", error: "timeout" }), "Failed: timeout");
check("the forgotten case is guarded", /never/.test(src), true);
== hint
`switch (r.state)`. Inside each case, `r` has exactly the fields of that case.
== hint
In `default`, write `const never: never = r;`. If every case is handled, nothing is left and it compiles. Add a new state and it won't.
== why
Now the checker lists every place that needs updating when a state is added. In a big codebase that's worth more than any documentation.
@end

@predict ts
function size(x: string | string[]): number {
  if (typeof x === "string") return 1;
  return x.length;
}
console.log(size("hello"), size(["a", "b"]));
== output
1 2
== why
After the `if`, only the array is left, so `x.length` counts items. `typeof`, `in`, `Array.isArray` and tag checks all narrow.
@end

@fill ts
Write a guard: a function whose `true` answer narrows the type.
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
`a is Cat` promises the checker that `true` means a Cat. It trusts you, so make sure the test is right.
@end

@ask
? What is `never`?
The type with no values. A variable of type `never` can't exist, so it's perfect for marking code that can't be reached.
? Isn't a class hierarchy better here?
Classes make it easy to add new kinds. Unions make it easy to add new operations, with checking. For data that travels as JSON, unions fit better.
@end

@card What is a discriminated union? :: A set of object types sharing a tag field with a different fixed value in each. Checking the tag tells TypeScript which case you have.
