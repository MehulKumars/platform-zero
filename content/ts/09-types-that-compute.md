---
title: Types that compute
goal: Read and write conditional and template literal types, and know when to stop.
min: 15
needs: ts/building-types
---
@predict ts What does the checker say?
type UserId = `user_${number}`;
const id: UserId = "user_abc";
console.log(id);
== options
user_abc
Type error: Type '"user_abc"' is not assignable to type '`user_${number}`'.
Type error: Type 'string' is not assignable to type 'number'.
== output
Type error: Type '"user_abc"' is not assignable to type '`user_${number}`'.
== why
A **template literal type** describes text by its pattern. `user_42` fits and `user_abc` doesn't.
@end

A **conditional type** is an `if` for types: `A extends B ? X : Y` reads "if A fits into B, then X, else Y". Inside the test, `infer` names a part so you can use it.

```ts
type IsText<T> = T extends string ? "yes" : "no";
type ElementOf<T> = T extends (infer E)[] ? E : T;   // ElementOf<number[]> is number
```

@quiz Given `type Box<T> = T extends unknown ? T[] : never`, what is `Box<string | number>`?
- `(string | number)[]` | That's what you'd get if the union were handled as one thing. A bare `T` in a condition isn't.
+ `string[] | number[]` | Right. The condition is applied to each member of the union, and the results are joined.
- `never` | `never` is only chosen when the test fails, and every type fits into `unknown`.

@end

That spreading over unions is called **distribution**. It's what makes `Exclude<T, U>` work: `T extends U ? never : T`, member by member. Wrap both sides in brackets, `[T] extends [U]`, to switch it off.

@code ts Unwrap the response
Write `Payload<T>`. For a `Promise`, it gives what the promise resolves to. For an array, the element type. Anything else stays as it is.
== starter
type Payload<T> = T;
== solution
type Payload<T> = T extends Promise<infer V> ? V : T extends (infer E)[] ? E : T;
== tests
typeIs<Equal<Payload<Promise<string>>, string>>();
typeIs<Equal<Payload<number[]>, number>>();
typeIs<Equal<Payload<boolean>, boolean>>();
typeIs<Equal<Payload<{ id: string }[]>, { id: string }>>();
check("types only", 1, 1);
== wrong
type Payload<T> = T extends Promise<infer V> ? V : never;
== hint
Two conditions, one after the other. Each uses `infer` to name the inner type.
== hint
`T extends Promise<infer V> ? V : ...` and then the same idea for `(infer E)[]`.
== why
The built-in `Awaited<T>` is the first branch, repeated until no promise is left.
@end

@code ts Handler names from events
A dashboard emits events such as `saved` and `failed`. Write `Handlers<T>` so each event `name` with payload `P` becomes a property `onName: (payload: P) => void`.
== starter
type Events = { saved: { id: string }; failed: string };

type Handlers<T> = T;
== solution
type Events = { saved: { id: string }; failed: string };

type Handlers<T> = {
  [K in keyof T & string as `on${Capitalize<K>}`]: (payload: T[K]) => void;
};
== tests
typeIs<Equal<keyof Handlers<Events>, "onSaved" | "onFailed">>();
let last = "";
const h: Handlers<Events> = {
  onSaved: (p) => { last = p.id; },
  onFailed: (reason) => { last = reason.toUpperCase(); },
};
h.onSaved({ id: "A1" });
check("saved carries its id", last, "A1");
h.onFailed("disk");
check("failed carries text", last, "DISK");
== wrong
type Events = { saved: { id: string }; failed: string };
type Handlers<T> = { [K in keyof T & string as `on${K}`]: (payload: T[K]) => void };
== hint
In a mapped type, `as` renames each key.
== hint
`[K in keyof T & string as `on${Capitalize<K>}`]`
== why
Add an event and the matching handler name appears, with the right payload type. `& string` drops symbol keys, which can't go in text.
@end

@code ts Read the parameters from a route
Write `Params<Path>` so `"/users/:userId/orders/:orderId"` gives `"userId" | "orderId"`, and a path without any gives `never`.
== starter
type Params<Path extends string> = string;
== solution
type Params<Path extends string> =
  Path extends `${string}:${infer P}/${infer Rest}`
    ? P | Params<Rest>
    : Path extends `${string}:${infer P}`
      ? P
      : never;
== tests
typeIs<Equal<Params<"/users/:userId/orders/:orderId">, "userId" | "orderId">>();
typeIs<Equal<Params<"/users/:id">, "id">>();
typeIs<Equal<Params<"/about">, never>>();
typeIs<Equal<Params<"/a/:x/b">, "x">>();
check("types only", 1, 1);
== wrong
type Params<Path extends string> = Path extends `${string}:${infer P}` ? P : never;
== hint
Match `:name/` followed by the rest, take the name, then call `Params` again on the rest.
== hint
Handle two shapes: a parameter followed by `/...`, and a parameter at the end.
== why
This is how typed routers know which parameters a path needs. A type can call itself, as a function can.
@end

## Knowing when to stop

Clever types cost something. They slow the editor, their errors are hard to read and the next person may not dare change them.

@open A teammate has written a 60-line type that checks SQL strings at compile time. The team runs about a dozen queries. What do you say in review?
== model
It's impressive work, and I'd still not merge it. For a dozen queries, a hand-written result type beside each one, or a query library that generates types from the schema, does the job and anyone can maintain it. Our type would cover only the SQL we thought of, give confusing errors when it fails and slow down the editor. It also can't tell that the database really has those columns. If we keep it, it needs tests and an owner.
== rubric
- Weighs the cost to the people who maintain it
- Offers a simpler alternative
- Notes that a type can't check what the database really holds
- Stays respectful about the work
@end

@ask
? Where will I meet these in practice?
Mostly in library types: routers, form libraries and database tools. In application code you'll read them more than you write them.
? How do I debug a type?
Break it into named steps and hover each one. Write checks such as `const x: Payload<number[]> = "no"` and read what the error says.
? Do TypeScript 6 and 7 behave differently here?
In one corner. Version 7 splits text with emoji by whole characters when it infers from a template literal type. Earlier versions, including the 5.9 on this page, split them into two halves.
@end

@card What does a conditional type do with a union? :: With a bare type parameter, it runs on each member separately and joins the results.
@card What does <code>infer</code> do? :: Names a part of a type matched by a condition, so you can use it.
