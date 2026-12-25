---
title: Generics
goal: Write one function that works for many types without losing track of them.
min: 9
---
@quiz What's wrong with `function first(xs: any[]): any`?
- It's slow | Types don't affect speed.
+ The type is lost: `first(["a"]).toFixed()` compiles, then crashes | Right. We want "whatever goes in, comes out".
- Nothing | It switches off checking for everyone who calls it.

@end

A **generic** is a blank in a type, filled in by the caller:

```ts
function first<T>(xs: T[]): T | undefined {
  return xs[0];
}
first([1, 2]);        // T is number
first(["a"]);         // T is string
```

@code ts Group by anything
Write `groupBy(items, key)`. It returns a `Map` from each key to the list of items with that key. Both types should be worked out from the call.
== starter
function groupBy(items: any[], key: (item: any) => any): any {
  const out = new Map();
  return out;
}
== solution
function groupBy<T, K>(items: T[], key: (item: T) => K): Map<K, T[]> {
  const out = new Map<K, T[]>();
  for (const item of items) {
    const k = key(item);
    const group = out.get(k);
    if (group) group.push(item);
    else out.set(k, [item]);
  }
  return out;
}
== tests
const g = groupBy([1, 2, 3, 4], (n) => (n % 2 ? "odd" : "even"));
check("groups", [...g], [["odd", [1, 3]], ["even", [2, 4]]]);
typeIs<Equal<typeof g, Map<"odd" | "even", number[]>>>();
const h = groupBy(["a", "bb"], (s) => s.length);
typeIs<Equal<typeof h, Map<number, string[]>>>();
== wrong
function groupBy<T>(items: T[], key: (item: T) => string): Map<string, T[]> {
  const out = new Map<string, T[]>();
  for (const i of items) out.set(key(i), [...(out.get(key(i)) ?? []), i]);
  return out;
}
== hint
You need two blanks: one for the item (`T`) and one for the key (`K`).
== hint
`Map<K, T[]>` is the return type. `out.get(k)` may be `undefined`, so check it.
== why
The last tests are about types only: they fail to compile if yours are vaguer than they could be.
@end

Sometimes a blank needs a limit. `extends` sets the least it must have:

```ts
function longest<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}
```

@code ts Pick a field safely
Write `pluck(items, field)`: the value of `field` from each item. A misspelt field must not compile, and the result must have the field's own type.
== starter
function pluck(items: any[], field: string): any[] {
  return items.map((i) => i[field]);
}
== solution
function pluck<T, K extends keyof T>(items: T[], field: K): T[K][] {
  return items.map((i) => i[field]);
}
== tests
const people = [{ name: "Al", age: 5 }, { name: "Bo", age: 9 }];
const ages = pluck(people, "age");
check("values", ages, [5, 9]);
typeIs<Equal<typeof ages, number[]>>();
// @ts-expect-error: no such field
pluck(people, "agee");
== wrong
function pluck<T>(items: T[], field: keyof T): T[keyof T][] {
  return items.map((i) => i[field]);
}
== hint
`keyof T` is the union of T's field names: here, `"name" | "age"`.
== hint
Give the field its own blank, `K extends keyof T`. Then `T[K]` is the type of that field.
== why
`keyof` and `T[K]` are the pieces behind built-in helpers: `Partial<T>` makes fields optional, `Pick<T, K>` keeps some, and `Record<K, V>` builds an object type.
@end

@ask
? When is a generic too much?
If a blank appears only once in the signature, it isn't linking anything, so you don't need it.
? How do I read a scary library type?
Hover to see what it became in your case, then read from the outside in. Nobody reads them fluently.
@end

@card When do you need a generic? :: When two places in a signature must share the same unknown type, such as what goes in and what comes out.
